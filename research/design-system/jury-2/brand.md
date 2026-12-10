# Jury 2 · Brand lens (senior product and brand designer, and a phone visitor on Claude Explore)

## 1. Verdict

**Winner: C2 "Light as material" (115/150). Runner-up: A "Folio" (90/150). Third: B "Case & Inlay" (80/150).**

## 2. Scores

My lens doubles criteria 1, 2, 3, 4 and 10, so the weighted maximum is 150.

| # | Criterion | Weight | A Folio | B Case & Inlay | C2 Light as material |
|---|---|---|---|---|---|
| 1 | First impression on a phone in 3 s | ×2 | 7 | 6 | 8 |
| 2 | Gallery thumbnail pull (⅔ real start position, ⅓ designed card) | ×2 | 7 | 5 | 8 |
| 3 | Distinctiveness and ownability | ×2 | 4 | 5 | 7 |
| 4 | Range across 50+ games | ×2 | 6 | 5 | 8 |
| 5 | Puzzle-first clarity | ×1 | 7 | 7 | 7 |
| 6 | Feel: input, solve moment, motion | ×1 | 6 | 7 | 8 |
| 7 | Story hosting | ×1 | 6 | 4 | 9 |
| 8 | Accessibility | ×1 | 6 | 6 | 8 |
| 9 | Engineering cost and remix safety | ×1 | 7 | 6 | 7 |
| 10 | Longevity at the 30th game | ×2 | 5 | 4 | 7 |
| | **Raw total (of 100)** | | **61** | **55** | **77** |
| | **Weighted total (of 150)** | | **90** | **80** | **115** |

Fairness note. C2 had one revision round and A and B did not. So I judged each language on its potential and its cost, and I split structural problems from integration bugs (§7). Two integration bugs in A and B count for little in the scores: the leaking share grids and B's showcase switch. Two things do count: A's spread layout breaks the 1:1 crop, and A and B both give every game the same ending. Those are structural.

## 3. Evidence

### 3.1 Lens checks (measured)

The contact sheets are:
- `jury-2/brand-start-position-cards.png`: every world's real start position as a 380 px card in a 3-column grid, at 2×.
- `jury-2/brand-start-position-crops.png`: 1:1 crops at 300 and 200 px, the card at 180 px, and greyscale, at 1× (the worst case).
- `jury-2/brand-solve-moments.png`
- `jury-2/brand-phone-first.png`

All numbers below come from my own captures on file:// URLs.

| Check (1200×630 start position) | A (2 worlds) | B (2 worlds) | C2 (4 worlds) |
|---|---|---|---|
| Title size at a 380 px card | 27.9 px Newsreader 400 | **13.9 px** | 22.8–26.6 px |
| Title size at a 180 px card | 13.2 px, readable | **6.6 px, unreadable** | 10.8–12.6 px, readable |
| Title width as a share of the card | 41% | 27% | 33–51% |
| Whole title inside the 1:1 centre crop | **No** ("Shade" only) | No ("Glazework" fits; "Seedling T…" is cut) | **Yes, 4/4**, light and dark |
| Whole board inside the 1:1 crop | **No** (2–3 columns) | No (3½ columns) | Yes for 3/4. Marrowby: the bottom 2 px are clipped by the frame |
| Colourful pixels (saturation > .35) | 14–27% | 1–21% | 30–46% |
| Words visible in the frame, board excluded | 82–83 | 46–48 (3 are showcase scaffolding) | 65–68 (count worlds), 93 (Wide Awake), 139 (Marrowby) |
| Hook | 20-word rules standfirst, then the same rule again in a drop-cap paragraph | 11–12-word hook | Marrowby has a real 12-word story hook. The other worlds have only a kicker and a 14–15-word rules line |
| Greyscale | Strong: a dark plate and black serif on paper | Weak: grey on grey; Glazework dark is murky | Strong: a dark band and a white title. In dark mode the band and the page merge, but the title holds |

**Is the start position a poster?**

- **C2: yes.** Each world is a coloured band with a big centred title, and the board overlaps the band. It survives 380, 300, 200 and 180 px and greyscale, in light and dark. The lower half is play chrome (meter, Undo/Redo/Hint, mode switch, how-it-works). At card size that chrome turns into grey noise, but the board and title still lead.
- **A: half a poster.** The frame is a book spread: plate on the left, title page on the right. At 380 px it reads as a document with a picture. The centre crop cuts both the plate and the title. In light mode the paper (`#F3F2EE`) is almost exactly the gallery page colour I simulated (`#F5F4EE`, an approximation of the claude.ai light page), so the card has no edge.
- **B: no.** A grey table, a white slab, a 14 px title and the showcase switch at the top. B is the least colourful card and has the smallest title.

**Designed cards (⅓ weight).**
- A's `thumbnail.png` is the best designed card of the three. It is a true poster: the title is split around the plate, and the plate survives the crop.
- B's card is a charming product shot with props.
- C2's `thumbnail.png` and `thumbnail-dark.png` are the start position frozen. That is honest, but it adds nothing.

**Distinctiveness and look-alikes.** I describe these looks; I do not copy them.

- **A** reads as Claude's own interface. It has warm off-white paper, a serif display face, small-caps labels and a black button. A also has an orange ribbon on Lantern and a rust one on Tidepool, so it hits all three cues of "cream, serif and orange". Next to it: literary-quarterly and long-read sites, and e-reader bookmark styling.
- **B** reads as an appliance or calculator UI on a warm-grey table. Its rounded slabs look like phone widgets, and its flat offset shadows are a "soft neubrutalism" look. Fraunces and Shrikhand are common on the indie web.
- **C2** does **not** read as the dark navy + amber default overall: the four grounds are oxblood, Prussian blue, bottle green and violet.
  - Two exceptions. Fernprint dark is 68% navy pixels (`#060F1B` 39% and `#05346A` 29%). And a warm amber or yellow light is the solve colour in three of four worlds.
  - Nearest looks: a games brand that gives each game its own solid colour and a bold centred title; app-store editorial "story" cards (a big colour field and a heavy condensed title); and the common "hero band with a card overlapping it" web layout.
  - Lantern Garden light (cream `#FBF5EC` page, oxblood band, red-orange fills) sits nearest to "cream + rust". The sans title keeps it apart.

**Range, longevity and the solve moments** (`brand-solve-moments.png`: 8 worlds × 6 frames at 390 dark).

- **A** has one ending for every game: a world wave, the plate pressing, a faint blind stamp, the pencil line, then the "Solved." colophon. Its two rows differ only in the plate. A world may supply only its wave and bloom.
- **B** also has one ending: seat, then a diagonal glint, a ripple and the ticket drawer. A world may change only its solve sound and its line. On the phone the ticket covers rows 4–5 of the board at 2.5 s.
- **C2's four moments really differ:**
  - Lantern: amber halos light along your fill order, and the string of lanterns in the band lights up.
  - Fernprint: a UV sweep, then the whole board develops into a Prussian-blue and white print. This is the strongest of the four.
  - Marrowby: the band goes from night to morning while the lamps go out.
  - Wide Awake: stars come out and a constellation draws over the letters.

  Two of them, Lantern and Marrowby in dark mode, are low-contrast in stills. This is not one trick reskinned. The family comes from the result card (kicker, title, one line, the light curve, stats, three buttons), the band and the title grid. That is a real brand system: variety in the moment, sameness in the frame.
- **The 10th, 30th and 50th game.**
  - **C2** has a demonstrated logic grid (Marrowby), a crossword (Wide Awake) and a picture puzzle (Fernprint). It also has written plans for sliding-block, nonogram and plain logic grids (§4.5). Its risks: band hues run out after about 12 worlds (two greens will collide), and each world needs art direction, so cost rises per game.
  - **A** suits picture, story and logic puzzles well. But 50 cards would look like one uniform book series, close to the host UI, with only the plate changing.
  - **B** would give 50 cards of the same grey slab. Its keycaps would make a lovely crossword keyboard, but nothing in B hosts story.

### 3.2 One line per score

1. **First impression.**
   - A 7: a calm, legible title page (`brand-phone-first.png`). The board sits small and floats between empty bands; at 360×592 it is about 190 px (`shots/first-A-lantern-light-360x592.png`).
   - B 6: tidy and compact, but it reads as a utility app, and a showcase switch sits on top.
   - C2 8: colour, a 45 px heavy title and the board above the fold in all 8 combos. The pages scroll (1,256–1,585 px tall).
2. **Thumbnail pull.**
   - A 7 (real 6, designed 9): the crop fails and the card blends with the gallery in light mode (`brand-start-position-crops.png`).
   - B 5 (real 4, designed 8): the title is 13.9 px.
   - C2 8 (real 8, designed 7): the crop keeps the title and board, and greyscale holds.
3. **Distinctiveness.**
   - A 4: Claude-adjacent paper and serif (palette measure in `palette.py`).
   - B 5: tactile at full size, generic at card size.
   - C2 7: per-world grounds, a light moment per world and a light-curve share are ownable. The band-hero formula is common.
4. **Range.**
   - A 6: the editorial frame is flexible, but every game gets the same ending.
   - B 5: the case fits numeric and sliding games, but it has no story surfaces and the same ending every time.
   - C2 8: four genres shown, including a story grid and a crossword, plus written plans for three more.
5. **Puzzle-first.**
   - A 7: the board is on the title page and a tap begins.
   - B 7: a clear board and readout.
   - C2 7: the board leads, but the first frame carries the full play chrome (65–139 words).
6. **Feel.**
   - A 6: a quiet press-and-stamp; the stamp is faint at phone size (solve sheet).
   - B 7: key travel, seat and glint.
   - C2 8: measured press (`.is-down`, +2.67 px under touch), four distinct moments, card at 771–794 ms, and a tap skips to the card.
7. **Story.**
   - A 6: the right voice (Contents, colophon, drop caps), but no story world is shown.
   - B 4: one hook and one solve line.
   - C2 9: a hook, logbook lines, owner cards, Skip story with undo, a chapter-end card and a "Story so far" journal (`direction-c2/shots/emu-tour-390.png`, `emu-marrowby-chapter-end-light-1240.png`).
8. **Accessibility.**
   - A 6: in forced colours, shaded tiles look exactly like empty ones (3 shaded cells, `claims/forced-A-lantern-dark-390-b.png`).
   - B 6: in forced colours, empty tiles lose their edges and the board becomes floating digits (`claims/forced-B-glaze-dark-390.png`).
   - C2 8: forced colours and `prefers-contrast: more` work (`claims/forced-*.png`, `hc-*.png`). But the QWERTY keys are 30–32 px wide.
9. **Engineering and remix.**
   - A 7: 277.6 KB, a strict world contract.
   - B 6: 276 KB, 24 hand-set tokens per world.
   - C2 7: a 28.6 KiB shell, and colours derived from 5 inputs with warnings. But the page is 284.1 KiB, closest to the 300 KiB budget, and each world costs art direction.
10. **Longevity.**
    - A 5: one ending, and the house looks like the host.
    - B 4: one ending and one grey slab.
    - C2 7: variety inside a family. Palette exhaustion is the risk.

## 4. C2's "C → C2" claims

| # | Claim | Verdict | My evidence |
|---|---|---|---|
| 1 | Four different solve moments | **VERIFIED** | Solve sheet. Lantern and Marrowby (dark) are subtle in stills; Fernprint and Wide Awake are strong |
| 2 | Light never leaks letters | **VERIFIED** | 19 letters with one wrong: meter reads "19 of 19 letters", `scaleX(0.92)`, 0 lit stars, no card. Check → "1 letter needs another look." |
| 3 | No idle loops | **VERIFIED** | 0 running animations after 6 s idle, in play and after the win, 4 worlds × (390 light, 1240 dark). A and B are also 0 (`idle.js`) |
| 4 | Only `opacity` and `transform`; no keyframes or filter | **VERIFIED** | CSS: 0 `@keyframes`, 0 `filter:`, 0 `backdrop-filter` |
| 5 | Shell 28.56 KiB | **VERIFIED** | `#shell` 12,783 B + `#shell-js` 16,521 B = 29,304 B, tags included |
| 6 | Page 284.1 KiB | **VERIFIED** | 290,905 B. It is the closest of the three to the 300 KiB budget |
| 7 | Board visible in forced colours | **VERIFIED** | 390 dark and 1240 light: board, fill, kept-clear ring and hint all distinct |
| 8 | High-contrast option | **PARTIAL** | `prefers-contrast: more` sets `data-hc` and the board gets ink borders. I did not re-measure the 6.98:1 and 6.09:1 figures |
| 9 | Worst text 4.58:1 | **VERIFIED** | Computed-style scan, 4 worlds × 2 modes: worst 4.58:1. But "Logbook · O. Marsh" and "4 Across" are 12 px |
| 10 | Hint is a solid 4 px ring | **VERIFIED** | CSS `outline:4px solid var(--lm-focus)`; 0 animations under reduced motion |
| 11 | Card at 780–800 ms; tap skips in 5–7 ms; reduced motion 440 ms | **PARTIAL** | Card at 771–794 ms. Reduced motion: 432–440 ms with 0 animations. A pointerdown at 200 ms opens the card 11–19 ms later, slower than the claimed 5–7 ms but still instant |
| 12 | Card is placed once | **VERIFIED** | The 1.0 s and 2.5 s frames are pixel-identical for Lantern and Fernprint |
| 13 | Card never covers the board | **VERIFIED** at my sizes | Overlap 0 at 390×844 and 1240×800. Card top 514–557 px vs board bottom 456–490 px |
| 14 | Board never moves for a hint | **VERIFIED** | 0 px in all 8 combos |
| 15 | Share has no grid | **VERIFIED** | Code: `share()` builds the title, label, 8-level bars from progress samples, time and hints |
| 16 | No navy + amber; the 1:1 crop keeps the title; a poster at 380 | **PARTIAL** | Crop and poster are true in 8/8 combos. But Fernprint dark is 68% navy pixels, and amber or yellow is the solve light in 3 of 4 worlds |
| 17 | Press works under touch | **VERIFIED** | `.is-down` is set, the top edge moves +2.67 px, and it clears on release |
| 18 | Three-way state; a fresh board says "9 numbers" | **VERIFIED** | First frames say "9 numbers", "11 numbers" and "0 of 5 home". However, the striped motif sits behind digits on filled clue cells, including high-contrast dark |
| 19 | Remix cannot break the digits | **PARTIAL** | `__qa.contrast` warns "light fill/tile 2.69 < 3" (pink) and "1.01 < 3" (lemon). I did not re-measure the on-fill ratios |
| 20 | Small phones | **VERIFIED** | Cells 45.2/49.2 (Lantern), 36/44 (Marrowby), 44.2/44.2 (Wide Awake) at 320×568 and 360×640; 0 horizontal scroll |

None of the claims is false.

## 5. Deal-breakers

- **A: none outright. Two brand risks are structural:**
  - In light mode, A looks like Claude's own UI.
  - Its spread layout breaks the 1:1 crop, so the title and the board are both cut.
- **B: none outright.** But its real gallery card is weak by design: a 44 px title on a 1200 px frame is 14 px on the card. And B has nothing that can carry a story mystery. For a 50-game story-led account, that is close to a deal-breaker.
- **C2: none.** Watch the page budget (284.1 KiB of 300) and the cost of art-directing each world.
- **Integration bugs, all fixable at integration:**
  - A's share grid and B's share grid and ticket print are change-count maps. In a clean solve every shaded cell changes exactly once, so the map *is* the solution. This is in A's `showcase.html` near line 3767 (one change maps to ◐) and in B's `heat`/`printSvg`.
  - B's showcase switch sits in the first frame.

## 6. If merging: grafts (at most 6)

1. **Keep C2's frame and light vocabulary.** That is the per-world band, the centred title, a board that survives the crop, the five light events and the light-curve share. The share is spoiler-free and the most ownable artefact here.
2. **Take a quieter first frame from A.** At load, show only the title, a hook and the board. Fold the meter, mode switch and how-it-works into the first tap. This cuts the 65–139 words in C2's card frame.
3. **Take B's hook rule:** every world gets a 12-word hook in the band, not just Marrowby.
4. **Take A's editorial story voice** (Contents as a table of contents, the colophon, drop caps) for chapter ends. C2 already borrows Newsreader; go further for story worlds.
5. **Take B's keycap travel and skirt** for C2's QWERTY and tool buttons. It is tactile, and it fits word games.
6. **Take A's designed-card discipline** for C2's thumbnail. Even if only the start position ships, design it as A designed its card: nothing at the edges that dies in the crop.

## 7. Bugs and confusions

**Structural** (built into the language):
- A: the spread layout puts the plate left and the title right, so the 1:1 crop cuts both.
- A: one ending for every game (stamp and colophon). A world may change only its wave.
- B: one ending for every game (seat, glint, ticket). A world may change only its sound and line.
- B: the title is too small for gallery cards.
- C2: every world needs its own art direction.
- C2: the first frame is the play screen, so the card carries chrome.

**Integration** (any language would fix these):
- A: in forced colours, shaded tiles are indistinguishable from empty ones.
- A: the share heat grid leaks the solution on a clean solve.
- A: the 1200×630 page is 643 px tall (13 px of scroll).
- A: the rule is printed twice on the title page.
- B: the showcase switch is in the first frame.
- B: the share text and ticket print leak the solution on a clean solve.
- B: in forced colours, empty tiles lose their borders.
- B: the phone ticket covers board rows 4–5.
- B: at 360×592 the page scrolls 65 px.
- C2: Wide Awake dark's word highlight is a muddy olive.
- C2: the clue number in the purple cursor cell has low contrast, in light and dark.
- C2: the striped motif sits behind digits on filled cells.
- C2: two labels are 12 px.
- C2: Marrowby's light-mode morning turns the page a washed grey-sage (`direction-c2/shots/emu-marrowby-chapter-end-light-1240.png`).

**My own confusion:** my first capture run set `data-theme` before `<html>` existed, which threw a page error. I fixed it with a MutationObserver and recaptured everything; no shot in this report comes from the bad run.

## 8. Method and scripts

- I opened each `showcase.html` with Playwright on a file:// URL and emulated the colour scheme.
- `data-theme` was set at init (via a MutationObserver) and again after load.
- Each world was chosen by seeding its own localStorage key before load: A `pz.shade-count.world`, B `pz.shade-count.b-world`, C2 `pz.lm.world`. So every first frame is a true fresh first visit.
- Each capture waited for fonts and network idle, then settled for 2.2 s.
- I used deviceScaleFactor 2 for the 1200×630 and 390×844 captures used in the contact sheets, and 1 for the checks.

Scripts are all in `/tmp/claude-0/s/745098434361/scratchpad/jury2-brand/`.

| Script | What it does |
|---|---|
| `lib.js` | Opens a candidate and world, seeds the theme, and injects a freeze hook (wraps `setTimeout` and `requestAnimationFrame`, then pauses every animation) |
| `first.js` | First frames at 1200×630, 390×844, 360×592 and 1240×800, light and dark, 8 worlds |
| `measure.js` | Title and board boxes, crop fit, title size at card scale, visible words and controls |
| `palette.py` | Dominant colours and the colourful-pixel share of each start position |
| `solve.js` | Fresh load per frame. Solve via `__folio.solve()`, `__showcase.fill(99)` or `__showcase.finish()`. JS timers and animations frozen at 0–2,500 ms, plus the solved page after the card closes |
| `c2claims.js` | C2 card timing, tap skip, reduced motion, idle animations, hint movement, overlap, Wide Awake meter and Check, forced colours, high contrast, remix warnings, small-phone cells, press |
| `contrast.js` | Computed-style text contrast scan of C2 |
| `idle.js`, `fc.js`, `fc2.js` | Idle animations and forced colours for A and B |
| `compose_cards.py`, `compose_solve.py`, `compose_phone.py` | Build the contact sheets |

**Limits.**
- My gallery-page colours are approximations.
- I did not use the artifact emulator; file:// was enough for this lens.
- I did not hear any sound.
- I did not read anything under `jury/`.
