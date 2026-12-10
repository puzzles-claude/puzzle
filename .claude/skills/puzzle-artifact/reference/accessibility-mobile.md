# Accessibility and mobile

Sources: `research/synthesis/digest-engineering.md` (rules 25-57; A11Y = `research/engineering/accessibility.md`),
`research/synthesis/digest-design.md`, `research/synthesis/gap-3.md` (GF3), `core/API.md` §2.12 and §3.5, quality bar
checks 26-40 (`research/SYNTHESIS.md` §7). The core's `PZ.input.grid` already implements most of the board rules: use it
rather than hand-building a grid.

## 1. The board (checks 26-29)

- APG grid: `grid` > `row` > `gridcell`, **one Tab stop**, roving tabindex, arrows stop at edges (no wrap), Home/End,
  value-first names ("5, given, row 3, column 2"), `aria-readonly` givens, `aria-invalid` plus the word "wrong" (A11Y Impl 1-3).
- Two live regions (polite, assertive) present and empty in the initial markup; announce through `PZ.input.announce`;
  never inject a region with text, never toggle `display:none`, never combine `role=alert` with `aria-live`; mirror in
  a visible status line; moves and wins announced once (rule 40; check 27).
- Every drag has a tap or key alternative; commit on pointer-up; Escape or `pointercancel` aborts (rule 41; check 28).
- Never make long-press or right-click the only way to mark: a visible Mark-mode toggle (`aria-pressed` or a radio
  group) wired to the secondary action; long-press (450 ms) and right-click are shortcuts only (rule 42).
- No colour-only cue: every state has a glyph, pattern or border; a contrast/Okabe-Ito palette option exists; a
  greyscale screenshot still separates the states (check 29). Premium bar: minimum OKLab ΔE between state fills ≥15 in
  greyscale and ≥20 under deutan/protan/tritan simulation, plus a shape cue (craft/global-exemplars.md C08).
- Letter shortcuts only while the board has focus; never capture Tab, Alt combos or Ctrl+Arrow; Escape only cancels a
  stroke; `preventDefault` only handled keys (rule 49).
- Never rely on `ariaNotify` or the platform `tts`/`dictation` for screen-reader output (rule 50).

## 2. Colour and contrast (check 30; digest-design)

- `PZ.theme.audit()` on the shipped colours with a +0.02 margin: ink 7:1, text 4.5:1, marks and UI 3:1, light and dark,
  including remixed `CONFIG.theme`. Region tints that a graph colouring may put side by side: **all pairs** ΔE_OK ≥ 0.03.
  Pieces ΔE ≥ 0.10 (≥ 0.04 under CVD simulation).
- Default categorical palettes: Tol bright `#4477AA #EE6677 #228833 #CCBB44 #66CCEE #AA3377`; Okabe-Ito for the contrast
  set (as fills, not text: only `#0072B2` reaches 4.5:1 on white).
- Forced-colours CSS is mandatory: focus drawn with `outline` (box-shadow disappears), meaningful fills with
  `forced-color-adjust:none` plus system colours (rule 46; check 32).

## 3. Motion, time and pressure (checks 31, 34)

- Honour `prefers-reduced-motion` and offer an in-page toggle (core settings `motion`); ≤3 flashes per second.
  Reduced motion is a designed mode: no travel, fades ≤150 ms, the same information shown.
- No timers by default; any timed mode can be turned off or extended ×10; no lives; unlimited undo/redo; Check is
  voluntary and non-punitive; difficulty changeable any time; timer, move and mistake counters can be hidden (rule 47).

## 4. Targets and input (checks 37-40)

- Targets ≥44 px by default, never below 24 px. Dense letter controls are the exception: crossword cells ≥28 px where
  the frame allows (never <24), on-screen keys ≥29 px visible on a ≥33 px pitch at 360 px (≥25/29 at 320). Tag dense
  controls `data-pz-dense` (the emulator check exempts them). Boards wider than 7 columns at 360 px keep pinch zoom.
- One Pointer Events listener set on the board with `setPointerCapture`, coalesced events and Bresenham gap-filling;
  never per-cell `pointerenter` for drags (touch painted 1 of 10 cells), never read the cell from `event.target` mid-drag (rule 25).
- Drag boards: `touch-action: pinch-zoom` (not `none`), `-webkit-user-select:none`, `-webkit-touch-callout:none`;
  buttons `touch-action: manipulation`. Never `preventDefault` touch listeners on window/document/body. Never
  `user-scalable=no` (rules 26-27, 45; check 38).
- With pointer capture, a mouse click is retargeted to the board, not the cell: don't rely on cell `click` handlers.
- Never rebuild DOM nodes inside `pointerdown` (focus falls to `<body>`).
- Burst-safe: 20 taps in 1 s = 20 state changes (check 40).
- Letter entry: an in-page keyboard, never the native virtual keyboard; 0 editable elements (`input`, `textarea`,
  `contenteditable`, `inputmode`); one capture `pointerdown` listener, commit on press, no `isPrimary` filter, one click
  consumed per press (check 39; GF3 R5).

## 5. Phone layout (checks 35-36)

- Board first at 360×640 and 390×844: board and live goal line visible without scrolling, measured ≥1 s after ready.
- The frame shrinks after ready for anon first visits (592 → 551 px at 360×640; 796 → 755 at 390×844): **re-fit on every
  `resize`**; core shell density modes `full`/`compact`/`min` (SYNTHESIS C8). Fixed costs at 360 px: keyboard 144 px,
  two-line clue bar 46, full header 45, compact header 44, toolbar 44, status 20 (GF3 TL;DR 3).
- Usable width at 360: 312 px → 7×44 px columns; 13×13 at 24 px is the hard floor; larger boards need zoom/pan or a cursor mode.
- Works at 320×568 with pinch zoom and no horizontal scroll (check 36). `height:100%` on `html, body`; `max()`-wrapped
  safe-area padding if `viewport-fit=cover`.
- Detect overflow with `documentElement.clientWidth`, never `innerWidth` under mobile emulation (rule 57).

## 6. Text

- Body text ≥ 4.5:1, nothing under 12-13 px at 390 wide; instructions and clues ≥14 px; `font-variant-numeric:
  tabular-nums` on every counter; no no-tabular family for numbers (Fredoka, Poppins, DM Sans, Lexend, Quicksand…) (rule 38).
- Rules text ≤120 words with a validated worked example (check 48).

## 7. What still needs a person

Manual screen-reader passes (VoiceOver iOS, TalkBack, NVDA) are owed before a gallery release (A11Y §13); no WebKit or
real-device run exists in this environment (digest-engineering §7). Say so in the report rather than claiming it.
