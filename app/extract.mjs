#!/usr/bin/env node
// Extract one structured record per abstract with Claude (headless `claude -p`).
// Usage: node app/extract.mjs --pmids 123,456 --out file.json
//        node app/extract.mjs --in app/data/abstracts.json --out app/data/records.json
// Options: --model sonnet  --concurrency 4  --force (ignore cache)
import { spawn } from 'node:child_process';
import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'node:fs';
import { dirname, resolve, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { tmpdir } from 'node:os';
import { fetchByPmids, arg } from './fetch.mjs';

const APP = dirname(fileURLToPath(import.meta.url));
const CACHE = join(APP, 'data', 'cache');
const PROMPT_FILE = join(APP, 'prompt.txt');
export const SAMPLE_TYPES = ['blood', 'urine', 'saliva', 'endometrial', 'imaging', 'other'];

// Returns a list of problems; empty list = record matches the shared data contract.
export function validateRecord(r) {
  const e = [];
  const isNum = v => typeof v === 'number' && Number.isFinite(v);
  if (!r || typeof r !== 'object' || Array.isArray(r)) return ['not a JSON object'];
  if (typeof r.pmid !== 'string' || !/^\d+$/.test(r.pmid)) e.push('pmid must be a numeric string');
  if (typeof r.title !== 'string') e.push('title must be a string');
  if (r.year !== null && !Number.isInteger(r.year)) e.push('year must be an integer or null');
  if (typeof r.is_diagnostic_accuracy_study !== 'boolean') e.push('is_diagnostic_accuracy_study must be boolean');
  if (!Array.isArray(r.biomarkers) || r.biomarkers.some(b => typeof b !== 'string')) e.push('biomarkers must be string[]');
  if (r.sample_type !== null && !SAMPLE_TYPES.includes(r.sample_type)) e.push(`sample_type must be one of ${SAMPLE_TYPES.join('|')} or null`);
  for (const k of ['n_cases', 'n_controls']) if (r[k] !== null && !(Number.isInteger(r[k]) && r[k] >= 0)) e.push(`${k} must be a non-negative integer or null`);
  for (const k of ['sensitivity', 'specificity']) if (r[k] !== null && !(isNum(r[k]) && r[k] >= 0 && r[k] <= 100)) e.push(`${k} must be a number 0-100 or null`);
  if (r.reference_standard !== null && typeof r.reference_standard !== 'string') e.push('reference_standard must be string or null');
  if (typeof r.evidence_quote !== 'string') e.push('evidence_quote must be a string');
  return e;
}

// Whitespace-, case- and typographic-quote-insensitive "does the quote occur in the abstract".
const norm = s => s.toLowerCase().replace(/[‘’]/g, "'").replace(/[“”]/g, '"').replace(/[‐-―]/g, '-').replace(/\s+/g, ' ').trim();
export function quoteVerified(quote, abstract) {
  const q = norm(quote).replace(/^["']|["']$/g, '');
  return q.length >= 10 && norm(abstract).includes(q);
}

function askClaude(prompt, model) {
  // safe-mode + no tools: a plain single-turn completion, no plugins/hooks/MCP, nothing for the model to act on.
  const cmd = `claude -p --model ${model} --system-prompt-file "${PROMPT_FILE}" --safe-mode --tools "" --strict-mcp-config --disable-slash-commands --no-session-persistence --output-format json`;
  return new Promise((ok, fail) => {
    const p = spawn(cmd, { shell: true, cwd: tmpdir(), windowsHide: true });
    let out = '', err = '';
    const timer = setTimeout(() => { p.kill(); fail(new Error('claude timed out after 120s')); }, 120_000);
    p.stdout.on('data', d => (out += d));
    p.stderr.on('data', d => (err += d));
    p.on('error', fail);
    p.on('close', code => {
      clearTimeout(timer);
      try {
        const j = JSON.parse(out);
        if (j.is_error) return fail(new Error(`claude error: ${String(j.result).slice(0, 200)}`));
        ok(String(j.result));
      } catch { fail(new Error(`claude exit ${code}: ${(err || out).slice(0, 200)}`)); }
    });
    p.stdin.end(prompt);
  });
}

const abstain = a => ({
  pmid: a.pmid, title: a.title ?? '', year: a.year ?? null, is_diagnostic_accuracy_study: false, biomarkers: [],
  sample_type: null, n_cases: null, n_controls: null, sensitivity: null, specificity: null, reference_standard: null, evidence_quote: '',
});

export async function extractOne(a, { model = 'sonnet', force = false } = {}) {
  const cacheFile = join(CACHE, `${a.pmid}.json`);
  if (!force && existsSync(cacheFile)) return JSON.parse(readFileSync(cacheFile, 'utf8'));
  if (!a.abstract) return { ...abstain(a), quote_verified: false, extraction_error: 'no abstract available' };

  const base = `Title: ${a.title}\n\nAbstract:\n${a.abstract}`;
  let best = null, problem = '';
  for (let attempt = 0; attempt < 2; attempt++) { // one retry on bad output
    const prompt = attempt === 0 ? base : `${base}\n\nYour previous answer was rejected: ${problem}. Reply again with the JSON object only.`;
    let m;
    try {
      const text = await askClaude(prompt, model);
      m = JSON.parse(text.slice(text.indexOf('{'), text.lastIndexOf('}') + 1));
    } catch (err) { problem = `invalid JSON (${err.message})`; continue; }
    // pmid/title/year come from PubMed, never from the model; unknown model keys are dropped.
    const rec = { ...abstain(a) };
    for (const k of Object.keys(rec)) if (!['pmid', 'title', 'year'].includes(k) && k in m) rec[k] = m[k];
    const errs = validateRecord(rec);
    if (errs.length) { problem = errs.join('; '); continue; }
    rec.quote_verified = quoteVerified(rec.evidence_quote, a.abstract);
    best = rec;
    if (rec.quote_verified) break;
    problem = 'evidence_quote is not a verbatim contiguous passage of the abstract';
  }
  if (!best) return { ...abstain(a), quote_verified: false, extraction_error: problem }; // not cached: retried next run
  mkdirSync(CACHE, { recursive: true });
  writeFileSync(cacheFile, JSON.stringify(best, null, 2));
  return best;
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const out = arg('out');
  const pmidArg = arg('pmids');
  const inFile = arg('in');
  if (!out || (!pmidArg && !inFile)) {
    console.error('Usage: node app/extract.mjs (--pmids 123,456 | --in abstracts.json) --out file.json [--model sonnet] [--concurrency 4] [--force]');
    process.exit(2);
  }
  const model = arg('model', 'sonnet');
  if (!/^[\w.-]+$/.test(model)) throw new Error('bad --model'); // it is interpolated into a shell command
  const force = process.argv.includes('--force');

  let abstracts;
  if (inFile) abstracts = JSON.parse(readFileSync(resolve(inFile), 'utf8'));
  else {
    const pmids = pmidArg.split(',').map(s => s.trim()).filter(s => /^\d+$/.test(s));
    const localFile = join(APP, 'data', 'abstracts.json');
    const known = new Map((existsSync(localFile) ? JSON.parse(readFileSync(localFile, 'utf8')) : []).map(a => [a.pmid, a]));
    const cached = p => !force && existsSync(join(CACHE, `${p}.json`));
    const missing = pmids.filter(p => !known.has(p) && !cached(p));
    if (missing.length) for (const a of await fetchByPmids(missing)) known.set(a.pmid, a);
    abstracts = pmids.map(p => known.get(p) ?? { pmid: p, title: '', year: null, abstract: '' });
  }

  const records = new Array(abstracts.length);
  let next = 0, done = 0;
  const worker = async () => {
    while (next < abstracts.length) {
      const i = next++;
      records[i] = await extractOne(abstracts[i], { model, force });
      process.stderr.write(`\r${++done}/${abstracts.length} extracted`);
    }
  };
  await Promise.all(Array.from({ length: Math.max(1, +arg('concurrency', '4')) }, worker));
  mkdirSync(dirname(resolve(out)), { recursive: true });
  writeFileSync(resolve(out), JSON.stringify(records, null, 2));
  const failed = records.filter(r => r.extraction_error).length;
  const unverified = records.filter(r => !r.extraction_error && !r.quote_verified).length;
  console.error(`\nWrote ${records.length} records -> ${out} (failed: ${failed}, unverified quotes: ${unverified})`);
}
