# qa-harness: pre-publish QA proof for single-file puzzle pages

Reference: `research/engineering/qa-automation.md` (findings, numbers, sources).

| File | Role |
|---|---|
| `puzzle.html` | Sample artifact: seeded Latin-square "Number Grid". Engine in `<script id="engine">`, test hooks `html[data-ready]`, `html[data-state]`, `?fault=` negative controls. |
| `engine-loader.js` | Extracts the shipped engine block and runs it in `node:vm` with `Math.random` / `Date.now` tripwires. |
| `gen.test.js` | `node:test` + fast-check: oracle, solvable/unique/minimal properties, 366-day sweep, golden outputs. |
| `csp.js` | Approximation of the artifact CSP (not the production header). |
| `qa.js` | Playwright harness: 3 widths x 4 theme modes, console/CSP/refused-API capture, layout, axe, pixel diffs, tokens, input, perf, negative controls. |
| `visual.spec.js`, `playwright.config.js` | Same screenshot matrix with Playwright Test `toHaveScreenshot`. |
| `experiments.js` | One-off measurements (headless modes, page.clock vs rAF, diff sensitivity, axe cost). |
| `pipeline.js` | The gate: engine tests, then browser QA; 120 s budget. |
| `baseline/puzzle/`, `baseline-pwt/` | Committed reference screenshots and design tokens. |
| `verification/` | Independent probes from the fact-check of the report (init-script theme injection, isMobile overflow, CDP touch, page.clock vs rAF, pixelmatch 7 vs 8, CPU throttling). Not part of the gate. |

```bash
npm ci                         # axe-core, fast-check, pixelmatch, pngjs, @playwright/test (browsers are preinstalled; never run `playwright install` here)
npm run prepublish-check       # = node pipeline.js [page.html]  -> ~11 s on this machine
npm run test:gen               # engine only, ~0.4 s
npm run qa                     # browser only, ~10 s, writes out/report.json + out/*.png
npx playwright test            # toHaveScreenshot variant, ~2 s
UPDATE_BASELINE=1 node qa.js   # accept intentional visual or token changes
FC_SEED=random npm run test:gen   # explore new fast-check cases (gate runs use a fixed seed)
```
