# Marrowby Lost Property: build notes

This is d1 "Last Lamp" plus D3 "Signed For", on core 0.2.0 and pz-story, version 1.2.0. The source is in `page/src`. `assemble.mjs` builds the page and needs terser@5 and csso@5.

## Sizes (round 2)

KiB = 1024 B. The owner's caps: page ≤ 300 KiB (307,200 B), game part ≤ 137 KiB (target 135), CONFIG ≤ 27 KiB.

| Block | Bytes | KiB |
|---|---|---|
| core | 163,772 | 159.93 |
| pz-story | 23,782 | 23.22 |
| engine (names kept) | 39,173 | 38.25 |
| CONFIG | 27,215 | 26.58 (cap 27) |
| game JS (names kept) | 27,083 | 26.45 |
| game CSS | 11,951 | 11.67 |
| frame | 5,260 | 5.14 |
| **Game part** | **134,464** | **131.31** (target 135, hard cap 137) |
| **Page** | **298,236** | **291.25** (gzip 102.8; cap 300) |

game.js ships through terser with names kept, per the owner's ruling: no mangle, no compress, the `/*!` banner kept, lines wrapped at 160. Long strings cannot be wrapped, so 9 lines run longer. A remixer can find `finale`, `result` or `journal` by name.

With the round-2 code, the names-kept UI alone put the game part at 141.4 KiB and the page at 301.3 KiB, both over the caps. So the engine goes through the same names-kept pass. It was 48.4 KiB through stripInline and is now 38.3 KiB, with every name and the `/*! == ENGINE ==` banner kept; only the indentation is gone. `assemble.mjs --readable` still builds both with their indentation. The CSS ships readable, one rule per line.

## Checks on the final build (round 2)

CHECKS_PLACEHOLDER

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
