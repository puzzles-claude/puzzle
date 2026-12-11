# Critic report: Marrowby Lost Property (New) — GO (partial: ART DIRECTOR lens only; the verdict is partial)

**Page:** /home/user/puzzle/games/marrowby-lost-property/page/index.html (core 0.2.1; source page/src/game.css, page/src/game.js) · **Evidence:** /home/user/puzzle/games/marrowby-lost-property/page/review/round-4/evidence/ (evidence.json, gather.log, matrix-report.json, shots/). I also ran:
- emulator runs on ports 6133,6134 with `emu/sheet-steps.js`:
  - the shipped page (report /opt/frame-emulator/run/look-ReadEY/report.json, `emu/shipped.txt`);
  - a scratch fix copy, `fix/index.html` (report /opt/frame-emulator/run/look-DRbIBZ/report.json, `emu/fixed2.txt`: 12 runs at 360/390/1240, light and dark, owner and anon, PASS with 0 errors and 0 warnings);
- Playwright file:// probes in `pw/` (ring, v1, census, v3–v11).

All of these are in /tmp/claude-0/s/745098434361/scratchpad/critic-marrowby-lost-property-r4-art-director/.

**Lenses:** ART DIRECTOR (§3.2) · **Date:** 2026-12-11

**Scores (this lens's rows only):**
- ★ 8/8
- non-★ 4/4 (100%)
- craft musts 14/14 (C20 N/A)
- stretch 3/4 (C22 FAIL; C21 N/A; C27 owed)
- story: not in this lens

**Verdict:** GO (partial). Every gate row of this lens passes.
- My round-3 gate held: core 0.2.1 draws the cursor ring only while the grid has focus, in light, dark, forced light and forced dark.
- Every other round-3 fix of mine held.
- **One owner check fails, and it is not a gate row of this lens:** ruling (a)'s "figures clear of the actions". On the Skip story, Not yet and Escape paths, the result opens with Time, Hints and Crossings-out cut in half by the action row, in both viewer frames. This is a regression from round 3, and the gather's own win shots show it. Fix 1 is tested in the real viewer, and I recommend funding it before publishing. The STORY EDITOR's fix 1 is a cheaper alternative; take one or the other, not both.

**Core-side (not counted):**
- **Forced colours: the cursor ring and the hint ring look the same.** This is the ruled 0.2.2 backlog item. They are also identical when they sit on different cells: 3px Highlight at −3 on both (`art-director-cursor-ring-b.png`, column 3).
- **Dark primary button: 1.42:1.** CHANGES-0.2.1 says "The dark primary button is solved to 3:1 on the surface". The theme does solve `--pz-primary` to #457060 (3.02:1), but the shell still paints `.pz-btn.is-primary{border:0;background:$band;color:$on-band}` (index.html:2525). The band is rgb(18,62,48) on the surface rgb(18,31,26), which gives 1.42:1 (HC dark 1.51:1). See fix 4.
- **Forced colours: the ringed-wrong cell's dashed outline keeps its authored red.**
- **Forced colours: the result curve keeps its authored fill** (`art-director-forced-result.png`).
- **HC light: the open-line well is pink-tinted.** This is unchanged from round 3.

**Owed before public release (this lens):**
- C27: the p95 frame time on a real mid-range phone.
- The human half of C33: show the 390 shot to one stranger.
- The gallery's real 1200×630 capture. The risk is now low, because the card shows no ring at ready and the board is at full opacity (`art-director-card-1200x630-light.png`, `-dark.png`).

**Sizes with fixes 1–3:** +169 B. That gives 136,481 B for the game part (133.28 KiB; target 135, hard limit 137) and 300,245 B for the page (293.21 KiB; cap 300). CONFIG does not change. Optional fix 4 adds 66 B more. If the STORY EDITOR's fix 1 is used instead of mine, the total is +94 B.

## Previous fixes

| R3 fix | Status | Evidence |
|---|---|---|
| 1 The cursor ring shows only while the grid has focus (gate: ★29, C08) | **HELD** (core 0.2.1 does it, and the page rule game.css:31 is scoped to `:focus-within`) | pw/ring.mjs at 390×844, in light, dark, forced light and forced dark: <br>• load: 0 rings; <br>• Tab into the grid: 1 ring (light 3px solid rgb(7,66,49), offset +1; dark rgb(194,236,226), offset +1; forced 3px Highlight, offset −3); <br>• the ring stays after a strike from the keyboard; <br>• Shift+Tab out: 0 rings; <br>• tap: the ring is on the tapped cell; <br>• click on the band: 0 rings; <br>• hint rung 3 alone: only the hint ring (4px inset, −4). <br>The 1200×630 card, light and dark: 0 rings at ready and at +600 ms. The 12 gather load shots show no ring. Emulator `ringAtRest` is 0 in the 592 and 551 frames. Shots: `art-director-cursor-ring-a.png`, `-b.png`. |
| 2 320 px: label splits and cell size (★37, 36) | HELD | v7: no label word splits at 320, 341, 345 or 360, in shift 1 and in this week's casebook. Cells are 47, 51, 52 and 48 px; there is no horizontal scroll. Gather 37 PASS; emulator small 0/24. |
| 3 Board fade at first paint (★64, C01) | HELD | `start()` finishes the `.pg` animations at first paint (game.js:460). `.pg.on` opacity is 1.00 on the first ready frame (v7). The card shots are clean. |
| 4 Forced-colours primary edge (32, C30) | HELD, now done by core | Core's `.pz-btn.is-primary{border:2px solid ButtonText}` (index.html:2552) replaced the page workaround (M.3). "Tell me why" and "Copy result" have the 2px edge in forced light and forced dark (`art-director-hintsheet-modes.png` rows 4–5, `art-director-forced-result.png`). |
| 5 Story cards and hint sheet cut in hard (C28) | HELD | The card fades from 0 to 1 over about 150 ms (0.00, 0.18, 0.49, 0.74, 0.84, 0.98, 1.00), and no animations run afterwards (v7). |
| 6 Contents dates wrap at 360 | HELD | Every date sits on one line (`art-director-short-contents.png`, panel 1). |
| R3 A4: the phone result sheet clears the figures | **NOT HELD on the note path (regression)** | See Regressions and fix 1. |
| Nit: hairline above the sticky story-card actions | Not done | game.css:60 still has no hairline. It stays a nit. |
| Nit: "Night shift 3 · The suitcase" takes two lines at 360 | Unchanged | Left to the STORY EDITOR in round 3; I do not raise it again. |
| Owner ruling (b): the blank fifth tag reads "Ticket E" | HELD | After Skip story and after Reveal, canopy tag 5 and the result's lamp row read "Ticket E" (`art-director-result-sheet-skip-path.png` panels 1–4, `art-director-morning.png`). After a signature they read "you" (panel 5). |

**Builder's declines:** none against this lens's round-3 fixes. Rulings (c) and (d) are outside this lens and I do not raise them again.

## Regressions

1. **The result figures are cut off on the note path (fix 1).**
   - In round 3, A4 held on the Skip path: round-3 `evidence/shots/win-anon-step-win.png` shows the figures whole.
   - Round-3 S2 moved Leave a line right under the lamp row, and "The last page is in Story so far." (game.js:383) adds about 35 px below it. Together they push Time, Hints and Crossings-out under the sticky actions.
   - The builder's tour P measured only the signed path, which has no note.
   - The gather's own `win-anon-step-win.png`, `win-owner-step-win.png` and `reduced-owner-step-win.png` show the cut figures, because `__qa.answer()` takes Skip story.
2. **Minor: the ringed-wrong cell lost its corner cue (fix 3).** 0.2.1 moved the `.is-bad` mark to a top-right triangle painted in `$on-fill` on a filled cell. This page paints a ringed mark as a disk on a paper cell, so the triangle is invisible: 1.03:1 in light, 1.15:1 in dark, and none at all in HC light. The cell still reads as wrong through its dashed border, dashed outline and underlined digit, so ★29 still passes.

No other 0.2.1 visual change regressed (see "0.2.1 checks" below).

## Top fixes (by player impact)

1. **[3 · owner ruling (a); JUDGE §3.9 result card; design-language §8; regression from round 3] On Skip story, Not yet and Escape, the result opens with the figures cut in half by the action row, in both viewer frames.**
   - Evidence, emulator on the shipped page (look-ReadEY), sheet at scroll 0:

     | Frame | Leave a line | Note | Figures | Actions box / first button | Figures clear |
     |---|---|---|---|---|---|
     | 390×592 (owner) | 342–410 | 422–445 | 457–502 | 466 / 474 | no |
     | 390×551 (anon) | 282–350 | 362–385 | 397–442 | 425 / 433 | no |

     - Playwright gives the same result at 360×551 and at 320×480.
     - On the Skip path the figures are clear at 320×568, 360×640, 390×756, 390×844 and 1240.
     - Leave a line is in view at every size, so that half of ruling (a) holds.
     - Shots: `art-director-viewer-sheet-shipped-390x592.png` and `-390x551.png` (the digits are sliced under "Close / Copy result / Story so far"), and `art-director-result-sheet-skip-path.png` panels 1 and 3.
   - Change: move the note under the figures and the curve, so the first view matches the signed path.
     - src/game.js:387, after `cv && d.querySelector('.pz-stats').after(cv); // the figures come first, …`, add this line:

       `const kn = d.querySelector('.lr ~ .pz-note'); kn && (cv || d.querySelector('.pz-stats')).after(kn); // the "last page" note goes under the figures, so they clear the actions`
     - Built page, index.html:3704: replace `;cv&&d.querySelector(".pz-stats").after(cv);` with `;cv&&d.querySelector(".pz-stats").after(cv);const kn=d.querySelector(".lr~.pz-note");kn&&(cv||d.querySelector(".pz-stats")).after(kn);`
     - Cost: +90 B.
     - It covers every path that adds the note, including Reveal followed by Skip.
     - Leave a line's own "line left" note is inside `.lv`, not next to `.lr`, so the selector does not catch it.
   - Alternative: the STORY EDITOR's fix 1 (+15 B) makes the note the result's line. It keeps the signpost in view, but the rare Reveal-then-Skip line becomes longer. Choose one.
   - Verify: emulator with `emu/sheet-steps.js` on the scratch copy (look-DRbIBZ):
     - 390×592: figures 422–467, first button 474;
     - 390×551: figures 362–407, actions 425;
     - `figuresClear` true in both frames, and 12/12 matrix runs PASS (`art-director-viewer-sheet-fixcopy-390x592.png`, `-390x551.png`).

     These are the signed-path numbers that the builder already accepted. Re-run tour P on Skip story and on Not yet.
   - I tried one variant, with the note directly after the figures (look-a1RMGk). It left a sliced text sliver above the actions, so "after the curve" is the version to use.

2. **[3 · 32, C30] In forced colours, the story cards and the hint sheet have no edge.**
   - Evidence: `.hs` draws its only edge with `box-shadow` (game.css:56), and forced colours remove it. The card's text runs straight into the board above it, in forced light and forced dark (`art-director-forced-card-edge.png`, panels 1 and 3).
   - Change: src/game.css:94 (index.html:218). Replace `.tabs .tab:focus-visible{outline-color:Highlight}}` with `.tabs .tab:focus-visible{outline-color:Highlight}.hs{border-top:2px solid}}`. Cost: +25 B.
   - Verify: in forced light and forced dark at 390, the start card, the story cards and the hint sheet show a rounded 2px CanvasText top edge (panels 2 and 4 of the same shot, injected on a copy).

3. **[6 · ★29, C08 polish] On a ringed cell, the "wrong" triangle is invisible.**
   - Evidence: after Check my marks, the struck-wrong cell shows a red top-right triangle, but the ringed-wrong cell's triangle is painted in `$on-fill` over paper:
     - light rgb(244,252,248) on rgb(250,247,238), 1.03:1;
     - dark rgb(13,25,20) on rgb(37,35,28), 1.15:1;
     - HC light: invisible.

     See `art-director-bad-triangle.png` (top row) and `art-director-bad-and-tapring.png` (right column, 320 to 1240).
   - Change: src/game.css:43 (index.html:116). After `.mb .is-bad{border:2px dashed var(--pz-bad)}`, append `.mb .is-filled.is-bad::after{background:var(--pz-bad)}`. Cost: +54 B.
   - Verify (v10, on the copy): the triangle becomes rgb(178,16,23) in light (6.58:1 on the paper), rgb(255,155,144) in dark (7.74:1) and rgb(112,47,0) in HC light (`art-director-bad-triangle.png`, bottom row). Forced colours keep their system colours.

4. **[6 · core-side, optional] The dark primary button barely separates from the surface (1.42:1; HC dark 1.51:1).**
   - Evidence: "Go on" and "Tell me why" read as a dark slab, only slightly different from the boxed secondary buttons (`art-director-dark-primary.png`, left column, and `art-director-hintsheet-modes.png`, row 2). The fill carries no information, and the label text is fine, so no row fails.
   - Change, preferred: file it for core 0.2.2. The shell should paint `.pz-btn.is-primary` with `$primary` and `$on-primary` (index.html:2525).
   - Change, if the owner wants it now: append `.pz-btn.is-primary{background:var(--pz-primary);color:var(--pz-on-primary)}` to src/game.css after line 60, with a `/*! CORE-WORKAROUND` marker. Cost: +66 B plus the marker.
   - Verify (v8): dark fill 3.02:1 on the surface with text 5.39:1; HC dark takes the glow fill (15.27:1); light and HC light are unchanged (`art-director-dark-primary.png`, right column).

## 0.2.1 checks (320, 360, 390, 1240; light and dark unless noted)

| Change | Result | Evidence |
|---|---|---|
| Solid tap ring | PASS. Solid 3px in the focus colour at offset +1; the whole ring shows at 320, and it reads on blank, struck and ringed cells. | `art-director-bad-and-tapring.png`, left column; v1 |
| `.is-bad` at the top right | PASS on struck cells (a red triangle plus a dashed 2px border and an underlined digit). Invisible on ringed cells (fix 3). "2 of your marks disagree with the logbook." | `art-director-bad-triangle.png` |
| 12 px kicker | PASS: 12px, weight 600, letter-spacing 1.44px; 5.98:1 in light and 6.16:1 in dark. At 320×568 it is hidden by minimum density, by design. | v1, census |
| How to play h3 at 1em | PASS: "Controls" is 16px/700 in a 16px dialog at every width. It adds no type size. | v6 |
| Dark primary button | Core-side, 1.42:1 (fix 4). | v1, v8 |
| Forced-colours primary border | HELD: a 2px ButtonText edge in forced light and forced dark. | `art-director-hintsheet-modes.png`, `art-director-forced-result.png` |
| Result sheet with the page's `!important` `max-height` (ruling a) | Leave a line is in view at every size. The figures are clear on the signed and Reveal paths, but not on the note path at 390×592, 390×551 and 360×551 (fix 1). At 320×480 they are not clear on either path; that is outside the viewer frames, so it is a nit. The result kicker is 12px. | look-ReadEY, v3 |
| Landmarks: `.pz-play`, a region named "Progress and tools" | PASS: header, main, complementary, the region (`display:contents`, so no box) and footer. The layout is unchanged, and the 1240 tools column stays sticky (tools at top 30 at scroll 700). | v4 |
| Story so far count | PASS: "0 of 7" before play and "1 of 7" after signing. The leader dots line up and nothing wraps at 360. | `art-director-short-contents.png`, panel 1 |
| Short-mode ending and its `sign` | PASS. The last page has the drop cap, "RECEIVED BY" over a dotted rule, and Not yet / Sign for it. After signing, "you" is written onto the rule in 30px Newsreader italic. Tag 5 and the lamp row then read "you", in light and dark. Its type sizes are 12, 16, 20 and 30, all on the scale (v11). | `art-director-short-contents.png`, panels 2–5 |

## What a stranger sees (ART DIRECTOR)

At 390 a stranger sees a railway halt at night: a bottle-green canopy, a cream enamel "Marrowby" nameboard and five warm pendant lamps over numbered tags. Below it sits a ruled logbook whose open line rests on ten clean keycaps, and no ring sits on them now until the player touches the grid (`art-director-matrix-rest.png`). Dark is re-solved, not inverted. The morning douse, in which the lamps go out in arrival order and the kept one stays lit over its ringed tag, is still the page's best frame and the one thing nobody else does (`art-director-morning.png`). **Name that game: none.** The nearest associations are railway nameboards and green crime paperbacks, not any game's trade dress. What a stranger sees wrong is one frame only: on the Skip story path the result sheet opens with its figures cut in half under the buttons, which makes a finished page look unfinished at the moment of the win (fix 1).

## Quality bar (this lens's rows)

| # | ★ | Lens | Status | Evidence |
|---|---|---|---|---|
| 12 | ★ | A | PASS | None of the look traps; "name that game": none (railway nameboard and paperback associations only). |
| 29 | ★ | A | PASS | The cursor ring shows only with grid focus, in all 4 modes (`art-director-cursor-ring-a.png`, `-b.png`). The hint ring (4px inset) and the cursor ring (3px outset) differ by shape. Wrong cells show a dashed border, an underline and a triangle (invisible on ringed cells, fix 3; the other cues remain). Forced cursor = hint ring is core-side (ruled). |
| 30 | ★ | A | PASS | Gather 30 PASS; background #f9f6ed in light and rgb(7,17,13) in dark. The dark primary fill is not an audited mark (core-side, fix 4). |
| 31 |  | A | PASS | Gather reduced run PASS. Under reduced motion the morning reaches its end state at once (v5), and the tab and card fades are off. |
| 32 |  | A | PASS | Forced light and dark: the board, marks, tabs and lamps all read (lit lamp = filled Highlight, out lamps = outlines; `art-director-forced-result.png`). The card and hint-sheet edge is polish (fix 2). |
| 35 | ★ | A | PASS | Gather auto PASS. "Board in view" in both shipped emulator runs (390, owner and anon) and in the 12 runs on the fix copy (360/390/1240), whose board layout is the same. |
| 36 |  | A | PASS | At 320×568: no horizontal scroll, zoom allowed, no split label words, 47 px cells (v7). |
| 37 | ★ | A | PASS | Gather 37 PASS. Emulator small 0/24 on the shipped page at 390, and on the fix copy at 360, 390 and 1240; Playwright 47 px at 320. |
| 62 | ★ | A | PASS | Title "Marrowby Lost Property"; the kicker "A deduction puzzle · Shift 1" is on screen at 12 px, 5.98:1. |
| 63 | ★ | A | PASS | Gather 63 PASS; `claude:search` is 490 chars, accurate, and includes the look. |
| 64 | ★ | A | PASS | Matrix load shots in light and dark at 360 and 390, and the 1200×630 card in both themes: title, nameboard, lamps and line 1 with 10 cells; no ring, spinner or dialog (`art-director-card-1200x630-light.png`, `-dark.png`, `art-director-matrix-rest.png`). |
| 65 |  | A | PASS | The "Shift 1" kicker, dated shifts and "Casebook, week 50" in Contents; the Story so far count reads "0 of 7". |

## Premium craft (this lens's rows)

| # | Level | Status | Evidence |
|---|---|---|---|
| C01 | must | PASS | The board and title are at full opacity on the first ready frame (v7). The shipped page's emulator runs were ready in 446 and 655 ms. |
| C04 | must | PASS | No horizontal scroll from 320 to 1240; cells are 47 px (320), 48 (360), about 50 (390) and 63 (1240); zoom is allowed. |
| C05 | must | PASS | At 390 the rows span 358 of 390 px, 92% (the board layout is unchanged since round 3). At 1240 the board is the largest object (`art-director-card-1200x630-light.png`). |
| C06 | must | PASS | One card or sheet at a time; the chrome is a tinted neutral of the world. |
| C07 | must | PASS | Nothing is under 12 px. The kicker is 5.98:1 (6.16:1 in dark); instructions are 14 px. |
| C08 | must | PASS | Every state has a shape cue: slash, disk, dashed border plus underline, the inset hint ring and the outset cursor ring. Forced cursor = hint ring is core-side (ruled). |
| C09 | must | PASS | 3px rings on cells, tabs and buttons in light, dark, HC and forced. |
| C10 | must | PASS | Under reduced motion there is no transform travel, and the morning shows its end state at once (v5). |
| C12 | must | PASS | The tab and card fades are 150 ms; frequent actions are instant. |
| C20 | must | N/A | No sound is shipped. |
| C21 | stretch | N/A | No music. |
| C22 | stretch | FAIL | The material agrees in look only; there is no named release spring and no sound. |
| C23 | must | PASS | The lamps hold at 1.00 through play; the douse runs in arrival order and the kept lamp stays lit; forced: lit lamp filled, out lamps outlined (`art-director-morning.png`, `art-director-forced-result.png`). |
| C24 | must | PASS | Five OKLCH theme inputs and no machine-default look. The green-cream-serif risk is answered by the lamps, the nameboard and the ledger. |
| C25 | must | PASS | Sizes 12/14/16/20/30 plus the title (46.8 at 390, 44 at 360, 84 at 1240) on about 20 surfaces, the short last page and its sign (census, v11). The display face appears only on the title and the result; the figures are tabular (index.html:2533, page 20px). Core's 3.2em drop cap is an ornamental initial, as in round 3. |
| C26 | must | PASS | No animations after the morning, the card fades or the tab switches (v5, v7). |
| C27 | stretch | OWED | The p95 frame time on a real mid-range phone. |
| C28 | stretch | PASS | Tabs, cards and the hint sheet fade over 150 ms (v7). |
| C30 | stretch | PASS | The HC theme is designed, and the marks survive forced colours; the card edge is fix 2. |
| C32 | stretch | PASS | "Last lamp": the douse in arrival order, with one lamp left lit, is specific to this world. |
| C33 | must | PASS | Machine half: no AI critic names a game from the 390 shot, and the distance test differs on all five axes. Human half owed. |

**Further nits (brief; the owner decides):**
- **Story-card actions at 360×640.** A hairline would mark the sticky row's edge: append `.cd .pz-acts{box-shadow:0 -1px var(--pz-line)}` after game.css:60 (untested, about +40 B). Carried over from round 3.
- **1240 hint panel.** The four buttons wrap 1-2-1 (`art-director-hint-1240.png`, left). A 2×2 grid instead wraps "Check my marks" onto two lines (right), which is no better. There is no firm fix.
- **1240 result panel.** It overlaps the canopy's right edge by about 22–30 px, a gap the builder already knows about.
- **320×480.** The figures sit under the actions on every path. This frame is not a viewer frame.
- **Dark label hairlines.** rgb(39,36,28) is a warm line on green; it is barely visible and harmless.

LENS VERDICT: GO
