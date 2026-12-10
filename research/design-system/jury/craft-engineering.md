# Jury: craft, accessibility and engineering

Lens: a senior design engineer and accessibility specialist. I judged each direction by what the showcase actually does in Chromium (Playwright, file://), not by what its DESIGN.md claims. Every number below comes from a script listed in section 10. I did not read the other jurors' files.

**Verdict.** The winner is **B "Case & Inlay"** with **96** weighted points. The runner-up is **A "Folio"** with **93**. **C "Light as material"** scores **84**.

B is the only direction with no accessibility blocker in my measurements. It is also the cheapest to build into core. A is close behind: it has the best gallery card and story frame, but it fails forced colours and pays a board-size cost for its plate mat on small phones. C has the most beautiful solve moment, but it is the most expensive house style to ship 50 times. It runs 13–24 infinite animations while idle, has the slowest solve, a 75 KiB shell, and a board that disappears in forced colours.

---

## 1. Scores

Criteria 5, 8 and 9 count double. Scale 1–10.

| # | Criterion | A Folio | B Case & Inlay | C Light |
|---|---|---|---|---|
| 1 | First impression on a phone in 3 s | **7**: calm, premium type and a dark plate. Cells are 53 px at 390, and there is a large empty band between the plate and the edition line. | **7**: compact and crisp, cells 60 px, board 84% of width. The light mode reads a little clinical (white tiles on grey). | **8**: the board dominates (92% of width, 64 px cells) on a lit sky. The most striking first screen. |
| 2 | Gallery thumbnail pull at card size (first frame, 380 px card) | **8**: a big serif title beside a dark plate with a gold ribbon. Strongest card in light and dark. | **6**: in light mode the card is mostly white tiles and grey case, with no world colour until play. Dark is better. | **7**: dark board on a pale or night sky with the title. The lit "hero" state never shows, because the first frame is the start position. |
| 3 | Distinctiveness / ownability | **7**: plate, colophon, blind stamp and pencil record are ownable, though it sits in the editorial puzzle-site genre. | **6**: tactile keys and case are familiar app language. The inlay worlds (kiln glaze, seedling tray) carry identity. | **8**: light as the material plus the daybreak sweep is a signature no one else owns. |
| 4 | Range across 50+ games | **8**: the book frame suits word, story-rich deduction, logic and picture plates, with a contents page for collections. | **7**: the case suits logic, sliding and pieces. Story-rich games are less natural. | **6**: every world must be "a light". Word and story games strain it, and the sky is always present. |
| 5 | Puzzle-first clarity (x2) | **6**: the mat cuts cells to 53 px at 390 and 32 px at 320×568. 35 words above the fold, goal line 101 characters. | **8**: big board (cells 60 at 390, 46 at 320), 20 words above the fold, and a progress readout ("5 of 9 stamps right"). | **8**: largest board (0.92 of width, cells 64). 30 words above the fold. Peripheral motes and flicker compete a little. |
| 6 | Feel | **7**: tap-to-skip solve (card at 353 ms when tapped), pencil write and stamp press. Button press is 1 px; card at 979 ms. | **8**: keys travel 3 px, numbers count up, ticket prints, card at 660 ms, smoothest under 4x CPU (max frame 66.7 ms). | **7**: glides, flame flicker and daybreak are lovely. The card arrives at 1219 ms with no skip, and the press is only a scale of .96. |
| 7 | Story hosting (story card, hook, chapter end, journal, skip story) | **8**: none is demonstrated, but contents, colophon, drop-cap prose and the pencil record line are a ready-made story frame. | **5**: only a hook of 12 words or fewer and a solve line on the ticket. No obvious home for a journal or chapter end. | **6**: goal line and win line of 60 characters or fewer. The sky can carry chapter "dawns"; no story surface is shown. |
| 8 | Accessibility (x2) | **7**: axe 0 when settled, minimum text contrast 5.11:1, full keyboard play. **Forced colours: filled cells invisible.** Sideways scroll and 32 px cells at 320. Smallest text 11.5 px. | **9**: axe 0, minimum text contrast 5.83:1, hit areas 44–48 px, filled tiles survive forced colours, contrast setting, no animations under reduce. Only defect: mode labels collide at 320. | **6**: axe 0 when settled, and sky text holds at least 6.2:1 at every light level. But the **forced-colours board vanishes**, there is no contrast setting, and 13 px text measures 4.45:1. |
| 9 | Engineering cost: shell size, performance, remix safety (x2) | **7**: shell 54.1 KiB raw (15.7 gzip), 0 idle frames. Solve at 4x CPU: 1.22 s of main-thread work and a 150 ms worst frame. 19 hex tokens per world; on-fill set by hand. | **8**: shell 46.8 KiB (13.6 gzip), 0 idle frames. Solve at 4x: 0.64 s of work, 66.7 ms worst frame. On-fill set by hand: a pink remix drops digits to 3.07:1. | **4**: shell 75.5 KiB (19.9 gzip). About 300 frames per 5 s while idle. Solve at 4x: 1.92 s of work and 597 ms of style recalculation. Animates `filter` on cells, which the platform guidance forbids. Lit fills are hard-coded oklch, which `audit()` cannot read. |
| 10 | Longevity (fresh on the 30th game) | **8**: restrained editorial language ages well, and each new plate is a new print. | **7**: the same case every day may feel samey, but inlays and materials rotate. | **6**: the daybreak and drifting motes risk becoming wallpaper by game 30. |
| | **Raw total (/100)** | **73** | **71** | **66** |
| | **Weighted total (/130)** | **93** | **96** | **84** |

---

## 2. Key measurements

### 2.1 Shell size: the CSS and JS that would move into core

These figures exclude demo-only code (showcase bar, specimen, world switch), the game, and world-specific rules. The classifier is `sizes.js` and the compact estimate is `minest.js`.

| | CSS shell | JS shell | **Total raw** | gzip | comments stripped | compact estimate (minified CSS + dense JS) | per-world CSS (avg) | showcase only | game wiring |
|---|---|---|---|---|---|---|---|---|---|
| A | 36.1 KiB (gz 9.3) | 18.1 (gz 6.6) | **54.1 KiB** | 15.7 | 48.0 | **~44 KiB** (279 CSS rules) | 2.9 | 2.7 | 13.8 (+0.9 shell words in CONFIG) |
| B | 30.5 (gz 7.6) | 16.2 (gz 6.2) | **46.8 KiB** | 13.6 | 44.3 | **~40 KiB** (216 rules) | 3.9 | 4.9 | 15.0 |
| C | 51.2 (gz 11.4) | 24.3 (gz 8.8) | **75.5 KiB** | 19.9 | 69.0 | **~62 KiB** (364 rules) | 5.7 | 3.5 | 11.1 |

Whole showcase file: A 271.1 KiB (gzip 89.6), B 269.5 (89.7), C 294.8 (94.2). All three are over the 256 KiB warning line. C is 5 KiB from the 300 KiB page limit.

Core v0.1 measured with `node core/build.js --check`: bundle 181,556 B (177.3 KiB), over the 160 KiB budget. Dropping comments, indentation and blank lines (`coremin.js`) takes the core sources from 176.5 to **138.4 KiB** (−22%, gzip 66.3 to 52.7) with no dependency.

### 2.2 Token surface and remix safety (`tokens.js`, `remix.js`)

| | shell custom properties | `--pz-*` re-pointed | world tokens per world | world rule blocks | keyframes | colour notation |
|---|---|---|---|---|---|---|
| A | 76 | 25 | 19 `--w-*` | 15 | 7 | 67 hex, 0 oklch |
| B | 81 | 14 | 21–24 `--w-*` | 13 | 1 | 121 hex |
| C | 106 | 30 | 8 tokens + literal colours | 37 | 17 | 123 oklch, 0 hex |

In all three, `CONFIG.theme` hue (the documented remix knob, check #53) is effectively dead: the chrome is neutral and world colours live in CSS. In all three, the colour of digits on a filled cell (on-fill) is set by hand. A naive "make it pink / lemon" remix changes only the main fill colour:

| | digit on fill: base / pink / lemon (needs 4.5) | fill vs empty cell: base / pink / lemon (needs 3) | what breaks |
|---|---|---|---|
| A | 8.96 / 5.50 / 14.67 | 6.95 / 4.27 / 11.37 | Dark ink on fill survives light remixes. By arithmetic it fails dark ones: ink #1a1b1f on navy #1e3a8a is about 1.6:1. |
| B | 8.14 / **3.07** / **1.15** (dark mode base 4.94) | 7.85 / **2.96** / **1.11** | White digits on fill fail every light remix. |
| C | n/a: the lit fill is a literal radial gradient (`[data-world=lantern] .pz-cell.is-filled`, line 738), so token remixes never reach the board | n/a | Safe by accident, but a reskin means editing about 8 literal stops. `audit()` is hex-only and cannot check them. |

The remix is safe by construction in none of the three. The fix belongs in core (section 9).

### 2.3 Idle cost (`perf.js`, 5 s windows, Chrome DevTools Protocol metrics plus trace)

| | running animations | rAF / timers | frames drawn in 5 s | paints in 5 s (play) |
|---|---|---|---|---|
| A | 0 | 0 / 0 | 0 on the first screen; 5 in play (clock tick) | 11 |
| B | 0 | 0 / 0 | 0 first screen; 5 in play | 11 |
| C | **13 at 390 (14 in play); 23–24 at 1240** (`lx-mote` ×12–22, `lx-breathe`, `lx-flicker`) | 0 / 0 | **~300 (continuous 60 fps compositing)** | 24 |

C's loops stop under `prefers-reduced-motion` (0 running, checked with `rmidle.js`) and on a hidden tab. They never stop for a visible, idle page. That fails C26 and the spirit of #46.

### 2.4 Solve moment (`perf.js`: 4 s window from the click on the last cell)

| | result card | focus after win | animations peak / created | main-thread work 1x / 4x CPU | style recalculation 4x | layout 4x | worst frame 4x | frames >50 ms at 4x | still running after | reduced motion: card / animations | tap at 300 ms skips? |
|---|---|---|---|---|---|---|---|---|---|---|---|
| A | 979 ms | "Random puzzle" (primary) | 29 / 37 | 0.257 s / 1.22 s | 130 ms | **499 ms** | **150 ms** | 4 | 0 | **33 ms** (no hold) / 2 | **yes, card at 353 ms** |
| B | **660 ms** | "Next puzzle" | 34 / 38 | 0.220 s / **0.64 s** | 117 ms | 77 ms | **66.7 ms** | 1 | 0 | 317 ms / 0 | no (653 ms) |
| C | **1219 ms** | "Next puzzle" | 72 / 76 | 0.463 s / **1.92 s** | **597 ms** | 341 ms | 133 ms | 1 | **16** | 374 ms / 23 | no (1203 ms) |

At 1240 px and 1x CPU, C's p95 frame time is 33.4 ms (dropped frames); A and B stay at 16.7. All three ripple outward from the last cell at **54.5 / 60.8 / 55 ms per step of distance** (`motion2.js`), so they already agree on C13.

### 2.5 Accessibility sweep (`scan.js`, `axeclean.js`, `keys.js`, `states.js`, `fc.js`, `quick.js`, `lxsweep.js`)

| | A | B | C |
|---|---|---|---|
| axe-core 4.14.1 (WCAG 2.0–2.2 A/AA), settled (4.5–6 s), 16 runs each (light/dark × 390/1240 × first/mid/card/page) | **0 violations** | **0** | **0** |
| axe during transitions (fast scan) | 3 hits on the solved page (labels mid fade-in) | 0 | 1–4 hits per state (C's 480–2430 ms fades are still running) |
| Pixel text contrast, worst (light / dark), all states | 5.11 / 5.82 | 5.83 / 7.33 | **4.45–4.49** ("· a new puzzle every day", 13 px, light first screen) / ≥7.3 |
| Text over C's sky, 11-step sweep of the light level `--lx` from 0 to 1 | n/a | n/a | worst 6.2 (light) / 7.28 (dark): passes |
| Targets <44 px (390 and 1240) | 0 | 0 (real hit areas are the inputs, 44–48 px tall; the labels are 38–42) | 0 |
| Cells at 320×568 / 360×640 / 390 / 1240 | **32** / 47 / 53 / 84 | 46 / 54 / 60 / 102 | 49 / 58 / 64 / 82 |
| Horizontal scroll, 320–1240 | **+7 px at 320**: `.impress { width: max(100%, 330px) }` (line 268) | none; mode labels "Glaze"/"Mark" overlap at 320 | none |
| Board fully in view, 320–1240 (6 sizes) | yes | yes | yes |
| Keyboard-only solve (Tab to grid, arrows, Enter) | yes, 7 presses | yes | yes |
| Focus ring | 2–3 px solid, ≥11:1 against the surface it sits on | 3 px solid, ≥10:1 | 3 px solid, ≥11.9:1 |
| Live announcements per move | "1, shaded, row 1, column 1" | "glazed" | "lantern lit" |
| Escape closes; focus returns | yes | yes | yes |
| Filled vs empty, min OKLab ΔE ×100: colour / grey / protan / deutan / tritan | 52 / 49 / 47 / 54 / 52 | 35 / 31 / 37 / 35 / 33 (dark) | 51 / 49 / 47 / 52 / 48 |
| Conflict cue without colour | dashed ring + underlined digit + corner flag | dashed ring + underline + corner flag | ring + underline + corner flag |
| **Forced colours** (Chromium emulation) | **fail: filled cells compute identically to empty ones** (1 px border, black). A's unlayered CSS overrides core's `@layer pz` rule `.pz-cell.is-filled{border-width:6px}`. | **pass**: filled = `forced-color-adjust:none; background:CanvasText` | **fail: no cell borders, lit cells transparent, the board disappears** |
| High-contrast setting / `prefers-contrast: more` | setting yes / hook no | setting yes / hook no | no / no |
| Reduced motion: running animations idle | 0 | 0 | 0 |
| First tap 120 ms into the entrance | honoured | honoured | honoured |
| Smallest text / distinct sizes in play | **11.5 px** ("Plate I") / **9** sizes, 3 families | 14 px / 5 | 13 px / 4 |
| Pinch-zoom | not blocked | not blocked | not blocked |

### 2.6 Theme timing (`theme.js`)

The host sets `data-theme` on `<html>` 50, 181 or 600 ms late, with the system scheme opposite. Measured against a reference load: **0.00% pixel difference** for A and B in both directions, and 0.00–0.01% for C. A live flip from light to dark during play settles within one frame (by 50 ms) in all three, with 0 colour transitions left running and 0 page errors. All three inherit v0.1's MutationObserver + matchMedia handling, which works; keep it unchanged.

---

## 3. Craft bar C01–C34

P = pass, Pa = partial, F = fail, n/t = not tested.

| ID | Check | A Folio | B Case & Inlay | C Light |
|---|---|---|---|---|
| C01 | First paint is a composed poster | P: title and board at ready + 250 ms (earliest frame not captured) | P | P (text rises over 480–600 ms) |
| C02 | Input never blocked | P: tap at +120 ms honoured | P | P |
| C03 | ≤25 words; goal ≤45 characters | **F**: 35 words; goal 101 characters | Pa: 20 words; goal 64 characters | Pa: 30 words; goal 74 characters |
| C04 | Fits the phone | Pa: fine at 390; at 320: 7 px sideways scroll and 32 px cells | P: 0 overflow 320–1240; hit areas 44–48 | P |
| C05 | Board dominates (≥85% of width at 390) | P: 0.87; largest object at 1240 | Pa: 0.84 | P: 0.92 |
| C06 | Restrained chrome | P (inspected) | P | P (sky tinted by the world) |
| C07 | Readable text, nothing under 12 px | Pa: ≥5.11:1, but 11.5 px caption | P: ≥5.83:1, min 14 px | Pa: 4.45:1 on 13 px `.lx-by` |
| C08 | States survive any eyes | P*: filled/empty ΔE ≥47 in grey and CVD; marks by glyph | P*: ΔE ≥31 (dark) | P*: ΔE ≥47 |
| C09 | Keyboard and focus | P | P | P |
| C10 | Reduced motion designed | P (0 loops; but the solve hold collapses to 33 ms) | P (0 animations, card 317 ms) | P (decor stops, 150 ms fades) |
| C11 | Instant press ≥2 px | Pa: 1 px | P: 3 px key travel | Pa: scale .96 |
| C12 | One motion vocabulary | P: 9 tokens | Pa: about 12 tokens, 550 ms drawer | Pa: 14 tokens, 480 ms dialogs, 1.6–2.4 s phase fades |
| C13 | Visible causality, 30–70 ms per cell | P: 54.5 ms/step | P: 60.8 | P: 55 |
| C14 | Numbers never jump | Pa: static numbers | P: count-up | Pa |
| C15 | Solve sequence: hold, card at 600–900 ms, focus | Pa: card 979 ms; 33 ms under reduce | P: 660 ms, focus "Next puzzle" | **F**: 1219 ms |
| C16 | Clean celebration ≤1.5 s, tap skips | P: skip gives the card at 353 ms | Pa: no skip | **F**: no skip; 16–26 animations still running |
| C17 | Forgiving undo | P: Undo chip 10 s | P | Pa: restart asks to confirm, no Undo chip |
| C18 | Teaches without reading | Pa: help diagram, no idle demo | Pa | Pa |
| C19 | Hints teach | n/t | n/t | n/t |
| C20 | Sound off by default | **F**: core default `sound:true` | **F**: same; DESIGN.md says off | **F** |
| C21 | Adaptive music | F | F | F |
| C22 | Coherent materials | Pa: one paper; plates vary | P: glaze and seedling, with their own sounds | P: light per world, with its own sounds |
| C23 | Coherent light | P (static) | P (static) | P: 11-step `--lx` sweep ≥6.2:1 (digits not swept) |
| C24 | Real palette as OKLCH | Pa: hex | Pa: hex | P: OKLCH |
| C25 | Type discipline (≤6 sizes) | **F**: 9 sizes, 3 families | P: 5 | P: 4 |
| C26 | Idle costs nothing | P | P | **F**: 13–24 loops, ~60 fps |
| C27 | Smooth under load | Pa: 4x, worst 150 ms, 4 frames >50 ms | P: 4x, worst 66.7 ms, p95 16.7 | **F**: p95 33.4 ms at 1240 1x |
| C28 | Continuity, 150–250 ms | Pa: 280 ms sheet | Pa: 550 ms drawer | Pa: 480 ms |
| C29 | No dark patterns | P | Pa: "Day streak" on the result | Pa: "Streak" |
| C30 | High contrast and forced colours | Pa: setting yes; forced colours hide fills | Pa: setting + forced colours pass; no `prefers-contrast` hook | **F**: no setting; board vanishes |
| C31 | Shareable result + hash replay | Pa: copy line; core hash router; replay not verified | Pa | Pa |
| C32 | Signature moment | P: plate impression and stamp | P: kiln firing and ticket | P: daybreak |
| C33 | Original | P | P | P |
| C34 | Testable and light (≤300 KB, `__qa`) | P: 271.1 KiB | P: 269.5 KiB | Pa: 294.8 KiB, 5 KiB from the limit |
| | **Totals P / Pa / F / n/t** | **17 / 12 / 4 / 1** | **21 / 10 / 2 / 1** | **15 / 11 / 7 / 1** |

\* C08 asks for a fill difference between every pair of states. The marked state has the same fill as empty in A and B (3.4 in C) and is told apart only by its glyph (dot or ring). Filled vs empty passes with a wide margin in all three.

Note on C20 vs check #44: the craft bar says sound is off by default, while the 68-check bar says sound is on at 70%. All three ship core's `sound:true`. Core v0.2 has to settle this once.

---

## 4. Winner and runner-up

**Winner: B "Case & Inlay" (96).** Case & Inlay is the only direction with no accessibility blocker in my measurements. Settled axe runs show 0 violations, text never drops below 5.83:1, every hit area is 44–48 px, keyboard play solves end to end, and filled tiles stay visible in forced colours. It also costs the least: a 46.8 KiB shell (13.6 gzip), zero idle frames, a 660 ms card, and 0.64 s of main-thread work at 4x CPU. That is half of A's and a third of C's. Its parts are game-agnostic components a later Claude can reskin with world tokens: keys that travel 3 px, a readout that counts up, a ticket that prints. Its gaps (story, thumbnail colour, derived on-fill) need additions, not a rebuild. C's gaps are structural.

**Runner-up: A "Folio" (93).** Folio is a close second. It has the strongest gallery card, the best home for stories (contents, colophon, prose), and the only skippable solve. It loses on puzzle-first sizing: the plate mat shrinks cells to 53 px at 390 and 32 px at 320, with a 7 px sideways scroll. It also hides filled cells in forced colours and costs about twice B's main-thread work on the solve at 4x CPU (1.22 s vs 0.64 s).

---

## 5. Deal-breakers

- **C, as the house style:**
  - Infinite decorative animation on a visible idle page: 13–24 loops and about 300 frames per 5 s. Multiplied across 50+ games, that is a battery tax on every player who has not set reduced motion.
  - `filter: brightness()` keyframes on every lit cell (daybreak, conflict flick), against the platform rule "never animate filtered or blended elements".
  - A 75.5 KiB shell that would put core v0.2 near 190 KiB.
  - Forced colours erase the board.

  Any one of these is fixable. Together they mean rebuilding C's engine, not grafting onto it.
- **Any direction as-is:** none of the three shells fits core's 160 KiB budget without the build collapse and a slimmed shell (section 9). Shipping any shell verbatim breaks the budget.
- **A until fixed:** the forced-colours fill loss makes the game unplayable in Windows High Contrast. The fix is one rule in core (section 9), but it must land before A-derived work ships.
- No deal-breaker for B. Its defects are local: 320 px label collision, sound default, `Math.random` jitter, the dock dialog not repositioning on resize, and the on-fill remix.

## 6. Five ideas to graft from A and C into B

1. **A's skippable solve with a held beat.** A tap or key during the solve jumps to the end state (card at 353 ms vs a 979 ms natural run). Put it in `feel.js` for every game, and keep the 100 ms hold under reduced motion, which A itself drops (33 ms).
2. **A's story surfaces as B's story kit.** Contents page, colophon "Solved." card with the pencil record line, and drop-cap prose. In the case they become a lid card (story card ≤60 words + Skip story), a chapter-end ticket, and a journal drawer of printed tickets. This lifts B's weakest score (story hosting, 5).
3. **C's single progress-light variable.** One `--lx` from 0 to 1, set per move and static between moves, that warms the world ground as the solve progresses. It gives progress feedback without text and holds contrast across its whole range (worst 6.2:1). Take the variable and the 55 ms/step ripple, not the infinite motes or the filter keyframes.
4. **C's OKLCH authoring plus A's contrast guard.** Author world tokens in OKLCH (C24), teach core `audit()` to parse `oklch()`, and promote A's `qa/contrast-check.js` idea (a token-pair guard that exits non-zero) into core QA. Every remix is then checked: on-fill vs fill, fill vs tile, ink vs tile, focus vs both neighbours.
5. **A's editorial wide layout for the gallery frame.** At 1200×630 A's first frame (large display title beside the board) had the strongest pull at card size. B's wide layout should set the display title large beside the case and show world colour on the frame and ground at the start position, because the auto-screenshot never sees a solved board.

## 7. B's three biggest weaknesses and their fixes

1. **Story hosting is thin (5/10).** B has a hook of 12 words or fewer and a ticket line, but no story card, chapter end, journal or skip. *Fix:* graft 2 above as shell components: a lid card (≤60 words, Skip story, focus to Begin), a chapter-end ticket variant, and a journal drawer. Budget about 3 KiB of CSS + JS.
2. **Weak gallery pull in light mode (6/10).** The first frame is white tiles on grey, and world colour arrives only after play. *Fix:* colour at rest:
   - glaze-blue grout and frame, a kiln-warm ground, and the motif printed on clue plates;
   - a display title at least 56 px beside the case at ≥1000 px width.

   Check the result at a 380 px card in light and dark (`thumbs.js`).
3. **The remix is not safe by construction.** On-fill is a hand-set hex: a pink fill drops digits to 3.07:1, lemon to 1.15:1. Each world has 21–24 hex tokens, and `CONFIG.theme` hue does nothing. *Fix:* let `theme.js` derive `--w-fill-hi/-lo`, `--w-on-fill` (dark ink or white, whichever reaches ≥4.5:1, otherwise shift the fill's lightness) and the focus and share colours from about 5 inputs. `audit()` warns when a pair fails.

   Smaller fixes to bundle with this:
   - add tap-skip to the solve;
   - seed the sound jitter from `PZ.rng` instead of `Math.random` (check #9);
   - make the default match C20 / #44;
   - switch the mode segment to icon + short label below 340 px;
   - reposition dock dialogs on `resize` and `visualViewport` changes.

## 8. Shell size per direction (summary)

| | raw | gzip | comments stripped | compact estimate |
|---|---|---|---|---|
| A | 54.1 KiB | 15.7 | 48.0 | ~44 |
| B | 46.8 KiB | 13.6 | 44.3 | ~40 |
| C | 75.5 KiB | 19.9 | 69.0 | ~62 |

## 9. Integration plan for core v0.2 (B as the base)

**theme.js**
- Keep v0.1 mode detection (MutationObserver on `data-theme` + matchMedia). It measured 0% difference with late themes in all three directions.
- Replace the hue/seed `palette()` chrome generator with B's fixed neutral case tokens (light, dark, contrast) and a world contract of about 5 inputs: `fill`, `frame`, `tile`, `ink`, `motif`. Derive the rest in OKLCH at boot:
  - `fill-hi/-lo`;
  - `on-fill`, chosen by contrast;
  - `plate`, `focus`, `share-1/-2`;
  - `bad-on`.
- `CONFIG.theme.world = {fill, frame, tile, ink, motif}` replaces "5 hex per mode" for #53.
- `audit()` learns `oklch()` and checks the derived pairs: on-fill/fill ≥4.5, fill/tile ≥3, ink/tile ≥4.5, focus ≥3 against tile and frame. Results go to `__qa.metrics`.
- Map `prefers-contrast: more` to `data-pz-colors=contrast`.
- Write the forced-colours rules inside `@layer pz` with `!important`. Layered important declarations beat unlayered game CSS, which closes the failure mode that broke A and C:
  ```css
  @media (forced-colors: active) {
    .pz-cell { border: 1px solid CanvasText !important; }
    .pz-cell.is-filled { forced-color-adjust: none; background: CanvasText !important; color: Canvas !important; }
    .pz-cell.is-bad { outline: 3px dashed CanvasText !important; }
  }
  ```

**shell.js**
- Replace the v0.1 shell CSS string (5,662 B, lines 96–136) with B's case shell, slimmed to a **≤28 KiB budget** (from ~40 compact):
  - derive dark and contrast variants instead of duplicating blocks;
  - keep world rules in the game (about 3.9 KiB per world);
  - drop showcase-only code (4.9 KiB, already excluded).
- Components:
  - case/stage;
  - keys with 3 px travel (undo, redo, hint, menu);
  - readout (clock + progress line);
  - segmented mode switch (icon-only below 340 px);
  - sheets: menu, help with diagram, settings. They reposition on resize.
- Result ticket: stats with count-up, the print SVG, Copy result, focus to Next.
- Undo chip (10 s, already in v0.1).
- The story kit from A: lid card, chapter-end ticket, journal drawer.
- Keep v0.1's dialog and focus management and trim unused icons (`PATHS`, 657 B).

**feel.js**
- Delete confetti `burst`/`celebrate` (2,618 B) and `feel.win` (1,074 B).
- Add `feel.solve({ last, cells, card })`:
  1. lock input;
  2. hold 120 ms, also under reduced motion;
  3. ripple from the last cell at 55 ms per step of Chebyshev distance (all three already converged on 55–61);
  4. count-up ≤600 ms, with rAF only while counting;
  5. card at 600–700 ms, focus on the primary action;
  6. any tap or key skips to the end.
- Under reduced motion: 150 ms fades, card ≤350 ms. Never animate `filter`.
- Per-world sound tables keyed by material, with jitter from `PZ.rng`.

**state.js / input.js / rng.js / config.js:** unchanged. The early tap is honoured in all three directions. Streak display stays opt-in (C29).

**build.js:** add the dependency-free collapse (drop comment-only lines, indentation and blank lines). Measured on v0.1: 176.5 to 138.4 KiB.

**Deleted from v0.1 in total:** shell CSS string, confetti and `feel.win`, the hue-based chrome parts of `palette()`/`finish()`, and unused icons. That is about 11 KiB raw, about 9 KiB after collapse.

**Estimated size after integration:**

| Path | Size |
|---|---|
| v0.1 collapsed − deletions | 138.4 − ~9 = **~129.5 KiB** |
| + B shell at its 28 KiB budget | **~157.5 KiB** (inside 160, over the 150 warning) |
| + B shell unslimmed (~40) | ~169.5 (over) |
| + A shell (~44) | ~173.5 |
| + C shell (~62) | ~191.5 |

There is upside I did not measure: B's shell JS (16.2 KiB) re-implements menu, help, settings and result builders that v0.1's `shell.js` (37.1 KiB) already contains. Merging them rather than stacking them should save another 3–6 KiB and bring the core under the 150 KiB warning line. With a core of about 157 KiB plus a game part of ≤140 KiB, a page lands near 297 KiB, so the 28 KiB shell budget is a hard constraint, not a nice-to-have.

## 10. Method, scripts and caveats

All scripts live in `/tmp/claude-0/s/745098434361/scratchpad/jury-craft/`. Outputs (JSON, text, PNG) are in `/tmp/claude-0/s/745098434361/scratchpad/jury-craft/out/`. The scratchpad can be cleared, so copy anything you want to keep.

| Script | Purpose |
|---|---|
| `/tmp/claude-0/s/745098434361/scratchpad/jury-craft/lib.js` | Shared helpers: open with a late `data-theme`, begin, real-pointer play, dialogs, contrast |
| `/tmp/claude-0/s/745098434361/scratchpad/jury-craft/blocks.js`, `/tmp/claude-0/s/745098434361/scratchpad/jury-craft/demoblocks.js` | Script and style block sizes |
| `/tmp/claude-0/s/745098434361/scratchpad/jury-craft/sizes.js`, `/tmp/claude-0/s/745098434361/scratchpad/jury-craft/minest.js`, `/tmp/claude-0/s/745098434361/scratchpad/jury-craft/coremin.js` | Shell classification, raw/gzip/stripped/compact sizes, core collapse estimate |
| `/tmp/claude-0/s/745098434361/scratchpad/jury-craft/tokens.js` | Token surface counts |
| `/tmp/claude-0/s/745098434361/scratchpad/jury-craft/scan.js` | axe + targets + pixel text contrast, 2 schemes × 2 widths × 7 states, with screenshots |
| `/tmp/claude-0/s/745098434361/scratchpad/jury-craft/axeclean.js`, `/tmp/claude-0/s/745098434361/scratchpad/jury-craft/axec.js`, `/tmp/claude-0/s/745098434361/scratchpad/jury-craft/transit.js` | Settled axe runs; proof that the fast-scan hits were transitions |
| `/tmp/claude-0/s/745098434361/scratchpad/jury-craft/perf.js` | Idle (rAF/timer counters, running animations, CDP metrics, trace) and solve at 1x/4x CPU, reduced motion, tap-skip |
| `/tmp/claude-0/s/745098434361/scratchpad/jury-craft/rmidle.js` | Running animations under reduced motion |
| `/tmp/claude-0/s/745098434361/scratchpad/jury-craft/motion2.js` | Solve ripple ms/step; sheet durations |
| `/tmp/claude-0/s/745098434361/scratchpad/jury-craft/theme.js` | Late `data-theme` at 50/181/600 ms vs reference (pixelmatch); live flip |
| `/tmp/claude-0/s/745098434361/scratchpad/jury-craft/keys.js` | Tab order, focus-ring contrast, keyboard-only solve, focus after win, Escape, live-region log |
| `/tmp/claude-0/s/745098434361/scratchpad/jury-craft/states.js`, `/tmp/claude-0/s/745098434361/scratchpad/jury-craft/fc.js`, `/tmp/claude-0/s/745098434361/scratchpad/jury-craft/crop.js` | State ΔE in colour, grey and CVD (Machado 2009); forced-colours screenshots and computed styles |
| `/tmp/claude-0/s/745098434361/scratchpad/jury-craft/remix.js` | Naive main-colour remix (pink #FF4F9A, lemon #FFF27A) |
| `/tmp/claude-0/s/745098434361/scratchpad/jury-craft/lxsweep.js` | C text over the sky across `--lx` from 0 to 1 |
| `/tmp/claude-0/s/745098434361/scratchpad/jury-craft/quick.js`, `/tmp/claude-0/s/745098434361/scratchpad/jury-craft/a320.js`, `/tmp/claude-0/s/745098434361/scratchpad/jury-craft/pencil.js`, `/tmp/claude-0/s/745098434361/scratchpad/jury-craft/words.js` | Widths 320–1240, fonts, B hit areas, early tap, A overflow cause, A pencil line, words above the fold, board share |
| `/tmp/claude-0/s/745098434361/scratchpad/jury-craft/thumbs.js`, `/tmp/claude-0/s/745098434361/scratchpad/jury-craft/sheet.js`, `/tmp/claude-0/s/745098434361/scratchpad/jury-craft/sheet2.js` | First-frame thumbnails at 1200×630 and 380 px cards; contact sheets |

**Caveats**
- 4x CPU throttling stands in for a mid-range phone; no real device was used.
- Forced colours is Chromium emulation.
- Idle windows are 5 s.
- The remix test is deliberately naive: it changes only the main colour.
- The fast scan caught fades mid-flight. I report only the settled axe results (0/0/0), but C's long fades (480–2430 ms) are themselves a C12/C28 cost.
- A's truncated pencil line in one screenshot was the 760 ms write animation mid-way, not a defect.
- C19 (hint tiers) was not tested.
- Story hosting is judged from components and DESIGN.md, because no showcase demonstrates a story card, chapter end, journal or Skip story.
