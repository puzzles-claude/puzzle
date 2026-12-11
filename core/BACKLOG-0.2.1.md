# Core 0.2.1 backlog

These are issues the three game builds and their round-1 critics found in core 0.2.0. Each game works around them on
its own page, and those workarounds are marked `CORE-WORKAROUND`.

Fix these in one core pass after the games' round-2 fixes land, then rebuild all three pages on the new core.

| # | Module | Symptom | Found by | Page workaround |
|---|---|---|---|---|
| 1 | input (keyboard kit) | The on-screen keys commit on release. Two overlapping thumbs typed 0 of 20 letters, a small slide typed 0 of 1, and a first tap on the grid's bottom row typed a stray letter. | Crossing playtester (★38, ★41) | yes (Crossing) |
| 2 | feel.solve | The card delay is capped at 800 ms, but briefs ask for 860–900 ms. Allow a `cardAt` option (it should still be skippable by a tap). | Crossing and Marrowby builds | yes (both) |
| 3 | feel | `.is-out` CSS only exists when fx, idle or shake is used, and a douse without it shows nothing. Ship it with the light events. | Marrowby build | yes |
| 4 | input (clue bar) | Clue changes are not announced to screen readers. | Crossing build | yes (announces itself) |
| 5 | pz-story | `after.max` is not checked, so "Leave a line" had no cap. | Marrowby build | yes (90 chars) |
| 6 | pz-story | The journal drops `sign`. | Marrowby build | yes |
| 7 | pz-story | Short mode never opens the sealed beat, so pages cannot get `sign`. | Marrowby build | yes (`PZ.story.open` in every mode) |
| 8 | pz-story | The "Story so far" count includes the Reveal ending, so a finished shift shows "7 of 8". | Marrowby story editor | to do (round 1) |
| 9 | shell | The toolbar is not in a landmark (axe "region"). | Marrowby build | yes (`role=region`) |
| 10 | shell | In forced colours the cursor outline is forced on over the poster. | Crossing build | no |
| 11 | shell | At 390 px the toolbar wraps and Help sits alone on a second row. | core 0.2.0 tests | no |
| 12 | shell / config | The template's "Copy for Claude" error-box code is not in core, so pages that do not copy the template have no button (★23). | Marrowby compliance | to do (round 1) |
| 13 | shell / input / save / story | Core's own words (Undo, Hint, Settings, Copy result, "row N, column N", …) are hard to override from `CONFIG.text`, so translations leave about 30 English words (★53). | Marrowby compliance | to do (round 1) |
| 14 | QA (template, emu harness) | `__qa.resizes` is not recorded. | Marrowby art director | — |
| 15 | shell | The story-end status line shows the ending text instead of "Solved in m:ss". | core 0.2.0 tests | — |
| 16 | theme | Template cells are 40.4 px at 320×568. | core 0.2.0 tests | — |
| 17 | input / shell | The current-cell ring is dashed, the same shape as "wrong after Check" and conflict marks. Make it solid (or a distinct shape). | Lantern and Marrowby art directors | yes (both) |
| 18 | theme | In High contrast (light) the glow colour equals the band colour, so glow-coloured rings on the band vanish (1:1). | Marrowby art director r2 | to do |
| 19 | shell | The kicker is 13 px, which adds a size to every page's type scale; How to play's "Controls" h3 is 18.72 px (UA default). Fold both into the scale. | Marrowby art director r2 | to do |
| 20 | platform | At a 1200×630 window inside the viewer chrome, the frame is 582 px tall. If the gallery captures the thumbnail inside the chrome, the poster must be designed for 1200×582. Find out how the gallery captures. | Marrowby art director r2 | — |

## Already fixed in the QA harness (skill scripts, not core)

- The board check now picks `[data-pz-board]`, then `[role=grid]`, then `.pz-stage` (it used to pick the first in
  document order).
- Smoke and burst understand letter-entry games, where a tap selects and a typed letter is the move.
- `qa-steps-win.js` accepts `[r,c]`, `[selector, taps]`, `{sel, taps, key}` and `{key}` moves.
