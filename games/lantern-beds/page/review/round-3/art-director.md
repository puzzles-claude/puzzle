# Critic report: Lantern Beds (New, round 3) — ART DIRECTOR lens: NO-GO (verdict is partial)

**Page:** /home/user/puzzle/games/lantern-beds/page/index.html · **Evidence:** /home/user/puzzle/games/lantern-beds/page/review/round-3/evidence/evidence.json (+ gather.log, shots/) and my own runs (Playwright file://, emulator ports 6143/6144) · **Lenses:** ART DIRECTOR only. **This verdict is partial.** · **Date:** 2026-12-11
**Scores (this lens's rows only):** ★ 8/8 · non-★ 4/4 (100%) · craft musts 14/15, stretch 3/5 (C21 N/A; C27, C28 owed) · story: not this lens
**Verdict:** NO-GO (partial). One craft must fails: C23. Wherever lantern light falls, the pale gravel paths drop below 3:1 against the lit beds. That happens around the givens in the first frame, in the idle demo (127 of 170 path samples are under 3:1, median 1.74:1) and at the solve. A dark kerb under each path (+197 B) closes it.
**Core-side (not counted):** the core block is 159.9 KiB (WARN); the dark primary button is ~1.01:1 against the card; the sticky card buttons have no fade (fix 6 is a marked workaround); the dashed tap ring can read as a conflict (CORE-WORKAROUND line 99; core 0.2.1); there is no scoped dark-token API (`night()`, line 4230).
**Owed before public release:** C27 (p95 frame time during the solve on a mid phone), C28 (a recording of the screen changes), the owner's real-phone pass of the loupe (row 59, not this lens).
**My scripts and tested variants:** /tmp/claude-0/s/745098434361/scratchpad/critic-lantern-beds-r3-art-director/
- probes: halo3.cjs (the path scan), states.cjs, hc.cjs, fca2.cjs, fcfocus.cjs, cvd.cjs, moths.cjs, types.cjs;
- variants: v-kerb3.html (fix 1), v-ringB.html (fix 2), v-fc.html (fix 3), v-hc20.html (fix 4), v-reveal.html (fix 5), v-fade.html (fix 6), and v-all.html (fixes 1, 2, 5 and 6 together, with line 109 replaced exactly as in fix 2).

## Previous fixes (round 2, this lens)

| Round-2 item | Status | Evidence now |
|---|---|---|
| Fix 1: night-garden board in both modes (owner must 1) | **HELD** | `night()` lines 4230–4238. My toggle.cjs run: `data-lb-night` follows light → dark → light → HC → light with 0 qa lines. The light board measures the same as dark (contrast.cjs: ink 7.33–9.65:1, paths 4.63–6.11:1 at rest). Blind shots a–d are night boards. The regression it brought is R1 below. |
| Fix 2: hurricane-lantern glyph (owner must 3) | **HELD** | Symbol `lb-g` at line 250 has a bail, hood, glass, flame and base. It reads as a lantern at 1× on 8×8 at 360 (art-director-lantern-states-1x-360.png), and the blind testers no longer read it as a plane. |
| Fix 3: the Warm-night icon becomes the moth | **HELD** | Week strip in shots/blind/b.png: Wed and Thu show moths, Fri a storm cloud. It no longer looks like the solved disc (`lb-w9`). |
| Nit 1: patterns at 20% at most | **HELD** | Line 61 `--lb-pc` is 20%. Patterns measure 1.64–1.75:1, and 12 px bed letters stay ≥ 4.5:1. |
| Nit 2: `--lb-globe:#fff` | Unchanged (owner accepted it) | Line 58. Still optional. |
| Nit 3: no-break spaces in the side-card title | **HELD** | Line 4563 `tl.replace(/(\d) /g, '$1 ')`. |
| Nit 4: give the example the bed classes | **HELD** | The How to play example has patterned beds. Its wall still vanishes on the lit bed, which fix 1 covers. |
| Nit 5: reshoot the contact sheet once settled | **HELD** | BUILD-NOTES line 40. |
| Nit 6: drop the round plate (now owner must 2) | **HELD**, with 2 open items | Placed, given and shown are distinct in colour, greyscale and forced colours at 1× (art-director-lantern-states-1x-360.png). Open items: the ring sits under the clash dash (fix 2), and Reveal hollows everything (fix 5). |
| Nit 7: the rule is Queens' rule (for the owner) | Now a product decision | Round-3 rulings: judge trade dress only. That judgement is below. |
| Owner must 4: 5×5 irregular first frame and poster | **HELD** | shots/blind/a.png, c.png, d.png: an L, a long bed and an island, with 4 givens and the title whole in the 1:1 crop. |
| Owner must 5: gravel paths ≥ 3:1 against every bed | **PARTLY** | At rest the paths measure 4.63–6.11:1. Forced colours give a solid CanvasText path. Under the page's own light they drop to 1.34:1 (R1, fix 1). |

**Declined items.** Round 3 declined nothing (BUILD-NOTES: every item "Done"). The two round-2 declines, `--lb-globe` and the side card over Mon–Thu, were accepted by the owner. I have nothing new to argue, so I do not re-raise them.

**Regressions, named:**
- **R1 (C23): the paths melt under light.** Owner must 1 made the walls light gravel on night beds. Every light the page makes is also light: the given glow, the idle demo's wash, the solve halos and the example's lit squares. In round 2, light mode had dark-ink walls that held under the wash; now both modes have pale-on-pale. Dark mode already had this in round 2. I missed it then because I only measured walls at rest.
- **R2 (row 32, C30): the clash dash is faint in forced colours, light.** `night()` puts dark-mode tokens inline on a grid that has `forced-color-adjust:none`, so `--pz-bad` stays salmon rgb(255,141,129) on a white Canvas (≈ 2.2:1). No forced-colours rule covers `.is-bad`. The dotted chain and the sentence still carry the clash.
- **R3: Reveal hollows the givens and the player's lanterns** (a side effect of the no-plates must; owner item 1).
- **R4: the given's base ring sits under the clash dash at 1×** (owner item 2).
- **R5: High contrast is now the closest thing to Queens' trade dress.** With the plates gone, it is a black glyph on flat pastel squares inside a black lattice, and the patterns are 1.26:1.

## The owner's two open items (provisional rulings)

1. **Reveal: CONFIRM, and extend it to the givens.** After Reveal today, every lantern is hollow. That includes the givens: the classes read `is-given … m-l is-rev`, and the viewer step logged "given:hollow free:hollow given:hollow given:hollow given:hollow" (art-director-emu-reveal-390.png). So the answer screen cannot tell the puzzle's lanterns, the player's lanterns and the shown lanterns apart. The ruling is right: the game is over, so solid lanterns cannot leak correctness. The givens must keep the given look as well, or the board still says nothing about what was the puzzle's. Fix 5 does both and survives a reload (art-director-reveal-now-vs-ruling.png).
2. **Ring under the dash: a real 1× problem, fixed by moving the ring inside.** The dash band runs 1–4 px inside the cell edge (`outline:3px dashed; outline-offset:-4px`, line 113). At 8×8 on 360 (39.8 px cells) the ring is 3.6 px from the left edge and 1.6 px from the bottom. In the viewer at 5×5 on 390 it is 2.8 px from the bottom. So in a clash the dash eats the bottom of the ring, and in forced colours ring and dash merge (art-director-given-ring-clash.png, top row; art-director-emu-clash-390.png, r1c5 and r4c1). I tried three options. A, a tucked ring, was too weak. C, a dashed ring, was too weak in greyscale. **B lifts the given 3% and draws a narrower ring that ends 2% below the glyph.** The ring stays ≥ 5 px from every edge down to 34.7 px cells (8×8 at 320), and it is still the given's cue in colour, greyscale and forced colours (bottom row of the same sheet). That is fix 2.

## Top fixes (by player impact)

1. **[3 see/operate · C23 (must), owner must 5] The gravel paths vanish wherever light falls, so beds cannot be traced during the demo or at the solve.**
   - Evidence, a path-vs-bed contrast scan over every wall segment of a lit cell (halo3.cjs: the best pixel across the path against the bed 4.5 px inside):
     - first frame: 11/170 samples < 3:1, minimum 2.61, at the island bed under the r3c4 given's glow;
     - idle demo at ~5.6 s: **127/170 < 3:1, median 1.74, minimum 1.34**;
     - tutorial solve end state: 45/170 < 3:1, minimum 1.75;
     - daily solve: 54/65 < 3:1, minimum 1.98;
     - the How to play wall is almost invisible on its lit lavender squares.
   - With the fix: 0 samples below 3:1 in all four states (minimum 3.36). See art-director-paths-under-light.png (left shipped, right fixed: first frame, demo, solve, example) and win-anon-step-win.png in the evidence.
   - Fix: a dark kerb under each path. It is `--pz-board`, 2 px wider than the path, so a 1 px dark edge shows each side. At rest it is invisible on the dark beds; under light it outlines the path. The paths still read as gravel paths, not black walls.
     - index.html:123: replace `[data-pz-colors=contrast] .lb-gv{display:none}` with
       `.lb-k{stroke:var(--pz-board);stroke-width:clamp(5px,calc(var(--pz-cell-size,40px)*.1 + 2px),9px)}`
       `[data-pz-colors=contrast] :is(.lb-gv,.lb-k){display:none}`
     - After :187 add `.lb-exw .lb-k{stroke-width:5px}`.
     - :230: `.lb-gv,.pz-grid .is-given>.lb-p::before{display:none}` → `.lb-gv,.lb-k,.pz-grid .is-given>.lb-p::before{display:none}`.
     - :4263: `w.append(sv('path', { d: 'M4 1H2V2H0' }));` → `w.append(sv('path', { d: 'M4 1H2V2H0', class: 'lb-k' }), sv('path', { d: 'M4 1H2V2H0' }));`
     - :4372: `sv('path', { class: 'lb-w', d: P[0] || 'M0 0' }), sv('path', { class: 'lb-gv', d: P[0] || 'M0 0' })` → `...['lb-k', 'lb-w', 'lb-gv'].map((k) => sv('path', { class: k, d: P[0] || 'M0 0' }))`
     - DIRECTION, line 50: `light gravel paths,` → `light gravel paths with a dark kerb,`.
   - Bytes: +197 B, paid by cuts B, C and G (−213 B; see the byte plan).
   - Verify:
     - Rerun the scan on the first frame, the demo at 5.6 s, the solve and the daily solve: 0 samples < 3:1. My variant (v-kerb3.html) renders pixel-identical (0 px differ) to the one I measured.
     - HC and forced colours: the `.lb-k` path has `display:none`.
     - `__qa.errors` and `warnings` are empty in light, dark, forced and HC.

2. **[3 · ★29, C08; owner item 2] At 1×, a given in a clash loses its base ring under the dashed outline.**
   - Evidence: art-director-given-ring-clash.png and art-director-emu-clash-390.png. The numbers are in owner item 2 above.
   - Fix: index.html:109. Replace the line with
     `.pz-grid .is-given>.lb-p{inset:3% 12% 16%}`
     `.pz-grid .is-given>.lb-p::after{content:"";position:absolute;left:4%;right:4%;bottom:-2%;height:20%;z-index:-1;box-sizing:border-box;border:2px solid currentColor;border-radius:50%}`
   - Bytes: +40 B, paid by cut F (−52 B).
   - Verify:
     - Clash a given on 8×8 at 360 and 320, and on the 5×5 at 390. The ring's bounding box must stay ≥ 5 px inside every cell edge.
     - The ring must stay visible in greyscale and forced colours (my zoom sheet, bottom row).

3. **[3 · row 32, C30] In forced colours (light) the clash dash is salmon on white, about 2.2:1.**
   - Evidence: art-director-forced-light-clash.png, left. The probe read outline rgb(255,141,129) on Canvas white.
   - Fix: inside the `@media (forced-colors:active)` block, before its closing `}` at index.html:241, add `  .pz-grid .pz-cell.is-bad{outline-color:CanvasText}`.
   - Bytes: +53 B, paid by cut E (−55 B).
   - Verify: under forced colours the outline is rgb(0,0,0) dashed in light and rgb(255,255,255) in dark. I measured both on v-fc.html; the right half of the image shows the result.

4. **[4 trade dress · ★12, C33 residue] High contrast drifts towards Queens: flat pastels, a black lattice, one black glyph per bed. The patterns are 1.26:1, too faint to read as fabric.**
   - Evidence: art-director-hc-patterns-11-vs-20.png, left; hc.cjs.
   - Fix: index.html:62, `11%` → `20%`, which is the owner's cap for patterns ("never above 20%").
   - Result: patterns 1.56–1.58:1; ink on a pattern line ≥ 9.26:1 (≥ 7 holds); ink on the beds unchanged at 14.5–16.9:1.
   - Bytes: 0 B.
   - Verify: hc.cjs on the daily under `contrast: more`. The beds should read as printed fabric (right half of the image).

5. **[6 feel · owner item 1] Reveal hollows every lantern, including the givens and the player's own.**
   - Evidence: art-director-emu-reveal-390.png, and art-director-reveal-now-vs-ruling.png (top row).
   - Fix:
     - After index.html:4244 add `let rv = '';` and `const before = () => hist.log().slice(0, -1).reduce(run, puz.start).m;`.
     - :4331: `(v.revealed ? ' is-rev' : '')` → `(v.revealed && rv[r * n + c] !== '*' ? ' is-rev' : '')`.
     - :4523 (in `shown()`): `  done = true;` → `  rv = before(); done = true;`.
     - After :4753 (in `open()`) add `  rv = S().revealed ? before() : '';`.
   - Bytes: +161 B, paid by cuts D, A and I (−179 B).
   - Verify: on the daily, place two right lanterns and choose Show the answer.
     - The givens keep their ring and glow, the player's lanterns are solid, and the rest are hollow. I saw "hollow×6 solid×2" with this fix.
     - Reload: it must look the same (the same count after a reload), with `__qa.errors` empty.

6. **[6 feel · card craft] On short phones the card's stat labels are cut mid-height by the sticky buttons.**
   - Evidence: win-anon-step-win.png ("Time Lanterns Hints" sliced under Close / copy / Next garden) and art-director-card-fade-390x551.png (left shipped, right fixed, light and dark).
   - Fix: after index.html:212 add `.pz-dlg[data-pz-dialog=win]>.pz-acts{box-shadow:0 -14px 12px -4px var(--pz-surface)} /* CORE-WORKAROUND: no fade over the card */`. Core's sticky row has no fade.
   - Bytes: +130 B, paid by cuts H, J and K (−150 B).
   - Verify: open the card at 360×551 and 390×551 in both themes. The text should fade into the buttons instead of being cut. At 390×844 nothing changes.

7. **[4 trade dress · lever (i)] The card's stat row leads with Time, and "Lanterns 8" is always the board size.**
   - Evidence: shots/blind/f.png: "Morning: 41 moths, 14 kinds", then "Time 0:01 · Lanterns 8 · Hints 0".
   - The moth tally already headlines the daily card. This finishes the lever: there is no race stat first and no filler stat.
   - Fix:
     - index.html:4565: `stats: [[U.statTime, time], [U.statLanterns, n], [U.statHints, hints]]` → `stats: [[U.statHints, hints], [U.statTime, time]]`.
     - Delete CONFIG `text.ui.statLanterns` (line 351) and its `Engine.TEXT.ui` entry (line 3905, `statLanterns:'',`).
     - Make the same change in engine.js and content.js, then re-run the compactor and test/run.js.
   - Bytes: −73 B. The fix is itself a cut.
   - Verify:
     - The card shows the tally title, then Hints, then Time.
     - CONFIG validation stays clean (`__qa.warnings` empty).
     - The share text is unchanged.

**Byte plan (round-3 ruling: every fix says where its bytes come from).**
- Fixes 1–7 together: **+508 B** (+197 +40 +53 +0 +161 +130 −73).
- Even with no cut, the game part goes from 139,642 B to 140,150 B, still 138 B under the 137 KiB target (140,288 B).
- To pay for every byte, these comment trims save **−649 B**: the game part ends at ≈ 139,501 B (136.2 KiB).
- Each trim keeps the section's name and drops only what the DIRECTION card, JUDGE, the quality bar or the code beside it already says.

| Cut | Line(s) | New text | Saves | Pays for |
|---|---|---|---|---|
| A | 86 | `/* the board (DIRECTION; night() in the game JS) */` | 60 | fix 5 |
| B | 4228–4229 (two lines → one) | `// CORE-WORKAROUND: no scoped dark tokens, so light mode copies core's dark ones here; high contrast keeps its light board` (this also **adds the missing marker**: `night()` is a core workaround that BUILD-NOTES lists but the code does not mark) | 109 | fix 1 |
| C | 4582–4583 (two lines → one) | `// -- the light (JUDGE §3.8, DIRECTION "Light"); two more moths settle in the band when the count beats the lanterns` | 64 | fix 1 |
| D | 249 (the SVG comment) | `<!-- lb-g lantern, lb-m moth, lb-w* weather; colours from the --lb-* tokens -->` | 75 | fix 5 |
| E | 4455 | `// help offers (bar 50: thresholds and caps); Settings can stop them` (the numbers are in `stuck()` below it) | 55 | fix 3 |
| F | 4607 | `// -- the band line, the offer, the week strip, Gran's list` | 52 | fix 2 |
| G | 4325 | `// -- the board: lanterns, bed letters, paths, overlay` | 40 | fix 1 |
| H | 4691 | `// -- the loupe (JUDGE §3.14)` | 53 | fix 6 |
| I | 4247 | `// -- the band: a glow and resting moths` | 44 | fix 5 |
| J | 4278 | `// the tool switch: what a tap sets` | 48 | fix 6 |
| K | 4819 | `// -- "Copy for Claude" on core's error box` | 49 | fix 6 |

## The blind testers' levers (judged, with bytes)

- **(i) The morning moth tally as the headline instead of time: mostly done already. Finish it with fix 7 (−73 B).**
  - The daily card's title is the tally ("Morning: 41 moths, 14 kinds"), and the time is never a headline.
  - What remains is the stat row leading with Time, which is Queens' result framing, plus a constant "Lanterns" stat.
  - Practice and tutorials have no tally, so their title stays "Morning".
- **(ii) No Lantern/Dot toggle: reject (it would save ~0.5 KiB but fail a ★ gate).**
  - The toggle is the row-28 ★ Mark mode: the tap-only way to place a dot without a context menu. Input already lights on a tap and dots on a hold or drag, so it is not Queens' tap-cycling.
  - Removing the switch would leave a bare Undo / Redo / Hint row, which is closer to Queens' chrome, not further from it.
- **(iii) The Mon–Sun strip: keep it as it is (0 B).**
  - It is already this game's own chrome: weekday, date and weather glyphs under the board once play starts (blind b.png). It also carries row 65's date.
  - Moving it into the first frame would add about 14 words and a control row above the fold (C03, PLAYTESTER), break the "first frame is the poster" rule (design-language §7), and push the goal line down at 360×640. It would still not appear in the 1200×630 card or the 1:1 crop, which end at the board.

## What a stranger sees (ART DIRECTOR)

At 390 a stranger sees a dark umber band with a heavy serif title and an italic goal line over a night garden. There are four fabric-patterned beds (green crosshatch, olive dots, violet weave, plum arcs), split by pale gravel paths, with white hurricane lanterns standing on them in a soft violet glow, all on cream paper (art-director-first390-shipped-vs-fixes.png, left). **Name that game:** from the look alone, I cannot name an existing game it copies. Someone who knows the genre names Queens/Star Battle from the *rule* (one per row, column and bed on an N×N board), and the owner has taken that out of this review as a product decision. On trade dress, plainly: **nothing in the default light or dark look borrows Queens.** There are no flat candy tints, no crowns, no X marks, no red-hatched clashes (ours is a dashed square, a dotted chain and a sentence) and no LinkedIn chrome. The one residue is the opt-in High contrast board (fix 4). Inside @puzzle it is clearly its own page next to Crossing Notes' violet airmail and Marrowby's bottle-green lamp row (art-director-siblings-cards-400.png). The signature beat is its own: halos rise in reading order, moths fly in to each lantern, and the morning tally becomes the card's title. The craft miss is that the paths melt into the beds the moment that light arrives.

## Quality bar (this lens's rows)

| # | ★ | Lens | Status | Evidence |
|---|---|---|---|---|
| 12 | ★ | A | PASS | No look trap; trade dress is its own in light and dark (blind a–f, siblings sheet). The genre rule is the owner's product decision; HC residue is fix 4 |
| 29 | ★ | A | PASS | Every state has a shape cue (glyph, dot, ring, hollow, dash, chain); greyscale sheet art-director-lantern-states-1x-360.png; HC mode exists (fix 2 improves the clash case) |
| 30 | ★ | A | PASS | evidence: theme audit clean in light and dark; page light ≠ dark; region tints at 20% patterns; ink 7.33–9.65:1 on every bed |
| 31 | | A | PASS | reduced-owner-step-win.png: the end state is painted with no travel; 0 animations after the win (moths.cjs) |
| 32 | | A | PASS | critic-owner-step-forced-colors.png: board, paths (CanvasText) and lanterns visible; the clash dash is weak in light (fix 3), but the chain and sentence carry it |
| 35 | ★ | A | PASS | evidence auto: board and goal line in view at 360/390, owner and anon; my viewer run 390 anon ready 710 ms |
| 36 | | A | PASS | w320-anon-light-320.png; no horizontal scroll 320–1240; zoom allowed |
| 37 | ★ | A | PASS | evidence auto: no small targets; tool switch and week cells ≥ 44 px |
| 62 | ★ | A | PASS | `<title>Lantern Beds</title>` (line 6) |
| 63 | ★ | A | PASS | claude:search line 7, 476 chars, generic genre words, no private facts, accurate after the night-board change |
| 64 | ★ | A | PASS | matrix-anon-light-390 / dark-390 judged at 400 px: board, title and goal line; no dialog; 5×5 irregular poster |
| 65 | | A | PASS | kicker "Night 5 · Thundery night" / "First light · 1 of 5"; dates in the week strip; Contents credit "game and code by @puzzle"; friend code rebuilt the same 8×8 |

## Premium craft (this lens's rows)

| # | Level | Status | Evidence |
|---|---|---|---|
| C01 | must | PASS | First paint is the composed 5×5 poster at 390 and 1240; ready 318–565 ms, no spinner (evidence) |
| C04 | must | PASS | Harness: no h-scroll at 390, targets ≥ 44, zoom not blocked |
| C05 | must | PASS | 5×5 board ≈ 91% of the 390 width; the largest object at 1240 (matrix-owner-light-1240.png) |
| C06 | must | PASS | No overlay at first frame; the chrome is the world's umber band and cream paper; Undo/Hint neutrals |
| C07 | must | PASS | Audit clean; min text 12 px; instructions 14–16 px; bed letters ≥ 4.5:1 across pattern lines |
| C08 | must | PASS | Shape cue per state; states separate in greyscale and deutan/protan/tritan (art-director-cvd-8x8.png, art-director-lantern-states-1x-360.png) |
| C09 | must | PASS | 3 px focus ring 5.79–7.63:1 against the beds; in forced colours it switches to a system colour (fcfocus.cjs) |
| C10 | must | PASS | Reduced motion paints the lit end state with no travel (reduced shots) |
| C12 | must | PASS | Durations 70/150/160/320/360/400/800/900/1300 ms: 9 tokens; nothing frequent > 400 ms |
| C20 | must | PASS | No audio at all (DIRECTION "Sound: none") |
| C21 | stretch | N/A | No music |
| C22 | stretch | PASS | One material: a night garden of fabric beds, gravel paths and hurricane lanterns; the light is the lanterns' own |
| C23 | must | **FAIL** | Radial lantern light is consistent and the lanterns are the light sources, but the paths fall < 3:1 against lit beds: demo 127/170, min 1.34 (fix 1) |
| C24 | must | PASS | 5 OKLCH inputs + 4 region tints; cream + serif + umber sits near P31, but the night board and violet light carry the identity |
| C25 | must | PASS | 6 sizes (12/14/16/22/26 + title); Fraunces only on the title and card title; `body{font-variant-numeric:tabular-nums}` (line 63) |
| C26 | must | PASS | 0 rAF at idle; the demo runs at most twice; 0 animations after the win |
| C27 | stretch | OWED | p95 frame time during the solve on a mid phone (device trace) |
| C28 | stretch | OWED | A recording of the screen changes (card, Contents, How to play) |
| C30 | stretch | PASS | HC is a designed light board (HC dark ink 10.9–13.1:1); marks survive forced colours. Fixes 3 and 4 polish it |
| C32 | stretch | PASS | Halos in reading order, then moths fly in and settle on the lanterns; on a big night two more settle in the band |
| C33 | must | PASS | Trade dress (look, pieces, palette, chrome) is the game's own in light and dark; the testers agree. The rule-level resemblance is the owner's product decision |

## Core-side (not counted)

| Symptom | Where | Workaround safe and marked? |
|---|---|---|
| Core block 159.9 KiB (WARN) | evidence size row | n/a |
| Dark primary button ~1.01:1 against the card | card, dark (art-director-card-fade-390x551.png, bottom) | No workaround; the focus ring and label carry it |
| Sticky card buttons with no fade over scrolled content | card at ≤ 551 px | Fix 6 adds a marked workaround |
| Dashed tap ring reads like a conflict | core cursor ring | line 99, marked and safe (keyboard keeps it) |
| No scoped dark-token API | `night()` lines 4228–4238 | Safe (re-runs on every theme change; toggle.cjs clean), **but not marked**: cut B adds the marker. Its only side effect is the forced-colours dash (fix 3) |
| "Copied" only in a hidden label | copy button | line 157, marked and safe |
| Sheet ignores the board / media vs container query | `fitCard()` 4528, line 191 | Marked and safe |
| cellLabel repeats "given"; Undo and win lines overwrite the status | 4330, 4472, 4548 | Marked and safe |
| demo() clears too early | 4735 | Marked and safe |

## Further nits (not gate rows)

1. **The band moth sits 9 px from "@puzzle" at 320×568.** JUDGE asks for ≥ 12 px. Change index.html:4251 `bandMoth(31, -18, '')` → `bandMoth(35, -18, '')` and :4252 `66` → `65`. That gives ~22 px at 320. 0 B.
2. **Line 106: `.lb-p svg{filter:drop-shadow(…)}` breaks design-language's "never `filter`" (§4, §9).** It is static and cheap to paint, so it is the owner's call. A radial `::before` like the given's glow would honour the rule for about +40 B (untested).
3. **CONFIG line 382: the `tile` comment "the squares" is stale.** The board is a night garden, so tile now colours the page and cards in light mode. Change it to `// the paper: page and cards in light mode` (+18 B; pay with cut A's surplus).
4. **Line 4628: the comment says "solved nights a moth", but a solved night shows the disc (`lb-w9`).** Change it to `solved nights a disc` (0 B).
5. **The 1-cell island bed (r3c4 in tutorial 1) looks a little like a selected square at thumbnail size,** because of its frame of paths. It is acceptable, and the kerb makes it read more like a path.
6. **The dotted clash chain runs over the lantern glass** (art-director-emu-clash-390.png, r1c1). It is legible and acceptable.

LENS VERDICT: NO-GO
