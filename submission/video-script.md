# EndoEvidence: demo video script

Length: about 1:50 (the challenge requires at least 60 seconds). One screen recording with voice-over, about 235 spoken words.
All commands are from `app/README.md` and `eval/results.md`, run from the repo root `C:\Users\jensc\wrs`.

## Before you record

1. Open a terminal in `C:\Users\jensc\wrs`, font size 18 or larger, and clear it.
2. Check `claude` is signed in: `claude -p "say ok"` should answer.
3. Open a browser window with one empty tab. Record at 1920x1080.
4. Do one dry run of shots 2 and 3 so you know how long extraction takes on your machine.

Honesty rules for the edit:

- Show only what really runs. If you speed up the extraction wait, put "sped up" on screen.
- Shots 2 and 3 fetch and extract 5 abstracts live into `demo-` files. The table in shots 4 to 6 is the shipped 60-abstract run. The narration says so. Do not imply the 60 were extracted during the video.
- `--force` in shot 3 makes the extraction really call Claude instead of reading the cache.

## Shots

| # | Time | On screen | Type or do exactly this | Narration |
|---|---|---|---|---|
| 1 | 0:00 to 0:12 | Deck slide 1 (`submission/deck/index.html`) | Nothing | "Endometriosis takes 6.8 years to diagnose on average, and the research on non-invasive tests is scattered across hundreds of papers. EndoEvidence turns that literature into one searchable table. Here it is, end to end." |
| 2 | 0:12 to 0:27 | Terminal | `node app/fetch.mjs --max 5 --out app/data/demo-abstracts.json` and wait for the line starting `PubMed matches: 187` | "Step one: fetch. This searches PubMed through the public NCBI API. 187 abstracts match our query. For this demo I pull five." |
| 3 | 0:27 to 0:50 | Terminal | `node app/extract.mjs --in app/data/demo-abstracts.json --out app/data/demo-records.json --force` and wait for the line starting `Wrote 5 records`. Cut the wait if it is long, with "sped up" on screen | "Step two: extract. Each abstract goes to Claude, through the Claude Code command line, with one fixed prompt. It returns the biomarker, sample type, patient counts, sensitivity, specificity, and a quote. The script then checks that the quote appears word for word in the abstract." |
| 4 | 0:50 to 1:02 | Terminal, then browser | `node app/server.mjs` then open `http://localhost:3000` | "Step three: the table. This is the full run we shipped: 60 abstracts, 54 of them diagnostic accuracy studies. The yellow banner says what it is: research use only, check every value." |
| 5 | 1:02 to 1:20 | Browser | Choose `saliva` in **Sample type**. Then set it back to `All`, type `CA-125` in **Biomarker contains**, and click the **Specificity %** column header to sort | "I can filter by sample type, here saliva tests. Or search for one marker, CA-125, and sort by specificity. Blank cells mean the abstract did not report that value." |
| 6 | 1:20 to 1:32 | Browser | Point at the quote under one study title, then click the title. PubMed opens in a new tab. Scroll to the same sentence in the abstract | "Every row shows the sentence its numbers came from. One click opens the paper on PubMed, so I can check the row against the source." |
| 7 | 1:32 to 1:50 | Terminal (new tab), then `eval/results.md` | `node eval/run.mjs` and show the printed table. Then open `eval/results.md` and scroll to "Every miss, per system" | "Last step: does it work? This scores the tool on 30 labelled abstracts against a regex baseline. Biomarker names: 53 percent for regex, 93 to 96 for EndoEvidence. Sensitivity: no real difference. And two runs on the same abstracts disagreed on 12 of 180 fields. Every miss is listed here. The labels are AI-drafted and still need a clinician's review." |
| 8 | 1:50 to 1:55 | Deck slide 8 | Nothing | "EndoEvidence: a research tool, not a diagnostic. Thank you." |

## After recording

- Stop the server with Ctrl+C.
- Delete the demo files if you do not want them in the submission: `app/data/demo-abstracts.json` and `app/data/demo-records.json`.
- Upload as a public video and paste the link on Devpost.

## What the pitch agent checked

- The fetch command in shot 2 was run and printed `PubMed matches: 187; requested 5; saved 5 with abstracts`.
- The extract command in shot 3 was not run with these exact `demo-` paths. The same script produced the shipped 60 records. Do the dry run.
- Filter values in shot 5 were checked against the shipped data: `saliva` returns 4 diagnostic rows, `CA-125` returns 3.
