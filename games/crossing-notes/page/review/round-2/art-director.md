# Critic report: Crossing Notes (New) — NO-GO (partial: ART DIRECTOR lens only)

**Page:** /home/user/puzzle/games/crossing-notes/page/index.html · **Evidence:** /home/user/puzzle/games/crossing-notes/page/review/round-2/evidence/evidence.json · **Lenses:** ART DIRECTOR only (**this verdict is partial**) · **Date:** 2026-12-11
**Scores (this lens's rows only):** ★ 6/8 · non-★ 3/4 (75%) · craft musts 11/14 (C20 N/A), stretch 3/5 (C21 N/A, C27 OWED) · story: not this lens
**Verdict:** NO-GO. A blind tester named the New York Times Crossword from the 390 play screen (★12, C33). Separately, the round-1 word foot now hides the "confirmed" mark inside the current word (★29, C08, a regression). Both close with about 100 bytes of CSS and three CONFIG values, all measured below.
**Core-side (not counted):**
- Forced colours: core's `!important` cursor outline still shows on the untouched poster (page/shots/21-forced-colors-360x640.png).
- Light-mode result curve: core draws it as a solid band-coloured slab (core line 2713). It is the heaviest object on the light card.
- The `@puzzle` mark is 15 px (core); I count it as core chrome in C25.
- Core dialog titles are Archivo 800 at 24 px. The page can override them (fix 4).

**Owed before public release:**
- C27 needs a frame-time run on a real mid-range phone.
- Re-run the owner's blind look-alike test on the patched play screen, using art-director-play-proposed-emu-390.png or the builder's refreshed 09-mid-play-390.

**How I tested.**
- **Shared evidence.** I started from the shared round-2 evidence and opened all 28 gather shots I needed (matrix ×12, after-tap, greyscale, forced colours, win and after-copy as owner and anon, reduced motion, 320) plus the builder's shots 03–07, 11-*, 12, 21, 23 and contact.png.
- **Local probes.** I ran local Chromium probes against an in-memory copy of the page (the file on disk was never written). They covered:
  - type census in every dialog;
  - the cell-state board in colour, greyscale and forced colours;
  - a confirmed-word close-up;
  - the solve timeline sampled at 0–1400 ms in dark;
  - first-frame geometry at 1200×630;
  - CVD and contrast maths.
- **Real viewer, my ports 6153/6154.** I ran `emu-qa.mjs` on a patched scratch copy (`proposed/index.html`), owner, light and dark at 390, with a play step: PASS, 0 errors, `__qa.warnings` [].
- **Sibling pages.** For distinctness I compared Lantern Beds' brief, its FIX-BRIEF and its builder shots (`card-1x1-dark`, `first-390-light`), and Marrowby's finished page shot (`first-390x844-light`).
- **Where the scratch is.** Scripts and patch files are in /tmp/claude-0/s/745098434361/scratchpad/critic-crossing-notes-r2-art-director/ (`drv.js`, `repl-final.txt`, one probe per check).

## Previous fixes (round 1, this lens)

| # | Round-1 fix | Status | Evidence |
|---|---|---|---|
| 1 | Deeper word wash, 3 px foot, "confirmed" moved bottom-left (★29, C08) | **PARTLY** | **Held:** the C08 numbers. Light word `#75b4d5` against paper: grey 22.5, deutan 25.5, protan 21.4, tritan 26.2. Dark `#000812` against sheet: grey 21.0, CVD ≥ 20.3. **Regression A:** the foot covers the widest half of the "confirmed" triangle. It is 1.77:1 on the light foot and 1.1:1 on the dark one, and invisible on the cursor (art-director-confirmed-before-after.png, left). **Regression B:** the deeper sky blue (h 232, 11° from that app's highlight hue) strengthened the NYT read in the owner's blind test. My round-1 fix caused both; fixes 1–2 close them. |
| 2 | Nothing under 12 px; instructions 14 px (C07) | HELD | Census minimum 12 px in every state. Caption, read-out and hint line are 14 px (line 132). |
| 3 | Card ≤ 45 words, clean 1:1 crop, hook on one line, one "Open a gift" (★64) | HELD | 1200×630: 41 words. 05/06 crops hold the kicker, the whole title (26 px a side), the hook, the postmark and the whole sheet. One pill. How it works is hidden ≤ 1179 (line 150). |
| 4 | Airmail edge on the sheet and the back | HELD | Lines 86 and 112. At 400 px the sheet now separates from the ground in both modes (art-director-thumb-400.png). |
| 5 | Dark first paint without a white flash (C01) | HELD | Lines 54–56: a dark `html` before ready, plus a band-height placeholder in band ink. "Loading…" is gone. |
| 6 | Show-through mirrored throughout; cursor cleared; back h2 clear of the postmark (C32) | HELD | Sampled 0–1400 ms in dark: `.cn-thru` scale stays `-1 1`, the cursor background is transparent from 200 ms, the back ends at `transform:none`, and 0 animations are left. Line 114 has `min-height:46px`. |
| 7 | Card collisions | HELD | The status line hides under the card (line 134). The desktop card is 300 px with nothing peeking (23-desktop-card.png). At 360×640 the stats show above the actions (27-card-360x640.png). |
| 8 | The chevron strip becomes the meter in play | HELD | Line 152, plus `.pz-scale>i{background:var(--cn-edge)}` (line 147). It is 3% wide at 1/33 (matrix-owner-step-after-tap.png). |
| 9 | Type discipline: Plex Mono card title, one scale (C25) | **PARTLY** | **Held:** the card title is Plex Mono 600 22 px and the maker field is 500. **Open:** 9 sizes remain: 12, 13.3, 14, 16, 17, 20, 22, 24 and the display title. The 13.3 is the card's `<small>` "1 of 6". The 20 is the desktop hook, a size I proposed in round 1. The 24 is core's dialog h2 (fix 4). |
| 10 | OKLCH tokens; dark surface off the umber (C24) | HELD | Named colours are oklch. Surface `#1b1a25` reads charcoal-violet (art-director-card-390-dark.png). Four near-neutral hex stops remain for bytes: accepted. |
| 11 | No keys on a fine pointer; edge-to-edge strip | HELD | Line 145. The strip is full-bleed at 1400 (23-desktop-card.png). |
| 12 | Date on screen (65) | Declined | **Reason accepted:** the game part has 64 B under the 138 KiB cap, and "Week n" is a real ID on a weekly cadence. Row 65 stays FAIL (non-★, not a gate row for this lens). The owner can buy it back later. |

**Regressions found this round:** A and B above (fixes 2 and 1), and a 4 px overflow at 1200×630 that puts a scrollbar on the gallery card (fix 3).

## Round-2 owner questions: this lens's answers

**Band `oklch(.23 .07 290)` (#1d153b).** It clears every taken band. OKLab ΔE:

| Taken colour | ΔE |
|---|---|
| Harbour lights | .069 |
| Template plum | .090 |
| C2 showcase "Wide Awake" violet night `oklch(.30 .10 318)` | .086 |
| Lantern Beds umber | .103 |
| Marrowby green | .161 |
| Lantern Garden | .172 |

- **Related to Lantern Beds? No.** At gallery size the three cards read as three places (art-director-gallery-400-three-games.png): indigo band with a ruled airmail sheet and a mono title; umber band with patterned beds and dark lantern discs; green band with an enamel sign. Lantern Beds' violet is a small accent: its lantern plates (`.29 .035 290`, ΔE .069 from our band) and their L .88 halo. It shares no motif, title face or board with Crossing Notes.
- **Machine default? No, on one condition.** It is indigo, cream and red-blue, with no amber anywhere (the light is sky blue), and the serif is only the hook. The red is a literal airmail chevron, not a rust accent. A stranger reads "airmail letter", and the blind tester agreed: "black-square-free grid on cream airmail paper reads as its own thing". The condition is that the identity rests on the airmail edge. A remix that drops the edge falls back to navy + cream. Fix 1 does not add colour to the poster, so this judgement still holds after it.
- **Watch:** the band now sits in the same "violet night" family as C2's showcase crossword, Wide Awake. That passes numerically. Add Crossing Notes to the band table in design-language.md §3 so a future word game does not land between them.

**Words above the fold at 390: 30** (census at 390×844).
- The frame reads clean and calm: one title, a two-line hook beside the postmark, the sheet, one goal line and one button.
- The 13 core chrome words are 12–15 px, on-band-2 grey or a small pill.
- A stranger would not call it busy. Not a fail.

## Top fixes (by player impact)

**1. [3 · ★29, C08; regression of round-1 fix 1] Inside the current word, the "confirmed" triangle sits under the 3 px foot and vanishes on the cursor.** Check is most often run on the word the cursor is in, so that is exactly where the mark is lost.

- **Evidence:**
  - Typed OARS, then Check this word. All four cells are `is-word cn-c`, and the status line says "Those letters are right."
  - Triangle against foot: light `#44546c`/`#162e50` 1.77:1; dark `#cfcfcf`/`#8eceef` 1.1:1.
  - Under forced colours the triangle merges into the 2 px word ring (line 228).
  - art-director-confirmed-before-after.png, left column (the page as shipped): colour, greyscale, forced colours and out of word, for light and then dark.
- **Fix:** after line 109, add (66 B):
  `.is-word.cn-c::before{bottom:5px;left:5px;background:currentColor}`
  - It lifts the mark clear of the foot and the forced-colours ring.
  - It takes the cell's own text colour: ink on the wash, on-fill on the cursor, CanvasText in forced colours.
- **Verify:** right column of the same image, which has fixes 1 and 2 together: colour, greyscale and forced colours, light then dark. The triangle shows on the wash, on the cursor, in greyscale, in forced colours and in dark. Outside the word the rule does not apply, so the mark stays bottom-left in ink-muted, as in the left column's out-of-word rows.
- **Bytes:** see "Bytes for fixes 1–4" below.

**2. [4 · ★12, C33; regression of round-1 fix 1] The play screen reads as the NYT Crossword app.** The owner's blind test called it a STRONG resemblance: light-blue word, darker-blue active square, light-blue clue bar with < >, grey QWERTY, undo/hint/check icons.

- **Evidence:**
  - Word wash `oklch(.74 .08 232)` = #75b4d5 at h 232, 11° from that app's highlight hue (#a7d8ff, h 243).
  - The clue bar wears the same wash (core `pz-words`: `.pz-clue-t{background:$mark}`).
  - The cursor is navy `oklch(.30 .07 258)`.
  - matrix-owner-step-after-tap.png; page/shots/09-mid-play-390.png.
- **Fix: "postal ink and an airmail slip".** The selection is re-keyed to the world's one ink (the band's postal violet), and the clue becomes an airmail-edged slip, the same object as the opener's envelope (`.cn-env`). No light blue is left in play; the window light stays for the solve and the Share button.
  - CONFIG line 440: `fill: "oklch(.30 .07 258)",` → `fill: "oklch(.23 .07 290)",`. The cursor is postal ink, the band's own colour.
  - CONFIG line 444: `mark: "oklch(.74 .08 232)"` → `mark: "oklch(.76 .06 290)"`. The word is a thinned postal-ink wash, #b0abd5.
  - CONFIG line 445, dark: `fill: "oklch(.82 .08 232)", mark: "oklch(.13 .04 240)"` → `fill: "oklch(.88 .03 88)", mark: "oklch(.13 .04 290)"`. In dark, the cursor is a square of lit paper and the word is ink-black.
  - Line 138 →
    `.pz-clue-t{min-height:48px;padding:1px 7px;font:italic 16px/17px var(--cn-v);border:3px solid;border-image:var(--cn-edge) 3;background:var(--pz-cell)}`
    The padding change keeps the content box exactly the same, so the dock stays 232 px at 360×640 and 230 px at 390×844 (measured).
  - Line 227 (forced colours), append: `.pz-clue-t{border-image:none}`.
- **Verify (all measured on the patched copy):**
  - **★29 and C08 hold.**
    - Light wash against paper: grey 21.4, deutan 22.9, protan 22.0, tritan 21.3.
    - Dark wash `#070416` against sheet: grey 21.5, deutan 22.4, protan 21.6, tritan 21.6.
    - The foot stays as the shape cue.
    - Ink on wash 7.59:1. Bad-red on wash 3.47:1. Wash against cursor 7.88:1.
  - **Theme audit:** `__qa.warnings` [] in light and dark, locally and in the real viewer (emu-qa on ports 6153/6154: PASS).
  - **Shots:**
    - art-director-play-proposed-emu-390.png (real viewer).
    - art-director-play-proposed-states.png, which shows six panels: light, greyscale and forced colours, then the same three in dark. The forced-colours clue bar is a plain CanvasText border.
    - The hint ring on the clue bar still reads as a second dashed frame outside the slip.
  - **Then re-run the blind test.**
- **Why violet and not another hue:**
  - **Rose** sits beside the error red (the brief rejected it).
  - **Buff/manila** misses CVD ≥ 20 at a readable L and drifts toward navy + amber.
  - **Pale aerogramme blue** is the problem itself.
  - **Postal violet** is the band's own hue, so the page uses one ink. It appears only in play, so the gallery-level distance from Lantern Beds (above) is unchanged.
  - The keyboard stays core's well grey: paper keys would vanish against the paper dock (1.01:1).
- **Bytes:** see "Bytes for fixes 1–4" below.

**3. [5 · ★64] The 1200×630 card overflows by 4 px, so the real viewer draws a scrollbar on the gallery card.**

- **Evidence:**
  - `document.documentElement.scrollHeight` is 634 at 1200×630.
  - The cause is `.cn-halo` (line 91, `inset:-28px`, opacity 0): it reaches 28 px below the sheet, to y 634.
  - The builder's own 03-card-1200x630-light.png and 04-…-dark.png show the grey scrollbar gutter at the right edge, and the composition sits 7 px off centre.
- **Fix:** line 65, `.pz-root{overflow-x:clip}` → `.pz-root{overflow:clip}` (−2 B). `clip` makes no scroll container, so the fixed dock and the dialogs are unaffected.
- **Verify:**
  - scrollHeight is 630 at 1200×630.
  - The solve still runs at 1240×800, 1200×630 and 390×844: the halo is on, the back ends at `none`, and the card opens.
  - The dock is in place at 360×640.

**4. [6 · C25] Nine type sizes; the target is six plus the display title.**

- **Evidence:**
  - Census union: 12, 13.3, 14, 16, 17, 20, 22, 24 and the fluid title (excluding core's 15 px mark and the cell glyphs).
  - 13.3 is the card's `<small>` "1 of 6" (GAME line 3624, UA `smaller`).
  - 20 is `.cn-poster .pz-hook` at ≥ 1180 (line 173).
  - 24 is core's Archivo 800 dialog h2 (How to play, Contents, Open a gift, Settings).
- **Fix:**
  - Line 173: `font-size:20px;line-height:26px` → `font-size:22px;line-height:28px` (0 B). The hook still fits on one line at 1200 (x 379–758, postmark to 821; the 1:1 crop spans 285–915).
  - Line 186, append: `.pz-dlg h2{font-size:22px}small{font-size:14px}` (+47 B).
- **Verify:**
  - Census on the patched copy, across every dialog: 12, 14, 16, 17, 22 and the display title (39/64), plus core's 15 px mark.
  - 1200×630 census: 12, 14, 15, 16, 17, 22, 64.

**Bytes for fixes 1–4.**
- **Total:** about +212 B. Fix 1 is +66 B, fix 2 is +101 B (CONFIG is 0 B), fix 3 is −2 B, fix 4 is +47 B. My scratch copy measured +230 B because it carried a duplicate `padding` and an apostrophe swap.
- **The two caps:**
  - The game part has 64 B under the owner's 138 KiB hard cap.
  - It has 2,112 B under check-page's 140 KiB fail line, which is the "about 2 KiB" the coordinator reported.
- **If the 138 KiB cap stands,** take the bytes from:
  - the seven CSS section comments at lines 82, 111, 122, 148, 169, 185 and 202 (203 B with their newlines);
  - line 118 `transform:scaleX(-1)` → `scale:-1 1` (−10 B; the ghost is never animated).
  - That nets about −1 B.

## What a stranger sees (ART DIRECTOR)

- **The poster.** At 390 the first frame is a composed poster: a deep postal-indigo band with a mono-caps title, a two-line italic hook beside a wordless postmark, and a cream onion-skin sheet with its fold crease and a printed airmail edge. Below it sit one goal line and one button. It is calm, and it survives the 400 px gallery card and the 1:1 crop in both modes.
- **The signature turn.** It is now right: the paper lifts toward window light, the note shows through mirrored from its first frame, the front douses, and the back ignites flat to `transform:none`. In dark, the lit taupe paper keeps letters at 4.84:1 and clue numbers at 3.11:1 at peak.
- **The weakness is the play screen.** The moment you tap, the world's materials give way to a stock crossword-app skin: a sky-blue word, a navy square, and a sky-blue clue bar over a grey QWERTY. **Name that game:** the poster names none (the blind test agrees: weak). The play screen names the New York Times Crossword (blind test: strong). Fix 2 keeps every C08 number and gives the selection the world's own ink and an airmail slip.
- **Distinctness.** Against the other two @puzzle worlds, the band, title face, board material and light moment are all clearly apart.

## Quality bar (this lens's rows)

| # | ★ | Lens | Status | Evidence |
|---|---|---|---|---|
| 12 | ★ | A | FAIL | Owner's blind test names the NYT Crossword from the 390 play screen (blue word, navy cell, blue clue bar); the poster reads as its own; fix 2 |
| 29 | ★ | A | FAIL | "Confirmed" lost under the foot inside the current word: 1.77:1 light, 1.1:1 dark, merged into the ring in forced colours; fix 1 |
| 30 | ★ | A | PASS | gather: no `PZ.theme` audit warning in light or dark; bg #faf5eb vs #0e0d16; the proposal is also clean |
| 31 |  | A | PASS | reduced-owner-step-win.png shows the end state; Settings → Motion: Auto/Reduce/Full |
| 32 |  | A | PASS | Hatched blocks, word ring, dashed wrong, CanvasText triangles (states-fc); confirmed-in-word is weak (fix 1); cursor outline is core's |
| 35 | ★ | A | PASS | gather: board fully in view 1 s after ready in every 360/390 run |
| 36 |  | A | PASS | w320-anon-light-320.png: no h-scroll, small 0/84 |
| 37 | ★ | A | PASS | gather: no untagged target under 44 px; pill 44 px hit area (line 70) |
| 62 | ★ | A | PASS | `<title>` "Crossing Notes", 2 words, matches CONFIG (meta-check's subtitle warning is compliance's) |
| 63 | ★ | A | PASS | claude:search 363 chars, 4 sentences, accurate, no private facts or other games |
| 64 | ★ | A | PASS | 390/360/1240 in both themes plus 400 px card: board, title, goal line; 41 words; clean crop; 4 px overflow is fix 3 |
| 65 |  | A | FAIL | "Week n" and @puzzle credit, no date (declined for bytes, reason accepted); code rebuild passes |

## Premium craft (this lens's rows)

| # | Level | Status | Evidence |
|---|---|---|---|
| C01 | must | PASS | Dark pre-ready ground and band placeholder (lines 54–56); first frame is the poster in every matrix shot |
| C04 | must | PASS | gather: no h-scroll 320–1240, targets ≥ 44, zoom allowed |
| C05 | must | PASS | Sheet 374/390 px (96%) at the 390 first frame; the largest object at 1240 |
| C06 | must | PASS | One overlay at a time; band is the world's postal ink (L .23), the rest tinted paper neutrals |
| C07 | must | PASS | Minimum 12 px; caption, read-out and status 14 px; all text tokens pass the core audit |
| C08 | must | FAIL | Fill ΔE passes (grey 22.5/21.0, CVD ≥ 20.3), but the confirmed shape cue is lost in the current word (fix 1) |
| C09 | must | PASS | gather keyboard row: one Tab stop, arrows, value-first label; Share has a 3 px ring (win shots) |
| C10 | must | PASS | Reduced motion: end state painted, card by opacity only (reduced-owner-step-win.png) |
| C12 | must | PASS | 120 breath; 140–380 ms page durations; card at 880; the direction card's MOTION line is now true |
| C20 | must | N/A | No audio (brief: no sound) |
| C21 | stretch | N/A | No music |
| C22 | stretch | FAIL | One material in look, but no named release ζ and no sound |
| C23 | must | PASS | One window light; dark peak: letters 4.84:1, numbers 3.11:1 at the brightest stop (`oklch(.55 .03 86)`) |
| C24 | must | PASS | OKLCH tokens, ≤ 10 colours plus neutrals; reads airmail, not a P31 default (see owner questions) |
| C25 | must | FAIL | 9 sizes: 12, 13.3, 14, 16, 17, 20, 22, 24 and the display title; fix 4 |
| C26 | must | PASS | gather: 0 rAF in 5 s idle; 0 animations 1.4 s after the solve |
| C27 | stretch | OWED | Needs a real mid-range phone (round-1 4× proxy: p95 16.8 ms) |
| C28 | stretch | PASS | Front douses while the back ignites; card rises; no hard cuts |
| C30 | stretch | PASS | High contrast in Settings and `prefers-contrast`; marks survive forced colours |
| C32 | stretch | PASS | The turn: mirrored show-through from the first frame, cursor cleared, ends flat; one world-specific beat |
| C33 | must | FAIL | A blind AI critic named an existing game from the 390 play shot; fix 2 |

**This lens's counts:** 23 PASS · 7 FAIL · 1 OWED · 2 N/A.

## Further nits

- **Desktop card (23-desktop-card.png):**
  - The kicker breaks after a middot ("MERRIN REACH · / WEEK 1 · THE BACK"), and the mono share line wraps to a line that starts with "·".
  - The actions are ragged: Close and Share on one row, then two right-aligned buttons of different widths.
  - A cheap try is `.pz-dlg .pz-kick{letter-spacing:.06em}` at ≥ 1180: 32 characters fit in 253 of 256 px (not verified).
- **Desktop play (34-desktop-mid-solve-1240.png):** Check wraps alone onto a second tools row in the 300 px column.
- **Desktop poster:** "HOW IT WORKS" starts at x 8 while the mast's "@puzzle" starts at x 19 (03-card-1200x630-light.png). The left column is a small text island in a wide cream field.
- **Result card:** the light-mode curve is a band-ink slab (core) and repeats the share line's own ▁…█ curve. Consider hiding one of them.
- **Fold crease:** the crease (`.cn-sheet::after`, z-index 3) runs through the letters in the centre column, for example the E of LANTERN in 11-solve-0300ms-390.png. Dropping it to `z-index:1` would keep it on the paper and under the ink. Check that the stacking still holds.
- **How to play:** six paragraphs of 16 px Archivo with the OTTER example inline. Design-language §8 asks for a worked-example tile. This belongs to the playtester and story lenses; bytes are the limit.
- **Dark play:** with fix 2 the dark cursor is lit paper (#e0d7c2). The grid's focus ring (#a8e1ff) is about 1.1:1 against it, as it was against the old pale-blue cursor. The fill itself is the indicator (75.7 grey ΔE against the word), so this is not a regression.
- **Thumbnail grid:** at 400 px the 1 px cell rules thin to a faint lattice. The airmail edge carries the sheet, so leave it unless bytes free up.

LENS VERDICT: NO-GO
