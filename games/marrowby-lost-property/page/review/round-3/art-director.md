# Critic report: Marrowby Lost Property (New) — NO-GO (partial: ART DIRECTOR lens only; the verdict is partial)

**Page:** /home/user/puzzle/games/marrowby-lost-property/page/index.html (source: page/src/game.css, page/src/game.js) · **Evidence:** /home/user/puzzle/games/marrowby-lost-property/page/review/round-3/evidence/evidence.json (gather.log, shots/). I also ran:
- emulator runs on ports 6163,6164 of two fixed copies, `fixcopy/` and `fixfinal/` (report `look-ZdO21u`, `emu-fixfinal.txt`);
- Playwright file:// probes in `pw/`.

All of these are in /tmp/claude-0/s/745098434361/scratchpad/critic-marrowby-lost-property-r3-art-director/.

**Lenses:** ART DIRECTOR (§3.2) · **Date:** 2026-12-11

**Scores (this lens's rows only):**
- ★ 7/8
- non-★ 4/4 (100%)
- craft musts 13/14 (C20 N/A)
- stretch 2/4 (C21 N/A, C27 owed)
- story: not in this lens

**Verdict:** NO-GO (partial). A one-line change closes it. Round-2 fix A5 made the cursor ring solid with an unlayered rule, and that rule now beats core's "no ring on an unfocused grid":
- every first frame and thumbnail shows a ring on line 1's answer cell;
- at hint rung 3 the board shows two solid inset rings that differ only by colour and 1 px (★29, C08).

Every other round-2 fix held.

**Core-side (not counted):** four symptoms, listed in "Core-side and CORE-WORKAROUNDs" below:
- forced colours draw the cursor ring and the hint ring the same;
- forced colours erase the primary buttons' edge;
- the struck cell is pink in High contrast;
- the result curve is narrow on phones.

**Owed before public release (this lens):**
- C27: p95 frame time on a real mid-range phone.
- The human half of C33: show the 390 shot to one stranger.
- The gallery's real 1200×630 capture, and the moment it is taken. Today a capture at `data-ready` catches the board at opacity 0 (fix 3).

**Sizes with every fix below:** about +530 B. That gives about 298,750 B for the page (291.7 KiB, cap 300) and about 131.8 KiB for the game part (target 135).

## Previous fixes

| R2 fix | Status | Evidence |
|---|---|---|
| A1 HC tab ring and selected mark use `--pz-on-band` (C09) | HELD | HC light: focus outline and selected border are `rgb(244,252,249)` on `.top` `rgb(0,55,40)`. HC dark: the same colour on `rgb(8,54,40)` (pw/tabs.mjs; `art-director-tabs-modes.png`). Light and dark are unchanged (glow ring). |
| A2 forced-colours tabs (32, C30) | HELD | The unselected tab's border is Canvas; the selected border and the focus ring are Highlight, in forced light and forced dark (`art-director-tabs-modes.png`, rows 5–6). |
| A3 type scale ≤ 6 (C25) | HELD | Sizes 12/14/16/20/30 plus the title (46.8 px at 390, 44 at 360, 84 at 1240). I checked about 20 surfaces at 390 light/dark, 360 light and 1240 light/dark (pw/census.mjs; `census-*.json`). The kicker is 12 px at 5.98:1 (dark 6.16:1). |
| A4 phone result sheet `max-height:min(75svh,520px)` | HELD | Skip-story path: at 390×592 the lamp row is at 273–330, the stats at 377–422 and the actions start at 466; at 360×551 they are 263–320, 367–412 and 425. The full-story path is the same. Nothing is sliced, and the kept lamp burns above the sheet (pw/sheet.mjs; `art-director-result-360x551.png`). |
| A5 solid current-cell ring | **HELD as written, but it caused a REGRESSION** | Solid 3 px on blank, struck and ringed cells, in light `rgb(7,66,49)` and dark `rgb(194,236,226)`. It also shows when the grid is not focused (regression 1, fix 1). |
| A6 Logbook/Hooks fade (C28) | **HELD, with a side effect** | `pf` runs for 150 ms, no animations remain 260 ms later, and none run under reduced motion (pw/tabfade2.mjs). It also fades the board in at first paint (regression 2, fix 3). |
| A7 1240 tools hidden behind the result | HELD | `.pz-tools` is hidden while the win panel is open and visible after Close (index.html:210; pw/sheet.mjs `toolsAfterClose`; `art-director-result-1240.png`). |
| Nit: direction card had no PALETTE line and cited JUDGE | HELD | The card has a PALETTE line and no JUDGE reference (index.html:51–56). |
| Nit: home stamp hard-set | HELD | The card notes that the stamp follows the light `fill`. |
| Nit: hint sheet "Close" wraps alone | HELD | The sheet now uses a 2×2 grid (index.html:199). |
| Nit: Copy → Copied jumps | HELD | `min-width:9em` (index.html:178). "Copied" keeps the same width. |
| Declined: muted struck digit in dark | **Accept** | See "Builder's declines" below. |
| Declined: bigger phone lamps | **Accept** | See below. |
| Declined: Contents "Shifts" heading | **Partly accept** | The heading is core markup. The date wrap is page-fixable (fix 6). |
| Declined: `--lab:58px` at 320 | **Reason rejected** | 320 is in scope. Use fix 2. My 58 px suggestion was itself wrong (41.8 px cells in the harness). |

**Regressions introduced by the fixes:**
1. **A5 → a stale cursor ring (gate).**
   - Core's rule is layered: `.pz-grid:not(:focus-within) .pz-cell.is-current:not(.is-hint){outline:none}` (index.html:1779).
   - It hides the ring when the grid is not focused.
   - The page's unlayered `.mb .pz-cell.is-current{outline-style:solid}` (index.html:95) beats it at any specificity, so the ring is back on every first frame.
2. **A6 → the board fades in at first paint.**
   - The tab fade also runs on the first `openEp`.
   - At `data-ready`, the page holding the board is at opacity 0.00. It reads 0.18, 0.34 and 0.49 over the next frames and reaches 1.00 about 145 ms after ready (pw/firstpaint0.mjs, two runs).

## Top fixes (by player impact)

1. **[3 · ★29, C08 (must); brief §3.6 focus, §3.7 hint rung 3] On an unfocused grid the cursor ring shows on line 1's answer cell. At hint rung 3 the board shows two near-identical rings.**
   - **Evidence: at load.** At 390×844 light, `umbrella, hook 1` computes `outline: solid 3px rgb(72,94,85)`, offset −4 px (dark: `rgb(176,183,180)`), and nothing has focus. Round 2 showed no ring here (`art-director-first-frame-ring-r2-vs-r3.png`: top is round 2, bottom is round 3). That cell is line 1's answer ("so hook 1"). The ring is also in the 400 and 380 px cards (`art-director-card-400-380.png`), and on "paper crown 1" when Hooks opens (`art-director-w305-casebook-before-after.png`).
   - **Evidence: at rung 3 ("which").** The stale ring on umbrella 1 sits beside the hint's `4px solid rgb(7,66,49)` on waiting room 1, and both are solid inset rings (`art-director-cursor-ring-regression.png`, rows shipped/light/rung3 and shipped/dark/rung3; `art-director-hint3-modes.png`). They differ by ΔEOK 12.7 in light (13.9 in greyscale) and 14.2 in dark, plus 1 px of width. That is a colour-only pair, under C08's 15. A player told "look at these cells" sees two cells.
   - **Fix.** Replace index.html:95, and the same rule in src/game.css:31:
     - old: `.mb .pz-cell.is-current{outline-style:solid}`
     - new: `.mb .pz-grid:focus-within .pz-cell.is-current:not(.is-hint){outline:3px solid var(--pz-focus);outline-offset:1px}`
     - What it does: the ring is solid only while the grid has focus, and it is drawn just outside the cell, so it never matches the hint's inset ring. +69 B.
   - **Tested** by injection (pw/fixring.mjs) and in a full copy (`fixfinal/`):
     - At load: outline none.
     - At rung 3: one ring, the hint.
     - Keyboard in the grid: the cursor ring is outside the cell and the hint ring inside (rows fix/*/rung3kbd).
     - Tap: a solid ring on the tapped cell (emulator `fixfinal-owner-step-after-tap.png`).
     - At 320, where the gap is 2 px (fix 2), the ring is whole and sits above its neighbours, which are z-index 3 (`art-director-ring-fix-320.png`).
   - **Verify.**
     - At load, `getComputedStyle(document.querySelector('.lb .pz-cell.is-current')).outlineStyle` is `"none"`.
     - Hint to rung 3: exactly one ring on the board.
     - Tab into the grid: a 3 px ring appears outside the current cell.

2. **[3 · ★37, 36; JUDGE §3.17 #1 and #11] 320 px: the gather's w320 run FAILS ★37 with 10 targets at 41 px. On real phones the cells are exactly 44.00 px, with no margin. "harmonica" breaks mid-word.**
   - **Evidence: cell sizes.**
     - The w320 run (anon/light/320) measures 41 px. The emulator's frame has a 15 px classic scrollbar, so clientWidth is 305.
     - With overlay scrollbars (Playwright, iPhone SE emulation) cells are 44.00 at 320, 43.80 at 341 and 44.59 at 345. That is right on the line, and a hair under it at 341 px.
   - **Evidence: label words** (pw/labels.mjs). At ≤ 340 the label box is 60 px wide. At 85% stretch the widest words of this week's casebook measure:
     - sketchbook 67 px
     - harmonica 61 px
     - windowsill 60 px
     - footbridge 59 px

     So `overflow-wrap:anywhere` splits "harmonica".
   - **Fix.** Replace the trailing `@media (max-width:340px){:root{--lab:62px}}` at index.html:196 (src/game.css:78) with:
     ```css
     @media (max-width:345px){:root{--lab:62px}.pz-shell{padding-inline:4px}.pz-band,.top,.pz-tools{margin-inline:-4px;padding-inline:4px}.mb .pz-grid{--pz-gap:2px;padding:1px}.cs{gap:2px;padding:0 1px}.lab li{font-stretch:70%}}
     ```
     It costs +180 B.
   - **Tested.** pw/fix320b.mjs, and the emulator on `fixfinal/`:
     - Cells measure 44.19 px at 305, 47.19 at 320, 51.39 at 341, 52.19 at 345, 44.80 at 346 (the 370 rule takes over) and 47.59 at 360.
     - The canopy tags stay on their columns (offset 0) and there is no horizontal scroll.
     - "sketchbook" is 57 px at 70%, inside the 60 px box, so no word breaks.
     - The emulator ran 16 runs: owner and anon, light and dark, at 320, 360, 390 and 1240. Every run shows small targets 0/24, hScroll false, the board in view and 0 errors (`emu-fixfinal.txt`; `art-director-fixfinal-320-emulator.png`; also `art-director-w320-fixcopy-emulator.png` from the first copy).
   - **Verify.** Re-run the gather. w320 passes with small 0/24. At 320 in this week's casebook no label word is split.

3. **[5 · ★64, C01] The board fades in at first paint, so a capture taken at `data-ready` shows an empty well under the canopy.**
   - **Evidence.**
     - The opacity readings in the regression note above (pw/firstpaint0.mjs).
     - The gather's matrix shots are taken later and look fine, and C01's 100 ms clock passes.
     - But the gallery capture's timing is unknown, and the first frame is the thumbnail.
   - **Fix.** In `start()`, right after the `openEp(…)` call (index.html:3692; src/game.js:439), add:
     ```js
     D.querySelectorAll('.pg').forEach(g=>g.getAnimations().forEach(a=>a.finish()));
     ```
     This is scoped to `.pg`, so a remix that adds an infinite animation elsewhere cannot make `finish()` throw. +79 B.
   - **Tested** on fixcopy/index3.html with pw/firstpaint3.mjs:
     - Opacity is 1.00 on the first frame with `data-ready` set, and on every frame after.
     - A later tab switch still runs `pf` from 0.00, and no animations remain 300 ms later.
     - No page errors.
   - **Verify.** Sample `.pg.on` opacity per frame from load: it reads 1.00 from the first frame with `data-ready` set.

4. **[3 · 32, C30, core-side, optional CORE-WORKAROUND] In forced colours the primary buttons lose their edge.** "Tell me why" and "Go on" read as loose text next to boxed buttons.
   - **Evidence.** Core sets `.pz-btn.is-primary{border:0;…}` (index.html:2513). In forced light and dark, "Tell me why" computes `border: none 0px` while its neighbours have 1 px borders (pw/fcbtn.mjs; `art-director-forced-primary-before-after.png`, strips 1 and 3).
   - **Fix.** Inside the forced-colours block at index.html:211 (src/game.css:86), add:
     ```css
     /*! CORE-WORKAROUND: core 0.2.0 .pz-btn.is-primary has border:0, which forced colours erase */.pz-btn.is-primary{border:2px solid ButtonText}
     ```
     It costs about +120 B. File it for core 0.2.1 and drop it when core ships the fix.
   - **Tested.** The border becomes `2px solid rgb(0,0,0)` in light and `rgb(255,255,255)` in dark (strips 2 and 4). This does not change the verdict.
   - **Verify.** In forced colours, open the hint sheet: all four buttons are boxed, and the primary one has the heavier edge.

5. **[6 · C28 (stretch)] Story cards and the hint sheet cut in hard. Only the tabs fade.**
   - **Evidence.** pw/cdfade.mjs and pw/hsfade.mjs:
     - Shipped: a counterfoil card is at opacity 1.00 the frame it appears, and so is the hint sheet.
   - **Fix.** Change index.html:100 (src/game.css:32) `.pg.on{animation:pf .15s ease-out}` to `.pg.on,.hs{animation:pf .15s ease-out}`. `.cd` cards are `.hs`. +4 B.
   - **Tested.**
     - Hint sheet: 0.00 on the first frame, then a 150 ms fade.
     - Card: 0.62 at 67 ms and 1.00 by 300 ms.
     - No animations remain afterwards.
     - Under reduced motion both are at 1.00 at once with no animation (core's reduce rule).
     - Rung changes do not re-fire the fade, because the sheet stays displayed.
   - **Verify.** Place a hook that triggers a counterfoil: the card fades in. Then `document.getAnimations()` is empty 300 ms later.

6. **[6 · composition] In Contents at 360, "Wed 24 Feb" wraps under its date column.** The wrapped "Night shift 3 · The suitcase" then crowds "Casebook, week 50".
   - **Evidence.** `art-director-contents-360.png`: left is shipped, right is with the fix.
   - **Fix.** Append `.pz-toc small{white-space:nowrap}` to index.html:154 (src/game.css:62). +33 B.
   - **Tested.** The date sits on one line (right panel). The label still takes two lines, which reads as one item.
   - **Verify.** Contents at 360: every date is on one line.

## The 320 ruling

**320 is in scope.**
- Row 36 names 320×568.
- design-language §7 sets the fit range at 320–1240.
- JUDGE §3.17 acceptance #1 tests 320–1240.

The builder's "320 isn't required" is not accepted.

**Row results.**
- Row 36 passes: no horizontal scroll, zoom allowed, the board in view at 320×568, and the kicker and hook hidden at minimum density.
- ★37 passes on substance: touch devices with overlay scrollbars get 44.00 px cells.
- The auto FAIL comes from the emulator's 15 px classic scrollbar, a case almost no real 320 px device has.

**Take fix 2 anyway.** Today's margin at 320 is 0.00 px, and 341 px falls under 44 even with overlay scrollbars (43.80). Fix 2 costs 180 B, turns the gate row green in the harness and fixes the split word.

**My own mistake.** My round-2 `--lab:58px` would have given only 41.8 px in the harness. It was the wrong fix, and the builder was right not to ship it.

## Builder's declines (judged)

- **Muted struck digit in dark: accept.**
  - The slash and the well carry "struck" in every mode: light, dark, greyscale, HC and forced (`art-director-states-modes.png`).
  - The blank-to-struck fill ΔE is low in dark (2.8; 1.7 in greyscale), but that matches core's own mark dot.
  - Muting the digit would cost legibility, since digits are 6.52:1 today.
- **Bigger lamps on phones: accept.** At 360×640:
  - the cells end at 512;
  - the tools start at 542;
  - the open line's caption ends at 546, already 4 px under the footer.

  5 px more canopy would push line 1 further under it. The nameboard carries the thumbnail at 380 px (`art-director-card-400-380.png`).
- **Contents "Shifts" heading: partly accept.** The heading is core's `.pz-toc-h` markup, so leave it. The date wrap is the page's own and costs one rule (fix 6).
- **`--lab:58px` at 320: reason rejected, proposal withdrawn.** Use fix 2 instead.
- **Ticket E titles: keep (art side).**
  - "The seed tray", "The sun hat" and "The suitcase" give each shift a named object in Contents and on the start card, which is good for the world.
  - Whether a title gives away the Ticket E pairing is a call for the story editor and playtester.
  - The only art cost is the two-line Contents row at 360, which is acceptable.

## Core-side and CORE-WORKAROUNDs

**Core-side (for core 0.2.1, not counted):**
- **Forced colours, cursor and hint rings.** Core's `.pz-cell:focus-visible,.pz-cell.is-current,.pz-cell.is-hint{outline:3px solid Highlight!important}` (index.html:1793) draws the same ring at offset −3:
  - on the cursor, even on an unfocused grid at load;
  - on every hint cell, so at rung 3 the two look identical (pw/fcring.mjs).

  Layered `!important` beats the page, so core must fix it. It should skip `.is-current` outside `:focus-within` and give `.is-hint` a distinct offset or style.
- **Forced colours, primary buttons.** `.pz-btn.is-primary{border:0}` (index.html:2513). Fix 4 is a page-side workaround.
- **High contrast, struck cell.** The struck fill is pink-tinted, `rgb(239,230,232)`, which comes from core's HC well.
- **Phone result curve.** `.pz-curve{max-height:56px}` (index.html:2532) renders the curve 262 px wide, centred in a 324 px column. It looks inset next to the full-width lamp row.

**CORE-WORKAROUNDs in the page: all three are marked and safe.** Each carries `/*! CORE-WORKAROUND` and is listed at the CONFIG head (index.html:3514).
- index.html:90–91 `.is-out{opacity:0}`: the same declaration as core's own idle rule (index.html:2200), so it is harmless when core ships its fix.
- index.html:151–153, the 12 px kicker and 16 px h3: they keep the five-size scale, and the kicker is 5.98:1.
- index.html:3646, `cardAt`: the douse finishes before the morning card, with no animations by 1800 ms (pw/morning.mjs).

## What a stranger sees (ART DIRECTOR)

**At 390.** It is a railway halt at night:
- a bottle-green band, a cream enamel "Marrowby" nameboard and five warm pendant lamps over numbered tags;
- then a ruled logbook whose open line 1 sits on ten 50 px keys, with the struck "~~last~~ shift" and the 22:05 timestamp selling the ledger.

**At 1240, on the card and in the modes.**
- At 1240 and on the 400 and 380 px cards it reads "Marrowby", five lights and a board in both modes (`art-director-card-400-380.png`).
- Dark is re-solved, not inverted. The morning douse goes out in arrival order and leaves one lamp burning over a ringed tag, the page's best frame (`art-director-morning.png`).
- High contrast and forced colours now hold the tabs as well as the marks (`art-director-tabs-modes.png`).

**Name that game: none.** The nearest associations are cultural: British railway nameboards and green-framed crime paperbacks. They are not a game's trade dress.

**What a stranger sees wrong.** Below the canopy the look is still the house default: cream paper, hairlines and rounded keycaps. Two new marks cost this round its polish, and both are one line each:
- the ring that sits on the answer cell before anyone touches the board (fix 1);
- the board fading up under an already-painted title (fix 3).

## Quality bar (this lens's rows)
| # | ★ | Lens | Status | Evidence |
|---|---|---|---|---|
| 12 | ★ | A | PASS | No look trap; "name that game": none (railway nameboard and paperback associations only) |
| 29 | ★ | A | FAIL | Stale cursor ring and hint ring are both solid inset rings, apart only by colour (ΔEOK 13.9 greyscale) and 1 px (`art-director-cursor-ring-regression.png`); other states distinct by shape (`art-director-states-modes.png`); fix 1 |
| 30 | ★ | A | PASS | `__qa.warnings` [] in light, dark, HC light/dark and forced light (matrix; pw/hcqa.mjs); bg `#f9f6ed` vs `rgb(7,17,13)` |
| 31 |  | A | PASS | Reduced: tabs and cards still, morning end state at once (pw/reduce.mjs; gather reduced PASS); core reduce rule index.html:2539 |
| 32 |  | A | PASS | Forced light/dark: board, marks, lamps (lit = filled Highlight, out = outline) and tabs read; primary edge and cursor = hint are core-side (fix 4) |
| 35 | ★ | A | PASS | Gather auto PASS (board in view 360/390, owner and anon); 360×640 cells end 512 < tools 542 |
| 36 |  | A | PASS | 320×568: no h-scroll, zoom allowed, board in view, kicker/hook hidden at min density; split "harmonica" fixed by fix 2 |
| 37 | ★ | A | PASS | 0 small at 360/390/1240; 44.00 px at 320 with overlay scrollbars; gather w320 FAIL (41 px) is the emulator's classic scrollbar; fix 2 gives small 0/24 in the emulator at 320 |
| 62 | ★ | A | PASS | Title "Marrowby Lost Property"; kicker "A deduction puzzle · Shift 1" on screen (12 px, 5.98:1) |
| 63 | ★ | A | PASS | claude:search 490 chars, accurate, includes the look, no private facts (index.html head) |
| 64 | ★ | A | PASS | Matrix light/dark 360/390/1240: title, line 1 with 10 cells, lamps, no spinner/dialog; cards readable at 380/400; stale ring (fix 1) and ready-time fade (fix 3) are blemishes, not row failures |
| 65 |  | A | PASS | "Shift 1" kicker, dated shifts and "Casebook, week 50" in Contents, credits in the colophon |

## Premium craft (this lens's rows)
| # | Level | Status | Evidence |
|---|---|---|---|
| C01 | must | PASS | Board + title at ready 371–597 ms (matrix); A6 fade keeps the board under half opacity for about 50 ms after ready (fix 3), within the 100 ms limit |
| C04 | must | PASS | No h-scroll 320–1240; cells 44 (320) / 48 (360) / 50 (390) / 63 (1240) px; zoomable |
| C05 | must | PASS | 390: rows 358/390 = 92%; 1240: rows 449×145 vs nameboard 470×92 |
| C06 | must | PASS | One card or sheet at a time (`card()` hides the hint sheet); chrome is a tinted neutral |
| C07 | must | PASS | Instructions 14 px; nothing under 12 px; kicker 5.98:1, teach line and line numbers 5.25:1, digits 6.52:1 |
| C08 | must | FAIL | Cursor ring vs hint ring: same shape, ΔEOK 13.9 greyscale (< 15) (fix 1); other states by shape: slash, disk, dashed + underline + corner, outline |
| C09 | must | PASS | Tabs ring and selection in light, dark, HC light/dark and forced (A1, A2 held); cells and buttons 3 px rings |
| C10 | must | PASS | Reduce: no transforms; tab fade and douse off; morning still end state at once |
| C12 | must | PASS | One solve sequence; frequent actions instant; tab fade 150 ms |
| C20 | must | N/A | No sound shipped (direction card: SOUND none) |
| C21 | stretch | N/A | No music |
| C22 | stretch | FAIL | Material agrees in look only; no named release spring or sound |
| C23 | must | PASS | Douse in arrival order [3,1,4,0,2], kept lamp (hook 5) lit; lamps at 1.00 through play; forced: lit filled, out outlined (`art-director-morning.png`) |
| C24 | must | PASS | Five OKLCH inputs + dark well (index.html:337); 17 computed colours, about 9–10 chromatic; no P31 default |
| C25 | must | PASS | 12/14/16/20/30 + title on about 20 surfaces (pw/census.mjs); display face on title and result only |
| C26 | must | PASS | rafIdle 0; no animations 260 ms after a tab switch or 1800 ms after the morning |
| C27 | stretch | OWED | p95 frame time on a mid-range phone not measured |
| C28 | stretch | FAIL | Tabs now fade; story cards and the hint sheet still cut in hard (fix 5 closes it) |
| C30 | stretch | PASS | HC and forced tabs fixed; all board states survive HC and forced; remaining forced issues are core-side |
| C32 | stretch | PASS | "Last lamp": douse in arrival order, one lamp stays, world-specific |
| C33 | must | PASS | Machine half: 390 shot names no game; distance test differs on board, palette, pieces and feedback. Human half owed |

**Further nits (brief):**
- **Story cards at 360×640.** The sticky "Skip story / Go on" row slices the beat text mid-line (`art-director-story-360x640.png`, panel 2). A hairline would mark the edge: append `.cd .pz-acts{box-shadow:0 -1px var(--pz-line)}` to index.html:149. Untested.
- **Contents label.** "Night shift 3 · The suitcase" takes two lines at 360. Shortening `night: "Night shift {n}"` (index.html:267) is the story editor's call, if anyone wants one line.
- **1240.** The left third is empty cream. Ruling 10 settled this; not raised.
- **Core items.** The HC pink well and the narrow phone curve are listed under Core-side.

LENS VERDICT: NO-GO
