# Critic report: Crossing Notes (New) — NO-GO (partial: ART DIRECTOR lens only)

**Page:** /home/user/puzzle/games/crossing-notes/page/index.html · **Evidence:** /home/user/puzzle/games/crossing-notes/page/review/round-3/evidence/evidence.json · **Lenses:** ART DIRECTOR only (**this verdict is partial**) · **Date:** 2026-12-11
**Scores (this lens's rows only):** ★ 8/8 · non-★ 3/4 (75%) · craft musts 13/14 (C20 N/A), stretch 3/5 (C21 N/A, C27 OWED) · story: not this lens
**Verdict:** NO-GO. At 390 px, the width most phones have, the clue bar is one line too short for 2 of week 1's 9 clues. Their last word runs through the airmail border and under the keyboard (C07). One change to `fit()` closes it, and it saves 39 B. Everything else this lens gates passes. All four of the round-2 fixes held.
**Core-side (not counted):**
- In forced colours, core's `!important` cursor outline shows on the untouched poster.
- The light-mode result curve is a solid band-ink slab.
- The `@puzzle` mark is 15 px; I count it as core chrome in C25.
**Owed before public release:** C27, a frame-time run on a real mid-range phone (stretch).

**How I tested.**
- **Shared evidence.** I opened every round-3 gather shot: the 12 matrix shots, after-tap, greyscale, forced colours, win and after-copy as owner and anon, reduced motion, and 320. I also opened the builder's shots 01–39, the five blind shots a–e and the 400 px thumbnails.
- **Local probes.** I ran local Chromium probes, with the page patched in memory only. They covered:
  - every house clue's height against the height the page reserves for the clue bar, for all six weeks at 320–1240;
  - the cell states in colour, greyscale and forced colours, light and dark, plus a close-up of the confirmed mark;
  - a type census across the poster, every dialog, play and the card;
  - the solve timeline, and tap-skip at 100, 300, 650 and 760 ms;
  - the 1200×630 geometry, and CVD and contrast maths.
- **Real viewer, my ports 6163/6164.** `emu-qa.mjs` with a steps file on the shipped page and on a patched copy (fixes 1–4), owner and anon, light and dark, 390, plus the win run as anon. Every run passed with 0 errors and `__qa.warnings` [].
- **Where the scratch is.** /tmp/claude-0/s/745098434361/scratchpad/critic-crossing-notes-r3-art-director/
  - The patch files are `fix-clue.repl`, `fix-all.repl` and `fix-all-date.repl`.
  - The patched pages are `proposed/` and `proposed2/`.

## Previous fixes (round 2, this lens)

| # | Round-2 fix | Status | Evidence |
|---|---|---|---|
| 1 | The confirmed mark inside the word (★29, C08) | **HELD** | Typed OARS, then Check this word: four `is-word cn-c` cells. The triangle shows on the wash, on the cursor, in greyscale, in forced colours and in dark. Outside the word it sits bottom-left in ink-muted (art-director-confirmed-held.png). |
| 2 | Postal-violet selection and the airmail-slip clue bar (★12, C33) | **HELD** | Fills measured:<br>• light: cursor #1d153b, wash #b0abd5; paper/wash grey ΔE 21.4, CVD ≥ 21.3<br>• dark: cursor #e0d7c2, wash #070416; sheet/wash grey ΔE 21.5, CVD ≥ 21.6<br>The owner's blind retest passed: the only resemblance is genre-level.<br>Two things remain inside the slip: the clue-height bug (fix 1, latent, see below) and the sky-blue focus ring in dark (fix 3). |
| 3 | `.pz-root{overflow:clip}` (★64) | **HELD** | scrollHeight is 630 at 1200×630 in light and dark. No scrollbar gutter in 03/04 or blind b.png. |
| 4 | The type scale (C25) | **HELD** | Census across the poster, Contents, How to play, Settings, The backs so far, Your gifts, the opener, the maker, play and the card: 12, 14, 15, 16, 17 and 22 px, plus the display title (39/64). At 1200×630: 12, 14, 15, 16, 17, 22, 64. |
| r1-12 | Date on screen (65), declined twice for bytes | **Kept as fix 4** | **The stronger argument:** without it the release misses the non-★ 90% gate (see "Owner questions").<br>**Cost:** core's own `R.daily.fromNumber` makes it 54 B, and that fits today. |

**Round-2 nits:**
- The dark focus ring is now fix 3.
- Unchanged, and listed again under nits:
  - the desktop card's kicker and share-line wrap, and its ragged action row;
  - Check alone on a second row at 1240;
  - "HOW IT WORKS" at x 8;
  - the crease over the letters;
  - core's curve slab.

**Regressions from the round-3 fixes:** none in this lens's rows. The sticky play bar, the Undo pill in the dock (35-undo-chip-320x568.png), the late starter's card (37), the Stuck? line (36) and the visitor label (29/30) are all visually clean.

**Fix 1 is latent, not new.** Round 2 had the same `fit()` code. In local Chromium the round-2 page also reserves 48 px and overflows. The round-2 gather shot showed a 56 px bar, most likely because it measured before Newsreader (which is narrower than its fallback) had loaded. It is visible now in the gather after-tap shot and in the builder's own 36-stuck-offer-390.png.

## Owner questions (round 3): this lens's answers

**The blind-retest levers and the dark ring.** Byte figures are measured on the patched copy.

| Lever | Verdict | Bytes | Why |
|---|---|---|---|
| Keep the envelope edge on the play sheet | **Adopt now (fix 2)** | −22 | The play screen is the one view where the world went quiet: plain cream, no edge (blind a/e). Printing the poster's own edge on the sheet in play brings the airmail object into every mid-solve frame, in both modes. It also stays true through the turn: the edge frames the lit paper and the show-through, and the back lands inside it. |
| A story line on the play screen | Optional; after core 0.2.1 | about +60–120 as its own line | **The room:** at 390×844 there is 120 px (owner frame) to 168 px (full viewport) of bare ground between the sheet and the dock.<br>**What fills it now:** the crossing-clue line, only when the cursor sits on a crossed square.<br>**Proposal:** a stable hook line there would fill the room. Its wording belongs to the story editor.<br>**Not advised:** sharing the `.cn-x2` slot for +32 B, because the line would flip between the hook and the crossing clue as the cursor moves. |
| The clue as a line on the letter, without < > | **Decline the removal.** Optional softer version: +44 | +44 | The < > buttons are the brief's 44×48 previous and next (§3.5), the only control that steps clue by clue on touch. Removing them costs function to lose a genre-level likeness the retest already passed.<br>**The softer version:** `.pz-clue>.pz-btn{border:0;background:none}` turns them into margin marks, so the slip is the only object in the row (art-director-lever-chevrons.png: shipped, light patched, dark patched). It fits in the headroom left after fixes 1–4, or it can wait for 0.2.1. |
| The word as an ink underline or stamp outline | **Decline** | 0 (underline) / ≥ 150 (outline) | **Underline:** an underline-only word has 0 fill ΔE against empty squares, and C08 needs ≥ 15 in greyscale.<br>**Stamp outline:** an outline round a whole run needs first- and last-cell edges (JS, or `:has` chains) and repeats the forced-colours ring.<br>**Why keep the fill:** the wash is now the world's own ink, and it passed the retest. |
| Dark: the sky-blue ring on the cursor | **Adopt now (fix 3)** | +28 | The ring is #a8e1ff on a #e0d7c2 cursor, 1.01:1. It is the last light blue in play and the one cue the testers still read as "that app". Core 0.2.0 already accepts any `PZ.theme.TOKENS` name in `CONFIG.theme.dark`, so this needs no core change. |

**The non-★ 90% gate with 44, 49 and 56 failing: not cleared.**
- **Assumptions:**
  - 31 non-★ rows; 25 is N/A, so 30 are applicable.
  - 59 is OWED, from the human-only list.
  - Statuses are round 2's, with 50 counted as passing now that the Stuck? line is built. The playtester confirms 50.
- **Today:** 44, 49, 56 and 65 fail. That is 25/29 decided = **86.2%** (25/30 = 83.3% if 59 counts against).
- **With fix 4:** row 65 flips for 54 B, which fits now. That gives 26/29 = **89.7%**, still one row short.
- **Fund first:** 65, because it is the cheapest and fits today.
- **Fund next:** 49 (the Help row, 296 B) from the core 0.2.1 migration. That gives 27/29 = **93.1%**, and 27/30 = 90.0% even counting 59 against.
- **Keep declined:** 44 (9 KiB) and 56 (~410 B) can stay declined.
- **If another lens fails one more non-★ row,** a third must flip. 56 is the next cheapest.

**Bytes, and what waits for core 0.2.1.**
- Fixes 1–4 together come to **+21 B**: −39, −22, +28 and +54. That makes the game part 141,164 B, **148 B under** the 141,312 B cap (measured on the patched copy). All four should go in now.
- The optional chevron lever (+44 B), the gift-back postmark nit (+41 B) and a story line can wait for 0.2.1.
- Fix 3 becomes redundant if 0.2.1 ships a separate dark focus colour that is not the glow. Even then, the CONFIG override is the supported route today.

## Top fixes (by player impact)

### 1. [3 · C07 must; brief §3.5 "height reserved for the puzzle's longest clue"] The clue bar is too short for some week-1 clues at 390

**The problem.** `fit()` reserves the clue bar's height from the longest clue *by characters*, and in Newsreader italic that is not the tallest clue. The bar reserves one line for "On in the hut before the first passenger" (40 characters). Two shorter clues need two lines:
- LANTERN: "Hung at the bow until the sun takes over";
- JETTY: "Wooden walkway where the queue forms".

Their last word prints across the 3 px airmail border, and at 390×844 it also prints under the top of the key row. That happens on the first puzzle every stranger plays, at the commonest phone width.

**Evidence:**
- **Local Chromium:**
  - 390×844: bar 638–686, clue text 657–692.
  - 390×640: bar 440–488, text 458–491.
- **Real viewer:**
  - owner 390×640: box 392–440, text 410–443, `fits:false`.
  - anon: box 351–399, text 369–402, `fits:false`.
- **Shots:**
  - art-director-clue-overflow-390.png (top: as shipped);
  - art-director-emu-jetty-390.png (left: as shipped);
  - matrix-owner-step-after-tap.png;
  - the builder's 36-stuck-offer-390.png.
- **Sizes that are fine:** weeks 2–6 already reserve two lines. 360, 375 and 320 reserve two lines. 414 fits.

**Fix.** Replace index.html:3402–3403:
```js
 const t = clue.el.querySelector('.pz-clue-t'), lg = m.entries.reduce((a, x) => (x.clue.length > a.clue.length ? x : a));
 if (mode === 'play' && !done) { t.style.height = ''; clue.el.classList.toggle('cn-long', [...lg.clue].length > 64); clue.set('0', lg.clue); t.style.height = t.offsetHeight + 'px'; }
```
with:
```js
 const t = clue.el.querySelector('.pz-clue-t');
 if (mode === 'play' && !done) { t.style.height = ''; t.style.height = Math.max(...m.entries.map((x) => (clue.el.classList.toggle('cn-long', [...x.clue].length > 64), clue.set('0', x.clue), t.offsetHeight))) + 'px'; }
```
- **What it does:** it reserves the tallest clue, each measured with its own `cn-long` size. `clueUi()` at the end of `fit()` already restores the current clue and its class.
- **Bytes:** −39 B. Nothing else needs to wait for core.

**Verify.**
- **Local, 390×844:** the bar becomes 626–686 with the text at 645–680. The board is unchanged (sheet bottom 446). The dock grows into the empty band.
- **Local, 390×640:** the bar is 56 px, the same as weeks 2–6 and 360×640. The sheet ends at 392 instead of 400, and scrollY stays 0.
- **Real viewer:** owner box 384–440 with text 402–435, and anon 347–403 with text 365–398. Both are `fits:true` (art-director-emu-jetty-390.png, right).
- **Re-run:** `clues2.js` with `RESERVE=max` shows 0 overflows for weeks 1–6 at 320, 360, 375, 390, 414 and 1240.

### 2. [6 · ★12/C33 lever, C24, C32] The play sheet drops the airmail edge, so mid-solve frames lose the world

**The problem.** In play, the sheet is plain cream with a shadow (blind a.png, e.png). The airmail idea survives only in the slip and a 4 px meter. The edge was scoped to the poster in round 1 (my fix 4, owner ruling 2). The testers now ask to keep it, and doing so is a byte saving.

**Evidence:** index.html:87 limits the edge to `.cn-poster .cn-sheet::before`. See art-director-play-390-before-after.png, panels 1 and 3.

**Fix.** Two lines (−22 B in total):
- line 87: `.cn-poster .cn-sheet::before,.cn-back::before{content:""` → `.cn-sheet::before,.cn-back::before{content:""`;
- line 228 (forced colours): `.pz-art::before,.cn-poster .cn-sheet::before,.cn-back::before{display:none}` → `.pz-art::before,.cn-sheet::before,.cn-back::before{display:none}`.

**Verify.**
- **Play:** art-director-play-390-before-after.png, panels 2 and 4 (light and dark).
- **The turn:** art-director-solve-edge-kept-390.png shows 450, 620 and 760 ms and the card. The edge frames the lit paper and the mirrored note, and the back lands inside the same edge.
- **Clearance:** the 5 px edge clears the cells by 8 px at 390 and by 3 px at 320 (pad 8).
- **Real viewer:** PASS in both themes (art-director-emu-jetty-390.png, right).
- **Forced colours:** it still hides the edge.

### 3. [6 · C09, C24] Dark: the grid cursor carries core's sky-blue focus ring

**The problem.** In dark, the focused cursor is a lit-paper square (#e0d7c2) inside a 3 px #a8e1ff ring. The ring is 1.01:1 against the cursor, so it adds no contrast. It reads as a stray pale blue, the window light leaking into play (blind a.png, art-director-play-390-before-after.png, panel 3). In light mode the focus token already equals the cursor fill, so the two merge.

**Fix.** index.html:443:
```js
 dark: { tile: "oklch(.34 .014 80)", ink: "#ffffff", fill: "oklch(.88 .03 88)", mark: "oklch(.13 .04 290)" },
```
becomes:
```js
 dark: { tile: "oklch(.34 .014 80)", ink: "#ffffff", fill: "oklch(.88 .03 88)", mark: "oklch(.13 .04 290)", focus: "oklch(.88 .03 88)" },
```
This adds 28 B to CONFIG.

**Verify.**
- **Tokens:** in dark, `--pz-focus` is #e0d7c2, the ring merges with the cursor (panel 4), and `__qa.warnings` is [] locally and in the real viewer.
- **Other rings in dark:** they become lit paper. The Share ring is 12.0:1 against the card surface and the page-ground ring 13.5:1.
- **Revealed triangles:** they become lit paper, 8.2:1 on the sheet and 14.1:1 on the word. On the cursor itself the triangle is invisible, as it already is in light mode.

### 4. [8 · 65 (non-★), and the release's non-★ 90% gate] No date on screen: the page shows "Week n" and @puzzle but never a date

**Evidence:** the 1200×630 census and every card kicker. Two declines for bytes (rounds 1 and 2) leave row 65 FAIL, and the gate maths above shows the release cannot reach 90% without it.

**Fix.**
- **CONFIG, index.html:381:** `cardHouse: "Merrin Reach · Week {n} · the back",` → `cardHouse: "Merrin Reach · Week {n} · {date}",`
- **GAME, index.html:3622:** `say(U.cardHouse, { n: p.week })` → `say(U.cardHouse, { n: p.week, date: R.daily.fromNumber(7 * p.week - 7, RU.firstWeek) })`
- **What it shows:** each week's own Monday, the day it posts, in ISO form ("2026-12-07"). It reads as a date stamp in the mono kicker, and needs no Date object.
- **Bytes:** +54 B.
- **If the story editor wants "the back" kept:** use `"Merrin Reach · Week {n} · {date} · the back"`, which costs +9 B more and runs two balanced lines at 390.

**Verify.**
- The kicker reads "MERRIN REACH · WEEK 1 · 2026-12-07".
- It is one line at 390 (354 px) and 360 (324 px), and two balanced lines at 320 and in the 1240 side panel.
- The emulator win run as anon passes (art-director-emu-win-fixes-anon-390.png).
- Re-run `check-page`. The SPEC word list needs no change, because `{date}` is optional.

## What a stranger sees (ART DIRECTOR)

**The poster.** It is unchanged and still the strongest frame. A postal-violet band holds a mono-caps title and a two-line italic hook beside a wordless postmark, over a cream onion-skin sheet with its airmail edge. It holds at the 400 px gallery card and the 1:1 crop in both modes (42 words; the title has 33 px a side).

**The play screen.** It now wears the world's own ink: a postal-violet cursor, a lavender wash and an airmail-slip clue.

Two things still let it down, both cheap:
- The slip cannot hold two of the first week's clues at 390 (fix 1).
- The sheet loses its airmail edge the moment you tap (fix 2), leaving 120–170 px of bare ground under a plain cream rectangle on tall phones.

**The signature turn.** It is intact and the best moment on the page. The paper lifts to window light, the note shows through mirrored from its first frame, and the back lands flat at `transform:none`. A tap at 100, 300, 650 or 760 ms ends it clean with 0 animations.

**Name that game.**
- The poster names none.
- The play screen names only the genre: a clue bar with < > over a QWERTY, which both blind testers called "standard crossword controls".
- With fixes 2 and 3, no pale blue is left in play and the airmail object is in every frame.

**Distinctness inside @puzzle.** Against Lantern Beds and Marrowby it stands as round 2 judged it: band, title face, board material and light moment are all clearly apart.

## Quality bar (this lens's rows)

| # | ★ | Lens | Status | Evidence |
|---|---|---|---|---|
| 12 | ★ | A | PASS | Owner's blind retest: PASS, "moderate, genre-level", nothing reaches "basically X"; no look trap (a small black-square-free sheet, not a 15×15 premium board) |
| 29 | ★ | A | PASS | art-director-states-r3.png + confirmed-held: every §3.6 state distinct in colour, greyscale and forced colours, light and dark |
| 30 | ★ | A | PASS | gather: no `PZ.theme` audit warning in light or dark; patched copy also [] (with `dark.focus`) |
| 31 |  | A | PASS | reduced-owner-step-win.png paints the end state; Settings → Motion; tap-skip ends clean |
| 32 |  | A | PASS | critic-owner-step-forced-colors.png: hatched blocks, word ring, Highlight cursor, triangles, slip border; the poster cursor outline is core's |
| 35 | ★ | A | PASS | gather: board fully in view 1 s after ready in every 360/390 run |
| 36 |  | A | PASS | w320-anon-light-320.png: no horizontal scroll, 0/84 small targets |
| 37 | ★ | A | PASS | gather: no untagged target under 44 px; slip chevrons 44×48 |
| 62 | ★ | A | PASS | `<title>` "Crossing Notes", 2 words; genre in the kicker (meta-check WARN is a key-name false positive) |
| 63 | ★ | A | PASS | claude:search 363 chars, 4 sentences, accurate, no names |
| 64 | ★ | A | PASS | 360/390/1240 matrix in both themes + 400 px card: board, title, goal line; 42 words at 1200×630; 1:1 crop whole |
| 65 |  | A | FAIL | "Week n" + @puzzle credit, no date (codes rebuild: selfTest); fix 4, 54 B |

## Premium craft (this lens's rows)

| # | Level | Status | Evidence |
|---|---|---|---|
| C01 | must | PASS | Lines 56–58: dark pre-ready ground + band placeholder; every matrix shot is the poster |
| C04 | must | PASS | gather: no h-scroll 320–1240, 0/84 small targets, zoom allowed |
| C05 | must | PASS | Sheet 374/390 px on the poster and in play at 390×844; the largest object at 1240 |
| C06 | must | PASS | ≤ 2 overlays; chrome is the band's postal ink + paper neutrals; keys are core's well |
| C07 | must | **FAIL** | Clue text 657–692 in a 638–686 bar at 390×844; emulator `fits:false` as owner and anon; fix 1 |
| C08 | must | PASS | Light paper/wash/cursor grey 21.4/53.2/74.6, CVD ≥ 21.3; dark 21.5/75.7/54.2, CVD ≥ 21.6; plus foot, triangles, dashes |
| C09 | must | PASS | One Tab stop, arrows; cursor fill is the indicator (7.9:1 vs wash, 14.1:1 dark); dark ring 1.01:1 on it (fix 3) |
| C10 | must | PASS | Reduced motion paints the end state; the card arrives by opacity |
| C12 | must | PASS | 120 ms breath, 140–380 ms page durations, card ≈ 900 ms, a tap skips |
| C20 | must | N/A | No audio (brief) |
| C21 | stretch | N/A | No music |
| C22 | stretch | FAIL | One material in the look; no named release ζ and no sound |
| C23 | must | PASS | One window light; lines 90–91 unchanged since the round-2 dark-peak measure (letters 4.84:1) |
| C24 | must | PASS | OKLCH inputs, ≤ 10 colours + neutrals; postal ink, airmail red/blue, window light; not a P31 default |
| C25 | must | PASS | 6 sizes (12, 14, 15, 16, 17, 22) + display title; Plex Mono 600 only on title, bar title and card title |
| C26 | must | PASS | gather: 0 rAF in 5 s idle; 0 animations 1.1 s after the solve and after any skip |
| C27 | stretch | OWED | Needs a real mid-range phone |
| C28 | stretch | PASS | Front douses as the back ignites; card rises; no hard cuts |
| C30 | stretch | PASS | High contrast in Settings and `prefers-contrast`; marks survive forced colours |
| C32 | stretch | PASS | The turn: mirrored show-through from its first frame, back ends at `transform:none`, one world-specific beat |
| C33 | must | PASS | Blind retest: genre-level only; my 390 answer: poster none, play only the genre's controls |

**This lens's counts:** 27 PASS · 3 FAIL (C07, 65, C22) · 1 OWED (C27) · 2 N/A.

**Every gate-row failure left in this lens:**
- **C07:** fix 1.
- **Row 65:** fix 4. It is non-★, but it decides the release's 90% gate together with 49.

Nothing else in this lens blocks round 4.

## Further nits

- **Clue orphans.** "Wooden walkway where the queue / forms" and week 6's "…while you deny / it" (38-week6-390x551) each leave one word alone on a line.
  - Fix: append `;text-wrap:pretty` inside the line-137 `.pz-clue-t{…}` rule (+17 B).
  - Fix 1 measures after it, so the reservation stays right.
- **Hint ring on the slip.** The hint draws a 2 px *dashed* ring around the airmail-dashed slip, which reads as a stitched double frame (10-hint-390.png). The brief's dashed outline predates the slip.
  - Fix: line 140, `outline:2px dashed` → `outline:2px solid` (−1 B).
- **Gift backs have no postmark.**
  - Cause: line 3573 clones `pm`, and line 3366 has just set it `hidden` for gifts (16/30 shots: the top right is empty).
  - Fix: replace `pm.cloneNode(true)` with `(c => (c.removeAttribute('hidden'), c))(pm.cloneNode(true))` (+41 B). It can wait for 0.2.1.
- **The builder's card shots are caught mid-turn.** Shots 12, 27 and 37 show the front lit with the back mid-swing. The real end state is the back flat, both in my local runs at 360×640 and 390×844 and in the emulator win shots. Re-shoot them with real time, so the owner reviews the true card.
- **Desktop card (23-desktop-card.png).** Still present:
  - the kicker breaks after a middot;
  - the mono share line wraps to a line starting "·";
  - the actions are ragged.
- **Desktop play.** Check still wraps alone onto a second tools row in the 300 px column.
- **Desktop poster.** "HOW IT WORKS" still starts at x 8 while "@puzzle" starts at x 19.
- **Fold crease.** It still crosses letters in the centre column (`.cn-sheet::after` z-index 3, line 86). Dropping it to `z-index:1` keeps it on the paper and under the ink.
- **Owner reduced-motion win at 390×640.** The play band is half-scrolled under the viewer bar, unchanged since round 2 (reduced-owner-step-win.png).
- **Light result curve.** Core's slab repeats the share line's own curve (core-side).

LENS VERDICT: NO-GO
