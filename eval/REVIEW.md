# Gold-label review sheet (about 15 minutes)

**Status: AI-drafted, not yet verified by a human expert.** Claude labelled all 30 records in `eval/gold.json` on 2026-12-06 from the abstract text only. Until someone with domain knowledge signs this sheet, every number in `eval/results.md` means "agreement with an AI-drafted answer key", not "accuracy".

How to review: open the abstract (`https://pubmed.ncbi.nlm.nih.gov/<PMID>/`), check the label, edit `eval/gold.json` if you disagree, then run `node eval/run.mjs`. Sign at the bottom.

## 1. Three rules to confirm first (2 minutes)

These decide many labels at once. If you disagree with one, tell us and we relabel.

| # | Rule used | Records affected |
|---|---|---|
| R1 | Meta-analyses and reviews are **not** diagnostic accuracy studies, even when they report pooled sensitivity/specificity. All fields null. | 32096023 (pooled 0.86 / 0.88), 32143439 |
| R2 | Counts are labelled only when the abstract states them. No arithmetic (e.g. "971 patients, 77% prevalence" gives null, not 748). | 41147827, 37509088, 33601073, 39684780 |
| R3 | The "headline test" is the combination or model the title and conclusion promote. Where two results are equally defensible, the second is listed in `also_accept` and scored as correct too. | see section 2 |

## 2. Labels I am least sure about (10 minutes, most doubtful first)

| PMID | What I labelled | Why it could be wrong |
|---|---|---|
| 38792407 | GIMA: sens 95, spec 96 (also accept 91 / 95), cases 43 (also 92), controls 62 | The sentence "95%/91% sensitivity and PPV, 96%/95% specificity and NPV ... respectively, for age subsets" can be read two ways: two age subsets, or sensitivity/PPV pairs. I could not tell from the abstract. |
| 38677096 | `is_diagnostic_accuracy_study: true`, cases 16, sens 100, spec 100 | The test separates superficial peritoneal endometriosis from other endometriosis phenotypes. Every participant has endometriosis, so a strict reader would say this is not "endometriosis vs no endometriosis" and label it false. |
| 34338850 | `false`, all null | It reports sensitivity 88% / specificity 90% for CRP, but for septic complications after surgery, not for diagnosing endometriosis. Labelled false as a deliberate trap. A reader could call it a diagnostic accuracy study of a different target. |
| 33601073 | sens 100, spec 100 (miR-200c); also accept 78.95 / 49.12 (miR-34a-5p) | Two markers reported side by side, no single headline. A 100% / 100% result from an abstract with no sample size also deserves a sceptical look. |
| 35453583 | sample type "urine" (also "other"), biomarkers VDBP + A1AT + CA125, sens 90.9 (also 81.8), spec 76.5 | The best panel mixes serum CA125 with two urinary markers; the urine-only pair scores 81.8 / 76.5. Reference standard is clinical diagnosis, not surgery, and the cohort includes adenomyosis. |
| 38592313 | Arginase-1 vs healthy controls: sens 90, spec 81, controls 53 (also accept the operated-control result 61 / 95, controls 22 or 75) | Two cut-offs against two control groups. I chose the first one reported. The operated-control comparison is arguably the clinically relevant one. |
| 29158158 | MR enterography, multifocal lesions: sens 57, spec 89 (also 46 / 92 for multicentric); counts null | Reported as fractions (0.57), for two lesion patterns and two imaging methods. All 47 patients have bowel endometriosis, so "cases/controls" do not map cleanly. |
| 34241976 | MRI sliding sign: sens 90, spec null, cases 29, controls 14 (also null) | Reference standard is ultrasound, not surgery. "29 with fixed pelves" is my reading of who counts as a case. Specificity is not in the abstract. |
| 40053518 | sens null, spec null, biomarkers miR-135a and miR-340 | Only ranges across 16 miRNAs are given (64 to 88%, 56 to 88%), so no headline value. The two named miRNAs are just the lowest and highest AUC; an empty biomarker list or "16 miRNAs" would be equally fair. |
| 39199287 | sample type "other" (also accept "blood") | Menstrual blood. The contract has no category for it. |
| 41475653 | cases 923 (also 1140), controls null (also 259 or 42), biomarker "transvaginal ultrasound" | Target is deep endometriosis (923) but 1,140 had any endometriosis. For imaging studies I put the index test in `biomarkers`; the contract does not say what belongs there. |
| 37236244 | CA-125 + ANXA5: sens 73, spec 100 (also 98 for CA-125 alone) | ANXA5 alone was not significant, so the "combination" adds 2 points of specificity on 49 controls. Reference standard not stated for controls. |
| 39684780 | JUP + CA125: sens 19, spec 100, counts null | Sensitivity "at 19%" is stated once without saying exactly which test it belongs to; I assigned it to the combination. 199 patients include 20 with ovarian cancer; case/control split not given. |
| 37509088 | CA125 + BDNF: sens 46.2, spec 100, counts null | The test also uses six clinical variables, which I did not list as biomarkers. Only cohort totals (204, 79) are stated. |
| 42574934 | biomarker "Endotest" (also accept any miRNA name), controls null (also 14) | 14 controls is 134 minus 120, not stated. Specificity 33% therefore rests on about 14 women. |

## 3. Labels I am confident about (skim, 3 minutes)

Clear single-test studies: 35160066, 41147827, 37409787, 41226430, 35366691, 38050316, 35341703, 2245945.
Clear non-diagnostic papers: 28525302 and 35717987 (drug trials), 34899597, 38505548, 36431203 (reviews).

## 4. Known weaknesses of this gold set

- 30 abstracts chosen by an AI from three PubMed searches, not a random sample. It over-represents papers that report sensitivity and specificity in the abstract, and includes three saliva-miRNA papers from one research group.
- One labeller, no second annotator, so no inter-rater agreement.
- `reference_standard` and `evidence_quote` are labelled but not scored.
- `also_accept` makes scoring more lenient on ambiguous abstracts. It was written before any system was scored and has not been edited since.

## Sign-off

Reviewed by: ______________________  Date: __________  Records changed: __________

## Added after scoring (labels were not changed)

EndoEvidence disagreed with the gold label on study type for three records. The gold label, not the system, may be the one that is wrong. Please check these first:

| PMID | Gold | EndoEvidence | Question for the reviewer |
|---|---|---|---|
| 34241976 | diagnostic | not diagnostic (both runs) | MRI vs ultrasound for pelvic mobility in women being staged for endometriosis. Diagnostic accuracy study or not? |
| 29158158 | diagnostic | not diagnostic (both runs) | MR enterography for multifocal bowel lesions; all patients have bowel endometriosis. Same question. |
| 38677096 | diagnostic | diagnostic in run 1, not in the repeat | Saliva signature for a subtype among women with endometriosis. Same question. |
