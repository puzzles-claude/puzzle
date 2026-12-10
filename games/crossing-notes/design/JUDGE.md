# Crossing Notes · creative judge

## 1. Verdict

**D2 Onion Skin wins, narrowly over D1 Far Bank (81 to 79 of 110). It is the only direction where the reveal *is* the gift: the note was on the back of the grid all along. It is also the only light moment clearly apart from Wide Awake, C2's crossword under night stars. It must fix its gallery card and build its turn from core's light events.**

| # | Criterion (weight) | D1 Far Bank | D2 Onion Skin | D3 Slack Water |
|---|---|---|---|---|
| 1 | First-open wow (×2) | 8 | 6.5 | 6.5 |
| 2 | Light moment (×2) | 6.5 | 8.5 | 5.5 |
| 3 | Story (×2) | 8 | 7.5 | 7 |
| 4 | Playability at 360 (×2) | 6.5 | 7.5 | 6 |
| 5 | Build risk and bytes (×1) | 7 | 5.5 | 6.5 |
| 6 | Remixability (×1) | 7 | 8 | 5.5 |
| 7 | Longevity (×1) | 7 | 7.5 | 7.5 |
| | **Weighted, of 110** | **79** | **81** | **69.5** |

**Evidence.** My renders are `shots/judge-first-cards.png`, `judge-play-solve.png` and `judge-fit-360.png`. All mocks gave 0 page errors and 0 contrast warnings.

1. **Wow.**
   - D1 has the best card: its Fraunces italic title reads at 380 px in both modes and in the 1:1 crop. Its dark board is dark-on-dark.
   - D2's mono title is thin (500 weight, 33.8 px at 360), and its dark card is brown on brown.
   - D3's pale band fades on a white feed. Its two-line title pushes the button to y = 640, off the 360×640 frame.
2. **Light.**
   - D1 is a night river with light over the letters: the same register and genre as Wide Awake.
   - D2's light passes *through* the paper. It is C2's most literal light, and it suits a gift.
   - D3's ripple from a tap point is a stock UI gesture.
   - None of the three leaks correctness at the solve.
3. **Story.**
   - D1's lamp code pays off in Teodor's unposted letter, already planted in week 3. It is the most stirring.
   - D2's handover rests on one weak plant ("probably").
   - D3's bridge arc is familiar.
4. **Play.**
   - D1 shows a green active word beside red Check marks, which reads as right/wrong and clashes for deutan players (`judge-play-solve.png`, row 2).
   - D3's rose highlight sits next to the error red.
   - D2's blue word highlight and navy cursor are neutral.
   - All three draw the "Open a gift" pill at 118×36 px.
5. **Bytes.** D2 is the heaviest (≈ 29 KiB) and has the only 3D transform.
6. **Remix.** A front and a back fits any family or club. D3's ferry scene is tied to the house fiction.
7. **Longevity.** D2's back reads differently every week; D3's bridge grows week by week.

## 2. Pick and grafts

**Pick: D2 Onion Skin.**

1. **D1's week-6 reveal replaces D2's Yuki handover.**
   - *What:* the letter on the hut shelf (week 3) was Teodor's, and it was always addressed to the tea hatch.
   - *Plants:* Nkem's two flashes (week 2) and "three flashes would mean come across" (week 4).
   - *Where:* §3.12.
   - *Why:* it uses an existing plant, it is the most stirring arc, and a letter finally delivered is what a gift does.
2. **D3's meter-as-scene becomes the airmail edge.**
   - *What:* a 4 px red/blue chevron strip on the play bar's top edge is the meter: `scaleX` = letters filled × 0.92, then 1 at the solve.
   - *Where:* core's `S.setMeter`, styled by the world.
   - *Why:* progress becomes part of the world, and nothing moves around the screen.
3. **D1's lit primary.**
   - *What:* the result card's primary button is filled with `glow`, with dark ink, in both modes.
   - *Why:* D2's dark primary is dark on dark.

**Cross-game guard.** Lantern Beds and Marrowby have not picked yet. Whatever they pick:

- **Light-through-paper plus a `rotateY` page turn belongs to Crossing Notes.**
  - Marrowby D3 "Signed For" (daylight under the paper, then a page turn) and D2 (the tag turn) repeat it.
  - If Marrowby keeps either, the owner chooses which game keeps it. Crossing Notes' fallback is in §3.9.
- **No sibling should use:**
  - a near-neutral charcoal band (C < 0.015, L 0.22–0.28);
  - cream ruled paper as the board;
  - a saturated window blue as the solve light (h 225–240, C ≥ 0.09);
  - a Plex Mono caps title.
- **Crossing Notes keeps its band chroma ≤ 0.010,** so it stays charcoal beside Lantern Beds D3's umber and Marrowby D2's chocolate.

## 3. Build brief

### 3.0 The four rulings

1. **Correctness leak.**
   - Make the engine change in §3.13: `progress()` counts letters filled, and `unit` fires only when Check, Hint or Reveal confirms a whole word.
   - The page drives the meter, the read-out, the screen-reader text and the share curve from filled letters.
   - No story shows during play.
   - Correctness appears only after Check or Hint, and in the solve itself.
2. **The 3D sheet-turn.**
   - **As mocked, it is not safe.** That is one leaf with `rotateY(0→180°)`, `preserve-3d` and `backface-visibility`.
     - WebKit flattens `preserve-3d` under any ancestor with opacity < 1, a `filter`, or `overflow` other than visible. The stage scroller is `overflow: auto`.
     - The leaf rests rotated 180°, so its text can stay blurry or mirrored, or be hit-tested wrongly.
     - It sits outside core's registry, so a tap-skip and reduced motion never reach it.
   - **Safe form, a half-turn from core events (§3.9):**
     - `douse` the front (opacity only);
     - `ignite` the back from `perspective(1400px) rotateY(-90deg)`;
     - every animation is registered and finishable, and the end state is `transform: none`.
   - **Reduced motion:** core paints the end state with no motion. The card opens after a 420 ms hold.
   - **Phones:** two composited layers for about 300 ms. Accept only if p95 frame time ≤ 16.7 ms at 4× CPU throttle.
3. **The gift code (445–604 characters, up to 2,123)** is copied and pasted, never read. The full design is in §3.11.
   - The giver's code is kept ready while they edit, so `clipboard.writeText` runs inside the click: Safari loses the gesture after an async build.
   - **Measured with the codec:** the demo code decodes when wrapped in a sentence, after a URL, wrapped at 40 characters, grouped in fives, in lower case, in `*bold*`, and followed by emoji.
   - It fails behind email quote marks (`> `), with "incomplete, 56 of 600". E5 fixes this.
4. **Grid fit at 360 with 44 px keys.**
   - **Measured at 360×640:** the board room is 344×334 px under a 240 px dock (`judge-fit-360.png`).
     - A full 10×12 at width-fit 31.6 px cells needs 411 px, so 77 px is hidden. It fits whole at 25.2 px cells.
     - A full 11×11 needs 344 px (10 px hidden) at 28.5 px, and fits at 27.7 px.
     - At 360×720 the 10×12 is 19 px short. From 360×780 both fit.
   - **Keep `phoneGrid: "10x12"`.** Under 11×11 the demo gift lays out 8×11 and turns "tough" (LIGHTHOUSE has an unchecked run of 8), and the budget falls from 60 letters to 55.
   - **Make cells fit the room:** cell = min(width fit, height fit), floor 25 px (24 px with 1.5 px gaps in the 13×13 zoom lane).
   - Trim the dock to ≤ 232 px below 700 px of height (row gaps 6 px, padding 8 px). A full 10×12 then shows whole at 25.8 px.
   - In-region scroll with the "↑ n marked above" chip is used only below the floor.

### 3.1 World and hook

- **World:** Onion Skin. Airmail paper on a charcoal desk by a north window. Your words are ruled on the front; the note is written on the back.
- **Gift hook** (How it works, the maker): "Your words on the front. Your note on the back."
- **First frame:** the week's hook.

### 3.2 World inputs

These are core 0.2's five `CONFIG.theme` inputs; `glow` is C2's `light`.

| Input | Light | Dark (target) |
|---|---|---|
| band | .25 .008 62 | .25 .008 62 |
| tile (paper) | .97 .022 86 | **.34 .014 80** (lifted from .27/.255; override `--pz-cell` if core has no dark input, then re-run `PZ.theme.audit()`) |
| ink | .24 .045 258 | .95 .012 86 |
| fill (cursor) | .30 .07 258 | .82 .08 232 |
| glow | .88 .11 232 | .88 .11 232 |

**Token mapping:**

- `cell` = tile.
- `sel` = fill.
- `peer` (word) = a glow wash: ≈ .92 .05 232 in light, .40 .07 235 in dark. Ink must reach 7:1 on it.
- `grid` = ink rules at 3:1.
- No board frame: the sheet and its shadow are the frame.

**Art** (decorative, `aria-hidden`):

- airmail red .55 .16 27 and blue .42 .12 262;
- lit back paper .985 .012 90 in light; .80 .03 86 in dark, with ink .22 .03 258.

### 3.3 Fonts

These are the house families; nothing new.

- **IBM Plex Mono:** 600 caps for the title; 500 for the kicker, cell numbers, postmark, share text and code.
- **Newsreader italic:** hook, clues, notes, the back, story lines.
- **Archivo:** UI; cell letters at 600; keys; tabular read-outs.
- **Sizes:** nothing under 12 px. Cell numbers are 12 px. Letters are 0.56 of the cell, set 2 px low.

### 3.4 First frame

**360×640:**

- Mast 44 px: @puzzle; an "Open a gift" pill (36 px visual, 44 px hit area); menu.
- A 6 px chevron edge across the top of the band.
- Kicker "MERRIN REACH · WEEK 1": 12 px, tracked .14em.
- Title "CROSSING NOTES": Plex Mono 600, 36 px (10vw), tracking .03em, one line.
- Hook: Newsreader italic 16/22, at most 2 lines, with a 52 px "WK 1" postmark beside it.
- Band height `clamp(188px, 30svh, 268px)`.
- The sheet overlaps the band by 40 px: 344 px wide, fold crease, week 1 at 35 px cells.
- "Make a gift" button (48 px, pen icon), 16 px below the sheet and fully visible.
- ≤ 25 words above the fold. Nothing moves before the first tap. No autofocus.

**390×844:** the same, with a 39 px title, a 253 px band and 38.7 px cells.

**1240×800:**

- Band 232 px, title 64 px.
- Columns: 300 px | the sheet (cells ≤ 52 px) | 300 px.
- Left: "How it works", with the text `howItWorks`.
- Right: "Make a gift" and "Open a gift".
- After the first tap, the left column becomes the clue list. The right column holds the meter, tools, status and later the card. No on-screen keyboard on a fine pointer.

**Card (1200×630):**

- The 1240 first frame, frozen.
- The centred 1:1 crop holds the kicker, the full title, the hook and the whole sheet.
- ≤ 45 words. Drop "Or solve this week's…".

### 3.5 Play layout and controls

- **Play bar:**
  - 56 px below 700 px of height, otherwise 64 px.
  - The chevron meter on its top edge.
  - Menu; title; "28 of 42 letters" (13 px, tabular, rolls ≤ 600 ms).
  - Undo, Hint and Check, 44×44 each.
- **Stage:** the sheet, fitted to the room. The active word clears the dock by 8 px.
- **Dock:**
  - A reserved 20 px status line.
  - The clue bar:
    - previous and next, 44×48;
    - the clue button toggles direction;
    - kicker "6 ACROSS · 10 LETTERS";
    - clue in Newsreader italic 16 px, or 14 px above 64 characters;
    - height reserved for the puzzle's longest clue.
  - QWERTY: keys 44 px tall below 700 px of height, otherwise 46 px; 2 px keycap travel; a wide Delete.
- **Crossing clue under the sheet** only when ≥ 40 px is spare.
- **Check:** a popover, "Check this word" / "Check the grid". In expert mode, the grid only, and only when full. Marks clear on the next edit of that cell.
- **Hint:** the `Engine.hint` ladder.
- **Undo:** labelled ("Undo P in 6 Across") and unlimited; redo with Ctrl/Cmd+Shift+Z or Ctrl/Cmd+Y.
- **Keys:** `Engine.keyIntent`. Space toggles, Enter moves to the next word. The first tap keeps the current direction.
- **Full but not solved:** the status line shows `text.page.full`.
- **Contents:**
  - How to play;
  - Open a gift;
  - Make a gift;
  - Your gifts;
  - The backs so far *n of 6*;
  - Settings (Sound off by default, Story, High contrast);
  - Start again (with a 10 s Undo chip).

### 3.6 Cell states

| State | Look | Forced colours |
|---|---|---|
| block | bare paper, no rule | Canvas |
| empty | paper, 1 px ink rule | 1 px CanvasText |
| filled | ink letter. Right and wrong look identical | CanvasText |
| current word | glow wash | 2 px CanvasText border |
| cursor | navy fill, cream letter (dark: blue, dark letter) | Highlight / HighlightText |
| wrong after Check | 2 px dashed `bad` inset plus underline | 3 px dashed CanvasText |
| confirmed (c) | 4 px `ink2` corner triangle, bottom right. Never green | CanvasText triangle |
| revealed (r) | `ink2` letter plus 6 px `focus` triangle, top right | CanvasText triangle |
| given | `ink2` letter | CanvasText |
| hinted | 4 px solid `focus` outline until the next move | 4 px Highlight |

### 3.7 Hint display

- A 4 px outline on the cell.
- A 2 px dashed outline on the clue bar.
- A caption from `text.hints` in the reserved status line.
- Nothing fades and nothing moves.
- A `check`-kind hint applies the check, and its caption says so (C7).

### 3.8 Sheet height

- Height = max(board, the note's measured height at 17 px with the "Dear" and signature lines).
- Set when the puzzle opens, since the note is known then; the board is centred in the sheet.
- Nothing resizes at the solve.

### 3.9 The light moment

It runs on `PZ.feel.solve(compose, {breath: 120, cardAt: 900, hold: 420})`, using `PZ.feel.light` calls only.

| t (ms) | Frame | Call |
|---|---|---|
| 0 | The last letter lands. "42 of 42 letters", strip at 92%. The timer stops. | none |
| 0–120 | Held breath. | core |
| 120 | A window halo behind the sheet: `ignite(halo, {from: 'scale(.92)', dur: 380})`. The lit paper: `expose(lit, {dur: 380})`. In light mode it lifts toward white with a blue cast; in dark mode, radially to at most L .55, keeping letters ≥ 3:1. Strip to 100%. Status: `held`. | ignite, expose |
| 300 | The note shows through, mirrored, at 18% ink and `aria-hidden`: `expose(lines, {step: 30, dur: 220})`, ≤ 8 line spans. | expose |
| 600 | `douse(front, {dur: 160})` | douse |
| 620 | `douse(dock, {dur: 140})`, then `inert`. | douse |
| 640 | `ignite(back, {from: 'perspective(1400px) rotateY(-90deg)', dur: 260})`, origin centre. The back is lit paper: "Dear Rosa,", the note and the signature, over a mirrored grid ghost at ≤ 10%. | ignite |
| 900 | The card: opacity plus an 8 px rise over 160 ms. Focus goes to the primary. | core |
| 1,060 | Still. 0 running animations. | none |

- **The back is built at the solve.** Before that, no node holds the note.
- **Overflow:** the stage has `overflow: visible` during the swing, and in-region scroll is reset to 0 first.
- **Skip:** a tap or key finishes everything; the card appears in ≤ 20 ms.
- **Reduced motion:** the end state is painted, and the card opens at about 540 ms.
- **Live region:** "Solved. Turned over: a note from Kit." The back is a region headed "From Kit".
- **Fallback** if the owner gives the turn to Marrowby: the back's `ignite` uses `from: 'none'`.

### 3.10 Result card

**Gift.** The back stays above the card. The card holds:

- "From Kit · on the back";
- "9 words · 6:12 · no hints", counting up over 420 ms;
- the light curve and the share text in mono;
- "Write one back": primary, glow-filled, opens the maker addressed to Kit;
- "Copy a note to Kit": copies the share text;
- "Turn over": the same half-turn, labelled "Show the answers" / "Show the note".

**House.** The card holds:

- "Merrin Reach · Week 2 · the back";
- the solved line (Newsreader italic 16 px);
- meta and curve;
- "Share" (primary);
- "The backs so far 2 of 6";
- "Make a gift".

**Placement.** A bottom sheet below 1180 px (the band scrolls away); a side panel at 1180 px and above. Never over the back.

### 3.11 Gift code UX

**Send step:**

- The primary button is "Fold and copy". It calls `navigator.clipboard.writeText` synchronously in its click handler.
  - **Success:** the label becomes "Folded and copied", and the status line shows `copied`.
  - **Refusal:** a read-only textarea opens with the message selected, and the status line shows `copyFailed`.
- The layout and code rebuild off-thread while the giver edits (400 ms debounce). The button reads "Folding…" and is disabled until the code is ready.
- Show the real friendliness band. The demo is "Typical", not "Friendly" as in the mock.
- Show a 3-line clipped preview (mono 13 px) with "Show all", labelled "Gift code · works in any message app". Never show the length.
- Keep the privacy line and the `pii` warning.
- A secondary button, "Try it first", opens this gift in the solver.

**Copied text:** `wrap` (or `wrapUrl` when `shareUrl` is set), a blank line, then the code.

**Opener:**

- The pill opens a sheet with:
  - a textarea (`rows=5`, max 132 px, no autocapitalise, autocorrect or spellcheck), labelled "Paste what you were sent";
  - the hint "Words around the code are fine. Nothing leaves this device.";
  - a 44 px "Clear".
- Decode on `paste` and on `input` (150 ms debounce).
- **On success:**
  - blur the field;
  - collapse it to the chip "Code read · Clear";
  - show the envelope ("To Rosa", postmark, "Our year in nine words · 9 words · from Kit") and "Unfold it".
  - All of this fits on screen at 360×640.
- **Errors:** from `text.gift`, shown only after a paste or after 1.2 s idle, in a reserved polite live line.
- "No code? Try the example from Kit" opens the demo.
- Opened gifts are kept on the device under `hash32(code)` and listed under Your gifts.
- `textContent` only.

### 3.12 Story delivery and content changes

**Delivery:**

- The first frame shows the hook.
- No story during play.
- At the solve, the back is the week's `note`, and the card carries the `solved` (or `revealed`) beat.
- **The backs so far** (journal) lists only solved weeks. For each one:
  - kicker and title;
  - the note;
  - the solved line;
  - "Also that week: …" (the `unit` beat, in `ink2`).
- **Story off:** no hook, and the back shows only the postmark and "Merrin Reach · Week n". The puzzles are unchanged.
- **Gift messages** always show.
- **Story runner:** local, ≤ 2.5 KiB. `story.mode` stays `"short"`.

**Rulings:**

- **C1, events: MODIFY** to the §3.13 spec, not "beats after Check".
- **C2, week-1 hook: ACCEPT.** `puzzles[0].hook` = "The first boat leaves at six. The bell is missing."
- **C3, D1 rewrites: ACCEPT with edits.** Each note plus its solved beat stays within the test's 80-word ending cap.
  - `puzzles[1].note` (42 words; ending 57): "SCONE stays because of a long argument on the 7:40. I have not taken a side in print. The goose in the SUGAR clue is real. At six Nkem flashed twice from the hatch: the kettle is on. Tide: low and turning."
  - `puzzles[3].beats` `in` (30 words; ending 74): "From the far bank the green lamp looks like a star somebody kept. Three flashes would mean come across. Nobody has sent three in years. The last boat comes in."
  - `puzzles[5].beats` `step` (37 words; ending 76): "The boat goes anyway. Halfway over, a lamp on the far bank flashes three times. Teodor has the letter from the shelf in his coat, the one nobody claimed. It was always addressed to the tea hatch."
  - `puzzles[5].beats` `helped`: "Solved with help. Halfway over, a lamp on the far bank flashes three times. Teodor has the letter from the shelf in his coat. It was addressed to the tea hatch."
  - The week-3 note is unchanged; it is the plant.
- **C3, D2 rewrites: REJECT.** One week-6 reveal only.
- **C3, D3 rewrites: REJECT.** D3 is not the pick.
- **C4, archive label: ACCEPT.** `text.page.journal` "The backs so far", plus `journalCount` "{n} of {total}".

**The judge's own changes:**

- **C7: ACCEPT.** `text.hints.check` = "Some letters in {clue} are wrong. They are marked."
- **C8: ACCEPT.** A new `text.page` group:

  | Key | Text |
  |---|---|
  | `wrap` | "{from} made you a crossword, “{title}”. Open Crossing Notes, tap Open a gift, and paste this whole message." |
  | `wrapUrl` | the same, with "Open {url}" |
  | `copied` | "Copied. Paste it into any message to {to}." |
  | `copyFailed` | "Copy didn't work here. The text is selected: copy it from the box." |
  | `held` | "Solved. Hold it to the light." |
  | `full` | "Every square has a letter. Check can show which need another look." |
  | `checkBad` | "{n} letters need another look." |
  | `checkBad1` | "1 letter needs another look." |
  | `checkGood` | "Those letters are right." |
  | `howItWorks` | "Your words go on the front. Your note goes on the back. They hold it to the light when the grid is done." |
  | `inline` | "Hold it to the light when you're done. Teodor writes on the back." |
  | `make` | "Make a gift" |
  | `open` | "Open a gift" |

- After these changes, run `name-lint` and confirm the CONFIG check still reports 0 errors and 0 warnings.

### 3.13 Engine changes

**E1.** Letters filled:

```js
const progress = (m, s) => m.cells.reduce((t, i) => t + (s.fill[i] !== '.' ? 1 : 0), 0) / m.cells.length;
const letters  = (m, s) => ({ filled: m.cells.filter((i) => s.fill[i] !== '.').length, total: m.cells.length });
```

Export `letters`. Export no count of correct cells.

**E2.** In `events()`, replace the `ok` test with:

```js
const sure = (s, E) => E.cells.every((i) => s.mark[i] === 'c' || s.mark[i] === 'r' || s.mark[i] === 'g');
for (const E of m.entries) if (!sure(a, E) && sure(b, E)) out.push({ on: 'unit', key: E.answer });
```

The `progress` thresholds now follow E1. `mistake`, `hint`, `solved` and `revealed` are unchanged.

**E3.** Update the `TRIGGERS` comment and README §1.3: "unit: a word confirmed by Check, Hint or Reveal; progress: letters filled".

**E4.** Tests:

- Rewrite run.js lines 562–572:
  - `unit` CAT after `check` on CAT's cells;
  - typing the last letter gives `[{on: 'solved'}]`;
  - `'0.25'` follows filled letters.
- Add a no-leak test: from 50 seeded states, a right letter and a wrong letter typed into the same cell give equal `progress`, `letters` and `events`.

**E5.** In `decodeGift`, the separator class becomes `/[\s\-‐-―>­​-‍⁠﻿]/`. None of these characters are in the alphabet. Add a test for an email-quoted paste.

**E6.** SPEC:

- Add `text.page` as a `textGroup` with `wrap:from:title wrapUrl:from:title:url copied:to checkBad:n journalCount:n:total` and the plain keys.
- If CONFIG uses core's five inputs, `theme` must accept `band tile ink fill glow`.

**E7.** `selfTest` gains the no-leak check, for 21 checks.

### 3.14 First-visit flow

1. **Load.** The poster frame, still. No card.
2. **First tap or key.**
   - The band folds into the play bar and the dock rises (200 ms).
   - The cursor goes to 1 Across.
   - A one-time status line: "Tap a square twice to switch across and down."
3. **Solve.** §3.9. "Make a gift" on the card is the conversion point.
4. **Return in the same week.** `PZ.feel.still`: the back is showing and the status reads "Next crossing Monday".
5. **Gift.**
   - Pill → paste → envelope → "Unfold it".
   - The band takes the gift title, with the kicker "From Kit, for Rosa".
6. **Giver.**
   - The maker's band reads "FRONT: YOUR WORDS", with Front · words and Back · note tabs (44 px).
   - **Front:**
     - "Dear [ ],";
     - "Words only Rosa would get" and "28 of 60 letters";
     - word rows of tiles with serif clues and inline lint;
     - "Add a word".
   - **Back:**
     - "On the envelope" (the title);
     - the note over a 14% ghost of the live grid, "166 of 280";
     - "With love, [ ]".
   - Then send (§3.11). The demo shows as placeholders only.

### 3.15 Share text

**Gift.** No title, letters or grid. The bars are the cumulative share of letters filled at each tenth of active time, mapped with `round(x × 7)` to ▁…█. The last bar is always █.

```
Solved your crossing in 6:12, no hints.
▁▁▂▃▃▄▅▅▆█
Crossing Notes · @puzzle
```

Other endings for line 1: "1 check", "2 hints", "with help".

**House:**

```
Crossing Notes · Merrin Reach · Week 2
▁▂▃▃▄▅▆▆▇█ 4:40
1 check · @puzzle
```

### 3.16 Byte budget (raw, comments stripped)

| Part | Cap |
|---|---|
| engine.js, with E1–E7 | ≈ 77.4 KiB |
| content.js, with C8 | ≈ 18.0 KiB |
| Shared crossword UI (board, dock, keyboard, clue bar, maker, opener, card, CSS) | ≤ 20 KiB (≤ 14 if `pz-words`, ≈ 7 KiB, takes the keyboard and clue bar) |
| Onion Skin world | ≤ 7 KiB |
| Story runner plus journal | ≤ 2.5 KiB |
| REMIX GUIDE | ≤ 2.5 KiB |
| Head | ≈ 1.5 KiB |
| **Game part** | **≤ 134 KiB** (fails at 140; target ≈ 129) |

- **UI cap:** 32 KiB in all.
- **The 100 KiB warning** is accepted: engine plus content alone is 95 KiB.
- **Cut, in this order:**
  1. the envelope art;
  2. the grid ghost on the Back tab;
  3. line-by-line show-through (use one layer);
  4. postmark variants;
  5. "Try it first";
  6. *owner's call:* the minified engine (−24 KiB).
- **Never cut:** the backlight and back, fit-to-room sizing, the leak fixes, Check and Hint.

### 3.17 The 10 riskiest details

1. **No leak:** `letters()` drives every count, and right and wrong letters look the same.
2. **The note** is absent from the DOM until the solve.
3. **The turn** uses core events only and ends at `transform: none`.
4. **Reduced motion:** no transform travel.
5. **The sheet height** is fixed before play.
6. **Cells fit the room,** and the clue bar height is reserved.
7. **The code is ready before the click.**
8. **The opener blurs on success.**
9. **The dark sheet** is L .34.
10. **The card:**
    - Plex Mono 600;
    - real airmail colour;
    - a 44 px hit area on the pill;
    - "Make a gift" visible at 360×640.

### 3.18 Acceptance tests

1. **Leak.**
   - With one wrong letter in a full grid: "42 of 42 letters", 92%, no glow.
   - A pixel diff against the all-right state shows only that letter. `events` are equal. E4 passes.
2. **Timing.**
   - Breath ≥ 100 ms.
   - Card at 880–920 ms; a tap at 300 ms brings the card in ≤ 20 ms.
   - `document.getAnimations().length` is 0 at 1.5 s and at idle.
   - No `preserve-3d` anywhere, and the back computes `transform: none`.
3. **Reduced motion.** 0 animated transforms, card at 500–560 ms, the same note.
4. **Fit.** At 320×568, 360×640, 360×720, 390×844 and 1240×800:
   - no horizontal scroll;
   - keys ≥ 44 px tall, other targets ≥ 44 px;
   - a full 10×12 shows whole at 360×640 with cells ≥ 25 px;
   - the first-frame button is visible at 360×640.
5. **Gift.**
   - The wrapped demo opens; a cut code and an email-quoted code give the right results.
   - Copy writes the wrap text plus the code, and the refusal path selects the text.
   - `location.hash` is untouched.
6. **Card.** At 380 px the title and sheet read in both modes. The 1:1 crop holds the title and the whole sheet. ≤ 25 words above the fold at 390.
7. **Contrast.**
   - 0 audit failures in all four sets.
   - The note on the back ≥ 7:1.
   - The show-through is `aria-hidden`.
8. **Accessibility.** Forced colours show every state in §3.6. axe reports 0 violations. Keyboard-only solve and gift open both pass.
9. **Story.**
   - No story text between the first tap and the solve.
   - The journal lists only solved weeks.
   - The week-6 lines match C3.
   - run.js and `selfTest` give 21/21.
10. **Bytes.** Game part ≤ 134 KiB, UI ≤ 32 KiB, page ≤ 300 KiB.

## 4. Rejected ideas (do not re-add)

- **D1:**
  - **The night river and green glade.** A night crossword with light over the letters duplicates Wide Awake.
  - **The green active word.** Beside red Check marks it reads as right/wrong and clashes for deutan players.
- **D2:**
  - **The Yuki handover and its "probably" plants.** The letter arc has the stronger plants.
  - **The 3D leaf** (`rotateY 0→180`, `preserve-3d`, `backface-visibility`).
  - **200 ms reduced-motion fades.** C10 caps fades at 150 ms.
  - **The dark sheet at L .27.**
  - **The label "Write a crossing for someone".** It exceeds the 18-character cap. Use "Make a gift", which mirrors "Open a gift".
- **D3:**
  - **The ripple from the last square.**
  - **Rose for the cursor and word,** which sits next to the error red.
  - **The pale light-mode band.** It breaks C2's dark-band rule.
  - **The two-line wide title,** which pushes the button off the 360×640 frame.
  - **The moving-postmark meter.**
- **`phoneGrid: "11x11"`.** The demo turns tough and the budget drops to 55.
- **Story beats during play,** including after Check. They reward checking, and they name the answer.
- **The `pz-story` block (18.6 KiB).** Too big for this page.
- **Gift-code UX:**
  - **Showing the code's character count.**
  - **A paste-from-clipboard button.** The platform refuses clipboard reads.
  - **The gift in the URL hash.** The hash allows 128 characters and is not private.
- **Show-through above 18% ink.** It must stay texture, never a second puzzle.
