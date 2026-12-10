# Visual art direction for code-only puzzle games

_Scope: art direction for puzzle games drawn only with CSS, SVG and Canvas inside the claude.ai artifact sandbox (no remote images). Covers lessons from acclaimed minimalist and illustrated puzzle games (principles only, no assets), grid legibility, colour systems for puzzle states, colour-blind-safe pieces, dark variants, Google Fonts for game UI, procedural illustration, animation principles, the "designed housing", and a series look that still gives each game its own world · Researched 2026-12-10 · Confidence legend: **H** = primary source read in full, or measured here; **M** = primary source read in part, a secondary source, or a measurement in emulation only; **L** = inference or editorial judgement_

**Companion file** in this folder: `visual-art-direction.kit.js` (529 lines, 48 KB, 18 KB gzipped; one line added in verification so that `stateLayer()`'s early exit also returns an `audit` object). It has no DOM access. Run `node visual-art-direction.kit.js` for its self-test; set `VA_N=500` to test more generator seeds. It builds on `procedural-theming.code.js` [S2] and does not duplicate it. The palette generator, textures, critters, schema and base housing all stay in that file. The kit adds:

- **Six art-directed worlds**, one per housing material, each with light and dark tokens under the house token names.
- **`stateLayer()`**: derives the puzzle-state colours the generator does not produce (entry, selection, peers, same value, selection ring, conflict ink and success ink) for any `makeTheme()` theme, then audits them.
- **Audits** for board states and housings.
- **Layout maths**: `boardFit`, `maxCols`, and `regionEdges`, which returns box and region lines as one overlay path.
- **Motion helpers**: springs sampled into CSS `linear()`, squash keyframes that keep volume, and pre-baked "line boil".
- **Ornaments**: guilloche curves.
- **Material recipes**: wood, paper, slate and neon.
- **`specimenHTML()`**: renders one world on one screen.

**Measurements made for this report**

- **[M1]** node 22.23.5 self-test of the kit. All checks pass. It includes `stateLayer()` over 500 generator seeds × 2 modes.
- **[M2]** Fonts from the Google Fonts CSS API, fetched 2026-12-10: TTF (curl user agent) and woff2 (Chrome user agent). Each file was parsed with fontTools 4.69.1 to read its OpenType features, digit widths and file size, and to measure what `text=` saves.
- **[M3]** Headless Chrome 158 (Playwright, from `probes/qa-harness`): 6 worlds × 2 modes × 360 and 1240 px, 24 renders, with the screenshots inspected.
- **[M4]** Browser support versions from `@mdn/browser-compat-data` 8.1.12 (built 2026-12-03).
- **[V1]** Verification re-run (2026-12-10): the kit self-test with `VA_N=500`, an independent worst-case scan of all 1,000 `stateLayer()` results, a forced-options stress test, the world audits, and the 24 specimens re-rendered in headless Chrome 158.0.8127.88 (0 console errors, no horizontal overflow, 52 px cells at 360 px, 64 px at 1240 px).
- **[V2]** Verification font fetch (2026-12-10): 46 families from the css2 API (the report's set plus Atkinson Hyperlegible, Roboto, Open Sans, Poppins, Montserrat, Work Sans, Roboto Mono, Space Mono, Noto Sans), TTF and latin woff2, parsed with fontTools 4.69.1; `text=` re-measured with two other title strings.
- **[V3]** Independent CVD check: DaltonLens 0.1.5 `Simulator_Vienot1999` (severity 1) plus Ottosson OKLab in Python, not [S2]'s code.

Game and studio names below are evidence only. Templates must not use them in names or copy, or borrow their characters, levels or look.

---

## TL;DR

1. **Every acclaimed source puts readability first, and so should we.**
   - Order of the Sinking Star's brief: "very easy to read the grid from the background, so it's easy to tell where you can go, what is interactive and what is not" [S10] H.
   - A Monster's Expedition's camera had to "make it easy to read the grid" [S11] H.
   - Hitman GO "created all the nodes and the lines first, and only later did we dress them up" [S6] H.
   - The kit turns this into measurable checks: a value ladder from ground to housing to board to marks, plus contrast and ΔEOK audits (§2, §3).
2. **The board is flat; the material lives on the housing.** Texture, grain and gloss go on the frame, the ground and the bands, never behind digits, because the platform forbids patterns behind text [S1] H. The kit's material recipes emit frame and ground layers only. The first draft put paper grain and chalk dust under the cells, and that was removed.
3. **Puzzle states are a separate colour layer.** The generator in [S2] guarantees ink, grid and piece contrast, but it has no selection, peer, same-value or entry colours.
   - `stateLayer()` searches OKLCH for those colours and audits them: ink 7:1 on every cell state; entries, pencil marks and conflict digits 4.5:1; selection ring 3:1; and visible ΔEOK steps between states.
   - It passed on **1,000 of 1,000** themes (500 seeds × light and dark), taking 3.7–3.8 ms each in node [M1] H. Re-run in verification: 1,000/1,000 again at 3.8–4.0 ms each, and 1,400/1,400 when `makeTheme()` options are forced (every 15° of hue × 5 schemes × 3 grounds × 2 voices × 2 modes) [V1] H.
4. **Six hand-tuned worlds pass every audit in both modes:** wood "workshop", paper "notebook", ceramic "glaze", enamel "signal", neon "nightmarket" and slate "chalk".
   - Worst cases: ink on the selected cell 7.08:1; conflict ink 4.51:1; box lines 4.10:1 on the board and 3.85:1 on the alternate cell tint; piece rims 10.5:1 [M1] H.
   - Rendered 24 times (360 and 1240 px, light and dark) with 0 console errors and no horizontal overflow [M3] H.
5. **Phone maths for 44 px cells.** At 360 px, the platform's 16 px gutters [S1] plus the theming housing frame (`clamp(8px, 2.2vw, 14px)`, 8 px at 360 px [S2]) leave 312 px [M1] H. That gives:
   - 7 columns of 44 px, but only if grid lines are a drawn overlay (gap 0). With 1 px layout gaps it gives 6.
   - The platform asks for "a side gutter of at least 16px"; its own starter `.band` uses `max(5vw,16px,…)`, which is 18 px at 360 px. That leaves 308 px, exactly 7 × 44 with no slack, so any extra border, padding or safe-area inset drops the board to 6 columns (added in verification) [S1][V1] H.
   - 9 columns at 34 px, which meets WCAG 2.5.8's 24 px [S23] but not the house 44 px.
   - 3×3 pencil marks reach the platform's 13 px text floor [S1] only from 49 px cells, so 6 columns at 360 px work (52 px cells) and 7 do not.
6. **Google-served fonts keep `tnum` but drop `zero`, `case` and stylistic sets.** Over 40 families, none of the served files had `zero`, `case` or any `ss01`–`ss20` (re-checked on 46 families, TTF and latin woff2, in verification [V2]). Inter's served file has only `calt, ccmp, dnom, frac, locl, numr, pnum, tnum` as substitution (GSUB) features, plus the positioning (GPOS) features `kern, mark, mkmk` (corrected in verification: the first draft listed the GSUB set as the whole feature list) [M2][V2] H.
   - So `font-variant-numeric: slashed-zero` does nothing with these files.
   - DM Sans, Lexend, Fredoka and every display face tested lack `tnum`, so timers set in them jitter [M2] H. One exception: Caveat at 400 happens to have ten equal-width digits without `tnum`; Caveat 700, the weight used here, does not (434–471 units) [V2] H. Two of [S2]'s text faces are affected (§5).
7. **Series type stack.** Use Figtree for UI (`tnum` present, 19.7 KB variable woff2) and Atkinson Hyperlegible Next for numerals (`tnum` present, 33.2 KB variable woff2, OFL, Braille Institute) [M2][S25] H. Each world adds one display face, used for titles only. `text=` shrank display faces by 72–76% [M2][S26] H.
8. **Pieces use Paul Tol's "bright" colours with one silhouette each.** Six colours, grey left out [S20][S21] H. Minimum ΔEOK between any two pieces [M1] H (reproduced within 0.001 with DaltonLens [V3]):
   - 0.180 for normal vision (Okabe–Ito's seven: 0.156);
   - 0.090 under protan simulation (0.090);
   - 0.085 under deutan simulation (0.079).

   Rims follow the surface the piece sits on, not the theme mode. A mode-based rim measured 1.09:1 on the neon world's light-mode board; this bug was fixed (§4).
9. **Dark mode by material.** Reflective materials (wood, paper, ceramic) darken. Emissive ones invert: the neon world's box lines are unlit glass tubes by day and lit tubes at night (§6). Mini Metro ships "colourblind and night modes" as designed modes [S7] H.
10. **Motion with weight.** "No matter how squashed or stretched out a particular object gets, its volume remains constant", and "flexible parts should squash more and rigid parts less" [S22] H.
    - The kit keeps sx × sy = 1 and assigns squash per material: wood 8%, paper 4%, ceramic, enamel, neon and slate 0, which get a different verb.
    - Springs become CSS `linear()` (Chrome 113, Safari 17.2, Firefox 112) [M4] H.
    - Hand-drawn worlds use 3 pre-baked boil frames, like Baba Is You's wobble frames "0-2" [S14] M. A "disable wobble" setting is needed, as Baba added [S15] H.
11. **A series look is a set of construction rules, not a palette.** Sinking Star's four worlds were "crafted with the same guiding principles of style and construction" and differ by biome, culture and architecture [S10] H. Tatham's 40 puzzles derive their colours from the host's background colour [S19] H. @puzzle's constants are listed in §9.
12. **Colour-script the catalogue before release.** Monument Valley's team "printed out every screen of the game and pasted them all on a wall so we could see the game as a colour script" [S5] H. Our equivalent is a contact sheet of every world and mode rendered headless (§9.3).
13. **Bevels need room in lightness.** Tatham's `game_mkhighlight()` exists because a white default background leaves no room for highlights [S19] H. The kit fails a housing whose top or bottom bevel differs from the frame by less than ΔEOK 0.03 (two just-noticeable differences); the worlds score 0.049–0.189 [M1] H.
14. **Do not clone.**
    - No impossible-architecture princess.
    - No pushable rule-word blocks styled like Baba's.
    - No Tube-map roundel or exact line colours.
    - No tilt-shift agent figurine.

    Generic forms are fine: transit-map geometry, dioramas, word tiles in our own type. Every game name in this report is evidence only (L).

---

## Findings

### 1. What acclaimed puzzle games teach (principles, not assets)

| Game (studio) | Principle in their own words | @puzzle translation | Conf. |
|---|---|---|---|
| **Monument Valley** (ustwo games, 2014) | "We planned from the beginning to make a game where every screen could be framed and hung on a wall"; "very little marketing imagery that isn't playable"; each level's palette "evolved very organically"; every screen printed "on a wall so we could see the game as a colour script"; shaders let them "apply colour directly instead of creating a true lighting system"; Ken Wong is credited as designer and lead artist [S5] | The opening board state *is* the gallery thumbnail, so design the start position as a poster ([S1] asks for "a posed, vivid moment of play"). Colour is set per surface, not lit. Review a catalogue as a colour script. | H |
| **Hitman GO** (Square Enix Montréal, 2014) | "We created all the nodes and the lines [of the puzzles] first, and only later did we dress them up" (Dan Lutz); inspirations were "architectural models, dioramas" and lots of "empty space"; "Anything that can't be killed or used ... is inert, part of the scenery" (journalist's description) [S6] | Build and test the mechanic on a grey board first; dress it last. Scenery never looks interactive. The diorama, a board standing on a plinth, is the origin of the "designed housing" idea (§8). | H |
| **Mini Metro** (Dinosaur Polo Club, 2015) | "As neither of us were artists, and both had limited hours, we decided on something procedural with an abstract art style that wouldn't require significant production art" (Peter Curry) [S8]; maps "in the classic abstract subway style of Harry Beck"; "Several colour modes ... including colourblind and night modes"; crossover maps "each with a unique colour palette" [S7]; visual design by Jamie Churchman [S9] | Borrow a real graphic *tradition* (transit diagrams, printed puzzle books, enamel signs), not a specific artwork. Ship night and colour-blind modes as designed variants. One mechanic family can carry several palettes. | H (M for [S9]) |
| **Order of the Sinking Star** (Thekla, Oct 2026; 1,000+ puzzles, four worlds) | Blow: "notice when my brain is working too hard"; a background can look "too 'foregroundy'". Scheu: "contrast in lighting, colour, value and scale" to emphasise the play area; "gameplay clarity and good visual design almost always go hand-in-hand"; worlds share "the same guiding principles of style and construction"; levels built from "a shared library of assets and materials and a modular approach"; fog and clouds used to "emphasise the play area" [S10] | Our rules: board contrast beats background contrast, decoration stays at 1.35:1 or below against the ground, and fog stands in for depth (§7). The world bible fixes construction; artists (or seeds) vary the surface. | H |
| **A Monster's Expedition** (Draknek & Friends, 2020) | "We very much need to provide a good overview of the puzzle at-hand, as well as make it easy to read the grid. This means no big forest obscuring your view until an opportune moment" (Ben Davis; the last four words restored in verification: occlusion is kept for chosen reveals, never during a puzzle). "Bright, welcoming color palettes and squishy, round forms both made the game ultra readable and reinforced the idea that this wasn't something you needed to get frustrated with"; the art "play[ed] along with" the sound (Adam deGrandis) [S11] | Nothing occludes the board. Rounded forms and warm, bright fields signal "no penalty". Material, sound and motion share one verb (§8). | H |
| **Baba Is You** (Hempuli, 2019) | Sprites cycle through wobble frames "0-2" (XTREME spin-off modding note) [S14]; after a player request to disable animation, the developer replied "I'll definitely implement that", and a later reply reports a "Disable wobble effect" setting, with the solved message still wobbling [S15] | A still grid feels alive with three pre-baked frames, not physics. A setting turns it off, and `prefers-reduced-motion` defaults it off. | M (frame count from the spin-off), H (setting) |
| **Dots / Two Dots** (Dots, 2013–) | "We started with 'what would this look like,' and then let the gameplay happen out of that" (Patrick Moberg, after a Yayoi Kusama exhibition); "a team of six visual artists" [S16] | The opposite route to Hitman GO, and also valid: a single strong shape grammar can generate the mechanic. Hold to one primitive (the dot, the tile, the tube). | H |
| **Islanders** (Grizzly Games, 2019) | "Every time we made a decision, we asked ourselves: Can we make it simpler? Can the game still be fun if we cut this feature?" [S13] | Every ornament must justify itself; cut before adding. | H |
| **Hexcells** (Matthew Brown) | Orange unrevealed tiles, blue or black revealed; clue modifiers drawn as `{}` and `-` around numbers; "minimalistic" art with orange/blue contrast [S17] | State differences use complementary hues *and* typographic marks, so colour is never the only cue. | M (secondary) |
| **I Love Hue** (Zut) | "a puzzle of perception, not logic"; "learn to see the smallest difference between similar colours" [S18] | When colour *is* the content, CVD-safety cannot be fully met. Offer a numbered or luminance-only mode, and label the genre honestly. | H (store copy) |
| **Sable** (Shedworks; not a puzzle game) | "Having light and shadows helps players figure out where they sit on a surface"; distant fog was "really, really key" to mid-distance readability; outlines fade with distance [S12] | Contact shadows under pieces and housings; paler, lower-contrast far layers in scenes (§7). | H |
| **Simon Tatham's Puzzle Collection** (40 games) | "Most games use the front end's default colour as their background"; `game_mkhighlight()` derives highlight and lowlight and adjusts the background "if it's too light for highlights to show up" [S19] | A series look can be *derived* from the host. We derive from `data-theme` and the seed, and audit bevel visibility. | H |

Not found: no primary art-direction statement for **Snakebird**, **Islanders**' palette in particular, or **Two Dots**' level art. Searches returned only reviews and portfolios, so this report makes no claims about them.

**Seven principles distilled from the table** (each is checkable, see §2 and §3):

1. **Clarity first.** The grid reads from the background at a glance; each class of thing gets its own value band.
2. **One screen, one idea.** Everything needed sits inside the housing, and the board never scrolls on desktop.
3. **Mechanic first, dressing last.** Ship a grey-box version that passes the audits, then add the world.
4. **Style comes from a constraint and a real tradition**, such as transit maps, enamel signs or school chalkboards, never from another game.
5. **Value ladder.** Ground < housing < board < marks, in contrast steps the audits enforce.
6. **Motion is life, not noise.** Idle motion is tiny, pre-baked and switchable; event motion is tied to rules (game-feel report [S4]).
7. **A series is construction, not colour.** Frame grammar, type stack, piece alphabet and motion grammar stay constant; material, palette, display face and ornament vary.

---

### 2. Grid legibility

#### 2.1 The value ladder

The kit's `auditWorld()` encodes the ladder as hard checks. These are design floors chosen here, except where WCAG is cited.

| Layer | Rule | Why |
|---|---|---|
| Ground decoration | `deco` vs `bg` ≤ 1.35:1 (worlds: 1.03–1.14) | Pattern reads as texture, not content; never behind text [S1] |
| Housing silhouette | `frame` vs `bg` ≥ 1.5:1, **or** `frameRim` vs `bg` ≥ 3:1 | The object stands off the ground |
| Board inside frame | `board` vs `frame` ≥ 1.5:1, **or** `frameRim` vs `board` ≥ 3:1 | The play area is the brightest (light) or deepest (dark) flat field |
| Bevels | ΔEOK(`frameHi`, `frame`) and ΔEOK(`frameLo`, `frame`) ≥ 0.03 (two JNDs) | Tatham: highlights vanish on too-light bases [S19] |
| Box/region lines | `gridMajor` ≥ 3:1 vs `board` and `cellAlt` (worlds: 4.10–8.44 on `board`, 3.85–7.83 on `cellAlt`) | WCAG 1.4.11 non-text contrast |
| Cell lines | `gridMinor` ≥ 1.6:1 vs `board` (design floor, as in [S2]) | Quiet, but survives a squint |
| Givens | `ink` ≥ 7:1 on every cell state (worlds: 7.08–17.41) | AAA body text |
| Entries, pencil, conflicts | ≥ 4.5:1 on every cell state | AA text |

**Squint test (L).** Blur the screenshot by about 8 px. You should still see the board as one block, the box lines, and the selected cell; nothing else.

#### 2.2 Line weights and crispness

**Defaults:**

- Cell lines 1 px, box and region lines 3 px, the board edge drawn by the housing's 2 px rim (`SERIES.gridMinorPx`, `gridMajorPx`).
- On cells under 40 px, box lines can drop to 2 px; the 3:1 contrast floor still holds (L).

**Draw the lines, don't lay them out.**

- With `gap: 1px` the gaps cost layout width (§2.4).
- An overlay SVG in cell units costs none and also handles irregular regions.
- `regionEdges(regions, cols, rows)` returns one merged `major` path (region borders) and one `minor` path (cell lines). For a 9×9 sudoku that is 4 major and 12 minor runs; for 6×6 with 2×3 boxes, 3 and 7 [M1] H.

**Making lines crisp:**

- `vector-effect="non-scaling-stroke"` keeps a stroke's width "not dependent on the transformations of the element (including non-uniform scaling ...)" [S29] H. A `viewBox="0 0 6 6"` with `preserveAspectRatio="none"` can then stretch to any board size with exact 1 px and 3 px lines.
- `shape-rendering="crispEdges"` asks the browser to "align edges with device pixels" [S29] H. Use it on the minor lines only, because it can also turn off anti-aliasing on curves.
- On Canvas, odd-width lines "do not appear crisp, because of the path's positioning", so offset them by half a pixel [S29] H.
- Scale the canvas backing store by `devicePixelRatio`, or it looks "blurry on retina screens" [S29] H.

```html
<div class="board"><div class="grid" role="grid"><!-- 36 cell buttons, no borders, gap 0 --></div>
  <svg class="lines" viewBox="0 0 6 6" preserveAspectRatio="none" aria-hidden="true">
    <path d="M1 0V6M2 0V6M4 0V6M5 0V6M0 1H6M0 3H6M0 5H6" stroke="var(--grid-minor)" stroke-width="1"
          vector-effect="non-scaling-stroke" shape-rendering="crispEdges" fill="none"/>
    <path d="M3 0V6M0 2H6M0 4H6" stroke="var(--grid-major)" stroke-width="3" stroke-linecap="square"
          vector-effect="non-scaling-stroke" fill="none"/>
  </svg></div>
<style>
.board{position:relative}
.grid{display:grid;grid-template-columns:repeat(6,var(--c))}
.lines{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}
</style>
```

(The two paths are `regionEdges(boxRegions(6,6,3,2),6,6)` output, verbatim [M1].)

#### 2.3 Digits in cells

- **Size.** Digits at 56% of the cell (`font: 700 calc(var(--c) * .56)/1`) gave 29 px digits in 52 px cells and 36 px in 64 px cells in [M3]. That is large and clear of the 3 px selection ring.
- **Givens and entries differ in two ways.** Givens are weight 700 in `ink`. Entries are weight 400 in `entry`, at least ΔEOK 0.08 from `ink` (the worlds measure 0.135–0.335) [M1] H. The weight difference survives greyscale and CVD; the colour difference survives low-resolution glances.
- **Pencil marks.** A 3×3 mini-grid in `inkMuted`, `font-size: max(13px, calc(var(--c) * .25))`. The 13 px floor is the platform's "nothing below 13px" [S1]. `floor(cell / 3 × 0.8) ≥ 13` holds only from 49 px cells (the 0.8 glyph-to-sub-cell ratio is a design choice made here, L; the arithmetic is checked [V1]), so:
  - 6×6 at 360 px gives 52 px cells and 13 px marks [M1][M3] H;
  - 7 columns at 360 px gives 44 px cells, where marks must become a count badge or corner marks, or the board must zoom (L).
- **Clue modifiers as typography.** Hexcells wraps numbers in `{}` or `-` to show a clue type [S17]. Use typographic marks (brackets, bars, dots) for clue *types*, and keep colour for *state*.

#### 2.4 Touch-sized cells

- **Targets.** Apple: "a hit region of at least 44x44 pt" [S24] H. WCAG 2.5.8 (AA) asks for at least "24 by 24 CSS pixels" or enough spacing [S23] H. The house rule is 44 px.
- **Columns that fit at 44 px** (`maxCols`, 16 px gutters, the theming frame, gap 0) [M1] H:

  | Viewport (px) | Columns at 44 px |
  |---|---|
  | 320 | 6 |
  | 360–400 | 7 |
  | 412–430 | 8 |

  With 1 px layout gaps, 360 px drops to 6. With the platform starter's `max(5vw,16px)` gutter (18 px at 360 px) the board gets 308 px: still 7 columns, with 0 px to spare [S1][V1] H.
- **A 9×9 board on a phone** gets 34 px cells at 360 px and 38 px at 400 px (`boardFit`) [M1] H. That is AA-legal but below the house 44 px. The accessibility report's position is that "larger boards need a zoomable viewport, not smaller cells" [S3]. The alternative is AA cells plus a 44 px number pad, which makes cell selection the only small-target action. This is an open decision (Open questions).

---

### 3. Colour systems for puzzle states

#### 3.1 State inventory (every state has a non-colour twin)

| State | Colour role | Non-colour cue | Contrast duty |
|---|---|---|---|
| Given | `ink`, 700 | weight; "given" in the accessible name [S3] | 7:1 on all states |
| Entry | `entry`, 400 | weight | 4.5:1 on all states; ΔEOK ≥ 0.08 from `ink` |
| Pencil | `inkMuted` | small 3×3 layout | 4.5:1 on all states |
| Selected | `sel` fill + `selRing` | 3 px inset ring | ring 3:1 vs `sel`, `board` and `peer`; `sel` at least 3 JNDs from `board` |
| Peers (row, column, box) | `peer` | none needed (a convenience) | 1–2.5 JNDs from `board`; 0.04+ from `sel` |
| Same value | `same` | the digit itself | 0.03+ from `peer` and `sel` |
| Conflict | `dangerInk` digit | corner notch + status-plate sentence | 4.5:1 on all states |
| Solved / status | `successInk` on the plate | text | 4.5:1 on `board` and `cellAlt` |
| Region tint (optional) | tints | region border (`gridMajor`) carries identity | `ink` 7:1 on each tint [S2] |

**Two placement rules (L):**

- All text other than the title sits on the board colour. The status plate in the specimen is a board-coloured strip inside the housing. Status colours therefore have one surface to pass, however loud the ground is.
- Conflicts use a corner notch, not stripes behind the digit, because stripes behind text break [S1].

#### 3.2 `stateLayer()`: the bridge to the generator

**What it does.** It takes one mode of a `PuzzleTheme.makeTheme()` theme and searches OKLCH lightness and chroma near the board's lightness, in steps of 0.01 L and 0.01 C, then audits the result:

- **Selection** takes the theme's accent hue, aiming at ΔEOK about 0.085 from the board.
- **Peers** take the board's own hue (0.022–0.05 from the board).
- **Same value** takes the primary hue. If primary and accent are within 40°, it takes the accent hue + 120° instead.
- **Entries** take the primary hue unless it is within 50° of the danger or success hue; then they use blue (255°). That way entries never read as "error" or "solved".
- **The selection ring** is the theme's `focus` if it reaches 3:1 against `sel`, `board` and `peer`; otherwise it is `ink`. It fell back to `ink` on 339 of 1,000 themes.
- **`dangerInk` and `successInk`** are re-solved against all five cell surfaces. The generator guarantees `success` only against `bg` and `surface`; before this fix, 105 of 400 themes (seeds 0–199) failed `success` on the board, at 4.15–4.49:1, and 145 of 400 failed on the board or `cellAlt`, down to 3.73:1 (corrected in verification: the draft said "at up to 4.25:1") [M1][V1] H.

**Results over 500 seeds × 2 modes** [M1] H: 1,000 of 1,000 themes passed, at 3.7–3.8 ms each. Worst cases:

| Measure | Light | Dark |
|---|---|---|
| `ink` on `sel` | 10.62:1 | 9.21:1 |
| `entry`, `inkMuted`, `dangerInk` | 4.52:1 | 4.52:1 |
| `selRing` | 3.02:1 | 4.29:1 |
| ΔEOK `sel`/`board` | 0.081 | 0.082 |
| ΔEOK `peer`/`board` | 0.029 | 0.029 |
| ΔEOK `same`/`peer` | 0.035 | 0.035 |
| ΔEOK `entry`/`ink` | 0.22 | 0.243 |

```js
// In a template: generator theme + state layer, per mode (both files inlined; no DOM needed for the maths).
// makeTheme() throws when no theme meets its rules: in verification, forcing {ground:'white'} with hue 195 or 210
// threw for every scheme (its machine-default guard), so keep a known-good fallback seed.
let t; try { t = PuzzleTheme.makeTheme(THEME.seed, THEME); } catch (e) { t = PuzzleTheme.makeTheme('fallback'); }
const mode = document.documentElement.dataset.theme
  || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
const s = PuzzleArt.stateLayer(t.color[mode], mode);       // { entry, sel, peer, same, selRing, dangerInk, successInk, ok, audit }
if (!s.ok) console.warn('state layer:', s.audit.fails[0]);  // never seen in 1,000 themes [M1]
for (const k of ['entry', 'sel', 'peer', 'same', 'selRing', 'dangerInk', 'successInk'])
  if (s[k]) document.documentElement.style.setProperty('--' + k.replace(/[A-Z]/g, (c) => '-' + c.toLowerCase()), s[k]);
```

(Corrected in verification: `stateLayer()`'s early exit used to return `{ ok: false, reason }` with no `audit`, so `s.audit.fails[0]` threw a TypeError for a theme whose ink cannot reach 7:1 on any selection tint. The kit now always returns `audit.fails`, and the loop skips unsolved roles [V1] H.)

Re-run it from the same `MutationObserver` on `data-theme` that [S2] §1.7 already uses.

#### 3.3 The six art-directed worlds

These are hand-tuned presets with the same token names. Use them when a template wants a strong identity rather than a seed. Selected key hexes are below; the full sets are in `WORLDS`.

| World | Material, display face | Light: bg / frame / board / ink / entry / box line / sel | Dark: bg / board / sel |
|---|---|---|---|
| workshop | wood, Lilita One | #ffd35c / #a3632c / #fcf5e8 / #1f140a / #1747c2 / #6e4520 / #ffe39a | #2b1d0e / #231a12 / #4f3a12 |
| notebook | paper, Kalam 700 | #285d44 / #f3efe6 / #ffffff / #22252a / #1a43b5 / #4f7fbf / #fff1a0 | #0f2a1f / #1c2024 / #45400f |
| glaze | ceramic, Fraunces | #195c63 / #e9f1ee / #fbfdfb / #13285e / #0d6a5a / #2346a0 / #fde49a | #0d3236 / #172628 / #4b4210 |
| signal | enamel, Bungee | #c7361f / #c9a23a / #fbfbf8 / #111a2e / #1b4fd6 / #6d5310 / #ffe07a | #3a0f09 / #15171c / #4e3f0e |
| nightmarket | neon, Tilt Neon | #f2a7b8 / #3a2f3f / #221b28 / #fbf3f7 / #7ff3ff / #d9a9c6 / #4c3a5a | #2a0e1c / #17121b / #3d2b4b |
| chalk | slate, Caveat 700 | #9cc7a4 / #b07a43 / #2f3a36 / #f4f2ea / #9fd8ff / #c9d3cc / #3f564c | #13221a / #262f2c / #3f554b |

**Choices that avoid the platform's "machine default" palettes:**

- Grounds are committed colour fields (yellow, deep green, teal, signal red, pink, sage), not pale blue-grey or cream [S1].
- Nightmarket and chalk keep a dark board in light mode, because a chalkboard and a neon sign are dark objects. The platform allows a "one visual world" page to fix its palette [S1].
- Two worlds needed tuning during verification. In glaze dark, `dangerInk` on `sel` was 4.23:1 (sel #504716 → #4b4210). In chalk light, `ink` on `sel` was 6.65:1 (sel #435a50 → #3f564c) [M1] H.

---

### 4. Colour-blind-safe pieces and regions

**Prevalence.** About 1 in 12 men have a colour-vision deficiency (NEI, via [S2][S3]). WCAG 1.4.1 forbids colour as the only cue [S3].

**The piece alphabet.** Paul Tol's "bright" scheme is his "default colour scheme for qualitative data": `#4477AA, #EE6677, #228833, #CCBB44, #66CCEE, #AA3377` (grey `#BBBBBB` left out) [S20] H. The `tol-colors` 2.2.0 package is BSD-3-Clause [S21] H. Each colour is paired one-to-one with a silhouette: circle, triangle, square, diamond, star, plus. A colour-blind player identifies pieces by shape, and anyone can by greyscale lightness.

**Separation** (minimum pairwise ΔEOK, using [S2]'s Viénot simulation; tritan not simulated) [M1] H:

| Set | Normal | Protan | Deutan |
|---|---|---|---|
| Tol bright, 6 (ours) | **0.180** | **0.090** | **0.085** |
| Okabe–Ito, 7 (from [S3]) | 0.156 | 0.090 | 0.079 |
| Generator pieces, worst of 1,000 seeds [S2] | ≥ 0.10 | ≥ 0.04 | ≥ 0.04 |
| Tol light, 8, as region tints | 0.094 | 0.048 | 0.059 |

**Rims and glyphs:**

- **The rim follows the surface.** Use `rimFor(surface)`, the better of `#151515` and `#f2f2f2`. The first draft keyed the rim to the theme mode and measured 1.09:1 (nightmarket) and 1.55:1 (chalk) on light-mode dark boards. All twelve world/mode pairs now give 10.5–18.3:1 [M1] H.
- **Glyph colour on pieces.** On white, only Tol's blue (4.70), green (4.53) and purple (6.09) reach 4.5:1, which matches Tol's own note that "the blue, green and purple from the bright scheme can be used" when 4.5 against white is required [S20][M1] H. Glyphs therefore use `onColor()` per piece, never one fixed colour.

**Region tints.** Tol says the bright colours "are too strong to use for backgrounds to mark (black) text" and designs "light" for "labelled cells" [S20] H. Tol light keeps `#111111` text at 7.51–13.79:1, but its CVD separation (0.048 / 0.059) is only about 2.5 JNDs. So a region's identity is carried by its `gridMajor` border, and the tint is a second cue [M1] H.

**Colour-as-content genres** (gradient sorting, hue matching, of which I Love Hue is the archetype [S18]) cannot pass the "colour is never the only cue" rule as they stand. Ship them with a numbered-tile mode and a luminance-only palette, and describe the genre plainly (L).

---

### 5. Typography for game UI (Google Fonts)

**Measured** [M2] H. Latin subset, served by `fonts.googleapis.com/css2` on 2026-12-10. "tnum" means the feature is present *and* makes all ten digits the same width in our check.

| Family | Served size, latin | Tabular digits | Note |
|---|---|---|---|
| Atkinson Hyperlegible Next | 45.5 KB TTF at 400; 33.2 KB variable woff2 (200–800) | `tnum` ✓ | Built "to increase legibility for readers with low vision" [S25]; added to Google Fonts 2025-01-07 |
| Atkinson Hyperlegible Mono | 32.0 KB | tabular by default | Monospace; good for timers |
| Figtree | 35.1 KB TTF; 19.7 KB variable woff2 | `tnum` ✓ | Series UI face (also [S2]) |
| Inter, Manrope, Outfit, Rubik, Space Grotesk, Sora, Plus Jakarta Sans, Grandstander, Baloo 2 | — | `tnum` ✓ | Inter's served woff2 has only `calt, ccmp, dnom, frac, locl, numr, pnum, tnum` in GSUB, plus `kern, mark, mkmk` in GPOS (corrected in verification) |
| Nunito, Nunito Sans, IBM Plex Sans, Lato, Source Sans 3, Roboto Flex, JetBrains Mono, Recursive, Varela Round | — | tabular **by default** | Digits all 0.5–0.63 em |
| Red Hat Display | — | `tnum` present, but digits **not** all equal in our check | Test before use |
| **DM Sans, Lexend, Fredoka, Quicksand, Comfortaa, Patrick Hand** | — | **none** | Proportional only: timers jitter |
| Display faces: Lilita One, Bungee, Kalam, Caveat, Fraunces, Tilt Neon, Sniglet, Righteous, Chewy | 10–50 KB woff2 | **none** | Titles only. Caveat 400 happens to have equal digits; Caveat 700 does not [V2] |

Sizes in the TTF column are the single file served to a non-browser user agent, which is not split by `unicode-range`; the woff2 figures are the latin subset. A css2 request for two or more weights of a variable family (for example `wght@400;700`) returns the full variable latin file (Atkinson Hyperlegible Next 33.2 KB, Figtree 19.7 KB); a request for one weight returns a static instance (11.8 KB and 11.1 KB). So request one weight when only one is used [V2] H.

**Findings from the measurements** [M2] H:

1. **No served file had `zero`, `case` or any `ss01`–`ss20`**, across all 40 families checked (the TTFs and the woff2 samples alike). So `font-variant-numeric: slashed-zero` ("corresponds to the OpenType values `zero`" [S27] H) is a no-op with Google-served files. Choose families whose default 0 and O already differ; Atkinson Hyperlegible was designed around "unambiguous, distinctive elements" [S25] H. Whether this stripping is documented policy was not found (Open questions).
2. **[S2]'s `TYPE_PAIRS` use DM Sans and Lexend as text faces, and neither has tabular digits.** In those themes, timers, counters and clue rows must switch to the numeral face (L, follows from [M2]).
3. **`tabular-nums` matters for changing numbers and number columns, not for one centred digit per cell.** Use it on timers, move counters, score plates, and nonogram or Kakuro clue rows. This matches the platform's "tabular-nums only in columns" [S1].
4. **`text=` subsets the font files of a request to the characters asked for.** It "applies to all families in the request" (corrected in verification: the first draft said it subsets one family). Google says the saving can reach "up to 90%" [S26] H. Measured with a 49-character title string [M2] H; two other strings of 47 and 49 characters gave 73–78% for Lilita One and Bungee, 73% for Fraunces and 74% for Caveat 700, so expect roughly 72–78% depending on the string [V2] H:

   | Face | Full latin | With `text=` | Saving |
   |---|---|---|---|
   | Lilita One | 10.4 KB | 2.5 KB | 76% |
   | Bungee | 14.0 KB | 3.4 KB | 76% |
   | Fraunces (opsz, wght, SOFT) | 32.1 KB | 9.0 KB | 72% |
   | Caveat 700 | 49.8 KB | 13.1 KB | 74% |

   `tnum` survived `text=` in Figtree and Atkinson Hyperlegible Next. `text=` "can only be specified once" per request [S26], so request display faces separately.

**Series stack (constant in every game):**

- UI: Figtree 400/600/800.
- Numerals: Atkinson Hyperlegible Next 400/700 with `font-variant-numeric: tabular-nums` where numbers change.
- One display face per world, at 24 px or more, for the title and win banner only, never for clues or cells.

**World pairings** (all on Google Fonts; display faces have no `tnum`):

| World | Display | Feel |
|---|---|---|
| workshop | Lilita One | chunky, warm; carries a Reserved Font Name, so a subset you inline must be renamed [S2] |
| notebook | Kalam 700 | handwriting |
| glaze | Fraunces 700, `SOFT` 100 | soft serif |
| signal | Bungee | sign-painter caps; its built-in caps fit signage |
| nightmarket | Tilt Neon | tube lettering |
| chalk | Caveat 700 | chalk script |

None is on the platform's leave-out list, which names Bricolage Grotesque [S1].

```html
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Atkinson+Hyperlegible+Next:wght@400;700&family=Figtree:wght@400;600;800&display=swap">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Lilita+One&text=Workshop%20Solved!%200123456789&display=swap">
<style>
body{font-family:Figtree,system-ui,sans-serif}
.cell,.pad button{font-family:'Atkinson Hyperlegible Next',Figtree,sans-serif}
.timer,.counter,.clues{font-variant-numeric:tabular-nums}
h1,.win{font-family:'Lilita One',Figtree,sans-serif}
</style>
```

---

### 6. Dark variants

**Platform rules.** The theme arrives as `data-theme="dark"`, `"light"` or nothing, and the page "must read well in all three"; "The dark theme is the same idea at night" [S1] H. [S2] §1.7 covers the colour maths (re-solved, not inverted). Here is what changes *per material*:

| Material | Night behaviour | In the kit |
|---|---|---|
| Wood, paper, ceramic, slate (reflective) | Same hue, frame L drops by about 0.2, board drops to L 0.2–0.3; bevels keep ≥ 0.03 ΔEOK | workshop, notebook, glaze, chalk dark |
| Enamel (reflective, saturated) | Ground keeps its signal hue at low L (#3a0f09); brass frame darkens; board goes near-black so the brass wires (box lines) lead | signal dark |
| Neon (emissive) | **Inverts.** By day the box lines are unlit glass (one flat stroke plus a highlight); at night they light up as three stacked strokes (halo 16%, glow 50%, hot core) with no blur filter | `neonTube(d, {lit})`, nightmarket |
| Pieces | Fills keep their hue; rims flip with the surface (`rimFor`) | §4 |

- **Emissive things get brighter at night; reflective things get darker** (L). This gives each world a reason to look different at night rather than merely dimmer. Mini Metro treats night as a designed mode alongside colour-blind mode [S7] H.
- **`worldCSS(name)`** emits the three theme states as plain blocks, the same pattern as [S2]'s `toCSS()`. It avoids `light-dark()` (Chrome 123, Safari 17.5, Firefox 120 [M4]).

---

### 7. Procedural illustration techniques

**Already in [S2] (use, don't rewrite):**

- Truchet tiles, tileable noise textures (paper, felt, wood, marble) and woven cloth;
- Poisson-disk sampling and flow fields;
- isometric boxes, critters, identicons, rosettes and `feTurbulence` grain;
- the base housing.

**Added by the kit:**

| Technique | Function | Notes |
|---|---|---|
| Wood grain as a filter data URI | `woodSVG({base, line})` | `feTurbulence` with two base frequencies (`0.006 0.09`: long along x, tight along y), alpha banded by a `feFuncA type='table'` into growth lines, flooded with `frameLo`. `stitchTiles='stitch'` keeps it tileable [S2]. |
| Paper fibre | `paperSVG({base})` | Fractal noise lit by `feDiffuseLighting` with a distant light at azimuth 225° (top-left, matching `SERIES.light`), multiplied over the paper colour |
| Chalk dust | `slateSVG({base})` | Sparse light noise at 16% opacity, on the frame and tray only |
| Neon tube | `neonTube(d, {color, lit})` | Three strokes with `vector-effect: non-scaling-stroke`; no `feGaussianBlur`, so it is cheap and safe to repaint |
| Guilloche, rosettes | `hypotrochoid(R, r, d)` | Integer R and r close exactly after 2πr / gcd(R, r); lobes = R / gcd(R, r). R = 5, r = 3 gives the 5-lobed band in the specimens [M1] H |
| Hand-drawn outlines | `boilFrames(points, {amp, frames: 3})` | Seeded jitter plus quadratic smoothing, pre-baked, swapped not filtered |
| Region and box lines | `regionEdges()` | §2.2 |

**Rules for illustration** (platform rules [S1] H; the rest L or as cited):

- **Filters are static.** "Never animate filtered or blended elements; it stalls phones." Filter textures are data-URI backgrounds, rasterized once. Animate transforms and opacity of unfiltered layers only.
- **One light.** "Choose one light direction; each form gets a base, a shadow plane clipped to it, and a light edge." The kit's light is top-left: bevels are lighter at the top and darker at the bottom, paper fibres are lit from 225°, and a flat contact shadow sits below the housing (`0 6px 0 -1px`, no blur, because "big soft shadows" are on the leave-out list).
- **Depth by layering.** "Three to five depth layers, far ones paler and closer to the sky." Sable's fog works the same way: it was "really, really key" to mid-distance readability [S12] H. Sinking Star used fog and clouds to "emphasise the play area" [S10] H.
- **Richness from repetition.** "Define once, stamp with `<use>` or a loop, vary size, angle and tone with a seeded random (s=s*16807%2147483647)." The kit's `pm()` is that Park–Miller generator.
- **Scenes crop well.** A background scene uses `preserveAspectRatio="xMidYMax slice"` [S1], with the subject away from the edges.
- **Ornament placement (L).** Ornaments live on the ground band, the frame corners (dovetails, rivets, tape) and the win banner, never inside the play area. Sinking Star's rule against backgrounds that look "foregroundy" [S10] is the test.

**Support** [M4] H: `feTurbulence`, `feDiffuseLighting` and `feDisplacementMap` are universal (Chrome 5, Safari 6, Firefox 3); `mix-blend-mode` Chrome 41, Safari 8, Firefox 32; `mask-image` Chrome 120, Safari 15.4, Firefox 53.

**Render check** [M3] H: all 24 specimen renders (6 worlds × 2 modes × 360 and 1240 px) reached a second animation frame 39–77 ms after navigation, with fonts inlined, in desktop headless Chrome. Treat this as indicative only, not a phone number.

---

### 8. Animation principles (art-direction layer; timings live in [S4])

Lasseter's 1987 paper lists the traditional principles and how they transfer to computer animation [S22] H. Translated for calm puzzles:

| Principle (Lasseter [S22]) | Quote | Puzzle use |
|---|---|---|
| Squash and stretch | "its volume remains constant"; "flexible parts should squash more and rigid parts less" | `squash({amount})` keeps sx × sy = 1 at every key: the 2D form of Lasseter's own 3D note that when scaling up in Z "the object should be scaled down in X and Y to keep the volume the same" (on screen, area stands in for volume; quote checked in verification). Amount comes from the material: `SQUASH = {wood: .08, paper: .04, felt: .10, ceramic: 0, enamel: 0, metal: 0, neon: 0, slate: 0}`. Rigid worlds get another verb: a click (ceramic), a hard snap (enamel), a flicker (neon), a draw-on stroke (chalk). |
| Timing | "More than any other principle, timing defines the weight of an object." | Heavy pieces (wood blocks) use the `settle` spring (ζ 0.81, 1.3% overshoot); light marks use `place` (ζ 0.61, 9% overshoot) [M1] H |
| Anticipation | prepares the audience; directs "the attention of the audience to the right part of the screen at the right moment" | Before an automatic move (gravity, a chain reaction, a hint), pulse or lift the piece that will move for about 80–120 ms (L) |
| Staging | "only one idea be seen by the audience at a time"; "In a still scene, the eye will be attracted to movement" | One animation at a time on the board; idle wobble stops while an event plays. This matches [S4]'s intensity ladder. |
| Follow-through, overlap | (listed principles) | A spring's small overshoot on settle; the status plate updates after the piece lands, not with it |
| Exaggeration | "Accentuating the essence of an idea" | Reserved for the win (the `pop` spring); never during play |

**Springs as CSS `linear()`.**

- `linear()` takes a comma-separated list of stops, each "a `<number>` and optional percentages" [S28] H. It is supported in Chrome 113, Safari 17.2 and Firefox 112 [M4] H.
- `springLinear(p)` samples the analytic damped-spring response about once per 60 Hz frame. The duration is the time for the envelope to fall below 0.001.

| Preset | stiffness, damping | ζ | Overshoot | Settles in | Stops |
|---|---|---|---|---|---|
| place | 1200, 42 | 0.606 | 9.0% | 340 ms | 21 |
| settle | 300, 28 | 0.808 | 1.3% | 531 ms | 33 |
| pop | 700, 24 | 0.454 | 20.2% | 585 ms | 36 |
| wobble | 500, 14 | 0.313 | 35.5% | 994 ms | 61 |

  The self-test checks that each sampled overshoot matches exp(−πζ / √(1 − ζ²)) within 0.02 [M1] H. Most of the visible motion of `place` is over well before the settle time, so it pairs with [S4]'s 140 ms placement feel. Fallback:

```css
:root{--spring-place:cubic-bezier(.34,1.56,.64,1);--spring-place-ms:140ms}
@supports (animation-timing-function: linear(0, 1)){
  :root{--spring-place:linear(0, 0.1347, 0.4089, 0.6855, 0.8967, 1.025, 1.0818, 1.09, 1.0723, 1.0463, 1.0224, 1.0053, 0.9956, 0.992, 0.9921, 0.9941, 0.9965, 0.9985, 0.9998, 1.0005, 1);--spring-place-ms:340ms}}
.cell.just-placed{animation:pz-place var(--spring-place-ms) var(--spring-place)}
@keyframes pz-place{from{transform:scale(.85)}to{transform:scale(1)}}
@media (prefers-reduced-motion:reduce){.cell.just-placed{animation:none}}
```

(The `linear()` string above is `springLinear(SPRINGS.place).css` from the shipped kit, verbatim: 21 stops, 340 ms, peak 1.09 [M1].)

**Line boil and idle life.**

- `boilFrames` pre-bakes three seeded variants of an outline. Swap them at a slow cadence, about 6–8 frames per second (L), as Baba Is You's three wobble frames do [S14] M.
- The boil is paths swapped by `setInterval` or a `steps(3)` sprite. No filter is animated [S1].
- Ship a "Wobble" setting, as Baba added after a player asked [S15] H, and force frame 0 under `prefers-reduced-motion` ([S3] §10: vestibular triggers include spinning and scaling).

---

### 9. Designed housing and the series look

#### 9.1 The housing as a physical object

**Origin.** The platform asks that "A game has bright characterful sprites and a designed housing" [S1] H. Hitman GO's dioramas and architectural models [S6], and Monument Valley's framed screens [S5], are the precedents.

**Construction grammar** (constant across the series; `housingPlusCSS` extends [S2]'s `housingCSS` with the same variables):

- frame, padded `clamp(8px, 2.2vw, 14px)`;
- inset top bevel 2 px in `--frame-hi`;
- inset bottom bevel 3 px in `--frame-lo`;
- outer rim ring 2 px in `--frame-rim`, for silhouette on busy grounds;
- flat contact shadow `0 6px 0 -1px` in a 55% rim mix;
- a recessed board with its own 2 px rim;
- a status plate in the board colour under the board;
- an optional texture slot, `--frame-tex`.

```css
.housing{position:relative;padding:clamp(8px,2.2vw,14px);border-radius:calc(var(--radius,14px) + 10px);
  background:var(--frame-tex,none),var(--frame);
  box-shadow:inset 0 2px 0 var(--frame-hi),inset 0 -3px 0 var(--frame-lo),0 0 0 2px var(--frame-rim),
             0 6px 0 -1px color-mix(in oklab,var(--frame-rim) 55%,transparent)}
.housing>.board{position:relative;background:var(--board);border-radius:var(--radius,14px);overflow:hidden;box-shadow:0 0 0 2px var(--frame-rim)}
```

`color-mix()` needs Chrome 111, Safari 16.2 or Firefox 113 [M4] H.

**Materials** (L except where cited):

| Material | Frame | Grid-line expression | Piece / mark expression | Motion verb | Fits mechanics like |
|---|---|---|---|---|---|
| Wood (workshop) | banded grain filter, dovetail corners | burnt lines in `frameLo` | blocks with 8% squash | drop and settle | sliding blocks, stacking, pushing |
| Paper (notebook) | lit-fibre paper, tape corners | ruled blue lines, red margin | ink digits; highlighter selection | short wipe-in | pencil-heavy logic, nonograms |
| Ceramic (glaze) | white tile with a cobalt band | grout lines | glossy tiles (gloss band kept out of the digit zone: top 10% only) | rigid click | Latin squares, tile matching |
| Enamel (signal) | brass gradient | **cloisonné wires**: the box lines are the metal strips that, in real cloisonné, "remain visible in the finished piece, separating the different compartments" [S31] H | flat fills with rivets | hard snap, `steps()` flashes | region puzzles, map colouring |
| Neon (nightmarket) | dark housing, pink rim | box lines are tubes (unlit by day, lit at night) | glowing entries | ignition flicker on solve, off under reduced motion | loops, paths, connections |
| Slate (chalk) | wooden frame with a chalk tray; dust on the frame only | chalk-white box lines | chalk digits | draw-on stroke | arithmetic, kids' puzzles |

[S2] adds felt (card tables) and metal (consoles).

**Why the material is a mechanic decision (L).** When the grid lines *are* the material (wires, tubes, grout, ruled lines), the housing explains the rules: a cloisonné region cannot leak into its neighbour, and a neon tube is a path.

**Responsive housing.** The frame clamp is 8 px at 360 px. With the platform's 16 px gutter, each side costs 24 px, which leaves 312 px for the board: 7 columns of 44 px with overlay lines [M1] H. A thicker frame, a board padding or 1 px gaps each cost a column on 360 px phones. With the platform starter's 18 px gutter (`max(5vw,16px)` at 360 px) the board gets exactly 308 px = 7 × 44, so one more pixel of anything does too [S1][V1] H.

#### 9.2 Series constants versus world variables

| Constant across every @puzzle game (`SERIES`) | Variable per world |
|---|---|
| Layout order: title, housing (board + plate), controls (the platform's phone order [S1]) | Material and its texture |
| Construction grammar of the housing (§9.1) | Ground colour field and decoration |
| Type stack: Figtree UI + Atkinson Hyperlegible Next numerals | Display face (one) |
| Piece alphabet: Tol bright × six silhouettes, rims follow the surface | Ornament (dovetails, tape, rivets, tubes) |
| State roles and their audits (§3) | State hues (derived by `stateLayer`) |
| Motion grammar: 180 ms `cubic-bezier(.2,.8,.2,1)` UI, spring presets, idle life switchable | Motion *verb* (squash, click, snap, flicker, draw-on) and sound verb ([S4] §1: "pick one material per template") |
| The mark, in `--ink`, same corner and size [S2] | Name and world story |

**The precedents:**

- Sinking Star's worlds differ by "distinct flora and geology, as well as distinct architectural, cultural, and geographic influences" while sharing construction rules [S10] H.
- Mini Metro's crossover maps each get "a unique colour palette" within one look [S7] H.
- Tatham's collection gets one look from one derivation rule [S19] H.

**World bible (six lines, L).** Each game states its world in a comment at the top of `<style>`, alongside the platform's six-line plan [S1]:

```css
/* WORLD    signal: a railway enamel sign, red field, brass wires
   MATERIAL enamel (rigid: SQUASH 0)        DISPLAY Bungee
   GRID     cloisonne wires = box lines     PIECES tol-bright x silhouettes, light rims
   MOTION   hard snap; steps(2) flash       SOUND  metal click
   NIGHT    board near-black, brass leads   ORNAMENT rivets at the four corners
   SERIES   Figtree + Atkinson Next, housing grammar, plate under board */
```

#### 9.3 Colour-script the catalogue

**Practice.** Monument Valley reviewed the whole game as a wall of prints [S5] H. Our equivalent is `specimenHTML(world, mode)` for every world (or seed) in a release, rendered headless at 360 and 1240 px and tiled into one contact sheet. This report did that for 24 renders [M3].

**What the sheet showed:**

- **Distinct at thumbnail size.** The six worlds are distinct even at 300 px wide, because the grounds differ in hue *and* value and the frames differ in material.
- **The night set holds together.** In the dark set the grounds converge toward deep tones, but the frames (wood grain, brass, pink tube, cobalt) keep the worlds apart. That is the argument for putting identity on the housing, not only on the ground.

[S2] Implication 11 adds a registry check: a new theme must differ from recent releases by ΔEOK of about 0.06 on its key colours.

---

## Implications for @puzzle

**Do**

1. **Build in this order:** grey-box mechanic, audits pass, then the world. Run `auditWorld()` (presets) or `stateLayer().ok` (seeded themes) as a release gate next to [S2]'s `audit()`.
2. **Keep the board flat and the housing material.** Textures, gloss and dust go on the frame, ground and bands only. All non-title text sits on the board colour (cells and status plate).
3. **Draw grid lines as an overlay SVG** with `vector-effect: non-scaling-stroke`, using `regionEdges()`. This saves a column on 360 px phones and handles irregular regions for free.
4. **Use the series type stack.** Figtree for UI, Atkinson Hyperlegible Next for every number, one display face per world for titles only. Use `tabular-nums` on changing numbers. Request display faces with `text=`.
5. **Give pieces two cues.** Tol bright plus silhouettes, rims from `rimFor(surface)`, glyph colour from `onColor()`. Region identity lives in borders; tints are a bonus.
6. **Encode every state twice.** Givens differ from entries in weight and colour; conflicts get a notch and a sentence; selection gets a fill and a ring.
7. **Pick the material from the mechanic,** and let it set the motion verb, sound verb and night behaviour together (§9.1).
8. **Motion:** one animation at a time on the board; springs via `linear()` with a `cubic-bezier` fallback; squash only for soft materials; idle boil pre-baked, with a Wobble setting that defaults off under reduced motion.
9. **Design the start position as the poster.** It is the gallery thumbnail and the first screen [S1][S5].
10. **Contact-sheet every release** (worlds × modes × 360/1240) before publishing.

**Don't**

1. Put patterns, grain, gloss or gradients under digits, or animate anything with a filter [S1].
2. Rely on `slashed-zero`, `case` or stylistic sets from Google-served fonts [M2]. Don't set timers in DM Sans, Lexend, Fredoka or any display face.
3. Key piece rims, ink or rings to the theme *mode*. Key them to the *surface*: chalkboards and neon boards are dark in light mode.
4. Use 1 px layout gaps plus a thick frame on phones and still promise 44 px cells.
5. Squash rigid materials, or run more than one board animation at once.
6. Copy a specific game's characters, levels, colours or signature look. In particular: no transit-map roundels or line liveries, no Baba-style rule blocks, no impossible-architecture heroine. Game names are evidence only.
7. Ship a colour-as-content puzzle without a numbered or luminance-only mode.

---

## Open questions

1. **9×9 on phones.** Should the house accept AA-sized cells (34–38 px at 360–400 px) plus a 44 px number pad, or require a zoom-to-box viewport, as [S3] prefers? This needs a decision and a playtest.
2. **Google Fonts feature stripping.** Is the absence of `zero`, `case` and `ss*` in served files documented and stable? No policy statement was found; this report only measured it [M2]. If stable, should @puzzle self-host subsets of the full OFL files as data URIs (with renaming where a font declares a Reserved Font Name [S2])?
3. **Real devices.** Filter data-URI backgrounds and the neon strokes were rendered only in desktop headless Chrome [M3]. iOS Safari and the Claude apps are untested.
4. **Design floors.** Decoration ≤ 1.35:1, bevel ≥ 0.03 ΔEOK, peer tint 0.022–0.05 ΔEOK and selection ≈ 0.085 ΔEOK are editorial choices. Validate them with players, including colour-deficient players; simulation is not perception [S2].
5. **Tritan.** Neither the kit nor [S2] simulates tritanopia (DaltonLens recommends Brettel 1997 for it, per [S2]).
6. **Baba's frame count.** The "0-2" wobble-frame range comes from the XTREME spin-off's modding note [S14], not from the main game's documentation.
7. **Missing primary sources.** No first-party art-direction statements were found for Snakebird, Two Dots' level art, I Love Hue's palette design, or Islanders' palette.
8. **Transit-map styling.** The abstract diagram style is generic, but specific city maps, roundels and line colours may be protected. This was not researched; route to legal before any metro-themed template.

---

## Sources

- [S1] Claude artifacts guide, topic "design" — tool `mcp__claude-artifacts__guide(topic:"design")`, read 2026-12-10 — designed housing, "posed, vivid moment of play", one light, depth layers, seeded repetition, never animate filtered elements, leave-out list (big soft shadows, Bricolage Grotesque, machine-default palettes), no pattern behind text, 13 px minimum, three theme states, "same idea at night", phone order, one-world palettes, tabular-nums in columns — read: full
- [S2] @puzzle internal, research/design/procedural-theming.md and procedural-theming.code.js — /home/user/puzzle/research/design/ — generator token contract (§1.9), dark derivation (§1.7), CVD simulation and quality bars (§1.8), textures (§2), housings (§3.5), brand constants and TYPE_PAIRS (§4.1), Reserved Font Names, catalogue de-duplication — read: full
- [S3] @puzzle internal, research/engineering/accessibility.md — /home/user/puzzle/research/engineering/accessibility.md — §6 CVD (Okabe–Ito separations, NEI prevalence), §7 zoom and cell sizes, §10 reduced motion — read: full (sections cited)
- [S4] @puzzle internal, research/design/game-feel-and-ux.md — /home/user/puzzle/research/design/game-feel-and-ux.md — intensity ladder, timings (140 ms place, easeOutBack), one material per template — read: full (sections 1–3)
- [S5] Ken Wong, "The making of Monument Valley", Creative Bloq (originally Computer Arts issue 228), 2014-07-04 — https://www.creativebloq.com/computer-arts/making-monument-valley-71412213 — every screen framable, colour script on a wall, colour applied directly, Wong as designer and lead artist — read: full
- [S6] Alex Wawro, "For Square Enix, designing Hitman as a 'board game' just made sense", Game Developer, 2014-04-28 — https://www.gamedeveloper.com/design/for-square-enix-designing-i-hitman-i-as-a-board-game-just-made-sense — nodes and lines first, dioramas and architectural models, inert scenery — read: full
- [S7] Dinosaur Polo Club, Mini Metro press kit — https://dinopoloclub.com/press/index.php — "classic abstract subway style of Harry Beck", colourblind and night modes, crossover maps with unique palettes — read: full
- [S8] MCV/Develop staff, "Going underground: The story of Dinosaur Polo Club's Mini Metro", 2017-02-01 — https://www.mcvuk.com/business-news/going-underground-the-story-of-dinosaur-polo-clubs-mini-metro/ — Peter Curry on the procedural, abstract style chosen for lack of artists — read: full
- [S9] Wikipedia, "Mini Metro (video game)" — https://en.wikipedia.org/wiki/Mini_Metro_(video_game) — Jamie Churchman oversaw visual design; bold colours and simple geometry — read: full (secondary)
- [S10] Creative Bloq, "How Jonathan Blow's team made a thousand-puzzle game that's gorgeous and still readable", 2026-11-03 — https://www.creativebloq.com/features/how-jonathan-blows-team-made-a-thousand-puzzle-game-thats-gorgeous-and-readable — grid readable from the background, "brain is working too hard", contrast in lighting, colour, value and scale, shared construction principles across four worlds, modular assets, fog to emphasise play — read: full
- [S11] Game Developer, "The relaxing, open-world puzzle design of A Monster's Expedition" (Road to the IGF), 2021-07-08 — https://www.gamedeveloper.com/game-platforms/the-relaxing-open-world-puzzle-design-of-i-a-monster-s-expedition-i- — grid overview, no occluding forest, bright welcoming palettes and squishy round forms, art following the sound — read: full
- [S12] Chris Kerr, "How Shedworks refined the art of Sable in pursuit of readability", Game Developer, 2022-03-25 — https://www.gamedeveloper.com/marketing/how-shedworks-refined-the-art-of-sable-in-pursuit-of-readability — light and shadow, distant fog, fading outlines — read: full
- [S13] Game World Observer, interview with Friedemann Allmenröder (Grizzly Games), 2019-06-14 — https://gameworldobserver.com/2019/06/14/islanders — "Can we make it simpler?" — read: full
- [S14] Hempuli, "Version 1.4b", Baba Is You XTREME devlog, itch.io (posted 2023) — https://hempuli.itch.io/baba-is-you-xtreme/devlog/559409/version-14b — `MF_changesprite`: "frame = 0-2; one of the wobble frames" — read: full
- [S15] Steam Community, Baba Is You discussions, "Feature request: 'Disable animation' or 'Classic style' option" (developer-tagged reply; later "Disable wobble effect" report) — https://steamcommunity.com/app/736260/discussions/0/2650805212055291931/ — read: full
- [S16] Liz Stinson, "New York City's Dots sees mobile games as art", AIGA Eye on Design, 2018-08-23 — https://eyeondesign.aiga.org/new-york-citys-dots-sees-mobile-games-as-art/ — Kusama inspiration, "what would this look like" first, six visual artists — read: full
- [S17] Wikipedia, "Hexcells" — https://en.wikipedia.org/wiki/Hexcells — orange, blue and black tile states, `{}` and `-` clue modifiers, minimal style with orange/blue contrast — read: full (secondary)
- [S18] Apple App Store, "I Love Hue" listing — https://apps.apple.com/ca/app/i-love-hue/id1081075274 — "a puzzle of perception, not logic" — read: full (store copy)
- [S19] Simon Tatham's Portable Puzzle Collection, developer documentation (version 20261129), §2.8.6 `colours()` and §5.9.10 `game_mkhighlight()` — https://www.chiark.greenend.org.uk/~sgtatham/puzzles/devel/backend.html and .../utils.html — front-end default background, highlight and lowlight derivation, white-background risk — read: full (sections cited)
- [S20] Paul Tol, "Colour schemes" (page updated 2026) — https://sronpersonalpages.nl/~pault/ — bright scheme hexes and role, the 4.5:1-with-white subset, pale and light schemes for labelled cells — read: full
- [S21] PyPI, tol-colors 2.2.0 metadata — https://pypi.org/project/tol-colors/ — BSD-3-Clause — read: full (metadata)
- [S22] John Lasseter, "Principles of Traditional Animation Applied to 3D Computer Animation", Computer Graphics 21(4), July 1987 (SIGGRAPH 87) — https://www.ics.uci.edu/~fowlkes/class/ics162/exercises/lasseter.pdf (course mirror) — principle list, constant volume, rigid versus flexible, timing and weight, anticipation, staging — read: full (sections 1–2.4)
- [S23] W3C WAI, Understanding SC 2.5.8 Target Size (Minimum) — https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html — 24 by 24 CSS px or spacing — read: full
- [S24] Apple, Human Interface Guidelines, "Buttons" — https://developer.apple.com/design/human-interface-guidelines/buttons — "a hit region of at least 44x44 pt" — read: full (page JSON)
- [S25] google/fonts METADATA.pb and OFL.txt for Atkinson Hyperlegible Next, Atkinson Hyperlegible Mono and Figtree; googlefonts/atkinson-hyperlegible-next README — https://github.com/google/fonts and https://github.com/googlefonts/atkinson-hyperlegible-next — OFL, designers, dates added, legibility intent, "unambiguous, distinctive elements" — read: full
- [S26] Google Fonts, "CSS API update" (css2) documentation, "Optimizing your font requests" — https://developers.google.com/fonts/docs/css2 — `text=` up to 90% smaller, specified once per request — read: full
- [S27] MDN, `font-variant-numeric` — https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/font-variant-numeric — tabular-nums = `tnum`, slashed-zero = `zero` — read: full
- [S28] W3C, CSS Easing Functions Level 2, First Public Working Draft 29 August 2024, §2.1 — https://www.w3.org/TR/css-easing-2/ — `linear()` syntax and semantics — read: full (section)
- [S29] MDN: Canvas tutorial "Applying styles and colors" (line widths), SVG `vector-effect`, SVG `shape-rendering`, `Window.devicePixelRatio` — https://developer.mozilla.org/en-US/docs/Web/API/Canvas_API/Tutorial/Applying_styles_and_colors and sibling pages — crisp lines, non-scaling-stroke, crispEdges, DPR scaling — read: full (sections cited)
- [S30] @mdn/browser-compat-data 8.1.12 (built 2026-12-03), npm — https://github.com/mdn/browser-compat-data — every browser version quoted as [M4] — read: full (entries cited)
- [S31] Wikipedia, "Cloisonné" — https://en.wikipedia.org/wiki/Cloisonn%C3%A9 — wires or strips that "remain visible in the finished piece, separating the different compartments" — read: full (lead section)
- [S32] DaltonLens 0.1.5 (Python), `Simulator_Vienot1999` — https://pypi.org/project/daltonlens/ and https://github.com/DaltonLens/DaltonLens-Python — independent protan and deutan simulation used for [V3] — read: full (code run)
- [S33] google/fonts, `ofl/lilitaone/OFL.txt` and `METADATA.pb` — https://github.com/google/fonts/tree/main/ofl/lilitaone — "with Reserved Font Name Lilita", OFL, added 2012-01-11 — read: full
- [S34] PyPI JSON API, tol-colors — https://pypi.org/pypi/tol-colors/json — version 2.2.0 uploaded 2026-01-12, `license_expression: BSD-3-Clause` — read: full

---

## Verification log

Adversarial check on 2026-12-10. Each claim was re-measured or re-read at its primary source, not taken from the draft's notes. [V1]–[V3] are defined under "Measurements made for this report"; scripts and downloads are kept in the session scratchpad only.

| # | Claim | Verdict | Evidence and sources |
|---|---|---|---|
| 1 | `stateLayer()` passes 1,000/1,000 `makeTheme()` themes (500 seeds × 2 modes) at about 3.8 ms; worst cases: `ink` on `sel` 9.21 (dark) and 10.62 (light), entry, pencil and conflict ink 4.52, ring 3.02 | **Confirmed**, plus one bug fixed | [V1]: self-test 1,000/1,000 at 3.8–4.0 ms. An independent scan found the same worst cases: `ink`/`sel` 10.62 light and 9.21 dark; `entry` and `dangerInk` 4.52 in both modes; `inkMuted` 4.52 light and 5.75 dark; ring 3.02 light and 4.29 dark; ring fell back to `ink` on 339 of 1,000; `success` failed the board on 105 of 400 themes for seeds 0–199 (244 of 1,000 over all 500 seeds), at 4.15–4.49:1, not "up to 4.25:1" as the draft said (corrected in §3.2). Stress test with forced options passed 1,400/1,400. **Bug:** the early exit returned no `audit`, so the report's snippet threw a TypeError; the kit and the snippet are fixed (§3.2). |
| 2 | 360 px − 2 × 16 px gutters − 2 × 8 px frame = 312 px; 7 × 44 px only with gap 0 (6 with 1 px gaps); 9 × 9 gives 34 px cells | **Confirmed**, with a nuance added | `maxCols` and `boardFit` re-run [V1]; `clamp(8px,2.2vw,14px)` = 8 px at 360 px (2.2vw = 7.92 px) and the same clamp is in `procedural-theming.code.js`. The platform guide says "a side gutter of at least 16px" [S1], but its starter `.band` uses `max(5vw,16px)` = 18 px at 360 px, leaving 308 px = 7 × 44 exactly. Added to TL;DR 5, §2.4 and §9.1. |
| 3 | Pencil marks reach 13 px (`floor(cell/3 × 0.8)`) only from 49 px cells; 6 columns at 360 px (52 px) pass and 7 (44 px) fail | **Confirmed** (arithmetic) | floor(48/3 × 0.8) = 12 and floor(49/3 × 0.8) = 13; `boardFit` gives 52 px for 6 columns and 44 px for 7 at 360 px [V1]. The 0.8 ratio is a design choice, now labelled L in §2.3. The 13 px floor is in [S1]. |
| 4 | No `zero`, `case` or `ss01`–`ss20` in 40 Google-served families; Inter has only `calt, ccmp, dnom, frac, locl, numr, pnum, tnum` | **Confirmed / corrected** | [V2]: none of 46 families had those features, in TTF or latin woff2 (Inter's source font has them, so serving strips them). Inter's served woff2 also has GPOS `kern, mark, mkmk`, so the "only" list is the GSUB list. Corrected in TL;DR 6 and §5. MDN maps `slashed-zero` to `zero` [S27]. |
| 5 | No tabular digits: DM Sans, Lexend, Fredoka, Quicksand, Comfortaa, Patrick Hand. `tnum`: Figtree, Atkinson Hyperlegible Next, Inter, Rubik, Outfit, Baloo 2. Tabular by default: Nunito, Nunito Sans, IBM Plex Sans | **Confirmed** | [V2]: every family behaves as stated, both with and without the `tnum` lookup applied to the digit advances. Extra nuance: Caveat 400's digits are all 450 units wide with no `tnum`; Caveat 700 varies from 434 to 471 units (added to TL;DR 6 and §5). Red Hat Display: `tnum` present, digits unequal, also confirmed. |
| 6 | `text=` cut Lilita One from 10.4 KB to 2.5 KB (76%); display faces 72–76%; `tnum` survives `text=` | **Confirmed**, wording corrected | Full latin sizes reproduced exactly (Lilita One 10.4 KB, Bungee 14.0, Fraunces opsz/wght/SOFT 32.1, Caveat 700 49.8). With two other title strings the savings were 73–78% for Lilita One and Bungee, 73% for Fraunces and 74% for Caveat, so the range is string-dependent. `tnum` stayed in the Figtree and Atkinson Hyperlegible Next `text=` files [V2]. Google's docs: "up to 90%", and `text=` "can only be specified once. It applies to all families in the request" [S26]. The draft's "subsets one family" is corrected in §5. |
| 7 | Tol bright (6) minimum ΔEOK 0.180 normal, 0.090 protan, 0.085 deutan; Okabe–Ito 0.156 / 0.090 / 0.079 | **Confirmed** independently | [V3] DaltonLens Viénot: Tol 0.180 / 0.091 / 0.085, Okabe–Ito 0.156 / 0.090 / 0.078 (the ±0.001 comes from 8-bit rounding of the simulated colour) [S32]. Tol light 8: 0.094 / 0.048 / 0.058. Adding Tol's grey would drop the normal-vision minimum to 0.106 (cyan vs grey), which supports leaving grey out. |
| 8 | tol-colors 2.2.0 is BSD-3-Clause; Atkinson Hyperlegible Next is OFL, added 2025-01-07; variable woff2 33.2 KB (Figtree 19.7 KB) | **Confirmed** | PyPI JSON: 2.2.0 (uploaded 2026-01-12), `license_expression: BSD-3-Clause` [S34]. google/fonts METADATA.pb: `license: "OFL"`, `date_added: "2025-01-07"`; OFL.txt is SIL OFL 1.1 [S25]. Latin variable woff2: 33,996 B = 33.2 KB and 20,156 B = 19.7 KB [V2]. Single-weight requests return static files of 11.8 KB and 11.1 KB (added to §5). |
| 9 | BCD 8.1.12: `linear()` Chrome 113, Safari 17.2, Firefox 112; `light-dark()` Chrome 123, Safari 17.5, Firefox 120 | **Confirmed** | `npm pack @mdn/browser-compat-data@8.1.12` (published 2026-12-03T14:09Z): `css.types.easing-function.linear-function` 113 / 17.2 / 112; `css.types.color.light-dark` 123 / 17.5 / 120 [S30]. |
| 10 | A mode-keyed rim measured 1.09:1 on the nightmarket light board; with `rimFor(surface)`, rims measure 10.54–18.26:1 | **Confirmed** | #151515 on #221b28 = 1.09; on chalk light (#2f3a36) = 1.55; `rimFor` over 12 world/mode boards = 10.54 (chalk light) to 18.26 (notebook light) [V1]. |
| 11 | Lasseter 1987: "volume remains constant"; the kit's squash keeps sx × sy = 1; `place` (1200, 42) overshoots 9%, settles in about 340 ms, 21 stops | **Confirmed** | The paper (Computer Graphics 21(4), July 1987, course-mirror PDF) says: "no matter how squashed or stretched out a particular object gets, its volume remains constant". Lasseter credits this to Thomas & Johnston [26], and his 3D note says to scale X and Y down "to keep the volume the same" [S22]. `squash()` keys multiply to 1.0000. ζ = 0.606; sampled overshoot 9.0% (analytic 9.1%); envelope below 0.001 at 340 ms; 21 stops; the `linear()` string in §8 matches the kit output exactly [V1]. |
| 12 | Monument Valley: every screen "printed out ... pasted them all on a wall" as a colour script (Creative Bloq / Computer Arts, 2014). Hitman GO: "created all the nodes and the lines first ..." (Game Developer, 2014) | **Confirmed** verbatim | Creative Bloq, published 2014-07-04, "Words: Ken Wong", "originally appeared in Computer Arts issue 228" [S5]. Game Developer, Alex Wawro, 2014-04-28; the quote is Dan Lutz's (speaker added to §1) [S6]. |
| 13 | Platform rules cited as [S1]: 16 px gutter, 13 px floor, "designed housing", "posed, vivid moment of play", never animate filtered elements, `tabular-nums` only in columns, leave-out list | **Confirmed** | Re-read `guide(topic:"design")`: all phrases present verbatim. The guide's own CSS starter uses `light-dark()`; the kit's plain three-block CSS is a deliberate alternative, not a conflict. |
| 14 | Paul Tol: bright is the "default colour scheme for qualitative data"; "the blue, green and purple from the bright scheme can be used" for 4.5:1 with white; bright colours "too strong to use for backgrounds"; light for "labelled cells" | **Confirmed** verbatim | sronpersonalpages.nl/~pault, qualitative section dated 16 August 2026 [S20]. Glyph contrasts on white recomputed: 4.70, 4.53, 6.09. Tol light with #111111 gives 7.51–13.79 [V1]. |
| 15 | Order of the Sinking Star quotes (grid "very easy to read ... from the background", "brain is working too hard", "foregroundy", "contrast in lighting, colour, value and scale", "same guiding principles of style and construction") | **Confirmed** verbatim | Creative Bloq, 2026-11-03; the game "launched on 8 October" with "more than 1,000 handcrafted puzzles" in "four distinct worlds" [S10]. "Emphasise the play area" in the fog sentence is the journalist's wording. Scheu's own phrase is "emphasising the play area". |
| 16 | Baba Is You: developer promised a disable option, and a "Disable wobble effect" setting exists; XTREME wobble frames "0-2" | **Confirmed** | Steam thread: Hempuli [developer] 2018-06-22, "I'll definitely implement that". 2019-03-14: a player reports "Disable wobble effect", and the developer confirms "the passive wobble everything has can indeed be turned off" (the congratulations message still wobbles) [S15]. XTREME devlog 1.4b: "frame = 0-2; one of the wobble frames" [S14]. |
| 17 | Apple "a hit region of at least 44x44 pt"; WCAG 2.5.8 "24 by 24 CSS pixels" | **Confirmed** | HIG Buttons JSON (it adds "in visionOS, 60x60 pt") [S24]; W3C Understanding 2.5.8 [S23]. |
| 18 | Mini Metro press kit: "classic abstract subway style of Harry Beck", "colourblind and night modes", crossover maps "each with a unique colour palette" | **Confirmed** verbatim | dinopoloclub.com/press [S7]. |
| 19 | Tatham: "Most games use the front end's default colour as their background"; `game_mkhighlight()` for too-light backgrounds; 40 puzzles | **Confirmed** | backend.html and utils.html ("not unheard of for the front end to specify a default background colour of white"); the collection page links 40 JS games [S19]. |
| 20 | Other support versions: `color-mix()` 111 / 16.2 / 113; `mask-image` 120 / 15.4 / 53; `mix-blend-mode` 41 / 8 / 32; `feTurbulence`, `feDiffuseLighting` and `feDisplacementMap` 5 / 6 / 3 | **Confirmed** | BCD 8.1.12 [S30]. The `mask-image` figures are for the unprefixed property; `-webkit-` works far earlier. |
| 21 | 24 specimen renders: 0 console errors, no horizontal overflow | **Confirmed** | Re-rendered in Chrome 158.0.8127.88: 0 errors, 0 overflow; cells 52 px at 360 px and 64 px at 1240 px [V1]. |
| 22 | Lilita One carries a Reserved Font Name | **Confirmed** | OFL.txt: "with Reserved Font Name Lilita" [S33]. |
| 23 | A Monster's Expedition: "make it easy to read the grid ... no big forest obscuring your view" | **Confirmed**, quote completed | The sentence ends "until an opportune moment" (restored in §1) [S11]. |
| 24 | Atkinson Hyperlegible Next: "to increase legibility for readers with low vision"; "unambiguous, distinctive elements" | **Confirmed** | googlefonts/atkinson-hyperlegible-next README [S25]. |
| 25 | [S2]'s `TYPE_PAIRS` use DM Sans and Lexend as text faces | **Confirmed** | `procedural-theming.code.js` lines 151–153: `['Grandstander','Lexend']`, `['Bungee','DM Sans']`. |
| 26 | World tuning: glaze dark `dangerInk` on old `sel` 4.23:1; chalk light `ink` on old `sel` 6.65:1; world worst cases 7.08 (ink), 4.51 (conflict), 4.10 and 3.85 (box lines), bevels 0.049–0.189 | **Confirmed** | Recomputed: 4.23, now 4.57; 6.65, now 7.08. `auditWorld` passes 12 of 12; ink 7.08–14.37 on `sel`, `dangerInk` at least 4.51, `gridMajor` 4.10–8.44 on the board and 3.85–7.83 on `cellAlt`, decoration 1.03–1.14 [V1]. |

**Side finding (outside this report's scope, relevant to its snippet).** `makeTheme()` threw "no theme met the constraints" for all 20 forced-option combinations with `ground:'white'` and hue 195° or 210° (every scheme and voice). This is presumably the generator's machine-default guard. The §3.2 snippet now falls back to a known-good seed.

**Not re-checked** (left as written, with the draft's confidence): Sable [S12], Dots / Two Dots [S16], Islanders [S13], Hexcells [S17] and Mini Metro's credits [S9] (both already marked M), I Love Hue store copy [S18], MDN canvas and SVG quotes [S29], CSS Easing 2 FPWD date [S28], and the Cloisonné lead [S31].

## Gaps

- **Procedural illustration snippets are mostly in the kit, not in the report.** The brief asks for CSS/SVG snippets for SVG patterns, gradients, noise filters, layered scenes and generative ornaments. The report shows the grid overlay, the housing CSS and the spring CSS inline. The wood, paper and slate `feTurbulence` recipes, the neon strokes and the guilloche appear only as function names, with the code in `visual-art-direction.kit.js` and [S2]. There is no inline example of a `<pattern>` tile, a two-stop gradient sky or a three-to-five-layer scene.
- **Gradients** (a named brief item) get one rule from [S1] and no palette or recipe.
- **Acclaimed games without primary sources**: Snakebird, Two Dots' level art, Islanders' palette and I Love Hue's palette design (already listed in Open questions).
- **Devices**: renders are desktop headless Chrome only. iOS Safari, Android Chrome and the Claude apps are untested, and so are reduced-motion renders and filter cost on phones.
- **Tritan** simulation is still missing for both the piece alphabet and the state layer.
