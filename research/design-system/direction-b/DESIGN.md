# Direction B: Case & Inlay

**The @puzzle shell as a made object.** Direction seed: TACTILE OBJECT.
**Files:**
- `showcase.html`: the core demo restyled. Same engine, same `pz-core`; both script blocks are byte-identical to `core/demo/index.html`.
- `thumbnail.html` and `thumbnail.png`.
- `shots/`: screenshots from the real artifact viewer.

**Date:** 2026-12-10.

---

## 1. Manifesto

Every @puzzle game arrives in the same case: a slab of warm porcelain grey, lit from one window at the top left, with a recessed well cut into it. The game is an **inlay** seated in that well: a cobalt-glazed kiln panel one day, a tray of soil and seedlings the next. The case never changes and never competes. It has no hue, no texture and no gradient behind a word. It only has depth: a lit top edge, a 1 px rim, a hard flat cast, and keys with real skirts that sink 3 px and spring back on a measured spring. You can hear them click. The words are few and plain. The numbers are tabular and never move sideways. When you finish, the inlay *seats*: it drops 2 px into the well and is ringed in its own colour. One band of light crosses it, and a ticket slides out of the case with your time, your moves and a print of how you got there. Tactile here does not mean wood grain, leather or screws. It means the order things move in: press, travel, settle, click.

## 2. Principles

1. **The case is achromatic; the inlay is the only colour.** Case, keys, type and dialogs use warm zero-hue greys, under 4% saturation. Every hue on screen belongs to the world, so two games never look like the same brand in different paint.
2. **Depth is drawn with edges, not blur.** A recipe is a lit top edge, a 1 px rim, a contact line and a hard offset cast. There are no large soft shadows, no gradients behind text, no grain bitmaps and no glass. A digit always sits on a flat, solid colour.
3. **Every control is a key, and a key has travel.** On `pointerdown` the cap drops 3 px in 50 ms and its 4 px skirt collapses to 1 px. On release it springs back over 417 ms (ζ .60, 8.7% overshoot) with a dry click. Disabled keys stay sunk at 42% opacity, so "not now" is a physical state.
4. **Fewer keys on the face.** In play the phone shows exactly five controls: Undo/Redo (one rocker), Hint, the tap-mode switch and Menu. Restart, New puzzle, Record, Settings and Help live in the Menu drawer. Nothing that destroys work sits next to something you press often.
5. **The board is never covered while it matters.** On desktop every card docks over the side panel, so the well stays visible. On phones dialogs are bottom drawers that leave the title and the top rows of the inlay in view.
6. **The solve is a physical event, then a souvenir.** The sequence is hold, seat, glint, ripple, ticket. It has no confetti, no particles and no bigger number. The keepsake is a *print*: a spoiler-free map of how often each tile changed.
7. **Restraint is measured.** Every colour pair has a computed ratio (§3.1), every target is at least 44 px, reduced motion is a designed state, and the whole page is 276 KB with no WebGL.

---

## 3. Tokens

All shell tokens are `--c-*` (colour), `--f-*`/`--t-*` (type), `--s*` (space), `--r-*` (radius), `--e-*` (elevation) and `--m-*` (motion). They are unlayered on `:root`, so they beat the core's `@layer pz`. They also feed the core's `--pz-*` tokens, so core-built parts (dialogs, toasts, the error card) inherit the material. A world may only set `--w-*` (§9).

### 3.1 Colour roles: shell

Contrast is WCAG 2.x relative luminance, computed by `scratchpad/dirb/contrast.js` from the live computed values. Required minimums: 4.5 for text, 3 for UI and graphics.

| Role | Token | Light | Dark | Used for |
|---|---|---|---|---|
| Table | `--c-table` | `#d5d3ce` | `#121211` | page ground |
| Cast | `--c-cast` | `#c3c1bb` | `#060606` | flat offset shadow of the case |
| Case | `--c-case` | `#f2f1ee` | `#242422` | the slab |
| Case lit edge / lower edge / rim | `--c-case-hi` / `-lo` / `--c-rim` | `#fff` / `#cbc9c3` / `#b4b2ac` | `#3d3c39` / `#0b0b0a` / `#050505` | edges only |
| Well (recess) | `--c-well`, `--c-well-lo` | `#e2e0db`, `#b8b6b0` | `#1a1a18`, `#060605` | the well, segment tracks, stat cells |
| Key cap / edge / skirt | `--c-key`, `-edge`, `-skirt` | `#fbfaf8`, `#d3d1cb`, `#8a8882` | `#32312e`, `#3e3d39`, `#0d0d0c` | keys |
| Ink | `--c-ink` | `#1c1b19` | `#efeeea` | all text, icons, focus |
| Ink 2 | `--c-ink-2` | `#55534d` | `#b4b2ab` | labels, captions, save line |
| Window / window ink / window ink 2 | `--c-window`, `-ink`, `-ink-2` | `#262624`, `#f1f0ec`, `#bcbab3` | `#0d0d0c`, `#efeeea`, `#a9a7a0` | the readout |
| Primary cap / on primary | `--c-primary`, `--c-on-primary` | `#1c1b19`, `#f6f5f2` | `#efeeea`, `#1a1a18` | the one primary key per surface |
| Card / card line | `--c-card`, `--c-card-line` | `#fbfaf8`, `#d9d7d1` | `#2b2b28`, `#45443f` | dialogs, drawers, ticket |
| Scrim | `--c-scrim` | `rgb(28 27 25/.34)` | `rgb(0 0 0/.55)` | centred and drawer dialogs (docked: `.07` / `.22`) |
| Focus | `--c-focus` | `#1c1b19` | `#efeeea` | 3 px outline, 3 px offset |
| Bad | `--c-bad` | `#b3261e` | `#ff8a7a` | danger text |

**Measured ratios (light / dark):**

| Pair | Light | Dark |
|---|---|---|
| ink on case | 15.24 | 13.39 |
| ink on card | 16.50 | 12.23 |
| ink on well | 13.05 | 15.01 |
| ink on key | 16.50 | 11.20 |
| ink on table | 11.50 | 16.15 |
| ink-2 on case | 6.81 | 7.33 |
| ink-2 on card | 7.37 | 6.69 |
| ink-2 on well | 5.83 | 8.21 |
| ink-2 on key | 7.37 | 6.13 |
| ink-2 on table | 5.14 | 8.83 |
| window ink on window | 13.30 | 16.75 |
| window ink 2 on window | 7.81 | 8.08 |
| on-primary on primary | 15.79 | 15.01 |
| bad on card | 6.27 | 6.20 |
| bad on case | 5.79 | 6.79 |
| focus ring against case / card / table / key | 15.24 / 16.50 / 11.50 / 16.50 | 13.39 / 12.23 / 16.15 / 11.20 |
| key skirt against case (informative) | 3.14 | **1.25** |

Notes on the dark key skirt:
- In dark mode a key's outline is not what identifies it. Its label or icon does that: ink on key is 11.2:1, and every key has an accessible name.
- Under SC 1.4.11, a text button does not need a contrasting boundary.
- This dependence is deliberate, and it is stated here rather than hidden.

**High-contrast setting** (`data-pz-colors=contrast`, chosen in Settings):
- `--c-ink-2`, `--c-key-edge`, `--c-rim` and `--c-card-line` all become `--c-ink`.
- Secondary text then reads 15.24:1 (light) and 13.39:1 (dark), and every key and card gets a full-ink outline.
- Worlds tighten too (§3.2).
- Under `forced-colors: active`, keys, cards and cells use system colours with real borders.

### 3.2 Colour roles: the two worlds

Each world sets the same slots. "Tile" is the empty cell, "fill" the placed state, "mark" the "stays empty" state, "plate" (Seedling only) the label a clue number sits on.

| Slot | Glazework light | Glazework dark | Seedling Tray (both modes, plate changes) |
|---|---|---|---|
| frame / grout | `#1b2c6b` / `#bcc5d3` | `#04070f` / `#0c1120` | `#150e0a` / `#21170f` (dark `#000` / `#1a120c`) |
| tile / hi / lo | `#fbfbf7` / `#fff` / `#cbd2de` | `#182033` / `#26304a` / `#0d1220` | soil `#3f2e22` / `#523d2e` / `#261b13` |
| ink (digits) | `#13286d` | `#dde5ff` | `#2a1d13` on plate `#f0e6cf` (dark plate `#ddd3bb`) |
| fill / hi / lo | `#2245b4` / `#5d7bdc` / `#12297a` | `#3f66e6` / `#7192f2` / `#2140a8` | moss `#4c8f3e` / `#6fae5c` / `#2e6125` |
| on fill | `#fff` | `#fff` | (digits stay on their plate) |
| mark | `#6f7a90` ring | `#95a0bb` ring | pebble `#a69e90` |
| bad / on-fill bad / bad ink | `#b4321a` / `#ffd7cc` | `#ff8d70` / `#2a0d06` | `#ff8f6e` dashed edge; `#9e2410` underlined digit |
| hint | `#c2560c` | `#ffae57` | `#f2c14e` |
| focus | `#0b1437` | `#fff` | `#fbf5e6` |
| print 1 / print 2 | `#b9c8f2` / `#2245b4` | `#33457e` / `#6f8ff0` | `#b7d9a6` / `#3c7a33` (dark `#2c4f24` / `#7dbb66`) |
| display face | Fraunces 600, SOFT 100, opsz 144 | same | Shrikhand 400 |
| motif on filled tiles | a four-petal stamp (light blue) | same | a sprout (light green) |

**Measured ratios:**

| Pair | Glaze light | Glaze dark | Seedling light | Seedling dark |
|---|---|---|---|---|
| digit on its surface (ink/tile; Seedling: ink/plate) | 13.04 | 12.93 | 13.19 | 10.99 |
| digit on fill (on-fill/fill) | 8.14 | 4.94 | n/a (plate) | n/a |
| fill vs tile (the state change) | 7.85 | 3.29 | 3.26 | 3.26 |
| mark vs tile | 4.16 | 6.20 | 4.87 | 4.87 |
| hint vs tile | 4.37 | 8.85 | 7.70 | 7.70 |
| bad vs tile | 5.93 | 7.19 | 5.79 | 5.79 |
| bad edge on a filled tile | 6.15 | 3.67 | n/a | n/a |
| bad digit on plate | n/a | n/a | 6.24 | 5.20 |
| plate vs soil | n/a | n/a | 10.41 | 8.68 |
| focus ring vs tile | 17.31 | 16.24 | 11.88 | 11.88 |
| focus ring vs grout (the ring sits on grout) | 10.32 | 18.81 | 16.17 | 17.00 |
| print 2 vs card | 7.81 | 4.64 | 5.00 | 6.20 |

**High contrast in the worlds:**
- **Glaze light:** fill `#102a8c` (11.69 vs tile; white digits 12.13) and mark = ink (13.04).
- **Glaze dark:** tile `#10151f` (fill vs tile 3.70; ink 14.56).
- **Seedling:** pebble `#e9e2d2` (10.01).

**Informative pairs, each handled by design rather than by colour:**
- **Hint ring on a filled glaze tile: 1.8:1.** A 2 px tile-coloured keyline sits inside the ring, so the ring borders the keyline at 4.37:1. Focus never hides a hint: the focused hint cell keeps both.
- **Focus ring next to a filled neighbour: 2.2:1 in light glaze.** The 3 px ring is drawn on the grout at a 1 px offset, with a grout keyline.
- **Print level-1 squares: about 1.5:1 against the card.** Each square carries a 1.2 px print-2 stroke at 4.6:1 or more. The print is `aria-hidden`; the share text carries the same data.

**Colour-blind safety.** Every state is coded three ways: hue, a lightness step, and a shape.
- **Filled:** a motif on empty filled tiles; on clue tiles the digit flips from dark-on-light to light-on-dark (glaze).
- **Mark:** an incised ring (glaze) or a pebble (Seedling).
- **Bad:** a dashed edge plus a corner badge (glaze), or an underlined digit (Seedling).
- **Hint:** a 4 px inset ring.
- **Current cell:** an outline that shows only while the grid has keyboard focus.

### 3.3 Type

| Token | Value | Use |
|---|---|---|
| `--f-ui` | Figtree, then system-ui, -apple-system, "Segoe UI", sans-serif | all words |
| `--f-num` | Figtree with `font-variant-numeric: tabular-nums` (the font has a real `tnum` feature, checked with fontTools) | every figure: timer, stats, clue digits |
| `--w-display` | set by the world | the plate title and the ticket title, nothing else; never numbers |
| `--t-small` | 14 px / 1.3, weights 500–600 | labels, captions, status, save line |
| `--t-body` | 17 px / 1.4–1.45, weight 400; keys 600 | body, keys |
| `--t-head` | 22 px / 1.2, weight 700 | dialog headings; the timer on phone; stat values |
| `--t-figure` | 34 px | record figures (Figtree tabular); ticket title (display face). Ticket figures use `--t-head` |
| plate title | 30 px phone (36 on the first screen), 40 px desktop (44 first screen) | world display face |
| clue digits | `700 calc(50cqi / cols)` of the well, which is about 33 px on a 390 phone and 54 px on desktop | Figtree tabular |

**Rules:**
- Nothing is smaller than 14 px. The audit found no text under 13 px.
- Four body sizes, plus the display title.
- Letter-spacing −.01em on display titles only.
- British spelling, no exclamation marks, and a hook of 12 words or fewer.

### 3.4 Space and radii

- **Space:** `--s1..s9` = 4, 8, 12, 16, 20, 24, 32, 40, 56 px.
- **Gaps:**
  - keys 8 px;
  - plate to well 10 px;
  - well to readout 12 px;
  - readout to keys 16 px;
  - case padding 14 px on phone, 26 px on desktop;
  - inlay gap and grout 4 px, padding 6 px.

| Radius | Value |
|---|---|
| `--r-case` | 24 px phone, 28 px desktop |
| `--r-well` | 18 px |
| `--r-inlay` | 12 px (cells 7 px) |
| `--r-key` | 14 px |
| `--r-card` | 22 px |
| `--r-chip` | 8 px |

Radii nest inward: case 28, then well 18, then inlay 12, then tile 7. Each inner radius is about the outer one minus the padding, so the curves stay concentric.

### 3.5 Elevation: material recipes

There is one light, from the top left. Casts fall down and to the right, flat, with **no blur**. The contact line is the only soft pixel.

| Recipe | Value | Reads as |
|---|---|---|
| `--e-case` | `inset 0 1px 0 case-hi, inset 0 -2px 0 case-lo, 0 0 0 1px rim, 0 3px 2px -1px rgb(0 0 0/.16), 16px 20px 0 -6px cast` | a slab with a lit top edge and a flat cast |
| `--e-well` | `inset 0 2px 0 well-lo, inset 0 3px 5px -2px rgb(0 0 0/.14), inset 0 -1px 0 case-hi, 0 1px 0 case-hi` | a recess cut into the slab |
| `--e-key` | `inset 0 1px 0 case-hi, 0 0 0 1px key-edge, 0 4px 0 key-skirt, 3px 8px 0 -2px key-cast` | a cap on a 4 px skirt |
| `--e-key-down` | the same with the skirt at 1 px and the cast at `1px 2px 0 -1px` | a pressed cap |
| `--e-card` | `inset 0 1px 0 case-hi, 0 0 0 1px rim, 0 3px 0 case-lo, 18px 22px 0 -8px rgb(28 27 25/.16)` | a stiff card lifted off the case |
| tile (world) | `inset 0 1.5px 0 tile-hi, inset 0 -3px 0 tile-lo` | a glazed tile or a soil plug: flat face, lit lip |

Dark mode keeps the recipes but swaps the values. Lit edges become `#3d3c39`–`#4d4c48`, and casts become near-black at .45–.6 alpha.

### 3.6 Motion

| Token | Value | Use |
|---|---|---|
| `--m-press` | 50 ms, `--m-in` `cubic-bezier(.4,0,1,1)` | key and tile press on `pointerdown` |
| `--m-fast` | 120 ms, `--m-out` `cubic-bezier(.2,.8,.2,1)` | colour changes (tile fill, disabled fade) |
| `--m-enter` | 200 ms | backdrop fades, plate fade-in |
| `--m-exit` | 160 ms (about 0.75× enter) | leaving |
| `--m-stagger` | 40 ms | keys rising into place when play starts |
| `--m-ring` | 45 ms per Chebyshev ring | the solve ripple |
| `--m-inout` | `cubic-bezier(.65,0,.35,1)` | the glint sweep |
| `--m-click` | spring k1100 c40, ζ .60, 8.7% overshoot, settles in 417 ms | key release, tile press-back, toast arrival, play-start rise |
| `--m-settle` | spring k300 c28, ζ .81, 1.1% overshoot, 550 ms | phone drawers rising, the inlay seating |
| `--m-drop` | spring k520 c30, ζ .66, 6% overshoot, 500 ms | desktop cards and the ticket sliding out |

Springs are sampled into CSS `linear()` with 25–33 stops (`scratchpad/dirb/spring.js`), so they need no JavaScript and can be seeked with WAAPI.

**Rules:**
- The player's own move applies in the same frame; motion decorates it afterwards.
- Machines (hint, world swap, ticket) animate over 300–600 ms.
- No frequent motion lasts longer than 420 ms.
- The whole solve lasts under 1.2 s.

**Reduced motion** (OS setting, or Settings → Motion → Reduce):
- Every transition is 0 ms and no WAAPI animation is created.
- The key skirt still collapses instantly, but the cap does not travel.
- The inlay is shown seated with no glint or ripple, and the ticket opens at about 300 ms with its figures final.
- Measured: 0 animations after Start, 0 during the solve, ticket at 351 ms.

---

## 4. Layout

**Phone (container under 900 px; tested at 360, 390 and 711–752 px tall).** The case stacks:
- the plate (title, puzzle label, a hook on the first screen only);
- the well, sized `calc(100cqi - 44px)`, so the board is about 89% of a 390 viewport;
- the readout;
- the keybed (in play) or the start bed (first screen and solved);
- the foot (save line and the `@puzzle` maker mark; hidden on the first screen to keep it to one screen).

**Desktop (container 900 px and up).** A landscape slab, centred on the page:
- the well on the left, `min(560px, 100dvh − 160px)` square;
- a 340 px panel on the right holding the plate, readout, a "how it counts" example card, the keys and the foot;
- the keybed is a 2×2 grid: Undo/Redo rocker and Hint on top, the mode switch and Menu below;
- every dialog docks over this panel at full case height, so the well is never covered.

**Phases** (`html[data-phase]`):
- `intro`: the first screen, with plate, hook, board and start bed;
- `play`;
- `solved`: set only after the solve moment, so the keys stay put (sunk and disabled) while the inlay seats.

---

## 5. Components

Every component uses only shell tokens. World tokens appear only inside the inlay, the display-face titles, the mode swatch and the print.

**Plate (header).**
- The world title in the display face, with the puzzle label under it ("Daily #344" or "Puzzle DDQ-VYJ", 14/600 ink-2).
- On the first screen a one-sentence hook sits below at 17 px.
- The plate is the only place the world's name appears.

**Well.**
- A recess (`--e-well`, radius 18, padding 9) that is the same in every game.
- The well is part of the case, not part of the game.

**Inlay (the board).**
- Grout with a 1.5 px frame ring; tiles with a lit lip; Figtree digits.
- Press: on `pointerdown` the tile moves `translateY(1.5px) scale(.965)` over 50 ms. On commit it springs back from `translateY(2px) scale(.94)` over 417 ms.
- Remove: a 1 px lift over 200 ms.
- Mistake: a 300 ms shake on the offending clue (core) with the error sound.
- No texture is ever drawn behind a digit. Seedling soil has a dimple only on cells with no clue; clue digits sit on a solid plate.

**Readout.**
- A dark instrument window (radius 12, min height 44, 56 on desktop).
- The timer is 22 px on phone and 28 px on desktop, tabular, 3.6ch wide, so seconds never shift the status.
- The status line ("5 of 9 stamps right", hint text, "Fired. Every stamp is right.") is 14 px at 7.8:1, after a hairline divider.
- It is the polite live region's visual twin.

**Keys.**
- At least 46 × 46 (44 × 46 icon keys on phones under 480 px), radius 14, `--e-key`.
- Labels are 17/600. Icons are 22 px with a 2.1 stroke.
- Primary: a dark cap (light cap in dark mode) with a black skirt. There is one per surface.
- Disabled: sunk and at 42%.
- Focus: a 3 px ink outline at a 3 px offset.
- Undo and Redo share one housing (the *rocker*): joined radii, with Redo tucked −6 px under Undo.
- Labels hide below 480 px; accessible names stay.

**Mode switch** (Glaze/Mark, Sow/Pebble).
- A recessed track holding two segments; the chosen segment is a raised key, 1 px proud.
- A 12 px world swatch marks fill and a 12 px ring marks the other mode.
- Under it are real radios with the core's fieldset and legend; each input covers its whole label (inset −3 px), so the hit area is the segment.

**Start bed.**
- **First screen:** a wide primary key ("Start today's panel", or "Continue the panel" after a move), then "How to play" and an icon Menu key.
- **Solved:** "Next puzzle" and "See your ticket".
- The first tap on the board also starts play, so the bed never gates input.

**Menu drawer.** Wide keys with icons:
- How to play;
- New puzzle;
- Your record;
- Settings;
- Start over (shown as disabled once solved);
- Close.

"Start over" is undoable: it shows a toast with Undo for 10 s.

**Dialogs.**
- All of them are the core's `<dialog>` with `showModal`, so focus is trapped and Escape closes. There is never an `alert`, `confirm` or `prompt`.
- **Phone:** a bottom drawer with a 40 × 5 px grip. It rises from `translateY(100%)` on `--m-settle` (550 ms), with the drawer sound.
- **Desktop:** a card docked over the side panel at full height. It drops in from `translateX(-28px)` and opacity 0 on `--m-drop` (500 ms). The scrim is only .07 so the board stays legible.
- **720–899 px:** a centred card dropping from −16 px.
- The scrim fades over 200 ms.

**Settings.**
- Radio rows (three options at most) become segmented tracks, each segment at least 42 px tall inside a 44 px-plus row.
- Switches are 56 × 44 with a keycap thumb: on = ink track, off = recessed.
- Volume is a range with a knurled thumb (26 × 30).
- Long labels are shortened through the core's `text.rows`, for example "Say edge".

**Help** (`shell.help` with a world-built body):
- the world's four rule lines;
- a recessed "how it counts" card (a 3 × 3 SVG example, one sentence);
- the core's controls list.

**Your record.**
- A 2 × 2 grid of recessed figure cells (Solved, Best time, Average, Day streak), with values at 34 px tabular (`--t-figure`).
- A "This week" row of 7 squares.
- **Empty:** "Nothing fired yet. Finish a panel and its time lands here." There are no streak-guilt words; the streak is only counted, never demanded.

**The ticket** (the win card, built from `shell.win`):
1. A title in the world display face, 34 px ("Panel fired" / "Tray sown").
2. The puzzle label, plus ", with help" if hints were used.
3. A dashed perforation.
4. The world's one solve line, a plain declarative sentence ("The blue holds. The kiln ticks as it cools.").
5. Three recessed figure cells (Time, Moves, Hints). They **count up** over 420 ms ease-out, 140 ms after opening. The `dd` keeps the final value in a visually hidden span, so screen readers never hear intermediate numbers.
6. The **print**: an n × n map of how many times each tile changed (none: outline; once: tint with a stroke; more: solid). It never shows the answer. A caption explains it.
7. Next puzzle (primary, full width, focused), Close, and Copy result. The share text is the core's spoiler-free grid in a hidden `pre`.

**Toast.**
- A dark window tag, bottom centre, rising on `--m-click` with a soft tick.
- 4 s by default; 10 s when it carries an Undo (Start over).
- An action button is at least 44 px tall. The toast never takes focus.

**Error state** (core `data-pz-fail`):
- A card on the table: heading, plain sentence, the config problems in a recessed list, collapsed technical details (44 px summary), and keys ("Try again" primary, "Start fresh").
- Shown in `shots/B-light-1240-14-error.png`, triggered by `#specimen-error`.

**Empty state** (`.pz-note.pz-empty`): the same card material; plain words saying what will appear and how.

**Loading:** there is none, deliberately.
- Script, styles and engine are inline, so the first painted frame is the finished first screen (the poster).
- Fonts use `display=swap` over metric-similar system fallbacks.
- The viewer shows its own loading veil before the frame paints. A second spinner inside would be noise.

**Specimen bar** ("Showcase inlay: Glazework | Seedling Tray") is showcase scaffolding, not part of the shell. It swaps the inlay:
- the panel lifts out (300 ms, up 8 px, then right 36 px, accelerating);
- the new one drops in (560 ms) with the seat thump.

---

## 6. The solve moment, beat by beat

Times are measured from the commit of the last correct tile (the click). Measured in the viewer with a seek-and-freeze hook (`__showcase.freeze(ms)`); stills are `shots/B-*-15-solve-mid*.png`.

| t (ms) | Sight | Sound | Notes |
|---|---|---|---|
| 0 | The tile commits: fill colour over 120 ms; press spring from `translateY(2px) scale(.94)` over 417 ms | world `place` (glaze: sine tink plus a 2.76× partial; Seedling: soil noise plus a rising pop) | the player's move lands in the same frame |
| 0 | Undo, Redo and Hint sink and dim; the board locks; the timer stops; status reads "Fired. Every stamp is right." | none | the keys go quiet: the case is "listening" |
| 0–120 | **Hold.** Nothing moves (hit-stop) | silence | |
| 120 | **Seat.** The inlay drops 2 px into the well on `--m-settle`, and a 1 px ring of the world's fill appears 4 px outside its frame, like a bezel | `seat`: 118→82 Hz sine thump plus lowpass noise, 130 ms | the signature beat: the inlay is *seated* |
| 160–810 | **Glint.** One 26%-wide band of light crosses the inlay at 100°, `--m-inout`, alpha .26 (dark .15) | none | over digits for at most about 200 ms each, once, while the board is locked |
| 200 → | **Ripple.** Every tile pops 1 → 1.06 → 1 over 320 ms, delayed 45 ms per Chebyshev ring from the last tile (5 × 5 corner: last start at 380 ms) | world `solve` from 200 ms: glaze, six pentatonic sine notes 70 ms apart plus a low C at 550 ms; Seedling, seven triangle notes 80 ms apart plus a low C | |
| 630 | **Ticket.** The phase becomes `solved` and the start bed replaces the keys. The ticket slides out: a drawer on `--m-settle` (phone) or docked on `--m-drop` (desktop) | `ticket`: 240 ms paper rustle (bandpass noise 1.9 kHz) plus a triangle tick at 230 ms | focus moves to **Next puzzle**; the dialog is named by its title |
| 770–1190 | **Figures count up** (420 ms, ease-out cubic) | none | |
| about 1200 | at rest | | total under the 1.5 s budget; a tap on any ticket key works from 630 ms |

**Reduced motion:** seat state at once, no glint or ripple, ticket at about 300 ms, figures final, sounds unchanged (sound is a separate setting).

---

## 7. Sound personality

**"Dry, small, close."** Every shell sound is short (14–240 ms), low-gain (.03–.17), with no reverb, no loop and no music. It is synthesized with the core's recipe kit (`a.tone(f, ms, {type, gain, attack, glide, delay})`, `a.noise(ms, {filter, freq, q, gain, attack, delay})`). Sound is off until the player turns it on, and the volume is in Settings. The shell's sounds are achromatic, like its colours; only the world's four sounds carry pitch identity.

| Name | When | Recipe |
|---|---|---|
| `key` | any key press (capture listener) | noise 14 ms bandpass 2.4 kHz q 1.4 g .05 + sine 170 Hz 45 ms g .06; both × a random ±3% pitch, so repeats never sound sampled |
| `drawer` | any dialog opens | lowpass noise 170 ms at 900 Hz, attack 40, g .045 + sine 96 Hz 120 ms at +60 ms |
| `seat` | the solve seat; a world swap landing | sine 118→82 Hz glide 130 ms g .17 + lowpass noise 28 ms at 520 Hz |
| `ticket` | the win card | bandpass noise 240 ms at 1.9 kHz q .6, attack 50 + triangle 1568 Hz 30 ms at +230 ms |
| `toast` | a toast arrives | triangle 1760 Hz 28 ms g .03 |
| `undo` / redo | history | two triangle notes 55 ms, 50 ms apart: down a minor third for undo, up for redo |
| `hint` | a hint is given | sines on MIDI 79 then 84, 160 ms, 70 ms apart |
| `error` | a new conflict | sine 196→160 Hz 150 ms + lowpass noise 30 ms at 300 Hz |

**World sounds** (four per world: `place`, `remove`, `tap` for mark, `solve`). The place note climbs a major pentatonic as more clues are satisfied (`pent(root, done)`), so progress is audible but nothing can clash.
- **Glazework:** ceramic. Sine tinks with a 2.76× inharmonic partial and an 8 ms 5.2 kHz tick.
- **Seedling:** soil. Lowpass noise 40 ms at 650 Hz under a short rising sine "pop" (f to 1.6f); triangle arpeggio for the solve.

---

## 8. Gallery thumbnail

`thumbnail.html` → `thumbnail.png` (1200 × 630, Playwright, fonts loaded). The composition rules:

1. **The case is the hero, centred.** It sits within the 630 × 630 centre crop (x 285–915), so a square crop still reads (checked: `scratchpad/dirb/thumb-crop-630.png`).
2. **A real board mid-solve.** The puzzle is a real daily (Glazework #344, all clues consistent with its solution), with a few tiles glazed, marks placed, and one tile **mid-press** with its focus ring. It is a moment of touch, not a finished board.
3. **The world's name in its display face**, at 64 px or larger (68 px Fraunces), plus the puzzle label. There is no other UI text: no keys, no readout, no URL.
4. **Two props, both cropped by the frame edge:**
   - the other world's inlay lying on the table (rotated −8°), proving the shell hosts more than one world;
   - a ticket (rotated +5°) with figures and a print, promising the souvenir.
5. **The table colour fills the ground.** Casts are flat offset shadows (16–26 px, no blur), with one light from the top left, as in the product.
6. **`@puzzle`** sits small (17/700, ink-2) bottom right: the only brand mark.
7. **Banned:** gradients behind text, glows, bokeh, device frames, hands, and screenshots pasted in.

---

## 9. Plugging in a world

A game is a world: an inlay plus words plus four sounds.

**A world MAY set:**

| Kind | What |
|---|---|
| Tokens | Only `--w-*`, on `:root[data-world=<id>]` and `:root[data-world=<id>][data-pz-mode=dark]`, plus an optional `[data-pz-colors=contrast]` variant: `--w-display`, `--w-display-wt`, `--w-display-axes`, `--w-frame`, `--w-grout`, `--w-tile`, `--w-tile-hi`, `--w-tile-lo`, `--w-ink`, `--w-plate`, `--w-plate-lo`, `--w-fill`, `--w-fill-hi`, `--w-fill-lo`, `--w-on-fill`, `--w-mark`, `--w-bad`, `--w-bad-on`, `--w-bad-ink`, `--w-hint`, `--w-focus`, `--w-share-1`, `--w-share-2`, `--w-motif` |
| Display face | One OFL face, for the plate title and the ticket title only |
| Cell art | Styling inside `.pz-stage > .pz-grid`: tile shapes, marks, motifs, plates. This is the only place a world writes selectors |
| Words | The `WORLDS.<id>` record: title, board noun, unit, hook (12 words or fewer), start and continue labels, cell-state words for screen readers, mode labels, status and solved lines, hint lines, cleared line, win title, the one solve line, four help lines, the example sentence, the empty-record line |
| Sounds | `place`, `remove`, `tap`, `solve`, in the recipe kit |

**A world MAY NOT:**
- set any `--c-*`, `--e-*`, `--m-*`, `--t-*`, `--r-*` or `--s*` token;
- style keys, dialogs, the readout, the plate layout or the case;
- add controls to the key bed, or put a second primary key anywhere;
- use its display face for numbers or body text;
- put texture, gradient or motif behind a digit;
- add a celebration beyond the shell's choreography (it may change only the `solve` sound and the solve line);
- run any motion when `data-pz-motion=reduce`.

**Acceptance checks** for a new world (run `contrast.js` with the world added):
- digit on its surface ≥ 4.5;
- fill vs tile ≥ 3;
- mark vs tile ≥ 3;
- hint vs tile ≥ 3;
- bad vs tile ≥ 3;
- focus vs grout ≥ 3;
- print-2 vs card ≥ 3;
- in light, dark and high contrast;
- every state also shape-coded;
- the rendered-text scan reports 0 issues.

**Distance check.**
- Glazework is a cobalt-on-white kiln panel. Its only accent is a kiln-orange hint, and it is not a navy-and-amber theme.
- Seedling is moss on dark loam with cream labels.
- Neither uses grey/yellow/green letter grids, beige number tiles, or a seven-colour piece set.
- The case uses no cream, no serif-and-rust, and no glass.

---

## 10. Left out on purpose

- **Particles and confetti.** On phones there is no gutter free of text, and a physical object does not explode. The seat and glint carry the joy.
- **Music and adaptive layers.** The shell owns effects only. A score belongs to a world, and is off by default.
- **Texture bitmaps** (grain, wood, felt, paper noise). They cost bytes, harm digit legibility and date quickly. Depth comes from edges.
- **Large soft shadows, glass, gradients behind text, emoji, coloured chrome.**
- **A visible Restart, Settings or Help key in play.** They moved into Menu (principle 4).
- **Odometer digit drums.** A 420 ms count-up on the ticket meets "numbers never jump" for about a tenth of the code.
- **A canvas share image.** The share stays text (spoiler-free grid plus link); the print is drawn in the DOM.
- **Streak pressure, near-miss copy, countdowns, interstitials.** The record counts; it never nags.
- **Dynamic time-of-day light.** One fixed window light. It is simpler, and it cannot fail contrast halfway through a ramp.
- **An idle ghost-hand demo.** That is world-level teaching, not shell.

---

## 11. Fonts and licences

All are loaded by one Google Fonts link (`display=swap`), and all are SIL Open Font License 1.1:
- **Figtree** (Erik Kennedy): 400, 500, 600, 700. Words and tabular figures.
- **Fraunces** (Undercase Type): 600 at opsz 144, SOFT 100. Glazework titles only.
- **Shrikhand** (Jonny Pinhorn): 400. Seedling Tray titles only.

If the font host is blocked, system-ui and Georgia take over. The layout uses no font-metric tricks, so nothing overlaps.

---

## 12. Verification

**Real artifact viewer**, following the `research/platform/emulator-qa.md` harness from a heredoc, on ports 6021/6022, owner viewer, 390 × 752 and 1240 × 752, light and dark:

| Round | Run | Result |
|---|---|---|
| 1 | `look-KwH2E2` | Found 24 px radios, 56 × 34 switches and a state leak between loads. Fixed: segmented settings, 56 × 44 switches, in-frame storage clear |
| 2 | `look-EH7fkD` | All clean. Critique led to the desktop example card, a lighter docked scrim, no dashed cursor after a mouse start, and no duplicate ticket code |
| Local regression | after round 2 | The example card's `.howto` display rule beat its own phone `display:none` and broke the phone grid. Fixed with a more specific selector before round 3 |
| 3 | `look-qwb3FC` | 4 matrix runs: 0 failed, 0 page errors, 0 horizontal scroll, **0 targets under 44 px (30 each)**. Tour: 7 states (first screen, play, menu, glaze ticket, seed play, settings, seed ticket) × 4 combos, plus mid-solve, keyboard, help, record (empty and filled), toast and error. That is 40 shots, every one with 0 small targets and no horizontal scroll. Only log line: the intentional config error on `#specimen-error` |
| 4 | `look-rErcDF` | Solve frozen at 470 ms in 4 combos: seat, glint and ripple present, keys sunk. After release: phase `solved`, ticket open, focus on "Next puzzle" |

**Keyboard** (round 3):
- Enter on Start moves focus to the grid ("1, bare, row 1, column 1").
- Arrows plus Enter glaze tiles (moves 2).
- Tab reaches Undo, with a visible 3 px ring.
- Shots: `B-light-1240-17-keyboard.png`, `-18-keyboard-key.png`.

**Contrast** (`scratchpad/dirb/contrast.js`):
- **Token pairs:** 288 pairs (2 modes × 2 worlds × 2 colour settings), **0 required failures**.
- **Rendered-text scan:** every visible text node checked against its painted background. It covered 8 states (first screen, play, menu, settings, help, ticket, record, toast) × 2 worlds × 2 modes, and reported **0 issues**: no text under 4.5:1 (3:1 when large) and none under 13 px.
- Results: `scratchpad/dirb/contrast.json`.

**Reduced motion.** Checked in local Chromium with `prefers-reduced-motion: reduce`. The viewer's cross-origin frame did not take Playwright's media emulation, so this one is not a viewer run. Results: 0 animations, seated state, ticket at 351 ms. Shot: `shots/B-light-390-16-reduced-win.png`.

**Integrity:**
- `pz-core` and `engine` script blocks are byte-identical to the demo (sha prefixes e5383c6ac8879455, 586ad63c954ccd22).
- `showcase.html` is 276 KB with no WebGL. No `alert`, `confirm` or `prompt` is called.

**Known limits:**
- The anon viewer (711 px tall) was checked locally, not in round 3.
- Haptics are the core's 8 ms on place; they work on Android only.
- The dark-mode key boundary relies on the label (§3.1).
