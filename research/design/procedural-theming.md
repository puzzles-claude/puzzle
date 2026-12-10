# Procedural theming: many distinct, accessible looks from one seed

_Scope: colour science for palette generation (OKLCH, harmony, WCAG 2 and APCA contrast, dark mode, colour-vision deficiency), generative patterns and textures, procedural illustration, board housings, icons and brand constants, all inside the claude.ai artifact sandbox · Researched 2026-12-10_

**Confidence:** H = primary source read, or measured here. M = primary source read in part, a secondary source, or measured only in headless Chrome. L = inference.

**Companion file** in this folder: `procedural-theming.code.js` (672 lines, 55.7 KB, 20.4 KB gzipped). It has no DOM access and contains:

- a palette generator with contrast guarantees;
- CSS and DTCG exports;
- a JSON Schema with a small validator;
- three texture generators: Truchet SVG, tileable noise pixels (paper, felt, wood, marble), and woven-cloth SVG;
- extras: Poisson-disk sampling, flow fields, isometric boxes, critters, identicons, rosettes, feTurbulence grain, housing CSS.

Run `node procedural-theming.code.js` for the self-test (`PT_N=2000` for more seeds).

**Measurement labels:**

- **[M1]**: node 22 self-test of the companion file.
- **[M2]**: a dev-only cross-check against color.js 0.7.1 (MIT), the official `apca-w3` 0.1.9 package and ajv 8.20.0. None of these ship in the companion file.
- **[M3]**: headless Chrome 158 (Playwright). 16 theme cards (8 seeds, light and dark) and a texture gallery were rendered and inspected, with 0 console errors.

Timings come from a sandbox Xeon, not from phones.

---

## TL;DR

1. **Generate in OKLCH, judge on the final hex.** OKLab predicts lightness and hue far better than HSL [S3][S4] H. The generator proposes colours in OKLCH, then walks lightness until every pair passes WCAG 2 contrast with a 0.02 margin. Contrast is measured on the 8-bit hex that ships [M1] H.
2. **The guarantees held on every seed tested.** Over 2,000 seeds, in both light and dark, every theme met these minimums [M1] H:
   - body ink 7:1 against ground, panels, board cells and all 8 region tints;
   - muted, accent and status text 4.5:1;
   - outlines, focus, accent marks, region borders and piece rims 3:1;
   - piece glyphs 4.5:1.

   Each theme took 2.6 to 2.9 ms in node, and 86.1% passed on the first draft (the rest re-roll deterministically).
3. **Harmony evidence favours similar hues for large areas and one contrasting accent.** Preference and harmony rise with hue similarity; complementary pairs are generally not preferred; a figure is liked more when its hue contrasts with its ground [S16] H. This matches the platform rule "one colour dominates, one supports, one sharp accent" [S1] H.
4. **Each hue reaches its most vivid colour at a different lightness.** The sRGB cusp is at L 0.97 for yellow, L 0.47 to 0.50 for blue and L 0.63 for red. Display P3 adds 3 to 36% chroma depending on hue [M1][M2] H. Seeding piece colours at their cusps gives free lightness spread, which survives colour-blindness and greyscale.
5. **Dark mode is re-solved, not inverted.**
   - Keep the hues ("the same idea at night" [S1] H) and drop grounds to L 0.17 to 0.27.
   - Lift pieces to L 0.62 or more, flip piece rims to light, then re-solve every pair.
   - The emitted CSS does not need `light-dark()`, which only arrived in Safari 17.5 [S15] H.
6. **APCA: use it as a dev-time advisor only, and never ship it.** WCAG 3 still says its contrast algorithm "is yet to be determined" [S14] H. The `apca-w3` licence limits use to WCAG web content, says "Patent(s) pending", restricts the name, and puts other uses under AGPL v3 [S11] H.
7. **WCAG 2 and APCA disagree most on dark grounds.** Grey pairs passing 4.5:1 can score as low as Lc 30.5. On the generator's dark grounds, reaching Lc 60 needed up to 9.55:1 [M2] H. So muted text is solved past the WCAG floor. Measured worst cases [M2] H:
   - light ink Lc 75.0, dark ink Lc 93.2;
   - muted text Lc 59.7 (light) and Lc 63.3 (dark).
8. **Colour is never the only cue** (WCAG 1.4.1 [S8] H); about 1 in 12 men have a colour-vision deficiency [S21] H.
   - Pieces carry a glyph and a rim.
   - Piece colours are also kept distinct after a protan and deutan simulation (Viénot 1999 [S22][S23]). The worst pair measured ΔEOK 0.040 under simulation, against at least 0.101 for normal vision [M1] H.
9. **Every texture tiles exactly by construction.**
   - Noise gradients are hashed from lattice coordinates modulo the period; measured error ≤ 4.4e-15 [M1] H.
   - Truchet tiles meet at edge midpoints or corners, and the filled variant is two-coloured by corner parity.
   - Cloth repeats every lcm(weave repeat, colour sett) threads.
   - A 256² noise texture took 17 to 33 ms in Chrome [M3] M.
10. **Images can only be `data:`, `blob:` or the artifact's own files [S2] H.**
    - Use single-quoted SVG data URIs; a double-quoted one broke inside `style=""` in testing [M3] H.
    - Turn canvas pixels into a `blob:` URL.
    - Avoid `ctx.filter` (Safari only behind a flag) and `CSS.paintWorklet` (Chrome only) [S15] H.
11. **Never put a pattern behind text, and never animate filtered elements** [S1] H. Patterns belong on housings, frames, bands and margins; text sits on flat colour.
12. **Illustrations are primitives under one light.** Each form gets a base, a clipped shadow plane and a light edge. Characters are geometric with "one small touch of character" [S1] H. Isometric objects use the 2:1 dimetric common in games (≈26.565°) [S35] M.
13. **Brand stays constant, theme varies.**
    - Constant: the mark (drawn in `--ink`), UI face, layout, radius and stroke family, motion, housing construction, and rim-and-glyph pieces.
    - Varied: hues, ground, material, pattern, display face, subject.
    - Tokens export to DTCG 2025.10, a stable Community Group report but not a W3C standard [S37] H.
14. **Remix by knobs, not hex.**
    - Templates expose `{seed, hue, scheme, ground, voice, material}`; `makeTheme` re-solves and re-audits everything.
    - Games that must look identical everywhere ship resolved tokens instead, about 3.3 KB of JSON or 3.2 KB of CSS per theme [M1] H.

---

## Findings

### 1. Colour science

#### 1.1 Why OKLCH

**What goes wrong in HSL and HSV:**

- Their "lightness … does not match the perception of lightness well at all for saturated colors".
- Their hue drifts: deep blue shifts toward purple as saturation drops [S4] H.
- At constant HSV value, "yellow, magenta and cyan appear much lighter than red and blue" [S3] H.

**What OKLab is:**

- Ottosson's 2020 space has IPT's simple structure but is fitted to predict lightness and chroma like CAM16-UCS [S3] H.
- On his test sets, OKLab's RMS errors were 0.20 for L, 0.81 for C and 0.49 for h. CIELAB's were 1.70, 1.84 and 0.69. The L and C test pairs were generated with CAM16, so the figures show agreement with CAM16, not new perception data [S3] H.
- OKLCH is its polar form [S3] H.
- The reference code is public domain, or MIT if a licence is needed [S3] H.
- It is now Photoshop's default gradient interpolation and is used in Unity and Godot's colour picker [S3] M (author's note).

**Companion accuracy.** The companion uses the 2021-01-25 matrices verbatim. A hex → OKLab → hex round trip was exact for 20,000 random colours. Against color.js, L and C matched within 4e-8 and hue within 0.0001° [M1][M2] H.

**CSS details** [S6] H:

- In `oklch(L C h)`, C's percentage reference is 100% = 0.4.
- A hue is "powerless" when C ≤ 0.000004.
- CSS Color 4 is a Candidate Recommendation Draft (7 Dec 2026).

**Browser support** [S15] H:

| Feature | Chrome | Safari | Firefox |
|---|---|---|---|
| `oklch()` | 111 | 15.4 | 113 |
| Relative colour syntax | 122 | 18 | 128 |
| `color-mix()` | 111 | 16.2 | 113 |

CSS Color 5 makes Oklab the default mixing space and allows more than two colours [S7] H. BCD shows no Chrome support for the multi-colour form [S15] H, so write `color-mix(in oklab, a p%, b)`.

**Caveat.** Equal OKLCH L does not mean equal WCAG contrast. OKLCH is used only to propose colours; every pair is judged by the WCAG formula [M1] H.

#### 1.2 The sRGB gamut from inside OKLCH

The sRGB gamut is irregular in perceptual spaces [S4] H. At each hue, its slice is roughly a triangle from black to white, with a chroma maximum called the "cusp" [S5] H.

Measured cusps [M1][M2] H (hex values read 254 because the search stops just inside the gamut):

| Hue | Cusp | L | C (sRGB) | P3 L | P3 C | P3 gain |
|---|---|---|---|---|---|---|
| 0 | #fe0087 | .645 | .261 | .67 | .306 | +17% |
| 30 | #fe1500 | .630 | .253 | .65 | .291 | +15% |
| 60 | #fe8f00 | .755 | .177 | .77 | .206 | +17% |
| 90 | #feca00 | .860 | .176 | .87 | .205 | +17% |
| 120 | #d8fd00 | .935 | .222 | .93 | .257 | +16% |
| 150 | #00fd78 | .870 | .240 | .85 | .327 | +36% |
| 180 | #00ffe0 | .895 | .162 | .88 | .216 | +33% |
| 210 | #00e3fe | .840 | .145 | .81 | .187 | +29% |
| 240 | #00aefe | .715 | .164 | .68 | .203 | +24% |
| 270 | #3000ff | .465 | .305 | .48 | .314 | +3% |
| 300 | #9200fe | .550 | .294 | .56 | .311 | +6% |
| 330 | #fe00f6 | .695 | .317 | .71 | .355 | +12% |

Anchors (OKLCH hue of familiar sRGB colours) [M2] H: red 29.2°, orange 53.0°, amber 84.1°, yellow 109.8°, green 142.5°, cyan 194.8°, blue 264.1°, magenta 328.4°.

**Gamut mapping.**

- CSS Color 4 lets browsers use any of three algorithms: binary search with local MINDE, EdgeSeeker, or Ray Trace. All target "constant-lightness, constant-hue chroma reduction" in OKLCH [S6] H.
- One JND is a ΔEOK of 0.02 [S6] H.
- The companion strictly reduces chroma at constant L and h.
- Against color.js's CSS mapping, the median difference was ΔEOK 0.012 (under one JND) and the 95th percentile 0.032. The worst was 0.11, at blue hues 257° to 263°, where the CSS method lets hue drift toward pure blue [M2] H.
- **Rule:** map colours yourself and ship hex. Engines may legitimately map out-of-gamut colours differently [S6] H.

**P3.** `@media (color-gamut: p3)` works in Chrome 58, Safari 10 and Firefox 110 [S15] H. It gains most for greens and cyans and almost nothing for blue-violet [M2] H. The companion targets sRGB only.

#### 1.3 Harmony: what the evidence supports

Schloss & Palmer (2011) separated pair preference, pair harmony and figural-colour preference [S16] H:

- "Pair preference and harmony both increase as hue similarity increases."
- Pairs with highly contrastive hues are "generally judged to be neither preferable nor harmonious", but "figural color preference ratings increase as hue contrast with the background increases".
- There was "virtually no evidence" for complementary harmony beyond Chevreul's "harmonies of analogous colors". Orange-blue was the one exception [S16] H.

Translated into rules:

- **Large areas** (ground, surfaces, board, frame) use analogous or monochrome hues near the dominant one. The platform asks for "neutrals lean toward the dominant hue" [S1] H.
- **Small figures** (pieces, accent, focus ring) take contrasting hues.
- **Lightness contrast** drives preference [S16] H and is all WCAG measures [S8] H. It is solved explicitly, never left to the scheme.

The generator's schemes, as hue offsets for (dominant, support, accent) with ±10° jitter, and their draw weights:

| Scheme | Offsets | Weight | Drawn in 2,000 seeds [M1] H |
|---|---|---|---|
| analogous | 0 / 34 / 180 | 35% | 672 |
| mono | 0 / 0 / 180 | 20% | 384 |
| split | 0 / 150 / 210 | 20% | 409 |
| triad | 0 / 120 / 240 | 15% | 319 |
| complement | 0 / 180 / 40 | 10% | 216 |

The weights are a design choice informed by [S16] [L].

**Decorative variation.** Quilez's cosine palette, `a + b·cos(2π(c·t + d))`, cycles exactly when c is "an integer number of halves" [S32] H. It works in RGB, so its lightness is uneven: use it for confetti or tile tints, never for contrast-bearing roles.

#### 1.4 WCAG 2.2 contrast, exactly

- **Formula** [S8] H:
  - Relative luminance = 0.2126 R + 0.7152 G + 0.0722 B, with each channel linearised at the 0.04045 threshold. It read 0.03928 before May 2021, which has "no practical effect".
  - Contrast ratio = (L1 + 0.05) / (L2 + 0.05).
- **Thresholds** [S8] H:
  - 1.4.3: 4.5:1, or 3:1 for large text (18 pt, or 14 pt bold).
  - 1.4.6 (AAA): 7:1 and 4.5:1.
  - 1.4.11: 3:1 for UI components and "parts of graphics required to understand the content".
  - 2.4.13 (AAA): focus indicator 3:1.
  - 1.4.1: colour must not be "the only visual means".
- **No rounding**: "4.499:1 would not meet the 4.5:1 threshold" [S9] H. The generator therefore solves to target + 0.02. Its ratios differed from color.js by at most 7.5e-4 [M2] H.
- **Gradients and textures**: test "the least contrasting area" [S10] H. Text over a busy image is a documented failure (F83) [S9] H.
- **Test vectors** reproduced by the self-test [M1] H:
  - blue on white 8.59, blue on black 2.44, #81D9FE on black 13.28 (all from CSS Color 5's `light-dark()` example [S7]);
  - #767676 is the lightest grey passing 4.5:1 on white.
- **`contrast-color()`** returns only white or black, by a UA-defined algorithm that "should" meet AA large text [S7] H. It ships in Chrome 147, Safari 26 and Firefox 146 [S15] H. That is too coarse for themes; the generator's `onColor()` picks a tinted near-white or near-black first.

#### 1.5 APCA: what it offers and why it stays out of shipped code

**What it is.** APCA reports a polarity-aware lightness contrast Lc [S13] H. Its "Bronze" levels:

| Lc | Use |
|---|---|
| 90 | preferred body text |
| 75 | minimum body text |
| 60 | other content text (e.g. 24px/400, 16px/700) |
| 45 | headlines and fine pictograms |
| 30 | spot text and solid icons |
| 15 | non-text |

Add 15 for an AAA equivalent [S13] H.

**The algorithm.** `apca-w3` 0.1.9 implements 0.0.98G-4g: a 2.4 exponent, a black soft-clamp at Y 0.022, and exponent pairs 0.56/0.57 and 0.65/0.62 [S12] H. Myndex calls it "the candidate contrast method for the future WCAG 3" [S13] H. The WCAG 3 Working Draft (10 Sep 2026) says the algorithm "is yet to be determined" [S14] H.

**Licence** [S11] H:

- `package.json` declares "Limited W3 License".
- LICENSE.md:
  - licenses the code to the W3/AGWG "for use with WCAG accessibility guidelines for web-delivered and web-based content only"; other uses fall under "the AGPU v3 License" (sic);
  - says "Patent(s) pending";
  - lets the APCA names describe only correctly implemented, current code; other implementations "shall be deemed in breech \[sic\] of license and a copyright violation";
  - requires "NO ALTERATION; KEEP CURRENT";
  - gives Myndex audit access to commercial or paywalled integrations;
  - requires written consent to use the logos.

**Policy for @puzzle** (not legal advice):

- Ship only the public WCAG 2 maths.
- Run APCA from the official npm package at dev time, as in [M2].
- Never port it into artifacts, and never label an in-page check "APCA".

#### 1.6 WCAG 2 and APCA disagree, measured [M2] H

| Pairs that pass… | Worst Lc, dark text on light | Worst Lc, light text on dark |
|---|---|---|
| WCAG 4.5:1 (grey sweep) | 34.0 | 30.5 |
| WCAG 7:1 (grey sweep) | 48.9 | 46.6 |

WCAG ratio a solved text colour needed to reach each APCA level (worst over hues):

| Ground | Lc 45 | Lc 60 | Lc 75 | Lc 90 |
|---|---|---|---|---|
| Light, L 0.86–1.0 | 3.14 | 5.29 | 10.63 | 16.17 |
| Dark, L 0.15–0.30 | 6.84 | 9.55 | 12.54 | 15.86 |

OKLab ΔL is no proxy either: pairs with ΔL ≥ 0.6 still fell to Lc 37.2.

Generated palettes over 500 seeds, as worst / 5th percentile / median Lc:

| Role | Worst | p5 | Median |
|---|---|---|---|
| Ink, light | 75.0 | 77.4 | 95.7 |
| Ink, dark | 93.2 | 93.9 | 95.9 |
| Muted, light | 59.7 | 60.9 | 76.4 |
| Muted, dark | 63.3 | 64.0 | 66.1 |
| Accent text, light | 55.1 | 57.2 | 66.8 |
| Glyph on piece, light | 33.1 | 37.8 | 60.0 |
| Piece rim on board, light / dark | 55.0 / 66.2 | | |

**What this means for use:**

- **Ink** meets APCA's body minimum (light) and preferred level (dark).
- **Muted text** suits labels ("Moves 12"), not paragraphs.
- **Accent text** should be 18px or larger, or bold.
- **Glyphs** clear the solid-icon floor (Lc 30), so keep them solid and at least 40% of the piece's diameter.

The muted-text rule came from these numbers: solve light muted text to 5:1 and start dark muted text at L 0.8. That lifted the worst cases from Lc 56.5 to 59.7 (light) and from about 50 to 63.3 (dark), with no APCA code in the generator. Choosing glyph colour by the larger OKLab ΔL did not help (worst Lc 32.2).

#### 1.7 Dark mode

**Platform facts** [S1] H:

- The theme arrives as `data-theme="dark"` or `"light"` on the root, or not at all, in which case `prefers-color-scheme` decides. The page "must read well in all three".
- In-page theme switches are on the leave-out list.
- Canvas needs resolved colours.
- A one-world page (a night scene, an arcade screen) may fix one palette.

**Derivation** (`buildMode('dark')`):

- **Hues** stay the same.
- **Grounds**: L 0.17 (white-ground themes), 0.18 to 0.22 (tint) or 0.22 to 0.27 (colour field). Surfaces sit 0.045 higher; the board is L 0.25 to 0.29; region tints are L 0.31 to 0.35.
- **Ink** starts at L 0.95 and lightens until it reaches 7:1 against all of these.
- **Pieces** go to L ≥ 0.62 (+0.03) with chroma ×0.9. Rims flip from dark outlines to light edges, solved to 3:1 against the board.
- **Accent chroma** drops to 85–90% to avoid vibration [L].
- **Frames** drop 0.22 in L.

**Results** over 1,000 seeds, worst dark case [M1] H: ink 9.39:1, muted 6.67:1, accent text 4.97:1, glyphs 4.87:1, rims 7.02:1, pieces ΔEOK 0.101.

**CSS.** `light-dark()` needs Chrome 123, Safari 17.5 or Firefox 120 [S15] H. `toCSS()` emits plain blocks instead:

```css
:root{color-scheme:light dark;/* shape, type, motion */--bg:#ffd1ce;/* … */--ink:#12242e;/* … */}
@media (prefers-color-scheme:dark){:root:not([data-theme=light]){--bg:#351c1b;/* … */--ink:#e7f0f5;/* … */}}
:root[data-theme=dark]{color-scheme:dark;--bg:#351c1b;/* … */}
:root[data-theme=light]{color-scheme:light}
@media (prefers-reduced-motion:reduce){:root{--dur:0ms}}
```

Canvas code reads `theme.color[mode]` and redraws from a `MutationObserver` on `data-theme` (repo pattern [S41] H).

**Machine-default detector.** The platform names palettes that read as machine-made [S1] H:

- "pale blue-grey or off-white grounds with a timid blue or teal";
- "cream with a serif and a rust or forest accent";
- "navy or black with amber or neon";
- "purple gradients".

`machineDefault()` encodes these as OKLCH region tests:

- It re-rolls the first two.
- It rejects purple gradients when a gradient flag is set.
- It only warns about derived dark themes that land on navy with amber, because a blue theme's night version is legitimately navy. The warning fired on 35 of 1,000 seeds [M1] H.

These are heuristics [L]; a person still looks.

#### 1.8 Colour-vision deficiency

**Prevalence.** About 1 in 12 men have a colour-vision deficiency; red-green is the most common kind [S21] H.

**Okabe & Ito's advice** [S20] H:

- prefer vermilion to red, and a bluish green;
- avoid yellow-green;
- separate sky blue from blue by brightness;
- note that for protanopes "dark red appears almost as black";
- a good figure "does not lose any information when being faxed" in black and white.

**Choosing a simulation.** DaltonLens rates Viénot 1999, Brettel 1997 and Machado 2009 as "solid choices" for protan and deutan, "with a slight advantage for Viénot". For tritan, Brettel is the "basically only valid choice". Many implementations skip sRGB decoding [S22] H.

**The companion's simulation:**

- It builds Viénot protan and deutan projections from DaltonLens's sRGB-adapted Smith-Pokorny LMS matrices (MIT) [S23] H.
- The self-test checks that white and blue are preserved [M1] H.
- Tritan is not simulated.

**Quality bars** (these trigger re-rolls; they are not WCAG rules):

| Check | Bar | Worst over 1,000 seeds [M1] H |
|---|---|---|
| Pieces, normal vision | ΔEOK ≥ 0.10 | 0.112 light / 0.101 dark |
| Pieces, protan and deutan simulation | ΔEOK ≥ 0.04 | 0.052–0.054 light / 0.040–0.048 dark |
| Regions | ΔEOK ≥ 0.03 | 0.030 |

0.04 is only two JNDs [S6]. Hence the hard rule: **every piece colour has a glyph**, and game state never depends on hue alone [S8] H.

**Lightness staggering does most of the work.** Cusp-based lightness (yellow high, blue low) plus a ±0.035 L alternation is what survives simulation and greyscale.

#### 1.9 The generator (companion §C)

| Token(s) | Role | Guarantee, per mode, on final hex |
|---|---|---|
| `bg`, `surface` | ground, panels | white, tint (L .955–.975) or colour field (L .86–.91, C .05–.085) |
| `board`, `cellAlt`, `regions[8]` | play surface, checker cells, region tints | regions pairwise ΔEOK ≥ 0.03 |
| `ink` | body text, cell numbers | ≥ 7:1 vs bg, surface, board, cellAlt, every region |
| `inkMuted` | labels | ≥ 4.5:1 (solved to 5:1 in light) vs bg, surface, board |
| `edge` | control outlines | ≥ 3:1 vs bg, surface |
| `line`, `support` | decoration | none |
| `primary`, `onPrimary` | dominant fill and its text | ≥ 4.5:1 |
| `accent`, `accentText` | accent mark; accent used as text | ≥ 3:1; ≥ 4.5:1 vs bg, surface |
| `focus` | focus ring | ≥ 3:1 vs bg, surface, board |
| `gridMajor`, `gridMinor` | region borders, cell lines | ≥ 3:1 vs board, cellAlt; ≥ 1.6:1 (design floor) |
| `pieces[6]`, `pieceEdge[6]`, `onPiece[6]` | piece fill, rim, glyph | rim ≥ 3:1 vs board, cellAlt; glyph ≥ 4.5:1 on fill |
| `success`, `warning`, `danger` | status text | ≥ 4.5:1 vs bg, surface |
| `frame`, `frameHi`, `frameLo`, `frameRim` | housing and bevels | none |

**The core loop:**

```js
function solve(L0, C, h, dir, against, target) {
  for (let L = L0; L >= 0 && L <= 1; L += dir * 0.005) {
    const hex = oklch(L, C, h);                         // gamut-mapped at constant L, h
    if (against.every(b => contrast(hex, b) >= target + 0.02)) return hex;
  }
  return dir < 0 ? '#000000' : '#ffffff';
}
```

**Why a 4.5:1 glyph always exists.** `onColor()` tries tinted near-white, then near-black, then #fff and #000. For any colour, the better of white and black reaches at least √21 ≈ 4.58:1.

**Pipeline:**

1. The seed string goes through `xmur3` into `sfc32`, the repo's standard PRNG [S41] H.
2. It draws the dominant hue, scheme, ground (white 25%, tint 45%, field 30%), voice, material, region hues, and 24 candidate piece sets.
3. It keeps the piece set with the best min(normal ΔE/0.10, protan/0.045, deutan/0.045).
4. `audit()` re-checks every rule and `machineDefault()` screens looks. On failure it retries with `seed/1`, `seed/2` and so on, up to 40 times; `attempt` is stored.

Over 2,000 seeds, 86.1% passed first time and none failed after retries [M1] H.

**Cross-engine determinism.** The colour maths uses `cbrt`, `pow` and trigonometry, which are implementation-approximated (the repo already warns about this [S41] H). Two engines may rarely differ by one 8-bit step. The guarantee still holds wherever `makeTheme` runs, because the audit runs there too. Ship resolved tokens when all viewers must see identical hex [L].

**Prior art:**

- **Radix Colors**: 12 steps with roles (1–2 backgrounds, 3–5 component states, 6–8 borders, 11–12 text). Steps 11 and 12 "are guaranteed to Lc 60 and Lc 90 APCA contrast ratio on top of a step 2 background". "Sky, Mint, Lime, Yellow, and Amber are designed for dark foreground text" on step 9 [S17] H.
- **Adobe Leonardo** (Apache-2.0) uses contrast ratio "as the starting point" rather than as an audit [S19] H, as here.
- **Material's HCT** (Apache-2.0) "keeps the tone, and reduces chroma until the color is feasible" [S18] H. That is the same constant-lightness mapping.

Do not name @puzzle themes after these systems; they are other companies' brands.

---

### 2. Generative patterns and textures

#### 2.1 Medium, sandbox, cost

**Two media:**

- **SVG strings** for vector patterns. A data-URI SVG cannot see page CSS variables, so substitute resolved hex. Inline SVG can use `var()` in fill and stroke [S1] H. `svgDataURI()` single-quotes the URL and escapes `'`; the double-quoted first version silently broke every pattern set through `style=""` [M3] H.
- **Canvas pixels** for noise textures. `textureRGBA()` returns a `Uint8ClampedArray` for `ImageData`. Then use `OffscreenCanvas.convertToBlob` (Chrome 69, Safari 16.4, Firefox 105) or `canvas.toBlob`, and `URL.createObjectURL` [S15] H.

**Avoid:**

- `ctx.filter`: Safari 18 has it only behind a flag.
- `CSS.paintWorklet`: Chrome only [S15] H.

**Measured costs** in Chrome 158 [M3] M:

| Job | Time |
|---|---|
| 256² noise texture | 17–33 ms |
| 8×8 Truchet string | 0.2–0.4 ms |
| Twill string | 0.1–0.2 ms |
| 300×220 flow field | 17–18 ms |
| 16 full theme cards with 128² textures | ≈280 ms |

Generate textures once per theme and mode, and cache them. "Never animate filtered or blended elements; it stalls phones" [S1] H.

#### 2.2 Seeded randomness

- The platform suggests `s = s*16807 % 2147483647` [S1] H. That is Park-Miller, the same generator `feTurbulence` uses [S30] H.
- The repo standard is `sfc32` seeded by `xmur3` [S41] H.
- Spatial choices (a Truchet orientation, a lattice gradient) use a stateless 32-bit hash `ihash(x, y, seed)`. A cell's look then never depends on drawing order, and integer maths is identical in every engine.

#### 2.3 Noise that tiles

- **Perlin's 2002 Improved Noise** uses the 6t⁵ − 15t⁴ + 10t³ fade [S26] H. The reference code carries "COPYRIGHT 2002 KEN PERLIN" with no licence [S26] H. The companion writes its own gradient noise (8 integer gradients, its own hash) and copies no table.
- **Simplex noise's** U.S. patent 6,867,776 expired on 8 January 2022 [S27] M (secondary source).
- **Periodicity.** The gradient at lattice point (i, j) is `GRAD[ihash(i mod Px, j mod Py, seed)]`. Each fBm octave doubles both frequency and period, so the sum repeats exactly. Measured |f(x+w, y) − f(x, y)| ≤ 4.4e-15 over 2,000 points for every kind [M1] H. Width and height must be multiples of 4 × scale.
- **SVG alternative: `feTurbulence`** [S30] H.
  - `stitchTiles="stitch"` adjusts `baseFrequency` to fit "an integral number of the Perlin tile width and height".
  - UAs may clamp `numOctaves`, e.g. to 9 at 8 bits per channel.
  - CSS-Tricks' grainy gradient layers such noise under a gradient with contrast and brightness filters [S31] H.
  - The companion's `grainSVG()` makes a low-opacity grain. Render it as a static background only [S1] H.

#### 2.4 Material recipes (`textureField`, `textureRGBA`)

Each kind maps a periodic scalar field through a 256-entry ramp interpolated in OKLab between dark, base and light versions of the housing colour. Textures therefore follow the theme in both modes.

| Kind | Field | Look |
|---|---|---|
| paper | 0.5 + 0.55·fBm(5 octaves) + wrapped per-pixel grain | soft mottle, fine tooth |
| felt | fBm at double frequency (3 octaves) + stronger grain | dense nap for card tables |
| wood | rings = frac(n·y/h + 0.6·fBm(x/4, y)); early wood rises over 80% of a ring, late wood falls over 20%; plus streaks stretched along x | long plank grain |
| marble | (1 − \|2·frac(2x/w + 2y/h + 1.2·fBm) − 1\|)⁴ | thin dark veins |

A first wood with a hard sawtooth looked like layered rock [M3]; the continuous, asymmetric ring profile reads as wood.

#### 2.5 Truchet tiles (`truchetSVG`)

**History** [S24] M:

- Truchet's 1704 memoir used squares split diagonally into two colours, with four orientations.
- C. S. Smith (1987) popularised quarter-circle arcs joining adjacent edge midpoints, with two orientations.
- Diagonal-line tiles make labyrinths whose connectivity is critical bond percolation.
- The same pattern comes from the one-line C64 program behind *10 PRINT*. That book (MIT Press, Nov 2012) is a free PDF under CC BY-NC-SA 3.0 [S25] H.
- Arc tiles appear in two earlier abstract strategy games, whose names are trademarks [S24] M. @puzzle uses only "Truchet tiles".

**Variants in the companion:** `arcs`, `diag`, `tri` and `filled`. Each emits one `<path>` per colour, with no ids and no `<use>`, so a string works both inline and as a data URI.

**Why they tile seamlessly:**

- Arcs and diagonals meet neighbours at edge midpoints or corners.
- In `filled`, each region takes the parity of the lattice corners it touches:
  - A quarter-disc at corner (i, j) has parity (i + j) mod 2.
  - The band between two arcs touches the opposite diagonal's corners, which have the other parity.
  - So neighbours across an arc always differ, and a region crossing a tile edge touches the same corner on both sides.
  - Column and row counts must be even for the wrap; the function throws otherwise.

**Uses:** frames, header bands, card backs. Loop-closing Truchet boards are also a puzzle mechanic.

#### 2.6 Flow fields and Poisson-disk sampling

**Hobbs (2020)** [S28] H:

- a grid of angles at about 0.5% of image width;
- 50% margin beyond the frame so curves can enter from outside;
- step 0.1 to 0.5% of the width;
- seeds on a grid, at random, or by circle packing;
- stop curves near others to keep spacing;
- rounding angles to multiples of π/10 gives "more sculpted, rocky forms";
- "About 90% of the time, people use Perlin noise" for the vectors, which he calls overdone.

**Bridson (2007)** Poisson-disk sampling [S29] H:

- grid cell r/√n;
- k "typically" 30 candidates in the r–2r annulus;
- step 2 runs "exactly 2N − 1 times", so it is O(N).

`poissonDisk()` gave 199 points at r = 20 on 400×300, with a minimum distance of 20.03 [M1] H. Use it for flow seeds, confetti, stars and props.

**`flowFieldSVG()`** combines tileable fBm angles, Poisson seeds, two-way tracing and a spatial-hash minimum spacing. It emits one path per streamline.

#### 2.7 Cloth (`weaveSVG`)

- **Weaves:** plain (repeat 2), 2/2 twill (repeat 4) and basket (repeat 4).
- **Colour setts** are index lists: gingham is `[0,0,0,0,1,1,1,1]` on both axes; stripes and checks come from other lists.
- **Tile size** is lcm(repeat, sett lengths) × cell, verified by the self-test [M1] H.
- **Shading:** each crossing draws the under-thread darker and the top thread with a light edge, under one light, for the "printed" feel the platform asks for [S1] H.
- **Caution:** generate setts from theme colours. Do not reproduce named tartans or brand checks; their protection status was not researched here [L].

#### 2.8 More pattern families

- **Stripes, hatching, halftone, multiply overlaps**: plain SVG strings that make "shapes feel printed" [S1] H.
- **Islamic star patterns**: Hankin's method builds them from "a tiling of the plane and a small number of intuitive parameters" [S34] H.
- **Wave Function Collapse** (MIT) [S33] H: output "should contain only those NxN patterns … present in the input". Good for terrain, mazes and backdrops.

---

### 3. Procedural illustration

#### 3.1 The platform's drawing grammar [S1] H

- "Choose one light direction; each form gets a base, a shadow plane clipped to it, and a light edge."
- "Three to five depth layers, far ones paler and closer to the sky."
- "Richness comes from repetition … vary size, angle and tone with a seeded random."
- "A game has bright characterful sprites and a designed housing."

#### 3.2 Scenes from shapes

1. **Sky**: a two-stop gradient between neighbouring hues of `support`, L 0.85 → 0.93 in light mode or 0.22 → 0.30 in dark mode.
2. **Far ridge**: a 1-D fBm sampled at 24 to 40 points as a smooth path, paler (+0.08 L) and low in chroma.
3. **Middle**: a second ridge plus props scattered by `poissonDisk` (trees, `isoBoxSVG` houses), each with a flat shadow ellipse.
4. **Near**: the housing, or one large character.
5. **Crop**: `preserveAspectRatio="xMidYMax slice"`, so the scene crops well at 360–1240 px [S1] H.

One seed gives one scene; another seed gives a new one.

#### 3.3 Isometric objects

- Games mostly use dimetric projection with a 2:1 pixel ratio, an angle of arctan(sin 30°) ≈ 26.565°. True isometric is 30°, ≈1.732:1 [S35] M.
- `isoBoxSVG()` projects (X, Y, Z) to (ox + (X − Y)·u, oy + (X + Y)·u/2 − Z·u).
- Shading: top +0.10 L, left face at base, right face −0.10 L.
- Sort boxes by X + Y + Z to draw back to front.

#### 3.4 Characters from primitives

The rule is "Animals and people: geometric … parts overlapping so they join, one small touch of character" [S1] H.

`critterSVG()` builds a front view:

- a bean, block or drop body;
- a shadow plane clipped to it, using a seed-derived `clipPath` id so many critters can share a page;
- a light edge;
- eyes with seeded gaze, feet and a smile;
- exactly one feature: ears, antennae, horn, leaf or none.

Colours come from the piece palette, so mascots match the board [M3] H.

**No clones:** never steer the generator toward a known mascot's silhouette, palette or name, and review gallery outputs for accidental likeness.

#### 3.5 Housings

**Platform expectations.** The platform expects "a designed housing", and "big soft shadows" are on its leave-out list [S1] H.

**What `housingCSS()` builds** (crisp, zero-blur bevels):

- an inset top highlight (`--frame-hi`);
- an inset bottom shade (`--frame-lo`);
- an outer 3px rim (`--frame-rim`);
- a recessed board edge mixed with `color-mix(in oklab, …)`.

| Material | Frame colour (light; dark −0.22 L) | Texture | Name noun |
|---|---|---|---|
| wood | OKLCH 0.60 0.09 58° | wood | workshop |
| paper | 0.90, C 0.02, theme hue | paper | notebook |
| felt | 0.50, C 0.075, support hue | felt | parlour |
| enamel | 0.60, 70% of cusp chroma | flat | arcade |
| metal | 0.74, C 0.014 | marble | console |

Skip per-cell 3D flips on big boards: they "stall iPhones and iPads" past about 300 cards [S1] H.

#### 3.6 Icons

- **No emoji icons** [S1] H. Icons are SVG drawn with the theme's stroke and radius. Meaningful icons need 3:1 contrast (1.4.11) [S8] H.
- **Identicons.** GitHub's are 5×5 sprites from "a hash of the user's ID" with "hash-determined color values" [S36] H. `identiconSVG()` mirrors 3 columns, lights at least 4 cells and draws one path. Use it for room avatars and puzzle-ID stamps.
- **Rosettes.** `rosetteSVG()` draws a seeded 5- to 12-point star with a hub, for medals and streaks.
- **Piece glyphs.** Six fixed solid shapes, paired one-to-one with piece colours, satisfy 1.4.1 [S8] H.

---

### 4. Brand constants and the token schema

#### 4.1 Constant across all themes

- **Mark**: always in `--ink`, at the same corner and size. The brand owns no fixed colour, which would clash with half the palettes.
- **Type**:
  - UI face Figtree, constant.
  - Display faces come from 8 curated pairs. All 16 families are on Google Fonts; per the `google/fonts` repository, 15 are under OFL and Chewy is under Apache-2.0 [S40] H.
  - None is on the leave-out list, which names Bricolage Grotesque [S1] H.
- **Layout**: title, then board in its housing, then controls (the platform's phone order [S1] H).
- **Shape and motion**:
  - radius family (soft 8/10, bright 12/16) and a 2px stroke;
  - rim-and-glyph pieces;
  - 180 ms `cubic-bezier(.2,.8,.2,1)`, with `--dur: 0ms` under `prefers-reduced-motion` [S1] H (Chrome 74, Safari 10.1, Firefox 63 [S15] H).
- **Housing construction**: frame, crisp bevel and recessed board, whatever the material.

#### 4.2 Schema

`THEME_SCHEMA` is JSON Schema 2020-12. Here is the actual output for seed `seed-7` [M1] H (`…` marks elided keys):

```json
{
  "schema": "puzzle-theme/1", "gen": "pt-1.0.0", "seed": "seed-7", "attempt": 0, "name": "Sky workshop",
  "params": { "h0": 232.05, "h1": 22.32, "h2": 78.07, "scheme": "split", "ground": "field", "voice": "bright",
              "material": "wood", "pieces": 6, "pieceRot": 0.1517,
              "regionHues": [231.67, 275.08, 321.81, 5.42, 45.47, 91.43, 140.66, 193.73],
              "pieceHues": [285.13, 344.56, 38.69, 104.53, 156.41, 222.34] },
  "color": {
    "light": { "bg": "#ffd1ce", "ink": "#12242e", "primary": "#099acf", "accent": "#a57200",
               "pieces": ["#6521f9", "#ff46c1", "#ec4d00", "#f2e217", "#00dd86", "#2bcefb"], "…": "…" },
    "dark":  { "bg": "#351c1b", "ink": "#e7f0f5",
               "pieces": ["#8776ff", "#ff64c7", "#ef612e", "#f7ea50", "#3de692", "#57d7ff"], "…": "…" } },
  "pattern": { "kind": "truchet-filled", "scale": 20, "opacity": 0.18, "seed": "seed-7:pattern" },
  "texture": { "kind": "wood", "scale": 32, "seed": "seed-7:texture" },
  "housing": { "material": "wood", "radius": 16, "frame": 12, "bevel": 3 },
  "type": { "display": "Bungee", "text": "DM Sans" },
  "shape": { "radius": 12, "stroke": 2 },
  "motion": { "durationMs": 180, "easing": "cubic-bezier(.2,.8,.2,1)" },
  "brand": { "mark": "puzzle-knot", "markInk": "ink", "uiFace": "Figtree", "radiusFamily": "rounded", "motion": "snap" },
  "audit": { "light": { "ink": 11.403, "inkMuted": 5.163, "piecesDE": 0.184, "…": "…" }, "dark": { "…": "…" } },
  "warnings": []
}
```

**Validation:**

- Each mode requires all 27 token keys, with `additionalProperties: false` and hex values matching `^#[0-9a-f]{6}$`.
- The built-in `validate()` covers only the subset of JSON Schema used.
- ajv accepted 500/500 generated themes [M2] H, and the self-test confirms that a bad hex and a missing token are rejected [M1] H.

**DTCG export.** `toDTCG()` follows Design Tokens Format 2025.10, a "Final Community Group Report" of 28 Oct 2025 that is "not a W3C Standard" [S37] H.

- Colours use `$type: "color"` and `$value: {colorSpace: "oklch", components: [L, C, h], hex}`. The `hex` must be 6 digits, and OKLCH chroma "in practice doesn't exceed 0.5" [S38] H.
- Generator parameters go under `$extensions` with a vendor key, as the format requires [S37] H.
- The Resolver Module models light and dark as modifier contexts [S39] M. A later step could emit that instead of two parallel groups.

#### 4.3 Remix contract ("Make your own")

- **Templates** put a `THEME` knob object at the top of the script and call `makeTheme`. "A green felt card table" becomes `{hue: 150, material: 'felt'}`, and every pair is re-solved and re-audited.
- **One-off and daily games** ship `toCSS()` output plus a comment naming the seed and `gen`.
- **Hand-edited hex** is re-audited at boot. On failure, keep working and name the weak pair and its ratio in one plain sentence [L].

---

### 5. Using the companion in an artifact

```html
<script>
{
// THEME: change these knobs, not hex values. The generator re-derives every colour and re-checks contrast.
const THEME = { seed: 'puzzle-0142', hue: null, scheme: null, ground: null, voice: null, material: null };
const PT = window.PuzzleTheme;                          // the inlined companion (sections A–F as needed)
const t = PT.makeTheme(THEME.seed, THEME);
const st = document.createElement('style');
st.textContent = PT.toCSS(t) + '\n' + PT.housingCSS('.housing');
document.head.append(st);
const mode = () => document.documentElement.dataset.theme
  || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
let C = t.color[mode()];                                 // resolved hex for canvas and data-URI SVG
async function dress() {                                 // CSP allows data: and blob: images only
  const kind = t.texture.kind === 'none' ? 'paper' : t.texture.kind;
  const tx = PT.textureRGBA({ kind, w: 256, h: 256, scale: 32, seed: t.texture.seed, base: C.frame });
  const cv = new OffscreenCanvas(256, 256);
  cv.getContext('2d').putImageData(new ImageData(tx.data, 256, 256), 0, 0);
  document.querySelector('.housing').style.backgroundImage = `url(${URL.createObjectURL(await cv.convertToBlob())})`;
  const band = PT.truchetSVG({ seed: t.pattern.seed, variant: 'filled', colors: [C.support, C.bg], size: t.pattern.scale });
  document.querySelector('.band').style.backgroundImage = PT.svgDataURI(band);   // never behind text
}
const onTheme = () => { C = t.color[mode()]; dress(); /* redraw canvas */ };
new MutationObserver(onTheme).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', onTheme);
dress();
}
</script>
```

The self-test [M1] H covers colour maths, audited and schema-valid themes, both exports, texture tiling and determinism, and NaN-free output for every extra.

---

## Implications for @puzzle

1. **Make the §1.9 token roles the house contract.** Templates read only these names (`--bg`, `--board`, `--piece-3`, `--on-piece-3`, …), so any theme fits any game.
2. **Use the guarantees as a release gate.** Run `audit()` on each shipped theme and fail the build below these minimums:
   - ink 7:1;
   - text roles 4.5:1;
   - outlines, focus, region borders and rims 3:1;
   - glyphs 4.5:1.

   Record APCA values from the dev-only advisor in release notes, never in the page.
3. **Every piece carries a rim and a glyph.** No state depends on hue alone. This is also what keeps remixes safe.
4. **Seeds structure the catalogue.** A weekly drop can share one seed; a daily puzzle can derive its seed from the date. Ship resolved tokens when all viewers must match.
5. **Grow the library on two axes**: materials (stone, ceramic, chalkboard) and pattern families (star patterns, WFC, halftone). Each should be a pure function with determinism and tiling tests.
6. **Identify themes by `seed` + `gen`, not by name.** 12 hue words × 5 materials give only 60 names, and 1,000 seeds used all 60 [M1] H.
7. **Keep patterns off text, filters off animation, and 3D off big boards** [S1] H.
8. **P3 is optional polish.** P3 colours on live pages would look more vivid than sRGB gallery thumbnails, so test before adopting.
9. **Keep APCA code, the APCA name and its logos out of shipped work and marketing** [S11].
10. **Inline only what a game uses.** The palette core plus CSS export is about 330 lines, and each texture generator 20 to 60 lines [M1] H. Simple games ship resolved CSS; remix-first templates ship the knob-driven core.

---

## Open questions

1. **APCA legal status.** Is any APCA patent granted ("pending" per LICENSE.md)? Does dev-time use in a commercial pipeline fit the "Limited W3 License"? Route to legal.
2. **Real devices.** Do data-URI SVG, `convertToBlob` and `blob:` backgrounds render in the claude.ai frame on iOS Safari and the Claude apps? Tested only in desktop headless Chrome [M3].
3. **Is `data-theme` set at load and changed live in the artifact frame?** Unconfirmed [S2]; the companion handles both.
4. **Cross-engine determinism.** How often do Safari, Firefox and Chrome produce different hex for one seed? Compare 2,000-seed hashes.
5. **Colour-vision bar.** Is ΔEOK ≥ 0.04 under simulation, plus glyphs, enough for six pieces? Simulation is not perception; test with colour-deficient players [S20][S22].
6. **P3.** Does the gallery thumbnail pipeline preserve P3?
7. **Fonts.** Google Fonts load cost in the frame; subset or inline display faces [S2]?
8. **Checks and tartans.** Which named setts or brand checks are protected? Not researched.

---

## Sources

- [S1] Claude artifacts guide, topic "design" — tool `mcp__claude-artifacts__guide(topic:"design")`, read 2026-12-10 — colour roles, dark theme and data-theme handling, no pattern behind text, drawing grammar, housings, characters, the leave-out list, filter and 3D-flip limits, Park-Miller seeding — read: full
- [S2] @puzzle internal, research/platform/capabilities-and-rules.md §1.11–1.13 — /home/user/puzzle/research/platform/capabilities-and-rules.md — CSP image sources; open items on data-theme and fonts — read: full (sections cited)
- [S3] Björn Ottosson, "A perceptual color space for image processing" (Oklab) — https://bottosson.github.io/posts/oklab/ — matrices (2021-01-25), public-domain/MIT licence, RMS table with CAM16-generated test sets, HSV lightness example, adoption — read: full
- [S4] Björn Ottosson, "Okhsv and Okhsl" — https://bottosson.github.io/posts/colorpicker/ — HSL/HSV lightness and hue distortions; irregular sRGB gamut — read: full (text)
- [S5] Björn Ottosson, "sRGB gamut clipping" — https://bottosson.github.io/posts/gamutclipping/ — triangle-like constant-hue slices with a cusp — read: snippet
- [S6] W3C, CSS Color Module Level 4, Candidate Recommendation Draft 7 December 2026 — https://www.w3.org/TR/css-color-4/ — oklch ranges, powerless-hue epsilon, the three gamut-mapping algorithms, JND 0.02 — read: full (sections 9, 14)
- [S7] W3C, CSS Color Module Level 5, Working Draft 4 December 2026 — https://www.w3.org/TR/css-color-5/ — light-dark() and its 8.59/2.44/13.28 example; contrast-color(); color-mix() defaulting to Oklab and taking more than two colours — read: full (relevant sections)
- [S8] W3C, WCAG 2.2, Recommendation 12 December 2024 — https://www.w3.org/TR/WCAG22/ — relative luminance (0.04045; 0.03928 before May 2021), contrast ratio, large text, SCs 1.4.1, 1.4.3, 1.4.6, 1.4.11, 2.4.13 — read: full (definitions and SCs cited)
- [S9] W3C WAI, Understanding SC 1.4.3 — https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html — no rounding (4.499 fails); F83 — read: full
- [S10] W3C WAI, Understanding SC 1.4.11 — https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html — test the least contrasting area of a gradient — read: snippet
- [S11] Myndex, apca-w3 LICENSE.md and package.json 0.1.9 — https://github.com/Myndex/apca-w3/blob/master/LICENSE.md and https://raw.githubusercontent.com/Myndex/apca-w3/master/package.json — "Limited W3 License", WCAG-web-content scope, AGPL fallback, "Patent(s) pending", name/logo/no-alteration terms, audit right — read: full
- [S12] Myndex, apca-w3 src/apca-w3.js — https://raw.githubusercontent.com/Myndex/apca-w3/master/src/apca-w3.js — 0.0.98G-4g constants — read: full (constants and APCAcontrast)
- [S13] Myndex, "APCA in a Nutshell" — https://git.apcacontrast.com/documentation/APCA_in_a_Nutshell.html — Lc levels 90/75/60/45/30/15, +15 for AAA, "candidate … for the future WCAG 3" — read: full
- [S14] W3C, WCAG 3.0 Working Draft 10 September 2026 — https://www.w3.org/TR/wcag-3.0/ — "The contrast algorithm used in WCAG 3 is yet to be determined" — read: snippet (contrast sections)
- [S15] MDN browser-compat-data (main, fetched 2026-12-10) — https://github.com/mdn/browser-compat-data — every first-supported browser version quoted here — read: full (entries cited)
- [S16] Karen B. Schloss & Stephen E. Palmer, "Aesthetic response to color combinations: preference, harmony, and similarity", Attention, Perception & Psychophysics 73:551–571 (2011) — https://palmerlab.berkeley.edu/pdf/Schloss&Palmer(2011).pdf — harmony and preference rise with hue similarity; figural preference rises with hue contrast; orange-blue is the exception — read: full (passages cited)
- [S17] Radix UI, "Understanding the scale" — https://www.radix-ui.com/colors/docs/palette-composition/understanding-the-scale — step roles; steps 11/12 guaranteed Lc 60/90; step-9 scales that take dark text — read: full
- [S18] Material Foundation, material-color-utilities concepts/color_spaces.md and LICENSE — https://github.com/material-foundation/material-color-utilities — HCT keeps tone and reduces chroma; Apache-2.0 — read: full (that file)
- [S19] Adobe, Leonardo README and LICENSE — https://github.com/adobe/leonardo — contrast ratio as the starting point; Apache-2.0 — read: full (README)
- [S20] Masataka Okabe & Kei Ito, "Color Universal Design" — https://jfly.uni-koeln.de/color/ — vermilion, bluish green, brightness separation, "dark red appears almost as black", surviving fax/black-and-white — read: full
- [S21] National Eye Institute, "Color Blindness" — https://www.nei.nih.gov/learn-about-eye-health/eye-conditions-and-diseases/color-blindness — "About 1 in 12 men"; red-green most common — read: full
- [S22] DaltonLens, "Review of Open Source Color Blindness Simulations" — https://daltonlens.org/opensource-cvd-simulation/ — Viénot/Brettel/Machado for protan and deutan; Brettel for tritan; sRGB decoding errors — read: full
- [S23] DaltonLens-Python simulate.py, convert.py, LICENSE (MIT) — https://github.com/DaltonLens/DaltonLens-Python — Viénot plane projection; sRGB-adapted Smith-Pokorny LMS matrices — read: full (parts used)
- [S24] Wikipedia, "Truchet tiles" — https://en.wikipedia.org/wiki/Truchet_tiles — 1704 memoir, Smith 1987, labyrinths and percolation, 10 PRINT, use in two earlier strategy games — read: full
- [S25] Montfort et al., *10 PRINT CHR$(205.5+RND(1)); : GOTO 10* — https://10print.org/ — MIT Press, November 2012; PDF under CC BY-NC-SA 3.0 — read: full
- [S26] Ken Perlin, Improved Noise reference implementation — https://mrl.cs.nyu.edu/~perlin/noise/ — quintic fade; copyright notice without a licence — read: full
- [S27] Wikipedia, "Simplex noise" — https://en.wikipedia.org/wiki/Simplex_noise — U.S. patent 6,867,776 expired January 8, 2022 — read: snippet (secondary)
- [S28] Tyler Hobbs, "Flow Fields" (2020-02-03) — https://www.tylerxhobbs.com/words/flow-fields — grid resolution, margins, step length, seeding, spacing, angle rounding, "90% … Perlin noise" — read: full
- [S29] Robert Bridson, "Fast Poisson Disk Sampling in Arbitrary Dimensions" (2007) — https://www.cs.ubc.ca/~rbridson/docs/bridson-siggraph07-poissondisk.pdf — k = 30, cell r/√n, 2N − 1 iterations — read: full
- [S30] W3C, Filter Effects Module Level 1, Working Draft 18 December 2018, feTurbulence — https://www.w3.org/TR/filter-effects-1/ — Park-Miller RNG, stitchTiles, numOctaves clamp — read: full (feTurbulence section)
- [S31] Jimmy Chion, "Grainy Gradients", CSS-Tricks (2021-09-13) — https://css-tricks.com/grainy-gradients/ — feTurbulence grain under gradients — read: full
- [S32] Inigo Quilez, "Palettes" — https://iquilezles.org/articles/palettes/ — cosine palette and cycling condition — read: full
- [S33] Maxim Gumin, WaveFunctionCollapse README and LICENSE (MIT) — https://github.com/mxgmn/WaveFunctionCollapse — conditions C1/C2; tiled and overlapping models — read: full (README)
- [S34] Craig S. Kaplan, "Islamic Star Patterns from Polygons in Contact", Graphics Interface 2005 — https://cs.uwaterloo.ca/~csk/publications/Papers/kaplan_2005.pdf — Hankin's method — read: snippet (abstract, introduction)
- [S35] Wikipedia, "Isometric video game graphics" — https://en.wikipedia.org/wiki/Isometric_video_game_graphics — 2:1 dimetric (≈26.565°) vs true isometric (30°, ≈1.732:1) — read: snippet
- [S36] Jason Long, "Identicons!", GitHub blog (2013-08-14) — https://github.blog/news-insights/company-news/identicons/ — 5×5 sprites; hash-determined pixels and colour — read: full
- [S37] DTCG, Design Tokens Format Module 2025.10 (Final CG Report, 28 October 2025) — https://www.designtokens.org/TR/2025.10/format/ — status (not a W3C standard), token properties, $extensions — read: full (sections cited)
- [S38] DTCG, Design Tokens Color Module 2025.10 — https://www.designtokens.org/TR/2025.10/color/ — the colour $value object, 6-digit hex, OKLCH chroma note — read: full (format)
- [S39] DTCG, Design Tokens Resolver Module 2025.10 — https://www.designtokens.org/TR/2025.10/resolver/ — light and dark as modifier contexts — read: snippet
- [S40] google/fonts repository licence folders, plus Google Fonts CSS API checks for the 16 families — https://github.com/google/fonts — 15 OFL families, Chewy under Apache — read: full (path checks)
- [S41] @puzzle internal, research/engineering/html5-puzzle-engineering.md and .code.js — /home/user/puzzle/research/engineering/ — sfc32/xmur3; implementation-defined Math functions; the theme MutationObserver pattern — read: full (sections cited)
