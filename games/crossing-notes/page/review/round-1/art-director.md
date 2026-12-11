# Critic report: Crossing Notes (New) — NO-GO (partial: ART DIRECTOR lens only)

**Page:** /home/user/puzzle/games/crossing-notes/page/index.html · **Evidence:** /home/user/puzzle/games/crossing-notes/page/review/round-1/evidence/evidence.json · **Lenses:** ART DIRECTOR only (**this verdict is partial**) · **Date:** 2026-12-11
**Scores (this lens's rows only):** ★ 6/8 · non-★ 3/4 (75%) · craft musts 9/14 (C20 N/A), stretch 2/5 (C21 N/A, C27 OWED) · story: not this lens
**Verdict:** NO-GO — the current word is marked by a pale wash alone (★29, C08), and the 1200×630 card fails the brief's own thumbnail tests (★64).
**Core-side (not counted):**
- Core's red `is-bad` triangle (bottom right, core line 1914) lands on the same corner as the brief's "confirmed" triangle.
- Under forced colours, core's `!important` outline (line 1931) makes the cursor an outline, where the brief wants a Highlight fill.
- Core styles the result title in Archivo 800 condensed (line 2657), and derives a chocolate dark surface. The page can override both (fixes 9 and 10).
- `PZ.feel.solve` caps `cardAt` at 800 ms (a workaround is in place).

**Owed before public release:** C27 needs a frame-time run on a real mid-range phone. The local 4× CPU proxy gave p95 16.8 ms and max 33.4 ms during the solve.

**How I tested.** The shared gather already supplies the real-viewer shots: the matrix ×12, greyscale, forced colours, win, reduced motion and 320 px. None of my extra checks needed the viewer, so I did not open emulator ports 6153/6154. I ran my probes in local Chromium with Playwright against an in-memory copy of the page, so the file on disk was never touched. They covered type and word census, colour and ΔE, a 20 ms solve timeline, the cell-state board, first paint, crops, and patches checked against `PZ.theme.audit`. The scripts are in /tmp/claude-0/s/745098434361/scratchpad/critic-crossing-notes-r1-art-director/ (drv.js plus one probe per check). Every patch below passed `__qa.warnings = []` in both light and dark.

## Top fixes (ranked by player impact)

1. **[3 · ★29, C08] The current word is a pale wash with no shape cue, so it fades out in greyscale and under colour blindness.**
   - **Evidence:**
     - Word wash `#c6ebff` against paper `#fcf4e5`: greyscale ΔE 4.6, protan 5.9, deutan 8.3 (C08 needs ≥15 greyscale and ≥20 under CVD).
     - Dark mode: `#1a4d68` against the sheet `#3c3730` measures 6.3 greyscale.
     - art-director-states-colour.png and art-director-states-grey.png: the word column barely separates from the paper.
     - The brief's "confirmed" triangle (line 97, bottom right, ink-muted) sits in the same corner as core's red wrong-letter triangle.
   - **Fix:**
     - CONFIG `theme.light.mark` (line 426): `"oklch(.92 .05 232)"` → `"oklch(.74 .08 232)"`.
     - CONFIG `theme.dark.mark` (line 427): `"oklch(.40 .07 235)"` → `"oklch(.13 .04 240)"`.
       - The audit pulls mid-L values such as .54 back to `#205d7d`, which sits at only 11.9 greyscale. A deep wash is the one dark value that clears both the audit and C08.
     - Line 89, replace with the rule below. It keeps the cell's rule shadows and adds a 3 px fill-coloured foot to every word cell as the shape cue:
       `.cn-front .pz-cell.is-word{background:var(--pz-mark);box-shadow:1px 0 var(--rl),0 1px var(--rl),1px 1px var(--rl),inset 1px 0 var(--rl),inset 0 1px var(--rl),inset 0 -3px var(--pz-fill)}`
     - Line 97: `.cn-c::before{bottom:1px;left:1px;right:auto;clip-path:polygon(0 0,100% 100%,0 100%)}`. "Confirmed" moves to the bottom-left corner.
   - **Verify:**
     - art-director-states-fixed-r4.png (light colour, light grey, dark colour, dark grey).
     - Measured on the fix: light wash against paper is grey 22.5, deutan 25.5, protan 21.4, tritan 26.2. Dark wash against the sheet is grey 20.8, deutan 21.9, protan 20.2, tritan 20.7.
     - Text on the light wash: letters 7.3:1, clue numbers 3.4:1, wrong-red letters 3.3:1 (these are large bold glyphs).
     - Audit clean in both modes.

2. **[3 · C07] Text under 12 px, and the instruction line under 14 px.**
   - **Evidence:**
     - Line 72 `.cn-pm text{…font:500 11px…}`: the "WK 1" postmark, on every frame.
     - Line 116 `.cn-dock .pz-cap{…font-size:13px…}`: the tip and hint caption ("Tap a square twice to switch across and down.", page/shots/22-desktop-play.png).
   - **Fix:**
     - Line 72: `11px` → `12px`.
     - Line 116: `font-size:13px` → `font-size:14px`.
   - **Verify:**
     - With the 14 px caption, the tip and every hint caption still fit on one line at 360 (checked).
     - `text.page.full` (66 chars) is cut by an ellipsis at both 13 and 14 px. Shorten it to ≤52 characters (copy; the story lens owns the wording).

3. **[5 · ★64, brief §3.4 card + §3.18 test 6, design-language §7] The gallery card's composition breaks its own tests.** It holds 60 words against ≤45, the 1:1 crop cuts text at both edges, the hook orphans "missing.", and "Open a gift" appears twice.
   - **Evidence:**
     - art-director-card-1200x630.png and art-director-crop1x1-before.png: the crop (x 285–915) cuts "on" on the left and "Prog" plus the button edges on the right.
     - The hook is capped at `max-width:26ch` (line 70), so it wraps at every width.
     - At 390×844, 56 words are in view (brief: ≤25), because "How it works" sits above the fold (evidence/shots/matrix-owner-light-390.png).
   - **Answer to "which words go":** the band's duplicate "Open a gift" (3 words; the right column already has one), and 12 of the 23 `howItWorks` words.
   - **Fix:**
     - Add after line 70: `.pz-hook{text-wrap:balance}@media (min-width:600px){.pz-hook{max-width:44ch}}`
     - Add inside the ≥1180 block (lines 149–155): `.cn-poster .pz-shell{grid-template-columns:260px minmax(0,1fr) 260px}.cn-poster .cn-op{display:none}.cn-poster .pz-hook{font-size:20px;line-height:26px}`
     - Add to the ≤1179 block (line 130): `.cn-poster .cn-how{display:none}`. The brief's 390 frame has no How it works, and §7 says How to play arrives with the first tap.
     - CONFIG `text.howItWorks` (line 317) → `"Your words on the front. Your note shows through when solved."` (11 words; the story lens may reword within 11).
   - **Verify:**
     - art-director-crop1x1-after.png and art-director-crop1x1-after-dark.png: kicker, full title, a one-line 20 px hook, the postmark and the whole sheet, with nothing cut at an edge.
     - Word census: 1200×630 goes from 60 → 45. At 390 it goes 56 → 30, of which 7 are core's "Progress is saved on this device only."
     - art-director-poster-390-fixed.png.

4. **[5 · ★64, C24, C33] At gallery size the airmail idea disappears, and the card reads cream + serif + charcoal.**
   - **Evidence:**
     - At 400 px wide, the red and blue stripe is about 2 px and covers under 1% of the card. The light sheet against the ground measures 1.01:1 (ΔE .008). The dark sheet against the band measures 1.35:1. See the top row of art-director-thumb-400-before-after.png.
     - The board carries no colour at all. The only colour on the card is the top strip.
   - **Fix:** print the aerogramme edge on the sheet itself (poster and back). Add after line 60:
     `.cn-poster .cn-sheet::before,.cn-back::before{content:"";position:absolute;inset:0;z-index:4;pointer-events:none;border:5px solid;border-image:var(--cn-edge) 5;border-radius:3px}`
     and inside the forced-colours block (line 204): `.cn-poster .cn-sheet::before,.cn-back::before{display:none}`.
     - This overrides §3.2's "no board frame". The edge is printed on the paper, as on a real aerogramme, and it does not frame the grid. It needs owner sign-off.
     - The 6 px `.cn-env` envelope (line 174) already uses this edge, so it is the world's own motif.
   - **Verify:**
     - Bottom row of art-director-thumb-400-before-after.png: the sheet now separates in both modes at 400 px, and the airmail colour is on the board.
     - art-director-back-card-390-fixed.png shows the same edge on the back.

5. **[5 · C01] In dark mode the first paint is a white page reading "Loading…" in Times.**
   - **Evidence:**
     - Line 50 `#pz-app:empty::before{content:"Loading…";display:block;padding:2rem;text-align:center}`.
     - At 4× CPU, first paint lands at 108 ms and the poster is ready at 436 ms: about 330 ms of white before a near-black page. At 1× it is about 100 ms.
     - Left half of art-director-prepaint-dark-before-after.png.
     - "Loading…" is also a user-facing string that is not in `CONFIG.text`.
   - **Fix:** replace line 50 with:
     `html:not([data-ready]){background:#faf5eb}@media (prefers-color-scheme:dark){html:not([data-ready]){background:#0f0e0d}}#pz-app:empty::before{content:"";display:block;height:clamp(188px,30svh,268px);background:#25211e}`
     These are the derived ground and band tokens. The placeholder has the band's height, so the poster lands without a jump.
   - **Verify:** right half of the same shot: before ready, the frame shows the band (37,33,30) above the ground (15,14,13), with no white and no text.

6. **[6 · C32, brief §3.9, risk 3] The signature moment has a glitch at its peak.**
   - **Evidence:**
     - The `expose` keyframes animate `transform` to `none`, which replaces the `.cn-thru` mirror (`transform:scaleX(-1)`, line 83).
     - So from t+200 to t+523 ms the note shows through reading *forwards*, then snaps into mirror at about 600 ms (art-director-solve-420ms-unmirrored.png against art-director-solve-600ms-snapped.png; the same happens in dark, art-director-solve-420ms-dark.png).
     - The navy cursor square stays lit in the middle of the glowing paper.
     - On the back, the note's first line runs into the 52 px postmark at 390 (art-director-back-card-390.png).
   - **Fix:**
     - Line 83: `transform:scaleX(-1)` → `scale:-1 1`. The individual property composes with the animated transform.
     - Add after line 93: `.cn-done .cn-front .pz-cell.is-current,.cn-front[inert] .pz-cell.is-current{background:none;color:var(--pz-ink)}.cn-done .cn-front .is-current .cn-n,.cn-front[inert] .is-current .cn-n{color:var(--pz-ink-muted)}`
     - Line 102 `.cn-back h2{position:relative;margin:4px 60px 12px 0;…}` → add `min-height:46px` and set the bottom margin to `8px`.
   - **Verify:**
     - Sample `getComputedStyle(.cn-thru)` every 20 ms through the solve: it stays mirrored from first opacity to the end.
     - art-director-solve-420ms-fixed.png: mirrored note, no cursor.
     - The back still ends at `transform:none` with 0 running animations.

7. **[6 · C28, brief §3.10] The result card collides with the page.**
   - **Evidence:**
     - At 390, "Solved. Hold it to the light." is sliced by the card's top edge (art-director-back-card-390.png, y≈392).
     - At 1400, the card sits 8 px left of the right column, so the column's "s" and a button edge peek out (page/shots/23-desktop-card.png).
     - At 390×640, the Time and Help values scroll under the sticky action row (page/shots/12-result-card-390.png).
   - **Fix:**
     - After line 117: `body:has(.pz-dlg[data-pz-dialog=win][open]) .cn-dock .pz-cap{visibility:hidden}`. The live region has already spoken.
     - In the ≥1180 block, line 154: `.pz-dlg[data-pz-dialog=win]{width:300px;margin-right:max(8px,50vw - 612px)}`.
     - For ≤699 px tall: put the stats on one row (`.pz-dlg[data-pz-dialog=win] .pz-stats{display:flex;gap:20px}`) or let the card take `--cn-room:60svh`. I have not verified this one; check it on the 360×640 frame.
   - **Verify:**
     - art-director-back-card-390-fixed.png: no sliced line.
     - art-director-desktop-card-fixed.png: nothing peeks.
     - At 360×640, the values are visible above the actions.

8. **[6 · brief graft 2, §3.5] The chevron progress meter cannot be seen in play.**
   - **Evidence:** the 4 px meter (line 138) is drawn on top of the 6 px decorative chevron strip (line 60). At 16/33 the top edge still reads as a full-width strip, with moiré (art-director-meter-before.png).
   - **Fix:** in the ≤1179 block (lines 130–146), add `.cn-bar .pz-art::before{display:none}`. The poster keeps its strip; in play, the strip becomes the meter.
   - **Verify:** art-director-meter-after.png shows chevrons across about 48% of the bar at 16/33, then the `#fff2` track. The bar reaches 100% at the solve.

9. **[6 · C25] Type discipline: about 12 sizes, and the result title is not in the display face.**
   - **Evidence:**
     - Census of computed sizes: poster 11/12/14/15/16/17/64; play 12/13/15/16/17; card 11/12/13/13.3/16/17/22/24.
     - The card title is core's Archivo 800 condensed 24 px (core 2657), not Plex Mono 600.
     - The card kicker is Archivo 700, while the band kicker is Plex Mono 500.
     - Plex 600 caps also appears on the maker's word field (line 188).
   - **Fix:**
     - After line 166:
       `.pz-dlg[data-pz-dialog=win] h2{font:600 22px/1.15 var(--cn-m);font-stretch:100%;letter-spacing:.03em;text-transform:uppercase}.pz-dlg .pz-kick{font:500 12px/1.4 var(--cn-m);letter-spacing:.14em}`
     - Then collapse to one scale: 12 (kicker, labels, postmark), 14 (caption, read-out line 137, share preview line 167, any 13/13.3), 16 (UI, hook on phone, clue text line 120 and bar title line 135, up from 15), 17 (voice: notes, how, clues), 22 (stats, result title), and the fluid title 36–64.
     - Line 188: `font:600 18px` → `font:500 18px`.
   - **Verify:**
     - art-director-desktop-card-fixed.png shows "THE MORNING BOAT" in Plex Mono.
     - Re-run the size census: ≤6 distinct sizes outside the board glyphs.
     - Check the longest clue at 360 for wrap.

10. **[6 · C24] The palette is not tokenised, and the dark surface drifts into Lantern Beds' umber.**
    - **Evidence:**
      - Lines 51–53 hold chromatic hex values: `--cn-r:#bd423a`, `--cn-b:#264a8e`, `--cn-lit:#fdfaf1`, `#f4efe6` (twice), and dark `--cn-lit:#c6bda8`.
      - The derived dark card surface is chocolate `#231a12` (oklch .226 .021 63). That is ΔE .03 from Lantern Beds' umber band (.23 .05 48), visible in art-director-back-card-390-dark.png.
    - **Fix:**
      - `--cn-r:oklch(.55 .16 27)`, `--cn-b:oklch(.42 .12 262)`, `--cn-lit:oklch(.985 .012 92)`, `#f4efe6` → `oklch(.954 .013 82)`, dark `--cn-lit:oklch(.80 .031 88)`.
      - CONFIG `theme.dark` (line 427): add `surface: "oklch(.23 .008 62)"`. This is the band's own charcoal; it computes to `#201c19`.
    - **Verify:**
      - No chromatic hex left in `<style>`.
      - Audit clean (checked).
      - The dark card reads charcoal, not brown.

11. **[6 · brief §3.4] The desktop chrome departs from the brief.**
    - **Evidence:**
      - At ≥1180 the on-screen QWERTY shows on a fine pointer; the brief says none (page/shots/22-desktop-play.png).
      - The band runs full-bleed, but its chevron strip stops 80 px short of each edge at 1400 (same shot).
    - **Fix:**
      - Add `@media (min-width:1180px) and (pointer:fine){.cn-kb .pz-keys{display:none}}`.
      - After line 60: `.pz-art{overflow:visible}.pz-art::before{left:-100vmax;right:-100vmax}`. The band's own `clip-path:inset(0 -100vmax)` still clips it.
    - **Verify:** art-director-desktop-card-fixed.png has an edge-to-edge strip, and typing on a physical keyboard still fills cells.

12. **[8 · 65] No date on screen.**
    - **Evidence:** the kicker is "MERRIN REACH · WEEK 1" (CONFIG line 328), and `rules.firstWeek` is "2026-12-14". The week number and the @puzzle credit are shown, but no date appears anywhere. The code rebuild passes (engine selfTest).
    - **Fix:**
      - CONFIG `text.kicker` → `"Merrin Reach · Week {n} · {date}"`.
      - At line 3314, pass `date`: the Monday of week `a` (`rules.firstWeek` + 7·(a−1) days through `R.daily`), formatted `toLocaleDateString(undefined,{day:'numeric',month:'short'})`.
      - Add `date` to the kicker's placeholder spec in the validator (line 3220).
      - Add the date to the share text too.
    - **Verify:** the kicker reads "MERRIN REACH · WEEK 1 · 14 DEC" on one line at 360, and the 1:1 crop still holds it.

## What a stranger sees (ART DIRECTOR)

At 390 a stranger sees a calm, well-made poster: a warm charcoal band, a mono-caps title, an airmail stripe, and a cream sheet with a fold crease that really does read as a folded letter. At gallery size (1200×630 viewed at 400 px) the idea evaporates. The airmail colour shrinks to a 2 px line, the cream sheet sits on cream at 1.01:1, the hook shrinks to a 5 px orphan, and the 1:1 crop cuts text, so it lands in the cream + serif + charcoal neighbourhood of the machine-default looks. The signature turn is the right beat, built on core light events and ending flat at `transform:none` with no 3D leaf, but for 320 ms the show-through reads forwards and then snaps into mirror, with a navy cursor square sitting in the middle of the lit paper. **Name that game:** from the 390 poster, none. The play screen's clue bar over a QWERTY keyboard with a pale-blue word wash is the generic crossword-app convention, not one game's trade dress. The sheet, crease and airmail edge keep it clear of Lantern Beds (umber band, violet glow, moths) and Marrowby (bottle green, lamps).

## Quality bar (this lens's rows)

| # | ★ | Lens | Status | Evidence |
|---|---|---|---|---|
| 12 | ★ | A | PASS | 9×10 freeform criss-cross on a folded sheet, not a trap look; distance vs Lantern Beds and Marrowby briefs holds on band, glow, material, light event and title face |
| 29 | ★ | A | FAIL | Word state is a wash only; greyscale ΔE 4.6/6.3 vs paper (art-director-states-grey.png); fix 1 |
| 30 | ★ | A | PASS | gather: no `PZ.theme` audit warning in light or dark; bg #faf5eb vs #0f0e0d |
| 31 |  | A | PASS | Own RM run: 0 animations, transforms none, back painted mirrored (art-director-reduced-200ms.png); gather's WARN is its own step-3 timeout |
| 32 |  | A | PASS | Hatched blocks, word ring, dashed wrong, CanvasText triangles (art-director-states-forced.png); cursor outline is core's (nit) |
| 35 | ★ | A | PASS | gather: board fully in view at 360/390 in owner and anon frames |
| 36 |  | A | PASS | gather: 320 px, no horizontal scroll, zoom allowed |
| 37 | ★ | A | PASS | gather: no untagged target under 44 px; `.cn-pill` 44 px (line 62) |
| 62 | ★ | A | PASS | `<title>` "Crossing Notes", 2 words, matches CONFIG |
| 63 | ★ | A | PASS | claude:search 373 chars, 4 sentences; read: accurate, no private facts |
| 64 | ★ | A | FAIL | 1200×630: 60 words (≤45), 1:1 crop cuts text, hook orphan; 390: 56 words (≤25); dark sheet 1.35:1 vs band; fixes 3–4 |
| 65 |  | A | FAIL | Week number and @puzzle credit shown, no date; code rebuild passes (engine selfTest); fix 12 |

## Premium craft (this lens's rows)

| # | Level | Status | Evidence |
|---|---|---|---|
| C01 | must | FAIL | White "Loading…" frame in dark, ≈330 ms at 4× CPU (line 50; art-director-prepaint-dark-before-after.png) |
| C04 | must | PASS | gather: no h-scroll 320–1240, targets ≥44, zoom allowed |
| C05 | must | PASS | Sheet 92% of width at 390 first frame, 96% in play; largest object at 1240 |
| C06 | must | PASS | One overlay at a time; chrome is band charcoal (C .008) and paper neutrals |
| C07 | must | FAIL | Postmark text 11 px (line 72); instruction caption 13 px (line 116) |
| C08 | must | FAIL | Wash vs paper: grey 4.6, CVD 5.9–9.1 (light); grey 6.3, CVD 9.2–10.5 (dark); no shape cue |
| C09 | must | PASS | Probes typed every letter by physical keyboard through to the solve; 3 px dark ring on Share against glow and white (page/shots/23-desktop-card.png); full keyboard walk is the playtester's |
| C10 | must | PASS | Under reduce: no transform travel, end state painted, same information |
| C12 | must | PASS | Page durations 140/160/200/260/380 plus core tokens; nothing frequent >400 ms (direction card's MOTION line is stale) |
| C20 | must | N/A | No audio (brief: no sound) |
| C21 | stretch | N/A | No music |
| C22 | stretch | FAIL | One material (airmail paper) in look, but no named release ζ and no sound |
| C23 | must | PASS | One window light behind the sheet; lit dark paper keeps letters 4.84:1 and numbers 3.17:1 at peak |
| C24 | must | FAIL | Hex art colours (lines 51–53); chocolate dark surface ΔE .03 from Lantern Beds' umber; reads default at gallery size |
| C25 | must | FAIL | ≈12 sizes; result title in core Archivo 800, not Plex Mono; Plex 600 on the maker field |
| C26 | must | PASS | gather 46: 0 rAF in 5 s idle; 0 animations after the solve |
| C27 | stretch | OWED | 4× CPU proxy p95 16.8 ms, max 33.4 ms; needs a real mid-range phone |
| C28 | stretch | PASS | Front douses as back ignites (160/260 ms overlap), card rises 160 ms; no hard cuts |
| C30 | stretch | PASS | `prefers-contrast: more` keeps every state distinct in light and dark; marks survive forced colours |
| C32 | stretch | FAIL | The turn is the right beat, but the show-through un-mirrors for 320 ms and the cursor stays lit (fix 6) |
| C33 | must | PASS | Name that game from the 390 shot: none; nearest is the generic crossword-app play layout |

**This lens's counts:** 20 PASS · 10 FAIL · 1 OWED · 2 N/A.

## Further nits

- Direction card lines 46–47 are stale. MOTION says 80/140/300 ms; the code uses 140–380. PALETTE says glow C .11; core clamps it to .071 (`#a8e1ff`), pale enough to brush the "pale blue + timid blue" default.
- Dark poster: the "Make a gift" button fill is 1.21:1 against the ground, so only its label shows (evidence/shots/matrix-owner-dark-390.png).
- The crossing-clue line `.cn-x2` (line 107) never appears at 390×844, even with 165 px spare below the sheet.
- The desktop card kicker orphans "BACK" (page/shots/23-desktop-card.png). Balance it or drop "· The back".
- Desktop back: the note fills only the top third of the sheet. Clue 8 stays highlighted in the list after the solve (art-director-desktop-card-fixed.png).
- Forced colours: the cursor is a Highlight outline, not a fill (core 1931). The poster shows the cursor outline before the first tap, a known gap in BUILD-NOTES.
- The airmail red (h 27.3) has the same hue as `bad` (h 27.0). This is acceptable while the stripe never touches a cell.
- **Band distance needs an owner call.** The band is ΔEOK .054 from Harbour lights (listed in design-language §3) and .047 from Lantern Beds, against a rule of ≥.06. Lightening it to oklch(.32 .014 78) clears every listed band by ≥.064, but the dark sheet (L .34) then vanishes into the band (art-director-thumb-400-band-trial.png). Settle it with the brief's author.
- The light-mode result curve is a solid charcoal slab (band fill, core 2698), the heaviest object on the card. Consider a stroke-only curve.
- The emulator ports were not used (see "How I tested").

LENS VERDICT: NO-GO
