# Design language: "Light as material" (C2)

**Status (2026-12-10): chosen.** The second design jury chose **C2 "Light as material"** unanimously
(`research/design-system/jury-2/VERDICT.md`; the spec is `research/design-system/direction-c2/DESIGN.md` and its
`showcase.html`). Core 0.2.0 implements it: the band-and-board shell, one theme derivation from five inputs, the light
events, the story look and the word kit (`core/API.md` §3.4-3.12). `assets/template.html` ("Shade count") and
`core/demo/story.html` ("Harbour lights") are built on it. This file is the rulebook a new game follows; the critic's
ART DIRECTOR lens checks a page against it and against C01-C34.

Sources: DESIGN.md §2-13, VERDICT.md (grafts 1-8, fixes owed), `research/synthesis/digest-design.md` (R24-R39),
`research/design/visual-art-direction.md` §9 (VAD), `research/craft/global-exemplars.md` §2, §4, §6 (P-, W-numbers).

## 1. The idea in five rules

1. **Light is a material each world shapes.** A lantern catches, paper develops, lamps go out at morning, stars come out.
   Core lends the verbs (§4); the game writes the sentence.
2. **Light only says what the game already says.** Progress light follows what the player did, never a hidden answer
   (§5).
3. **Still between moves.** A light event starts on a move or a solve, ends in its final state, and is gone. An idle page
   draws nothing: 0 running animations at idle and after the win.
4. **The board is sacred.** It never moves for a hint, a caption or a card, and it stays visible in every colour scheme.
   Nothing opens over it on a phone.
5. **A tap always wins.** Any solve sequence finishes the moment the player taps or presses a key.

## 2. The five inputs

A world is five colours in `CONFIG.theme`. Core derives every other token (61 of them) for light, dark and high
contrast, and moves any colour that would be hard to read.

| input | what it paints | how to pick it |
|---|---|---|
| `band` | the title band and primary buttons; stays dark in **both** modes | the world's darkest, warmest note: the night, the ink, the wall. L about 0.25-0.40 |
| `tile` | an empty tile in light mode | a paper, stone or glass that ink reads on at 7:1. L ≥ 0.92 |
| `ink` | text and digits | near-black, tinted by the band's hue |
| `fill` | a shaded or placed tile | the one saturated content colour; it may be loud (pink and lemon both work) |
| `glow` | the light of the solve, the meter, the hint warmth | a warm or cold light, not a brand colour: amber lamp, pale UV, moonlight |

Also: `hue` (instead of the five, for a quick world), `ground` (`tint`, `white`, `field`), `radius` (0-30 px), `font`
(`""` keeps Archivo), and `light: {}` / `dark: {}` to override an input or any `PZ.theme.TOKENS` name in one mode.

**What core guarantees.** Text 7:1 on the ground and on every cell state, 4.5:1 for the rest, 3:1 for edges, focus and
grid lines; high contrast (Settings, or `prefers-contrast: more`) darkens the band and solves every text pair to 7:1.
A moved owner colour is a `__qa.warnings` note in the "CONFIG.theme.x … Fix: …" form, never a message on the page.
**Remix proof:** a pink `#FF4F9A` or lemon `#FFF27A` fill keeps its colour and still gets readable digits (the
contrast CI gate, `core/test/contrast.test.js`, sweeps 64 seeds, 72 hues and hostile inputs). Never hand-set
`--pz-*` colour tokens in game CSS: change an input.

## 3. The band colours in use

Every page owns its band. No shared navy-and-amber: a gallery of @puzzle pages should read as many places. Before you
pick a band, check this list and keep your band at least ΔEOK 0.06 from each (VAD §9.3), and add yours here when it
ships.

| page | band | tile | ink | fill | glow |
|---|---|---|---|---|---|
| Shade count (`assets/template.html`) | `#40243c` plum | `#f5efe4` | `#231a22` | `#6a2f5e` | `#ffd27a` |
| Harbour lights (`core/demo/story.html`) | `#182a3a` harbour night | `#f3eee4` | `#18212a` | `#24506e` | `#ffc861` |
| Lantern Garden (C2 showcase) | oklch(.34 .11 22) oxblood | oklch(.955 .022 80) | oklch(.21 .03 35) | oklch(.58 .19 38) | oklch(.86 .15 82) |
| Fernprint (C2 showcase) | Prussian blue | buff | | | pale UV |
| Marrowby Halt (C2 showcase, story) | platform green | warm paper | | | lamp |
| Wide Awake (C2 showcase, words) | violet night | white | | | starlight |
| Lantern Beds (`games/lantern-beds`) | oklch(.23 .05 48) night umber | oklch(.955 .015 75) | oklch(.22 .03 50) | oklch(.29 .035 290) | oklch(.88 .09 292) violet lamp |
| Crossing Notes (`games/crossing-notes`) | oklch(.23 .07 290) postal violet | oklch(.97 .022 86) airmail paper | oklch(.24 .045 258) | oklch(.23 .07 290) postal ink (play) | oklch(.88 .11 232) window light |
| Marrowby Lost Property (`games/marrowby-lost-property`) | oklch(.34 .065 168) platform green | oklch(.975 .012 92) | oklch(.22 .03 170) | oklch(.47 .09 165) | oklch(.91 .045 180) |

Crossing Notes' band sits in the same "violet night" family as Wide Awake (ΔEOK .086, passes). A future word game
should not land between the two.

## 4. Choosing a light moment

Each game has **one** signature light moment, at the solve. Pick it from the world, not from the genre: ask "what does
light do in this place?" Then compose it from core's events (`PZ.feel.light`, API.md §3.6):

| event | what it does | use it for |
|---|---|---|
| `ignite(els)` | each element turns on in order, from a smaller scale | lanterns along the player's own path; the answer cells of a logic grid |
| `expose(els)` | a slow develop, fade only | a photograph or cyanotype coming up; a picture revealed |
| `douse(els)` | artificial light fades out, one after another | lamps at morning; a jigsaw's seams |
| `sweep(layer)` | one band of light crosses the board | a scanner, a lighthouse beam, UV exposure |
| `stars(layer, pts, lines)` | stars appear, then a constellation draws | a night sky over a word grid |

Wiring: `PZ.feel.win({..., compose: (L) => { const f = PZ.feel.fx(grid, rows, cols); … }})`, then `shell.win(...)`
when it resolves. Core holds a **120 ms breath** first, the card opens at **760 ms** (never after 800), a tap finishes
everything at once, reduced motion paints the end state with no motion, and a restored solve uses `PZ.feel.still` with
the same compose, so the board comes back lit. Rules:
- at most about 1 s of light; one board animation at a time; never `filter`, never confetti;
- after the moment: 0 running animations (`document.getAnimations()` is empty);
- the template's moment: `sweep` across the board, then `expose` the shaded tiles, top row first ("the picture develops");
- the idle demo (C18) is the only other light: `PZ.feel.demo`, at most twice, on an untouched board, cancelled by any
  input within the frame;
- per genre (DESIGN.md §4.5): sliding puzzles `sweep` the assembled picture and `douse` the seams; picture puzzles
  `expose` row by row; logic grids `ignite` down the answer cells; word games `stars` over the letters.

## 5. Light never leaks correctness

1. **The meter counts what the player did,** and what the rules already show: numbers that agree, letters typed (the
   last 8% only at the solve), owners matched after their card. Never "tiles right".
2. **No per-cell light during play.** A right and a wrong move look the same until the player asks (Check, a hint).
3. **The solve is the only light that knows the answer.** The light moment plays only on the solved event.
4. **The share is the shape of the solve,** a light curve, never the cells (`shareText` takes no grid).
5. **A fresh board says 0.** The status line is empty and the meter hidden until the first move; a screen reader never
   hears "1 of 9 right" before the player has done anything.

## 6. Type pairing

| face | use | notes |
|---|---|---|
| **Archivo** (variable width 62-125, weight 400-900) | UI, numbers (tabular), titles | the title is condensed heavy caps (`font-stretch: 72%`, 800); a world may change width and weight for its title only |
| **Newsreader** (variable optical size, with italics) | the voice: the hook, story cards, chapter ends, the journal, the result card's line | the serif speaks for the world; never for buttons or numbers |
| **IBM Plex Mono** | logbook numerals, a kicker that is a code | optional |

One Google Fonts stylesheet (the only outside request; check 2), with the system fallbacks core already gives
(`--pz-font`, `--pz-font-voice`, `--pz-font-mono`). Body 15-16 px, captions 13 px at 4.5:1 or better, nothing under 12 px,
clues and instructions 14 px or more. Figures that change are tabular and count up on the result card.

## 7. The first frame is the poster

The page at rest is the gallery thumbnail (C01; graft 1 and 8).
- **Title, hook, board, and nothing else above the fold.** The band holds the mark, the Contents button, the kicker
  ("Daily No. 344", "Plate I of III · Sailboat"), the title and a hook of **12 words or fewer**. The board overlaps the
  band's foot. The meter, the status line and How to play arrive with the first move or tap.
- **A 1:1 centre crop keeps the whole title, the hook and the board.** At 1200 × 630 the 630 × 630 centre crop holds
  them all, with no text cut at an edge (the template's title has 74 px a side, "Harbour lights" 17 px). A longer title
  is the risk: check a new one with that crop. Nothing important sits at the side edges.
- **Short frames:** under 640 px of frame height (the `min` density) the band drops the kicker and the hook, so the
  board stays in view; the title stays.
- **Seeded:** the same poster on every load of the day; no spinner, no blank frame.
- **No modal before the player acts.** The viewer's frame forbids focus without user activation: an opening story beat
  is an inline card under the board, and dialogs open only from a tap or a key.
- **It fits:** the board in view on first load from 320 × 568 to 1240 × 800, no horizontal scroll from 320 px; core's
  density modes (C8) shrink the band on short screens.

## 8. Components (what core draws; game CSS only adds)

- **Band:** full bleed, dark in both modes, a world motif behind it (`shell.init({art})`, decorative, ≤1.35:1).
- **Board:** flat tiles on a frame; filled = `fill` + a 2 px inner ring (`fill-edge`); kept clear = a small `ink-muted`
  dot; wrong after Check = dashed edge + underlined digit. The board warms toward the glow as the meter rises.
- **Meter and caption:** a 10 px ruled bar with ten ticks and a reading ("4 of 7"); the caption line under it holds the
  status, a hint's sentence or a toast, and never moves the board.
- **Tools:** 48 px keycaps with 2 px travel on press (pointer events, `.is-down`), labels from 480 px; **Mark** (C6) is a
  toggle (`aria-pressed`) that turns a tap into a mark.
- **Contents** (the band's menu): How to play, the puzzles with their "page numbers", Story so far, Settings, then a
  colophon line (credits).
- **How to play:** the rules, a **worked example** tile (one clue and what it counts), then the controls.
- **Result card:** kicker, title, the world's line in the serif, the light curve, figures that count up, Copy result,
  Next first. A bottom sheet on phones that never covers the board, a side panel from 1180 px; 150 ms entry.
- **Story:** inline cards under the board; the ending is the result card's own text, a chapter with a drop cap; the
  journal in the Contents (`story.md` §6a).
- **Words:** the `pz-words` kit's keys and clue bar (48 px keys; the 24 px + spacing exception is in API.md §3.10).
- **Dialogs:** 150 ms entry, 120 ms crossfade between them, sticky action row, focus on the safe choice.

## 9. Do and don't

**Do**
- Change a world with the five inputs; let core derive and audit the rest.
- Give every state two cues (colour plus ring, dot, dash or weight); every piece a rim and a glyph (R25, R34).
- Name a series like a book: "Plate I of III", chapters, a colophon.
- Keep one light moment, short and skippable; end in a still, lit board.
- Show the opening story beat inline; open dialogs only after a tap.
- Write the direction card (§10) before any code.
- Check the page in light, dark, high contrast and forced colours at 360 and 1240 px.

**Don't**
- Light that tells right from wrong during play, or a meter that counts the hidden answer.
- Confetti, particle bursts, looping glows, `filter` or `backdrop-filter`, keyframes that run at idle.
- Move the board for a hint, a caption or a card; cover it with a sheet on a phone.
- A light band in light mode (the band stays dark), or a shared navy-and-amber look.
- Grid-of-squares share text, or a link nobody asked for.
- Set `--pz-*` colours by hand in game CSS, or new colours outside the five inputs.
- The P31 defaults: cream + serif + rust, pale blue-grey + timid blue, purple gradients, glassmorphism, emoji icons,
  big soft shadows, another game's trade dress (the green/yellow/grey letter grid, 4×4 beige number tiles).
- Sound on by default (C20): it is off until the player turns it on.

## 10. The direction card (write it before any code)

Put it at the top of the page's `<style>`; the template's is the model. The critic's ART DIRECTOR lens checks the page
against it.

```css
/* DIRECTION  "Light as material" (core 0.2). Replace these lines with your own world before you ship.
   VERB+WORLD  shade · a print developing on paper            MATERIAL  paper tiles on a plum board under a dark band
   LIGHT       the picture develops (sweep, then expose)       PALETTE   five inputs in CONFIG.theme; core derives the rest
   SOUND       core recipes, off until the player turns it on  MOTION    80/140/300 ms; a 120 ms breath before the light
   TYPE        Archivo (UI, numbers), Newsreader (the voice)   FORBIDDEN another game's trade dress; light that tells right from wrong */
```

## 11. Still true from the research (any style)

- **Grid maths at 360 px.** 360 − 2×16 gutter = 328 px; seven 44 px columns fit with 3 px gaps. 9×9 boards get 34 px
  cells: mark them `data-pz-dense` and give a zoom or pick-from-list path (VAD §2.3; R35).
- **Line weights:** cell 1 px, box 3 px (2 px under 40 px cells). Digits about 50% of the cell.
- **Dark mode is re-solved, not inverted;** the page reads with `data-theme` light, dark or unset (R26; check 28).
- **Pieces:** Tol bright (core's default) or Okabe-Ito in high contrast, each with a silhouette (R25, R34).
- **Originality (C33; legal-naming.md):** write the nearest existing game for board, palette, pieces, feedback and
  chrome, and how this differs; show the 390 px screenshot to the critic ("name that game"); change two axes if it
  names one. One signature moment per template (the light moment), captured as a named `__qa` shot (C32).
