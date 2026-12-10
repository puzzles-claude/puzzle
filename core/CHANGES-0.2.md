# @puzzle core 0.2.0-pre: what changed

Date: 2026-12-10. Scope: the style-independent part of core v0.2, which is SYNTHESIS §4.3 C1–C11, C12 `PZ.story` (craft/narrative-puzzles.md §5), and the accessibility items from the jury's craft-engineering.md. The shell's look, colours and layout are unchanged: everything here must hold whatever house style the jury picks.

The release is `0.2.0-pre`. Modules: config, rng, state, input, shell and story are 0.2.0-pre. theme and feel are 0.3.0-pre, because each already had a 0.2.0 review release inside core 0.1.0.

**Read first: the size gate is not met.** The inline block is 190.6 KiB against a 160 KiB fail gate. See "Size": the way out is an owner's decision, and this pre-release does not make it.

---

## 1. Audit: C1–C12 in v0.1.0, and now

| item | v0.1.0 | 0.2.0-pre | where |
|---|---|---|---|
| C1 config checks the REMIX F3 shape + `story` | partial: a generic spec checker with path-first messages; no F3 shape, no story | **done**: `PZ.config.remix()` builds the F3 spec; `story` is checked by `PZ.story` through `check`/`load`, and its errors go to `__qa.errors` without stopping play. Message form kept as v0.1 (see §5). | config.js, API §3.1 |
| C2 theme from a 5-colour world per mode, nudged, owner-only warnings | missing: seed or hue only; token overrides were audited but never fixed | **done**: `CONFIG.theme.light`/`dark` = `{bg, ink, board, accent, line, fill?}` in hex or OKLCH. Everything else is derived. Every §2.7 pair is solved by moving lightness only. Notes go to the console and `__qa.warnings`, never the page. `on-accent`, `on-primary` and `on-fill` are derived. Hostile inputs are tested. | theme.js, API §2.7, §3.4 |
| C3 inline build, size gates | missing: only the full-comment build existed | **build done, gate not met**: `dist/pz-core.inline.js` exists, the whole suite runs on it, and the gates are wired. It measures **190.6 KiB > 160 KiB**. | build.js, API §4 |
| C4 route/link refuse > 120 chars with null | partial: routes were capped at 64 characters | **done**: `route.MAX = 120`; parse, format and link return `null` above it | rng.js |
| C5 "days played in the last 30", no loss copy | missing: `streak` returned current/best only | **done**: `streak()` returns `played`; the record keeps `days`; v0.1 records upgrade. Core has no loss copy. | state.js |
| C6 Mark-mode toggle in the shell toolbar | missing | **not done: style integration** (a toolbar control; the demo keeps its own) | — |
| C7 contrast glyphs, no URL by default | missing: `'color'` glyphs; `{link}` in the default template | **done**, plus a guard that the grid can never encode the solution, and a solve-shape API (`shareCurve`) | shell.js, API §3.7 |
| C8 shell density modes | missing | **not done: style integration** (layout) | — |
| C9 audit all region pairs | partial: neighbouring numbers only | **done**: every pair, by number, in any key order | theme.js |
| C10 build.js: two outputs, sha, `</script` refusal, gates, identical exports | partial: full build + sha banner; no inline output, no export check | **done**: plus `--inline` test runs and an acorn oracle | build.js, test/run-all.js |
| C11 budget text in API.md and README.md | old 60/66 KB and per-module budgets | **done**: the C3 budgets, the minify price and the ratchet | API §4, README |
| C12 `PZ.story` (~6 KB) | — | **done at 18.1 KiB inline**: check, run, journal, seal, open, mode; the default card on `shell.dialog`; the shell's Story setting | story.js, API §3.8 |
| a11y (a) forced colours win | partial: a 1 px border rule that game CSS could override | **done**: `!important` inside `@layer pz` (beats unlayered game CSS); Playwright `forcedColors` test | input.js |
| a11y (b) `.is-down` | missing | **done**: `PZ.input.press`, used by the board and the shell; no look of its own | input.js, shell.js |
| a11y (c) skippable win, reduced-motion hold, card ≤ 900 ms | missing: the sequence could not be skipped; under reduced motion the hold was 0 ms | **done**: a tap or key skips and is swallowed; 300 ms hold; `cardMs` clamped to 150–900 | feel.js |
| a11y (d) idle helper, zero rAF while idle | missing | **done**: `PZ.feel.idle()` and `PZ.feel.loop()` | feel.js |

## 2. What changed, by file

- **build.js**
  - It writes `dist/pz-core.inline.js` (headers and `/*!` kept, in-body comments stripped, no minifying or renaming) and `dist/pz-core.inline.html`.
  - The tokenizer `scanComments` handles strings, templates, regex vs division and ASI. It is checked against acorn when installed.
  - It refuses `</script`, `<!--` and a line starting with `-->`.
  - It checks that both bundles export the same shape: keys, types and constants.
  - Gates: warn above 150 KiB; fail above 160 KiB; fail above 60 KiB for one module. A pre-release ratchet (`GATE.preCeiling` = 191 KiB) applies.
  - The demo carries the inline build. `VERSION` is `0.2.0-pre`.
- **test/run-all.js**
  - `--inline` mirrors `core/` with inline sources and runs every step there.
  - The `story` step is new.
- **config.js**
  - `remix()` gives the F3 spec, and the `story` hook runs in `check` and `load`.
  - `near` is exported.
- **rng.js**: `route.MAX` = 120.
- **state.js**
  - `streak().played` and `record.days`; no loss copy.
  - A new pref: `story: 'full'|'short'|'off'`.
- **theme.js**
  - Worlds and `notes`, with the derived on-colours and the all-pairs audit.
  - `radius` and `font` come from `CONFIG.theme`, with CSS-injection refusal.
- **input.js**: `press()` / `.is-down`; forced-colours rules made `!important` in the layer.
- **feel.js**
  - `win()` can be skipped and returns `Promise<skipped>`; `cardMs` is clamped to 150–900; the reduced-motion hold is 300 ms.
  - New: `idle()` and `loop()`.
  - `pulse` no longer animates `filter`.
- **shell.js**
  - `shareGrid` defaults to contrast glyphs, and `shareText` has no URL by default.
  - New: `shareCurve` and `shareLeaks`. The guard throws in `shareGrid({solution})`, and `shareText` drops the grid and reports a QA error.
  - New: the `story` settings row. Buttons get `.is-down`.
- **story.js** (new)
  - Ported from Marrowby's validator and seal, not imported. The sealed format is the same, and a Marrowby-sealed ending opens in the tests.
  - Seen beats, the return day and the mode persist through `PZ.state`; without it they stay in memory.
  - Two cards on one trigger and key draw a warning: never two cards back to back (story.md §6).
- **Headers**: each module's "Sources" lines moved to a second comment, so the inline build drops them and keeps the API header.
- **demo/index.html**
  - Theme comments describe the world.
  - The REMIX GUIDE gains the GF4 lines ("skip the core … never edit it"; "use a whole CONFIG line as old_text").
  - `/*PUZZLES*/` markers and a `credits` text, shown in Help.
  - The win share is the solve's curve (satisfied clues after each move), with no tiles and no link.
- **Docs**
  - API.md: status; §0 table; §2.1–2.3; §2.7 (world, forced colours, `.is-down`); §3.1–3.7 "0.2.0-pre" notes; new §3.8 `PZ.story`; §4 rewritten; §5.
  - README.md is rewritten.

## 3. Sizes, before and after

All figures are bytes. 1 KiB = 1024 B. gzip is `gzip -9`.

| | v0.1.0 | 0.2.0-pre |
|---|---|---|
| `src/*.js` (7 → 8 files) | 180,759 (gzip 62,998) | 221,506 (gzip 76,640) |
| `dist/pz-core.js` (full build) | 181,563 (177.3 KiB; gzip 62,613) | 222,401 (217.2 KiB; gzip 76,607) |
| inline build: the block a page carries | did not exist (v0.1 source through today's transform: 160,156 = 156.4 KiB, gzip 52,856) | **195,194 (190.6 KiB); gzip 64,253** |
| `core/demo/index.html` | 215,441 (210.4 KiB; gzip 74,118) | 229,385 (224.0 KiB; gzip 75,965) |
| demo game part (page − core) | 33.1 KiB | 33.4 KiB |

Per module, inline, v0.1 → 0.2.0-pre:

| module | v0.1 | 0.2.0-pre | delta |
|---|---|---|---|
| config | 14,989 | 17,393 | +2,404 |
| rng | 13,266 | 13,207 | −59 |
| state | 25,245 | 25,563 | +318 |
| theme | 16,935 | 22,158 | +5,223 |
| input | 34,127 | 36,674 | +2,547 |
| feel | 20,052 | 23,778 | +3,726 |
| shell | 34,911 | 37,222 | +2,311 |
| story | — | 18,516 | +18,516 |

`PZ.story` is about 3× the ~6 KB the brief expected. Its inline parts:

| part | bytes |
|---|---|
| header | 1.4 KB |
| constants | 1.4 KB |
| **the ported `check`** (every rule and message in story.md §5) | **8.9 KB** |
| `beats`, `journal`, `markup`, `norm` | 1.1 KB |
| seal/open | 1.5 KB |
| `run` with the default card | 3.5 KB |

The runtime alone is about 6.5 KB. The validator is what the brief asked to port "in the same message style", and it is most of the size.

## 4. Size: the decision this pre-release leaves to the owner

**Where it stands.** check-page.mjs check 58 FAILS the demo: "core block 190.6 KiB (fail > 160 KiB, warn > 150 KiB)". The v0.1 demo failed the same check at 177.3 KiB. Every other check-58 line passes:
- the banner sha matches;
- the block is byte-identical to `dist/pz-core.inline.js`;
- the page is 224.0 KiB of 300 (gzip 74.5 KiB, recorded only);
- the game part is 33.4 KiB of 140.

**What build.js does about it.** `build.js` builds a pre-release (a version with "-") over 160 KiB, with an "OVER BUDGET" warning, but fails it above `GATE.preCeiling` = 191 KiB. That is a ratchet: lower it as cuts land, and never raise it without the owner. A release (no "-") over 160 KiB fails. So 0.2.0 cannot ship as-is. The build is still usable for games, the demo and QA meanwhile: all three game suites pass on it.

**Why the cut-first items were not landed.** The brief said to land them "if they help get under 150 KiB". They cannot:
- In all they come to about 9.5 KB (gap-4), and the block needs to lose 31,354 B just to reach 160 KiB.
- Several are now in use:
  - `sample` and `daily.fromNumber` by the games;
  - `streak` by C5;
  - `near` by `PZ.story`;
  - `ground: 'field'` in the games' enums;
  - the `hint` recipe and `redoLog` by the demo;
  - `edge` as input's default cue.
- The two-column layout is a style decision.

**Options**, with what each saves on today's 195,194 B. They combine.

| option | saves | result | cost |
|---|---|---|---|
| A. story as an optional second block (`pz-story`), carried only by story pages | ~18.5 KB on non-story pages | 172.5 KiB | still over 160; a second banner and hash to verify; check 58 would need to learn about it |
| B. trim the story validator to errors only (warnings and spoiler checks move to the skill's lint) | ~4–5 KB | ~186 KiB | owners lose in-page warnings |
| C. land the unblocked cut-first items (`cells.rle`, `coordStyle 'a1'`, PageUp/PageDown, `flip`, the `euclid` metric, the toast `action`, the volume slider) | ~4–5 KB | ~186 KiB | small API removals; check the games first |
| D. strip leading indentation in the inline build | 13.6 KB | ~177 KiB | it is a form of minifying (the brief said no); diffs stay line-for-line |
| E. a minified inline build (R-7) | roughly half the bytes | about 95–100 KiB (estimate: gap-4's minified v0.1 subset was 94.2 KiB) | the brief says no; one unreadable line; only 26–35% fewer tokens |
| F. raise the gate, e.g. warn 190 / fail 200 KiB | — | passes | about 13k more tokens on every remix read (40 KiB at ~3.1 characters per token); gap-4 put the binding cost there |

**The restyled shell.** The jury's shell is expected to replace about 37 KB of shell CSS and markup with one of at most ~28 KiB. Projection: 195.2 − 37.2 + 28.7 ≈ 186.7 KB, about 182 KiB. That is still over 160 without one of A–F. My recommendation: A and C first, which bring non-story pages to about 168 KiB, plus B for story pages. Then decide between D and F with the restyled shell measured. No single style-independent step gets under 160.

## 5. Decisions taken here

- **Message style.**
  - Messages keep the v0.1 form: `CONFIG.path` first, then a space, then the problem, then the fix. Examples:
    - `CONFIG.colour is not a setting this game reads. Fix: delete it, or check its spelling.`
    - `CONFIG.theme.light.line "#d8ccb6" was changed to "#938773" so grid lines keep 3:1 on the board. Fix: use "#938773", or a colour further from the board.`
  - The path is not followed by a colon. The games' own tests match the v0.1 wording (crossing-notes `/^CONFIG\.rules\.firstWeek must be a Monday/`), and story.md §5 and Marrowby use the same form. SYNTHESIS §10 row 11 accepts both forms.
  - Type messages stay `… must be a whole number from 3 to 9. It is 12.`: the requirement is the fix.
  - Story messages carry at most one "Fix:". A did-you-mean after a "Fix: use one of …" reads "Did you mean …?", as in Marrowby.
- **Share safety.**
  - The default share holds no grid: `shareText` shares time, moves, hints and a progress curve.
  - A game that passes a grid with its `solution` gets the guard.
  - A game that passes a grid without a solution is trusted; check-page/critic should flag that.
  - `win({link})` still copies a link: it is the owner's opt-in through `CONFIG.shareUrl`.
- **Theme names stay abstract.** Tokens are named by role (`bg`, `board`, `accent`, `on-accent`, `sel`, `region-n` …), never by colour, so any house style maps onto them.
- **The story card has no designed look.** It is `shell.dialog` with Skip story and Continue. A game can draw every beat itself through `run({show})`.

## 6. Skill reference files that need updating (not edited here; `.claude/` is out of scope)

1. **`reference/size-budgets.md`**
   - §2: replace the "core 0.1.0" table with 0.2.0-pre: demo 224.0 KiB page, 190.6 KiB core block (inline build), 33.4 KiB game part, gzip 74.2 KiB.
   - Replace "Known FAIL … until core ships the inline build" with: the inline build ships, but 0.2.0-pre is over the 160 KiB gate (pre-release ratchet 191 KiB, owner decision pending; CHANGES-0.2.md §4).
   - "Budget for the game part as if the core were 155 KiB" becomes 191 KiB until the decision. A 300 KiB page then leaves ~109 KiB for the game part, so the 100 KiB warning matters more.
2. **`reference/remix-guide.md` §3, Theme bullet**
   - C2 has landed. The shape is `theme: { hue, ground, light: { bg, ink, board, accent, line, fill }, dark: { … }, radius: 0–30, font: "" }`, as hex or `oklch(L C h)`, passed with `PZ.theme.init({ theme: CONFIG.theme })`.
   - Core moves colours that fail and tells the owner in `__qa.warnings`, never the page.
   - Drop the instruction to set `--pz-radius` and `--pz-font` by hand. Note that per-token overrides still work through `init({tokens})`, but are not the remix path.
   - Add the example note: REMIX F3's own light `line: "#d8ccb6"` is 1.4:1 on its board and is moved to `#938773`. Use a darker line in the example.
   - The recipe "brand colours" becomes `accent` (and `fill`) in each world.
3. **`reference/story.md`**
   - §6 "TO FILL when C12 ships": replace with the `PZ.story` API from API.md §3.8: `check`, `run({story, item, app, prefs, shell, show})`, `fire(on, key, {unlock})`, `journal`, `seal`, `open`, `norm`, `mode`; the Story row (`settings: [..., 'story']`); `PZ.config.load(value, spec, {story: {content, triggers, keys, labels, reveals}})`. Delete the local-runner guidance.
   - §5: note where core differs from the Marrowby runner:
     - core's unit-key message lists the keys (`Fix: use one of hook-1, …, hook-5.`) where Marrowby says `Fix: use hook-1 to hook-5.`;
     - a missing hook is a warning in core;
     - the later-cast and mark (name) lint stay in `scripts/name-lint.mjs`, not core;
     - two cards on one trigger and key draw a warning.
   - "Seal this ending" editor flow: `PZ.story.seal(payload, PZ.story.norm(solutionWords))`.
4. **`assets/template.html` REMIX GUIDE and CONFIG**
   - The theme line says `radius (0-24 px)` and "colour overrides by token name". Change it to the world shape and 0–30, as in `core/demo/index.html`.
   - Re-run `build-page.mjs` on it to carry the inline build.
5. **`scripts/check-page.mjs`**
   - The check-58 warning text "core/build.js does not write dist/pz-core.inline.js yet" is obsolete; it fires only for full-build pages now. Reword it to "rebuild with build-page.mjs".
   - Consider a check that a page passing a share `grid` also passes its `solution`, so the leak guard runs (§5).
6. **`scripts/build-page.mjs`**: already prefers `dist/pz-core.inline.js`. No change is needed.

## 7. Left for style integration

- **C6** Mark-mode toggle as a standard toolbar control (input's secondary action).
- **C8** density modes `full`/`compact`/`min`, chosen by a fit function on every resize; the Menu sheet; the stage height from the fit.
- **Replacing the shell's CSS and markup** with the house style, at ≤ ~28 KiB inline. This is also the main size lever after §4.
- **Pressed and down looks:** core sets `.is-down` on buttons, `[data-pz-press]` and cells but draws nothing for it.
- **The story card's look:** the default is a plain `shell.dialog`. Where the journal lives (menu, panel) is open too.
- **The share card and win panel visuals:** the curve's glyphs (`▁…█`) are a text-only default.
- **The confetti decision:** keep it, restyle it or drop it.
- **The two-column layout from 900 px:** keep or drop. It is also a "cut first" item.
- **The world → token derivation constants** (surface step, sel lift, grid-strong step) may need tuning to the chosen palette. The audit contract does not change.

## 8. Verification

- **Core suite:** `node core/test/run-all.js` gives 20/20 steps and 544 checks passed, 0 failed, on `src/`. `node core/test/run-all.js --inline` gives the same 544/544 on the inline build. The baseline v0.1 was 504 checks over 18 steps.
  - Per step: build 10, config 33, rng 34, state 47, theme 49, input 24, feel 38, shell 52, story 15, demo 12.
  - Browser: config 93, rng 13, state 12, theme 18, input 39, feel 19, shell 19, story 4, demo 13.
- **Games against the new dist:** crossing-notes 152/152, lantern-beds 1473/1473, marrowby-lost-property 186/186 (all exit 0).
- **Emulator** (real artifact viewer, ports 6071/6072):
  - Run on the final build (core 0.2.0-pre, inline sha256:cae60a6783a75d5e).
  - Covered: owner and anon; light and dark; 360, 720 and 1240 px.
  - 12 runs: all ready; 0 page errors, 0 `__qa` errors and warnings, no horizontal scroll, 0 of 34 targets under 44 px.
  - The only log line was the viewer's own 401 on `/api/account` for anon.
  - Step runs (owner, light and dark, 360 px):
    - The window was enlarged first, for the §11 #14 click dead zone.
    - The puzzle was solved by 7 real clicks: `__qa.state` `solved`, no errors.
    - The share read `Shade count #344 · 0:01 · 7 moves` plus a curve, with no tiles and no URL.
    - Escape closed the win dialog.
- **check-page.mjs on the demo:** every check passes except check 58's core-block size (190.6 KiB > 160 KiB): **FAIL (1 fail, 0 warn)**. The banner sha, the byte-identical inline block, the page (224.0 KiB) and the game part (33.4 KiB) all pass. v0.1's demo had 1 fail and 6 warnings; the GF4, `/*PUZZLES*/` and Credits warnings are fixed.
