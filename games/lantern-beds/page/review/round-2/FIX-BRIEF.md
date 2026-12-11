# Lantern Beds · round 2 · owner's fix brief

Verdicts this round:

| Lens | Verdict |
|---|---|
| COMPLIANCE | GO, but non-★ rows 60 and 67 fail |
| ART DIRECTOR | NO-GO: ★12 and C33 (Queens) |
| STORY EDITOR | NO-GO: S04 and S21 (cut hint lines) |
| PLAYTESTER | NO-GO: C16, Reveal card covers the board; non-★ row 50 and C19 fail |

Read all four reports in this folder in full: `playtester.md`, `art-director.md`, `story-editor.md` and
`compliance.md`. Fix every numbered fix in them. Fix the nits too where they are cheap. Where the reports conflict,
these rulings win. Round 3 will re-review every fix as HELD, PARTLY or NOT HELD and will name regressions, so read
the "Regressions" sections too.

## Owner rulings

### 1. Queens distance is still the first priority (★12, C33)

I ran a fresh blind test on the night-board mocks (`research/blind-tests/2026-12-11-round2.md`). Testers still
named Queens: "moderate" and "strong". In their words, "the risk is the mechanic/grid, not the visual identity". The
rule is the genre's rule, and Queens made that genre famous, so some genre-level resemblance will stay. The
target is **"moderate, genre-level" from every tester, never "strong"**. The look has to carry all of the distance,
so all five of these are musts:

1. **Night-garden board in both modes.** This is the art director's fix 1, exactly as written: in light mode the
   board, the How to play example and the swatch use core's dark tokens, and High contrast keeps its own designed
   light board. Delete the `light` region tints from CONFIG and update the guide and the DIRECTION card.
2. **No round plates.** The lantern stands as its own silhouette, which was the art director's nit 6 and is now a
   must. A placed lantern is the glyph alone, drawn in the board's ink, with a small glow. A given lantern keeps a
   shape cue that is not a disc: for example a base ring or a ground shadow under the glyph, plus its glow. The
   revealed state (after Reveal) needs its own cue too. Each of the three states must be told apart in greyscale,
   in forced colours and at 1× on an 8×8 board at 360 px. Mocks: `art-director-next-lever-silhouette-*.png`.
3. **The new hurricane-lantern glyph** (art director fix 2). Re-crop the viewBox for the plateless size if needed.
   Record in BUILD-NOTES that the three rays were dropped because of the blind test.
4. **The first frame and the poster are not a four-quadrant 4×4.** The idle first frame, the 1200×630 card and the
   1:1 crop must show a board whose beds are visibly irregular garden shapes (L-shapes, long beds, an island), not
   four equal squares. A 5×5 or larger board is preferred for the poster. Tutorial 1 may stay 4×4 if its beds are
   not quadrants. Whatever board you choose must still be a solver-proved unique puzzle from the pool or the
   tutorials. Do not hand-place lanterns.
5. **Bed walls drawn as garden paths, not black borders,** if legibility holds. On the night board the walls are
   already light (`--pz-ink-muted`). Make them read as paths: a wider light gravel band (about 3–4 px at 8×8) with
   softened joins where paths meet, while the inner square lines stay hairline. A subtle stipple is fine if it
   costs few bytes.
   - The walls must stay ≥ 3:1 against every bed.
   - A stranger must be able to trace each bed at 1× on 8×8 at 360, in greyscale and under CVD simulation.
   - In forced colours they fall back to solid `CanvasText`.

   If the path look costs legibility, keep a solid light wall and say why in BUILD-NOTES.

Also apply:
- the art director's fix 3: the Warm-night icon becomes the moth;
- nit 3: no-break spaces in the side-card title;
- nit 4: give the example the bed classes, if that costs under 100 B;
- nit 5: reshoot the contact sheet once the demo has settled.

Patterns at 20% are your call; never above 20%.

For my round-3 blind retest, put these neutral shots in `page/shots/blind/` with neutral names (`a.png`, `b.png`, …;
no game name in the file name or in the image):
- first frame, 390, light;
- mid-play 8×8, 390, light;
- 1200×630 card, light;
- 1:1 crop, light;
- first frame, 390, dark;
- solved card, 390, dark.

Put the key to those names in BUILD-NOTES.

### 2. Story editor fixes 1–8 are accepted

- **Fix 1, the hint copy block, is a must.** Lower the test limit from 140 to 88 and relabel it.
- **Fix 2, the Stuck? offer as a toast, is a must.**
- **Fix 3, one line per tutorial, is a must.** Round-1 ruling 9 is still unmet: Gran, the trap, the book and the
  pencil must reach a new player before the first daily.
- **Fix 4, the 35-night loop, is a must before 2027-01-11.** Apply the fallback now: the round-proof rewrites of
  nights 18, 21 and 26, exactly as given.
  - A second summer of 35 notes is future content. It does not fit the byte cap this round, so do not write it.
  - The kicker and Contents must agree on the night number. Use the book's own number (1–35) in both places.
  - On a second pass through the book, nothing may claim a first or a record falling again. Test this with a
    Playwright clock at 2027-01-11, 2027-01-28, 2027-01-31 and 2027-02-05.
- **Fixes 5, 6 and 7** (Gran's list dek and the pencil tick, controls stated once, `notQuite`) are musts. They are
  cheap. COMPLIANCE re-checks ★26 and ★53 after fix 6.
- **Fix 8** (note 4) is accepted.
- **Nits accepted:**
  - "Play this one" on the offer button;
  - the shorter loupe tip;
  - one solve phrasing, "Every bed is lit.";
  - reshoot `result-card-1240-dark.png` and `story-band-note-390.png`.
- **Kept as they are:** the season mismatch and the blank future rows.

### 3. Compliance fixes 1–5 are musts

1. Show the broken friend link message as a line under the board. It must not be hidden by the quiet first frame.
2. Build tonight's board at idle after the first paint (row 60). The 181 ms Friday task is **no longer an accepted
   decline**. Compliance overturned it with new evidence. Target 0 long tasks at 1× and well under 200 ms at 4× CPU,
   with idle animation frames still at 0.
3. Make the provenance line true. Use the compliance wording ("found by a search for what each one teaches"), and
   check it against the research logs yourself.
4. Add "the tutorial names" to the guide's Translate recipe.
5. Fix the compactor so it writes `T2`, never `T 1`. Fix the compactor, not the page lines.

### 4. Builder declines judged

- `--lb-globe:#fff`: accepted. Switching it to `var(--pz-ink)` is optional.
- The side card over Mon–Thu at 1180–1240: accepted. It is modal, and the board is never covered.
- The 181 ms Friday task: overturned. See 3.2.

### 5. Bytes

The limits from round 1 still hold:
- **Game part:** target ≤ 137 KiB, hard limit 138 KiB.
- **Page:** ≤ 300 KiB.

The engine stays compacted. Game JS and CSS stay readable. Pay for new text with cuts, not with readability.
Report the before and after sizes for each fix group in BUILD-NOTES.

## PLAYTESTER

Playtester fixes 1–8 are all musts:
1. **Help on an untouched board (row 50).** Add `unquiet()` and call it from `nudge()` and `giveHint()`, so the
   offer and a keyboard H are never sent to a hidden caption. Combine this with story editor fix 2: the Stuck? offer
   is a toast.
2. **Hint reasons cut off (C19, row 24).** This is the same fix as story editor fix 1 (the 88-character block). Do it
   once.
3. **Dot runs under Hint at 360.** Apply the container-query line. Verify with `elementFromPoint` across the whole
   Dot option at 320, 360 and 390.
4. **After Show the answer, the card covers the board (C16, the gate row).** Make `fitCard()` shared by `win()`
   and `shown()`. Re-measure 0 px overlap at 360×640, 390×640, 390×551, 375×667, 390×844 and 1240×800, for owner
   and anon, light and dark, for both the solve and the Reveal.
5. **The Friday offer above the fold on desktop.** Mount it at the top of the left column at ≥ 1180. This was not
   run by the critic, so run and screenshot it yourself.
6. **The card's payoff line on short phones.** Use the merged paragraph. The night's closing note and Gran's line
   must show without scrolling the card at 360×640 and 390×551.
7. **Copy gives a visible tick.** If the cause is core's invisible "Copied" state, keep your fix as a
   `CORE-WORKAROUND`.
8. **Restart says what it did** in the status, the same way Undo does.

The playtester recommends one real-phone pass of the loupe, hold and drag. That is owed before public release; I
will do it myself, so it is not your task.

## Core-side items (do not fix core)

Do not change core. List every core-side symptom in BUILD-NOTES under "Core issues". Core 0.2.1 follows after this
round, and the pages will be rebuilt onto it.

## When done

On your ports (6101/6102), re-run:
- check-page, meta-check, name-lint and engine-test;
- `test/run.js`;
- the emulator tour: owner and anon, light and dark, at 320, 360, 390 and 1240;
- the win tour and the story tour.

Then report in under 400 words:
- each fix: done, partly, or declined with the reason;
- the sizes;
- the blind-shot key;
- anything I need to decide.
