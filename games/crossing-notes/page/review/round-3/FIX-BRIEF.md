# Crossing Notes · round 3 · owner's fix brief

Verdicts this round:

| Lens | Verdict |
|---|---|
| STORY EDITOR | GO |
| ART DIRECTOR | NO-GO: C07, the clue slip is too short for 2 of week 1's clues at 390 |
| PLAYTESTER | NO-GO: the 90% non-★ gate (row 50) |
| COMPLIANCE | NO-GO: the 90% non-★ gate (rows 49 and 65) |

The blind retest passed: the page reads as "moderate, genre-level" only. Every ★ row passes in every lens. What is
left is one layout bug, the non-★ gate, and a handful of real bugs. Read all four reports in this folder. Fix every
numbered fix below. Where the reports conflict, these rulings win. Round 4 is the final check, after the core 0.2.1
migration.

## Owner rulings

### 1. The non-★ gate: fund rows 49, 50 and 65 now
- **The Help row in Settings: Standard, Gentle, No hints.** "No hints" is the purist switch, and it hides the bulb
  on the next puzzle. Together these close rows 49 and 50.
- **The "Stuck?" offer at 90 s, not 120 s**, so it meets row 50's wording. Keep "at most 3 times" and "never when Hint
  is hidden".
- **A date on screen (row 65).** The card kicker reads "Merrin Reach · Week 1 · 2026-12-07" (art director fix 4).
  Keep "the back" in the kicker if the story editor's wording needs it.
- **Rows 44 (sound) and 56 (Copy for Claude in the maker) stay declined.** Record both in BUILD-NOTES. With 49, 50 and
  65 passing, the non-★ score is about 93%.

### 2. Bytes: free the engine first
- Do compliance fix 2 first: remove the three exports only the tests use (`TRIGGERS`, `render`, `textIntents`) and
  `hue` from the engine's theme SPEC. This frees about 717 B.
  - Bump the engine to 1.2.2.
  - Update the tests and README.
- With that cut, everything in this brief fits under the 138 KiB hard cap. Compliance's full ledger nets −378 B, and
  the rest adds about +550 B.
- Keep the byte ledger in BUILD-NOTES as before.
- Core 0.2.1 will free about 2.5 KB more later; do not wait for it.

### 3. Art director: fixes 1–4 are musts, fix 5 is optional
1. **C07:** `fit()` reserves the tallest clue, measured with fonts loaded. Check all six weeks from 320 to 1240, in
   the real viewer, owner and anon.
2. **The airmail edge stays on the sheet during play,** through the turn. This is the blind testers' envelope idea.
3. **Dark focus ring:** `theme.dark.focus: "oklch(.88 .03 88)"`. No sky blue is left in play.
4. **Date on the card kicker:** see ruling 1.
5. **Optional, only if bytes remain after everything else:** borderless < > beside the clue. Never drop the arrows:
   they are the brief's 44×48 controls.

Also reshoot the builder's card shots 12, 27 and 37 after the turn has settled.

### 4. Playtester: fixes 1–5 are musts
1. **Delete must never let the next letter overwrite a correct crossing letter.** Add a test.
2. **The clue slip.** This is the same fix as art director fix 1. Do it once.
3. **The Help setting.** See ruling 1.
4. **The "Stuck?" offer no longer replaces "Every square is filled. Check shows what to fix."** Clear the offer timer
   once the grid is full.
5. **The clue line hides on the solved sheet.**

Re-time a slower stranger's cold solve after fix 1. Week 1 must still finish in about 3 minutes.

### 5. Story editor: fixes 1–5
1. **Plant and reveal cards.** At 390×551, 360×640 and 390×640, every week's twist line and Time/Help must sit above
   the button bar. Must.
2. **The OWL line:** "OWL is the shortest word on this sheet,". Must.
3. **Desktop status:** show the archive status only below 1180 px. Do it if it fits; otherwise it waits for 0.2.1.
4. **Journal type:** the solved line and Teodor's signature are set in the italic serif. Do it if it fits.
5. **The offer, verb-first:** "Tap the bulb for one letter.".

### 6. Compliance: fixes 1, 2, 3 and 5
1. **★57:** on short phones the visitor line goes before the gift card's h2. Verify at 390×551 and 320×568 with a
   two-line title.
2. **The engine cut:** see ruling 2.
3. **The rename trap:** the guide names all five CONFIG strings that hold "Crossing Notes". The guide stays ≤ 3,000
   characters.
5. **An emptied `story.cast` fails the CONFIG check** with a clear message.

Compliance fix 4 (the win scroll that cuts the kicker at 390×592) is core's. I have sent it to core 0.2.1.

## Core 0.2.1
Do not change core in this round. When the release lands, I will send you the migration step, with exact edits:
- rebuild on 0.2.1;
- remove the `CORE-WORKAROUND`s it lists;
- re-run everything.

If 0.2.1 lands before you finish, I will tell you; then do the migration as the last step of this round.

## When done
On ports 6111/6112, re-run:
- check-page, meta-check, name-lint and engine-test;
- `test/run.js`, on the source and on the minified mirror;
- the emulator tour: owner and anon, light and dark, at 320, 360, 390 and 1240;
- the win run;
- the two timed cold solves.

Re-shoot `page/shots/blind/`.

Then report in under 400 words:
- each fix: done, partly done, or declined with the reason;
- the byte ledger;
- anything I need to decide.
