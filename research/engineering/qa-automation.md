# Automated QA for single-file HTML puzzle artifacts

_Scope: a pre-publish quality gate for @puzzle templates. It covers Playwright screenshots across viewports and themes, console and CSP capture, touch and pointer input, deterministic seeds, visual regression, performance (rAF, long tasks, memory), axe-core, property-based testing of generators and solvers with fast-check, headless checks that every puzzle is solvable and unique, size budgets, and a gate that finishes in under 2 minutes. Everything was built and run in `probes/qa-harness/` · Researched 2026-12-10 · Confidence legend: **H** = primary source read in full, or measured here and repeated; **M** = primary source but indirect, or measured once; **L** = inference or snippet._

Measurement environment: Chromium 158.0.8127.88 (Playwright's default headless shell, and new headless via `channel: 'chromium'`), Playwright 1.63.0, `@playwright/test` 1.63.0, axe-core 4.14.1, fast-check 4.11.0, pixelmatch 7.1.0, pngjs 7.0.0, Node v22.23.5, Linux, 4 vCPU, 16 GB. Measurement IDs are [M1]–[M7] (listed after Sources). Note (added in verification): on 2026-12-10 npm `latest` is Playwright 1.65.2 and pixelmatch **8.0.0** (released 2026-10-06, new OKLab/HyAB colour metric) [S30, S31]; the harness pins the older versions above.

---

## TL;DR

- **The full gate takes about 11 s, well under the 2-minute budget.** `node pipeline.js` runs the engine tests (0.35–0.44 s) and then the browser QA (10.0–11.0 s; two verification re-runs took 11.4 s in total). That is 100 checks: 12 screenshots (3 widths × 4 theme modes), axe on 7 states, 16 pixel comparisons, a token snapshot, touch, keyboard and mouse input, a full solve, persistence, blocked storage, a fixed-clock daily seed, 8 negative controls and performance probes [M2, M4, H]. Half the browser time is the deliberate 2 s rAF sample and 100 "New puzzle" clicks. About 10 templates fit in the 2-minute budget run one after another [M4, M].
- **Every detector was shown to fire.** Each check has a matching `?fault=` control in the page, and all 8 fired: uncaught throw, `console.error`, CSP-blocked fetch/img, `Math.random`, 24 px targets, horizontal overflow, low-contrast token, and a 120 ms jank handler [M2, H]. Seeded regressions also failed the gate: a 2 px gap change, a muted-text colour change, a broken uniqueness check, a boot-time TypeError and 40 px buttons. The engine-stage failure came back in 155 ms [M4, H].
- **Test the shipped bytes, not a copy.** Put the pure, DOM-free generator and solver in `<script id="engine">`. Node extracts that block and runs it in `node:vm`, with `Math.random` and `Date.now` replaced by tripwires [M1, H]. Remember that the vm is a different realm: `assert.deepStrictEqual` fails on vm-realm arrays and `assert.throws(fn, RangeError)` fails across realms. Round-trip results through JSON, and match errors by `name` [M1, H].
- **Uniqueness gate: count solutions and stop at 2.** Over 1,000 fast-check cases, the generator's output was solvable, unique and *minimal* (removing any clue gives 2 or more solutions), and the solver agreed with an independent oracle that enumerates all 576 order-4 Latin squares [M1, H]. A 366-day × 3-size daily sweep (1,098 puzzles) ran in 84–89 ms [M1, H]. Mutation testing found a gap in that suite: a `conflicts()` bug passed every test until an extra property was added. All 4 mutants now fail the suite [M5, H].
- **Inject `data-theme` before the page's scripts run, and pair it with the *opposite* OS preference.** `addInitScript` runs before `<html>` exists (`document.documentElement` was `null`) [M3, H], so it cannot set the attribute *directly*. Two methods work: rewrite the HTML (server or `route.fulfill`), or have the init script register a `MutationObserver` on `document` that sets the attribute as soon as `<html>` is inserted. In verification, the page's first `<head>` script already saw `data-theme="dark"` with the observer method [V1, H] (corrected in verification: the original said the attribute *must* be injected server-side or in a route fulfil). With `data-theme="light"` under OS dark, and the reverse, the pixels matched `unset` + the same OS theme exactly (0 px). That proves the page follows the host attribute and not only `prefers-color-scheme` [M2, H].
- **Pixel diffs at the default thresholds miss colour drift.** At pixelmatch 0.1 (and Playwright's default 0.2 [S2]), changing all body text from `#1c1e22` to `#2a2d33`, or cell backgrounds from `#fff` to `#f7f7f7`, changed **0 pixels**. At threshold 0 the same changes showed 2,479 and 79,908 px [M3, H]. A verification re-run reproduced these counts exactly. pixelmatch 8.0.0 (OKLab/HyAB metric) also gave 0 px at 0.1 for both colour changes [V1, H; S31]. A 1 px shift (0.65% of pixels) and a 2 px gap change (0.22%) were caught. So run geometry diffs at 0.1 with ≤0.1% changed pixels, and also snapshot the computed design tokens exactly and check every text/state pair at ≥4.5:1 [M2, H].
- **Headless shell and new headless rendered identical pixels** for this page (0 px at threshold 0, at three widths), and both paced idle rAF at 60 fps (p95 16.7 ms) [M3, H]. Baselines still depend on the machine: Playwright warns that OS, version, hardware, power source and headless mode all change rendering [S2, H]. Generate baselines in the same container that runs the gate.
- **`page.clock` breaks frame sampling.** Even `setFixedTime` replaced `requestAnimationFrame` (it was no longer native code): timestamps became integers mostly 16/17 ms apart (15 ms also seen in verification), and the sample showed 62.5–63.3 fps that no vsync produced [M3, V1, H]. Docs list `requestAnimationFrame` and `performance` among the clock's overrides [S6, H]. Pin the date only in contexts that do no perf sampling.
- **CPU throttling must be tested with a fixed amount of work, and the work should be timed directly.** A loop that spins until `performance.now()` advances 8 ms is not slowed by `Emulation.setCPUThrottlingRate`: it gave 60 fps at both 1× and 4× in the first version of `experiments.js` [M3, M]. With about 13 ms of fixed work per frame, 1× gave 60 fps and 4× gave 12.6–14.5 fps across three runs (p50 frames of 66.7–83.3 ms) [M3, M]. *Corrected in verification:* a re-run of `experiments.js` calibrated only 8.8 ms of work in the headless shell, and the shell then showed **59 fps at 4×** (new headless: 13.8 fps). So the fps result depends on calibration and JIT warm-up and is not stable. A direct test showed that throttling itself is reliable in both modes: a fixed 3M-iteration loop took 23–29 ms at 1× and 82–122 ms at 4× (about 4×) [V2, H]. Gate on the **measured work time per frame** (`performance.now()` around the work) rather than on fps.
- **Use Event Timing for responsiveness.** `PerformanceObserver({type:'event', durationThreshold:16})` caught the 120 ms jank as a 128 ms event, a 122 ms long task, and a 124 ms long animation frame with `blockingDuration` 73 [M2, H]. A normal solve-through had no long tasks and a worst interaction of 24–32 ms [M2, H]. The minimum threshold is 16 ms, and only entries of 104 ms or more are buffered before the observer starts [S20, H]. Register the observer in an init script.
- **Touch: a CDP drag on a `touch-action: manipulation` board gave 1 `pointermove` and then `pointercancel`; with `touch-action: none` it gave 8 moves and no cancel** [M2, H]. Playwright's `touchscreen` only taps [S7, H]. Use CDP `Input.dispatchTouchEvent` for trusted drags (`isTrusted` stayed true [M2, H]); `dispatchEvent` touch events are untrusted [S7, H].
- **Building the harness surfaced two real bugs, one in the sample page and one in the harness.** First, rebuilding the board inside `pointerdown` moved focus to `<body>`, so keyboard play broke after a tap [M2, H]. Second, the harness's own overflow check, based on `innerWidth`, missed a 900 px overflow under `isMobile`, because `innerWidth` grew to 900 while `documentElement.clientWidth` stayed 360 [M2, H].
- **axe-core is cheap and catches only part of the problems.** A run took 66–89 ms cold and 22–47 ms warm across three sessions (the verification re-run gave the upper ends) [M3, V2, H]. Deque's own figure is that automated axe testing covered 57% of issues *by volume* across 13,000+ pages. This is a vendor-published study, run with Deque's axe tools [S13, H for the quote; M as an independent figure]. Run it with explicit WCAG 2.2 tags (axe-core 4.14.1 ships the WCAG 2.2 `target-size` rule with `enabled: false`, so a default run skips it [V2, H]), in both themes, and again in the solved state. Keep the manual and screen-reader passes from `accessibility.md` [I3].
- **Size: measure raw, gzip and brotli on every build.** The sample page is 15.5 KB raw and about 6.0 KB gzip (5,950 B; corrected in verification from 5.9 KB / 5,908 B) [M2, V2, H]. The hard cap is 16 MiB, and the platform says to move datasets over about 100 KB out of the HTML "since whoever changes the page next usually reads all its HTML" [I1, H]. For "Make your own" templates, size is a readability budget for the viewer's Claude as much as a load-time budget.

---

## Findings

### 1. The stack, and what each layer catches

| Layer | Tool (version tested) | Catches | Cost here |
|---|---|---|---|
| Static | Node `zlib`, regexes | size over budget, `alert/confirm/prompt/window.open`, `sort(() => Math.random() - 0.5)`, off-allowlist script hosts | <25 ms [M2] |
| Engine | `node:test` + fast-check 4.11.0, engine run in `node:vm` | unsolvable or ambiguous puzzles, redundant clues, solver bugs, output drift between generator versions, `Math.random` in generation | 0.35–0.44 s [M1] |
| Boot | Playwright 1.63, `html[data-ready]` | the page never becomes ready; reports the exact error and stops | 0.1 s when it passes; about 5.4 s to fail [M4] |
| Matrix | 12 contexts (360/720/1240 × light, dark, unset-light, unset-dark) | console errors, page errors, CSP violations, refused APIs, overflow, targets under 44 px, page-level `Math.random`, axe WCAG 2.2 AA + best practice | 0.8–0.9 s for all 12 in parallel [M2] |
| Visual | pixelmatch 7.1.0 + pngjs 7.0.0 (or `toHaveScreenshot`) | layout regressions, theme not applied, nondeterministic rendering | 0.55–0.64 s [M2] |
| Tokens | `getComputedStyle` probe | colour drift that pixel diffs miss; contrast of states not currently on screen | 0.14–0.18 s [M2] |
| Input | `touchscreen.tap`, CDP touch, keyboard, mouse | dead taps, focus loss, broken win detection, broken persistence, crashes with storage blocked | about 2 s [M2] |
| Perf | rAF sampler, Long Tasks, LoAF, Event Timing, CDP throttling and heap | jank, slow interactions, slow generation on weak CPUs, leaks | about 5.5 s (mostly fixed waits) [M2] |

The two "unit" layers are deliberately cheap and run first, so a broken generator fails in about 155 ms without starting a browser [M4, H].

### 2. The proof harness: what was built and what happened

`probes/qa-harness/` (see its README) contains:

- `puzzle.html`: an original, generic "Number Grid" (a Latin-square fill-in, no trademarked name). It has seeded generation, a number pad, keyboard play, autosave, and light/dark/unset theming with `light-dark()` tokens.
- `engine-loader.js` + `gen.test.js`: the engine tests.
- `qa.js`: the browser harness.
- `csp.js`: the CSP approximation.
- `experiments.js`: the measurements behind several claims here.
- `visual.spec.js` + `playwright.config.js`: the same matrix written with Playwright Test.
- `pipeline.js`: the gate.
- `verification/` (added in verification): `verify-claims.mjs`, `throttle-raf.mjs` and `throttle-work.mjs`, independent probes behind [V1]/[V2]. They are not part of the gate.

Commands and results, all run on 2026-12-10:

```bash
cd probes/qa-harness
npm ci --no-audit --no-fund          # 8 packages in 313 ms (npm cache warm) [M7]
node --test gen.test.js              # 9/9 pass, 0.33-0.44 s wall [M1]
node qa.js                           # 100/100 checks, 10.0-10.6 s wall [M2]
node experiments.js                  # about 13 s [M3]
npx playwright test                  # 6/6 projects, 4 workers, 2.0 s (first run with --update-snapshots 2.4 s) [M6]
node pipeline.js                     # ok, 10.6-11.0 s total, budget 120 s [M4]
```

Verification re-run (2026-12-10, same container, after the `csp.js` fixes in §7): `node --test gen.test.js` 9/9 in 0.34–0.42 s; `node pipeline.js` ok in 11.4 s twice (100/100 checks, browser stage 10.7–11.0 s); `npx playwright test` 6/6 in 1.7 s; `node experiments.js` 13.3 s [V2].

`qa.js` stage timings from the final run (ms): launch 49, static 18, boot smoke 97, 12-page matrix 865, visual diffs 585, tokens 182, input tests 2,021, negative controls 949, perf 5,527, contact sheet 158, total 10,496 [M2, H].

**Seeded regressions run through the full gate [M4, H]:**

| Mutation (one file change) | Gate result | Caught by |
|---|---|---|
| `.pad` gap 8 px → 6 px | FAIL, 11.0 s | baseline diffs: 0.11–1.04% of pixels at all 6 baselines |
| `--muted` light `#585d68` → `#8e939c` | FAIL, 10.9 s | axe `color-contrast` on `.lede` (light only), token contrast 2.85:1, token snapshot, baseline diffs |
| Uniqueness check weakened (`countSolutions(…, 1)`) | FAIL, 0.16 s | fast-check counterexample `["",4]` (shrunk twice), 366-day sweep, golden outputs, variety |
| TypeError inside `start()` | FAIL, 5.8 s (63 s before the boot-smoke fix) | boot smoke prints `TypeError: Cannot set properties of undefined (setting 'x')` |
| Pad buttons 40 × 40 px | FAIL, 11.0 s | target-size probe (`Enter 1` … `Erase cell` listed with sizes) |

The 63 s → 5.8 s change matters for a gate. Without a boot check, every later step waited out Playwright's 30 s default timeouts. The fix is `context.setDefaultTimeout(5000)` plus a one-page boot smoke that exits with the page's own errors [M4, H].

### 3. Make every template testable: the page contract

The harness relies on a few conventions. Every @puzzle template should have them, and they cost almost nothing:

| Hook | Purpose | Used by |
|---|---|---|
| `<script id="engine">` holding a pure IIFE that exports `Engine` (`module.exports` if defined, else `window.Engine`) | Node tests run the exact shipped code | `engine-loader.js` |
| Seed and size from the URL hash (`#seed=qa-fixed&n=5`), and a daily seed from the *local* date otherwise | reproducible screenshots; daily rollover testable with a fixed clock | matrix, daily check |

*Corrected in verification:* treat `#seed=…&n=…` and `?fault=…` as **test-only** hooks. The platform says "Only a plain #name passes between the artifact's URL and location.hash, never #/path, #key=value, a pushState path or a query string" [S32; I1]. A viewer therefore cannot open a `#seed=x&n=5` link. If seeds must be shareable, encode them as a plain name such as `#p-8f3k2q-5` (ASCII letters, digits and hyphens), as `capabilities-and-rules.md` recommends [I1]. The harness can then use the same format.
| `GEN` constant in the seed namespace (`'grid:g' + GEN + ':' + n + ':' + seed`) | output changes are explicit; golden tests enforce it | `gen.test.js` |
| `html[data-ready="1"]` after first render | one reliable wait condition | every page open |
| `html[data-state="playing|solved"]` | win detection is assertable | solve-through |
| `?fault=…` branches (test-only, inert otherwise) | negative controls prove each detector works | §2 table |

The loader (from `engine-loader.js`, run as part of [M1]):

```js
function loadEngine(file = path.join(__dirname, 'puzzle.html'), { poisonRandom = true } = {}) {
  const src = extractScript(fs.readFileSync(file, 'utf8'), 'engine');
  const calls = { random: 0, dateNow: 0 };
  const sandbox = { module: { exports: {} } };
  const SafeMath = Object.create(Math);
  SafeMath.random = () => { calls.random++; if (poisonRandom) throw new Error('engine called Math.random'); return 0.5; };
  sandbox.Math = SafeMath;
  sandbox.Date = class extends Date { static now() { calls.dateNow++; return super.now(); } };
  vm.createContext(sandbox);
  vm.runInContext(src, sandbox, { filename: 'puzzle.html#engine' });
  return { Engine: sandbox.module.exports, calls };
}
```

Two cross-realm gotchas came up in [M1]. Both are measured, confidence H:

- `assert.deepStrictEqual(vmArray, [1,2,3])` fails with "Values have same structure but are not reference-equal". Loose `deepEqual` passes. Convert with `JSON.parse(JSON.stringify(x))` before strict comparisons.
- `assert.throws(fn, RangeError)` fails with "Received an error with identical name but a different prototype". Use `{ name: 'RangeError' }`.

### 4. Determinism: seeds, versions, clocks

- **PRNG.** The engine uses `xmur3` → `sfc32` with 15 warm-up draws, and shuffles with Fisher-Yates. That is the library default chosen in `html5-puzzle-engineering.md` [I2]. The probe's generator never calls `Math.random`. Both the vm tripwire [M1] and the in-page counter wrapped around `Math.random` in every context [M2] confirm it. In mutant m4 (one stray `Math.random()`), the tripwire failed 6 of 9 tests [M5, H].
- **Golden outputs + `GEN`.** `gen.test.js` pins `generate('golden', 4)` to `0041003404100000` and `generate('daily:2026-12-10', 5)` to `4003050001004500020000003` under `GEN = 1` [M1, H]. Mutant m2 changed only the MRV early-exit heuristic, a "harmless" speed tweak. It changed the generated puzzles, and only the golden test caught it [M5, H]. Without a `GEN` bump, saved games and share codes would silently point at different puzzles. Tatham warns of the same thing: seeds are "not guaranteed to produce the same result" across program versions [I2].
- **Dates and timezones.** Use `page.clock.setFixedTime()` plus context `timezoneId` to test the daily rollover. At 2026-12-10T11:30Z with `Pacific/Kiritimati` (UTC+14), the page showed `daily:2026-12-11` [M2, H]. The clock "overrides native global classes and functions related to time": `Date`, timers, `requestAnimationFrame`, `requestIdleCallback`, `performance`, `Event.timeStamp`. `install` must come before any other clock call [S6, H].
- **The clock and frame sampling conflict.** With `setFixedTime`, `install`, or `install` + `runFor`, a 1 s rAF sample gave 64–65 frames with integer timestamps 15–17 ms apart (about 63 fps). With no clock, the same page gave 61–62 frames at 16.6–16.8 ms. An independent blank-page probe reproduced this, and `requestAnimationFrame` was no longer native code after `setFixedTime` [M3, V1, H]. Measure FPS only in contexts without a clock.
- **Property-test seeds.** The gate uses a fixed fast-check seed (`20261210`), so a failure is reproducible and the gate is not flaky. `FC_SEED=random` explores new cases; three random runs passed [M1, H]. fast-check prints `{ seed, path, endOnFailure }` on failure, and passing those back replays the shrunk counterexample [S14, H]. `path` "requires `seed` too" [S15, H].
- **Same seed, same pixels.** A fresh context with the same seed produced a pixel-identical 360 px screenshot (0 px diff) [M2, H].

### 5. Screenshot matrix and theme emulation

The platform contract: "The viewer's theme is data-theme="dark" or "light" on the root, or nothing (then prefers-color-scheme decides)" [I1, H]. The matrix covers all three states. For the two attribute states it uses the *opposite* OS preference, which catches a page that ignores the host attribute:

```js
// qa.js: theme -> Playwright colorScheme
const colorScheme = { light: 'dark', dark: 'light', 'unset-light': 'light', 'unset-dark': 'dark' }[theme];
const ctx = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: 1, colorScheme,
  reducedMotion, isMobile: mobile, hasTouch: mobile });
```

Findings and settings:

- **Injecting the attribute.** `addInitScript` runs "after the document was created but before any of its scripts were run" [S4, H]. At that moment `document.documentElement` is `null` and `readyState` is `loading` [M3, V1, H], so an init script cannot set `data-theme` *directly*. The harness server rewrites `<html` to `<html data-theme="…">` when the URL has `?__theme=`. The Playwright Test variant does the same inside `page.route().fulfill()`. *Corrected in verification:* an init script can also do it, with no server, by observing `document` until the root element exists:

```js
await page.addInitScript((theme) => {
  new MutationObserver((_, mo) => {
    if (document.documentElement) { document.documentElement.setAttribute('data-theme', theme); mo.disconnect(); }
  }).observe(document, { childList: true });
}, 'dark');
```

In verification, an inline `<head>` script read `data-theme` as `"dark"` at boot, and the computed background was the dark one [V1, H]. The same observer can flip the attribute later, which simulates a live theme change. Whether the platform ever changes the theme live is still an open question (Open question 2).
- **Equivalence checks.** At each width, `data-theme=light` matched `unset` + OS light pixel-for-pixel, and the same held for dark. Light and dark differed on more than 20% of pixels at every width, which shows the theme really changed [M2, H].
- **Screenshot options.** Use `animations: 'disabled'`. It "stops CSS animations, CSS transitions and Web Animations": finite ones are "fast-forwarded to completion", infinite ones are "canceled to initial state" [S3, H]. Also use `caret: 'hide'` (the default) and `scale: 'css'`. The `page.screenshot` defaults are `animations: "allow"` and `scale: "device"`; `toHaveScreenshot` defaults to `"disabled"` and `"css"` [S3, H]. `mask` paints given locators `#FF00FF` (configurable with `maskColor`), and `style`/`stylePath` inject a stylesheet for the shot only. Use them for timers and other live text [S3, H]. Move the mouse to `(-1,-1)` first so no hover state is captured [S2, H].
- **Device emulation.** Use `isMobile` + `hasTouch` at 360 px. Playwright's device presets "assume a specific platform", and "Desktop Chrome" carries a Windows user agent [S5, H], so prefer explicit options to presets. `emulateMedia` and the context options also cover `reducedMotion`, `forcedColors` and `contrast` [S5, H]. Run the matrix with `reducedMotion: 'reduce'` (deterministic) and the perf probe with `'no-preference'`.
- **Headless modes.** Playwright uses the separate "chromium headless shell" by default. New headless is opt-in with `channel: 'chromium'` [S9, H]. Google describes the shell as a lightweight `//content` wrapper suited to "automated screenshotting", and new headless as "the real Chrome browser … more suitable for high-accuracy end-to-end web app testing" [S10, H]. For this page the two produced identical pixels: 0 px at threshold 0, checked at 360, 720 and 1240 px [M3, H]. Pick one mode, record it in the report, and keep it.
- **A human glance.** `qa.js` composes all 6 baseline-matrix screenshots into `out/contact-sheet.png`, using the same browser (`setContent` + screenshot). It is a one-image review of a run [M2].

### 6. Visual regression: thresholds, baselines, tokens

How the libraries compare pixels:

- pixelmatch 7.x returns the count of mismatched pixels using a YIQ perceptual colour difference with anti-alias detection. `threshold` defaults to 0.1 and `includeAA` to `false` [S16, H]. *Added in verification:* pixelmatch **8.0.0** (2026-10-06) switched to an OKLab/HyAB distance. It keeps the 0–1 `threshold` scale and the 0.1 default, adds `windowSize` and `ignoreMask`, and warns that "diff counts will change" [S31, H]. On this page, v8 gave the same verdicts as v7 at 0.1 (0 px for both colour drifts; 3,730 vs 3,731 px for the 1 px shift; 1,246 vs 1,245 px for the gap change) [V1, H]. Re-baseline the thresholds if you upgrade.
- Playwright Test's `toHaveScreenshot` uses pixelmatch with `threshold` defaulting to **0.2**, and `maxDiffPixels` / `maxDiffPixelRatio` unset [S2, H]. Playwright 1.63 bundles its own YIQ pixelmatch (`threshold: options.threshold ?? 0.2`), so upgrading the npm `pixelmatch` package does not change `toHaveScreenshot`. It also offers an alternative `comparator: 'ssim-cie94'` [S33, H]. It "took a bunch of screenshots until two consecutive screenshots matched" before saving a baseline [S2, H]. Snapshots are named per browser and platform because "screenshots differ between browsers and platforms" [S2, H]. The current main-branch docs also accept `.webp` snapshot names, stored losslessly [S2, M]; this was not tested on 1.63.

Sensitivity measured at 720 × 800 against a clean render [M3, H]:

| Deliberate change | px @ 0.2 (Playwright default) | px @ 0.1 (pixelmatch default) | px @ 0 |
|---|---:|---:|---:|
| border-radius 10 → 8 px | 77 | 133 | 327 |
| all body text `#1c1e22` → `#2a2d33` | **0** | **0** | 2,479 |
| cell background `#ffffff` → `#f7f7f7` | **0** | **0** | 79,908 |
| board shifted 1 px | 2,725 | 3,731 (0.65%) | 3,753 |
| cell `font-weight` 600 → 700 | 0 | 0 | 0 (no visible change; the font renders both weights the same) |
| pad gap 8 → 6 px | 756 | 1,245 (0.22%) | 2,225 |
| muted text `#585d68` → `#5f6470` | **0** | **0** | 1,120 |

Implications:

1. **Gate geometry at threshold 0.1 with `maxDiffPixelRatio` ≤ 0.001.** This caught the 1 px shift and the 2 px gap change, and a clean re-run gave 0 px [M2, M3, H].
2. **Do not use threshold 0 as the gate.** It is very sensitive to anti-aliasing noise in general (pixelmatch's AA detection exists for that reason [S16]). This container rendered identically every time, but other machines will not.
3. **Gate colours with a token snapshot.** `qa.js` resolves each design token through a probe element and stores the result in `baseline/puzzle/tokens.json`:

```js
const tokenProbe = (names) => {
  const probe = document.createElement('div');
  document.body.appendChild(probe);
  const out = {};
  for (const n of names) { probe.style.color = `var(--${n})`; out[n] = getComputedStyle(probe).color; }
  probe.remove();
  return out;
};
```

The resolved colours are compared exactly to the baseline. Every listed text/state pair (ink, muted, accent, bad and ok against bg, cell, sel and peer) must also reach ≥4.5:1 under the WCAG relative-luminance formula. The formula was checked against known values: white on black 21.00, `#777` on white 4.48 [M2, H]. This also covers the colours of the conflict, entered-number and win states, which are not on screen at load, so axe never sees them. The `fault=contrast` control (accent `#8fb0ff` on white, 2.14:1) was caught here [M2, H].

4. **Compare decoded pixels, not files.** The `toHaveScreenshot` baseline and the `qa.js` baseline for 720-light were different PNG files (`cmp` differs at byte 43) but had 0 differing pixels at threshold 0 [M6, H].
5. **Baselines are per page and per environment.** `baseline/<page>/` holds 6 PNGs of 32–45 KB each [M2]. Regenerate them only with `UPDATE_BASELINE=1` after looking at the diff images in `out/`.

**The Playwright Test alternative** (verified, [M6]): `playwright.config.js` defines 6 projects (`360-light` … `1240-dark`) with `expect.toHaveScreenshot: { threshold: 0.1, maxDiffPixelRatio: 0.001, animations: 'disabled', caret: 'hide', scale: 'css' }`. `visual.spec.js` serves the page from a fake origin and aborts every other request:

```js
await page.route('**/*', (route) => {
  const u = new URL(route.request().url());
  if (u.origin !== 'https://puzzle.test') return route.abort();          // offline + deterministic
  return route.fulfill({ status: 200,
    headers: { 'content-type': 'text/html; charset=utf-8', 'content-security-policy': CSP },
    body: HTML.replace(/<html\b/, `<html data-theme="${theme}"`) });
});
```

It ran 6 projects with 4 workers in 2.0 s, and with `PUZZLE_HTML=<gap mutant>` it failed with "3007 pixels (ratio 0.02 of all image pixels) are different". The true ratio was 0.0104, so the message rounds *up* to 2 decimals (2,839 px, true ratio 0.0099, was shown as 0.01) [M6]. Verification confirmed this in the source: `Math.ceil(count / (w * h) * 100) / 100` [S33, H]. The gate itself compares the raw count with `maxDiffPixels`/`maxDiffPixelRatio`. Only the message is rounded. Templates that load a CDN library need a route that serves a local copy from `node_modules` rather than an abort. That keeps the gate offline and pinned [inference, M].

### 7. Console, errors, CSP and refused APIs

The platform says blocked loads fail "with no error on the page" [I1, H]. A pre-publish harness that applies the same policy is therefore the only place these failures become visible. `csp.js` builds a header from the documented allowlist: scripts inline or from cdnjs, jsdelivr `/npm/`, `/pyodide/` and `/gh/python-visualization/`, unpkg, tailwindcss, jquery and plot.ly; `img-src 'self' data: blob:`; `connect-src 'self'` [I1, S32, H]. It is an **approximation**: whether the real policy allows `'unsafe-eval'` or `'wasm-unsafe-eval'` is not documented [I1], so the probe omits both.

*Corrected in verification (code fixed in `csp.js`):* (1) The original script allowlist left out `cdn.jsdelivr.net/pyodide/` and `cdn.jsdelivr.net/gh/python-visualization/`, which the platform guide lists [S32]. A Pyodide-based page would have failed the gate but worked on the platform. (2) `ALLOWED_HOSTS`, which the static check in `qa.js` uses, left out the font hosts. The standard Google Fonts snippet (`<link rel="preconnect" href="https://fonts.gstatic.com">`) would therefore have been flagged as off-allowlist. Both are fixed, and the gate still passes 100/100 [V2, H]. One caveat remains: the static `\bconfirm\s*\(` / `\bprompt\s*\(` patterns also match in-page methods such as `dialog.confirm(`, which the platform itself recommends building. Treat a hit as a prompt to review, or tighten the regex per template.

Collected per page:

```js
page.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') log.console.push(m.type() + ': ' + m.text()); });
page.on('pageerror', (e) => log.pageerrors.push(String(e)));
page.on('requestfailed', (r) => log.requestfailed.push(r.url()));
await page.addInitScript(instrument, { noStorage });   // CSP events, API stubs, observers, Math.random counter
```

Inside `instrument`:

- `securitypolicyviolation` listeners record `effectiveDirective` and `blockedURI`. The `fault=csp` control produced exactly `connect-src https://example.com/x.json` and `img-src https://example.com/x.png` [M2, H].
- `alert`, `confirm`, `prompt` and `print` are replaced by recorders, because the platform refuses them [I1].
- `Math.random` is wrapped to count calls.
- Optionally, a `localStorage` getter throws `SecurityError`. The platform says storage "may be missing or throw" [I1]. With storage blocked, the probe booted with no errors [M2, H].

`pageerror` is "emitted when an uncaught exception happens within the page", and `crash` fires when a page runs out of memory [S4, H]. Since 1.56, `page.consoleMessages()` and `page.pageErrors()` also return the last (currently) 200 messages, so a test can read history instead of subscribing early [S4, H]. The harness subscribes before `goto`, so nothing is missed.

### 8. Input simulation: mouse, keyboard, touch

| Method | Trusted? | Gestures | Notes |
|---|---|---|---|
| `locator.click()`, `page.mouse.*` | yes | click, drag, wheel | pointerType `mouse` |
| `page.keyboard.press` | yes | keys | test arrows, digits, Backspace, Tab |
| `page.touchscreen.tap(x,y)` | yes | **tap only** ("limited to emulating tap gestures"); needs `hasTouch` [S7, H] | worked for cell + pad entry [M2] |
| CDP `Input.dispatchTouchEvent` | yes (`isTrusted` true [M2]) | drag, multi-touch | `touchEnd`/`touchCancel` "must not contain any touch points" [S11, H] |
| `locator.dispatchEvent('touchstart', …)` | **no** ("does not set `Event.isTrusted`") [S7, H] | any | only for code that ignores `isTrusted` |

The CDP drag helper used in `qa.js`:

```js
const bb = await page.locator('#board').boundingBox();
const pt = (fx, fy) => ({ x: bb.x + bb.width * fx, y: bb.y + bb.height * fy });
await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [pt(0.1, 0.5)] });
for (let i = 1; i <= 8; i++) await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [pt(0.1 + 0.1 * i, 0.5)] });
await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
```

What it showed [M2, H]:

- On the board as shipped (`touch-action: manipulation`), the drag produced 1 `pointerdown`, 1 `pointermove`, then `pointercancel`: the browser took the gesture for panning.
- With `?touch=none` (board `touch-action: none`), it produced 8 `pointermove`s and no cancel.

So drag-based mechanics (path drawing, sliding, paint-to-fill) need `touch-action: none` on the play surface, and a test that asserts zero `pointercancel` during a drag. `accessibility.md` recommends `pinch-zoom` for drag boards so pinch still zooms [I3]; test that value the same way.

**The focus bug.** The first page version re-rendered the board inside `pointerdown`. After a click, `document.activeElement` was `<body>` with and without `isMobile`, and the digit key did nothing [M2, H]. The cure was to build cells once and update them in place. The keyboard check is what caught it: a gate that only taps would have passed.

**User activation.** `page.evaluate` grants transient user activation [I2]. Do not call `evaluate` right before testing a click-gated feature (audio, fullscreen, clipboard). Use a real trusted click.

### 9. Accessibility scanning with axe-core

- **Loading.** Inject the pinned file with `page.addScriptTag({ path: require.resolve('axe-core/axe.min.js') })`, then `axe.run`. `@axe-core/playwright` (4.14.1 on npm) wraps the same engine with `.withTags()`, `.include()`, `.exclude()` and `.disableRules()` [S8, H].
- **Rule selection.** The default run is "all rules except for rules with the 'experimental' tag" [S12, H]. In practice some non-experimental rules are off by default too. In axe-core 4.14.1, `axe.getRules(['wcag22aa'])` returns only `target-size`, with `enabled: false` (verification [V2, H]; the API doc's `getRules` entry also says deprecated rules are disabled by default [S12]). Pass `runOnly: { type: 'tag', values: ['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa','best-practice'] }`. The WCAG 2.2 `target-size` rule ran only in a tag pass in the accessibility study [I3]. Tags also exist for `EN-301-549`, `EN-301-549v4` and `RGAAv4` if a jurisdiction needs them [S12, H].
- **Speed.** `resultTypes: ['violations','incomplete']` cuts `passes` to at most one node per rule, which "can greatly speed up the tail end performance" [S12, H]. On the probe, the first run took 66–72 ms and later runs 22–36 ms (two sessions of 5 runs) [M3]. A verification session gave 89 ms and then 29–47 ms [V2]. So expect under 100 ms cold and under 50 ms warm on this page [H].
- **Triage.** `incomplete` means "needs review": aborted "because of technical restrictions … or because a JavaScript error occurred" [S12, H]. Log it for manual triage and do not gate on it. Do not snapshot the whole violations array; snapshot a fingerprint of rule id + targets [S8, H].
- **Where to scan.** Scan light and dark at every width, plus the **solved** state: a win message can introduce a contrast failure that the start state does not have. Read performance data *before* calling axe, because axe itself creates long tasks; the first harness version recorded one [M2, H].
- **Coverage.** Deque: "on average, 57 percent of accessibility issues were completely covered by this automated testing". That is measured by *volume of issues*, over 2,000+ audits, 13,000+ pages and "nearly 300,000 issues" (press release, March 10, 2021) [S13, H]. It is Deque's own study of its "axe suite of tools", not an independent audit, and it was not peer-reviewed. The same release contrasts it with the "widely-accepted belief" of 20–30% coverage, a figure counted by WCAG success criteria [S13]. Use 57% as an optimistic upper figure [M]. The probe gives a concrete example: the muted-colour regression failed axe only in light mode, where it was visible, while the token check caught it as data [M4, H]. Keep the manual pass in `accessibility.md` §13 [I3].

### 10. Performance measurement

**Frame pacing (rAF sampling).** `requestAnimationFrame` frequency "will generally match the display refresh rate", callbacks "are paused … in background tabs or hidden iframes", and the timestamp has "a minimal precision of 1 millisecond" [S23, H]. The sampler, in browser context:

```js
const frames = await page.evaluate(() => new Promise((res) => {
  const t = []; let first;
  const f = (ts) => { if (first === undefined) first = ts; t.push(ts); if (ts - first < 2000) requestAnimationFrame(f); else res(t); };
  requestAnimationFrame(f);
}));
// node side: deltas -> fps = deltas.length / ((last - first) / 1000); p50, p95, max, count over 50 ms
```

Results [M2, M3, H]:

- Idle probe page: 60 fps, p50 16.7 ms, p95 16.7–16.8 ms, max 16.8 ms, 0 frames over 50 ms, in both headless modes.
- About 13 ms of fixed work per frame (12.5–13.1 ms measured at 1×): 60 fps at 1×. At 4× CPU slowdown (`Emulation.setCPUThrottlingRate {rate: 4}`, "a slowdown factor" [S11, H]), three runs gave 12.6–14.5 fps in the shell and 12.8–14.3 fps in new headless, with p50 frames of 66.7–83.3 ms and p95 up to 100.1 ms [M3, M].
- *Corrected in verification:* this fps figure did not reproduce reliably. `experiments.js` doubles the iteration count until a *cold* loop takes ≥8 ms, then runs that count in a warm rAF loop. In the re-run the shell calibrated 8.8 ms, then showed 59 fps at 4× (new headless: 12.7 ms calibrated, 13.8 fps at 4×) [V2]. A separate probe (`verification/throttle-raf.mjs`) ran a fixed 400k-iteration loop and measured the work inside each frame. Over two sessions it took 4.1–6.1 ms at 1× and 17.9–21.5 ms at 4×, with 42–53 fps in both modes. `verification/throttle-work.mjs` timed a fixed 3M-iteration loop at 23–29 ms at 1× and 82–122 ms at 4× [V2, H]. Throttling works in both headless modes. Assert on the measured per-frame work time (or on the absence of long tasks), warm the code up before calibrating, and do not read a fixed fps number as a CPU budget.

Headless frame pacing is a lab signal, not a device measurement. Treat it as a regression detector with generous margins.

**Long tasks, LoAF and Event Timing.**

- A long task is "any uninterrupted period where the main UI thread is busy for 50ms or longer" [S17, H; S22, H].
- A long animation frame is "a rendering update that is delayed beyond 50ms". LoAF shipped in Chrome 123 after an origin trial (116–122), and Long Tasks has shipped since Chrome 58 [S19, H]. `blockingDuration` sums each task's time over 50 ms, counting render time inside the longest task. Google's worked example: tasks of 55 and 65 ms plus a 20 ms render give 40 ms [S19, H]. The LoAF buffer holds 200 entries [S18, H].
- Event Timing `duration` runs to the next paint, "rounded to the nearest 8ms". `durationThreshold` defaults to 104 ms with a minimum of 16 ms, and only entries of 104 ms or more are buffered [S20, H].
- Good INP is ≤200 ms at the 75th percentile, and poor is >500 ms [S21, H].
- In the harness: `fault=jank` (a 120 ms busy loop in the input handler) produced a long task of 122 ms, a LoAF of 124 ms with `blockingDuration` 73, and an input event of 128 ms. A clean solve-through had no long tasks or LoAFs, and the worst interaction was 24–32 ms [M2, H]. Suggested gate: no long tasks during scripted play, and every interaction ≤100 ms in the lab. That is stricter than INP's 200 ms because the CI machine is faster than a phone [inference, M].

**Generation cost on a weak CPU.** At 4× throttle, 20 calls of `Engine.generate(seed, 6)` in the page took p50 0.8–1.1 ms and max 2.9–5.8 ms across runs [M2, H]. The gate requires a max under 100 ms. Above about 50 ms, move generation to a Worker or slice it (`runInWorker`/`runSliced` in [I2]).

**Memory.**

- `performance.memory` is "non-standard and legacy", Chromium-only, and "unreliable" [S24, H].
- `performance.measureUserAgentSpecificMemory()` requires a secure context that is cross-origin isolated, and its byte values "aren't comparable across browsers or between different versions" [S25, H]. The artifact frame's isolation status is unknown [I1 open question 5], so don't rely on it in-page.
- In the lab, use CDP: `HeapProfiler.collectGarbage`, then `Performance.getMetrics` (`JSHeapUsedSize`, `Nodes`) [S11, H].
- Probe result: heap 1,788 KB → 2,012 KB (+224 KB) after 100 "New puzzle" clicks, with 112 DOM nodes [M2, H]. Gate: growth <1 MB, plus a flat DOM node count across new puzzles. A leak of rebuilt boards shows up as a growing `Nodes` count.

### 11. Generator and solver verification

**What to prove for each generated puzzle** (`gen.test.js`, [M1]):

1. The solution is valid (here a Latin square).
2. The givens agree with the solution.
3. `countSolutions(givens, limit=2) === 1`: unique.
4. The solver finds the stored solution.
5. Minimality, if the design calls for it: blanking any one remaining clue gives ≥2 solutions.
6. The win check accepts the solution and rejects the starting grid.

Counting to a limit of 2 is the standard uniqueness test. A generator that removes clues "for as long as the solver reports that it's still soluble" "cannot fail" once it has a filled grid. That is Tatham's Solo/Slant method, and it is what the probe implements [S27, H]. Tatham also sets the bar: "every game presented to the user must have *at least one solution*", while uniqueness "depends on the puzzle" [S27, H]. For exact-cover puzzles (polyomino packing, Sudoku variants), Knuth's Dancing Links implements each search assumption "with reversible local operations on doubly linked lists" and is a strong choice of solver [S28, H]. The algorithm reports in `research/algorithms/` hold the per-family solvers.

**fast-check usage (v4.11.0).**

```js
fc.assert(
  fc.property(fc.string({ maxLength: 24 }), fc.constantFrom(4, 5, 6), (seed, n) => {
    const p = E.generate(seed, n);
    assert.equal(E.countSolutions(p.givens, n, 2), 1, 'exactly one solution');
    // ... validity, agreement, minimality (see gen.test.js)
  }),
  { seed: FC_SEED, numRuns: 1000 }
);
```

- In v4, `fc.assert` on a synchronous property returns `void`. On an async property it returns a `Promise` [S15, H].
- Defaults: `numRuns` 100, `seed` `Date.now()`, PRNG `xorshift128plus` [S15, H].
- The docs on the main branch say "always await `fc.assert`", and they give its signature as `Promise<void>` [S14, H]. `5.0.0-beta` was published 2026-11-27T08:47Z (`next` tag), while `latest` is still 4.11.0 (2026-11-21) [S30, H]. Verification note: `packages/fast-check/package.json` on main still reads 4.11.0, so "v5 docs" means the docs that ship ahead of the 5.0 release, not a tagged v5 doc set [S14, M]. Write `await fc.assert(...)` inside async tests now, so the v5 migration costs nothing.
- Prefer arbitrary options to `.filter`/`fc.pre` (e.g. `fc.string({ minLength: 2 })`), because filtering throws generated values away [S14, H].
- `examples: [[…]]` replays known bad cases first [S14, H]. Add each bug's counterexample there.

**Differential oracle.** For small sizes, enumerate the answer space independently. All 576 order-4 Latin squares come from naive permutation stacking, and the test asserts `countSolutions(partial, 4, Infinity)` equals the oracle's count on 400 random partial grids [M1, H]. This tests the solver separately from the generator. A solver bug that the generator never exercises would otherwise go unseen.

**Exhaustive windows.** The probe generates and verifies every daily puzzle for the next 366 days at 3 sizes: 1,098 puzzles in 84–89 ms [M1, H] (89 and 125 ms in two verification runs [V2]). For any "daily" template, sweep at least a year ahead in CI. It is cheap, and it removes the risk of a broken day appearing in public.

**Mutation testing ("test the tests").** Four hand-made mutants of `puzzle.html` [M5, H]:

| Mutant | Effect | Killed by |
|---|---|---|
| m1: uniqueness check `limit 2 → 1` | ambiguous puzzles | property (counterexample `["",4]`), daily sweep, golden, variety |
| m2: MRV early exit `k <= 1 → k <= 2` | same rules, different puzzles | golden outputs only |
| m3: `conflicts()` ignores columns | wrong red marks, wrong win check | **survived** the first suite. Killed after adding "conflicts()/isSolved() match an independent checker" |
| m4: one stray `Math.random()` | non-reproducible | tripwire, determinism, golden, property |

Make a small mutant run part of authoring every new engine: the mutants can be written as `sed` lines in a minute. Running them is not part of the gate.

**Variety check.** 300 seeds gave 300 distinct 5×5 puzzles, with clue counts min/median/max 6/8/10 [M1, H]. Clue count is a weak difficulty proxy. Grade difficulty with the solver-technique methods in `research/algorithms/`.

### 12. Size budgets

- **Hard cap:** 16 MiB per page [I1, H].
- **Data:** keep datasets over about 100 KB out of the HTML, in a `.json`/`.csv` file beside it [I1, H].
- **Web guidance:** web.dev defines a performance budget as "a set of limits imposed on metrics that affect site performance". Its suggested starting points, "under 5 s Time to Interactive" and "under 170 KB of critical-path resources (compressed/minified)", date from 2018 and assume 3G [S29, H]. Treat them as an upper bound for a puzzle.
- **Proposed @puzzle tiers** (judgement, [inference, M]): template HTML ≤150 KB gzip (gate fail); warn above 60 KB gzip; inline `data:` assets ≤256 KB total; pinned CDN libraries counted separately. The probe page is 15,469 B raw, 5,950 B gzip (level 9) and 5,062 B brotli. These were re-measured on the current `puzzle.html` with `qa.js` and directly with `zlib` (corrected in verification from 5,908 / 5,026 B, which do not match the file as it is now) [V2, H].
- **Why size matters for remixing:** "Make your own" gives a copy that the *viewer's* Claude edits, and the platform notes that the next editor "usually reads all its HTML" [I1, H]. Smaller, well-commented HTML gives cheaper and more reliable remixes. Keep the engine compact and separate, and generate boards at runtime instead of inlining level data.

Measure with Node's built-in `zlib.gzipSync(buf, {level: 9})` and `zlib.brotliCompressSync(buf)`. No dependency is needed [M2, H].

### 13. The pre-publish pipeline

```text
pipeline.js (budget 120 s, fail fast)
 ├─ 1. engine:   node --test --test-reporter=dot gen.test.js      ~0.4 s
 └─ 2. browser:  node qa.js <page>                                 ~10.5 s
        static → boot smoke → matrix(12) ∥ → visual diffs → tokens → input → negative controls → perf → contact sheet
```

- Run the cheapest, most decisive checks first. A broken generator fails before any browser starts (155 ms) [M4, H].
- The node test runner is stable in Node 22. `node --test` matches `**/*.test.{cjs,mjs,js}` among other patterns, and runs each file in a separate child process, at most `--test-concurrency` at a time [S26, H].
- The 12 matrix pages open as parallel contexts in one browser: 0.8–0.9 s for all 12 [M2, H]. The `toHaveScreenshot` variant used 4 workers for 6 projects in 2.0 s [M6, H].
- Exit code 0 means publishable. `out/report.json` keeps the evidence: every check, axe results, timings, perf numbers, sizes and versions.
- **Still manual or separate:** running the page in the real artifact viewer (the `artifact-emulator` skill; `accessibility.md` [M4] found zero in-frame axe violations there), real-device touch, and screen-reader passes [I3]. These are release-checklist items, not gate items.

---

## Implications for @puzzle

**Do**

1. Ship every template with the page contract from §3: an `engine` script block, hash seeds, `GEN`, `data-ready`, `data-state`, and inert `?fault=` controls. Copy `probes/qa-harness/` into the shared library as the starting harness.
2. Gate on `node pipeline.js` (about 11 s per template). Commit `baseline/<page>/` and update it only with `UPDATE_BASELINE=1` after looking at `out/diff-*.png`.
3. For every generator, prove solvable, unique and valid for each output. Add minimality where the genre expects it, an independent oracle at small sizes, a sweep over a year of daily seeds, and golden outputs tied to `GEN`. Add a property for every check function the UI relies on: `conflicts`, `isSolved`, scoring.
4. Run the matrix at 360/720/1240 × {light, dark, unset-light, unset-dark}, with the opposite OS scheme for attribute themes. Require `unset` ≡ attribute pixel-for-pixel and light ≠ dark.
5. Check colours as data (token snapshot + contrast matrix) and geometry as pixels (pixelmatch 0.1, ≤0.1% pixels).
6. Apply the CSP approximation and fail on any `securitypolicyviolation`. On the platform the same failure is silent.
7. Test input with all three: keyboard, a mouse solve-through, and touch (`touchscreen.tap`, CDP drags). For drag mechanics, assert zero `pointercancel` and use `touch-action: none` (or `pinch-zoom`) on the board.
8. Register Long Tasks, LoAF and Event Timing (`durationThreshold: 16`) observers in an init script. Gate on no long tasks during scripted play and lab interactions ≤100 ms. Check generation time at 4× CPU slowdown, using measured work time and not fps (see §10, corrected in verification).
9. Measure heap and DOM nodes before and after 100 new puzzles (CDP, after a forced GC).
10. Add a few seeded mutants (as `sed` lines) for each new engine, and confirm the suite kills them.

**Don't**

- Don't measure FPS in a context that has `page.clock` installed or a fixed time set.
- Don't throttle a busy-wait loop and call it a slow-CPU test. Use a fixed amount of work.
- Don't detect overflow with `innerWidth` under `isMobile`. Use `documentElement.clientWidth`.
- Don't rebuild DOM nodes inside `pointerdown`.
- Don't call `page.evaluate` right before testing a click-gated API.
- Don't gate on axe `incomplete` results, or snapshot raw axe output. Use fingerprints.
- Don't trust "0 px changed" at threshold 0.1 or 0.2 for colour changes.
- Don't run `playwright install` in this environment. Browsers are preinstalled, and `npm ci` pulls only the 8 small packages [M7].
- Don't put `#key=value` seeds or query strings into links that viewers will share. The platform passes only a plain `#name` [S32]. Keep `#seed=…&n=…` and `?fault=` as test-only hooks (added in verification).

**Patterns to put in the skill**

- *Negative control per detector:* each new check ships with a `?fault=` branch, and the gate asserts that the check fires.
- *Fail fast:* static checks, then engine tests, then a boot smoke (5 s timeouts), then the full matrix.
- *Differential oracle at a small size:* a brute-force enumerator for 4×4 (or the genre's smallest size) cross-checks the real solver.
- *Golden + GEN:* any change to generator output is a deliberate, versioned event.

---

## Open questions

1. **The real artifact CSP.** Is `'unsafe-eval'` or `'wasm-unsafe-eval'` allowed? Does the production header differ from the documented allowlist (e.g. a `worker-src` rule)? A probe artifact that logs `securitypolicyviolation` would settle it. `csp.js` should then be replaced with the verified header.
2. **Frame behaviour.** Is rAF throttled when the artifact frame is off-screen or the panel is collapsed, and does `data-theme` change live while a page runs? Both affect what the perf and theme tests should simulate [I1 open questions 7 and 14].
3. **Baselines on other machines.** Rendering here matched across headless modes, but fonts (`system-ui` resolves to the container's font) will differ on other hosts [S2]. Should baselines be produced only in this container image, or should templates ship a pinned web font so that screenshots carry over between machines?
4. **Emulator in CI.** Can the `artifact-emulator` flow (real viewer frame) run headless inside the pipeline within the time budget? It would replace the CSP approximation with the real thing.
5. **fast-check v5.** When 5.0 leaves beta, re-check the runner and plugin API changes (e.g. options such as `interruptAfterTimeLimit` are already deprecated in 4.11 in favour of plugins [S15]) against `gen.test.js`.
6. **Lab-to-device calibration.** How do the lab numbers (60 fps idle, 12.6–14.5 fps with about 13 ms of work at 4×) map to real low-end Android devices in the Claude app? A one-time real-device probe would calibrate the throttling factor.

---

## Sources

- [S1] Playwright docs, *Screenshots* (`docs/src/screenshots.md`, main) — https://playwright.dev/docs/screenshots — full-page, element and buffer screenshots — read: full
- [S2] Playwright docs, *Visual comparisons* (`test-snapshots-js.md`) — https://playwright.dev/docs/test-snapshots — pixelmatch, threshold default 0.2, rendering-variance warning, snapshot naming, consecutive-match capture, stylePath, webp — read: full
- [S3] Playwright API params and `PageAssertions.toHaveScreenshot` (`api/params.md`, `api/class-pageassertions.md`) — https://github.com/microsoft/playwright/tree/main/docs/src/api — animations/caret/scale/mask/style options and their defaults — read: full (sections)
- [S4] Playwright API, `Page` class (`api/class-page.md`) — https://playwright.dev/docs/api/class-page — console, pageerror and crash events, addInitScript timing, consoleMessages/pageErrors (v1.56), emulateMedia — read: full (sections)
- [S5] Playwright docs, *Emulation* — https://playwright.dev/docs/emulation — devices, viewport, isMobile, colorScheme, reducedMotion/forcedColors/contrast, device-preset UA caveat — read: full
- [S6] Playwright docs, *Clock* — https://playwright.dev/docs/clock — overridden globals incl. rAF and performance, install ordering, setFixedTime/runFor — read: full
- [S7] Playwright docs, *Touch events (legacy)* and `Touchscreen` class — https://playwright.dev/docs/touch-events , https://playwright.dev/docs/api/class-touchscreen — tap-only touchscreen, dispatchEvent not trusted, pan/pinch examples — read: full
- [S8] Playwright docs, *Accessibility testing* — https://playwright.dev/docs/accessibility-testing — AxeBuilder usage, tags, exclude/disableRules, fingerprint snapshots — read: full
- [S9] Playwright docs, *Browsers* (headless shell sections) — https://playwright.dev/docs/browsers — headless shell default, `channel: 'chromium'` for new headless — read: full (sections)
- [S10] Chrome for Developers, *Download old Headless Chrome as chrome-headless-shell* — https://developer.chrome.com/blog/chrome-headless-shell (now redirects to https://developer.chrome.com/docs/automation-and-testing/headless-chrome-shell; quotes re-checked there in verification) — shell vs new headless trade-offs — read: full
- [S11] Chrome DevTools Protocol definitions (`browser_protocol.json`, `js_protocol.json`) — https://github.com/ChromeDevTools/devtools-protocol/tree/master/json — Input.dispatchTouchEvent rules, Emulation.setCPUThrottlingRate, Performance.getMetrics, HeapProfiler.collectGarbage — read: full (entries)
- [S12] axe-core API documentation (`doc/API.md`, develop) — https://github.com/dequelabs/axe-core/blob/develop/doc/API.md — tags table, default excludes experimental, runOnly, resultTypes, result arrays and `incomplete` — read: full (sections)
- [S13] Deque Systems, *Deque Study Shows Its Automated Testing Identifies 57 Percent of Digital Accessibility Issues* (2021-03-10) — https://www.deque.com/blog/automated-testing-study-identifies-57-percent-of-digital-accessibility-issues/ — 57% by issue volume, 2,000+ audits, 13,000+ pages, about 300,000 issues — read: full
- [S14] fast-check documentation, main branch (runners, properties, read-test-reports, global-settings, user-definable-values) — https://github.com/dubzzz/fast-check/tree/main/website/docs — v5 "always await fc.assert", seed/path replay output, examples, filtering cost — read: full
- [S15] fast-check 4.11.0 type definitions (`lib/fast-check.d.ts`, `Parameters`, `assert` overloads) — https://www.npmjs.com/package/fast-check/v/4.11.0 — defaults (numRuns 100, seed Date.now(), xorshift128plus), path needs seed, sync/async assert — read: full (sections)
- [S16] pixelmatch 7.1.0 README — https://github.com/mapbox/pixelmatch — threshold default 0.1, includeAA, YIQ metric and AA detection — read: full
- [S17] MDN, *PerformanceLongTaskTiming* — https://developer.mozilla.org/en-US/docs/Web/API/PerformanceLongTaskTiming — 50 ms definition, buffered observe — read: full
- [S18] MDN, *Long animation frame timing* — https://developer.mozilla.org/en-US/docs/Web/API/Performance_API/Long_animation_frame_timing — entry fields, 200-entry buffer, blockingDuration — read: full
- [S19] Chrome for Developers, *Long Animation Frames API* — https://developer.chrome.com/docs/web-platform/long-animation-frames — Chrome 123 ship, Long Tasks since Chrome 58, blockingDuration worked example — read: full
- [S20] MDN, *PerformanceEventTiming* and *PerformanceObserver.observe()* — https://developer.mozilla.org/en-US/docs/Web/API/PerformanceEventTiming — 8 ms rounding, 104 ms default, 16 ms minimum, buffering rule — read: full
- [S21] web.dev, *Interaction to Next Paint (INP)* — https://web.dev/articles/inp — 200/500 ms thresholds at p75 — read: full
- [S22] web.dev, *Optimize long tasks* — https://web.dev/articles/optimize-long-tasks — 50 ms long task, blocking period — read: full
- [S23] MDN, *Window.requestAnimationFrame()* — https://developer.mozilla.org/en-US/docs/Web/API/Window/requestAnimationFrame — refresh-rate pacing, paused in hidden iframes, timestamp precision — read: full
- [S24] MDN, *Performance.memory* — https://developer.mozilla.org/en-US/docs/Web/API/Performance/memory — non-standard, Chromium-only, unreliable — read: full
- [S25] MDN, *Performance.measureUserAgentSpecificMemory()* — https://developer.mozilla.org/en-US/docs/Web/API/Performance/measureUserAgentSpecificMemory — cross-origin isolation requirement, non-comparable bytes — read: full
- [S26] Node.js v22 docs, *Test runner* (`doc/api/test.md`) — https://nodejs.org/docs/latest-v22.x/api/test.html — stability, default file patterns, execution model, snapshot testing — read: full (sections)
- [S27] Simon Tatham, *Developer documentation for Simon Tatham's puzzle collection* (`devel.but`, mirror) — https://github.com/ghewgill/puzzles/blob/master/devel.but — fairness (at least one solution), uniqueness by puzzle, generation strategies, clue removal with a solver — read: full (generation chapter)
- [S28] D. E. Knuth, *Dancing Links*, arXiv cs/0011047 (abstract) — https://arxiv.org/abs/cs/0011047 — reversible doubly-linked-list operations for exact-cover search — read: full (abstract page)
- [S29] web.dev, *Performance budgets 101* (M. Mihajlija, last updated 2018-11-05) — https://web.dev/articles/performance-budgets-101 — definition, quantity vs milestone metrics, 5 s TTI / 170 KB baseline — read: full
- [S30] npm registry metadata via `npm view` (2026-12-10) — https://www.npmjs.com/package/fast-check , https://www.npmjs.com/package/playwright , https://www.npmjs.com/package/axe-core — fast-check latest 4.11.0, next 5.0.0-beta (2026-11-27); playwright latest 1.65.2; axe-core 4.14.1 + canaries; `@axe-core/playwright` latest 4.14.1; pixelmatch latest 8.0.0 (2026-10-06) — read: full (metadata; re-queried in verification)
- [S31] pixelmatch releases (v8.0.0, v7.2.0, v7.1.1) and current README/`index.js` — https://github.com/mapbox/pixelmatch/releases — v8 OKLab/HyAB metric, `windowSize`, `ignoreMask`, threshold scale and 0.1 default kept, "diff counts will change" — read: full (added in verification)
- [S32] Claude artifacts server guide, topic "pages" (read with the `claude-artifacts` guide tool, 2026-12-10) — platform documentation, no public URL — 16 MiB cap, ~100 KB dataset guidance, CSP host list including `cdn.jsdelivr.net/pyodide/` and `/gh/python-visualization/`, "blocked by the browser, with no error on the page", plain `#name` hash rule, `data-theme` contract — read: full (added in verification)
- [S33] Playwright 1.63.0 source, `playwright-core/lib/coreBundle.js` (bundled comparator) — https://www.npmjs.com/package/playwright-core/v/1.63.0 — `threshold: options.threshold ?? 0.2`, bundled YIQ pixelmatch, `ssim-cie94` comparator, `Math.ceil` ratio in the mismatch message, `maxDiffPixels`/`maxDiffPixelRatio` logic — read: full (relevant functions; added in verification)

Internal references:
- [I1] `research/platform/capabilities-and-rules.md` — CSP allowlist, silent blocking, 16 MiB, ~100 KB data guidance, theme contract, refused APIs, open probe questions.
- [I2] `research/engineering/html5-puzzle-engineering.md` — sfc32/xmur3 seeding, Tatham's seed-stability warning, user-activation finding, Worker/slicing helpers.
- [I3] `research/engineering/accessibility.md` — axe misses, target-size tag behaviour, manual screen-reader passes, emulator run.

Measurements (all in `probes/qa-harness/`, 2026-12-10):
- [M1] `node --test gen.test.js` — 9/9 pass; 1,000 property runs; 400 oracle runs; 1,098 daily puzzles in 84–89 ms; clue counts 6/8/10; cross-realm assert behaviour; 3 extra `FC_SEED=random` runs passed.
- [M2] `node qa.js` → `out/report.json` — 100/100 checks, 10.0–10.6 s; all negative controls; perf, heap, touch, token and size numbers quoted above.
- [M3] `node experiments.js` → `out/experiments.json` — headless shell vs new headless (frames, pixels), page.clock vs rAF, CPU throttling with fixed work, diff sensitivity at 0.2/0.1/0, axe run cost; `addInitScript` sees `documentElement === null` (separate one-off check).
- [M4] `node pipeline.js` on the clean page (10.6–11.0 s) and on 5 seeded regressions (§2 table).
- [M5] Mutation runs: `PUZZLE_HTML=<mutant> node --test gen.test.js` for m1–m4.
- [M6] `npx playwright test` with `playwright.config.js` + `visual.spec.js` (6 projects, 2.0 s), gap-mutant failure, pixel identity with the `qa.js` baseline.
- [M7] `npm ci --no-audit --no-fund`: 8 packages in 313 ms with a warm npm cache. A cold-cache time was not measured.

Verification measurements (2026-12-10, same container, Chromium 158.0.8127.88):
- [V1] `node verification/verify-claims.mjs` (independent probes on blank test pages plus `puzzle.html`): `addInitScript` sees `documentElement` `null` and `readyState` `loading`, and a `MutationObserver` init script sets `data-theme` before the first head script runs. Under `isMobile` with a 900 px overflow: `innerWidth` 900, `clientWidth` 360, `visualViewport.width` 360 (without `isMobile`, all three give 360). CDP touch drag: `manipulation` gave 1 down / 1 move / 1 cancel, `none` gave 1 down / 8 moves / 0 cancels / 1 up, all trusted. `page.clock` (`setFixedTime` or `install`): integer rAF timestamps 15–17 ms apart, 62.5–62.6 fps, and rAF no longer native. Pixel counts for pixelmatch 7.1.0 and 8.0.0 at 0.2/0.1/0.05/0 (8.0.0 via `PM8=`).
- [V2] Re-runs of the author's scripts: `gen.test.js` (2 runs), `pipeline.js` (2 runs, plus 2 mutant runs: uniqueness `limit 2→1` failed in 0.21 s with counterexample `["",4]`; `conflicts()` ignoring columns failed in 0.42 s), `experiments.js` (1 run), `npx playwright test` (1 run), and `zlib` sizes. Also `verification/throttle-raf.mjs` and `verification/throttle-work.mjs` (2 sessions each), and `axe.getRules(['wcag22aa'])` in axe-core 4.14.1.

---

## Gaps

The report covers every item in its brief: screenshots across viewports and themes, console capture, touch and pointer input, seeds, visual regression, rAF, long tasks and memory, axe, fast-check, solvable-and-unique checks, size budgets, a gate under 2 minutes, and a built and run proof. These narrower gaps remain (listed, not researched):

- **WebKit / iOS.** Only Chromium is installed here (`/opt/pw-browsers` has Chromium and the headless shell only), and the run rules forbid `playwright install`. The gate therefore never renders in WebKit, the engine used by the Claude iOS app. Theme, `touch-action`, `light-dark()` and overflow behaviour there are untested.
- **Canvas or SVG-heavy boards.** The proof is a DOM grid. Many puzzle templates draw on `<canvas>`, where axe, the target-size probe and the token probe see nothing. The report has no guidance on mirroring canvas state into an accessible DOM, or on keeping canvas pixels deterministic (DPR, font loading, animation frames).
- **Multi-file artifacts.** The platform recommends `puzzles.json` beside the HTML for data over about 100 KB [S32]. The harness serves one file and has no test for the `fetch()` path, its failure states, or bytes-received progress.
- **Click-gated success paths.** The harness records refused APIs, but it does not check that audio, fullscreen or clipboard write *succeed* after a trusted click and fail politely without one.
- **Other genres.** Count-to-2 uniqueness is shown only for Latin squares. Genres where counting solutions is expensive, or where uniqueness is not required, are deferred to `research/algorithms/`.

## Verification log

Adversarial check on 2026-12-10. "V1/V2" are the re-runs listed under Measurements. External pages were read in full with curl, or as raw GitHub sources. `playwright.dev` and `developer.chrome.com` were unreachable through WebFetch, so their content was read through curl and through the Playwright docs sources on GitHub.

| # | Claim (short) | Verdict | Sources used |
|---|---|---|---|
| 1 | `addInitScript` runs before `<html>` exists, so `data-theme` *must* be injected server-side or in a route fulfil | **corrected**: `documentElement` is `null` (confirmed), but a `MutationObserver` init script sets the attribute before page scripts run | Playwright `docs/src/api/class-page.md` (main); V1 |
| 2 | Colour drift gives 0 px at thresholds 0.1/0.2; 2,479 / 79,908 px at 0 | **confirmed** (exact reproduction); also holds in pixelmatch 8.0.0 | V1, `experiments.js` re-run; pixelmatch `index.js` 7.1.0 and 8.0.0; S31 |
| 3 | `toHaveScreenshot` defaults 0.2 / `disabled` / `css`; `page.screenshot` `allow` / `device`; pixelmatch default 0.1 | **confirmed** | `playwright/types/test.d.ts`, `playwright-core/types/types.d.ts` 1.63.0; S33; pixelmatch README and `index.js` |
| 4 | `page.clock` gives integer 16/17 ms rAF timestamps and about 63 fps; docs list rAF and `performance` | **confirmed** (15 ms also seen; wording adjusted) | Playwright `docs/src/clock.md` (main); V1 |
| 5 | CDP drag: `manipulation` gives 1 move + cancel; `none` gives 8 moves, 0 cancels; Touchscreen only taps | **confirmed** | V1; `docs/src/api/class-touchscreen.md`; `docs/src/touch-events.md`; CDP `browser_protocol.json` |
| 6 | `isMobile` + 900 px overflow: `innerWidth` 900, `clientWidth` 360 | **confirmed** | V1 |
| 7 | Event Timing 104 ms default, 16 ms minimum, 8 ms rounding, ≥104 ms buffered; LoAF in Chrome 123; 50 ms thresholds | **confirmed** (MDN adds that `first-input` is always buffered) | MDN `performanceeventtiming/index.md`, `performanceobserver/observe/index.md`; Chrome LoAF doc |
| 8 | Deque 57% by volume (2,000+ audits, 13,000+ pages, ~300k issues); axe 66–72 ms cold / 22–36 ms warm | **confirmed** quote; **corrected** timing range (66–89 / 22–47 ms); 57% downgraded to M as a vendor figure | Deque press release (2021-03-10); `experiments.js` re-run |
| 9 | fast-check latest 4.11.0; 5.0.0-beta 2026-11-27; "always await"; sync `assert` returns void; `numRuns` 100; `seed` `Date.now()`; `path` needs `seed` | **confirmed** (nuance: main's `package.json` is still 4.11.0) | `npm view`; `fast-check/lib/fast-check.d.ts` 4.11.0; `website/docs/core-blocks/properties.md` and `runners.md` (main) |
| 10 | Gate 100/100 in 10.6–11.0 s; engine 0.35–0.44 s; sweep 84–89 ms | **confirmed** in substance; ranges widened (11.4 s; sweep up to 125 ms) | V2 |
| 11 | Headless shell and new headless pixel-identical; both 60 fps idle | **confirmed** | `experiments.js` re-run (0 px at 360/720/1240) |
| 12 | 16 MiB cap; silent CSP failures; ~100 KB datasets beside the HTML | **confirmed** against the primary guide | S32; I1 |
| 13 | 4× CPU throttle with fixed work gives 12.6–14.5 fps | **corrected**: not reproducible (59 fps in the shell on re-run); throttling itself verified at about 4× | V2 (`experiments.js`, `throttle-raf.mjs`, `throttle-work.mjs`); CDP `setCPUThrottlingRate` description |
| 14 | Page size 5,908 B gzip / 5,026 B brotli | **corrected** to 5,950 / 5,062 B | V2 (`qa.js` and `zlib`) |
| 15 | `csp.js` follows the documented allowlist | **corrected**: pyodide and python-visualization jsdelivr paths were missing, and font hosts were missing from the static check; **code fixed**, gate re-run 100/100 | S32; V2 |
| 16 | Page contract: seeds in `#seed=…&n=…` | **corrected**: test-only, because the platform passes only a plain `#name` | S32; I1 |
| 17 | axe default runs all non-experimental rules; `target-size` needs a tag pass | **confirmed** and refined (`target-size` is `enabled: false` in 4.14.1) | axe-core `doc/API.md` (develop); `axe.getRules` |
| 18 | `toHaveScreenshot` message rounds the ratio up | **confirmed**, raised to H (`Math.ceil` in source) | S33 |
| 19 | Tatham: "at least one solution"; clue removal "cannot fail" | **confirmed** | `devel.but` (ghewgill mirror) |
| 20 | Node 22 test runner stable; default patterns; child process per file | **confirmed** | nodejs `v22.x/doc/api/test.md` |
| 21 | INP good ≤200 ms, poor >500 ms at p75 | **confirmed** | web.dev/articles/inp |
| 22 | Performance budgets: 5 s TTI, 170 KB, 2018-11-05 | **confirmed** | web.dev/articles/performance-budgets-101 |
| 23 | Headless shell vs new headless quotes | **confirmed** (blog URL now redirects) | developer.chrome.com headless-chrome-shell doc; Playwright `docs/src/browsers.md` |
| 24 | `performance.memory` non-standard, unreliable; `measureUserAgentSpecificMemory` needs cross-origin isolation | **confirmed** | MDN `performance/memory`, `measureuseragentspecificmemory` |
| 25 | `page.evaluate` grants transient user activation | **confirmed** (`navigator.userActivation.isActive` true inside `evaluate`; `setContent` also grants it) | V1-style one-off probe |
| 26 | Mutants m1 (uniqueness) and m3 (`conflicts`) are killed | **confirmed** | V2 mutant runs |
| 27 | Heap +224 KB after 100 new puzzles; 112 DOM nodes | **confirmed** (identical in re-run) | V2 `out/report.json` |
| 28 | `consoleMessages()`/`pageErrors()` since 1.56, last 200; "Desktop Chrome" preset has a Windows UA; LoAF buffer 200 | **confirmed** | `class-page.md`, `emulation.md`, MDN LoAF guide |
| — | 63 s → 5.8 s boot-smoke improvement; gap, muted-colour, TypeError and 40 px pipeline mutants; `npm ci` 313 ms | **unverifiable here** (not re-run: they need the pre-fix harness or a reinstall) | — |
