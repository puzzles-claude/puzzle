# Digest: engineering research (sandbox engineering, libraries and CDN, accessibility, QA automation)

_Four reports and their code in `research/engineering/` plus `probes/qa-harness/` · 2026-12-10 · H/M/L labels are the sources' own · **[inference]** marks reasoning added here; everything else comes from a source report · Self-tests re-run for this digest: `node html5-puzzle-engineering.code.js` and `node accessibility.grid.js` (38 checks) both pass_

**File keys.** HPE = `html5-puzzle-engineering.md` + `.code.js` (global `PZCore`) + `.dom.js` (global `PZDom`) · LIB = `libraries-and-cdn.md` · A11Y = `accessibility.md` + `accessibility.grid.js` (global `A11yGrid`), `.demo.html`, `.check.js` · QA = `qa-automation.md` + `probes/qa-harness/`. VL = a report's verification log. All browser measurements are headless Chrome 158 / Playwright 1.63 on a desktop CPU, not phones.

---

## 1. TL;DR

1. **One skeleton for every template:** a pure core (`CONFIG/params`, puzzle description, undoable `state`, non-undoable `ui`, renderer cache) with one pure `apply(state, action)`. Undo, saves, replays, hints and Worker solvers then share one code path (HPE §1.1).
2. **Determinism is a contract:** `xmur3`→`sfc32`, Fisher-Yates, no `Math.random`/sort-shuffles/transcendental branches, `g<N>` in every seed, golden outputs, and the description stored in the save (HPE §1.4; QA §4).
3. **The sandbox fails silently:** `confirm()` returns `false` in 0 ms, storage throws, CSP blocks raise no page error, a wrong SRI hash leaves the global `undefined` (HPE §5; LIB §2; QA §7).
4. **Phones decide the board:** 328 px usable at 360 px; 44 px cells fit 7×7, 24 px fit 13×13; larger boards need zoom, a lens or a cursor mode (HPE §2.2; A11Y §7).
5. **Input:** one Pointer Events listener on the board with capture and math hit-testing; per-cell `pointerenter` painted 1 of 10 cells under touch. Gesture-gated APIs unlock on `pointerup`/`keydown`/`click`, never touch `pointerdown` (HPE §3, §5.4).
6. **Renderer:** DOM grid by default (accessibility comes almost free), SVG for lines, loops and hexes, Canvas only for big or busy boards, WebGL only for 3D (HPE §2.1; A11Y TL;DR).
7. **Libraries are rare:** canvas-confetti, ZzFX micro and rough.js earn their bytes. GSAP and matter-js are opt-ins. Pin exact versions at least 14 days old, copy SRI, and note that "cdnjs preferred" does not mean cdnjs always (LIB TL;DR 1–5).
8. **Accessibility baseline:** APG grid, one Tab stop, value-first cell names, pre-existing live regions, tap alternative for every drag, no default timers, a non-colour cue on every state, reduced motion plus a toggle, forced-colours CSS (A11Y Implications 1–9).
9. **QA gate in about 11 s:** static, engine tests in `node:vm`, boot smoke, 12-context matrix, pixel and token diffs, input, negative controls, perf; every detector proven to fire (QA TL;DR, §13).
10. **Biggest unknowns:** production-frame facts (`'unsafe-eval'`, storage, focus, theme changes, rAF throttling); no WebKit, real-device or screen-reader run yet (§7).

---

## 2. Hard rules (MUST / NEVER)

**Sandbox and platform**
1. NEVER call `alert`/`confirm`/`prompt`. In the sandbox they return `undefined`/`false`/`null` in 0 ms; build confirmations on `<dialog>.showModal()` (`ask()`) — HPE §5.3, VL #5.
2. NEVER assume `localStorage`/`indexedDB` exist. Use a never-throwing store with an in-memory `Map` fallback (`createSafeStorage`) and say progress is kept "on this device" — HPE §5.1; A11Y §9.
3. MUST start audio (and fullscreen, clipboard write) only in `pointerup`/`keydown`/`click`, never in a touch `pointerdown`. Create or `resume()` the `AudioContext` there, provide a mute toggle, and never make sound the only feedback — HPE §5.4; A11Y §11.
4. NEVER `fetch()` or JSON-import from a CDN (`connect-src`). Data over about 100 KB ships as the artifact's own file, fetched same-origin — LIB §2.1, §3.8; QA §12.
5. Workers MUST come from same-origin or `blob:`/`data:` URLs, never a CDN URL; they inherit the page CSP — HPE §5.5.
6. NEVER put `#key=value`, `#/path` or a query string in a link viewers share; only a plain `#name` passes (e.g. `#p-8f3k2q-5`). `#seed=…&n=…` and `?fault=` are test-only — QA §3 (corrected in VL #16).
7. MUST support three theme states: `data-theme="light"`, `"dark"`, or no attribute (then `prefers-color-scheme`) — QA §5; LIB §3.11; HPE §2.3.
8. NEVER rely on key input before the first interaction. Show a "tap or click the board to play" affordance and focus the board on the first `pointerdown` — HPE §3.4.
9. MUST use `height:100%` on `html, body` (not `100vh`), no sideways scroll, 16 px gutters, and a correct layout at 400 px and about 700 px — HPE §2.5 (platform rule).
10. `viewport-fit=cover` only with `max()`-wrapped safe-area padding — HPE §2.5.
11. MUST feature-detect `vibrate`, fullscreen (none on iPhone), `getCoalescedEvents` (Safari 18.2+), `scheduler.yield` and `device-pixel-content-box` (neither in Safari). Never UA-sniff for touch — HPE §3.5, Don't.

**Architecture and determinism**
12. MUST route every mutation through `apply(state, action)`, which returns a new state, the *same* object for a no-op (nothing recorded) or `null` for invalid — HPE §1.1, §1.3.
13. Cursor, mode, mistakes, hintsUsed and drag live in `ui` (not undoable); `cells`, `lastMove` and `cheated` live in `state` — HPE Do 1.
14. MUST make a drag one undo step (`beginStroke`/`endStroke`), roll back on `pointercancel`, make Restart undoable, and never let the undo limit trim the saved move log — HPE §1.3 (bug fixed in VL #13).
15. NEVER use `Math.random()` (including inside a library), `sort(() => rng() - 0.5)`, or branches on `Math.sin/cos/exp/pow` in a generator. NEVER load seedrandom (called without `new` it replaces `Math.random`) — HPE §1.4; LIB §3.7.
16. MUST put a generator version in every seed string (`slide:g3:daily:2026-12-10:7x7`), bump `GEN` whenever output changes, pin golden outputs, and save the generated description, not only the seed — HPE §1.4; QA §4.
17. MUST compute day numbers from calendar parts with `Date.UTC`. NEVER divide local millisecond differences (they repeat or skip a day at DST) — HPE §1.5.
18. MUST save as `{app, v, gen, savedAt, data}` with step migrations from v1. Refuse newer versions without overwriting them, copy unreadable saves to `<key>.bad`, and namespace keys `pz.<game>.v1.<puzzleId>` — HPE §1.6.
19. MUST boot in this order: `claude.hot` snapshot, then local save, then a new puzzle. Autosave on commit (debounced), on `visibilitychange: hidden` and on `pagehide`. Store elapsed ms, never a start timestamp — HPE §5.2, §1.2, §4.

**Rendering and performance**
20. NEVER run a perpetual `requestAnimationFrame` loop in a turn-based puzzle. Render on demand; state never waits for an animation, and `finishAll()` runs on new input — HPE §4.
21. Animation time MUST come from the rAF timestamp or `performance.now()`, never frame counts. Real-time puzzles use a fixed timestep with the frame delta clamped (0.25 s) — HPE §4.
22. Canvas: size from `ResizeObserver` (device-pixel box), scale x and y separately, never size once at load, never hard-code colours. Resolve CSS variables at draw time and redraw on theme change — HPE §2.3, Don't.
23. NEVER use emoji as icons. Draw symbols as paths or inline SVG — HPE §2.3; LIB §3.9.
24. Budgets: input response under 100 ms; about 10 ms of work per frame; tasks under 50 ms. Longer work goes to `runInWorker` with a timeout and cancel, with `runSliced` as the fallback — HPE §4, §5.5.

**Input**
25. MUST use one Pointer Events listener set on the board, with `setPointerCapture`, coalesced events and Bresenham gap-filling. NEVER use per-cell `pointerenter`/`mouseover` for drags, and never read the cell from `event.target` during a drag — HPE §3.1, §2.4.
26. The board MUST block browser panning (`touch-action: none` per HPE, `pinch-zoom` per A11Y; see Conflict C1) plus `-webkit-user-select:none` and `-webkit-touch-callout:none`. Buttons get `touch-action: manipulation` — HPE §3.2; A11Y §7.
27. NEVER attach `preventDefault` touch listeners to window/document/body; they are passive by default — HPE §3.2.
28. NEVER rebuild DOM nodes inside `pointerdown`: focus falls to `<body>` and keyboard play breaks — QA §8.

**Libraries and CDN**
29. MUST pin exact versions that are at least 14 days old on npm and on `dist-tags.latest` (not `next`). NEVER use `@latest`, ranges or bare package URLs — LIB §2.3, Don't.
30. MUST copy SRI strings, never type them: from the cdnjs API, the jsDelivr data API (`sha256-`), unpkg `?meta`, or `openssl`. No SRI on jsDelivr `+esm`, auto-minified or range URLs, and no `crossorigin`/SRI on `cdn.tailwindcss.com` — LIB §2.3, Do 2.
31. NEVER use `esm.sh`, `esm.run`, `esm.unpkg.com`, Skypack, JSPM or non-allowlisted `cdn.jsdelivr.net/gh/` paths — LIB §2.1.
32. NEVER use the known-bad builds: cdnjs canvas-confetti 1.9.4, ZzFX 1.3.0, ZzFXM `zzfx.min.js` (`top.AudioContext`), Tone 15.5.79, rough.js 3.1.0 — LIB §2.4.
33. NEVER depend on `'unsafe-eval'` or WebAssembly (PixiJS without its add-on, standard Alpine, Rapier) until production is probed — LIB Don't.
34. A library MUST replace more than about 150 lines of your own code. No framework; no full icon library, Phaser, p5 or PixiJS for a grid — HPE §5.6; LIB §4.
35. Essential libraries go in static `<script>` tags. Optional juice loads lazily through `loadLib` with fallbacks and a no-library path (e.g. a CSS pulse) — LIB §2.5, Patterns.
36. MUST read the package LICENSE, not cdnjs metadata. Keep license notices (Lucide ISC comment, GSAP header). The core stays MIT/ISC/public domain; GSAP is a per-template opt-in and never goes into a no-code animation builder — LIB §2.3, §3.1, Do 8.
37. Seeded paths: no ZzFX pitch randomness, no physics floats. rough.js always gets `seed ≥ 1` (0 or none makes the board "boil") — LIB §3.4, §3.5.
38. MUST set `font-variant-numeric: tabular-nums` on every counter. NEVER use a no-tabular family (Fredoka, Poppins, DM Sans, Lexend, Quicksand, …) for numbers — LIB §3.10, Do 6.

**Accessibility**
39. Board MUST follow the APG grid: `grid`>`row`>`gridcell`, one Tab stop, roving tabindex, arrows stop at edges (no wrap), value-first names ("5, given, row 3, column 2"), `aria-readonly` givens, `aria-invalid` plus "wrong" — A11Y §3, Impl 1.
40. Announce through one polite and one assertive live region, present and empty from start-up. NEVER inject a region with text, toggle `display:none`, or combine `role=alert` with `aria-live`. Repeats get a trailing U+00A0; mirror in a visible status line; default polite — A11Y §3.4.
41. Every drag MUST have a single-pointer, non-drag alternative (tap, tap-tap, tap then pad button). Commit on pointer-up; Escape or `pointercancel` aborts — A11Y §1 (2.5.7, 2.5.2), §8.
42. NEVER make long-press or right-click the only way to mark; use a visible Mark-mode toggle (`aria-pressed`) — A11Y §8.
43. Targets ≥ 44 px (platform) and never below 24 px. Above about 7 columns at 360 px, give the board a zoomable region rather than smaller cells — A11Y §7, Impl 5.
44. Colour never carries meaning alone: every state gets a glyph, pattern or border. Text 4.5:1, UI states 3:1; Okabe–Ito colours as fills, not text — A11Y §6.
45. NEVER `user-scalable=no` — A11Y §7.
46. Forced-colours CSS is mandatory: focus drawn with `outline` (box-shadow disappears), meaningful fills with `forced-color-adjust:none` plus system colours — A11Y §7, Impl 6.
47. No timers by default; any timed mode can be turned off or extended ×10. No lives; unlimited undo/redo with Solve on the undo chain; Check is voluntary and non-punitive; difficulty changeable any time — A11Y §1, §9, Impl 7.
48. Honour `prefers-reduced-motion` and add an in-app toggle. No more than 3 flashes per second — A11Y §10.
49. Letter shortcuts work only while the board has focus. Never capture Tab, Alt combos or Ctrl+Arrow, capture Escape only to cancel a stroke, and `preventDefault` only handled keys — A11Y §3.6, §5.
50. NEVER rely on `ariaNotify` or the platform `tts`/`dictation` capabilities for screen-reader output (gallery visitors get `null`) — A11Y §3.5, §11.

**QA gate**
51. MUST pass `node pipeline.js`: static, then engine, then boot smoke (5 s timeouts), then matrix, visual, tokens, input, negative controls and perf. Exit 0 means publishable — QA §13.
52. Every generator output MUST be proven valid, solvable, unique (count to 2) and consistent with the stored solution; the win check accepts the solution and rejects the start. Add minimality where the genre expects it, a small-size oracle, a ≥ 1-year daily sweep and `GEN`-tied goldens — QA §11.
53. Gate geometry at pixelmatch threshold 0.1 with `maxDiffPixelRatio` ≤ 0.001, and gate colour with a token snapshot plus a contrast matrix. NEVER trust "0 px changed" for colour, and never gate at threshold 0 — QA §6.
54. Attribute themes are tested against the *opposite* OS scheme; require `unset` ≡ attribute and light ≠ dark — QA §5.
55. NEVER measure fps with `page.clock` installed, throttle a busy-wait loop, or call `page.evaluate` right before testing a gesture-gated API. Read perf data before running axe — QA §4, §8–10; HPE Do 12.
56. Run axe with explicit WCAG 2.2 tags (`target-size` is disabled by default). Never gate on `incomplete`. Scan the solved state too; manual screen-reader passes are required before a gallery release — QA §9; A11Y §13.
57. Detect overflow with `documentElement.clientWidth`, never `innerWidth` under `isMobile` — QA Don't.

---

## 3. Key numbers and facts

| Fact | Value | Conf. / source |
|---|---|---|
| Full-board update, 50×50 at 6× CPU throttle | DOM 19.6 ms, SVG 31.1 ms, Canvas 3.1 ms (re-run: 15.9 / 23.5 / 3.1) | M · HPE §2.1 |
| Canvas frame interval, 50×50 | 16.7 ms at DSF 1; 33.3 ms with a 2160² backing store (DSF 3, software raster) | M · HPE §2.1 |
| Usable board at 360 px | 328 px; 44 px cells → 7×7, 24 px → 13×13 | H · HPE §2.2 |
| 1,000 undo snapshots, 50×50 (Chrome) | plain arrays 10.05 MB, `Uint8Array` 2.62 MB, strings 2.53 MB; 15×15 arrays 0.93 MB | H · HPE §1.3 |
| Per-cell `pointerenter` drag | touch 1/10 cells, mouse 10/10 | H · HPE §3.1 |
| Drag on `touch-action: auto`/`manipulation` | `pointercancel`; page scrolled 254 px | H · HPE §3.2; QA §8 |
| Worker timeout | 300 ms limit killed at 301–302 ms | H · HPE §5.5 |
| RAIL / INP | 100 ms response, 10 ms per frame, 50 ms tasks; INP good ≤ 200 ms, poor > 500 ms | H · HPE §4; QA §10 |
| Library gzip sizes | ZzFX micro 0.9 KB, canvas-confetti 6.7 (4.3 min), rough.js 8.7, matter-js 25.3, GSAP 27.8 (+Flip 9.5, Draggable 13.2, Inertia 3.2), three.js ≈ 186, PixiJS 250.3, p5 302.6, Phaser 345.7, Lucide UMD 115.4, Rapier 1,264 | H · LIB §3 |
| SRI | cdnjs API hashes matched 16/16; wrong hash fails silently | H · LIB §2.3 |
| CDN cache | exact version ≈ 1 year immutable; jsDelivr ranges 7 days; unpkg redirect 60 s | H · LIB §2.3 |
| 9×9 uniqueness (count to 2) | DLX 0.4–0.8 ms, ≈ 3 ms on Inkala's puzzle; dancing-links 0.06–1.6 ms; logic-solver 23–61 ms | H · LIB §3.6 |
| Google Fonts | 0 of 21 served files carry `zero`/`ssXX`/`cvXX`; 38 of 108 families have no tabular digits | H · LIB §3.10 |
| Word lists | `word-list` 274,137 words, 699 KB gz (CC0); `wordlist-english` ≤35 = 39,137 words, 108 KB gz (6 band files) | H · LIB §3.8 |
| A11y component | 28.2 KB raw / 9.3 KB gz; 38 self-tests, 44/44 harness checks, 0 axe violations (light, dark, 360, 1240, emulator frame) | H · A11Y header |
| Colour-vision deficiency | green/red ΔEOK 0.322 → 0.041 (deutan); Okabe–Ito minimum 0.079; only #0072B2 reaches 4.5:1 on white (5.19) | H · A11Y §6 |
| axe coverage | "57%" of issues by volume (Deque's own study); axe run < 100 ms cold, < 50 ms warm | M · QA §9 |
| Screen-reader use (WebAIM #10) | JAWS 40.5%, NVDA 37.7%, VoiceOver 9.7% primary; 91.3% also mobile (VO 70.6%, TalkBack 34.7%) | H · A11Y §13 |
| `ariaNotify()` | Baseline 2026-09-14 (Chrome 141, Firefox 150, Safari 27) | H · A11Y §3.5 |
| QA gate | 100 checks in about 11 s; engine failure in 155 ms; boot smoke cut a broken-boot run from 63 s to 5.8 s; about 10 templates per 2 min | H (M for 10) · QA TL;DR, §2 |
| Pixel sensitivity | colour drift 0 px at 0.1 and 0.2; 1 px shift 0.65%; 2 px gap 0.22% | H · QA §6 |
| Perf probes | heap +224 KB after 100 new puzzles (gate < 1 MB); generation at 4×: p50 0.8–1.1 ms, max ≤ 5.8 ms (gate < 100 ms) | H · QA §10 |
| Daily sweep | 1,098 puzzles (366 days × 3 sizes) in 84–125 ms | H · QA §11 |
| Sample page size | 15,469 B raw, 5,950 B gzip, 5,062 B brotli; hard cap 16 MiB | H · QA §12 |
| Template size | 300–900 lines | L · HPE §5.6 |

---

## 4. Decisions already made, and recommended defaults

- **Template skeleton** (HPE Do 1): `CONFIG` + REMIX comment, `params`, `puzzle` (compact string), `state`, `ui`, `apply`, `isSolved`, `render`, inlined `PZCore` pieces. Phases use the `PHASES`/`transition` table; the win check runs once per committed move.
- **Renderer** (HPE §2.1, M): DOM/CSS grid up to about 15×15 (the A11Y default); SVG for lines, loops, paths and hexes up to about 30×30; Canvas 2D from about 30×30, with a DOM overlay for cursor and a11y text; WebGL (three.js 0.187 via import map) only for real 3D.
- **Board size** (HPE Do 5): touch-first dailies at 7×7 or smaller; above 13×13 ship zoom/pan or a cursor mode. Drag-to-paint: the first cell sets the stroke's mode (fill, erase or mark), stored in `ui`.
- **RNG and dailies** (HPE §1.4–1.5): `makeRng(dailySeed(game, GEN, dayKey, params))` with 15 warm-up draws and `fork(label)` sub-streams; the local day by default, UTC when results are compared through `db`/`room`; epoch `2026-01-01`.
- **Undo memory**: plain arrays to about 15×15, then strings (`encodeCells`) or `Uint8Array`; limit 1,000.
- **Sound**: synthesized only. ZzFX micro 1.4.0 (resume `zzfxX` in the first gesture) or an oscillator plus gain envelope, with a mute toggle (LIB §3.4; HPE §5.4).
- **Approved library tags** (LIB Do 1, SRI verified in VL #5): canvas-confetti 1.9.4 (jsDelivr `dist/confetti.browser.js`, with `disableForReducedMotion: true`), ZzFX micro 1.4.0 (jsDelivr), rough.js 4.6.6 (jsDelivr `bundled/rough.js`), matter-js 0.20.0 (cdnjs), GSAP 3.15.1 + Flip/Draggable/InertiaPlugin (cdnjs, opt-in). "Maybe": anime.js 4.5.0, Konva (jigsaw), Tone 15.1.22 (music), dancing-links, logic-solver 2.0.1 (SAT oracle in tests/Worker), SortableJS (add keys). "Avoid": Motion, Phaser, p5, PixiJS, Tailwind, Alpine, seedrandom, lz-string, Lucide UMD. A grid puzzle typically needs only confetti and ZzFX.
- **Fonts** (LIB §3.10): digits Atkinson Hyperlegible Next or Nunito; UI Inter or Figtree; playful Baloo 2; letter grids JetBrains Mono or Geist Mono; hand-drawn Caveat or Shantell Sans; retro Press Start 2P or VT323. No slashed zero is available from Google Fonts.
- **Icons**: inline SVG from `lucide-static` 1.81.0 (keep the ISC line), or a Material Symbols `icon_names=` subset (`display=block`, `aria-hidden` plus a label).
- **Word data**: Letterpress lists are *accept* lists; answers come from a curated list (ENABLE preferred by the word-puzzle notes) (LIB §3.8).
- **Accessibility default** (A11Y Impl): inline `A11yGrid.create(...)` for grid boards and `getAnnouncer(document)` for non-grid games. Readouts are R/C/G/S/N/?. Persisted settings: position style, edge feedback (speech by default), motion, palette/symbols (symbols on), error marking. Edge cue choices: speech, sound, both, none.
- **QA default** (QA Do): copy `probes/qa-harness/` and use its page contract: `<script id="engine">` exporting `Engine`; `GEN` in the seed namespace; `html[data-ready="1"]` and `html[data-state]`; inert `?fault=` controls. The matrix is 360/720/1240 × {light, dark, unset-light, unset-dark} with `reducedMotion: 'reduce'`. fast-check seed `20261210`. Baselines are generated in the gate's container and updated only with `UPDATE_BASELINE=1`. One headless mode, recorded.
- **Size tiers** (QA §12, source marks this inference M): fail above 150 KB gzip, warn above 60 KB gzip, inline `data:` assets ≤ 256 KB in total, CDN libraries counted separately.

---

## 5. Reusable assets inventory

| Path | Contents (exports) | Status |
|---|---|---|
| `research/engineering/html5-puzzle-engineering.code.js` (552 lines) | `PZCore`/`module.exports`: `xmur3, sfc32, mulberry32, makeRng, localDayKey, utcDayKey, dayNumber, dailySeed, PHASES, transition, createHistory, applyWithBatch, migrateEnvelope, createSafeStorage, loadSave, writeSave, squareCellAt, cellsOnLine, cellsOnLine4, extendPath, hexToPixel, pixelToHex, cubeRound, createClock, encodeCells, decodeCells, rle, unrle, ease, createAnimator, deepFreeze` + `selfTest` | Self-test passes in 6 time zones and was re-run today; `createHistory` trim bug fixed in VL #13 |
| `…/html5-puzzle-engineering.dom.js` (305 lines) | `PZDom`: `fitCanvas, bindBoardPointer, bindBoardKeys, createSound, runInWorker, runSliced, boot, autosave, watchEnv, cssColor, ask, flipPrepare` | Browser-tested ([M1], VL [V8]); `bindBoardPointer` hard-codes `touch-action: none` (C1) |
| `…/accessibility.grid.js` (483 lines) | `A11yGrid`: `create` (controller `{el, refresh, cursor, focus, moveTo, act, command, announce, setOption, destroy}`), `keyIntent, moveCursor, coordText, colName, cellLabel, lineSummary, scan, helpText, getAnnouncer, DEFAULT_KEYS, CSS, selfTest` | 38/38 self-test (re-run today); 2 forced-colours/contrast CSS fixes in verification |
| `…/accessibility.demo.html` | 4×4 number grid + 5×5 shading sandbox using the component | Runnable; speech fallback for sound and a `Map` storage fallback added in verification |
| `…/accessibility.check.js` → `.check.result.json` | Playwright + axe 4.14.1 harness (cross-origin frame probe, sizes, forced colours, ariaNotify, a "naive" broken board) | 44/44 passed |
| `probes/qa-harness/` | `puzzle.html` (seeded Latin-square sample), `engine-loader.js` (`loadEngine` with tripwires), `gen.test.js`, `csp.js` (CSP approximation), `qa.js`, `pipeline.js`, `visual.spec.js` + `playwright.config.js`, `experiments.js`, `verification/`, `baseline/`, `baseline-pwt/`, `out/report.json` | 100/100, about 11 s; `csp.js` fixed in VL #15; pins Playwright 1.63, axe 4.14.1, fast-check 4.11.0, pixelmatch 7.1.0 |
| Inline snippets in LIB | `loadLib(getterOrName, urls)` (getter form for `let` globals), `flip()`, ZzFXM shim, three.js import map, `countUpTo2` (logic-solver), Tailwind three-state `dark` variant, approved-tags block with SRI | Tested in [M1]; `loadLib` bug fixed in VL #9 |
| Cross-folder | `research/algorithms/number-latin-square/dlx.js` (69-line DLX); `research/design/procedural-theming.code.js` (`contrast`, `cvdLab`, `minPairDE`, used for the colour lint) | Cited by LIB and A11Y |

---

## 6. Conflicts and corrections

**Between reports**
- **C1 · Board `touch-action`.** HPE: "`touch-action: none` on the board" (TL;DR 9), hard-coded in `bindBoardPointer`. A11Y: "Never disable zoom; use `touch-action: pinch-zoom` on drag boards" because `none` "would block zoom" (§7). QA: "`touch-action: none` (or `pinch-zoom`)… test that value the same way" (§8). [inference] Default to `pinch-zoom` for drag boards, parameterise `bindBoardPointer`, and assert zero `pointercancel` under CDP drags; pinch-zoom has only been tested with emulated touch.
- **C2 · Cell size floor.** HPE accepts 24 px cells (WCAG 2.5.8 AA) up to 13×13. A11Y and the platform ask for 44 px and say larger boards need "a zoomable viewport, not smaller cells" (§7). [inference] 44 px is the default; 24 px is a legal minimum only.
- **C3 · Canvas boards.** A11Y TL;DR: "Build boards from DOM cells, not canvas." HPE recommends Canvas from about 30×30. A11Y §3.2 still says "`aria-activedescendant` is for canvas or SVG boards", while HPE §3.4 was corrected: a bare canvas has no cell elements, so it needs a hidden DOM grid or a live region. A11Y's cross-reference is stale.
- **C4 · Long-press and right-click.** HPE `bindBoardPointer` has a 450 ms long-press, and the paint mode allows "right-click or a long-press" to mark. A11Y: "No long-press (use a Mark-mode toggle)"; right-click "is only a shortcut" (§8; GAG). [inference] Keep both only as shortcuts beside a visible toggle.
- **C5 · Drag commit model.** HPE's `createHistory` applies each painted cell to `present` during the stroke and rolls back only on `pointercancel`. A11Y's component previews during the stroke, commits on pointer-up, and also aborts on Escape (2.5.2). Both give one undo step. [inference] Add Escape-cancel to HPE strokes.
- **C6 · When to use a Worker.** HPE: "any generator or solver step that can exceed about 10 ms" (Do 9). QA: "Above about 50 ms, move generation to a Worker or slice it", gate max < 100 ms (§10).
- **C7 · CDN host.** HPE §5.6: "A library comes only from cdnjs at a pinned version." LIB: "'cdnjs preferred' is not 'cdnjs always'", and three of the five approved tags are jsDelivr URLs because the cdnjs builds are broken.
- **C8 · Click under pointer capture.** A11Y found that with `setPointerCapture` on the board, a mouse click is retargeted to the board, not the cell (spec-mandated); the component handles it with `tapCell`. HPE's capture pattern does not mention it. [inference] DOM-button boards that use `bindBoardPointer` must not rely on cell `click` handlers.
- **C9 · Storage.** HPE [M2]: `localStorage` throws without `allow-same-origin`. A11Y [M4]: it worked in the emulator frame, whose sandbox flags vary by mode [M6]. Production is unknown.
- **C10 · CSP model.** LIB tested the emulator CSP (with `'unsafe-eval'`, `blob:` scripts); QA `csp.js` omits `'unsafe-eval'`/`'wasm-unsafe-eval'`. A page passing LIB's harness can fail QA's gate.
- **C11 · Audio unlock.** HPE: create the `AudioContext` lazily in a gesture. ZzFX micro creates it at load, so `zzfxX.resume()` in the first gesture (LIB §3.4).
- **C12 · Timers.** HPE builds a play clock (`createClock`); A11Y: "Timers are off by default". [inference] An elapsed-time display is not a 2.2.1 time limit, but make a visible clock hideable.

**Corrected in verification** (claim → correction)
- HPE: snapshots "20.1 MB" (node) → 10.05 MB in Chrome. `createHistory` trimmed the saved move log → fixed. Canvas "holds 60 fps" → depends on backing-store size. Canvas via `aria-activedescendant` → needs a parallel DOM.
- LIB: "`/+esm` is the only ESM source" → plain ESM files on allowlisted CDNs work. DLX "under 1 ms" → about 3 ms worst case. three.js 191 → 186 KB. `wordlist-english` ≤35 needs six band files. jsDelivr/unpkg APIs provide SRI. `loadLib` getter form for `let` globals.
- A11Y: MDN "aria-notify allowlist `self`" → spec `*`. WCAG 2.2 Recommendation 5 Oct 2023 (republished 12 Dec 2024). XAG 116 excludes gameplay timers. GAG cool-down level unverifiable (M). CSS fixes: forced-colours marker, error-mark contrast 2.63 → 17.17.
- QA: `data-theme` injection also works via a `MutationObserver` init script. 4× throttle "12.6–14.5 fps" not reproducible → gate on work time. Gzip 5,908 → 5,950 B. `csp.js` missing hosts fixed. `#seed=…` links test-only.

---

## 7. Open questions and gaps that matter

1. **Production CSP:** is `'unsafe-eval'`/`'wasm-unsafe-eval'` allowed, and do `blob:` scripts work? This decides PixiJS, Alpine, Rapier and WASM solvers, and `csp.js` must be replaced with the verified header (LIB OQ1; QA OQ1).
2. **Production frame behaviour:** keys before the first click, `focus()` at load, `prefers-reduced-motion` pass-through, live `data-theme` changes, rAF when the panel is collapsed, and sandbox/storage flags (HPE OQ1; QA OQ2; A11Y OQ3).
3. **Origin and remix:** is the origin per artifact or per version? Does "Make your own" copy saves or own files? This sets key namespacing and whether vendoring pinned files beats CDNs (HPE OQ2; LIB OQ3).
4. **Offline/installed artifacts:** do CDN scripts load? (LIB OQ2)
5. **iOS WKWebView:** ITP 7-day cap, quotas, silent switch versus Web Audio. No WebKit run exists; Playwright has Chromium only (HPE OQ3; QA Gaps).
6. **Real devices:** renderer thresholds, the 6× proxy and touch click-retargeting were never measured on a low-end Android or an older iPhone (HPE OQ4; QA OQ6; A11Y Gaps).
7. **Screen readers:** `div` gridcells versus buttons on VoiceOver iOS/TalkBack; Quick Nav collisions with R/C/G/S/N; `ariaNotify` voicing; braille tokens; voice control. The 13B manual passes are owed (A11Y OQ1–6).
8. **Non-grid and canvas boards:** no tested pattern for path, sliding, jigsaw or graph puzzles or a canvas mirror DOM; the QA probes see nothing on canvas (A11Y Gaps; QA Gaps).
9. **Big boards:** no pinch-zoom/pan, lens or cursor-mode code; no safe-area snippet; no WebGL context-loss handling (HPE Gaps).
10. **`hot.snapshot` limits**, multi-file data `fetch()`, click-gated API success, and expensive-uniqueness genres are untested (HPE OQ5; QA Gaps).
11. **Versions to recheck:** anime.js 5 (after 2026-12-22), GSAP 4, fast-check 5, pixelmatch 8, Playwright 1.65 (LIB OQ4; QA OQ5).

---

## 8. Where to read more

- HPE: architecture/undo/saves §1; renderer benchmarks §2.1 (+VL #9); phone sizing §2.2; canvas DPR §2.3; responsive CSS §2.5; input and iOS quirks §3; budgets §4; sandbox, sound, Workers §5.
- LIB: CSP and loading §2; catalogue §3 (fonts §3.10, icons §3.9); vanilla-vs-library §4; approved tags in Do 1.
- A11Y: WCAG table §1; GAG/XAG §2; grid and announcer §3; keymap §5; colour §6; low vision §7; motor §8; test checklist §13; per-template rules in Implications.
- QA: page contract §3; visual thresholds §6; axe §9; perf §10; generator proofs §11; size §12; pipeline §13.
- Corrections: each Verification log.
