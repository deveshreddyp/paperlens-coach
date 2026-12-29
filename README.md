# PaperLens Coach

Can a real citation support the wrong claim? This independent teaching prototype for ConstructEd 2026 lets students test a claim against a short passage, explain a revision, then try two new cases without hints.

[Watch the 1 min 59 sec demo with chapters and captions](https://deveshreddyp.github.io/paperlens-coach/demo.html) · [Open the lab](https://deveshreddyp.github.io/paperlens-coach/)

## A quick classroom test

[Try two studies with the same attendance rates](https://deveshreddyp.github.io/paperlens-coach/#switch). Ask a learner to choose the better source for a causal claim and commit to a confidence level. Ask what would change if the students chose their own treatment.

[Try the missing result](https://deveshreddyp.github.io/paperlens-coach/#missing). The fictional quiz study describes a plan. Choose a verdict, explain which observation is missing and download an evidence note. A learner can record insufficient evidence without a quote. To argue for support or contradiction, pin a sentence and explain the decision. A plan warning is a wording cue and can miss paraphrases. It never determines the verdict.

**Privacy and reset.** Editing an excerpt clears the pinned quotes and verdict, while keeping the draft and explanation in memory for the next search. Recheck both against the new passage. Clearing the workspace or reloading removes the draft. Downloaded text files include selected quotes. Add a source citation and check for sensitive text before sharing.

## A 60-second walkthrough

Open **Practice** and select the sentence about the 28 volunteers. Choose your verdict, flag any changes, and write a revision and a reason. After checking, move the baseline slider from 50 to 80. The same eight-point gap goes from 16% to 10% relative to those hypothetical scores. The original study gives neither baseline.

Open **Revise after feedback** and try a second draft. Finish the three cases and download your notes to compare both versions with the source sentence. The original six checks stay fixed. Drafts are held in memory until the session ends or the page reloads. Only the downloaded notes contain your writing. This exercise has not been evaluated with students.

## Try it locally

With Node 20 or later, run `node server.js` and open http://localhost:3000. No dependencies, credentials or database. Run `node test.js` to test scoring.

## How it works

The HTML client sends only four fields to POST /api/check. Example request for the first case:

    {"id":0,"evidence":0,"answer":1,"errors":[0,1,2]}

The server validates indices and returns a score, six checks, rationale and example answer. The same rubric runs in the browser if the API is unavailable. For static hosting, serve index.html, coach.js, classroom.js, scoring.js, retrieval.js and weights.js together. On Vercel the api directory provides the serverless function.

Each case awards one point for the verdict, one for evidence selection, and one each for identifying the presence or absence of four errors. The guided case is excluded from the independent score. Free text stays in the page and can be downloaded locally. Refresh clears written drafts. The last 300 sets of check results and case IDs stay in local storage until cleared.

## Limits

All 18 examples are fictional. The answer key is public. This is formative practice, not an exam, misconduct detector or automated essay grader. No learning outcomes have been validated. A future pilot would compare assisted revision with worked examples on unseen tasks after one week.

Developed with ChatGPT assistance for lesson design, code and testing. No private research code or student records are included.

## [Open the live teaching lab](https://deveshreddyp.github.io/paperlens-coach/)

The original guided case and two independent cases open first. Use Case library to select another round. Recommended rounds weight missed decisions in the last 12 attempts and reduce repeat exposure. My progress shows the six skills across attempts, including repeats.

Check a claim ranks pasted English passages, highlights shared words and prompts review of scope, causality, negation and numbers. It cannot verify citations, reliably infer meaning or grade prose. Text processing is local. Keep a copy of drafts before changing inputs.

For the faculty view, export scores from My progress and import voluntary JSON files together. Imports remain in memory. Results count attempts, not unique learners. Files are unverified and may contain duplicate attempts. Do not use them for grades or misconduct decisions. Clear scores on shared computers.

The Pilot tab describes a proposed evaluation with separate human scoring. No classroom results or identities are bundled.

## Evidence switch

Open **Evidence switch**. Pick a source for the same claim under two different study designs. Commit to a confidence level before revealing the reason. Four pairs cover selection bias, percent versus percentage points, group averages and repeated observations. The probability error is a reflection prompt. Four decisions cannot establish calibration.

## Evidence retrieval

Choose **Check a claim → Try an abstract**. Compare the study objective and result, then select **Show in source** to highlight the exact passage. A warning marks potentially weak suggestions. You decide whether the source supports, contradicts or leaves the claim open. The sample includes a worked explanation. Everything runs locally.

### Benchmark results

Both systems receive the same text in the same order. Each cell counts cases where a labelled sentence appeared first or within up to three displayed suggestions. The denominator includes answerable cases where the app returned nothing. Source order takes the first one or three sentences. The previous release is [b8f5087](https://github.com/deveshreddyp/paperlens-coach/tree/b8f5087759b19c7e5e6f93b8c630ea530bec1cc7).

| Set | Answerable | Source order, first / top 3 | Previous, first / top 3 | Current, first / top 3 |
|---|---:|---:|---:|---:|
| SciFact development, claim and abstract pairs | 209 | 12 / 55 | 103 / 170 | **135 / 186** |
| WikiQA test, questions | 243 | 112 / 191 | 106 / 188 | **147 / 203** |
| WikiQA development, cleaned answerable subset | 126 | 66 / 100 | 58 / 96 | **81 / 104** |

For SciFact, all sentences from at least one complete annotated rationale appeared within the first three in 182/209 pairs, up from 161. A hit can be a contradiction. The task supplies an abstract. It does not test finding the paper, inferring truth or improving learning. The 300 development claims produce 323 pairs because some cite multiple papers. For claims with evidence, we use every annotated document. Otherwise we use every cited document. We join sentences with newlines, use the actual app ranking and map each suggestion to a unique containing sentence. Ambiguous snippets receive no credit. WikiQA evaluates a separate question-answering task.

**Failure mode.** Among pairs with no labelled evidence, PaperLens suggested text for 98/114 SciFact pairs and 350/390 WikiQA test questions. The previous version did so for 110 and 379. Abstention also hid evidence on 1 and 9 answerable inputs, respectively. Weak suggestions count in all results. Do not treat retrieval as proof of support or use it for grading.

The comparison sets were inspected during development. The models were fit on separate training data. We excluded groups sharing a document ID, exact sentence or lowercased query with the evaluation data in the same corpus. This leaves 590 claim groups and 2,020 question groups. No independent classroom trial has been conducted.

Run `node test.js` and `node evaluate.js`. The latter checks 18 practice cases and two sets of 12 hand-written probes including two abstentions. All 42 now pass. All were available during development, including the set originally named “fresh”.

### Reproduce the rankers

For claims of up to four source sentences, use direct overlap, variants, numbers and result cues. Longer claims and questions use separate models trained on human annotations. Gradient-boosted trees score each sentence. A pairwise logistic model learns which sentence to prefer within a document. Features include term frequency, numerical matches, character sequences, result headings, neighbouring matches and sentence position. The combination adds 0.75 times the preference score and downweights explicit aims in longer claims. Grouped training folds set a permissive cutoff before reranking. No shared topic also triggers abstention. A low tree score, indirect match or tentative wording can trigger a warning. Scores are uncalibrated.

Place these files in one local data directory, outside the public site. The repository includes only derived parameters and scripts.

- [SciFact](https://github.com/allenai/scifact), Wadden et al. (2020), [data mirror](https://github.com/ZhiweiZhang97/ARSJointModel/tree/267b1ba4b277d896e414f19518c0248f64c7534a/data). Use `corpus.jsonl`, `claims_train.jsonl` and `claims_dev.jsonl`. Claims and annotations CC BY 4.0, S2ORC abstracts ODC-By 1.0. [Licences](https://github.com/allenai/scifact/blob/master/LICENSE.md).
- [Microsoft WikiQA](https://www.microsoft.com/en-us/download/details.aspx?id=52419), Yang, Yih and Meek (2015). Rename the [seven-column train and test files](https://github.com/NicholasChoong/Reading-Comprehension-with-Attention) to `wiki-train.tsv` and `wiki-test.tsv`. Save the [three-column dev subset](https://github.com/sid7954/WikiQA/blob/master/dev.tsv) as `wiki-fresh.tsv`.

Run these commands from the repository root with Node 20+ and Python with NumPy and scikit-learn 1.8.0. The browser and comparison scripts need no Python installation. The final three commands are optional for retraining.

```sh
git show b8f5087:scoring.js > /tmp/previous-paperlens.js
node compare.js /path/to/data /tmp/previous-paperlens.js
node benchmark.js /path/to/data/wiki-test.tsv
node datasets.js /path/to/data > /tmp/feature-rows.json
python train.py < /tmp/feature-rows.json > /tmp/trees.js
python pairwise.py /tmp/trees.js < /tmp/feature-rows.json > weights.js
```

## Simulation, not classroom evidence

Run `node simulate.js` to print the reproducible CSV. Seed 476, 10,000 synthetic trials per scenario, four hypothetical effects and three sample sizes. The Pilot tab displays these scenario summaries. Each subject has a uniform baseline probability from .20 to .70. Both groups gain .05 per skill. The additional assumed advantage in points is divided by four. Outcomes are conditionally independent given subject ability. Change compares one baseline with the average of two follow-ups. Intervals use 2.03 standard errors. No dropout, rater error, group clustering or missing data is modelled.

With 20 per group, an assumed zero effect produces an apparent gain of at least half a point 9.02% of the time. Even with an assumed half-point effect, only 25.88% of intervals clear zero in the positive direction. Treat this size as a feasibility study. Real evaluation requires consent, unseen passages, blinded scoring and a report of uncertainty and missing data.

### Can a high score hide an error?

Open **Pilot** and switch between three response strategies. The same 40 fictional profiles attempt all 17 independent exercises in each scenario. All three runs use identical verdicts and sentence choices. The grader scores 680 attempts per scenario. Those are repeated simulations of the same profiles, with no human participants.

| Synthetic strategy | Checks correct | Genuine errors caught | False alarms |
|---|---:|---:|---:|
| Mixed responses | 79.6% | 504/720 | 198/2,000 |
| Flag nothing | 72.1% | 0/720 | 0/2,000 |
| Flag everything | 40.7% | 720/720 | 2,000/2,000 |

Across the 17 independent cases, 50 of the 68 possible flags are absent. Because blank boxes can earn points, session reviews, progress and faculty reports now separate errors caught from false alarms. No simulated data enters student history or faculty imports.

Run `node classroom.js > synthetic.csv` to reproduce the rows. Seed 476. Each profile has a uniform 0.5 to 0.9 probability of choosing the correct verdict and evidence, with random selection between the two alternatives on a miss. Mixed responses use the same probability for catching each error and 0.1 for a false alarm. No intervention effect is modelled here.
