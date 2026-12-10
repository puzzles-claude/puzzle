# @puzzle core 0.2.0: what changed

Date: 2026-12-10. **Core 0.2.0 is released: it passes the 160 KiB gate** (163,772 B, 68 B under) and carries the house
style the second jury chose unanimously, **C2 "Light as material"** (research/design-system/jury-2/VERDICT.md).

This file has two parts:
- **Part A** (below): the 0.2.0 release, C2 folded into core as one system, the fixes owed, the grafts, the size, the
  skill, and the verification.
- **Part B** (§1–§8, after the rule): the 0.2.0-pre record, as written then (C1–C12, the size decision). Its §6 and §7
  carry a 0.2.0 status line for every open item.

## A1. Status

- `VERSION` is **0.2.0** (a release: no "-"). `GATE.preCeiling`, the ceiling for a later pre-release, is lowered to
  **160 KiB** (it was 191, then 172), so a pre-release can no longer carry more than a release.
- Module versions: config, rng, state 0.2.0; theme 0.4.0; input 0.3.0; feel 0.4.0; shell 0.3.0. Kits: story 0.2.0;
  words, sound, codes, canvas 0.1.0.
- Inline shas: pz-core `eb149a169ad1e64a`, pz-story `259f27460e764ace`, pz-words `41c3039f848c3f07`, pz-sound
  `ab6cde0a11b34079`, pz-codes `de8de9017322d247`, pz-canvas `207f14dfcc895c07`.
- No game was edited. The three game suites pass unchanged on the new dist (A8).

## A2. Sizes, before and after

Bytes; inline is what pages carry. Before: 0.2.0-pre after options A and C (Part B §3–§4). After: 0.2.0.

| module | before source | before inline | after source | **after inline** | change (inline) |
|---|---|---|---|---|---|
| config | 19,470 | 17,393 | 18,941 | **16,795** | −598 |
| rng | 15,964 | 13,207 | 11,040 | **9,211** | −3,996: codes and routes moved to `pz-codes` |
| state | 28,977 | 24,878 | 24,307 | **20,853** | −4,025: transfer codes, streaks, cell encodings to `pz-codes` |
| theme | 26,373 | 22,158 | 26,639 | **22,655** | +497: five inputs, high contrast at 7:1 |
| input | 41,459 | 36,177 | 40,713 | **35,248** | −929: canvas overlay to `pz-canvas`; keycap travel added |
| feel | 27,456 | 23,726 | 20,457 | **17,591** | −6,135: sound to `pz-sound`; flip, pulse, ripple, burst, celebrate out; light events in |
| shell | 40,746 | 36,986 | 45,897 | **40,800** | +3,814: the C2 shell |
| **core block** | 201,289 | **175,191 (171.1 KiB)** | 188,791 | **163,772 (159.9 KiB)** | **−11,419: passes the 160 KiB gate** |
| story (`pz-story`) | 20,059 | 19,059 | 25,472 | **23,782 (23.2 KiB)** | +4,723: the story look; over its 20 KiB warning line, under its 24 KiB fail |
| words (`pz-words`) | — | — | 7,313 | **7,046 (6.9 KiB)** | new |
| sound (`pz-sound`) | in feel | in feel | 10,533 | **9,179 (9.0 KiB)** | moved out of feel; no volume |
| codes (`pz-codes`) | in rng, state | in rng, state | 13,891 | **11,815 (11.5 KiB)** | moved out of rng and state |
| canvas (`pz-canvas`) | in input | in input | 3,483 | **3,081 (3.0 KiB)** | moved out of input |

Source is `src/<module>.js` for the seven core modules, and the full build (`dist/pz-*.js`, banner included) for the
core block and the kits, as `build.js` prints them. Comments stay stripped in the inline build and nothing is
minified: no indentation stripped, nothing renamed. The core total includes 619 B of banner, `coreVersion` line and
separators. Pages (check-page): `assets/template.html` and `demo/index.html` 222.8 KiB (gzip 74.5), game part 62.8 KiB
with sound and codes; `demo/story.html` 248.3 KiB (gzip 83.3), game part 88.4 KiB with story, sound and codes.

## A3. What landed: C2 as one system (job 1)

- **Theme** (theme 0.4.0): one derivation from five inputs, `band`, `tile`, `ink`, `fill`, `glow` (plus `ground`,
  `radius`, `font` and per-mode overrides), to 61 role tokens in light, dark and high contrast. The audit keeps its
  contract: it warns, moves a failing colour in lightness only, and reports the move in `__qa.warnings`. High contrast
  holds text at 7:1. The proof: a pink `#FF4F9A` fill and a lemon `#FFF27A` fill keep their colour, get an ink edge, and
  their digits read (`theme.test.js › C2: the brief's proof`). `init({tokens})` throws (the override path is gone).
- **Shell** (shell 0.3.0):
  - the band: the mark, the Contents button (the first tab stop), the kicker, the title and the hook;
  - the board frame overlapping the band's foot;
  - the tools: undo, redo, Mark, hint, restart, new, help;
  - the hint ring and caption, and the light meter, which appears with the first move;
  - the Contents menu with page-number notes and a colophon;
  - How to play with a worked example; settings;
  - the result card: kicker, title, the serif line, the light curve, figures that count up, Copy result, then Next.
    It is a bottom sheet under 1180 px and a side panel from 1180 px.
  - Density modes `full`, `compact` and `min` (C8) and the Mark toggle (C6).
- **Light events** (feel 0.4.0, API.md §3.6):
  - `PZ.feel.light` = `{ignite, sweep, expose, douse, stars}` (develop is `expose` over a sweep);
  - `fx(grid, rows, cols)` lays the light layer; `still(compose)` gives the end states;
  - `solve(compose, {cardAt = 760, hold = 300, breath = 120})`, and `win({…, compose})`;
  - `demo(play, {after, again, times = 2})`;
  - `MOTION`: winSettle 120, winHold 300, winPanel 760, cardMax 800.
- **Story look** (`pz-story`):
  - the hook is `CONFIG.text.hook`;
  - owner cards are inline under the board, with a kicker ("Plate I of III"), the speaker's name, the text in the serif
    voice (Newsreader), and Skip story and Continue;
  - `logbook()` gives ruled, lower-roman lines;
  - the **chapter end is the result card's own text**, with a drop cap: `run()` announces an ending and draws nothing,
    and the game passes `PZ.story.chapter(text)` as `shell.win`'s `body`. The first tour found the old inline chapter
    card hidden under the phone sheet; this change follows C2 §10's chapter-end card;
  - "Story so far" is the journal, in the Contents, with one kicker per plate;
  - Skip story lowers the Story setting to short and says so in a toast.
- **Word kit** (`pz-words`):
  - on-screen keys and the clue bar, with its own banner, sha and gate (warn 12, fail 16 KiB);
  - `build-page.mjs` adds it when a page calls `PZ.words`; `check-page.mjs` verifies it and counts it in the game part.
- **Kits:** `pz-sound`, `pz-codes` and `pz-canvas` split out the same way. Each loads after the core in the order story,
  words, sound, codes, canvas.

## A4. Fixes owed (job 2)

| fix | status | evidence |
|---|---|---|
| `.is-down` survives the grid re-render | done | `input.browser.js › .is-down … kept through a refresh` |
| focus ring visible on band buttons in light mode | **done in this pass** | the band rule was overridden by the later `:focus-visible` rule (ring = band colour, 1:1). It now comes after it: the ring is 13.1:1 on the band in light, 13.0:1 in dark, and 14.1:1 on Harbour lights' band. `demo.browser.js` now measures it (≥ 3:1) |
| result card: one entry of about 150 ms (opacity + 8 px rise) | done | one rule, `@keyframes pz-in` / `animation: pz-in .15s` on the box (shell CSS) |
| …appears by about 800 ms, a tap skips | done | tour: the card opens 773–775 ms after the solving tap and is fully in at 920–937 ms; with a tap during the light moment it opens at 95 ms |
| …never covers the board on phones | done | tour: card top 320 vs board bottom 311 at 390×640; 272 vs 263 at 360×592; `demo.browser.js` at 360×760 |
| …holds still under reduced motion | done | tour: 0 animations; the end state at once (light 19–22 ms); card at 313–320 ms; the figures do not count |
| screen-reader progress counts 0 on a fresh board | done | `demo.test.js › jury-2 fix 8: a fresh board counts 0` (zero clues are left out of the count) |
| muddy olive dark-mode word highlight | done | `theme.test.js › the dark highlighter takes the band hue, never olive` |
| phone keys ≥ 44 px tall | done | `pz-words`: 48 px keys, 44 px at `min`; narrower keys only at ≥ 24 px wide with 4 px gaps, the WCAG 2.5.8 spacing exception, documented in API.md §3.10 (`words.test.js`) |
| 360×592 and 320×568: no horizontal scroll, no story card over the grid | done | tour: story card top 328 vs grid bottom 312 at 360×592, 326 vs 310 at 320×568; 0 elements past the edge; the template's result card at 320×568 has no horizontal scroll |
| C20 sound off by default | done | tour first frame: Sound "default (off)"; `demo.browser.js`, `sound.test.js` |
| C18 idle demo: at most twice, cancelled within one frame, zero animations after | done | tour: demos at 2.66–3.26 s and 18.26–18.85 s, 0 running at 6 s and at 40 s; a real tap during a demo leaves 0 running animations in the same event and the next frame, and 0 over the next 17 s; `feel.browser.js › idle demo (C18)` |
| stop the 500 ms timer after the win | done | tour: the timer text holds over 1.3 s after the card; `demo.browser.js` |
| no focus without user activation | done | the opening beat is inline in the first frame (no dialog, focus stays on body); a dialog opened before any player action moves no focus and adds a `__qa` warning (`shell.browser.js`) |

## A5. Grafts 1–8, C6 and C8 (job 3)

| graft | status | evidence |
|---|---|---|
| 1 quiet first frame | done | title, a hook of 7 words, the board; meter and status wait for the first move (tour, `demo.browser.js`). Under 640 px of frame height (`min`) the band drops the kicker and hook so the board stays in view |
| 2 editorial story surfaces | done | Contents with page numbers and a colophon, "Plate I of III", drop caps in the chapter end, the journal (tour shots 19–22) |
| 3 keycap travel from pointer events | done | `PZ.input.press` (`.is-down`), on the band, tools and word keys (`words.test.js`, `input.browser.js`) |
| 4 worked example in How to play | done | `shell.help({example})`; the template shows a 3×3 block (`demo.browser.js`: 3 lit cells) |
| 5 a 120 ms held breath | done | `feel.test.js › solve: a 120 ms held breath`; tour: light at 137 ms after the tap |
| 6 motion | done | dialog crossfade (the closing box fades as a still copy, 120 ms); figures count up over **420 ms** (changed from 500 ms in this pass); the card entry |
| 7 contrast check in CI | done | `core/test/contrast.test.js`: 64 seeds, every 5° of hue, the pink and lemon proof fills and hostile inputs, every role pair in light, dark and high contrast |
| 8 designed-card discipline | done, measured | at 1200 × 630, the 630 × 630 centre crop holds the whole title, hook and board, with no text cut at an edge, for the template and the story demo in light and dark. Title margins are 74 px (template) and 17 px (story); the board is 125 px from the sides and 49 px and 26 px from the bottom (shots 26–27) |
| C6 Mark toggle | done | toolbar control with `aria-pressed` (`demo.browser.js`) |
| C8 density modes | done | `full`/`compact`/`min` on every resize (API.md §3.7). Measured on `demo/index.html` (resizing one page): 1240×700 full, 390×844 full, 390×700 and 390×640 compact, 360×592 and 320×568 min (hook and kicker hidden). `shell.test.js` checks the `min` rule; `words.test.js` the 44 px keys at `min` |

## A6. Size work (job 4) and API changes

- `flip` is removed. `reference/engines.md` E4 now points at `feel.pop` plus a light moment (`sweep`, `douse`, `ignite`).
- The volume slider is gone (sound is on/off), and the template, the demo and `evals/files/broken-config.html` have
  dropped it. `settings()` skips a `volume` row a game still asks for. The sound kit still reads a `volume` pref an
  older page saved (default 0.7), but nothing sets it.
- Also removed:
  - `pulse`, `motion`, `ripple`, `burst`, `celebrate` and the confetti: the light moment replaces them;
  - `shareGrid` and `shareLeaks`: `shareText` throws on a `grid` (C7);
  - `init({tokens})`.
- Moved to kits: sound; codes, routes, links, save codes, streaks and cell encodings; the canvas overlay.
- `story.run()` no longer draws an ending (A3). The one consumer with its own `show` (Marrowby) is unaffected, and its
  suite passes.
- The comment stripper is unchanged.

## A7. The skill (job 5) and other files

- `reference/design-language.md` is now the C2 rulebook:
  - the five rules and the five inputs (with the pink/lemon proof);
  - the band colours in use;
  - choosing a light moment; light never leaks correctness;
  - type pairing (Archivo, Newsreader, IBM Plex Mono);
  - the first frame as the poster: the 1:1 crop numbers and the min-density note;
  - components, do/don't, and the direction card.
- `reference/story.md`:
  - status and size;
  - inline cards, and §6a "The story look";
  - the chapter end in the result card (the run example shows the `chapter` helper);
  - the journal in the Contents.
- `reference/game-feel.md`: MOTION, the win as a light moment, the idle demo, sound off with no volume, share as a curve.
- `reference/engines.md` E4: light events instead of `flip`.
- `reference/size-budgets.md`: kit rows, 0.2.0 numbers, the gate passes, the 160 KiB ratchet.
- `reference/remix-guide.md`: the Theme bullet uses the five C2 inputs (it still showed 0.2.0-pre's world).
- `SKILL.md` (212 lines; description 782 characters; all 21 referenced files present): the C2 direction card, the
  house-style paragraph, wiring, and kits; "PZ.story pending" is gone.
- `scripts/preflight.mjs`: its header matches 0.2.0 (check 58 passes with a WARN; kits are checked and counted).
- `scripts/build-page.mjs`, `scripts/check-page.mjs`, `scripts/lib/page.mjs`: they know `pz-words` and the other kits.
- `scripts/lib/emu-harness.js`: `--reduced-motion` now reaches the artifact frame. It is a cross-origin frame made after
  the first `emulateMedia`, so the harness applies it again once the frame exists. Before this, the frame read
  `prefers-reduced-motion: no-preference`.
- `assets/template.html`:
  - restyled to C2: REMIX GUIDE v2.0.0, CONFIG theme inputs, the toolbar with Mark, the Contents, the develop light
    moment, the idle demo;
  - passes a story ending to the result card;
  - rebuilt with `build-page.mjs`;
  - `core/demo/index.html` is a byte copy.
- `evals/files/broken-config.html`: regenerated from the new template with the same three planted faults.
- `evals/cheap-checks.mjs`: the template must now have 0 check-page fails. The exemption for the core-side #58 failure
  is gone, since core meets its gate. `evals/README.md` has the new last result.
- **Not edited:** `.claude/skills/puzzle-critic/reference/` (no C-row text had to change), `research/`, `games/*`.

## A8. Verification (job 6)

- **Core suite:** `node core/test/run-all.js`: **ALL PASSED, 25/25 steps, 570 checks, 0 failed**. `node core/test/run-all.js
  --inline`: **ALL PASSED, 25/25 steps, 570 checks, 0 failed** (0.2.0-pre: 20 steps, 550 checks).
- **Games, unchanged, on the new dist:**
  - `games/lantern-beds/test/run.js`: **1510/1510**, exit 0;
  - `games/crossing-notes/test/run.js`: **167/167**, exit 0;
  - `games/marrowby-lost-property/test/run.js --quick`: **226/226**, exit 0.

  The counts are above the 0.2.0-pre baseline (1473, 152, 186) because other agents keep adding game tests.
- **check-page.mjs** (0 fails):
  - `assets/template.html`: PASS, 1 warn (core 159.9 KiB, over the 150 KiB warning line);
  - `core/demo/index.html`: PASS, 1 warn (the same);
  - `core/demo/story.html`: PASS, 2 warns (core size; pz-story 23.2 KiB over its 20 KiB warning line).

  `build-page.mjs --check` says OK on all three.
- **evals/cheap-checks.mjs:** **CHEAP CHECKS PASS**: 80 ok static; 82 ok with `--ports 6071,6072` (template: emu-qa
  matrix PASS; win path as owner and anon PASS). The 0.2.0-pre baseline was 79 ok and 1 FAIL; that FAIL (the stale
  template) is fixed. The check that let the template fail #58 is now strict: 0 check-page fails.
- **Emulator tour** (`scripts/emu-qa.mjs`, the real artifact viewer, ports 6071/6072, window enlarged to 1400×1100 by
  the harness; owner and signed-out; final build):

  | page | matrix | page errors | `__qa` errors+warnings | h-scroll | targets < 44 px | board in view | steps |
  |---|---|---|---|---|---|---|---|
  | template | light, dark × 360, 390, 1240 × owner, anon (12) | 0 | 0 | 0 | 0 of 33 | 12/12 | first frame; idle demo cut by a real tap; solve with shot sequence; time to card; 360×592 tap-skip; 320×568; forced colours |
  | demo index | light, dark × 360, 1240 × owner, anon (8) | 0 | 0 | 0 | 0 of 33 | 8/8 | idle demo left alone for 40 s; clean solve timing |
  | story demo | light, dark × 360, 390, 1240 × owner, anon (12) | 0 | 0 | 0 | 0 of 35 | 12/12 | opening beat at 390×640, 360×592, 320×568; Contents; Continue; solve; chapter end; Story so far; Skip story; forced colours |
  | template, reduced motion | light, dark × 360 × owner, anon (4) | 0 | 0 | 0 | 0 of 33 | 4/4 | no demo in 8 s; still solve |
  | dark cards | template and story, dark 390 (2) | 0 | 0 | 0 | 0 | 2/2 | the result card and the chapter end in dark |

  - Time to card (clean, no screenshots): light 137 ms after the tap (120 ms breath), card open 773 ms, fully in
    920–937 ms (C2's own bar: open at 780–800 ms). With screenshots running: 775/936 ms. A tap during the light moment
    gives the card at 95 ms.
  - Idle animations: 0 running at 6 s (owner and anon), 0 at 40 s; two demo episodes, never a third.
  - The card never covers the board (A4). The timer holds after the win. 0 animations 2 s after the card.
  - Seven tiles stay lit after the solve (the picture). Sound is off by default.
  - At 320×568 (a 465 px frame) the template's 5×5 cells are 40.4 px, under the 44 px bar. The board fits the height
    first (check 35); WCAG 2.5.8's 24 px is met. 320×568 is outside the emu-qa matrix (360 px and up: 0 small targets).
    See A9.
- **Screenshots:** `core/demo/shots/01-27` (first frame at 390 light and dark, 1240, the idle demo, the solve sequence
  at +120/+330/+620/+1000/+1700 ms, the result card light/dark/320×568, forced colours, the story surfaces, the 1:1
  crops) and the contact sheet **`core/demo/shots/contact-sheet.png`**.

## A9. Not done, and why

- **VERDICT #3, crossword direction:** that is the crossing-notes game's code, and `games/*` is off-limits here.
- **VERDICT #7, Marrowby's missing fifth owner beat:** game content (`games/marrowby-lost-property`), off-limits.
- **Marrowby's 36 px cells at 320 px:** the game's layout, off-limits. Core's density modes give it the room once the
  game uses them.
- **Template cells at 320×568 (40.4 px):** the board fits a 465 px frame first. Making the cells 44 px would push the
  board's bottom row out of the first frame (check 35). WCAG 2.5.8 holds. Left as is.
- **The toolbar wraps at 390 px:** seven 48 px tools, with Help alone on a second row. Tightening it costs core bytes,
  and 68 B remain.
- **Story block over its warning line:** 23.2 KiB, against warn 20 and fail 24. The story look and the chapter end
  cost 4.6 KiB (4,723 B); it has 794 B left to the fail line.
- **No headroom:** the core block has 68 B to spare under 160 KiB. The next core change must pay for its bytes in
  the same change.
- **A story ending's text also goes to the status line** (`announce` sets status and the polite region). This was the
  case before. After a story solve, the status shows the ending, not "Solved in m:ss".
- **The harness fix for reduced motion applies after first paint:** the frame exists only then. Play, the idle demo
  and the solve are reduced; the first frame's own entry is not.

## A10. Files changed

- `core/`: `build.js`, `API.md`, `README.md`, this file.
  - `src/`: all 12 modules (config, rng, state, theme, input, feel, shell; story, words, sound, codes, canvas).
  - `dist/`: all 18 builds.
  - `test/`: 25 files and 6 fixtures.
  - `demo/`: `index.html` and `story.html`; `demo/shots/` has 27 PNGs and `contact-sheet.png`.
- `.claude/skills/puzzle-artifact/`:
  - `SKILL.md` and `assets/template.html`;
  - `reference/`: `design-language.md`, `story.md`, `game-feel.md`, `engines.md`, `size-budgets.md`, `remix-guide.md`;
  - `scripts/`: `build-page.mjs`, `check-page.mjs`, `preflight.mjs`, `lib/page.mjs`, `lib/emu-harness.js`;
  - `evals/`: `cheap-checks.mjs`, `README.md`, `files/broken-config.html`.
- Not touched: `.claude/skills/puzzle-critic/`, `research/`, `games/*`.

---

# Part B: the 0.2.0-pre record

Date: 2026-12-10. Scope: the style-independent part of core v0.2, which is SYNTHESIS §4.3 C1–C11, C12 `PZ.story` (craft/narrative-puzzles.md §5), and the accessibility items from the jury's craft-engineering.md. The shell's look, colours and layout are unchanged: everything here must hold whatever house style the jury picks.

The release is `0.2.0-pre`. Modules: config, rng, state, input, shell and story are 0.2.0-pre. theme and feel are 0.3.0-pre, because each already had a 0.2.0 review release inside core 0.1.0.

**Read first (as of 0.2.0-pre): the size gate was still not met.** Core 0.2.0 meets it (Part A). The owner took options A and C of §4. `PZ.story` is now an optional second block (`pz-story`, 18.6 KiB) that only story pages carry, and the unblocked cut-first items landed. The core block went from 190.6 KiB to **171.1 KiB**, against a 160 KiB fail gate, and the pre-release ratchet went from 191 KiB to **172 KiB**. §4 has the decision, the projection with the restyled shell, and what is left.

---

## 1. Audit: C1–C12 in v0.1.0, and now

| item | v0.1.0 | 0.2.0-pre | where |
|---|---|---|---|
| C1 config checks the REMIX F3 shape + `story` | partial: a generic spec checker with path-first messages; no F3 shape, no story | **done**: `PZ.config.remix()` builds the F3 spec; `story` is checked by `PZ.story` through `check`/`load`, and its errors go to `__qa.errors` without stopping play. Message form kept as v0.1 (see §5). | config.js, API §3.1 |
| C2 theme from a 5-colour world per mode, nudged, owner-only warnings | missing: seed or hue only; token overrides were audited but never fixed | **done**: `CONFIG.theme.light`/`dark` = `{bg, ink, board, accent, line, fill?}` in hex or OKLCH. Everything else is derived. Every §2.7 pair is solved by moving lightness only. Notes go to the console and `__qa.warnings`, never the page. `on-accent`, `on-primary` and `on-fill` are derived. Hostile inputs are tested. | theme.js, API §2.7, §3.4 |
| C3 inline build, size gates | missing: only the full-comment build existed | **build done, gate not met**: `dist/pz-core.inline.js` exists, the whole suite runs on it, and the gates are wired. It measured 190.6 KiB; after options A and C it is **171.1 KiB > 160 KiB** (§4). | build.js, API §4 |
| C4 route/link refuse > 120 chars with null | partial: routes were capped at 64 characters | **done**: `route.MAX = 120`; parse, format and link return `null` above it | rng.js |
| C5 "days played in the last 30", no loss copy | missing: `streak` returned current/best only | **done**: `streak()` returns `played`; the record keeps `days`; v0.1 records upgrade. Core has no loss copy. | state.js |
| C6 Mark-mode toggle in the shell toolbar | missing | **not done: style integration** (a toolbar control; the demo keeps its own) | — |
| C7 contrast glyphs, no URL by default | missing: `'color'` glyphs; `{link}` in the default template | **done**, plus a guard that the grid can never encode the solution, and a solve-shape API (`shareCurve`) | shell.js, API §3.7 |
| C8 shell density modes | missing | **not done: style integration** (layout) | — |
| C9 audit all region pairs | partial: neighbouring numbers only | **done**: every pair, by number, in any key order | theme.js |
| C10 build.js: two outputs, sha, `</script` refusal, gates, identical exports | partial: full build + sha banner; no inline output, no export check | **done**: plus `--inline` test runs and an acorn oracle | build.js, test/run-all.js |
| C11 budget text in API.md and README.md | old 60/66 KB and per-module budgets | **done**: the C3 budgets, the minify price and the ratchet | API §4, README |
| C12 `PZ.story` (~6 KB) | — | **done at 18.1 KiB inline**: check, run, journal, seal, open, mode; the default card on `shell.dialog`; the shell's Story setting. Since option A it is its own block, `pz-story` (18.6 KiB with its banner), carried only by story pages | story.js, API §3.8 |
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
  - Gates: warn above 150 KiB; fail above 160 KiB; fail above 60 KiB for one module. A pre-release ratchet (`GATE.preCeiling`) applies: 191 KiB at the first build, 172 KiB since options A and C (§2.1).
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

### 2.1 The size decision: options A and C (after the first 0.2.0-pre build)

- **Option A: `PZ.story` is an optional second block.**
  - `build.js` builds the core block from seven modules (config … shell) and the story as its own bundle: `dist/pz-story.js`, `dist/pz-story.inline.js` and `dist/pz-story.inline.html` (`<script id="pz-story">`). Banner `/*! == STORY pz-story 0.2.0-pre [inline ]sha256:<16 hex> == …`, end mark `/* == END STORY == */`, no `coreVersion` line; the hash covers the body, as for the core.
  - The story bundles get every core check (header, shape, node-safe load, forbidden APIs, inline safety, the same exports in both builds, pasted twice) plus one more: loaded after the core, they add exactly `PZ.story`, leave `PZ.coreVersion` alone, and `PZ.config.check` hands them the story. Their gate: warn above 20 KiB, fail above 24 KiB.
  - `--demo` and the demo check cover every `core/demo/*.html`: the core block always, the story block where a page has one. `--only story` explains that the story is its own block.
  - The block keeps the full validator (`check`, warnings included), as the owner asked: in-page warnings are a remix-safety feature, and story pages can afford them.
  - **Core without the block:** `PZ.story` is undefined; `shell.settings()` skips the `story` row; `PZ.config.check` leaves `CONFIG.story` alone (no `story` result, no warning, no error). A runtime warning for a story without its block was tried and dropped: all three game suites load `pz-core.js` alone and require a shipped CONFIG with no warnings, and the core has to run clean without the block. The missing block is caught where the page is assembled instead: check-page.mjs FAILs it (#52) and build-page.mjs adds the block when CONFIG has a story.
  - **`core/demo/story.html`** ("Harbour lights") is new: the demo with `CONFIG.story`, a hook, a short line and beats on each level, and the block after the core. Its core, engine and game scripts are byte-identical to `index.html`'s (a test checks this). The shared game runs a story only when both `PZ.story` and `CONFIG.story` are there: a story starts at the first level, fires `start` on open, `progress` at 0.25/0.5/0.75 of the numbers done, and `solved` before the win panel. It lists the `story` settings row, which `index.html` hides. The engine's SPEC gained `story` and the level story keys, unchecked by the SPEC (`PZ.story` checks them).
- **Option C: the unblocked cut-first items.** Every use was searched first in `games/*`, `core/demo` and `.claude/skills/puzzle-artifact` (core's own tests excluded).

  | item | result | why |
  |---|---|---|
  | `PZ.state.cells.rle` / `unrle` | **removed** | no use outside core |
  | `coordStyle: 'a1'` (and the private `colName`) | **removed** | no use outside core. `coordText(r, c)` always reads "row 3, column 2"; `setOption('coordStyle')` is a RangeError; `grid({coordStyle})` ignores it |
  | PageUp/PageDown (and `pageRows`, `moveCursor` `'pageUp'`/`'pageDown'`) | **removed** | no use outside core. `keyIntent` returns `null` for them; the board and `globalKeys` leave them to the page; `moveCursor` throws RangeError for those names |
  | the `euclid` ripple metric | **removed** | no use outside core. `metric: 'euclid'` is a RangeError ("metric must be chebyshev or manhattan") |
  | the toast `action` button | **removed** | no use outside core. A toast is text only; passing `action` is a TypeError ("has no action button since core 0.2 (use ask or dialog)"); the button CSS and focus return went with it |
  | `feel.flip` | **skipped** | `.claude/skills/puzzle-artifact/reference/engines.md` (row E4) tells piece and card games to use `feel.flip/pop` |
  | the `volume` settings slider | **skipped** | `core/demo/index.html`, `.claude/skills/puzzle-artifact/assets/template.html` and `evals/files/broken-config.html` list `'volume'` in `settings`, and an unknown row makes `shell.init` throw |

  The cuts saved 1,606 B inline: state −685, input −497, shell −372 (the toast action), feel −52. That is much less than the ~4–5 KB estimate: `flip` and the volume slider, the larger items, are the ones in use. The core side of option A added 136 B back (shell's Story-row check and its header line), so shell's net change is −236.
- **The ratchet.** `GATE.preCeiling` went from 191 KiB to 172 KiB (176,128 B): the measured 175,191 B (171.1 KiB) plus about 1 KiB (937 B of headroom). `build.test.js` now fails if it is ever raised above 172 KiB.
- **Tests added or changed:** `build.test.js` (story bundle: banner, hash, no `coreVersion`, same exports, gate, alone and after the core; dist holds both blocks; `--only story`; the ratchet only goes down); `config.test.js` (a story CONFIG without `PZ.story` gives no warning and no story result); `shell.test.js` (the Story row hidden without `PZ.story`); `demo.test.js` (story.html shares index.html's scripts; its block is the dist build; its CONFIG passes with no warnings, with the block and without it; story mistakes turn the story off, never the puzzle); `demo.browser.js` (no `PZ.story` and no Story row in index.html; story.html's start card, progress note, ending before the win panel, and Short); and the option C removals in `state`, `input`, `feel` and `shell` tests (node and browser).

## 3. Sizes, before and after

All figures are bytes. 1 KiB = 1024 B. gzip is `gzip -9`.

| | v0.1.0 | 0.2.0-pre, first build (story inside) | 0.2.0-pre after options A and C |
|---|---|---|---|
| `src/*.js` (7 → 8 files) | 180,759 (gzip 62,998) | 221,506 (gzip 76,640) | 219,985 (gzip 76,543); the seven core files 200,445 |
| `dist/pz-core.js` (full build) | 181,563 (177.3 KiB; gzip 62,613) | 222,401 (217.2 KiB; gzip 76,607) | 201,289 (196.6 KiB; gzip 69,548) |
| inline core block: what every page carries | did not exist (v0.1 source through today's transform: 160,156 = 156.4 KiB, gzip 52,856) | 195,194 (190.6 KiB); gzip 64,253 | **175,191 (171.1 KiB); gzip 57,674** |
| inline story block (`pz-story`): story pages only | — | (inside the core block) | **19,059 (18.6 KiB); gzip 7,274**; full build 20,059 |
| `core/demo/index.html` | 215,441 (210.4 KiB; gzip 74,118) | 229,385 (224.0 KiB; gzip 75,965) | 210,575 (205.6 KiB; gzip 69,876) |
| demo game part (page − core) | 33.1 KiB | 33.4 KiB | 34.6 KiB (the shared story wiring) |
| `core/demo/story.html` (new) | — | — | 232,211 (226.8 KiB; gzip 77,337); game part 55.7 KiB, story block included |

Per module, inline:

| module | v0.1 | 0.2.0-pre, first build | after A and C | A and C delta |
|---|---|---|---|---|
| config | 14,989 | 17,393 | 17,393 | 0 |
| rng | 13,266 | 13,207 | 13,207 | 0 |
| state | 25,245 | 25,563 | 24,878 | −685 |
| theme | 16,935 | 22,158 | 22,158 | 0 |
| input | 34,127 | 36,674 | 36,177 | −497 |
| feel | 20,052 | 23,778 | 23,726 | −52 |
| shell | 34,911 | 37,222 | 36,986 | −236 |
| story | — | 18,516 | own block: 18,516 + banner = 19,059 | −18,516 from the core block |
| **core block** | 160,156 | 195,194 | **175,191** | **−20,003** |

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

## 4. Size: the owner's decision, and what it left

**Decision (owner, after the first 0.2.0-pre build):** take options **A** and **C**; do not take B, D, E or F. Lower the ratchet to the new measured size plus about 1 KiB, and never raise it.

**Where it stands now.** check-page.mjs check 58 still FAILS both demos on one line: "core block 171.1 KiB (fail > 160 KiB, warn > 150 KiB)". Every other check-58 line passes:
- the core banner sha matches, and the block is byte-identical to `dist/pz-core.inline.js`;
- on `story.html`, the story banner sha matches, the block is byte-identical to `dist/pz-story.inline.js`, and the story block line passes (18.6 KiB; warn > 20, fail > 24);
- the pages are 205.6 KiB (`index.html`) and 226.8 KiB (`story.html`) of 300;
- the game parts are 34.6 KiB and 55.7 KiB (story block included) of 140.

**What the two options did** (§2.1, §3):

| | core block | change |
|---|---|---|
| first 0.2.0-pre build, story inside | 195,194 B (190.6 KiB) | |
| A: story moved to its own block | 176,797 B (172.7 KiB) | −18,533 for the module, its separator and its banner entry; +136 for the core side (shell's Story-row check) |
| C: five cut-first items removed, two skipped | 175,191 B (171.1 KiB) | −1,606 (state −685, input −497, shell −372, feel −52) |

Story pages carry 175,191 + 19,059 = 194,250 B of shared code, the story block counted in the game part. That is about what one block was before, by design: a story page pays for its story.

**The ratchet.** `GATE.preCeiling` is now **172 KiB** (176,128 B): the measured 171.1 KiB plus about 1 KiB (937 B of headroom). It was 191 KiB. `build.test.js` fails if it is ever set above 172 KiB again. A release (no "-") over 160 KiB still fails, so 0.2.0 still cannot ship as it is; games, the demos and QA run on the pre-release meanwhile (all three game suites pass on it, §8).

**Projection with the restyled shell.** The jury's shell is expected at most ~28 KiB (28,672 B) in place of today's 36,986 B of shell. Then: 175,191 − 36,986 + 28,672 = **166,877 B, about 163.0 KiB**. That is still about 3 KiB over 160, and 13 KiB over the 150 KiB warning line. Without B, D, E or F, the remaining gap must come from the restyle itself (a shell of about 25.0 KiB, 25,635 B, would reach 160 KiB exactly) or from more cuts the owner approves; the remaining "cut first" items are all in use (API.md §4).

**The options as first offered** (savings on the first build's 195,194 B; they combine):

| option | saves | result | cost |
|---|---|---|---|
| A. story as an optional second block (`pz-story`), carried only by story pages | ~18.5 KB on non-story pages | 172.5 KiB | still over 160; a second banner and hash to verify; check 58 would need to learn about it |
| B. trim the story validator to errors only (warnings and spoiler checks move to the skill's lint) | ~4–5 KB | ~186 KiB | owners lose in-page warnings |
| C. land the unblocked cut-first items (`cells.rle`, `coordStyle 'a1'`, PageUp/PageDown, `flip`, the `euclid` metric, the toast `action`, the volume slider) | ~4–5 KB | ~186 KiB | small API removals; check the games first |
| D. strip leading indentation in the inline build | 13.6 KB | ~177 KiB | it is a form of minifying (the brief said no); diffs stay line-for-line |
| E. a minified inline build (R-7) | roughly half the bytes | about 95–100 KiB (estimate: gap-4's minified v0.1 subset was 94.2 KiB) | the brief says no; one unreadable line; only 26–35% fewer tokens |
| F. raise the gate, e.g. warn 190 / fail 200 KiB | — | passes | about 13k more tokens on every remix read (40 KiB at ~3.1 characters per token); gap-4 put the binding cost there |

**The first projection (for the record).** Before the decision: 195.2 − 37.2 + 28.7 ≈ 186.7 KB, about 182 KiB, with A and C estimated to bring non-story pages to about 168 KiB. A came in as estimated (172.5 KiB alone, 172.7 KiB with its core-side support); C saved 1.6 KB rather than 4–5 KB, because `flip` and the volume slider, the larger items, are in use.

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
  - A game that passes a grid without a solution is trusted; check-page.mjs now warns about it (#66).
  - `win({link})` still copies a link: it is the owner's opt-in through `CONFIG.shareUrl`.
- **Theme names stay abstract.** Tokens are named by role (`bg`, `board`, `accent`, `on-accent`, `sel`, `region-n` …), never by colour, so any house style maps onto them.
- **The story card has no designed look.** It is `shell.dialog` with Skip story and Continue. A game can draw every beat itself through `run({show})`.
- **Which pages carry the story block: CONFIG decides.** `build-page.mjs` adds the block when the page's CONFIG has a top-level `story:` (or a `CONFIG.story = …` line), and takes it out when it does not; `--with-story` and `--no-story` override. This was simpler and more robust than a flag alone: nothing to remember, the block follows CONFIG, and check-page.mjs reads CONFIG the same way to FAIL a story without its block (#52) and warn about a block without a story (#58).
- **A missing story block is silent at runtime.** The core runs the same with or without the block. A runtime warning for `CONFIG.story` without `PZ.story` was tried and dropped, because all three game suites check a story CONFIG against `pz-core.js` alone and require no warnings. Page assembly (build-page, check-page) catches it instead.

## 6. Skill reference files

Updated in the follow-up (the owner allowed these files):

1. **`reference/size-budgets.md`**: §1 gains the story-block row and the game part's note; §2 has today's numbers (both demos, the template still on 0.1.0), the new Known FAIL text (inline build shipped, 171.1 KiB over 160, ratchet 172 KiB), the game-part advice (budget as if the core were 172 KiB; a story page's 18.6 KiB block comes out of the game part), and a note on the optional story block and its budget.
2. **`reference/remix-guide.md` §3, the Theme bullet**: the C2 world shape (`light`/`dark` = `{bg, ink, board, accent, line, fill}`, hex or OKLCH, `radius` 0–30, `font`), passed whole to `PZ.theme.init`; moved colours reported in `__qa.warnings`; F3's `line: "#d8ccb6"` (1.4:1) replaced by an example light world whose line is `#938773` (3.4:1 on its board; `PZ.theme.palette` gives no notes for it); brand colours in `accent`/`fill`; per-token overrides through `init({tokens})` only.
3. **`reference/story.md`**: the status line; §5 gains where core differs from the Marrowby runner; §6 is now core's `PZ.story`: the block (pages without a story don't carry it), check through `PZ.config.load`, `run`/`fire`/modes/default look/`show`/`journal`, the Story row, the "Seal this ending" flow `PZ.story.seal(payload, PZ.story.norm(solutionWords))`. The local-runner guidance is gone.
4. **`scripts/check-page.mjs`**:
   - the obsolete check-58 text ("core/build.js does not write dist/pz-core.inline.js yet") now says the page carries the full-comment build and to rebuild with build-page.mjs;
   - a share `grid` without its `solution` in `shareGrid(` or `shareText(` outside the core is a #66 warning;
   - the story block: banner and hash verified like the core's, byte-identity with `core/dist/pz-story.inline.js` (`--story <file>` to point elsewhere), a version match with the core, its own size line (warn > 20 KiB, fail > 24 KiB), counted in the game part; `script#pz-story` allowed right after `script#pz-core` in the page order; excluded from the forbidden-API lint like the core; a story CONFIG without the block FAILs (#52); a block without a story warns (#58).
5. **`scripts/build-page.mjs`**: adds, refreshes or removes the story block to match CONFIG (the rule in §5), verifies its hash after writing, and `--check` reports a stale or missing story block on the same OK/STALE line.

Still to do (outside what this follow-up could edit). **All four are done in 0.2.0 (Part A, A7):**
- **`assets/template.html`**: the theme line (`radius (0-24 px)`, "colour overrides by token name") and a rebuild with `build-page.mjs`. It waits for the style decision, as the owner said. *0.2.0: restyled to C2 (the five theme inputs), REMIX GUIDE v2.0.0, rebuilt.*
- **`scripts/preflight.mjs`** (header comment) still says check 58 fails "until core/build.js ships the comments-stripped inline build"; it now fails because 0.2.0-pre is over 160 KiB. *0.2.0: the header says check 58 passes (a WARN above 150 KiB) and that kits are checked.*
- **`SKILL.md`**'s file table still calls `PZ.story` "pending". *0.2.0: gone; the table lists the story block and the other kits.*
- **`reference/engines.md`** row E4 recommends `feel.flip/pop`, which kept `flip` in core (§2.1). *0.2.0: E4 uses `feel.pop` and a light moment; `flip` is removed.*

## 7. Left for style integration

**0.2.0 status:** C2 was chosen. Every item below is done in 0.2.0; see Part A. The shell's CSS and markup are
replaced at 40.8 KiB inline for the whole shell module, not at 28 KiB. The confetti is dropped and the light moment
takes its place. The two-column layout is kept only as the result card's side panel from 1180 px. The share curve is
drawn in the card, and the glyphs stay as the text default.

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

All on the final build after options A and C (`node core/build.js --date 2026-12-10`): core 0.2.0-pre inline sha256:8ca12f16ffba3188, story block inline sha256:e6ce38cba9d76935.

- **Core suite:** `node core/test/run-all.js` gives 20/20 steps and 550 checks passed, 0 failed, on `src/`. `node core/test/run-all.js --inline` gives the same 550/550 on the inline builds. The first 0.2.0-pre build had 544; the baseline v0.1 was 504 checks over 18 steps.
  - Node: build 12, config 33, rng 34, state 47, theme 49, input 24, feel 38, shell 52, story 15, demo 15.
  - Browser: config 93, rng 13, state 12, theme 18, input 39, feel 19, shell 19, story 4, demo 14.
- **Games against the new dist** (`games/*/test/run.js`, core block without the story block): crossing-notes 152/152, lantern-beds 1473/1473, marrowby-lost-property 186/186 (all exit 0).
- **check-page.mjs:**
  - `index.html` (no story block): **FAIL (1 fail, 0 warn)**. The one fail is check 58's "core block 171.1 KiB (fail > 160 KiB, warn > 150 KiB)". The core banner sha, the byte-identical block, the page order, the page (205.6 KiB) and the game part (34.6 KiB) pass.
  - `story.html` (with the block): **FAIL (1 fail, 0 warn)**, the same core-size line. The story banner sha, the byte-identical story block, the story block size (18.6 KiB; warn > 20, fail > 24), the page order with `script#pz-story` after `script#pz-core`, the page (226.8 KiB) and the game part (55.7 KiB, story block included) pass.
  - Negative controls (scratch copies): `story.html` with its block taken out FAILs #52 ("CONFIG has a story, but the page has no <script id="pz-story"> block …") and `build-page.mjs --check` says STALE; `index.html` with `--with-story` warns #58 (a block without a story); one edited byte in the story block FAILs its banner sha and warns that it differs from the dist build; `shareGrid(`/`shareText(` with a grid and no `solution` warns #66.
- **build-page.mjs:** `--check` says OK on both demos ("no story block (CONFIG has no story)" on `index.html`). Round trips are byte-identical: `story.html` without its block, rebuilt by the CONFIG rule, equals `story.html`; `index.html` with `--with-story`, rebuilt by the CONFIG rule, equals `index.html`.
- **evals/cheap-checks.mjs:** 79 ok, 1 FAIL: "template: build-page --check OK". The template still carries pz-core 0.1.0 and waits for the style decision (§6); it was stale against the 0.2.0-pre dist before this follow-up too.
- **Emulator** (real artifact viewer, ports 6071/6072, 360 px, owner and anon, light and dark; the window enlarged to 1400×1100 first for the §11 #14 click dead zone):
  - `index.html`: 4 matrix runs all ready; 0 page errors, 0 `__qa` errors and warnings, no horizontal scroll, 0 of 34 targets under 44 px. `PZ.story` is undefined and Settings has no Story row. Step runs (owner and anon): solved by 7 real clicks, `__qa.state` `solved`; the share read `Shade count #344 · 0:01 · 7 moves` plus a curve, with no tiles and no URL; Escape closed the win dialog. The only log line was the viewer's own 401 on `/api/account` for anon.
  - `story.html`: 6 matrix runs all ready; 0 page errors, 0 `__qa` errors and warnings, no horizontal scroll, 0 targets under 44 px (36 with the start card open). Step runs (owner and anon, dark): the start card "Ada, the lamp keeper" on the first level, Settings with its Story row, solved by 14 real clicks, the ending card before the win panel (no win dialog until Continue), then the win panel; the story record held `late-boat`, `late-half` and `late-home`, each once.
  - **One new log line, on `story.html` only:** "Permissions policy violation: focus-without-user-activation is not allowed in this document." The viewer's frame forbids focus before the first user activation. A story start card opens on load, so its `showModal()` cannot move focus to Continue: focus stays on the body, and Chromium logs the line at console-error level (not a page error; nothing breaks, and a click or Tab reaches the card). A two-page probe showed that `showModal()` alone logs it, as does `focus()` alone, so guarding shell's `focus()` call would not remove it. The comment in `shell.js` `modal()` ("Chromium honours it in the frame") holds only after a user activation. Fix options, not taken here: open a `start` card only after the first pointerdown or keydown (or show the start beat inline until then). Left for the story/shell owner.
  - Harness note: the harness's `CLEAN_STORAGE` (CDP `Storage.clearDataForOrigin` on the content origin) did not clear the frame's localStorage between loads (the story record from one load was still there in the next), so the story step runs cleared localStorage inside the frame and reloaded it first.
