# @puzzle shell · Direction C2: **Light as material**, revised

> Every world keeps its own light. The shell owns the light *events*; each world composes its own solve moment from
> them. Between moves nothing moves.

C came third with the jury (62.9%). The main reasons were "one ending for 50 games", light that leaks answers in word
games, idle loops, a 75.5 KiB shell and a board that vanished in forced colours. C2 keeps the idea and fixes each finding.
§1 maps every finding to its fix, with before and after numbers.

Files in this folder:

| File | What it is |
|---|---|
| `showcase.html` | One file, 290,905 B (284.1 KiB, gzip 96.9 KiB). Four worlds on one shell: **Lantern Garden** (count puzzle, warm night), **Fernprint** (count puzzle, cyanotype studio), **Marrowby Halt** (story logic grid: a night shift at a lost-property window) and **Wide Awake** (5 × 5 mini crossword). Switch worlds with the strip at the bottom or Menu → Showcase. Core blocks are pinned byte-identical to the core used by Phase 1 (config + `pz-core` + engine, sha1 `5e626f80`). |
| `thumbnail.html` → `thumbnail.png` | Gallery card, 1200 × 630: a frozen snapshot of the start position (Lantern Garden, light). `thumbnail-dark.png` is the same card in dark. |
| `shots/` | First frames, solve contact sheets, forced colours, remix proof, emulator frames and thumbnail crops. Listed in §15. |

---

## 1. C → C2: every jury finding and its fix

"Before" numbers are the jury's (`jury/craft-engineering.md`, `brand.md`, `player-story.md`). "After" numbers are measured
on this `showcase.html` with the scripts in §15.

| # | Finding on C | Before (C) | Fix in C2 | After (C2) |
|---|---|---|---|---|
| 1 | One ending for every game: every world ended in the same dawn | 1 solve moment (sky to dawn, sun pill) | The shell owns five light events (ignite, expose, douse, sweep, stars). Each world composes its own (§3–4) | 4 different solve moments: lanterns along your path, a cyanotype print developing, morning with lamps going out, stars and a constellation. See `shots/solve-*.png` |
| 2 | Light leaks answers in word games | Light rose with correct entries | Light follows *letters typed*, never letters right. The meter tops out at 92% until the grid is solved. Check marks letters only on request (§5) | Wide Awake: 19 letters typed with one wrong → meter "19 of 19 letters" at 92%, no glow, no stars. Check → "1 letter needs another look." |
| 3 | Infinite idle animations | 13 at 390 (14 in play), 23–24 at 1240; ~300 frames per 5 s | No loops at all. Light events are finite WAAPI animations that end in their final state | **0** running animations after 6 s idle, in play and after the win, all 4 worlds, at 390 and 1240, light and dark |
| 4 | `filter` animated on board cells | `filter` and `box-shadow` animated | Animations touch `opacity` and `transform` only. CSS has 0 `@keyframes` and 0 `filter` | 0 keyframes, 0 `filter`. Only transitions left: `transform` (press spring, meter bar) |
| 5 | Shell too big | 75.5 KiB raw (gzip 19.9) | Shell is one CSS and one JS block, split from kits, worlds and demo | **28.56 KiB** raw (29,243 B; gzip 10.8 KiB) |
| 6 | Page too big for a toy game | 294.8 KiB (gzip 94.2), one count game in 3 costumes | Compact world code; demo code in its own block | **284.1 KiB** (gzip 96.9) with 4 worlds, including a story and a crossword |
| 7 | Board vanishes in forced colours | Board erased | Forced-colours rules in the shell: grid Canvas with CanvasText borders, filled cells inverted, hint 4 px Highlight | Board visible and playable in light and dark Windows-style palettes (`shots/forced-colours-*.png`) |
| 8 | No high-contrast option | None | Settings → Colours → *High contrast*, also on `prefers-contrast: more`. It derives its own token sets | Smallest text ≥ 6.98:1 in high contrast. Large titles ≥ 6.09:1 |
| 9 | 13 px text at 4.45:1 | 4.45–4.49 | Secondary ink is derived against the surface it sits on | Worst text anywhere **4.58:1** (pixel-measured, 4 worlds × 5 states × light and dark × 390 and 1240). 0 failures |
| 10 | Hint ring fades and disappears under reduced motion | Invisible | Hint is a solid 4 px outline in the focus colour. It never animates | Solid 4 px under full and reduced motion |
| 11 | Win card late, tap does not skip | Card at 1,219 ms, 16 animations still running; tap at 300 ms → card at 1,203 ms; reduced motion 374 ms with 23 animations | `LM.solve()` shows the card at `cardAt` (760 ms). A tap or key finishes every light event at once. Reduced motion holds 420 ms with no motion | Card at **780–800 ms**. Tap at 200 ms → card **5–7 ms** later. Reduced motion: card at **440 ms**, **0** animations. 0 running after |
| 12 | Card glides twice | Card top 77 → 330 → 76 px | One placement, no transform on the dialog | 1 position per run |
| 13 | Card covers the board on phones | Covered | Bottom sheet under the board. When the sheet would still cover the board (short phones, 600–1179 px), the band scrolls away | Card top 514–557 px vs board bottom 485–490 px at 390. Overlap **0** at 11 sizes, 320 × 568 to 1240 × 800 |
| 14 | Board moves when a hint appears | 24 px | The hint caption has a reserved line. The board never reflows | **0 px** on hint, 0 px through the whole solve |
| 15 | Share image could encode the board | (C was already safe) | Share is the light curve only: 10 bars `▁…█` from progress samples, time and hints. No grid | Board never in the share text or image |
| 16 | Navy + amber (P31); stock light-mode hero; 1:1 crop cut the title ("rn Count") | As stated | Each world has its own ground from five inputs (oxblood/amber, Prussian/paper, platform green, violet night). The title is set large and centred on the band, with the board overlapping the band's lower edge | 1:1 crop keeps the whole title; the poster reads at 380 px in light and dark (`shots/thumb-checks.png`) |
| 17 | No press | `:active` only, never fired under touch | Pointer-driven `.is-down`: cells and keys sink (1.5 px + 96.5% scale), buttons travel 2 px, spring release. The class is set again after the grid re-renders the cell | Measured under touch (390) and mouse (1240): top edge travels 2.67–2.96 px on cells, 2.34 px on keys, 2 px on buttons; cleared on release |
| 18 | State legibility: a fake fourth state, "2 of 9" before any move | Ambiguous | Three states read three ways: filled = fill + motif + inner ring; kept clear = small ring; blank = hairline edge. A fresh board says "9 numbers", not "0 of 9" | Matches B's motif + ring + edge |
| 19 | Remix unsafe: hand-set on-fill, literal gradients | Pink 3.07:1 / lemon 1.15:1 (B; C unreachable by tokens) | 5 OKLCH inputs → 22 tokens × 4 sets, 14 checked pairs, console warning and `__qa.contrast` | Pink `#FF4F9A` and lemon `#FFF27A`: digits flip to dark ink (6.2–16.7:1). Fill against tile stays under 3 in light mode, so the fill edge becomes ink and the warning fires (§6.3) |
| 20 | Small phones | Cells 49 / 58 / 64 / 82 at 320 / 360 / 390 / 1240 | Cell size follows the height left after the chrome, with a floor per world (50 px default, 46 Marrowby, 49 Wide Awake) | Count worlds 45.2 / 49.2 / 66.8 / 83.2; Wide Awake 44.2 / 44.2 / 60 / 83.2; Marrowby 36 / 44 / 47.6 / 81 (the ledger shares the width). Board fully in view at every size; no horizontal scroll 320–1240 |

---

## 2. Manifesto

1. **Light is a material each world shapes.** A lantern catches, paper develops, lamps go out at morning, stars come out.
   The shell lends the verbs. The world writes the sentence.
2. **Light only says what the game already says.** Progress light follows what the player did (cells filled, numbers
   satisfied, owners matched in a story world, letters typed), never a hidden answer.
3. **Still between moves.** A light event starts on a move or a solve, ends in its final state, and is gone. An idle
   page draws nothing.
4. **The board is sacred.** It never moves for a hint, a caption or a card. It stays visible in every colour scheme.
5. **A tap always wins.** Any solve sequence finishes the moment the player taps or presses a key.

## 3. The light-event vocabulary (shell)

All five events live in `LM.light` (`L` inside a world's `solve()`). Each one first sets the **end state** (a class),
then animates *into* it with `element.animate()` and `fill: 'backwards'`. So skipping, reduced motion or a restore all
land on the same picture. Only `opacity` and `transform` are animated. Every animation is finite and registered, so
`finish()` ends all of them.

| Event | What it does | Signature (defaults) | Typical use |
|---|---|---|---|
| `ignite(els)` | Each element turns on in order: fades in from a smaller scale | `{step:55, max:560, dur:460, from:'scale(.55)', cls:'is-on', delay:0}`; `step` shrinks so the run fits in `max` | Lanterns along the solve path; the matched cells in a ledger |
| `expose(els)` | Like ignite with no scale: a slow develop | `{from:'none', dur:380, step:70}` | Cyanotype paper turning blue; a sky |
| `douse(els)` | Artificial light fades out, one after another | `{step:120, dur:420, delay:0}`, `ease-in` | Station lamps at morning |
| `sweep(layer)` | A band of light crosses the board once | `{dur:620, delay:0, cls:''}` | UV exposure, a scanner, a lighthouse beam |
| `stars(layer, pts, lines)` | Four-point stars appear, then lines draw between them | `{step:26, max:420}`; points in 0–100 board units | Constellations over a word grid |

Around them:

- `LM.fx(grid)`: a light layer over the board, one empty `<i>` per cell, `aria-hidden`. `clear()` cancels every event.
- `LM.solve(compose, {cardAt:760, hold:420})`: runs the world's composition and resolves when the card should
  appear. A pointerdown or a non-modifier keydown finishes all events at once. Under reduced motion it composes in
  end states only and holds `hold` ms.
- `LM.still(compose)`: composes the end state with no motion. Used when a solved game is restored.
- `S.setMeter(p, text)`: the progress light inside the board frame (the one thing the jury kept from C). A 10 px ruled bar
  (ten ticks) and a `--lm-p` warmth on the board ground, set per move and static between moves. The bar moves by
  `transform: scaleX`.

## 4. The four worlds and their light moments

Each world is one object with five colour inputs, a title type, band art and a `solve(L, ctx)` composition.

| World | Genre | Ground (five inputs, OKLCH) | Title type | Solve moment | Peak running animations (390 / 1240) | Card |
|---|---|---|---|---|---|---|
| Lantern Garden | 5 × 5 count | oxblood band, paper tile, amber light | Archivo 850, 68% width | lanterns light along the player's own fill order, then the string over the garden | 17 / 30 | 780 ms |
| Fernprint | 5 × 5 count, picture | Prussian band, buff tile, pale light | Archivo 300, 125% width, tracked caps | a UV band sweeps, bare paper turns Prussian blue column by column, fronds develop white | 27 / 27 | 800 ms |
| Marrowby Halt | 5 × 5 story logic grid | platform green band, warm paper | Newsreader 600 | the sky goes to morning, the five platform lamps go out one by one, the matched owners light down the ledger | 15 (light) / 12 (dark) | 780 ms |
| Wide Awake | 5 × 5 mini crossword | violet-night band, white tile | Archivo 780, 75% width | stars come out over the letters and a constellation draws itself across the words | 26 / 26 | 780 ms |

Contact sheets (8 frames, 150 ms apart, fake clock) are in `shots/solve-<world>-390-<mode>.png`.

### 4.1 Lantern Garden

Lanterns light in the order the player lit them (`order` = the fill order recorded by the game), 60 ms apart, capped
at 430 ms. The garden string in the band lights 240 ms later. The card line says so: "They came on in the order you
lit them." No two solves of the same garden look the same.

### 4.2 Fernprint

A cyanotype: lay fronds on sensitised paper, then expose. One `sweep` (640 ms, `.fw-uv`). Then `expose` on bare cells
column by column (Prussian blue), then the fronds develop white 470 ms in. The level is a picture (a frond), so the
solved board *is* the print.

### 4.3 Marrowby Halt (story world)

A night shift at a small station's lost-property window. Match five lost things to their owners from the last clerk's
logbook. Built on the **story kit** (`LMStory`, 2.2 KiB), which uses A's editorial surfaces:

- **Hook line** on the first frame, in the serif voice (Newsreader italic, 17 px): "Five lost things hang at Marrowby Halt
  tonight. One has no name."
- **Logbook lines** in the serif voice (Newsreader italic, 17 px) on ruled lines, numbered i–vii in IBM Plex Mono.
  ~~Crossed-out~~ words are read aloud as "crossed out: last". The line that settles the current hint gets a
  highlighter stroke in the `mark` colour (the `ink/mark` pair is checked at 4.5:1).
- **Owner cards**: a right tick brings the owner to the window. Each card is 22–34 words (limit 50), with a kicker
  ("Hook 3 · Red glove") and the owner's name as title. Cards never auto-advance: Continue or **Skip story**. Skip
  is remembered, can be undone from the toast, and the menu can turn cards back on.
- **Chapter-end card**: "End of the night shift / For whoever comes next", two serif paragraphs, a drop cap, the light
  curve, then Time, Crossings-out and Hints.
- **Story so far**: a journal dialog with every card seen ("2 of 5" in the menu), plus the last page once solved.
- **Contents and colophon**: the menu is a Contents list (How to play, Story so far, Skip story, Statistics, Settings,
  Restart the shift), and the colophon names the shift and the source.

The light moment is **morning**: the sky behind the canopy develops (`expose`, 900 ms), the five lamps go out one by
one (`douse`, 130 ms apart from 260 ms) and the matched cells light down the ledger. In light mode the band's words
change from night ink to morning ink, so they never sit dark on the dark night band: they go out with the night and
develop again with the sky (`expose`, 200–620 ms). In high contrast the morning recolour is turned off and the text
stays at 7:1 or more.

A story world reveals on a match by design: the owner card *is* the confirmation, so the meter counting "owners home"
says nothing the story has not said. That is rule 2 in §2.

### 4.4 Wide Awake (word world)

A 5 × 5 mini crossword: 5 Across, 5 Down, 19 letters.

- **Clue bar** between the tools and the keyboard (in the side column on desktop): previous and next buttons around
  "4 Across" and the clue. The clue itself is a button that switches direction; it has a hidden "(switch direction)"
  label so its name matches its text.
- **In-page keyboard** (QWERTY, Delete), 44–48 px tall. It is hidden on desktop with a fine pointer, where the physical
  keyboard is used. On short phones a tap on the board scrolls the page just enough to show the whole keyboard while
  the whole board stays on screen (36 px at 390 × 667, 61 px at 360 × 640).
- **Check** marks wrong letters (dashed edge + underline + "1 letter needs another look.") only when asked. **Hint**
  reveals one letter and counts it.
- **The light rule** is in §5.

The solve moment: `stars` lays seven stars over the grid and joins them in a constellation (`step 22`, `max 400`).

### 4.5 How other genres would express light

- **Sliding-block puzzles.** Light belongs to *placement*, not correctness of a single tile. While playing, nothing
  glows. The meter counts moves made against a par, never "tiles home". On solve, `sweep` crosses the reassembled
  picture once, the seams between tiles `douse` (the grid lines fade out so the picture reads as one), and the frame
  `ignite`s. If a tile is home, the game may show it only when the player asks (a "peek" control), never as ambient light.
- **Picture puzzles** (nonograms, paint-by-number, jigsaws). Clue satisfaction is rule-visible already (the row clue is
  done or not), so the meter may count satisfied clues. On solve, the picture `expose`s row by row in its own colours
  (the hidden image is revealed only at the solve), and a world can add one `sweep` or `stars` as its signature. A jigsaw
  `douse`s its piece outlines.
- **Logic grids without story** work like Marrowby without cards: the meter counts settled rows only once the rules
  force them, and the solve is `ignite` down the answer cells.

## 5. Light never leaks correctness (the rule)

1. **The meter counts what the player did.** In a word world that is *letters typed* (`filled / total × 0.92`). The last
   8% is reserved: the meter reaches 100% only when the solved state fires, and at that moment the game has said
   "solved" anyway.
2. **No per-cell light during play.** Typing a letter changes the letter, the meter and nothing else. A right or a
   wrong letter look the same.
3. **Correctness is shown only on request.** Check marks wrong letters once, then the marks clear on the next edit.
   Hint reveals one letter and is counted in the share text.
4. **The solve is the only light that knows the answer.** Stars and the constellation play only on the solved event.
5. **Other worlds follow the same rule.** The count worlds' meter counts *numbers satisfied*, which the rules already
   make visible on the board. Marrowby counts *owners home*, which the owner card already announced.

## 6. Tokens: five inputs, everything else derived

### 6.1 Inputs

A world sets five OKLCH triples `[L, C, h]`: `band` (the frame and title ground), `tile` (an empty cell), `ink`, `fill`
(a filled cell) and `light` (the glow). Example, Lantern Garden:
`band [.34,.11,22]`, `tile [.955,.022,80]`, `ink [.21,.03,35]`, `fill [.58,.19,38]`, `light [.86,.15,82]`.

### 6.2 Derivation (`derive(I, dark, hc)` in the shell)

`derive` returns 22 tokens for each of four sets: light, dark, high-contrast light and high-contrast dark. They are
written to `:root`, `[data-pz-mode=dark]`, `[data-hc]` and `[data-pz-mode=dark][data-hc]` as `--lm-*`.

- `page`, `surf`, `well`, `rule`, `line`, `tick`: neutral steps tinted by the band hue.
- `on-fill`: the best of near-black, near-white or `ink` on `fill`, then pushed to 4.5:1.
- `on-band` and `on-band2`: text on the band, at 4.5 and 4.6 (7 in high contrast).
- `ink2`: secondary text. It is mixed toward the background only until it would drop under 4.6:1 against `page`
  (light) or `surf` (dark).
- `edge` (3:1 on tile), `bad` (4.5:1 on tile), `glow` (3:1 on page), `focus` (3:1 on page and tile, else `ink`).
- `fill-edge`: when `fill` is under 3:1 against `tile`, the filled cell gets an ink ring so the state still reads.
- Out-of-gamut colours lose chroma and keep lightness.

### 6.3 The built-in contrast warning

`paint()` checks 14 pairs in every set:

`on-fill/fill`, `ink/tile`, `ink/page`, `ink2/page`, `ink2/surf`, `ink/mark`, `on-band/band`, `on-band2/band` (4.5 each);
`fill/tile`, `edge/tile`, `focus/page`, `focus/tile`, `glow/page` (3 each); `bad/tile` (4.5).

Any failure logs one `console.warn('[@puzzle] <world>: colour pairs below their minimum: …')` and sets
`__qa.contrast.fails`.

**Remix proof** (Menu → Showcase → Remix, or `__showcase.remix('pink'|'lemon')`):

| Remix | on-fill on fill | fill vs tile, light mode | What the shell did |
|---|---|---|---|
| Pink `#FF4F9A` | 6.20–6.25:1 light, 7.60–7.65:1 dark (digits flip to dark ink) | 2.52–2.94 | `fill-edge` becomes ink (an ink ring on filled cells); warning: "light fill/tile 2.69 < 3"; dark and high contrast pass |
| Lemon `#FFF27A` | 16.54–16.66:1 | 1.01–1.10 | Same: ink ring, one warning, `__qa.contrast.fails = 1` |

So a remix cannot make digits unreadable. A remix can only make the fill too close to the tile, and then the shell
adds an ink ring and warns the author.

## 7. Type

| Face | Use | Notes |
|---|---|---|
| Archivo (variable: width 62–125, weight 300–900) | UI, numbers, world titles | Each world sets width, weight and tracking through `--lm-tw / --lm-tx / --lm-tl / --lm-ts`. The shell resets them on every world switch |
| Newsreader (variable optical size) | Story voice: hook line, owner cards, chapter end, journal, Marrowby title | A's serif voice |
| IBM Plex Mono 400/500 | Logbook numerals, Fernprint's kicker | Fernprint sets `--lm-kf` to the mono face |

Body 15–16 px, captions 13 px (≥ 4.58:1). World titles are `clamp(34–40px, 10–11.5vw, 72–76px)`.

## 8. Feel

- **Press.** On pointerdown the shell puts `.is-down` on the cell, key or button under the pointer (`:active` misses
  touch). The grid rewrites a cell's classes when its state changes, so the shell sets the class again on the next frame
  while the pointer is still down. It moves cells and keys by `translateY(1.5px) scale(.965)` and buttons by 2 px,
  in 50 ms. Release springs back over 420 ms on a `linear()` spring curve (about 9% overshoot). Disabled buttons do not
  press.
- **Three-way state** (from B). *Filled* = fill colour + the world's motif at 42% (70% in high contrast) + a 2 px inner
  ring. *Kept clear* = a small ring in `ink2`. *Blank* = tile with a hairline edge. A wrong cell after Check adds a
  dashed edge and an underlined digit, so the state is never told by colour alone.
- **Hint.** A solid 4 px outline in `focus` on the cell, a 2 px dashed outline on the clue it comes from, and a caption
  in a reserved line. Nothing fades, and the board does not move.
- **Sound.** Each world has a short synthesised solve cue (lantern: a rising triangle arpeggio; fern: filtered air and a
  glide; Marrowby: a three-note station chime; Wide Awake: high bells). They follow Settings → Sound.

## 9. The win

1. The last move fires the solved event. The world announces it in the live region ("Morning. The lamps go out one by
   one.") and calls `LM.solve(compose)`.
2. The light events play for up to ~1 s. The card opens at **760 ms** (`cardAt`). A tap or key at any time finishes
   every event and opens the card at once.
3. Reduced motion: no motion at all; the end state is painted and the card opens after a 420 ms hold.
4. **Desktop (≥ 1180 px)**: the card is a side panel beside the board. **Phone and tablet (≤ 1179 px)**: a bottom sheet
   below the board. If the sheet would cover the board, the band scrolls away (smooth, or instant under reduced motion).
5. The card holds a kicker, the title, a line, the **light curve** (an SVG of the progress samples), stats, Share and Next.

**Share** is always this, and never a grid:

```
Lantern Garden · Daily #344
▂▂▄▄▄▄▅▆▇█ 1:47
no hints · @puzzle
```

The alt text reads "Lantern Garden, Daily #344: solved in 1:47, no hints." The other worlds
share as "Fernprint · Plate: Frond", "Marrowby Lost Property · Shift 1 … no hints · all five home" and
"Wide Awake · Mini … no reveals · 1 check". The bars come from the progress light sampled after each move, so two players with the same time can
still have different curves. None of them can be read back into a board.

## 10. Stillness and cost

| Measure (play.js, 6.2 s idle) | 390 light | 390 dark | 1240 light | 1240 dark |
|---|---|---|---|---|
| Running animations, idle in play (each world) | 0 | 0 | 0 | 0 |
| Running animations, idle after the win | 0 | 0 | 0 | 0 |
| `document.getAnimations()` total after the win | 0 | 0 | 0 | 0 |
| Board movement on hint / during solve | 0 / 0 px | 0 / 0 | 0 / 0 | 0 / 0 |

CSS has **0** `@keyframes`, **0** `filter`, **0** `backdrop-filter`. Transitions: `transform` on cells, keys and
buttons (press), `transform` on the meter bar. Under reduced motion every transition is 0 s and no light event runs.

## 11. Forced colours and high contrast

**Forced colours** (`@media (forced-colors: active)`, in the shell):

- The grid is Canvas with 1 px CanvasText borders, and a filled cell is inverted (CanvasText ground, Canvas digit,
  `forced-color-adjust: none`). The motif and shadows are dropped.
- A kept-clear ring is CanvasText. A wrong cell gets a 3 px dashed CanvasText outline.
- Hint: 4 px Highlight outline. Focus keeps its 3 px outline in the system colour. The meter bar is Highlight.
- Crossword blocks are CanvasText. The selected option in a segmented switch is Highlight/HighlightText.

Checked in Chromium's forced-colours emulation, light and dark, at 390 and 1240: board visible, every state readable,
keyboard and pointer play work (`shots/forced-colours-*.png`).

**High contrast** (Settings → Colours → High contrast, or `prefers-contrast: more`): pure page and ink, text pairs at
7:1, 2 px ink borders on every cell, motif at 70%, no morning recolour.

## 12. Layout

- **≥ 1180 px**: the band spans the top with the title. Below it are three columns: How it works (Marrowby: the
  logbook; Wide Awake: the clue list) on the left, the board in the centre, and the meter, caption, tools and result
  card on the right.
- **≤ 1179 px**: one column: band (title, hook, art), board, meter, caption, tools, then the world's own part (the
  clue bar and keyboard in Wide Awake, the logbook in Marrowby). Tools wrap under 375 px.
- Cells grow to the space left after the chrome: `--pz-cell-max: clamp(floor, (100svh - chrome) / 5, max)`.
  Floors: 50 px by default, 46 px for Marrowby, 49 px for Wide Awake. A cell draws about 5 px inside its slot.

| Cell size (px) | 320 × 568 | 360 × 640 | 375 × 667 | 390 × 844 | 1240 × 800 |
|---|---|---|---|---|---|
| Lantern / Fernprint | 45.2 | 49.2 | 54.6 | 66.8 | 83.2 |
| Marrowby (ledger beside it) | 36 | 44 | 44.6 | 47.6 | 81 |
| Wide Awake | 44.2 | 44.2 | 44.2 | 60 | 83.2 |

The board is fully in view on first load at every size from 320 × 568 to 1240 × 800. There is no horizontal scroll
from 320 to 1240 on the page, the menu or the card (11 sizes).

## 13. Brand and the gallery thumbnail

- No shared navy + amber. Each world owns its ground, so a gallery of these pages reads as many places, not one theme.
- **The start position is the thumbnail.** Lantern Garden's first frame is a poster: a condensed title, centred and
  set in heavy caps on an oxblood band under the garden string, and the board in an oxblood frame overlapping the
  band's lower edge. It reads at 380 px, and a centred 1:1 crop keeps the whole title, in light and dark
  (`shots/thumb-checks.png`: 380 px wide on the left, the 1:1 crop on the right).
- Light mode is not a stock hero: the band stays dark and warm in both modes. Only the page and tiles turn light.

## 14. Architecture and size

The page is built by `tools/assemble.py` (scratch). Blocks, in page order:

| Block | Moves into | Raw B | gzip B |
|---|---|---|---|
| Shell CSS (`<style id="shell">`) | core | 12,784 | 3,923 |
| Shell JS (`<script id="shell-js">`) | core | 16,522 | 7,384 |
| **Shell total** | **core** | **29,243 (28.56 KiB)** | **11,070 (10.8 KiB)** |
| Kits: story CSS + JS, word CSS | core (optional kits) | 3,421 | 1,587 |
| World CSS (all four worlds) | each game | 7,019 | 2,318 |
| Game: count wiring (Lantern + Fern) | game | 12,494 | 5,068 |
| World: Lantern Garden | game | 3,148 | 1,674 |
| World: Fernprint | game | 2,990 | 1,631 |
| World: Marrowby Halt | game | 13,621 | 5,897 |
| World: Wide Awake | game | 14,724 | 5,858 |
| Demo JS + CSS (switch, remix proof, QA hooks) | dropped | 5,906 | 2,921 |
| Head (meta, fonts) | each game | 3,127 | 1,643 |
| Core: config + `pz-core` + engine (sha1 `5e626f80`) | core | 194,813 | 67,827 |
| **Page** | | **290,905 (284.1 KiB)** | **99,202 (96.9 KiB)** |

Per-block gzip figures are each block alone. A real game ships core + shell + one world and its kit: at most
245 KiB today (any one world, with all four worlds' CSS left in), and about 207 KiB once core v0.2 strips its
comments (the craft judge measured 176.5 → 138.4 KiB for the core sources).

The core is pinned. `/home/user/puzzle/core/` changed during this work (see §16).
`assemble.py --live-core` builds against it. On the core as of the last check (`3f58ac47`) the page is 277.8 KiB and
plays with 0 errors.

## 15. Verification

Scripts are in the scratch folder `c2/tools/`. Results are on the final `showcase.html`.

| Check | Tool | Result |
|---|---|---|
| Solve timing, idle, board movement, glide, tap skip, card overlap (4 worlds × 390/1240 × light/dark) | `play.js` | Card 780–800 ms; tap → card 5–7 ms; 0 idle animations in play and after the win; 0 px moved; 1 card position; no overlap |
| Reduced motion (4 worlds × 390 light, 1240 dark) | `play.js reduced` | Card 440 ms; 0 animations at any point; hint ring solid 4 px |
| Press under touch and mouse | `press.js` | `.is-down` on cells, keys and buttons while held; cleared on release |
| Cell size and board in view (7 sizes) | `fit.js`, `cells.js` | Table in §12; board fully in view at all sizes |
| Horizontal scroll and card over board (11 sizes, page, menu, card) | `hs.js` | 0 px; 0 overlaps |
| Pixel text contrast (4 worlds × 5 states × 6 colour combos; 4,098 text boxes) | `audit.js` | 0 failures. Worst 4.58:1 standard; 6.98:1 for small text and 6.09:1 for the large Fernprint title in high contrast |
| Targets | `audit.js`, emulator | All ≥ 44 px except the QWERTY keys (30.7–32 × 44–48 px at 390; WCAG 2.5.8 needs 24) |
| axe-core (WCAG 2.0–2.2 A/AA), 64 runs: 4 worlds × light/dark × 390/1240 × first/mid/card/menu | `axe.js` | 0 violations |
| Forced colours (390 dark, 1240 light) | `fc.js` | Board and every state visible and distinct |
| Remix proof (4 worlds × pink/lemon × light/dark) | `remix.js` | On-fill 6.2–16.7:1; one warning per remix for light fill/tile |
| Share text (4 worlds) | `cells.js` | Title, label, 10 bars, time, hints. No grid |
| Real viewer (frame emulator, ports 6031/6032): 4 worlds × light/dark × 390/1240, real clicks and on-screen keys | emulator tour | 16/16 tours pass, 0 page errors, 0 horizontal scroll. Each tour: Contents → How to play → close, two real moves, Hint (ring + caption), Wide Awake wrong letter + Check (1 marked, meter "19 of 19"), finish, result card, close. Marrowby: Skip story at 390 light, 4 owner cards via Continue elsewhere, Story so far from the chapter-end card in dark |
| Contact sheets, 8 frames × 150 ms on a fake clock | `sheet.js` + `compose.py` | `shots/solve-*.png` |
| Live core (`3f58ac47`) | `assemble.py --live-core` + `smoke.js` + `play.js` | Boots and plays with 0 errors; same timings |

`shots/` contents:

- `first-frames-<width>-<mode>.png`: the first frame of all four worlds side by side (390 and 1240, light and dark), and
  `first-<world>-390-light.png`, `first-<world>-1240-dark.png` one by one.
- `solve-<world>-390-light.png`, `solve-<world>-390-dark.png`, `solve-<world>-1240-dark.png`: solve contact sheets,
  8 frames 150 ms apart. The card arrives in frame 7 (900 ms).
- `forced-colours-390-dark.png`, `forced-colours-1240-light.png`: forced colours, all four worlds, mid-game with a hint.
- `remix-boards.png`, `remix-proof.png`: pink and lemon fills on Lantern Garden and Wide Awake, light and dark, with the
  showcase's live contrast report.
- `emu-tour-390.png`, `emu-tour-1240.png`: frames from the real viewer (Contents, owner card, Skip story toast, hint,
  crossword check, journal, result cards), plus four of them full size (`emu-marrowby-*`, `emu-words-check-*`).
- `thumb-checks.png`: the thumbnail at 380 px wide and as a 1:1 crop, light and dark.

## 16. Open issues

- **QWERTY keys are 30–32 px wide at 390** (and 29.7 px in the desktop side column on touch screens wider than
  1180 px). They pass WCAG 2.2 AA 2.5.8 (24 px) but not the house 44 px rule. Ten keys across a phone cannot be 44 px
  wide. Options: a two-row alphabetical pad that only offers letters the grid can use, or accept the AA floor for
  keyboards.
- **Marrowby cells are 36 px at 320 × 568**, because the item column is beside the grid. Under 360 px the ledger could
  move the item names into a row above the grid.
- **Wide Awake does not fit a short phone in one screen.** Before the first tap the keyboard's last row is cut by 28 px
  at 390 × 667, 68 px at 360 × 640 and 138 px at 320 × 568. A tap on the board scrolls it into view at 360 and up; at
  320 × 568 the last row stays 49 px short (the board keeps priority). A compact clue bar or a keyboard that docks
  over the meter would fix it.
- **The core moved under us.** `/home/user/puzzle/core/` changed three times during this work (`5e626f80` →
  `8d05fdaa`, +13 KB → `3f58ac47`, 175.5 KB). The showcase stays on the pinned core. Built on today's live core the page
  is 277.8 KiB and `play.js` gives the same results (cards 780–800 ms, 0 idle animations, 0 errors). It was 295.6 KiB
  on the +13 KB core, so the margin to 300 KiB depends on core v0.2.
- **The emulator's storage clear does not reset the frame's storage**, so tours start from the last saved state. The
  tour resets with `__showcase.fresh()`.

## 17. Licences

Archivo (Omnibus-Type), Newsreader (Production Type), IBM Plex Mono (IBM): all **SIL Open Font License 1.1**, loaded from
Google Fonts by `<link>`; nothing is inlined or modified. All sounds are synthesised at runtime. Lanterns, fronds,
canopy, lamps, stars and the light curve are CSS/SVG drawn for this direction. Marrowby Halt's words are after
`narrative-puzzles.md` §7.5. The Wide Awake grid and clues were written for this showcase. No third-party names or
lookalike marks.
