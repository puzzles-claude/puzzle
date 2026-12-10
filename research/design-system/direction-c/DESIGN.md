# @puzzle shell · Direction C: **Light as material**

> One number lights the room. The puzzle is the only colour; the shell is the room it hangs in;
> solving is the light coming up.

Files in this folder:

| File | What it is |
|---|---|
| `showcase.html` | The shell, single file. The core demo's engine and `pz-core` are byte-identical (assembler asserts sha `dbed5568743d90f0`); only presentation and a thin game layer are new. The same 5 × 5 count puzzle in **three** costumes: the bare shell, **Lantern Count** (night garden, warm) and **Fernprint** (cyanotype studio, cool). Menu → "Showcase: game world" switches them live. |
| `thumbnail.html` → `thumbnail.png` | Gallery card, 1200 × 630, 762 KB, rendered with Playwright. |
| `shots/` | 40 screens from the real artifact viewer (frame emulator, ports 6031/6032), named `world-width-mode-step` (first screen, play, dialogs, dawn, win, day) at 390 and 1240, light and dark; plus 8 `local-*` Playwright renders of states a tour cannot reach (conflicts in all 4 board styles, boot error, late-error banner, loading, empty stats, clipboard fallback, thumbnail at card size and in 1:1 / 4:3 crops). |

---

## 1. Manifesto

A puzzle on @puzzle should feel like a small room at the edge of daybreak. The walls are quiet graphite and paper,
the furniture is three controls and one menu, and the only thing in colour is the thing you came to solve. Light is not
decoration here; it is the material the brand is made from, and it is **earned**: every number you satisfy raises one
value, `--lx`, and that value, and nothing else, warms the sky, extends the horizon and wakes the sun. Solving is not a
fireworks show; it is dawn. The board lights in rings from your last move, a single glass chord rises, the room
brightens and then holds still, and a quiet card tells you what happened. In light mode the room is a north-lit studio;
in dark mode it is blue hour, re-solved and never inverted. Each game brings its own light, its own words and one sound;
the shell keeps the geometry, the timing and the promise that the room stays calm.

## 2. Principles

1. **The puzzle is the only colour.** Chrome is a neutral ladder (chroma ≤ 0.014). Colour arrives only as the
   world's light, and only through `--lx`. The one primary button is ink, not hue.
2. **Light is progress, and only progress.** `--lx = 0.06 + 0.7 × (numbers right ÷ numbers)`; solved = 1. No timer,
   streak or tap brightens anything. If the sky changed, the puzzle changed.
3. **Solving is dawn, not fireworks.** Win = a state change of the world ("The garden is lit."), held, then a card.
   No confetti, no shake, no score ticker, no near-miss theatre, no celebration after the card is shown.
4. **Three things are visible.** Undo, the game's own control, Hint. Everything else is one tap away behind a single
   menu. A control appears only when it can act (Redo fades in after an undo).
5. **Calm is a timing, not a mood.** One ladder of ×1.5 "exposure stops" (90 → 2430 ms). Light changes on its own easing
   and never bounces. Ambient work is compositor-only (opacity and transform), pauses when hidden, and stops under
   reduced motion.
6. **Dark mode is blue hour, re-solved.** Surfaces catch rim light instead of casting shadow; boards get their own dark
   recipe; every pair is re-measured, not inverted.
7. **Worlds bring light, words and one sound; the shell keeps the room.** A game overrides a short, named list of tokens.
   Dock, dialogs, focus, timing, conflict signals and the horizon are the brand and are not negotiable.

---

## 3. The light model (how the direction actually works)

| Variable | Set by | Range | Consumed by |
|---|---|---|---|
| `--lx` | shell, on every change | 0.06 at start → 0.76 at all-but-one → **1** when solved | sky dawn layer opacity, sun opacity / rise / scale, shaft opacity, sun-pill glow, dark plate glow (lantern) |
| `--lx-p` | shell | numbers right ÷ numbers (0 → 1) | the two horizon halves (`scaleX`), the progress disc in the sun pill (conic) |
| `--glow` | shell, per cell | 0 → 1 (how many of the cell's 3 × 3 numbers are satisfied) | world cell tint and inner glow (lantern: 16 % tint + 22 px inner glow) |
| `--ring` | shell, per cell, only during daybreak | 140 ms + ring delay | stagger of the daybreak ripple |

The sky is a fixed stack of pre-lit layers (`.lx-sky__base`, `__dawn`, `__sun`, `__shafts`, `.lx-motes`), crossfaded
by `--lx`. Nothing repaints a gradient per frame; nothing is blurred; there is no canvas and no WebGL.
`contain: strict` isolates the stack, `visibilitychange` adds `.lx-paused` (every sky animation paused).

Zero clues are satisfied at the start, so the readout honestly starts at "2 of 9" on the sample daily: the room is
never pitch dark, the first light is a promise.

---

## 4. Tokens

### 4.1 Colour: the neutral ladder

All neutrals are `oklch(L C var(--lx-hue))`, with the chroma fixed by the shell (≤ 0.014) and only the hue lent by the world, so a
world can tint the room without colouring it. Hex values below are for the shell hue 255.

| Role | Light: north-light studio | Dark: blue hour | Use |
|---|---|---|---|
| `--ground` | `oklch(.968 .004 h)` `#f3f5f7` | `oklch(.185 .014 h)` `#0f1319` | page |
| `--ground-deep` | `oklch(.928 .007 h)` `#e4e7ec` | `oklch(.135 .012 h)` `#06080d` | floor of the sky, backdrop base |
| `--sky-top` | `oklch(.948 .010 h)` `#e9eef5` | `oklch(.215 .026 h)` `#111a25` | top of the sky |
| `--surface` | `oklch(.995 .002 h)` `#fcfdff` | `oklch(.255 .014 h)` `#1e232a` | sheets, cards, plate |
| `--surface-2` | `oklch(.985 .003 h)` `#f9fafc` | `oklch(.225 .013 h)` `#181c22` | cells (shell world) |
| `--glass` | surface @ 82 % | surface @ 86 % | dock, day dock (no backdrop blur) |
| `--ink` | `oklch(.235 .012 h)` `#1a1e24` | `oklch(.955 .005 h)` `#eef0f3` | text, primary button, focus |
| `--ink-2` | `oklch(.420 .012 h)` `#494e54` | `oklch(.830 .008 h)` `#c4c8cd` | secondary text, icons |
| `--ink-3` | `oklch(.515 .010 h)` `#64686d` | `oklch(.715 .010 h)` `#9fa3a9` | eyebrows, captions |
| `--edge` | `oklch(.620 .010 h)` `#82878c` | `oklch(.550 .012 h)` `#6d7279` | control outlines (≥ 3:1) |
| `--hair` | ink @ 12 % | ink @ 11 % | separators (decorative, not a UI boundary) |
| `--on-ink` | = surface | = ground | label on the ink button and toast |
| `--focus` | = ink | = ink | 3 px focus ring, 3 px offset |

### 4.2 Colour: what a world lends (light tokens)

| Token | Shell (neutral dawn) | Lantern Count (night garden) | Fernprint (cyanotype studio) |
|---|---|---|---|
| `--lx-hue` | 255 | 262 | 78 (a warm room for a cold print) |
| `--lx-light` | `oklch(.93 .035 85)` `#f3e7ce` | `oklch(.84 .13 74)` `#fdbd63` | `oklch(.88 .065 222)` `#a8e2f6` |
| `--lx-light-deep` | `oklch(.62 .09 70)` `#a97c46` | `oklch(.58 .12 62)` `#ac6820` | `oklch(.47 .12 252)` `#1d5c9b` |
| `--lx-night` | `oklch(.24 .04 260)` `#141f32` | `oklch(.30 .07 272)` `#222a51` | `oklch(.32 .07 250)` `#133555` |
| `--lx-line` (derived) | light-deep in light mode, light in dark mode | | |
| display face | Figtree 600, −0.02em | Fraunces 560, −0.018em | IBM Plex Mono 500, UPPERCASE, +0.06em |
| motes | 10 dust specks, slow | 22 fireflies, low, warm | 18 dust motes in a light shaft, falling |

### 4.3 Colour: board tokens (scoped to `.pz-grid`, per world)

| Token | Shell light | Shell dark | Lantern (both modes) | Fern (both modes) |
|---|---|---|---|---|
| plate | surface `#fcfdff` | surface `#1e232a` | `oklch(.215 .032 255)` `#0f1a28` | `oklch(.86 .016 238)` `#c8d3da` |
| `--pz-cell` | `#f9fafc` | `#181c22` | bed `oklch(.285 .032 236)` `#1a2d38` | paper `oklch(.975 .008 92)` `#f9f7f1` |
| `--pz-ink` (clues) | `#1a1e24` | `#eef0f3` | `oklch(.94 .035 95)` `#f2ebd1` | prussian `oklch(.34 .11 258)` `#0c366f` |
| `--pz-fill` (lit) | `oklch(.32 .015 255)` `#2e333b` | `oklch(.84 .012 255)` `#c5cbd2` | `oklch(.83 .14 74)` `#fdb854` + radial flame | `oklch(.355 .095 250)` `#063d6b` + frond photogram |
| `--pz-on-fill` | `#f3f5f8` | `#12161b` | `oklch(.25 .05 52)` `#341a09` | `#fcfaf4` |
| `--pz-mark` | ink | ink | `oklch(.76 .03 236)` `#a0b5c2` (ring) | `oklch(.50 .02 250)` `#5b646f` (pencil ×) |
| `--pz-bad` | `oklch(.52 .17 28)` `#b6322b` | `oklch(.72 .15 28)` `#f47c6e` | `oklch(.76 .14 30)` `#fd8c7b` | `oklch(.52 .18 31)` `#ba2d1b` |
| `--pz-hint` | ink | ink | `oklch(.88 .13 85)` `#ffd16b` | `oklch(.52 .15 252)` `#0d6abb` |
| cell radius / gap | 10 / 5 | 10 / 5 | 12 / 5 | 3 / 4 |

The lantern board is a lit object in a dark garden in **both** modes. In light mode it is a dark plate on a pale studio
wall, which is why the light-mode page can stay quiet while the puzzle is the only colour.

### 4.4 Measured contrast (script: canvas-resolved colours, every world × mode)

Run on the final `showcase.html`: **102 chrome pairs, 66 board pairs, 48 sky-text samples and 18 target sweeps; 0 failures.**

Chrome (shell hue; lantern and fern hues differ by < 0.1):

| Pair | Need | Light | Dark |
|---|---|---|---|
| ink on ground | 7 | **15.31** | **16.31** |
| ink on surface | 7 | 16.44 | 13.84 |
| ink-2 on ground / surface | 4.5 | 7.68 / 8.25 | 11.08 / 9.40 |
| ink-3 on ground / surface / ground-deep | 4.5 | 5.13 / 5.51 / **4.53** | 7.35 / 6.23 / 7.90 |
| on-ink on ink (primary button, toast) | 4.5 | 16.44 | 16.31 |
| edge on ground / surface (control outline) | 3 | 3.32 / 3.56 | 3.84 / **3.26** |
| focus ring on ground / surface | 3 | 15.31 / 16.44 | 16.31 / 13.84 |
| `--lx-line` on ground (horizon, progress) | 3 | shell 3.40 · lantern 4.02 · fern 6.26 | shell 15.2 · lantern 11.21 · fern 13.21 |
| text on the lit sun pill | 4.5 | shell 13.42 · lantern 9.93 · fern 11.73 | same |

Board:

| Pair | Need | Shell L | Shell D | Lantern | Fern |
|---|---|---|---|---|---|
| clue on cell | 7 | 16.02 | 14.98 | 11.91 | 11.06 |
| clue on a lit tile (on-fill on fill) | 4.5 | 11.63 | 11.11 | 9.44 | 10.66 |
| lit vs unlit tile | 3 | 12.17 | 10.46 | 8.29 | 10.39 |
| mark on cell | 3 | 16.02 | 14.98 | 6.69 | 5.61 |
| conflict ring on cell | 3 | 5.78 | 6.48 | 6.24 | 5.63 |
| conflict ring on its keyline (lit cell) | 3 | 5.52 | 6.88 | 7.10 | 5.78 |
| keyline on lit tile | 3 | 11.63 | 11.11 | 9.44 | 10.66 |
| hint ring on cell | 3 | 16.02 | 14.98 | 9.88 | 5.16 |
| focus ring on plate | 3 | 16.44 | 13.84 | 14.67 | 9.11 |

Text over the live sky (worst pixel under the glyph box in the brightest **day** state, 390 and 1240, light and dark, all
worlds): title 7.38, date line 7.18, menu dots 7.21, sun pill 9.93, day-dock labels 13.82. The shafts are masked
away from the top 22 % of the sky to guarantee this.

### 4.5 Type

| Face | Role | Licence |
|---|---|---|
| **Figtree** 300–700 | every piece of UI, every number | SIL OFL 1.1 |
| **Fraunces** (opsz 9–144) 300–700 | Lantern Count's display face | SIL OFL 1.1 |
| **IBM Plex Mono** 400/500/600 | Fernprint's display face and cell numerals | SIL OFL 1.1 |

Loaded with one Google Fonts `<link>` (`display=swap`); fallbacks are system UI faces, so the page reads correctly before
the fonts arrive. Numbers everywhere use `font-variant-numeric: tabular-nums` (timer, stats, date line, sun pill, cells).

| Step | Size / line | Weight | Use |
|---|---|---|---|
| `xs` | 13 / 20 | 400–650 | date line, eyebrows (600, +0.09em, UPPERCASE), sun pill, notes |
| `s` | 15 / 24 | 400 / 600 | body, buttons, caption |
| `m` | 17 / 28 | 500 | menu rows, desktop goal, big buttons |
| `l` | 22 / 28 | 600 | phone header title, dialog titles |
| `xl` | 30 / 36 | 300 (stats) · world display | desktop header title, solve-card title, stat numbers (light weight: the number glows, it does not shout) |
| `2xl` | 44 / 48 | world display | phone first-screen title |
| `3xl` | 60 / 64 | world display | desktop first-screen title |
| cell digits | `46cqi ÷ columns` | 600 / clue 650 | scales with the board |

### 4.6 Space, radii, size

- Space (4 px base): 4 · 8 · 12 · 16 · 24 · 32 · 48 · 64. Gutter `max(16px, safe-area)`.
- Radii: chip 8 · card 14 · sheet 22 · pill 999. Cells: shell 10, lantern 12, fern 3 (a print has corners).
- Targets: every control ≥ 44 × 44; dock buttons 48; dialog actions 48 tall; menu rows 48; title actions 52.
- Board: cells ≤ 92 px, 5 px gaps, plate padding `clamp(9px, 2.6cqi, 16px)`.

### 4.7 Elevation = one light source

One light from the upper left, so every cast shadow falls down and to the right. Each level is a rim highlight + a hairline +
a contact shadow + a long soft cast:

```
--elev-1: inset 0 1px 0 var(--rim-hi), 0 0 0 1px var(--hair), 0 1px 2px var(--shade), 10px 22px 48px -22px var(--shade-deep);  /* plate */
--elev-2: inset 0 1px 0 var(--rim-hi), 0 0 0 1px var(--hair), 0 2px 4px var(--shade),  8px 18px 40px -18px var(--shade-deep);  /* dock, sun pill */
--elev-3: inset 0 1px 0 var(--rim-hi), 0 0 0 1px var(--hair), 0 2px 6px var(--shade), 16px 36px 80px -28px var(--shade-deep);  /* dialogs */
```

Light mode: `--rim-hi` white 90 %, `--shade` 16 %, `--shade-deep` 26 %. Dark mode: the rim drops to 10 % and the shades go to
black 35 / 55 %. Surfaces are *lit at the edge* rather than lifted by shadow. The board is the only object that may emit
light (`0 0 calc(var(--lx) * 90px)` glow in the lantern world). No `backdrop-filter`, no `filter: blur` anywhere.

### 4.8 Motion

**Durations: one ladder of ×1.5 stops.**

| Token | ms | Use |
|---|---|---|
| `--t-tick` | 90 | press scale (0.96) |
| `--t-quick` | 140 | cell state, hover, toggles |
| `--t-ease` | 210 | switches, core `--pz-dur` |
| `--t-move` | 320 | toast in, redo appears, backdrop |
| `--t-reveal` | 480 | dialogs and sheets in, title-card rise |
| `--t-step` | 720 | solve card rise, plate glide (FLIP), daybreak ring per cell |
| `--t-swell` | 1080 | horizon extends, sun pill lights, plate glint |
| `--t-dawn` | 1620 | sky layers crossfade |
| `--t-day` | 2430 | the sun's rise |

Exits run at about 0.75 × their entry (the native `<dialog>` close is instant, so exits are mostly the backdrop fading).

**Easings**

| Token | Curve | For |
|---|---|---|
| `--e-out` | `cubic-bezier(.16, 1, .3, 1)` | things arriving |
| `--e-in` | `cubic-bezier(.5, 0, .75, 0)` | things leaving |
| `--e-light` | `cubic-bezier(.45, .05, .2, 1)` | light changing level (slow in, long settle) |
| `--e-sine` | `cubic-bezier(.37, 0, .63, 1)` | ambient loops |
| `--e-press` | `cubic-bezier(.3, 0, .5, 1)` | a finger going down |

Nothing overshoots: no spring and no bounce. The core's `pop` easing is not used.

**Ambient loops** (all `transform` or `opacity`; paused when the tab is hidden; removed under reduced motion)

| Loop | Period | Notes |
|---|---|---|
| light shafts drift | 11 s alternate | 2.5 % sideways |
| motes | 7–26 s each, deterministic LCG positions | max 22 nodes |
| lantern flame | 3.2 s alternate per lit tile | scale and opacity of a small core |
| hint pulse | 1.6 s × 2, then still | |
| loading line | 1.6 s | the only loop before the game exists |

Measured idle cost (phone, full motion): 13 running CSS animations, **0** `requestAnimationFrame` calls, no JavaScript in the
loop.

**Stagger**: the daybreak ripple is 55 ms per ring outward from the last move, capped at 520 ms total, offset by 140 ms.
UI never staggers more than 2 items (the title actions trail the title by 120 ms; the dock trails the header by 80 ms).

**Reduced motion** (`data-pz-motion=reduce` or the OS setting when the player chose Auto):

| Full | Reduced |
|---|---|
| motes, shafts drift, flame, hint pulse | removed (`animation: none`, motes `display: none`) |
| sky crossfade 1620 ms, sun rises | 150 ms fade, the sun does not move |
| daybreak ripple + glint, plate FLIP glide | none; the board simply is lit |
| solve card after ~1.2 s | solve card after 320 ms |
| press scale | none |

---

## 5. Components

Every element below exists in `showcase.html` and is drawn from the core's own DOM (`.pz-root`, `.pz-head`, `.pz-tools`,
`.pz-stage`, `<dialog class="pz-dlg">`) plus a few shell parts (`lx-*`).

### 5.1 Sky (atmosphere)
Fixed behind everything, `pointer-events: none`, `aria-hidden`. Five layers: base gradient (ground → ground-deep), dawn wash
(opacity `--lx`), sun (130 vmin radial; rises 14 vh → 0 and scales .82 → 1 with `--lx`), three light shafts at 105° (masked off the
top 22 %, so text sits on calm sky), motes. Forced colours: the sky is removed.

### 5.2 Header
Title in the world's display face (22/28 phone, 30/36 desktop), date line below in `ink-2` 13/20 tabular ("Daily #344 ·
Thu 10 Dec"), timer (hidden by default; a setting), and **one** menu button (44 × 44, three dots, `aria-haspopup="dialog"`,
name "Menu"). No logo in play; `@puzzle` appears on the first screen, in the menu foot, on the share card and in the thumbnail.

### 5.3 First screen (title card)
The poster is the real board in its first state, lit at `--lx = .06`, so the first frame is already the game.
- **Phone**: eyebrow ("Daily #344 · Thursday 10 December", `aria-hidden` because the header says it), display title 44/48,
  goal sentence (≤ 90 characters, one sentence, no rules list), the board, the horizon and sun pill, then **Begin**
  (ink pill, 52 tall, ≥ 168 wide) + **How to play** (glass). Foot: mark + "a new puzzle every day".
- **Desktop ≥ 900**: two columns: card on the left (420 wide, title 60/64, goal 17/28, actions left-aligned), board on
  the right, horizon full width.
- Tapping a cell on the poster also begins: the first move is the start. A returning player (moves > 0) skips the poster.

### 5.4 Plate and cells
The plate rests on the horizon (`place-items: end center`). Cell states, each coded by **lightness + shape**, never hue alone:

| State | Shell | Lantern | Fern |
|---|---|---|---|
| blank | pale cell, 1 px grid line | night-blue bed, warms with `--glow` | white paper |
| lit | ink tile | amber tile + flickering flame core | prussian tile + white frond photogram (mirrored on even rows) |
| marked | 20 % ring | 20 % ring | pencil × |
| clue | 650 weight | parchment numerals | Plex Mono 600 |
| conflict | 3 px `--pz-bad` ring + corner tag + underline (core) | same | same |
| conflict on a lit tile | ring outside, 3 px on-fill keyline inside, on-fill tag | same | same |
| hint | 3 px hint ring + 4 px light halo, pulses twice | amber | blue |
| keyboard cursor | 2 px dashed, shown only when the grid has `:focus-visible` | | |
| focus | 3 px solid `--pz-focus`, 2 px offset | | |

The conflict rules are shell-owned and use `:root .pz-grid …` so no world rule can hide them (a bug found and fixed in
iteration 3: world `box-shadow` rules were erasing the ring).

### 5.5 Horizon + sun pill (the progress readout)
A hairline across the full width under the board; two lit halves grow outward from the centre with `--lx-p` (1080 ms,
`--e-light`), glowing in the world's light. On the line sits the **sun pill** (30 tall, elev-2): a 12 px conic
disc filling with progress, and "**5** of 9" in tabular numerals. At daybreak the pill *becomes the light*: background
`--lx-light`, dark text (9.9–13.4 : 1), the disc becomes a half-sun glyph, and the text reads "All lit · 0:08" (world word +
time). The pill is `aria-hidden`; the same fact is in the status live region.

### 5.6 Caption (status)
One line of `ink-2` under the horizon, used **only** when something needs reading: a hint, a check result, "Making a new
puzzle…". Routine status ("5 of 9 numbers right") stays in the polite live region but is visually quiet, because the horizon
already shows it.

### 5.7 Dock (the only controls in play)
A glass pill (elev-2, 5 px padding) at the bottom centre: **Undo** · the game's control (here the Light / Mark tap mode as a
segmented control with world swatches) · **Hint**. 48 × 48 icon buttons on phones; ≥ 720 px they gain labels. **Redo** is
`display: none` until it can act, then fades in (320 ms). Restart, new puzzle, settings, help and stats live in the menu.
Keyboard: everything from the core still works (`?` opens help; Ctrl+Z / Ctrl+Y).

### 5.8 Menu sheet
A dialog titled with the game's name (display face): rows of 48 px (28 px icon column, label 17 px, trailing hint such as
the `?` key or "Daily #344"): How to play · Statistics · Settings · — · Restart this puzzle · New puzzle. Foot: mark +
"Progress is saved on this device only." In the showcase it also carries the world switch (a 3-way segment) and "First
screen / Replay daybreak".

### 5.9 Dialogs (base)
Native `<dialog>` (`showModal`, focus trapped, Escape closes). **Phone < 600**: bottom sheet, full width, top radius 22,
grabber bar, actions stretch. **≥ 600**: centred card 28 rem, radius 22, elev-3. In: 480 ms rise (sheet: from 40 % below).
Backdrop: `ground-deep` at 62 % (dark: near-black 62 %), like a passing cloud, never a blur. Titles 22/28 600; section labels
are 13 px eyebrows. Long dialogs focus the `h2` (no visible outline on the heading itself).

### 5.10 How to play
A worked 3 × 3 diagram first (a real mini plate in the world's style showing "the 3 counts the lit squares in its 3 × 3
patch"), then three short lines in the world's words, then **Controls** (generated by `PZ.input.helpText`, so it
is always true to the input layer). Instruction on the first screen is one sentence; the help is the only long text.

### 5.11 Settings
The core's settings set, restyled: Sound (switch) · Volume (range) · Motion (Auto / Reduce / Full) · Timer · Haptics ·
Error checking (Off / Rule conflicts / Wrong answers) · Coordinates · Edge feedback · Transfer · Reset. Segments are
inset 3 px tracks with a lit surface for the chosen option; switches are 52 × 44 with a thumb that glows with the world's light when on.
Notes under a control are 13 px `ink-3` captions (not cards).

### 5.12 Confirm (Restart)
`shell.ask` → same dialog, two actions: the danger action is an outlined pill (edge ring, ink text) and the safe action is the ink pill.
Danger is spelled out in the label ("Restart this puzzle"), not coloured red. No `confirm()`.

### 5.13 Toast
A subtitle, not an alert: an ink pill at the bottom centre above the dock (`bottom: 96px + safe area`), 44 tall, a small dot of
the world's light on the left (warning: a diamond instead), optional one action. It never takes focus; it is announced
through the polite region. In 320 ms, out with the core's timing.

### 5.14 Solve card ("daybreak")
Built by `shell.win()`; the shell then adds an eyebrow, a world line and the share card.
- **Phone**: a compact card 10 px from the bottom edge, so the entire lit board stays visible above it (the plate has already
  glided to the top). Title in the world's display face 26/32 ("The garden is lit."), one line ("Every number has its
  lanterns."), three stats (Time · Moves · Hints; 30 px light numerals), then **Copy result** + **Next puzzle**.
  Close is an × in the corner (44 × 44). No backdrop dimming over the board: the backdrop is a gradient from the bottom.
- **Desktop ≥ 900**: the board slides 222 px left while a 380 px card rises at its right, with the share card preview
  inside; the backdrop is a gradient from the right. The lit board is never covered.

### 5.15 Day (after the card)
Closing the card leaves the room lit: the plate glides back, the sun pill shows "All lit · 0:08", and a **day dock** replaces
the controls: **See result** (glass) + **Next puzzle** (ink). Input is locked (status: "The garden is lit. Choose New puzzle for
another."). Reloading returns to this state.

### 5.16 Statistics
Four numbers (Solved · Streak · Best · No hints; 30 px light tabular) separated by hairlines; **The last two weeks** as 14
slim day bars (solved days in the world's light, today marked); **Last solve** as the share card. Empty state: an unlit row
of bars and "No daybreaks yet. Your first solve lights the first day."

### 5.17 Share
**Text** (what Copy puts on the clipboard), with spoilers left out by construction:

```
Lantern Count · Daily #344
▁▂▃▅▅▆██ 0:08
No hints · @puzzle
```
The bars are the **light curve**: `--lx` sampled 10 times across the move log. It shows how the solve dawned, and does not reveal the grid.
`alt` text: "Lantern Count · Daily #344: solved in 0:08, no hints."
**Card** (an inline SVG in the solve card and in stats, drawn with the live CSS variables): the world's sky gradient, the
sun on the horizon, the light curve drawn as a line ending in a bright dot, title in the display face, time, `@puzzle`.

### 5.18 Loading, error, empty
- **Loading**: before the game mounts, the page is the ground colour with a 2 px horizon line and a short travelling light
  (1.6 s). No spinner, no logo.
- **Error**: the core's failure note (`role=alert`), restyled as a lit sheet on the quiet ground: 2 px edge bar, title, one
  sentence, the core's short list of causes, "Technical details" collapsed, **Try again** (ink) and **Start fresh** (outlined).
  The sky is still there, unlit: an error is a power cut in the room, not a red screen. The in-play variant is the core's
  sticky banner ("Something went wrong. Reloading may fix it." + Reload), radius on the bottom corners only.
- **Empty**: `pz-note pz-empty` ("Nothing to play yet") uses the same sheet; statistics have their own unlit empty state (5.16).

### 5.19 Showcase-only parts
`.lx-specimen` (desktop, bottom right) and the menu's "Showcase: game world" section exist only to prove the shell with two
worlds. A production game ships without them.

---

## 6. The solve moment, second by second

`t = 0` is the frame in which the last correct move lands. Times are from the code (`game.js`: `win → daybreak → showWin`).

| t | What happens | Token |
|---|---|---|
| **0 ms** | The move lands like any other: place sound (one pentatonic step higher than the last; the pitch climbs with the light), the tile lifts 1.045 for 240 ms. The board locks. Phase → `dawn`: on phones the plate starts a 720 ms FLIP glide to the top of the stage; the goal line and caption fade. | `--t-step`, `--e-out` |
| **60 ms** | `--lx → 1`, `--lx-p → 1`. The sky's dawn layer begins its 1620 ms crossfade; the sun begins its 2430 ms rise; the horizon halves extend to the edges over 1080 ms; the sun pill begins to fill with light and switches to "All lit · 0:08". Haptic `[12, 80, 18]` where supported. | `--t-dawn`, `--t-day`, `--t-swell`, `--e-light` |
| **180 ms** | The **dawn chord** starts (sound delay 120 ms): a low pad D3 A3 E4 F♯4 with staggered 420–630 ms attacks. | |
| **200 ms** | **Rings of light**: from the last cell outward, every ring 55 ms later (capped at 520 ms), each cell lifts 3 px, scales 1.035 and brightens ×1.18 for 720 ms. Lantern tiles flare; Fernprint tiles "develop" (a darkening print). | `--ring` |
| **440–990 ms** | The rising glass line: A4 B4 D5 E5 F♯5, then A5 at 990 ms with a 1.9 s tail; a breath of high air swells under it. | |
| **580 ms** | A single **glint** crosses the plate at 105°, the angle of the light shafts (1080 ms). | |
| **~720 ms** | The ripple reaches the farthest cell; the phone plate has arrived at the top. | |
| **1 210 ms** | The **solve card** rises (720 ms from 28 px below; desktop: the board slides 222 px left over 720 ms at the same moment). Focus moves into the card; the result is announced. | `--t-step` |
| **~1.9 s** | The card is settled. The sky is still brightening. | |
| **~2.5 s** | The sun finishes rising. The room is at full day and **holds**. | |
| **2.66 s** | The ripple classes are removed. From here on, only the ordinary ambient loops run (shafts, motes, flame), at their normal calm pace. | |
| **~3.1 s** | The last glass tail fades. Silence. | |
| Close | The card closes, the plate glides back (720 ms), the day dock rises (480 ms). Nothing replays. | |

**Reduced motion**: at 60 ms the light changes in 150 ms fades, there is no ripple, glint or glide, the chord still plays
(sound is a separate preference), and the card appears at **320 ms**.

**What does not happen**: confetti, particles, screen shake, zoom, a score count-up, a "perfect!" badge, a second
celebration when the card closes, or any near-miss staging.

---

## 7. Sound: "glass and air"

Everything is synthesised with the core's recipe kit (`PZ.feel`: `a.tone(f, ms, {type, gain, attack, delay, glide})` and
`a.noise(ms, {filter, freq, q, gain, attack})`), so there are no audio files. The palette is **D major pentatonic** (any
step sounds right after any other) and the timbre is a struck glass: a sine with two inharmonic partials.

```js
const hz = (m) => 440 * 2 ** ((m - 69) / 12);
const PENTA = [0, 2, 4, 7, 9];
const step = (root, s) => hz(root + 12 * Math.floor(s / 5) + PENTA[s % 5]);      // s = numbers right so far
const glass = (a, f, g, ms, d = 0) => {                                         // struck glass
  a.tone(f,        ms,        { gain: g,        attack: 4, delay: d });
  a.tone(f * 2.76, ms * 0.45, { gain: g * 0.28, attack: 2, delay: d });
  a.tone(f * 5.4,  ms * 0.2,  { gain: g * 0.10, attack: 1, delay: d });
};
```

| Event | Recipe | Character |
|---|---|---|
| `tap` (mark) | high-pass noise 18 ms @ 5.2 kHz, gain .05 + 2637 Hz sine 22 ms, gain .03 | a pencil touching paper |
| `place` (shell) | `glass(step(74, right), .10, 420)` | one glass note; **pitch climbs as numbers come right** |
| `place` (lantern) | band-pass breath 150 ms @ 900 Hz (q .7, gain .03, attack 40) + `glass(step(62, right), .11, 560)` | a match struck, a lower warmer bell |
| `place` (fern) | band-pass paper 46 ms @ 2.6 kHz (gain .06) + `glass(step(74, right), .05, 300, 18)` | a sheet laid down, a quiet chime |
| `remove` | sine 740 → 494 Hz glide, 110 ms, gain .06 | a note leaning down |
| `undo` / `redo` | two sines 70 ms, 60 ms apart: B5 → G5 (undo), G5 → B5 (redo), gain .045 | a small step back / forward |
| `hint` | `glass` at A6, D7, E7, 70 ms apart, gain .03 | a glint |
| `error` (conflict) | sine 147 → 123 Hz, 160 ms, gain .08 + low-pass noise 60 ms @ 500 Hz | a soft knock, never a buzzer |
| `edge` (keyboard at a wall) | triangle 196 Hz, 40 ms, gain .04 | a felt stop |
| `solve` (dawn chord) | pad: D3 A3 E4 F♯4, 2200 ms, gain .04, attacks 420 + 70i ms · glass: A4 B4 D5 E5 F♯5 (gain .055, 700 ms) and A5 (gain .07, 1900 ms) at 260 + 110i ms · air: high-pass noise 1500 ms @ 6.2 kHz, gain .018, attack 700 | the light coming up |

Rules: peaks stay well under the core defaults (max gain .11); nothing sounds on load or on opening a dialog; sound and
haptics follow the player's settings; a world may replace **only** `place`.

---

## 8. Gallery thumbnail

`thumbnail.html` uses the same CSS as the game; it is rendered by Playwright to `thumbnail.png` (1200 × 630, 762 KB).

1. **Always the world at mid-dawn, in dark mode**: `--lx = .66`. The sky is already warming but not yet day, so the card tells the
   promise ("light rises as you solve") without spoiling a win.
2. **One saturated subject**: the real board, 336 px, centred, with real clues and a plausible half-solved state (6 lit, 2
   marks). The sun pill under it reads an honest "6 of 11".
3. **Title in the world's display face**, 78 px, top centre; the only other text is one tagline at 15 px
   ("Light rises as you solve · a new garden every day · @puzzle"), which is not essential at card size.
4. **Crop-safe**: everything essential lies between x = 285 and 915, so the 1:1 crop (630 × 630) and the 4:3 crop keep title +
   board + pill. Side margins ≥ 230 px.
5. **Readable at 380 px wide**: title ≈ 25 px, digits ≈ 8 px with ≥ 9 : 1 contrast. Checked with a real downscale.
6. Atmosphere is allowed only behind the subject (fireflies are kept off the board, shafts are faint); no UI chrome, no
   device frame, no arrows or badges. One thumbnail per world, all built from the same template.

---

## 9. How a game plugs in its world

A world is **one CSS block** under `[data-world=name]` and **one JS object** (`LX.W[name]`). That is the whole surface.

**A world MAY set**

| Kind | Tokens / fields |
|---|---|
| Light | `--lx-hue` (hue only; the shell fixes the chroma), `--lx-light`, `--lx-light-deep`, `--lx-night` |
| Display type | `--font-display`, `--display-weight`, `--display-track`, `--display-case` (title, solve card, share card only) |
| Board (scoped to `.pz-grid`) | plate, `--pz-cell`, `--pz-grid`, `--pz-ink`, `--pz-fill`, `--pz-on-fill`, `--pz-mark`, `--pz-bad`, `--pz-hint`, `--pz-focus`, `--pz-sel-ring`, cell radius and gap, textures on lit cells (CSS gradients / tiny SVG data-URIs), a daybreak keyframe on `.pz-grid.is-dawn .pz-cell.is-filled` |
| Atmosphere | `--mote-c`, mote config `{count ≤ 24, size, x, y, alpha, dx, dy, dur}`, shaft strength |
| Words | title, goal (≤ 90 characters), rule, help lines, mode labels, aria names for lit / marked / blank, hint templates, win title (≤ 24 characters), win line (≤ 60 characters), day word |
| Sound | `place` only |

**A world MUST NOT touch**

- the neutral ladder (`--ground`, `--surface`, `--ink*`, `--edge`, `--hair`), UI type (`--font-ui`, the scale), spacing, radii of chrome;
- dock, menu, dialog, toast geometry and order; the count of visible controls;
- the focus ring, target sizes, conflict signals (`:root .pz-grid .pz-cell.is-bad` is shell-owned);
- motion tokens, the solve choreography, the order and timing of daybreak, the reduced-motion mapping;
- the horizon, the sun pill and the meaning of `--lx` (a world cannot light the room for anything except progress);
- any `filter` / `backdrop-filter` animation, canvas or WebGL in the sky.

**Every world must pass the same script**: all 66 board pairs (both modes) and sky text in its brightest state.

```css
[data-world=lantern] {
  --lx-hue: 262; --lx-light: oklch(.84 .13 74); --lx-light-deep: oklch(.58 .12 62); --lx-night: oklch(.30 .07 272);
  --font-display: "Fraunces", Georgia, serif; --display-weight: 560; --display-track: -.018em;
}
[data-world=lantern] .pz-grid { --plate: oklch(.215 .032 255); --pz-cell: oklch(.285 .032 236); --pz-fill: oklch(.83 .14 74); /* … */ }
```

---

## 10. Deliberately left out

- **Accent colour in the chrome.** No brand hue on buttons, links or focus. The world's light is the only colour.
- **A visible toolbar of 6–8 icons.** The shell asks the core's toolbar for only `undo`, `redo`, `hint`; restart, new
  puzzle, settings, help and stats live in the one menu (and keep their keyboard shortcuts).
- **Confetti, particles at the win, score count-ups, streak flames, badges.** Dawn is the reward.
- **Backdrop blur / glassmorphism.** It costs every frame on a mid-range phone; the dock is opaque glass at 82–86 %.
- **Canvas / WebGL skies, video, Lottie.** The atmosphere is 5 static layers and a few dozen nodes.
- **A permanent timer.** Off by default (a setting); the time appears at daybreak.
- **A typewriter intro, a story auto-advance, a tutorial carousel.** The first screen is the board with one sentence.
- **Sound on load and UI clicks.** Only the board and the solve speak.
- **Red as a meaning carrier on its own.** Conflict = ring + tag + underline; danger = words + outline.
- **A logo in play.** `@puzzle` signs the first screen, the menu foot and the share card only.

---

## 11. Verification (this folder)

| Check | Method | Result |
|---|---|---|
| Contrast | `audit.js`: every token pair resolved through canvas pixels, 3 worlds × 2 modes | 102 chrome + 66 board pairs pass (iteration 1 found 9 failures: conflict-on-lit in every world, dark shell lit/unlit 1.35, date line over the brightest sky 2.58 → all fixed) |
| Text over the live sky | worst pixel under each text box, day state, 390 + 1240 | 48 / 48 ≥ 7.18 |
| Targets | every visible control in title, play, play + redo, menu, help, settings, stats, win, day; 390 + 1240 | 0 under 44 px |
| Motion | idle animation count, rAF calls, hidden-tab pause, reduced motion | 13 CSS loops / 0 rAF; reduced → 0 animations, motes removed; hidden → paused |
| Real viewer | frame emulator, owner view, ports 6031/6032, window 1400 × 1100, touch emulation under 600 px; real clicks (Begin → 4 cells → Mark → a mark → Light → menu → How to play → Escape → solve by clicking → card → × → menu → Statistics → menu → Settings) | final run `look-hk22Rl`: 4 matrix loads (light/dark × 390/1240) + 6 full tours (lantern light/dark × 390/1240, fern light 1240, fern dark 390); 48 state checks; **0** horizontal scroll, **0** targets under 44 px (28–51 targets per state), **0** page errors; page ready in 0.6–0.74 s |
| Core untouched | sha of the extracted core/engine scripts vs `core/demo/index.html` | identical |

### 11.1 Iterations

1. **Round 1 (local)**: the lantern bed read as a teal pool table → night blue; the dashed cursor showed on the poster → keyboard only;
   desktop card overlapped the board → two-column first screen.
2. **Round 2 (local)**: the solve card covered the lit board → phone: compact card, plate glides up; desktop: card at the side,
   board slides 222 px; dark backdrop dimmed the lit board → gradient backdrop; × close rendered as an empty circle →
   selector fix; sun pill showed a black dot at day → half-sun glyph.
3. **Round 3 (audit)**: conflict rings failed on lit tiles in all worlds and were *erased* by world cell rules → shell-owned
   ring + keyline + tag; dark shell board lit/unlit 1.35 → light tiles in dark mode; date line over the brightest sky 2.58 →
   `ink-2` + shafts masked off the top.
4. **Round 4 (emulator run 2)**: the settings caption rendered as a floating card (the error-note rule leaked into dialogs)
   → scoped to `.pz-dlg .pz-note`; state leaked across emulator combinations through the platform store, which a storage
   clear does not reset → a QA `fresh()` hook (mirrors the core Reset).
5. **Round 5 (emulator run 3, all 6 combinations end to end)**: Fernprint's Statistics showed the Lantern Count card (the
   three worlds shared one stats store) → solves are recorded per world; "Auto (follow device)" wrapped to three lines →
   segments size to their labels; the boot error card ran edge to edge on phones and its focused heading drew a heavy ring
   → 16 px margins, no ring on the tabindex −1 heading; the late-error banner carried the overlay's decorative bar → removed.
6. **Run 4**: final file, same tour, used for `shots/`.

---

## 12. Research cross-references

- `research/craft/global-exemplars.md`: first frame is a composed poster (5.3); ≤ 45-character instructions on the board
  surface (the goal line is the only one); consequences travel at 30–70 ms per cell (55 ms rings); "light is one parameter"
  (`--lx`, and contrast checked across its whole ramp: 4.4); win = land, hold, sweep, card (6); state coded by hue +
  lightness + shape (5.4); exits ≈ 0.75 × entries; no manufactured near-miss (10).
- `research/craft/narrative-puzzles.md`: the solve is a story event ("The garden is lit." / "The print is fixed."), the win
  line is one sentence (≤ 60 characters), no typewriter, no auto-advance, nothing to skip because nothing is forced.
- `research/platform/emulator-qa.md`: harness, ports, the click dead zone fix (window 1400 × 1100), storage notes (§11).

## 13. Licences

Figtree (Erik Kennedy), Fraunces (Undercase Type), IBM Plex Mono (IBM): all **SIL Open Font License 1.1**, loaded from Google
Fonts by `<link>`; nothing is inlined or modified. All sounds are synthesised at runtime. The frond, flame, sun and mark are
CSS/SVG drawn for this direction. No third-party names or lookalike marks.
