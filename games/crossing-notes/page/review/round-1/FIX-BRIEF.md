# Crossing Notes · round 1 · owner's fix brief

All four lenses said NO-GO. Read all four reports in this folder in full: `playtester.md`, `art-director.md`,
`story-editor.md` and `compliance.md`. Fix every numbered fix in them, plus the nits where cheap. Where they conflict,
these rulings win.

## Owner rulings

1. **Bytes are re-based** (compliance's argument accepted).
   - Game part: target ≤ 137 KiB, hard 138 KiB (check-page fails above 140).
   - Page: ≤ 300 KiB.
   - UI: no separate cap. Keep it readable.
   - The engine stays minified (a readable engine would break the page cap). The REMIX GUIDE must say so and must
     explain how to add a SPEC line inside it (use compliance's replacement guide as the base).
   - Find bytes from what nothing reads (unused CONFIG text and SPEC entries) before touching anything a player sees.
2. **The airmail edge goes on the sheet and on the back** (art director fix 4). This overrides the brief's
   "no board frame": the airmail idea must survive at gallery size.
3. **The band colour must be ≥ 0.06 (OKLab ΔE) from every taken band**: the template's, "Harbour lights"
   (`#182a3a`), Lantern Beds' umber (`oklch(.23 .05 48)`) and Marrowby's bottle green. Prefer a hue or chroma move
   (a deeper postal ink) over lightening, and keep the dark-mode sheet clearly separate from the band. Report the
   measured distances.
4. **The six-week arc must work for everyone** (story editor fix 5 + compliance fix 3, merged):
   - each player gets the earliest posted week they have not solved, never beyond the latest posted week (≤ 6);
   - earlier solved weeks stay reachable ("Go to week {n}" or the journal);
   - when all six are solved: "That's every crossing so far." plus the gift-maker; any replay shows the original week
     number with "From the archive";
   - no "Week 7" or later, ever; rewrite every "new crossing every Monday" line (help, `claude:search`).
5. **The phone keyboard commits on press, not on release** (playtester fix 1), and the first tap on the grid never
   types a letter. This is core's keyboard kit; fix it on the page and mark it `CORE-WORKAROUND` (I will fix core
   later).
6. **Redo on touch** (★43): toolbar `['undo','redo','hint','check']` if every target stays ≥ 44 px at 360; if it
   doesn't fit, put Redo where it fits and say where.
7. **Visitor text** (★57): the "Made by a visitor, not by @puzzle" label on the gift's band title, the envelope and the
   back, plus a reviewed blocklist passed to gift decoding and checking.
8. **Accessibility:** the `data-n` + `::before` clue-number fix and Close out of the tablist (★33, axe 0 everywhere);
   the current word marked by more than colour (★29, art director fix 1); `aria-describedby` on the result card so a
   screen reader hears the note and the solved line (S16).
9. **The first frame and the 1200×630 card:** ≤ 45 words on the card, ≤ 25 above the fold at 390, clean 1:1 crop, no
   duplicate "Open a gift", the hook on one balanced line. On house weeks, say what to do in one line, combining
   story editor fix 4 and playtester fix 5, for example "Fill the grid, then hold it to the light. Teodor writes on
   the back." Fit it inside the word budgets.
10. **The signature moment:** the show-through reads mirrored from the first frame (`scale:-1 1`), and the dark
    first paint has no white flash (art director fix 5).
11. **Copy honesty:** remove "written by hand"; credit the three fonts under the SIL Open Font License.
12. **QA hook:** add `__qa.answer()` returning the remaining moves as `{ sel, key }` objects (a square to tap and the
    letter to type); `assets/qa-steps-win.js` now accepts that form. Run the generic win run as owner and anon.

## Core-side items (do not fix core; work around on the page only where a player is hurt)

★38/★41 keyboard kit (ruling 5). Everything else core-side: list it in BUILD-NOTES under "Core issues" with the exact
symptom, so I can fix core 0.2.1.

## When done

Re-run check-page, meta-check, name-lint, engine-test, the full test suite (source and minified), the emulator tour
(owner and anon, light and dark, 320/360/390/1240) and the win run on your ports (6111/6112). Update BUILD-NOTES.md with
a "Round 1 fixes" section that maps each report fix id to what you did (done / changed / declined with reason). Refresh
the contact sheet. Report sizes, check results and anything you declined.
