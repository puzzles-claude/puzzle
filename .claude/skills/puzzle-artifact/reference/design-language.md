# Design language

**Status (2026-12-10 14:25): the @puzzle design system has not been chosen.** Three candidate directions are landing
under `research/design-system/`, each a showcase of the shell hosting the core demo ("Shade count") in two worlds, plus a
`thumbnail.html`/`thumbnail.png` and emulator shots: **A "Quiet Editorial / Folio"** (`direction-a/`), **B "Case & Inlay"**
(`direction-b/`), **C "Light as material"** (`direction-c/`). Each refers to a `DESIGN.md` that has not landed yet. Until a
direction is chosen, follow sections 1-6 below, which hold under any direction; section 7 summarises the candidates for
orientation only. When the choice lands, fill sections 7-9 from the chosen direction's `DESIGN.md` and showcase, then
update `assets/template.html` and the critic's ART DIRECTOR lens to match.

Sources: `research/synthesis/digest-design.md` (R24-R39, SERIES, worlds), `research/design/visual-art-direction.md` §9
(VAD), `research/design/procedural-theming.md` (PTH), `research/craft/global-exemplars.md` §2, §4, §6 (P-, W-numbers),
`research/craft/brightloom.md` §7, `deep-time.md`, `sheet-city.md` LESSONS. Quality bar checks 26-40; craft bar C01-C34.

## 1. What every page looks like, whatever the direction

- **The first frame is the poster.** The finished composition paints before any script entrance: title, board, one line
  of goal, no spinner, no blank frame >100 ms (P1, W01, C01). Seeded content gives the same poster every load, which is
  also the gallery thumbnail.
- **One idea per screen; the board dominates.** At 390 px the board is ≥85% of the width; at 1240 it is the largest
  object (C05). ≤25 words above the fold before play (C03).
- **The board is the only saturated colour.** Chrome is neutral (HSL saturation ≤5-8%) or a tinted neutral of the world;
  saturated colour only on content and state (brightloom 1; P11; C06). ≤2 chrome overlays.
- **The board is flat; material lives on the housing.** Bevel, grain, inset shadow on the frame only; no pattern, grain,
  gloss or gradient behind text; decoration ≤1.35:1 against the ground; nothing covers the board (R27, R32, W06).
- **Grid maths at 360 px.** 360 − 2×16 gutter − 2×8 frame = 312 px = 7 columns of 44 px only with grid lines drawn as an
  overlay (no layout gap). Columns at 44 px: 320 → 6, 360-400 → 7, 412-430 → 8. 9×9 boards get 34 px cells; mark them
  `data-pz-dense` and give a zoom/pan or pick-from-list path (VAD §2.3; R35).
- **Line weights:** cell 1 px, box 3 px (2 px under 40 px cells). Digits 56% of the cell; pencil marks need ≥49 px cells.

## 2. Colour

- Tokens, not literals: the page sets core's `--pz-*` tokens (list in `remix-guide.md` §3), and a world sets its own
  `--w-*` tokens only. CONFIG exposes at most a few theme knobs; hand-edited colours are re-audited at boot and a failure
  names the weak pair in one sentence (PTH §4.3).
- Contrast is judged on the shipped 8-bit hex with WCAG 2 plus a 0.02 margin: ink 7:1 on bg, surface, board, alt cells and
  every region; text 4.5:1; outlines, focus, borders, rims 3:1; glyphs 4.5:1 (R24; checks 26-27). APCA is dev-only (R29).
- Dark mode is re-solved, not inverted; the page reads correctly with `data-theme` light, dark or unset (R26; check 28).
  Emissive materials brighten at night, reflective ones darken (VAD night rule).
- **A real palette:** ≤10 colours plus neutrals, as OKLCH tokens; one hue ramp and ≤2 accents (P25; C24).
- **Every state has two cues, every piece a rim and a glyph:** givens weight + colour, conflicts notch + sentence,
  selection fill + ring; minimum OKLab ΔE between state fills ≥15 greyscale and ≥20 under CVD simulation, plus a shape or
  pattern (R25, R34; W35; C08). Pieces: Tol bright `#4477AA #EE6677 #228833 #CCBB44 #66CCEE #AA3377` × six silhouettes
  (circle, triangle, square, diamond, star, plus). Colour-as-content puzzles get a numbered or lightness-only mode (R38).
- Rim, ink and ring colours key to the surface (`rimFor`), not the theme mode (R33; W29). Check dynamic light across the
  whole ramp, not the endpoints (P24).
- A designed high-contrast theme under `prefers-contrast: more`; marks survive `forced-colors` (P48; W37; C30).
- Catalogue distance: a new theme should differ from recent releases by ΔEOK ≈0.06 on key colours (VAD §9.3).

**Never** (P31, R31, R39): cream + serif + rust; pale blue-grey + timid blue; navy + amber or neon; purple gradients;
newspaper pastiche; glassmorphism; emoji icons; big soft shadows; Bricolage Grotesque; the green/yellow/grey letter grid
as identity; Tube roundels or line colours; Radix/Leonardo/Material theme names.

## 3. Type

- SERIES default: **Figtree** for UI, **Atkinson Hyperlegible Next** for numbers (`tabular-nums` wherever a number
  changes), one display face per world for title and result only (VAD §9.2; P28; C25). ≤6 sizes. Nothing under 12-13 px;
  instructions and clues ≥14 px (R35; brightloom 2).
- Fonts come from one pinned Google Fonts stylesheet (the only allowed outside request, check 2) or are inlined with the
  OFL notice; inlined subsets of Lilita One, Righteous and Lexend must be renamed (R30). Always give a system fallback
  stack; use `text=` to cut display faces 72-78%.
- Never set timers or counters in DM Sans, Lexend, Fredoka or a display face; never rely on `zero`, `case`, `ss*` from
  Google-served files (R36). Live numbers roll or count with fixed 1ch columns (P29; W25).

## 4. Worlds and materials (the variable part)

A series is construction rules, not a palette. Constant across every @puzzle game: layout order (title → housing with
board and status plate → controls), housing grammar (frame `clamp(8px,2.2vw,14px)`, 2 px top bevel, 3 px bottom bevel,
2 px rim, flat shadow `0 6px 0 -1px`, light from the top left), type stack, piece alphabet, state roles and audits,
UI motion 180 ms `cubic-bezier(.2,.8,.2,1)`, the mark in `--ink`. Variable per world: material and texture, ground and
decoration, one display face, ornament, state hues, the motion verb and the sound verb (VAD §9.2).

| World seed | Material | Display face | Fits | Motion / sound verb |
|---|---|---|---|---|
| workshop | wood | Lilita One | sliding, pushing | thud; ζ .62, squash .08 |
| notebook | paper | Kalam | pencil logic, nonograms | soft squash ζ .42; paper rustle |
| glaze | ceramic | Fraunces | Latin squares, tiles | translate-only overshoot ζ .5; ceramic tink |
| signal | enamel, cloisonné wires as box lines | Bungee | regions, map colouring | hard snap; metal click |
| nightmarket | neon tubes | Tilt Neon | loops, paths | flicker; hum |
| chalk | slate | Caveat 700 | arithmetic, kids | draw-on; chalk scratch |

Also felt (card tables) and metal (consoles) (PTH). Choose the material for the mechanic: when grid lines *are* the
material (wires, tubes, grout), the housing explains the rules. Then mutate one axis (era, climate, scale, hour) so no two
templates share a world (global-exemplars §6 step 1). Rigid materials never squash; one board animation at a time (R37).

## 5. The direction card (write it before any code)

Put this in the page's header comment (inside the REMIX GUIDE budget it can be a single "Look:" line; the full card can sit
at the top of `<style>`). It is what the critic's ART DIRECTOR lens checks the page against (global-exemplars §6 step 2;
VAD §9.2 world bible).

```css
/* DIRECTION  verb: press  ·  world: a herbarium drawer at dusk, hand scale
   MATERIAL   pressed paper (ζ .42, 380 ms, squash .06); texture on the housing only
   LIGHT      top-left; contact shadow 1px AO + soft cast; nothing emits
   PALETTE    sage paper, moss ink, persimmon dot; ≤10 OKLCH tokens; states triple-coded
   SOUND      bandpass-noise rustle per place; pentatonic arrivals; off until turned on
   MOTION     "light, patient, papery"; 140/180/340 ms; signature: the leaf presses flat on the solve
   TYPE       display: <one face> title + result only; UI Figtree; numbers Atkinson Next tabular
   FORBIDDEN  P31 machine defaults; nearest exemplar's signature elements: <name them> */
```

Then derive: motion from the material ("how does it fall, stop and settle?"), sound from the same material, colour from
the light (a time of day, not a mood board of other games).

## 6. Originality checks (C33; legal-naming.md)

1. **Distance test:** for board proportions and grid size, palette, piece art, feedback encoding, chrome layout, write the
   nearest existing game and how this differs. Never combine the trade-dress traps: 10×20 well + seven-colour tetrominoes;
   5×6 grey/yellow/green letter grid; 4×4 word tiles in four colour bands; 4×4 beige number tiles; grey bevels + smiley.
   Famous genre: change a rule as well as the look.
2. **"Name that game":** show the 390 screenshot (and a 5 s clip) to the critic: if it names an existing game, change two
   axes of the card and test again.
3. **One signature moment** per template, world-specific (glaze chime, ink bleed, drum roll), captured as a named
   `__qa` shot so the critic can score it from a still (C32).

Worked examples that passed (global-exemplars §6): Kiln (celadon night, glaze tiles, ring-wave entrance, ceramic tink);
Pour (cool paper, Riso blue and pink, ink travelling along grid lines); Tidepool (sea slate, sea-glass shards);
Pressings (sage herbarium paper, moss ink, persimmon dot); Readouts (pale terrazzo, plum enamel plate, tomato chip).
POCs to borrow technique from: `research/craft/poc/01-poster-cascade.html` … `10-zoom-transition.html`
(see `game-feel.md`).

## 7. Chosen design system: shell tokens — TO FILL when the direction is chosen

Fill from the chosen direction's `DESIGN.md`: shell token names and values (light and dark), how they map onto `--pz-*`,
spacing scale, radii, shadow/emboss recipe, loading state, the shell grid areas for title/play/solved at 390 and 1240.

*Provisional, for orientation only (do not build to any of these until one is chosen):*

| | A "Folio" (quiet editorial) | B "Case & Inlay" | C "Light as material" |
|---|---|---|---|
| Idea | the page is paper and ink; the puzzle is a tipped-in plate and the only colour | a porcelain case lit from one window (top left); each game is an inlay seated in a well; every button is a key | a quiet room; the puzzle is what the light falls on; progress raises the light (`--lx` 0→1), colour is earned |
| Ground | near-neutral paper `#F3F2EE` ("never cream"); night: black album stock `#161615` | warm zero-hue greys, table `#d5d3ce`, case `#f2f1ee`; graphite by night | room tinted by a world hue at fixed chroma; blue hour → daybreak |
| Type | Newsreader (serif display) + Hanken Grotesk (UI) | Figtree for words and tabular figures; one display face per world (Fraunces, Shrikhand) | Figtree UI, Fraunces display per world, IBM Plex Mono |
| Shape/motion | radius 2 px; "settle, never bounce" chrome (90-1000 ms ladder) | radii 12-28 px; keys sink 3 px and spring back (springs as `linear()`), 45 ms ring | light-driven transitions; title card, horizon, daybreak at the solve |
| Worlds shown | lantern night, sunny tidepool | blue glaze tile panel, seedling tray | lantern-lit night garden, cyanotype print studio |
| Critic watch-outs | serif + warm paper is near the P31 "cream + serif" default: check the neutral values hold | heavy case shadows must stay "flat shadow" style, board stays flat | contrast across the whole light ramp (P24: scan 101 steps), not only the endpoints |

All three keep the core intact, re-point `--pz-*` tokens from unlayered CSS, let a world set only its own tokens, and link
Google Fonts (OFL). Whatever is chosen, sections 1-6 still apply.

## 8. Chosen design system: components — TO FILL

Fill: header/run-head, title page vs play vs solved states, controls row, tools, status note, result card, sheets and
dialogs, toasts, the mark, focus ring recipe, empty/loading/error states, the "Copy for Claude" box styling.

## 9. Chosen design system: world catalogue and contact sheet — TO FILL

Fill: the approved worlds for launch (name, material, palette tokens, display face, signature), the registry of shipped
themes with key colours (for the ΔEOK ≈0.06 distance check), and the contact-sheet command (every world × light/dark ×
360/1240) once the chosen direction ships one.
