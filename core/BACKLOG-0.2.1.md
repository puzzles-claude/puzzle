# Core 0.2.1 backlog

These are issues the three game builds and their round-1 critics found in core 0.2.0. Each game works around them on
its own page, and those workarounds are marked `CORE-WORKAROUND`.

Fix these in one core pass after the games' round-2 fixes land, then rebuild all three pages on the new core.

**Status (2026-12-11):** items 1–19 are fixed in core 0.2.1 (last column); item 20 stays open. `CHANGES-0.2.1.md` lists every
change and `MIGRATION-0.2.1.md` the page edits.

| # | Module | Symptom | Found by | Page workaround | 0.2.1 |
|---|---|---|---|---|---|
| 1 | input (keyboard kit) | The on-screen keys commit on release. Two overlapping thumbs typed 0 of 20 letters, a small slide typed 0 of 1, and a first tap on the grid's bottom row typed a stray letter. | Crossing playtester (★38, ★41) | yes (Crossing) | **Done.** `PZ.words.keyboard({down: true})` commits on pointerdown (the click after it is dropped); keys ease over .12 s |
| 2 | feel.solve | The card delay is capped at 800 ms, but briefs ask for 860–900 ms. Allow a `cardAt` option (it should still be skippable by a tap). | Crossing and Marrowby builds | yes (both) | **Done.** `cardAt` is capped at 1200 ms (`MOTION.cardMax`), still skippable |
| 3 | feel | `.is-out` CSS only exists when fx, idle or shake is used, and a douse without it shows nothing. Ship it with the light events. | Marrowby build | yes | **Done.** `.is-out{opacity:0}` ships with the light events |
| 4 | input (clue bar) | Clue changes are not announced to screen readers. | Crossing build | yes (announces itself) | **Done.** `PZ.words.cluebar({live: true})` announces each clue, silent while the bar is hidden |
| 5 | pz-story | `after.max` is not checked, so "Leave a line" had no cap. | Marrowby build | yes (90 chars) | **Done.** `after.max` must be 1–90 (an error above 90) |
| 6 | pz-story | The journal drops `sign`. | Marrowby build | yes | **Done.** `journal()` items carry `sign` |
| 7 | pz-story | Short mode never opens the sealed beat, so pages cannot get `sign`. | Marrowby build | yes (`PZ.story.open` in every mode) | **Done.** short mode opens the sealed ending; `short-end` carries its `sign` and the ending goes into Story so far |
| 8 | pz-story | The "Story so far" count includes the Reveal ending, so a finished shift shows "7 of 8". | Marrowby story editor | to do (round 1) | **Done.** the count matches the journal (a solved and a revealed ending count once) |
| 9 | shell | The toolbar is not in a landmark (axe "region"). | Marrowby build | yes (`role=region`) | **Done.** meter, caption, toolbar and controls sit in `.pz-play` (`role=region`, `text.shell.panel`); the footer stays outside; `.pz-side` is `complementary` |
| 10 | shell | In forced colours the cursor outline is forced on over the poster. | Crossing build | no | **Done.** in forced colours the cursor ring shows only while the grid has focus (`input.browser.js` test) |
| 11 | shell | At 390 px the toolbar wraps and Help sits alone on a second row. | core 0.2.0 tests | no | **Done.** toolbar buttons pad 9 px, so five fit at 390 px |
| 12 | shell / config | The template's "Copy for Claude" error-box code is not in core, so pages that do not copy the template have no button (★23). | Marrowby compliance | to do (round 1) | **Done.** core draws Copy for Claude (`text.config.claude`, `copied`, `select`, `ask`); a page's own copy stands down |
| 13 | shell / input / save / story | Core's own words (Undo, Hint, Settings, Copy result, "row N, column N", …) are hard to override from `CONFIG.text`, so translations leave about 30 English words (★53). | Marrowby compliance | to do (round 1) | **Done.** one text map, `CONFIG.text.<section>` for config, save, input, feel, shell, story, words, codes (API.md §2.10); `text.browser.js` fails on any English that bypasses it |
| 14 | QA (template, emu harness) | `__qa.resizes` is not recorded. | Marrowby art director | — | **Done.** `__qa.resizes` records up to 20 `[ms, width, height]` |
| 15 | shell | The story-end status line shows the ending text instead of "Solved in m:ss". | core 0.2.0 tests | — | **Done.** an ending is said; the status line keeps the game's own line |
| 16 | theme | Template cells are 40.4 px at 320×568. | core 0.2.0 tests | — | **Done.** the grid's width counts its gaps, so cells reach `--pz-fit` |
| 17 | input / shell | The current-cell ring is dashed, the same shape as "wrong after Check" and conflict marks. Make it solid (or a distinct shape). | Lantern and Marrowby art directors | yes (both) | **Done.** the ring is solid and shows only while the grid has focus |
| 18 | theme | In High contrast (light) the glow colour equals the band colour, so glow-coloured rings on the band vanish (1:1). | Marrowby art director r2 | to do | **Done.** HC light glow is solved apart from the band; the audit checks glow on band and cell at 3:1 |
| 19 | shell | The kicker is 13 px, which adds a size to every page's type scale; How to play's "Controls" h3 is 18.72 px (UA default). Fold both into the scale. | Marrowby art director r2 | to do | **Done.** kicker 12 px; How to play's h3 is 1em |
| 20 | platform | At a 1200×630 window inside the viewer chrome, the frame is 582 px tall. If the gallery captures the thumbnail inside the chrome, the poster must be designed for 1200×582. Find out how the gallery captures. | Marrowby art director r2 | — | **Open** (not core; skipped in 0.2.1) |

## Already fixed in the QA harness (skill scripts, not core)

- The board check now picks `[data-pz-board]`, then `[role=grid]`, then `.pz-stage` (it used to pick the first in
  document order).
- Smoke and burst understand letter-entry games, where a tap selects and a typed letter is the move.
- `qa-steps-win.js` accepts `[r,c]`, `[selector, taps]`, `{sel, taps, key}` and `{key}` moves.

## Later reviews, folded into 0.2.1

| Found by | Symptom | 0.2.1 |
|---|---|---|
| Lantern core notes | Sheet and side column switched on a media query, the layout on a container query (they disagreed at 1180 px with a scrollbar) | **Done.** all on `@media (min-width:1180px)` |
| Lantern | The result sheet ignored the board | **Done.** on phones it takes the room under the board |
| Lantern | `cellLabel` said "given" twice | **Done** |
| Lantern | Undo's status overwrote the game's status from the same tick | **Done.** `PZ.input.echo` |
| Lantern | The cell label overwrote a polite win line | **Done.** (echo) |
| Lantern | `demo` cleared 50 ms after the last animation | **Done.** `demo(…, {hold})` |
| Lantern | Dark primary button 1.01:1 | **Done.** `primary` on `surface` solved to 3:1 |
| Crossing | Card h2 font; light-mode curve a solid slab; stat roll-up showed the final value for one frame; `.is-bad` triangle bottom-right; forced-colours cursor `!important`; win step `/copy/i` missed "Share" | **Done** |
| Marrowby | `sign` only in sealed endings; `Y.chapter` took no words; the syntax box showed a second ReferenceError; the 800 ms Enter guard | **Done** |
| Coordinator | Drop cap read as "Atap"; `theme.hue` accepted silently; dark focus ring tied to the glow; forced-colours primary button edge | **Done** (`theme.dark.focus` also sets `sel-ring`; a `hue` that is not read is a note) |
| Crossing r3 | The win sheet scrolled the band's top line out of view (23 px at 390×592) | **Done.** the sheet fits under the stage without a scroll when there is 150 px; else the band scrolls only as far as needed |

## For 0.2.2

| Module | Symptom | Why not in 0.2.1 |
|---|---|---|
| shell | The Copy result button's label ("Copied") is hidden under 480 px, so phones never see it (Lantern keeps a tick) | about 115 B; the core block is at its cap |
| config / QA (C34) | `__qa` has no seek, shots or metrics hooks | about 250–400 B; declined for the budget |
| shell | Without `PZ.theme` (a test-only module set) the page follows the OS scheme but not the platform's `data-theme` | 0.2.0's rule fought PZ.theme's own `color-scheme`; no page ships without theme |
| platform | Item 20 above | not core |
| shell | `setStatus()` writes into a status that a `toast()` has hidden, so new words (a hint, a clash sentence) stay unseen until the toast ends. New words should end the toast (Lantern round 3, playtester fix 1: `say()` workaround, +153 B) | found after 0.2.1 |
| story | A story card opened without a note (Lantern's tutorial cards) has no accessible description, so its opening line is never spoken (Lantern round 3, story editor S16: `aria-describedby` workaround, +107 B) | found after 0.2.1 |
| shell | 0.2.1's phone result-sheet fit (room under the board, ≥ 150 px) caps Marrowby's sheet at about 300–330 px and hides its Leave a line and figures; the page overrides `max-height` with `!important` (game.css:81). Let a page opt out or set a floor | found in the 0.2.1 migration |
| shell | The same sheet fit also needed an `!important` card height in Crossing Notes (two of three pages override it), and the win scroll then stops part-way on short phones and cuts the header 19–38 px (Crossing: page-side finish-the-scroll workaround, about 80 B). The win scroll should take the header fully out of view or not scroll at all | found in the 0.2.1 migration |
| input / shell | After a toast or an earlier status, a game's hint sentence can be swallowed: the status line goes blank, or keeps an old line, when the bulb acts (Crossing round 4, playtester fix 4; page workaround: `giveHint()` writes its own sentence, +34 B). Check `echo`'s "anything said in that task" rule against status writes | found in round 4 |
| input | The toolbar Undo and Redo buttons say nothing to a screen reader, while Ctrl+Z on the board says "Undone": core speaks a button's result only when it is text (Marrowby round 4, compliance; page workaround +101 B) | found in round 4 |
| input | In forced colours the cursor ring and the hint ring look the same where the focused cell is also the hint cell (Marrowby) | found in the 0.2.1 migration |
| shell | On short phones the sticky result-card buttons can cut the stat labels; a fade above the action row would help (Lantern round 3, art director fix 6; check against 0.2.1's sheet fit first) | found after 0.2.1 |
