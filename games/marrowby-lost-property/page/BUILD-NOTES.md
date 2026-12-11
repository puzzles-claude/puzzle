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
| game JS (names kept) | 27,120 | 26.48 |
| game CSS | 11,901 | 11.62 |
| frame | 5,260 | 5.14 |
| **Game part** | **134,451** | **131.30** (target 135, hard cap 137) |
| **Page** | **298,223** | **291.23** (gzip 102.3; cap 300) |

game.js ships through terser with names kept, per the owner's ruling: no mangle, no compress, the `/*!` banner kept, lines wrapped at 160. Long strings cannot be wrapped, so 9 lines run longer. A remixer can find `finale`, `result` or `journal` by name.

With the round-2 code, the names-kept UI alone put the game part at 141.4 KiB and the page at 301.3 KiB, both over the caps. So the engine goes through the same names-kept pass. It was 48.4 KiB through stripInline and is now 38.3 KiB, with every name and the `/*! == ENGINE ==` banner kept; only the indentation is gone. `assemble.mjs --readable` still builds both with their indentation. The CSS ships readable, one rule per line.

## Checks on the final build (round 2)

All on ports 6121/6122.
- check-page: 0 FAIL, 4 WARN. The warnings are size bands only. The guide is 2,996 characters over 35 lines.
- meta-check, name-lint, engine-test: 0/0. Engine-test ran 9/9 fault fixtures and every selfTest row.
- Full `test/run.js` with Chromium: **234/234**. The goldens match byte for byte, the shift-3 owner order included. The re-based size gates pass: game part 131.30 KiB, CONFIG block 27,215 B, page 298,223 B.
- `seal.js --check`: 6 ok, 0 problems.
- Emulator matrix (owner and anon, light and dark, 360/390/1240): **PASS**. In all 12 runs the board is in view, there are 0 errors and no horizontal scroll, and ready time is 309–555 ms.
- `assets/qa-steps-win.js` as owner and anon: **PASS**, with 0 page errors. `__qa.answer()` still taps Skip story on the start card.
- Tours A–K: `__qa.errors` and `warnings` are empty on every tour. Tours that reload log the harness's "(frame gone)".
  - A–I are round 1's.
  - J is the card model at 360×640.
  - K covers sheets, padding, tabs, type, the practice, 1240 and the casebook.
  - The last two builds changed only CSS: Copy's min-width, then the counterfoil's Item and Found rows staying stacked at 360. The rows stack so the Returned stamp clears "platform bench". Static checks, the suite, the matrix and the win run were run again on the final build. Tours A and K were run on the min-width build, and J on the final one.
- axe-core 4 (tours F and K): 0 violations on 13 surfaces, the Check sheet included.
- Remix copies over file:// (`r2/remix/probe.js`):
  - typo: 5 warnings with "did you mean";
  - `tachado:` in the logbook and on a plain-text last page;
  - `after.max` 120: 1 warning;
  - short mode: none;
  - 3 casebook items: names `items` and 5;
  - parasol: 2 sealed warnings at ready;
  - plain-text dawn-1: Sign for it, no warnings.
- Fault copies: a story fault and a syntax fault each show Copy for Claude. The story fault is listed once.
- Offline after load: 0 requests through shift 1 and the casebook.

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

## Round 2 fixes

P = playtester, A = art director, S = story editor, C = compliance. Measurements are from tours J and K, the remix copies and the offline run (scratch `r2/`).

### The owner's rulings

- **Caps in KiB.** The page is 298,223 B, under 307,200 B. `test/run.js` now gates on the page itself: game part ≤ 137 KiB (it warns above 135), CONFIG block ≤ 27 KiB, page ≤ 300 KiB. JUDGE §3.15 has the re-based line.
- **Names kept.** See Sizes. `grep -c "function finale" index.html` gives 1. The REMIX GUIDE no longer points at `page/src` or `assemble.mjs`.
- **One story-card model** (P1, P2, P4, P5, S1, S2, S3):
  - Keyboard. The card's own key handler is gone. Escape closes the card from anywhere unless a dialog is open. Tab from the board walks Undo → Redo → Hint → Skip story → Go on, and Shift+Tab walks back. Enter on Go on closes the card, and focus returns to the cell it came from.
  - One card at a time. A newer counterfoil closes the older one, which stays in Story so far, and the newer one is read out. Tour J tapped on without closing anything: at most one card at a time, each read in turn. A card up for 1.6 s closed on the next mark. An older counterfoil still waiting in the story queue is not shown.
  - The start card first. It is told before the first story event. In a fast solve with no pause, the first card is "The seed tray".
  - After the solve, Undo, Redo and Hint are off, taps, Enter and Ctrl+Z change nothing, and `__qa.answer()` is empty. Only the final hook's card stands before the morning. `finale` rechecks the board.
  - Small screens. The card's actions are sticky, and phone cards are capped at `50svh − 100px`. At ≤ 370 px the counterfoil header is spaced tighter, so it fits on one line. At 360×640 Go on is in view on the start card and on every counterfoil. Card plus footer is 45.2% and 48.6% of the height.
  - The page gets bottom padding equal to an open card or hint sheet. At the page's end the last Place cell sits above the card (254 vs 295 at 360×640) and above the Check sheet (475 vs 515 at 390×844). The padding is set a frame later, so the observer never loops.
- **Sign for it** (S6, P7). Tag 5 reads "you" the moment the player signs. A plain-text ending keeps its `sign: { … }`: the page lifts it before `PZ.config.load`, a CORE-WORKAROUND. A copy with dawn-1 as plain text shows Received by and Sign for it, with no warnings. The CONFIG header and the guide say how to read a sealed ending and how to keep the sign line.
- **Art musts** (A1–A5): see Art director.
- **Compliance 1–4**: see Compliance. The Story so far count fix only runs on pz-story 0.2.0.

### Playtester

- **P1–P2, P4–P5:** done; see the card model above.
- **P3, done.** The Check sheet's primary button reads "Show me where" from the start. axe finds no violations in the open sheet.
- **P6, done.** On a finished casebook, the caption reads "Casebook done. A new one opens {date}." (`ui.weekDone`), on a reload too. Closing any result card puts the next line and its chip in the caption at once.
- **P7, done.**
- **P8, done.** The practice's goal reads "Find each lost thing's hook and owner." (`ui.goalTwo`).
- **Nits:**
  - The hint text is announced, not written into the caption under the sheet. Done.
  - "Undo restart". Done.
  - The undo burst: 6 undos in 30 s offer a hint, under the same 2-minute spacing and per-shift cap. Done.
  - Focus after Go on: done (P1).

### Art director

- **A1, done.** In High contrast (which core also sets under `prefers-contrast: more`), the selected tab's underline and the focus ring use `--pz-on-band`. The underline is rgb(244,252,249) on rgb(0,55,40).
- **A2, done.** In forced colours the tabs keep their own colours. The unselected underline is Canvas, the selected one Highlight, and the focus ring Highlight, in light and dark.
- **A3, done.** The type census is 12/14/16/20/30 plus the title. Core's kicker is 12 px and the How to play h3 16 px, marked `/*! CORE-WORKAROUND */` in the styles.
- **A4, done.** On phones the result sheet is `min(75svh, 520px)`. At 360×640 the lamp row (285–342) and the figures (354–399) sit above the actions (514).
- **A5, done.** The cursor ring is solid on every board cell. Only `.is-bad` is dashed.
- **A6, done.** Tabs fade in over 150 ms, and nothing is left running 250 ms later. Reduced motion turns it off.
- **A7, done.** At 1240 the tools hide while the result panel is open and come back when it closes.
- **Nits:**
  - The direction card drops the JUDGE reference. It now has a PALETTE line and says the home stamp stays fixed for the cream tags. Done.
  - The Copy button has a min-width, so "Copied" no longer moves the row. Done.
  - On phones the hint sheet's four buttons sit two by two, so Close no longer wraps alone. Done.
  - Declined:
    - A muted struck digit in dark: it would push the digit's contrast toward the limit, and the slash already carries the state.
    - Bigger phone lamps: at 360×640 the teach line ends 3 px above the footer, so the canopy cannot grow.
    - The Contents "Shifts" heading and the date wrap: core's markup.
    - `--lab:58px` at 320: the labels need the width, and 320 is not required.
    - The empty left third at 1240: ruling 10.

### Story editor

- **S1–S3, done** (the card model). In a fast solve the start card is first, at most one card waits, and the journal holds dawn-1.
- **S4, done.** Shift 3's owners are now June, Noor, Priya, Ticket E, Mr Abara.
  - Line 3 opens Noor over Priya.
  - `Engine.lint` returns `[]` and `rowFault` returns null.
  - The solution key is unchanged, so every seal opens (`seal.js --check`: 6 ok).
  - The goldens match byte for byte.
- **S5, done.** `ui.shiftSigned` reads "All home". The run.js test now expects it.
- **S6, done.**
- **Nits:**
  - No double full stop in spoken counterfoils. Done.
  - After "Not yet" the result says the last page is in Story so far. Done.
  - The player's line in Story so far has a hidden "Your line for the next clerk:" label and a 12 px gap. Done.
  - The practice row is titled "Three hooks" once a night shift is done. Done.
  - "A computer solver checks every shift". Done.
  - Left as they are: the Ticket E titles (the owner's call) and the practice ending's kicker (harmless).

### Compliance

- **C1, done.** The share block uses the system monospace. Offline after load, a full shift and the casebook make 0 requests.
- **C2, done.** The remix check runs at 0 ms. The parasol copy has both "sealed no longer opens" warnings 150 ms after ready. The shipped page has none.
- **C3, done.** `Y.prose` gets `{ ...PZ.story.TEXT, ...text.story }`. The `struck: "tachado:"` copy reads "tachado: " in the logbook, and also on a plain-text last page with a struck word. `Y.chapter` takes no words, so the page fills the chapter with `Y.prose` itself (a CORE-WORKAROUND). The CONFIG comment explains `struck`.
- **C4, done.** A misspelt key in `text.shell`, `input`, `save` or `story` is a warning with "Fix: did you mean …" (5 of 5 in the typo copy). The CONFIG comment names the core TEXT objects and says a function stays a function.
- **C5, done.** Names-kept build; the guide's GAME line is page-only.
- **C6, done.** The CONFIG header has the console snippet that reads a sealed ending. The guide says to keep `sign: { … }` beside a plain-text ending. Sign on a plain-text ending works (see Sign for it).
- **C7, done.** The practice has `short:`, so story mode "short" gives no warning.
- **C8, done.** The count fix only runs on pz-story 0.2.0.
- **C9, done.** The guide has a `dark.well` line.
- **C10, done.** `test/run.js` gates on page/index.html. JUDGE §3.15, §3.16 #10 and §3.17 #14 use the re-based caps.
- **C11, done.** The 3-item copy says "CONFIG.text.casebook.items needs at least 5 entries (rules.casebook.size)".
- **Nits:**
  - The engine.js SPEC comment and the README now say a story fault shows the fault box. Done.
  - The GAME banner names where each CORE-WORKAROUND sits by function, because line comments do not survive the build. Done.
  - Story faults are listed once in `__qa.errors`. Done.
  - The credits name the licences: MIT and SIL OFL. Done.
  - The Translate recipe covers functions and articles. Done.
  - `story.after.max` above 90 now warns. Done.
  - Declined: the syntax box's second ReferenceError (core guard).
- **Also fixed:** monday() no longer uses `toISOString` (check-page #20); it counts days with `Engine.serialDate`.

## Core workarounds

Each one is marked `CORE-WORKAROUND` in page/src, and the GAME banner lists them by the function they sit in, for filing against core:
1. The toolbar is `role=group` outside any landmark. The page makes it a region.
2. Short mode never opens the sealed beat. The page opens it to read `sign`.
3. `feel.solve` caps `cardAt` at 800 ms. The page adds 60 ms.
4. feel's `.is-out` CSS is injected only by some effects. The game CSS defines it.
5. `story.after.max` is unchecked. The page caps it at 90.
6. The journal drops `sign`. The page keeps the sign line.
7. The Story so far count includes the Reveal ending. The page subtracts it, on pz-story 0.2.0 only.
8. `sign` is allowed only inside a sealed ending. The page lifts it from a plain-text ending before load.
9. Core's kicker is 13 px and the How to play h3 is 18.72 px, outside the type scale. The styles set 12 and 16.
10. `Y.chapter` takes no words, so a struck word on a last page would read core's "crossed out:". The page fills the chapter with `Y.prose` in CONFIG's words.

## Known gaps

- At 1240 the result sheet overlaps the canopy's right 30 px. It does not cover cells or lamps. The tools beside it hide while it is open.
- At 320 px the cells are 41 px. That width is not required.
