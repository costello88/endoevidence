# EndoEvidence MVP

A living evidence map for non-invasive endometriosis diagnostics. It pulls public PubMed abstracts, uses Claude to extract structured fields, and serves a searchable, sortable table.

**Research use only. Not for diagnosis.** All fields are AI-extracted from abstracts and need human verification against the source paper.

## Requirements

- Node 24+ (no npm install, zero dependencies)
- The `claude` CLI, installed and signed in (used headless via `claude -p`; no `ANTHROPIC_API_KEY` needed)

## Run (from the repo root)

```
node app/server.mjs                 # table at http://localhost:3000 (uses the shipped app/data/records.json)
node app/server.mjs --port 3210     # other port
node app/selfcheck.mjs              # asserts records.json matches the data contract
```

Rebuild the data:

```
node app/fetch.mjs --max 60 --out app/data/abstracts.json
node app/extract.mjs --in app/data/abstracts.json --out app/data/records.json
```

CLI contracts:

```
node app/fetch.mjs --query "..." --max N --out abstracts.json    # writes [{pmid,title,year,abstract}]
node app/extract.mjs --pmids 123,456 --out file.json             # writes a JSON array of records
```

`extract.mjs` options: `--model sonnet` (default), `--concurrency 4`, `--force` (ignore the cache). With `--pmids`, abstracts come from `app/data/abstracts.json` when present, otherwise they are fetched from PubMed.

## How it works

1. `fetch.mjs`: NCBI E-utilities `esearch` (relevance order) + `efetch`, no API key, at most 2.5 requests/second with backoff on HTTP 429/5xx. Default query (set in `DEFAULT_QUERY`): endometriosis in the title, plus biomarker / non-invasive, diagnos*, sensitivity and specificity in title/abstract, reviews excluded.
2. `extract.mjs`: one `claude -p` call per abstract with the instructions in `prompt.txt` (JSON only, abstract text only, null instead of guessing). The call runs with `--safe-mode --tools ""`, so it is a plain single-turn completion. `pmid`, `title` and `year` are copied from PubMed, never from the model.
3. Checks on each answer: JSON parses, schema is valid (types, enum, 0-100 ranges), and `evidence_quote` occurs in the abstract (case- and whitespace-insensitive). One retry if any check fails. Valid answers are cached in `app/data/cache/<pmid>.json`.
4. `server.mjs` serves `public/index.html` and `/api/records` on 127.0.0.1 only.

## Record format

The shared data contract, plus two extra fields:

- `quote_verified` (boolean, always present): the quote was found verbatim in the abstract.
- `extraction_error` (string, only on failure): Claude gave no valid answer after the retry. The record then holds nulls and is not cached.

## Results of the shipped run (2026-12-06, model alias `sonnet`)

- Query matched 187 PubMed records; the top 60 by relevance were fetched, all with abstracts.
- 60/60 extracted, 0 failures, 0 unverified quotes, no rate limits hit.
- 54 classified as diagnostic accuracy studies; 43 have both sensitivity and specificity.
- In all 43, the extracted numbers appear literally inside the evidence quote.
- Sample types: blood 24, other 11, imaging 7, saliva 6, not stated 6, urine 3, endometrial 3.

## Changes made after the evaluation (not re-scored)

The scores in `eval/` describe the first prompt and the first `records.json`. Three changes were made afterwards, based on the failure analysis in `eval/results.md`. **The evaluation has not been rerun, so there is no measured accuracy for the current prompt or data.**

1. `prompt.txt`: the sample-type rule now names every allowed value (it did not mention saliva or urine, so some saliva tests were filed as "other").
2. The 19 records whose sample type was "other" or missing were re-extracted with the new prompt (`--force`); the other 41 are unchanged from the evaluated run.
   - 4 sample types changed: 1 other -> saliva, 1 not stated -> urine, 2 other -> not stated (a questionnaire and an FTIR spectroscopy study).
   - 2 records also changed in other fields, which shows run-to-run variation in which result the model treats as the headline test: PMID 35453583 switched from the 3-marker panel (sensitivity 90.9) to the urine-only pair (81.8); PMID 38792407 went from 95/96 to not reported, because the abstract gives two values per metric for age subsets.
3. Table UI: rows that are not diagnostic accuracy studies no longer show biomarkers, sample type, sensitivity or specificity (shown as "n/a") and are left out of sorting and filtering on those fields. The raw values stay in `records.json`.

## Known limits

- **Accuracy is not measured here.** A verified quote proves the text exists in the abstract. It does not prove the numbers belong to the right test or cohort. See `eval/` for validation against hand labels.
- Abstracts only. Values reported only in the full text are missing (null).
- One headline test per abstract. Studies reporting several tests or cut-offs are reduced to one row, and that choice is a model judgement.
- 60 of 187 matching records, so this is a sample, not a complete map. The query needs "sensitivity" and "specificity" in the abstract, which favours studies that report them.
- Biomarker names are kept as written in each abstract and are not normalised (e.g. "CA-125" vs "CA125").
- Meta-analyses and reviews are labelled as not diagnostic accuracy studies (primary studies only).
- XML is parsed with regular expressions tuned to PubMed's efetch format.
- The cache is keyed by PMID only. After editing `prompt.txt` or changing the model, rerun with `--force`.
