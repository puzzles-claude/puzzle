# Crossing Notes · three creative directions

House style C2 "Light as material" with the jury-2 grafts: a quiet first frame, a hook of 12 words or fewer, editorial story surfaces, keycaps with travel, a 120 ms held breath before light, nothing important at the edges of a 1:1 crop.

**Files**

- Mocks: `mocks/d1.html`, `d2.html`, `d3.html`: static HTML on the C2 showcase shell and `derive()`. No hash shows the frame index; `#f=<frame>&m=light|dark` opens one frame. Grids are real `cn:g1` layouts (layoutSeed 1): week 1, the demo gift, weeks 2, 4 and 6, and a 10×12 stress list.
- Sheets: `shots/d1-sheet.png`, `d2-sheet.png`, `d3-sheet.png`, and `shots/posters.png` (all three 1200×630 cards at 380 px, light and dark, each beside its 1:1 crop).

---

## Shared across all three (the hard layout problems)

**First frame (390×844).** It has six things:

1. The mast: `@puzzle`, an "Open a gift" pill and the menu.
2. The kicker "Merrin Reach · Week 1".
3. The title.
4. The hook "The first boat leaves at six. The bell is missing."
5. The week-1 board (9×9).
6. One button, "Write a crossing for someone".

That is 25 words above the fold (C03). Nothing moves until the first tap.

**Play at 360 px.**

- After the first tap the band folds into a 56–68 px play bar: menu, title, letter meter, and Undo/Hint/Check.
- A dock is pinned at the bottom. It holds a status line, the clue bar (44 px arrows, 52 px clue) and a QWERTY keyboard. Keys are 46 px tall, or 44 px on screens shorter than 700 px, where a compact dock applies.
- When the board is taller than its region it scrolls inside the region, so the whole active word always clears the dock by 8 px.
- **Measured, 10×12 stress grid at 360×640:** dock 240 px, room 332–342 px, stage scrolls 70–90 px, cells 31.6–32 px, keys 44 px.
- A chip, "↑ 1 marked above", appears when a cell marked by Check has scrolled out of view.
- When there is room, the crossing clue for the current cell shows under the board.
- Cells at 10 columns are 32 px, below 44. The clue-bar arrows (44 px) and tap-to-toggle direction are the main way to navigate. The engine's 13×13 `zoom` lane covers lists that need more room.

**Light never leaks correctness.**

- The meter counts letters filled × 0.92. The last 8% is held for the solve.
- Right and wrong show only on Check. A wrong letter gets a dashed outline plus an underline, so it is coded by shape as well as colour. The status reads "2 letters need another look."
- The world's light moment plays only on the solve.
- See "Proposed content changes" §1: the engine's `unit`/`progress` follow *correct* cells and must not drive anything during play.

**Giver: a card, not a form.**

- One sheet of paper with "Dear [Rosa],".
- Each word is set as letter tiles with its clue in serif italic beneath, like a line of a card.
- Lint appears inline under the row it concerns, for example: "The clue for PIANO gives the answer away. Try …".
- A counter shows "28 of 60 letters", plus an "Add a word" button.
- Send: the real grid's preview and friendliness band, the note (166 of 280), the signature, one button that turns into "Copied", the code, and "Anyone with this code can read it. Leave out addresses and phone numbers." The copied text is a sentence plus the code; the decoder accepts words around `CN1-…`.

**Opener.** A paste field ("Words around the code are fine. Nothing leaves this device."), then a gift card naming the sender and the title, with one button.

**Solver's peak.** The light moment ends by handing the screen to Kit's note. The keyboard douses and a sheet carries the note, the stats, and "Write one back" (primary) / "Copy a note to Kit". The note never comes before the grid is solved.

**Share text (spoiler-safe in every direction).**

```
Solved your crossing in 6:12, no hints.
▁▁▂▃▃▄▅▅▆█
Crossing Notes · @puzzle
```

The bars are letters filled per tenth of the solve time. There are no letters, no grid shape and no positions. House weeks read "Merrin Reach · Week 2 · 4:40, one Check".

---

## D1 · Far Bank

**Logline.** A night river. Your grid is your lamp. When the last word lands, the window across the water lights and its reflection runs down through your words to the note.

**Hook (gift opener and share card, 7 words).** "Solve their words. The far lamp answers."

### Story layer

**Fiction and cast.**

- Teodor keeps the ferry hut at Merrin Reach. Nkem runs the tea hatch on the far bank.
- The two of them talk across the water by lamp: two flashes mean the kettle is on; three mean come across.
- The house set is *the lamp code*. Over six weeks the player learns the code. In week 6 they find that the sealed letter on the hut shelf (week 3, already in content) is Teodor's, to the tea hatch.

**Delivery.**

- After each house solve, a chapter-end sheet ("The far lamp answers"): a drop cap, the week's note, and a mono colophon "Tide: … · Teodor, the ferry hut".
- "Notes in the window 2 of 6" opens the archive.
- One inline line sits in Contents. Nothing appears on the first frame.

**Sample texts.**

- Inline, week 1 (14 words): "Dusk. Teodor lights the hut lamp and pins this week's crossing to the glass."
- Note, week 2 (40 words): "SCONE stays because of a long argument on the 7:40. I have not taken a side in print, and I never will. At six Nkem flashed twice from the hatch, which means the kettle is on. Tide: low and turning."
- Solved beat, week 6 (43 words): "The step is under water and the boat goes anyway. Halfway over, the far lamp flashes three. Three means come across. Teodor has the letter from the shelf in his coat, the one nobody claimed. It was always addressed to the tea hatch."

**The solve as the story beat.** The light you earn is the answer from the other bank. In a gift, Kit is the far lamp. In week 6 the far lamp flashes three, so the player solves Teodor across.

### World inputs (OKLCH, fed to C2 `derive`)

| | band | tile | ink | fill | light |
|---|---|---|---|---|---|
| light | .27 .045 213 | .962 .012 210 | .22 .03 225 | .40 .075 206 | .86 .17 150 |
| dark | .27 .045 213 | .26 .016 213 | .95 .01 210 | .80 .11 160 | .86 .17 150 |

- **Band:** peat teal, a dark river.
- **Light:** starboard green: not amber, and used only as light, never as a band ground.
- **Fonts:** Fraunces italic (SOFT 100, opsz 144) for the title and story voice; Archivo for the UI; IBM Plex Mono for the colophon and share text.
- **Motif:** a low far shore with a hut and one window, set along the foot of the band. Short ripple strokes on the water.
- **Play bar:** keeps that shore as a 16 px horizon.

### Light moment: "glade" (a new primitive built from ignite + expose)

| t | What happens |
|---|---|
| 0 ms | The last letter lands instantly. The meter is at 92%. Nothing else moves. |
| 120 ms | The far window ignites in the play bar's shore: the halo's opacity and scale, 360 ms. Status: "Solved. The far lamp answers." |
| 300 ms | The glade starts at the top of the board. Broken reflection strokes expose row by row: scaleX .15→1 plus opacity, 260 ms each, 45 ms per row. Under the tiles, the column widens toward you from 7% to 20% of the board. |
| 500 ms | Mid-board. Each tile the column crosses takes a rim of light on its top edge, as light from the far bank would. The rim is a layer's opacity. |
| 800 ms | The dock has doused (640 ms, 140 ms). The note sheet rises 8 px and fades in (760 ms, 160 ms). The glade runs on through the gap into the sheet's lit top rule. |
| card | At about 920 ms everything is still. The card holds the note, the stats and the two actions. Total ≤ 1.1 s; a tap skips. |

**Why a new primitive.**

- C2 `sweep` is a band of light moving across the board. The glade is a *reflection*: it has a source (the window), a direction (toward you) and a broken texture.
- It reuses `expose` per stroke, so only opacity and transform animate.

**Reduced motion.**

- At 120 ms the window, the whole glade and the rims appear in one 200 ms opacity fade.
- The card follows after C2's 420 ms hold. No stroke moves.

### Poster (1200×630) and the 390 phone

- Fraunces italic title at 84 px over the shore, board below. At 380 px title and board read in both modes; the 1:1 crop keeps title, hut window and board (side columns sit wholly outside it).
- Phone: title on one line, shore at the band's foot, board overlapping it by 52 px.

### Game UI at 360

- **Giver:** title "Light a lamp for Rosa". The tiles are dark teal keycaps. A wick dot brightens with the letter count, as the lamp will.
- **Send:** "Ready to cross".
- **Opener:** a teal gift card with a small window icon.
- **Result card:** the note in Fraunces italic at 19.5 px, then the stats, the curve and the share text. The primary button is lit green with dark ink.

### Wow, risk, bytes

- **Wow:** the reflection reaching through *your own words* toward you. It is the most physical light in the set, and the calmest.
- **Risks:**
  - The night world is dark even in light mode.
  - The peat-teal band (h 213, C .045) is the nearest of the three to Prussian and bottle green. Keep C ≤ .05 and h 205–215.
  - On tall grids the glade needs its column clamped, so it never reads as a selected column (the rim, not a fill, solves this).
- **Game-UI cost:** ≈ 26 KiB raw (≈ 9 KiB gzip): ~20 KiB shared UI + ≈ 6 KiB world (shore SVG, stroke generator, rim CSS, chapter sheet).

---

## D2 · Onion Skin

**Logline.** Thin airmail paper. Your words are ruled on the front and your note is written on the back. When the grid is done the sheet is held to the light, the note shows through backwards, then the sheet turns over and reads.

**Hook (10 words).** "Your words on the front. Your note on the back."

### Story layer

**Fiction and cast.**

- Each week's crossing is pinned up in the hut. Teodor writes a note on its back, signed with the tide.
- The house set is *change of hand*: from week 4 (the green lamp) the backs read a little differently, signed "Tide: …, probably."
- In week 6 the back is signed **Yuki**. Teodor has been teaching her to set the crossing. It is a handover, not a loss.

**Delivery.**

- The house note *is* the back of the week's sheet. You read it when it turns.
- A short beat follows on a sheet below, with "Turn over" and "The backs so far 4 of 6".
- The inline line is in Contents.

**Sample texts.**

- Inline (13 words): "Hold it to the light when you're done. Teodor writes on the back."
- Back, week 4 (40 words): "OWL is the shortest word set here, and the only one a passenger wrote in about. She wanted NIGHTJAR. She was right, it is lovelier. It is also eight letters, and the owl was on the roof. Tide: ebbing, probably."
- Back, week 6 (37 words): "I have written the backs since the green lamp. Teodor said sign them when you're sure. The river is over the step, the pump is coughing, and I am sure. Tide: higher than I'd like. Probably. — Yuki"

**The solve as the story beat.**

- The solve physically uncovers the message. For a gift, that means Kit's note was behind the words Rosa just placed all along.
- For the house set, the turn reveals who is writing. In week 6 the signature is the reveal.

### World inputs

| | band | tile | ink | fill | light |
|---|---|---|---|---|---|
| light | .25 .008 62 | .97 .022 86 | .24 .045 258 | .30 .07 258 | .88 .11 232 |
| dark | .25 .008 62 | .27 .012 86 | .95 .012 86 | .82 .08 232 | .88 .11 232 |

- **Band:** charcoal desk. **Tile:** cream airmail paper. **Ink:** blue-black. **Light:** north-window blue.
- **Fonts:** IBM Plex Mono 500 caps for the title (typewriter, postmark); Newsreader italic for notes and clues; Archivo for the UI.
- **Motif:**
  - Airmail chevrons along the top edge, and a "MERRIN REACH · WK 1" postmark.
  - The board is one sheet: 1 px ink rules, open squares for blocks, and a centre fold crease.
  - Cell numbers are Plex Mono at 12 px.

### Light moment: "backlight" + "turn" (two new primitives)

| t | What happens |
|---|---|
| 0 ms | The last letter lands. |
| 120 ms | Backlight: a glow rises behind the sheet (radial layer, opacity and scale, 380 ms) and the paper brightens. In dark mode the paper lifts to a lit cream. Status: "Solved. Hold it to the light." |
| 300 ms | Under the letters, the back's words show through mirrored, word by word (expose, 240 ms, 10 ms stagger). |
| 500 ms | Fully backlit. The note sits as a reversed shadow among your answers. |
| 800 ms | Turn: rotateY 0→180° over 560–900 ms with 1200 px perspective. At 800 ms the leaf is almost face-on. The back reads "Dear Rosa, …" and the grid ghosts through it, mirrored, at 13%. The dock douses (700 ms). |
| card | At 900 ms the card rises 8 px (160 ms): "From Kit · on the back", the meta, Turn over, Write one back, Copy a note to Kit. Total ≈ 1.06 s. |

**Why new primitives.**

- C2 lights things *from in front*. Here light passes *through* the material, the most literal reading of "light as material".
- The turn is the only 3D transform in the set. It is transform-only, and it is the message's real location.

**Reduced motion.**

- The backlight fades in over 200 ms.
- The back face cross-fades in place of the front (200 ms opacity, no rotation).
- The card follows after the 420 ms hold.

### Poster and the 390 phone

- Mono caps title at 56 px (about 37 px on the phone) on charcoal; postmark on the right, outside the 1:1 crop; the ruled cream sheet below. At 380 px it reads as a letter, unlike any other @puzzle card.
- Dark: thin rules on dark paper go quiet. Legible, but the weakest dark card of the three.

### Game UI at 360

- **Giver:** the sheet has Front · words and Back · note tabs. The Back tab writes the note over a 14% ghost of the real grid: "your grid shows through, as it will for Rosa".
- **Send:** "Folded and copied".
- **Opener:** a folded envelope "To Rosa" with a postmark and the button "Unfold it".
- **Result:** the back stays on screen above the card, so the note is the result.

### Wow, risk, bytes

- **Wow:** the message hidden behind the grid you just solved. It is the most gift-shaped reveal possible, and the giver journey becomes a real card with a front and a back.
- **Risks:**
  - The 3D turn (`backface-visibility` quirks in older WebKit; fall back to the cross-fade).
  - A 280-character note must fit the back of a short grid. The back needs a minimum height and a 17–20 px type ramp.
  - The ruled board departs most from C2's tile look.
  - Mirrored text must stay texture, never a puzzle.
- **Game-UI cost:** ≈ 29 KiB raw (≈ 10 KiB gzip): shared 20 KiB + ≈ 9 KiB world (two faces, show-through layer, turn, envelope, two-sided giver).

---

## D3 · Slack Water

**Logline.** The daytime crossing, seen side on. The ferry is your letter meter and stops just short of the jetty. On the solve it docks, the bell rings, and the ring travels out across your grid from the last square you typed.

**Hook (10 words).** "Fill the grid. The boat comes in. The bell rings."

### Story layer

**Fiction and cast.**

- This is the ferry's last season. A bridge is going up upstream, drawn faintly in the band.
- The bridge grows week by week:
  - week 1: one span missing and a crane at the gap;
  - week 5: complete;
  - week 6: shut for high water.
- The house set reveals that the whole river turns out to cross the old way one last time, and Yuki rings the bell for each boat.

**Delivery.**

- After each house solve, a chapter-end sheet with a small scene: the bridge as it stands that week.
- In week 6 the scene carries a "Bridge shut · high water" tag.
- "The timetable 6 of 6" opens the archive.

**Sample texts.**

- Hook, week 6 (11 words): "The bridge is shut for high water. The ferry runs anyway."
- Note, week 1 (40 words): "I nearly left TIDE out. Everyone on this river knows it. Then a surveyor from the bridge works asked why the timetable moves every week, and it went back in with the kindest clue I had. Tide: half and rising."
- Solved beat, week 6 (43 words): "Forty people come down to the step: the surveyors, the market, a boy with a blue umbrella, the goose. The bridge will open in spring. Today everyone crosses the old way, eight at a time, and Yuki rings the bell for each boat."

**The solve as the story beat.** The bell was missing in week 1. Each solve rings it. The ring starts from *your* last square, so the beat is literally yours.

### World inputs

| | band | tile | ink | fill | light |
|---|---|---|---|---|---|
| light | .885 .022 222 | .955 .028 75 | .24 .03 40 | .50 .13 18 | .80 .12 14 |
| dark | .30 .035 225 | .26 .014 60 | .95 .012 75 | .76 .11 16 | .82 .12 14 |

- **Band:** pale river mist in light mode, slate in dark mode.
  - Shell change: one line in `derive`. A band with L > .6 draws its art darker; it is marked `ART` in the mock.
- **Puzzle colour:** dawn rose. The current cell is rose, the word highlight is pale rose, and the light is rose.
- **Fonts:** Archivo wdth 125 / 760 for the title (ferry-terminal signage, two lines on the phone); Newsreader for the story voice; Archivo for the UI; Plex Mono for the share.
- **Motif:** the crossing in cross-section: near bank and jetty, water, far bank, the bell post, the viaduct upstream. The board's dark ground shows through its open squares as water.

### Light moment: "ripple" (a new primitive)

| t | What happens |
|---|---|
| 0 ms | The last letter lands. The ferry waits at 92%, short of the far jetty. |
| 120 ms | The ferry glides the last 8% and docks (translateX, 300 ms). |
| 300 ms | The bell has rung (200 ms): the bell lights rose and two sound arcs fade in. The first ring leaves your last square. Rings run under the tiles, seen in the gutters and the open water squares; three of them, 110 ms apart. Each tile takes a rose tint (an overlay's opacity, to .72) and lifts 2 px as the ring passes, at 45 ms per cell step. |
| 500 ms | The ring is about seven cells out. Tiles behind it settle to a calm .26 tint: slack water. |
| 800 ms | A 10×9 grid is crossed by about 650 ms. The dock has doused (640 ms). Kit's note slides in from the right, the far-bank side (760 ms, 32 px, 180 ms). |
| card | Rings fade out by about 1.2 s. The card has a rose top rule, the note in Newsreader at 20 px, the stats and a rose primary button. |

**Why a new primitive.**

- No C2 primitive starts from a point the player chose.
- The ripple is the bell's sound made visible on water. Built with opacity and transform only.

**Reduced motion.**

- The ferry is drawn docked.
- At 120 ms the whole grid takes the settled tint in one 200 ms fade. No rings.
- The card follows after the 420 ms hold.

### Poster and the 390 phone

- Wide grotesque title on one line at 58 px over the river scene; the 1:1 crop keeps title, ferry (mid-river) and board.
- At 380 px the daylight card is the warmest, and the lowest-contrast on a white feed. The dark slate card reads well.

### Game UI at 360

- **Giver:** "A crossing for Rosa". A mini crossing line fills with letters as the counter.
- **Send:** "Ready to sail", with the note box "Waiting at the jetty".
- **Opener:** a ferry ticket, "Admit one · Rosa", with a tear-off stub ("Single") and a rose button, "Cross over".
- **Week-6 chapter sheet:** the bridge scene and its tag.

### Wow, risk, bytes

- **Wow:** the ferry that crosses as you type is a progress bar you will remember, and the ring starts from your own square.
- **Risks:**
  - A ripple from a point is the most familiar UI gesture of the three, so it is the least ownable.
  - The rose fill (h 18) sits near the error red (h 27). Errors stay shape-coded (dashed outline plus underline). Consider a cooler fill (h 5) if the critic flags it.
  - The 16 px ferry strip is small.
  - The pale band is weak on a white feed.
- **Game-UI cost:** ≈ 27 KiB raw (≈ 9.5 KiB gzip): shared 20 KiB + ≈ 7 KiB world (scene generator, ripple, ferry meter, ticket).

---

## Byte budget (all directions)

- `engine.js` + `content.js` = 103.7 KiB raw. At the core's 172 KiB ratchet a 300 KiB page leaves **≈ 24 KiB** for all game UI, CSS and the REMIX GUIDE; at the projected 163 KiB core, **≈ 33 KiB**. D1 (26) and D3 (27) fit only at the projected core; D2 (29) is tight even there.
- The `pz-story` block (18.6 KiB) cannot fit; each direction uses a ~3 KiB local runner (chapter sheets and archive).
- Levers named in the engine's own report: a minified engine (52.8 KB) or splitting the maker from the solver. The owner's call.

---

## Ranking

**1. D2 Onion Skin.**

- The brief's peak is the message reveal, and only D2 makes the reveal *the same object* as the puzzle: the note was behind your answers all along. Light passing through paper is C2 at its most literal.
- It answers the giver problem best: a real card with a front (words) and a back (note).
- The house arc (the backs change hands, Yuki signs week 6) is personal without being sad.
- **Costs:** the most bytes and a 3D turn that needs care.

**2. D1 Far Bank.**

- The most polished and calmest light moment. The glade through your own words is beautiful and has a source and a direction.
- It builds directly on content already in place (the sealed letter on the shelf). It is the cheapest and safest build.
- It loses to D2 only because the note *arrives* rather than being *uncovered*.

**3. D3 Slack Water.**

- The warmest world, and the ferry meter is the best progress device here.
- But a ripple from a point is a familiar gesture, the pale band is weakest at 380 px in a feed, and rose sits close to the error red.
- **Graft into the winner:** the ferry-as-meter idea (in D2, a postmark that travels) and the bridge-per-week band art.

---

## Proposed content changes

These are not edited in this pass. Each is described here for the build agent.

1. **Engine events (a build rule, not text).**
   - `Engine.events` emits `unit` when a word becomes *correct*, and `progress()` counts *correct* cells.
   - Nothing visible may use either during play: no word beat, no meter, no share-curve sample. All three would leak correctness.
   - Instead:
     - drive the meter and the curve from letters filled;
     - play word beats only after Check confirms the word, or at the solve.
2. **Week 1 hook.** "The first boat leaves Merrin Reach at six. The bell is missing." (12 words) becomes "The first boat leaves at six. The bell is missing." (10). The kicker already names the place, and this keeps the first frame at 25 words (C03).
3. **Note and beat rewrites per direction.** Each note stays 35–45 words; the voice and the tide sign-off are kept.
   - **D1:**
     - week 2 note: as the sample above (Nkem's two flashes);
     - week 4 beat: adds "three flashes means come across";
     - week 6 solved beat: as the sample above (the letter on the shelf was Teodor's, to the tea hatch).
     - The week 3 note needs no change.
   - **D2:**
     - week 4 note: "Tide: ebbing, quietly" becomes "Tide: ebbing, probably." (the plant);
     - week 5 note: ends "Tide: full, probably.";
     - week 6 note: as the sample above, signed Yuki.
     - Cast role for Yuki is unchanged, so the cast list does not spoil it.
   - **D3:**
     - week 1 note: "a passenger" becomes "a surveyor from the bridge works" (sample above);
     - week 3 note: the blue umbrella belongs to a surveyor;
     - week 5 note: the bridge deck is finished;
     - week 6: hook as the sample, and the solved beat as the sample.
4. **Story copy for the archive buttons.** "Notes in the window" (D1), "The backs so far" (D2), "The timetable" (D3). Add these as CONFIG text, not core strings.
