# Jury 2, lens "player-story" (puzzle player + narrative-game editor)

## 1. Verdict

**Winner: C2 "Light as material", 107 / 140. Runner-up: A "Folio", 85 / 140. Third: B "Case & Inlay", 80 / 140.**

C2 is the only candidate whose solve moment is a story beat, whose share text does not give the answer away, and that already hosts a story game and a crossword. Its bugs are integration-level. A has the best editorial voice but no story machinery. B has the crispest board but the least room for story, and its ticket covers the board.

Fairness note: C2 had one revision round, A and B had none. I scored potential and cost. For every bug I say whether any language would fix it in integration, or whether it is structural.

## 2. Scores

Criteria 4, 5, 6 and 7 count twice (weighted max 140).

| # | Criterion | Weight | A Folio | B Case & Inlay | C2 Light |
|---|---|---|---|---|---|
| 1 | First impression on a phone in 3 s | 1 | 7 | 7 | 8 |
| 2 | Gallery thumbnail pull | 1 | 7 | 6 | 8 |
| 3 | Distinctiveness, ownability | 1 | 6 | 6 | 7 |
| 4 | Range across 50+ games | **2** | 6 | 5 | 8 |
| 5 | Puzzle-first clarity | **2** | 6 | 7 | 7 |
| 6 | Feel: input, solve moment, motion | **2** | 6 | 6 | 8 |
| 7 | Story hosting | **2** | 6 | 4 | 8 |
| 8 | Accessibility | 1 | 6 | 6 | 8 |
| 9 | Engineering cost, remix safety | 1 | 6 | 6 | 7 |
| 10 | Longevity at the 30th game | 1 | 5 | 5 | 7 |
| | **Raw / 100** | | **61** | **58** | **76** |
| | **Weighted / 140** | | **85** | **80** | **107** |

## 3. Evidence

Shots are in `/tmp/claude-0/s/745098434361/scratchpad/jury2-player-story/shots/` (below: `shots/`). Contact sheets: `jury-2/player-win-sequences.png`, `jury-2/player-story-surfaces.png`, `jury-2/player-small-phone.png`.

| # | A Folio | B Case & Inlay | C2 Light |
|---|---|---|---|
| 1 | Calm book title page; at 360×592 the title page shows a 28.7 px preview board (`first-A-360x592-light.png`). | Clear app: board, hook, one big button; cells 54 px at 360×592 (`first-B-360x592-light.png`). | Strongest at a glance: big title on a coloured band, board overlaps it; 45.2 px cells at 360×592; toolbar wraps to 2 rows at 360 (`first-C2-*`). |
| 2 | Plate reads well; 1:1 crop cuts the title (`tmp-thumbs.png`). | Reads as app UI; low greyscale contrast at 380 px. | Title reads at 380 px; 1:1 crop keeps the title whole. |
| 3 | Bookish serif is ownable but close to "editorial template". | Inlay keys are distinct but generic in a gallery row. | Light as a material plus per-world grounds. Not Claude-UI-like. |
| 4 | One square plate; colophon slot. No region tints, no keyboard, no scene area. | One board style; region tints not in tokens; rule "a world may not add celebration". | Four worlds on one shell: count, picture, story grid, crossword. Five light events compose new moments. |
| 5 | "2 of 9 numbers are true" before any move; board moves 11.6–17 px when a hint appears (`hint-A-*`). | Three-state coding is the clearest; hint ring 0 px. But the ticket covers the board after a win. | 0 px on hint, card under board. Wide Awake first tap flips the direction; Marrowby confirms each tick. |
| 6 | Wave, stamp, pencil: pleasant, but the card comes at 965 ms, board moves twice, no touch press, reduced-motion card at 30 ms with no hold. | Seat, glint, ripple, ticket rise; card at 650 ms, settles at 1,145 ms; tap does not skip; no touch press (`.is-down` never set). | Four distinct, earned moments; card 770–803 ms; tap skips in ~8 ms; touch press 2.67 px; 0 rAF idle. Card enters as a hard cut. |
| 7 | Best serif prose (Newsreader 17/24.65, 8.39:1), Contents as a book TOC, colophon. No beats, journal or skip. | Figtree hook of 12 words and one solve line on the ticket. No serif, journal or story cards. | Full kit: hook, logbook, owner cards, Skip story with undo, journal, chapter-end card. 4 modal cards in a 5-tick game; last owner card is dropped. |
| 8 | Forced colours: shaded tiles look like blank tiles (`fc-A-*`). | Forced colours: empty tile edges vanish (`fc-B-*`). | Forced colours: grid, fills and hint ring all visible; high-contrast mode works (≥ 6.99:1 sampled). |
| 9 | 277,622 B raw. Swapping the share format is easy. | 275,944 B. Ticket "print" is built on the change map, which equals the answer. | 290,905 B (4 worlds, 15.9 KiB under budget). Remix warnings fire (pink 2.69, lemon 1.01). |
| 10 | Plates and colophons will feel the same by game 30. | Same ticket and drawer every game. | Light events recombine per world; the risk is the "sky changes" trope wearing thin. |

### 3.1 Solve moment (390×844 touch, light, real taps)

Times are ms after the last pointerup. See `jury-2/player-win-sequences.png`.

| | A Folio | B Case & Inlay | C2 Light |
|---|---|---|---|
| Card first visible | 962–966 | 646–651 | 770–803 (4 worlds) |
| Card settled | 1,176–1,179 | ~1,145 | same frame (no entry motion) |
| Card positions | 16 (slides 583 → 566) | 32 (drawer 824 → 352.5) | 1 |
| Board moves | yes: 194 → 112 px, plus a 14 px step at ~600 ms | no | no (at 360×592 the page scrolls 57–99 px, smoothly, by design) |
| Card covers board | no | **yes**: 125 px at 390, 347 px at 360×592 | no: 0 px at 390 and 360×592 |
| Tap at ~190 ms skips | yes (card ~30 ms later) | **no** (card still at 649) | yes (card ~8 ms later) |
| Reduced motion | card at 28–30 ms, board jumps, no hold | seated state, card at 314–321 ms, 0 animations | end state painted at once, card at 434–439 ms, 0 animations |
| Still a moment under reduced motion? | No: it is a cut | Yes: a held, seated board | Yes: the finished picture holds, then the card |
| Peak running animations | 29–31 | 34 | 15–27 |
| Idle (5 s, play and after win) | 0 rAF, 0 running | 0, 0 | 0, 0 (all 4 worlds) |

A small snag in C2: the result card's top edge half-covers the caption line ("Every lantern is lit.").

### 3.2 Leaks and correctness

| Check | A | B | C2 |
|---|---|---|---|
| Share text (real Copy tap) | `◐○○○◐ / ○○○○◐ / ...` = **the solution grid** | `🟩⬜⬜⬜🟩 ...` = **the solution grid** | Light curve only, e.g. `▂▂▄▄▄▄▅▆▇█ 0:03 · no hints` |
| Share/ticket image | — | "Your print" = the change map = **the solution**, captioned "It never shows the answer" | none with the grid |
| Unasked correctness | Clue status counts true numbers (rule-visible) | Same | Count worlds: same. Marrowby: each right tick auto-crosses and brings the owner; a wrong tick gets a line in voice (by design) |

**C2 Wide Awake wrong-letter test (light and dark).** I typed ARE, then ARX, in 1 Across. The meter read "3 of 19 letters" both times, `--lm-p` was 0.145 both times, and cell styles and animations were identical. A pixel diff found only the typed glyph (about 20 × 20 px). With the whole grid full and one letter wrong (EYX), the meter read "19 of 19 letters" at 0.920, with no stars and no animation. Check then said "1 letter needs another look." and marked that one cell. **No per-letter leak.** One grid-level signal remains: the caption "Every square is full, but something is off." appears unasked. Any crossword shows this by not celebrating, so I accept it.

### 3.3 C2's four light moments

| World | What happens | Earned, fits fiction? | Fresh at game 30? |
|---|---|---|---|
| Lantern Garden | Lanterns ignite in your own fill order, then the string in the band | Yes: it replays your path | Good: "your order" is personal every day |
| Fernprint | UV band sweeps, paper turns Prussian blue, fronds develop; clue digits vanish and the board becomes the print | Yes, the best one: the puzzle turns into the picture | Good, if the picture changes daily |
| Marrowby Halt | Sky to morning, five platform lamps douse, owners light down the ledger, chapter-end card | Yes: the shift ends; the title blinks out and re-inks in morning ink at 0–250 ms | Fine for a chapter end; too big for a daily |
| Wide Awake | Grid turns violet night, stars come out, a constellation draws over the words | Yes, letters stay legible | Risk: constellation lines are decoration, not tied to the words |

All four are distinct. They use one vocabulary (ignite, expose, douse, sweep, stars) in DESIGN.md §3–4. That is what makes game 30 plausible: a new world composes a new moment from those five events instead of reusing one dawn.

### 3.4 Story hosting

See `jury-2/player-story-surfaces.png`.

| Surface | A | B | C2 (Marrowby) |
|---|---|---|---|
| Hook / intro | Standfirst, Newsreader 17/24.65, 8.39:1 | Hook ≤ 12 words, Figtree 17, 15.24:1 | Italic hook on the band, 17 px, ~32 cpl, **4.61:1**. Hidden at 360×592 |
| In-play voice | none | none | Logbook in Newsreader italic 17/23.8, 15.87:1, struck words carry an SR prefix |
| Beat cards | none (colophon slot ≤ 60 words, not demoed) | none | Owner card 18/27, 48 cpl, 16.87:1, under the ledger at 390. **Covers the grid by 65 px at 360×592** |
| Skip / turn off | n/a | n/a | Skip story → toast "It stays in the journal" + Turn back on; Contents → Show story cards on/off |
| Journal | n/a | n/a | "Story so far" 18/27, 40 cpl, from Contents and from the end card |
| Solve = beat? | Colophon "Solved." + record line | One line: "The blue holds. The kiln ticks as it cools." | Yes: the chapter-end card, "For whoever comes next", with a drop cap, 46 cpl. It scrolls inside (471 vs 330 px) |

Interrupt rate: C2 shows a modal owner card after each of the first four correct ticks, each needing Continue. That is too often for a 5 × 5 puzzle. The real Marrowby confirms per full hook (item + owner + place), which would halve it. **Bug:** the fifth owner (June) never gets a card, because `arrive()` only runs while fewer than 5 are home. Her beat exists only in the journal.

### 3.5 Hosting the three real games

| Game | A Folio | B Case & Inlay | C2 Light |
|---|---|---|---|
| **Lantern Beds** (7–10 grids, 4 bed tints, 6-rung hints, two notes, hook ≤ 70 chars, share code) | Plate fits a 7–10 square grid. Notes fit the help prose. Lacks a meter and bed-tint tokens. Must drop the heat-grid share. | Inlay board fits, hint ring is good. Lacks region-tint tokens. Ticket covers the board; print leaks. | Count wiring and "ignite in fill order" are made for this. Lacks a derived 4-tint ramp. Cells fall below 44 px at 10 × 10 on 360 phones. |
| **Crossing Notes** (10×12 to 13×13, clue bar, keyboard, gift maker form, code paste, message reveal, keeper beats) | Square plate only; no clue bar or keyboard. The colophon is a good home for the gift message. | Keys make a natural keyboard; the readout can be the clue bar. No serif voice for the message; no journal. | Wide Awake already has the clue bar, QWERTY, Check on request and a leak-safe meter. Needs non-square and large grids, a maker form, the system keyboard option, and the direction fix (the real engine's `Engine.input` already handles it). |
| **Marrowby Lost Property** (3 bands × N × N hooks, logbook strikes, 6 rungs, owner cards ≤ 60 words, intro ≤ 40, window scenes, sealed async endings, journal, full/short/off, casebook) | Best editorial voice for the cards and the casebook. No scene area, one fixed solve structure, square plate. | Weakest: Figtree only, the no-celebration rule, drawers that cover the grid. | This is the demo, nearly. Needs the 3-band grid, per-hook confirmation, a window scene, a sealed async wait, short mode, and the dropped last card restored. |

### 3.6 Hints

| | A | B | C2 |
|---|---|---|---|
| Visible | 3 px solid outline + dashed clue | 4 px inset ring | 4 px solid outline (count, Marrowby); Wide Awake reveals a letter |
| Under reduced motion | yes | yes | yes |
| Board moves | **yes**: 11.6 px at 390 (status wraps); 17 px at 360×592 (board shrinks 258.7 → 235.5) | 0 px | 0 px |
| Other | | | Marrowby hint points to logbook line vi, which is off-screen at 390 |

## 4. C2 claim check (DESIGN.md §1, "C → C2")

| # | Claim | Result | Evidence |
|---|---|---|---|
| 1 | Four different solve moments | VERIFIED | Win sheet rows 3–6; §3.3 |
| 2 | Light follows letters typed, never letters right | VERIFIED | ARE vs ARX identical except the glyph; full-wrong "19 of 19", 0.920, no stars; Check marks 1 cell (§3.2). Grid-level "something is off" caption shows unasked |
| 3 | 0 running animations idle, play and win | VERIFIED | `idle.js`: 0 rAF, 0 running, 5 s, 4 worlds, 390 |
| 4 | 0 `@keyframes`, 0 `filter` | VERIFIED | CSS grep: 0 and 0, also 0 `backdrop-filter` |
| 5 | Shell 28.56 KiB | VERIFIED | 29,304 B with tags (gzip 11,107) |
| 6 | Page 284.1 KiB | VERIFIED | 290,905 B, gzip 99,057. Only 15.9 KiB under the 300 KiB budget |
| 7 | Board visible in forced colours | VERIFIED | `fc-C2-light.png`, `fc-C2-dark.png` |
| 8 | High contrast ≥ 6.98:1 | VERIFIED (estimate) | `prefers-contrast: more` sets `data-hc`; worst sampled text 6.99:1 (`hc.js`, computed styles, 3 worlds × light/dark) |
| 9 | Worst text 4.58:1 | VERIFIED (estimate) | Worst sampled 4.58:1 (Wide Awake kicker), hook 4.61:1. Text on gradients not sampled |
| 10 | Hint solid 4 px, also reduced | VERIFIED | `hint-C2-*-rm-after.png` |
| 11 | Card 780–800 ms; tap → 5–7 ms; RM 440 ms, 0 anims | VERIFIED | 770–803 ms; tap at 191–208 → card ~8 ms later; RM 434–439 ms, 0 animations |
| 12 | One placement | VERIFIED | 1 card top per run. Note: there is no entry motion at all; it is a hard cut |
| 13 | Card never covers the board, 320–1240 | PARTIAL | Result card: 0 px at 390 (card top 514–557 vs board bottom 452–490) and 360×592 (319.7 vs 305.9–311.4). But the owner card covers 65 px at 360×592, and the result card half-covers the caption line |
| 14 | 0 px on hint, 0 px through the solve | PARTIAL | Hint 0 px everywhere. The solve is 0 px at 390, but at 360×592 the page scrolls 57–99 px (smooth, intended) |
| 15 | Share never carries the board | VERIFIED | Clipboard strings in §3.2 |
| 16 | 1:1 crop keeps the title | VERIFIED | Visual check of thumbnail crops |
| 17 | Touch press 2.67–2.96 px | VERIFIED | CDP touch hold at 390: cell 207.95 → 210.62 (2.67 px), button 2 px; cleared on release |
| 18 | Fresh board says "9 numbers", not "0 of 9" | PARTIAL | The visible meter says "9 numbers". The screen-reader status says "1 of 9 numbers right" before any move |
| 19 | Remix warnings for pink and lemon | VERIFIED | `__qa.contrast`: pink 2.69, lemon 1.01 < 3, console warning |
| 20 | Small phones: board in view, floors per world | PARTIAL | 45.2 px count cells at 360×592. QWERTY keys about 31 px wide. Marrowby 36 px at 320 (their own table), below 44 |

**Summary:** 14 VERIFIED (2 by estimate), 4 PARTIAL, 0 FALSE. The headline "no correctness leak" holds per letter.

## 5. Deal-breakers

| Candidate | Deal-breaker | Kind |
|---|---|---|
| A | Share text encodes the solution grid on a clean solve (platform rule) | Integration: swap the share format |
| A | Reduced motion: card at ~30 ms, no hold (DESIGN claims 300 ms). The board jumps | Integration |
| B | Share text and the ticket "print" both encode the solution | Semi-structural: the keepsake is built on the change map |
| B | Ticket covers the board (125 px at 390, 347 px at 360×592), and a tap does not skip | Structural to the drawer-ticket idea |
| B | No room for story: Figtree only, and the rule that a world may not add celebration | Structural |
| C2 | None structural. The Wide Awake direction flip makes a crossword feel broken until fixed | Integration |

## 6. Merge grafts (max 6)

1. **A's editorial voice into C2's story kit.** Contents as a TOC with italic notes, the colophon record line, drop-cap help prose.
2. **B's worked example in How to play** (the recessed 3 × 3 tile showing what "4" counts) into every help sheet.
3. **C2's light-curve share for all.** It replaces A's and B's solution-grid share.
4. **C2's card under the board, plus band scroll-away and tap-to-skip,** as the shell win layout.
5. **A short entry for C2's result card** (opacity + 8 px rise, ~150 ms) so it is not a hard cut. Keep one placement.
6. **A's plate naming** ("Plate I of II · Lantern night") for C2 series and chapters. It gives a 30-game run a sense of a book.

## 7. Bugs and confusions hit

| # | Cand. | Bug | Kind |
|---|---|---|---|
| 1 | C2 | Wide Awake: the first tap on a new cell that has both words flips the direction (the grid moves the cursor before the tap callback, so `turn()` fires). Seen with touch and mouse | Integration |
| 2 | C2 | Marrowby: the fifth owner card is never shown; only the journal has it | Integration |
| 3 | C2 | Result card has no entry motion and half-covers the caption line | Integration |
| 4 | C2 | Owner card covers the grid bottom by 65 px at 360×592; hook hidden at 360×592 | Integration |
| 5 | C2 | Marrowby hint highlights logbook line vi, off-screen at 390 | Integration |
| 6 | C2 | Clue bar and keyboard stay after the Wide Awake solve | Integration |
| 7 | C2 | Marrowby light: title and hook vanish at 0–250 ms, then re-ink (looks like a blink) | Tuning |
| 8 | C2 | SR status "1 of 9 numbers right" on a fresh board | Integration |
| 9 | C2 | Toolbar wraps to 2 rows at 360; QWERTY keys ~31 px wide | Integration |
| 10 | A | "2 of 9 numbers are true" before any move | Integration |
| 11 | A | Board moves or shrinks when a hint appears | Integration |
| 12 | A | Board moves twice during the solve (FLIP up, then a 14 px step) | Structural-ish (plate rises into room above the sheet) |
| 13 | A | Reduced-motion card at ~30 ms | Integration |
| 14 | A | Title-page cells 28.7 px at 360×592 (preview, but they look tappable) | Integration |
| 15 | A | Forced colours: shaded = blank | Integration |
| 16 | A, B | No touch press (B has `.is-down` CSS but never sets it) | Integration |
| 17 | B | Tap does not skip the solve | Integration |
| 18 | B | Keybed snaps to "Next puzzle" at ~662 ms, before the ticket rises | Integration |
| 19 | B | Forced colours: empty tile edges vanish | Integration |
| 20 | A, B | Share = solution; B's print caption says the opposite | A integration, B semi-structural |

## 8. Method and scripts

- Playwright 1.63, Chromium, `file://`. Contexts: 390×844 touch (`hasTouch`, `isMobile`), 360×592 touch, 1240×800 mouse; light and dark via `colorScheme` + `data-theme` set at init and again after load; `reducedMotion: 'reduce'` and `contrast: 'more'` where noted. deviceScaleFactor 1 for checks; 2 for story stills.
- Every world of every candidate was solved to the end by real taps: A Lantern night and Tidepool, B Glazework and Seedling Tray, C2 Lantern Garden, Fernprint, Marrowby Halt and Wide Awake. The count puzzles were solved by a small backtracking solver from the clues on screen; Marrowby and Wide Awake used their own answers.
- Solve timing: CDP `Page.startScreencast` at 60 fps plus in-page per-rAF logs of dialog top, opacity, board rect, `document.getAnimations()` and scroll. t0 = the last pointerup. A frame at T is the last frame at or before t0 + T.
- Leak test: real key taps; compared meter text, `--lm-p`, cell styles, running animations and a pixel diff.
- Press: CDP `Input.dispatchTouchEvent` hold, then read rects.
- Idle: rAF wrapper + `getAnimations()` for 5 s.
- Share: real Copy taps, then read the clipboard.
- Not checked: emulator (not used), 1240 story layout (seen only in C2's own shot), text contrast over gradients.

Scripts are in `/tmp/claude-0/s/745098434361/scratchpad/jury2-player-story/`:

| Script | What it does |
|---|---|
| `lib.js` | Context helpers and theme setting |
| `solve.js`, `common.js`, `worlds.js` | Solver, tap helpers and per-world move lists |
| `run-solve.js` | Screencast solve runs; writes `shots/solve/<tag>/` and `result.json` |
| `batch1-3.sh` | Batches of solve runs |
| `leak.js` | Wide Awake leak test |
| `hint.js` | Hint visibility and board movement |
| `story.js` | Story surfaces |
| `clip.js` | Share text |
| `idle.js` | Idle check |
| `press2.js`, `misc.js` | Touch press and forced colours |
| `remix.js` | Remix contrast warnings |
| `firsts.js` | First frames and cell sizes |
| `hc.js` | High-contrast estimate |
| `fresh.js` | Fresh-board status text |
| `compose.py`, `panels.py`, `small.py` | Contact sheets |
