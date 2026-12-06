#!/usr/bin/env node
// Asserts that records.json matches the shared data contract. Usage: node app/selfcheck.mjs [file]
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { validateRecord, quoteVerified } from './extract.mjs';

const APP = dirname(fileURLToPath(import.meta.url));

// The validator itself: must reject bad records and accept a good one.
const good = { pmid: '1', title: 't', year: 2020, is_diagnostic_accuracy_study: true, biomarkers: ['CA-125'], sample_type: 'blood',
  n_cases: 10, n_controls: 12, sensitivity: 87.5, specificity: 90, reference_standard: null, evidence_quote: 'q' };
assert.deepEqual(validateRecord(good), []);
assert.ok(validateRecord({ ...good, sensitivity: 187 }).length, 'out-of-range sensitivity must fail');
assert.ok(validateRecord({ ...good, sample_type: 'serum' }).length, 'unknown sample_type must fail');
assert.ok(validateRecord({ ...good, pmid: 1 }).length, 'numeric pmid must fail');
assert.ok(quoteVerified('Sensitivity  was 87%', 'the sensitivity was 87% overall'));
assert.ok(!quoteVerified('sensitivity was 88% overall', 'the sensitivity was 87% overall'));

const file = resolve(process.argv[2] ?? join(APP, 'data', 'records.json'));
const records = JSON.parse(readFileSync(file, 'utf8'));
assert.ok(Array.isArray(records) && records.length > 0, 'records must be a non-empty array');
const bad = records.map(r => [r.pmid, validateRecord(r)]).filter(([, e]) => e.length);
assert.deepEqual(bad, [], 'records violating the schema');
assert.equal(new Set(records.map(r => r.pmid)).size, records.length, 'duplicate pmids');

// Re-check every quote against the stored abstract, independently of the flag the extractor wrote.
const absFile = join(APP, 'data', 'abstracts.json');
if (existsSync(absFile)) {
  const abs = new Map(JSON.parse(readFileSync(absFile, 'utf8')).map(a => [a.pmid, a.abstract]));
  for (const r of records) if (abs.has(r.pmid))
    assert.equal(!!r.quote_verified, quoteVerified(r.evidence_quote, abs.get(r.pmid)), `quote_verified flag wrong for ${r.pmid}`);
}

const n = f => records.filter(f).length;
console.log(`OK: ${records.length} records valid in ${file}`);
console.log(`  diagnostic accuracy studies: ${n(r => r.is_diagnostic_accuracy_study)}`);
console.log(`  with sensitivity AND specificity: ${n(r => r.sensitivity !== null && r.specificity !== null)}`);
console.log(`  unverified quotes: ${n(r => !r.quote_verified)}`);
console.log(`  extraction failures: ${n(r => r.extraction_error)}`);
