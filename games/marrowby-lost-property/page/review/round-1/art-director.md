# Critic report: Marrowby Lost Property (New) — NO-GO (partial: ART DIRECTOR lens only; the verdict is partial)

**Page:** /home/user/puzzle/games/marrowby-lost-property/page/index.html (source: page/src/game.css, page/src/game.js) · **Evidence:** /home/user/puzzle/games/marrowby-lost-property/page/review/round-1/evidence/evidence.json, plus my own emulator runs on ports 6163,6164 (steps files and reports in /tmp/claude-0/s/745098434361/scratchpad/critic-marrowby-lost-property-r1-art-director/: ad-steps.js to ad-steps5.js, report1.json, report2.json) · **Lenses:** ART DIRECTOR (§3.2) · **Date:** 2026-12-11
**Scores (this lens's rows only):** ★ 7/8 · non-★ 4/4 · craft musts 9/14 (C20 N/A), stretch 2/5 (C21 N/A, C27 owed) · story: not in this lens
**Verdict:** NO-GO (partial). Five craft musts fail: C05, C07, C09, C23 and C25. ★62 also fails because the genre subtitle never reaches the page header. Each fix is small; the largest is about 250 B of CSS.
**Core-side (not counted):** none. Two tooling notes for ★35: the harness measures `.pz-stage` ahead of any grid, and neither core nor the template records `__qa.resizes` (see the ★35 ruling).
**Owed before public release (this lens):** C27 (p95 frame time on a real mid-range phone); the human half of C33 ("name that game" shown to one person); a look at the gallery's real 1200×630 screenshot once it exists.

## Top fixes (by player impact)

1. **[3 · C09 (★26 nearby)] In light mode, the Logbook/Hooks tabs show no focus ring when focused from the keyboard, and the selected-tab mark also disappears.** Evidence: `art-director-tab-focus-light.png`. Pressing Tab from Contents lands on "Logbook" (`:focus-visible` true). The computed outline is `3px solid rgb(7, 66, 49)` on a `.top` background of `rgb(7, 66, 49)`, a 1:1 contrast. The −3 px inset outline also covers the 3 px glow underline. The light `--pz-focus` token is the band colour. Code: `src/game.css:28` (index.html:52) `.tab:focus-visible,.ln:focus-visible{outline:3px solid var(--pz-focus);outline-offset:-3px}`. Fix: split the rule into `.ln:focus-visible{outline:3px solid var(--pz-focus);outline-offset:-3px}.tab:focus-visible{outline:3px solid var(--pz-glow);outline-offset:-3px}`. Glow on band is 8.9:1 in light and 9.3:1 in dark. Verify: in light and dark, Tab to each tab; the ring is visible and the computed outline-color is `rgb(194, 236, 226)`.

2. **[3 · C07, C25] Instructions are set at 13 px, and the page uses 11 type sizes against the brief's 6.** Evidence: a type census at 390×844 finds `13px Archivo 400: "One tap strikes a hook o…"` (the teach line). The hint status "1 of your marks disagrees with the logbook." and the window message are also 13 px (`art-director-states-light.png`). Sizes in use across the first frame, Contents and the result card are 12, 13, 14, 15, 16, 17, 20, 22, 24 and 30 px plus the title. The 14/15/17/22/24 px sizes come from core defaults: `.pz-foot`/`.pz-toc small` 14, `.pz-mark` 15, `.pz-toc button` 17, `.pz-stats dd` 22, `.pz-dlg h2` 24. The page can override all of them. Fix, in `src/game.css`:
   - (a) change every `13px` to `14px`: lines 9, 33, 35, 50, 51, 53, 61, 64 and 67, including `.chip`;
   - (b) on line 50, set `.pz-tools .pz-cap{…min-height:55px;…}` and `.pz-cap p{-webkit-line-clamp:4}`;
   - (c) add `.pz-mark,.pz-toc button{font-size:16px}.pz-dlg h2:not(.k),.pz-stats dd{font-size:20px}.pz-dlg[data-pz-dialog=win] h2{font:600 30px/1.1 var(--v)}`.

   This leaves six sizes (12, 14, 16, 20, 30 and the title). The result title then uses the nameboard's display face, as the brief asks. I tested (a) and (b) at 360×640 as anon with a wrong full hook. At 13 px, "Nobody comes to the window yet. Look at that hook again. Crossings-out are allowed. Mine has plenty." fills exactly 3 lines. At 14 px with a 3-line clamp it clips (scrollHeight 75 against 56). With the 4-line clamp it shows whole, and the footer top moves from 484 to 460 while line 1's cells (bottom 428) stay clear. Verify: rerun `ad-steps4.js`/`ad-steps5.js` and the census in `ad-steps2.js`; distinct sizes = 6 and caption `clamped:false`.

3. **[5 · ★62] The plain genre subtitle never appears on screen.** A stranger is never told this is a deduction puzzle. Evidence: `CONFIG.text.subtitle` ("a deduction story in one night shift", index.html:68) is not passed to `shell.init` (`src/game.js:22`). `src/game.js:132` then overwrites `.pz-sub` with "Night shift 1 · The seed tray". meta-check passes only because it reads CONFIG, not the screen. Fix: change index.html:68 to `subtitle: "A deduction puzzle",`. In `src/game.js:132`, change the kicker from `night(e)` to `T.subtitle + ' · ' + fmt(T.share.shift, { n: no(e) })`, giving "A DEDUCTION PUZZLE · SHIFT 1" (28 characters; the current kicker is 29, so it still fits at 360). "The seed tray" stays as the start card's title and in Contents. Verify: the 390×844 and 1240 first frames show the genre in the kicker; meta-check's header subtitle reads "A deduction puzzle".

4. **[5 · C05, C01, ★64] At 1240 and on the 1200×630 gallery card, the page is a 366 px phone column on an empty field, and the lamps shrink to dots.** Evidence: `evidence/shots/matrix-anon-light-1240.png`, `page/shots/card-1200x630-light.png` and `-dark.png`. The 10-cell block (366×122) is no bigger than the nameplate (471×91) and smaller than the canopy slab (430×132). The play column is 30% of the width. Undo/Hint float alone at x 973–1193. At a ~400 px card the 14×16 px lamps, the signature, are about 5 px. Cause: the bespoke 1240 columns were cut (BUILD-NOTES cut 1), and `src/game.css:11` caps everything at `var(--lab) + 5×55px`, while core's stage column allows 608 px. Cheapest fix (about 110 B; the builder's own byte levers cover it): replace the start of `src/game.css:72` with `@container pz (min-width:1180px){.mb{--lab:112px}.cn,.pg,.tabs{max-width:calc(var(--lab) + var(--n)*66px + 7px)}.cn,.sky{height:100px}.lmp{width:18px;height:21px}.top{max-width:calc(var(--lab) + var(--n)*66px + 39px);…`, keeping the rest of that rule. The column becomes 449 px with 63 px cells. Verify: in a Playwright file:// shot at 1200×630, both rows of line 1 end above y 630. The 1:1 crop (x 285–915) holds the nameboard, the lamps, the tags and both rows with clean edges. The lamps measure 18 px or more. (If bytes allow, the real fix is the brief's §3.4 layout: Hooks board under the canopy, logbook beside it.)

5. **[6 · C23, C32] The morning sky washes out the one lamp that stays on, which is the payoff of the signature moment.** Evidence: `page/shots/solve-1200ms.png` and `art-director-morning-zoom.png`. Pixel samples put the kept bulb `#f8e9c5` against the sky beside it (`#9db8a1`/`#88b7aa`) at 1.8:1, against 8–10:1 for the same bulb on the night band in the first frame. Cause: the sky is pure glow at the top, exactly where the bulbs hang. Code: `src/game.css:15` `.sky{…background:linear-gradient(var(--pz-glow),var(--pz-band) 90%)…}`. Fix: on line 15, change it to `linear-gradient(color-mix(in oklab,var(--pz-glow) 50%,var(--pz-band)),var(--pz-band) 90%)` for a first-light sky. On `src/game.css:20`, give `.lmp,.ml i` the background `var(--nk)` (opaque) instead of `color-mix(in oklab,var(--nk) 70%,#0000)`. Computed result: kept bulb against the sky about 3.2:1, out lamps against the sky about 4.5:1, with no change in high contrast or forced colours. Verify: sample bulb and sky pixels in the solve shots at 500 and 1200 ms; the kept lamp should be 3:1 or more.

6. **[6 · C2 result card] The light curve is an empty dark slab.** Evidence: `art-director-result-1240.png` and `art-director-curve-zoom.png`. The 311×66 band-coloured box holds a near-flat line along its bottom, and on phones a bare green bar shows. `curve()` (`src/game.js:249–253`) divides marks by all 75 cells, so a clean solve ends near 0.2. Fix: end `curve()` with `const top = Math.max(...c) || 1; return c.map((v) => v / top);`. This also makes the share bars end at █, as in the brief's §3.10 sample. Verify: after a solve, the curve rises to the top right of its box and the share's second line ends in █.

7. **[6 · world distinctness, C08 note] In dark mode the open-line well is umber.** It reads as a brown slab under the green canopy. Evidence: `art-director-states-dark.png`. Dark `--pz-well` is `#221d0f` (oklch .232 .026 91), ΔEOK .034 from Lantern Beds' night-umber band `#2f1506`, which the brief tells Marrowby to avoid. Fix: in CONFIG.theme (index.html:164), add `dark: { well: "oklch(.24 .025 165)" }` (`#14231c`). It keeps today's separation from the ground (ΔE .074) and moves ΔE from Lantern Beds' band to .064. Verify: `__qa.warnings` stays empty; the dark first frame reads green-black, not brown.

8. **[8 · ★35 tooling] Make the board machine-readable.** Evidence: the harness picks the first match of `[role=grid],[data-pz-board],.pz-stage` in document order. Here that is always `main.pz-stage` (827–833 px tall), the ancestor of every grid. Fix (page): in `openLine()` (`src/game.js:79–81`), add `rw.setAttribute('data-pz-board', '')`. Fix (skill, for the lead): query `[data-pz-board]`, then `[role=grid]`, then `.pz-stage`, in that order. Verify: emu-qa reports "board in view" at 360/390.

**Further nits (brief):**
- Tag text at 12 px condensed truncates "violin c…" at 390 and 360. Owners such as "Mrs Lindqvist" will truncate too (`art-director-first-360x640-anon.png`; `page/shots/solve-500ms.png`).
- After Skip story, the "Turn back on" chip wraps to 3 lines inside the footer at 390 (`art-director-solved-390-top.png`).
- Contents shows "Casebook 2026-W50", which reads like a code, and the Shifts list carries no lamp marks: the cut "lamp glyphs" (`art-director-contents.png`).
- In forced colours, a ringed (inverted) cell at the grid's corner merges into the grid's CanvasText frame (`art-director-states-forced-light.png`).
- `claude:search` says little about the look. Add "under a bottle-green canopy of lamps".
- design-language.md §3 should get Marrowby's real row: band `#074231`, tile `#f9f6ed`, fill `#176a4e`, glow `#c2ece2`.

## What a stranger sees (ART DIRECTOR)

**The 390 first frame.** At 390 the frame is a railway halt at night: a bottle-green band and a cream enamel "Marrowby" nameboard in Newsreader. Below it hang five warm pendant lamps over five blank numbered tags. Then comes a ruled logbook whose first line is already open on two rows of 1–5 keys. The first move is obvious ("…so hook 1" sits over "umbrella 1 2 3 4 5"), and the struck "~~last~~ shift" is a lovely ledger touch.

**Name that game.** Nothing; no trap shape appears. The nearest neighbours are the who/what/where logic-grid mystery genre, by mechanic only, and heritage railway signage, by look. Neither is a game's trade dress.

**Machine-default look.** It is not the machine-default look. Green, cream and serif is heritage, not P31's cream + serif + rust, and the nameboard and lamps make it Marrowby's own. It is distinct from Crossing Notes (charcoal and airmail stripes, mono caps) and Lantern Beds (umber and violet), except for item 7.

**Where it falls short.**
- The world lives only in the top 220 px. Below the canopy it is the house default of cream paper, hairlines and rounded keycaps, because the valance, cottage, brass hooks and perforations were cut.
- At 1240 and on the gallery card the page reads thin, not premium (item 4).
- The lamps do read as lamps: pendant shades on brass cords (`art-director-morning-zoom.png`). They stay steady in play: `draw()` never touches `.hl` (game.js:64–72), and my marks left all five lit (`art-director-states-light.png`).
- The douse is well choreographed but small (an 88 px strip of 14×16 px lamps). Its payoff lamp washes out (item 5), and the result curve under it is empty (item 6).
- Dark mode is re-solved, not inverted: the dark band and cream plate are kept, and rings turn light green with dark digits. Forced colours, light and dark, keep every state, with lit lamps filled and out lamps outlined.
- Core's "Copy result" is the honest label for what the button does; I accept it over "Share".

### ★35 ruling (asked for): PASS, the auto FAIL overturned

**Why the auto check failed.** The harness measures `main.pz-stage`, which by design holds the canopy and all eight logbook lines (827–833 px). It can never fit a phone frame. The check asks whether the board a player acts on, and the live goal line, are in view.

**What I measured.** The emulator ran the real viewer, ≥1 s after ready, and I re-measured after each resize:

| Frame | Cells (10, open line) | Footer top | Notes |
|---|---|---|---|
| 360×640 owner, 592 px frame | 336–428 px, 44.6 px each | 525 | |
| 360×640 anon, 551 px frame | 336–428 px | 484 | |
| 390×844 owner, 796 px frame | 417–514 px | 729 | lines 1–4 whole |
| 390×844 anon, 755 px frame | 417–514 px | 688 | |
| 360×800 owner / anon | 414–506 px | | |

- On each resize the density switched min → full/compact → compact, and the cells stayed above the footer every time.
- The live goal readout, "0 of five home" (12 px, 11:1 on the band), is in view in every frame.
- The five blank tags under the lamps show the shape of the goal.

**Caveats.**
- The full 75-cell Hooks board cannot fit a 640 px phone at 44 px cells, and the brief puts lines 4–8 below the fold on purpose.
- At 360×640 core's min density drops the kicker and the hook, so a small-phone stranger gets no sentence about what to do. The template has the same gap.
- Even where the hook shows, it is story ("Five lost things… One has no name."), not a goal. Item 3 closes the genre half of this.

**Overall.** A stranger's first frame shows the board well enough to make the first move. It does not show well enough what kind of puzzle this is.

## Quality bar (this lens's rows)
| # | ★ | Lens | Status | Evidence |
|---|---|---|---|---|
| 12 | ★ | A | PASS | No look trap (well, letter grid, 4×4 bands, beige tiles, cube, 15×15, bevel, honeycomb, dice, tier board); "name that game": none |
| 29 | ★ | A | PASS | `art-director-states-greyscale.png`, `-dark-greyscale.png`: blank, slash, disk, dashed+underline all separate; High contrast in Settings (game.js:23) |
| 30 | ★ | A | PASS | `__qa.warnings` [] in light and dark (matrix and my 4 runs); body bg #f9f6ed vs #07110d |
| 31 |  | A | PASS | Core reduce: `--pz-dur:0`, `animation:none!important` (index.html:1334, 2368); `still()` path game.js:226; Motion setting; no flashes |
| 32 |  | A | PASS | `art-director-states-forced-light.png`/`-dark.png`: every state reads; lamps filled lit / outlined out (`page/shots/forced-colors-solved-dark.png`) |
| 35 | ★ | A | PASS | Auto FAIL overturned: the open line's 10 cells sit above the footer in 592/551/796/755 frames (see ruling); it measured `main.pz-stage` |
| 36 |  | A | PASS | w320 anon: hScroll false; viewport allows pinch zoom |
| 37 | ★ | A | PASS | emu: 0 untagged targets under 44 px at 360/390/1240; cells 44.6 (360) / 47.4 (390) px |
| 62 | ★ | A | FAIL | Title OK (3 words, coined); genre subtitle never in header: game.js:132 overwrites `.pz-sub`, game.js:22 passes no subtitle |
| 63 | ★ | A | PASS | 452 chars, 3 sentences, generic genre, no private facts; "how it looks" is thin (nit) |
| 64 | ★ | A | PASS | Matrix load shots light+dark 360/390/1240: title, open line + 10 cells, hook, rail; no spinner or dialog |
| 65 |  | A | PASS | "Night shift 1" kicker, casebook week in Contents, credit in colophon; no codes to rebuild (story game) |

## Premium craft (this lens's rows)
| # | Level | Status | Evidence |
|---|---|---|---|
| C01 | must | PASS | First frame at 390 and 1240 has board + title; ready 324–612 ms; no spinner (matrix shots) |
| C04 | must | PASS | No h-scroll at 360/390/1240; cells ≥44.6 px; viewport zoomable |
| C05 | must | FAIL | 390: rows 358/390 = 92% ✓; 1240: 10-cell block 366×122 ≤ nameplate 471×91, < canopy 430×132; column = 30% of width |
| C06 | must | PASS | One sheet at a time (hint, story, result); chrome neutral; band is the world's tint |
| C07 | must | FAIL | Teach line, hint status and window message are instructions at 13 px (census; game.css:50–51) |
| C08 | must | PASS | Shape per state (slash, disk, dashed+underline, outline); ring vs blank ΔE 51.5/49.2 (grey 52/48); struck well only 7.3/2.7, so the slash carries it |
| C09 | must | FAIL | Tab focus ring rgb(7,66,49) on rgb(7,66,49) in light; it hides the selected underline (`art-director-tab-focus-light.png`) |
| C10 | must | PASS | Reduce: no transforms, `still()` solve, card fade ≤150 ms (index.html:1334/2368; BUILD-NOTES Tour C) |
| C12 | must | PASS | Page motion: one solve sequence (110/300/700/260/240/200 ms) + sign clip (3×dur); frequent actions instant |
| C20 | must | N/A | No sound shipped (BUILD-NOTES deviation 4) |
| C21 | stretch | N/A | No music |
| C22 | stretch | FAIL | Paper, enamel and lamps agree in look only; no named release spring or sound |
| C23 | must | FAIL | Kept lamp at morning 1.8:1 against the sky (f8e9c5 on 9db8a1, solve-1200ms.png) vs 8–10:1 at night |
| C24 | must | PASS | Five OKLCH inputs + five OKLCH art vars (game.css:5); about 6 hue families; no P31 default |
| C25 | must | FAIL | 11 sizes (12/13/14/15/16/17/20/22/24/30/title) by census; brief allows 6; display face only on nameboard ✓ |
| C26 | must | PASS | 0 rAF in 5 s idle (gather #46); 0 animations after result (BUILD-NOTES) |
| C27 | stretch | OWED | p95 frame time on a mid-range phone not measured |
| C28 | stretch | FAIL | Logbook/Hooks switch is a hard cut (`.pg:not(.on){display:none}`, game.css:29) |
| C30 | stretch | PASS | High contrast (Settings and `prefers-contrast`); sky hidden in contrast (game.css:68); marks survive forced colours |
| C32 | stretch | PASS | "Last Lamp": lamps out in arrival order, one stays on (game.js:208–213); world-specific; weak payoff (C23) |
| C33 | must | PASS | 390 shot names no game; distance test differs on board, palette, pieces, feedback and chrome |

LENS VERDICT: NO-GO
