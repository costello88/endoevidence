## What the numbers say

- **EndoEvidence was run twice on the same 30 abstracts with the same prompt and model, and the two runs disagree.** 12 of 180 scored fields changed, in 7 of 30 records. Both runs are reported above. Quote the range, not the better run.
- **Clear gain over regex: biomarker names and sample sizes.** Biomarker F1 53% (baseline) vs 93 to 96%. Control counts 8/14 vs 14/14. Case counts 9/17 vs 15 to 16/17.
- **No clear gain: finding the sensitivity figure.** Baseline 19/21, EndoEvidence 19 to 20/21. The intervals overlap almost completely. When an abstract states one sensitivity with a percent sign, a regex finds it.
- **Specificity: probably better, not proven at n = 30.** 14/20 vs 18 to 19/20, intervals overlap (48 to 85 vs 70 to 99).
- **Study-type classification: no difference.** 28/30 for the baseline, 27 to 28/30 for EndoEvidence.
- **EndoEvidence never reported a sensitivity or specificity that disagrees with the gold value.** All of its misses on those two fields are blanks, or numbers that are real but belong to a non-diagnostic paper (one record, repeat run). In both runs, all 39 reported sensitivity/specificity values appear inside the record's own evidence quote, and all 30 quotes are verbatim passages of the abstract.

## Failure analysis: EndoEvidence

Run 1 had 10 misses in 8 records. The repeat run had 19 misses in 12 records. Every miss is in the tables at the bottom; here they are by cause.

| Cause | Run 1 | Repeat | Records | What it means for a user |
|---|---|---|---|---|
| **Saliva tests filed as "other"** | 0 | 3 | 35160066, 41147827, 42574934 | A "saliva" filter silently loses the best-known saliva test papers. Cause is visible in `app/prompt.txt`: the sample-type rule spells out blood, endometrial, imaging and other, but never saliva or urine, and ends with "anything else = other". Cheap to fix. |
| **Study type: imaging and subtype studies marked non-diagnostic** | 4 | 5 | 34241976, 29158158, 38677096 (repeat only) | These papers test how well MRI or a saliva signature detects a feature *within* women who have endometriosis (bowel lesion pattern, pelvic mobility, peritoneal subtype). The prompt defines a diagnostic study as "endometriosis vs no endometriosis", so the model's "false" is defensible and the gold label may be the wrong one (flagged in `REVIEW.md`). For the user: staging and subtype accuracy studies drop out of a diagnostic-only view, and the same paper (38677096) flipped between runs. Two of these misses are the blank sensitivity/specificity that follow from "false". |
| **Numbers filled in on a paper marked non-diagnostic** | 0 | 4 | 34338850 | The trap paper: CRP predicting sepsis after endometriosis surgery (sensitivity 88%, specificity 90%). The repeat run correctly said "not a diagnostic study" but still filled in CRP, blood, 88 and 90. Run 1 left them blank. If the table shows numbers without checking the study-type flag, a surgical-complication result appears as an endometriosis test. The app should blank or hide these fields when the flag is false. (34241976 has the same inconsistency in both runs: flag false, sensitivity 90 filled in.) |
| **Wrong population for the case count** | 1 | 1 | 38677096 | Reported 153 cases; the test targets a subtype with 16 cases. Sample size is overstated almost tenfold, so a 100% / 100% result on 16 women looks like a robust finding. This is the most misleading single error found. |
| **Best marker reported, the others dropped** | 2 | 2 | 40053518, 33601073 | When a paper reports several markers side by side, EndoEvidence keeps the best performer (miR-200c at 100% / 100%) and drops the weaker one (miR-34a-5p at 79% / 49%). The table then shows the flattering half of the paper. Gold is debatable here, but the direction of the bias matters: the map will look more optimistic than the literature. |
| **Several cut-offs or panels: which one is the headline?** | 1 | 1 | 35453583 | Run 1 took the three-marker serum plus urine panel (90.9%) and left sample type blank; the repeat took the urine-only pair (81.8%) and called it urine. Both are in the abstract. A user sees one row per paper and cannot tell that another result exists. One row per paper is a design limit, not only a model error. |
| **Ambiguous sentence: abstained** | 1 | 2 | 38792407 | "95%/91% sensitivity and PPV ... for age subsets" was read as 95/96 in run 1 and left blank in the repeat. The case count was blank in run 1 and 43 in the repeat. A blank is the safe failure, but the row changes between runs. |
| **Non-biomarker listed as a biomarker** | 1 | 1 | 37509088 | "six clinical variables" listed next to CA125 and BDNF. Arguably more complete than the gold label. Low harm. |

Things the scorer counted as correct but a reader should know:

- 38592313: EndoEvidence reported 75 controls, which is 22 + 53 added up by the model, although its prompt says never to calculate. Accepted because 75 was a pre-registered alternate.
- Five correct answers per run relied on an `also_accept` alternate (seven for the baseline). Without alternates every system scores a little lower.

## Failure analysis: regex baseline

51 misses in 22 records.

| Cause | Misses | Example | What it means |
|---|---|---|---|
| Marker not in its dictionary, or the index test is not a molecule | 14 | HSF1, Galectin-1, lncRNAs, lipids, "miRNA signature", ultrasound | A fixed list cannot name new markers, which is exactly what an evidence map of an evolving field needs. |
| Every marker mentioned is listed, not just the tested one | 5 | 35366691 adds CA-125, IL-4, IL-6 | Markers measured as background get attributed to the test. |
| Case or control count not found | 14 | "Among 134 participants, 120 had endometriosis" | Sample-size phrasing varies too much for a few patterns. |
| Wrong number picked from a list or from several cut-offs | 6 | "sensitivity, specificity and AUC were 96.7%, 100% and 98.3%" gives specificity 96.7 | It takes the first percentage after the word. Plausible-looking but wrong values, with no warning. This is the dangerous baseline failure. |
| Fractions instead of percentages | 4 | 29158158 reports 0.57, so the paper is classed non-diagnostic | Whole study missed. |
| Ranges read as a value | 2 | 40053518 "64.0% to 88.0%" gives 64 | Reports the bottom of a range as the result. |
| Trap paper taken at face value | 5 | 34338850 CRP for sepsis | Any paper with the word "sensitivity" becomes an endometriosis test. |
| Test is not a specimen it has a keyword for | 1 | 38792407 electrophysiology, sample type left blank | Minor. |

The baseline's typical failure is a confident wrong number. EndoEvidence's typical failure is a blank, a mislabelled category, or an optimistic choice of headline.

## What neither system can fix: the abstract itself

Of the 22 diagnostic abstracts in the gold set:

- 11 do not say how endometriosis was confirmed (reference standard).
- 8 do not state the number of controls, 5 do not state the number of cases.
- 1 gives sensitivity and specificity only as a range across 16 markers, 1 gives no specificity at all.

Blanks in the EndoEvidence table are therefore often correct. Filling them needs full text, which this project does not read.

## Limitations, stated plainly

1. **n = 30.** One record moves most metrics by 5 points. Intervals are wide and most pairwise differences are not statistically distinguishable.
2. **The answer key is AI-drafted and unverified.** Claude wrote the gold labels. No clinician or second annotator has checked them. `REVIEW.md` lists 15 of 30 records with a doubtful label.
3. **The labeller and the system under test are the same model family.** Gold labels and EndoEvidence extractions both come from Claude, so shared blind spots count as agreement. These scores measure agreement with an AI-drafted key and are probably optimistic. The regex baseline has no such advantage.
4. **Not a held-out test.** The labelling conventions were posted in the shared notes folder, and `gold.json` sat in the shared project folder, while the extraction prompt was being written by a parallel session. Any later prompt fix scored on these 30 abstracts is tuning on the test set.
5. **Abstracts only.** Nothing here says how well the fields match the full papers.
6. **Hand-picked sample.** Abstracts were chosen from three PubMed searches to cover easy, hard and trap cases. Not random, and it includes three saliva-miRNA papers from one group. Scores on a random PubMed sample could be higher or lower.
7. **Lenient scoring on names.** Biomarker matching is substring-based with alternates. `reference_standard` and `evidence_quote` wording are not scored.
8. **Two runs only.** Run-to-run variation is real (12/180 fields) but two runs do not measure it precisely. The app's cache hides it: a cached record never changes.
9. **The baseline is untuned**, and its patterns were written by the same agent that had just read these abstracts. That favours the baseline if anything.

## Reproduce

```
node eval/run.mjs
```

This re-runs the regex baseline live, re-scores the saved EndoEvidence outputs (`eval/endoevidence.json` from run 1, `eval/endoevidence_run2.json` from the repeat) and rewrites this file. Both were produced on 2026-12-06 with `node app/extract.mjs --in eval/abstracts.json --out <file>` (default model alias `sonnet`; the repeat used `--force` from a copy of `app/` so the app's cache was left alone). Re-extracting calls the model again and will not give identical records. To score any other output: `node eval/run.mjs --pred file.json --name Label`.
