# Lantern Beds: judge's verdict and build brief

**Verdict: build D3 The Moth Book, with a darker umber band, a fix-list for its dark board and moth layer, and three grafts. Weighted scores: D3 84, D2 76, D1 72 (of 110).**

| # | Criterion (weight) | D1 Frostwatch | D2 Lighting Plan | D3 Moth Book |
|---|---|---|---|---|
| 1 | First-open wow (×2) | 7 | 7 | 8 |
| 2 | Light moment (×2) | 5 | 6 | 9 |
| 3 | Story (×2) | 7 | 8 | 9 |
| 4 | Playability at 360 (×2) | 7 | 6 | 6 |
| 5 | Build risk and bytes (×1) | 8 | 7 | 7 |
| 6 | Remixability (×1) | 6 | 8 | 6 |
| 7 | Longevity (×1) | 6 | 7 | 7 |
| | **Weighted (of 110)** | **72** | **76** | **84** |

My renders are in `shots/judge-first-frames.png`, `judge-posters.png`, `judge-solve.png`, `judge-play-360.png` and `judge-1240.png`, plus single frames in scratch. I made them with Playwright using file URLs, `colorScheme` and `data-theme`.

**Evidence**
1. **Wow.**
   - D3's card is the only one with light in it: a glow behind the title and resting moths. It is also the warmest at 380 px.
   - D2's tracked caps read best at 380 px, but its handwritten hook turns to noise.
   - D1 is elegant but cool, and its plum branch sits outside the 1:1 crop.
   - All three posters show an empty pastel map, which is close to Queens. The first-visit board below fixes this.
2. **Light.** I measured the OKLab distance between light inputs.
   - D1's ice light is .012 from Fernprint and .018 from Marrowby D3's daylight, so it is a twin of both. Its sweep-then-reveal also copies Fernprint's choreography. At 300 ms the whole board whites out (judge-solve).
   - D2's rose is .062 from Marrowby D2. Its lanterns lighting up is Lantern Garden's own image, and its light-mode dusk muddies the board.
   - D3's actinic violet is at least .10 from every light in C2 and in the six options of the other two games. Its moths are the only beat in the set where something arrives in the light. It fits the fiction and plays only after the solve.
3. **Story.**
   - D3 has two hands fifty years apart, real moth names, records and firsts.
   - D2 has two hands, humour and a good range of clients.
   - D1 is tense, but every b line ends "Minus N".
4. **Playability.**
   - D1 has the best dark board (ink 5.1–8.5:1).
   - D3, as mocked, has dark ink at 4.7:1 and walls at 3.7:1.
   - D3's moths overflow the page: scrollWidth is 409 at 390 px in s300 and 391 later.
   - D3's card overlaps the board by 5 px at 360×640 and 15 px at 390×844 (measured).
   - In all three, the hook disappears at 360×640 (8 words against 18–22 at 390), Hint wraps to a second row at 360 (`d3-mid-light-360x640`), and 8×8 squares are 41 px at 360.
5. **Build.**
   - D3's moths need no new primitive: one core `ignite` per moth with a translate `from`. They do need art, a setting and tally data.
   - D2 adds two fonts and a stamp.
6. **Remix.** D2's event plan retargets naturally to an owner's own party. D1 and D3 are personal fictions with data in them.
7. **Longevity.** D3 and D2 have records, firsts and arcs. D1's readings get formulaic.

The creative agent ranked D1 first, for "drawing the rule". I disagree. The thaw is clever, but it is Fernprint in another coat. It is also the most crowded colour slot across all three games, and it greets the solve with a white-out.

---

## 2. The pick and the grafts

**Pick: D3 The Moth Book.** Gran's moth trap and her book of ticks. Light every bed correctly and the moths come in to your lanterns. The morning count goes in the book under hers.

**Grafts**
1. **Reach squares (from D1).**
   - *What:* each placed lantern draws a thin rounded square round its 3×3 no-touch zone.
   - *Where:* the board overlay, in D3's style as the lantern's light: 1.5 px, `ink-muted` at 45%.
   - *Why:* it is accurate to the rule, which D2's circles are not. It uses only the player's own marks, and How to play explains it in the world's terms.
2. **Dark board recipe (from D1/D2).**
   - *What:* dark tints at L .36–.42 with walls and dots in light ink.
   - *Where:* the dark region tokens.
   - *Why:* D3's L .52 tints with black walls only just pass. The new set meets the core audit's ink 7:1 on every region.
3. **Title-block colophon (from D2).**
   - *What:* a record line at the foot of Gran's list: "Trap: Gran's, since 1974 · Book: ink and pencil · Nights: {done} of {total}".
   - *Why:* it is the jury's colophon graft, in this world's voice.

---

## 3. BUILD BRIEF

### 3.1 World name and hook
- **Name:** Lantern Beds (page title unchanged). The world is "The Moth Book".
- **Hook (12 words):** "One lantern to every row, column and bed. The moths will come."
- The piece stays a **lantern** everywhere: title, rule, hints, screen reader. Gran's trap is the story's lamp.

### 3.2 World inputs (core 0.2 `CONFIG.theme`)
| Input | Light (as given) | Dark (core derives it; listed to check) |
|---|---|---|
| band, night umber | `oklch(.23 .05 48)` #2f1506 | .23 .0425 48 |
| tile | `oklch(.955 .015 75)` #f6efe5 | .255 .012 75 |
| ink | `oklch(.22 .03 50)` #26160e | .955 .01 50 |
| fill (lantern plate, night violet) | `oklch(.29 .035 290)` #2b283c | .74 .035 290 (#aaa8c0) |
| glow (actinic) | `oklch(.88 .09 292)` | same |

- **Bed tints** are core `region-1..4`, set through `theme.light` and `theme.dark`. The engine's tint index *k* maps to region *k+1*.
  - Light: primrose `#eee5ae`, rosebay `#eec1d3`, fern `#cce2b7`, heather `#cfc0e2`.
  - Dark: `#554e25`, `#5b3546`, `#394f2d`, `#413754` (OKLCH .42/.06/100, .38/.06/352, .40/.06/135, .36/.05/300).
  - Measured: ink 7.3–9.7:1 dark and 10.2–13.7:1 light; plate 3.6–4.8:1 dark; minimum pair ΔE .041.
  - The core audit must report 0 notes.
- **Patterns, fixed per tint:** freckles, scallops, lattice, plain.
- **Walls:** 3.2 px in `ink` (2.8 px at 9×9), with 1 px hairlines inside each bed.

**Why the band moved** from .27/.04/52 to .23/.05/48: the old band was .032 from Marrowby D2's chocolate and .038 from Crossing Notes D2's charcoal. The new one is .070 and .047 away, and .13 from Lantern Garden's oxblood.

**Cross-game guard rails** (whatever the other two games pick):
- Lantern Beds owns night umber plus actinic violet.
- Lantern Beds must never use:
  - a pale cool or daylight light (h 195–245, C ≤ .06, L ≥ .88: Fernprint, Marrowby D1 and D3);
  - a rose light (h 10–20: Crossing Notes D3, Marrowby D2);
  - an amber light;
  - a slate, teal or green band (h 160–250: Crossing Notes D1 and D3, Marrowby D1, C2's Marrowby and Fernprint);
  - a near-neutral charcoal band.
- For the other judges:
  - Marrowby D2's chocolate band sits exactly at our .07 floor. Do not lighten it toward .27.
  - Marrowby D3's violet is a saturated ink fill, not a light. That is acceptable, but keep it off any glow.

### 3.3 Fonts
- **Fraunces** (opsz 144, wght 620, SOFT 60), display only: the title and the card title.
- **Newsreader** italic 400: the hook, Gran's notes and the log.
- **Archivo:** all UI, with tabular figures.
- Request each family by Google Fonts `<link>` at the narrowest axes, with `display=swap`.
- Reserve the band's line heights so a font swap never moves the board.
- Six sizes: 12 (kicker caps), 14 (meta), 16 (body, notes, buttons), 22 (card title), 26 (stats), and the title at `clamp(36px, 13vw, 76px)`.

### 3.4 First frame
| | 360×640 | 390×844 | 1240×800 |
|---|---|---|---|
| Band (dark in both modes) | Mast 40 px (@puzzle, Contents). Kicker 11–12 px. Title 40 px, one line. **The hook must show** (15 px, at most 2 lines). | Mast 44 px. Kicker 12 px. Title ≈52 px. Hook 16 px, at most 2 lines, 32ch. | Band 230 px, title 76 px centred, hook 18 px. |
| Art | A static radial glow behind the title (glow at 18% to 0). Two resting moths in the top row, 14–16 px, ≥12 px from any text. Nothing animates. | same | same |
| Board | Top ≈150, width 328, bottom ≤480. | Top ≈190; width `100% − 32px`. | Centred, the largest object (≈540 px at 7×7). |
| Below the board | A reserved block for the meter, caption and tools. It is empty until the first tap, then fades in (150 ms opacity). | same | Side columns empty until the first tap. |

- The board overlaps the band's lower edge by about 1.5 rows.
- At most 25 words above the fold.
- **Card:** the 1200×630 thumbnail is the first frame on a fresh device, which is tutorial 1 (§3.11). Keep the title whole inside the centred 1:1 crop, and nothing important within 24 px of its edges.

### 3.5 Play layout and controls
- **Order on a phone:** band → board → meter (10 ticks, "4 of 7 lanterns", capped at 92% until solved) → caption (two reserved lines) → tools → week strip.
- **At ≥1180 px:**
  - left column: How to play, then the Gran's list preview;
  - right column: meter, caption, tools, week strip, and the card as a side panel.
- **Tools, in one row at ≥340 px** (wrap allowed at 320):
  - Undo and Redo (44 px). Their labels name the move ("Undo: lantern at row 2, column 3"), and history is unlimited.
  - A segmented switch with the hidden legend "A tap sets": [Lantern] [Dot], default Lantern, at most 178 px at 360.
  - Hint (44 px).
- **Input** (no engine change):
  - A tap does the selected tool: `{type: 'lantern' | 'dot'}` as a toggle.
  - A hold of 450 ms, or a right-click, does the other one.
  - A drag paints dots (`paint`; it clears dots when the stroke starts on a dot).
  - Map core's `primary` to the tool, `secondary` to the other mark, and `clear` to set empty.
  - Relaxed boards pass `autoDots`.
  - Keys: arrows move, Space sets a lantern, X sets a dot, Backspace clears, Shift+arrows paint, H is Hint.
- **Week strip:** seven 44 px day buttons with 3 px gaps under 380 px. Each shows the weekday, the date and a lane icon: Still (a level line), Warm (a lantern with rays), Thundery (a cloud and bolt), New moon (a disc). States: solved (a small filled plate), today (a ring), future (disabled). A past day opens that day's daily, within `archiveDays`.
- **Contents**, with page numbers on the right:
  - How to play: a worked example on a recessed 4×4 tile showing one lantern, its reach square, its row, column and bed. Caption: "A lantern's light covers its row, its column, its bed and the eight squares around it. No other lantern may stand in that light."
  - Gran's list ("Night 4 of 35")
  - This week
  - Practice gardens (Still night, Warm night, Thundery night, New moon)
  - Check my marks
  - Show the answer (behind a confirm)
  - Settings
  - Statistics
- **Settings rows:**
  - Gran's notes (on/off)
  - Moths at the solve (on/off)
  - Show each lantern's reach (on)
  - Bed letters
  - Timer
  - Colours (High contrast)
  - Motion
- **Precision loupe:** see §3.14, ruling 3.

### 3.6 Cell states
| State | Look | Non-colour cue |
|---|---|---|
| Empty | Bed tint, the bed's pattern, hairline | Pattern; walls carry the beds |
| Dot | An ink disc, 19% of the cell | Shape |
| Lantern | A plate (62–70%) in `fill`, a 2 px ring, a lantern glyph (cap, body, three short rays; never a crown or star) in `on-fill` | Shape |
| Given lantern | As a lantern, plus a static halo (glow at 35%, no motion); cannot be changed | Halo, and "given" spoken |
| Reach (graft 1) | A 1.5 px rounded square round each placed lantern's 3×3 | Hidden at the solve |
| Conflict (rules) | C2's 3 px dashed square in `bad` on each lantern involved, a dotted chain (1.5 px, dash 1 3) between them, and the caption naming both. A full unit gets a dashed outline. | Dash pattern |
| Checked wrong | Dashed square plus a corner notch (core `is-bad`); clears on the next edit | Notch |
| Hint target | Solid 4 px `focus` outline round the cell or bed. Never pulses. | Width |
| Focus / press | 3 px ring / `.is-down` (1.5 px, .965), set again after each re-render | — |
| Revealed | Hollow plates (ring only) | Shape |

- **Forced colours:** squares Canvas; walls, letters and dots CanvasText; plate inverted; the fx layer and moths hidden.
- **High contrast:** bed letters on, 2 px ink cell borders, patterns at 70%.

### 3.7 Hints
- The Hint button climbs the engine ladder one rung per press:
  1. "Look at bed C." plus the outline.
  2. The reason sentence.
  3. The cells outlined.
  4. The step applied, which counts as help.
- With any wrong mark, the rungs route to "One mark is wrong. It is outlined."
- Text goes in the reserved caption line. The board moves 0 px.
- Check (rung 5) is in Contents. Reveal (rung 6) is behind a confirm and is followed by no light moment.

### 3.8 The light moment: "The moths come in"
This uses `PZ.feel.solve(compose, {cardAt: 800})` and `PZ.feel.fx(grid, n, n)`. The moths are `<i class="lb-moth">` nodes inside the fx layer. The game CSS sets `.pz-fx{overflow:clip}`.

- **Moths drawn:** min(tally moths, lanterns) on the board, plus 2 in the band if the tally exceeds the lantern count. With no tally (tutorials, practice, codes), one moth per lantern.
- **Rest pose:** the moth sits in the upper-right quadrant of **its own lantern's cell**, 0.46 cell wide. Its seeded rest angle (−25°…25°) goes on the inner `<svg>`. Only the outer `<i>` animates, so nothing snaps at the end.

| ms from last move | Frame | Call |
|---|---|---|
| 0 | The plate appears at once. Meter goes to 100%. Caption and live region: "Every bed has its lantern." | — |
| 0–120 | Held breath (core default) | — |
| 120 | The reach squares fade. Halos rise in reading order (not fill order: that is Lantern Garden's). | `L.douse(reach, {step: 0, dur: 160})`; `L.ignite(fxCells, {step: 30, max: 180, dur: 320, from: 'scale(.6)', cls: 'lb-halo'})` |
| 240 | Moths leave the board's edge nearest each lantern: they fade in and translate, ease-out | Per moth k: `L.ignite(el, {from: 'translate(dx,dy)', dur: 400, delay: 120 + k·s})`, with s = min(30, 240/(N−1)) |
| 420 | The band moths settle | `L.ignite(m, {from: 'translate(0,-10px)', dur: 360, delay: 300 + k·60})` |
| 800 | The card opens below the board (opacity plus an 8 px rise, 150 ms). Focus goes to the primary. | `cardAt` |
| ≤880 | The last moth is at rest. 0 animations running afterwards. | — |

- A tap or key at any time finishes everything and opens the card (core).
- **Reduced motion:** core paints the end state (halos on, moths at rest) and holds 300 ms. The card enters by opacity only.
- **A restored solve:** `PZ.feel.still(compose)`.
- **Moths off:** halos only.
- **Leaks:** nothing glows before `isSolved`. The halos are post-solve, and the tally is story data.
- **Light-mode halo:** a radial `::before` at inset −40%, using the glow colour plus a 2 px violet ring, so it reads on pale tints.

### 3.9 Result card
- **Kicker:** "Night 4 · Warm night".
- **Title** (Fraunces 22): "Morning: 24 moths, 11 kinds", from `tally`; otherwise "Morning".
- **Line:** note a (muted italic), then note b (italic).
- **Light curve:** an SVG on the band colour.
- **Stats:** Time, Lanterns, Hints. Tabular figures that count up over 420 ms.
- **Buttons:** Close, Copy, and **Practice garden** (primary). Under the line, a text link: Gran's list.
- **Tutorial card:** the line is `notebook.solved`, and the buttons are [Tonight's garden] and [Next garden] (primary).
- **After help:** the line is `notebook.helped`. After Reveal there is no celebration.
- **Placement:** a bottom sheet with **0 px** overlap of the board at every size from 320 to 1240. Scroll the band away first.

### 3.10 Share text (never a grid, a bed or a position)
```
Lantern Beds · Night 4 · Warm night
▁▂▃▃▄▅▅▆▇█ 3:12
no hints · 24 moths, 11 kinds · @puzzle
```
- **Alt text:** "Lantern Beds, night 4, warm night: solved in 3:12 with no hints. Morning count: 24 moths, 11 kinds."
- **Variants:** "1 hint" / "{n} hints" / "shown". Drop the tally when notes are off.
- **Practice and codes:** "Lantern Beds · Practice · Thundery night" and "Lantern Beds · A friend's garden · 9×9".
- **Bars:** 10, from lanterns placed after each move, capped at .92 until solved.

### 3.11 Story delivery and first visit
- **Band line:** the hook until the device solves its first daily, then that night's note a.
- **Card:** a + b plus the tally (§3.9).
- **Live region:** "Every bed has its lantern. The moths come in." once; the dialog label carries b.
- **Gran's list (journal):**
  - Contents opens a dialog titled "Gran's list, and mine", with the dek "Her ticks are in ink, from 1974 on. Mine are in pencil." and a drop cap.
  - It shows the current week, Mon–Sun, with an "Earlier weeks" pager.
  - Solved nights show a, b and the tally, with a pencil tick.
  - Past unsolved nights show a and a button, [Set the lanterns].
  - The next night shows "Tomorrow night."
  - The colophon (graft 3) sits at the foot. Text only, via `textContent`.
- **Skip story:** Settings → Gran's notes off. The band then shows `text.subtitle`, the card title becomes "Every bed has its lantern", and the share has no tally. The list stays readable.
- **No notes** on tutorials, practice or codes.
- **Weekday guard:** if `notes.length % 7 === 0` and `dailyStart` is not a Monday, push to `__qa.warnings` and the console: "CONFIG.rules.dailyStart is a {day}, so the notes land on other weekdays than written. Fix: use a Monday such as 2026-12-07."

**First visit**
1. A fresh device opens **tutorial 1, "First light"**: 4×4, three given lanterns glowing, one bed dark. The kicker reads "First light · 1 of 5". One tap with the Lantern tool solves it (C18: ≤30 s).
2. The idle demo runs on tutorials 1–2 only (`PZ.feel.demo`):
   - It starts after 5 s idle, then once more 12 s later, at most.
   - The givens' reach squares and their rows and columns `expose` in 70 ms steps (≤900 ms), leaving one square unlit.
   - Any input cancels it within one frame.
3. Each tutorial card offers [Next garden] or [Tonight's garden].
4. **Fri/Sat offer:** on a Tricky daily, on a device that has solved no daily, show this once, inline under the board: "New here? Start on a still night." [A still night first] [Tonight's garden], two equal buttons.
   - "A still night first" opens that week's Tuesday from the archive. If that is out of range, it opens Relaxed practice 1.
   - Its card's primary is "Tonight's garden".
   - Either button, or the first tap on the board, retires the offer.
5. **Returning visits:** today's daily, restored. If it is already solved, it shows as the still end state.

### 3.12 Content changes (exact text, for content.js)
- **J1: rename the key.** Change the top-level `story:` to `notebook:` (engine change E1). Keep `mode: "short"`. Keep **`solved` and `helped` verbatim** (a test locks `solved`).
- **J2: the hook.**
  ```js
  hook: "One lantern to every row, column and bed. The moths will come."
  ```
- **J3: the rule text.**
  ```js
  text.rule = "Light one lantern in every row, every column and every bed. Lanterns never touch, not even at a corner. Tap a square to set a lantern. Hold or drag to mark squares that cannot hold one. Every garden has exactly one answer, and careful reasoning always reaches it."
  ```
- **J4: lane names.**
  ```js
  text.lanes = { relaxed: "Still night", standard: "Warm night", tricky: "Thundery night", expert: "New moon" }
  ```
- **J5: start date.** `rules.dailyStart: "2026-12-07"`. It is a Monday, so the notes lock to weekdays, and dailies carry numbers from publication rather than showing as unnumbered previews. Boards are unchanged.
- **J6: the maker.** `rules.maker: false` for v1. The `#play-<code>` import stays.
- **J7: the theme.** Replace `hue: 40` with the five inputs and the region tokens from §3.2.
- **J8: UI text keys** (each one line in `Engine.TEXT`), in a new `text.ui`:
  - `tool` "A tap sets", `toolLantern` "Lantern", `toolDot` "Dot", `meter` "{lit} of {n} lanterns"
  - `kickerDaily` "Night {n} · {lane}", `kickerPreview` "Preview · {lane}", `kickerTutorial` "{name} · {i} of {count}", `kickerPractice` "Practice · {lane}", `kickerCode` "A friend's garden · {size}"
  - `lit` "Every bed has its lantern.", `plain` "Every bed has its lantern", `morning` "Morning", `morningTally` "Morning: {tally}"
  - `next` "Practice garden", `nextTutorial` "Next garden", `tonight` "Tonight's garden", `log` "Gran's list"
  - `offerLine` "New here? Start on a still night.", `offerEasy` "A still night first", `offerToday` "Tonight's garden"
  - `logTitle` "Gran's list, and mine", `logDek` "Her ticks are in ink, from 1974 on. Mine are in pencil.", `logTomorrow` "Tomorrow night.", `logUnset` "Set the lanterns", `logColophon` "Trap: Gran's, since 1974 · Book: ink and pencil · Nights: {done} of {total}"
  - `setNotes` "Gran's notes", `setMoths` "Moths at the solve", `setReach` "Show each lantern's reach"
  - `loupeTip` "Small squares: hold one to see it up close."
  - `howTo` (the sentence in §3.5)
- **J9: the 35 notes**, replacing all 36. Notes 1, 8, 15, 22 and 29 fall on Mondays. Fri/Sat are Thundery, Mon/Tue Still, and Wed/Thu/Sun Warm. Checks run: every a + " " + b ≤ 89 characters, present tense, ids unique, `name-lint --text` PASS (0 fail, 0 warn).
```js
{ id: "heart-and-darts", a: "Gran's trap out on the lawn, her book on my knee.", b: "Six Heart and Darts. Her regulars.", tally: "8 moths, 3 kinds" },
{ id: "peach-blossom", a: "Still and cool. Hardly moth weather.", b: "One Peach Blossom, perfect. Worth the lanterns.", tally: "4 moths, 3 kinds" },
{ id: "elephant-hawk", a: "Warm and close. Gran's book promises Elephant Hawk.", b: "Two, pink as sugared almonds.", tally: "19 moths, 9 kinds" },
{ id: "buff-tips", a: "Buff-tips on the egg box, posing as twigs.", b: "Gran's margin has one drawn. Hers is better.", tally: "24 moths, 11 kinds" },
{ id: "rustics", a: "Thunder about. Best moth weather there is.", b: "Forty-one moths. I stop counting Rustics.", tally: "41 moths, 14 kinds" },
{ id: "uncertain", a: "Rain by ten. Lanterns on anyway.", b: "Only an Uncertain. Gran would laugh.", tally: "1 moth, 1 kind" },
{ id: "swallow-tailed", a: "The last warm night of the week.", b: "A Swallow-tailed Moth, pale as a page.", tally: "17 moths, 8 kinds" },
{ id: "poplar-hawk", a: "Clear and still. The egg boxes stay half empty.", b: "A Poplar Hawk-moth fills one on its own.", tally: "6 moths, 4 kinds" },
{ id: "lime-hawk", a: "Gran's book falls open at the hawk-moths.", b: "A Lime Hawk-moth, green and rose.", tally: "7 moths, 5 kinds" },
{ id: "privet-hawk", a: "Warm, and the honeysuckle spills over the fence.", b: "A Privet Hawk-moth, wide as my hand.", tally: "28 moths, 12 kinds" },
{ id: "peppered", a: "In Gran's book the Peppered Moths are black.", b: "Tonight's is pale, freckled like lichen.", tally: "22 moths, 10 kinds" },
{ id: "gran-record", a: "Heavy air. By eleven the lanterns hum.", b: "Sixty-three moths. Gran's record is ninety.", tally: "63 moths, 19 kinds" },
{ id: "small-elephants", a: "Lightning far off over the hill. No rain yet.", b: "Three Small Elephant Hawk-moths, all pink.", tally: "37 moths, 15 kinds" },
{ id: "good-year", a: "Warm again. Lanterns out early.", b: "Six hawk-moths this week. A good year, Gran writes.", tally: "26 moths, 11 kinds" },
{ id: "ghost-moth", a: "A still night and a thin moon.", b: "A Ghost Moth by the long bed, white as a sheet.", tally: "9 moths, 5 kinds" },
{ id: "burnished-brass", a: "Cool enough for a jumper.", b: "A Burnished Brass, gold as a new coin.", tally: "7 moths, 4 kinds" },
{ id: "spectacle", a: "Warm. Next door's cat waits by the trap.", b: "Nothing for the cat. A Spectacle stares it out.", tally: "21 moths, 10 kinds" },
{ id: "garden-tiger", a: "Gran ticks a Garden Tiger most summers.", b: "My first one tonight. I tick it in pencil.", tally: "18 moths, 9 kinds" },
{ id: "chinese-character", a: "Thundery and sticky. The beans droop.", b: "A Chinese Character, dressed as a bird dropping.", tally: "52 moths, 17 kinds" },
{ id: "angle-shades", a: "Storm at midnight. Egg boxes in.", b: "An Angle Shades in the dry, folded like an old leaf.", tally: "14 moths, 7 kinds" },
{ id: "new-to-me", a: "Warm and quiet after the storm.", b: "Three kinds new to me this week. None new to Gran.", tally: "23 moths, 11 kinds" },
{ id: "maidens-blush", a: "Still, and the dew comes down early.", b: "A Maiden's Blush, faint pink at the edges.", tally: "6 moths, 4 kinds" },
{ id: "pugs", a: "Gran's hand gets smaller in later pages.", b: "So do her moths. Pugs, she writes, and gives up.", tally: "8 moths, 5 kinds" },
{ id: "silver-y", a: "Warm, and the buddleia still in flower.", b: "A Silver Y, blown in from the south.", tally: "27 moths, 12 kinds" },
{ id: "old-lady", a: "A dry, warm night. The lawn smells of hay.", b: "An Old Lady on the shed door, the same brown.", tally: "30 moths, 13 kinds" },
{ id: "record", a: "Thunder all evening. The best night yet, I think.", b: "Ninety-four moths. Gran's record goes.", tally: "94 moths, 23 kinds" },
{ id: "yellow-underwing", a: "Rain and wind. Only the porch lantern stays dry.", b: "A Large Yellow Underwing sulks under it.", tally: "3 moths, 2 kinds" },
{ id: "ink-and-pencil", a: "The week's ticks go in, under Gran's.", b: "Her ink, my pencil, the same moths, fifty years on.", tally: "25 moths, 12 kinds" },
{ id: "herald", a: "The nights draw in. Lanterns lit by nine.", b: "Five moths and a Herald, asking after summer.", tally: "5 moths, 3 kinds" },
{ id: "canary-thorn", a: "Cold and clear. I nearly skip a night.", b: "A Canary-shouldered Thorn says I shouldn't.", tally: "4 moths, 3 kinds" },
{ id: "copper-underwing", a: "One more warm night, says the radio.", b: "A Copper Underwing under the lid. Gran's favourite.", tally: "19 moths, 9 kinds" },
{ id: "pressed-leaf", a: "Gran's book keeps a pressed leaf here.", b: "I leave it and tick a Brimstone beside it.", tally: "16 moths, 8 kinds" },
{ id: "hebrew-characters", a: "Last thunder of the year, I think.", b: "Forty moths, half of them Setaceous Hebrew Characters.", tally: "40 moths, 13 kinds" },
{ id: "first-page", a: "Rain. I sit in the shed with the book.", b: "Her first page, 1974: one Heart and Dart.", tally: "2 moths, 2 kinds" },
{ id: "clifden-nonpareil", a: "Last night before the trap goes in.", b: "A Clifden Nonpareil. Gran would pretend not to mind.", tally: "21 moths, 10 kinds" },
```

### 3.13 Engine changes (no generator, GEN, POOL or golden change)
- **E1: rename the story key.**
  - `SPEC.story` becomes `SPEC.notebook`, with the same props.
  - `noteFor(notebook, number)` keeps its body. Update the header comment and the selfTest proof 9's rules object.
  - In `test/run.js`, rename `CONFIG.story` and `c.story` to `notebook`, and update the expected messages to `CONFIG.notebook…`.
  - Update README §3 and §4.
  - *Why:* `build-page.mjs` and `check-page.mjs` treat any top-level `story:` as a PZ.story page. They would add the 18.6 KiB pz-story block, and check 52 FAILs without it. These notes are owned by the engine.
- **E2: add `tally`.** `notebook.notes[]` gains an optional `tally: {type: 'string', max: 24, check: noLink, example: '9 moths, 6 kinds'}`. Add a fixture for "tally over 24 characters".
- **E3: theme inputs.** `SPEC.theme` gains `band, tile, ink, fill, glow: {type: 'color'}`. `colours` (theme.light and theme.dark) accepts those five names alongside the TOKENS names. `radius` max becomes 30, as in core. Fixtures 180 and 214 keep their messages.
- **E4: UI keys.** `TEXT` gains the J8 keys, with their placeholders.

### 3.14 Rulings on the four points
1. **The 35 notes: ACCEPT, modified.**
   - 35 = five weeks. With a Monday `dailyStart`, each note always lands on its weekday, so Friday can promise thunder.
   - Added: the tally per note, the weekday guard (§3.11), and J5.
   - After night 35, the cycle starts a new season. That is fine.
2. **6/7/8/8 against 9×9: keep 6/7/8/8.**
   - A 9×9 daily is 36 px at 360 and 39.6 at 390: below the 44 px rule every week, with the loupe always on.
   - 9×9 only reaches T3/T4 on 25–33 attempts in 1,000.
   - 8×8 already falls to 41 px at 360.
   - 9×9 stays for codes and remixers (the SPEC allows sizes 5–10).
3. **The loupe for cells under 44 px: ACCEPT, modified.**
   - It shows only on a coarse pointer when drawn cells are under 44 px: 8×8 under 380 px, and any 9×9.
   - It is passive. It appears after a 150 ms hold, or during a drag stroke, and never on a quick tap.
   - Core's tap, long-press and stroke rules are unchanged.
   - It shows the cell at 2× above the finger, clamped inside the viewport, captioned "Row 7, column 5 · bed H", `aria-hidden`.
   - The tip `loupeTip` shows once per device. Remove the mocked "Squares here are 36 px" line.
   - Pinch-zoom stays on.
4. **The Fri/Sat Relaxed offer: ACCEPT, modified,** per §3.11 step 4:
   - once only, for devices that have solved no daily, after the tutorials;
   - inline, never a modal;
   - two equal buttons, so there is no dark pattern (C29).

**Rulings on the other proposed changes**
- D1 texts: REJECT (not picked).
- D2 texts: REJECT (not picked).
- D3 lanes: ACCEPT.
- `text.lantern: "lamp"`: REJECT.
- D3 week-one notes: MODIFY ("Nearly didn't bother", "Gran drew…" and "Lamp on anyway" fixed for tense and piece name).
- Theme: MODIFY (J7, now, with E3).
- Offer text: MODIFY (D3's wording, in J8).
- Board sizes: ACCEPT.
- `symbol: "candle"`: REJECT (moot).

### 3.15 Byte budget (raw; the core is outside it)
| Part | Cap |
|---|---|
| Engine block (comments stripped, plus E1–E4) | 73.5 KiB |
| CONFIG (35 notes with tallies, UI text, inputs) | 14.5 KiB |
| Head (meta, font links) and the REMIX GUIDE comment | 4 KiB |
| Board CSS (shared layer, forced colours, high contrast) | 6 KiB |
| World CSS and art (band, glow, moth and lantern symbols, halos, card, log, week) | 5 KiB |
| Game JS (all wiring, light moment, demo, loupe, log, settings, share) | 17 KiB |
| **UI total** | **≤ 28 KiB (hard 30)** |
| **Game part** | **≤ 120 KiB (hard 125).** It warns above 100. That is unavoidable: the engine and content alone are 86 KiB. |
| pz-story / pz-sound blocks | none / none |
| Page | ≈ 280 KiB with a 160 KiB core |

**Cut order** if the UI goes over:
1. The 1240 left-column extras (keep How to play).
2. The idle demo's second pass.
3. The statistics dialog (keep the stats on the card).
4. Trim the CONFIG comments, but keep the remix lines.

Never cut: the light moment, the moths setting, conflicts, the hint ladder, forced colours, high contrast, keyboard play, the loupe. The maker returns only if the UI lands under 24 KiB.

### 3.16 The ten riskiest details
1. **E1 rename.** Without it, the page carries 18.6 KiB of dead story code, or check-page FAILs.
2. **Moths must never widen the page.** Use `overflow:clip` on the fx layer, and keep scrollWidth equal to the viewport in every solve frame (the mock measured 409 px at 390).
3. **Moth count.** The drawn count must follow the tally ("1 moth, 1 kind" draws 1). Each moth rests inside its own lantern's cell. Band moths clear every text box (C16).
4. **No end snap.** Rotation lives on the inner `<svg>` and translate on the outer `<i>`.
5. **Dark board.** Use the §3.2 dark regions. The core audit must report 0 notes; ink must be ≥7:1 on every bed.
6. **Card placement.** 0 px overlap of the board at every size; the D3 mock overlapped by 5–15 px.
7. **360×640 fit.** The hook stays visible, the tools stay on one row, the board is fully in view, and the week strip holds 7×44 px buttons.
8. **Input mapping.** Tool, hold and drag must not collide with the loupe. `.is-down` must survive a re-render. Relaxed boards get `autoDots`.
9. **Timing.** The card arrives at 760–820 ms. A tap skips. Reduced motion has no motion. A restore uses `still()`. Nothing runs at idle.
10. **Notes.** They are locked to weekdays (guard). Tutorials, practice and codes show none. Notes off removes the tally from the card and the share.

### 3.17 Acceptance tests (critic loop)
- **Build checks:**
  - `check-page.mjs`: 0 FAIL, no pz-story block, game part ≤120 KiB, page ≤300 KiB.
  - `engine-test.mjs`: 0 errors.
  - `test/run.js`: all pass after E1–E4.
  - `name-lint --text` on all CONFIG words: PASS.
- **Frames** (390×844, 360×640, 1240×800, light and dark):
  - title, hook and the whole board in view;
  - ≤25 words;
  - no meter or tools before the first tap;
  - the board does not move when fonts load or on the first tap.
- **Poster:** 1200×630 at 380 px and as a 1:1 crop. The title is whole, nothing important sits at the crop edges, and the three given halos are visible.
- **Overflow:** 0 horizontal scroll from 320 to 1240 in every solve frame and with the card open. Card overlap 0.
- **Targets:** all ≥44 px except cells while the loupe is active. The loupe never shows on a 100 ms tap.
- **Solve timing:**
  - card at 760–820 ms;
  - a tap at 200 ms brings the card within 20 ms;
  - under reduced motion, 0 animations and the card at about 300–450 ms;
  - 0 animations and 0 rAF 2 s later.
- **Moths:** the node count matches the rule in §3.8. No moth box intersects a text box or sits outside its cell at rest. With moths off there are 0 moth nodes.
- **No leak:** before the solve, a wrong lantern and a right lantern look the same (pixel diff of the cell). The meter is ≤92% until solved.
- **Accessibility:**
  - axe: 0 violations;
  - core contrast audit: 0 notes in all four sets;
  - forced colours playable;
  - greyscale and deutan/protan/tritan: beds still read by walls and patterns, states by shape;
  - a keyboard-only solve of tutorial 1 and of a 7×7.
- **Hints:** rungs 1–4 show in the reserved line, and the board moves 0 px.
- **First visit:**
  - fresh storage opens tutorial 1;
  - solved in ≤30 s without reading;
  - the demo appears at 5 s, at most twice, and is cancelled within one frame.
- **Fri/Sat offer:** shows once and both paths work.
- **Share:** the exact format in §3.10, plus the alt text.
- **Notes:**
  - night N shows `notes[(N−1) % 35]`;
  - with `dailyStart` 2026-12-07, Mondays get notes 1, 8, 15, 22 and 29;
  - Gran's list shows solved nights, "Tomorrow night." and the colophon.
- **Emulator tour** (390 and 1240, light and dark): tutorial 1 → solve → card → Tonight's garden → two moves → hint → Contents → Gran's list → close. 0 page errors.

---

## 4. Rejected ideas (do not re-add)
- **Renaming the piece to "lamp":** it breaks the title, the rule, the hints and remix simplicity.
- **A new core `arrive` primitive:** per-moth `ignite` with a translate `from` does the same job inside core's skip and finish registry.
- **Moth counts from the seed:** they contradict the note's own numbers. The count comes from the note's `tally`.
- **The "23 of 91 so far" counter:** there is no data for it, and it is compulsion-adjacent.
- **Sunday chapter-end and season-end cards:** there is no SPEC field, the daily story cap is 40 words, and it would put a card between plays. Sunday and night 35's notes close the arcs instead.
- **Month names in notes:** they clash with the real calendar of a year-round daily.
- **Lighting lanterns in fill order, and amber light:** both are Lantern Garden's signatures.
- **D1's whole-board rime white-out and ice light:** too close to Fernprint, and harsh in dark mode.
- **D2's handwriting face, beam circles and multicolour light pools:** illegible, inaccurate to the square no-touch rule, and too much like stage lighting.
- **The mocked loupe caption "Squares here are 36 px…":** px jargon. Also rejected: a loupe on every tap, and commit-on-release.
- **A 9×9 daily lane.**
- **Carrying the pz-story or pz-sound block:** bytes. Sound stays off in v1.
- **Crowns, flat candy tints, or tints told apart by hue alone:** Queens trade dress.
