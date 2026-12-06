# EndoEvidence: a living evidence map for non-invasive endometriosis diagnostics

*Women's Health Research Acceleration Challenge: project writeup*

EndoEvidence turns public PubMed abstracts on non-invasive endometriosis tests into a searchable table: biomarker, sample type, participants, sensitivity, specificity, reference standard, and the supporting sentence from the abstract. It is a research tool, not a diagnostic, and gives no advice about any patient.

## 1. Problem and relevance in women's health

Endometriosis affects an estimated 10% of reproductive-age women, about 190 million people worldwide [1]. Diagnosis takes 6.8 years on average, and between 1.5 and 11.4 years depending on the country [2]. The long-standing reference test, laparoscopy, is surgery. The 2022 ESHRE guideline no longer treats it as the gold standard [3], yet a Cochrane review of 49 imaging studies found no imaging method accurate enough to replace surgery for overall pelvic endometriosis [4]. A reliable non-invasive test is still missing.

The search for one has produced a literature nobody can keep in view:

- The Cochrane review of blood biomarkers covered 141 studies, 15,141 participants and 122 biomarkers. None consistently met the criteria for a replacement or triage test. Its search ended in July 2015 [5].
- A 2024 systematic review counted 1,107 candidate biomarkers in 447 articles. Only 74 were reported by two or more independent teams, and none was clinically validated [6].
- A systematic review takes a mean of 67.3 weeks from registration to publication [7].

A researcher planning a biomarker study must rely on an old synthesis or repeat months of manual extraction. EndoEvidence keeps that comparison table current and traceable.

## 2. Approach and implementation of Claude Code

**What the MVP does.**

1. Searches PubMed through the public NCBI E-utilities interface.
2. Sends each abstract to Claude with one fixed prompt that returns structured fields plus a verbatim supporting quote. Claude must use only the abstract and leave a field blank instead of guessing.
3. Serves the results as a searchable, filterable table, with a detail panel per study and CSV download of the current view.

A live demo is at https://costello88.github.io/endoevidence/. It also has a "Replicated biomarkers" view, which counts studies per AI-extracted marker name (a raw count, not a meta-analysis), and a plain-language About page. These features and two fixes noted in section 3 were added after the evaluation and are not covered by it.

The table holds 60 abstracts retrieved on 6 December 2026: the top 60 by relevance of 187 PubMed records matching a fixed query. It is a sample, not a complete map.

The verbatim quote is the main design decision: every number sits next to the sentence it came from, so a reader can check a row in seconds. The code checks that each quote appears word for word in the abstract, or marks the row unverified. All 60 rows pass, which shows the quote is real, not that the numbers are right.

**How Claude Code was used.** The whole project was built with Claude Code. One manager session started five parallel agent sessions (research, MVP, evaluation, pitch, writeup), each writing its own files in a shared folder. Inside the product, extraction runs through the `claude -p` headless command line (the `sonnet` model setting, single turn, no tools). No model was trained or fine-tuned.

## 3. Evaluation and results

**Test set.** 30 PubMed abstracts, hand-picked to cover easy, hard and trap cases: 22 diagnostic accuracy studies and 8 that are not. The gold labels were drafted by AI (Claude) and have not yet been reviewed by a domain expert, so the results measure agreement with an AI-drafted answer key. One record moves a metric by 3 to 5 points.

**Baseline.** A regular-expression extractor: the cheap alternative a developer would try first.

**Scoring.** Sensitivity and specificity must be within 1 point of gold; counts and sample type must match exactly; where gold is blank, only a blank is correct.

**Two runs.** We ran EndoEvidence twice with the same prompt and model. The runs disagree: 12 of 180 scored fields changed, in 7 of 30 records. We report the range.

| Metric | Regex baseline | EndoEvidence (two runs) |
|---|---|---|
| Is a diagnostic accuracy study | 28/30 | 27-28/30 |
| Sample type | 20/22 | 19-21/22 |
| Sensitivity | 19/21 | 19-20/21 |
| Specificity | 14/20 | 18-19/20 |
| Number of cases | 9/17 | 15-16/17 |
| Number of controls | 8/14 | 14/14 |
| Left blank where gold is blank | 46/51 | 48-51/51 |
| Biomarker names, F1 | 53% | 93-96% |
| Total errors | 51 | 10-19 |

**What the numbers say.** The clear gain over regex is in biomarker names and participant counts. Specificity is probably better, but not proven at this sample size. Sensitivity and study-type classification show no clear gain: when an abstract states one sensitivity with a percent sign, a regex finds it.

**Where EndoEvidence fails, across both runs.**

- **Saliva filed as "other"** (3 errors, repeat run only). The prompt never named saliva. Fixed after the evaluation, not re-scored.
- **Numbers filled in on a non-diagnostic paper** (4 errors, repeat run only). A paper on a marker for sepsis after surgery was correctly flagged as not diagnostic, but its 88% and 90% were still entered. The table now shows such rows as "n/a".
- **Wrong case count** (both runs): 153 reported where the test targets a subtype with 16 cases. A result from 16 women then looks like a large study. This is the most misleading error found.
- **Best marker kept, weaker one dropped** (2 errors per run). Of two markers reported side by side, the better one is kept, so the map looks more optimistic than the literature.
- **Imaging and subtype studies marked non-diagnostic** (4 to 5 errors per run). These test for a feature within women who already have endometriosis, so the gold label is itself debatable.

The baseline's typical failure is a confident wrong number. EndoEvidence's is a blank, a wrong category or a flattering choice of headline result.

## 4. Limitations and responsibility

- **Abstracts, not full text.** Values reported only in the body of a paper are missed. Of the 22 diagnostic abstracts in the gold set, 11 do not say how endometriosis was confirmed.
- **Gold labels are AI-drafted and unverified**, and the test set is small and hand-picked.
- **Labeller and system are the same model family.** Claude wrote the gold labels and Claude does the extraction, so shared blind spots count as agreement. The scores are probably optimistic.
- **Not a held-out test.** The gold labels and labelling rules sat in the shared project folder while the extraction prompt was being written.
- **Results vary between runs**, and each abstract is reduced to one test chosen by the model.
- **Research use only.** The table does not diagnose, screen or triage anyone and must not be used for decisions about an individual patient.
- **No quality appraisal.** Sorting rows by sensitivity would compare studies that are not comparable.
- **Bias in the source literature.** A meta-analysis found Black women less likely than White women to be diagnosed with endometriosis (odds ratio 0.49) [8]; whether that reflects biology or unequal access to diagnosis is unresolved. Most blood biomarkers have been assessed by one or a few studies [5].

**Privacy.** Only public PubMed abstracts are processed. No patient or personal data.

**Human oversight.** Language-model extraction should not be used unchecked: one published test found Claude 2 96.3% accurate on 10 articles and still concluded that human verification remains essential [9]. Every row carries its quote and PubMed link; the table is a first draft for an expert to check.

## 5. Translation and next steps

**Users.** Academic endometriosis labs scoping prior work; diagnostics developers benchmarking a candidate test; guideline and health-technology-assessment groups watching for new evidence. These are assumptions: we have interviewed none of them.

**Buyer and market.** The paying market is small and specialist, and we have no sourced count of it. The realistic path is an open, grant-funded resource, with paid curation for diagnostics companies as a possible later step.

**Competition.** General review tools (Covidence, Rayyan, ASReview, Elicit) help a team run its own review. None ships a diagnostic-accuracy schema or a maintained endometriosis dataset. We found no living systematic review of endometriosis diagnostics, which is not proof that none exists.

**Regulatory position.** The tool summarizes literature for researchers, takes no patient data and gives no patient-specific output, so we intend it as a research-use tool, not a medical device. This is our reading, not legal advice. Recommending tests for an individual patient could make it a device under FDA's clinical decision support guidance [10]; we do not plan that.

**Workflow fit.** Researchers already extract into spreadsheets; the CSV download gives them a pre-filled sheet to correct.

**Next steps.**

1. Expert review of the gold set, then re-scoring on a fresh held-out set with two human labellers.
2. Re-run the evaluation on the current prompt and data.
3. One row per test, so weaker markers are not dropped.
4. Full-text extraction for open-access papers.
5. Scheduled re-runs of the search, and interviews with potential users.

## References

1. World Health Organization. Endometriosis fact sheet, 15 October 2025. https://www.who.int/news-room/fact-sheets/detail/endometriosis
2. Fryer J, Mason-Jones AJ, Woodward A. Scoping review of diagnostic delay in endometriosis. *Health Care for Women International*, 2024. https://eprints.whiterose.ac.uk/id/eprint/218778/
3. Becker CM et al. ESHRE guideline: endometriosis. *Human Reproduction Open*, 2022. https://pubmed.ncbi.nlm.nih.gov/35350465/
4. Nisenblat V et al. Imaging modalities for the non-invasive diagnosis of endometriosis. *Cochrane Database of Systematic Reviews*, 2016. https://www.cochrane.org/evidence/CD009591_imaging-tests-non-invasive-diagnosis-endometriosis
5. Nisenblat V et al. Blood biomarkers for the non-invasive diagnosis of endometriosis. *Cochrane Database of Systematic Reviews*, 2016. https://pubmed.ncbi.nlm.nih.gov/27132058/
6. Brulport A et al. Multi-tissue systematic review of endometriosis biomarkers. *Reproductive Biology and Endocrinology*, 2024. https://pmc.ncbi.nlm.nih.gov/articles/PMC10858544/
7. Borah R et al. Analysis of the time and workers needed to conduct systematic reviews. *BMJ Open*, 2017. https://pubmed.ncbi.nlm.nih.gov/28242767/
8. Bougie O et al. Influence of race/ethnicity on prevalence and presentation of endometriosis. *BJOG*, 2019. https://pubmed.ncbi.nlm.nih.gov/30908874/
9. Konet A et al. Performance of two large language models for data extraction in evidence synthesis. *Research Synthesis Methods*, 2024. https://pubmed.ncbi.nlm.nih.gov/38895747/
10. US Food and Drug Administration. Clinical Decision Support Software guidance. https://www.fda.gov/regulatory-information/search-fda-guidance-documents/clinical-decision-support-software

**Tools and data credited.** PubMed and the NCBI E-utilities (US National Library of Medicine) for abstracts; Claude and Claude Code (Anthropic) for building the project and for the extraction step. The code uses Node.js with no third-party libraries.
