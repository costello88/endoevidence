# EndoEvidence: 3 minute pitch, word for word

Spoken script is 420 words. At 145 words per minute that is about 2:54. Hard stop at 3:00: if you are behind at slide 7, drop its last sentence.
Advance with the right arrow key. Every number below is on the slide it is spoken over.

| Slide | Starts at | Length |
|---|---|---|
| 1 Title | 0:00 | 0:08 |
| 2 Problem | 0:08 | 0:24 |
| 3 Bottleneck | 0:32 | 0:25 |
| 4 Product | 0:57 | 0:28 |
| 5 Validation | 1:25 | 0:37 |
| 6 Responsible use | 2:02 | 0:15 |
| 7 Translation | 2:17 | 0:25 |
| 8 Next steps and ask | 2:42 | 0:16 |

---

## Slide 1: Title (0:00 to 0:08)

This is EndoEvidence: a living evidence map for non-invasive endometriosis diagnostics.

## Slide 2: The problem (0:08 to 0:32)

Endometriosis affects one in ten women of reproductive age. That is 190 million people. On average, a diagnosis takes 6.8 years, and for decades confirming it meant surgery.

Researchers have searched for a simple blood test for years. The last Cochrane review assessed 122 blood biomarkers. Not one was good enough to replace surgery.

## Slide 3: The bottleneck (0:32 to 0:57)

The problem is not a lack of research. It is that nobody can see it in one place. That Cochrane search stopped in 2015. Since then, a 2024 review counted over eleven hundred candidate biomarkers in 447 papers, none clinically validated. And one systematic review takes 67 weeks on average. It is out of date before it is published.

## Slide 4: The product (0:57 to 1:25)

EndoEvidence does the first pass in minutes. It fetches public PubMed abstracts, and Claude extracts the same fields from each one: biomarker, sample type, number of patients, sensitivity, specificity and reference standard.

You get one table to search, filter and sort. Every row keeps the exact sentence the numbers came from, checked word for word against the abstract, and a link to PubMed.

## Slide 5: Validation (1:25 to 2:02)

We scored it on 30 labelled abstracts against a regex baseline. On biomarker names, regex scores 53 percent and EndoEvidence 93 to 96. On patient counts, 9 of 17 becomes 15 or 16. On sensitivity there is no gain: a regex finds that number just as well.

And it fails. We ran it twice on the same abstracts, and 12 of 180 fields changed. Its worst error reported 153 cases for a test evaluated on 16. Our labels are AI-drafted and still need a clinician's review.

## Slide 6: Responsible use (2:02 to 2:17)

So this is a research tool, not a diagnostic. It uses public abstracts and no patient data. When an abstract does not state a number, the tool is told to leave it blank, not guess. A human must check every row before using it.

## Slide 7: Translation (2:17 to 2:42)

Our first users are academic endometriosis labs scoping a study or a grant. Our likely buyer is a diagnostics developer benchmarking a new test. That is an assumption: we have not interviewed customers yet. Tools like Covidence and Elicit are general purpose. None ships a maintained endometriosis dataset. And with no patient data and no patient advice, we do not intend this as a medical device.

## Slide 8: Next steps and ask (2:42 to 2:58)

Next: get our labels verified, fix the errors we measured, and scale from 60 abstracts to all 187. Our ask: one endometriosis clinician to audit our labels, and introductions to diagnostics developers for a pilot. Thank you.
