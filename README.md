# PaperLens Coach

Can a real citation support the wrong claim? This independent teaching prototype for ConstructEd 2026 lets students test a claim against a short passage, explain a revision, then try two new cases without hints.

## Try it locally

With Node 20 or later, run `node server.js` and open http://localhost:3000. No dependencies, credentials or database. Run `node test.js` to test scoring.

## How it works

The HTML client sends only four fields to POST /api/check. Example request for the first case:

    {"id":0,"evidence":0,"answer":1,"errors":[0,1,2]}

The server validates indices and returns a score, six checks, rationale and example answer. The same rubric runs in the browser if the API is unavailable. For static hosting, serve index.html and scoring.js together. On Vercel the api directory provides the serverless function.

Each case awards one point for the verdict, one for evidence selection, and one each for identifying the presence or absence of four errors. The guided case is excluded from the independent score. Free text stays in the page and can be downloaded locally. Refresh clears the session.

## Limits

All three examples are fictional. The answer key is public. This is formative practice, not an exam, misconduct detector or automated essay grader. No learning outcomes have been validated. A future pilot would compare assisted revision with worked examples on unseen tasks after one week.

Developed with ChatGPT assistance for lesson design, code and testing. No private research code or student records are included.
