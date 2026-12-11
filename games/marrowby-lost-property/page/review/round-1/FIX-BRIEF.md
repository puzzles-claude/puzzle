# Marrowby · round 1 · owner's fix brief

All four lenses said NO-GO. Read all four reports in this folder in full: `playtester.md`, `art-director.md`,
`story-editor.md` and `compliance.md`. Fix every numbered fix in them, plus the nits where cheap. Where they conflict,
these rulings win.

## Owner rulings

1. **Bytes are re-based.** The old caps were set against a 171 KiB core; core now ships at 159.96 KiB.
   - Game part: target ≤ 135 KiB, hard 137 KiB (check-page fails above 140).
   - Page: ≤ 300 KiB.
   - UI: no separate cap any more. Ship it **readable** (names and short comments kept, whitespace may be tidy) if
     it fits the game part after every fix. If it doesn't fit, keep it minified and say so in BUILD-NOTES; fixes come
     before readability.
   - CONFIG cap is lifted to 27 KiB.
2. **Puzzle integrity comes first (playtester fix 1).** No hand-made block may have its answer on the diagonal, or in
   any other pattern a player can spot without reading. Reorder the `sets`, add a selfTest/test check that rejects any
   block in hook order (and in reverse hook order), re-run `seal.js --check`, the full `test/run.js` and the goldens,
   and confirm every sealed ending still opens. Check the generated casebooks for the same pattern.
3. **No reflow under a finger (playtester fix 3).** Lines open and close independently; tapping a line never moves
   the row under the finger.
4. **The first shift must be quick to win.** Aim for shift 1 done in under 2 minutes by a new player. Lower its
   difficulty (fewer rings, or more given in the lines) and offer the three-hook practice from the first frame.
   Mid-play counterfoil cards must not block play: make them non-modal (no focus trap, board stays usable) while the
   story still lands. Keep "No reflow under a finger".
5. **A goal line is shown from load** (≤ 45 characters, in `text.ui`), and the subtitle "A deduction puzzle" is on
   screen (art director fix 3 / ★62). The first tap must not mislead (playtester fix 5).
6. **The keyboard trap on the tabs** is a must (★26).
7. **Undo/redo:** add Redo (Ctrl+Y and Shift+Ctrl+Z, and a button if room) or remove the promise from How to play.
   Restart must be undoable (★43).
8. **Story delivery (story editor fixes 1–5):** "Sign for it" keeps the page open with one "Close the logbook"
   button; sign-offs on their own line (reseal); skipping the story never loses the last page or the sign line;
   "Casebook, week {n}" instead of "2026-W50"; kicker "Morning · {label}"; counterfoil scene line screen-reader only.
   Move the "solver-checked" claim from the credits into How to play, in the house voice, and keep the provenance
   check passing.
9. **Compliance musts:** ★23 Copy for Claude in the error box (template code), including when the story check fails;
   ★53 core words overridable from `CONFIG.text` and the REMIX GUIDE made true; save line on screen (6);
   share time floors like the card (66); the load-time remix check (warnings, not silence) for content and sealed
   endings; the REMIX GUIDE must work for a gallery remixer who has only the page (do not point at repo files).
10. **Art direction (art director fixes 1–5):** tab focus ring in the glow colour; type scale folded to ≤ 6 sizes
    with 14 px minimum for instructions; the 1240/desktop and the 1200×630 card widened (about 449 px column,
    bigger lamps, clean 1:1 crop); the kept lamp readable at morning (≥ 3:1); the dark open-line well moved off
    Lantern Beds' umber band.
11. **Story so far count** must not count the Reveal ending (override core's count on the page; mark it
    CORE-WORKAROUND).

## Harness notes

- `assets/qa-steps-win.js` now accepts `__qa.answer()` moves as `[selector, taps]`, which is this page's form, so the
  generic win run should now play to the win. Run it as owner and anon and report the result.
- The board check (#35) now prefers `[data-pz-board]`, then the first `[role=grid]`, then `.pz-stage`. Put
  `data-pz-board` on the element that is the board for a first-frame check (line 1's grid or the logbook block).

## When done

Re-run check-page, meta-check, name-lint, engine-test, the full test suite, `seal.js --check`, the emulator tour
(owner and anon, light and dark, 360/390/1240) and the win run on your ports (6121/6122). Update BUILD-NOTES.md with a
"Round 1 fixes" section that maps each report fix id to what you did (done / changed / declined with reason). Refresh
the contact sheet. Report sizes, check results and anything you declined.
