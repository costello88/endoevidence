# QA of the new app features

Tested 2026-12-06 22:32 to 22:35 CET by the validation session. Nothing in `app/` or `docs/` was edited. Server run on port 3299 and stopped afterwards.

## Result: all features pass, 0 blocking defects, 5 non-blocking defects

| Check | Result | Evidence |
|---|---|---|
| `node app/selfcheck.mjs` | PASS | exit 0, "60 records valid", 54 diagnostic, 0 unverified quotes, 0 extraction failures |
| `node eval/run.mjs` | PASS | exit 0, scorer self-test ok, table unchanged from the earlier run |
| `GET /` | PASS | 200, text/html, 18,839 bytes, byte-identical to `app/public/index.html` |
| `GET /api/records` | PASS | 200, application/json, byte-identical to `app/data/records.json` |
| `GET /about.html` | PASS | 200; links back to `index.html` |
| Unknown paths | PASS | `/records.json` and an encoded `../extract.mjs` both return 404 |
| Static build | PASS | `docs/index.html`, `docs/records.json`, `docs/about.html` are byte-identical to their sources in `app/` |
| New controls present in both pages | PASS | `#cards`, `#detail`, `#csv`, `#viewMarkers`, `#markersView`, `readUrl`, `writeUrl`, `#aboutLink` each found once in `app/public/index.html` and in `docs/index.html` |
| Summary cards | PASS | In a browser: saliva filter shows "5 / 60 studies in view", 5 diagnostic, 4 with both values, "saliva 5" |
| Row detail panel | PASS | Clicking a row opens the dialog with all fields, quote and PubMed link; Close works |
| CSV download | PASS | Captured the generated file: header plus one line per row in view, quoted, hidden fields exported empty |
| Filters in the URL | PASS | Setting marker + sample writes `?marker=CA-125&sample=saliva`; loading `?sample=saliva&sort=year&dir=asc&marker=mirna` restores both filters, 3 rows, years ascending, `aria-sort="ascending"` |
| Replicated-biomarkers view | PASS (logic), see defects 1 and 2 | `?view=biomarkers` shows exactly the 3 groups computed by hand |
| No sensitivity/specificity shown for non-diagnostic records | PASS, see defect 3 | Code: `view()` at `app/public/index.html:128` nulls sensitivity, specificity, biomarkers and sample type before anything renders, sorts, filters or exports (applied at line 265). Browser: PMID 36411203 (stored as non-diagnostic with 100 / 100) renders "n/a" in both cells, in the detail panel and empty in the CSV |
| Browser console | PASS | no errors |

### Replicated biomarkers, checked by hand against `app/data/records.json`

| Biomarker | Records containing the name (hand count) | Hand range, sensitivity | Hand range, specificity | Page shows |
|---|---|---|---|---|
| CA125 | 39684780 (19 / 100), 36984500 (88 / 80), 37509088 (46.2 / 100), 33064040 (96.5 / 84.6) | 19 to 96.5 | 80 to 100 | 4 studies, 19 – 96.5, 80 – 100. Match |
| BDNF | 37509088 (46.2 / 100), 36415495 (66.7 / 64.3) | 46.2 to 66.7 | 64.3 to 100 | 2 studies, 46.2 – 66.7, 64.3 – 100. Match |
| CA-125 (third group) | 34955008 (none), 37236244 (73 / 100), 32046464 (71.2 / 80.8) | 71.2 to 73 | 80.8 to 100 | 3 studies, 71.2 – 73, 80.8 – 100. Match |

## Defects, most serious first

1. **Panel results are shown as if they were the single marker's accuracy.** `app/public/index.html:232` (`range`) takes each record's headline sensitivity/specificity and lists it under every biomarker in that record. In the current data all seven CA-125/CA125 records are multi-marker panels: the "CA125 19 – 96.5" row is JUP + CA125 (19), symptoms + CA125 + BMI (88), CA125 + BDNF + clinical variables (46.2) and a four-marker panel (96.5). None is CA-125 alone. The note at line 106 warns about "different studies, populations and cut-offs" but not about panels. A reader will take the row as "CA-125 has 19 to 96.5% sensitivity". Fix options: add "values are for the whole test, which may combine several markers" to the note, or only use records where the biomarker is the sole entry.
2. **The most replicated marker is split in three.** `app/public/index.html:228` groups by exact lower-cased name, so `CA125` (4 studies), `CA-125` (3) and `serum CA-125` (1, PMID 24283984, not shown at all) are separate. The true count is 8 studies. The note at line 106 discloses this, so it is honest, but the headline of the view understates replication. Stripping punctuation and a leading "serum/plasma/urinary" before grouping would merge them.
3. **Hidden numbers still appear in the quote of a non-diagnostic row.** `app/public/index.html:171` (table) and `:218` (detail) show `evidence_quote` for every record. For PMID 36411203 the cells say "n/a" but the quote reads "sensitivity, specificity and area under the curve of 100%". `view()` at line 128 also leaves `n_cases` (153) and `reference_standard` visible, although the detail panel says "test fields hidden" (line 210). Only reachable with "Diagnostic accuracy studies only" unticked. The CSV carries the same quote and count.
4. **The shipped prompt is not the prompt that produced the shipped data or the evaluation.** `app/prompt.txt` was edited at 19:01 (line 21, sample-type rule now names saliva and urine). The cache key at `app/extract.mjs:71` is the PMID only, and `app/data/cache` was last written at 18:35, so `records.json` (19:05) was built from extractions made with the old prompt. `eval/results.md` also scored the old prompt. Nothing on screen is wrong because of this, but the writeup must not claim the fixed prompt was evaluated, and a `--force` re-extract would change records.
5. **Default sort puts the most flattering studies first.** `app/public/index.html:130` sorts by sensitivity, descending. The first screen is the 100% results, which the evaluation found are the small or subtype studies (for example PMID 38677096, 16 cases). Cosmetic, but it shapes the first impression in a demo.

## Not tested

- Real file download to disk (the CSV was captured in-page, not saved). The click on a detached link at `index.html:251-252` is the usual pattern but was not tried in Firefox or Safari.
- `docs/index.html` on GitHub Pages itself. The fallback from `/api/records` to `records.json` (line 264) was read, not exercised; opening the file directly from disk (`file://`) will fail to load records in most browsers.
- Mobile layout, screen readers, keyboard-only use beyond Enter opening a row.
