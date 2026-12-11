# Critic report: Marrowby Lost Property (New) — NO-GO (partial: ART DIRECTOR lens only; the verdict is partial)

**Page:** /home/user/puzzle/games/marrowby-lost-property/page/index.html (source: page/src/game.css, page/src/game.js) · **Evidence:** /home/user/puzzle/games/marrowby-lost-property/page/review/round-2/evidence/evidence.json, plus my emulator runs on ports 6163,6164 (steps files ad2/ad3/ad4-steps.js and reports report-ad2/3/4.json) and Playwright file:// probes (pw/hc.mjs, fixtab.mjs, sheet.mjs, type.mjs, wide.mjs), all in /tmp/claude-0/s/745098434361/scratchpad/critic-marrowby-lost-property-r2-art-director/ · **Lenses:** ART DIRECTOR (§3.2) · **Date:** 2026-12-11
**Scores (this lens's rows only):** ★ 8/8 · non-★ 4/4 · craft musts 12/14 (C20 N/A), stretch 1/4 (C21 N/A, C27 owed) · story: not in this lens
**Verdict:** NO-GO (partial). Two craft musts fail, and each takes under 200 B of CSS to fix:
- **C09.** In High contrast (light), the Logbook/Hooks tabs lose both their focus ring and their selected mark. This is a regression from round-1 fix 1.
- **C25.** The page still uses 7 type sizes plus the title. Core's 13 px kicker and an 18.72 px "Controls" heading survived the round-1 fix.

Every other round-1 art fix held.
**Core-side (not counted):** none. The 13 px kicker and the 18.72 px h3 are core defaults, but the page can override them, so they count against the page.
**Owed before public release (this lens):**
- C27: p95 frame time on a real mid-range phone.
- The human half of C33: show the 390 shot to one person.
- The gallery's real 1200×630 capture. In the owner viewer at a 1200×630 window the frame is only 582 px tall, and row 2 of line 1 ends at y 596 (`report-ad2.json` step 45). If the gallery shoots inside viewer chrome, row 2 is clipped by 14 px. A bare 1200×630 page shot (the builder's `card-1200x630-*.png`) is clean.

## Previous fixes

| R1 fix | Status | Evidence |
|---|---|---|
| A1 tab focus ring in the glow colour (C09) | **PARTLY** | **Light and dark: held.** `:focus-visible` true, outline `3px rgb(194,236,226)` on `.top` `rgb(7,66,49)` (light, 8.9:1) and `rgb(18,62,48)` (dark) (report-ad2 steps 6 and 9; `art-director-tab-focus-light.png`). **High contrast, light: not held.** Core sets `--pz-glow` to `#003728`, the same as `--pz-band`, so the ring and the selected underline are band-on-band, 1:1 (pw/hc.mjs output; `art-director-tab-focus-hc-light.png`). |
| A2 type scale ≤ 6 sizes, instructions ≥ 14 px (C07, C25) | **PARTLY** | **Instructions: held.** Teach line 14 px italic, caption 14 px, hint text 14/16 px (report-ad2 steps 2, 34). **Sizes: not held.** The census across the first frame (390×844, 1240), Contents, How to play, Story so far, Statistics, Settings, the hint sheet and the result finds 12, 13, 14, 16, 18.72, 20 and 30 px plus the title (pw/type.mjs "as shipped"). The 13 px is core's `.pz-sub` kicker (`font-size:13px`, index.html core shell CSS). The 18.72 px is How to play's "Controls" `h3` (report-ad3 step 7; `art-director-how-to-play.png`). My round-1 fix text claimed it "leaves six sizes" but missed both, because neither was in `src/game.css`. |
| A3 genre subtitle on screen (★62) | HELD | The kicker reads "A deduction puzzle · Shift 1" at 390×844 and 1240 (report-ad2 step 39 `kickerText`; matrix shots). meta-check reports header subtitle "A deduction puzzle". At min density (640 px tall frames) core hides it, as the house rule allows. |
| A4 1240 column and card (C05, C01, ★64) | HELD | geo1240: column 449 px; cells 63 px; lamps 18×21; rows block 449×145 against the nameboard's 470×92; canopy 513×144 (report-ad2 step 39). The 1:1 crop (x 285–915) holds the nameboard, lamps, tags and both rows, with only page ground at its edges (`page/shots/card-1200x630-light-crop1x1.png`; `art-director-card-380.png`). |
| A5 kept lamp ≥ 3:1 at morning (C23) | HELD | In `page/shots/solve-1200ms.png`, the bulb `#f8eac6` measures 3.0–3.8:1 against the sky just outside its halo (`#708e73` 3.03, `#518171` 3.84) and 7.7:1 against the lower canopy. Against its own halo-tinted pixels it is 2.5:1. Lit against out is unmistakable (`art-director-morning-zoom.png`). |
| A6 light curve scaled to its peak | HELD | The curve rises to the top right of its box, and the share bars end at █ (`art-director-result-1240.png`; `page/shots/wide-1240-result.png`). |
| A7 dark well off Lantern Beds' umber | HELD | `CONFIG.theme.dark.well` is `oklch(.24 .025 165)` (index.html:308). It renders `#14231c`, ΔEOK .064 from LB's band `#2f1506`, and the dark first frame reads green-black (`matrix-anon-dark-390.png`). |
| A8 `data-pz-board` | HELD | The emulator's board check picks `div.rw`, in view (report-ad2 run checks). Gather ★35 is auto PASS. |
| Nit: "Turn back on" chip wraps | HELD | It now sits on one line (`page/shots/story-skip-toast.png`). |
| Nit: "Casebook 2026-W50" | HELD | Now "Casebook, week 50" (`art-director-contents.png`). |
| Nit: claude:search says little about the look | HELD | It now includes "…under a bottle-green canopy of lamps" (index.html:7). |
| Nit: tag truncation ("violin c…") | Declined, **accepted** | Five 47 px tags at 12 px cannot hold "violin case". The full names are on the rows and the counterfoils. |
| Nit: lamp glyphs in Shifts | Declined, **accepted** | JUDGE §3.15 lists them as the last allowed byte cut. |
| Nit: forced-colours grid corner | Declined, **accepted** | It is core's frame. |
| Nit: design-language.md row | Declined, **accepted** | The file is outside the game folder; it is the lead's task. |

**Regressions introduced by the fixes:**
1. **A1 → High contrast (light).** Switching the tab ring to `--pz-glow` fixed light and dark, but in HC light core maps glow to the band, so the ring and the selected underline vanish again (fix 1 below).
2. **The result sheet still opens on a sliver.** A6 moved the curve below the figures so a phone sheet "never opens on a sliver of curve". It now opens on a sliver of the lamp row (390×640) or on the sliced stats labels (390×844) instead (fix 4). This is the round-1 symptom moved, not new damage.

I found no other regression. The A2 footer is now 98 px tall at 390×640 (footer top 494), and line 1's cells still end at 437 above it (report-ad2 step 4).

## Top fixes (by player impact)

1. **[3 · C09 (must), C30] In High contrast (light), the Logbook/Hooks tabs show no focus ring and no selected tab (a regression from round-1 fix 1).**
   - **Evidence.** With `prefers-contrast: more` (or Settings → Colours → High contrast), core sets `--pz-glow` to `#003728`, which is `--pz-band`. The focused Logbook tab computes `outline: 3px solid rgb(0,55,40)` on `.top` `rgb(0,55,40)`, and its selected border is the same colour (pw/hc.mjs `hc-light`). You can see it in `art-director-tab-focus-hc-light.png`: Logbook has focus and nothing shows. HC dark is fine (glow `#bfe8df`).
   - **Code.** index.html:88 `.tab[aria-selected=true]{border-color:var(--pz-glow)}` and :90 `.tab:focus-visible{outline:3px solid var(--pz-glow);…}` (src/game.css:28).
   - **Fix.** After index.html:175 (src/game.css:71), add:
     ```css
     [data-pz-colors=contrast] .tab[aria-selected=true]{border-color:var(--pz-on-band)}
     [data-pz-colors=contrast] .tab:focus-visible{outline-color:var(--pz-on-band)}
     ```
     On-band on the HC band is 12.8:1. I tested it by injection: the outline becomes `rgb(244,252,249)` (pw/fixtab.mjs `hc-light+fix`; second strip of `art-director-tabs-hc-forced-before-after.png`).
   - **Verify.** In HC light and HC dark, Tab to each tab. The ring and the selected underline both show, and the computed outline is ≥ 3:1 against `.top`.

2. **[3 · 32, JUDGE §3.17 test 12, C30] In forced colours the tab underline lands on the *unselected* tab, which reads as the wrong tab chosen.**
   - **Evidence.** The transparent bottom border of the unselected tab is forced to CanvasText. Both tabs compute `border-bottom: 3px solid rgb(0,0,0)` with Logbook selected (report-ad2 steps 20 and 23, light and dark). Once Hooks has focus, Logbook keeps a black underline and Hooks gets the Highlight ring (strips 3 and 5 of `art-director-tabs-hc-forced-before-after.png`; `art-director-forced-light-marks.png`). Board, marks and lamps all survive, so row 32 still passes on its wording.
   - **Fix.** Inside the forced-colours block, index.html:190–194 (src/game.css:78–79), add:
     ```css
     .tab{forced-color-adjust:none;background:Canvas;color:CanvasText;border-bottom-color:Canvas}
     .tab[aria-selected=true]{border-bottom-color:Highlight}
     .tab:focus-visible{outline-color:Highlight}
     ```
     Tested: the unselected tab's border becomes Canvas and the selected one Highlight, in light and dark (pw/fixtab.mjs `forced-*+fix`; strips 4 and 6).
   - **Verify.** In forced colours, light and dark, only the selected tab is underlined, and focus shows a Highlight ring.

3. **[6 · C25 (must)] There are 7 type sizes plus the title. The brief allows 6.**
   - **Evidence.** pw/type.mjs census, as shipped: `12 13 14 16 18.72 20 30` plus the title (46.8 at 390, 84 at 1240). The 13 px is core's kicker `.pz-sub` ("A DEDUCTION PUZZLE · SHIFT 1"). The 18.72 px is the "Controls" `h3` in How to play (`art-director-how-to-play.png`).
   - **Fix.** After index.html:143 (src/game.css:57), add `.pz-sub{font-size:12px}.pz-dlg h3{font-size:16px}`. The kicker keeps 6.0:1 on the band (6.2:1 dark), and 12 px fits on one line at 320.
   - **Verify.** Re-run pw/type.mjs: "with fix" gives `12 14 16 20 30` plus the title. The drop cap (64 px) is the chapter ornament and is not counted, as in round 1.

4. **[6 · design-language §8 result card, brief §3.9] On phones the result sheet opens on a sliver.** Only about 146 px of the 272 px sheet shows content.
   - **Evidence.** At 390×640 (owner frame 592) the win sheet spans 320–592. Its sticky actions wrap to two rows, 466–592, which is 126 px. The lamp row (445–502) is cut at 466 (report-ad2 step 61; `art-director-result-390x640.png`). At 390×844 the "Time / Hints / Crossings-out" labels are sliced in half by the action row (`page/shots/result-card.png`). The cause is core's sheet cap, `max-height:min(46svh,330px)`.
   - **Fix.** Extend index.html:179 (src/game.css:73) to:
     ```css
     @media (max-width:1179px){.lpg{max-height:calc(100svh - 150px)}.pz-dlg[data-pz-dialog=win]{max-height:min(75svh,520px)}}
     ```
     I tested it by injection at 390×592, 360×551 and 390×796. The lamp row and all three figures sit fully above the action row every time, and the canopy (tags end at y 78) stays visible above the sheet top (138 or lower). See pw/sheet.mjs and `art-director-result-sheet-before-after.png`.
   - **Verify.** Solve on a phone frame. The first view of the sheet shows the kicker, "All home", the line, the lamp row and the figures, with nothing sliced. The kept lamp still burns in the canopy above.

5. **[6 · brief §3.6 focus row, C08 note] The current-cell ring is dashed, which is the encoding for "wrong after Check".** The brief specifies a solid focus ring.
   - **Evidence.** Core draws `.pz-cell.is-current{outline:2px dashed …}`, and the page makes it solid only on ringed cells (index.html:89). After a tap, a blank or struck cell shows a dashed square, the same shape as `.is-bad`'s 2 px dashed border (`art-director-grey-light-marks.png`, waiting room 3; `page/shots/wrong-full-hook-checked.png`). In greyscale only the bad state's underline and corner tell them apart. The owner hid this same core ring for Lantern Beds.
   - **Fix.** Replace index.html:89 (src/game.css:28) `.pz-cell.is-current.is-filled{outline-style:solid}` with `.mb .pz-cell.is-current{outline-style:solid}`.
   - **Verify.** Tap a blank cell: its outline-style is solid, and the only dashed edges on the board are `.is-bad` after Check.

6. **[6 · C28 stretch] Switching Logbook and Hooks is still a hard cut.**
   - **Evidence.** index.html:92 `.pg:not(.on){display:none}`.
   - **Fix.** After index.html:93, add `.pg.on{animation:pf .15s ease-out}@keyframes pf{from{opacity:0}}`. That is 150 ms, inside C28's window. Core's `[data-pz-motion=reduce] *{animation:none!important}` turns it off under reduced motion, and nothing runs at idle.
   - **Verify.** A tab switch fades in over 150 ms, and `document.getAnimations()` is empty 200 ms later.

7. **[6 · composition, BUILD-NOTES known gap] At 1240 the result panel can slice the side caption.**
   - **Evidence.** In `page/shots/wide-1240-result.png` the panel's top edge cuts "Morning. The lamps go out in the…" in half. It depends on the scroll position: in my runs the caption sat wholly under the panel (pw/wide.mjs).
   - **Fix.** Add `@container pz (min-width:1180px){body:has(dialog[open][data-pz-dialog=win]) .pz-tools{visibility:hidden}}` after index.html:189. The tools are all disabled after the solve. Tested: hidden while the panel is open, visible after Close.
   - **Verify.** The 1240 result shot shows no text cut at the panel edge.

**Further nits (brief):**
- **Direction card.** The page header (index.html:48–50) cites "JUDGE.md §3", which a gallery remixer does not have, and it has no PALETTE line (design-language §10). Name the five inputs and the art colours in the card instead.
- **Home stamp colour.** The stamp is hard-set to `oklch(.47 .09 165)` (index.html:77). That is right for cream tags in both modes, but a remix that changes `fill` will not move it. Say so in the card, or derive it from the light `fill`.
- **Dark struck cells.** In dark, struck and blank fills are only ΔEOK 2.8 apart (1.7 in greyscale: `#14231c` against `#25231c`), so the slash alone carries the state. It reads (`art-director-grey-dark-marks.png`), but a muted struck digit would add a second cue.
- **Phone lamps.** At 390 the lamps are 14×16 px, about 5 px on a 400 px card, so the nameboard carries the thumbnail alone. The 1240 size (18×21) at every width costs 5 px of canopy, and 360×640 has about 56 px of slack.
- **Hint sheet buttons.** At 390, "Close" wraps alone onto a second row (`page/shots/hint-rung3.png`).
- **Copy result → Copied.** After Copy the label narrows, so "Story so far" jumps rows under the finger (`win-anon-step-after-copy.png`). Give the copy button a min-width.
- **Contents.** The "Shifts" heading is Newsreader 16 px regular, the same size as the items. "Wed 24 Feb" wraps onto two lines at 390.
- **Cells at 320 px.** Cells are 41 px only because the desktop emulator has a 15 px classic scrollbar. With overlay scrollbars they are 44 px (320 − 16 − 62 − 4 − 6 − 12 = 220, so 5 × 44). Optional: `--lab:58px` at ≤ 340 px.
- **1240 desktop.** The left third (x 0–356) is empty cream. Ruling 10 settled the 449 px column, so this is not a fix now. The real use of that space is the brief's §3.4 Hooks-beside-Logbook layout, if bytes ever allow.

## What a stranger sees (ART DIRECTOR)

**At 390 and on the card.**
- At 390 it is still a railway halt at night: a bottle-green band, a cream enamel "Marrowby" nameboard, five warm pendant lamps on brass cords over five numbered tags, then a ruled logbook whose line 1 is open on ten 47 px keys.
- The struck "~~last~~ shift" and the 22:05 timestamp sell the ledger.
- At 1240 and on the 1200×630 card the page no longer reads thin. The 449 px column with 63 px keys is now the largest object under the nameboard, the canopy hangs off the band like a platform awning, and at 380 px the card still reads "Marrowby", five lights and a board in both modes (`art-director-card-380.png`).

**Name that game.** None. I cannot name a logic-grid app or a game brand from the 390 shot.
- The nearest associations are cultural, not trade dress: British railway nameboards, and the green-framed cream title panel of old crime paperbacks.
- There is no grid-of-squares mystery chart, no letter grid and no beige tiles.

**Machine-default look.** Bottle green + cream + a heavy serif is not one of the P31 defaults. The nameboard, the lamps over numbered tags and the ledger make it Marrowby's own. The honest risk is below the canopy, where it is the house default: cream paper, hairlines, rounded keycaps. The world lives in the top 300 px, because the valance and perforations were cut for bytes.

**Inside @puzzle it is clearly its own place.**
- The band is ΔEOK ≥ .09 from every taken band: plum .125, harbour .092, Lantern Beds' umber .146, Crossing Notes' charcoal .111.
- The mint glow (h 180) is far from LB's violet and CN's airmail blue.
- Its light moment, a douse in arrival order, differs from LB's moths igniting and CN's onion-skin turn.

**The lamps.**
- They read as lamps: cord, shade and halo lit; a black shade with a brass rim when out (`art-director-douse-midway.png`).
- They stay steady in play. All five are lit at "four of five home" (`page/shots/mid-play-before-last.png`), and `.hl` is touched only by `morning()`/`after()`.
- The douse is beautiful in a restrained way: four go out in order, one cream lamp keeps its halo over a ringed tag, and in dark mode the morning canopy is the page's best frame (`art-director-dark-solved-1240.png`).
- Two weak spots: the lamps are small on phones (nit), and on phones the result sheet buries the lamp row (fix 4).

**Modes.**
- Dark is re-solved, not inverted. The cream plate and tags are kept, the well is green-black, and rings turn into light-green disks.
- Greyscale keeps every board state apart by shape (`art-director-grey-*-marks.png`).
- Forced colours keep every board state, with lamps filled when lit and outlined when out.
- What breaks is chrome: the tabs, in HC light and in forced colours (fixes 1 and 2).

**Other checks.** Display face only on the title and the result ("All home", 30 px Newsreader 600). About nine chromatic colours plus neutrals. Core's "Copy result" kept as the honest label.

## Quality bar (this lens's rows)
| # | ★ | Lens | Status | Evidence |
|---|---|---|---|---|
| 12 | ★ | A | PASS | No look trap; "name that game": none (heritage-railway and paperback associations only, no game) |
| 29 | ★ | A | PASS | `art-director-grey-light-marks.png`, `-grey-dark-marks.png`: blank, slash, disk and current ring are distinct by shape; High contrast in Settings |
| 30 | ★ | A | PASS | `__qa.warnings` [] in light, dark and HC (matrix; report-ad2/3/4 `qa`); body bg #f9f6ed vs #07110d |
| 31 |  | A | PASS | Reduced run PASS; `reduced-owner-step-win.png` shows the still end state; core `[data-pz-motion=reduce] *{animation:none!important}` (index.html:2510) |
| 32 |  | A | PASS | Board, marks and lamps read in forced light/dark (`page/shots/forced-colors-*`); tab underline inverted (fix 2, chrome) |
| 35 | ★ | A | PASS | Gather auto PASS; board `div.rw` in view; line 1 cells end 437 < footer 494 at 390×640 (report-ad2 step 4) |
| 36 |  | A | PASS | w320: hScroll false, board in view; pinch zoom allowed |
| 37 | ★ | A | PASS | 0 small targets at 360/390/1240; the w320 41 px cells come from the emulator's 15 px classic scrollbar (44 px with overlay scrollbars) |
| 62 | ★ | A | PASS | Title "Marrowby Lost Property" (3 words); kicker "A deduction puzzle · Shift 1" on screen (A3 held) |
| 63 | ★ | A | PASS | 490 chars, 3 sentences, accurate, includes the look ("bottle-green canopy of lamps"), no private facts |
| 64 | ★ | A | PASS | Matrix light/dark 360/390/1240: title, line 1 + 10 cells, lamps, no spinner/dialog; card 1:1 crop clean (`art-director-card-380.png`) |
| 65 |  | A | PASS | "Shift 1" kicker, dated shifts and casebook week in Contents, credits in the colophon |

## Premium craft (this lens's rows)
| # | Level | Status | Evidence |
|---|---|---|---|
| C01 | must | PASS | First frame at 390 and 1240 shows board + title, ready 316–513 ms, no spinner (matrix) |
| C04 | must | PASS | No h-scroll 320–1240; cells 47 (390) / 63 (1240) px; zoomable |
| C05 | must | PASS | 390: rows 343/390 = 88%; 1240: rows 449×145 > nameboard 470×92 (report-ad2 step 39) |
| C06 | must | PASS | One card or sheet at a time (`card()` hides the hint sheet); chrome is a tinted neutral; band is the world's tint |
| C07 | must | PASS | Instructions 14 px (teach, caption, hint); nothing under 12 px; core audit clean; kicker 6.0:1 |
| C08 | must | PASS | Shape per state (slash, disk, dashed+underline+corner, outline); ring vs blank large ΔE; struck rides on the slash like core's own mark dot (nit on dark ΔE 2.8) |
| C09 | must | FAIL | HC light: tab focus ring and selected underline `rgb(0,55,40)` on `rgb(0,55,40)`, 1:1 (`art-director-tab-focus-hc-light.png`) |
| C10 | must | PASS | Reduce: no transforms, `still()` end state, card by fade (core rule index.html:2510) |
| C12 | must | PASS | One solve sequence (120/110/300/700/260/240/200 ms) + sign clip; frequent actions instant |
| C20 | must | N/A | No sound shipped (direction card: SOUND none) |
| C21 | stretch | N/A | No music |
| C22 | stretch | FAIL | Material agrees in look only; no named release spring or sound |
| C23 | must | PASS | Kept lamp 3.0–3.8:1 against the morning sky, lit vs out unmistakable (`art-director-morning-zoom.png`) |
| C24 | must | PASS | Five OKLCH inputs + art vars; about 9 chromatic colours plus neutrals; no P31 default |
| C25 | must | FAIL | 7 sizes + title: 12/13/14/16/18.72/20/30 (pw/type.mjs); display face only on title and result ✓; tabular stats ✓ |
| C26 | must | PASS | 0 rAF in 5 s idle (gather #46); 0 animations after the morning (report-ad4 step 8) |
| C27 | stretch | OWED | p95 frame time on a mid phone not measured |
| C28 | stretch | FAIL | Logbook/Hooks hard cut (index.html:92) |
| C30 | stretch | FAIL | HC light tabs lose ring and selection; forced colours invert the tab underline (fixes 1–2); marks themselves survive |
| C32 | stretch | PASS | "Last Lamp": douse in arrival order, one lamp stays (src/game.js:270–275); world-specific; payoff now reads |
| C33 | must | PASS | 390 shot names no game; distance test differs on board, palette, pieces, feedback and chrome |

LENS VERDICT: NO-GO
