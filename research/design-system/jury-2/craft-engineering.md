# Jury 2 · Lens: craft-engineering

Judge: senior front-end engineer and accessibility specialist. Doubled criteria: 5, 8, 9 (weighted maximum 130).

## 1. Verdict

**Winner C2 "Light as material" (101/130). Runner-up B "Case & Inlay" (80/130). Third A "Folio" (76/130).**

## 2. Scores

| # | Criterion | Weight | A Folio | B Case & Inlay | C2 Light |
|---|---|---|---|---|---|
| 1 | First impression on a phone in 3 s | 1 | 6 | 7 | 8 |
| 2 | Gallery thumbnail pull | 1 | 6 | 6 | 8 |
| 3 | Distinctiveness and ownability | 1 | 7 | 7 | 7 |
| 4 | Range across 50+ games | 1 | 7 | 6 | 8 |
| 5 | Puzzle-first clarity | **2** | 6 | 7 | 8 |
| 6 | Feel: input, solve, motion | 1 | 6 | 7 | 7 |
| 7 | Story hosting | 1 | 7 | 5 | 8 |
| 8 | Accessibility | **2** | 5 | 6 | 8 |
| 9 | Engineering cost and remix safety | **2** | 4 | 5 | 8 |
| 10 | Longevity at the 30th game | 1 | 7 | 6 | 7 |
| | **Raw total (of 100)** | | **61** | **62** | **77** |
| | **Weighted total (of 130)** | | **76** | **80** | **101** |

**Fairness.** C2 had one revision round; A and B did not. I mark each problem as a **bug** (any language would fix it during integration: a rule, a constant, a listener) or **structural** (it comes from the language's architecture). The bugs count for little in my scores. The structural problems decide them:
- the size of the shell;
- how colours are made;
- how the share souvenir works;
- how the layout spends height on small phones.

## 3. Evidence

### 3.1 One line per score

| # | A | B | C2 |
|---|---|---|---|
| 1 | Editorial title page; plate cells 53 px at 390; 38 words above the fold (`x-first3.png`) | Bright board in a case, one clear CTA; 19 words (`x-first3.png`) | Big band title, board 92 % of width, 28 words (`x-first3.png`) |
| 2 | Start position is a two-page spread with small type; title at x 686–1176, outside the 1:1 crop. Designed card is lovely (`thumbs380.png`) | Title at x 682–1006, outside the crop. Designed card has props the page lacks (`thumbs380.png`) | Start position is the poster; title 333–867 inside the crop; card = start position (`thumbs380.png`) |
| 3 | A book page: ownable, but serif on paper sits near Claude's own editorial look | The case is a real object; reads a little like an app | Per-world bands; condensed caps are less unusual than the idea |
| 4 | One plate hosts any world; no story world shown | One inlay; no story or word surfaces shown | 4 worlds on one shell: count ×2, story logic grid, crossword (`end-c2.png`) |
| 5 | Board moves 11.6 px when a hint appears; cells 24.5–39 px at 320–360 | 0 px on hint; but the ticket covers 88 px of the board at 390 and 298 px at 360×592 | 0 px on hint; card never overlaps the board (390, 360, 320); three states read three ways |
| 6 | No press under touch (0 px); stamp at 950 ms; a tap skips | 3 px key travel with a mouse but 0 px under touch (`:active` only); a tap does not skip | 2–2.34 px press on buttons and keys under touch, but cells only on 1 of 4 touches; 4 distinct light moments; a tap skips |
| 7 | Serif voice, Contents and colophon suit story; none built | No story surfaces | Hook, owner cards, Skip story, journal, chapter end, all working |
| 8 | axe 0; forced colours erase fills and marks; small-phone cells under 44 px; 11.5 px caption; HC ignores `prefers-contrast` | axe 0; forced colours erase cell edges and the hint; 40 px segments; 320 px label collision | axe 0; forced colours, HC and `prefers-contrast` all work; keys 25–32 px wide; light-mode focus ring invisible on band controls |
| 9 | Shell 54.1 KiB, so core becomes 189 KiB; 13 fill literals across CSS and JS; Tidepool remix 3.07/1.15; share leaks the answer | Shell 50.4 KiB, so core becomes 185 KiB; 13 fill literals; remix 3.07/1.15, no warning; share leaks the answer | Shell 28.6 KiB, so core becomes 163.5 KiB; 1 input per recolour, derived on-fill, ink ring and a console warning; share is safe |
| 10 | Restraint ages well; every game is the same paper page | The same case and keys 50 times | Each world owns its band and light moment; 5 light verbs may repeat |

### 3.2 Shell size (measured)

**How I split the code** (exact line ranges in `split.py`):
- **A:** the `<style>` minus world tokens, world art and the plate selector. JS: the FOLIO sections of `<script id="game">` (storage, sounds, page FLIP, Contents, stats, share, solve choreography). Left out: game wiring 14.2 KB, WORLDS 1.9 KB, demo 1.7 KB.
- **B:** the `<style>` minus world tokens, Seedling art and the specimen bar. JS: sounds, DOM kit, re-seating core, phases, solve, ticket, menu, `applyWorld`. Left out: WORLDS 4.8 KB, wiring 12.7 KB, demo 3.2 KB.
- **C2:** `<style id="shell">` plus `<script id="shell-js">`, as the page labels them. Kits are counted apart.

**Projection.** Core 0.2.0-pre inline is 175,190 B. Its `core/src/shell.js` module is 37,007 B (gzip 12,719). Projected core = 175,190 − 37,007 + the candidate's shell. The gate is 160 KiB = 163,840 B.

| | Shell raw | Shell gzip | No comments | Projected core | vs gate | If core's shell must stay* |
|---|---|---|---|---|---|---|
| A | 55,359 B (54.1 KiB) | 15.6 KiB | 48.0 KiB | **189.0 KiB** | +29.0 | 225.1 KiB |
| B | 51,569 B (50.4 KiB) | 14.7 KiB | 47.6 KiB | **185.3 KiB** | +25.3 | 221.4 KiB |
| C2 | 29,247 B (28.6 KiB) | 10.8 KiB | 27.9 KiB | **163.5 KiB** | +3.5 | 199.6 KiB |
| C2 + story/word kits | 32,674 B | – | – | 166.9 KiB | +6.9 | – |

\*All three still call `PZ.shell.init`, so part of core's shell module may have to stay. The "replace" column is optimistic for all three alike.

C2's code is dense one-liners. Stripping comments still leaves A and B about 20 KiB larger, so the gap is real. It is not just commentary. The gap is **structural**: A carries a FLIP layout engine and B a dialog and press-motion system on top of core.

### 3.3 Idle cost (6 s idle, then 5 s measured)

Coverage:
- A: 2 worlds; B: 2 worlds; C2: 4 worlds.
- Each at 390 and 1240, light and dark, in play and after the win.
- 32 runs in all (`play-*.json`).

| | Running animations | rAF callbacks | Timeouts | Intervals | Style recalcs per 5 s | `filter` animated | Infinite |
|---|---|---|---|---|---|---|---|
| A | 0 | 0 | 0 | 10 (core timer) | 35 in play at 390, 5 at 1240, 0 after the win | none | `pz-set` loading line on `#pz-app:empty` only; not running after boot |
| B | 0 | 0 | 0 | 10 | 5 in play, 0 after the win | none | none |
| C2 | 0 | 0 | 0 | 10 | 10 in play and after the win | none | none |

- **All three:** core's 500 ms interval keeps firing after the win. That is a core issue.
- **Animated properties during the solve:**
  - A: colour, background, box-shadow, clip-path, transform, opacity.
  - B: background, box-shadow, transform, opacity.
  - C2: transform and opacity only.

### 3.4 Solve moment (390 light; `solve.json`)

| | Card (full) | Card at 4× CPU | Dropped frames at 4× (worst) | Long tasks | Reduced motion | Tap at 200 ms |
|---|---|---|---|---|---|---|
| A | 954–970 ms; card glides 18 px | 997 ms | 6 (50 ms) | 0 | **32 ms**, no hold | card at 249 ms |
| B | 640–652 ms | 663 ms | 3 (67 ms) | 1 (53 ms) | 316 ms, 0 animations | **no skip** (649 ms) |
| C2 | 765–799 ms, one position | 780–813 ms | 1–2 (33 ms) | 0 | 427–432 ms, 0 animations | 215–225 ms |

Peak running animations: A 28–31, B 32–34, C2 12–30. Focus lands on the primary next action in all three.

### 3.5 Accessibility

axe-core 4.x (WCAG 2.0–2.2 A/AA) ran on the first screen, play with a hint, the menu and the win card, at 390 and 1240, light, dark and HC. C2 ran in Lantern, Marrowby and Words. Result: **0 violations for all three** (`a11y-*.json`). The text sweep hides text to sample the painted background under each text box.

| | A | B | C2 |
|---|---|---|---|
| Worst text, standard / HC | 5.11 / 8.39 | 4.94 / 4.94 | 4.58 / 7.00 |
| Real text failures | none; 11.5 px caption | aria-hidden example "4" at **2.11:1** | none (disabled labels 2.91, exempt) |
| `prefers-contrast: more` | ignored | ignored | sets `data-hc` |
| Targets under 44 px at 390 | 0 | 0 | QWERTY keys only: 32.2 × 48 |
| Smallest at 360 × 592 | cells 28.7 (title) / 38.9 (play) | segments 54 × 40 | keys 29.2 × 44 |
| Smallest at 320 × 568 | cells 24.5 / 32 | segments 34 × 40 | keys 25.2; Marrowby cells 36 |
| Win card over board, 360 / 320 | 0 / 0 | **298 / 258 px** | 0 / 0 |
| Overlap at 320 | edition line hits "PLATE I OF II"; Begin wraps to 3 lines | "Glaze"/"Mark" collide | none |
| Keyboard-only solve (`kb.json`) | pass; 2 Tabs to board | pass | pass in 3 worlds |
| Focus ring | 2 px ink chrome, 3 px cream cells | 3 px, 15–16:1 | **light mode: band button ring 1.00:1 (invisible)**; cell ring inside tile, ~1:1 outside (`focus-strip.png`) |
| Forced colours: filled vs blank | **1.29 / 1.25:1, marks vanish** | 10.1 / 11.3:1, **blank cells lose edges, hint vanishes** | 8.4–13.9:1, grid 21:1, mark, hint, blocks and ticks all show |
| Cell names | "1, shaded, row 1, column 1" | "1, glazed, …" | "2, lit, …"; "Umbrella and Mr Abara: ticked, collected" |
| Solve announcement | "Solved in 6 seconds." | none (dialog title) | "Every lantern is lit." and per-world lines |

Nothing is under 24 px anywhere, and there is no horizontal scroll at any size. Sheets: `craft-forced-colours.png`, `craft-small-phones.png`.

### 3.6 Remix safety (`craft-remix.png`, `remix2.json`)

The fill set to #FF4F9A or #FFF27A, the way an owner would do it:
- **A:** `--w-fill`.
- **B:** `--w-fill` in the light and dark blocks.
- **C2:** the world's `fill` input.

| | Digits on fill: as made / pink / lemon | Fill vs tile, light: pink / lemon | Warns? | Self-corrects? | Places to change |
|---|---|---|---|---|---|
| A Lantern | 8.96 / 5.50 / 14.67 | 4.27 / 11.37 | no | no (passes only because on-fill is dark brown). Glow, ring and bloom stay amber | 13 fill-family literals in CSS **and** JS |
| A Tidepool | 5.20 / **3.07** / **1.15** | – | no | no | same |
| B Glazework | 8.14 / **3.07** / **1.15** | **2.96 / 1.11** | no | no | 13 literals: fill/hi/lo × light and dark, HC, motif, share |
| C2 Lantern | 4.60 / 6.26 / 16.68 (dark 7.66 / 16.68) | 2.69 / 1.01 | **yes, one `console.warn` and `__qa.contrast.fails`** | **yes:** on-fill flips to ink, and filled cells get an ink ring | **1 input** |

Marks stay at 4.2–6.2:1 against the tile in all three.

### 3.7 Press feel under emulated touch (CDP touch events; `log-press.txt`, `claims.js`)

| | Cells | Buttons | Keys | `.is-down` |
|---|---|---|---|---|
| A | 0 px | 0 px (1 px with a mouse) | – | none |
| B | 0 px while held; 2.3 px spring after release | 0 px (3 px with a mouse via `:active`) | – | styles exist, never set |
| C2 | 2.67 px on **1 of 4** touches; the grid re-render strips the class | 2.0 px | 2.34 px | yes |

`:active` never fired under touch in any candidate.

### 3.8 Theme timing (`data-theme` set late; `theme.json`)

All three paint the OS scheme until `data-theme` arrives. Wrong-theme frames after first paint:

| | Theme at 50 ms | Theme at 181 ms |
|---|---|---|
| A | 0 | 5–6 frames (about 65 ms) |
| B | 0 | 0–13 frames; dark → light includes a 120 ms cell-colour transition |
| C2 | 0 | 3–4 frames (about 50 ms) |

None of them hides the board until the theme is known. B's transition makes the flip visibly animate (a bug).

### 3.9 Premium craft bar C01–C34

P = pass, ½ = partial, F = fail.

| # | A | B | C2 | Note |
|---|---|---|---|---|
| C01 poster first paint | P | P | P | |
| C02 input never blocked | P | P | P | First tap at 0.3–1.1 s fills a cell in all three |
| C03 words before play | F | ½ | ½ | 38 / 19 / 28 words; goal lines 64–72 chars |
| C04 fits the phone | P | P | ½ | C2 keys 32 px |
| C05 board dominates | P | ½ | P | 87 / 84 / 92 % |
| C06 restrained chrome | P | P | P | |
| C07 readable text | ½ | ½ | P | A 11.5 px; B example 2.11:1 |
| C08 states survive any eyes | P | P | P | Greyscale ΔE 43 / 41 / 25; shape cue in all |
| C09 keyboard and focus | P | P | ½ | C2 band ring 1:1 in light mode |
| C10 reduced motion | P | P | P | |
| C11 instant press | F | ½ | ½ | |
| C12 one motion vocabulary | P | ½ | ½ | B and C2 have a 417–420 ms release on every press |
| C13 visible causality | P | P | P | 45 / 45 / 34–90 ms per step |
| C14 numbers never jump | ½ | P | ½ | B counts up in 420 ms |
| C15 solve sequence | ½ | P | ½ | A card 960 ms, no hold under reduced motion; C2 no 100 ms hold in 3 worlds |
| C16 clean celebration | P | ½ | ½ | B no tap skip; C2 stars cross letters |
| C17 forgiving undo | P | P | P | Undo toast on restart |
| C18 teaches without reading | F | F | F | No idle demo anywhere |
| C19 hints teach | ½ | ½ | ½ | Tier 1 already names the move |
| C20 sound etiquette | F | F | F | Core default `sound: true` |
| C21 adaptive music | F | F | F | |
| C22 coherent materials | P | P | ½ | |
| C23 coherent light | P | P | ½ | C2 dynamic warmth not scanned |
| C24 real palette (OKLCH) | ½ | ½ | P | |
| C25 type discipline | F | P | ½ | 10–11 / 4–5 / 6–9 sizes |
| C26 idle costs nothing | P | P | P | Core timer interval aside |
| C27 smooth under load | ½ | ½ | P | |
| C28 continuity | P | ½ | ½ | C2 dialogs cut in hard |
| C29 no dark patterns | P | P | P | |
| C30 HC and forced colours | F | ½ | P | |
| C31 shareable result | **F** | **F** | ½ | A and B leak the answer; C2 has no replay hash |
| C32 signature moment | P | P | P | |
| C33 original | P | P | P | |
| C34 testable and light | ½ | ½ | ½ | `__qa` lacks seek, shots and metrics; all ≤ 300 KB |
| **Counts P / ½ / F** | **19 / 7 / 8** | **18 / 12 / 4** | **16 / 15 / 3** | |

Must-row fails:
- A: C03, C11, C18, C20, C25.
- B: C18, C20.
- C2: C18, C20.

C18 and C20 are core-level or world-level, so they fail for all three alike.

## 4. C2 "C → C2" claims

| # | Claim | Status | Evidence |
|---|---|---|---|
| 1 | Four different solve moments | VERIFIED | End states differ: lit lanterns and string, Prussian print, morning band with lamps out, stars and constellation (`end-c2.png`); cards at 765–799 ms |
| 2 | Light never leaks letters | VERIFIED | `wrongFill()`: "19 of 19 letters", meter 0.920, 0 animations, 0 stars, no win. Check → "1 letter needs another look.", 1 cell marked |
| 3 | 0 idle animations | VERIFIED | 0 running, 0 rAF in 16 runs. A core 500 ms interval remains |
| 4 | No `filter`, no keyframes | VERIFIED | Static: 0 `@keyframes`, 0 `filter`. Runtime: transform and opacity only |
| 5 | Shell 29,243 B raw, 10.8 KiB gzip | VERIFIED | 29,247 B (12,757 CSS + 16,490 JS); gzip 11,072 B. §14's per-block 12,784 + 16,522 do not add up to 29,243. Projected core is still 3.5 KiB over the gate |
| 6 | Page 284.1 KiB, gzip 96.9 | VERIFIED | 290,905 B; gzip -9 is 99,202 B |
| 7 | Board survives forced colours | VERIFIED | Light and dark: grid 21:1, fills inverted, mark, hint and blocks all visible; clicks play |
| 8 | High contrast option and `prefers-contrast` | VERIFIED | `data-hc` set under `contrast: more`; smallest text 7.00:1 |
| 9 | Worst text 4.58:1 | VERIFIED | 4.58–4.62 measured; only disabled labels are lower |
| 10 | Hint is a solid 4 px ring | VERIFIED | 4 px solid with full and reduced motion, 0 animations |
| 11 | Card at 780–800 ms; a tap skips; reduced 440 ms | VERIFIED | 765–799 ms; at 4× CPU 780–813 ms; tap at 200 ms → card at 215–225 ms; reduced 427–432 ms, 0 animations |
| 12 | Card does not glide | VERIFIED | 1 position per run |
| 13 | Card never covers the board | VERIFIED | 0 px overlap at 390×844, 360×592 and 320×568, all worlds; 1240 uses a side panel |
| 14 | Board does not move on hint | VERIFIED | 0.0 px (A moves 11.6 px) |
| 15 | Share is the light curve only | VERIFIED | "▂▂▄▄▄▄▅▆▇█ 0:02 / no hints" |
| 16 | 1:1 crop keeps the title | VERIFIED | Title x 333–867, inside the 285–915 crop |
| 17 | Pointer press on cells, keys and buttons | **PARTIAL** | Buttons 2.0 px and keys 2.34 px under touch. Cells 2.67 px on only 1 of 4 touches: a later grid refresh strips `.is-down` (bug) |
| 18 | Three-state legibility; "9 numbers" when fresh | VERIFIED | Screenshots; greyscale ΔE 25–30 |
| 19 | Remix cannot make digits unreadable | VERIFIED | Pink 6.26/7.66, lemon 16.68; fill/tile 2.69 and 1.01 → ink ring plus one warning |
| 20 | Small phones | VERIFIED | Lantern 45.2 px at 320 and 360×592; Marrowby 36/44 px; Words 44.2 px; no horizontal scroll. Keys 25.2 / 29.2 / 32.2 px wide as admitted |

## 5. Deal-breakers

**A Folio**
- **The share text encodes the daily solution** on a clean solve. Its ◐ cells are exactly 0, 4, 9, 10, 11, 17, 18, which is the solution. This breaks a platform rule. It is a fixable choice.
- **Forced colours erase fills and marks** (1.29:1). This is a bug: the unlayered `.print .pz-cell{border:1px}` beats core's forced-colours `border-width:6px`.
- **The core block would reach 189 KiB**, 29 KiB over the gate. This is structural.

**B Case & Inlay**
- **The share grid and the ticket "print" encode the solution** on a clean solve. The ticket even says "It never shows the answer". The print is B's souvenir concept, so this is close to structural.
- **The core block would reach 185 KiB.** This is structural.
- **A recolour silently breaks digits** (3.07 and 1.15). This is structural: hand-set colour pairs with no derivation.

**C2:** none that blocks.
- Before ship, the core still has to lose 3.5 KiB (or the kits must stay out of core).
- The light-mode band focus ring must be fixed (one rule).

## 6. Grafts (at most 6)

1. **From B:** figures that count up on the result card (420 ms, tabular). They meet C14 cheaply.
2. **From A:** a 120 ms held breath before any light event. It fixes C2's C15 gap in Lantern, Fern and Words.
3. **From A:** the title-to-play FLIP and the page-turn crossfade for dialogs. C2's dialogs cut in hard (C28).
4. **From A:** the Contents-page menu with key "page numbers". It is more discoverable than an icon-only menu.
5. **From B:** the instant 3 px key travel, but driven by pointer events. Then C2's `.is-down` has to survive core's grid re-render; core should preserve the class.
6. **From A:** the shipped `qa/contrast-check.js`, which re-reads the CSS and fails on any regression, as a CI gate. Pair it with C2's in-page warning.

## 7. Every bug or confusion I hit

[S] = structural, [B] = bug any language would fix in integration.

**A**
- [S] Share grid = solution. [S] Shell size. [S] Fill colour hard-coded in 13 places; a recolour leaves the amber glow, ring and bloom.
- [S] Small phones: cells 24.5 px on the title page at 320; the edition line overlaps "PLATE I OF II"; Begin wraps to 3 lines. The two-page spread costs height.
- [B] Forced colours erase fills and marks. [B] Board moves 11.6 px on hint. [B] Reduced motion: `at()` zeroes every timer, so the 300 ms hold is lost (card at 32 ms).
- [B] Card at 954–970 ms with an 18 px glide. [B] No press under touch. [B] 11.5 px caption. [B] HC ignores `prefers-contrast`. [B] 35 idle style recalcs per 5 s at 390 (cheap, unexplained).

**B**
- [S] Share grid and print = solution, while the caption says otherwise. [S] Shell size. [S] Hand-set colour pairs: a recolour fails silently.
- [S] The ticket drawer covers the board on phones (88 / 298 / 258 px).
- [B] A tap does not skip. [B] `.is-down` styled but never set. [B] Forced colours lose blank-cell edges and the hint. [B] "Glaze"/"Mark" collide at 320. [B] Example "4" at 2.11:1. [B] Late theme animates cell colours. [B] One 53 ms long task at 4× CPU.
- Unverified: my sampler saw the card at its final top for one rAF before the drawer started. It is probably not painted.

**C2**
- [S] QWERTY keys 25–32 px wide (admitted). [S] Shell JS is dense one-liners, harder for a later Claude to edit; worlds are the per-game edit surface.
- [B] Light-mode focus ring invisible on band controls; weak outer contrast on cell rings. [B] `.is-down` lost on 3 of 4 cell touches. [B] No 100 ms hold in 3 worlds. [B] Wide Awake's stars cross letters. [B] Dialogs cut in hard. [B] §14's block sizes do not sum to its total.

**Core (all three, not scored against anyone):** the 500 ms timer runs after the win; `sound: true` is the default; `__qa` has no seek, shots or metrics; the OS theme paints before `data-theme` arrives.

**Harness note.** My first `setHC` awaited `__showcase.settings()` (it returns the dialog promise) and hung. Fixed and re-run.

## 8. Method and scripts

- **Tools.** Playwright 1.63 Chromium. `file://` URLs, DPR 1 for measurement and DPR 2 for sheets. `data-theme` set at init and after load. Touch emulation at 360–390 (CDP touch events for press), a mouse at 1240.
- **Real input.** Moves are real taps, clicks and keys on solution cells, derived once through each page's own QA hook.
- **Idle and solve:** CDP `Performance.getMetrics` deltas; an init script counts rAF, timeouts and intervals; a long-task observer; `Emulation.setCPUThrottlingRate` 4×.
- **Scripts** in `/tmp/claude-0/s/745098434361/scratchpad/jury2-craft-engineering/`:
  - `split.py`: shell split and projections.
  - `play.js`, `solve.js`: idle cost and solve timing.
  - `a11y.js` + `contrast.js`: axe, text sweep, targets, live regions.
  - `kb.js`, `focusshot.js`, `focus2.js`: keyboard and focus.
  - `fc.js`, `small.js`, `remix2.js`, `remix-tide.js`, `press.js`, `claims.js`, `theme.js`, `share.js`, `thumb.js`: one check each.
  - `sheet.py`: contact sheets.
- **Raw results:** `play-*.json`, `solve.json`, `a11y-*.json`, `fc.json`, `small.json`, `remix2.json`, `kb.json`, `theme.json`.
- **Contact sheets:**
  - `/home/user/puzzle/research/design-system/jury-2/craft-forced-colours.png`
  - `/home/user/puzzle/research/design-system/jury-2/craft-remix.png`
  - `/home/user/puzzle/research/design-system/jury-2/craft-small-phones.png`
