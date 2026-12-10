# Design-language jury: combined verdict

_Three blind judges, 2026-12-10. Full reports: `brand.md`, `player-story.md` and `craft-engineering.md` in this folder. Each judge scored the same 10 criteria from 1 to 10 and doubled the weight of the criteria closest to their lens._

## Scores

| Judge (doubled criteria) | A Folio | B Case & Inlay | C Light as material | Winner |
|---|---|---|---|---|
| Brand & first impression (1, 2, 3, 4, 10), of 150 | **113** (75.3%) | 102 (68.0%) | 97 (64.7%) | A |
| Player & story (4, 5, 6, 7), of 140 | 99 (70.7%) | **102** (72.9%) | 83 (59.3%) | B |
| Craft, a11y & engineering (5, 8, 9), of 130 | 93 (71.5%) | **96** (73.8%) | 84 (64.6%) | B |
| **Mean of weighted percentages** | **72.5%** | **71.6%** | 62.9% | A ≈ B |
| Raw total, 3 × 100 | 219 | 215 | 192 | |

A and B are effectively tied. B wins 2 of 3 judges. C is third for every judge, and two judges name it a deal-breaker as the house style.

## Why C is out as the house style

- **One ending for 50 games.** Every game would end in the same dawn.
- **Light gives answers away.** Lighting up on correct entries leaks answers in word games.
- **Cost:**
  - 13 to 24 infinite idle animations;
  - `filter` is animated on board cells;
  - the shell is 75.5 KiB;
  - the board vanishes in forced colours;
  - the page is already 294.8 KiB with only a toy game.

What survives from C is its single progress-light variable, kept **inside the board frame only**, with no idle loops.

## What each judge agrees on

The best house style is a **merge**: B's tactile, accessible, light engineering, plus A's editorial voice for story and for the gallery.

- **From B (base):**
  - the real press (cells sink and keys travel 3 px with a spring release);
  - three-way state legibility (motif, ring, dashed edge);
  - the board never moves when a hint appears;
  - the result card at about 650 ms;
  - the smallest shell (46.8 KiB raw, 13.6 KiB gzip);
  - the craft bar at 21 pass, 10 partial, 2 fail;
  - no accessibility blocker;
  - keycaps that suit word games.
- **From A:**
  - the serif "voice" face for story text, logbook lines and the journal;
  - the Contents pattern for the menu and "Story so far";
  - the colophon page as chapter end and journal;
  - the wide first frame, with a big title beside a board that already shows the world's colour. This fixes B's pale gallery card in light mode;
  - a tap that skips the solve sequence.
- **From C:**
  - the progress light inside the board;
  - OKLCH colour tokens;
  - the light-curve share image, which replaces B's print because B's print spoils the answer on a clean solve.

## Fixes owed whatever is chosen (from the judges' bugs)

- **Share card:** the share card or grid must never encode the solution (A and B both do on a clean solve).
- **Remix safety:** core derives on-fill digit colours and highlights from about 5 world inputs, and warns when a pair fails. Today a pink or lemon fill drops digits to 3.07:1 or 1.15:1.
- **Forced colours:** make core's rule win inside its layer. A's board is unplayable in Windows High Contrast.
- **Press:** set the `.is-down` class from pointer events. `:active` alone never fired under emulated touch.
- **Small phones:** at 360×592, B scrolls 39 px and labels overlap; A's cells are 39 px, under the 44 px minimum.
- **Win card on phones:** it must not cover the board. Use a compact card with the solved board above it.

## Core v0.2 size path (craft judge)

- Stripping comments and indentation takes core v0.1 from 176.5 to 138.4 KiB.
- B's shell must come in at about 28 KiB to land core near 157 KiB, under the 160 KiB budget.
- The integration plan is in `craft-engineering.md`.

## Thumbnail question still open

- **What our evidence says:** the emulator refuses multi-file pages to signed-out viewers, so a designed `thumb.png` would cost anonymous play.
- **The counter-signal:** Brightloom, a multi-file page, is public in Explore.
- **Until the owner checks a public multi-file page signed out,** the start position is the thumbnail (check 64). The merged style must therefore look like a poster in its first frame, in light and dark.

## Recommendation to the owner

**B as the base, with A's editorial story surfaces and first frame, and C's light inside the board only.**

The owner has the final say.
