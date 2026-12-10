# Marrowby Lost Property: three creative directions

All three keep the C2 house style ("Light as material"). The only colour is the puzzle: one fill, one light. The computer animates its changes; the player's moves land instantly. Teaching happens in place. And no hook is confirmed until every row on it has a choice. Only then does the owner come to the window. A wrong full answer gets `windowEmpty` ("Nobody comes to the window yet. Look at that hook again."). Each mock is static (no game logic) and quotes story.js word for word wherever it shows story text. The few new lines are samples, and every one of them is listed under "Proposed content changes".

- Mocks: `mocks/d1.html`, `mocks/d2.html`, `mocks/d3.html`. Add `?only=<frame id>` to show one frame at its real size.
- Contact sheets: `shots/d1-sheet.png`, `shots/d2-sheet.png`, `shots/d3-sheet.png`.
- Gallery comparison: `shots/compare-gallery-cards.png` (380 px cards, light and dark, each with its centre 1:1 crop).
- Every derived contrast pair passes in all three directions: 14 pairs × light/dark, 0 failures from C2 `derive()`.

On timing: the light moment begins when the last owner card closes ("Go on"). With story off, it begins on the final mark. The README order holds: last owner card, then the dawn (show), then the sealed ending (tell). Reduced motion follows C2: hold 420 ms, then show only the end states.

---

## D1 · Marrowby Halt: Last Lamp
*Pushes C2's Marrowby Halt further.*

### 1. Name, logline, hook
**Logline:** a lamp hangs over every hook. Morning puts the lamps out in the order the owners came home. The lamp over the hook with no name stays on.
**Hook (12 words, existing):** "Five lost things hang at Marrowby Halt tonight. One has no name."

### 2. Story layer
- **Fiction:** your first night on the lost-property counter at a small halt. The clerk before you, O. Marsh, has gone home and left her logbook. The ledger is the board.
- **Cast:** *O. Marsh* is the departed clerk. She speaks only through the logbook, the margin and the last page. *The owners* (Mr Abara, Tomasz, June, Priya) come to the ticket window one at a time. *Ticket E* is the one nobody claims.
- **Delivery:**
  - The hook sits on the band.
  - The opening (`open`) plays inline in the logbook dock before line i. It is not a modal.
  - The window is a sheet with an arched ticket window, the owner's silhouette and their name written on the lit glass.
  - The logbook is a dock under the ledger with a pull-up drawer.
  - "Story so far" opens from Contents, with Full / Short / Off and Skip story.
  - The chapter end is the logbook's last page, two cards, then "Close the logbook".
- **Samples at real length:**
  1. Window card, quoted (31 words). Kicker "Hook 1 · umbrella · waiting room", then: "Mr Abara opens the umbrella indoors to check the spokes. 'It was my wife's,' he says. 'She never trusted the sky here.' He closes it again. It is not raining."
  2. Dawn caption, **new** (14 words), shown in the dock during the light moment: "Morning. The lamps go out in the order the owners came. One stays on." It is followed by sealed card 1 (quoted, 19 words): "The last page of the logbook opens. Ticket E is filled in, in the same hand: For whoever comes next."
  3. Next shift's first page, **new** (24 words plus the player's own line), shown inline before `open-2`: "Page one, in your hand: 'Water them on Thursdays. I will.' Underneath, in pencil, in Marsh's: Noted." The quoted line is whatever the player left in "Leave a line for the next clerk". It is stored on the device only.
- **The solve is the story beat:** the lamps record who came home, and in what order. The one lamp still burning is Ticket E's, and the sealed page explains it: it was lit for you.

### 3. World inputs (C2 five)
| input | OKLCH | light hex | dark hex (derived) |
|---|---|---|---|
| band | .33 .065 165 (bottle green) | #07402d | #143e2e |
| tile | .955 .018 92 | #f4f0e3 | #25231c |
| ink | .22 .03 170 | #0b1f18 | #eaf2ef |
| fill | .45 .085 165 | #176449 | #75bc9d |
| light | .90 .05 200 (cool morning) | #b8e9eb | #b8e9eb |

**Fonts:** Newsreader 600 for the nameboard and the story voice, Archivo for the UI, IBM Plex Mono for numerals. **Motif:**
- A cream enamel nameboard.
- A canopy valance with the cottage silhouette, and five hanging lamps exactly over the five hook columns.
- Brass hooks with manila tags.

The lamps' warm glow is world art, not the solve light. It is the night, and the solve puts it out. The solve light is the cool morning.

### 4. Light moment
- **0 ms:** the last owner card closes. The ledger is full and all five lamps are lit.
- **120 ms:** held breath. Nothing moves.
- **300 ms:** *expose.* The canopy sky starts to pale behind the valance. *Douse* starts in arrival order: hook 1's lamp is going out (160 ms start, 110 ms step, 300 ms ease-in each). Cool morning *washes* down the claimed column.
- **500 ms:** lamp 1 is out, and lamps 4 and 2 are dimming (the order the owners came). The wash has reached the claimed columns. The dock reads "Morning. The lamps go out in the order the owners came. One stays on."
- **800 ms:** four lamps are out and Ticket E's still burns. The dock reads `sealedWait` ("Turning to the last page…") while PBKDF2 runs, about 0.1 s.
- **Card, about 900 ms:** the drawer rises as the logbook's last page. Card 1 has a drop cap and "Turn the page". Card 2 ends on the signature, then "Close the logbook" leads to the result.
- **Reduced motion:** lamps already out and Ticket E's lit, the morning sky shown, held 420 ms, then the card.

### 5. First frame and poster
- **1200×630:** a big nameboard (84 px) over the canopy. The five lamps and the empty ledger sit in the centre column, with logbook line i on a card to the left.
- **1:1 crop:** keeps the nameboard, the lamps and the ledger head. The logbook card sits fully outside the crop, so no slivers.
- **At 380 px:** it reads as "Marrowby" on green with five lit lamps. This is the strongest silhouette of the three.
- **390×844:** a quiet first frame: kicker, nameboard, hook, canopy and ledger, and the dock showing only line i. No tools until the first move.

### 6. Game UI at 360
- **Grid and logbook:** all 15 ledger rows stay in one ledger: item, owner and place as blocks under a label column. The label column is 84 px at 390 and 78 px at 360. Cells are 51 px at 390 and 46 px at 360.
  - The canopy (lamps and tags) is sticky.
  - At 360 any block can fold to a "chosen" summary row (frame g).
  - The dock keeps one logbook line in view.
  - The drawer pulls up to 34% from the top and lists all eight lines, with the "why" text and the hint rungs (frame l).
  - Tags show the owner's short name only once a hook is home.
- **Window:** a sheet with the lit window, the owner's name written on the glass, the beat (60 words or fewer), and Skip story / Go on. Ticket E gets dark glass and a reflection (frame h).
- **Sealed ending and chapter end:** the drawer is the last page (frames d5 and i).
- **Journal:** log lines, Full / Short / Off, and Skip story (frame j). Skip shows a toast: "Story skipped. It stays in Story so far. Turn back on" (frame c).
- **Unlock:** a departures list in Contents (frame k).
  - Done shifts show unlit lamps.
  - Shift 2, "The sun hat", carries a lit lamp, "new", "Wed 10 Feb" and the shift 2 hook as a teaser.
  - Shift 3 reads "Opens after shift 2".
- **Result card:** "End of the night shift · Shift 1", "All home", the lamp row (four out, one lit), `winLine`, the pace curve, and stats (Time, Hints, Crossings-out). Then "Leave a line for the next clerk", `next` with a lit lamp, the share box, and Story so far / Share.
- **Share text:** `Marrowby Lost Property · Shift 1 · 9:42 · no hints · all five home` plus a fill-pace bar `▁▂▂▃▄▄▆▇▇█`. Nothing in it is a hook number, owner or place.

### 7. Wow, risk, bytes
- **Wow:** the 800 ms still. Four dark lamps over green, one still burning above "E", and morning blue down the claimed columns.
- **Main risk:** height. A 15-row ledger, the canopy and the dock need scrolling on short phones. Folding solves it but adds a control. Also, warm lamps on a gallery card could be read as an amber solve light. The answer is that the lamps are what goes out.
- **Game-UI bytes:** about 31 KiB raw (roughly 10 KiB gzip). That is the canopy and lamps, ledger with folding, dock and drawer, window, last page, journal, departures and the douse choreography. It fits the roughly 36 KiB budget.

---

## D2 · The Small Hours
*A reinterpretation: inside the office at three in the morning.*

### 1. Name, logline, hook
**Logline:** the station clock is the meter. Every owner who comes home moves it on, from 22:30 towards 06:00. First light comes through the blind as the last hook is right.
**Hook (12 words, existing):** "Five lost things hang at Marrowby Halt tonight. One has no name."

### 2. Story layer
- **Fiction:** the same first shift, seen from inside the office. There is a desk lamp, a kettle that steams up the window, and paper tags on a picture rail. Time is the spine.
- **Cast:** *Marsh*, in the logbook on the desk. *The owners*, who wipe a clear patch in the steamed window to be seen. *Ticket E*, whose glass stays fogged.
- **Delivery:**
  - The hook sits on the band under the clock.
  - The opening plays inline at the top of the desk.
  - The window is a sheet with the steamed pane and a wiped oval showing the lamp-lit platform and the owner.
  - The desk shows the logbook as a split view under the board.
  - The journal entries are stamped with clock times.
  - The chapter end is "The back of Ticket E": the tag turns over, then two cards, then "Put the kettle on".
- **Samples at real length:**
  1. Window card, quoted (33 words). Kicker "01:30 · Hook 4 · cake tin · platform bench", then: "Priya lifts the lid an inch and lets it fall shut. 'Still in one piece.' She leaves you a slice on a paper napkin. It still has a candle in it."
  2. Midpoint beat, quoted (13 words), at 03:00 on the clock: "The station clock says three. Somewhere down the line, a goods train sighs."
  3. Dawn caption, **new** (9 words), in the desk during the light moment: "First light through the blind. The clock says six." It is followed by the tag back "TICKET E · For whoever comes next." and card 2 (quoted): "That's you. The seedlings have lived on that sill through forty years of night shifts. Water them on Thursdays. Leave something for the next one."
- **The solve is the story beat:** the night ends because you finished it. The clock reaching 06:00 *is* the solve, and the ending is written on the back of the tag you couldn't name.

### 3. World inputs
| input | OKLCH | light hex | dark hex |
|---|---|---|---|
| band | .30 .05 50 (railway chocolate) | #422616 | #3f271a |
| tile | .955 .028 85 (cream) | #f9efdb | #25221c |
| ink | .23 .03 50 | #281910 | #f6eeea |
| fill | .45 .115 33 (mahogany) | #893828 | #ea8f7b |
| light | .84 .085 15 (first-light rose) | #fdb4b9 | #fdb4b9 |

**Fonts:** Fraunces (soft, wonky optical sizes) for the title and story, Archivo for the UI, Plex Mono for digits. **Motif:**
- The station clock.
- A brass picture rail with manila tags, a desk-lamp pool and blind slats.
- A steamed window.

### 4. Light moment
- **0 ms:** the clock reads 04:30. The desk-lamp pool is warm and the tags are knotted.
- **120 ms:** held breath.
- **300 ms:** *douse.* The desk pool fades. A *sweep* band of rose crosses the wall. The clock hands move (transform).
- **500 ms:** *expose.* Diagonal blind slats of first light settle on the wall and on the block's ground, *behind* the words (stills confirm the text stays readable).
- **800 ms:** the clock reads 06:00. *Turn* (a new primitive: rotateY on transform only) flips Ticket E's tag edge-on.
- **Card, about 900 ms:** "The back of Ticket E". The tag back reads "For whoever comes next.", with card 1 and "Read on", then card 2 and "Put the kettle on".
- **Reduced motion:** clock at 06:00, slats at their final opacity, tag shown back-side in the card. Hold 420 ms.

### 5. First frame and poster
- **1200×630:** 96 px Fraunces title on chocolate, with a large clock on the left at 22:30. The rail, tabs and empty block are in the centre, and a desk card with lines i–ii on the right.
- **1:1 crop:** title, rail, tabs and block. Clock and desk card stay outside.
- **At 380 px:** warm, wooden and friendly, but the grid reads as a form.
- **390×844:** band, clock, rail of blank tags, Item tab, block, and two logbook lines in the desk.

### 6. Game UI at 360
- **Grid and logbook, as tabs plus split:**
  - Item / Owner / Place are tabs over one 5×5 block. Tabs count *chosen* cells only ("Owner 2/5").
  - The tags on the rail head the columns and show the other two categories' choices for each hook. Cross-category reasoning stays visible without switching tabs.
  - The 360 compact variant puts names in an 80 px column, cells at 44 px, and hides the hook line and kicker.
  - The desk shows about 2–3 lines at 390×844 and **about 2 lines at 360×640** (frames g, l).
- **Window:** a fogged pane with a wiped oval. Ticket E: "the window stays fogged" (frame h).
- **Sealed ending:** the tag back card (frames d5 and i).
- **Journal:** clock-stamped entries, Full / Short / Off, and Skip story (frame j).
- **Unlock:** a shift-tag rail in Contents (frame k). P and 1 hang as "done". Shift 2, "The sun hat", is a new tag that swings a little, with "Wed 10 Feb". Shift 3 is a dashed outline marked "after 2". The line under it reads: "New on the rail: Marsh has retired from Marrowby Halt. Her logbook has not."
- **Result card:** "06:00 · End of the night shift", "All home", clock, `winLine`, curve, and stats (Time, Hints, Kettles). Kettles counts window cards read in full: a soft stat, not a score. Then the "Leave a line" field, `next`, and the share box.
- **Share:** `Marrowby Lost Property · Shift 1 · 9:42 · no hints · all five home` plus `22:30 ▁▂▂▃▄▄▆▇▇█ 06:00`. The bar is fill pace only.

### 7. Wow, risk, bytes
- **Wow:** the 500–800 ms stills. Rose blind slats across a chocolate room, the clock at six, and one tag turning.
- **Main risk:** it fails narrative-puzzles DoD #5 at 360×640: about two logbook lines are visible, not three. Tabs also hide two thirds of the grid. Chocolate sits close to Lantern's oxblood in a gallery row.
- **Game-UI bytes:** about 32 KiB raw (roughly 11 KiB gzip). That covers the clock, rail and tags, tabs, the desk split, the steam window, the tag turn and the solve. Tight against 36 KiB.

---

## D3 · Signed For
*A reinterpretation: the logbook is the world.*

### 1. Name, logline, hook
**Logline:** you work in the logbook itself, in copying pencil. Owners sign their counterfoil at the window. Daylight finds the last page, still sealed, and the solved board turns it. The last thing signed for is the seed tray, by you.
**Hook (12 words, existing):** "Five lost things hang at Marrowby Halt tonight. One has no name."

### 2. Story layer
- **Fiction:** the same first shift, told through paper. It is a manila-covered ledger with ruled pages and a double margin rule. The violet is copying pencil, the indelible ledger pencil that turns violet when wet. The marks are pencil notation: one tap strikes a hook digit out, a second rings it (the engine's blank → ruled out → chosen cycle).
- **Cast:** *Marsh*, whose hand fills every page. *The owners*, who sign. *Ticket E*: a counterfoil with a blank signature line. *You*: invited, at the end, to sign the last line.
- **Delivery:**
  - The hook sits on the cover label.
  - The opening plays inline, as the page above line i.
  - Window cards are counterfoils: "Marrowby Halt · Lost property · No. 1", Item, Found, "Received by" with a handwritten signature and a violet RETURNED stamp. The beat sits below.
  - Five counterfoil stubs above the page summarise the hooks.
  - The journal is "Story so far" with stub headings ("No. 1 · signed Abara").
  - The chapter end is the last page, two cards, then a "Received by" line with "Sign for it" / "Not yet".
- **Samples at real length:**
  1. Counterfoil card. Signature "Abara", stamp RETURNED, then the quoted beat (31 words): "Mr Abara opens the umbrella indoors to check the spokes. 'It was my wife's,' he says. 'She never trusted the sky here.' He closes it again. It is not raining."
  2. Last page, card 2, quoted, then the **new** sign line. "That's you. The seedlings have lived on that sill through forty years of night shifts. Water them on Thursdays. Leave something for the next one. — O. Marsh, night clerk, last shift." Under it: "Received by ______" [Not yet] [Sign for it].
  3. Journal entry after signing, **new** (16 words): "You signed for the seed tray. It stays on the sill, which is where it lives."
- **The solve is the story beat:** the solved board is the key that breaks the seal on the last page. "That's you" becomes something you do: you sign. Stub 5, blank all night, gets your initials and a stamp that says YOU. The initials stay on the device and are never shared.

### 3. World inputs
| input | OKLCH | light hex | dark hex |
|---|---|---|---|
| band | .83 .065 82 (manila) | #ddc497 | #433210 |
| tile | .985 .006 95 (paper) | #fbfaf6 | #25231c |
| ink | .21 .02 270 (graphite) | #151822 | #edf0f7 |
| fill | .44 .17 295 (copying-pencil violet) | #5d34a4 | #b296ff |
| light | .95 .035 240 (daylight) | #dff1ff | #dff1ff |

Violet appears only as the fill. The band ground is manila, so there is no clash with Wide Awake's violet band.

**Fonts:** Instrument Serif for the title and signatures, Newsreader for the logbook and story, Archivo for the UI, Plex Mono for numerals and stamps. **Motif:**
- Cover label and spine tape.
- Ruled paper, counterfoils with perforated edges, and rubber stamps.
- A paper seal band across the last page.

### 4. Light moment
- **0 ms:** all eight lines are worked (dimmed). Stubs 1–4 are already stamped: each was signed when its owner came, per full answer. Stub 5 reads "seed tray · Ticket E" and is unsigned. Below line viii is the band "LAST PAGE · SEALED".
- **120 ms:** held breath.
- **300 ms:** *ignite.* Stub 5 gets a daylight ring. *Expose:* daylight rises under the paper from below, behind the words. A glow gathers under the seal band.
- **500 ms:** the seal splits. Its two halves translate apart and reveal a lit slip: "…whoever comes…".
- **800 ms:** *turn* (shared primitive with D2: rotateY from the gutter). The page swings edge-on and the daylight-white last page shows beneath: "The last page of the logbook opens." The footer reads `sealedWait`.
- **Card, about 960 ms:** "The last page". Card 1 has a drop cap and "Turn the page". Card 2 (about the same length) ends on the "Received by" line.
- **Reduced motion:** seal already parted and the last page shown. Hold 420 ms, then the card.

### 5. First frame and poster
- **1200×630:** the manila cover with a 124 px Instrument Serif "Marrowby" in a double-ruled label, "LOST PROPERTY" in tracked mono, and the hook. Below is an open spread: lines i–iv on the left page and the Item rows (digits 1–5) on the right. A violet pencil and a RETURNED stamp sit outside the crop.
- **1:1 crop:** title, hook and both pages, cleanly.
- **At 380 px:** the largest, most legible title of the three. It reads as a book, not an app.
- **390×844:** cover label, five blank stubs, "Logbook | Hooks" tabs, and all eight lines with the seal visible at the bottom. Nothing else until the first tap.

### 6. Game UI at 360
- **Grid and logbook, as line focus plus two pages:**
  - Logbook is the main page. Tap a line and it opens to the rows it names. Line iii opens Tomasz and carriage 2, each with five 44 px digit cells. You mark right under the sentence you are reading (frames c, g).
  - Hooks is the full board: three blocks of pencil rows, 44 px tall. A ribbon pins the last line you opened.
  - "Show me where" pins the line and puts a margin bar and highlighter on the rows it names, never on a cell (frame l).
  - At 360×640 you see the stubs plus 3–5 lines. The stubs summarise each hook's chosen item and owner.
  - Tabs count chosen cells only ("Hooks 5/15").
- **Window:** a counterfoil plus the beat. Ticket E has a dashed, blank "Received by" line and no stamp (frame h).
- **Sealed ending and chapter end:** the last page with the sign line (frames d5 and i).
- **Journal:** stub-headed entries, Full / Short / Off, and Skip story (frame j).
- **Unlock:** a thumb index in Contents (frame k).
  - P and 1 are "signed for".
  - Shift 2, "The sun hat", has a violet thumb tab with "NEW" and "Wed 10 Feb", above the shift 2 hook on a paper slip.
  - Shift 3 has a dashed tab, "opens after shift 2", and a lock.
- **Result card:** "End of the night shift · Shift 1", "All home", `winLine`, and a receipt-book row of five stubs. Four read SIGNED; the fifth carries your initials and YOU. Then stats (Time, Hints, Crossings-out), "Leave a line…", `next`, and the share box.
- **Share:** `Marrowby Lost Property · Shift 1 · 9:42 · no hints · all five home` plus `Signed for: 5 of 5`. It never includes the initials, names or hook contents.

### 7. Wow, risk, bytes
- **Wow:** the 800 ms still. A dark page turning edge-on over a daylight-white last page, with a torn seal slip reading "For whoever comes next". Then signing your own name under Marsh's.
- **Main risk:** the overview. Line focus makes it easy to start, but cross-category reasoning (item ↔ owner) needs the Hooks page, so some players will toggle pages. The stubs help. Line focus also needs each line's named rows. Matching row names against the line text finds them for 7 of 8 lines; line v says "a tin", not "cake tin", so content needs an optional `names` field. The light band also changes the C2 family look (on-band ink is black).
- **Game-UI bytes:** about 34 KiB raw (roughly 11–12 KiB gzip). That covers pencil rows, line focus, the two pages, stubs, counterfoil, seal and turn, sign line and thumb index. It is the tightest of the three; it fits if the counterfoil and stub styles are shared.

---

## Ranking

**1. D3 · Signed For.** It answers the brief's hardest problems most directly:
- At 360 the logbook is the readable main page, and the rows come to the line. Reading and deducing happen in one place: teaching in place, with no drawer to manage.
- The sealed ending is literally a sealed page that the solved board opens and turns. "That's you" becomes an act: you sign for the seed tray. That is the most stirring ending of the three, and it adds no story facts.
- Its gallery card has the strongest title.

**2. D1 · Last Lamp.** The best single screenshot, and the safest continuation of what the jury praised. The lamps going out in arrival order, with Ticket E's left burning, is a beautiful grammar that carries across shifts. Its cost is height: a full ledger is tall at 360 even with folding.

**3. D2 · The Small Hours.** The warmest room, and a clock-as-meter that ties progress to story time. But only about two logbook lines are visible at 360×640, the tabs hide two thirds of the board, and chocolate drifts towards Lantern in the gallery.

**Grafts worth taking into the winner:**
- D1's "one stays on": in D3, Ticket E's stub keeps a daylight ring on the result card.
- D1's "Leave a line" carry-over onto next shift's first page.
- D2's clock-stamped journal, as an optional detail.

---

## Proposed content changes
No content files were edited. Proposed text (every new line passes the 5-word leak test: no item, owner, place or hook number is paired in it):
1. **All directions:** new UI keys.
   - `skipToast`: "Story skipped. It stays in Story so far." / "Turn back on"
   - `lastPage`: "The last page" / "Turn the page" / "Close the logbook"
   - `shiftNew`: "New"
   - `shiftLocked`: "Opens after shift {n}"
   - `shiftDone`: "Done" (D3: "Signed for")
2. **Hint reason strings ("Tell me why")** must name a *relation*, never a hook. Example for line iii: "Line iii puts Tomasz with carriage 2. Whatever hook one is on, the other is too." The C2-era wording ("…so Tomasz is on hook 2") skipped a step and leaked the cell.
3. **D1:**
   - Per-shift `dawnLine` for S1: "Morning. The lamps go out in the order the owners came. One stays on."
   - Lamp grammar: S1 leaves Ticket E's lamp on. S2 leaves Ticket E's on and the cottage window lit, matching dawn-2's cottage light. S3 puts every lamp out as the 06:12 passes, matching S3 `short`.
   - New carry-over line before `open-2`/`open-3`: "Page one, in your hand: '{line}'. Underneath, in pencil, in Marsh's: Noted." (a new beat: Marsh still reads the logbook, consistent with `open-2`).
4. **D2:**
   - The shift runs 22:30–06:00 on the station clock (new fact, consistent with line i's 22:05 on Marsh's last shift). Owner times are derived from progress.
   - `dawnLine`: "First light through the blind. The clock says six."
   - Button "Put the kettle on".
5. **D3:**
   - Strings "Received by", "Sign for it", "Not yet", "Signed for: {n} of {total}".
   - Journal line after signing: "You signed for the seed tray. It stays on the sill, which is where it lives."
   - Owner signatures use the names already in story.js. No new initials; the mock signs "Abara".
   - Optional per-line `names: ["owner:Tomasz","place:carriage 2"]` in content, needed only where the line text doesn't contain the row name (line v, "a tin").
