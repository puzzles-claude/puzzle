# Lantern Beds: three creative directions

Three directions for the daily lantern grid, each built on the C2 "Light as material" shell.

**Files**
- Mocks: `mocks/d1.html`, `mocks/d2.html`, `mocks/d3.html`. With no query a mock indexes every frame; `?f=<frame>&m=light|dark` shows one. Frames: first, poster, mid, s0–s800, card, story, fit9, week, share.
- Contact sheets: `shots/d1-sheet.png`, `shots/d2-sheet.png`, `shots/d3-sheet.png`.
- Poster comparison: `shots/posters-compare.png` (all three cards at 380 px, light and dark, with 1:1 crops).

**What the mocks are**
- The boards are real engine output: 2027-01-04 Relaxed 6×6, 01-06 Standard 7×7, 01-08 Tricky 8×8, plus a 9×9 from the maker.
- Bed colours are the engine's own 4-colouring.
- Each timing is drawn as a still frame; nothing animates.

**Credits and naming**
- The genre, Star Battle, is by Hans Eendebak (WPC 2003).
- The mocks use no crowns, no "Queens", and no flat candy regions.
- Character names are working fiction. The G0 name search has not been run.

---

## Shared board layer (all three)

Written once (`lb-game.css`, 7.7 KB) and skinned three times.

**Bed identity rests on four cues:**
1. Walls, 3.2 px (2.8 px at 9×9), plus 1 px hairlines inside each bed.
2. One of four tints, from the engine's corner-aware 4-colouring.
3. A pattern per tint.
4. Letters A–I. These are always on in high contrast and forced colours (`bedLetters`).

In forced colours, squares become Canvas; walls, letters and dots become CanvasText; hairlines become GrayText; the lantern plate inverts; and every world effect is hidden.

**Contrast and tint separation**

| | D1 L | D1 D | D2 L | D2 D | D3 L | D3 D |
|---|---|---|---|---|---|---|
| ink vs tints | 10.2–14.0 | 5.1–8.5 | 10.7–11.8 | 6.6–9.5 | 10.2–13.6 | 4.7–4.8 |
| wall vs tints | 10.2–14.0 | 4.0–6.8 | 10.7–11.8 | 5.6–8.1 | 10.2–13.6 | 3.7–3.8 |
| min tint ΔEok×100, normal / grey | 6.2 / 2.6 | 8.1 / 0.4 | 5.6 / 0.1 | 9.4 / 1.6 | 4.7 / 2.2 | 4.3 / 0.1 |
| min tint ΔEok×100, protan / deutan / tritan | 2.6/3.7/3.6 | 3.1/2.0/3.9 | 1.0/2.5/1.7 | 3.5/2.1/4.3 | 2.6/4.1/5.7 | 2.5/2.5/3.4 |

- C2's `derive()` reports 0 failures on its 14 pairs for every direction.
- The tints are close to each other on purpose. Muted tints are what keep the board from looking like Queens. Hue is the fourth cue, not the first.
- The greyscale tiles on each sheet show the beds still read from walls and patterns alone.

**Three states, three shapes.** Empty is tint plus pattern. A dot is a 19% ink disc. A lantern is a 62–76% plate with a 2 px ring and the world's glyph. Shape alone separates the states (C08). The player's own marks appear instantly.

**Conflicts.** Checking follows the rules only: two lanterns in a row, column or bed; touching lanterns; or a unit left with no open square. A wrong mark that breaks no rule is never flagged. Each conflict shows three things:
- C2's 3 px dashed square;
- a link drawn in the world's style;
- a caption naming both squares.

**Phone fit** (square size in px; 12 px side padding from 8×8 up)

| | 6×6 | 7×7 | 8×8 | 9×9 |
|---|---|---|---|---|
| 360 px | 54.7 | 46.9 | 41.0 | 36.0 |
| 390 px | — | 49.7 | 44.5 | 39.6 |

- The engine's lanes are 6, 7, 8 and 8, so a 9×9 only comes from the maker or a friend's code.
- Where a square falls under 44 px, the trade-off is accepted and the **precision loupe** helps. On press, the touched square shows at 2× above the finger with a caption ("Row 7, column 5 · bed H"), and the mark commits on release (see the `fit9` frame).
- Pinch-zoom is never blocked, and C2's keyboard cursor works at every size.

**Week and first visit.**
- Lanes are renamed for each world. The M–S week strip is the front door to the archive.
- A first-time visitor on a Friday or Saturday gets a one-time offer under the board: that week's Tuesday Relaxed garden first, today's garden second (see the `week` frame).

**Quiet first frame.** Only the title, a hook of 12 words or fewer, and the board. The meter and tools appear after the first tap.

**Share.** C2's light curve (`▁…█`, lanterns lit over time), the time, hints used, and the world's line. Never the grid, the beds, or any position.

---

## D1 · Frostwatch

**Logline.** A hill orchard in a late frost spell. Each night you set one candle lantern per row, column and bed. At the solve, frost falls over the whole garden, then thaws back out through every bed from its own candle.

**Hook (10 words):** "Frost tonight. One lantern in every row, column and bed."

### Story layer

**Cast.** "I", the orchard keeper sitting up through five weeks of frost; the radio, always pessimistic; and my mother, who appears only as the second hand in the shed-door readings (from 1987) and in the season end.

**Arc.** One blossom a week (plum, damson, pear, cherry, apple), from first frost to last.

**Lanes as frost severity**, so the archive reads as a weather log:

| Lane | Name |
|---|---|
| Relaxed | Light frost |
| Standard | Ground frost |
| Tricky | Hard frost |
| Expert (practice) | Black frost |

**Delivery**
- *Hook:* shown on the first visit. Later visits show that night's note a in the band.
- *Inline opening:* the kicker "Night 3 · Ground frost". After the first tap, the caption reads "A dot: no candle here. Tap again for a candle."
- *Card:* note b, the morning reading.
- *Logbook (Frost log):* one row per night with severity, a frost-depth bar, the low, note a, and note b once solved. Unsolved nights say "Tomorrow night." Colophon: "The shed door has readings going back to 1987, in two hands."
- *Archive:* the week strip, with severity ticks.
- *Chapter end:* a Sunday card. Night 35 closes the season.

**Sample texts**

1. Note, Wednesday (81 characters): *The plum opens. Minus two by midnight.* / *Not a petal lost. Minus three at the gate.*
2. Sunday chapter end (50 words): *Week one in the frost log. Seven nights, lowest minus five, and the plum kept every petal. The candles go back in the shed, wicks down. Next week, the damsons. The radio promises another cold spell by Tuesday. It has promised that since 1987, and some years it was right.*
3. Season end (50 words): *Last frost of the spring. Thirty-five nights in the log, coldest minus seven, under the cherry. The apple set fruit on every branch I sat up with. I write the date on the shed door under my mother's last one, and put the candles away until somebody's radio says frost.*

**Solve as story beat.** The rule is the story: one candle per bed keeps that bed safe. Frost covers everything, then lifts through each bed from its candle and never crosses a wall. The card then gives the reading.

### World inputs

| Input | OKLCH | Light | Dark |
|---|---|---|---|
| band (frost slate) | .31 .032 245 | #223240 | #25323d |
| tile | .965 .008 240 | #eff4f8 | #1e2428 |
| ink | .22 .03 250 | #101c28 | #ebf1f7 |
| fill | .34 .045 250 | #263a4e | #96aec7 |
| light (ice) | .96 .035 215 | #dbf8ff | #dbf8ff |

- **Bed tints, light:** blush .90/.034/10, sage .865/.042/152, straw .93/.048/92, heather .83/.034/272.
- **Bed tints, dark:** .43/.06/355, .42/.05/158, .51/.05/88, .39/.045/272. Dark walls are rime white.
- **Patterns:** plain, stipple, drill rows, 135° hatch.
- **Type:** Bodoni Moda italic for the title; Archivo for UI; IBM Plex Mono for the kicker and the log figures.
- **Motif:** a plum branch in bud entering the band from the top right (outside the 1:1 crop); rime hatching; a candle-pot glyph; frost-depth bars.

### Light moment (dark)

| ms | Frame | C2 vocabulary |
|---|---|---|
| 0 | Last candle placed. "Every bed has its candle." Held breath. | — |
| 120 | A warm-white halo on every candle. Rime settles on the top row at half strength. | `ignite`, `sweep` |
| 300 | Rime covers every square except the candles. "Frost is coming down." | `sweep` complete |
| 500 | Rime lifts from squares one step from their bed's candle (measured inside the bed), lifts halfway at two steps, and stays beyond that. "The candles keep it off the beds." | `douse`, ordered by in-bed distance |
| 800 | Beds clear. A glint ring on each candle. The plum buds open pink and a dawn wash rises behind the title. "Every bed kept." | glint, band art |
| 760 | Card: "Every bed kept" / *Not a petal lost. Minus three at the gate.* | C2 sheet |

- **No new primitive.** This is `sweep` and `douse` with a new ordering (breadth-first distance inside each bed). Because every bed has exactly one candle, the thaw draws the bed rule.
- **Reduced motion:** jump straight to the 800 state and show the card at once.

### Poster

- Slate band, Bodoni italic title, board centred across the band edge.
- At 380 px the title and board read; the hook (~5 px) does not, which is acceptable.
- The 1:1 crop keeps the title and the whole board.

### Game UI at 360 px

- **Reach outlines:** each placed candle draws a thin rounded square round its 3×3 no-touch zone. It uses only the player's own marks.
- **Conflict:** a short scorch zigzag between the touching candles.
- **Offer:** "New here? Start with a light frost." [Light frost first] [Tonight's garden]
- **Card:** "Every bed kept".
- **Share:** `Lantern Beds · Night 3 · Ground frost` / `▁▁▃▄▄▅▅▆▇█ 3:12` / `no hints · every bed kept · @puzzle`

### Wow, risk, bytes

- **Screenshot:** the 500 ms frame, where bed shapes thaw out of a white garden round their candles.
- **Main risk:** at 300 ms a dark board turns near-white. It happens once, so it is not a flash hazard, but it is harsh. In the build, cap dark-mode rime at L≈.62.
- **Other risks:**
  - The slate band must stay low in chroma, clear of Fernprint's Prussian blue.
  - The candle flame in the glyph is a small amber accent. The solve light is the thaw, never amber.
- **Bytes measured in the mock:** 7.7 KB board + 4.3 KB world CSS + 9.2 KB world JS = 21.2 KB raw / 7.6 KB gzip.
- **Production estimate:** about 18 KB / 6.5 KB gzip, plus one Bodoni Moda file.

---

## D2 · The Lighting Plan

**Logline.** Each week you draw a garden lighting plan for someone's event. Beds are planting washes; lanterns are ⊗ symbols. At the solve, evening comes down the sheet, the plan switches on, and the sheet is stamped LIT.

**Hook (11 words):** "Sunday's party needs light: one lantern per row, column and bed."

### Story layer

**Cast.** You, a garden lighting designer, answering in pencil (note b). The client writes in blue pen (note a).

**Arc.** Five commissions, one a week, and Sunday is always the event night:
1. A golden wedding at Rookery Lane (client G. Okonedo; "Mum" and "Dad").
2. A café courtyard reopening.
3. A school allotment open evening, where Year 4 writes the notes.
4. A widower who wants one bench lit.
5. Your own garden.

**Lanes:**

| Lane | Name |
|---|---|
| Relaxed | Sketch |
| Standard | Plan |
| Tricky | Detail |
| Expert (practice) | Specification |

Sunday's stage label reads "Party".

**Delivery**
- *Hook:* shown first, then note a on later visits.
- *Inline opening:* the drawing frame, tick border, scale bar and title block teach "this is a garden plan".
- *Card:* "Lights on" plus note b, in your hand.
- *Logbook:* the drawing register (LB-01…07, with day, stage and status, plus both hands' notes) and a title block (Client, Garden, Scale 1:50, Drawn: You).
- *Archive:* sheet numbers on the week strip.
- *Chapter end:* the Sunday card, stamped AS BUILT.

**Sample texts**

1. Note, Friday (82 characters): *Mum wants it to look like their first night.* / *I'm told that was a power cut. Noted.*
2. Sunday chapter end (51 words): *Sheet LB-07, as built. Forty guests, one gramophone, no rain. Dad read the toasts by the bench lantern and pretended not to need it. Mum asked who drew the plan, then asked for a copy for the hall. It goes in the register with a ring from someone's glass on it.*
3. Season end (47 words): *Sheet LB-35, as built: my own garden, for once. Four clients, four parties, and nobody asked for an airport. The register is full and the pencil is short. The last sheet has no margin notes; there was nobody to argue with but the fig. It stays dark.*

**Solve as story beat.** Solving signs off the drawing. Your answer to the client's worry appears as the lights come on.

### World inputs

| Input | OKLCH | Light | Dark |
|---|---|---|---|
| band (drafting olive) | .37 .065 112 | #414316 | #363814 |
| tile (tracing paper) | .97 .018 90 | #faf5e8 | #25231c |
| ink (graphite) | .25 .025 70 | #292014 | #f5efe9 |
| fill | .33 .04 70 | #43321e | #bca790 |
| light (rose) | .90 .07 15 | #ffd1d3 | #ffd1d3 |

- **Washes, light:** leaf .875/.058/135, sky .865/.042/245, rose .885/.048/15, sand .90/.062/72.
- **Washes, dark:** .39/.07/140, .36/.065/252, .39/.07/12, .45/.07/78. Dark walls are chalk.
- **Hatches:** 45°, −45°, 0°, plain. A 7 px pooled edge runs along each wall.
- **Type:** Josefin Sans 600 in tracked caps; Architects Daughter for the hand; IBM Plex Mono for sheet numbers; Archivo for UI.
- **Motif:** sheet frame, ticks, a "0 1 2 4 m" scale bar, the title block, the ⊗ symbol, dashed beam circles, revision clouds, and the LIT stamp.

### Light moment (dark)

| ms | Frame | C2 vocabulary |
|---|---|---|
| 0 | Last ⊗ placed. Each symbol carries a dashed beam circle. "Every bed has its lantern." | — |
| 120 | Dusk comes down the drawing: two rows, the second at half. | `sweep` |
| 300 | Dusk reaches row 5. Lanterns in the dusk rows come on top-down, each in its bed's pigment. This is not fill order, as in C2. | `sweep` + `ignite` |
| 500 | Whole sheet in dusk, all lit. Beam circles become light pools (a gradient with a solid contour, clipped to the drawing). | `expose` |
| 800 | "LIT · Sun 19:40" stamp replaces the sheet number. "Lights on." | new `stamp` |
| 760 | Card: "Lights on" / *One lantern by his bench, then.* | C2 sheet |

- **New primitive: `stamp`.** A one-frame opacity change with no motion, the drawing office's own sign-off. About 0.4 KB.
- **Reduced motion:** the final lit sheet with its stamp, and the card at once.

### Poster

- Tracked caps on olive inside a drawing frame.
- The title is set at 60 px so the 1:1 crop keeps it whole.
- At 380 px the washes read as a plan.

### Game UI at 360 px

- **Beam circles:** a dashed no-touch circle on each placed ⊗, drawn from the player's own marks.
- **Conflict:** a red revision cloud round both symbols. C2's square is suppressed so the outline is not doubled.
- **Offer:** "New here? Start with a sketch." [Start with a sketch] [Today's sheet]
- **Share:** `Lantern Beds · Sheet LB-03 · Plan` / `▁▁▃▄▄▅▅▆▇█ 3:12` / `no hints · @puzzle`

### Wow, risk, bytes

- **Screenshot:** the dusk drawing with coloured pools of light and the LIT stamp.
- **Main risk:** the handwriting face carries the hook and the card line. It is the least legible text in the set, and it is a third font.
- **Other risks:**
  - The light-mode washes are the most pastel of the three, which pulls toward Queens trade dress.
  - Dusk lowers board contrast, though only after the solve.
- **Bytes measured in the mock:** 7.7 + 6.7 + 8.4 KB = 22.9 KB raw / 7.7 KB gzip.
- **Production estimate:** about 20 KB / 7 KB gzip, plus Josefin Sans and Architects Daughter.

---

## D3 · The Moth Book

**Logline.** Gran's moth trap and her book of ticks from 1974. All summer you set one lamp per row, column and bed in the wild garden. At the solve, moths come in from the dark to the lamps, and the morning count goes in the book under hers.

**Hook (12 words):** "One lamp to every row, column and bed. The moths will come."

### Story layer

**Cast.** "I", through one summer of lamp nights. Gran appears only through her book: ink ticks and margin drawings. Moths go by their real common names.

**Arc.** 35 nights. Gran's book lists 91 kinds, and you are catching up ("23 of 91 so far"). The word "lantern" becomes **lamp** throughout.

**Lanes, with a weather icon each on the strip:**

| Lane | Name |
|---|---|
| Relaxed | Still night |
| Standard | Warm night |
| Tricky | Thundery night |
| Expert (practice) | New moon |

**Delivery**
- *Hook:* shown first, then note a on later visits.
- *Kicker:* "Lamp night 3 · Warm".
- *Card:* "Morning: 9 moths, 6 kinds" plus the note.
- *Logbook:* "Gran's list, and mine", with ticks in two hands each night.
- *Chapter end:* a Sunday tally card. Night 35 names one rare moth.

**Sample texts**

1. Note, Friday (84 characters): *Thunder about. Best moth weather there is.* / *Forty-one moths. I stop counting Rustics.*
2. Sunday chapter end (47 words): *Week one in Gran's book: eleven kinds, three new to me, none new to her. She ticked everything in ink, decades before I could spell Lepidoptera. Next week the hawk-moths should come properly. I have bought a second egg box, which she would have called showing off.*
3. Season end (44 words): *The trap goes back in the shed for winter. Gran's book has a new line in it, in my hand, under hers: Clifden Nonpareil, one, on the lamp at the wild end. Thirty-five nights, ninety-one kinds. She would have pretended not to be jealous.*

**Solve as story beat.** Lighting the garden correctly is what brings the moths; the count is the morning after. The count and the kinds come from the night's seed (date and lane), never from lamp positions or from how you played, so they are safe to share.

### World inputs

| Input | OKLCH | Light | Dark |
|---|---|---|---|
| band (umber) | .27 .04 52 | #362113 | #342217 |
| tile | .955 .015 75 | #f6efe5 | #26221c |
| ink | .22 .03 50 | #26160e | #f6eeea |
| fill (night violet) | .29 .035 290 | #2b283c | #aaa8c0 |
| light (actinic) | .88 .09 292 | #d8d1ff | #d8d1ff |

- **Beds, light:** primrose .915/.072/100, rosebay .855/.056/352, fern .885/.062/130, heather .83/.05/305.
- **Beds, dark:** all at L≈.52–.53, so that light ink reaches 4.7:1 and dark walls reach 3.7:1.
- **Patterns** are wing markings: freckles, scallops, lattice, plain.
- **Type:** Fraunces 620 (opsz 144, SOFT 60); Newsreader italic for the hook and book entries; Archivo for UI.
- **Motif:** resting moths in the band's top row, wing patterns, a lamp glyph (shade, globe, rays), and Gran's ticks.

### Light moment (dark)

| ms | Frame | C2 vocabulary |
|---|---|---|
| 0 | Last lamp placed. "Every bed has its lamp." | — |
| 120 | Actinic violet-white halos come up, some still at half. | `ignite`, staggered |
| 300 | Nine moths 42% of the way from the nearest board edge to their lamps. "Something is coming in to the light." | new `arrive` |
| 500 | Moths 84% of the way. | `arrive` |
| 800 | Moths at rest beside the lamps. Two more settle in the band's top row, clear of text. "Morning: nine moths, six kinds." | — |
| 760 | Card: "Morning: 9 moths, 6 kinds" / *Warm and close. Gran's book promises Elephant Hawk. Two, pink as sugared almonds.* | C2 sheet |

- **New primitive: `arrive`.** No C2 event moves an object across the board. This one moves at most 9 SVG nodes by transform only, over 500 ms with ease-out, and stops without looping.
- **Reduced motion:** moths drawn at rest, halos on, card at once.

### Poster

- Umber band with a soft glow behind the Fraunces title and four resting moths.
- At 380 px it is the warmest of the three cards.
- The 1:1 crop keeps the title and board.

### Game UI at 360 px

- **Conflict:** a dotted chain between the lamps, plus C2's dashed squares.
- **Offer:** "New here? Start on a still night." [A still night first] [Tonight's garden]
- **Share:** `Lantern Beds · Lamp night 3 · Warm` / `▁▁▃▄▄▅▅▆▇█ 3:12` / `no hints · 9 moths, 6 kinds · @puzzle`

### Wow, risk, bytes

- **Screenshot:** moths settled round violet-lit lamps.
- **Main risk:** some players fear moths, and insects moving near a finger is the worst case. The build would need a "no moths" setting (halos only). Wings over dots at 800 ms also cost a moment of legibility.
- **Other risks:**
  - Dark mode only just passes (4.7 and 3.7).
  - Greyscale identity rests on the patterns alone.
  - I dropped "Moth Night" as a name, because National Moth Night is a real UK recording event.
- **Bytes measured in the mock:** 7.7 + 4.0 + 8.0 KB = 19.8 KB raw / 7.1 KB gzip.
- **Production estimate:** about 18 KB / 6.5 KB gzip, plus Fraunces.

---

## My ranking

1. **D1 Frostwatch.** Its light moment is the only one that *draws the rule*. The thaw spreads inside each bed from its single candle and stops at the walls, so the solve explains why the answer is right without leaking anything beforehand. The lane-to-frost-severity mapping is the best "garden's week" of the three: Light, Ground, Hard and Black frost read as difficulty with no legend. The frost log is a strong editorial story surface with real numbers, and the notes have a natural tension (will the blossom hold?). It is the furthest from both C2's amber string and Queens. Fix the 300 ms white-out in dark mode and keep the slate band clear of Prussian blue.
2. **D2 The Lighting Plan.** The most original framing and the richest story surfaces. The two-hand margin notes and the drawing register are the best writing vehicle in the set, and the LIT stamp is a lovely, cheap ending. It drops to second for the handwriting face, a third font, and the most pastel light mode.
3. **D3 The Moth Book.** The most charming screenshot and the warmest voice (Gran's book). But it needs a new moving primitive, carries a phobia risk, and its dark-mode contrast only just passes.

Grafts worth taking into D1: D2's beam circles as an optional placement aid; D2's AS BUILT idea as a Sunday "KEPT" stamp; and D3's two-hands logbook, which D1's shed-door colophon already echoes.

---

## Proposed content changes

These are not applied; `content.js` and `story.js` are untouched.

1. **Use 35 notes, not 36.** `noteFor` takes `notes[(number-1) % length]`, and daily #1 (2027-01-04) is a Monday. With 35 notes, each note always lands on the same weekday, so Friday's note can promise a hard night. Write five weekly arcs (Mon→Sun), each a + " " + b of 84 characters or fewer. All 21 week-one notes below pass that check.
2. **D1, the pick:**
   - `text.lanes: { relaxed: "Light frost", standard: "Ground frost", tricky: "Hard frost", expert: "Black frost" }`
   - `story.hook: "Frost tonight. One lantern in every row, column and bed."`
   - `story.solved: "Every bed kept. The frost stays on the path."`
   - `story.helped: "Every bed kept, with a little help. The frost stays on the path."`
   - Week-one notes, a / b:
     - Mon: "Frost all week, says the radio. Out come the candles." / "Only a light one. Minus one."
     - Tue: "Buds showing white on the plum." / "The grass crunches. The buds don't care. Minus one."
     - Wed: "The plum opens. Minus two by midnight." / "Not a petal lost. Minus three at the gate."
     - Thu: "Clear sky, no wind. The worst kind." / "Rime on the gate, none in the beds. Minus three."
     - Fri: "Hard frost tonight. Candles filled to the brim." / "The blossom holds. Minus five."
     - Sat: "Second hard night. I doze in the shed chair." / "Wicks trimmed at four. Minus four."
     - Sun: "Wind from the west. One more night." / "Thaw by nine, and the bees are out. Plus four."
   - Weeks 2–5 follow damson, pear, cherry and apple, ending on the season-end text above.
3. **D2, if picked.**
   - Lanes: Sketch, Plan, Detail, Specification.
   - Week-one notes, a / b:
     - Mon: "Fifty years on Sunday. Light the garden for it?" / "Yes. Starting at the gate."
     - Tue: "Mum says no lanterns near the fig. Bats." / "Fig stays dark. Bats keep the back wall."
     - Wed: "Dad says he can read by moonlight. He cannot." / "One lantern by his bench, then."
     - Thu: "Can the path glow without looking like an airport?" / "Low and warm. No runway."
     - Fri: "Mum wants it to look like their first night." / "I'm told that was a power cut. Noted."
     - Sat: "Rain forecast. Do lanterns mind rain?" / "These don't. Guests might."
     - Sun: "Forty guests, one gramophone, no rain." / "They dance by the shed. Not on the plan."
4. **D3, if picked.**
   - Lanes: Still night, Warm night, Thundery night, New moon.
   - `text.lantern: "lamp"`, and "lamp" replaces "lantern" in all visible text.
   - Week-one notes, a / b:
     - Mon: "Gran's trap out on the lawn, her book on my knee." / "Six Heart and Darts. Her regulars."
     - Tue: "Still and cool. Nearly didn't bother." / "One Peach Blossom, perfect. Glad I did."
     - Wed: "Warm and close. Gran's book promises Elephant Hawk." / "Two, pink as sugared almonds."
     - Thu: "Buff-tips on the egg box, posing as twigs." / "Gran drew one in the margin. Better."
     - Fri: "Thunder about. Best moth weather there is." / "Forty-one moths. I stop counting Rustics."
     - Sat: "Rain by ten. Lamp on anyway." / "Only an Uncertain. Gran would laugh."
     - Sun: "Last warm night of the week." / "A Swallow-tailed Moth, pale as a page."
5. **Theme.** `theme.hue: 40` is commented "lantern amber". Replace it with the chosen world's five C2 inputs (tables above) once the rewritten shell exposes theme keys. Amber is no longer the solve light.
6. **New offer text**, which needs a shell hook (a build item): `text.offer = { line: "New here? Start with a light frost.", easy: "Light frost first", today: "Tonight's garden" }`.
7. **Board sizes.** The brief says 5×5 to 9×9, but the lanes are 6, 7, 8 and 8. Keep them. At 8×8 a 360 px phone already needs the loupe (41 px squares). A 9×9 daily would make the loupe mandatory every Friday, so leave 9×9 to the maker.
8. **Symbol.** D1's candle-pot glyph would be a new `rules.symbol: "candle"`. That is an engine and asset task, not a content change.

## Gaps in the mocks

- Not mocked: hint-ladder visuals, keyboard focus styling, the maker, the Expert practice screen, and tablet layouts.
- Motion is shown only as still frames.
- Byte counts were measured on mock code that includes frame scaffolding, so the production figures are judgement.
