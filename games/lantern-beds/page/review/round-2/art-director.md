# Critic report: Lantern Beds (New) — NO-GO (partial: ART DIRECTOR lens only)

**Page:** /home/user/puzzle/games/lantern-beds/page/index.html · **Evidence:** /home/user/puzzle/games/lantern-beds/page/review/round-2/evidence/evidence.json, the builder's /home/user/puzzle/games/lantern-beds/page/shots/, my file:// probes and one real-viewer run on ports 6143/6144 (scripts and mocks in /tmp/claude-0/s/745098434361/scratchpad/critic-lantern-beds-r2-art-director/) · **Lenses:** ART DIRECTOR (§3.2) only · **Date:** 2026-12-11
**Scores (this lens's rows only):** ★ 7/8 · non-★ 4/4 (100%) · craft musts 14/15, stretch 3/5 applicable (C21 N/A; C27 and C28 owed) · story: not this lens
**Verdict:** NO-GO (partial). Every round-1 fix held except the first one, and that one decides the verdict. In light mode the board still reads as LinkedIn Queens: pastel beds behind black walls with one dark round token in each. The owner's blind test named Queens "moderate to strong", and I name it too. So ★12 and C33 fail. Fixes 1 and 2 below change two axes, palette and piece art, which is what premium-craft §6 step 5 requires.
**Core-side (not counted):** none new. The dark primary button (#2d170a on #241913) is still core's derivation; the label carries it.
**Owed before public release:**
- C27: frame times on a mid-range phone.
- C28: a recording of board-to-board changes.
- After fixes 1 and 2: the owner's blind "which game is this?" retest on the new shots, plus one person.
**Previous round:** /home/user/puzzle/games/lantern-beds/page/review/round-1/art-director.md and FIX-BRIEF.md (rulings honoured).

## Previous fixes

| R1 fix | Status | Evidence |
|---|---|---|
| 1 Dark walls ≥3:1, drawn above the light | HELD | line 59 sets `--lb-wall:var(--pz-ink-muted)` and `.lb-sv` is z-index 5. Walls on the dark beds measure 3.73/4.57/4.00/4.91:1 (contrast.cjs). In art-director-demo-settled-light.png the walls sit over the demo light |
| 2 Given lanterns have a double rim in light mode | HELD | line 107. In first-390-light.png and card-1x1-light.png all three givens show a ringed plate, and a placed lantern has a single plate (matrix-owner-step-after-tap.png) |
| 3 No dashed ring after a tap | HELD | line 101. In the after-tap shot, the tapped square shows only the red conflict dashes. Keyboard focus is a solid ring (line 102) |
| 4 No sideways scroll at 320 | HELD | the gather's w320 run: hScroll false. The strip has four columns below 340 px (line 159) |
| 5 Queens distance (★12, C33) | PARTLY, gate still fails | The printed beds landed: patterns are now 2.69–2.90:1 (they were 1.36–1.38), walls 11.7–14.0:1 and ink 11.7–14.0:1. But the blind test and I both still say Queens. See fixes 1 and 2 |
| 6 Result card never covers the board | HELD | moths.cjs: an 8 px gap at 360×640, 390×551, 375×667, 390×640 and 390×844. At ≥1180 the card is a side panel. The gather's win-anon-step-win.png also shows no overlap |
| 7 Board size on the 1200×630 poster | HELD | card-1200x630-light.png: the board is 420 px tall (y 206–625) and the title is whole in the 1:1 crop |
| 8 Light-mode moths and halos visible | HELD | moths measure 5.37–6.44:1 on the light beds. In solved-light-moths-390.png all four moths show and the halos read |
| 9 At most 6 type sizes | HELD | types.cjs at 390 and 1240 finds 12/14/16/22/26 px and the title (51.87 or 76 px), plus the 44 px drop cap. Fraunces appears only on the title, the card title and the drop cap |
| 10 Narrow side card at 1180–1240 | HELD, one new nit | side-card-1180x760.png and side-card-1200x760.png: the primary button is full width with Close and Copy below it. New nit: the balanced title breaks as "Morning: 41 / moths, 14 kinds" (nit 3) |
| 11 Week-strip icons | PARTLY | The crescent and the storm read. The Warm icon (◉, line 242) reads as a radio button and looks like the solved disc ● (art-director-week-strip-3x.png). Lane names are in `title` and in the hidden `.pz-sr` text. Fix 3 |
| Round-1 nits | HELD | All held: 22% hairlines (line 119), the 2 px today ring (line 162), the smaller board shadow (line 88), the restyled curve, moth colours from tokens (lines 57–58), the look clause in claude:search, the forced-colours letter backplate, and "given" said once |

**Declined items, judged**
- **`--lb-globe:#fff` (line 58): accepted.** It is a neutral highlight, and on every plate it is a highlight, not a signal. If the builder wants it remix-proof for free, `var(--pz-ink)` resolves to dark-mode ink oklch(.955 .01 50), which looks the same.
- **The side card covering Mon–Thu at 1180–1240: accepted.** The card is modal, the page behind it is dimmed and inert, and the board is never covered (C16 and the brief's rule hold).
- **The 181 ms Friday task at 4× CPU: not this lens** (check 60). It causes no visual symptom in any frame I took.

**Regressions from round-1 fixes:**
- From fix 10, `text-wrap:balance` splits the tally's number from its noun on the side card (nit 3).
- From fix 11, the Warm icon now looks like the solved marker (fix 3).
- No contrast, overflow or layering regressions: page width equals the viewport in all 8 win frames, and 0 animations remain 2.2 s after each win.

## Top fixes (by player impact)

1. **[4 legal/IP · 5 first frame · ★12 C33] Make the board a night garden in both modes. Today light mode is pastel beds on paper, which is Queens' palette axis.**
   - **Evidence:**
     - The owner's blind test on first-390-light, midplay-390, card-1200x630-light and card-1x1-light: "LinkedIn Queens, moderate to strong". What it said made the page feel like its own thing was "the dark-brown night header with moths".
     - My own answer on the light 390 shot and the 8×8 shot is Queens: four pastel beds (#e8deb9, #dfbdc6, #c6dabc, #c1b9d1) behind black walls, and a dark round token per bed.
     - In round 1 the dark board read as "a night garden" to me, and it still does (matrix-anon-dark-390.png).
     - The world's direction card says "Gran's moth trap on lamp nights". Premium-craft §6 step 3 says colour comes from the light, meaning a time of day. Pale daytime beds contradict the card.
   - **Fix:** in light mode (standard colours only), the board, the How to play example and the Lantern swatch use core's own dark tokens. Those tokens already pass core's dark audit. High contrast keeps its designed light board. Expected net size is about +0.2 KiB.
     - After line 4205 (`PZ.theme.init(...)`), add:
       ```js
       // The board is a night garden in both modes (★12, C33: never pastel beds on paper). In light mode the board, the
       // How to play example and the Lantern swatch wear core's own dark tokens (checked by core's dark audit); high
       // contrast keeps its designed light board. Runs for each new board and example, and on every theme change.
       function night(...els) {
         const on = PZ.theme.mode() === 'light' && !PZ.theme.highContrast(), t = PZ.theme.tokens('dark');
         for (const e of els.length ? els : D.querySelectorAll('.pz-grid,.lb-ex,.lb-sw.lantern')) {
           e.toggleAttribute('data-lb-night', on);
           for (const k in t) if (on) e.style.setProperty('--pz-' + k, t[k]); else e.style.removeProperty('--pz-' + k);
         }
         return els[0];
       }
       PZ.theme.subscribe(() => night());
       ```
     - Line 4232: `  return b;` becomes `  return night(b);`.
     - Line 4324: after `  loupe(grid.el);` add `  night();`. The loupe clones the grid, so its copy keeps the tokens.
     - Line 58 becomes `[data-pz-mode=dark],[data-lb-night]{--lb-globe:#fff;--lb-moth:var(--pz-on-band)}`.
     - Line 59 becomes `[data-pz-mode=dark]:not([data-pz-colors=contrast]),[data-lb-night]{--lb-wall:var(--pz-ink-muted)} /* light walls on dark beds, 3.7-4.9:1 */`, and on the next line add `[data-lb-night]{--lb-pc:color-mix(in oklab,var(--pz-ink) 16%,transparent)} /* re-resolve with the board's own ink */`.
     - Delete lines 90–93, the printed-wash rule `:root:not([data-pz-mode=dark]):not([data-pz-colors=contrast]) .pz-grid .pz-cell{--lb-wash:…}`. Standard light mode now always has the night board, and the given rim on line 107 falls back to `--lb-bg`.
     - Line 130: change the selector `:root:not([data-pz-mode=dark]) .lb-halo::before` to `:root:not([data-pz-mode=dark]) .pz-grid:not([data-lb-night]) .lb-halo::before`.
     - Line 133: change the selector `:root:not([data-pz-mode=dark]) .pz-fx>i.lb-lit` to `:root:not([data-pz-mode=dark]) .pz-grid:not([data-lb-night]) .pz-fx>i.lb-lit`. These two rules stay for the high-contrast light board.
     - CONFIG line 375: delete `light: { "region-1": … }`. I checked that high contrast does not read these tints (hc.cjs gives the same four HC tints with and without the line, 0 warnings), so after this fix they would be a silently ignored field.
     - REMIX GUIDE line 16: change `light/dark "region-1".."region-4" are the bed tints` to `dark "region-1".."region-4" are the bed tints (the board is a night garden in both modes)`.
     - DIRECTION card (line 49): change `printed garden beds (a pale wash, a deep pattern)` to `night garden beds (dark tints, light walls and patterns) in both modes`.
   - **Why this and not paler or earthier paper tints:** mid-tone "earthy" light tints fail ink 7:1 with either ink. The dark recipe is already built, audited and measured. In my mock, light mode gives exactly the dark-mode numbers: ink 7.33–9.65:1, walls 3.73–4.91:1, plates 3.60–4.74:1, moths 8.04–10.59:1, focus 5.79–7.63:1, conflict 3.75–4.94:1. The frame on the cream page is 18.7:1, and `__qa` shows 0 errors and 0 warnings.
   - **What it costs, and why I accept it:**
     - Patterns drop from 2.7–2.9:1 to 1.45–1.56:1, the same as dark mode ships today. In greyscale and CVD the beds still read by their 3.7–4.9:1 walls, and the patterns stay visible (art-director-beds-cvd-current-vs-night.png).
     - Light mode departs from design-language's "tile L ≥ 0.92" for the board only. C33 is a must and §9 forbids another game's trade dress, so this trade is the right one.
     - Forced colours are unaffected (fc.cjs: identical except the glyph).
   - **Verify:**
     - Compare with my mock shots: art-director-390-current-vs-night.png, art-director-poster-400-current-vs-night.png, art-director-night-card-1200x630-light.png, art-director-night-card-1x1-light.png, and the real-viewer frames art-director-night-viewer-anon-390.png and art-director-night-viewer-midplay-390.png (emu-qa PASS, 0 errors, no hScroll).
     - Re-run the owner's blind test on the light 390, 8×8 mid-play, 1200×630 and 1:1 shots. It passes if Queens is not named.
     - Rerun contrast.cjs in light mode: the numbers must equal dark mode.
     - Switch the theme light→dark→light with a board open: the tokens follow.
     - In high contrast the board keeps its letters and light HC tints.

2. **[4 · 5 · ★12 C33] Replace the lantern glyph. At gallery size it reads as "a small aeroplane or rocket" (blind test), and at 1× on an 8×8 board as a plane or a bug.**
   - **Evidence:**
     - Line 239 draws a stem, a flat triangle "shade", a round globe and three rays. At 74% of a 26 px plate it is a top-down plane (art-director-glyph-8x8-360-1x.png, panels 1 and 3).
     - At a larger size it reads as a pendant ceiling lamp, which also echoes Marrowby's row of hanging lamps (marrowby first-390x844-light.png).
     - Queens' piece is a crown; any glyph a stranger cannot name makes the round token the identity.
   - **Fix:** replace line 239 with a hurricane lantern: bail handle, hood, glass, the flame in `--lb-globe`, and a base. Its viewBox is cropped so it fills the plate.
     ```html
     <symbol id="lb-g" viewBox="4.2 3.6 15.6 17.2"><path d="M9 5.4a3 3 0 0 1 6 0"/><path d="M8 7.8h8l-1.3-2.4H9.3z" fill="currentColor"/><path d="M8.7 7.8h6.6c1.5 2.7 1.5 7.1 0 9.8H8.7c-1.5-2.7-1.5-7.1 0-9.8z"/><path d="M12 9.8c1.6 1.8 1.7 3.7 0 5.4-1.7-1.7-1.6-3.6 0-5.4z" style="fill:var(--lb-globe)" stroke="none"/><path d="M7.4 17.6h9.2v2.3H7.4z" fill="currentColor"/></symbol>
     ```
     - No other change is needed: the plate, the swatch, How to play and forced colours all `<use>` it.
     - Record in BUILD-NOTES that JUDGE §3.6's "three short rays" were dropped because of the blind test.
   - **Verify:**
     - art-director-glyph-8x8-360-1x.png, panels 2 and 4: at 1× on 360 px it reads as a lantern in both modes.
     - In forced colours the plate is CanvasText with the glyph in Canvas (fc-sheet.png in scratch).
     - The blind retest's piece answer should be "lantern".

3. **[6 · C07 · R1 fix 11] The Warm-night icon reads as a radio button and looks like the solved marker.**
   - **Evidence:** in art-director-week-strip-3x.png, Wed, Thu and Sun show ◉ (line 242). A solved night shows ● (`lb-w9`, line 245). At 1× and in greyscale the two differ only by a 1 px gap.
   - **Fix:** line 242 becomes `<symbol id="lb-w1" viewBox="0 0 30 22"><use href="#lb-m"/></symbol>`. Warm nights are moth nights, and the moth is already the game's sprite, so this adds no bytes of art.
   - **Verify:** art-director-week-warm-moth-proposed.png, light and dark at 3× and 1×: crescent, moth and storm are distinct, and none is a disc.

### Further nits
1. **Night patterns, optional, after fix 1.** At 16% the patterns are 1.45–1.56:1. If the CVD reviewers want more, 20% gives about 1.6:1 and keeps 12 px bed letters at ≥4.5:1 even across a pattern line (pc.cjs: 22% drops one pair to 4.41). Do not go above 20%.
2. **`--lb-globe`:** see the declined items above (`var(--pz-ink)`, optional).
3. **Side-card title split.** Line 4513: `fill(U.morningTally, { tally: tl })` becomes `fill(U.morningTally, { tally: tl.replace(/(\d) /g, '$1 ') })`. That keeps "41 moths" and "14 kinds" whole under `text-wrap:balance` at 1180–1240.
4. **How to play example.** Its squares are flat tints with no bed patterns (line 170), unlike the board. Optionally add the `pz-region-1` and `pz-region-3` classes so the example shows the same material.
5. **Contact sheet.** The builder's demo-hold-390-light.png catches the expose mid-transition, so lit squares look offset and half cover the given plates. The settled frame is correct (art-director-demo-settled-light.png: lit squares exactly on the cells, plates clear). Reshoot it after the hold so the owner is not misled.
6. **The next lever if the retest still names Queens: drop the round plate.** The lantern would be its own silhouette in `fill`, outlined in `board`, with givens keeping a glow and a base ring. Mock: art-director-next-lever-silhouette-card-1200x630.png and art-director-next-lever-silhouette-midplay-390.png. It needs a new shape cue for givens and a new revealed state, so do it only if fixes 1 and 2 are not enough.
7. **For the owner (not a page fix).** The rule is Queens' rule (one-star Star Battle). Premium-craft §6 notes that a famous genre's trade dress "needs a new rule as well as a new look". The brief accepted the genre, so the look must carry all the distance; that is why fixes 1 and 2 are musts, not polish.

## What a stranger sees (ART DIRECTOR)

**Name that game.**
- Light 390 shot and 8×8 mid-play, as shipped: "LinkedIn Queens, with patterned regions". The printed beds helped: the patterns now read at 2.7–2.9:1 and give a textile feel. But the palette is still four pastels split by black walls with a dark disc in each bed, and the blind test agrees.
- Dark mode: I can name no game. It is a lantern-lit night garden.
- My night-board mock in light mode: I can name no existing game.

**The owner's candidates:**
- **Night garden (fix 1):** yes, the strongest single move. It also completes the poster: the umber band and the dark board read as one night poster over cream paper.
- **A new glyph (fix 2):** yes. Today's plane-like glyph lets the round token carry the identity.
- **No round badge:** not yet; it is the next lever (nit 6). On night beds the light enamel plate reads as a lit lamp, not a Queens token, and it keeps the given double rim and the hollow revealed state.
- **A different conflict:** no. Queens hatches clashing cells in red. Ours is the @puzzle house conflict (3 px dashed square, a dotted chain, and a sentence that names both lanterns). That is already a different encoding, and changing it would cost legibility.
- **A meter that is not a progress bar:** no. Queens has a timer, not a meter. Ours is core's shared component, and it appears only after the first move, so it is never in the thumbnail or the 1:1 crop.

**Distinctness inside @puzzle holds.**
- **Crossing Notes:** its new postal-violet band oklch(.23 .07 290) is ΔEOK ≈ .10 from Lantern's umber band, above the .06 floor. Lantern's violet lives in its light (glow L .88) and its plates, not in a band.
- The two read as members of one house (band, board on the band's foot, cream paper, Newsreader hook), not as related worlds. Crossing is violet, monospaced caps, airmail stripes and an empty white grid; Lantern is umber, a Fraunces serif, and patterned beds with moths.
- The one shared note is Lantern's dark violet light-mode plate, oklch(.29 .035 290), ΔEOK ≈ .07 from Crossing's band. Fix 1 turns that plate light violet (L .74), which removes even that.
- **Marrowby:** bottle green and amber lamps are far apart from Lantern. The current glyph's pendant-lamp shape was the only echo, and fix 2 removes it.

**Everything else on this lens passes:**
- The first frame is a composed poster, and the 1:1 crop keeps the title whole with three ringed givens.
- Type: 6 sizes, with the display face only where allowed.
- Colour: at most 10 colours, and no P31 default.
- Light: the walls sit above the light. In both modes the moths rest inside their own cells (0.4–4.1 px inside), and the band moths stay 16–38 px from text.
- Idle: 0 animations after every win and 0 rAF calls at idle.
- High contrast and forced colours are both designed and playable.

The moths remain the best signature beat in @puzzle. With fix 1, light-mode players get the dark-mode version of it, which is the stronger one.

## Quality bar (this lens's rows)

| # | ★ | Lens | Status | Evidence |
|---|---|---|---|---|
| 12 | ★ | A | FAIL | no six-trap look; but the blind test says "Queens, moderate–strong" on light 390, 8×8, 1200×630 and 1:1; I agree (pastel beds, black walls, a dark disc per bed); fixes 1–2 |
| 29 | ★ | A | PASS | given = double rim (line 107); tap ring keyboard-only; conflict = dashed square, chain and words; greyscale shot: beds by pattern and wall; HC mode exists |
| 30 | ★ | A | PASS | core audit 0 notes in both modes (emu matrix); game walls 11.7–14.0:1 light, 3.73–4.91:1 dark (contrast.cjs) |
| 31 | | A | PASS | reduced-owner-step-win.png: halos and moths painted at rest, card by opacity; Motion setting present |
| 32 | | A | PASS | critic-owner-step-forced-colors.png and forced-colours-390-dark.png: walls, letters, plates, dots, hint and clash outlines visible |
| 35 | ★ | A | PASS | emu matrix: whole board in view 1 s after ready in every 360/390 run, owner and anon |
| 36 | | A | PASS | w320 anon: hScroll false, board in view (R1 FAIL fixed) |
| 37 | ★ | A | PASS | emu matrix: no untagged target under 44 px; 8×8 cells are covered by the loupe per JUDGE ruling 3 |
| 62 | ★ | A | PASS | `<title>` "Lantern Beds", 2 words, matches CONFIG.text.title (check-page, meta-check) |
| 63 | ★ | A | PASS | 476 chars, 3 sentences, generic genre, no third-party names; now says how it looks ("patterned beds glow violet") |
| 64 | ★ | A | PASS | 12 matrix load shots: title, hook and whole board, no overlay, light and dark, read at ~400 px |
| 65 | | A | PASS | kicker "First light · 1 of 5" / "Night 5 · Thundery night", @puzzle mark, week dates; code round-trip (selfTest) |

## Premium craft (this lens's rows)

| # | Level | Status | Evidence |
|---|---|---|---|
| C01 | must | PASS | matrix 390/1240 light and dark: board and title at first paint, ready 297–647 ms, no spinner |
| C04 | must | PASS | no h-scroll 320–1240 (emu matrix, w320); targets ≥44 except loupe-covered 8×8 cells; zoom allowed |
| C05 | must | PASS | 390: board 358/390 = 92%; 1240: board is the largest object (480 px at 4×4, 550 px at 8×8) |
| C06 | must | PASS | world-tinted neutral chrome (umber band, paper, surfaces); ≤2 overlays (band glow, one dialog) |
| C07 | must | PASS | text ≥12 px, sizes per brief; marks: plates 9.5–11.4:1 light / 3.6–4.7:1 dark, walls ≥3.73:1, moths ≥5.37:1 |
| C08 | must | PASS | a shape cue per state (dot, plate, double rim, dash and notch, 4 px hint outline, hollow reveal); cvd sheet: walls 11.7–14:1 and patterns 2.7–2.9:1 light in every simulation |
| C09 | must | PASS | keyboard row: 1 tab stop, arrows, value-first label; focus ring solid, 5.8–13.7:1 on the beds |
| C10 | must | PASS | reduced run: end state with no transform travel; card by opacity |
| C12 | must | PASS | durations 100/150/160/180/320/360/400/800 ms + 70 ms demo step (the 1.3 s demo hold animates nothing) |
| C20 | must | PASS | no sound block; off by default |
| C21 | stretch | N/A | no music |
| C22 | stretch | PASS | one material story (beds, enamel plates, umber frame, moths), consistent in both modes |
| C23 | must | PASS | walls (z 5) above the light (z 4): art-director-demo-settled-light.png; the dark walls hold ≥3.73:1 under the halos |
| C24 | must | PASS | ≤10 hues plus neutrals (umber, violet fill, glow, 4 tints, bad; moths use ink-muted or on-band); not a P31 look |
| C25 | must | PASS | 6 sizes (12/14/16/22/26/title) + the brief's drop cap; display face only on title, card title, drop cap |
| C26 | must | PASS | 0 rAF in 5 s idle (critic steps); 0 animations 2.2 s after the win in 8 frames (moths.cjs) |
| C27 | stretch | OWED | no frame-time trace on a mid-range phone |
| C28 | stretch | OWED | no recording of board-to-board or dialog changes |
| C30 | stretch | PASS | designed HC (bed letters, 2 px borders, dark walls); forced colours playable (light and dark shots) |
| C32 | stretch | PASS | light mode now shows the beat (brown moths 5.4–6.4:1, halos with body); dark is the strongest; no other template uses arriving moths |
| C33 | must | FAIL | blind test and I name Queens from the light 390 shot; distance test fails on palette and piece art; fixes 1–2 change both axes |

LENS VERDICT: NO-GO
