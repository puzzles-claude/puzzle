# Design-language jury 2: combined verdict

_Three blind judges, 2026-12-10. Full reports are in this folder: `brand.md`, `player-story.md` and `craft-engineering.md`. The judges did not read `jury/` (the first jury) or each other's reports. Each judge scored the same 10 criteria from 1 to 10 and doubled the weight of the criteria closest to their lens. C2 is the revised "Light as material", built after the first jury on the owner's request: every world gets its own light moment._

## Scores

| Judge (doubled criteria) | A Folio | B Case & Inlay | C2 Light | Winner |
|---|---|---|---|---|
| Brand & first impression (1, 2, 3, 4, 10), of 150 | 90 (60.0%) | 80 (53.3%) | **115** (76.7%) | C2 |
| Player & story (4, 5, 6, 7), of 140 | 85 (60.7%) | 80 (57.1%) | **107** (76.4%) | C2 |
| Craft, a11y & engineering (5, 8, 9), of 130 | 76 (58.5%) | 80 (61.5%) | **101** (77.7%) | C2 |
| **Mean of weighted percentages** | 59.7% | 57.3% | **76.9%** | **C2** |
| Raw total, 3 × 100 | 183 | 175 | **230** | |

**C2 wins unanimously.** No judge found a structural deal-breaker in it.

Jury 1 scored A 72.5%, B 71.6% and C 62.9%. Jury 2 used new judges and looked harder at the share leak, forced colours, core size and story hosting, so A and B score lower here. The ranking between A and B is not the point. C2 now leads on every lens.

## C2's claims, checked by three judges

C2's DESIGN.md §1 lists 20 claims under "C → C2".
- **No claim was found false by any judge.**
- **Craft judge:** 19 verified and 1 partial. The partial is the cell press: a grid re-render drops `.is-down`.
- **Brand judge:** 15 verified and 5 partial. Some partials are items the judge did not re-measure.
- **Player judge:** 14 verified and 4 partial.

Key checks:
- **No correctness leak in the word world.** Two judges checked it letter by letter. With one wrong letter the meter reads "19 of 19 letters" with no glow, and a pixel diff shows only the typed letter. Correctness appears only after Check.
- **Four distinct solve moments:** lanterns light in the player's own order, a cyanotype develops, Marrowby's lamps go out at morning, and stars come out over the crossword. They are distinct and fit each world.
- **Stillness:** 0 running animations and 0 frame callbacks at idle and after the win. No `filter` and no keyframes anywhere.
- **Win card:** appears 765–803 ms after the last move, or about 435 ms under reduced motion. A tap skips to it in 8–19 ms. It never covers the board.
- **Share text:** spoiler-safe, a light curve with no grid. In A and B, the share grid on a clean solve is the solution.
- **Shell size and recolour:** 29,247 B raw (10.8 KiB gzip), with a projected core of 163.5 KiB, against A 189.0 and B 185.3. A recolour is 1 input in C2 against 13 values in A and B.
- **Accessibility:** forced colours are playable. The worst text contrast is 4.58:1. axe-core finds 0 violations, and a keyboard-only solve passes.

## Fixes owed in integration (all three judges)

**C2's own:**
1. **Core block size.** Core must lose about 3.5 KiB to pass the 160 KiB gate with C2's shell, or 6.9 KiB with its story and word kits.
2. **Press.** `.is-down` must survive core's grid re-render.
3. **Crossword direction.** The first tap on a cell that belongs to both an across and a down word flips the direction. Fix: keep the current direction unless the cell has only one.
4. **Focus ring.** In light mode the focus ring on the band's buttons is invisible (1:1). One rule fixes it.
5. **Small phones.**
   - The keyboard keys are 30–32 px wide.
   - Marrowby's cells are 36 px at 320 px.
   - At 360×592, a story card covers 65 px of the grid.
6. **Result card.** It has no entry motion. Add a short entry: opacity plus an 8 px rise, about 150 ms, in one place.
7. **Missing beat.** Marrowby never shows the fifth owner's card; the beat appears only in the journal.
8. **Screen reader.** It says "1 of 9 numbers right" on a fresh board. It must count 0.
9. **Dark-mode highlight.** Wide Awake's dark word highlight is a muddy olive.
10. **Page budget.** The showcase is 284–291 KiB of 300. Real games must budget their game part carefully.

**Shared by all three directions:**
- No idle demo (C18).
- Core turns sound on by default (C20). It should be off until the player turns it on, or follow the platform's convention.
- Core's 500 ms timer keeps running after the win.
- Story cards that open on load cannot take focus in the viewer. Show the opening story inline in the first frame, not as a modal.

## Grafts into C2, agreed across lenses (at most 8)

1. **A quieter first frame** (brand, and A's discipline). At load, show the title, a hook of 12 words or fewer, and the board. Fold the meter, the mode switch and How it works into the first tap. This cuts the 65–139 words on the gallery card.
2. **A's editorial voice for story surfaces** (all three judges):
   - a Contents-page menu with key "page numbers";
   - a colophon record line;
   - drop caps;
   - plate or chapter naming ("Plate I of II"), so that a series reads as a book.
3. **B's keycap travel and skirt** for C2's QWERTY and tool buttons, driven by pointer events (brand and craft).
4. **B's worked example in How to play:** a small recessed tile showing what a clue counts (player).
5. **A held breath of 120 ms before any light event** (A, craft).
6. **Motion:**
   - a short entry for the result card (from items 6 above);
   - A's crossfade for dialogs in place of hard cuts;
   - result-card figures that count up over 420 ms in tabular figures (B, craft).
7. **A's `qa/contrast-check.js`** as a CI gate, alongside C2's in-page contrast warning (craft).
8. **Designed-card discipline for the start position.** Nothing important at the edges of the 1:1 crop (brand).

## Recommendation to the owner

**Adopt C2 as the @puzzle house style, with the grafts above.**

The owner chose this route ("Gözden geçirilmiş C … sonra jüri yeniden değerlendirir"). The second jury confirms it unanimously, and every judge's lens puts C2 first by 20 or more points.

The owner has the final say.
