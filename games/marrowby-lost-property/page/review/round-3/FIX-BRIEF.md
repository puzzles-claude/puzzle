# Marrowby Lost Property · round 3 · owner's fix brief

Verdicts this round:

| Lens | Verdict |
|---|---|
| STORY EDITOR | GO |
| COMPLIANCE | GO |
| PLAYTESTER | GO, but non-★ row 21 fails, which uses up the whole non-★ allowance |
| ART DIRECTOR | NO-GO: ★29 and C08 (the cursor ring at rest, and two rings at hint rung 3) |

This is close. Read all four reports in this folder: `playtester.md`, `art-director.md`, `story-editor.md` and
`compliance.md`. Fix every numbered fix listed below, and the nits where they are cheap. Where the reports conflict,
these rulings win. Round 4 is the final check after the core 0.2.1 migration.

## Owner rulings

### 1. Art director fixes 1–6
- **Fix 1 is a must.** It is the gate.
  - Show the cursor ring only while the grid has focus, never on a hint cell, and outside the cell.
  - Verify these four things:
    - no ring at load;
    - the first frame and the 1200×630 card show no ring;
    - only the hint ring at rung 3;
    - the ring returns on keyboard focus.
- **Fix 2, the 345 px rule, is accepted.** Cells at 320 grow to about 47 px, and "harmonica" must not break mid-word.
  - The gather's 41 px reading at 320 was the harness: its desktop scrollbar took 15 px. I have fixed the harness to
    use phone-style overlay scrollbars, and your current page now reads 0 small targets at 320.
  - Take fix 2 anyway for the margin, then re-check 320 for no sideways scroll and no word split.
- **Fixes 3, 5 and 6 are musts:** no fade at first paint, a 150 ms card fade (none under reduced motion), and
  Contents dates kept on one line.
- **Fix 4, the forced-colours edge on primary buttons, is a must.**
  - Ship it as a marked `CORE-WORKAROUND`.
  - I am also asking core 0.2.1 to fix it, so mark it as removable.

### 2. Playtester fixes 1–5 are musts
1. **A reload with the final card up still reaches the morning (row 21).**
   - Re-check a solved board on restore and run `finale`.
   - Test a reload at every point after the last mark:
     - the final card up;
     - page 1 of the last page;
     - page 2;
     - the result sheet.
2. **Closing a card at the page's end never moves the board under the finger.** `pad()` shrinks only once the
   padding is off screen. Verify that the board's top stays within 2 px across the close at 360×640 and 390×844.
3. **Hint as the very first act.** The opening shows first, then the hint, and the hint is never replaced while
   being read.
4. **A full but wrong board** gets a lasting "Not quite…" line (`ui.notQuite` in CONFIG), and the Check offer
   stays.
5. **After the final mark, focus moves to Go on.**

### 3. Story editor fixes
1. **The sealed shift-3 ending.** Reword its first line to "Two taps on the glass: Marsh, in the sun hat." Reseal
   it, and run `seal.js --check` and the leak tests. The drop-cap merge is core's, and core 0.2.1 will fix it too.
   The reword makes the page safe either way.
2. **"Leave a line for the next clerk" goes right under the lamp row.**
   - It must be in view without scrolling the sheet at 360×640, 390×844 and in both viewer frames.
   - The figures must still read cleanly below it. Take a screenshot of each.
3. **Escape on a first last page.** Pass the `cut` flag from `finale` to `result`, so the result says where the last
   page went ("The last page is in Story so far."). This is a must.
4. **"words and CSS drawings"** in the credits. Accepted.
5. **Shift 1's recap:** "…and a seed tray left on the sill for you." Accepted. Re-run the 5-word leak test.

The Ticket E titles stay. All three lenses that judged them said keep.

### 4. Compliance fixes 1–5 are musts
These are the remix-safety checks:
1. function-valued words stay functions;
2. a plain-text ending's `sign` is checked;
3. the `Array.isArray` guard, so core's field-named messages come back;
4. a `/*!` SPEC-notation legend in the engine, pointed to from the CONFIG header;
5. a warning for orphaned `np.labels` keys.

Add a fault fixture to `test/run.js` for each. The names-kept engine is accepted as final. Indentation does not fit
the byte cap.

## Bytes
All the fixes together come to roughly 2–3 KB. The limits are:
- game part: target ≤ 135 KiB, hard limit 137 KiB;
- page: ≤ 300 KiB;
- CONFIG: ≤ 27 KiB.

Report the sizes.

## Core 0.2.1
- Do not change core. The core release is being built separately. It covers:
  - the type-scale kicker and h3;
  - the story count;
  - the drop cap;
  - `sign` on plain endings;
  - `Y.chapter` words;
  - forced-colours primary buttons;
  - core words that CONFIG can override.
- When it lands, I will send you a migration note: rebuild on 0.2.1 and remove the workarounds it lists.
- Keep every `CORE-WORKAROUND` marked and listed in the GAME banner.

## When done
On ports 6121/6122, re-run everything you ran in round 2:
- the static checks;
- `test/run.js`;
- `seal.js --check`;
- the matrix;
- the win run;
- the tours, plus a new tour L for the reload points in playtester fix 1;
- axe.

Then report in under 400 words:
- each fix: done, partly done, or declined with the reason;
- the sizes;
- anything I need to decide.
