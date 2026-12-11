# Lantern Beds · round 1 · owner's fix brief

All four lenses said NO-GO. Read all four reports in this folder in full: `playtester.md`, `art-director.md`,
`story-editor.md` and `compliance.md`. Fix every numbered fix in them, plus the nits where cheap. Where they conflict,
these rulings win.

## Owner rulings

1. **Bytes are re-based** (compliance's proposal accepted).
   - Game part: target ≤ 137 KiB, hard 138 KiB (check-page fails above 140).
   - Page: ≤ 300 KiB.
   - UI: no separate cap. The game JS and CSS ship **readable**.
   - The engine stays compacted. The REMIX GUIDE must say so and say what not to touch.
   - The head plus REMIX GUIDE may exceed 4 KiB.
2. **Queens distance is the first art priority (★12, C33).** A stranger must not say "Queens" from the light 390
   shot, the 1200×630 card or the 1:1 crop. Apply the art director's printed-bed look as the baseline (a pale wash
   of each tint with its pattern in a deep shade of the same hue). Keep the walls, patterns and given halos doing
   the work, not hue. Keep the colour-blind and contrast rules. Go further if it still reads as Queens: the brief
   bans crowns, flat candy tints and tints told apart by hue alone. I will run a blind "which game is this?" test
   with a fresh Claude in round 2.
3. **Dark-mode walls, given lanterns in light mode, and the tap ring** (art director fixes 1–3) are musts, as are
   light-mode moth contrast, the type scale (≤ 6 sizes) and the 1200×630 board size.
4. **The result card never covers the board,** at any size, light or dark, owner or signed-out (C16, the brief's
   0 px rule). Measure it at 360×640, 390×640, 375×667, 390×844 and 1240×800.
5. **No difficulty cliff (★47).** Between the tutorials and the first Friday/Saturday, put one Warm night. The
   "start on a still night" path must lead forward, not straight back to Friday. If the Friday 8×8 needs techniques
   no tutorial shows, either teach one more in a tutorial or make the hints name it plainly.
6. **Short phones:** Undo, the Lantern/Dot switch, Hint and the conflict sentence must be reachable without hunting.
   Scroll once after the first move, never so far that the board's top leaves the screen.
7. **After a hint, the daily card shows both notes plus the helped line** (the story editor's ruling wins over the
   playtester's "harmless"; the story cap still holds).
8. **Screen readers:** the solve line is heard (assertive or delayed so it lands last); a rule clash reads
   "flagged", never "wrong".
9. **Story editor fixes 1–5** are accepted, including the earlier premise (Gran and the Moth Book reach a new
   player before the first daily solve) and night 19's rename. Update the tests that lock old wording.
10. **Compliance musts:**
    - the crafted `#play-` link crash (★57);
    - the week-strip axe fix (★33);
    - shell text translatable (★53);
    - the `== GAME ==` banner restored (★52);
    - the provenance line made true for the hand-drawn tutorials and stored boards (67);
    - no silently ignored CONFIG fields: implement `rules.symbol`, `rules.maker` and notebook mode "full", or remove
      them from the SPEC and the guide;
    - a one-line genre credit in the colophon.
11. **Add Restart** (undoable), and a way to switch hints off if the row asks for it (row 50).
12. **Overflow:** no sideways scroll at 320 (the week strip in four columns below 340 px) and none in the This week
    dialog at 390.

## Core-side items (do not fix core)

The dashed cursor ring is the core's; hide it on the page as the art director proposes. List every other core-side
symptom in BUILD-NOTES under "Core issues" so I can fix core 0.2.1.

## When done

On your ports (6101/6102), re-run:
- check-page, meta-check, name-lint and engine-test;
- `test/run.js`;
- the emulator tour: owner and anon, light and dark, at 320, 360, 390 and 1240;
- the win and story tours.

Then:
- Update BUILD-NOTES.md with a "Round 1 fixes" section. Map each report's fix ids to what you did: done, changed, or
  declined with the reason.
- Refresh the contact sheet.
- Report the sizes, the check results and anything you declined.
