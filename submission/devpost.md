# Devpost form: paste-ready answers

## Project name
EndoEvidence

## Elevator pitch (max 200 characters)
A living evidence map for non-invasive endometriosis tests: Claude turns PubMed abstracts into a searchable, quote-backed table of biomarkers, sample sizes, sensitivity and specificity.

## About the project

### Inspiration
Endometriosis affects about 10% of reproductive-age women and takes 6.8 years on average to diagnose. The reference test is surgery. Researchers have proposed more than a thousand candidate biomarkers, none clinically validated, and the main Cochrane review of blood biomarkers stopped searching in 2015. Nobody can keep the evidence in view.

### What it does
EndoEvidence searches PubMed, sends each abstract to Claude, and returns one row per study: biomarker, sample type, number of cases and controls, sensitivity, specificity, reference standard, and the exact sentence the numbers came from. The rows appear in a searchable, sortable table with summary counts, a detail panel for each study, a link to each PubMed record, and CSV download of the current view. Filters are kept in the URL, so a view can be shared as a link. A "Replicated biomarkers" view counts how many studies report each AI-extracted marker name; it is a raw count, not a meta-analysis. An About page explains the tool in plain language. Live demo: https://costello88.github.io/endoevidence/. It is a research tool, not a diagnostic.

### How we built it
The whole project was built with Claude Code: one manager session and five parallel agent sessions (research, MVP, evaluation, writeup, pitch). The tool is Node.js with no third-party libraries. Extraction runs through the `claude -p` headless command line with one fixed prompt. Data is public PubMed abstracts through the NCBI E-utilities. No patient data.

### Challenges we ran into
Two runs of the same prompt on the same abstracts disagreed on 12 of 180 fields. The model kept the best-performing marker and dropped weaker ones, and once reported 153 cases where the tested subgroup had 16. Abstracts often omit sample size and reference standard, so many blanks are correct.

### Accomplishments that we're proud of
On a 30-abstract test set, EndoEvidence made 10 to 19 errors across two runs against 51 for a regex baseline. Biomarker-name F1 was 93 to 96% against 53%. Every extracted quote is checked to appear word for word in its abstract.

### What we learned
The gain over regex is in biomarker names and participant counts, not in finding the sensitivity figure, which a regex already finds. The answer key was drafted by AI and has not been checked by a domain expert, and it comes from the same model family as the tool, so the scores are probably optimistic.

### What's next for EndoEvidence
Expert review of the answer key and re-scoring. A larger test set with two human labellers. Full-text extraction for open-access papers. Interviews with endometriosis researchers and diagnostics developers.

## Built with
claude, claude-code, node.js, javascript, pubmed, ncbi-e-utilities, html

## Links to fill in (must be public)
- GitHub repo: 
- Demo video (60 seconds or longer): 
- Pitch deck: 
- Project writeup (2-3 pages): 
