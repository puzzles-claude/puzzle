# Critic report: Crossing Notes (New): GO (partial: ART DIRECTOR lens only)

**Page:** /home/user/puzzle/games/crossing-notes/page/index.html (303,514 B on disk, core 0.2.1 / shell 0.3.2) · **Evidence:** /home/user/puzzle/games/crossing-notes/page/review/round-4/evidence/evidence.json · **Lenses:** ART DIRECTOR only (**this verdict is partial**) · **Round:** 4, the final round · **Date:** 2026-12-11

**Scores (this lens's rows only):**
- ★ 8/8.
- Non-★ 4/4.
- Craft musts 14/14 (C20 N/A).
- Craft stretch 3/4 decided (C21 N/A, C22 FAIL, C27 OWED).
- Story is not this lens.

**Verdict: GO.** Every gate row in this lens passes.
- The round-3 gate, C07 (the clue slip), held. I checked it in the real viewer as owner and as anon: all six weeks at 320×568, 360×640, 390×640, 390×844 and 1240×800. That is 540 clue renders with 0 overflows.
- All four round-3 fixes held, and the optional borderless arrows were built.

**One thing should still be fixed before publishing, though no gate row covers it.** On the phone size most people have (390×844), the real viewer cuts off the result card in every week.
- The Time and Help numbers sit under the buttons in weeks 2, 4 and 6 as owner, and in weeks 1–4 and 6 as anon.
- The share preview is always cut, and in week 2 the curve is cut too.
- Fix 1 sizes the card to its content and costs +254 B. I verified it at six phone frames and at 1240.

**Core-side (not counted):** the 1240 forced-colours card has no airmail edge. That is the page's own choice at line 228, and it is fine.
**Owed before public release:** C27, a frame-time run on a real mid-range phone (stretch).

**How I tested.**
- **Shared evidence.** I opened every round-4 gather shot:
  - the 12 matrix shots;
  - after-tap, greyscale and forced colours;
  - win and after-copy, as owner and as anon;
  - reduced motion and 320.
  - I also opened the builder's contact sheet and shots 03, 06, 09b, 12, 21, 23, 25 and 41, and the five blind shots a–e.
- **Real viewer, my ports 6155/6156.** I ran `emu-qa.mjs` with my own steps files. The clock was moved inside the artifact frame, and I reached weeks 2–6 by solving each week and tapping the card's "Go to week n".
  - **`steps-c07.js`:** the slip for every week and size, as owner and as anon. Both runs PASS, with 0 page errors and fonts loaded (Newsreader italic, Plex Mono, Archivo).
  - **`steps-tall.js`:** 390×844 and 1240, owner in dark and anon in light, covering play, hint, Check, a revealed letter and the six cards.
  - **One harness flag.** The owner run reported "frame gone". That came from my own `?m=dark` navigation, which left the harness holding a stale frame. The steps themselves logged no errors.
- **Local Chromium.** I patched the page in memory only. The probes covered:
  - a token dump and a sky-blue scan, light and dark;
  - a type census;
  - forced colours;
  - the bad-cell close-ups;
  - the card fix at 390×796, 390×755, 390×592, 360×551, 320×520, 320×465 and 1240×752.
- **Scratch:** /tmp/claude-0/s/745098434361/scratchpad/critic-crossing-notes-r4-art-director/
  - The patches are `fix-card-final.repl` and `fix-bad.repl`.
  - The real-viewer data is in `emu/c07-*.json` and `emu/tall-*.json`.

## Previous fixes (round 3, this lens)

| # | Round-3 fix | Status | Evidence |
|---|---|---|---|
| 1 | C07: the clue slip reserves the tallest clue | **HELD** | **Real viewer, owner and anon, 6 weeks × 5 sizes:**<br>• 60 size-runs, 9/9 distinct clues each, stepped with the page's own `>` button. That is 540 renders, 0 over.<br>• The slip's height is constant within each size: 56 px at 320/360/390×640, and 60 px at 390×844 and 1240. Week 5 at 390 needs only one line and reserves 48 px.<br>• Text sits 4 px from the top and at least 5 px from the bottom. The gap to the keys is 2 px.<br>**Screenshots:** art-director-c07-slips-6weeks-owner.png and -anon.png. |
| 2 | The airmail edge on the sheet during play, through the turn | **HELD** | The 5 px edge is on the sheet in every play frame, in light (the C07 sheets) and in dark (art-director-emu-dark-play-390x844.png).<br>It frames the back on every card, in both modes. Forced colours hide it (line 228). |
| 3 | The dark focus colour | **HELD** | **Dark tokens in the real viewer:** `focus` = `sel-ring` = `fill` = #e0d7c2. The cursor's 3 px ring merges into its lit-paper fill.<br>**Sky-blue scan:** poster, focused play, hint, Check dialog, revealed letter and wrong letter, in light and dark. 0 hits in play.<br>**The only #a8e1ff left** is the solve halo and the card's lit Share. Both are the brief's light moment (§3.9, §3.10), not a focus colour. |
| 4 | Date on the card kicker | **HELD** | Each week shows its own Monday: 2026-12-07, -14, -21, -28, 2027-01-04 and -11.<br>• One line at 360 and 390.<br>• Two balanced lines at 320 and in the 1240 panel, as I predicted in round 3. Fix 1 makes it one line at 320. |
| opt. | Borderless < > beside the slip | **DONE** | 44×48, no border and no fill. The slip is now the only object in its row. |

**Round-3 nits:**
- **Fixed, both core-side:** the light curve slab (0.2.1 draws it as well, fill and ink) and the forced-colours cursor on the untouched poster.
- **Fixed by workaround 2:** the owner reduced-motion win left the band half-scrolled. It now finishes "instant".
- **Builder's card shots:** re-shot after the turn settles (12, 41).
- **Unchanged:** clue orphans, the dashed hint ring, the gift-back postmark, the fold crease over letters, the desktop card's kicker, share-line wrap and ragged actions, Check alone at 1240, and "HOW IT WORKS" at x 8. They are listed again below.

**Declined items:** rows 44 and 56 belong to other lenses (see the 90% gate below). None of this lens's round-3 items was declined.

## 0.2.1 migration: what I checked

| Change | Verdict | Evidence |
|---|---|---|
| Result sheet: CORE-WORKAROUND 1 (line 164) | **Safe and marked. It does half of what it says.** | **What works:** it sits in the phone media block, marked `/* CORE-WORKAROUND … */`, and its `!important` touches only `max-height`.<br>**The half that works:** at 360/390×640 the line and stats show in every week, as owner and as anon.<br>**The half that does not:** it sizes the sheet to the room under the back, but nothing fits the card's content to that size. At 390×844 the content (465–514 px) is taller than the room (310–436 owner, 310–395 anon). This is fix 1.<br>**Not new in 0.2.1:** round 3 had the same `max(240px,…)` room rule and the same extra button at ≥ 700 px tall. It only shows in the real viewer's 796/755 frames, not in a bare 844 viewport. |
| Win scroll: CORE-WORKAROUND 2 (lines 3634–3636) | **Safe, marked, does what it says** | In 38 card captures in the real viewer, the header was cut 0 times.<br>**Guards:** it acts only if `scrollY`, `y > 0` and `d.open`. It uses "instant" under reduced motion, and it clears `document.onscrollend` after 900 ms. Nothing else on the page uses `onscrollend`. |
| Landmarks: `.pz-play`, region "Progress and tools" | No visual change | Same bar, same tools row. |
| Solid tap ring | Fine | In light the ring is the cursor's own #1d153b; in dark it is #e0d7c2. Both merge into the cursor fill, which remains the indicator (7.9:1 against the wash in light, 14.1:1 in dark). |
| `.is-bad` mark at the top right | **Minor regression on the cursor** | On a plain square it reads well: a 9.7 px triangle, a dashed ring and an underline (builder shot 25).<br>On the cursor square the page's own `.is-bad` colour lands on the cursor fill. The ring and triangle drop to 1.08:1 in dark and 2.27:1 in light. Only the underline is left (art-director-bad-on-cursor.png). This is fix 2. |
| Kicker at 12 px | Fine | The card and poster kickers are Plex Mono 500, 12 px. |
| How to play h3 at 1em | Fine | 16 px Archivo 700, which is already one of the page's sizes. |
| Dark primary = `primary` | **Pass; one leftover** | #68648a: the white label is 5.31:1, the button is 3.47:1 on the ground and 3.09:1 on the dialog surface.<br>**The leftover:** line 125 still draws a 1 px `on-band-2` hairline inside it. It was a boundary for the old dark-on-dark button and now reads as a double edge (art-director-dark-primary-hairline.png). This is fix 3. |
| Forced-colours primary border | Fine | A 2 px ButtonText border on the poster and the card, light and dark. |
| Keyboard `down: true` | No visual change | Key shape, pitch and the 2 px slip gap are unchanged in all 60 slip frames. How it feels is the playtester's call. |
| Clue bar live region | No visual change | — |

**Named regressions in this lens:** two, both minor.
- The bad mark on the cursor square (fix 2).
- The dark primary's hairline (fix 3).
- Neither is a gate failure.

## Owner questions (round 4): this lens's answers

**320×568: the card in weeks 4 and 6 hides the stats under the buttons. This is not a gate failure.**
- **Why:** row 36 asks that the page work at 320 with pinch zoom and no horizontal scroll, and it does. The card scrolls, all three actions are whole, and nothing overflows sideways.
- **What it looks like:** art-director-card-320x568-shipped-vs-fix.png. Left: owner, week 6, with the stats fully hidden. Middle: anon, week 4, with the stats half hidden. Right: week 6 with fix 1, the kicker on one line and the stats still 16 px under.
- **The cause in week 4:** the kicker wraps to two lines at 320 ("MERRIN REACH · / WEEK 4 · 2026-12-28").
- **Cheapest fix: +38 B.** `.pz-dlg .pz-kick{letter-spacing:.06em}` inside the existing `max-width:359px` block (part of fix 1).
  - The kicker becomes one line.
  - **Week 4** then clears in both frames: stats end at 447 with the buttons at 450 (owner, 520 frame), and at 392 with the buttons at 395 (anon, 465 frame).
  - **Week 6** stays 16 px under in both frames: one flick of the card. I tried a 14 px line at 320 as well; it still leaves 11 px.
- **Do not raise the 250 px floor to clear week 6.** At 320 the card already covers the back's last line in weeks 4 and 6 as anon ("…ebbing, quietly."). The brief's "never over the back" already bends here, and Close shows the note.
- **With fix 1,** weeks 1–3 and 5 shrink to 221 px, so at 320 the card sits 29 px lower and more of the note shows.

**The two CORE-WORKAROUNDs:** see the table above. Both are safe and marked. Number 2 does exactly what it says. Number 1 needs fix 1 to finish the job.

**Trade dress (blind a–e): PASS.** The likeness stays at genre level.
- **What the blind shots show:**
  - a postal-violet band with a mono-caps kicker and an italic hook beside a wordless postmark;
  - a cream sheet with an airmail edge, and an open crossword with no black squares;
  - a postal-violet cursor with a lavender word wash;
  - an airmail-dashed clue slip.
- **Queens:** it shares nothing. There are no coloured regions, no crowns and no brand blue.
- **Big-paper minis:** it shares no trade dress. There are no black blocks, no yellow cursor and no blue word bar.
- **What is left:** only the genre's controls: a clue bar with < > over a QWERTY.

**The non-★ 90% gate, with 44 and 56 failing: it clears, with no spare row.**
- **The counting:**
  - 31 non-★ rows; 25 is N/A, which leaves 30.
  - 60 and 61 are OWED, from the human-only list, so 28 are decided.
  - This lens's 31, 32, 36 and 65 all pass.
- **If every other lens's non-★ row passes:** 26/28 = **92.9%**.
- **Any one more non-★ failure** makes it 25/28 = 89.3%, which misses.
- **If OWED rows counted against,** it would be 26/30 = 86.7%. Round 3 counted them out, and so do I.

## Ranked fixes (this lens)

### 1. The result card overflows on tall phones in the real viewer (C04/C07 spirit; no gate row). +254 B

**Evidence.**
- **art-director-card-390x844-shipped-vs-fix.png:**
  - Left: the real viewer, owner, dark, week 4. Only the top of the curve shows, the stats are under the buttons, and a scrollbar appears.
  - Middle: anon, light, week 6. The line runs straight into the buttons; Time and Help are hidden.
  - Right: the same frame with the fix.
- **Measured shipped, at 390×844:**
  - Card content is 465–514 px against a max height of 310–436 (owner) and 310–395 (anon).
  - The stats are covered in weeks 2, 4 and 6 (owner) and weeks 1, 2, 3, 4 and 6 (anon).
  - The share preview is cut in all weeks.
- **Cause, two parts:**
  - Line 190 compacts the card only under `max-height:699px`.
  - Line 3640 adds a fourth button (a second action row) at ≥ 700 px, where the room under the tall sheet is small.

**Change: measure the card, not the screen.** These three replacements are what I tested in `fix-card-final.repl`.
- **index.html:190, replace the whole line:**
  `.pz-dlg.cn-tight .pz-share,.pz-dlg.cn-tighter .pz-curve{display:none}.pz-dlg.cn-tight :is(.pz-kick,h2){margin-bottom:4px}.pz-dlg.cn-tight .pz-line{font-size:15px;line-height:19px}.pz-dlg.cn-tight .pz-stats>div{display:flex;gap:6px;align-items:baseline}body:has(.pz-dlg[data-pz-dialog=win][open]) .cn-after{visibility:hidden}`
  - The `.pz-dlg.` prefix is needed. Line 189's `.pz-dlg[data-pz-dialog=win] .pz-share{display:block}` beats a plain `.cn-tight` selector.
  - The `.cn-after` rule matters too. Once the card shrinks to its content, the inert after-bar (Show the answers / Result / Make a gift) would otherwise peek out between the back and the card, giving a second "Make a gift".
- **index.html:3640, replace** ` if (g || innerHeight >= 700) cp.after(extra); // short phones keep the stats in view` **with two lines:**
  ` cp.after(extra); const over = () => d.scrollHeight > d.clientHeight; // too tall for its room: drop the preview, then the curve`
  ` if (over()) { d.classList.add('cn-tight'); g || extra.remove(); if (over()) d.classList.add('cn-tighter'); }`
- **index.html:191:** `@media (max-width:359px){.pz-acts .pz-icon{display:none}}` → `@media (max-width:359px){.pz-acts .pz-icon{display:none}.pz-dlg .pz-kick{letter-spacing:.06em}}`
- **Bytes:** +63, +153 and +38, so +254 B in total. That fits the 300 KiB page cap and the 138 KiB game-part cap.

**What it does.** It drops the share preview first. The preview repeats the stats, and the brief's card (§3.10) does not list it. If the card is still too tall, it drops the curve. The journal button goes only when the card is tight, which is what short phones do today. Gift cards keep their turn button.

**Verify.** Run `cards-local.js` and check `scrollHeight` against the action rows. Measured with the patch:

| Frame | Card | Stats vs the action row |
|---|---|---|
| 390×796 (owner) | Weeks 1–5 keep the curve (art-director-card-fix-w2-390x796.png); week 6 drops it | Every week clear (stats 689–714, row at 726) |
| 390×755 (anon) | Weeks 1–5 keep the curve | Every week clear (648–673, row at 685) |
| 390×592 | Weeks 1 and 3 now keep the curve, which they lose today | Clear |
| 360×551 | — | Every week clear |
| 320×520 and 320×465 | Kicker on one line | Week 4 clear; week 6 still 16 px under (see the owner answer) |
| 1240 | Untouched: `tight` false, four buttons (art-director-card-1240-unchanged-by-fix.png) | — |

Then re-run the emulator win run as anon at 390×844, and open one gift card to see the turn button kept.

### 2. A wrong letter under the cursor loses its ring and triangle (C07 marks 3:1, ★29 spirit). +124 B

**Evidence.** In art-director-bad-on-cursor.png the shipped dark cell shows a salmon ring and triangle at 1.08:1 on the lit cursor; light shows red on violet at 2.27:1. Only the underline survives. Core's own `.pz-cell.is-filled.is-bad` already switches to `on-fill` for this reason; the page's line 107 wins over it on the cursor.

**Change.** index.html:107: append `.cn-play .is-current.is-bad{outline-color:var(--pz-on-fill)}.cn-play .is-current.is-bad::after{background:var(--pz-on-fill)}` after the existing rule.

**Verify.** I tested it locally with `fix-bad.repl`. The ring and triangle become #1a160b on #e0d7c2 in dark (12.6:1) and #faf9ff on #1d153b in light (16.4:1). The underline stays and there are no page errors (right-hand panels of the screenshot).

### 3. The dark primary has a leftover hairline (C24/C06 polish). −87 B

**Evidence.** art-director-dark-primary-hairline.png shows a light 1 px rim inside the lavender "Make a gift" on the dark poster. The fill is already 3.47:1 on the ground.

**Change.** index.html:125: delete the line `[data-pz-mode=dark] .cn-pb .is-primary{box-shadow:inset 0 0 0 1px var(--pz-on-band-2)}`.

**Verify.** Run the poster at 390 dark and the theme audit. The button should read as one flat lavender pill.

### 4. The hint draws a dashed ring around the dashed slip (C06). −1 B

**Evidence.** In the hint frames (emu/tall-*-hint.png), the 2 px dashed focus-colour ring sits 2 px outside the 3 px airmail dashes, which reads as a stitched double frame.

**Change.** index.html:140: `outline:2px dashed var(--pz-focus)` → `outline:2px solid var(--pz-focus)`.

**Verify.** In a hint screenshot, light and dark, the slip should have one airmail edge with a plain ring outside it.

### 5. One-word orphans in the slip (C25 polish). +17 B

**Evidence.** The C07 sheets show "…where the queue / forms", "…while you deny / it", "…the right one went / home" and "…the hut / floor".

**Change.** index.html:137: in `.pz-clue-t{…;background:var(--pz-cell)}`, add `;text-wrap:pretty` before the `}`.

**Verify.** Re-run `steps-c07.js`. `fit()` measures after this, so the reserved height stays right. Check that no clue gains a line.

### 6. The fold crease runs over the letters (C23). 0 B

**Change.** index.html:86: `.cn-sheet::after{…;z-index:3;…}` → `z-index:1`.

**Verify.** At 390, the centre-column letters should sit over the crease, not under it.

## What a stranger sees (ART DIRECTOR)

**The poster.** It is still the strongest frame. A postal-violet band carries a mono-caps title, an italic hook and a wordless postmark, above a cream onion-skin sheet in its airmail edge. In dark, the lavender "Make a gift" now reads as a button, not a hole. It holds at the 400 px card and at the 1:1 crop in both modes.

**Play.** The world now holds on every frame: airmail edge, violet cursor, lavender wash, airmail slip, and borderless arrows that read as margin marks.
- The slip fits every clue in every week, from 320 to 1240, as owner and as anon.
- Dark play has no pale blue left.

**The signature turn.** It is still the best moment: the back lands flat and lit, framed by the same airmail edge.

**Then the card.** On the phone most people hold, the card clips its own result: Time and Help sit under the buttons, and the curve is cut in half. It is the only frame that looks unfinished, and it is the last one a player sees. Fix 1 closes it.

**Name that game.**
- The poster names none.
- The play screen names only the genre: a clue bar with < > over a QWERTY.
- The trade dress (band, postmark, airmail edge, violet ink) belongs to no known game, Queens included.

**Inside @puzzle.** It is distinct from Lantern Beds and Marrowby on band, title face, board material and light moment.

## Quality bar (this lens's rows)

| # | ★ | Lens | Status | Evidence |
|---|---|---|---|---|
| 12 | ★ | A | PASS | No look trap: a small sheet with no black squares, not a 15×15 premium board. Blind a–e are genre-level only. |
| 29 | ★ | A | PASS | Gather greyscale: every §3.6 state is distinct. Wrong letters carry a dashed ring, a top-right triangle and an underline, and the underline survives on the cursor (fix 2 restores the rest). |
| 30 | ★ | A | PASS | Gather: no `PZ.theme` audit warning in light or dark. The token dumps match the shipped CONFIG. |
| 31 |  | A | PASS | The reduced-motion run passes and paints the win end state. Workaround 2 scrolls "instant" under reduce. |
| 32 |  | A | PASS | Forced colours (gather and local): hatched blocks, word ring, Highlight cursor, triangles, slip border, and a 2 px primary border. |
| 35 | ★ | A | PASS | Gather: the board is fully in view 1 s after ready in every 360/390 run. |
| 36 |  | A | PASS | 320 anon: no horizontal scroll and 0/84 small targets. Real viewer at 320×568: the slip fits and the card scrolls (week 6 needs one flick). |
| 37 | ★ | A | PASS | Gather: no untagged target under 44 px. The arrows are 44×48, and the keys use the dense exception. |
| 62 | ★ | A | PASS | `<title>` "Crossing Notes" is 2 words. The genre appears in the kicker "Merrin Reach crossword", so the meta-check WARN is a key-name false positive. |
| 63 | ★ | A | PASS | claude:search: 363 characters, 4 sentences, accurate. "Merrin Reach" is coined. |
| 64 | ★ | A | PASS | All 12 matrix shots, plus blind b (1200×630) and d (1:1): board, title and goal line, with no overlay, in both themes. |
| 65 |  | A | PASS | The card kicker carries the week and its date, and @puzzle is the credit. selfTest round-trips the gift code. |

## Premium craft (this lens's rows)

| C | Level | Status | Evidence |
|---|---|---|---|
| C01 | must | PASS | Every matrix shot is the composed poster, at 360, 390 and 1240, light and dark. |
| C04 | must | PASS | Gather: no horizontal scroll from 320 to 1240, 0/84 small targets, zoom allowed. |
| C05 | must | PASS | The sheet is 374/390 px wide on the poster and in play. At 1240 the 374×520 sheet is the largest object. |
| C06 | must | PASS | At most 2 overlays. The chrome is the band's postal ink plus paper neutrals. |
| C07 | must | PASS | **The round-3 gate.** 540 slip renders in the real viewer, 0 over (sheets). Text is at least 12 px and instructions at least 14 px. The audit is clean. |
| C08 | must | PASS | Greyscale and CVD state ΔE are unchanged from round 3 (≥ 21.3), plus foot, triangles and dashes. The new top-right triangle adds a shape. |
| C09 | must | PASS | One Tab stop and arrow keys. The cursor fill is the indicator (7.9:1 in light, 14.1:1 in dark). The button ring is #1d153b in light and #e0d7c2 in dark, both ≥ 3:1. |
| C10 | must | PASS | Reduced motion paints the end state, and the card arrives by opacity. |
| C12 | must | PASS | The page's own durations run 50–180 ms (`--pz-dur` 180, fast 100, breath 120). Core's .42 s press spring and .45 s meter are unchanged since round 3. |
| C20 | must | N/A | No audio (brief). |
| C21 | stretch | N/A | No music. |
| C22 | stretch | FAIL | One material in the look, but no named release ζ and no sound (rows 44/56 declined). |
| C23 | must | PASS | One window light. The light moment and the halo are unchanged. |
| C24 | must | PASS | OKLCH inputs: postal ink, lavender, airmail red and blue, glow, bad, lit paper, plus neutrals. That is ≤ 10, and none is a P31 default. |
| C25 | must | PASS | Census: 12, 14, 15, 16, 17 and 22 px plus the display title (39). Plex Mono 600 appears only on the titles, and live numbers are tabular. |
| C26 | must | PASS | Gather: 0 requestAnimationFrame calls in 5 s idle. |
| C27 | stretch | OWED | Needs a real mid-range phone. |
| C28 | stretch | PASS | The front douses as the back ignites, then the card rises. No hard cuts. |
| C30 | stretch | PASS | Marks survive forced colours, and the primary border is new. The `prefers-contrast` theme carries over from round 3; I did not re-shoot it. |
| C32 | stretch | PASS | The turn, re-seen in 12 real-viewer cards. |
| C33 | must | PASS | Blind a–e: genre-level only. My own 390 answer: the poster names no game, and play shows only the genre's controls. |

**This lens's counts:** 29 PASS · 1 FAIL (C22, stretch, not a gate) · 1 OWED (C27) · 2 N/A.

**Every gate-row failure left in this lens:** none.

## Further nits (the owner decides)

- **Gift backs have no postmark.** Line 3588 clones `pm` after it has been hidden for gifts (story-editor-gift-card-390.png: the top right is empty). Fix: `(c => (c.removeAttribute('hidden'), c))(pm.cloneNode(true))`, +41 B.
- **Desktop card (1240):**
  - the kicker breaks after "Merrin Reach ·";
  - the share line wraps to "· Week 2";
  - the actions are ragged over three rows.
  - Tracking will not fix the kicker in a 256 px panel.
- **Desktop play.** Check still wraps alone onto a second tools row (art-director-c07-slips-6weeks-owner.png, 1240 column; emu/slip-owner-w2-1240x800.png).
- **Desktop poster.** "HOW IT WORKS" starts at x 8, but "@puzzle" starts at x 19 (blind b).
- **320 play bar.** The title truncates to "CROSSING…" beside four tools. There is no cheap type fix, because a smaller size would add a 7th size.
- **The card's lit Share is sky blue in both modes.** That is the brief's light moment, not a focus colour, and I kept it. It is the one #a8e1ff object a blind tester could still associate with other apps.

LENS VERDICT: GO
