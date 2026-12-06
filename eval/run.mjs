// Scores extraction records against eval/gold.json and writes eval/results.md.
//   node eval/run.mjs                         baseline (computed live) vs eval/endoevidence.json (if present)
//   node eval/run.mjs --pred file.json --name MySystem   also score any other records file
//   node eval/run.mjs --selftest              scorer self-test only
// results.md = generated tables + per-miss list + the hand-written eval/analysis.md appended verbatim.
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import assert from 'node:assert/strict';
import { extract as baseline } from './baseline.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const arg = (k) => { const i = process.argv.indexOf('--' + k); return i > 0 ? process.argv[i + 1] : null; };

// ---------- scorer ----------
const SCALARS = ['sample_type', 'sensitivity', 'specificity', 'n_cases', 'n_controls'];
const norm = (s) => String(s).toLowerCase().replace(/micro-?rnas?/g, 'mirna').replace(/[^a-z0-9α-ω]/g, '');
const nameHit = (a, b) => { const [x, y] = [norm(a), norm(b)]; return x.length >= 3 && y.length >= 3 && (x.includes(y) || y.includes(x)); };
const num = (v) => (v === null || v === undefined || v === '' ? null : Number(v));
function same(field, pred, gold) {
  if (gold === null || pred === null || pred === undefined) return gold === null && (pred === null || pred === undefined);
  if (field === 'sample_type') return String(pred).toLowerCase() === gold;
  const tol = field.startsWith('n_') ? 0 : 1; // sens/spec: within 1 percentage point
  return Math.abs(num(pred) - gold) <= tol + 1e-9;
}

export function score(gold, preds) {
  const byId = new Map(preds.map((p) => [String(p.pmid), p]));
  const c = { viaAlt: 0, dx: [0, 0], abstain: [0, 0], bm: { tp_gold: 0, n_gold: 0, tp_pred: 0, n_pred: 0 }, missing: 0 };
  for (const f of SCALARS) c[f] = [0, 0];
  const misses = [];
  for (const g of gold) {
    const p = byId.get(g.pmid);
    if (!p) c.missing++;
    const r = p || { is_diagnostic_accuracy_study: false, biomarkers: [] }; // a missing record counts as "no extraction"
    const miss = (field, gv, pv) => misses.push({ pmid: g.pmid, field, gold: gv, pred: pv ?? null });

    c.dx[1]++;
    if (Boolean(r.is_diagnostic_accuracy_study) === g.is_diagnostic_accuracy_study) c.dx[0]++; else miss('is_diagnostic_accuracy_study', g.is_diagnostic_accuracy_study, Boolean(r.is_diagnostic_accuracy_study));

    for (const f of SCALARS) {
      const alts = g.also_accept?.[f] || [];
      const ok = [g[f], ...alts].some((gv) => same(f, r[f], gv));
      // Each (record, field) is scored once: as a value when gold has one, as an abstention when gold is null.
      // Null-gold fields that have pre-registered alternates are ambiguous, so they are left out of both.
      const bucket = g[f] !== null ? c[f] : alts.length ? null : c.abstain;
      if (!bucket) continue;
      bucket[1]++;
      if (ok) { bucket[0]++; if (!same(f, r[f], g[f])) c.viaAlt++; } else miss(f, g[f], r[f]);
    }

    const pb = (Array.isArray(r.biomarkers) ? r.biomarkers : []).filter(Boolean);
    const names = (gb) => [gb, ...(g.also_accept?.biomarkers?.[gb] || [])];
    const goldHit = g.biomarkers.filter((gb) => pb.some((x) => names(gb).some((n) => nameHit(x, n))));
    c.viaAlt += goldHit.filter((gb) => !pb.some((x) => nameHit(x, gb))).length;
    const predHit = pb.filter((x) => g.biomarkers.some((gb) => names(gb).some((n) => nameHit(x, n))));
    c.bm.tp_gold += goldHit.length; c.bm.n_gold += g.biomarkers.length;
    c.bm.tp_pred += predHit.length; c.bm.n_pred += pb.length;
    if (goldHit.length < g.biomarkers.length || predHit.length < pb.length) miss('biomarkers', g.biomarkers, pb);
  }
  const P = c.bm.n_pred ? c.bm.tp_pred / c.bm.n_pred : null, R = c.bm.n_gold ? c.bm.tp_gold / c.bm.n_gold : null;
  return { c, misses, P, R, F1: P && R ? (2 * P * R) / (P + R) : P === null || R === null ? null : 0 };
}

function selftest() {
  const g = [
    { pmid: '1', is_diagnostic_accuracy_study: true, biomarkers: ['CA-125', 'miR-17-5p'], sample_type: 'blood', n_cases: 10, n_controls: null, sensitivity: 90, specificity: 80.5, also_accept: { specificity: [70] } },
    { pmid: '2', is_diagnostic_accuracy_study: false, biomarkers: [], sample_type: null, n_cases: null, n_controls: null, sensitivity: null, specificity: null },
  ];
  const perfect = score(g, g);
  assert.deepEqual(perfect.misses, []);
  assert.equal(perfect.F1, 1);
  assert.deepEqual(perfect.c.abstain, [6, 6]); // n_controls of #1 + five null fields of #2
  const s = score(g, [
    { pmid: '1', is_diagnostic_accuracy_study: true, biomarkers: ['serum CA125', 'IL-6'], sample_type: 'Blood', n_cases: 11, n_controls: 5, sensitivity: 90.9, specificity: '70' },
  ]); // record 2 missing -> counted as a correct "false"/null record
  assert.deepEqual(s.c.dx, [2, 2]);
  assert.deepEqual(s.c.sample_type, [1, 1]);   // case-insensitive
  assert.deepEqual(s.c.sensitivity, [1, 1]);   // 90.9 vs 90 is within 1 point
  assert.deepEqual(s.c.specificity, [1, 1]);   // also_accept alternative, numeric string coerced
  assert.deepEqual(s.c.n_cases, [0, 1]);       // counts must match exactly
  assert.deepEqual(s.c.abstain, [5, 6]);       // gave n_controls=5 where gold is null
  assert.equal(s.P, 0.5); assert.equal(s.R, 0.5); // CA125 matches CA-125; IL-6 spurious; miR-17-5p missed
  assert.equal(s.c.missing, 1);
  assert.equal(s.c.viaAlt, 1);                 // only the specificity answer relied on an alternate
  assert.deepEqual(score(g, [{ pmid: '1', sensitivity: 92 }]).c.sensitivity, [0, 1]); // 2 points off = miss
  console.log('scorer self-test: ok');
}

// ---------- report ----------
selftest();
if (process.argv.includes('--selftest')) process.exit(0);

const goldFile = JSON.parse(readFileSync(join(HERE, 'gold.json'), 'utf8'));
const gold = goldFile.records;
const abstracts = JSON.parse(readFileSync(join(HERE, 'abstracts.json'), 'utf8'));
const systems = [['Regex baseline', abstracts.map(baseline)]];
const ee = join(HERE, 'endoevidence.json');
if (existsSync(ee)) systems.push(['EndoEvidence', JSON.parse(readFileSync(ee, 'utf8'))]);
const ee2 = join(HERE, 'endoevidence_run2.json');
if (existsSync(ee2)) systems.push(['EndoEvidence (repeat run)', JSON.parse(readFileSync(ee2, 'utf8'))]);
if (arg('pred')) systems.push([arg('name') || arg('pred'), JSON.parse(readFileSync(arg('pred'), 'utf8'))]);
const scored = systems.map(([name, preds]) => [name, score(gold, preds)]);

const wilson = (a, n) => { const z = 1.96, p = a / n, d = 1 + (z * z) / n, m = (p + (z * z) / (2 * n)) / d, h = (z * Math.sqrt((p * (1 - p)) / n + (z * z) / (4 * n * n))) / d; return [m - h, m + h].map((x) => Math.round(100 * Math.min(1, Math.max(0, x)))); };
const frac = ([a, b]) => (b ? `${a}/${b} (${Math.round((100 * a) / b)}%, CI ${wilson(a, b).join('-')})` : 'n/a');
const pc = (x) => (x === null ? 'n/a' : `${Math.round(100 * x)}%`);
const rows = [
  ['Is diagnostic accuracy study (accuracy)', (s) => frac(s.c.dx)],
  ['Sample type (accuracy, where gold has a value)', (s) => frac(s.c.sample_type)],
  ['Sensitivity within 1 point', (s) => frac(s.c.sensitivity)],
  ['Specificity within 1 point', (s) => frac(s.c.specificity)],
  ['n_cases exact', (s) => frac(s.c.n_cases)],
  ['n_controls exact', (s) => frac(s.c.n_controls)],
  ['Abstention: null where gold is null', (s) => frac(s.c.abstain)],
  ['Biomarker precision', (s) => `${pc(s.P)} (${s.c.bm.tp_pred}/${s.c.bm.n_pred})`],
  ['Biomarker recall', (s) => `${pc(s.R)} (${s.c.bm.tp_gold}/${s.c.bm.n_gold})`],
  ['Biomarker F1', (s) => pc(s.F1)],
  ['Correct answers that needed an `also_accept` alternate', (s) => String(s.c.viaAlt)],
  ['Records missing from output', (s) => String(s.c.missing)],
];
const table = [`| Metric | ${scored.map(([n]) => n).join(' | ')} |`, `|---|${scored.map(() => '---').join('|')}|`,
  ...rows.map(([label, f]) => `| ${label} | ${scored.map(([, s]) => f(s)).join(' | ')} |`)].join('\n');
console.log('\n' + table + '\n');

const show = (v) => (Array.isArray(v) ? `[${v.join('; ')}]` : String(v));
const missTables = scored.map(([name, s]) => `### ${name}: ${s.misses.length} misses\n\n| PMID | Field | Gold | Predicted |\n|---|---|---|---|\n` +
  s.misses.map((m) => `| ${m.pmid} | ${m.field} | ${show(m.gold)} | ${show(m.pred)} |`).join('\n')).join('\n\n');
const analysisPath = join(HERE, 'analysis.md');
const md = `# EndoEvidence validation results

Generated by \`node eval/run.mjs\`. Do not edit this file by hand: the tables are recomputed on every run and the prose comes from \`eval/analysis.md\`.

**Read this first.** n = ${gold.length} PubMed abstracts (${gold.filter((g) => g.is_diagnostic_accuracy_study).length} diagnostic accuracy studies, ${gold.filter((g) => !g.is_diagnostic_accuracy_study).length} non-diagnostic). Gold labels were drafted by an AI (Claude) and have NOT yet been verified by a human expert (see \`eval/REVIEW.md\`). Abstracts only, no full text. With n = ${gold.length}, one record moves a metric by 3 to 5 points; treat differences smaller than that as noise. "CI" is the 95% Wilson interval in percent.

## Baseline vs EndoEvidence

${table}
${existsSync(ee) ? '' : '\n> EndoEvidence has not been scored yet: `eval/endoevidence.json` does not exist. Run `node app/extract.mjs --pmids ' + gold.map((g) => g.pmid).join(',') + ' --out eval/endoevidence.json` and then `node eval/run.mjs`.\n'}
How each number is computed: every (record, field) pair is scored once. If gold has a value, the prediction must match it (sensitivity/specificity within 1 percentage point, counts exactly, sample type exactly) and a null prediction is a miss. If gold is null, the pair goes into the abstention row and only a null prediction is correct. Biomarker names match case- and punctuation-insensitively, by substring, with pre-registered alternate names from \`gold.json\` (\`also_accept\`); precision and recall are pooled over all ${gold.length} records. \`reference_standard\` and \`evidence_quote\` are not scored.

${existsSync(analysisPath) ? readFileSync(analysisPath, 'utf8').trim() + '\n\n' : ''}## Every miss, per system

${missTables}
`;
writeFileSync(join(HERE, 'results.md'), md);
console.log('wrote eval/results.md');
