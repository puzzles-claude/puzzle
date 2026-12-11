# Marrowby Lost Property: build notes

This is d1 "Last Lamp" plus D3 "Signed For", on core 0.2.1 (shell 0.3.2) and pz-story 0.2.1, version 1.2.0. Round 5 is the final polish. The source is in `page/src`. `assemble.mjs` builds the page and needs terser@5 and csso@5.

## Sizes (round 5, core 0.2.1 with shell 0.3.2)

KiB = 1024 B. The owner's caps: page ≤ 300 KiB (307,200 B), game part ≤ 137 KiB (target 135), CONFIG ≤ 27 KiB (27,648 B).

| Block | Round 4 | Round 5 | KiB now |
|---|---|---|---|
| core 0.2.1 (shell 0.3.2 in round 5) | 163,764 | 163,770 | 159.93 |
| pz-story 0.2.1 | 24,494 | 24,494 | 23.92 |
| engine (names kept) | 39,507 | 39,507 | 38.58 |
| CONFIG | 27,488 | 27,569 | 26.92 (79 B under the cap) |
| game JS (names kept) | 27,594 | 28,689 | 28.02 |
| game CSS | 11,969 | 12,167 | 11.88 |
| frame | 5,260 | 5,260 | 5.14 |
| **Game part** | **136,312** | **137,686** | **134.46** (target 135, hard cap 137) |
| **Page** | **300,076** | **301,456** | **294.39** (gzip 104.1; cap 300) |

The byte ledger for round 5: +1,374 B in the game part and +6 B in core. The spot check's four fixes are +185 B of that (JS +116, CSS +69).
- game JS, +1,095 B: must 1's line, must 2's switch to Hooks, must 3's Settings function and the end of the skip's caption, must 4's pause, resume and stop, fix 5's shift label, fix 10's Undo and Redo words, the progress note, and the spot check's fixes 2–4.
- game CSS, +198 B: fixes 8 and 9, the card hairline, the teach line, the comment on the 600 px limit, and the spot check's fix 1.
- CONFIG, +81 B: fix 6 adds 82 B and fix 7 saves 6 B; the guide's lines 7–8 add the rest.
- core, +6 B: shell 0.3.2, which fixes the dark primary button.
- Headroom: the game part is 554 B under the 135 KiB target, CONFIG 79 B under its cap, and the page 5.6 KiB under its cap.

Round 3 on core 0.2.0 was page 301,349 and game part 137,577. With the workarounds still in, the 0.2.1 build was 302,053 B, as MIGRATION-0.2.1 says. Taking them out (M.1–M.16) gave the doc's 299,692; round 4 was 384 B over that, for its additions: the check for 0.2.1's text words (C1), the fifth tag, the result-sheet rules and the SPEC legend's `feel` and `config` keys.

game.js ships through terser with names kept, per the owner's ruling: no mangle, no compress, the `/*!` banner kept, lines wrapped at 160. Long strings cannot be wrapped, so 9 lines run longer. A remixer can find `finale`, `result` or `journal` by name.

Round 3 added 3,126 B: the remix-safety checks, the reload and card-model fixes, the 345 px rule and the SPEC legend. With the round-2 code, the names-kept UI alone put the game part at 141.4 KiB and the page at 301.3 KiB, both over the caps. So the engine goes through the same names-kept pass. It was 48.4 KiB through stripInline and is now 38.3 KiB, with every name and the `/*! == ENGINE ==` banner kept; only the indentation is gone. `assemble.mjs --readable` still builds both with their indentation. The CSS ships readable, one rule per line.

## Checks on the final build (round 5)

All on ports 6121/6122. The page was 301,271 B for this run; the spot-check fixes and their re-run are under "After the spot check" below.
- build-page `--check`: OK. Core 0.2.1 with shell 0.3.2, sha256:67430b98412b69cd; pz-story sha256:edfbb829e901fad3.
- check-page: 0 FAIL, 4 WARN. The warnings are size bands only.
- meta-check, name-lint, engine-test: 0/0.
- `test/run.js` with Chromium: **262/262** on the source, and **262/262** with `--page-engine`. The 19 new checks are listed under Round 5 below.
- `seal.js --check`: 0 problems.
- Emulator matrix (owner and anon, light and dark, 320/360/390/1240): **PASS**. In all 16 runs the board is in view, there are 0 errors, no horizontal scroll and small targets 0/24. Ready time is 301–791 ms.
- `assets/qa-steps-win.js`: **PASS** as owner and anon, with 0 page errors.
- Tours A–S were re-run, plus three new ones:
  - T: the result sheet at nine sizes on three paths, as owner and anon (see must 1);
  - U: musts 2 and 3 and fixes 5, 8, 9, 10 and 12, the hairline and the teach line;
  - V: axe on Settings after Skip story and on the result after Skip, light and dark.
- Every tour matches round 4 except where round 5 meant a change:
  - the Contents count names the shift (A, B, M, R);
  - the result's note is now its line, so tours B and O find no separate note;
  - at 390×592 the sheet rises to the canopy and the figures clear the actions (N, P);
  - the progress note has gone by the next mark (L1).
- `__qa.errors` and `warnings` are empty on every tour. Tours that reload log the harness's "(frame gone)".
- axe-core 4:
  - Tours F and K: 0 violations once the card has faded in, as in round 4.
  - Tour Q: 0 after the fade; mid-fade it still flags the counterfoil's text, as in round 4.
  - Tour V: 0 on all four surfaces.
- Shots: `r5-*` are new. `contact.png` is rebuilt (129 shots).

The remix copies and the fault copies were run in round 4 (below) and are not affected by round 5's changes, except C1's fixture, which the suite re-runs.

### Round 4 (core 0.2.1, shell 0.3.1)

All on ports 6121/6122.
- build-page `--check`: OK. Core 0.2.1 sha256:727679b6156952b1, pz-story sha256:edfbb829e901fad3.
- check-page: 0 FAIL, 4 WARN. The warnings are size bands only.
- meta-check, name-lint, engine-test: 0/0.
- `test/run.js` with Chromium: **243/243** on the source. With `--page-engine` (the engine taken from the built page): **243/243**. The goldens match byte for byte. M.17 is in. The C1 fixtures are now three: `{0} de {1}` passes, `{n} de {m}` warns, and `5` stops the page.
- `seal.js --check`: 0 problems.
- Emulator matrix (owner and anon, light and dark, 320/360/390/1240): **PASS**. In all 16 runs the board is in view, there are 0 errors, no horizontal scroll and small targets 0/24. Ready time is 334–906 ms.
- `assets/qa-steps-win.js`: **PASS** as owner and anon, with 0 page errors.
- Tours:
  - Tours A–Q were re-run, plus two new ones:
    - R: the result after Reveal and after Skip story, the journal and the Contents count;
    - S: the cursor ring in forced colours.
  - Each tour has the same verdict as in round 3. `__qa.errors` and `warnings` are empty on every tour. Tours that reload log the harness's "(frame gone)".
  - Changes from round 3:
    - P: 320×568 is fixed.
    - A: Check my marks shows "4 of your marks disagree with the logbook." within 300 ms. The status clears once the hook is fixed.
    - K: with the page scrolled to its end, the board padding stays after the sheet closes. This is the round-3 design: it shrinks only off screen.
  - The `cardAt` 860 timing is unchanged: the card comes at 879 ms, and at 439 ms under reduced motion.
- The cursor ring (art director fix 1) now relies on core:
  - Tour M: no ring at load, after a reload or in the 1200×630 card. At rung 3 the only ring is the hint's. Keyboard focus in the grid brings the ring back. Tab out removes it.
  - Tour S, in normal colours and in forced light and dark: no ring at rest. One ring with the grid focused. None after Shift+Tab out. At rung 3 in forced colours only the hint ring shows.
  - In forced colours the primary button edge is core's: 2 px, black in forced light and white in forced dark.
- axe-core 4:
  - Tours F and K: 0 violations, the same surfaces as round 3, once the card has faded in.
  - Tour Q: 0 violations after the fade. Mid-fade, axe still flags the counterfoil's text for contrast.
- Remix copies (`r4/remix`):
  - typo: 5 warnings with "did you mean";
  - `tachado:`;
  - short mode: none;
  - 3 casebook items: a warning ("needs at least 5 entries") with a Fix;
  - parasol: 2 sealed warnings;
  - plain-text signs work with no lift;
  - `after.max` 120: now core's error box ("must be a whole number from 1 to 90"), as §6 says.
- Fault copies:
  - a story fault and a syntax fault each show core's Copy for Claude;
  - the syntax box no longer adds a second ReferenceError.
- Offline after load: 0 requests.
- Shots: there is no `page/shots/blind/` for this game. The new shots are `r4-*`, plus the six `r3-result-sheet-*` shots taken again. `contact.png` is rebuilt.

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

## Round 3 fixes

P = playtester, A = art director, S = story editor, C = compliance. Measurements are from tours L–O, the fixtures in `test/run.js` and the remix copies (scratch `r3/`).

### Art director

- **A1, done (the gate).** The cursor ring shows only while the grid has focus, and never on a hint cell: `.mb .pz-grid:focus-within .pz-cell.is-current:not(.is-hint){outline:3px solid var(--pz-focus);outline-offset:1px}`. Tour M found no ring at load, in the first frame after a reload, or in the 1200×630 card. At rung 3 the only ring on the board is the hint's (4 px, inset). Tab into the grid brings the cursor ring back, 3 px, outside the cell. Tab out removes it. A tap still rings the tapped cell, because a tap focuses it.
- **A2, done.** The 340 px rule is now the art director's 345 px rule, plus `.lab{gap:2px;padding:1px 0}` so the labels keep step with the 2 px gap. At 320 (a 305 px client in the harness) there is no sideways scroll, no word is split on Logbook or Hooks, and cells are 44.2 px. At 345 they are 49.2 px. The matrix runs at 320 show small 0/24.
- **A3, done.** At `data-ready` the Logbook page is opaque (1) and no animation runs. `start()` finishes the tab fade at first paint.
- **A4, done.** In forced colours the primary button has a 2 px ButtonText edge: black in forced light, white in forced dark. It is a `/*! CORE-WORKAROUND (remove on core 0.2.1) */` in the styles and is listed in the GAME banner.
- **A5, done.** Story cards fade in over 150 ms with the tabs' `pf` animation. Nothing runs 300 ms later. Under reduced motion no animation runs.
- **A6, done.** Contents dates stay on one line (`white-space:nowrap`). At 360 all five sit on one line inside the dialog.

### Playtester

- **P1, done.** A solved board whose morning never came now runs `finale` on load. Tour L reloaded at four points:
  - The final card up: the last page opens 0.86 s after the reload. The lamps are out except lamp 5, and the result shows the saved time. A second reload lands on "Next shift…" with the casebook chip.
  - Page 1, page 2 or the result: the reload lands on the finished shift ("Next shift…" and the chip). Undo and Hint are off. The last page is in Story so far. If the player had not signed, Sign for it waits there.
  - With every timer of a minute or more cut to 1.5 s, no "Stuck?" offer came in any of the four.
- **P2, done.** The bottom padding shrinks only off screen. Focus also goes back to the cell without a scroll (`preventScroll`), because a refocus at the page's end scrolled 18 px. Closing a card at the page's end now moves the board 0 px: Go on and Escape at 360×640, and a tap on the next answer cell at 390×844.
- **P3, done.** Hint before any mark tells the opening first: the start card shows and the sheet stays shut. Go on then opens the hint ("Read line 1 again.").
- **P4, done.** A full but wrong board says "Not quite. Every hook is full, but not every item is home." (`ui.notQuite`). The Check my marks chip stays. Both are still there 12 s later. Check then says "15 of your marks disagree with the logbook."
- **P5, done.** After the final mark from the keyboard, focus is on Go on in the final card.
- **Nits:** the hint sheet's primary button stays in DOM order, so focus order and visual order agree. Declined: moving it with CSS `order` would break that.

### Story editor

- **S1, done.** Shift 3's sealed first line reads "Two taps on the glass: Marsh, in the sun hat." `seal.js` resealed it. `--check` gives 6 ok, 0 problems, and the 5-word leak test passes.
- **S2, done.** Leave a line sits right under the lamp row, so the order is lamps, Leave a line, figures, actions. On a phone under 580 px tall (the signed-out viewer is 551), the result sheet may now rise to the canopy's edge (`max-height: calc(100svh - 88px)`), so the figures clear the actions too. With the sheet at scroll 0, tour P measured:
  - 360×640: Leave a line 354–422, figures 434–479, actions from 514.
  - 390×844: 518–586, figures 598–643, actions from 718.
  - 390×592 (owner viewer): 342–410, figures 422–467, actions from 466.
  - 390×551 (signed-out viewer): 282–350, figures 362–407, actions from 425.
  - 320×568: Leave a line is in view, but the actions take three rows, so the figures' values sit under them until the sheet scrolls (see Known gaps).
- **S3, done.** `finale` passes `cut` to `result`. Escape before the last page of shift 2 (no sign) and of shift 3 (signed by Marsh) shows "The last page is in Story so far."
- **S4, done.** The credits read "words and CSS drawings".
- **S5, done.** The shift-1 recap ends "…and a seed tray left on the sill for you." The leak test passes.

### Compliance

Each fix has a fault fixture in `test/run.js` ("Remix-safety fixtures"). Each fixture is the built page with one slip, loaded in Chromium. Every fixture passes with no TypeError, and the shipped page has 0 errors and 0 warnings.
- **C1, done.** A core word that is a function in core must stay one. `story: { of: "{n} de {m}" }` stops the page: "CONFIG.text.story.of must stay a function, as in core: (n, m) => n + ' of ' + m. Fix: write it as one, keeping its arguments."
- **C2, done.** A plain-text ending's `sign` is checked. Each key must be `player`, `name` or `log`, and `log` must be text of at most 90 characters. The fixture warns on `.plyer`, on `.lg` and on a 140-character log. Play goes on.
- **C3, done.** The `sign` lift skips anything that is not a list, so `beats: { x: 1 }` gets core's "CONFIG.episodes[0].beats must be a list. It is an object." in the fault box.
- **C4, done.** The engine carries a `/*! SPEC: CONFIG.text … */` legend that survives the build (once in the page). The CONFIG header says to search for "SPEC: CONFIG.text".
- **C5, done.** An `np.labels` key that matches no label in any shift's sets is a warning with a Fix.

## Round 4: core 0.2.1

The page moved to core 0.2.1 by `core/MIGRATION-0.2.1.md` §6. Each edit was one find-and-replace that matched once.

### The edits

- **Done:**
  - M.1 the `.is-out` CSS;
  - M.2 the kicker and How to play h3 sizes;
  - M.3 the forced-colours primary edge;
  - M.4 the banner;
  - M.5 and M.6 the `SG` sign lift;
  - M.7 the toolbar region;
  - M.8 the `cardAt` 860 split (one `F.solve` with `cardAt: 860`);
  - M.9 the finale's sign;
  - M.10 `Y.chapter` with CONFIG's words;
  - M.11 the `after.max` cap;
  - M.12 the journal's sign;
  - M.13 the Story so far count;
  - M.14 the `after.max` note;
  - M.15 the copy CSS;
  - M.16 the page's Copy for Claude;
  - M.17 the short-mode test: short mode now carries the sealed ending's `sign` (O. Marsh).
- **Kept, as §6 says:**
  - the finale's own `Y.open(eb.sealed, B.k)`, because a replay skips seen beats;
  - the `SW` checks on a plain-text `sign`, because core checks only that `sign` is an object.
- No `CORE-WORKAROUND` marker is left in page/src, story.js, engine.js or the page.

### Changes beyond §6

- **C1, updated for 0.2.1.** A core word that is a function in core may now be text with `{0}`, `{1}`.
  - `story: { of: "{0} de {1}" }` passes with no warning. Contents then reads "0 de 7".
  - A named slot (`"{n} de {m}"`) is a warning: "…has {n}, which core shows as typed. Fix: write {0}, {1} for the arguments of …".
  - Any other value (`of: 5`) stops the page with "must be a function, as in core: … or text with {0}, {1} for its arguments".
  - The check now also covers core's `feel` and `config` words. The SPEC legend, the CONFIG header and the README say so.
- **`test/run.js --page-engine`.** This runs the suite on the engine taken from the built page (the minified mirror) instead of engine.js.

### The coordinator's rulings

- **(a) The result figures at 320×568: fixed, 79 B.**
  - Core 0.2.1 fits the phone result sheet to the room under the board with an inline `max-height: min(46svh, 330px, room)`. That cut the sheet to about 300 px at every phone size, so Leave a line and the figures went under the actions again.
  - The page's two sheet heights now carry `!important`.
  - At 370 px and under, the result actions have 10 px side padding. So at 320 they take two rows, not three.
  - Tour P, with the sheet at scroll 0:
    - 320×568: figures 362–407, actions from 442;
    - 390×551 and 360×551: figures 362–407, actions from 425;
    - 360×640: figures 434–479, actions from 514;
    - 390×844: figures 598–643, actions from 718;
    - 390×592: figures 422–467, actions from 466. The boxes touch, but the actions' own 8 px padding keeps the text clear.
  - Leave a line is in view at all six sizes.
- **(b) The blank fifth tag after Skip story or Reveal: fixed.** The tag shows its finished state, "Ticket E", the same as the canopy's fifth hook. Tour R: after Reveal on shift 1 the lamp row reads Mr Abara, Tomasz, June, Priya, Ticket E. After Skip story on shift 2 the fifth tag also reads "Ticket E".
- **(c) A reload during the last pages does not reopen the last page: accepted.** The page is in Story so far, with Sign for it if the player had not signed. See Known gaps.
- **(d) Counterfoils not logged after Reveal: declined.** It would cost about 20 B. The Reveal ending says only that every item is back on its hook; the player never sees the owners' visits. Logging the counterfoils would make Story so far tell scenes the player did not see, and its count would read 7 of 7.
  - After Reveal on shift 1, Story so far holds the start card, the hint's margin note, the progress cards and the helped ending.
  - Contents reads "2 of 7".

## Round 5: final polish

All four lenses were GO in round 4. These are the brief's items (`page/review/round-4/FIX-BRIEF.md`).

### The musts

1. **Done: the result figures clear the actions on the note path.**
   - The "last page is in Story so far" note is now the result's line (`U.lastPageKept`). After Reveal it follows the helped line. The separate note under Leave a line is gone, so the sheet is one line shorter.
   - The short-phone rule now reaches 600 px, not 580, so it covers both viewer frames (551 and 592 px).
   - Tour T measures nine sizes from 320×554 to 390×844 on three paths: Not yet on shift 1; Skip story, then Reveal on shift 2 (the helped line and the note, two lines); Skip story and a solve on shift 3. With the spot check's fix 1, the figures clear the actions at every size, as owner and anon: by 35–85 px on the note path, 12–62 px on the two-line path, and 57–159 px on shift 3, which has no Leave a line. Leave a line is in view wherever there is one.
2. **Done: the hint opens the tab that holds its cell.**
   - A "where" rung with a line still opens the Logbook.
   - Any other hint whose cells lie on no open line switches to Hooks on rung 1 and scrolls to the hook. That covers Mr Abara and the seed tray, and also any other hook in the same state, such as the cake tin.
   - It stays on Hooks for rungs 2–4. Rung 3's ring is on a visible cell.
3. **Done: Settings shows the real story state after a skip.**
   - After Skip story, Settings' Story row has no mode checked, plus core's note in CONFIG's words ("skipToast").
   - Choosing any mode ends the skip, and the row then shows that mode with no note. After Full, the next counterfoil comes up as a card.
   - When the skip ends, by Settings, the journal or Turn back on, the caption "Story skipped…" and the Turn back on chip go too. Before, the caption stayed after the skip had ended.
4. **Done: the clock pauses while a story card is up and stops at the last mark.**
   - A card's open pauses the timer and its Go on resumes it. The win calls `timer.complete()` at the last mark, so the last pages and the result do not count.
   - A reload while a card is up keeps the time.
   - The saved `ms` equals the time at the last mark.

### Cheap fixes

5. **Done.** Story so far's count is per shift: "Shift 2 · 0 of 7". C1's fixture now expects "Shift 1 · 0 de 7".
6. **Done.** `text.input.help.values`: "Type x to strike a hook out or o to ring it; Backspace clears it."
7. **Done.** `storyModes.full` is "Full".
8. **Done.** In forced colours the hint sheet has a 2 px top edge (`.hs{border-top:2px solid}`): black in forced light, white in forced dark.
9. **Done.** A ringed hook that Check marks wrong draws its triangle in `--pz-bad` (rgb 178,16,23; 6.58:1).
10. **Done, as a `CORE-WORKAROUND` for core 0.2.2.** The toolbar's Undo and Redo say "Undone" and "Redone" in CONFIG's words (`text.input`), as Ctrl+Z on the grid does. The banner and the code are marked.
11. **Done.** The REMIX GUIDE's lines 7–8 now name `text.config` and say a core function may be text with `{0}`, `{1}`. The guide is 2,992 characters in 35 lines.
12. **Done, as the last step.** The rebuild inlines core with shell 0.3.2, sha256:67430b98412b69cd. Tour U measured the dark theme:
    - Go on: fill 3.02:1 on the surface, label 5.39:1;
    - Tell me why: also 3.02 and 5.39.

### Optional items, all done

- A hairline above the sticky story-card buttons (`box-shadow:0 -1px var(--pz-line)`).
- The practice teach line is balanced. At 360 it is two lines, the last "out. Two taps ring it.", with no "it." alone.
- A progress note ("The station clock says three…") clears at the next mark.

### Declined, as the brief says

- **Curly quotes:** CONFIG has 79 B of headroom, and resealing the endings is a risk this late. For a later version.
- **Short mode after Reveal:** it does not celebrate, and that is honest.
- **C31, a replay link in the share:** a stretch row, not for this version.

### New tests (test/run.js, "Round 4 polish (musts 1-4)")

20 checks were added, so the suite is 263 checks:
- must 1: the line, no note under it, the sheet height at 390×592, and the figures clear at 390×592 and 390×551;
- must 2: a line hint stays on the Logbook; a no-line hint (the cake tin) moves to Hooks on rung 1 and stays there for rungs 2–4; rung 3's cell is visible; a Mr Abara hint shows its cell on Hooks;
- must 3: after Skip, the Story row has none checked and the note; Full ends the skip, and the caption and chip go; Settings then shows Full;
- must 4: the time a card is up is not counted; the saved time is the last mark's; a reload with a card up keeps it; a mark in a card's first 1.5 s does not restart the clock (the spot check's leak);
- a guard that a mark after Check my marks clears the wrong flags and the hint, and no page errors.

### After the spot check

The round-5 spot check (`page/review/round-5/spot-check.md`) was GO with no regressions. Its four fixes are in, +185 B (the brief said about 182; the journal's `?.` adds 1 B, the rest is the build):
1. **Must 1, the last case.** A helped player (Do it for me or Reveal) who then took Skip story, Not yet or Escape got a two-line line, and the figures were cut by 5 px at 390×551 and 2 px at 320×554. In the short-phone block the line, the lamps and Leave a line now have `margin-bottom:6px`. Tour T's shift 2 is now Skip story, then Reveal: it clears by 13 px at 390×551 and 16 px at 320×554, and by 12–62 px at the other sizes. The note path gains 18 px (36 at 390×551).
2. **Must 2, the ring under the hint sheet.** Rung 1 scrolls the line's first child to the centre. Rung 3 scrolls the first ring to the centre. Tour U at 390×592, one ladder per move left on the board, starting on the Logbook: 8 of 8 pinned lines and 10 of 10 rings sit between the top bar and the sheet. The spot check had 26 of 49 lines and 47 of 49 rings out of view.
3. **Must 4, the clock leak.** A mark in a card's first 1.5 s no longer restarts the clock under the card: `timer.input()` now runs after the card check, and only when no card is left up. A new test holds a card for 3 s after such a mark. It counted 3,953 ms on the old page and counts 920 ms now.
4. **The journal.** Choosing a mode there ends the skip and also removes its Turn back on button.

Re-run on the final page (301,456 B), on ports 6121/6122:
- build-page `--check` OK (core 67430b98412b69cd); check-page 0 FAIL, 4 size WARN; meta-check, name-lint, engine-test 0/0;
- `test/run.js` **263/263** on the source and with `--page-engine`; `seal.js --check` 0 problems;
- the matrix (16 runs) PASS, ready 304–733 ms; the win run PASS as owner and anon;
- tours T (owner and anon) and U: as above, `__qa` clean. T's only FAIL is the harness's "(frame gone)" after its reload.

## Core workarounds

One, added in round 5, for core 0.2.2:
- **Undo and Redo on the toolbar say nothing.** Core 0.2.1's toolbar announces a handler's result only when it is text. The page's handlers (`ur`, before `PZ.shell.init`) say "Undone"/"Redone" through `PZ.input.echo`, in CONFIG's `text.input` words. Remove it when core announces them.

Core 0.2.1 fixed all eleven that round 3 carried, and M.1–M.16 took them out. The list below is kept for the record:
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
11. Core 0.2.0's `.pz-btn.is-primary` has `border:0`, so forced colours draw the primary button with no edge. The styles give it a 2 px ButtonText border in forced colours. Remove it on core 0.2.1.

Also for core (not worked around): in forced colours the cursor ring and the hint ring are drawn the same (3 px Highlight, inset). Since 0.2.1 the cursor ring shows only while the grid has focus, so they meet only when a hint cell is also the cursor. Round 3 noted that core's length message has no "Fix:".

## Known gaps

- At 1240 the result sheet overlaps the canopy's right 30 px. It does not cover cells or lamps. The tools beside it hide while it is open.
- At 320 px the cells are 44.2 px in the harness (a 305 px client, as with a classic scrollbar). Just above the 345 px rule, a 346 px frame with a classic scrollbar gives 41.8 px cells; with overlay scrollbars, as on phones, they are 44.8 px.
- A reload during the last pages or on the result lands on the finished shift. The last page is not shown again. It is in Story so far, with Sign for it if the player had not signed. The coordinator accepted this in round 4.
- After Reveal, the owners' counterfoils are not logged in Story so far, because the player never saw them. Round 4 declined to log them; see (d).
- The result sheet keeps its own heights over core 0.2.1's fit to the board (`!important` on its two heights). Core's fit, `min(46svh, 330px)`, would put Leave a line and the figures under the actions at every phone size. Whether core should allow a taller sheet is a call for core. On a phone frame up to 600 px tall (both viewer frames) the sheet may rise to the canopy.
- Settings has no "skipped" Story mode. After Skip story the page unchecks core's three radios and adds a note; core could offer the state itself.
- CONFIG has 79 B of headroom under its 27 KiB cap. A remix that adds words will need the cap raised or words cut.
