# Marrowby Lost Property · round 4 (final) · owner's fix brief

**All four lenses are GO:** PLAYTESTER, ART DIRECTOR, STORY EDITOR and COMPLIANCE. The non-★ gate is 26/26, and check 5
is settled as PASS: the 1.9 s run was the viewer.

This brief is the last polish before publishing. It holds one regression that every lens flagged, two real UX bugs,
and a handful of cheap fixes. After this, one spot-check critic verifies the changed surfaces, and then the page is
published privately.

## Musts

1. **The result-sheet figures go under the buttons (ruling a, flagged by all four lenses).** After Skip story, Not yet
   or Escape on a last page, the note "The last page is in Story so far." pushes Time, Hints and Crossings-out under
   the action row at 390×592, 390×551, 412×600 and 320×554. Fix it as the story editor and the playtester tested it:
   - the note takes the place of the result line, so it reads "All home / The last page is in Story so far." (about +15 B);
   - the short-phone limit at src/game.css:85 goes from 580 to 600 px.

   Verify in the real viewer, owner and anon, in both gallery frames and at 320×568. The figures must clear the buttons
   on the signed, Reveal and note paths.
2. **The hint points to an empty page** (playtester fix 2). When the hint is about Mr Abara or the seed tray, the
   Logbook stays open, but the highlighted cell is on the hidden Hooks page. The hint must switch to the tab that holds
   its cell (src/game.js:308). Test it on every hint rung.
3. **Settings misreports a skip** (story editor fix 2). After Skip story, Settings still says Story "Full", and choosing
   Full never brings the cards back.
   - Choosing any Story mode in Settings ends the skip, and Settings shows the real state.
   - Use the smallest change that makes both true. A separate "Story cards" switch is not required.
4. **The clock counts story reading** (playtester fix 3, the owner's call). Yes: pause the clock while a story card is
   up and stop it at the last mark. Time and the shared line then measure solving, not reading speed. Keep the clock
   honest across a reload.

## Cheap fixes (all accepted)

5. **Story so far per shift** (story editor fix 3): "Shift 2 · 0 of 7" (about 15 B).
6. **The How to play controls** (story editor fix 4): `CONFIG.text.input.help.values` = "Type x to strike a hook out
   or o to ring it; Backspace clears it." (81 B).
7. **One label for one setting** (story editor fix 5): `storyModes.full` = "Full" (−6 B).
8. **Forced colours** (art director fix 2): story cards and the hint sheet get an edge. Add `.hs{border-top:2px solid}`
   in the forced-colours block (+25 B).
9. **The wrong triangle on ringed cells** (art director fix 3): `.mb .is-filled.is-bad::after{background:var(--pz-bad)}`
   (+54 B).
10. **Silent Undo/Redo buttons** (compliance fix 2): the toolbar Undo and Redo announce "Undone" and "Redone", as
    Ctrl+Z does (+101 B). Mark it `CORE-WORKAROUND`; it is filed for core 0.2.2.
11. **The REMIX GUIDE** (compliance fix 3): replace the two stale phrases at lines 14–15 with the report's replacement
    line. The guide must stay within its character cap.
12. **The dark primary button** (art director fix 4): this is fixed in core. Shell 0.3.2 paints the primary button with
    `primary`/`on-primary`.
    - Rebuild with build-page.mjs as your last build step.
    - Expect the inline core to be sha256:67430b98412b69cd.
    - Check the dark "Go on" and "Tell me why": the fill ≥ 3:1 on the surface, and the label ≥ 4.5:1.
    - No page rule is needed.

## Optional, only if bytes allow

- **The hairline above the sticky story-card buttons** (art director nit, about 40 B).
- **The practice teach line** at 360 breaks with "it." alone: reword it, or add a no-break space.
- **The progress note "The station clock says three…"** clears after the next mark.

## Declined

- **Curly quotes:** CONFIG headroom is about 160 B, and resealing the endings is a risk this late. Record it in
  BUILD-NOTES for a later version.
- **Short mode after Reveal:** it does not celebrate, and that is honest.
- **C31, a replay link in the share:** a stretch row, not for this version.

## Bytes

| Part | Limit |
|---|---|
| game part | target 135 KiB, hard cap 137 KiB |
| CONFIG | ≤ 27 KiB (27,648 B) |
| page | ≤ 300 KiB |

Keep the byte ledger in BUILD-NOTES.

## When done

On ports 6121/6122, re-run:
- build;
- check-page, meta-check, name-lint, engine-test;
- the test suite on the source and on the engine taken from the page;
- the seal check;
- emu-qa: the full matrix including 320, owner and anon, light and dark, plus the win run;
- axe;
- tours A–S.

Add tests for musts 1–4.

Then report in under 350 words:
- each item: done, partly done, or declined with the reason;
- the byte ledger: game part, CONFIG and page;
- test counts;
- anything I need to decide.
