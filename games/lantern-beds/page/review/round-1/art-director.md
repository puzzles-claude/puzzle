# Critic report: Lantern Beds (New) — NO-GO (partial: ART DIRECTOR lens only)

**Page:** /home/user/puzzle/games/lantern-beds/page/index.html · **Evidence:** /home/user/puzzle/games/lantern-beds/page/review/round-1/evidence/evidence.json, plus my file:// Playwright probes (scripts and scratch mocks in /tmp/claude-0/s/745098434361/scratchpad/critic-lantern-beds-r1-art-director/) · **Lenses:** ART DIRECTOR (§3.2) only · **Date:** 2026-12-11
**Scores (this lens's rows only):** ★ 5/8 · non-★ 3/4 (75%) · craft musts 10/15, stretch 2/5 applicable (C32 fails, C27 and C28 owed, C21 N/A) · story: not this lens
**Verdict:** NO-GO (partial). In dark mode the bed walls are 1.8–2.4:1, and in light mode the board still reads as Queens (pastel beds told apart by hue, black walls, one dark token per bed). So ★12, ★29 and ★30 fail, and so do five craft musts.
**Core-side (not counted):** in dark mode the primary button uses the band colour #2d170a on the surface #241913, which is 1.01:1. That is core's derivation, and the label still carries the button.
**Owed before public release:** C27 (frame times on a mid-range phone); C28 (a recording of board-to-board changes); after fix 5, a "name that game" retest by a fresh Claude and by one person.
**Previous rounds:** none.

Every "fix" line number refers to index.html as shipped. A combined mock of fixes 1, 2, 3, 5 and 8 is at /tmp/claude-0/s/745098434361/scratchpad/critic-lantern-beds-r1-art-director/mockG.html, and fix 6 is in mockS.html. Both are scratch copies; the page itself was not touched.

## Top fixes (by player impact)

1. **[3 · ★29 ★30 C07 C08 C23] Dark mode: the bed walls are drawn in the frame colour on dark beds (1.83–2.42:1), and the light layer is drawn over them.**
   - **Evidence:**
     - Line 55 is `[data-pz-mode=dark]:not([data-pz-colors=contrast]){--lb-wall:var(--pz-board)}`. That makes the walls #0a0503 against the beds #554e25 2.42:1, #5b3546 1.97:1, #394f2d 2.25:1 and #413754 1.83:1. Core's audit never sees `--lb-wall`.
     - The patterns are only 1.49–1.56:1. Under protan, beds 1 and 3 differ by ΔE 0.015, so in dark mode the beds hold together mostly by hue (art-director-beds-cvd-current.png, bottom row).
     - JUDGE §3.2 graft 2 asks for "light walls and dots".
     - The fx layer is z-index 4 and the wall SVG `.lb-sv` is z-index 2. The idle demo and the solve halos therefore wash out the walls (art-director-demo-hides-walls-dark.png).
   - **Fix:** change line 55 to `[data-pz-mode=dark]:not([data-pz-colors=contrast]){--lb-wall:var(--pz-ink-muted)}`. That gives #b4aba8 at 3.73, 4.57, 4.00 and 4.91:1 on the four dark beds. Then add `.pz-grid>.lb-sv:not(.lb-ov){z-index:5}` so the walls sit above the light.
   - **Verify:**
     - Walls against all four dark tints are ≥3:1.
     - The dark greyscale, deutan and protan 8×8 sheet reads every bed by its wall (art-director-beds-cvd-proposed.png, bottom row).
     - A 5 s idle-demo frame of tutorial 1 in dark mode still shows the walls.

2. **[3 · ★29 C07 C08 · JUDGE §3.17 poster] In light mode a given lantern looks the same as one you placed, and the poster's "three given halos" do not show.**
   - **Evidence:**
     - The given halo on line 82 is the glow colour at 55% and 35%. The glow #d8d1ff against the light beds is 1.04–1.18:1.
     - In art-director-given-vs-placed-light.png (2×), the lantern placed at r4c1 is almost the same as the three givens.
     - The builder's card-1x1-light.png and card-1200x630-light.png at 380–400 px show no halos; the dark versions do (art-director-posters-at-400.png).
     - This is every new visitor's first frame. Givens are locked, so tapping one does nothing and nothing on screen says why.
   - **Fix:** replace line 82 with `.pz-grid .is-given>.lb-p{box-shadow:0 0 0 2px var(--pz-board),0 0 0 4px var(--lb-bg,var(--pz-cell)),0 0 0 5.5px var(--pz-fill),0 0 18px 7px color-mix(in oklab,var(--pz-glow) 35%,transparent)}`. This is a double rim; the fill ring is 8.4–11.2:1 on the light beds and 3.6–4.7:1 on the dark ones.
   - **Verify:** art-director-given-double-rim-proposed.png. In a greyscale shot of tutorial 1 with one lantern placed, the givens are told apart by the rim. The light 1:1 card at 380 px shows three ringed plates.

3. **[3 · ★29 C08] A touch tap leaves core's 2 px dashed umber ring on the square, which is the same dashed-square shape that means "conflict".**
   - **Evidence:**
     - After a Dot tap, `.pz-cell.is-current` has outline `dashed 2px rgb(47,21,6)` with `:focus-visible` false (curH.cjs; art-director-cursor-dash-after-tap.png).
     - A conflict is a 3 px dashed red outline (#a5000f), only 2.1:1 from the umber. In greyscale or deutan, a tapped square reads as a second conflict.
     - The builder's midplay-390.png shows it at r3c4. BUILD-NOTES lists it as a known gap.
   - **Fix:** add `.pz-grid .pz-cell.is-current:not(.is-bad):not(:focus-visible){outline-color:transparent}`. Keyboard focus keeps core's solid ring, and conflicts keep their red dashes. Do not set `outline-style` on `.is-current` globally: I tested it, and it shows the ring at load and turns conflicts solid.
   - **Verify:** a tap shows no ring; ArrowRight shows a solid ring; a clash shows only red dashes.

4. **[3 · 36] At 320 px the page scrolls sideways because the week strip is 326 px wide in a 288 px column.**
   - **Evidence:**
     - The gather's w320 run fails check #36.
     - My probe gives scrollWidth 323 at 320×568 and at 320×697. The last `.lb-week` button ends at x=323, and Mon starts at −3 (art-director-320-week-overflow.png).
     - Line 108 sets `repeat(7,44px)` with 3 px gaps.
   - **Fix:** add `@container pz (max-width:339px){.lb-week{grid-template-columns:repeat(4,44px)}}`. This gives four days on the first row and three on the second, the same layout the side column already uses at ≥1180.
   - **Verify:** at 320×568, scrollWidth is 320 before and after the first tap, and the day buttons stay 44 px.

5. **[4 · ★12 C33] In light mode the board reads as Queens trade dress.**
   - **Evidence:**
     - Name that game: I looked at matrix-anon-light-390.png, the builder's first-390-light.png and midplay-390.png (an 8×8 daily). My answer as an AI critic is "LinkedIn Queens, with lanterns for crowns".
     - The beds are pastel yellow, pink, green and lilac (#eee5ae, #eec1d3, #cce2b7, #cfc0e2; OKLCH chroma .050–.072). They are cut apart by 3.2 px near-black walls, each holds one dark round token, and the rule is the same (row, column, region, no touching).
     - The patterns that were meant to break this are drawn at 16% ink (line 54), which is 1.36–1.38:1, and they disappear at gallery size (art-director-390-current-vs-proposed.png, left two panels).
     - JUDGE §4 bans "flat candy tints, tints told apart by hue alone". In my judgement the dark mode does not read as Queens; it reads as a night garden.
   - **Fix:** in light mode, make the beds look like printed paper: a pale wash of the bed's tint, with its pattern in a deep shade of the same hue. This needs no CONFIG change. After line 78, add:
     ```css
     :root:not([data-pz-mode=dark]):not([data-pz-colors=contrast]) .pz-grid .pz-cell{--lb-wash:color-mix(in oklab,var(--lb-bg,var(--pz-cell)) 60%,var(--pz-cell));--lb-pc:color-mix(in oklab,var(--lb-bg,var(--pz-cell)),var(--pz-ink) 34%);background-color:var(--lb-wash);box-shadow:0 0 0 .75px var(--lb-wash)}
     ```
     - Measured on the washes: patterns 2.37–2.53:1, ink and walls 12.1–14.3:1.
     - The CONFIG tints stay the same, so the core audit is unchanged (0 notes).
     - If the retest still names Queens, also lower the chroma of `theme.light` region-1 to region-4 to `oklch(.90 .05 95)`, `oklch(.83 .04 0)`, `oklch(.865 .045 135)` and `oklch(.80 .035 300)`. I checked these with `PZ.theme.palette`: 0 notes.
   - **Verify:**
     - Look at art-director-390-current-vs-proposed.png (right two panels).
     - Ask a fresh Claude, shown only the new 390 first frame and an 8×8 mid-play, "what existing game is this?". It fails if the answer is Queens.
     - Check the greyscale and CVD sheet (art-director-beds-cvd-proposed.png, top row): beds read by pattern and wall in every simulation.

6. **[5 · design-language §1 rule 4 · JUDGE §3.9, §3.16-6] In the phone frames that signed-out visitors get, the result sheet covers the bottom of the solved board, moth included, within the first 10 s of a visit.**
   - **Evidence:**
     - The gather's win-anon-step-win.png (390×640, 551 px anon frame) has the board at 4–347 and the sheet top at about 297.
     - My probe measured the overlap at 34 px for 360×551, 65 px for 390×551 and 42 px for 390×592. A moth is under the sheet (art-director-card-over-board-360x551.png).
     - The "Tonight's garden" link is half-hidden under the sticky action row (win-owner-step-win.png).
   - **Fix:** in `win()`, right after line 4287 (`const d=D.querySelector('.pz-dlg[data-pz-dialog=win]'),…`), add `if(d&&innerWidth<1180){const room=innerHeight-grid.el.offsetHeight-12;if(room>=150)d.style.maxHeight=room+'px'}`. The kicker, title, line and actions stay in view, and the stats and curve scroll inside the sheet.
   - **Verify:** tested in mockS.html: 0 overlap (an 8 px gap) at 360×551, 390×551, 390×592, 360×640 and 390×844, for both the tutorial and the daily (art-director-card-capped-proposed-390x551.png). Re-run the emu-qa win steps as owner and anon with an eval of the dialog's top against `.pz-grid`'s bottom.

7. **[5 · C01 C05 · 64] The 1200×630 gallery poster has a small board in a wide frame.**
   - **Evidence:**
     - In card-1200x630-light.png the 4×4 board is 352 px of 630, 29% of the width, because line 71 caps it at cols × fit.
     - At 400 px wide the board is about 115 px and the hook cannot be read (art-director-posters-at-400.png).
   - **Fix:** change line 71 to `@media (min-width:1180px){.pz-stage .pz-grid{width:min(100%,max(calc(var(--pz-cols)*var(--pz-fit)),min(480px,100svh - 210px)))}}`. That gives 420 px at 1200×630 (bottom edge at 625) and 480 px at 1240×800; 7×7 and 8×8 boards keep their current size.
   - **Verify:** art-director-poster-1200x630-proposed.png. The 1:1 crop keeps the whole title, and the board is still in view at 1240×800.

8. **[6 · C32] In light mode, which is what most visitors see, the signature moment almost does not happen: cream moths on pale beds and violet light on pale paper.**
   - **Evidence:**
     - Line 96 sets the moth colour to #efe3cc. On the light beds that is 1.00, 1.25, 1.09 and 1.34:1; on the dark beds it is 6.6–8.7:1.
     - The glow against the light beds is 1.04–1.18:1.
     - Compare art-director-solved-light-moths.png with art-director-solved-dark-moths.png.
   - **Fix:** add `:root:not([data-pz-mode=dark]):not([data-pz-colors=contrast]) .pz-fx>i.lb-moth{color:var(--pz-ink-muted)}`. That makes the moths brown, 4.7–6.3:1 (Gran's Heart and Darts are brown). Optionally, in light mode, mix the halo stops on line 93 toward `--pz-fill` (for example `color-mix(in oklab,var(--pz-glow),var(--pz-fill) 30%)`) so the light shows on pale paper; I have not tested this halo change.
   - **Verify:** art-director-solved-light-moths-proposed.png. In the light 800 ms solve frame, all 8 moths are visible at 1×.

9. **[6 · C25] There are 10 type sizes, not the brief's six.**
   - **Evidence:** a text walk at 390 and 1240 (types.cjs) found:
     - 12, 14, 16, 22 and 26 px, and the title clamp;
     - 15 px on the `@puzzle` mark (`.pz-mark`) and on the caption `.pz-cap` (core's defaults);
     - 17 px on the card line `.pz-line`;
     - 18.72 px on the How to play "Controls" heading (an unstyled `h3`);
     - the 44 px drop cap.
     JUDGE §3.3 names six sizes. The display face appears only on the title, the card title and the drop cap, which is correct.
   - **Fix:** add `.pz-mark,.pz-cap,.pz-line{font-size:16px}.pz-dlg h3{margin:16px 0 6px;font:650 16px/1.2 var(--pz-font)}`. The 44 px Fraunces drop cap is the brief's own (JUDGE §3.11) and is the one display flourish.
   - **Verify:** re-run the text walk. The sizes should be {12, 14, 16, 22, 26, title} plus the drop cap.

10. **[6 · C06 C25] At 1180–1240 the side result card is 262–292 px wide.** The title breaks with "kinds" alone on its last line, and the three buttons wrap into two ragged right-aligned rows.
    - **Evidence:**
      - art-director-side-card-1180.png.
      - `.pz-acts` uses flex-wrap with `justify-content: flow-end`, and the card is 272 px at 1200.
      - Line 117 subtracts 608 px whatever the board's size.
    - **Fix:** add `@media (min-width:1180px){.pz-dlg[data-pz-dialog=win] h2{text-wrap:balance}.pz-dlg[data-pz-dialog=win] .pz-acts{display:grid;grid-template-columns:1fr auto;gap:8px}.pz-dlg[data-pz-dialog=win] .pz-acts .is-primary{grid-column:1/-1;order:-1}}`. The primary button goes full width on top, with Close and Copy below.
    - **Verify:** win at 1180×760, 1200×800 and 1240×800, light and dark. There should be two even button rows and no one-word last line.

11. **[6 · C07] The week strip icons do not read at 18×12 px, and nothing on screen explains them.**
    - **Evidence:** Warm (line 145, an orb with rays) reads as a sun, or at 1× as a beetle, which is a day icon for a night lane. Still is a bare dash that looks like "no data". The lane names exist only in aria-labels (art-director-week-strip-3x.png).
    - **Fix:**
      - Replace the `lb-w1` symbol body with a lit lamp drawn like the game's own halos: `<circle cx="9" cy="6.5" r="2.2" fill="currentColor"/><circle cx="9" cy="6.5" r="4.6"/>`.
      - In `week()` (line 4330), add `b.title=T.lanes[lane.id]` so pointer users get the lane name.
    - **Verify:** in a 1× shot of the strip, Still, Warm and Thundery are distinct in greyscale, and hovering a day names its lane.

### Further nits
- **Hairlines:** the lines between squares inside a bed are 14% ink (line 88 `.lb-h`): 1.30–1.32:1 in light mode and 1.42–1.48:1 in dark. At 8×8 the squares of a big bed are hard to count. 22% would stay below the walls and still read.
- **Moth colours are hard-coded:** #efe3cc (lines 67 and 96), #5b4a3a and #7d6446 (line 143), and `--lb-globe:#fff` (line 55) sit outside CONFIG.theme, so a remixed world keeps cream moths. Derive them from `--pz-on-band` and `--pz-band`.
- **Light curve:** on the card it is a solid 40 px slab in the band colour that reads as a progress bar. At 390 it sits under the sticky action row.
- **Today ring:** the 3 px ink outline on today's day button (line 110) is the heaviest line in the chrome, heavier than the bed walls. 2 px would be enough.
- **Board shadow:** the soft shadow under the board on cream is large; design-language §9 lists "big soft shadows" as a Don't.
- **P31 risk:** Fraunces on cream with an umber band is close to the P31 default "cream + serif + rust". The violet plates and actinic light keep the page out of it; do not add rust or terracotta anywhere.
- **claude:search (63):** it does not say how the page looks. Add a clause such as "patterned garden beds that glow violet when the moths come in" (it stays under 600 characters).
- **For other lenses:**
  - In forced colours, the bed letter "A" is hidden under the lantern plate when r1c1 holds a lantern.
  - The cell label repeats a word: "lantern, given, bed A, given".

## What a stranger sees (ART DIRECTOR)

**Dark mode.** The first frame is a real poster: an umber night band, a big Fraunces title, and a board of olive, plum, moss and dusk beds with three glowing violet plates. At the solve, halos rise in reading order and moths settle into the lantern light; that is the best signature beat in @puzzle so far.

**Light mode.** This is the default on most devices, and there the same board becomes pastel yellow, pink, green and lilac beds split by black walls, with a dark token in each. My "name that game" answer is **Queens**. The patterns that should prevent that are drawn at about 1.37:1 and vanish at gallery size. The given halos are invisible (1.04–1.18:1), and the moths are cream on cream (1.00–1.34:1), so the light moment barely happens.

**Dark mode was re-solved, with one regression.** Ink is 7.3–9.7:1 on every bed, but the walls were changed to the frame colour and sit at 1.8–2.4:1. In dark greyscale and under protan simulation, the beds hold together mostly by hue. Light mode, high contrast and forced colours all keep the beds legible.

**Distinctness inside @puzzle holds.** Umber with actinic violet is far from Crossing Notes' postal-violet band and airmail stripes, and from Marrowby's bottle green with its amber lamps. Moths arriving is no one else's light event, and the band clears the taken bands in design-language §3.

**The other checks pass:** type discipline apart from the stray sizes, the colour count, one material, and zero idle cost. The moths behave: every one rests inside its own cell (0.4–4.1 px inside), band moths stay ≥16 px from text, the page never widens, and 0 animations are left after the win.

## Quality bar (this lens's rows)

| # | ★ | Lens | Status | Evidence |
|---|---|---|---|---|
| 12 | ★ | A | FAIL | none of the six traps, but light 390 and 8×8 read as Queens (hue-coded pastel regions, black walls, one token per region, same rule); fix 5 |
| 29 | ★ | A | FAIL | given vs placed differ by a 1.04–1.18:1 glow (light); tap cursor shares the conflict dash; dark beds rely on 1.8–2.4:1 walls (protan ΔE .015 beds 1/3); HC mode exists |
| 30 | ★ | A | FAIL | core audit has 0 notes in all 4 sets (auto), but the game's `--lb-wall` (line 55) = #0a0503 on dark beds is 1.83–2.42:1, below the 3:1 for marks and UI |
| 31 | | A | PASS | reduced run: end state painted with no travel, card by opacity (reduced-owner-step-win.png; 312 ms per BUILD-NOTES); Motion setting in Settings |
| 32 | | A | PASS | critic-owner-step-forced-colors.png + my forced light/dark 8×8 (art-director-forced-hc-8x8.png): walls, letters, dots, plates, hint outline all visible |
| 35 | ★ | A | PASS | emu matrix: whole board in view 1 s after ready, 360/390 owner+anon; hook visible at 360×640 |
| 36 | | A | FAIL | w320 run: hScroll true; scrollWidth 323, week strip 326 px in a 288 px column (fix 4) |
| 37 | ★ | A | PASS | emu matrix: no untagged target under 44 px on the first frame; 8×8 daily cells measure 39.8 px at 360 and 43.5 px at 390 (not BUILD-NOTES' 41.6), covered by the loupe and pinch zoom (JUDGE ruling 3) |
| 62 | ★ | A | PASS | `<title>` "Lantern Beds", 2 words, matches CONFIG.text.title (check-page, meta-check) |
| 63 | ★ | A | PASS | 404 chars, 3 sentences, generic genre, no third-party or private names; look only hinted ("moth garden"), see nits |
| 64 | ★ | A | PASS | 12 matrix load shots: title, hook (goal line) and whole board, no overlay, light and dark, read at ~400 px |
| 65 | | A | PASS | kicker "Night 5 · Thundery night" / "First light · 1 of 5", @puzzle mark, dates in the week strip; selfTest code round-trip |

## Premium craft (this lens's rows)

| # | Level | Status | Evidence |
|---|---|---|---|
| C01 | must | PASS | matrix 390/1240 light+dark: board and title at first paint, ready 300–535 ms, no spinner |
| C04 | must | PASS | no h-scroll at 390 (scrollWidth 375 = client); targets ≥44 except the loupe-covered 8×8 cells (43.5 px at 390, brief ruling 3); viewport allows zoom |
| C05 | must | PASS | 390: board 358/390 = 92%; 1240: board is the largest object (352 px at 4×4, 550 px at 8×8) |
| C06 | must | PASS | chrome is world-tinted neutrals (umber band, paper, surfaces); ≤2 overlays (band glow, one dialog) |
| C07 | must | FAIL | text passes (min 12 px, rules 16 px); marks fail: dark walls 1.83–2.42:1, light given halo 1.04–1.18:1 |
| C08 | must | FAIL | given has no visible shape cue in light; cursor and conflict share the dash (2.1:1 apart); patterns 1.36–1.56:1 |
| C09 | must | PASS | critic keyboard row: 1 tab stop, arrows, value-first label; focus ring solid 3 px band/glow, ≥5.8:1 on beds |
| C10 | must | PASS | reduced motion: end state with no transform travel; card by opacity (reduced run) |
| C12 | must | PASS | 8 durations (100/150/160/180/320/360/400/800 ms) + 70 ms demo step; frequent actions ≤180 ms; at the limit |
| C20 | must | PASS | no sound at all (DIRECTION line 51, no pz-sound block): off by default |
| C21 | stretch | N/A | no music |
| C22 | stretch | PASS | one material story (patterned beds, enamel plates, umber frame, moths), consistent in both modes |
| C23 | must | FAIL | fx light (z 4) is drawn over the walls (z 2): demo and halos wash them out (art-director-demo-hides-walls-dark.png); dark walls already <3:1 |
| C24 | must | PASS | 9 hues plus neutrals (umber, violet fill and glow, 4 tints, bad red, moth cream and brown); not a P31 look |
| C25 | must | FAIL | 10 sizes: 12/14/15/16/17/18.72/22/26/title/44 drop cap; display face only on title, card title, drop cap |
| C26 | must | PASS | 0 rAF in 5 s idle (critic steps); 0 animations 2.2 s after every win I ran (moths.cjs) |
| C27 | stretch | OWED | no frame-time trace on a mid-range phone |
| C28 | stretch | OWED | no recording of board-to-board or dialog changes |
| C30 | stretch | PASS | designed HC (bed letters, 2 px cell borders, walls 10.9–16.9:1); forced colours playable |
| C32 | stretch | FAIL | dark: halos and moths make a real signature; light: moths 1.00–1.34:1, halo 1.04–1.18:1, barely visible (fix 8) |
| C33 | must | FAIL | name that game on light 390 and 8×8 gives Queens; dark passes; distance test fails on the palette and the feedback/piece axes |

LENS VERDICT: NO-GO
