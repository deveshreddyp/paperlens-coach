# PaperLens Coach

Can a real citation support the wrong claim? This independent teaching prototype for ConstructEd 2026 lets students test a claim against a short passage, explain a revision, then try two new cases without hints.

## Try it locally

With Node 20 or later, run `node server.js` and open http://localhost:3000. No dependencies, credentials or database. Run `node test.js` to test scoring.

## How it works

The HTML client sends only four fields to POST /api/check. Example request for the first case:

    {"id":0,"evidence":0,"answer":1,"errors":[0,1,2]}

The server validates indices and returns a score, six checks, rationale and example answer. The same rubric runs in the browser if the API is unavailable. For static hosting, serve index.html, coach.js and scoring.js together. On Vercel the api directory provides the serverless function.

Each case awards one point for the verdict, one for evidence selection, and one each for identifying the presence or absence of four errors. The guided case is excluded from the independent score. Free text stays in the page and can be downloaded locally. Refresh clears written drafts. The last 300 sets of check results and case IDs stay in local storage until cleared.

## Limits

All 18 examples are fictional. The answer key is public. This is formative practice, not an exam, misconduct detector or automated essay grader. No learning outcomes have been validated. A future pilot would compare assisted revision with worked examples on unseen tasks after one week.

Developed with ChatGPT assistance for lesson design, code and testing. No private research code or student records are included.

## [Open the live teaching lab](https://deveshreddyp.github.io/paperlens-coach/)

The original guided case and two independent cases open first. Use Case library to select another round. Recommended rounds weight missed decisions in the last 12 attempts and reduce repeat exposure. My progress shows the six skills across attempts, including repeats.

Check a claim ranks pasted English sentences using shared words, stems, numerical comparisons and cues distinguishing hypotheses from results, highlights overlaps, and prompts review of scope, causality, negation and numbers. It cannot verify citations, reliably infer meaning or grade prose. Text processing is local. Keep a copy of drafts before changing inputs.

For the faculty view, export scores from My progress and import voluntary JSON files together. Imports remain in memory. Results count attempts, not unique learners. Files are unverified and may contain duplicate attempts. Do not use them for grades or misconduct decisions. Clear scores on shared computers.

The Pilot tab describes a proposed evaluation with separate human scoring. No classroom results or identities are bundled.

## Evidence switch

Open **Evidence switch**. Pick a source for the same claim under two different study designs. Commit to a confidence level before revealing the reason. Four pairs cover selection bias, percent versus percentage points, group averages and repeated observations. The probability error is a reflection prompt. Four decisions cannot establish calibration.

## What has been measured?

Run `node evaluate.js`. The target is the first relevant source sentence or abstention, not truth classification. These are small, hand-written English diagnostics. No students took part.

| Diagnostic | Prior overlap rule | Revised ranking |
|---|---:|---:|
| In-app practice, used during development | 15/18 | 18/18 |
| Difficult examples, used during development | 4/12 | 9/12 |
| Fresh examples written after tuning | 5/12 | 8/12 |

The fresh set is neither independent nor representative. The new rule still missed paraphrases about teams, farms and sleep. It suggested a numerical comparison in an unrelated passage about a gallery. Always read the source. Compare the prior rule using scoring.js from commit 2ee4408 in a separate checkout with the current evaluation script.

## Simulation, not classroom evidence

Run `node simulate.js` to print the reproducible CSV. Seed 476, 10,000 synthetic trials per scenario, four hypothetical effects and three sample sizes. The Pilot tab displays these scenario summaries. Each subject has a uniform baseline probability from .20 to .70. Both groups gain .05 per skill. The additional assumed advantage in points is divided by four. Outcomes are conditionally independent given subject ability. Change compares one baseline with the average of two follow-ups. Intervals use 2.03 standard errors. No dropout, rater error, group clustering or missing data is modelled.

With 20 per group, an assumed zero effect produces an apparent gain of at least half a point 9.02% of the time. Even with an assumed half-point effect, only 25.88% of intervals clear zero in the positive direction. Treat this size as a feasibility study. Real evaluation requires consent, unseen passages, blinded scoring and a report of uncertainty and missing data.
