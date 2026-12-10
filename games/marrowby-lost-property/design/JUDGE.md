# Marrowby Lost Property · judge's verdict and build brief

**Verdict: build D1 "Last Lamp" (76/110). Its green band, its five lamps and its morning douse stay. Graft in D3's logbook-as-page play surface, its counterfoil cards, and its sealed last page with "Sign for it". Drop D3's manila cover, violet pencil and page turn.**

## 1. Scores

All renders are mine (Playwright, file://, `data-theme` and `colorScheme` set): `shots/judge-first-frames.png`, `shots/judge-cards.png`, `shots/judge-d3-play.png`, `shots/judge-d3-story.png`, `shots/judge-d1-check.png`. I also read the agent's sheets (`d1/d2/d3-sheet.png`, `compare-gallery-cards.png`). I scored before I read the agent's ranking.

| # | Criterion | W | D1 Last Lamp | D2 Small Hours | D3 Signed For |
|---|---|---|---|---|---|
| 1 | First-open wow | ×2 | 8 | 6 | 6 |
| 2 | Light moment | ×2 | 8 | 5 | 5 |
| 3 | Story | ×2 | 7 | 6 | 9 |
| 4 | Playability at 360 | ×2 | 5 | 4 | 7 |
| 5 | Build risk, bytes | ×1 | 6 | 4 | 4 |
| 6 | Remixability | ×1 | 7 | 6 | 6 |
| 7 | Longevity | ×1 | 7 | 5 | 7 |
| | **Weighted, of 110** | | **76 (69.1%)** | **57 (51.8%)** | **71 (64.5%)** |

Evidence:
1. **First-open wow.** At 380 px, D1 is the only card that shows light: five lit lamps over a cream nameboard on green. It looks almost the same in light and dark (`judge-cards.png`). D3 has the largest title. In dark mode, though, its cover turns a muddy khaki, it shows no light, and a violet pencil cuts across the left edge. D3's 390 and 360 first frames show text and no cells (`judge-first-frames.png`). D1 at 360×640 shows only 2 ledger rows above its dock. D2's grid reads as a form.
2. **Light moment.** D1's lamps go out in the order the owners came home, and Ticket E's lamp stays on. The moment reads in light mode too (`judge-d1-check.png`, 800 ms) and uses only core's `douse`/`expose`. D3's daylight is invisible on white paper in light mode, and its rotateY turn skews the text into mush at 800 ms (`judge-d3-story.png`, bottom row). The same turn is crossing-notes D2's primitive. D2's rose slats collide with lantern-beds D2 and crossing-notes D3.
3. **Story.** In D3 the owners sign counterfoils, a sealed last page waits all night at the foot of the logbook, and "That's you" becomes an act. That grammar also pays off shift 3, where Marsh signs for her own suitcase (`authoring/endings.js`, dawn-3). D1 has the lamp grammar and the "Noted." carry-over. D2 adds facts (clock times).
4. **Playability at 360.** D3 brings each line's rows up under the sentence, so reading and marking happen in one place (`judge-d3-play.png`). Its faults are cells 37×44 on the Hooks page at 360, tag text at 11 px, lines that grey out by themselves (`d3-c`: lines 1 and 6), and no cells on the first frame. D1 has fold buttons 36 px tall, a one-line logbook pager and a drawer over the board. D2's tabs hide two-thirds of the board and show 2 lines of the logbook.
5. **Build risk, bytes.** All three estimate 31–34 KiB of UI, which is over the cap in §3.15. D2 and D3 each need a new `turn` primitive. D1 needs nothing new from core.
6. **Remixability.** D1's lamps scale with the number of hooks, and a recolour is one input. D3 asks for a `names` field on every line, and its light-mode band breaks the C2 rule that the band stays dark.
7. **Longevity.** Lamp states and signatures differ per shift, and the weekly casebook carries on past shift 3. D2's clock is the same every night.

**Against the agent's ranking (D3 first):** I agree that D3 has the best play surface at 360 and the best ending. The person who opens the page sees the first frame and the solve first, though, and those are D1's (×2 each). So the base is D1, and D3's strengths come in as grafts. The game that results is the "D3 layout with D1's lamps" you asked about.

## 2. The pick and grafts

**Pick: D1 "Last Lamp".** Keep its band, nameboard, canopy with five lamps over five hook tags, the cool-morning douse in arrival order with one lamp left on, its window copy and its "Noted." carry-over.

Grafts, all from D3:
1. **The logbook is the page.** This replaces D1's 15-row ledger, fold controls, one-line dock and drawer. On phones there are two pages, Logbook and Hooks. Tapping a line opens the rows it names directly under it, with pencil notation (one tap strikes a hook digit, two taps ring it). The D1 hook tags become D3's stubs: each shows the item and owner the player has chosen. *Why:* this is the best 360 solution of the three, and teaching happens in place.
2. **Counterfoil window cards.** Each owner card is a counterfoil: "Marrowby Halt · Lost property · No. n", Item, Found, "Received by" with the owner's signature and a RETURNED stamp, then the beat. Ticket E's counterfoil has a blank, dashed Received-by line. *Why:* every match leaves a signed object behind, which is a specific, tactile story beat.
3. **The sealed last page with "Sign for it".** A "Last page · sealed" band sits at the foot of the logbook all night. After the solve it opens. Card 2 of shift 1 ends on the Received-by line with [Not yet] [Sign for it]. Shift 3's stub is signed "O. Marsh" from the sealed payload. *Why:* it is the most stirring ending of the three and it adds no new facts.
4. **Thumb index and stub-headed journal.** Contents lists the shifts as a thumb index, using D1's lamps as status (lit = open and new, out = done). Journal entries are headed by stubs ("No. 1 · Mr Abara"). *Why:* the shifts read as one book, in line with jury graft 2.

Nothing comes from D2.

## 3. BUILD BRIEF

### 3.1 World and hook
- **Title:** Marrowby Lost Property. **World:** Marrowby Halt, the lost-property window on a night shift.
- **Hook** (existing; 12 words): "Five lost things hang at Marrowby Halt tonight. One has no name."
- **Signature beat (C32):** at morning the lamps go out in the order the owners came, and one stays on over the thing nobody claimed.

### 3.2 World inputs (core `PZ.theme`: band, tile, ink, fill, glow)

| Input | Light | Dark (derived by core; verify within ±.01) |
|---|---|---|
| band (bottle green, dark in both modes) | `oklch(.34 .065 168)` | `oklch(.33 .055 168)` |
| tile (ledger paper) | `oklch(.975 .012 92)` | `oklch(.255 .012 92)` |
| ink (green-black) | `oklch(.22 .03 170)` | `oklch(.955 .01 170)` |
| fill (station-green ink: rings, stamps) | `oklch(.47 .09 165)` | `oklch(.74 .09 165)` |
| glow (platform dawn) | `oklch(.91 .045 180)` | `oklch(.91 .045 180)` |

Art colours are not tokens and are hidden in forced colours:
- lamp halo `oklch(.85 .10 78)` at ≤ 60% opacity;
- lit bulb `oklch(.94 .05 90)`; a bulb that is out is `ink` at 70% on the band;
- enamel nameboard and tags `oklch(.95 .03 90)` with ink text, the same in both modes;
- brass hooks `oklch(.70 .08 80)`;
- valance = band at L − .05;
- morning sky = a static glow→band gradient layer, faded in by `expose`.

The core audit must show 0 failures in all four sets.

**What Marrowby owns, and what to avoid whichever directions lantern-beds and crossing-notes pick:**
- **Marrowby owns** a dark green band (h 160–175) and a solve led by lamps going *out* into morning. The other two games should not use a dark green band. Crossing-notes D1's teal must stay at h ≥ 205 and C ≤ .05, as its own notes say. Lantern-beds D1 should drop its "dawn wash behind the title".
- **Marrowby avoids:**
  - umber, chocolate, olive or khaki bands (lantern-beds D2 h112, D3 h52; this also rules out D3's dark manila);
  - rose light (lantern-beds D2, crossing-notes D3);
  - pale ice or daylight blue at h 205–240 (lantern-beds D1, crossing-notes D2, C2 Fernprint);
  - violet fill or light (lantern-beds D3, C2 Wide Awake);
  - any rotateY turn (crossing-notes D2);
  - a wash of light over the cells (lantern-beds D1 rime);
  - amber `ignite` in the player's fill order (Lantern Garden).
- So the glow stays at h 170–190 with C ≤ .06, and the board never takes a wash.

### 3.3 Fonts
The C2 set only; no fourth face (Instrument Serif is cut).
- **Newsreader:** 600 for the nameboard. 400 and italic for the logbook lines, the hook, beats, endings and signatures.
- **Archivo** 500–700 for the UI.
- **IBM Plex Mono** 500, tabular, for hook digits, line numbers and the counterfoil header.

Sizes, six only: 12 (tags, counterfoil), 13 (captions, kickers, labels), 16 (lines, beats, digits), 20 (card titles), 30 (result title), and the title clamp `clamp(44px, 12vw, 84px)`. Nothing is smaller than 12 px.

### 3.4 First frame
Common to every width:
- the band (kicker "NIGHT SHIFT 1 · THE SEED TRAY", the enamel nameboard "Marrowby", "LOST PROPERTY", the hook);
- the canopy (valance, cottage silhouette over the label column, five lit lamps, five tags 1–5);
- then the play surface.

No dialog and no tools text. Words above the fold, logbook lines excluded: **≤ 25**. That is 21 on the band plus "Logbook", "Hooks".
- **360×640:**
  - Band at y 44–200.
  - The canopy is sticky from y 200 to 288, with 22 px lamps over 44×44 tags.
  - Tabs from 288 to 332.
  - **Line 1 is open** with its rows (umbrella, waiting room): a label column of 84–100 px and five 44×44 digit cells. The cells line up exactly under the tags, so each lamp hangs over its column.
  - Lines 2–3 next, then the sticky footer from 574 to 640.
  - Line 1's cells are fully in view.
- **390×844:** the same, with a 52 px nameboard and lines 1–6 visible. The seal band sits just below the fold.
- **1240×800:** three columns (C2 §12).
  - Left, x 24–272: the Logbook page (all 8 lines and the seal band).
  - Centre: the canopy over the Hooks board (three blocks of five rows; 52 px cells; 120 px labels).
  - Right: caption, Undo, Hint, and later the result panel.
  - The 1200×630 gallery card is this frame. The centre 1:1 crop (x 285–915) holds the nameboard, lamps, tags and the Item block, and no sliver of the logbook. No pencil, stamp or cottage is inside the crop edges.

### 3.5 Play layout and controls
- **Line** (a button; numbers are **Arabic** "1"–"8" in Plex Mono to match the hint text and read cleanly aloud):
  - On phones a tap opens or closes the rows the line names, under it.
  - At ≥ 1180 px a click pins the line and puts a margin bar on its rows in the Hooks board.
  - A line's rows come from its `facts` (engine E4), never from the solution. One line is open at a time.
  - **When a line below an open line opens, compensate the scroll in the same frame, so the tapped line stays exactly where it was.**
- **Digit cell:**
  - Tap cycles blank → struck (ruled out) → ringed (chosen) → blank, using `Engine.apply({type:'cycle'})`.
  - Keyboard: arrows move, Space or Enter cycles, X strikes, O rings, Backspace clears.
  - The same cell has the same state on both pages.
  - Name: `chipLabel` ("umbrella, hook 1, chosen").
- **Tabs (phone):** Logbook | Hooks, with no counts (a count reads as a score).
- **Hook tags (the canopy):** not buttons.
  - Each tag shows its numeral, the chosen item and the chosen owner, at 12 px with ellipsis; the full text is in the name.
  - The rail's accessible summary is `share.home` ("0 of five home" on a fresh board; jury fix 8).
- **Footer (sticky):** Undo (labelled, unlimited; core history), a caption with **3 reserved lines**, and Hint.
- **Menu → Contents:** How to play · Story so far (n of m) · Shifts · Casebook · Statistics · Settings (Sound off by default, Theme, Colours incl. High contrast, Story) · Restart the shift (Undo chip for 10 s). The colophon reads "Marrowby Halt · Lost Property. A new shift every other Wednesday, in order. Saved on this device."
- **Window card:** Go on (primary) / Skip story.
- **Last page:** Turn the page; then Sign for it / Not yet (shift 1), or Close the logbook (shifts 2–3).
- **Result:** Leave a line field + "Leave it", Share (primary), Story so far, and Next (the next open shift, else this week's casebook).

### 3.6 Cell and line states
| State | Look | Non-colour cue | Forced colours |
|---|---|---|---|
| Blank | digit in `ink2` on tile; 1 px `edge` | plain digit | Canvas, 1 px CanvasText |
| Struck | `well` ground; 2 px `ink` stroke, bottom-left to top-right | slash | CanvasText slash |
| Ringed | 34 px disk in `fill`, digit in `on-fill`, 2 px darker rim | filled disk | inverted, `forced-color-adjust:none` |
| Wrong after Check | 2 px dashed `bad` outline, digit underlined; clears on the next edit | dash + underline | 3 px dashed CanvasText |
| Hint, rung 3 | 4 px solid `focus` outline, never animated | outline | 4 px Highlight |
| Focus | 3 px `focus` outline, 2 px offset (fix the band-button ring in light mode) | | system |
| Press | `.is-down` 1.5 px + scale .965 in 50 ms; 420 ms spring; set again after re-render | | |

- **Lines:** normal, open (`well` behind it), or pinned (4 px focus margin bar plus a `mark` highlighter behind the text). **Lines never dim or tick themselves during play.**
- **Tags:** chosen names; home (a fill-green ring-and-tick stamp, "Returned" in the name); home with no owner (a dashed ring).

### 3.7 Hint display
- Hint opens a **non-modal sheet anchored to the footer** (at most 40% of the height; it never reflows the page). It holds the current rung's text, the next rung as a button, and "Check my marks" and "Reveal all" as secondary links. Reveal asks first: "Reveal every hook? This ends the shift, with help." [Reveal] [Keep going].
- **Rung 1, Show me where:** scroll the line into view and pin it (on phones, also open its rows). The highlight falls on the line and its rows, **never on a cell or a hook column**. The first hint fires the `hint` beat, which shows as the sheet's first line in pencil italic.
- **Rung 2, Tell me why:** text only.
- **Rung 3, Show which:** the outline from §3.6 on `which.cells`.
- **Rung 4, Do it for me:** applies the move and shows `what.text`; the shift is marked helped.
- **Wording rule:** the Where and Why text **never names a hook**. It may quote what the line itself says (its fact). Show which and Do it may name cells, because they point at the board (Show which repeats its visual outline in words for screen readers). Exact strings are in §3.13 C2, and the engine side is E2.

### 3.8 The light moment: "Last Lamp"
Trigger: the final mark lands; when story is on and that mark brought an owner home, the last owner card shows first and the moment starts when it closes.

Use `PZ.feel.solve(compose, {breath: 120, cardAt: 860, hold: 420})`. Delays in `compose` count from 120 ms.

| t | Frame | Core call |
|---|---|---|
| 0 | The last mark lands instantly. The live region reads `sceneAlt.dawn`, plus `sceneAlt.keep` if a lamp stays on. `open()` of the solved beat starts now. | — |
| 0–120 | Held breath; nothing moves. | breath |
| 120 | The canopy sky starts to turn from night to morning (its layer's opacity). | `L.expose([sky], {dur: 700})` |
| 180 | Lamps go out in **arrival order** (the order of unit events, persisted), one every 110 ms, 300 ms ease-in each. A lamp over a hook whose unit beat has **no `who`** is skipped and stays lit (Story Full or Short; in Off, all go out). | `L.douse(lamps, {step: 110, dur: 300, delay: 60})` |
| 300 | Station chime, three notes, only if Sound is on. | `feel.play` |
| 520 | The tag under the lamp that stays on takes a morning ring. | `L.ignite([ring], {from: 'scale(.9)', dur: 260, delay: 400})` |
| 560 | The seal band's two halves fade out and the ruled "The last page" line shows. No ending text appears here. | `L.douse(seal, {step: 0, dur: 240, delay: 440})`, `L.ignite([lastLine], {from: 'none', dur: 200, delay: 480})` |
| 810 | Four lamps are out, one burns, morning is complete. The caption shows `sealedWait` only if `open()` is still pending. | — |
| 860 | The sheet "The last page", card 1, enters with opacity plus an 8 px rise over 150 ms. The canopy stays visible above it (sheet height ≤ viewport − canopy − 8). | cardAt |

- A tap or key at any moment finishes everything and opens the card. Nothing has run past 880 ms.
- **Reduced motion:** `still(compose)` paints the end state (morning sky, lamps out except the kept one, its ring, the seal open), holds 420 ms, then the card fades in over ≤ 150 ms with no travel.
- **Restored solved shift:** `still()` with the stored arrival order.
- **Forced colours:** halos are hidden; a lit lamp is a filled Highlight bulb and an out lamp is an outlined CanvasText bulb.
- **High contrast:** the morning does not recolour the band text (C2).
- **After Reveal:** `still()` only, no chime, then the quiet `helped-N` ending.
- **Shift 3:** Ticket E's lamp stays lit through the moment ("Nobody comes. Not yet."). Once the ending opens with `sign.name`, the lamp on the result card is out and the tag reads "O. Marsh".

### 3.9 Result card
On phones it is a bottom sheet; at ≥ 1180 px, a side panel. It enters by crossfade (180 ms) from the last page. Contents:
- kicker `ui.endKicker` ("End of the night shift · Shift 1");
- `winTitle` "All home" (30 px);
- `winLine`, or `helpedLine` after Reveal;
- a **lamp row**: five mini lamps over five mini tags signed with the owners' cast names. The fifth tag reads "you" (lamp lit) if the player signed, blank if not, or "O. Marsh" (lamp out) in shift 3;
- C2's light curve;
- Time · Hints · Crossings-out. Crossings-out counts rings the player later erased or replaced. The numbers count up over 420 ms in tabular figures;
- the Leave a line field: label `story.after.prompt`, no placeholder, ≤ 90 characters, kept on the device; confirmation `ui.lineLeft`;
- `next`, with `{date}`, or `ui.openNow` once that date has passed;
- the share box, then Share (primary; focus goes there), Story so far, and Next.

### 3.10 Share text
`Engine.shareLine(...)`, then the fill-pace bars on a second line. The bars are 10 samples of (struck + ringed) / 3N² over the solve. They contain no hook, name, place or signature.
```
Marrowby Lost Property · Shift 1 · 9:42 · no hints · all five home
▁▂▂▃▄▄▆▇▇█
```
Casebook: `Marrowby Lost Property · Casebook 2027-W05 · 7:10 · 1 hint · all five home`. After Reveal the help part reads "revealed".

### 3.11 Story delivery
- **Start (`open`, an intro card):** fires on the first mark, **after 700 ms with no pointer down**, so a strike-then-ring double tap finishes first. It never fires on load (jury: no focus in the viewer; C03). On shifts 2–3, when the last shift ended on an earlier day, the card opens with the `recap` ("Previously: …"; ≤ 25 words).
- **Unit beats:** a counterfoil card (graft 2), titled with the cast name and signed with the cast name **verbatim** ("Mr Abara"). Focus goes to the heading; Esc or Go on closes it and focus returns to the cell that completed the hook.
- **Wrong full hook:** the caption shows `windowEmpty`. The first time, the `mistake` beat follows in pencil italic in the same 3-line caption (56 + 43 characters fit at 360).
- **Progress (0.5):** in the caption; also announced once to the polite live region.
- **Ending:** two "last page" cards with a drop cap, then the sign line (shift 1) or Close the logbook. Text comes from the sealed payload. Short mode shows `ep.short` in the result card. Off shows win copy only. **The page opens the sealed solved beat in every mode to read `sign`, and shows its text only in Full.**
- **Skip story:**
  - On every card. It stops cards (the ending included), but every beat is still logged to the journal through a silent `show()`.
  - It is remembered. A toast reads `ui.skipToast` with [`ui.turnBackOn`], and Settings → Story can turn cards back on.
  - With Skip on, the result card's last-page slot reads `ui.lastPageKept`.
- **Story so far** (dialog from Contents):
  - Grouped by shift; stub headings; `log` lines; the recap for finished shifts; "Your line" entries; the sign log once signed.
  - Sealed entries are re-opened from the stored board each time; plaintext is never stored.
  - It has a Full / Short / Off control, and the last page with its sign line when the player chose "Not yet".
- **Carry-over (D1's "Noted." beat): ACCEPTED, as a page element and not an engine beat.**
  - On shifts 2 and 3, when the player left a line, the first ruled line of the logbook page (above line 1, present from load, so no reflow) shows their line in Newsreader italic in ink. "Noted." sits in the right margin in pencil.
  - Accessible text: "{ui.yourLine}: {line}. Underneath, in pencil, in Marsh's hand: {ui.noted}".
  - Full mode only; `textContent` only; never shared. A shift with no line left shows nothing.
  - *Why:* Marsh still reading the logbook plants the mystery of shift 2 ("She still walks the station at night"), and the player's own words come back to them.

### 3.12 First visit, shifts and casebook
1. **Load.** Shift 1's poster, with line 1 open. No dialog.
2. **Idle demo** (C18, first visit only). Use `PZ.feel.demo`, firing after 5 s idle, at most twice. A ghost ring is drawn on a ghost layer over "waiting room · 1", the cell that line 1 itself names, while the caption shows `ui.teach`. Any input cancels it within one frame.
3. **Practice** ("Three hooks") is offered in How to play and in Shifts (`ui.practise`), and returns with `ui.backToShift`. It never gates the first frame, because the thumbnail must be Shift 1.
4. **Unlocks.**
   - Shift 1 is **always open**: use `Math.max(0, serialIndex)`. Today (2026-12-10) `serialIndex` is −1, so without this the page would offer nothing.
   - Shift k ≥ 2 opens when today ≥ `serialDate(serial, k−1)` **and** shift k−1 is solved or revealed.
   - The Shifts index shows: lit lamp + `ui.shiftNew` (open, unplayed); the date (dated, waiting on the calendar); `ui.shiftLocked` (waiting on the previous shift); lamp out + `ui.shiftSigned` (done; the practice shows `ui.shiftDone`).
5. **Casebook.** Weekly, always open, story off, the same surface. Every lamp goes out at the solve; there are no cards and no stub signatures (tags are stamped home).

### 3.13 Content changes and rulings

| # | Proposal | Ruling | Reason |
|---|---|---|---|
| 1 | New UI keys | **MODIFY** | All under `text.ui` (strings below); engine E3 adds them to SPEC |
| 2 | "Why" names a relation, never a hook | **MODIFY** (extended to Where) | C19: only the last tiers point at the move. Strings in C2 |
| 3a | D1 `dawnLine` | **MODIFY** | It goes in `sceneAlt.dawn`, plus `sceneAlt.keep`; it is not a per-shift field |
| 3b | D1 per-shift lamp grammar | **MODIFY** | Derived: no `who` = the lamp stays on; S3's lamp goes out via sealed `sign`. No cottage light (it needs plain data) |
| 3c | D1 carry-over "…Noted." | **ACCEPT, as a page element** | §3.11 |
| 4a–c | D2 clock times, `dawnLine`, "Put the kettle on" | **REJECT** | New facts; rose light; no D2 base |
| 5a | D3 "Received by", "Sign for it", "Not yet" | **ACCEPT** | In `text.ui` |
| 5b | "Signed for: {n} of {total}" in the share text | **REJECT** | It repeats "all five home" |
| 5c | Journal line after signing | **MODIFY** | Sealed in dawn-1's payload; in plain text it would spoil "That's you" |
| 5d | Owner signatures | **MODIFY** | Cast `name` verbatim; no surname parsing (remix-safe) |
| 5e | Per-line `names` | **REJECT** | Derive the rows from `facts` (E4); "a tin" maps to cake tin through the fact |

**C1. `text` additions in story.js:**
```js
sceneAlt: { dawn: "Morning. The lamps go out in the order the owners came.", keep: "One stays on.",
            window: "{name} comes to the window.", empty: "The window stays empty." },
ui: { logbook: "Logbook", hooks: "Hooks", teach: "One tap strikes a hook out. Two taps ring it.",
  practise: "Practise on three hooks", backToShift: "Back to the shift", sealed: "Last page · sealed",
  lastPage: "The last page", turnPage: "Turn the page", closeBook: "Close the logbook",
  receivedBy: "Received by", sign: "Sign for it", notYet: "Not yet", you: "you", returned: "Returned",
  skipToast: "Story skipped. It stays in Story so far.", turnBackOn: "Turn back on",
  lastPageKept: "The last page is in Story so far.", shiftNew: "New", shiftLocked: "Opens after shift {n}",
  shiftDone: "Done", shiftSigned: "Signed for", openNow: "open now", yourLine: "Your line from last shift",
  noted: "Noted.", lineLeft: "Left on the next shift's first page.", endKicker: "End of the night shift · {label}",
  crossings: "Crossings-out", revealAsk: "Reveal every hook? This ends the shift, with help.",
  reveal: "Reveal", keepGoing: "Keep going" }
```

**C2. `text.hints`: hook-free Where and Why.** Delete `hints.then`; add `rel` and `known`.
```js
where: { clue: "Read line {line} again.", only: "Look along the {row} rows.", choose: "Look at {X}.",
  placed: "Look at {X}.", whatIf: "Try {X} on each hook it could still take.",
  mistake: "Something on the board disagrees with the logbook.", stuck: "Here's one to get you going." },
why: { clue: "Line {line} says {fact}. {rel}", at: "Line {line} says {fact}.", known: "Line {line} says {fact}. {known}. {rel}",
  only: "One hook has only one {row} left that fits.", choose: "Every other hook is ruled out for {X}.",
  placed: "{X} already has its hook, so no other {row} can share it.",
  whatIf: "On one of its hooks, {X} would make two lines disagree.",
  mistake: "Fix that first: every hint after it would be built on it.", stuck: "Nothing follows from your marks yet, so this one is free." },
rel: { same: "Whatever hook one is on, so is the other.", notSame: "They never share a hook.",
  directLeft: "So {Y} always hangs one hook on from {X}.", leftOf: "So {X} always hangs on an earlier hook than {Y}.",
  nextTo: "So they always hang side by side.", oneBetween: "So one hook always sits between them.", notAt: "So {X} can't hang there." },
known: { placed: "Your marks already place {X}", narrowed: "Your marks already narrow down {X}" }
```
Example, shift 1 line 2. Before: "…so the violin case is not on hook 5." After: "Line 2 says the red glove turned up straight after the violin case. So the red glove always hangs one hook on from the violin case."

**C3. `authoring/endings.js`** (sealed; labels unchanged, so the keys are unchanged):
- `seed-tray.dawn-1` gets `sign: { player: true, log: "You signed for the seed tray. It stays on the sill, which is where it lives." }`
- `suitcase.dawn-3` and `suitcase.helped-3` each get `sign: { name: "O. Marsh" }`

Then run `node authoring/seal.js`, `node authoring/seal.js --check` and `timeout 600 node games/marrowby-lost-property/test/run.js` (full). Extend `seal.js`'s cap check to `sign.log` (≤ 90 characters) and the test's 5-word leak phrases to `sign.log`. **Any later change to a shift's `sets` labels re-keys its seals: re-run `seal.js` and the full tests.**

### 3.14 Engine changes
- **E2 Hints.**
  - `hint()` fills `{rel}` from `text.hints.rel[c.t]` (X/Y as in `factText`) and `{known}` from `text.hints.known`. It no longer builds `then`.
  - SPEC: `where.only '60 row'`, `where.placed '60 X'`, `why.clue '140 line fact rel'`, `why.at '140 line fact'`, `why.known '140 line fact known rel'`, `why.only '140 row'`, `why.placed '140 X row'`, `why.whatIf '140 X'`; add `rel.*` (`'60 X Y'` for directLeft and leftOf, `'60 X'` for notAt, otherwise 60) and `known.*` (`'60 X'`); remove `then`.
  - Add a selfTest check: Where/Why never match `/\bhooks? \d/i`.
  - Regenerate the goldens with `--update-goldens` only after reading the new transcripts.
- **E3 SPEC.** Add `text.ui.*` and `sceneAlt.keep` to `TEXT`, with the lengths of their strings rounded up to the caps (18 for buttons, 90 for sentences; `shiftLocked '30 n'`, `endKicker '60 label'`). The `theme` check also validates top-level `band/tile/ink/fill/glow`.
- **E4** `Engine.lineValues(puz, i)` → the value ids named by line i's compiled facts. selfTest checks that every line of every house shift and of 24 casebook weeks returns 1–3 ids.
- **E1 (recommended; it buys the "near 120" target):** drop the shipped engine's §11 `storyCheck` and §12 runner helpers, and move `seal` to `authoring/`. That saves about 14 KiB. The page uses `PZ.story.check/run/journal/markup/open` with Marrowby's `keys`/`labels`/`reveals` options. The selfTest separation check (shift identical with story stripped) stays engine-only, because `engine-test.mjs` does not load `pz-story`. `test/run.js` loads `core/dist/pz-story.js` and adopts core's message wording.

### 3.15 Byte budget (1 KiB = 1024 B; measured where stated)

| Part | Now | Cap |
|---|---|---|
| pz-core block (not game part) | 171.3 KiB measured | core's job (≤ 160) |
| pz-story block | 18.8 KiB measured | fixed |
| engine, inline-stripped | 56.5 KiB measured (57,812 B) | +1.5 for E2–E4; 43.5 after E1 |
| CONFIG (story.js) | 23.4 KiB measured | 24.2 after C1–C2 |
| page frame: trap, meta, REMIX GUIDE, skeleton | — | 3.5 |
| **Game UI: CSS + game JS + SVG + markup** | mocks estimate 31–34 | **hard cap 22 KiB; target 20** |
| **Game part** | | **≤ 125 without E1 (page ≈ 296 KiB, which passes); ≈ 111 with E1** |

If the UI is over 22 KiB, cut in this order:
1. the bespoke 1240 columns → C2 shell defaults;
2. the cottage and the valance scallop;
3. the counterfoil perforation art → a plain rule;
4. the journal's shift grouping → a flat list;
5. the lamp glyphs in Shifts → text states.

Never cut: line focus, the Hooks page, tags, lamps and douse, counterfoil cards, the last page and sign line, the carry-over, the hint sheet, Skip story, accessibility.

### 3.16 The ten riskiest details
1. **No reflow under a finger.** Opening a line, beats, hints, captions and the carry-over never move content above the touched row. When a line above closes, compensate the scroll.
2. **No correctness before a full hook.** No line dims, no tab counts, no cell or tag reacts to a right single mark, and lamps stay on during play. Confirmation comes only per full hook: the owner card, or `windowEmpty`.
3. **Where/Why never name a hook,** and the rung 1 highlight never falls on a cell or a column.
4. **Ending text** never reaches the DOM, the live region, the QA hook or the share text before `open()`. The seal band shows UI text only.
5. **Arrival order** is recorded per unit event and persisted, and it drives both the live douse and `still()` on restore.
6. **The kept lamp** is chosen by the no-`who` rule. Shift 3's lamp goes out only through the sealed `sign`. The page opens the sealed beat in every mode.
7. **Shift 1 is open on every date** and later shifts are double-gated. `{date}` becomes "open now" once that date has passed.
8. **Targets ≥ 44×44 at 360 on both pages** (the mock's Hooks page had 37 px); tag text ≥ 12 px.
9. **The start card** waits for the double tap (a 700 ms idle debounce) and never opens on load. Focus returns to the completing cell after each owner card.
10. **Bytes:** UI ≤ 22 KiB, and the page ≤ 300 KiB measured by `check-page.mjs` against today's 171.3 KiB core.

### 3.17 Acceptance tests (critic loop)
1. **First frame.** At 360×640 and 390×844, light and dark: line 1's ten cells are fully visible, ≤ 25 words outside the logbook lines, no dialog, no horizontal scroll from 320 to 1240.
2. **Card.** The 1200×630 card at 380 px shows the nameboard and five lit lamps in both modes. The 1:1 crop has no logbook sliver and no prop at its edges.
3. **Leak.** A pixel diff between a right ring and a wrong ring on the same cell differs only in that cell. Across a whole solve, `.fr` line nodes never change class except open, pinned and wrong-after-Check.
4. **Hints.** For hint-only solves of the three house shifts plus 40 casebook weeks, 0 Where/Why strings match `/\bhooks? \d/i`; the test suite and selfTest pass.
5. **Seals.** `seal.js --check` gives 0 problems. Full `test/run.js` passes. A 5-word leak test over the shipped page finds nothing, `sign.log` included.
6. **Light moment** (fake clock, 0/120/300/500/800/900 ms; shift 1, arrival order 1, 4, 2, 3 then 5):
   - lamps go out in that order and lamp 5 stays lit;
   - the card appears at 860 ± 40 ms; a tap at 200 ms gives the card in ≤ 20 ms;
   - 0 running animations 1 s after the card;
   - reduced motion gives the card at about 420 ms with 0 transform animations.
7. **Shift 3.** Ending opened → the result lamp 5 is out and its tag reads "O. Marsh". Short mode → the same lamp state, with no ending text.
8. **Story.** Every hook home gives a counterfoil card, and Ticket E's card has a blank Received-by line. Skip story → no cards, and the journal still fills. "Turn back on" works. Sign for it → "you" on the line, the tag and the journal.
9. **Carry-over.** Leave "Water them on Thursdays." → shift 2's page 1 shows it with "Noted." from load, and 0 px reflow. With no line left → nothing.
10. **Unlocks.** With the clock at 2026-12-10, Shift 1 is open and Shift 2 shows "Wed 10 Feb". At 2027-02-11, with shift 1 unsolved, Shift 2 shows "Opens after shift 1".
11. **Targets and type.** Every coarse-pointer target is ≥ 44×44 at 360. No text is under 12 px. The worst text contrast is ≥ 4.5:1. The core audit shows 0 failures in four sets.
12. **Forced colours and high contrast.** In light and dark Windows palettes, each state is readable and the lamps read as filled versus outlined.
13. **Keyboard-only solve.** Logbook lines and the Hooks grid are usable by keyboard, and axe-core finds 0 violations.
14. **Share.** The share text contains no hook number, owner, item, place or initials, and matches §3.10.
15. **Stillness.** 0 animations and 0 rAF after 6 s idle in play and after the win. Sound is off by default.
16. **Budget.** `check-page.mjs`: game part ≤ 125 KiB (≤ 111 with E1), story block passes, page ≤ 300 KiB.

## 4. Rejected ideas (do not re-add)
- **D2 as a whole:** tabs that hide two-thirds of the board; a chocolate band (lantern-beds umber); rose first light; the clock as meter (adds facts); Kettles; the steamed-window wipe; "Put the kettle on"; clock-stamped journal entries.
- **D3's manila cover.** It breaks the rule that the band is dark in both modes, its dark mode is khaki (lantern-beds olive and umber), and it hides the morning.
- **D3's rotateY page turn** (crossing-notes D2's primitive; the text is unreadable mid-turn), its daylight under the paper (invisible in light mode), and its seal slip showing "…whoever comes…" (ending text before `open()`).
- **Violet copying pencil and violet stamp** (Wide Awake, Moth Book). The ink is green.
- **Initials entry, "K.L." on the stub, and "Signed for: n of 5" in the share text.**
- **Lines that dim or tick themselves, and counts on the tabs:** both are correctness or score signals.
- **Roman line numerals** (the hint text says "line 3", and screen readers read "iii" letter by letter), and Instrument Serif.
- **D1's 15-row ledger** with Fold/Unfold (36 px targets), the one-line logbook pager and the drawer; its cool wash down the claimed columns (frost and Fernprint); the per-shift cottage light.
- **Any intro or practice dialog on load, a practice gate before Shift 1, and a placeholder line in "Leave a line".**
- **A per-line `names` field.**
