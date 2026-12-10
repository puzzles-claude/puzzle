# JavaScript libraries and CDNs for puzzle artifacts: what to load, from where, and when to write it yourself

_Scope: JavaScript, CSS, icon and font resources a Claude artifact can load without a bundler from cdnjs, jsDelivr (`/npm/`) or unpkg, judged for original puzzle games; every library was smoke-tested in Chromium under the artifact CSP · Researched 2026-12-10 · Confidence legend: **H** = primary source read in full or reproduced by our measurement; **M** = partial read, emulator rather than production, or inference from H facts; **L** = snippet or unresolved_

---

## TL;DR

1. **Most puzzle templates need no library.** Three earn their bytes: **canvas-confetti** (ISC, 4.3–6.7 KB gzip) for the win moment, **ZzFX** (MIT, <1 KB gzip) for sound effects, and **rough.js** (MIT, 8.7 KB) for a hand-drawn look. Add **GSAP + Flip/Draggable/Inertia** (≈ 54 KB) only when tile motion is the game feel, and **matter-js** (25 KB) only for physics puzzles [M1][M2] H.
2. **"cdnjs preferred" is not "cdnjs always."** cdnjs's canvas-confetti 1.9.4 is CommonJS (`module is not defined`), its ZzFX 1.3.0 is an ES module (`Unexpected token 'export'`), ZzFXM's `zzfx.min.js` calls `top.AudioContext` and breaks in a cross-origin iframe, its "latest" Tone.js 15.5.79 is an npm `next` dev build, and its rough.js stops at 3.1.0 (2019) [M1][M6][S6][S8] H. §2.4 lists working URLs.
3. **CSP.** The session's frame emulator allows `'unsafe-eval'`, `blob:` scripts and workers, limits `connect-src` to self and Google Fonts, and sets `autoplay=()` [S1] M. Production is unverified, apart from blob:-URL Web Workers, which the platform guide documents as working [S48] H (added in verification). Without `'unsafe-eval'`, **PixiJS v8** needs its `unsafe-eval` add-on, standard **Alpine.js** dies (use `@alpinejs/csp`), and **WebAssembly (Rapier)** cannot compile; everything else ran either way [M1] H.
4. **Pin exact versions at least 14 days old** (on or before 2026-11-26 today). Exact URLs get a one-year immutable cache; ranges are re-resolved (jsDelivr `max-age=604800`, unpkg redirect `max-age=60`) [M10][S9] H. Motion 15, anime.js 5 and GSAP 4 (beta) are too new [S8] H.
5. **SRI works and fails silently.** cdnjs API hashes matched the bytes for 16 of 16 files; a wrong hash leaves the global `undefined` with only a console error [M5][M1] H. No SRI on jsDelivr `+esm`, auto-minified or range URLs [S10]; no `crossorigin` on `cdn.tailwindcss.com` (no CORS header) [M1][M10] H.
6. **ESM: of the on-demand ESM bundlers, only jsDelivr `/+esm` is allowlisted** (`esm.sh`, `esm.run`, `esm.unpkg.com` are not) [S2][S48] H. Plain ES-module files already in a package on cdnjs, jsDelivr `/npm/` or unpkg also import fine (e.g. cdnjs `three.module.min.js`, jsDelivr `zzfx@1.4.0/ZzFX.js`) (corrected in verification: the original wording read as "jsDelivr `/+esm` is the only ESM source"). `fetch()` and JSON imports from CDNs are blocked by `connect-src`; `<file>.json/+esm` on jsDelivr loads as a module [M1] H.
7. **GSAP is free, not open source.** Webflow's "Standard 'No Charge' GSAP License" (effective 2025-04-30) covers all plugins, bans use in no-code animation tools that compete with Webflow, forbids removing notices, and can be amended or terminated [S14] H. Puzzle games are a Permitted Use; keep GSAP out of the shared core.
8. **Google Fonts serves a reduced OpenType feature set.** None of 21 served files carried `zero`, `ssXX` or `cvXX`, so `slashed-zero` changed nothing in any of 108 families [M3] H. **38 of 108 families have no tabular digits at all** (Fredoka, Poppins, DM Sans, Lexend, Quicksand, Oswald, most handwriting fonts), so counters jitter even with `tabular-nums` [M3] H.
9. **Icons: inline SVG beats icon libraries.** The Lucide UMD bundle is 115 KB gzip for 2,432 icons; paste the few you need (ISC). Material Symbols with `&icon_names=` costs 2.4 KB for five icons, against 376 KB for the static default font and 534 KB for the same `FILL 0..1` request without `icon_names` (verification measurement) [M2][M3][S39] H.
10. **Solvers: vanilla DLX suffices for exact cover.** Our 69-line DLX [S5] and `dancing-links` decide 9×9 Sudoku uniqueness in about 0.1–3 ms: under 1 ms on the five benchmark puzzles, but about 3 ms (DLX) and 1.1–1.6 ms (`dancing-links`) on Inkala's "hardest" puzzle in a verification re-run (corrected in verification: "under 1 ms" does not hold for every puzzle). `logic-solver` (MiniSat via Emscripten, 69 KB + 6 KB) takes 25–61 ms but encodes arbitrary Boolean and small-integer rules [M4] H.
11. **Don't load seedrandom.** It reproduces its documented outputs but adds nothing over inline `xmur3`+`sfc32`, and called without `new` it **replaces `Math.random` globally** [M1][S34][S3] H.
12. **Word lists:** CC0 Letterpress data (`word-list`, 274,137 words, ≈ 700 KB gzip) and SCOWL-derived `wordlist-english` (sizes ≤35: 39,137 words, 108 KB gzip, made by concatenating the non-cumulative 10/20/35 band files, english + american; corrected in verification, §3.8). Ship them as the artifact's own file; jsDelivr `+esm` works as a fallback [S35][S36][M9] H.
13. **Tailwind: avoid in templates.** The v4 browser build (70.6 KB) works and a three-state `dark` variant for `data-theme` passed 6 of 6 cases [M7] H, but the docs call the Play CDN "designed for development purposes only" [S43] H and it compiles CSS on every load.
14. **Heavy engines rarely pay:** Phaser 346 KB, p5.js 303 KB (LGPL-2.1), PixiJS 250 KB gzip. three.js 0.187's cdnjs `three.module.min.js` pulls the unminified `three.core.js` (284 KB); an import map to cdnjs's `three.core.min.js` cuts the total to ≈ 186 KB (85.3 + 100.5) [M1][M2] H (corrected in verification: the earlier ≈ 191 KB used jsDelivr's auto-minified copies, not the cdnjs files the import map loads).
15. **Deterministic physics is possible but heavy.** Rapier's JS build is "fully cross-platform deterministic" [S22] H, but the package is 1.26 MB gzip and needs `'unsafe-eval'` for WebAssembly here [M1][M2] H.

---

## Findings

### 1. How we tested

- **[M1] CSP harness.** Playwright 1.63, headless Chromium. One local page per library, served with the emulator's exact content CSP [S1], loading the pinned CDN URL, running a smoke test (animate, step physics, render, solve) and recording CSP violations and errors. Each test ran twice: CSP as-is, and with `'unsafe-eval'` removed. Audio tests clicked first.
- **[M2] Sizes.** Pinned file, gzip level 9 (Node `zlib`); CDN transfer sizes differ by roughly 10%.
- **[M3] Fonts.** 108 Google Fonts families at weight 400 via the CSS2 API: digit advance widths at 48 px with and without `tabular-nums`, and a fixed-position pixel diff of `0` with `slashed-zero`. GSUB features of 21 served Latin `woff2` files (17 families, 4 also as variable ranges) via fontTools 4.69.1.
- **[M4] Solver benchmark.** Node 22.23.5, five 9×9 Sudoku (one non-unique), counting to 2 solutions.
- **[M5] SRI.** SHA-512 of downloaded bytes vs the cdnjs API `sri` field (16 files); correct and wrong hashes loaded in [M1].
- **[M6]** ZzFXM `zzfx.min.js` in a cross-origin sandboxed iframe. **[M7]** Tailwind dark variant, 2 OS schemes × 3 `data-theme` states. **[M8]** rough.js seeds in Node `vm`. **[M9]** word-list counts. **[M10]** `curl -D -` cache headers.

The emulator CSP is a strong hint, not proof, of production behaviour (M).

### 2. The loading environment

#### 2.1 What the CSP allows

| Directive (emulator [S1] M; allowlist text also in platform docs [S2] H) | Value | Consequence for libraries |
|---|---|---|
| `script-src` | `'self' 'unsafe-inline' 'unsafe-eval' blob:` + cdnjs, `cdn.jsdelivr.net/npm/` (and two other jsDelivr paths), unpkg, `cdn.tailwindcss.com`, `code.jquery.com`, `cdn.plot.ly` | `esm.sh`, `esm.run`, `esm.unpkg.com`, Skypack, JSPM and other `cdn.jsdelivr.net/gh/` paths are blocked |
| `style-src`, `font-src` | self, inline/data, Google Fonts, cdnjs, jsDelivr npm, unpkg | Icon-font CSS and fonts load |
| `img-src` | `'self' data: blob:` | No CDN images; inline icon SVGs |
| `connect-src` | `'self' blob:` + Google Fonts hosts | **`fetch()` of CDN files, JSON modules and lazy-fetching libraries fail** |
| `worker-src` | `'self' blob:` | blob-URL workers work (canvas-confetti `useWorker`, solvers) |
| Permissions-Policy | `…, autoplay=()` | Audio must start from a user gesture |

Platform guidance adds: use "a library only if it does real work, as a UMD build pinned to an exact version at least two weeks old", and "A page with a library or large files puts its first words ahead of library scripts (Tailwind's stays in the head)" [S48] H (corrected in verification: the earlier quote from our notes [S2] had clauses that are not in the current guide). The same guide confirms that "Web Workers from the page's own files or blob: URLs" work, that the script allowlist includes `cdn.jsdelivr.net/pyodide/` and `cdn.jsdelivr.net/gh/python-visualization/`, and that datasets "over about 100 KB" should ship beside the page and be `fetch()`ed [S48] H. It says nothing about `'unsafe-eval'`.

#### 2.2 Which libraries need `'unsafe-eval'` or WebAssembly

Observed in [M1] (H):

| Library | Without `'unsafe-eval'` | Fix |
|---|---|---|
| PixiJS 8.23.0 | `app.init()` rejects with "Current environment does not allow unsafe-eval, please use pixi.js/unsafe-eval module to enable support." | Also load `pixi.js/8.23.0/packages/unsafe-eval.min.js` (4.0 KB gzip). This passed both modes |
| Alpine.js 3.17.5 | `EvalError`, `x-text` renders nothing | Use `@alpinejs/csp@3.17.5` (23.3 KB gzip; passed) [S46] |
| Rapier 2D deterministic 0.21.0 | `WebAssembly.instantiate(): … violates … 'unsafe-eval'` | None; needs `'unsafe-eval'` or `'wasm-unsafe-eval'` |
| logic-solver 2.0.1 | Solved correctly (the Emscripten glue contains `eval`, but solving never reached it) | none needed |
| javascript-lp-solver 1.1.0 | Solved correctly. The README says a WASM SIMD kernel is used "where available, with a JS fallback" [S33] | none needed |
| All others in §3 | No violations | — |

#### 2.3 Choosing the host, pinning, caching

| | cdnjs | jsDelivr `/npm/` | unpkg |
|---|---|---|---|
| Content | curated copies; may lag npm or pick odd builds | every npm file, on-demand `.min.js` and `+esm` [S9][S11] | every npm file [S12] |
| Verify a pin | `https://api.cdnjs.com/libraries/<name>?fields=version,latest` · `/libraries/<name>/<ver>?fields=files,sri` [S6] | `https://data.jsdelivr.com/v1/packages/npm/<pkg>@<ver>?structure=flat` · `/v1/packages/npm/<pkg>/resolved?specifier=latest` [S7] | `https://unpkg.com/<pkg>@<ver>/?meta` [S12] |
| Exact-version cache (measured) | `max-age=30672000, immutable` | `max-age=31536000, immutable` | `max-age=31536000` [M10] H |
| Range/alias cache | n/a (no ranges) | `max-age=604800, s-maxage=43200`. Docs: "Version aliasing … 7 days" [M10][S9] H | 302 redirect, `max-age=60, s-maxage=300` [M10] H |
| SRI hashes | in API (`sha512-…`), matched bytes 16/16 [M5] H | the data API's `hash` field is a base64 SHA-256, so use `integrity="sha256-<hash>"`; static files only [S10]; needs CORS + `crossorigin` [S13] (corrected in verification: not only "compute yourself"; matched the bytes of `confetti.browser.js` [S7]) | `?meta` lists `integrity: "sha256-…"` per file (matched the same bytes) [S49] (corrected in verification) |
| ESM | some `.mjs` files | `/+esm` for any package [M1] | `esm.unpkg.com`, **not allowed** |

Rules:

- **Pin exact versions.** jsDelivr calls `latest` "dangerous because major versions usually come with breaking changes" [S9] H; ranges also defeat SRI and the immutable cache.
- **Date pins from npm, not cdnjs.** cdnjs listed Tone 15.5.79 as current while npm `latest` was 15.1.22, and Tone's README says "Passing builds on the 'dev' branch are published on npm as `tone@next`" [S6][S8][S25] H. Check `registry.npmjs.org/<pkg>` → `dist-tags.latest`, `time[<ver>]`.
- **Read the package LICENSE, not cdnjs metadata.** cdnjs says BSD (seedrandom), Zlib (planck), WTFPL (lz-string); the shipped LICENSE files or README say MIT for all three [S6][S34][S21][S47] H.

#### 2.4 Known-bad and known-good URLs

| Library | Bad or misleading URL | Symptom [M1] H | Use instead |
|---|---|---|---|
| canvas-confetti 1.9.4 | `cdnjs…/canvas-confetti/1.9.4/confetti.min.js` | `ReferenceError: module is not defined`; `window.confetti` undefined | `https://cdn.jsdelivr.net/npm/canvas-confetti@1.9.4/dist/confetti.browser.js` (sets `window.confetti`) |
| ZzFX | `cdnjs…/ZzFX/1.3.0/ZzFX.min.js` | `SyntaxError: Unexpected token 'export'` (it is an ES module) | `https://cdn.jsdelivr.net/npm/zzfx@1.4.0/ZzFXMicro.min.js` (classic globals `zzfx`, `zzfxX`, `zzfxV`), or `import {zzfx, ZZFX} from 'https://cdn.jsdelivr.net/npm/zzfx@1.4.0/ZzFX.js'` |
| ZzFXM 2.0.3 | `cdnjs…/ZzFXM/2.0.3/zzfx.min.js` | uses `top.AudioContext`: "Script error." and `zzfxX` undefined in a cross-origin iframe, fine at top level [M6] H | `zzfxm.min.js` + the shim in §3.4 |
| Tone.js | `cdnjs…/tone/15.5.79/…` (cdnjs "latest") | an npm `next` dev build [S8][S25] | `…/tone/15.1.22/Tone.min.js` |
| rough.js | `cdnjs…/rough.js/3.1.0/rough.js` (2019) | old API | `https://cdn.jsdelivr.net/npm/roughjs@4.6.6/bundled/rough.js` (global `rough`) |
| js-confetti 0.13.1 | `…/dist/js-confetti.min.js` | exposes `jsConfetti`, not the documented `JSConfetti` | `…/dist/js-confetti.browser.js` |
| three.js 0.187.0 | `…/three.module.min.js` alone | also pulls unminified `three.core.js` (284 KB gzip) | import map (§3.5) |
| Tailwind v3 Play CDN | `<script src="https://cdn.tailwindcss.com" crossorigin>` | CORS-blocked; no styles | omit `crossorigin`/SRI, or use the v4 browser build from cdnjs |

#### 2.5 A loader with fallback (tested [M1] H)

Use static `<script>` tags for anything the game cannot run without. For optional juice (confetti, sound), load lazily so a CDN outage never blocks play:

```js
// loadLib('confetti', [url1, {src: url2, integrity: 'sha384-…'}]) → Promise<global>
// For libraries that declare lexical globals (ZzFX micro: `let zzfx`), pass a getter:
//   loadLib(() => typeof zzfx === 'function' && zzfx, url)
function loadLib(globalName, urls, { timeout = 8000 } = {}) {
  const get = typeof globalName === 'function' ? globalName : () => window[globalName];
  if (get()) return Promise.resolve(get());
  const list = Array.isArray(urls) ? urls : [urls];
  return list.reduce((p, u) => p.catch(() => new Promise((resolve, reject) => {
    const s = document.createElement('script');
    const src = typeof u === 'string' ? u : u.src;
    s.src = src; s.async = true;
    if (u.integrity) { s.integrity = u.integrity; s.crossOrigin = 'anonymous'; }
    const t = setTimeout(() => { s.remove(); reject(new Error('timeout ' + src)); }, timeout);
    s.onload = () => { clearTimeout(t); const g = get(); g ? resolve(g) : reject(new Error('no global after ' + src)); };
    s.onerror = () => { clearTimeout(t); s.remove(); reject(new Error('failed ' + src)); };
    document.head.appendChild(s);
  })), Promise.reject(new Error('start')));
}
```

(Corrected in verification.) The first version only checked `window[globalName]`. ZzFX micro declares `zzfx`, `zzfxX` and `zzfxV` with `let`, so they are never `window` properties, and `loadLib('zzfx', …)` rejected with "no global zzfx" even though the sound library had loaded. The getter form above resolved in both CSP modes, and the string form still handled the confetti fallback and 404 cases (verification re-run, Playwright 1.63 Chromium, emulator CSP). A script dropped after a timeout can still run if it arrives late; keep `timeout` generous.

In [M1] it fell through from the broken cdnjs confetti build (loads, sets no global) to jsDelivr, rejected cleanly on a 404, and, given a deliberately wrong SRI hash on the cdnjs GSAP URL, fired `onerror` and loaded the jsDelivr copy instead (both CSP modes) H.

### 3. The catalogue

**Pin** = newest stable version published on or before 2026-11-26 (npm date [S8]); **gz** = gzip-9 KB [M2]; **CSP** = [M1] with/without `'unsafe-eval'`. Verdicts: **use** (default), **maybe** (specific need), **avoid** (better options exist).

#### 3.1 Animation

| Library | Pin (date) | URL | gz | License | Global / format | CSP | Verdict |
|---|---|---|---|---|---|---|---|
| GSAP core | 3.15.1 (2026-11-04) | `https://cdnjs.cloudflare.com/ajax/libs/gsap/3.15.1/gsap.min.js` | 27.8 | Standard "No Charge" GSAP License (Webflow) | `gsap` (UMD) | ✓/✓ | **maybe** |
| GSAP Flip / Draggable / InertiaPlugin / SplitText / CustomEase / MorphSVG | 3.15.1 | same folder, `Flip.min.js` etc. | 9.5 / 13.2 / 3.2 / 3.6 / 3.6 / 9.4 | same | `Flip`, `Draggable`, … | ✓/✓ | maybe |
| anime.js | 4.5.0 (2026-06-22) | `https://cdnjs.cloudflare.com/ajax/libs/animejs/4.5.0/anime.umd.min.js` | 39.7 | MIT | `anime.animate`, `createTimeline`, `createDraggable`, `stagger`, `waapi` | ✓/✓ | maybe |
| anime.js v5 | 5.0.1 (2026-12-08) | `…/animejs/5.0.1/anime.umd.min.js` | 44.6 | MIT | same shape (71 exports) | ✓/✓ | wait (too new) |
| Motion | 14.14.0 (2026-11-13) | `https://cdnjs.cloudflare.com/ajax/libs/motion/14.14.0/motion.min.js` | 62.6 | MIT [S17] | `Motion.animate` | ✓/✓ | avoid |
| Web Animations API + CSS | built-in | — | 0 | — | `el.animate()` | — | **use** |

**GSAP license, in detail** [S14] H (effective 2025-04-30, last modified 2025-05-30):

- *Grant:* use "solely for Permitted Uses", i.e. "on any website, web application, or digital interface".
- *Prohibited Uses:* use "in tools that allow users to build visual animations without code that encourages, induces, or materially assists in creating a solution that competes with Webflow's visual animation building capabilities."
- *Restrictions:* do not "Remove or alter any proprietary notices or branding"; the CDN file's `@license … Subject to the terms at https://gsap.com/standard-license.` header must stay [S15] H.
- *Termination and amendment:* Webflow "may terminate this GSAP License … if you fail to comply" and "reserves the right to update or modify this GSAP License at any time"; rejecting a revision bars only versions "released after the effective date of the revised GSAP License".
- *FAQ:* "AI-generated code is not a 'Prohibited Use'"; the formerly members-only plugins "like SplitText and MorphSVG can be used in commercial projects at no charge"; visual tools are welcome if they "don't directly compete with Webflow's rich animation-building capabilities".
- npm 3.13.0 is dated 2025-04-30, the license's effective date; `4.0.0-beta.5` (2026-11-30) is on the `beta` tag [S8] H.

Our reading (M, not legal advice): puzzle games and their remixes are web-app uses; a "design your own animation" product drifts toward the prohibited category. Use GSAP per template when **Flip** (reflowing grids), **Draggable + InertiaPlugin** (throwable, snapping tiles) or **SplitText** save real work; keep the shared core MIT/ISC.

**anime.js:** v5.0.0 shipped 2026-12-01; "Coming from V4, the breaking changes are listed in the V5 release notes" on GitHub [S16] H, which we could not reach (L on the v5 delta). Pin 4.5.0 for now.

**Motion:** docs show a `<script>` global `Motion` and a jsDelivr `+esm` import, and advise replacing "latest" with a specific version [S18] H. It is the largest of the three, and 15.0.0 now writes SVG values such as `cx` and `r` as styles instead of attributes [S19] H.

**Vanilla wins for most puzzle motion:** `transition` or a two-keyframe `el.animate()`. A FLIP reorder is 12 lines and respects reduced motion (tested [M1] H: rows reordered with three running animations; none under `prefers-reduced-motion: reduce`):

```js
// FLIP: measure, mutate the DOM, then animate each element from its old place to the new one.
function flip(elements, mutate, { duration = 180, easing = 'cubic-bezier(.2,.8,.2,1)' } = {}) {
  const els = [...elements];
  const first = new Map(els.map((el) => [el, el.getBoundingClientRect()]));
  mutate();
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return Promise.resolve();
  return Promise.all(els.map((el) => {
    const a = first.get(el), b = el.getBoundingClientRect();
    const dx = a.left - b.left, dy = a.top - b.top;
    if (!dx && !dy) return null;
    return el.animate([{ transform: `translate(${dx}px, ${dy}px)` }, { transform: 'none' }], { duration, easing }).finished;
  }));
}
// usage: flip(board.children, () => board.prepend(board.lastElementChild));
```

#### 3.2 Physics

| Library | Pin (date) | URL | gz | License | Global | CSP | Verdict |
|---|---|---|---|---|---|---|---|
| matter-js | 0.20.0 (2024-06-23) | `https://cdnjs.cloudflare.com/ajax/libs/matter-js/0.20.0/matter.min.js` | 25.3 | MIT | `Matter` | ✓/✓ | **use** (physics puzzles) |
| planck.js | 1.5.1 (2026-10-12) | `https://cdnjs.cloudflare.com/ajax/libs/planck-js/1.5.1/planck.min.js` | 53.9 | MIT (package LICENSE.txt; cdnjs says Zlib) | `planck` | ✓/✓ | maybe |
| Rapier 2D deterministic | 0.21.0 (2026-09-25) | `https://cdn.jsdelivr.net/npm/@dimforge/rapier2d-deterministic-compat@0.21.0/dist/rapier.mjs` (ESM) | 1,264 | Apache-2.0 | `await R.init()` | ✓/✗ | avoid unless replay must match |

- **matter-js**: "An original JavaScript physics implementation (not a port)" with compound bodies, constraints, sleeping, "Collision queries (raycasting, region tests)", time scaling and a canvas renderer [S20] H. In [M1] a ball came to rest on a static floor at y = 180 after 120 steps. 0.20.0 (2024-06-23) is still the latest release [S8] H.
- **planck.js**: a "JavaScript/TypeScript rewrite of Box2D" [S21] H, for Box2D semantics (joints, CCD). npm `planck-js` is deprecated in favour of `planck`; cdnjs still files it as `planck-js` [S8] H.
- **Determinism (M).** Rapier warns that "transcendental functions like Math.sin, Math.cos are not cross-platform determinism" [S22] H; matter-js and planck use them, so outcomes may differ across browsers (inference, not measured). Judge solutions by rules (body inside goal region), not by replaying stored trajectories. Rapier says same-version runs give the same `takeSnapshot()` hash on any machine [S22] H.

#### 3.3 Particles and confetti

| Library | Pin (date) | URL | gz | License | Global | CSP | Verdict |
|---|---|---|---|---|---|---|---|
| canvas-confetti | 1.9.4 (2025-10-25) | `https://cdn.jsdelivr.net/npm/canvas-confetti@1.9.4/dist/confetti.browser.js` (or `.min.js`, auto-minified, 4.3 KB, no SRI) | 6.7 | ISC | `confetti` | ✓/✓ | **use** |
| tsParticles confetti bundle | 4.6.0 (2026-11-13) | `https://cdnjs.cloudflare.com/ajax/libs/tsparticles-confetti/4.6.0/tsparticles.confetti.bundle.min.js` | 39.4 | MIT | `confetti`, `tsParticles` | ✓/✓ | avoid |
| tsParticles slim (general particles) | 4.6.0 | `…/tsparticles-slim/4.6.0/tsparticles.slim.bundle.min.js` | 46.4 | MIT | `tsParticles` | ✓/✓ | avoid |
| js-confetti | 0.13.1 (2025-09-02) | `https://cdn.jsdelivr.net/npm/js-confetti@0.13.1/dist/js-confetti.browser.js` | 2.6 | MIT | `JSConfetti` | ✓/✓ | maybe (emoji bursts) |

canvas-confetti [S23] H: `disableForReducedMotion: true` makes it a no-op under reduced motion (in [M1] no canvas was created); `confetti.create(canvas, {resize: true, useWorker: true})` renders in a worker, which ran under `worker-src blob:` [M1] H; `shapeFromPath` and `shapeFromText` make on-brand shapes (pieces, digits, emoji).

tsParticles' confetti bundle offers a "single API" [S24] over a full engine: its npm dependencies include the basic bundle, emitters and motion plugins, seven shape and five updater packages [S8] H, for 6–9× canvas-confetti's bytes.

#### 3.4 Audio (no remote audio files)

| Library | Pin (date) | URL | gz | License | Global | CSP | Verdict |
|---|---|---|---|---|---|---|---|
| ZzFX (micro) | 1.4.0 (2026-10-01) | `https://cdn.jsdelivr.net/npm/zzfx@1.4.0/ZzFXMicro.min.js`, or paste its 1.2 KB source | 0.9 | MIT | `zzfx`, `zzfxX` (AudioContext), `zzfxV` (lexical globals, not `window.*`) | ✓/✓ | **use** |
| ZzFX (full, ESM) | 1.4.0 | `import {zzfx, ZZFX} from 'https://cdn.jsdelivr.net/npm/zzfx@1.4.0/ZzFX.js'` | 3.5 | MIT | `ZZFX.buildSamples`, `ZZFX.playSamples` | ✓/✓ | maybe |
| ZzFXM (tiny tracker) | 2.0.3 | `https://cdnjs.cloudflare.com/ajax/libs/ZzFXM/2.0.3/zzfxm.min.js` | 0.5 | MIT | `zzfxM` | ✓/✓ (with shim) | maybe (music loops) |
| jsfxr | 1.4.1 (2026-05-05) | `https://cdn.jsdelivr.net/npm/jsfxr@1.4.1/riffwave.js` then `…/sfxr.js` | 8.5 | Unlicense | `jsfxr.sfxr.generate('pickupCoin')`, `toWave()` → `data:audio/wav` | ✓/✓ | maybe |
| howler.js core | 2.2.4 (2023-09-19) | `https://cdnjs.cloudflare.com/ajax/libs/howler/2.2.4/howler.core.min.js` | 7.7 | MIT | `Howl`, `Howler` | ✓/✓ | maybe (recorded audio) |
| Tone.js | 15.1.22 (2025-04-27) | `https://cdnjs.cloudflare.com/ajax/libs/tone/15.1.22/Tone.min.js` | 79.3 | MIT | `Tone` | ✓/✓ | maybe (music puzzles) |

- **ZzFX**: "20 controllable parameters", "Less than 1 kilobyte when compressed", and a web designer that emits one-line calls such as `zzfx(...[,,925,.04,.3,.6,1,.3,,6.27,-184,.09,.17])` [S27] H. The micro build creates its `AudioContext` at load; call `zzfxX.resume()` in the first `pointerup`/`click`/`keydown` handler [S3]. It randomizes pitch by default (`randomness = .05` in the 1.4.0 source) H: fine for sound, but keep it off seeded paths.
- **ZzFXM** (song format per [S28]) works with the modern ZzFX through two globals (tested [M1] H: a 0.75 s stereo buffer rendered and played):

```js
// <script type="module">
import { ZZFX } from 'https://cdn.jsdelivr.net/npm/zzfx@1.4.0/ZzFX.js';
window.zzfxR = ZZFX.sampleRate;                          // ZzFXM reads these globals
window.zzfxG = (...p) => ZZFX.buildSamples(...p);
await new Promise((ok, fail) => { const s = document.createElement('script');
  s.src = 'https://cdnjs.cloudflare.com/ajax/libs/ZzFXM/2.0.3/zzfxm.min.js'; s.onload = ok; s.onerror = fail;
  document.head.appendChild(s); });
const song = [[[1, 0, 400]], [[[0, -1, 13, 0, 15, 0, 17, 0]]], [0], 120];   // instruments, patterns, sequence, bpm
const [left, right] = zzfxM(...song);                    // render once (CPU), play many times
playButton.onclick = async () => { await ZZFX.audioContext.resume(); ZZFX.playSamples([left, right]); };
```

- **jsfxr**: "A port of sfxr to HTML5" with presets `pickupCoin`, `laserShoot`, `explosion`, `powerUp`, `hitHurt`, `jump`, `blipSelect`, `synth`, `tone`, `click`, `random` [S29] H; it produced a `data:audio/wav;base64,…` URI in [M1] H.
- **howler.js** "defaults to Web Audio API and falls back to HTML5 Audio" and accepts "URLs or base64 data URIs" [S26] H; an in-memory WAV `data:` URI played in [M1]. Worth it only for recorded audio shipped as own files.
- **Tone.js**: run code "only after calling `Tone.start()` from a event listener" [S25] H; it reached `running` after a click [M1]. 79 KB is justified only for rhythm or melody puzzles.

#### 3.5 Rendering

| Library | Pin (date) | URL | gz | License | Global | CSP | Verdict |
|---|---|---|---|---|---|---|---|
| rough.js | 4.6.6 (2023-11-20) | `https://cdn.jsdelivr.net/npm/roughjs@4.6.6/bundled/rough.js` | 8.7 | MIT | `rough.canvas`, `rough.svg`, `rough.generator` | ✓/✓ | **use** (hand-drawn look) |
| Konva | 10.11.0 (2026-11-23) | `https://cdnjs.cloudflare.com/ajax/libs/konva/10.11.0/konva.min.js` | 58.7 | MIT | `Konva` | ✓/✓ | maybe (drag-heavy canvas, e.g. jigsaw) |
| Two.js | 0.8.24 (2026-08-29) | `https://cdnjs.cloudflare.com/ajax/libs/two.js/0.8.24/two.min.js` | 49.0 | MIT | `Two` (SVG renderer by default) | ✓/✓ | avoid |
| PixiJS | 8.23.0 (2026-11-11) | `https://cdnjs.cloudflare.com/ajax/libs/pixi.js/8.23.0/pixi.min.js` + `packages/unsafe-eval.min.js` | 250.3 + 4.0 | MIT | `PIXI` | ✓/✗ without the extra package | avoid for grids |
| three.js | 0.187.0 (2026-10-30) | import map below | 85.3 + 100.5 (cdnjs `three.module.min.js` + `three.core.min.js`; corrected in verification from 87.7 + 103.5, which were jsDelivr's auto-minified copies) | MIT | ESM only | ✓/✓ | maybe (true 3D) |
| Phaser | 4.2.1 (2026-07-09) | `https://cdnjs.cloudflare.com/ajax/libs/phaser/4.2.1/phaser.min.js` | 345.7 | MIT | `Phaser` | ✓/✓ | avoid |
| p5.js | 2.4.0 (2026-11-11) | `https://cdnjs.cloudflare.com/ajax/libs/p5.js/2.4.0/p5.min.js` | 302.6 | LGPL-2.1 | `p5` | ✓/✓ but a `connect-src` violation | avoid |

- **rough.js** "is a small (<9 kB) graphics library that lets you draw in a _sketchy_, _hand-drawn-like_, style" on canvas or SVG [S30] H. **Always pass a `seed` ≥ 1:** in [M8] the same seed gave identical strokes, while no seed or `seed: 0` changed them on every call, so the board "boils" on redraw. Pair it with a handwriting font that has tabular digits (Caveat, Shantell Sans; §3.10).

```js
const rc = rough.canvas(canvas);
const cellSeed = (r, c) => 1 + ((r * 131 + c * 7919) % 2147483646);   // stable per cell, never 0
const fill = getComputedStyle(document.documentElement).getPropertyValue('--fill').trim(); // canvas can't read CSS vars; re-read on data-theme change
rc.rectangle(x, y, s, s, { seed: cellSeed(r, c), roughness: 1.2, fill, fillStyle: 'hachure' });
```

- **three.js import map** (tested [M1] H: only the two minified files were fetched):

```html
<script type="importmap">{"imports":{
  "three":"https://cdnjs.cloudflare.com/ajax/libs/three.js/0.187.0/three.module.min.js",
  "https://cdnjs.cloudflare.com/ajax/libs/three.js/0.187.0/three.core.js":"https://cdnjs.cloudflare.com/ajax/libs/three.js/0.187.0/three.core.min.js"
}}</script>
<script type="module">import * as THREE from 'three'; /* … */</script>
```

  Alternative: `import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.187.0/+esm'` (one 188 KB gzip file, no SRI). The npm package ships no `.min.js` builds at all (only `build/three.core.js`, `three.module.js`, `three.tsl.js`, `three.webgpu*.js` and a stub `three.cjs` [S7]). cdnjs minifies them itself, which is why its `three.module.min.js` still imports `./three.core.js` (verification H).
- **PixiJS/Phaser** pay off only with thousands of sprites; plain Canvas 2D redraws a 50×50 board in 3.1 ms at 6× CPU throttle [S3] H. **p5.js** is LGPL-2.1 and in [M1] tried to fetch `p5@2.4.0/translations/en-US/extracted.json`, which `connect-src` blocked (it also 404s).

#### 3.6 Solvers

| Library | Pin (date) | URL | gz | License | API | CSP | Verdict |
|---|---|---|---|---|---|---|---|
| Vanilla DLX (ours) | — | inline, 69 lines with a Sudoku helper [S5] | ≈1 | ours | `createDLX(nCols, rows).solve(2)` | — | **use** |
| dancing-links | 4.3.10 (2026-07-18) | `import { DancingLinks } from 'https://cdn.jsdelivr.net/npm/dancing-links@4.3.10/+esm'` | 3.6 | MIT | `createSolver({columns})`, `addSparseConstraint`, `find(n)`; secondary columns [S32] | ✓/✓ | maybe |
| logic-solver | 2.0.1 (2016-05-16) | `import Logic from 'https://cdn.jsdelivr.net/npm/logic-solver@2.0.1/+esm'` (+ `underscore@1.8.3/+esm`, 5.9 KB) | 69.0 | MIT | `require/forbid/solve/solveAssuming`, `exactlyOne`, `Bits` [S31] | ✓/✓ | **maybe** (hard constraints) |
| javascript-lp-solver | 1.1.0 (2026-11-26) | `https://cdn.jsdelivr.net/npm/javascript-lp-solver@1.1.0/dist/solver.global.js` | 74.7 | Unlicense | `solver.Solve(model)` with `ints`/`binaries` [S33] | ✓/✓ | avoid (rarely needed) |
| dlxlib | 1.0.3 (2017-04-07) | `…/dlxlib@1.0.3/lib/index.min.js` | 12.1 | MIT | — | — | avoid |

Benchmark [M4] H (Node 22, counting to 2 solutions; means of 20 runs, logic-solver 3; all three agreed on every count):

| Puzzle | Vanilla DLX | dancing-links 4.3.10 | logic-solver 2.0.1 (encode + solve + forbid + re-solve) |
|---|---|---|---|
| easy (unique) | 0.83 ms | 0.59 ms | 61.1 ms |
| hard (unique) | 0.76 ms | 0.30 ms | 31.2 ms |
| hard2 (unique) | 0.43 ms | 0.14 ms | 27.5 ms |
| hard3 (unique) | 0.67 ms | 0.26 ms | 27.0 ms |
| 17 givens (multiple) | 0.37 ms | 0.06 ms | 25.2 ms |

(Our DLX builds all 729 candidate rows and pre-selects givens; the library run added only rows consistent with the givens, which explains part of the gap.)

- **logic-solver** "contains a copy of MiniSat … compiled from C++ to JavaScript using Emscripten", "can solve a hard Sudoku in under a second in a web browser", and supports "incremental solving and solving under temporary assumptions" and "small-integer sums and inequalities" [S31] H. Uniqueness: solve, `forbid(solution.getFormula())` (the README's own idiom), solve again:

```js
const Logic = (await import('https://cdn.jsdelivr.net/npm/logic-solver@2.0.1/+esm')).default;
function countUpTo2(requireAll) {                    // requireAll(solver, Logic) adds the puzzle's constraints
  const s = new Logic.Solver(); requireAll(s, Logic);
  const first = s.solve(); if (!first) return 0;
  s.forbid(first.getFormula()); return s.solve() ? 2 : 1;
}
```

  Encode cells as Boolean variables (`"r,c,d"`) with `exactlyOne`/`atMostOne`; for loop puzzles, check connectivity after solving and `forbid` disconnected solutions (lazy cuts). Run it in a blob-URL Worker [S3].
- **javascript-lp-solver 1.x** adds branch-and-cut and "a small embedded WebAssembly SIMD kernel" for pivots [S33] H. Puzzles rarely need LP; 1.1.0 sits exactly on the 14-day boundary today.

#### 3.7 Seeded random numbers

| Library | Pin (date) | URL | gz | License | Verdict |
|---|---|---|---|---|---|
| seedrandom | 3.0.5 (2019-09-17) | `https://cdnjs.cloudflare.com/ajax/libs/seedrandom/3.0.5/seedrandom.min.js` | 0.9 | MIT (README; cdnjs metadata says BSD) | **avoid**; inline `xmur3` + `sfc32` [S3] |
| pure-rand | 8.4.2 | npm only (no UMD) | — | MIT | avoid |

`new Math.seedrandom('hello.')` returned 0.9282578795792454, then 0.3752569768646784, as the README documents [M1][S34] H. The README warns: "if you call Math.seedrandom without `new`, it replaces Math.random with the predictable new Math.seedrandom(...)" [S34] H, a footgun in remixed code. Its faster generators live in separate `lib/` files (`Math.seedrandom.alea` was `undefined` [M1] H). Our notes already specify `xmur3` → `sfc32`, about 25 public-domain lines that pass PractRand [S3] H.

#### 3.8 English word lists (data, not code)

| Package | Version | Words | 5-letter | gzip | Data provenance / license | How to load |
|---|---|---|---|---|---|---|
| `word-list` | 4.1.0 (2024-10-12) | 274,137 | 12,578 | 699 KB | Letterpress list (CC0 1.0) [S35]; wrapper MIT. "Many common bad words are also filtered out" [S36] | `words.txt` is Node-path only. Copy it into the artifact's own files |
| `an-array-of-english-words` | 2.0.0 (2020-02-13) | 274,937 | 12,653 | 700 KB | "Derived from the Letterpress word list" [S36]; wrapper MIT | `import w from 'https://cdn.jsdelivr.net/npm/an-array-of-english-words@2.0.0/+esm'` (≈3.3 MB raw) |
| `wordlist-english` | 1.2.1 (2018-09-19) | sizes 10–35: 39,137; 10–50: 61,572 (english + american) | 3,461 / 4,441 | 108 / 179 KB | SCOWL. "Permission to use … provided that the above copyright notice appears in all copies" [S36] H | The size files are **non-cumulative bands**: `english-words-35.json` alone has 27,339 words. For the 39,137-word "≤35" list, import and concatenate `english-words-{10,20,35}.json` and `american-words-{10,20,35}.json` (3,940 + 6,776 + 27,339 + 34 + 154 + 894) (corrected in verification; the earlier single-import line suggested one file gave the whole list). Example: `import a from 'https://cdn.jsdelivr.net/npm/wordlist-english@1.2.1/english-words-10.json/+esm'` (3,940 words [M1]) |
| `popular-english-words` | 1.0.2 | — | — | — | "These words come from parsing Wikipedia" [S36]; data license unclear | avoid |

[M9] counts are H. They include proper nouns and apostrophes in `wordlist-english` (e.g. "OK"), so filter with `/^[a-z]+$/`.

- Letterpress is "Loosely based on a collection of other word lists with refinements from real-world feedback", licensed CC0 1.0 [S35] H, with the rule "if it's allowed in another popular word game like Scrabble, it should be allowed": an **accept** list, not an answer list. Our word-puzzle notes prefer ENABLE (public domain) plus a curated answer list [S4].
- **Loading:** `fetch()` and JSON imports from CDNs are blocked; jsDelivr `/+esm` wraps JSON as `export default [...]` [M1] H. Data over about 100 KB belongs in the artifact's own files, fetched same-origin [S2] H; small answer lists can be inlined (gzip+base64 + `DecompressionStream` [S4]).

#### 3.9 Icons

| Option | Version | Payload for a game's ~8 icons | Total icons | License | CSP | Verdict |
|---|---|---|---|---|---|---|
| Inline SVG copied from Lucide (`lucide-static` files) | 1.81.0 (2026-11-26) | 0.4–0.7 KB each, raw (undo-2 386 B, settings 665 B) | 2,432 | ISC; icons derived from Feather are MIT (listed in LICENSE) [S37] | — | **use** |
| Lucide UMD (`createIcons`) | 1.81.0 | 115.4 KB gzip | 2,432 | ISC | ✓/✓ | avoid |
| Material Symbols via Google Fonts, `icon_names=` subset | live | 2.4 KB woff2 for 5 icons (all 3,800+: 295–376 KB as a static default instance; the same `FILL 0..1` request as the snippet below without `icon_names` is 534 KB, added in verification; full variable font 5.4 MB, and Google's guide quotes 7.9 MB for Outlined with all axes) [M3][S39] | 3,800+ | Apache-2.0 [S39] | ✓ | **use** if you prefer a font |
| Phosphor web font [S38] | 2.1.2 (2025-03-31) | 11.4 KB CSS + 144 KB woff2 per weight | 1,530 per weight, 6 weights | MIT | ✓/✓ | maybe |
| Tabler webfont | 3.53.0 (2026-11-24) | 47.5 KB CSS + unicode-range chunks (core 40.5 KB) | 5,573 classes | MIT | ✓/✓ | maybe |

- Lucide's README suggests `https://unpkg.com/lucide@latest` [S37]; for artifacts, paste SVG instead. `lucide-static` icons are 24×24 `stroke="currentColor"` SVGs with an `@license … ISC` comment, so they theme via CSS `color` [M2] H. The ISC license asks that the notice "appear in all copies", so keep that one-line comment (or a single ISC/MIT credit line for all pasted icons) in the template. `lucide-static@1.81.0/icons/` holds 2,436 SVG files, while the UMD `lucide.icons` object has 2,432 entries (verification count).
- Material Symbols: pass an "alphabetically sorted" list in `icon_names` and "Ensure the CSS request includes &display=block to prevent a flash of unstyled text content (FOUC) showing the ligatures" [S39] H:

```html
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Material+Symbols+Rounded:opsz,wght,FILL,GRAD@24,400,0..1,0&icon_names=lightbulb,redo,refresh,settings,undo&display=block">
<span class="material-symbols-rounded" aria-hidden="true">undo</span><span class="sr-only">Undo</span>
```

- Icon fonts render ligature text, so add `aria-hidden="true"` plus a label (M).

#### 3.10 Google Fonts for puzzle UI

CSS2 API rules [S40] H: "Requesting unused styles may cause your users to download more font data"; `text=` can cut a file "by up to 90%" but "can only be specified once" per request; axes are "Sorted alphabetically". The CSP allows `fonts.googleapis.com` and `fonts.gstatic.com` [S1][S2].

**Served features [M3] H.** GSUB of the served Latin `woff2`: Inter `calt, ccmp, dnom, frac, locl, numr, pnum, tnum`; JetBrains Mono `calt, ccmp, frac, locl`; Fredoka `ccmp, frac, liga`; Roboto Mono none. Variable requests carried the same lists. None of the 21 files (including Fira Code, Geist Mono, IBM Plex Mono, Source Code Pro) had `zero`, `ss01`+ or `cv01`+, and `slashed-zero` (OpenType `zero` [S42]) changed no pixel in any of 108 families. **You cannot get a slashed zero from Google Fonts via CSS**; pick a family with a distinct default zero or draw the digit.

**Digit behaviour of 108 families at weight 400 [M3] H.** "Spread" is the max−min advance width of `0`–`9` at 48 px.

| Group | Families |
|---|---|
| **Tabular by default** (spread 0 with no CSS) | Roboto, Roboto Flex, Open Sans, Lato, Nunito, Nunito Sans, Mulish, IBM Plex Sans, Source Sans 3, Noto Sans, Varela Round, Andika, Recursive, Ubuntu, Hanken Grotesk, Bebas Neue, Caveat, Press Start 2P, VT323, Tiny5, Sixtyfour, and every monospace tested (Roboto Mono, JetBrains Mono, IBM Plex Mono, DM Mono, Space Mono, Source Code Pro, Fira Code, Inconsolata, Geist Mono, Red Hat Mono, Azeret Mono, Martian Mono, Chivo Mono, Noto Sans Mono, Ubuntu Mono, Reddit Mono, Sometype Mono, Spline Sans Mono, Atkinson Hyperlegible Mono) |
| **Proportional by default, `tabular-nums` works** | Inter, Atkinson Hyperlegible, Atkinson Hyperlegible Next, Rubik, Outfit, Figtree, Space Grotesk, Geist, Manrope, Sora, Work Sans, Plus Jakarta Sans, Public Sans, Montserrat, Jost, Archivo, Barlow, Fira Sans, Onest, Instrument Sans, Bricolage Grotesque, Schibsted Grotesk, Gabarito, Baloo 2, Baloo Bhai 2, Grandstander, Shantell Sans, Lora, Zilla Slab (Exo 2 leaves 0.23 px) |
| **No tabular digits** (`tabular-nums` has no effect) | Fredoka, Poppins, DM Sans, Lexend, Lexend Deca, Quicksand, Comfortaa, Albert Sans, Urbanist, Josefin Sans, Kanit, Oswald, Playfair Display, Fraunces, Lilita One, Bungee, Righteous, Luckiest Guy, Titan One, Chewy, Sniglet, Orbitron, Audiowide, Silkscreen, Pixelify Sans, Patrick Hand, Kalam, Mali, Itim, Short Stack, Gochi Hand, Architects Daughter, Indie Flower, Permanent Marker, Rock Salt, Gloria Hallelujah, Coming Soon, Nanum Pen Script |

Picks for puzzle roles. Sizes are the transferred Latin `woff2` at 400 [M3]; all are marked `isOpenSource` in Google's metadata [S41] H.

| Role | Pick | Why |
|---|---|---|
| Grid digits | **Atkinson Hyperlegible Next** (11.8 KB) + `tabular-nums`, or **Nunito** (15.9 KB, tabular by default) | legibility-focused or rounded |
| UI text + timers | **Inter** (23.1 KB) or **Figtree** (11.1 KB) + `tabular-nums` | neutral |
| Playful | **Baloo 2** (18.5 KB) or **Grandstander** (22.1 KB) + `tabular-nums` | **not Fredoka for counters** (our runtime probe uses it) |
| Letter grids | **JetBrains Mono** (20.7 KB), **Geist Mono** (9.6 KB), **Atkinson Hyperlegible Mono** (9.8 KB) | monospace |
| Hand-drawn | **Caveat** (47.7 KB) or **Shantell Sans** (46.1 KB) | not Patrick Hand or Kalam |
| Retro / pixel | **Press Start 2P** (12.2 KB), **VT323** (17.5 KB), **Tiny5** (4.1 KB) | not Silkscreen or Pixelify Sans |

```html
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Atkinson+Hyperlegible+Next:wght@400;700&family=Inter:wght@400..700&display=swap">
<style>.timer,.score,.clue{font-variant-numeric:tabular-nums}</style>
```

(Weight 400 only; bold is a separate file and could differ: M.)

#### 3.11 Tailwind CSS

| Build | Pin | URL | gz | Notes | Verdict |
|---|---|---|---|---|---|
| v4 browser build | 4.3.5 (2026-11-06) | `https://cdnjs.cloudflare.com/ajax/libs/tailwindcss-browser/4.3.5/index.global.min.js` | 70.6 | Compiles classes in the page; worked with and without `'unsafe-eval'` [M1] | avoid in templates; maybe for throwaway prototypes |
| v3 Play CDN | 3.4.17 | `https://cdn.tailwindcss.com/3.4.17` (bare URL 302s here, `max-age=14400`) | 120.6 | Console: "cdn.tailwindcss.com should not be used in production"; no CORS header [M1][M10] | avoid |

Trade-offs: the docs say "The Play CDN is designed for development purposes only, and is not intended for production" [S43] H; v4 "specifically depends on" Chrome 111, Safari 16.4 and Firefox 128 [S45] H and emits `oklch()` colours (`bg-red-500` → `oklch(0.637 0.237 25.331)` [M1]); runtime compilation costs CPU on every load; and 20 CSS custom properties are easier for the next Claude to retheme than hundreds of utility classes (M). The platform theme is `data-theme="dark"|"light"` on the root or absent (then `prefers-color-scheme`) [S2] H, while Tailwind's documented data-attribute variant covers only the explicit case [S44] H. This three-state variant passed all 6 combinations [M7] H:

```html
<style type="text/tailwindcss">
@custom-variant dark {
  &:where([data-theme=dark], [data-theme=dark] *) { @slot; }
  @media (prefers-color-scheme: dark) {
    &:where(:root:not([data-theme]), :root:not([data-theme]) *) { @slot; }
  }
}
</style>
```

#### 3.12 Small UI and utility libraries

| Library | Pin | URL | gz | License | Note | Verdict |
|---|---|---|---|---|---|---|
| htm + Preact standalone | htm 3.1.1 (2022-04-26) | `https://cdn.jsdelivr.net/npm/htm@3.1.1/preact/standalone.umd.js` | 5.2 | Apache-2.0 / MIT | global `htmPreact` (`html`, `render`, hooks); rendered in [M1] | maybe (menu-heavy UI) |
| Alpine.js | 3.17.5 (2026-10-20) | `@alpinejs/csp@3.17.5/dist/cdn.min.js` (jsDelivr) | 23.3 | MIT | the standard build needs `'unsafe-eval'` [S46][M1] | avoid |
| lz-string | 1.5.0 (2023-03-04) | `https://cdnjs.cloudflare.com/ajax/libs/lz-string/1.5.0/lz-string.min.js` | 1.4 | MIT | a 66-char JSON state grew to 102 chars [M1] | avoid for share codes |
| SortableJS | 1.15.7 (2026-02-11) | `https://cdnjs.cloudflare.com/ajax/libs/Sortable/1.15.7/Sortable.min.js` | 14.7 | MIT | drag-to-reorder lists | maybe (ordering puzzles; add keyboard support) |
| interact.js | 1.10.29 (2026-11-22) | `https://cdnjs.cloudflare.com/ajax/libs/interact.js/1.10.29/interact.min.js` | 28.6 | MIT | our Pointer Events helper covers it [S3] | avoid |

### 4. When vanilla beats a library

Our rule, a library "only if it replaces more than about 150 lines of your own code" [S3], holds up, with one artifact-specific addition: **inline code is what the remixing Claude can read and change; a CDN library is a black box.** Line counts below are rough estimates (M).

| Need | Vanilla answer (lines) | Library worth it when… |
|---|---|---|
| Tile slide, pop, shake, fade | CSS `transition` / `el.animate()` (5–15) | never for these alone |
| Reorder animation | FLIP helper above (12) | many simultaneous layout changes with nesting → GSAP Flip |
| Drag tiles with snapping | Pointer Events + capture (60–120) [S3] | throw/inertia feel matters → GSAP Draggable + Inertia |
| Celebration | canvas burst (40–60) | almost always: canvas-confetti is 4–7 KB, ISC, with reduced-motion handling |
| Sound effects | oscillator + gain envelope (20–40) [S3] | ZzFX micro gives far more variety for 0.9 KB |
| Seeded RNG | xmur3 + sfc32 (25) [S3] | never |
| Exact cover (Sudoku, Latin squares, polyomino tiling) | DLX (69) [S5] | secondary columns or streaming → dancing-links (3.6 KB) |
| General constraints (connectivity, counts, optimisation) | backtracking (100–300) | SAT is simpler → logic-solver |
| Icons | inline SVG (per icon) | never load a full icon library for a game |
| Physics, sketchy strokes, 3D | — | always: matter-js, rough.js, three.js |

---

## Implications for @puzzle

### Do

1. **Approved tags for the shared library and skill**, pinned and SRI-verified (all loaded with their `integrity` in [M1]), each with a comment naming version, license and API:

```html
<!-- canvas-confetti 1.9.4 · ISC · window.confetti · github.com/catdad/canvas-confetti -->
<script src="https://cdn.jsdelivr.net/npm/canvas-confetti@1.9.4/dist/confetti.browser.js" integrity="sha384-bopE5cbMjKUprmGnIRk2UdvCnHImrRLCtNW2uR6oDYqO+o3XWJeuIrWWxDzeDgNW" crossorigin="anonymous"></script>
<!-- ZzFX micro 1.4.0 · MIT · zzfx(...params), zzfxX (AudioContext: resume() in a click) · github.com/KilledByAPixel/ZzFX -->
<script src="https://cdn.jsdelivr.net/npm/zzfx@1.4.0/ZzFXMicro.min.js" integrity="sha384-f6yq5/hPQl29cAidbtSDV6N8kIcJoau5ZaYfsJkhsM8FSULsFmOf1OSRcAQtBRNf" crossorigin="anonymous"></script>
<!-- rough.js 4.6.6 · MIT · window.rough · always pass {seed: n>=1} · roughjs.com -->
<script src="https://cdn.jsdelivr.net/npm/roughjs@4.6.6/bundled/rough.js" integrity="sha384-1NLkwxMO2sOqcq7rQkFBhIAUJtbt8ziLxhVKVgKfFGMEU8pF+GEq5LVogviveup6" crossorigin="anonymous"></script>
<!-- matter-js 0.20.0 · MIT · window.Matter · brm.io/matter-js -->
<script src="https://cdnjs.cloudflare.com/ajax/libs/matter-js/0.20.0/matter.min.js" integrity="sha512-6+7rTBmR6pRFe9fa0vCFjFaHZj/XYa7774bEBzRtxgdpIJOS++R3cKd6Prg/eJmxtsJotd8KAg4g57uuVQsZKA==" crossorigin="anonymous" referrerpolicy="no-referrer"></script>
<!-- GSAP 3.15.1 · Standard "No Charge" GSAP License (gsap.com/standard-license) · keep notices · gsap.registerPlugin(Flip, Draggable, InertiaPlugin) -->
<script src="https://cdnjs.cloudflare.com/ajax/libs/gsap/3.15.1/gsap.min.js" integrity="sha512-VMHB/Dy1/3d+djJPdMhxbplbZgbfPNHy+yWCxB1MSrwUEcNE+gnviL/DwlGsh9wwobnRTiQc6ChK2ZoJamshXA==" crossorigin="anonymous" referrerpolicy="no-referrer"></script>
<script src="https://cdnjs.cloudflare.com/ajax/libs/gsap/3.15.1/Flip.min.js" integrity="sha512-oTiv/ASpeLsADt4mPulPHtrOT3biJbUB9Fe5ipZ8o5nsMPTmQEERCiM2dkTE3+Tk8IrqCGZJYq+72XRRN1crkA==" crossorigin="anonymous" referrerpolicy="no-referrer"></script>
<script src="https://cdnjs.cloudflare.com/ajax/libs/gsap/3.15.1/Draggable.min.js" integrity="sha512-NKBTx98DcUYKhGHhXXFKMQvDSMyUzF4rkWbi8IF/clwZnpvMOqyBaSIcyWGdVaRCLfpgaMIeA/zPoja+SYz0Ng==" crossorigin="anonymous" referrerpolicy="no-referrer"></script>
<script src="https://cdnjs.cloudflare.com/ajax/libs/gsap/3.15.1/InertiaPlugin.min.js" integrity="sha512-q1cFPCCG3QtkvXUCTqn6gtkU2fkHxZ8ZOsASIMKH+TMM8mk4RmjGi8sw/PIdiYESXp0nzZ2AnBbU7ggUyQwqLQ==" crossorigin="anonymous" referrerpolicy="no-referrer"></script>
```

   Load only what a template uses; a typical grid puzzle needs canvas-confetti and ZzFX only.
2. **Copy SRI strings, never type them** (a wrong hash fails silently [M1]). Get them from `api.cdnjs.com/libraries/<name>/<ver>?fields=sri`, from the jsDelivr data API (`hash` → `sha256-<hash>`) or unpkg `?meta` (`integrity`) for static files [S7][S49] (added in verification), or with `openssl dgst -sha384 -binary file | openssl base64 -A`.
3. **Re-verify pins per release:** ≥ 14 days old on npm, `dist-tags.latest` (not a `next` lane), file present, global defined. A Playwright smoke page like [M1] catches broken builds.
4. **Gate motion on `prefers-reduced-motion`:** `disableForReducedMotion: true` for confetti [S23]; skip FLIP and GSAP tweens via `matchMedia`.
5. **Unlock audio in the first gesture** (`zzfxX.resume()`, `Tone.start()`), and keep the game playable muted [S3].
6. **`tabular-nums` on every counter, fonts from the first two rows of §3.10.** Put Fredoka and the other no-tabular families on the skill's "display text only" list.
7. **Ship data as own files**, not CDN JSON; jsDelivr `/+esm` only where files cannot ship.
8. **Keep the core MIT/ISC/public domain** (our code, canvas-confetti, ZzFX, rough.js, matter-js, Lucide SVG, ENABLE/SCOWL/Letterpress); GSAP is a per-template opt-in with its license comment.

### Don't

- No `@latest`, bare package URLs, semver ranges, `esm.sh`/`esm.run`/`esm.unpkg.com` URLs, or `crossorigin`/SRI on `cdn.tailwindcss.com`.
- No cdnjs canvas-confetti, ZzFX 1.3.0, ZzFXM `zzfx.min.js`, Tone "latest" or rough.js 3.1.0 (§2.4).
- No dependence on `'unsafe-eval'` or WebAssembly (PixiJS without its add-on, standard Alpine, Rapier) until the production probe answers [S2].
- No `Math.random()`, ZzFX pitch jitter or physics floats on any path that must reproduce a seeded puzzle; no seedrandom.
- No full icon library, Phaser, p5 or PixiJS for a grid puzzle; no no-code animation builder on GSAP.

### Patterns

- **Lazy juice:** `loadLib('confetti', [...]).then(c => c({...}))` on the win screen; on failure, a CSS pulse. For ZzFX micro use the getter form, `loadLib(() => typeof zzfx === 'function' && zzfx, url)`, because its globals are `let` bindings and not `window` properties (corrected in verification, §2.5).
- **SAT as oracle:** prototype new constraint families with logic-solver in a Worker, ship DLX or a custom solver, keep logic-solver in tests.
- **Hand-drawn theme:** rough.js with per-cell seeds, Caveat or Shantell Sans digits, colours read from CSS tokens on `data-theme` change.

---

## Open questions

1. **Production CSP.** Does the real artifact frame allow `'unsafe-eval'` and `blob:` scripts like the emulator [S1]? Publishing the `probes/runtime` page would answer it. (Narrowed in verification: the platform guide states that blob:-URL Web Workers work [S48], so only `'unsafe-eval'`/WebAssembly and blob: scripts remain open.)
2. **Offline.** Do CDN scripts load in an installed or offline artifact? If not, libraries must degrade or be vendored as own files.
3. **Remix copies.** Are a multi-file artifact's own `.js` files copied by "Make your own"? If yes, vendoring a pinned file beats any CDN.
4. **anime.js v5 and GSAP 4.** Their GitHub release notes were unreachable; re-evaluate after 2026-12-22 (anime.js 5.0.1 turns 14 days old) and when GSAP 4 leaves beta.
5. **Physics drift.** Do matter-js/planck runs diverge between Chromium and WebKit? A two-browser probe logging positions after N steps would settle it.
6. **Bold digits and full font features.** [M3] covered weight 400 only, and we did not check whether Fontsource packages on jsDelivr keep `zero`/`ss01`.

---

## Sources

Measurements [M1]–[M10]: ours, 2026-12-10, described in §1 (Playwright 1.63 Chromium, Node 22.23.5, fontTools 4.69.1, curl).

- [S1] Claude artifact frame emulator in this session — `/opt/frame-emulator/program/4eeb1880802e4411c5a9376b74b7d8ba421242f50f0ba1ec06a0068d48b8e37a/frame-emulator.gen.js` — content CSP string and `autoplay=()` Permissions-Policy — read: relevant strings (emulator, M)
- [S2] @puzzle platform notes — `research/platform/capabilities-and-rules.md` — CSP allowlist, two-week UMD pin rule, `data-theme`, own files, runtime probe — read: relevant sections
- [S3] @puzzle engineering notes — `research/engineering/html5-puzzle-engineering.md` — xmur3+sfc32, audio activation, renderer benchmark, 150-line rule, Workers — read: relevant sections
- [S4] @puzzle word-puzzle notes — `research/algorithms/word-puzzles.md` — ENABLE/SCOWL, accept vs answer lists, inline compression — read: relevant sections
- [S5] @puzzle DLX — `research/algorithms/number-latin-square/dlx.js` — 69-line Algorithm X used in [M4] — read: full
- [S6] cdnjs API — `https://api.cdnjs.com/libraries/<name>?fields=version,latest,license,versions,files,sri` — versions, files, SRI, license metadata — read: full JSON
- [S7] jsDelivr data API — `https://data.jsdelivr.com/v1/packages/npm/<pkg>@<ver>?structure=flat` — file lists — read: full JSON
- [S8] npm registry — `https://registry.npmjs.org/<pkg>` — dist-tags, publish dates, license fields, deprecations, dependencies — read: full JSON
- [S9] jsDelivr README — https://raw.githubusercontent.com/jsdelivr/jsdelivr/master/README.md — ranges, "latest … dangerous", 7-day alias cache — read: full
- [S10] jsDelivr auto-minified file header — https://cdn.jsdelivr.net/npm/canvas-confetti@1.9.4/dist/confetti.browser.min.js — "Do NOT use SRI with dynamically generated files!" — read: full (header only; linked page not read)
- [S11] esm.run — https://www.jsdelivr.com/esm — on-demand ESM builds — read: full
- [S12] UNPKG — https://unpkg.com/ — URL scheme, `?meta`, "Pin the full version", `esm.unpkg.com` — read: full
- [S13] MDN, Subresource Integrity — https://developer.mozilla.org/en-US/docs/Web/Security/Subresource_Integrity — CORS and `crossorigin` requirement — read: full
- [S14] GSAP Standard "No Charge" License — https://gsap.com/standard-license/ — grant, Prohibited Uses, termination, amendments, FAQ, dates — read: full
- [S15] GSAP 3.15.1 header — https://cdnjs.cloudflare.com/ajax/libs/gsap/3.15.1/gsap.min.js — `@license … Subject to the terms at https://gsap.com/standard-license.` — read: full (header)
- [S16] anime.js README — https://raw.githubusercontent.com/juliangarnier/anime/master/README.md — V5 breaking-changes pointer — read: full
- [S17] Motion README — https://raw.githubusercontent.com/motiondivision/motion/main/README.md — "Motion is MIT licensed" — read: full
- [S18] Motion quick start — https://motion.dev/docs/quick-start — global `Motion`, `+esm`, replace "latest" — read: full
- [S19] Motion CHANGELOG — https://raw.githubusercontent.com/motiondivision/motion/main/CHANGELOG.md — 15.0.0 entry — read: 14.9.0–15.0.2
- [S20] matter-js README — https://raw.githubusercontent.com/liabru/matter-js/master/README.md — features — read: full
- [S21] planck.js README and LICENSE.txt — https://raw.githubusercontent.com/piqnt/planck.js/master/README.md · https://cdn.jsdelivr.net/npm/planck@1.5.1/LICENSE.txt — Box2D rewrite, MIT — read: full
- [S22] Rapier determinism — https://rapier.rs/docs/user_guides/javascript/determinism — determinism claim, snapshot hash, Math.sin/cos warning — read: full
- [S23] canvas-confetti README — https://raw.githubusercontent.com/catdad/canvas-confetti/master/README.md — options, reduced motion, worker, shapes — read: full
- [S24] tsParticles confetti README — https://cdn.jsdelivr.net/npm/@tsparticles/confetti@4.6.0/README.md — "single API" — read: partial
- [S25] Tone.js README — https://raw.githubusercontent.com/Tonejs/Tone.js/main/README.md — `tone@next`, `Tone.start()` — read: full
- [S26] howler.js README — https://raw.githubusercontent.com/goldfire/howler.js/master/README.md — Web Audio default, data URIs — read: relevant sections
- [S27] ZzFX README — https://raw.githubusercontent.com/KilledByAPixel/ZzFX/master/README.md — features, size, usage — read: full
- [S28] ZzFXM README — https://raw.githubusercontent.com/keithclark/ZzFXM/master/README.md — `zzfxM`/`zzfxP`, song format — read: partial
- [S29] jsfxr README — https://raw.githubusercontent.com/chr15m/jsfxr/master/README.md — presets — read: full
- [S30] Rough.js README — https://raw.githubusercontent.com/rough-stuff/rough/master/README.md — "<9 kB", canvas/SVG — read: full
- [S31] logic-solver README — https://raw.githubusercontent.com/meteor/logic-solver/master/README.md — MiniSat/Emscripten, Sudoku claim, forbid idiom — read: partial
- [S32] dancing-links README — https://cdn.jsdelivr.net/npm/dancing-links@4.3.10/README.md — API, secondary columns — read: full
- [S33] jsLPSolver README 1.1.0 — https://cdn.jsdelivr.net/npm/javascript-lp-solver@1.1.0/README.md — features, WASM SIMD kernel — read: partial
- [S34] seedrandom README — https://raw.githubusercontent.com/davidbau/seedrandom/master/README.md — outputs, global-replacement warning — read: full
- [S35] Letterpress Words README and LICENSE — https://raw.githubusercontent.com/atebits/Words/master/README.md — provenance, CC0 1.0 — read: full
- [S36] Word-list READMEs and SCOWL Copyright — https://cdn.jsdelivr.net/npm/word-list@4.1.0/readme.md · https://cdn.jsdelivr.net/npm/an-array-of-english-words@2.0.0/readme.md · https://cdn.jsdelivr.net/npm/wordlist-english@1.2.1/Copyright · https://cdn.jsdelivr.net/npm/popular-english-words@1.0.2/README.md — provenance, notices — read: full
- [S37] Lucide LICENSE and README — https://cdn.jsdelivr.net/npm/lucide@1.81.0/LICENSE — ISC plus MIT for Feather-derived icons, CDN usage — read: full
- [S38] @phosphor-icons/web 2.1.2 — https://cdnjs.cloudflare.com/ajax/libs/phosphor-icons-web/2.1.2/regular/style.min.css + npm `exports` — six weights, MIT — read: file list + CSS
- [S39] Material Symbols guide — https://developers.google.com/fonts/docs/material_symbols — Apache-2.0, `icon_names`, `display=block` — read: full
- [S40] Google Fonts CSS2 API — https://developers.google.com/fonts/docs/css2 — styles, `text=`, axis ordering — read: full
- [S41] Google Fonts metadata — https://fonts.google.com/metadata/fonts — `isOpenSource` — read: full (programmatic)
- [S42] MDN, font-variant-numeric — https://developer.mozilla.org/en-US/docs/Web/CSS/font-variant-numeric — `tnum`, `zero` mapping — read: full
- [S43] Tailwind Play CDN — https://tailwindcss.com/docs/installation/play-cdn — "development purposes only" — read: full
- [S44] Tailwind dark mode — https://tailwindcss.com/docs/dark-mode — `@custom-variant dark` with data attributes — read: full
- [S45] Tailwind compatibility — https://tailwindcss.com/docs/compatibility — browser floor — read: full
- [S46] Alpine.js CSP build — https://alpinejs.dev/advanced/csp — `@alpinejs/csp` — read: full
- [S47] LICENSE files via jsDelivr and npm license fields — planck, jsfxr and javascript-lp-solver (Unlicense), zzfx, roughjs, logic-solver, dancing-links, Phosphor, Konva, two.js, canvas-confetti (ISC), matter-js, lz-string, anime.js — read: full
- [S48] Claude artifacts platform guide, "pages" topic (read 2026-12-10 through the artifacts server's `guide` tool) — script/style/font allowlist incl. `cdn.jsdelivr.net/pyodide/` and `/gh/python-visualization/`, "UMD build pinned to an exact version at least two weeks old", "first words ahead of library scripts", blob: Web Workers, datasets over ~100 KB as own files — read: full (added in verification)
- [S49] UNPKG metadata — https://unpkg.com/canvas-confetti@1.9.4/?meta — per-file `integrity: "sha256-…"` (matched the downloaded bytes) — read: full JSON (added in verification)

---

## Gaps

Compared with the brief (added in verification; the missing research is not written here):

- **"latest stable version and release date":** the tables give the newest version at least 14 days old, not the current latest. On 2026-12-10, npm `latest` was newer for Konva 10.14.0 (2026-12-09), Two.js 0.8.26 (2026-12-08), lucide/lucide-static 1.89.0 (2026-12-08), @tabler/icons-webfont 3.56.0 (2026-12-07), alpinejs/@alpinejs/csp 3.17.6 (2026-12-01), javascript-lp-solver 1.2.0 (2026-11-28), Motion 15.0.2 (2026-12-08) and anime.js 5.0.1 (2026-12-08); GSAP 4.0.0-beta.5 (2026-11-30) is on the `beta` tag [S8]. Tailwind v3's npm `v3-lts` tag is 3.4.19 (2025-12-10), but the Play CDN's newest build is 3.4.17: `cdn.tailwindcss.com/3.4.18` and `/3.4.19` return HTTP 200 with a script that only logs "Unknown Tailwind version", so a 200 status does not prove a pin works. Every other pinned npm package's pin is also its npm `latest` (ZzFXM is not on npm). None of the newer versions has been smoke-tested.
- **"minisat ports":** only `logic-solver` (MiniSat via Emscripten) is evaluated. Other SAT ports and WASM builds (and whether they need `'unsafe-eval'`/`'wasm-unsafe-eval'`) are not compared.
- **Phosphor:** only the web font is assessed. Per-icon SVG use (the inline-SVG route recommended for Lucide) is not checked for Phosphor.
- **Tailwind v4 without `'unsafe-eval'`, Alpine CSP build size, Tabler class count, Konva and Two.js behaviour:** taken from the author's runs; not re-measured in verification.

---

## Verification log

Adversarial check on 2026-12-10. Primary sources were re-fetched independently: npm registry JSON, cdnjs API, jsDelivr data API, unpkg `?meta`, raw READMEs and LICENSE files, vendor docs, the frame-emulator source and the artifacts platform guide. We re-ran code in Node 22.23.5 and in Playwright 1.63 Chromium under the emulator's content CSP, with and without `'unsafe-eval'`.

| # | Claim | Verdict | Evidence / sources |
|---|---|---|---|
| 1 | Pins and npm dates for 44 packages (GSAP 3.15.1 2026-11-04, anime.js 4.5.0 2026-06-22, Motion 14.14.0 2026-11-13, matter-js 0.20.0 2024-06-23 still latest, Tone 15.1.22 latest with 15.5.79 on `next`, etc.) are the newest stable releases on or before 2026-11-26 | confirmed | npm registry `time` and `dist-tags` for every package [S8]. Motion 15.0.0 is dated 2026-12-04, anime.js 5.0.0 2026-12-01, GSAP 4.0.0-beta.5 2026-11-30 on `beta`, and GSAP 3.13.0 2025-04-30 |
| 2 | cdnjs "latest" traps: canvas-confetti `confetti.min.js` references a free `module` (ReferenceError); ZzFX 1.3.0 contains `export`; ZzFXM `zzfx.min.js` uses `top.AudioContext`; Tone "latest" 15.5.79 is npm `next`; rough.js stops at 3.1.0 (npm date 2019-03-14) | confirmed | cdnjs API + downloaded files; browser run reproduced `module is not defined` [S6][S8] |
| 3 | cdnjs license metadata is wrong for seedrandom (BSD), planck-js (Zlib), lz-string (WTFPL); the packages are MIT | confirmed | cdnjs API `license` field; npm license fields; planck LICENSE.txt and lz-string LICENSE are MIT [S6][S21][S47] |
| 4 | GSAP Standard "No Charge" License: effective 2025-04-30, modified 2025-05-30, "solely for Permitted Uses", Prohibited Uses wording, "Remove or alter any proprietary notices", termination/amendment, AI-generated code FAQ, SplitText/MorphSVG free; the CDN file header points to it | confirmed | gsap.com/standard-license read in full; gsap.min.js 3.15.1 header [S14][S15] |
| 5 | The SRI hashes in the "Approved tags" block match the files | confirmed | all 8 recomputed (sha384/sha512) and matched; gzip sizes re-measured with Node zlib level 9 (6.7, 0.9, 8.7, 25.3, 27.8, 9.5, 13.2, 3.2 KiB) |
| 6 | CSP facts: emulator `script-src 'self' 'unsafe-inline' 'unsafe-eval' blob:` + allowlist (incl. two extra jsDelivr paths), `connect-src 'self' blob:` + Google Fonts, `worker-src 'self' blob:`, `autoplay=()` | confirmed; one wording corrected | frame-emulator source strings [S1]; platform guide [S48]. TL;DR 6 reworded: plain ESM files on allowlisted CDNs also work |
| 7 | Cache headers: jsDelivr exact `max-age=31536000, immutable`, range `max-age=604800, s-maxage=43200`; cdnjs `max-age=30672000, immutable`; unpkg range 302 `max-age=60, s-maxage=300`; `cdn.tailwindcss.com` sends no CORS header and its bare URL 302s with `max-age=14400`; jsDelivr README "latest … dangerous" and "Version aliasing - 7 days" | confirmed | `curl -D -` on each URL; jsDelivr README [S9] |
| 8 | SRI sources: "compute yourself" for jsDelivr and unpkg | corrected | jsDelivr data API `hash` (base64 SHA-256) and unpkg `?meta` `integrity` both matched `confetti.browser.js` bytes [S7][S49]; §2.3 and Do #2 updated |
| 9 | `loadLib` falls back past broken builds, 404s and wrong SRI | confirmed, with a real bug corrected | re-run reproduced all three behaviours in both CSP modes. Bug: `loadLib('zzfx', …)` rejected ("no global zzfx") although ZzFX micro had loaded, because its globals are `let` bindings. Fixed with a getter argument, re-tested in both CSP modes (§2.5, Patterns) |
| 10 | FLIP helper: three animations on a 3-row reorder, none under reduced motion; Tailwind v4 three-state `dark` variant passes 6/6 | confirmed | Playwright re-run of the report's exact code blocks |
| 11 | three.js: cdnjs `three.module.min.js` imports unminified `three.core.js` (283.6 KiB gz); the import map loads only the two minified files; sizes 87.7 + 103.5, total ≈ 191 KB | partly corrected | import behaviour and the two-file fetch were reproduced. The cdnjs files the map loads are 85.3 + 100.5 KiB (≈ 186); 87.7/103.5 are jsDelivr's auto-minified copies. npm three ships no `.min.js` [S7] |
| 12 | PixiJS 8.23.0 fails `app.init()` without `'unsafe-eval'` with the quoted message, and works with `packages/unsafe-eval.min.js` | confirmed | Playwright re-run |
| 13 | seedrandom `new Math.seedrandom('hello.')` → 0.9282578795792454, 0.3752569768646784; calling it without `new` replaces `Math.random`; `.alea` absent from the main file | confirmed | Node `vm` run of the cdnjs file; README lines 29–56 [S34] |
| 14 | rough.js: no seed or `seed: 0` changes strokes on every call, while seeds ≥ 1 are stable | confirmed | Node `vm` run of the bundled 4.6.6 file |
| 15 | Solver benchmark: all three solvers agree; DLX and dancing-links run well under 1 ms, logic-solver 25–61 ms; the `countUpTo2` snippet is correct | confirmed, with timing nuance corrected | Node re-run: agreement on unique and non-unique puzzles; logic-solver 23–44 ms. On Inkala's puzzle, DLX took 2.6–3.0 ms and dancing-links 1.1–1.6 ms, so TL;DR 10 is softened. The `+esm` snippet returned 2/1/0 correctly in the browser in both CSP modes |
| 16 | Library sizes (Phaser 345.7, p5 302.6, PixiJS 250.3, Tone 79.3, Konva 58.7, anime 39.7, Motion 62.6, Tailwind v4 70.6, Tailwind v3 120.6, howler core 7.7, js-confetti 2.6, tsParticles confetti 39.4, Lucide UMD 115.4, Rapier 1,264 KiB) | confirmed | re-downloaded and gzip-9 measured (KB in this report = KiB) |
| 17 | Google Fonts served features (Inter `calt, ccmp, dnom, frac, locl, numr, pnum, tnum`; JetBrains Mono `calt, ccmp, frac, locl`; Fredoka `ccmp, frac, liga`; Roboto Mono none; no `zero` anywhere); Poppins, DM Sans, Lexend and Fredoka have proportional digits and no `tnum`; Nunito and Caveat are tabular by default; Atkinson Hyperlegible Next, Figtree and Baloo 2 have `tnum`; woff2 sizes; `isOpenSource` | confirmed | fontTools 4.69.1 on 12 freshly served Latin woff2 files; fonts.google.com/metadata [S41] |
| 18 | Word lists: `word-list` 274,137 words, 12,578 five-letter, 699 KiB gz, Letterpress CC0; `wordlist-english` ≤35 = 39,137 (3,461 five-letter a–z), ≤50 = 61,572 (4,441), 108/179 KiB | confirmed; loading instruction corrected | counts reproduced. The size files are non-cumulative bands, so one `english-words-35.json` import yields 27,339 words, not 39,137 (§3.8) |
| 19 | Lucide 2,432 icons, ISC + MIT for Feather-derived icons; Phosphor 1,530 icons per weight, 11.4 KiB CSS, ~144 KiB woff2; Material Symbols `icon_names` 2.4 KB for 5 icons, Apache-2.0, "alphabetically sorted", `display=block` | confirmed; context added | the UMD has 2,432 icons and `lucide-static` 2,436 SVG files. The like-for-like unsubsetted request (FILL 0..1) is 534 KB, not 376 KB (static default) [S37][S39] |
| 20 | Quoted README and doc lines (matter-js, planck, Rapier determinism, canvas-confetti options, ZzFX "20 controllable parameters"/"Less than 1 kilobyte", jsfxr presets, howler, Tone `tone@next`/`Tone.start()`, logic-solver MiniSat/Emscripten, anime.js V5 pointer, Motion 15.0.0 SVG-as-styles, Tailwind Play CDN/compatibility/dark mode, Google Fonts CSS2, Alpine CSP) | confirmed | each source re-fetched and the quoted text found verbatim (allowing for line wraps) |
| 21 | ZzFXM shim with ZzFX 1.4.0 renders a 0.75 s stereo buffer | confirmed | Node run with the cdnjs `zzfxm.min.js` and `ZzFX.js` 1.4.0: 33,072 samples per channel at 44.1 kHz |
| 22 | Platform guidance quote "(any you already knew is old enough), placed before the script that uses it" | corrected | the current platform guide [S48] has different wording, quoted in §2.1 |
| 23 | All 56 CDN URLs in the report resolve | confirmed | HTTP 200 for every pinned URL (302 only for the intentionally unpinned `cdn.tailwindcss.com` and `unpkg.com/lucide@latest`) |
| 24 | Production behaviour of `'unsafe-eval'`, WebAssembly and blob: scripts in the real claude.ai frame | unverifiable here | only the emulator could be tested. The platform guide confirms blob: Workers but says nothing about `'unsafe-eval'` [S48] |
