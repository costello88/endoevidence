// No-AI baseline: regex/keyword extractor producing the shared record shape.
// Usage: node eval/baseline.mjs --in eval/abstracts.json --out eval/baseline.json
// Deliberately simple: it is the bar EndoEvidence has to clear, not a tuned system.
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const NUM = String.raw`(\d{1,3}(?:\.\d+)?)\s*%`;
// Earliest "<word> ... 91.3%" or "91.3% <word>" in the text.
function pct(text, word) {
  const res = [
    new RegExp(`${word}[^.;%\\d]{0,80}?${NUM}`, 'i'),
    new RegExp(`${NUM}\\s+(?:rate of\\s+)?${word}`, 'i'),
  ].map((re) => re.exec(text)).filter(Boolean).sort((a, b) => a.index - b.index);
  const v = res[0] ? parseFloat(res[0][1]) : null;
  return v !== null && v <= 100 ? { v, i: res[0].index } : null;
}
const firstInt = (text, res) => { for (const re of res) { const m = re.exec(text); if (m) return parseInt(m[1], 10); } return null; };

const SAMPLE = [
  ['saliva', /saliva/gi], ['urine', /urin(?:e|ary)/gi], ['blood', /\b(?:serum|plasma|blood)\b/gi],
  ['imaging', /ultraso|sonograph|\bMRI\b|magnetic resonance/gi], ['endometrial', /endometrial (?:biopsy|tissue)|eutopic endometri/gi],
];
const MARKERS = [/\bmiR-\d+[a-z]?(?:-[35]p)?\*?/gi, /\bCA[- ]?125\b/gi, /\bCA[- ]?19-9\b/gi, /\bHE4\b/g, /\bIL-\d+\b/g, /\bTNF-α/g, /\bVEGF\b/g, /\bBDNF\b/g, /\bCRP\b/g];

export function extract({ pmid, title, year, abstract }) {
  const text = abstract || '';
  const sens = pct(text, 'sensitivit(?:y|ies)');
  const spec = pct(text, 'specificit(?:y|ies)');
  const isDx = Boolean(sens || spec) && !/\breview\b|meta-analysis/i.test(title);
  const empty = { pmid, title, year, is_diagnostic_accuracy_study: false, biomarkers: [], sample_type: null, n_cases: null, n_controls: null, sensitivity: null, specificity: null, reference_standard: null, evidence_quote: '' };
  if (!isDx) return empty;

  const counts = SAMPLE.map(([k, re]) => [k, (`${title} ${text}`.match(re) || []).length]).sort((a, b) => b[1] - a[1]);
  const seen = new Map();
  for (const re of MARKERS) for (const m of text.match(re) || []) seen.set(m.toLowerCase().replace(/[^a-z0-9]/g, ''), m);
  const at = (sens || spec).i;
  const quote = text.slice(text.lastIndexOf('. ', at) + 1, (text.indexOf('. ', at) + 1) || text.length).trim();
  return {
    ...empty,
    is_diagnostic_accuracy_study: true,
    biomarkers: [...seen.values()],
    sample_type: counts[0][1] > 0 ? counts[0][0] : null,
    n_cases: firstInt(text, [
      /(\d+)\s+(?:\w+\s+){0,3}?(?:patients|women|subjects|cases)\s+with\s+(?:\w+[- ]){0,3}?endometriosis/i,
      /endometriosis\s*\(n\s*=\s*(\d+)\)/i,
      /(\d+)\s+(?:\w+\s+)?(?:endometriosis|EMS|EMT)\s+(?:patients|subjects|cases)/i,
    ]),
    n_controls: firstInt(text, [/(\d+)\s+(?:\w+\s+){0,2}?controls?\b/i, /controls?\s*\(n\s*=\s*(\d+)\)/i, /\(n\s*=\s*(\d+)\)\s+without/i]),
    sensitivity: sens?.v ?? null,
    specificity: spec?.v ?? null,
    reference_standard: /laparoscop/i.test(text) ? 'laparoscopy' : /histolog|patholog/i.test(text) ? 'histology' : null,
    evidence_quote: quote,
  };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const arg = (k) => { const i = process.argv.indexOf('--' + k); return i > 0 ? process.argv[i + 1] : null; };
  const out = JSON.parse(readFileSync(arg('in'), 'utf8')).map(extract);
  writeFileSync(arg('out'), JSON.stringify(out, null, 2));
  console.log(`baseline: wrote ${out.length} records to ${arg('out')}`);
}
