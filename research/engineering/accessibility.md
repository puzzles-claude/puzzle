# Accessible puzzle boards for Claude artifacts: WCAG 2.2, game guidelines, a tested grid component, and a test plan

_Scope: making single-file HTML logic-puzzle artifacts usable with a screen reader, keyboard, switch, low vision, colour-vision deficiency, motor and cognitive disabilities, and vestibular sensitivity · Researched 2026-12-10 · Confidence legend: **H** = primary source read in full, or measured here; **M** = a single or secondary source, partial reading, or my inference from sources; **L** = search snippet only or unverified_

Companion files here: `accessibility.grid.js` (the board component; vanilla JS, 28.2 KB, 9.3 KB gzipped), `accessibility.demo.html` (a 4×4 number grid and a 5×5 shading sandbox), and `accessibility.check.js` (Playwright + axe harness → `accessibility.check.result.json`).

Measurements:
- **[M1]** `node accessibility.grid.js`: 38 self-test checks pass.
- **[M2]** The harness on headless Chrome 158.0.8127.88, Playwright 1.63, axe-core 4.14.1: 44/44 checks pass. Verification added two checks (selected-cell marker in forced colours; error mark on a shaded cell). Both failed on the original CSS, and the CSS was fixed (see the Verification log).
- **[M3]** Contrast and colour-vision-deficiency (CVD) maths with `contrast`, `cvdLab`, `minPairDE` from `../design/procedural-theming.code.js` (WCAG luminance; Viénot protan/deutan simulation in OKLab).
- **[M4]** The demo inside this session's artifact viewer emulator (contract 0.2.109), light and dark, with probes run in the artifact frame. The frame is named "User-generated artifact content" (`aria-label`); `localStorage` worked; zero in-frame axe violations; keyboard play announced "2 placed". The emulator's shell code gives this name as `aria-label` in Chromium, as `title` in Safari, and no name at all in Chrome on Android [M6] (corrected in verification: "aria-label, no title" holds for desktop Chromium only).
- **[M5]** A cross-origin iframe probe of the `aria-notify` permission, checked against Chromium source and the WAI-ARIA editor's draft [S49]. It was re-run independently in verification (parent on 127.0.0.1, child on localhost) with the same result.
- **[M6]** (verification) Reading the artifact viewer emulator's frame-shell code (`/opt/frame-emulator/cache/shell/…/frame-shell.js`, runtime contract 0.2.109): how the artifact iframe's `allow` list and accessible name are built.

**Not done:** no screen reader was run and no disabled players were consulted. Real assistive-technology (AT) behaviour comes from the cited sources; the manual passes in section 13 are still owed.

---

## TL;DR

- **Build boards from DOM cells, not canvas.** Use the APG grid pattern (`role=grid` > `row` > `gridcell`), one Tab stop with a roving tabindex, arrows that stop at edges, and value-first cell names such as "5, given, row 3, column 2" [S12, H]. `accessibility.grid.js` does this: 44/44 scripted checks and zero axe WCAG 2.2 AA violations in light, dark, 360 px and 1240 px [M2, H], and the same inside the emulated artifact frame [M4, H].
- **Announce through one pair of live regions** (polite, assertive) that exist empty from start-up. Never inject them or toggle `display:none` [S14, S31, H]. To repeat an identical message, append a no-break space, as Lichess does [S23, H]. `alert()` is blocked on the platform anyway.
- **`ariaNotify()` (Baseline since 2026-09-14 [S19, H]) is an enhancement, not the base.** The WAI-ARIA editor's draft gives the `aria-notify` policy a default allowlist of `*`, on purpose, so cross-origin frames may announce [S49, H]. Chromium ships `EnableForAll` [S20, H], and Chrome 158 allowed it in a cross-origin iframe and in the emulated artifact frame [M5, M4, H]. MDN's "default allowlist… is `self`" is out of step with the spec [S18] (corrected in verification). Firefox 150 and Safari 27 ship `ariaNotify()` but not the `aria-notify` policy [S53], so in principle nothing blocks it in their frames (M, inference; untested). Live regions stay the base: screen readers often speak only the latest `ariaNotify()`, and live-region output takes priority over it [S17, H].
- **WCAG 2.2's new AA criteria that bite puzzles:**
  - 2.5.7: every drag needs a single-pointer, non-drag alternative; keyboard support alone does not count [S1, S2, H].
  - 2.5.8: targets of 24 px (the platform asks for 44, met at 320–1240 px [M2, H]).
  - 2.4.11: focus not obscured [S1, H].
- **No timers by default** (WCAG 2.2.1: turn off, ×10, or extend) [S1, H]. GAG and COGA agree [S11, S35, H]. XAG 116 asks for the same options but explicitly excludes gameplay timers such as a race countdown, so it only covers UI and session time limits (corrected in verification) [S33, H].
- **Single-letter readouts** (R row, C column, G region, S status, N next empty) are allowed because they work only while the board has focus (WCAG 2.1.4) [S1, H]. Blind Sudoku players asked for exactly these [S25, H].
- **Edge feedback is a player choice** (speech, sound, both, none), because braille users miss sounds [S25, H]. Speech is the default, and the sound option was tested [M2, H].
- **Colour never carries meaning alone** [S1, S11, H]:
  - Green #4caf50 vs red #f44336 drops from ΔEOK 0.32 to 0.04 (about 2 just-noticeable differences) under deutan simulation; the 7 Okabe–Ito colours keep at least 0.079 [M3, H].
  - Add a glyph, shape or pattern to every colour.
  - Only Okabe–Ito blue #0072B2 reaches 4.5:1 as text on white (5.19); yellow is 1.32 [M3, H]. Use them as fills.
- **Low vision:** never disable zoom; use `touch-action: pinch-zoom` on drag boards [S39, H]. Support forced colours with outlines and system colours [S37, H]. Measured: the ring stays `Highlight` and shaded cells stay `CanvasText` [M2, H].
- **Motor, cognitive, motion:** commit pointer actions on pointer-up, with Escape to abort (2.5.2) [S1, H]. Provide unlimited undo/redo, a voluntary non-punitive Check and saved settings [S11, S35, S33, H]. Honour `prefers-reduced-motion` and add an in-app toggle; scaling, spinning, parallax and large horizontal motion are the triggers [S36, S38, H].
- **axe-core misses a lot.** On a seeded broken board it flagged 7 rules but missed mouse-only cells, colour-only state, a removed outline, a fake button, a `display:none` live region and 16 px targets; 2.32:1 text was only "needs review" [M2, H]. The axe-core README claims "on average 57% of WCAG issues" are found automatically [S44, H]; that is a vendor figure. Its WCAG 2.2 `target-size` rule is off unless you pass tags [S44, M2, H]. A verification probe gave the same result: two 16 px buttons gave no violation by default and 2 `target-size` violations with `wcag22aa`.
- **Gallery visitors get no `tts` or `dictation` capability.** The capability docs say `tts` outside viewers "get `null`" and `dictation` "viewers outside the artifact's organization never get it" [S50, H]. Screen-reader support must therefore come from ARIA, not from platform speech.

---

## Findings

### 1. WCAG 2.2 success criteria that matter for puzzle games

WCAG 2.2 became a W3C Recommendation on 5 October 2023. It was republished with errata on 12 December 2024, which is the current version (corrected in verification) [S1, S51, H]. 4.1.1 Parsing is removed [S1, H]. Criteria that apply to a board in an artifact page, paraphrased from [S1] (all H):

| SC (level) | Requirement | What it means for a puzzle board |
|---|---|---|
| 1.1.1 (A), 4.1.2 (A) | Text alternatives; name, role, value | Each cell's `aria-label` carries its value; givens `aria-readonly`, errors `aria-invalid`, mode toggles `aria-pressed`. |
| 1.3.1 (A), 1.3.3 (A) | Structure is programmatic; not shape, location or sound only | Rows, givens, errors and regions are exposed, not only drawn. Rules never say just "the green cells". |
| 1.4.1 (A) | Colour is not the only means | Every coloured state also gets a glyph, pattern, border style or text [S9]. |
| 1.4.3 (AA), 1.4.11 (AA) | Text 4.5:1 (large 3:1); UI states and graphics 3:1 | Cell numbers, clue text, grid lines, focus ring, shaded vs empty, error borders [S8]. |
| 1.4.4 (AA), 1.4.12 (AA) | 200% text; text-spacing overrides lose nothing | Cell fonts scale with the board; nothing clips. |
| 1.4.10 (AA) | Reflow at 320 CSS px | Note 2 lists **games** as needing 2D layout, so the board may scroll in 2D, but the page around it must reflow. |
| 2.1.1 (A), 2.1.2 (A) | All by keyboard, no trap | Every move, mark, undo and setting. Tab leaves the board. |
| 2.1.4 (A) | Letter shortcuts: off, remap, or active only on focus | Board letter keys work only while the grid has focus [S6]. |
| 2.2.1 (A) | Timers: turn off, adjust ≥10×, or extend (20 s, ≥10 times); real-time, essential and 20-hour exceptions | Timers are off by default; a speed mode is never the only mode [S5]. |
| 2.2.2 (A), 2.3.1 (A), 2.3.3 (AAA) | Pause moving content; ≤3 flashes/s; motion from interaction can be disabled | Ambient animation, win effects, pops and shakes [S10]. |
| 2.4.3, 2.4.7, 2.4.11 (AA, new), 2.4.13 (AAA, new) | Focus order, visible, not obscured; indicator ≥2 px perimeter with 3:1 change | One Tab stop per board and a 3 px ring. Sticky pads must not cover the focused cell. 2.4.13 Note 2 names "focusable cells in a grid". |
| 2.5.1 (A), 2.5.7 (AA, new) | Path or multipoint gestures and dragging have single-pointer alternatives | Tap-tap or tap-then-button for every drag or swipe (section 8). |
| 2.5.2 (A) | No down-event execution, or up-event with abort/undo | Commit on pointer-up; Escape cancels; undo exists [S7]. |
| 2.5.3 (A) | Visible label is in the name | Voice-control users can say "Check". |
| 2.5.8 (AA, new), 2.5.5 (AAA) | Targets 24 px (or spaced); 44 px | The platform's 44 px rule meets AAA; the 24 px spacing test uses a 24 px circle per target [S3]. |
| 3.2.1, 3.2.2 (A) | No context change on focus or input | Moving over a cell never commits a move. |
| 3.3.1 (A) | Errors identified in text | "wrong" in the name, not only a red tint. |
| 3.3.8 (AA, new) | No cognitive test in **authentication** | Login only; it does not cover the puzzle itself. |
| 4.1.3 (AA) | Status messages reach AT without focus | Results, "Edge of board" and "Solved" go through live regions (ARIA22 role=status, ARIA19 role=alert, ARIA23 role=log) [S4]. |

Understanding-doc details that change designs:
- **2.5.7 needs a pointer alternative, not just keys.** Keyboard equivalence "does not automatically meet this success criterion" [S2, H]. Its example is a quiz where users "click/tap on one item in the first column, then click/tap on an item in the second column, and the connecting line" is drawn. That is a tap-tap model for path and link puzzles [S2, H].
- **2.5.2 treats keypad emulation as essential.** "Functions that emulate a keyboard or numeric keypad key press are considered essential" [S1, H], so number-pad buttons may act on pointer-down.
- **4.1.3:** using `role="alert"` or `aria-live="assertive"` on content that is not important and time-sensitive is a listed failure. It is listed as a "(future link)", so no technique page exists yet [S4, H]. Keep most feedback polite.

### 2. Game Accessibility Guidelines (and XAG / APX) applied to logic puzzles

The Game Accessibility Guidelines (GAG) are grouped into Motor, Cognitive, Vision, Hearing, Speech and General, at Basic, Intermediate and Advanced levels [S11, H]. Items that apply to a turn-based puzzle artifact (verbatim):

| GAG item (category, level) | Rule for @puzzle |
|---|---|
| "Ensure interactive elements / virtual controls are large and well spaced, particularly on small or touch screens" (Motor, Vision; Basic) | 44 px or larger cells and buttons, with gaps [M2]. |
| "Ensure that all areas of the user interface can be accessed using the same input method as the gameplay" (Motor, Basic) | Settings, help and new game work by keys and by taps. |
| "Allow controls to be remapped / reconfigured" (Motor, Basic) | Readout letters can be remapped or removed (`opts.keys`). |
| "Avoid / provide alternatives to requiring buttons to be held down"; "Ensure that multiple simultaneous actions (eg. click/drag or swipe) are not required…" (Motor, Intermediate) | No long-press (use a Mark-mode toggle); drag is only a shortcut. |
| "Include a cool-down period (post acceptance delay) of 0.5 seconds between inputs"; "Do not make precise timing essential to gameplay…" (Motor, Advanced; level not re-verified: the GAG site was unreachable during verification, and a search summary listed the cool-down item as Intermediate [snippet], so confidence is M) | No double-tap timing; no timers by default. |
| "Use simple clear language"; "Include interactive tutorials" (Cognitive, Basic) | A rules paragraph linked by `aria-describedby`, plus a guided first puzzle. |
| "Include a means of practicing without failure, such as a practice level or sandbox mode" (Cognitive, Intermediate) | No lives, no score loss; Check and hints are voluntary. |
| "Indicate / allow reminder of controls during gameplay" / "…of current objectives" (Cognitive, Intermediate) | `?` reads help; S reads progress. |
| "Ensure no essential information is conveyed by a fixed colour alone" (Vision, Basic); "…by sounds alone" (Hearing, Basic) | Sections 6 and 11. |
| "Ensure screenreader support for mobile devices"; "Provide an option to turn off / hide background movement" (Vision, Intermediate) | VoiceOver iOS and TalkBack in the test matrix; a motion toggle. |
| "Ensure that all settings are saved/remembered"; "Offer a wide choice of difficulty levels" (General, Basic) | Guarded storage; difficulty changeable any time. |

The Xbox Accessibility Guidelines (XAG) v3.2 add numbers [S33, H]. Narration states type, count and state ("Music Volume, slider, 52%"), front-loaded, re-reading timed state every 7–10 seconds (106). Offer "ideally four or more" difficulty presets, changeable at any time (108). Let players undo destructive actions, with no button-holds (115). Time limits can be turned off, extended up to ten times the default, or extended after a warning with at least 20 seconds to act (116). XAG 116 says "an actual gameplay mechanic (for example, a countdown timer of three minutes to finish a track in a racing game) isn't applicable", so it covers menu, idle and session limits, not puzzle clocks (corrected in verification). The 7–10 second re-reading in 106 is described as "acceptable", not required.

AbleGamers APX ("Undo Redo", "Second Channel", "Distinguish This From That", "Training Ground") [S34, H] and the COGA patterns ("Make it Easy to Undo", "Do Not Rely on Memory", "Avoid Data Loss and Timeouts") [S35, H] point the same way. With four bodies agreeing, undo, no timers and redundant feedback are non-negotiable for @puzzle (inference, M).

### 3. The board: ARIA grid pattern done the way screen-reader players need it

#### 3.1 Choosing the structure

- **APG.** In a grid "every cell contains a focusable element or is itself focusable", because screen readers "will typically be in their application reading mode" and hear only focusable content [S12, H]. Data grids do not wrap: wrapping "would be disorienting… especially for users of assistive technologies". Home/End go to row ends, Ctrl+Home/End to corners, PageUp/PageDown by an author-chosen number of rows [S12, H].
- **Grid or table.** Sarah Higley picks by primary purpose: an interactive board game is a fitting grid, while a "grid" whose column count changes with viewport width is a warning sign [S30, H]. MDN warns that gridcell roles "have poor support with assistive technologies" [S16, H].
- **Practice varies.** Lichess uses `<button>` squares with a plain or table layout setting [S23, H]. The bingo app puts `aria-pressed` buttons inside `<table role="grid">` [S28, H]. This component uses focusable `div` gridcells (APG's text-per-cell design) [S12, H].

**Decision (M):** use focusable gridcells with complete names. If the VoiceOver iOS or TalkBack passes show problems, switch to a button inside each cell before shipping (Open question 1).

#### 3.2 Roving tabindex, not aria-activedescendant, for DOM boards

The current cell has `tabindex=0` and the rest `-1`. Arrow keys move the 0 and call `focus()`, and "the user agent will scroll the newly focused element into view"; clicks must update the same state [S13, H]. `aria-activedescendant` is for canvas or SVG boards (`html5-puzzle-engineering.md` §3.4). The component also listens for `focusin`, so focus arriving by click, screen-reader cursor or script moves the tab stop. The harness caught this bug: a click on a `tabindex=-1` cell had left the roving stop behind [M2, H].

#### 3.3 Cell names: value first, coordinates configurable

Guy Barker's player-tested Sudoku gave each square a name, a help text with group, row and column, and a remaining-blank count. TalkBack spoke row and column itself and VoiceOver did not, so he moved them into the hint [S24, H]. Players then asked for [S25, H]:
- a short braille-friendly empty name (a letter, say, rather than "No number shown")
- no Left/Right wrapping
- "Edge of board" feedback
- jump to next empty
- "what is missing" readouts per row, column and group

Lichess has a "position style" setting: before, after or none [S23, H]. The component builds "value, position" with the same three options and two styles ("row 3, column 5" or "E3"). Measured names [M2, H]:

```
gridcell "1, given, row 1, column 1"   focusable=true readonly=true
gridcell "blank, row 1, column 2"      focusable=true readonly=false
(position before, A1 style)            "A1, 1, given"
```

Givens use `aria-readonly`, errors `aria-invalid` plus "wrong", and `aria-selected` is omitted because there is no selection model [S12, H]. MDN advises against `aria-roledescription` [S46, H].

#### 3.4 Feedback through live regions

1. **Start empty.** Create the region empty and "allow time for it to be exposed" [S14, H]. Injecting a region with its text is least reliable, so keep regions few [S31, H]. The component makes one polite and one assertive `div` (`aria-atomic`, visually hidden, never `display:none`) per document. MDN adds that "the most reliable way… is to include them in the initial markup" [S14, H]. The component creates them by script at start-up, and the first message comes only after a player action, which meets MDN's "defer the update" advice. Putting them in the template's HTML would be stricter (M).
2. **Polite by default;** assertive only for important, time-sensitive messages [S15, S4, H].
3. **Not both `role="alert"` and `aria-live`:** together they double-speak on iOS VoiceOver [S14, H]. Lichess's `liveText()` keeps them apart. On Mac it renders `role="alert"` on a node keyed by the message time, so each message gets a new alert element. Elsewhere it uses `aria-live` (assertive for the notify line) with `aria-atomic="true"` [S23, H].
4. **Make repeats audible.** Lichess's `Notify.set()` appends `'\u00A0'` (a no-break space) when a message equals the previous one [S23, H; re-read in verification]. The component does the same, verified for a second "Edge of board" [M2, H].
5. **Mirror messages** in a visible, `aria-hidden` status line.

```js
// accessibility.grid.js: the announcer (abridged)
say(msg, priority) {
  if (!msg) return;
  const el = priority === 'assertive' ? assertive : polite;
  // Same text twice is not a DOM change; append a no-break space so it is spoken again (Lichess nvui).
  el.textContent = el.textContent === msg ? msg + '\u00a0' : msg;
  if (mirror) mirror.textContent = msg;
}
```

#### 3.5 `ariaNotify()` in artifact frames

- **What it is.** `Element.ariaNotify(text, {priority})` speaks a string without a live region; priority is "normal" or "high". Live-region updates take precedence, and usually only the latest announcement is spoken [S17, H]. Calls on nodes left out of the accessibility tree (MDN names `<html>` and `<body>`) are dropped [S17, S49, H], so call it on the board or on `document`. It has been Baseline "newly available" since 2026-09-14 (Chrome 141, Firefox 150, Safari 27) [S19, H; re-checked in web-features 3.49.0 data].
- **The permission question.** Where a permissions policy blocks it, announcements "silently fail" [S17, H]. MDN says "The default allowlist for aria-notify is self" [S18, H]. The WAI-ARIA editor's draft says otherwise: the feature "has a default allowlist of `*`". Its Security Considerations explain that this "relaxes the Permission Policy default because requiring embedders to opt in for each frame would leave announcements coming from third-party content inaccessible by default". Embedders can opt out with `allow="aria-notify 'none'"` [S49, H]. MDN is out of date on this point (corrected in verification).
- **Measured:**
  - Chromium declares `permissions_policy_name: "aria-notify", feature_default: "EnableForAll"` [S20, H].
  - In Chrome 158, a cross-origin iframe without `allow` reported `allowsFeature('aria-notify') === true`; only `allow="aria-notify 'none'"` disabled it. `camera` and `fullscreen` (default `self`) were false in the same frame, so it really was cross-origin [M5, H; reproduced in verification].
  - In the emulated artifact frame (`allow="fullscreen; clipboard-write; gamepad; xr-spatial-tracking; screen-wake-lock; autoplay"`), `ariaNotify` was allowed and did not throw [M4, H]. The emulator's shell builds this list conditionally. `fullscreen` and `xr-spatial-tracking` are dropped in some modes, translator features are added when enabled, and some modes set only `gamepad 'none'` [M6, M]. None of these variants mentions `aria-notify`, so under the spec default it stays allowed.
  - Browser-compat-data lists the `aria-notify` policy for Chromium only. Firefox and Safari implement the method without the policy [S53, H], so a frame there has no policy to block it (inference, M).

**Recommendation (M):** live regions stay the only required path, as in every cited game. Trial `ariaNotify` behind a flag with real screen readers, and never send one message through both channels.

#### 3.6 Screen-reader modes and letter keys

NVDA switches to focus mode automatically when you Tab to or click a control that needs it, and Escape returns to browse mode [S21, H]. Grids are such controls because APG expects application mode inside them [S12, H]. In focus mode letters reach the page, so R/C/G/S/N/? work; in browse mode they are NVDA's quick-navigation keys. WCAG 2.1.4 allows letter shortcuts that are "only active when that component has focus" [S1, H]. The component handles keys only on gridcells, lets Tab, Escape and unhandled keys through, and calls `preventDefault` only for keys it uses. Verified: Space does not scroll, Tab leaves, Shift+Tab returns to the last cell [M2, H]. Tatham's collection lets players "turn off the one-key shortcuts", keeping the Ctrl versions [S45, H].

### 4. Screen-reader-playable logic puzzles that exist, and how they work

Patterns only; @puzzle must not clone their content, names or look.

- **Lichess blind mode ("nvui"), web chess** [S23, H, source code]. Squares are buttons with `rank` and `file` attributes. Arrows move focus and call `borderSound()` at the edge. Typed commands (`scan`, `p`, `s`, `b`) read pieces and squares. One notify element uses the no-break-space repeat. Settings (move, piece and prefix style; position before/after/none; board plain/table) are persisted `<select>`s.
- **Grid Games Sudoku by Guy Barker** (.NET MAUI; Windows, Android, iOS) [S24, S25, S26, H]. He found two Microsoft Store Sudoku apps completely inaccessible. Blind players then shaped his app (§3.3): Alt+R/C/G readouts, Alt+digit presence checks, edge-response choice, braille-friendly names. His conclusion: "an app that's technically accessible is not always one that people would want to use. Efficiency for all players must be a key consideration" [S25, H].
- **APH Crossword, web** (AFB review) [S27, H]. Players use focus or forms mode. Tab cycles Across clues, grid and Down clues, and Enter on a clue jumps to its first square. Blocked squares read "black space"; a click sounds at the edge and a beep marks a finished answer. Alt+Shift+W/L/P check the word, letter or puzzle. Some JAWS users reported lag.
- **Accessible bingo (24a11y)** [S28, H]. A `<table role="grid">` with `aria-pressed` toggle buttons in the cells and a roving tabindex. The free centre cell is `aria-disabled="true"` but stays focusable, so navigation stays regular. Four visual states (focused or not, selected or not) are each designed.
- **Number-place tutorial (LogRocket)** [S29, M; tutorial]. 16 `<input type="number">` cells in labelled squares, read-only givens, Wong-palette states. Every cell is a Tab stop: fine at 16 cells, bad at 81.
- **Wordle Global** [S32, M]. A third-party clone ("Wordle" is The New York Times's; treat as a trademark, M). Pattern only: tiles announce letter and state, guesses go to a live region, reduced motion stops flips, a colour-blind mode swaps green/yellow for blue/orange, and the site admits its tile text fails 4.5:1.
- **Simon Tatham's Portable Puzzle Collection** (open source) [S45, H]. The puzzles I read (Solo, Pattern) document keyboard play ("use the cursor keys to move the mark around the grid"; Enter and Space act; digits type). In its nonogram, "moving the cursor while holding Control will colour the moved-over squares black". Undo reaches "back to the start of the session", and Solve sits on the undo chain. No screen-reader claim was found, so it is cited for keyboard conventions only.
- **Native audio games** [S47, S48, L, snippet]: iOS "SudokuBlind" and Sudo-San (2003); internals unchecked.

**Common traits (M, synthesis):**
1. One Tab stop per board.
2. Arrows that stop at the edge, with edge feedback.
3. Readout commands instead of cell-by-cell traversal.
4. Every action's result is spoken.
5. Player-chosen verbosity.
6. Persistent settings.

### 5. Keyboard-only play

Default keymap of `accessibility.grid.js`. Each part was tested in the harness unless marked [M1, M2, H]:

| Key | Action |
|---|---|
| Arrows | Move one cell. At an edge, nothing moves and the edge cue plays (speech, sound, both, or none) |
| Home / End; Ctrl+Home / Ctrl+End | Row start/end; first/last cell |
| PageUp / PageDown | Move `pageRows` rows (APG optional) [M1 only] |
| Enter or Space | Primary action (toggle shade, cycle a value, or select) |
| Shift+Enter or Shift+Space | Secondary action (mark or dot) |
| Digits or letters in `values` | Enter a value |
| Delete / Backspace | Clear |
| Ctrl/Cmd+Z; Ctrl/Cmd+Shift+Z or Ctrl+Y | Undo; redo |
| Shift+Arrow (if `shiftPaint`) | Move and paint, like APG's Shift+Arrow "extend selection" and Tatham's Ctrl+Arrow paint |
| R, C, G | Read row, column, region (e.g. "Row 1: 1, 2, blank, 4"; "Box: blank, 4, 1, blank. Missing: 2, 3") |
| S | Progress ("9 empty cells left") |
| N / Shift+N | Next / previous empty cell, in reading order |
| ? | Spoken help |
| Tab / Shift+Tab, Escape | Never captured. Escape is captured only to cancel an active drag stroke |

**Conflicts avoided:** APG warns against reusing modifier+Tab/Enter/Space/Escape, Meta combinations and Ctrl+Option on macOS [S13, H]. The component also ignores all Alt combinations (Alt+Left/Right are browser Back/Forward) and Ctrl+Arrow (desktop switching on macOS) (common knowledge, M). So Barker's native Alt+R/C/G become plain R/C/G, scoped to the grid. All key handling goes through the pure, self-tested `keyIntent()`:

```js
// accessibility.grid.js: keyIntent() (abridged)
if (e.altKey) return null;                    // browser history, AT and OS commands
if (ARROWS[k]) { if (mod) return null;        // Ctrl+Arrow belongs to the OS
  return { type: 'move', dr: ARROWS[k][0], dc: ARROWS[k][1], paint: !!(e.shiftKey && opt.shiftPaint) }; }
if (k === 'Home') return { type: 'jump', to: mod ? 'first' : 'rowStart' };
if (mod && (k === 'z' || k === 'Z')) return { type: 'command', name: e.shiftKey ? 'redo' : 'undo' };
if (mod) return null;                         // every other Ctrl/Cmd shortcut belongs to the browser
if (k === 'Enter' || k === ' ') return { type: 'action', name: e.shiftKey ? 'secondary' : 'primary' };
if (k.length !== 1) return null;              // Tab, Escape, F-keys: never handled, so no trap
```

### 6. Colour-vision deficiency: redundant encoding and safe palettes

**Prevalence:** "About 1 in 12 men" (NEI) [S40, H]; "one in twelve Caucasian (8%), one in 20 Asian (5%), and one in 25 African (4%) males" (Okabe & Ito) [S41, H]; up to 8% of men and 0.5% of women of Northern European ancestry (Wong) [S42, H].

**Rules:** WCAG 1.4.1 [S1]; GAG "fixed colour alone" [S11]; XAG 103 "Color alone should never be used", adding that simulators do not replace player testing [S33, H]. Okabe & Ito: show differences in both colour and shape, label directly, and prefer vermilion and bluish green to red and green [S41, H].

**Measured separations** (minimum pairwise OKLab ΔE; Viénot protan/deutan simulation, no tritan; the sister report treats 0.02 as one just-noticeable difference) [M3, H]:

| Set | Normal | Protan | Deutan |
|---|---|---|---|
| Green #4caf50 vs red #f44336 | 0.322 | 0.194 | **0.041** |
| Typical 4-colour set (green, red, yellow #ffeb3b, blue #2196f3) | 0.263 | 0.194 | **0.041** |
| Okabe–Ito, 7 colours (no black) | 0.156 | 0.090 (blue vs reddish purple) | 0.079 (bluish green vs reddish purple) |
| Okabe–Ito: vermilion #D55E00, blue #0072B2, yellow #F0E442, bluish green #009E73 | 0.187 | 0.139 | 0.112 |
| Okabe–Ito: orange #E69F00 vs blue #0072B2 | 0.362 | 0.301 | 0.367 |

Okabe–Ito hex values, from R's `grDevices` source: #000000, #E69F00, #56B4E9, #009E73, #F0E442, #0072B2, #D55E00, #CC79A7, plus gray #999999 [S43, H].

**As text** [M3, H]:
- On #ffffff: #0072B2 5.19, #D55E00 3.87, #009E73 3.42, #CC79A7 3.06, #56B4E9 2.31, #E69F00 2.25, #F0E442 1.32.
- On #1c1c22: #F0E442 12.82, #E69F00 7.53, #56B4E9 7.35, #CC79A7 5.54, #009E73 4.96, #D55E00 4.38, #0072B2 3.27.

So use them as fills under outlined, high-contrast glyphs. XAG 102 shows outlined icons that work on light and dark [S33, H].

**Encoding recipe (M):**
1. Every categorical colour also has a symbol: a letter, digit, shape, or a CSS gradient or SVG pattern.
2. Errors get a dashed 3 px border, a "!" and "wrong" in the name (the component's `.is-bad`).
3. Givens get weight 800 plus "given". The tint is only extra: given vs empty is 1.22:1 [M3].
4. Use 4–5 hues per board at most, plus a symbol toggle that defaults to on.
5. Offer an alternative palette setting and forced colours (section 7).

### 7. Low vision: zoom, contrast, large cells, forced colours

- **Zoom.** Never ship `user-scalable=no`; axe's `meta-viewport` rule flagged it on the seeded page [M2, H]. Drag boards use `touch-action: pinch-zoom`, so one-finger drags reach the page and pinch still zooms (Chrome 56, Safari 13, Firefox 85) [S39, H]. `none` would block zoom; other boards use `manipulation`.
- **Reflow and size.** WCAG 1.4.10 lets the board scroll in 2D but not the page [S1, H]. Measured on the 4×4 demo [M2, H]: no horizontal page scroll at 320, 360 or 1240 px; cells 55.2, 63.2 and 64 px (the cap); buttons at least 44 px; nothing clipped under 1.4.12 text spacing. Width is `min(100%, cols × 64px + gaps)` and the font `calc(52cqi / var(--cols))`. At 44 px a 360 px phone fits about 7 columns (`html5-puzzle-engineering.md`), so larger boards need a zoomable viewport, not smaller cells.
- **Contrast of the theme tokens** [M3, H]:

| Pair | Light | Dark | Needed |
|---|---|---|---|
| Text on cell / on given | 17.17 / 14.08 | 15.17 / 12.02 | 4.5 |
| Text on shaded cell; shaded vs empty | 17.17; 17.17 | 15.44; 14.01 | 4.5; 3 |
| Grid line vs cell / vs given | 5.04 / 4.13 | 6.09 / 4.83 | 3 |
| Error colour vs cell | 6.54 | 7.43 | 3 (plus non-colour cue) |
| Focus ring vs empty / shaded cell | 6.39 / **2.69** | 8.05 / **1.74** | 3 (halo carries the shaded case) |
| Focus halo vs shaded cell | 17.17 | 15.44 | 3 |
| Drag preview vs cell | 3.76 | 3.83 | 3 |
| Error mark ("!") on a wrong **shaded** cell | 2.63 → **17.17** | 1.89 → **15.44** | 3 |

  The last row was found in verification. On a shaded cell the error mark had used the error colour, which failed 3:1. The component now draws it in the on-fill colour, while the dashed error border keeps the error colour (6.54 / 7.43 against the page background). Values were recomputed independently, and a harness check was added [M2, M3, H].

  Focus is a 3 px outline at −5 px over a 5 px inset halo in the background colour. On shaded cells the halo, not the ring, provides the contrast change. The first preview colours (#9db7ea, #3d5a99) gave only 2.02 and 2.52, so they became #5f82d0 and #5577bb, which meet 3:1 against empty and shaded cells [M3, H].
- **Forced colours** (Windows contrast themes). Author colours are replaced and `box-shadow` is not drawn, so focus must use `outline`. Meaningful fills need `forced-color-adjust: none` plus system colours (`CanvasText`, `Canvas`, `Highlight`) [S37, H]. Support: `forced-colors` from Chrome 89, Safari 16 and Firefox 89; `prefers-contrast` from Chrome 96, Safari 14.1 and Firefox 101 [S38, H]. Measured [M2, H]: the ring is `solid 3px` `Highlight`, box-shadow is `none`, and shaded cells are `CanvasText` rather than flattened to `Canvas`. Because box-shadow is dropped, the selected-cell marker (an inset box-shadow shown while focus is on a pad button) disappeared in forced colours. The component now adds a `2px dashed Highlight` outline there (fixed in verification; harness check added) [M2, H].

### 8. Motor: no time pressure, no drag-only actions, large targets

- **Tap first, drag second.** Every action is a tap, or a tap then a pad button. Dragging previews during the stroke and commits on pointer-up as one undo step. Escape or `pointercancel` abandons it and announces "Stroke cancelled". This satisfies 2.5.2 and 2.5.7 [S1, S2, H]. Measured: no commit mid-stroke, 4 cells on pointer-up, one Ctrl+Z undoes the stroke, Escape cancels [M2, H].
- **No hidden gestures.** Right-click is only a shortcut. A visible "Mark mode" toggle (`aria-pressed`) makes taps place marks, so there is no long-press or second mouse button (GAG) [S11, H; M2, H].
- **Pointer-capture pitfall found here** [M2, H]. With `setPointerCapture` on the board, the click after a tap is retargeted to the board, not the cell. The Pointer Events spec requires this: if the `pointerup` was captured, the click "is dispatched to the capturing target" [S52, H]. Verification reproduced it in Chrome 158 for mouse input (`down:b`, `up:board`, `click:board`). With Playwright's emulated touch tap, the click still reached the cell [probe, H for emulation only]. Real touch devices are untested. The component remembers the tapped cell (`tapCell`) and swallows the click after a real stroke with a `setTimeout(0)` flag; `closest(...) || tapCell` covers both targets. Without this, mouse taps on drag boards did nothing.

```js
// accessibility.grid.js: stroke end (abridged)
function onUp(e) {
  if (!stroke || e.pointerId !== stroke.id) return;
  const s = stroke; stroke = null; clearPreview(s);
  if (s.cancelled) return swallowNextClick();
  if (s.list.length < 2) { tapCell = s.list[0]; setTimeout(() => { tapCell = null; }, 0); return; } // a tap
  swallowNextClick();                                    // the click that follows a real stroke
  const msg = opts.onStroke && opts.onStroke(s.list.map((el) => ({ r: +el.dataset.r, c: +el.dataset.c })), 'paint');
  refresh(); if (msg) say.say(msg, 'polite');
}
```

- **Targets and time.** Cells and controls are 44 px or more, above 2.5.8's 24 px and meeting AAA 2.5.5 [S1, H; M2, H]. No timers, input-speed demands or double-taps [S11, S33, S1, H].
- **Switch and voice (M, untested).** iOS Switch Control and Android Switch Access scan on-screen items, so tap-reachable cells and pads matter as much as keys. Visible button text equals the accessible name (2.5.3) [S1, H]. Whether voice "tap" commands can reach a gridcell named "blank, row 2, column 3" is an open question.

### 9. Cognitive: clear rules, undo, no penalties

- **Rules.** A one-paragraph rule statement next to the board, linked by `aria-describedby`, plus one "how to play" line per input method. GAG asks for interactive tutorials, clear language and reminders of controls and objectives [S11, H]; `?` and S provide the reminders.
- **Undo everything.** Unlimited undo and redo, with restart and "show solution" on the same chain, as in Tatham's collection [S45, H]. See also COGA [S35], XAG 115 [S33] and APX "Undo Redo" [S34] (H).
- **No penalties.** No lives, no score loss for checking, and error highlighting only on request (M; GAG "practicing without failure" [S11, H]). The demo's Check reports a count and marks cells with a dashed border and "wrong" [M2, H].
- **Memory.** COGA "Do Not Rely on Memory" [S35, H]: show pencil marks. R, C and G answer "what is missing here?", as blind players asked [S25, H].
- **Difficulty and persistence.** Four or more presets, changeable mid-game (XAG 108) [S33, H]. Settings and progress go through a `try/catch` storage wrapper with an in-memory fallback. In the emulated frame it worked [M4, H]. The demo's wrapper first had no real in-memory store; verification added a `Map` fallback and tested it with `localStorage` throwing (fixed in verification). The emulator shell sets the frame's `sandbox` with or without `allow-same-origin` depending on mode [M6], so storage may be missing in production.

### 10. Reduced motion

- **Who and what.** Vestibular disorders affect "as many as 69 million people in the United States". Triggers are scaling, spinning, multi-speed parallax, 2.5D plane motion and peripheral horizontal motion; direct manipulation such as pinch-zoom is fine [S36, H].
- **Support.** `prefers-reduced-motion` works from Chrome 74, Safari 10.1 and Firefox 63 [S38, H]; listen with `matchMedia(...).addEventListener('change', …)` [S36, H].
- **Policy (M).** Under reduced motion, drop pops, shakes, slides, flips and confetti but keep instant state changes and short fades. Add an in-app toggle as well (GAG [S11]). WCAG 2.3.3 (AAA) covers this, and 2.3.1's three-flash limit binds win effects [S1, H].
- **Measured:** cell transitions compute to `0s` under emulated reduced motion [M2, H].

### 11. Captions and visual equivalents for sounds

- **Every sound has a text and visual twin:** the live region plus visible status line ("Edge of board", "3 placed", "Solved."), and a ring, border or mark. GAG: "Ensure no essential information is conveyed by sounds alone"; "Provide captions or visuals for significant background sounds"; separate volume controls; distinct sounds per event [S11, H].
- **Sound is never the only channel.** Braille users miss sounds, so Barker's players asked for none, sound, speech or both [S25, H]; `edgeFeedback` implements this. The demo's sound-only option fired the cue without speech [M2, H].
- **Audio starts only from a gesture** (platform rule). The demo creates its `AudioContext` inside the key or click handler of the first cue. If creating audio throws, it falls back to speech. Before verification it failed silently, so a "sound only" player got no edge cue at all; this was fixed and tested with `AudioContext` stubbed to throw. A context that stays `suspended` does not throw and is still silent (M).
- **`tts` is not a screen reader.** Gallery visitors get `null` for `tts` and `dictation` [S50, H] (also `../platform/capabilities-and-rules.md`). Platform speech can at most read clues aloud for sighted players in the owner's organization.

### 12. The component in practice

Usage, inlined in a `<script>` before the game script. This is a sketch: `v`, `given`, `wrong`, `apply`, `undo`, `redo`, `left` and `boxSummary` are the game's own functions. `accessibility.demo.html` is the runnable, tested version.

```js
const board = A11yGrid.create(document.getElementById('host'), {
  rows: 9, cols: 9, label: 'Number grid, 9 by 9', describedBy: 'rules',
  values: ['1','2','3','4','5','6','7','8','9'], tapAction: 'select', statusEl: document.getElementById('status'),
  cell: (r, c) => ({ text: v(r,c) || '', spoken: (v(r,c) || 'blank') + (given(r,c) ? ', given' : ''),
                     short: v(r,c) || 'blank', given: given(r,c), bad: wrong(r,c), empty: !v(r,c) }),
  onAction: (r, c, name, value) => apply(r, c, name, value),   // returns the message to announce
  commands: { undo, redo, status: () => left() + ' empty cells left', readRegion: (r, c) => boxSummary(r, c) },
});
padButton.onclick = () => board.act('value', '5');            // on-screen pad acts on the current cell
```

The controller is `{el, refresh, cursor, focus, moveTo, act, command, announce, setOption, destroy}`. Options cover drag-paint (`dragPaint`, `onStroke`), `shiftPaint`, `secondaryOnRightClick`, `edgeFeedback`/`onCue`, `coords`/`coordStyle` and `keys`. The CSS uses `--a11y-*` tokens for light, dark (`data-theme`) and unset (`prefers-color-scheme`), with reduced-motion and forced-colors blocks. Re-run:

```sh
node accessibility.grid.js                                   # [M1] pure-logic self-test
NODE_PATH=<playwright> AXE=<path>/axe.min.js node accessibility.check.js > accessibility.check.result.json   # [M2]
```

### 13. Testing checklist

**A. Automated (every build).**
1. Node self-test of the pure helpers [M1].
2. axe-core run twice: once with defaults, and once with `runOnly: {type:'tag', values:['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa','best-practice']}`. The WCAG 2.2 `target-size` rule is "disabled by default" [S44, H]; it ran only in the tag pass [M2, H]. Run light and dark at 360 and 1240 px, and treat `incomplete` results as manual tasks [S44, H].
3. Know what axe misses [M2, H]. On the seeded broken board it reported `aria-required-parent`, `button-name`, `html-has-lang`, `landmark-one-main`, `meta-viewport`, `page-has-heading-one` and `region`, and put 2.32:1 text under `incomplete`. It missed:
   - mouse-only `div` cells
   - green/red colour-only state
   - `outline:none`
   - a `span` "button" with `tabindex` and `onclick`
   - a `display:none` live region
   - 16 px cells (plain `div`s are not treated as targets)
4. Scripted Playwright checks (`accessibility.check.js`): keys, announcements, readouts, undo, pointer strokes, Mark mode, reflow, 44 px, text spacing, reduced motion, forced colours, settings, page errors, and an accessibility-tree snapshot.
5. The same probes inside the artifact viewer emulator [M4].

**B. Manual screen-reader passes (before any gallery release).**

WebAIM's Screen Reader User Survey #10 sets the matrix [S22, H; re-read in verification]. It ran December 2023 to January 2024, with 1,539 valid responses, and its sample "was not controlled".
- Primary desktop screen reader: JAWS 40.5%, NVDA 37.7%, VoiceOver 9.7%.
- Commonly used: NVDA 65.6%, JAWS 60.5%, VoiceOver 43.9%, Narrator 37.3%.
- Top pairs: JAWS+Chrome 24.7%, NVDA+Chrome 21.3%.
- 91.3% also use a mobile screen reader. Among mobile screen readers in common use, VoiceOver is 70.6% and TalkBack 34.7%.
- 38% use braille output. This share counts respondents with disabilities only; 54.2% of VoiceOver users use braille.

Passes: NVDA+Chrome, NVDA+Firefox, JAWS+Chrome, VoiceOver on macOS and iOS Safari, TalkBack+Chrome. Optional: Narrator+Edge and a braille display.

Per pass, tick each:
1. Board name and rules are read on Tab-in.
2. Focus mode starts by itself; arrows speak the value first; the edge message repeats.
3. Values are confirmed exactly once; given-cell refusals are heard.
4. R, C, G and S work without triggering quick-navigation; Check and undo are heard without moving focus.
5. Tab leaves and Shift+Tab returns to the last cell.
6. On touch: swipe, double-tap and pad all work with no drag needed.
7. Braille names are short; the win is announced once.

Log double speech, silence and lag (AFB's JAWS users reported lag [S27, H]).

**C. Other manual checks.**
- Zoom to 200% and 400%; pinch-zoom on a phone.
- Forced colours (Windows contrast themes) in dark and light; OS reduced motion and the in-app toggle.
- Greyscale, plus protan and deutan simulation (re-run [M3]). Simulation is not player testing (XAG 103 [S33, H]).
- Keyboard only with visible focus throughout; switch scanning; voice control.
- Plain-language review of the rules; muted sound loses nothing.

---

## Implications for @puzzle

**For the `puzzle-artifact` skill (rules for every template):**

1. **Board.** Use `accessibility.grid.js` (inlined), or the same contract on canvas or SVG boards: one Tab stop, APG keys without wrapping, value-first names with a position-style setting, `aria-readonly` givens, `aria-invalid` plus "wrong" for errors, and visible rules linked by `aria-describedby`.
2. **Feedback.** One start-up announcer with the no-break-space repeat, mirrored in a visible status line. No `alert()`. Do not rely on `ariaNotify`: the permission is not the blocker [S49], but how screen readers voice it is untested.
3. **Readouts.** Grid genres get row, column, region, progress and next-empty readouts; non-grid puzzles need neighbourhood, progress and move-list commands, Lichess-style.
4. **Pointer.** Tap is always enough. Drag is a shortcut that commits on pointer-up, cancels with Escape and undoes as one step. Use a visible mode toggle instead of long-press or right-click.
5. **Size and zoom.** Cells of 44 px or more, so about 7 columns on a 360 px phone. Bigger boards get a zoomable region. Never set `user-scalable=no`; use `pinch-zoom` on drag boards.
6. **Colour.** Every colour gets a glyph, pattern or border. Lint palettes with [M3]: text 4.5:1, UI 3:1, and pairwise ΔEOK above about 0.05 under protan and deutan (a heuristic of about 2.5 just-noticeable differences, M). Forced-colors CSS is mandatory. The component's tokens are a measured start.
7. **Time and failure.** No timers by default; any timed mode can be turned off or extended ×10. No lives. Unlimited undo and redo, with "show solution" on the undo chain. Check is voluntary and non-punitive. Difficulty changes at any time.
8. **Motion and sound.** Reduced motion plus a toggle; no flashing. Sounds are optional, gesture-started, and always twinned with text and visuals.
9. **Settings.** Position style, edge feedback, motion, palette/symbols and error marking, persisted via a `try/catch` storage wrapper.
10. **Release gate.** CI runs the [M1]/[M2] harness (axe with explicit WCAG 2.2 tags, keyboard script, sizes, forced colours, motion) plus an emulator check. A gallery release also needs at least the NVDA+Chrome, VoiceOver iOS and TalkBack passes (13B).
11. **Names.** Use generic names: "number place" or "Latin-square puzzle", "nonogram", "word grid". Flag as trademarks: "Wordle" (The New York Times; not verified here, M), "Sudoku" (reportedly Nikoli's in Japan; L) and "Picross" (Nintendo; L). Copy no cited game's layout, names or puzzles.

**Shared library:** ship `accessibility.grid.js` as the board base and its exported `getAnnouncer(document)` for non-grid games; move the contrast and CVD checks into the template linter.

---

## Open questions

1. **Do focusable `div` gridcells work well in VoiceOver iOS and TalkBack?** MDN warns of weak support [S16]; button-in-cell (bingo) or button boards (Lichess) may be safer. Needs the 13B passes.
2. **`aria-notify` in practice.** The default is settled: the spec says `*` [S49], Chromium agrees and Chrome 158 behaved that way [S20, M5], and MDN's `self` is stale. Still open: how NVDA, JAWS, VoiceOver and TalkBack voice `ariaNotify()` next to live regions, and whether the production viewer ever sets `aria-notify 'none'`.
3. **Does the production viewer match the emulator?** The emulated artifact iframe is named "User-generated artifact content" (by `aria-label` in Chromium, by `title` in Safari, not at all in Chrome on Android) and allows storage in the tested mode [M4, M6]. Neither has been confirmed in the live gallery.
4. **Do R/C/G/S/N collide with VoiceOver Quick Nav or JAWS virtual-cursor keys** before focus mode starts? The fallback is a commands menu.
5. **Voice control:** can Voice Control, Voice Access or Dragon users target a named gridcell, or do boards need a typed-coordinate command like Lichess's?
6. **Braille:** which short empty-cell token works best per screen reader [S25]? It should become a setting.
7. **Paul Tol's palettes:** personal.sron.nl returned 502, so palette advice rests on Okabe–Ito alone.
8. **Large boards at 360 px** (e.g. 15×15): pinch-zoom, an in-app zoom, or a lens around the cursor? Needs low-vision player testing.
9. **Timed modes:** could any template's time limit count as "essential" under 2.2.1? Assumed no.

---

## Sources

- [S1] WCAG 2.2, W3C Recommendation 12 Dec 2024 — https://www.w3.org/TR/WCAG22/ — criterion wording; 4.1.1 removed; notes on games, grid focus and keypad emulation — read: full
- [S2] Understanding 2.5.7 Dragging Movements — https://www.w3.org/WAI/WCAG22/Understanding/dragging-movements.html — keyboard is not enough; tap-tap examples — read: full
- [S3] Understanding 2.5.8 Target Size (Minimum) — https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html — spacing circle — read: full
- [S4] Understanding 4.1.3 Status Messages — https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html — ARIA22/19/23; assertive misuse — read: full
- [S5] Understanding 2.2.1 Timing Adjustable — https://www.w3.org/WAI/WCAG22/Understanding/timing-adjustable.html — timer options — read: full
- [S6] Understanding 2.1.4 Character Key Shortcuts — https://www.w3.org/WAI/WCAG22/Understanding/character-key-shortcuts.html — focus-scoped keys — read: full
- [S7] Understanding 2.5.2 Pointer Cancellation — https://www.w3.org/WAI/WCAG22/Understanding/pointer-cancellation.html — up-event, abort — read: full
- [S8] Understanding 1.4.11 Non-text Contrast — https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html — 3:1 states and focus — read: full
- [S9] Understanding 1.4.1 Use of Color — https://www.w3.org/WAI/WCAG22/Understanding/use-of-color.html — colour as sole cue — read: full
- [S10] Understanding 2.3.3 Animation from Interactions — https://www.w3.org/WAI/WCAG22/Understanding/animation-from-interactions.html — disabling motion — read: full
- [S11] Game Accessibility Guidelines, full list — https://gameaccessibilityguidelines.com/full-list/ — categories, levels, quoted items — read: full
- [S12] WAI-ARIA APG Grid pattern — https://www.w3.org/WAI/ARIA/apg/patterns/grid/ — focusable cells, application mode, no wrap, keys, readonly/selected — read: full
- [S13] APG, Developing a Keyboard Interface — https://www.w3.org/WAI/ARIA/apg/practices/keyboard-interface/ — roving tabindex, shortcut conflicts — read: full
- [S14] MDN, ARIA live regions — https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Guides/Live_regions — start empty; iOS double speech — read: full
- [S15] MDN, aria-live — https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Reference/Attributes/aria-live — polite vs assertive — read: full
- [S16] MDN, gridcell and grid roles — https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Reference/Roles/gridcell_role — "poor support" warning — read: full
- [S17] MDN, Element.ariaNotify() — https://developer.mozilla.org/en-US/docs/Web/API/Element/ariaNotify — priorities; silent failure under policy — read: full
- [S18] MDN, Permissions-Policy: aria-notify — https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Permissions-Policy/aria-notify — "default allowlist… self" (contradicted by the spec S49, by S20 and by M5; page last modified 7 Mar 2026) — read: full
- [S19] web-features explorer, ariaNotify() — https://web-platform-dx.github.io/web-features-explorer/features/arianotify/ — Baseline date, versions — read: full
- [S20] Chromium permissions_policy_features.json5 — https://raw.githubusercontent.com/chromium/chromium/main/services/network/public/cpp/permissions_policy/permissions_policy_features.json5 — aria-notify `EnableForAll` — read: full
- [S21] NVDA 2026.3.2 User Guide — https://download.nvaccess.org/documentation/userGuide.html — browse/focus mode — read: full (relevant sections)
- [S22] WebAIM Screen Reader User Survey #10 — https://webaim.org/projects/screenreadersurvey10/ — usage shares — read: full
- [S23] Lichess nvui source (notify, setting, command, handler, render) — https://raw.githubusercontent.com/lichess-org/lila/master/ui/lib/src/nvui/ — repeat trick, buttons, border sound, settings — read: full
- [S24] Guy Barker, "Can Sudoku be accessible?" — https://www.linkedin.com/pulse/can-sudoku-accessible-guy-barker — naming, help text, TalkBack vs VoiceOver — read: full
- [S25] Guy Barker, "An Accessible Sudoku: What do players think?" — https://www.linkedin.com/pulse/accessible-sudoku-what-do-players-think-guy-barker — player-requested features; quote — read: full
- [S26] gbarkerz/GridGames README — https://raw.githubusercontent.com/gbarkerz/GridGames/master/README.md — app scope — read: full
- [S27] AFB AccessWorld, review of APH Crossword — https://afb.org/aw/21/5/17044 — crossword interaction — read: full
- [S28] 24 Accessibility, "Building an Accessible Bingo Web App" — https://www.24a11y.com/?p=2357 — grid of toggle buttons — read: full
- [S29] LogRocket, "How to build rich, accessible JavaScript interfaces" — https://blog.logrocket.com/build-rich-accessible-javascript-interfaces — input-per-cell puzzle — read: full
- [S30] Sarah Higley, "Grids Part 1: To grid or not to grid" — https://sarahmhigley.com/writing/grids-part1/ — when to use grid — read: full
- [S31] Scott O'Hara, "Are we live?" — https://www.scottohara.me/blog/2022/02/05/are-we-live.html — pre-existing live regions — read: full
- [S32] Wordle Global, Accessibility — https://wordle.global/accessibility — pattern example — read: full
- [S33] Xbox Accessibility Guidelines 102, 103, 106, 108, 115–118 — https://learn.microsoft.com/en-us/xbox/accessibility/xbox-accessibility-guidelines/102 (and siblings) — contrast, colour, narration, difficulty, undo, time, motion — read: full
- [S34] AbleGamers, Accessible Player Experiences — https://accessible.games/accessible-player-experiences/ — pattern names — read: full
- [S35] W3C COGA, Making Content Usable (WG Note 2021) — https://www.w3.org/TR/coga-usable/ — undo, memory, timeouts — read: full (objectives, patterns)
- [S36] WebKit, "Responsive Design for Motion" — https://webkit.org/blog/7551/responsive-design-for-motion/ — vestibular triggers — read: full
- [S37] Microsoft Edge Blog, forced colors (2020) — https://blogs.windows.com/msedgedev/2020/09/17/styling-for-windows-high-contrast-with-new-standards-for-forced-colors/ — forced-colors CSS — read: full
- [S38] MDN, prefers-reduced-motion / forced-colors / prefers-contrast, with browser-compat-data — https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/At-rules/@media/prefers-reduced-motion (and siblings) — support versions — read: full
- [S39] MDN, touch-action, with browser-compat-data — https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/touch-action — pinch-zoom — read: full
- [S40] National Eye Institute, Color Blindness — https://www.nei.nih.gov/eye-health-information/eye-conditions-and-diseases/color-blindness — prevalence — read: full
- [S41] Okabe & Ito, Color Universal Design — https://jfly.uni-koeln.de/color/ — prevalence, colour plus shape — read: full
- [S42] Wong, "Color blindness", Nature Methods 8:441 (2011) — https://www.nature.com/articles/nmeth.1618 — prevalence, palette — read: full (abstract page)
- [S43] R grDevices colorstuff.R — https://raw.githubusercontent.com/wch/r-source/trunk/src/library/grDevices/R/colorstuff.R — Okabe-Ito hex values — read: full
- [S44] axe-core 4.14 README, rule-descriptions, API — https://raw.githubusercontent.com/dequelabs/axe-core/develop/README.md (and doc/) — 57% claim, disabled WCAG 2.2 rules, result types — read: full
- [S45] Simon Tatham's Portable Puzzle Collection manual (common, pattern, solo) — https://www.chiark.greenend.org.uk/~sgtatham/puzzles/doc/common.html — keyboard play, undo chain, shortcut preference — read: full
- [S46] MDN, aria-roledescription and application role — https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Reference/Attributes/aria-roledescription — avoid custom role text — read: full
- [S47] AppleVis, SudokuBlind — https://applevis.com/apps/ios/games/sudokublind — app exists — read: snippet
- [S48] AudioGames.net, Sudo-San — https://www.audiogames.net/sudosan/ — audio Sudoku, 2003 — read: snippet
- [S49] WAI-ARIA 1.3 Editor's Draft, §10.2.1 "Permissions Policy Integration" and §11 "Security Considerations" — https://w3c.github.io/aria/#ARIANotifyMixin — `aria-notify` default allowlist `*` and the reason; processing steps (policy check, nodes excluded from the accessibility tree) — read: full (relevant sections; added in verification)
- [S50] claude-artifacts `describe_capabilities` for `tts` and `dictation`, runtime contract 0.2.109 (tool output, 2026-12-10) — outside viewers get `null` for `tts`; viewers outside the organization never get `dictation` — read: full (added in verification)
- [S51] W3C, WCAG 2.2 publication history — https://www.w3.org/standards/history/WCAG22/ — Recommendation 5 Oct 2023, republished 12 Dec 2024 — read: full (added in verification)
- [S52] W3C Pointer Events (editor's draft) — https://w3c.github.io/pointerevents/ — click, auxclick and contextmenu go to the capturing target when pointerup was captured — read: relevant sections (added in verification)
- [S53] MDN browser-compat-data 8.1.12 (`@mdn/browser-compat-data` data.json via cdn.jsdelivr.net) and web-features 3.49.0 data.json — support versions for prefers-reduced-motion, forced-colors, prefers-contrast and touch-action pinch-zoom; ariaNotify Chrome 141 / Firefox 150 / Safari 27; the Permissions-Policy `aria-notify` header Chromium-only — read: queried (added in verification)
- [S54] DaltonLens, libDaltonLens.c — https://raw.githubusercontent.com/DaltonLens/libDaltonLens/master/libDaltonLens.c — Viénot 1999 protan and deutan matrices used for the independent CVD recomputation — read: full (added in verification)

Measurements: [M1] `node accessibility.grid.js`; [M2] `accessibility.check.js` → `accessibility.check.result.json` (Chrome 158.0.8127.88, axe-core 4.14.1, Playwright 1.63; 44 checks); [M3] node with `../design/procedural-theming.code.js`, recomputed independently in verification with [S54] and Ottosson OKLab (all values matched); [M4] artifact viewer emulator (contract 0.2.109), in-frame probes; [M5] cross-origin iframe probe in Chrome 158; [M6] emulator frame-shell source reading.

---

## Gaps

Every part of the brief is covered, so no major section is missing. Smaller gaps that remain after verification:
- **No real assistive-technology or player testing.** Screen readers, switch, voice control and braille behaviour all rest on sources, and the 13B passes are still owed.
- **The GAG and Tatham sources could not be re-read in verification** (the sites were unreachable from this session). GAG item wording and levels, and Tatham keyboard details, stand on the original reading only.
- **Non-grid puzzles get little treatment**: path or link puzzles, sliding and jigsaw puzzles, graph puzzles and canvas/SVG boards using `aria-activedescendant` (only a pointer to `html5-puzzle-engineering.md`). A non-grid readout and command pattern is sketched (Implications 3) but not built or tested.
- **No tritan simulation**, and Paul Tol's palettes are not covered (Open question 7).
- **Real touch devices**: click retargeting under pointer capture, and pinch-zoom on drag boards, were tested only with emulated touch.

## Verification log

Verification ran on 2026-12-10. It used independent primary sources and the author's harness, plus my own probes (Chrome 158.0.8127.88 via Playwright 1.63, axe-core 4.14.1).

| # | Claim | Verdict | Evidence |
|---|---|---|---|
| 1 | Chromium declares `aria-notify` with `feature_default: "EnableForAll"`; MDN says `self`; a cross-origin iframe in Chrome 158 allows it unless `allow="aria-notify 'none'"` | **Confirmed, and strengthened.** The WAI-ARIA editor's draft defines the default allowlist as `*`, so MDN is stale. Text corrected. | S20 (json5 re-fetched), S18 (re-read), S49; own probe with parent 127.0.0.1 and child localhost: `aria-notify` true for no `allow` and for the artifact `allow` list, false only with `'none'`; camera false |
| 2 | ariaNotify Baseline newly available 2026-09-14 (Chrome 141, Firefox 150, Safari 27) | Confirmed | web-features 3.49.0 `data.json` (`baseline_low_date: 2026-09-14`); BCD 8.1.12 [S53]. Added: the policy header is Chromium-only. |
| 3 | axe-core 4.14 `target-size` is disabled by default; README "on average 57%" | Confirmed | axe-core README and doc/rule-descriptions.md ("These rules are disabled by default"); own probe: default run did not run `target-size`, the `wcag22aa` tag run found 2 violations |
| 4 | Understanding 2.5.7: keyboard equivalence "does not automatically meet" the SC; click/tap-then-click/tap line example | Confirmed | S2 re-fetched; both quotes verbatim |
| 5 | 1.4.10 Note 2 lists games; 2.5.2 Note 1 treats keypad emulation as essential | Confirmed | S1 re-fetched; both notes verbatim. 2.4.13 Note 2 "focusable cells in a grid" also confirmed. |
| 6 | Deutan ΔEOK of #4caf50 vs #f44336 falls from 0.322 to 0.041; Okabe–Ito minimum 0.079 deutan and 0.090 protan; only #0072B2 is ≥4.5:1 on white (5.19); #F0E442 is 1.32 | Confirmed | Independent recomputation with DaltonLens Viénot matrices [S54] and Ottosson OKLab; every value in the §6 and §7 tables matched to 3 decimals |
| 7 | Lichess `notify.ts` appends a no-break space on repeats; `liveText()` uses `role=alert` with a keyed node on Mac, `aria-live` plus `aria-atomic` elsewhere | Confirmed (the character is U+00A0) | `ui/lib/src/nvui/notify.ts` re-fetched from lichess-org/lila master |
| 8 | MDN: `aria-live` plus `role="alert"` double-speaks in VoiceOver iOS | Confirmed | mdn/content `live_regions/index.md` |
| 9 | WebAIM #10: 1,539 responses; JAWS 40.5%, NVDA 37.7%, VoiceOver 9.7%; 91.3% mobile; VoiceOver 70.6%, TalkBack 34.7%; 38% braille | Confirmed, with nuance added | S22 re-read: braille share counts respondents with disabilities only; run Dec 2023–Jan 2024 |
| 10 | With `setPointerCapture` on the container (Chrome 158), the click after a tap goes to the container | **Confirmed for mouse; nuance added** | Own probe: mouse `click:board`; Playwright touch tap `click:b` (the cell). Pointer Events spec S52 requires the capture target. The component handles both cases. |
| 11 | Emulator (contract 0.2.109) iframe `allow` list, `aria-label` "User-generated artifact content", no title; ariaNotify allowed; localStorage works | **Partly corrected** | Frame-shell source [M6]: `aria-label` in Chromium, `title` in Safari, no name on Android Chrome; the `allow` list varies by mode; sandbox flags vary. Contract 0.2.109 matches `describe_capabilities`. localStorage in production: unverifiable. |
| 12 | "WCAG 2.2 has been a W3C Recommendation since 12 Dec 2024" | **Corrected** | S51: Recommendation 5 Oct 2023, republished 12 Dec 2024; WCAG 2.2 change log |
| 13 | XAG 116 time limits (×10 / 20 s) apply to the game's timers | **Corrected** | XAG 116 re-read: gameplay countdown timers "isn't applicable"; also XAG 106's 7–10 s is "acceptable", and XAG 108's "ideally four or more" is confirmed |
| 14 | Gallery visitors get no `tts` or `dictation` | Confirmed (was an inference in the platform notes) | S50 `describe_capabilities` |
| 15 | Support versions: reduced motion (Chrome 74, Safari 10.1, Firefox 63), forced-colors (89/16/89), prefers-contrast (96/14.1/101), pinch-zoom (56/13/85) | Confirmed | BCD 8.1.12 [S53] |
| 16 | APG grid quotes (focusable cells, application mode, no wrap "disorienting", PageUp/PageDown author-determined); MDN gridcell "poor support" | Confirmed | S12, S16 re-fetched |
| 17 | 4.1.3 lists assertive misuse as a failure | Confirmed (listed as "future link", no technique page) | S4 re-fetched |
| 18 | Prevalence: NEI "About 1 in 12 men"; Okabe & Ito 8% / 5% / 4% | Confirmed | S40, S41 re-fetched |
| 19 | WebKit: "as many as 69 million" (US); scaling, spinning, plane-shift and peripheral triggers; pinch-zoom OK | Confirmed | S36 re-fetched |
| 20 | Barker: two Microsoft Store Sudoku apps inaccessible; TalkBack spoke row/column, VoiceOver did not; edge-feedback options; "technically accessible" quote | Confirmed | S24, S25 re-fetched |
| 21 | AFB crossword: Alt+Shift+W/L/P, "black space", edge click, completion beep, JAWS lag | Confirmed | S27 re-fetched |
| 22 | NVDA switches to focus mode automatically on Tab or click, and Escape returns | Confirmed | S21 re-fetched |
| 23 | MDN ariaNotify: live regions take priority; usually only the latest is spoken; silent failure under policy | Confirmed; added that nodes excluded from the accessibility tree are ignored | mdn/content `element/arianotify/index.md`; S49 processing steps |
| 24 | GAG item wording and levels (e.g. cool-down 0.5 s = Motor, Advanced) | **Unverifiable here** (site connection reset); confidence lowered to M | A search summary [snippet] lists the cool-down item as Intermediate |
| 25 | Tatham collection keyboard and undo details | Unverifiable here (site unreachable) | — |
| 26 | Demo "falls back to speech if audio fails"; "storage wrapper with an in-memory fallback" | **Corrected in code** (both were false before) | Demo fixed; probe with `AudioContext` and `localStorage` stubbed to throw: "Edge of board" spoken, no page errors |

**Code fixes made in verification** (all re-tested: `node accessibility.grid.js` passes 38/38, and the harness passes 44/44; the two new checks failed 42/44 against the original CSS):
1. `accessibility.grid.js`: in forced-colours mode the selected cell lost its only marker (an inset box-shadow) when focus moved to a pad button. Added a `2px dashed Highlight` outline.
2. `accessibility.grid.js`: the "!" error mark on a wrong shaded cell was 2.63:1 (light) and 1.89:1 (dark). It now uses the on-fill colour (17.17 / 15.44), and forced colours use `Canvas`.
3. `accessibility.demo.html`: the sound cue now falls back to speech when audio cannot start, and settings storage now has a real in-memory `Map` fallback.
4. `accessibility.check.js`: added the two checks above; `accessibility.check.result.json` was regenerated.
