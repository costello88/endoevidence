# EndoEvidence: research brief

Research agent, 2026-12-06. Every figure links to its source in [Sources](#sources). Items marked **(assumption)** or **(not sourced)** are not evidence.

## Top 5 facts to reuse

1. Endometriosis affects roughly 10% of reproductive-age women, about 190 million worldwide [S1].
2. Diagnosis takes an average of 6.8 years (range 1.5 to 11.4 years across countries) [S2].
3. The last Cochrane review of blood biomarkers covered 141 studies, 15,141 participants and 122 biomarkers, and found none accurate enough for clinical use. Its evidence is current only to July 2015 [S6].
4. A 2024 systematic review found 1,107 candidate biomarkers in 447 articles, and none clinically validated [S11].
5. A systematic review takes a mean of 67.3 weeks from registration to publication, so manual synthesis cannot keep pace with this literature [S12].

## 1. The need

- **Prevalence.** About 10% of reproductive-age women, roughly 190 million people [S1].
- **Diagnostic delay.** Average 6.8 years, range 1.5 to 11.4 years, with large differences between countries [S2]. A 2024 systematic review of 17 observational studies concluded the delay persists and is driven mainly at the physician stage [S3].
- **Reliance on laparoscopy.** The 2016 Cochrane reviews described laparoscopy as the diagnostic gold standard [S7]. The 2022 ESHRE guideline no longer recommends it as the gold standard: it is reserved for patients with negative imaging in whom empirical treatment failed [S4]. Imaging detects ovarian and deep disease well but no imaging test met the criteria to replace surgery for overall pelvic endometriosis [S9]. A reliable non-invasive test is therefore still missing.
- **Burden and cost.** The EndoCost study (909 women, 10 countries) found an average annual cost of €9,579 per woman; productivity loss (€6,298) was double the healthcare cost (€3,113) [S5].
- **Under-served research.** One peer-reviewed analysis put expected 2022 NIH endometriosis funding at $16 million, 0.038% of the NIH budget, about $2 per patient per year, against about $130 per patient for Crohn's disease [S13]. An advocacy group reports $28 million for FY2024 [S14]. Sources use different years and denominators, so treat these as approximate.

## 2. The research bottleneck

The definitive evidence syntheses are old, and the literature has kept growing.

| Cochrane review | Scope | Finding |
|---|---|---|
| Blood biomarkers (2016) [S6] | 141 studies, 15,141 participants, 122 biomarkers | None met criteria for a replacement or triage test. Most markers assessed by one or a few studies; low methodological quality. |
| Endometrial biomarkers (2016) [S7] | 54 studies, 2,729 participants | Most studies of poor methodological quality. |
| Urinary biomarkers (2015) [S8] | 5 accuracy studies, 4 biomarkers | Research use only. |
| Imaging (2016) [S9] | 49 studies, 4,807 women | Good for ovarian and deep disease; not for overall pelvic disease. |
| Combined tests (2016) [S10] | 15 different combinations | No pooling possible: every study tested a different combination. |

- **Age.** These reviews are about ten years old; the blood review's search ended July 2015 [S6]. We found no updated Cochrane version (search result, not proof of absence).
- **Heterogeneity.** In the blood review, 22 biomarkers gave conflicting results across studies [S6]. The 2024 multi-tissue review found 1,107 candidate biomarkers in 447 articles, only 74 replicated across compartments by at least two independent teams, and none clinically validated. Its search ended September 2022 [S11].
- **Time cost.** Systematic reviews registered in PROSPERO took a mean of 67.3 weeks to complete and publish, with teams of about five people [S12].

Net: a researcher starting a new biomarker study today must either rely on a 2015 search or redo months of manual extraction.

## 3. Competition

**Systematic-review tools (general purpose).**

- **Covidence**: full fixed workflow including data extraction; paid (basic plan listed at $289/year), free to Cochrane authors [S15][S16].
- **Rayyan**: mainly reference screening; free tier limited [S15][S16].
- **ASReview**: open-source active-learning screening; no built-in data extraction [S16].
- **Elicit**: LLM extraction from papers. A 2025 comparison with human reviewers found it only partly correct; some variables still needed a human [S17].

None of these ships a domain schema for diagnostic accuracy (sensitivity, specificity, reference standard, disease stage) or a pre-built, maintained endometriosis dataset. The user still has to run the review.

**Diagnostics companies** (potential users, not direct competitors).

- **Ziwig Endotest** (saliva microRNA): a trade-press feature reports 83% sensitivity and 95% specificity in 436 cases [S18]. NICE draft guidance (2026) recommends Endotest and Endosure for NHS use during a 3-year evidence-collection period, noting no accuracy evidence yet from NHS primary care [S19][S20]. Final guidance status not confirmed.
- **DotLab DotEndo** (blood microRNA): NICE noted one peer-reviewed accuracy study and insufficient evidence for NHS funding [S20].
- **Hera Biotech MetriDx**, **Proteomics International PromarkerEndo**: accuracy claims found only in news coverage, not verified against peer-reviewed data [S18].

**Living systematic reviews.** Our search found no living systematic review of endometriosis diagnostics or biomarkers. This is a search result, not proof that none exists.

**How EndoEvidence differs.** Domain-specific, continuously refreshable from PubMed, structured for diagnostic accuracy, open, and each row links back to its abstract for verification. It is a map of the evidence, not a replacement for a review.

## 4. Translation

**Adopters and buyers.**

| Who | Why they would use it | Pays? |
|---|---|---|
| Academic endometriosis labs | Scope prior work before a study or grant; seed a systematic review | Unlikely; free and open-source |
| Diagnostics developers | Benchmark a candidate test against published markers; landscape for regulatory and investor documents | Plausible buyer **(assumption)** |
| Guideline bodies and HTA groups (ESHRE, NICE, Cochrane authors) | Surveillance: detect when new evidence justifies an update | Partnership more likely than purchase **(assumption)** |
| Funders and advocacy groups | See which markers are replicated and where gaps are | Grant funding **(assumption)** |

**Market assumptions (all assumptions, none validated with interviews).**

- The paying market is small and specialist: tens of diagnostics companies and a few hundred research groups. We found no source for these counts **(not sourced)**.
- Analyst estimates of the endometriosis diagnostics market disagree widely, from $454.8 million (2025) [S21] to $2.8 billion (2025) [S22]. This is the market our users sell into, not our own market.
- The realistic path is an open, grant-funded research resource, with possible paid curation for companies.

**Value proposition.** Turn weeks of manual abstract reading into a searchable table in minutes, kept current. Stated as a goal: our own time saving is unmeasured until the validation agent reports.

**Workflow fit.** Researchers already search PubMed, then screen and extract into spreadsheets or Covidence. EndoEvidence sits at the scoping step and should export CSV so results flow into those tools. Human extraction for a formal review still follows.

**Regulatory pathway.** EndoEvidence summarises published literature for researchers. It takes no patient data and gives no patient-specific output, so it is intended as a research-use literature tool, not a medical device. This is our reading, not legal advice. What would change that: under FDA's Clinical Decision Support guidance (revised January 2026), software that gives recommendations about an individual patient is assessed against four statutory criteria, and software aimed at patients or caregivers is a device [S23]. Recommending a test for a specific patient, or ranking tests for clinical use, would move us into that territory.

## 5. Responsible use

- **Privacy.** Public PubMed abstracts via NCBI E-utilities only. No patient data, no user health data.
- **Bias in the literature.** A meta-analysis of 18 studies found Black women less likely, and Asian women more likely, to be diagnosed than White women, with significant heterogeneity and limited-quality data [S24]; whether this reflects biology or diagnostic bias is unresolved. Accuracy evidence often comes from specialist centres where prevalence is higher than in primary care [S20]. Most biomarkers are reported by a single study [S6], which is consistent with publication bias toward positive findings (our inference). The tool should show cohort setting and country where the abstract gives them, and flag single-study markers.
- **Abstract-only limit.** Abstracts often omit sample sizes, reference standard or stage. Missing fields must stay blank, never guessed.
- **Safety.** Not for clinical diagnosis or patient decisions. A table of sensitivities invites naive ranking across non-comparable studies; the interface should say so.
- **Human oversight.** LLM extraction is not reliable enough to use unchecked. One study found Claude 2 96.3% accurate on 10 articles and concluded human validation remains essential [S25]; other studies report lower figures [S17]. Every extracted row should link to its source abstract and carry an unverified/verified status.

## Sources

- [S1] WHO, Endometriosis fact sheet (Oct 2025): https://www.who.int/news-room/fact-sheets/detail/endometriosis
- [S2] Fryer et al. 2024, scoping review of diagnostic delay, Health Care for Women International: https://eprints.whiterose.ac.uk/id/eprint/218778/
- [S3] De Corte et al. 2024, systematic review of diagnostic delay: https://pmc.ncbi.nlm.nih.gov/articles/PMC11625652/
- [S4] ESHRE guideline: endometriosis (2022): https://pubmed.ncbi.nlm.nih.gov/35350465/
- [S5] Simoens et al. 2012, The burden of endometriosis, Human Reproduction: https://boris.unibe.ch/115995/1/des073.pdf
- [S6] Nisenblat et al. 2016, Cochrane, blood biomarkers: https://pubmed.ncbi.nlm.nih.gov/27132058/
- [S7] Gupta et al. 2016, Cochrane, endometrial biomarkers: https://pubmed.ncbi.nlm.nih.gov/27094925/
- [S8] Cochrane, urinary biomarkers (CD012019): https://www.cochrane.org/evidence/CD012019_urinary-biomarkers-non-invasive-diagnosis-endometriosis
- [S9] Cochrane, imaging (CD009591): https://www.cochrane.org/evidence/CD009591_imaging-tests-non-invasive-diagnosis-endometriosis
- [S10] Cochrane, combined tests (CD012281): https://www.cochrane.org/CD012281/MENSTR_combination-different-types-tests-non-invasive-diagnosis-endometriosis
- [S11] Brulport et al. 2024, multi-tissue biomarker systematic review: https://www.ncbi.nlm.nih.gov/pmc/articles/PMC10858544/
- [S12] Borah et al. 2017, time to complete a systematic review, BMJ Open: https://pubmed.ncbi.nlm.nih.gov/28242767/
- [S13] Ellis et al. 2022, Frontiers in Global Women's Health: https://www.frontiersin.org/articles/10.3389/fgwh.2022.902371/full
- [S14] Endometriosis Foundation of America, FY2024 NIH funding: https://www.endofound.org/why-january-25th-matters-womens-health-research-day-and-the-fight-for-endometriosis-funding
- [S15] Kellermeyer et al. 2018, Covidence and Rayyan: https://www.ncbi.nlm.nih.gov/pmc/articles/PMC6148615/
- [S16] Review-tool comparison table (pricing, limits): https://pmc.ncbi.nlm.nih.gov/articles/PMC12366998/table/T3
- [S17] Elicit vs human data extraction, 2025: https://www.ncbi.nlm.nih.gov/pmc/articles/PMC12462964/
- [S18] Pharmaceutical Technology, non-invasive endometriosis diagnostics feature: https://www.pharmaceutical-technology.com/features/non-invasive-diagnostics-in-endometriosis-at-the-cusp-of-a-turning-point/
- [S19] NICE news, new technologies for endometriosis diagnosis (2026): https://nice.org.uk/news/articles/new-technologies-for-endometriosis-diagnosis-in-primary-care
- [S20] NICE HTG10877 consultation document: https://www.nice.org.uk/guidance/gid-htg10877/documents/consultation-document
- [S21] Grand View Research, endometriosis diagnostics market: https://www.grandviewresearch.com/industry-analysis/endometriosis-diagnostics-market-report
- [S22] Market Intelo, endometriosis diagnostics market: https://marketintelo.com/report/endometriosis-diagnostics-market
- [S23] FDA, Clinical Decision Support Software guidance: https://www.fda.gov/regulatory-information/search-fda-guidance-documents/clinical-decision-support-software
- [S24] Bougie et al. 2019, race/ethnicity and endometriosis, BJOG: https://pubmed.ncbi.nlm.nih.gov/30908874/
- [S25] Gartlehner et al. 2024, LLM data extraction in evidence synthesis: https://pubmed.ncbi.nlm.nih.gov/38895747/

**Verification note.** Figures were taken from web-search result summaries of these pages on 2026-12-06; the pages were not each opened and read in full. Before quoting a number in the writeup or deck, open its link. Author names in the source list for S7, S13, S15 and S25 are from memory and should be checked against the page. Known wrinkles: S11's methods mention 387 articles at one screening step versus 447 in the abstract; S7 reports 27 accuracy studies in PubMed and 26 in the Cochrane summary; the 10-country detail for S5 is from memory.
