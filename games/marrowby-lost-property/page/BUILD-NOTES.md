# Marrowby Lost Property: build notes

This is d1 "Last Lamp" plus D3 "Signed For", on core 0.2.0 and pz-story. The source is in `page/src`. `assemble.mjs` builds the page and needs terser@5 and csso@5.

## Sizes (round 1)

| Block | KiB |
|---|---|
| core | 159.9 |
| pz-story | 23.2 |
| engine | 48.3 |
| CONFIG | 25.8 (cap 27) |
| UI | 30.5 (js 20.2, css 10.3) |
| frame | 5.2 |
| **Game part** | **133.0** (target 135, hard cap 137) |
| **Page** | **292.9** (gzip 101.0) |

The UI is minified. A readable game.js (`assemble.mjs --readable`) puts the game part at about 141 KiB, which is over the hard cap. The CSS ships readable, one rule per line.

## Checks on the final build

- check-page: 0 FAIL, 4 WARN. The warnings are size bands only.
- meta-check, name-lint, engine-test: 0/0. Engine-test ran 9/9 fault fixtures and selfTest's 46 rows.
- Full `test/run.js` with Chromium: **232/232**. The goldens are the same in node and in headless Chromium.
- `seal.js --check`: 6 ok, 0 problems. Every sealed ending opens.
- Emulator matrix (owner and anon, light and dark, 360/390/1240): **PASS**. In all 12 runs the board is in view, there are 0 errors and no horizontal scroll, and ready time is 283–539 ms.
- `assets/qa-steps-win.js` as owner and anon: **PASS**. The run reaches "All home", Copy works, the share shows and there are 0 errors.
- axe-core 4: 0 violations on 12 surfaces. They are the first frame (light and dark), start card, hint, Hooks, counterfoil, both last pages, result, Story so far, Contents and Settings.
- Tours A–I (fake dates, every story path, reduced motion, forced colours, keyboard): `__qa.errors` and `warnings` are empty. Tours that reload log the harness's "(frame gone)".

## Round 1 fixes

P = playtester, A = art director, S = story editor, C = compliance.

### Playtester

**P1, done.**
- No authored block is in hook order, reverse hook order or a shifted diagonal.
- `Engine.rowFault` backs a selfTest row, a lint warning and a "Row order" test.
- Casebook rows are reshuffled until they pass; 24 of 24 weeks pass.
- The goldens changed only in the casebook titles and row order.

**P2, done.**

**P3, done.** Lines open and close on their own. A probe moved 0 px for lines 2, 3 and 7 at 390×844 and 360×640.

**P4, done.**
- Shift 1 is easier: line 8 is cut and two lines now give hooks directly. It is graded 36, against 64 for the sun hat.
- "Practise first" is on the first frame.
- Cards are non-modal.

**P5, done.** The goal shows from load, and the teach line sits under line 1 from the first frame.

**P6, done.** Redo works from a button, Ctrl+Y and Ctrl+Shift+Z.

**P7, done.** On a reload the caption shows the next line, with a chip to the next puzzle. Serial dates are kept (JUDGE #10).

**P8, done.**

**P9, done.**
- A 90-second stall offers a hint, at most once every 2 minutes and three times a shift.
- A setting hides the Hint button, and then no hint is offered.

**P10, changed.** Counterfoils are non-modal cards rather than light-dismiss dialogs.

**P11, done.**

**P12, done.** (a) follows S3.

**Playtester nits:**
- The focus ring on ringed cells is solid. Done.
- The radio buttons are unchecked while the story is skipped. Done.
- The line-8 order went with line 8. Done.
- The curve: done.
- The practice note: done.
- Declined: core's 800 ms Enter guard (core), and hiding Crossings-out (it is the game's own count).

### Art director

**A1–A8, done.**
- A2: six type sizes, 14 px minimum for instructions.
- A3: kicker "A deduction puzzle · Shift 1".
- A4: 449 px column, 66 px cells, bigger lamps; the side column stays in view.
- A5: the kept lamp measures 3.4–3.8:1 against the morning sky.
- A6: the curve is scaled to its peak and placed after the figures.
- A8: `data-pz-board` marks the board in view.

**Art director nits:**
- The "Turn back on" chip now sits on one line. Done.
- "Casebook, week 50". Done.
- claude:search wording. Done.
- Declined: tag truncation (five tags at 360 cannot hold "violin case" at 12 px; the full names are in the rows), Shifts lamp glyphs (bytes), the forced-colours corner (core) and design-language.md (outside this folder).

### Story editor

**S1–S12, done.**
- S1: Sign keeps the page open, and the sign-offs are on their own lines (resealed).
- S10: "Received by O. Marsh", then the last lamp goes out with "The last lamp goes out.".

**Story editor nits:**
- "none of five home": done.
- Marsh is named in the recap: done.
- The practice page has no seal line: done.
- In Short mode the journal keeps the signature: done.
- Declined:
  - Leave a line on shift 3: there is no next shift to read it.
  - The teach-line verbs: they describe the look.
  - The serial start: the owner's call.

### Compliance

**C1–C7, C11, C12: done.**
- C3: `text.shell`, `input`, `save` and `story` override core's words.
- C4: Copy for Claude, story faults included.
- C5: an idle lint and sealed-ending check write warnings.
- C6: the hints, timer and `after.max` settings are wired; the dead keys are deleted.
- C7: the guide works with the page alone. The `/*! == ENGINE ==` marker survives the build.

**C8, changed.** The owner re-based the cap. The UI stays minified (see Sizes).

**C9, changed.** Per the owner's ruling, the provenance moved into How to play.

**C10, changed.** `__qa.answer()` is `[selector, taps]`.
- It opens Hooks first.
- In Full story it taps Skip story on the first counterfoil, so the generic run reaches the result.

**Compliance nits:**
- An unknown label now gets a "Fix:". Done.
- Declined:
  - the ` · ` joiner;
  - "Loading…" (the template's);
  - art colours in the theme (bytes);
  - `ui.carried` naming Marsh;
  - the second ReferenceError in the syntax box (core guard).

## Core workarounds

Each one is marked `CORE-WORKAROUND`, and all are listed in the GAME banner, for filing against core:
1. The toolbar is `role=group` outside any landmark. The page makes it a region.
2. Short mode never opens the sealed beat. The page opens it to read `sign`.
3. `feel.solve` caps `cardAt` at 800 ms. The page adds 60 ms.
4. feel's `.is-out` CSS is injected only by some effects. The game CSS defines it.
5. `story.after.max` is unchecked. The page caps it at 90.
6. The journal drops `sign`. The page keeps the sign line.
7. The Story so far count includes the Reveal ending. The page subtracts it.

## Known gaps

- At 1240 the result sheet overlaps the canopy's right 30 px. It does not cover cells or lamps.
- At 320 px the cells are 41 px. That width is not required.
