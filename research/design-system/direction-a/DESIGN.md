# @puzzle design language, direction A: Quiet Editorial ("Folio")

Files in this folder:

- `showcase.html`: core/demo re-presented. The CORE block is byte-identical to the demo's.
- `thumbnail.html` and `thumbnail.png` (1200×630).
- `shots/`: 72 screenshots from the real artifact viewer, plus `emulator-report.json`.
- `qa/contrast-check.js` and `qa/emulator-harness.js`.

## 1. Manifesto

@puzzle is a small press. Every game is printed as a **plate**: a tipped-in colour print set into a quiet page of paper and ink. The page does the hosting: one serif voice, one grotesque for the apparatus, generous margins, hairline rules, and no colour at all. The plate carries the game's whole world: its light, its material, its sounds and its colour. The page never competes with it, because the puzzle is the only colour on the page. Our luxury is restraint that has been worked out to the pixel. A title page you can read in two seconds. A running head that makes room once you start. A contents page instead of a toolbar. A colophon instead of confetti. And when you solve a puzzle, the paper itself is pressed: a colourless blind stamp, plus a pencilled line saying when and how. The page should feel worth keeping, and nothing on it shouts.

## 2. Principles

1. **The puzzle is the only colour.** Chrome has zero hue. It uses paper, ink and graphite in light and dark. Each world gets exactly one colour onto the page: its ribbon. Errors, danger and success are typographic (italic, a double rule, ✓). They are never red, amber or green.
2. **The first frame is the poster.** The title page is a composed still: title, a standfirst of 25 words or fewer, the plate, the edition line and one primary action. The board is real and playable from the first frame (a tap on it begins). Motion only lifts the tissue off a picture that is already there.
3. **Words, not icons.** Every visible control is a word set in Hanken Grotesk. On a phone, only three are visible: Undo, Hint, Contents. Redo appears only when there is something to redo. The rarer verbs live in Contents.
4. **The page settles; only the world may bounce.** Chrome motion eases out and never overshoots (`--ease-settle`). Springs and playful overshoot belong inside the plate, where the world owns the material.
5. **Hierarchy is set, not decorated.** Size, italic, small caps, tracking and rules do the work. There are no shadows except the slip shadow of a laid-on sheet and the deboss of the platemark. Numerals are tabular wherever they change.
6. **Ceremony is earned, then gets out of the way.** The solve is a pressing, not a party: about 1 s to the colophon, and any tap skips. Nothing is celebrated after a Reveal. Nothing manipulates: no streak guilt, no near-miss copy.
7. **One shell, many worlds.** A world may set only `--w-*` tokens, styles inside `.print`, two sound verbs and two motion verbs. Everything else is the house, the same in every game. That is what makes @puzzle recognisable.

## 3. Tokens

All values live in the unlayered `<style>` of `showcase.html`, so they beat core's `@layer pz` without `!important`. Core's `--pz-*` tokens are mapped onto the shell tokens, so every core component (dialogs, settings, toasts, the error box) speaks in the house voice.

### 3.1 Colour: the day edition (light)

| Token | Value | Role | Contrast (WCAG 2.2) |
|---|---|---|---|
| `--paper` | `#F3F2EE` | page ground; uncoated, near-neutral (never cream) | — |
| `--sheet` | `#FBFAF8` | a brighter slip laid on the page: dialogs, sheets, toasts | — |
| `--sunk` | `#E9E8E3` | plate tone inside the platemark; pressed buttons | — |
| `--ink` | `#1A1B1F` | blue-black ink: titles, body, primary fill, focus ring | 15.36 paper · 16.49 sheet · 14.02 sunk |
| `--ink-2` | `#45464C` | standfirst, status note, dialog prose | 8.39 · 9.01 · 7.66 |
| `--ink-3` | `#65666B` | captions, eyebrows, folio, leaders' keys | 5.11 · 5.49 · 4.67 |
| `--graphite` | `#55565B` | the pencilled edition line | 6.54 on paper |
| `--rule` | `#D6D4CD` | hairlines (decorative only) | 1.3 (not relied on) |
| `--rule-ui` | `#7B7A7E` | borders that carry meaning (buttons, switches, radios, leaders) | 3.80 · 4.09 · 3.47 |
| primary button | `--paper` on `--ink` | Begin, Next | 15.36 |

### 3.2 Colour: the night edition (dark)

The night edition is black album stock with white ink. It was re-solved for dark, not inverted.

| Token | Value | Contrast |
|---|---|---|
| `--paper` / `--sheet` / `--sunk` | `#161615` / `#201F1D` / `#0F0F0E` | — |
| `--ink` | `#EDEBE5` | 15.19 · 13.81 · 16.09 |
| `--ink-2` | `#BDBBB4` | 9.43 · 8.57 · 9.98 |
| `--ink-3` | `#94928C` | 5.82 · 5.29 · 6.16 |
| `--graphite` | `#A9A7A0` | 7.52 |
| `--rule` / `--rule-ui` | `#2F2E2B` / `#75736C` | rule-ui 3.82 · 3.47 · 4.04 |

**Theme timing.** The dark values apply on `:root[data-pz-mode=dark]`, set by core's theme from the host's late `data-theme`. Before `data-pz-mode` arrives, they also apply on `:root[data-theme=dark]` and on `prefers-color-scheme: dark`. A late theme never flashes the wrong paper.

**High-contrast colours** (Settings, `data-pz-colors=contrast`): `--rule-ui` and `--rule` become ink, and inside the plate every tile edge becomes the world's ink.

**Elevation colours.**

| Token | Light | Dark |
|---|---|---|
| `--emboss-hi` | white .95 | white .075 |
| `--emboss-lo` | warm black .20 | black .70 |
| `--emboss-soft` | .07 | .35 |
| `--scrim` | rgba(24,24,22,.30) | black .55 |

The stamp's own pair is `--st-lo`/`--st-hi`: .34 and 1 in light, .95 and .26 in dark.

All 63 meaningful pairs pass. `node qa/contrast-check.js` re-reads the shipped CSS and fails on any regression.

### 3.3 Type

| Role | Font | Size / line | Weight, style | Notes |
|---|---|---|---|---|
| Display XL (desktop title page) | Newsreader, opsz 72 | 88 / .92 | 400; last word italic | tracking −.026em |
| Display (phone title page) | Newsreader, opsz 72 | 54 / .98 | 400 | −.022em; `text-wrap: balance` |
| Running title (phone play) | Newsreader, opsz 36 | 27 / 1.1 | 400 | desktop play: 64 |
| Colophon title | Newsreader italic, opsz 60 | 40 (phone 34) | 400 | "Solved." |
| Dialog title | Newsreader, opsz 36 | 28 / 1.1 | 400 | small-caps eyebrow above |
| Standfirst | Newsreader, opsz 16–24 | 17 / 1.45 (desktop 21 / 1.4) | 400 | ink-2, 30ch max |
| Prose (help, rules, dialogs) | Newsreader, opsz 16 | 17 / 1.5 | 400 | drop cap 3.05em on the first paragraph |
| Status note, toasts | Newsreader italic | 16 / 1.45 | 400 | ink-2 |
| Pencilled edition line | Newsreader italic, opsz 14 | 15–16 | 400 | graphite |
| Stats numerals | Newsreader, opsz 48 | 34 (phone 28) | 400 | `tabular-nums lining-nums` |
| UI labels, buttons | Hanken Grotesk | 15 / 1 | 600 | +.015em |
| Small caps (eyebrows, edition line, legends) | Hanken Grotesk | 13 / 1.25 | 600 | uppercase, +.12em; tabular |
| Timer | Hanken Grotesk | 17 / 1 | 500 | tabular, fixed 3.2em box (never jitters) |
| Share specimen | ui-monospace stack | 13.5 / 1.4 | 400 | glyphs line up in any font |
| Wordmark | Newsreader italic | 18 (desktop runhead) | 400 | `@` in roman, ink-3 |

- **Minimum size:** 13 px for any text, 15 px for any control.
- **House style:** the last word of every game title is set in italic ("Shade *count*").
- **Licences:** Newsreader (Production Type) and Hanken Grotesk (Alfredo Marco Pradil) are SIL OFL 1.1, linked from Google Fonts. The world caption faces are Pinyon Script (Nicole Fally) and Fredoka (Milena Brandão), both OFL. They are requested with a `text=` subset of about 2 KB.
- **Fallbacks:** Iowan Old Style, Palatino, Georgia for the serif; system-ui for the grotesque. The page reads correctly before the fonts arrive.

### 3.4 Space, radii, elevation

- **Spacing:** a 4 px base.

  | Token | `--s1` | `--s2` | `--s3` | `--s4` | `--s5` | `--s6` | `--s7` | `--s8` | `--s9` |
  |---|---|---|---|---|---|---|---|---|---|
  | px | 4 | 8 | 12 | 16 | 24 | 32 | 48 | 64 | 96 |

  - Page gutters: 16 px on a phone; 24 px on desktop, with the recto text indented 64 px from the gutter.
  - The recto measure is 31rem.
- **Radii:**
  - `--r0` 0: rules and the toolbar.
  - `--r1` 2 px: buttons, dialogs, the plate.
  - Pill: switches only.
  - Worlds choose their own tile radii (Lantern 3 px, Tidepool 30%).
- **Elevation.** There are exactly three levels:
  1. **Page.** No shadow.
  2. **Plate, debossed into the page.** `inset 1.5px 1.5px 0 emboss-lo, inset -1px -1px 0 emboss-hi, inset 3px 3px 6px emboss-soft`, plus a 1 px outer highlight. Light comes from the top left.
  3. **Slip, a sheet laid on the page** (dialogs, sheets, toasts). `--slip-shadow` is a 1 px contact shadow plus a 40 px, −24 px spread shadow at .38. It is never a big soft glow.
- **Platemark:** `--pm` is 10 px of `--sunk` between the deboss and the print.
- **Caption strip:** `--cap-h` is 44 px. It scales down with the plate: `clamp(30px, 12.5cqi, 44px)`.

### 3.5 Motion

| Token | Value | Use |
|---|---|---|
| `--d-tick` | 90 ms | button press (translateY 1 px + sunk fill) |
| `--d-quick` | 160 ms | hover, radio and switch state, arrow nudge |
| `--d-sheet` | 280 ms | dialog or sheet slip-in (translateY 18 px → 0, opacity) |
| `--d-turn` | 420 ms | ribbon retract, plate crossfade, title FLIP (460 ms) |
| `--d-stamp` | 520 ms | the blind stamp rising |
| `--d-lift` | 1000 ms | the tissue guard lifting (after a 380 ms hold) |
| `--ease-settle` | `cubic-bezier(.22,.8,.24,1)` | everything in chrome: fast out, long settle, no overshoot |
| `--ease-press` | `cubic-bezier(.55,0,.75,.2)` | the stamp and the platen: an accelerating press |
| `--ease-lift` | `cubic-bezier(.3,0,.1,1)` | the tissue |
| ripple stagger | 45 ms per ring (core `rippleStep`), capped at 900 ms | the world's solve wave |
| world spring | `cubic-bezier(.34,1.4,.64,1)`, 260 ms | tile bloom: worlds only |

- **Exits:** dialogs close at once (core's native `<dialog>`). Only entries animate: a sheet arriving is information, a sheet leaving is not.
- **Reduced motion** (core's `data-pz-motion=reduce`, from the Motion setting or the OS): every duration becomes 0. The tissue is never shown, and the stamp and the pencil line fade in over 150 ms. The FLIPs are skipped and the colophon opens at 300 ms. Sound and information are unchanged.

## 4. Components

All are built from core's own DOM (`PZ.shell`). The FOLIO layer only adds elements and arranges them: no game logic moves.

**Page grid.** `header` and `footer` are dissolved (`display: contents`), so every part sits on one CSS grid whose areas change with `.pz-root[data-folio]`:

| Folio | Phone areas (top to bottom) |
|---|---|
| `title` | run · title · stand · **stage** · ed (+ plate selector) · begin |
| `play` | title+run · ed · **stage** · note · ctrl · tools · folio |
| `solved` | title+run · ed · **stage** · after · tools · folio |
| `colophon` | title+run · ed · **stage** (exactly the room left above the sheet) |

On desktop (container ≥ 900 px) the page becomes a **two-page spread**:

- **Verso:** the plate, sticky, 100 dvh tall.
- **Recto:** the type, 31rem measure.
- **Gutter:** a 64 px shade, 1 px at 51.9%.

**Loading (empty state).** Before JS runs, `#pz-app:empty` shows the italic words "Setting the page" with a hairline being set across under them (1.4 s loop, no spinner).

**Running head.** It holds the wordmark `@puzzle` (italic serif, with a roman ink-3 `@`), the issue number in small caps, and the timer.

- On the phone title page it is a full row.
- In play, the title shrinks into the left of the row and the timer takes the right.
- On desktop it carries all three, over a hairline rule.

**Title page.**

1. Running head.
2. Title (54/88 px).
3. Standfirst: the rules in 25 words or fewer, ink-2.
4. The plate.
5. Edition line: the date in small caps, plus the plate selector when more than one world ships.
6. **Begin today's puzzle →**: ink fill, 52 px tall. It reads "Continue · 3 of 9 true" when a save exists.
7. **How to play**: underlined text, 44 px target.

There are no other controls on this page. A tap on the board also begins. The title-to-play change is a FLIP: the title scales into the running head (by font-size ratio), the plate moves into place (460 ms), and the ribbon retracts (420 ms).

**Plate.** It has four layers, which are the world's frame:

1. Platemark: the deboss on `--sunk`, 10 px.
2. Print: the world's ground and board.
3. Caption strip: the world's name in its own display face (left) and "PLATE I" in small caps (right).
4. Ribbon: 18–22 px wide, swallowtail cut, in the world's ribbon colour.

The ribbon hangs from above the plate and ends in the print's top margin, so it never covers a tile. It shows on the title and solved pages and is retracted during play.

- **Sizing:** `min(100%, 100cqi, 100cqb − caption, 620px)`, so it is always square-led and never scrolls.
- **Tissue guard:** on a first visit only, a translucent sheet (.62) lifts off the plate (380 ms hold, 1000 ms lift). The board is visible through it the whole time.

**Status note.** Italic serif, centred on a phone and left-aligned on the recto. It carries progress ("5 of 9 numbers are true"), hints and errors as words. On the solved page it is hidden visually but stays readable to screen readers, because the pencilled edition line has replaced it.

**Game control (the game's own).** The tap-mode switch is a two-cell segmented control:

- hairline cells, with the selected cell in ink fill;
- a small-caps legend ("A TAP");
- the real radio covers the whole 44 px cell.

**Toolbar.** A row of words under a hairline: **Undo · Hint · Contents**.

- Separators are 1 px rules, 20 px tall.
- Redo is present but hidden until it has something to redo.
- Disabled tools turn ink-3; on the solved page they are removed.
- Targets are 48 px tall. On desktop the row is left-aligned and ruled top and bottom.

**Contents (replaces Restart / New / Settings / Help).** A bottom sheet on a phone and a centred slip on desktop, set as a book's table of contents:

- each line has a serif title, a dotted leader in `--rule-ui`, and a "page number" (the key: `?`, `Comma`, `W`; a `→` on touch);
- under each title is an italic one-line description;
- lines are 56 px tall and the first gets focus;
- the lines are Start again (with an Undo toast), Another puzzle, How to play, Settings, Change the plate.

**Dialogs (help, settings, new puzzle, custom).**

- **Form.** A slip of `--sheet` with a 2 px radius, the slip shadow and a 28 px serif title. On a phone it is a bottom sheet with a 36×3 px grab bar, 88 dvh tall at most.
- **Eyebrow.** A small-caps line above the title names the game (`h2[data-eyebrow]`).
- **Help.** A page of prose with a drop initial, then "Controls" as em-dash lists.
- **Settings.** A printed form:
  - radios drawn as 20 px rings with an ink dot;
  - switches are 40×24 ink pills;
  - fieldsets are separated by hairlines;
  - every row is a 44 px label.
- **Action lists.** Four or more actions become a ruled list, with "· recommended" in italic after the primary.
- **Danger.** Danger buttons use a 3 px double rule. They are never red.

**Toasts.** A narrow slip in italic serif, 48 px tall, above the toolbar (bottom 76 px). An optional action button is 44 px. The `ok` tone adds a ✓ glyph; there is never a coloured stripe.

**Error states** (core's `.pz-note[data-pz-fail]`) are an **Erratum** slip:

- a small-caps "Erratum" label;
- a double rule on top;
- serif text that names the CONFIG field to fix.

The page never goes blank: the early trap in `<head>` also reports script errors.

**Hints.** The hinted tile gets a 3 px outline in the world's focus colour (offset 3 px). The tile whose number explains it gets a 2 px dashed outline. The reason appears in words in the status note.

**Focus.**

- **Chrome:** a 2 px solid ink outline, offset 3 px, with no glow.
- **Board:** the world's focus colour, 3 px, offset 2 px.
- **Keyboard cursor:** shown only with keyboard focus (`:focus-visible`), never after a tap.

**Colophon (win panel).** Set like the last page of a fine book:

1. Eyebrow "COLOPHON · NO. 344".
2. Italic "*Solved.*".
3. A three-column stats rule: Time · Moves · Hints. Small-caps labels and 34 px serif tabular numerals, ruled ink on top and hairline below.
4. The local record line, in italic: "Solved in this browser: 3. Best time 1:42."
5. The share specimen (desktop).
6. Close · Copy result · **Random puzzle**.

Placement:

- **Phone:** a bottom sheet with a transparent backdrop. The plate FLIPs into exactly the room above it, so plate, stamp, pencil line and colophon read as one page.
- **Desktop:** it lies on the recto under a half scrim; the plate stays whole and unscreened on the verso.
- **Narrative templates:** they put their single solve beat (60 words or fewer) in the record line's place.

**Solved page.**

- The plate keeps its stamp and pencil line, and the ribbon returns.
- **Another puzzle →** (ink) and **Copy result** appear after the colophon has been read.
- Only Contents remains in the toolbar.

**Stats.**

- **Per solve:** time, moves and hints.
- **Per browser:** solved count and best time, stored in guarded `localStorage`. Nothing is shown when storage is refused.
- **Never:** streaks or "don't break the chain".

**Share card.** Spoiler-free and ink-only:

- the title with "No. 344", then time · moves · hints;
- a 5×5 grid of change-heat in `○ ◐ ●` (never the answer);
- the link when `shareUrl` is set.

The screen-reader alternative is core's plain sentence. The dialog shows it as a typewritten specimen labelled "SHARE CARD · NO SPOILERS".

**Plate selector.** "PLATE I OF II →" sits on the edition line, as a 44 px text button.

- It is shown only when a game ships more than one world (the showcase does; most games will not).
- Its accessible name starts with its visible words (WCAG 2.5.3).
- It crossfades the print over 160 + 360 ms with the page-turn sound.

## 5. The solve moment, second by second

| t (ms) | Board | Page | Sound |
|---|---|---|---|
| 0 | The last tile lands with the world's own `place` sound and bloom. Input locks. The timer stops. | — | world `place` |
| 0–120 | Held breath. Nothing moves; the eye confirms the board is right. | — | — |
| 120 | The world's wave runs out from the last move, 45 ms a ring (Lantern: each lantern swells 7% and settles, its light passing over the paths; Tidepool: tiles bob 7 px). | — | — |
| 420 | — | **Impression**: the plate is pressed 1.2% into the paper and released (420 ms, `ease-press`). | `press`: platen thump (74→52 Hz sine, 280 ms, plus a low-passed knock) |
| 560 | — | The blind stamp rises out of the paper (520 ms; scale 1.12 → .985 → 1, no ink). The pencil writes "Solved in 4:12 · no hints · No. 344" left to right (760 ms clip). Page state: `solved`, so the toolbar clears. | — |
| 600 | — | — | `solve`: a slow rolled chord, D3 A3 F♯4 A4 D5, 95 ms apart, with a soft octave partial; about 2 s tail |
| 950 | — | **Colophon** slips up (280 ms, page-turn sound). Phone: the plate FLIPs into the room above the sheet (380 ms). Focus goes to "Random puzzle". | `sheet` |
| ~2600 | — | The chord's tail ends. | — |

- **Skipping:** any tap or key from 0 to 950 ms jumps straight to the stamped state with the colophon open.
- **Reduced motion:** no wave, no press. The stamp and the line fade in (150 ms), and the colophon opens at 300 ms.
- **After a Reveal:** core's plain summary, with no stamp, no chord and no share.
- **Pacing:** research puts the card at about 700 ms. Folio holds it to 950 ms on purpose, because the stamp is the reward and must be seen first. Every tap skips.

## 6. Sound personality: paper, graphite, a press

All sounds are synthesized with Web Audio through core's recipe kit (`PZ.feel.init({ sounds })`; `a.tone`, `a.noise`). They use the master compressor and the 12-voice cap, and nothing plays before a user gesture. The shell's sounds are the same in every game. A world adds only its board verbs.

| Name | Recipe | Character |
|---|---|---|
| `sheet` | noise 230 ms, bandpass 1250 Hz q .7, attack 70 ms, gain .045; plus noise 110 ms highpass 3200 Hz at +90 ms, .02 | a page turned: dialogs, Contents, the plate selector, Begin |
| `undo` | noise 46 ms bandpass 2300 q 1.6 (.05) + triangle 560→470 Hz 70 ms (.025) | an eraser stroke |
| `hint` | two triangle ticks at 1319 Hz (E6), 45 ms, 70 ms apart, .028 | graphite tapping the margin |
| `error` | triangle 196 Hz 90 ms (.09) + lowpass noise 24 ms at 700 Hz | a dull knock on wood, never a buzzer |
| `edge` | triangle 165 Hz 40 ms | the cursor meets the edge |
| `press` | sine 74→52 Hz 280 ms (.24) + lowpass noise 38 ms at 420 Hz (.14) + triangle 182 Hz 60 ms | the platen closing |
| `solve` | sines at MIDI 50, 57, 66, 69, 74, delays 0/95/190/285/420 ms, 2.3–1.7 s, attack 14 ms, each with an octave partial at 22% gain | a rolled chord, unhurried |

**World verbs (board only).** Each verb climbs a pentatonic step with progress.

- **Lantern night:**
  - `place` = a match strike (highpass noise 26 ms at 5.2 kHz), then a glass lantern: a sine on the step, plus a 2.76× inharmonic partial at 260 ms.
  - `remove` = a snuffed glide down a fourth.
  - `tap` (mark) = a 40 ms bandpass flick at 6.4 kHz.
- **Tidepool:**
  - `place` = a "bloop": a sine gliding 0.55× → 1.35× of the step in 110 ms, plus wet bandpass noise at 900 Hz.
  - `remove` = a short downward glide.
  - `tap` = a triangle droplet at C6.

## 7. How a game plugs in its world (the contract)

A world is a CSS block `.print[data-world=NAME]` plus a JS object with `{ name, meta, ribbon, sounds: { place, remove, tap }, bloom, wave }`.

**A world MAY set:**

- **Board colours:**
  - `--w-ground`, `--w-ground-2`: the print's ground; gradients and textures are allowed here, behind tiles only.
  - `--w-cell`, `--w-edge`: tile fill and edge. The edge must reach 3:1 against the ground.
  - `--w-ink`: numerals, 4.5:1 on the cell.
  - `--w-fill`, `--w-on-fill`, `--w-fill-ring`: the shaded state. It needs 3:1 against the cell, and its numeral needs 4.5:1.
  - `--w-mark`, `--w-bad`: 3:1 on the cell.
  - `--w-focus`: 3:1 on both grounds.
- **Caption and ribbon:**
  - `--w-caption`, `--w-caption-2`: 4.5:1 on the ground.
  - `--w-cap-font`, `--w-cap-size`: the world's one display face, used for the caption only.
  - `--w-ribbon`: the one colour allowed onto the page.
- **Board layout and numerals:** `--w-pad`, `--w-gap`, `--w-num-font`.
- **Styles inside `.print`:** tile radius, inner shadows, the shaded tile's treatment, a ground texture, the mark's shape.
- **Sound verbs:** `place`, `remove`, `tap`.
- **Motion verbs:** `bloom` (one tile, 260 ms; springs allowed) and `wave` (the solve ripple keyframes).

**A world MAY NOT:**

- change the paper, the ink, the type of the page, the spacing or the platemark;
- restyle any button, dialog, toast, toolbar, focus ring outside the plate, the stamp, the pencil line or the colophon;
- add a second colour to the page, put text over a texture or gradient, or animate anything outside `.print`;
- change the solve structure: it supplies the wave, never the timing.

Core's `--pz-*` board tokens are derived from `--w-*` inside `.print` only, so a world cannot leak.

**Proof.** The same puzzle and code ship with two opposite worlds:

- **Lantern night:** emissive, dark, a script caption, serif numerals. A lit lantern's light spills into the paths of its own 3×3 block, drawn beneath the tiles and never over text.
- **Tidepool:** reflective, bright, a rounded grotesque, sand tiles, coral shaded tiles.

The shell around both is identical in all 16 combinations of world, theme and width.

## 8. Gallery thumbnail

Rules (`thumbnail.html` renders them at 1200×630):

1. Paper ground, with a faint centre gutter so the card reads as an open book. No UI chrome and no screenshot.
2. The plate is centred, so a 1:1 centre crop keeps the whole board. The words may break at the crop; the plate never does.
3. The title is set either side of the plate, 116 px Newsreader, last word italic. At a 380 px card it is still 37 px.
4. The board is shown mid-solve (6 of 7 lanterns lit), never a real day's answer.
5. A running head (`@puzzle` and "A daily logic puzzle") and a small-caps foot. Both are decorative at card size and legible at full size.
6. The only colour is the plate and its ribbon. The ribbon hangs in the margin band, never over a tile.

## 9. Deliberately left out

- **Confetti, particles, screen shake on win, fireworks.** Core's `PZ.feel.win` (ripple plus confetti) is not called. The stamp replaces it.
- **An accent colour in chrome, coloured toasts, red errors and green success.** Meaning is carried by words, italic, glyphs and rules.
- **Icon-only toolbars** and icon glyphs in dialog actions. Core's SVG icons are hidden.
- **Restart, New, Settings and Help as permanent buttons.** They live in Contents, one tap away.
- **Big soft drop shadows, glassmorphism, gradients behind text, purple gradients, and cream + serif + rust.** The paper is near-neutral grey-white, the ink is blue-black, and the only warm colour belongs to a world.
- **Springs, bounce and overshoot in chrome.**
- **Streaks, daily-chain guilt, near-miss messages and countdowns to the next puzzle.**
- **Background music.** The plate's own sounds are enough, and silence is rest.
- **A splash screen or loading spinner.** The title page is the first frame.

## 10. QA evidence

**Viewer runs.** These used the real artifact viewer (frame-emulator), anon viewer, on ports 6011/6012. There were 8 runs: 2 worlds × light/dark × 390/1240.

- **Steps.** Every step was a real click, verified from page state:
  1. Begin, four correct tiles and a right-click mark.
  2. Contents, then Escape.
  3. Contents → How to play.
  4. Contents → Settings.
  5. Hint.
  6. Finish the board.
  7. Shoot the impression and the colophon.
  8. Close it and shoot the solved page.
- **Results.**
  - 0 page errors and 0 horizontal overflow across all runs.
  - 0 targets under 44 px in every state, with one exception: the 25 locked tiles behind the phone colophon (31–38 px). They are inert under the modal and the game is locked.
  - The frame was 390×711 or 390×752, and 1240×752.
- **Reduced motion** was set through the game's own Motion setting (`shots/lantern-light-390--5-reduced-motion-at-950ms.png`).

**Fixes found by critique and made** (three rounds):

1. The ribbon covered a tile. It now ends in the print margin.
2. Marks were invisible. The dot is now drawn.
3. The phone colophon hid the plate and scrolled. The stage is now measured from the sheet, and the plate FLIPs into the room above it.
4. A storage leak between runs: the frame's storage is partitioned, so the harness now wipes it from inside.
5. Settings radios were squeezed beside the floated legend. Fixed.
6. The desktop recto scrolled in play.
7. The colophon was centred over the plate. It is now on the recto.
8. Share glyphs rendered as broken half-moons. The specimen is now monospace.
9. Hints were hidden by Tidepool's tile shadow. They now use an outline.
10. The plate selector was covered by the edition line, so it could not be tapped. Fixed.
11. Contrast fixes:
    - the Lantern edge on the light ground went from 2.85 to 3.49;
    - Tidepool edges went from 1.9 to 3.76 and 3.68;
    - the Tidepool dark caption went from 4.45 to 5.50.
12. The solve was tightened from 1450 ms to 950 ms.

**Not verified here.** Sound was only checked for errors, never by ear. Real touch input was not tested (the emulator gives mouse clicks with coarse-pointer media). Windows high-contrast mode was not checked.
