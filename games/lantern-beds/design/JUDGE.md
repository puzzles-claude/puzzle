# Lantern Beds: judge's verdict and build brief

**Verdict: build D3 The Moth Book, with a darker umber band, fixes to its dark board and moth layer, and three grafts. Weighted scores: D3 84, D2 76, D1 72 (of 110).**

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

Renders (Playwright, file URLs, `colorScheme` plus `data-theme`): `shots/judge-first-frames.png`, `judge-posters.png`, `judge-solve.png`, `judge-play-360.png`, `judge-1240.png`.

**Evidence**
1. **Wow.** Only D3's card has light in it (title glow, resting moths); it is the warmest at 380 px. D2's caps read best, but its handwritten hook is noise. D1 is cool, and its plum branch falls outside the 1:1 crop. All three posters show an empty pastel map, close to Queens (fixed in §3.11).
2. **Light** (OKLab distance). D1's ice light is .012 from Fernprint and .018 from Marrowby D3, its sweep copies Fernprint, and at 300 ms the board whites out. D2's rose is .062 from Marrowby D2, and lanterns lighting up is Lantern Garden's image. D3's actinic violet is ≥ .10 from every C2 light and all six of the other games' options, and its moths are the only beat where something arrives in the light.
3. **Story.** D3: two hands fifty years apart, real moths, records, firsts. D2: two hands, humour. D1: tense, but every b line ends "Minus N".
4. **Playability.** D1 has the best dark board (ink 5.1–8.5:1). D3 as mocked: dark ink 4.7:1, walls 3.7:1, page widened by moths (scrollWidth 409 at 390), card over the board by 5 px (360×640) and 15 px (390×844). In all three the hook vanishes at 360×640, Hint wraps at 360, and 8×8 cells are 41 px.
5. **Build.** D3's moths need no new primitive, but need art, a setting and tally data. D2 adds two fonts and a stamp.
6. **Remix.** D2's event plan retargets to an owner's party; D1 and D3 are personal fictions.
7. **Longevity.** D3 and D2 have records and arcs; D1's readings get formulaic.

The creative agent ranked D1 first for "drawing the rule". The thaw is clever, but it is Fernprint in another coat, in the most crowded colour slot, and it greets the solve with a white-out.

---

## 2. The pick and the grafts

**Pick: D3 The Moth Book.** Gran's moth trap and her book of ticks. Light every bed correctly and the moths come in to your lanterns; the morning count goes in the book under hers.

**Grafts**
1. **Reach squares (D1).** Each placed lantern draws a 1.5 px rounded square round its 3×3 no-touch zone, `ink-muted` at 45%, as the lantern's light. Accurate to the rule (D2's circles are not), built only from the player's own marks.
2. **Dark board recipe (D1/D2).** Dark bed tints at L .36–.42 with light walls and dots, so ink clears 7:1 on every region (§3.2).
3. **Title-block colophon (D2).** At the foot of Gran's list: "Trap: Gran's, since 1974 · Book: ink and pencil · Nights: {done} of {total}". The jury's colophon graft in this world's voice.

---

## 3. BUILD BRIEF

### 3.1 World name and hook
- **Name:** Lantern Beds (page title unchanged); the world is "The Moth Book".
- **Hook (12 words):** "One lantern to every row, column and bed. The moths will come."
- The piece stays a **lantern** in the title, rule, hints and screen reader. Gran's trap is the story's lamp.

### 3.2 World inputs (core 0.2 `CONFIG.theme`)
| Input | Light (as given) | Dark (core derives; listed to check) |
|---|---|---|
| band, night umber | `oklch(.23 .05 48)` #2f1506 | .23 .0425 48 |
| tile | `oklch(.955 .015 75)` #f6efe5 | .255 .012 75 |
| ink | `oklch(.22 .03 50)` #26160e | .955 .01 50 |
| fill (lantern plate, night violet) | `oklch(.29 .035 290)` #2b283c | .74 .035 290 (#aaa8c0) |
| glow (actinic) | `oklch(.88 .09 292)` | same |

- **Bed tints** are core `region-1..4` via `theme.dark` (engine tint *k* → region *k+1*): `#554e25` primrose, `#5b3546` rosebay, `#394f2d` fern, `#413754` heather (OKLCH .42/.06/100, .38/.06/352, .40/.06/135, .36/.05/300). Round 2 made the board a night garden in both modes, so `theme.light` bed tints are not used; since round 4 a copy that sets them gets a `__qa.warnings` line with the fix. Measured: ink 7.3–9.7:1 on every bed; core audit: 0 notes. (The round-0 light tints `#eee5ae`, `#eec1d3`, `#cce2b7`, `#cfc0e2` are retired.)
- **Patterns, fixed per tint:** freckles, scallops, lattice, plain. **Walls:** 3.2 px `ink` (2.8 at 9×9), 1 px hairlines inside beds.

**Why the band moved** from .27/.04/52: it was .032 from Marrowby D2's chocolate and .038 from Crossing Notes D2's charcoal. The new band is .070 and .047 away, and .13 from Lantern Garden's oxblood.

**Cross-game guard rails** (whatever the others pick). Lantern Beds owns night umber plus actinic violet, and never uses: a pale cool daylight light (h 195–245, C ≤ .06, L ≥ .88: Fernprint, Marrowby D1/D3); a rose light (h 10–20: Crossing Notes D3, Marrowby D2); an amber light; a slate, teal or green band (h 160–250: Crossing Notes D1/D3, Marrowby D1, C2's Marrowby and Fernprint); a near-neutral charcoal band. For the other judges: Marrowby D2's chocolate sits exactly at our .07 floor, so do not lighten it toward .27; Marrowby D3's violet is fine as an ink fill but must stay off any glow.

### 3.3 Fonts
**Fraunces** (opsz 144, wght 620, SOFT 60) for the title and card title only; **Newsreader** italic 400 for the hook, notes and log; **Archivo** for all UI, tabular figures. Google Fonts `<link>`, narrowest axes, `display=swap`; reserve line heights so a swap never moves the board. Six sizes: 12 (kicker caps), 14 (meta), 16 (body, notes, buttons), 22 (card title), 26 (stats), title `clamp(36px, 13vw, 76px)`.

### 3.4 First frame
| | 360×640 | 390×844 | 1240×800 |
|---|---|---|---|
| Band (dark in both modes) | Mast 40 px (@puzzle, Contents). Kicker 11–12 px. Title 40 px, one line. **Hook must show** (15 px, ≤2 lines). | Mast 44. Kicker 12. Title ≈52. Hook 16 px, ≤2 lines, 32ch. | Band 230 px, title 76 centred, hook 18. |
| Art | Static radial glow behind the title (glow 18% → 0). Two resting moths in the top row, 14–16 px, ≥12 px from text. Nothing animates. | same | same |
| Board | Top ≈150, width 328, bottom ≤480. | Top ≈190, width `100% − 32px`. | Centred, the largest object (≈540 px at 7×7). |
| Below | A reserved block for meter, caption and tools, empty until the first tap, then a 150 ms fade in. | same | Side columns empty until the first tap. |

The board overlaps the band's lower edge by about 1.5 rows. At most 25 words above the fold. **Card:** the 1200×630 thumbnail is the fresh-device first frame (tutorial 1); the title stays whole inside the centred 1:1 crop, nothing important within 24 px of its edges.

### 3.5 Play layout and controls
- **Phone order:** band → board → meter (10 ticks, "4 of 7 lanterns", capped at 92% until solved) → caption (two reserved lines) → tools → week strip. **≥1180 px:** left column How to play and a Gran's list preview; right column meter, caption, tools, week strip, card as side panel.
- **Tools, one row at ≥340 px** (wrap allowed at 320): Undo and Redo (44 px; labels name the move, "Undo: lantern at row 2, column 3"; unlimited history), a segmented switch with hidden legend "A tap sets": [Lantern] [Dot] (default Lantern, ≤178 px at 360), Hint (44 px).
- **Input (no engine change):** a tap does the tool (`{type: 'lantern' | 'dot'}` toggle); a 450 ms hold or right-click does the other; a drag paints dots (`paint`, clearing when the stroke starts on a dot). Core `primary` → tool, `secondary` → other mark, `clear` → empty. Relaxed boards pass `autoDots`. Keys: arrows move, Space lantern, X dot, Backspace clears, Shift+arrows paint, H hint.
- **Week strip:** seven 44 px day buttons, 3 px gaps under 380 px: weekday, date and a lane icon (Still a level line, Warm a lantern with rays, Thundery a cloud and bolt, New moon a disc). Solved shows a small filled plate, today a ring, future disabled. A past day opens its daily within `archiveDays`.
- **Contents** (page numbers right): How to play (a recessed 4×4 worked example showing one lantern, its reach square, row, column and bed; caption: "A lantern's light covers its row, its column, its bed and the eight squares around it. No other lantern may stand in that light."), Gran's list ("Night 4 of 35"), This week, Practice gardens (the four lanes), Check my marks, Show the answer (confirm), Settings, Statistics.
- **Settings:** Gran's notes, Moths at the solve, Show each lantern's reach (on), Bed letters, Timer, Colours (High contrast), Motion. **Loupe:** §3.14 ruling 3.

### 3.6 Cell states
| State | Look | Non-colour cue |
|---|---|---|
| Empty | Bed tint, bed pattern, hairline | Pattern; walls carry beds |
| Dot | Ink disc, 19% of the cell | Shape |
| Lantern | Plate (62–70%) in `fill`, 2 px ring, lantern glyph (cap, body, three short rays; never a crown or star) in `on-fill` | Shape |
| Given lantern | As lantern, plus a static halo (glow 35%); locked | Halo; "given" spoken |
| Reach (graft 1) | 1.5 px rounded square round each placed lantern's 3×3 | Hidden at the solve |
| Conflict | C2's 3 px dashed square in `bad` on each lantern, a dotted chain (1.5 px, dash 1 3) between them, the caption naming both; a full unit gets a dashed outline | Dash |
| Checked wrong | Dashed square plus corner notch (core `is-bad`); clears on next edit | Notch |
| Hint target | Solid 4 px `focus` outline round cell or bed; never pulses | Width |
| Focus / press | 3 px ring / `.is-down` (1.5 px, .965), reapplied after each re-render | — |
| Revealed | Hollow plates (ring only) | Shape |

**Forced colours:** squares Canvas; walls, letters, dots CanvasText; plate inverted; fx layer and moths hidden. **High contrast:** bed letters on, 2 px ink cell borders, patterns at 70%.

### 3.7 Hints
Hint climbs the engine ladder one rung per press: (1) "Look at bed C." plus outline, (2) the reason sentence, (3) the cells outlined, (4) the step applied, counted as help. With any wrong mark the rungs route to "One mark is wrong. It is outlined." Text goes in the reserved caption line; the board moves 0 px. Check (rung 5) is in Contents; Reveal (rung 6) is behind a confirm and gets no light moment.

### 3.8 The light moment: "The moths come in"
`PZ.feel.solve(compose, {cardAt: 800})` with `PZ.feel.fx(grid, n, n)`. Moths are `<i class="lb-moth">` nodes in the fx layer; game CSS sets `.pz-fx{overflow:clip}`.
- **Count:** min(tally moths, lanterns) on the board, plus 2 in the band if the tally exceeds the lantern count. No tally (tutorials, practice, codes): one per lantern.
- **Rest pose:** upper-right quadrant of **its own lantern's cell**, 0.46 cell wide. The seeded rest angle (−25°…25°) sits on the inner `<svg>`; only the outer `<i>` animates, so nothing snaps at the end.

| ms from last move | Frame | Call |
|---|---|---|
| 0 | Plate appears at once; meter 100%; caption and live region "Every bed has its lantern." | — |
| 0–120 | Held breath (core default) | — |
| 120 | Reach squares fade; halos rise in reading order (not fill order: that is Lantern Garden's) | `L.douse(reach, {step: 0, dur: 160})`; `L.ignite(fxCells, {step: 30, max: 180, dur: 320, from: 'scale(.6)', cls: 'lb-halo'})` |
| 240 | Moths fade in from the board edge nearest each lantern, translating, ease-out | per moth k: `L.ignite(el, {from: 'translate(dx,dy)', dur: 400, delay: 120 + k·s})`, s = min(30, 240/(N−1)) |
| 420 | Band moths settle | `L.ignite(m, {from: 'translate(0,-10px)', dur: 360, delay: 300 + k·60})` |
| 800 | Card opens below the board (opacity plus 8 px rise, 150 ms); focus to primary | `cardAt` |
| ≤880 | Last moth at rest; 0 animations running after | — |

A tap or key finishes everything and opens the card (core). **Reduced motion:** core paints the end state (halos, moths at rest), holds 300 ms, card by opacity only. **Restored solve:** `PZ.feel.still(compose)`. **Moths off:** halos only. **No leak:** nothing glows before `isSolved`; the tally is story data. **Light-mode halo:** radial `::before` at inset −40% in glow plus a 2 px violet ring, so it reads on pale tints.

### 3.9 Result card
Kicker "Night 4 · Warm night". Title (Fraunces 22) "Morning: 24 moths, 11 kinds" from `tally`, else "Morning". Line: note a (muted italic), then note b (italic). A light-curve SVG on the band colour. Stats Time, Lanterns, Hints, tabular, counting up over 420 ms. Buttons Close, Copy, **Practice garden** (primary); text link Gran's list. **Tutorial card:** line `notebook.solved`, buttons [Tonight's garden] [Next garden] (primary). **After help:** `notebook.helped`; after Reveal, no celebration. **Placement:** bottom sheet with **0 px** board overlap at every width 320–1240 (scroll the band away first).

### 3.10 Share text (never a grid, bed or position)
```
Lantern Beds · Night 4 · Warm night
▁▂▃▃▄▅▅▆▇█ 3:12
no hints · 24 moths, 11 kinds · @puzzle
```
Alt: "Lantern Beds, night 4, warm night: solved in 3:12 with no hints. Morning count: 24 moths, 11 kinds." Variants "1 hint" / "{n} hints" / "shown"; no tally when notes are off. Practice: "Lantern Beds · Practice · Thundery night"; codes: "Lantern Beds · A friend's garden · 9×9". Bars: 10, lanterns placed after each move, capped at .92 until solved.

### 3.11 Story delivery and first visit
- **Band line:** the hook until the device's first daily solve, then that night's note a. **Card:** a + b plus tally. **Live region:** "Every bed has its lantern. The moths come in." once; the dialog label carries b.
- **Gran's list (journal):** a Contents dialog "Gran's list, and mine", dek "Her ticks are in ink, from 1974 on. Mine are in pencil.", drop cap. Current week Mon–Sun with an "Earlier weeks" pager. Solved nights show a, b, tally and a pencil tick; past unsolved nights show a and [Set the lanterns]; the next night shows "Tomorrow night." Colophon (graft 3) at the foot. `textContent` only.
- **Skip story:** Settings → Gran's notes off. The band shows `text.subtitle`, the card title becomes "Every bed has its lantern", the share drops the tally; the list stays readable. **No notes** on tutorials, practice or codes.
- **Weekday guard:** if `notes.length % 7 === 0` and `dailyStart` is not a Monday, push to `__qa.warnings` and the console: "CONFIG.rules.dailyStart is a {day}, so the notes land on other weekdays than written. Fix: use a Monday such as 2026-12-07."

**First visit**
1. A fresh device opens **tutorial 1, "First light"**: 4×4, three given lanterns glowing, one bed dark, kicker "First light · 1 of 5". One tap with the Lantern tool solves it (C18: ≤30 s).
2. Idle demo on tutorials 1–2 only (`PZ.feel.demo`): after 5 s idle, once more 12 s later at most. The givens' reach squares, rows and columns `expose` in 70 ms steps (≤900 ms), leaving one square unlit. Any input cancels it within a frame.
3. Each tutorial card offers [Next garden] or [Tonight's garden].
4. **Fri/Sat offer:** on a Tricky daily, on a device with no daily solved, once, inline under the board: "New here? Start on a still night." [A still night first] [Tonight's garden], two equal buttons. The first opens that week's Tuesday from the archive (out of range: Relaxed practice 1), whose card primary is "Tonight's garden". Either button, or a first board tap, retires the offer.
5. **Returning:** today's daily, restored; if solved, the still end state.

### 3.12 Content changes (exact text, for content.js)
- **J1: rename the key.** Top-level `story:` → `notebook:` (E1). Keep `mode: "short"`; keep **`solved` and `helped` verbatim** (a test locks `solved`).
- **J2: hook.** `hook: "One lantern to every row, column and bed. The moths will come."`
- **J3: rule.**
  ```js
  text.rule = "Light one lantern in every row, every column and every bed. Lanterns never touch, not even at a corner. Tap a square to set a lantern. Hold or drag to mark squares that cannot hold one. Every garden has exactly one answer, and careful reasoning always reaches it."
  ```
- **J4: lanes.** `text.lanes = { relaxed: "Still night", standard: "Warm night", tricky: "Thundery night", expert: "New moon" }`
- **J5: start date.** `rules.dailyStart: "2026-12-07"`, a Monday: notes lock to weekdays, and dailies carry numbers from publication instead of showing as unnumbered previews. Boards unchanged.
- **J6: maker.** `rules.maker: false` for v1; `#play-<code>` import stays.
- **J7: theme.** Replace `hue: 40` with the five inputs and region tokens of §3.2.
- **J8: UI text,** a new `text.ui` (each one line in `Engine.TEXT`):
  - `tool` "A tap sets", `toolLantern` "Lantern", `toolDot` "Dot", `meter` "{lit} of {n} lanterns"
  - `kickerDaily` "Night {n} · {lane}", `kickerPreview` "Preview · {lane}", `kickerTutorial` "{name} · {i} of {count}", `kickerPractice` "Practice · {lane}", `kickerCode` "A friend's garden · {size}"
  - `lit` "Every bed has its lantern.", `plain` "Every bed has its lantern", `morning` "Morning", `morningTally` "Morning: {tally}"
  - `next` "Practice garden", `nextTutorial` "Next garden", `tonight` "Tonight's garden", `log` "Gran's list"
  - `offerLine` "New here? Start on a still night.", `offerEasy` "A still night first", `offerToday` "Tonight's garden"
  - `logTitle` "Gran's list, and mine", `logDek` "Her ticks are in ink, from 1974 on. Mine are in pencil.", `logTomorrow` "Tomorrow night.", `logUnset` "Set the lanterns", `logColophon` "Trap: Gran's, since 1974 · Book: ink and pencil · Nights: {done} of {total}"
  - `setNotes` "Gran's notes", `setMoths` "Moths at the solve", `setReach` "Show each lantern's reach"
  - `loupeTip` "Small squares: hold one to see it up close."
  - `howTo`: the How to play caption in §3.5
- **J9: the 35 notes,** replacing all 36. Notes 1, 8, 15, 22, 29 fall on Mondays; Fri/Sat are Thundery, Mon/Tue Still, Wed/Thu/Sun Warm. Checked: every a + " " + b ≤ 89 characters, present tense, ids unique, `name-lint --text` PASS (0 fail, 0 warn).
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
- **E1: rename `story` → `notebook`.** `SPEC.story` becomes `SPEC.notebook` (same props); `noteFor(notebook, number)` keeps its body; update the header comment and selfTest proof 9's rules object; in `test/run.js` rename `CONFIG.story`/`c.story` and the expected `CONFIG.notebook…` messages; update README §3–4. *Why:* `build-page.mjs` and `check-page.mjs` treat any top-level `story:` as a PZ.story page, adding the 18.6 KiB pz-story block (check 52 FAILs without it). These notes are engine-owned.
- **E2: `tally`.** `notebook.notes[]` gains optional `tally: {type: 'string', max: 24, check: noLink, example: '9 moths, 6 kinds'}`, plus a fixture for a tally over 24 characters.
- **E3: theme inputs.** `SPEC.theme` gains `band, tile, ink, fill, glow: {type: 'color'}`; `colours` (theme.light/dark) accepts those names alongside TOKENS; `radius` max 30 as in core. Fixtures 180 and 214 keep their messages.
- **E4: UI keys.** `TEXT` gains the J8 keys with their placeholders.

### 3.14 Rulings on the four points
1. **35 notes: ACCEPT, modified.** Five weeks; with a Monday `dailyStart` each note keeps its weekday, so Friday can promise thunder. Added a tally per note, the weekday guard and J5.
2. **6/7/8/8 against 9×9: keep 6/7/8/8.** A 9×9 daily is 36 px at 360 and 39.6 at 390, under 44 px every week; 9×9 reaches T3/T4 on only 25–33 attempts in 1,000; 8×8 is already 41 px at 360. 9×9 stays for codes and remixers.
3. **Loupe under 44 px: ACCEPT, modified.** Coarse pointer only, when cells are under 44 px (8×8 under 380 px, any 9×9). Passive: shown after a 150 ms hold or during a drag, never on a quick tap; core input rules unchanged. The cell at 2× above the finger, clamped to the viewport, captioned "Row 7, column 5 · bed H", `aria-hidden`. `loupeTip` once per device; no px copy; pinch-zoom stays on.
4. **Fri/Sat Relaxed offer: ACCEPT, modified** (§3.11 step 4): once, for devices with no daily solved, after the tutorials, inline, two equal buttons (no dark pattern, C29).

**Other proposed changes:** D1 texts REJECT (not picked). D2 texts REJECT (not picked). D3 lanes ACCEPT. `text.lantern: "lamp"` REJECT. D3 week-one notes MODIFY (tense and piece name fixed). Theme MODIFY (J7 with E3). Offer text MODIFY (J8). Board sizes ACCEPT. `symbol: "candle"` REJECT (moot).

### 3.15 Byte budget (raw; core outside it)
| Part | Cap |
|---|---|
| Engine block (comments stripped, plus E1–E4) | 73.5 KiB |
| CONFIG (35 notes with tallies, UI text, inputs) | 16 KiB (test/run.js caps the block at 16 KiB) |
| Head (meta, font links) and REMIX GUIDE | about 4.7 KiB (may exceed 4 KiB: round-1 ruling) |
| CSS (board, world, art, forced colours, high contrast), readable | about 16 KiB |
| Game JS (wiring, light moment, demo, loupe, log, settings, share), readable | about 36 KiB |
| **UI total** | **no separate cap (round-1 ruling): the game JS and CSS ship readable** |
| **Game part** | **≤ 137 KiB (hard 138; check-page fails above 140).** Round-1 ruling; round 4 measures 135.6 KiB. |
| pz-story / pz-sound | none / none |
| Page | ≤ 300 KiB (round 4: 295.6 KiB with the 159.9 KiB core 0.2.1) |

**Cut order:** (1) the 1240 left-column extras (keep How to play); (2) the demo's second pass; (3) the statistics dialog (stats stay on the card); (4) CONFIG comments, keeping the remix lines. Never cut: the light moment, the moths setting, conflicts, the hint ladder, forced colours, high contrast, keyboard play, the loupe. The maker returns only if the UI lands under 24 KiB.

### 3.16 The ten riskiest details
1. **E1.** Without it the page carries 18.6 KiB of dead story code, or check-page FAILs.
2. **Page width.** `overflow:clip` on the fx layer; scrollWidth equals the viewport in every solve frame (the mock hit 409 at 390).
3. **Moth count.** Follows the tally ("1 moth, 1 kind" draws 1); each moth rests in its own lantern's cell; band moths clear all text (C16).
4. **No end snap.** Rotation on the inner `<svg>`, translate on the outer `<i>`.
5. **Dark board.** §3.2 dark regions; core audit 0 notes; ink ≥7:1 on every bed.
6. **Card placement.** 0 px board overlap at every size (the mock overlapped 5–15 px).
7. **360×640 fit.** Hook visible, tools on one row, whole board in view, week strip at 7×44 px.
8. **Input mapping.** Tool, hold and drag never collide with the loupe; `.is-down` survives re-render; Relaxed gets `autoDots`.
9. **Timing.** Card at 760–820 ms; tap skips; reduced motion has no motion; restore uses `still()`; nothing runs at idle.
10. **Notes.** Weekday-locked (guard); none on tutorials, practice or codes; notes off removes the tally from card and share.

### 3.17 Acceptance tests (critic loop)
Each risk in §3.16 is also a test. In addition:
- **Build:** `check-page.mjs` 0 FAIL, no pz-story block, game part ≤137 KiB (hard 138), page ≤300 KiB; `engine-test.mjs` 0 errors; `test/run.js` passes; `name-lint --text` PASS on all CONFIG words.
- **Frames** (390×844, 360×640, 1240×800, light and dark): title, hook, whole board; ≤25 words; no meter or tools before the first tap; no board shift on font load or first tap. **Poster** at 380 px and 1:1: title whole, three given halos visible.
- **Overflow and targets:** 0 horizontal scroll 320–1240 in every solve frame and with the card open; all targets ≥44 px except loupe-assisted cells; no loupe on a 100 ms tap.
- **Solve timing:** a tap at 200 ms brings the card within 20 ms; reduced motion: 0 animations, card at about 300–450 ms; 2 s later, 0 animations and 0 rAF.
- **Moths:** count per §3.8; no moth box meets text or leaves its cell; moths off gives 0 nodes. **No leak:** a wrong and a right lantern are pixel-identical before the solve; meter ≤92%.
- **Accessibility:** axe 0; contrast audit 0 notes in all four sets; forced colours playable; greyscale and deutan/protan/tritan read beds by walls and patterns; keyboard-only solves of tutorial 1 and a 7×7.
- **Flow:** fresh storage opens tutorial 1, solved in ≤30 s; demo at 5 s, at most twice; Fri/Sat offer once, both paths work; hints move the board 0 px; share matches §3.10; night N shows `notes[(N−1) % 35]` and Mondays get 1, 8, 15, 22, 29.
- **Emulator tour** (390 and 1240, light and dark): tutorial 1 → solve → card → Tonight's garden → two moves → hint → Contents → Gran's list → close; 0 page errors.

---

## 4. Rejected ideas (do not re-add)
- "Lamp" for the piece (breaks title, rule, hints, remix).
- A new core `arrive` primitive (per-moth `ignite` covers it, inside core's skip registry).
- Moth counts from the seed (they contradict the note; use `tally`).
- A "23 of 91 so far" counter (no data; compulsion-adjacent).
- Sunday and season-end cards (no SPEC field, 40-word cap, a card between plays).
- Month names in notes (clash with the real calendar).
- Lanterns lit in fill order; amber light (Lantern Garden's).
- D1's rime white-out and ice light (Fernprint).
- D2's handwriting face, beam circles, multicolour pools (illegible, wrong reach shape).
- The "Squares here are 36 px" caption, a loupe on every tap, commit-on-release.
- A 9×9 daily lane; the pz-story and pz-sound blocks (sound off in v1).
- Crowns, flat candy tints, tints told apart by hue alone (Queens trade dress).
