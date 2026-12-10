# Procedural theming: many distinct, accessible looks from one seed

_Scope: colour science for palette generation (OKLCH, harmony, WCAG 2 and APCA contrast, dark mode, colour-vision deficiency), generative patterns and textures, procedural illustration, board housings, icons and brand constants, all inside the claude.ai artifact sandbox · Researched 2026-12-10_

**Confidence:** H = primary source read, or measured here. M = primary source read in part, a secondary source, or measured only in headless Chrome. L = inference.

**Companion file** in this folder: `procedural-theming.code.js` (679 lines, 56.6 KB, 20.7 KB gzipped after the verification comments were added; generator output is unchanged). It has no DOM access and contains:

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
- **[M4]**: independent re-runs during verification (2026-12-10): node 22 with the companion, the official `apca-w3` 0.1.9, colorjs.io 0.7.1 and ajv 8.20.0 installed in a scratch folder; exhaustive scans of every 8-bit grey pair and of the sRGB and Display P3 gamut edges. Nothing from these ships in the companion.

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
4. **Each hue reaches its most vivid colour at a different lightness.** The sRGB cusp is at L 0.97 for yellow, L 0.45 to 0.50 for blue and L 0.63 for red. (Corrected in verification: pure #0000ff is L 0.452, C 0.313 at 264.05°; the companion's "L 0.495, C 0.284" is the cusp at exactly 264.0°, because OKLab hue is not monotonic next to pure blue [M4] H.) Display P3 adds 3 to 36% chroma depending on hue [M1][M2][M4] H. Seeding piece colours at their cusps gives free lightness spread, which survives colour-blindness and greyscale.
5. **Dark mode is re-solved, not inverted.**
   - Keep the hues ("the same idea at night" [S1] H) and drop grounds to L 0.17 to 0.27.
   - Lift pieces to L 0.62 or more, flip piece rims to light, then re-solve every pair.
   - The emitted CSS does not need `light-dark()`, which only arrived in Safari 17.5 [S15] H.
6. **APCA: use it as a dev-time advisor only, and never ship it.** WCAG 3 still says its contrast algorithm "is yet to be determined" [S14] H; the draft does not name APCA [M4] H. The `apca-w3` licence limits use to WCAG web content, says "Patent(s) pending", restricts the name, and puts other uses under AGPL v3 [S11] H. It also says "Commercial use is prohibited without a written and signed commercial license agreement, except as provided by the W3 cooperative agreement for web content only" (added in verification) [S11] H, so even dev-time use inside a commercial pipeline goes to legal first.
7. **WCAG 2 and APCA disagree most on dark grounds.** Grey pairs passing 4.5:1 can score as low as Lc 29.6 (#757575 on #020202, 4.503:1) (corrected in verification from 30.5) [M4] H. On dark grounds, reaching Lc 60 needed up to about 9.4 to 9.55:1, depending on the sweep [M2][M4] M. So muted text is solved past the WCAG floor. Measured worst cases [M2] H, against the page ground (`bg`) only:
   - light ink Lc 75.0, dark ink Lc 93.2;
   - muted text Lc 59.7 (light) and Lc 63.3 (dark).

   (Corrected in verification.) Against every ground the token must work on (surfaces, board, cells and region tints), dark ink falls to Lc 87.5 and dark muted text to Lc 61.0; the light figures are unchanged [M4] H.
8. **Colour is never the only cue** (WCAG 1.4.1 [S8] H); about 1 in 12 men have a colour-vision deficiency [S21] H.
   - Pieces carry a glyph and a rim.
   - Piece colours are also kept distinct after a protan and deutan simulation (Viénot 1999 [S22][S23]). The worst pair measured ΔEOK 0.040 under simulation, against at least 0.101 for normal vision over 1,000 seeds (0.100 over 2,000, still at the bar) [M1][M4] H.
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
12. **Illustrations are primitives under one light.** Each form gets a base, a clipped shadow plane and a light edge. Characters are "geometric, side view or cropped close, parts overlapping so they join, one small touch of character" [S1] H. (Corrected in verification: the companion's critters are front views, so use them cropped close or add a side view.) Isometric objects use the 2:1 dimetric common in games (≈26.565°) [S35] M.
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
- It is now Photoshop's default gradient interpolation and is used in Unity's gradients and Godot's colour picker [S3] M. This is the author's own 2025 introduction to the post, read in full in verification; it was not checked against Adobe, Unity or Godot documentation.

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

For relative colour syntax, BCD also records partial support from Chrome 119 and Safari 16.4; the table gives the first full versions for `oklch(from …)` (detail added in verification) [S15] H.

CSS Color 5 makes Oklab the default mixing space and allows more than two colours [S7] H. BCD shows no Chrome support for the multi-colour form; Safari 27 and Firefox 150 have it [S15] H. So write `color-mix(in oklab, a p%, b)`.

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

Anchors (OKLCH hue of familiar sRGB colours) [M2] H: red 29.2°, orange 53.0°, amber 84.1°, yellow 109.8°, green 142.5°, cyan 194.8°, blue 264.1°, magenta 328.4°. Here "orange" is #ff8000 and "amber" #ffbf00; the CSS named colour `orange` (#ffa500) sits at 70.7° [M4] H.

**The blue exception (added in verification)** [M4] H:

- Pure #0000ff is L 0.452, C 0.313, h 264.05°; that is the most chromatic sRGB blue.
- Along the blue–cyan edge, OKLab hue first rises and then falls: #0001ff 264.06°, #0020ff 264.20°, #0040ff 263.82°.
- So the cusp jumps within a 0.2° window. At exactly 264.0° it is near #013bff (L 0.495, C 0.284), which is the value the self-test prints for "blue".
- At h 264.05 a constant-L ray from grey leaves the gamut (linear R dips to −0.0007) and touches it again only at #0000ff. The companion's binary search returns the first exit, so `maxChroma(0.452, 264.05)` gives 0.265 instead of 0.313.
- On a 0.5° hue grid (L 0.2 to 0.99) no other hue showed a gap above 0.001 between first exit and true maximum. Output colours are always in gamut, so no guarantee is affected. CSS Color 4 notes the same family of problem ("excessive chroma reduction near concave gamut surfaces") [S6] H.

**Gamut mapping.**

- CSS Color 4 lets browsers use any of three algorithms: binary search with local MINDE, EdgeSeeker, or Ray Trace. All target "constant-lightness, constant-hue chroma reduction" in OKLCH [S6] H.
- One JND is a ΔEOK of 0.02 [S6] H.
- The companion strictly reduces chroma at constant L and h.
- Against color.js's CSS mapping, the median difference was ΔEOK 0.012 (under one JND) and the 95th percentile 0.032. The worst was 0.11, at blue hues 257° to 263°, where the CSS method lets hue drift toward pure blue [M2] H. A fresh 20,000-colour sample gave median 0.010, p95 0.027 and worst 0.121: oklch(0.432 0.361 260.8) became #0045b3 here and #0000f6 (hue 264°) in color.js [M4] H. Part of that gap is the companion's first-exit chroma near pure blue (see above).
- **Rule:** map colours yourself and ship hex. Engines may legitimately map out-of-gamut colours differently [S6] H.

**P3.** `@media (color-gamut: p3)` works in Chrome 58, Safari 10 and Firefox 110 [S15] H. It gains most for greens and cyans and almost nothing for blue-violet [M2] H. The companion targets sRGB only.

#### 1.3 Harmony: what the evidence supports

Schloss & Palmer (2011) separated pair preference, pair harmony and figural-colour preference [S16] H:

- "Pair preference and harmony both increase as hue similarity increases."
- Pairs with highly contrastive hues are "generally judged to be neither preferable nor harmonious", but "figural color preference ratings increase as hue contrast with the background increases".
- There was "clear evidence that people like Chevreul's (1839) 'harmonies of analogous colors', but virtually no evidence in favor of corresponding effects for contrastive hues" [S16] H.
- (Corrected in verification.) Orange-blue is an exception for **preference** only: it was the one paint-complement pair preferred over its nearest neighbours. For **harmony**, paint complements including blue-orange were rated reliably *less* harmonious than the same hues with neighbouring hues [S16] H.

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
  - 2.4.13 (AAA): focus indicator 3:1 "between the same pixels in the focused and unfocused states", over an area at least a 2 CSS px perimeter. For a ring drawn on the ground, the unfocused pixels are the ground, so the generator's focus-vs-ground check matches (detail added in verification).
  - 1.4.1: colour must not be "the only visual means".
- **No rounding**: "the computed values should not be rounded (e.g., 4.499:1 would not meet the 4.5:1 threshold)" [S9] H; this is in the informative Understanding document. The generator therefore solves to target + 0.02. Its ratios differed from color.js by at most 7.5e-4 [M2] H; a fresh 20,000-pair sample reached 1.06e-3 (corrected in verification), still far inside the 0.02 margin [M4] H.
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
  - requires written consent to use the logos;
  - (added in verification) states "Commercial use is prohibited without a written and signed commercial license agreement, except as provided by the W3 cooperative agreement for web content only", and "Non-commercial use is permitted only for predicting contrast for web content";
  - (added in verification) revokes the licence for any asset once it is removed from the repository.
- 0.1.9 (published 4 July 2022) is still the npm `latest` on 2026-12-10, and its registry metadata also says "Limited W3 License" [S42] H.
- Myndex's own page still calls APCA "the candidate contrast method for the future WCAG 3" [S13] H, while the W3C draft says the method "is yet to be determined" [S14] H. Treat the Myndex wording as the vendor's position.

**Policy for @puzzle** (not legal advice):

- Ship only the public WCAG 2 maths.
- Run APCA from the official npm package at dev time, as in [M2], only after legal confirms that this fits the licence for a commercial creator account (the commercial-use clause above was missed in the first draft).
- Never port it into artifacts, and never label an in-page check "APCA".

#### 1.6 WCAG 2 and APCA disagree, measured [M2] H

| Pairs that pass… | Worst Lc, dark text on light | Worst Lc, light text on dark |
|---|---|---|
| WCAG 4.5:1 (grey sweep) | 32.0 | 29.6 |
| WCAG 7:1 (grey sweep) | 47.4 | 45.1 |

(Corrected in verification.) The first draft gave 34.0 / 30.5 and 48.9 / 46.6 from a coarser sweep. The figures above come from all 65,280 ordered 8-bit grey pairs, run through the official `apca-w3` 0.1.9. The extreme pair is #757575 text on #020202, at 4.503:1 and Lc −29.6 [M4] H.

WCAG ratio a solved text colour needed to reach each APCA level (worst over hues):

| Ground | Lc 45 | Lc 60 | Lc 75 | Lc 90 |
|---|---|---|---|---|
| Light, L 0.86–1.0 | 3.14 | 5.29 | 10.63 | 16.17 |
| Dark, L 0.15–0.30 | 6.84 | 9.55 | 12.54 | 15.86 |

An independent sweep (grounds and text at OKLCH C 0.03, hue step 5°, ground L step 0.01) gave 3.12 / 5.22 / 10.25 / 16.12 (light) and 6.76 / 9.43 / 12.44 / 15.78 (dark) [M4] H. The exact figures depend on the sweep grid, so read the table as ±0.4 [M].

OKLab ΔL is no proxy either: pairs with ΔL ≥ 0.6 still fell to Lc 37.2.

Generated palettes over 500 seeds, as worst / 5th percentile / median Lc. Ink and muted are measured against `bg` only; glyphs over every piece; rims against `board` only. Verification reproduced every figure under exactly these choices [M4] H.

| Role | Worst | p5 | Median |
|---|---|---|---|
| Ink, light | 75.0 | 77.4 | 95.7 |
| Ink, dark | 93.2 | 93.9 | 95.9 |
| Muted, light | 59.7 | 60.9 | 76.4 |
| Muted, dark | 63.3 | 64.0 | 66.1 |
| Accent text, light | 55.1 | 57.2 | 66.8 |
| Glyph on piece, light | 33.1 | 37.8 | 60.0 |
| Piece rim on board, light / dark | 55.0 / 66.2 | | |

(Corrected in verification.) Each token must also hold on the other grounds the generator guarantees it against. Taking each theme's minimum over those grounds gives [M4] H:

- ink: light 75.0 / 81.4 / 86.9, dark 87.5 / 88.4 / 91.4 (bg, surface, board, cellAlt, 8 regions);
- muted: light 59.7 / 60.9 / 73.3, dark 61.0 / 62.0 / 63.7 (bg, surface, board);
- accent text, dark: 46.5 / 49.2 / 54.1 (bg, surface);
- glyph, per-theme worst piece: light 33.1 / 34.0 / 39.6, dark 39.3 / 39.4 / 40.5;
- rim against board and cellAlt: light worst 48.4, dark worst 64.1.

**What this means for use:**

- **Ink** meets APCA's body minimum (Lc 75) in both modes. It reaches the preferred Lc 90 in dark mode only on the page ground; on region tints it falls to 87.5 (corrected in verification).
- **Muted text** suits labels ("Moves 12"), not paragraphs.
- **Accent text** should be 18px or larger, or bold.
- **Glyphs** clear the solid-icon floor (Lc 30), so keep them solid and at least 40% of the piece's diameter.

The muted-text rule came from these numbers: solve light muted text to 5:1 and start dark muted text at L 0.8. That lifted the worst cases from Lc 56.5 to 59.7 (light) and from about 50 to 63.3 against `bg` in dark mode (61.0 over bg, surface and board [M4]), with no APCA code in the generator. Choosing glyph colour by the larger OKLab ΔL did not help (worst Lc 32.2).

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

**CSS.** `light-dark()` needs Chrome 123, Safari 17.5 or Firefox 120 [S15] H. The platform guide's own starter CSS uses `light-dark()` with `data-theme` overrides [S1] H (noted in verification). `toCSS()` emits plain blocks instead, as a deliberate choice for older Safari; both forms meet the three-state theme rule:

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
- **Simplex noise's** U.S. patent 6,867,776 expired on 8 January 2022 [S27] M (secondary source). Verification checked Google Patents for US6867776B2, "Standard for perlin noise" (Kenneth Perlin). It lists priority 2001-01-10, filing 2002-01-08, grant 2005-03-15, anticipated expiration 2022-01-08 and status "Expired - Lifetime" [S43] H. Google says it has not done a legal analysis of that status, so this is not legal advice.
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
- Arc tiles appear in two earlier abstract strategy games [S24] H: Trax (David Smith, 1980) and the Black Path Game (Larry Black, 1960) [S44] H. (Corrected in verification: the first draft said both names are trademarks. Neither Wikipedia article says so, and their trademark status was not checked [L].) @puzzle uses only "Truchet tiles" and never borrows either game's name or rules as a title.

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

The rule is "Animals and people: geometric, side view or cropped close, parts overlapping so they join, one small touch of character" [S1] H. (Corrected in verification: the first draft dropped "side view or cropped close".)

`critterSVG()` builds a front view, which departs from that rule. Use it cropped close (a face filling a token or avatar), or add a side-view variant before using critters as full-body mascots. It has:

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
  - Display faces come from 8 curated pairs. All 16 families are on Google Fonts. Per the `google/fonts` repository, 15 are under OFL and Chewy is under Apache-2.0 [S40] H; verification re-checked every folder and its `METADATA.pb` licence field.
  - (Added in verification.) Three OFL families declare Reserved Font Names: Lilita One ("Lilita"), Righteous ("Righteous") and Lexend ("RevReading Lexend") [S45] H. The OFL FAQ says subsetting a webfont "is considered modification", which is "permitted by the OFL but would not normally allow the use of RFNs" [S46] H. A subset that is inlined into an artifact must therefore get a new family name, such as `PZ Display 3`, and must keep the OFL notice. Loading the stock fonts from Google Fonts needs no renaming.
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
let texURL = null;                                       // revoke the old blob URL on each theme change (added in verification)
async function dress() {                                 // CSP allows data: and blob: images only
  const kind = t.texture.kind === 'none' ? 'paper' : t.texture.kind;
  const tx = PT.textureRGBA({ kind, w: 256, h: 256, scale: 32, seed: t.texture.seed, base: C.frame });
  const cv = new OffscreenCanvas(256, 256);
  cv.getContext('2d').putImageData(new ImageData(tx.data, 256, 256), 0, 0);
  if (texURL) URL.revokeObjectURL(texURL);
  texURL = URL.createObjectURL(await cv.convertToBlob());
  document.querySelector('.housing').style.backgroundImage = `url(${texURL})`;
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

In verification, the snippet above ran in node against stub `document`, `OffscreenCanvas`, `ImageData` and `URL` objects [M4] H. It produced a `blob:` housing texture and a single-quoted data-URI band, and revoked the first blob URL on the second `dress()`. This is a smoke test, not a browser test. The first draft created a new blob URL on every theme change and never revoked the old one; that is now fixed.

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
11. **De-duplicate the catalogue, not only the names (added in verification).** Over 1,000 random seeds, 489 themes had a "colour twin": another theme whose bg, primary, support and accent were all within ΔEOK 0.04 (two JNDs). Only 4 also shared material, pattern kind and display face [M4] H. Keep a registry of published themes and reject a new seed whose key colours fall within about 0.06 of a recent release. Or step the dominant hue by the golden angle (`hue: (n * 137.508) % 360`, which `makeTheme` accepts) [M4] H.
12. **Rename subset fonts that carry Reserved Font Names** (Lilita One, Righteous, Lexend) before inlining them [S45][S46] H.

---

## Open questions

1. **APCA legal status.** Is any APCA patent granted ("pending" per LICENSE.md)? Does dev-time use in a commercial pipeline fit the "Limited W3 License", given its clause that "Commercial use is prohibited without a written and signed commercial license agreement, except as provided by the W3 cooperative agreement for web content only"? Route to legal. A patent search was not run in verification.
2. **Real devices.** Do data-URI SVG, `convertToBlob` and `blob:` backgrounds render in the claude.ai frame on iOS Safari and the Claude apps? Tested only in desktop headless Chrome [M3].
3. **Is `data-theme` set at load and changed live in the artifact frame?** Unconfirmed [S2]; the companion handles both.
4. **Cross-engine determinism.** How often do Safari, Firefox and Chrome produce different hex for one seed? Compare 2,000-seed hashes.
5. **Colour-vision bar.** Is ΔEOK ≥ 0.04 under simulation, plus glyphs, enough for six pieces? Simulation is not perception; test with colour-deficient players [S20][S22].
6. **P3.** Does the gallery thumbnail pipeline preserve P3?
7. **Fonts.** Google Fonts load cost in the frame; subset or inline display faces [S2]?
8. **Checks and tartans.** Which named setts or brand checks are protected? Not researched.
9. **Trax and Black Path Game names.** Are either registered trademarks today? Not checked (the web-search budget ran out during verification, and the Trax website did not resolve).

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
- [S10] W3C WAI, Understanding SC 1.4.11 — https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html — test the least contrasting area of a gradient — read: full (verification)
- [S11] Myndex, apca-w3 LICENSE.md and package.json 0.1.9 — https://github.com/Myndex/apca-w3/blob/master/LICENSE.md and https://raw.githubusercontent.com/Myndex/apca-w3/master/package.json — "Limited W3 License", WCAG-web-content scope, AGPL fallback, "Patent(s) pending", name/logo/no-alteration terms, audit right — read: full
- [S12] Myndex, apca-w3 src/apca-w3.js — https://raw.githubusercontent.com/Myndex/apca-w3/master/src/apca-w3.js — 0.0.98G-4g constants — read: full (constants and APCAcontrast)
- [S13] Myndex, "APCA in a Nutshell" — https://git.apcacontrast.com/documentation/APCA_in_a_Nutshell.html — Lc levels 90/75/60/45/30/15, +15 for AAA, "candidate … for the future WCAG 3" — read: full
- [S14] W3C, WCAG 3.0 Working Draft 10 September 2026 — https://www.w3.org/TR/wcag-3.0/ — "The contrast algorithm used in WCAG 3 is yet to be determined" (in an editor's note, repeated under both text-contrast requirements and the glossary); APCA is not named — read: full (whole page text searched in verification)
- [S15] MDN browser-compat-data (main, fetched 2026-12-10; re-checked against the npm release @mdn/browser-compat-data 8.1.12, built 2026-12-03) — https://github.com/mdn/browser-compat-data — every first-supported browser version quoted here — read: full (entries cited)
- [S16] Karen B. Schloss & Stephen E. Palmer, "Aesthetic response to color combinations: preference, harmony, and similarity", Attention, Perception & Psychophysics 73:551–571 (2011) — https://palmerlab.berkeley.edu/pdf/Schloss&Palmer(2011).pdf — harmony and preference rise with hue similarity; figural preference rises with hue contrast; orange-blue is the exception — read: full (passages cited)
- [S17] Radix UI, "Understanding the scale" — https://www.radix-ui.com/colors/docs/palette-composition/understanding-the-scale — step roles; steps 11/12 guaranteed Lc 60/90; step-9 scales that take dark text — read: full
- [S18] Material Foundation, material-color-utilities concepts/color_spaces.md and LICENSE — https://github.com/material-foundation/material-color-utilities — HCT keeps tone and reduces chroma; Apache-2.0 — read: full (that file)
- [S19] Adobe, Leonardo README and LICENSE — https://github.com/adobe/leonardo — contrast ratio as the starting point; Apache-2.0 — read: full (README)
- [S20] Masataka Okabe & Kei Ito, "Color Universal Design" — https://jfly.uni-koeln.de/color/ — vermilion, bluish green, brightness separation, "dark red appears almost as black", surviving fax/black-and-white — read: full
- [S21] National Eye Institute, "Color Blindness" — https://www.nei.nih.gov/learn-about-eye-health/eye-conditions-and-diseases/color-blindness — "About 1 in 12 men"; red-green most common — read: full
- [S22] DaltonLens, "Review of Open Source Color Blindness Simulations" — https://daltonlens.org/opensource-cvd-simulation/ — Viénot/Brettel/Machado for protan and deutan; Brettel for tritan; sRGB decoding errors — read: full
- [S23] DaltonLens-Python simulate.py, convert.py, LICENSE (MIT) — https://github.com/DaltonLens/DaltonLens-Python — Viénot plane projection; sRGB-adapted Smith-Pokorny LMS matrices — read: full (parts used)
- [S24] Wikipedia, "Truchet tiling" (formerly "Truchet tiles", which now redirects) — https://en.wikipedia.org/wiki/Truchet_tiling — 1704 memoir, Smith 1987, labyrinths and percolation, 10 PRINT, use in Trax and the Black Path Game before Smith's work; nothing on trademarks — read: full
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
- [S42] npm registry, apca-w3 package metadata — https://registry.npmjs.org/apca-w3 — `latest` = 0.1.9, published 2022-07-04; licence field "Limited W3 License" — read: full (added in verification)
- [S43] Google Patents, US6867776B2 "Standard for perlin noise" — https://patents.google.com/patent/US6867776B2/en — priority 2001-01-10, filed 2002-01-08, granted 2005-03-15, "Expired - Lifetime", anticipated expiration 2022-01-08; Google's disclaimer that the status is not a legal analysis — read: full (added in verification)
- [S44] Wikipedia, "Trax (board game)" and "Black Path Game" — https://en.wikipedia.org/wiki/Trax_(board_game) and https://en.wikipedia.org/wiki/Black_Path_Game — inventors and dates (David Smith 1980; Larry Black 1960); no trademark statements — read: full (added in verification)
- [S45] google/fonts OFL.txt for lilitaone, righteous and lexend, plus METADATA.pb for all 16 TYPE_PAIRS families — https://github.com/google/fonts/tree/main/ofl — Reserved Font Names "Lilita", "Righteous", "RevReading Lexend"; licence fields (15 OFL, Chewy APACHE2) — read: full (file headers) (added in verification)
- [S46] SIL, OFL FAQ — https://openfontlicense.org/ofl-faq/ — 2.6: subsetting a webfont is modification, "permitted by the OFL but would not normally allow the use of RFNs"; 1.12: embedding in documents — read: full (entries cited) (added in verification)

---

## Verification log

Adversarial fact-check run on 2026-12-10. Primary sources were fetched in full with curl and searched for the exact wording. Numbers were re-measured in node 22 using the companion, `apca-w3` 0.1.9, colorjs.io 0.7.1, ajv 8.20.0 and @mdn/browser-compat-data 8.1.12, all installed in a scratch folder [M4]. The web-search budget ran out partway through; every check below used direct fetches of primary pages.

| # | Claim | Verdict | Evidence |
|---|---|---|---|
| 1 | apca-w3 0.1.9 `package.json` says "Limited W3 License"; LICENSE.md: WCAG web content only, "Patent(s) pending", AGPL fallback written "AGPU v3", name restrictions, audit right | **Confirmed**, with additions | package.json and LICENSE.md fetched raw from GitHub; npm registry (`latest` = 0.1.9, 2022-07-04, same licence string) [S11][S42]. **Added:** "Commercial use is prohibited without a written and signed commercial license agreement…"; non-commercial use only for web-content contrast; the licence is revoked when an asset leaves the repo. The dev-time policy now routes to legal first. |
| 2 | WCAG 3 WD of 10 Sep 2026: "The contrast algorithm used in WCAG 3 is yet to be determined" | **Confirmed** | `dt-published` 2026-09-10; the sentence appears in editor's notes under both text-contrast requirements and in the glossary. APCA is not named anywhere in the draft [S14]. |
| 3 | CSS Color 4 CRD of 7 Dec 2026: JND = ΔEOK 0.02; three GMAs (binary search with local MINDE, EdgeSeeker, Ray Trace); powerless hue at C ≤ 0.000004 | **Confirmed** | `dt-updated` 2026-12-07. Quotes: "For the OkLCh color space, one JND is an OkLCh difference of 0.02"; "All three CSS gamut mapping algorithms aim at constant-lightness, constant-hue chroma reduction"; "Powerless hue ε C <= 0.000004"; C 100% = 0.4 [S6]. |
| 4 | WCAG 2.2: thresholds not rounded (4.499 fails 4.5); threshold 0.04045 (0.03928 before May 2021) | **Confirmed** | WCAG 2.2 REC 12 Dec 2024, Note 2 under relative luminance [S8]. The no-rounding sentence is in the informative Understanding 1.4.3 and reads "should not be rounded" [S9]. 2.4.13 wording added to §1.4. |
| 5 | BCD first versions: light-dark() 123/17.5/120; contrast-color() 147/26/146; oklch() 111/15.4/113; RCS 122/18/128; ctx.filter flag-only in Safari 18; CSS.paintWorklet Chrome-only | **Confirmed** | BCD 8.1.12. RCS figures are full support for `oklch(from …)`; partial from Chrome 119 and Safari 16.4 (added). Also confirmed: color-mix() 111/16.2/113; variadic color-mix Chrome none, Safari 27, Firefox 150; convertToBlob 69/16.4/105; color-gamut 58/10/110; prefers-reduced-motion 74/10.1/63 [S15]. |
| 6 | US 6,867,776 (simplex noise) expired 8 Jan 2022 | **Confirmed**; now backed by a primary record | Google Patents lists "Expired - Lifetime", anticipated expiration 2022-01-08, filed 2002-01-08, granted 2005-03-15, inventor Kenneth Perlin, with Google's no-legal-analysis disclaimer [S43]. Confidence stays M for legal effect. |
| 7 | DTCG Format 2025.10: Final CG Report, 28 Oct 2025, "not a W3C Standard"; colour tokens use colorSpace + components with an optional 6-digit hex | **Confirmed** | Format: "Final Community Group Report 28 October 2025"; "It is not a W3C Standard nor is it on the W3C Standards Track". Color module: `hex` optional and MUST be "6 digit CSS hex"; OKLCH chroma "in practice doesn't exceed 0.5". `$extensions` keys: vendor-specific, reverse-domain recommended. The Resolver module covers light/dark contexts [S37][S38][S39]. |
| 8 | 2,000 seeds: all hard rules pass in both modes; 86.1% without re-roll | **Confirmed** | `PT_N=2000` self-test passed. 1,722 of 2,000 themes (86.1%) used attempt 0; the worst theme needed 3 retries. Scheme counts 672/384/409/319/216 matched; dark warnings 74 of 2,000 and 35 of 1,000; 60 names; mean JSON 3,358 B and CSS 3,207 B; ajv 500/500; seed-7 JSON matched exactly [M4]. |
| 9 | Grey pairs at 4.5:1 reach Lc 30.5 (light on dark) and 34.0 (dark on light); dark grounds needed up to 9.55:1 for Lc 60 | **Corrected** | An exhaustive 8-bit grey sweep with official apca-w3 gives 29.6 and 32.0 (pair #757575 / #020202 at 4.503:1); for 7:1, 45.1 and 47.4 (not 46.6 and 48.9). An independent dark-ground sweep gave 9.43:1, so 9.55 is sweep-dependent and now marked M [M4]. |
| 9b | Palette APCA table (ink dark worst 93.2, muted dark 63.3, …) | **Confirmed but qualified** | Every figure reproduced exactly, but only against `bg` (ink, muted) and `board` (rims). Against all grounds the token is guaranteed on: dark ink 87.5, dark muted 61.0, light rim 48.4. "Preferred level in dark" now holds on the page ground only [M4]. |
| 10 | sRGB cusps: yellow 110° L 0.965 C 0.211; blue 264° L 0.495 C 0.284; red 29° L 0.625 C 0.256; P3 gain +3% (270°) to +36% (150°) | **Partly corrected** | Yellow and red match an exhaustive edge scan within 0.003 (#ffff00 0.968/0.211; #ff0000 0.628/0.258). **Blue:** #0000ff is L 0.452, C 0.313 at 264.05°. The quoted value is the cusp at exactly 264.0° (#013bff), because OKLab hue is non-monotonic next to pure blue. Code comments, the self-test label and §1.2 were updated. P3 gain was confirmed independently: minimum 3.2% near 264–270°, maximum 36.9% near 148–150° [M4]. |
| 11 | 16 TYPE_PAIRS families: 15 OFL, Chewy Apache-2.0 | **Confirmed**, with an addition | Each `google/fonts` folder and `METADATA.pb` licence field checked [S40][S45]. **Added:** Lilita One, Righteous and Lexend have Reserved Font Names, and subsetting is modification under OFL FAQ 2.6, so inlined subsets must be renamed [S46]. |
| 12 | Radix: steps 11/12 guaranteed Lc 60 / Lc 90 on step 2 of the same scale | **Confirmed** | Quote: "Steps 11 and 12—which are designed for text—are guaranteed to Lc 60 and Lc 90 APCA contrast ratio on top of a step 2 background from the same scale"; dark-text step-9 scales confirmed too [S17]. |
| 13 | NEI "about 1 in 12 men"; DaltonLens: Viénot slight edge for protan/deutan, Brettel only valid choice for tritan | **Confirmed** | NEI: "About 1 in 12 men have color vision deficiency"; red-green most common. DaltonLens: "solid choices, with a slight advantage for Viénot"; Brettel 1997 "the most solid and basically only valid choice" for tritanopia [S21][S22]. |
| 14 | Perlin's Improved Noise page: "COPYRIGHT 2002 KEN PERLIN", no licence | **Confirmed** | Page fetched in full: the comment line carries the notice; no licence, permission or public-domain wording on the page [S26]. |
| A | Oklab code public domain or MIT; adoption (Photoshop, Unity, Godot) | **Confirmed** (licence H; adoption M) | Ottosson: "available in public domain … also available under an MIT license". Adoption comes from his 2025 intro and was not cross-checked with the vendors [S3]. |
| B | Schloss & Palmer: orange-blue as "the one exception" to no complementary harmony | **Corrected** | The paper: orange-blue was the only paint-complement pair more **preferred** than its neighbours. For **harmony**, blue-orange and yellow-purple paint complements were rated reliably *less* harmonious [S16]. |
| C | Truchet arc tiles appear in two earlier games "whose names are trademarks" | **Corrected → unverifiable** | Wikipedia names Trax and the Black Path Game but says nothing about trademarks; nor do their own articles [S24][S44]. The trademark claim was removed and the practice (never use those names) kept. |
| D | Leonardo and Material Color Utilities are Apache-2.0; quoted design statements | **Confirmed** | LICENSE files fetched. "using contrast ratio as the starting point, rather than a post-color-selection auditing process"; "HCT keeps the tone, and reduces chroma until…" [S18][S19]. |
| E | WFC is MIT; C1 condition quote | **Confirmed** | "MIT License, Copyright (c) 2016 Maxim Gumin"; "(C1) The output should contain only those NxN patterns of pixels that are present in the input" [S33]. |
| F | feTurbulence: Park-Miller RNG, stitchTiles "integral number", numOctaves may clamp to 9 at 8 bits; Filter Effects WD 18 Dec 2018 | **Confirmed** | All four found verbatim in the TR draft [S30]. |
| G | CSS Color 5 WD 4 Dec 2026: light-dark example 8.59/2.44/13.28; contrast-color() white or black, UA-defined, "should" meet AA large text; color-mix default oklab and N colours | **Confirmed** | `dt-updated` 2026-12-04; all quotes found [S7]. |
| H | 10 PRINT: MIT Press, Nov 2012, PDF under CC BY-NC-SA 3.0 | **Confirmed** | 10print.org [S25]. |
| I | Platform guide quotes (S1) | **Confirmed, one corrected** | All quoted phrases were found in `guide(topic:"design")`. **Corrected:** the character rule includes "side view or cropped close", which the front-view `critterSVG()` does not follow. Also noted: the guide's starter CSS uses `light-dark()`. |
| J | Bridson k = 30, cell r/√n, 2N − 1 iterations; GitHub identicons 5×5 with hash-determined colour | **Confirmed** | [S29][S36]. |
| K | color.js agreement (L, C ≤ 4e-8; hue ≤ 1e-4°; WCAG ratio ≤ 7.5e-4) and gamut-map gap | **Confirmed, one figure widened** | Re-run: L 6.5e-9, C 3.6e-8, hue 9e-5°. The WCAG ratio difference reached 1.06e-3 on a new 20,000-pair sample. Gamut map median 0.010, p95 0.027, worst 0.121 at h 260.8 [M4]. |

**Code checked.**

- The companion's self-test passes at N = 1,000 and N = 2,000.
- `maxChroma()` assumed the in-gamut chroma interval is contiguous. That fails at the hue of pure blue (first exit 0.265 against true 0.313 at L 0.452). It was documented rather than changed: fixing it would alter every blue theme and invalidate [M1] to [M3]. No other hue showed a gap above 0.001.
- The §5 usage snippet leaked a blob URL on every theme change; it now revokes the old one. It was smoke-tested in node with DOM stubs.
- No other bugs were found in the exports, schema, validator, tiling, Poisson sampling or snippets.

## Gaps

- **Catalogue-level variety is not managed.** The brief asks that "a long series never looks repetitive". The report measures name collisions but has no theme-to-theme distance check. Verification found colour twins for 489 of 1,000 random seeds, but full-look twins (same material, pattern and display face too) for only 4 [M4]. A published-theme registry or low-discrepancy hue stepping should be specified (Implication 11).
- **Real-device rendering.** Safari/iOS and the Claude mobile and desktop apps are untested (Open question 2). Cross-engine hex determinism is also unmeasured.
- **Tritan simulation** is absent. Only protan and deutan are simulated; DaltonLens recommends Brettel 1997 for tritan [S22].
- **UI icon grammar.** Icon generation covers identicons, rosettes and piece glyphs, but not a procedural or parametric system for UI icons (undo, hint, settings) drawn in the theme's stroke family.
- **Trademark checks.** Trax, Black Path Game, tartans and brand checks were not searched in any trademark register.
- **Font delivery.** The cost of Google Fonts inside the sandbox, and the renaming workflow for RFN fonts, are described but not measured.
