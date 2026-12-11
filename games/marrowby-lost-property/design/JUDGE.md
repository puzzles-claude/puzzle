# Marrowby Lost Property · judge's verdict and build brief

**Verdict: build D1 "Last Lamp" (76/110). Keep its green band, its lamps and its morning douse. Graft in D3's logbook-as-page play surface, its counterfoils, and its sealed last page with "Sign for it". Drop D3's manila cover, violet pencil and page turn.**

## 1. Scores

I made every render in `shots/judge-*.png` myself (Playwright, file:// URLs, `data-theme` and `colorScheme` set), and I scored before reading the agent's ranking.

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

1. **Wow.** D1 is the only 380 px card that shows light: five lit lamps over a cream nameboard, in both modes (`judge-cards.png`). D3's dark cover is khaki. D3's phone first frames show no cells; D1's 360×640 shows 2 rows (`judge-first-frames.png`).
2. **Light moment.** D1's lamps go out in arrival order with one left on, it reads in light mode (`judge-d1-check.png`), and it uses only `douse`/`expose`. D3's daylight is invisible in light mode, and its rotateY turn skews the text (`judge-d3-story.png`). D2's rose light collides with two other games.
3. **Story.** D3's signed counterfoils and its sealed page pay off in shift 3, when Marsh signs for her own suitcase.
4. **360.** D3 puts each line's rows under it (`judge-d3-play.png`), but its Hooks cells are 37 px, its tags 11 px, and its lines dim by themselves. D1 has 36 px folds and a one-line pager. D2's tabs hide two thirds of the board.
5. **Bytes.** All three estimate 31–34 KiB of UI, over the cap. D2 and D3 each need a new `turn` primitive.
6. **Remix.** D1's lamps scale with the number of hooks; D3 needs a per-line `names` field.
7. **Longevity.** D1 and D3 vary by shift. D2's clock repeats.

The agent ranked D3 first, and it does have the best play surface and ending. But the first frame and the solve are seen first (×2 each), and both belong to D1. So D1 is the base with D3's surfaces grafted in: the D3 + D1 graft you asked about.

## 2. The pick and grafts

**Pick: D1.** Keep:
- the bottle-green band and the enamel nameboard;
- the canopy, with five lamps over five hook tags;
- the morning douse in arrival order, with one lamp left on;
- the "Noted." carry-over.

Grafts, all from D3:
1. **The logbook is the page.** It replaces D1's ledger, folds, dock and drawer.
   - On phones there are two pages, Logbook and Hooks. Tap a line and the rows it names open right under it.
   - One tap strikes a hook digit; two taps ring it.
   - D1's tags become stubs that show the chosen item and owner.
   - *Why:* it is the best solution at 360, and it teaches in place.
2. **Counterfoil window cards.** Each card is "Marrowby Halt · Lost property · No. n", then Item, Found, a "Received by" signature, a RETURNED stamp and the beat. Ticket E's line is blank. *Why:* every match leaves a signed object.
3. **Sealed last page with "Sign for it".** "Last page · sealed" sits at the logbook's foot all night. Shift 1 ends on [Not yet] [Sign for it]. In shift 3 the sealed payload signs "O. Marsh". *Why:* it is the most stirring ending, and it adds no facts.
4. **Thumb index and stub-headed journal,** with D1's lamps showing each shift's state. *Why:* the shifts read as one book (jury graft 2).

## 3. BUILD BRIEF

### 3.1 World and hook
- **Title:** Marrowby Lost Property.
- **World:** Marrowby Halt's lost-property window, on a night shift.
- **Hook** (existing, 12 words): "Five lost things hang at Marrowby Halt tonight. One has no name."
- **Signature beat (C32):** at morning the lamps go out in the order the owners came. One stays on over the thing nobody claimed.

### 3.2 World inputs (core `PZ.theme`)

| Input | Light | Dark (derived by core; verify ±.01) |
|---|---|---|
| band: bottle green, dark in both modes | `oklch(.34 .065 168)` | `oklch(.33 .055 168)` |
| tile: ledger paper | `oklch(.975 .012 92)` | `oklch(.255 .012 92)` |
| ink: green-black | `oklch(.22 .03 170)` | `oklch(.955 .01 170)` |
| fill: station-green ink | `oklch(.47 .09 165)` | `oklch(.74 .09 165)` |
| glow: platform dawn | `oklch(.91 .045 180)` | `oklch(.91 .045 180)` |

**Art colours** (not tokens; hidden in forced colours): halo `oklch(.85 .10 78)` at ≤ 60%; lit bulb `oklch(.94 .05 90)`, out bulb `ink` at 70%; nameboard and tags cream `oklch(.95 .03 90)` with ink text in both modes; brass `oklch(.70 .08 80)`; morning sky a static glow-to-band gradient that `expose` fades in. The core audit must pass all four token sets.

**Owned and avoided, whichever directions the other games pick:**
- **Marrowby owns** the dark green band (h 160–175) and a solve led by lamps going out. The other games should therefore avoid a dark green band: crossing-notes D1's teal must stay at h ≥ 205, C ≤ .05. Lantern-beds D1 should drop its dawn wash behind the title.
- **Marrowby avoids:** umber, chocolate, olive and khaki bands (lantern-beds D2, D3); rose light (lantern-beds D2, crossing-notes D3); blue light at h 205–240 (lantern-beds D1, crossing-notes D2, Fernprint); violet; rotateY turns (crossing-notes D2); washes over cells; amber `ignite` in fill order. So the glow stays at h 170–190, C ≤ .06.

### 3.3 Fonts
Only the C2 set:
- **Newsreader:** 600 for the nameboard; 400 and italic for lines, hook, beats, endings and signatures.
- **Archivo** 500–700 for the UI.
- **IBM Plex Mono** 500, tabular figures, for digits, line numbers and the counterfoil header.

Six sizes: 12, 13, 16, 20 and 30, plus the title at `clamp(44px, 12vw, 84px)`. Nothing goes under 12 px. Instrument Serif is cut.

### 3.4 First frame
From the top: the band (kicker "NIGHT SHIFT 1 · THE SEED TRAY", nameboard "Marrowby", "LOST PROPERTY", the hook); the canopy (valance, cottage over the label column, five lit lamps, tags 1–5); the play surface. No dialog; ≤ 25 words outside the logbook lines.

- **360×640:** band y 44–200, sticky canopy 200–288, tabs 288–332. **Line 1 is open on load** with its rows (umbrella, waiting room), an 84–100 px label column and 44×44 cells exactly under the tags, so each lamp hangs over its column. Then lines 2–3, and a sticky footer at 574–640. Line 1's cells are fully in view.
- **390×844:** a 52 px nameboard; lines 1–6 visible.
- **1240×800** (C2 §12): Logbook with all 8 lines and the seal band at x 24–272; the canopy over the Hooks board (three blocks of five rows, 52 px cells) in the centre; caption, Undo, Hint and later the result on the right. The 1200×630 card is this frame; its 1:1 crop (x 285–915) holds the nameboard, lamps, tags and Item block, with no sliver of anything else.

### 3.5 Play layout and controls
- **Lines** are buttons numbered in **Arabic** 1–8, as the hints say. On phones a tap opens or closes the rows the line names, under it; at ≥ 1180 px a click pins it and bars its rows on the Hooks board. Rows come from `facts` (E4), never the solution. One line open at a time. **When a line above closes, correct the scroll in the same frame so the tapped line does not move.**
- **Digit cells:** a tap cycles blank → struck → ringed (`Engine.apply({type:'cycle'})`). Arrows move, Space/Enter cycles, X strikes, O rings, Backspace clears. Same state on both pages; name from `chipLabel`.
- **Tabs** (phone): Logbook | Hooks, no counts.
- **Tags** (not buttons): numeral plus chosen item and owner, 12 px, ellipsis. Rail summary `share.home` ("0 of five home").
- **Sticky footer:** Undo (labelled, unlimited), a caption with **3 reserved lines**, Hint.
- **Contents:** How to play · Story so far (n of m) · Shifts · Casebook · Statistics · Settings (Sound off, High contrast, Story) · Restart the shift (Undo chip, 10 s).
- **Buttons:** cards Go on / Skip story; last page Turn the page, then Sign for it / Not yet (shift 1) or Close the logbook; result Leave it, Share (primary), Story so far, Next (next open shift, else casebook).

### 3.6 Cell and line states
| State | Look | Non-colour cue | Forced colours |
|---|---|---|---|
| Blank | digit in `ink2`, 1 px `edge` | plain digit | Canvas, CanvasText border |
| Struck | `well` ground, 2 px `ink` stroke from bottom left to top right | slash | CanvasText slash |
| Ringed | 34 px disk in `fill`, digit in `on-fill` | filled disk | inverted, `forced-color-adjust:none` |
| Wrong (after Check only) | 2 px dashed `bad` outline, underlined digit; clears on the next edit | dash + underline | 3 px dashed CanvasText |
| Hint, rung 3 | 4 px solid `focus` outline, never animated | outline | 4 px Highlight |
| Focus | 3 px `focus` outline, 2 px offset | | system |
| Press | `.is-down`: 1.5 px drop and scale .965 in 50 ms; 420 ms spring back; re-applied after a re-render | | |

**Lines:** normal, open (`well` behind), or pinned (a 4 px focus bar and a `mark` highlighter). **Lines never dim or tick themselves.**

**Tags:** show the choices; when home, a green ring-and-tick stamp; when home with no owner, a dashed ring.

### 3.7 Hint display
Hint opens a **non-modal sheet on the footer**, ≤ 40% of the screen, that never reflows the page: the rung's text and a next-rung button, with "Check my marks" and "Reveal all" secondary (Reveal asks `ui.revealAsk` first).
- **Rung 1:** scroll the line into view and pin it (on phones, also open its rows). It never highlights a cell or a hook column. The first hint also shows the `hint` beat, in pencil italic.
- **Rung 2:** text only.
- **Rung 3:** the outline on `which.cells`.
- **Rung 4:** applies the move, shows `what.text`, and marks the shift as helped.
- **Rule:** the Where and Why text never names a hook. It may quote the line's own fact. Show which and Do it may name cells, because they only repeat what the board shows (§3.13 C2, E2).

### 3.8 The light moment: "Last Lamp"
It starts on the final mark. If that mark brings an owner home, it starts when that owner's card closes.

`PZ.feel.solve(compose, {breath: 120, cardAt: 860, hold: 420})`. The delays below count from 120 ms.

| t (ms) | Frame | Core call |
|---|---|---|
| 0 | The mark lands. The live region reads `sceneAlt.dawn`, plus `sceneAlt.keep` if a lamp stays on. `open()` of the solved beat starts. | — |
| 0–120 | Held breath. | breath |
| 120 | The canopy sky turns from night to morning. | `L.expose([sky], {dur: 700})` |
| 180 | Lamps go out in **arrival order** (persisted), 110 ms apart, 300 ms ease-in each. A lamp over a hook whose unit beat has **no `who`** stays lit (Full and Short; in Off, all go out). | `L.douse(lamps, {step: 110, dur: 300, delay: 60})` |
| 300 | Station chime, only if Sound is on. | `feel.play` |
| 520 | The kept lamp's tag takes a morning ring. | `L.ignite([ring], {from: 'scale(.9)', dur: 260, delay: 400})` |
| 560 | The seal band fades and the ruled "The last page" line shows. No ending text. | `L.douse(seal, {dur: 240, delay: 440})`, `L.ignite([lastLine], {from: 'none', dur: 200, delay: 480})` |
| 810 | Four lamps out, one burning, morning complete. `sealedWait` shows only if `open()` is still pending. | — |
| 860 | "The last page", card 1: opacity plus an 8 px rise, 150 ms. The canopy stays visible above it. | cardAt |

- **Skip:** a tap or key finishes everything and opens the card; nothing runs past 880 ms.
- **Reduced motion:** `still(compose)`, a 420 ms hold, then the card fades in ≤ 150 ms without moving. **Restore** and **after Reveal:** `still()` with the stored order, no chime.
- **Forced colours:** lit = filled Highlight bulb, out = CanvasText outline. **High contrast:** no morning recolour.
- **Shift 3:** Ticket E's lamp burns through the moment ("Nobody comes. Not yet."). When the ending opens with `sign.name`, the result shows it out and the tag reads "O. Marsh".

### 3.9 Result card
A bottom sheet on phones and a side panel at ≥ 1180 px. It crossfades in over 180 ms from the last page. Contents, in order:
- `ui.endKicker`, `winTitle` and `winLine` (or `helpedLine`).
- **The lamp row:** five mini lamps over five mini tags signed with the cast names. The fifth reads "you" with its lamp lit, or stays blank, or in shift 3 reads "O. Marsh" with its lamp out.
- C2's light curve.
- Time · Hints · Crossings-out (rings erased or replaced), counting up over 420 ms in tabular figures.
- The Leave a line field: `story.after.prompt`, no placeholder, ≤ 90 characters, kept on the device, then `ui.lineLeft`.
- `next`, with `{date}` replaced by `ui.openNow` once that date has passed.
- The share box. Focus goes to Share.

### 3.10 Share text
`Engine.shareLine(...)`, then a second line of fill-pace bars: 10 samples of (struck + ringed) / 3N². The share text names no hook, person, item, place or signature.
```
Marrowby Lost Property · Shift 1 · 9:42 · no hints · all five home
▁▂▂▃▄▄▆▇▇█
```

### 3.11 Story delivery
- **Start (`open`).** Fires on the first mark, after 700 ms with no pointer down, so a strike-then-ring double tap finishes first. Never on load. On shifts 2–3, the `recap` comes first if the last shift ended on an earlier day.
- **Unit beats.** A counterfoil card, signed with the cast `name` verbatim. Focus goes to the heading, then back to the completing cell.
- **Wrong full hook.** `windowEmpty` in the caption. The first time, the `mistake` beat follows in pencil italic; together they fit 3 lines at 360. Progress 0.5 also goes in the caption.
- **Ending.** Two last-page cards with a drop cap, then the sign line (shift 1) or Close the logbook. Short mode shows `ep.short`; Off mode shows the win copy. **Open the sealed solved beat in every mode, to read `sign`. Show its text only in Full.**
- **Skip story** (every card). It stops all cards. A silent `show()` still logs every beat to the journal. The choice is remembered. A toast shows `ui.skipToast` with a `ui.turnBackOn` button, and the result shows `ui.lastPageKept`.
- **Story so far.**
  - Grouped by shift, under stub headings, with the recaps, the player's lines and the sign log.
  - Sealed entries are re-opened from the stored board; plaintext is never stored.
  - It has a Full / Short / Off control. If the player chose "Not yet", the sign line waits here.
- **D1's "Noted." carry-over: ACCEPTED, as a page element.**
  - If the player left a line, shifts 2–3 show it on the ruled line above line 1, present from load, so nothing reflows. "Noted." sits in the margin in pencil.
  - Name: "{ui.yourLine}: {line}. Underneath, in pencil, in Marsh's hand: {ui.noted}".
  - Full mode only. `textContent`. Never shared.
  - *Why:* it plants shift 2's mystery: Marsh still reads the logbook.

### 3.12 First visit, unlocks, casebook
1. **Load:** Shift 1's poster with line 1 open.
2. **Idle demo** (`PZ.feel.demo`, first visit only): after 5 s, at most twice. A ghost ring is drawn on "waiting room · 1", which line 1 itself names, and `ui.teach` shows in the caption. Any input cancels it.
3. **Practice:** "Three hooks" is offered in How to play and in Shifts. It never gates the first frame.
4. **Unlocks:** shift 1 is always open, `Math.max(0, serialIndex)` (today, 2026-12-10, `serialIndex` is −1). Shift k ≥ 2 opens when today ≥ `serialDate(serial, k−1)` **and** shift k−1 is solved or revealed. Shifts marks: open = lit lamp + `ui.shiftNew`; waiting = the date, or `ui.shiftLocked`; done = lamp out + `ui.shiftSigned` (practice: `ui.shiftDone`).
5. **Casebook:** weekly, always open, story off. At the solve every lamp goes out.

### 3.13 Content changes and rulings

| # | Proposal | Ruling | Reason |
|---|---|---|---|
| 1 | New UI keys | **MODIFY** | Put them all under `text.ui`; E3 adds them to SPEC |
| 2 | "Why" names a relation, never a hook | **MODIFY**: also Where | C19; strings in C2 |
| 3a | D1 `dawnLine` | **MODIFY** | Use `sceneAlt.dawn` and `.keep`, not a per-shift field |
| 3b | D1 per-shift lamp grammar | **MODIFY** | Derive it: no `who` keeps the lamp on; shift 3 goes out via sealed `sign`; no cottage light |
| 3c | D1 carry-over "Noted." | **ACCEPT** as a page element | §3.11 |
| 4a–c | D2 clock times, `dawnLine`, kettle button | **REJECT** | New facts; rose light |
| 5a | "Received by", "Sign for it", "Not yet" | **ACCEPT** | `text.ui` |
| 5b | "Signed for: n of 5" in the share text | **REJECT** | It repeats "all five home" |
| 5c | Journal line after signing | **MODIFY** | Seal it in dawn-1; as plain text it spoils "That's you" |
| 5d | Owner signatures | **MODIFY** | Use the cast `name` verbatim; no surname parsing |
| 5e | Per-line `names` | **REJECT** | Derive rows from `facts` (E4) |

**C1. `text` in story.js:**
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

**C2. `text.hints`.** Delete `then`. Replace `where` and `why`, and add `rel` and `known`:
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
Shift 1, line 2, before: "…so the violin case is not on hook 5." After: "Line 2 says the red glove turned up straight after the violin case. So the red glove always hangs one hook on from the violin case."

**C3. `authoring/endings.js`** (sealed; labels and keys unchanged):
- `seed-tray.dawn-1` gets `sign: { player: true, log: "You signed for the seed tray. It stays on the sill, which is where it lives." }`
- `suitcase.dawn-3` and `helped-3` get `sign: { name: "O. Marsh" }`

Then run `node authoring/seal.js`, then `--check`, then the full `test/run.js` (baseline today: 186/186 with `--quick`, seals 0 problems). Extend `seal.js` to check `sign.log` (≤ 90 characters), and extend the 5-word leak test to cover it. **Any later change to `sets` labels re-keys the seals: re-run both.**

### 3.14 Engine changes
- **E2 Hints.** `hint()` fills `{rel}` from `rel[c.t]` (X and Y as in `factText`) and `{known}` from `known`; drop `then`.
  - SPEC: `where.only '60 row'`, `where.placed '60 X'`, `why.clue '140 line fact rel'`, `why.at '140 line fact'`, `why.known '140 line fact known rel'`, `why.only '140 row'`, `why.placed '140 X row'`, `why.whatIf '140 X'`.
  - Add `rel` (`'60 X Y'` for directLeft and leftOf, `'60 X'` for notAt, 60 otherwise) and `known` (`'60 X'`).
  - selfTest: Where and Why never match `/\bhooks? \d/i`.
  - Read the new transcripts, then run `--update-goldens`.
- **E3 SPEC.** Add `text.ui.*` and `sceneAlt.keep` to `TEXT`: buttons 18, sentences 90, `shiftLocked '30 n'`, `endKicker '60 label'`. The `theme` check also validates the top-level `band/tile/ink/fill/glow`.
- **E4** `Engine.lineValues(puz, i)` returns the value ids named by line i's facts. selfTest checks that every line of the house shifts and of 24 casebook weeks gives 1–3 ids.
- **E1 (recommended):** drop §11 `storyCheck` and the §12 helpers from the shipped engine and move `seal` to `authoring/`, saving about 14 KiB. The page calls `PZ.story` with Marrowby's `keys`, `labels` and `reveals`. selfTest keeps its engine-only separation check (`engine-test.mjs` does not load `pz-story`); `test/run.js` loads `core/dist/pz-story.js` and expects core's wording.

### 3.15 Byte budget (KiB = 1024 B)

| Part | Measured now | Cap |
|---|---|---|
| pz-core block (outside the game part) | 171.3 | core's job |
| pz-story block | 18.8 | fixed |
| Engine, inline-stripped | 56.5 | +1.5 (E2–E4); 43.5 after E1 |
| CONFIG | 23.4 | 24.2 |
| Page frame: trap, meta, REMIX GUIDE | — | 3.5 |
| **Game UI: CSS + JS + SVG + markup** | mocks estimate 31–34 | **22 hard, 20 target** |
| **Game part** | | **≤ 125 (page ≈ 296, passes); ≈ 111 with E1** |

Re-based by the owner, 2026-12-11: game part ≤ 137 (target 135), page ≤ 300, CONFIG ≤ 27, no separate UI cap.

Over the cap, cut in order: bespoke 1240 columns (use C2 defaults), cottage and valance scallop, perforation art, journal grouping, lamp glyphs in Shifts. Never cut line focus, the Hooks page, tags, lamps, counterfoils, the last page and sign line, the carry-over, the hint sheet, Skip story or accessibility.

### 3.16 The ten riskiest details
1. **No reflow under a finger.** Lines, beats, hints, captions and the carry-over never move content above the touched row.
2. **No confirmation before a full hook.** Lines never dim, tabs carry no counts, and the lamps stay steady in play.
3. **Where/Why never name a hook,** and rung 1 never highlights a cell or a column.
4. **No ending text before `open()`,** whether in the DOM, the live region, QA or the share.
5. **Arrival order** is persisted, and it drives both the douse and the restore.
6. **The kept lamp** follows the no-`who` rule. Shift 3's lamp goes out only through the sealed `sign`.
7. **Shift 1 is open on every date.** Later shifts are double-gated.
8. **Targets ≥ 44×44 at 360 on both pages.** Tag text ≥ 12 px.
9. **The start card** waits out the double tap, and focus returns to the completing cell afterwards.
10. **Bytes:** the game part stays ≤ 137 KiB and the page ≤ 300 KiB, measured against today's core (re-based 2026-12-11; no separate UI cap).

### 3.17 Acceptance tests (critic loop)
1. **First frame** at 360×640 and 390×844, light and dark: line 1's 10 cells are in view, ≤ 25 words sit outside the lines, there is no dialog, and nothing scrolls sideways from 320 to 1240.
2. **Card** at 380 px: the nameboard and lamps show in both modes, and the 1:1 crop has clean edges.
3. **Leak:** a right ring and a wrong ring differ, by pixel diff, only in their own cell. Lines change class only on open, pin or Check.
4. **Hints:** hint-only solves of the 3 shifts and 40 casebooks give 0 Where/Why matches of `/\bhooks? \d/i`.
5. **Seals:** `seal.js --check` reports 0 problems, the full `test/run.js` passes, and the 5-word leak test is clean.
6. **Light moment** (fake clock; owners home in hook order 1, 4, 2, 3, 5):
   - lamps go out in that order, and lamp 5 stays lit;
   - the card appears at 860 ± 40 ms;
   - a tap at 200 ms brings the card within 20 ms;
   - 0 animations are left 1 s later;
   - with reduced motion, the card appears at about 420 ms with no transforms.
7. **Shift 3:** in Full and in Short, lamp 5 ends out and the stub reads "O. Marsh".
8. **Story:**
   - every hook home gets a counterfoil card;
   - Skip story still fills the journal, and "Turn back on" restores cards;
   - "Sign for it" writes "you" on the line, the tag and the journal.
9. **Carry-over:** a line left after shift 1 shows on shift 2 from load with 0 px reflow. With no line left, nothing shows.
10. **Unlocks:**
    - on 2026-12-10, shift 1 is open and shift 2 shows "Wed 10 Feb";
    - on 2027-02-11 with shift 1 unsolved, shift 2 shows "Opens after shift 1".
11. **Targets and contrast:** every target ≥ 44×44 at 360, no text under 12 px, text ≥ 4.5:1, and 0 core audit failures.
12. **Forced colours, light and dark:** every state reads, and lamps show as filled or outlined. A keyboard-only solve works, and axe-core reports 0 violations.
13. **Share and idle:**
    - the share text matches §3.10;
    - 0 animations and 0 rAF after 6 s idle;
    - sound is off by default.
14. **Budget:** `check-page.mjs` reports a game part ≤ 137 KiB (re-based 2026-12-11; target 135) and a page ≤ 300 KiB.

## 4. Rejected ideas (do not re-add)
- **D2 as a whole:** tabs hiding two thirds of the board, the chocolate band, rose light, the clock as a meter (it adds facts), Kettles, the steamed window and clock-stamped journal entries.
- **D3's manila cover** (the band stops being dark, dark mode is khaki, and morning can't show), **its rotateY turn, daylight under the paper,** and a seal slip that shows ending text.
- **Violet pencil and stamps; initials entry; "K.L." on stubs; "Signed for: n of 5" in the share.**
- **Lines that dim by themselves; tab counts.**
- **Roman line numerals.** Screen readers spell "iii", and the hints say "line 3".
- **Instrument Serif.**
- **D1's 15-row ledger, folds, one-line pager, drawer, column wash and cottage light.**
- **Any dialog on load, a practice gate, a placeholder in "Leave a line", a per-line `names` field.**
