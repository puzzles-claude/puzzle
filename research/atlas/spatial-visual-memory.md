# Atlas: Spatial, Visual-Perception, Observation and Memory Mechanics

_Scope: a catalogue of 65 mechanics in ten families: dissection and assembly, rotation and mirroring, folding, projection and isometric views, observation and visual search, colour perception, pattern and symmetry, memory, lines and flow, and illusions and picture reveals. Each entry has an artifact-fit score, a content pipeline, remix hooks and IP risk. A procedural-visuals toolkit and two measured generator experiments are included, and the logic-math atlas is cross-referenced where genres overlap · Researched 2026-12-10_

---

## TL;DR

- **Visual puzzles fit the artifact sandbox well, with one consequence: almost all art has to be procedural vector art.** Images must be `data:`, `blob:` or the artifact's own files. A file with "several hundred" different `data:` URIs blocks review for sharing outside the organization [S1] (H). Build scenes as inline SVG from a JSON scene graph, not as hundreds of embedded bitmaps. The scene graph then also gives exact ground truth for spot-the-difference, hidden-object, counting and recall questions.
- **3D needs a decision.** On cdnjs, three.js `0.160.0` still ships a UMD `three.min.js`, which prints a deprecation warning. `0.160.1` is the last version with a UMD file; from `0.161.0` on, cdnjs lists only module files, and the current `0.187.0` ships only ES-module files [S61] (H). The platform asks for "a UMD build pinned to an exact version at least two weeks old" [S1][S79] (H). For cube and voxel puzzles (mental rotation, projections, cube counting, nets), roll an orthographic voxel projection in SVG instead (about 100 lines, no library) (M, engineering judgement).
- **Two experiments show why generators must verify.** Details are in [S70].
  - **Isometric cube counting:** only **27.7%** of random 3×3 stacks with heights 0–2 have a cube count that one isometric view determines (19,683 stacks, 10,788 distinct views). With heights 0–3 it falls to **13.0%** (262,144 stacks, 85,752 views) (H, measured).
  - **Mental rotation:** random four-arm, 10-cube objects with arms of at least 2 cubes give only **12** distinct shapes up to rotation and mirroring. Five arms (arms of at least 1 cube) give 958 shapes, and **18 of them (1.9%) are achiral**. For an achiral shape the "mirror" answer is actually "same" (H, measured; re-confirmed by exhaustive enumeration in verification [S80]).
- **Perception research gives difficulty knobs, not just trivia.**
  - **Mental rotation:** reaction time rises linearly with angle, from about 1 s at 0° to 4–6 s at 180°, a rate of about 60° per second [S11] (H).
  - **Change blindness:** with an 80 ms blank between images, a change to a *marginal-interest* item took an average of 17.1 alternations (10.9 s) to find; a central-interest change took 7.3 (4.7 s). Without blanks it took 1.4 alternations (0.9 s) [S17] (H) (corrected in verification: the 17.1 figure is for marginal-interest changes only).
  - **Visual working memory:** it holds about four objects [S25] (H).
  - **Spatial span:** healthy adults average a Corsi span of 6.2 blocks (SD 1.3) [S27] (M, secondary report).
  - **Subitizing:** people grasp up to about four items at a glance [S24] (H).
- **Safety rules bind several visual mechanics.**
  - **Flashing:** WCAG 2.3.1 allows at most three general or red flashes per second, unless the combined flashing area is at most 0.006 sr, 25% of any 10° field [S49] (H). W3C's Understanding text says the 341×256 px block *is* the 10° field, yet also says the flashing-area limit "becomes 341 x 256 CSS pixels". The safe reading is 25% of that block, about 21,800 CSS px² (for example 170×128) (corrected in verification: the 341×256 figure is the whole 10° field). The classic 240 ms image / 80 ms blank flicker loop [S17] runs about 3.1 cycles per second. Flicker modes therefore need low-contrast blanks, a slower cycle or a smaller area, and they must be opt-in.
  - **Colour vision:** about 1 in 12 men has a colour vision deficiency [S50] (H). Colour games need a symbol or luminance mode.
- **Names and trade dress to avoid** (verified at the level shown):
  - "Memory" for a pairs game: German mark DE 964625 MEMORY is registered to Ravensburger for class 28 until 31 Jan 2035, as a mark with acquired distinctiveness [S32] (H). In Benelux summary proceedings in 2017, the Amsterdam Court of Appeal treated Benelux mark 0038328 as valid. It held that even descriptive mentions such as "just like in Memory" infringed. The respondent did not defend the appeal [S76] (H). The EU mark was cancelled as descriptive, a cancellation upheld in 2011 [S33] (M, secondary report only; the EU judgment was not read).
  - Simon (Hasbro) [S34] (M: Hasbro makes it; the trademark record itself was not checked).
  - Where's Wally/Waldo, and its striped-shirt look [S22] (H history; trademark ownership M, snippet).
  - Shadowmatic (Triada Studio Games, 2015 Apple Design Award) [S63] (M).
  - Monument Valley's look [S64] (snippet).
  - Pipe Mania/Pipe Dream [S66] (H).
  - Sokoban (Falcon) [S67] (M, snippet).
  - Rush Hour (ThinkFun ®) [S68] (snippet).
  - App brands I Love Hue (Zut Games) and Blendoku (Lonely Few) [S42] (snippet).
- **Test items are not content.** Raven's Progressive Matrices is a commercial test now under Pearson [S35] (H). The ETS paper-folding test is copyrighted and licensed for research use only [S16] (M, snippet). Kitaoka's illusion images restrict commercial use and modification [S51] (H). Ishihara plates are a medical test [S69]. Generate our own items and never claim diagnosis or "brain training". The FTC's 2016 settlement with Lumosity was $2M (from a $50M suspended judgment) over brain-training claims [S29][S78] (M, secondary).
- **Open datasets are mostly unusable for shipping, but their recipes are excellent.**
  - RAVEN: code GPL-3.0 [S36]. PGM: data for "non-commercial research only" [S37] (H).
  - Copy the recipes instead: RAVEN's 4 rule types × 8 instantiations × 7 layouts [S36], and I-RAVEN's fix for answer sets that can be solved without the matrix [S38] (H).
- **Permissive art sources exist for hidden-object, pairs and recall games:**
  - Quick, Draw! dataset: 50M doodles in 345 categories, CC BY 4.0, moderated but may still contain inappropriate items [S52]
  - Kenney: CC0 [S59]
  - Fluent Emoji: MIT [S56]
  - Lucide: ISC, with 115 Feather-derived icons under MIT [S57] (corrected in verification)
  - Twemoji graphics: CC BY 4.0 [S53]
  - game-icons.net: CC BY 3.0 [S58]
  - OpenMoji: CC BY-SA 4.0, share-alike [S54]
  - Noto Emoji: OFL/Apache 2.0 [S55]
  - All licences (H).
- **Core generation techniques:** seeded PRNG; Bridson Poisson-disk sampling, O(N) [S46]; scene-graph edits; rasterize-to-verify on an offscreen canvas; canonical forms under symmetry groups (D4 for grid shapes, 24 rotations for cubes); OKLab interpolation [S44] with CIEDE2000 for colour difficulty [S45]; Wilson's algorithm for unbiased mazes [S48]; WFC, MIT [S47]; exact-cover packing via DLX [S2].
- **Top picks**, in ranked order (the full ranked 15 is at the end of Findings):
  1. procedural spot-the-difference
  2. fold-and-punch with a snowflake designer
  3. hue ordering
  4. pairs with a perfect-memory par
  5. cube nets with printable dice
  6. polyomino packing with user-drawn regions
  7. mental rotation
  8. shape-masked mazes
  9. matrix reasoning from our own grammar
  10. hidden objects in Poisson-placed SVG scenes

---

## Findings

### How to read an entry

Format: **Generic name** (names to avoid) · **Rule** · **Fun** · **Fit** 1–5 · **Boost** (platform capability) · **Content** (generation method) · **Sources/licences** · **Levers** (difficulty) · **Remix** (what a "Make your own" user changes) · **IP** risk · **Refs**.

**Fit scale** (adapted from the logic-math atlas [S2]):
- 5: plays well at 360 px with 44 px targets, is single-file and can be fully procedural.
- 4: needs precise drag, rotate or 3D input, or more UI.
- 3: needs large boards, curated art or many small targets.
- 2: content-hungry or awkward on touch.

**Generation shorthand used below:**

- **SEED:** a seeded PRNG (inline mulberry32 or `seedrandom` MIT [S60]) keyed by date or `#hash`. The same seed gives the same puzzle, so daily puzzles and races need no server.
- **SG-EDIT:** the scene is a JSON scene graph (`{type, x, y, scale, rot, fill, tags}`) rendered to SVG. A puzzle is a set of edits or queries on the graph, so the answer is exact data, not image analysis.
- **RASTER-CHECK:** render to a small offscreen canvas, typically 64–256 px, and count pixels. Uses: visible fraction of a target after occlusion, intersection-over-union (IoU) of a silhouette, edit salience, and "is any other object identical at this scale?".
- **CANON:** canonical form under a symmetry group, taken as the lexicographically smallest key over all transforms. Use D4 (8 transforms) for grid shapes and the 24 proper cube rotations (×2 with mirrors) for voxels. Needed for dedupe, mirror checks and accepting any correct orientation.
- **SIM-VERIFY:** simulate the physical operation (fold, roll, project, cut) exactly on an integer lattice. Make distractors by perturbing one step, then simulate each distractor to prove it is wrong.
- **DLX:** exact cover with Knuth's Algorithm X, documented in the logic-math atlas [S2]. Run it in a Web Worker, which the sandbox allows [S1].

### Platform realities for visual games

1. **Theme-safe colour.** SVG accepts `var(--x)` in fill and stroke. Canvas needs resolved colours from `getComputedStyle` [S1] (H). Puzzles whose *answer* is a colour (hue ordering, odd shade, colour match) need fixed colours that ignore the theme, set on a neutral swatch background that works in light and dark.
2. **Touch geometry.** At 360 px, 44 px targets allow about 7 per row. Scenes for observation games (spot-the-difference, hidden object) can stay detailed if the **hit area** rather than the art is padded to ≥44 px, and if pinch-zoom is offered by changing the SVG `viewBox` (M, design inference).
3. **Own photos are possible locally.** File inputs work in the sandbox [S1] (H). A picked photo becomes a `blob:` URL for jigsaw, sliding or colour-by-number puzzles and never leaves the browser. With `sample({images:true})`, the photo can also be sent to the viewer's Claude for theming [S1].
4. **Gallery viewers get no capabilities.** Templates must work with zero capabilities and light up `db`, `room`, `tts` and `sample` only where available [S1] (H).
5. **Motion and flashing.** Respect `prefers-reduced-motion` and the flash thresholds [S49]. For anomalous-motion illusions, Kitaoka's own terms require a warning such as "These images might make observers feel sick" [S51] (H).
6. **Emoji glyphs differ by operating system.** This is an inference (M): system emoji are fine for pairs and odd-one-out, but spot-the-difference and hidden-object need identical art on every device. Ship vector art from a licensed set (table below) or our own paths.

### Procedural-visuals toolkit

| Technique | Use in this atlas | Source / licence |
|---|---|---|
| Poisson-disk sampling (Bridson): dart-throwing near existing samples, guaranteed O(N) in any dimension | Clutter placement for hidden object, Kim's game and crowd search. No overlaps, natural spacing | [S46] |
| OKLab / OKLCH colour space: "perceived lightness, chroma and hue". Part of CSS Color Levels 4 and 5. Reference code is public domain or MIT | Gradients for hue ordering. Palette generation with constant lightness. CSS `oklch()` works directly in SVG | [S44] (H) |
| CIEDE2000 ΔE: Sharma's implementation notes and test data (there is a known discontinuity) | Difficulty for recolour edits, odd-shade and hue tiles. Unit-test our JS port against Sharma's data | [S45] (H) |
| Polygon boolean operations: `polygon-clipping` 0.15.7 (MIT), `clipper2-js` (Boost licence) | Tangram and dissection silhouettes (union), folding (reflect and union), fold-and-cut faces | [S60] (H) |
| Wave Function Collapse (Gumin, MIT): outputs contain only N×N patterns found in the input | Tile backgrounds, symmetric motifs, "rooms" for hidden-object scenes | [S47] (H) |
| Wilson's algorithm (uniform spanning tree, unbiased). Aldous-Broder is also uniform but slower | Mazes with no texture bias. Swap in other algorithms for style | [S48] (H) |
| Exact cover (DLX) | Polyomino and dissection packing, solution counting | [S2] |
| Canonical forms (D4, the 24 cube rotations) | Mirror and rotation checks, dedupe, accepting any valid orientation | [S8] (symmetry classes) |
| Rasterize-to-verify (offscreen canvas) | Visibility, IoU, salience, accepting any valid tangram solution by area | engineering judgement (M) |
| Hand-drawn look: `roughjs` 4.6.6 (MIT). Noise: `simplex-noise` 4.0.3 (MIT). Delaunay/Voronoi: `d3-delaunay` 6.0.6 (ISC). Triangulation: `earcut` (ISC). Colour maths: `culori` 4.0.2 (MIT). Physics: `matter-js` 0.20.0 (MIT). GIF export: `gifenc` (MIT) | Style variety without assets. Voronoi cracks for jigsaw-like cuts. Shareable GIF replays via the downloads capability | [S60] (H) |
| three.js (MIT): UMD only up to 0.160.1 on cdnjs. From 0.161.0 on, cdnjs lists only module files | 3D shadow puzzles if really needed | [S61] (H) |

**Art and data sources:**

| Source | Licence | Notes for @puzzle |
|---|---|---|
| Quick, Draw! dataset [S52] | CC BY 4.0 | 50M drawings in 345 categories. The simplified files are scaled into 256×256 and simplified with RDP at ε = 2.0. Raw data keeps stroke timing, useful for "guess as it's drawn". Moderated, but "may still contain inappropriate content", so hand-curate. Credit Google. |
| Kenney game assets [S59] | CC0 | Free for commercial use. Ship as the artifact's own files. |
| Fluent UI Emoji [S56] | MIT | Consistent vector emoji across devices. |
| Lucide icons [S57] | ISC; 115 Feather-derived icons (e.g. `x`, `check`, `search`) also under MIT, © Cole Bemis (corrected in verification) | Line icons for lists, odd-one-out and pairs. Keep both notices in the credits panel. |
| Twemoji graphics [S53] | CC BY 4.0 (code MIT) | Attribution required. |
| game-icons.net [S58] | CC BY 3.0 | Credit each author, e.g. "Icons made by {author}. Available on https://game-icons.net". |
| OpenMoji [S54] | CC BY-SA 4.0 (code LGPL-3.0) | Share-alike can spread to remixes. Avoid in templates unless intended. |
| Noto Emoji [S55] | Fonts OFL 1.1; tools and most images Apache 2.0 | Flags are handled separately. |
| Ganis & Kievit mental-rotation stimuli [S13] | Article CC BY 4.0. The figshare record's licence field is empty | 384 JPGs, a 30 MB zip. Generate our own instead. |
| Dudeney, *Amusements in Mathematics* and *The Canterbury Puzzles* [S9] | Public domain in the USA | Classic dissection and spatial problems to adapt, with credit. |
| PGM matrices [S37] / RAVEN [S36] | Non-commercial research only / GPL-3.0 code | Do not ship. Copy the published *recipes* only. |

### A. Dissection, packing and picture assembly

**A1. Seven-piece square dissection** ("tangram" is a generic 19th-century word: first known use 1848, Thomas Hill [S4]. Avoid app brand names.)
- **Rule:** Place all seven pieces without overlap to fill a silhouette. The pieces are 2 large, 1 medium and 2 small right triangles, a square and a parallelogram.
- **Fun:** The outline hides the internal edges, so the solve is a gestalt "aha". The parallelogram is the only piece that must be flipped to make its mirror image [S4].
- **Fit:** 4/5. Drag, tap to rotate in 45° steps, and a flip button. Put the board above a piece tray. Snap to the tangram lattice.
- **Boost:**
  - db: shared user-made figures
  - sample: names a user's figure, or proposes themed silhouette lists for the page to build
  - downloads: print sheets
- **Content:** Procedural "build then hide":
  1. Place pieces edge-to-edge on the lattice.
  2. Union them with polygon clipping.
  3. Reject overlaps (union area ≠ 1) and dull convex blobs.
  4. Store one solution.
- **Accept any solution:** compare areas (symmetric difference < ε), not piece positions.
- **Exact arithmetic:** keep coordinates exact as a + b√2 with integer a and b.
- **Sources/licences:** Over 6,500 problems are known from 19th-century texts alone [S4]. Dudeney's books are public domain in the US [S9]. Loyd's 1903 *Eighth Book of Tan* is a known hoax as history [S4].
- **Levers:**
  - convex vs concave targets (only 13 convex configurations exist [S5])
  - number of hidden internal edges
  - outline hints
  - timer
- **Remix:** the user's own figures, a gallery of named shapes, piece skins.
- **IP:** Low.
- **Refs:** [S4][S5][S9][S60]

**A2. Classical multi-piece dissections** (Ostomachion/"loculus of Archimedes", egg and heart dissections)
- **Rule:** As A1, with other piece sets.
- **Fact:** The Ostomachion has 14 pieces. Chung, Diaconis, Holmes and Graham counted 17,152 arrangements in a square, confirmed by Cutler's computer search. The count is disputed because surviving images show a rectangle [S6] (H).
- **Fun:** Collecting distinct solutions.
- **Fit:** 3/5. 14 small pieces are fiddly on phones.
- **Boost:** db stores a personal or shared "solutions found" album.
- **Content:** Hand-made piece sets as polygon JSON. Solutions are counted by exact cover over a discretised placement set (DLX).
- **Levers:** piece set, target outline, "find N different solutions".
- **Remix:** "invent your own dissection", where the user cuts a square into k pieces.
- **IP:** Low.
- **Refs:** [S6][S2]

**A3. Polyomino packing** ("pentomino" was coined by Golomb, 1953 [S7]. Avoid product names that use polyominoes, such as Blokus [S8] or boxed packing games.)
- **Rule:** Tile a region with a given set of polyominoes.
- **Facts:**
  - There are 12 free, 18 one-sided and 63 fixed pentominoes.
  - A 6×10 rectangle has **2,339** solutions, 5×12 has 1,010, 4×15 has 368 and 3×20 has 2.
  - The 8×8 board with a central 2×2 hole, which Dana Scott solved by computer in 1958, has 65 solutions [S7] (corrected in verification: Scott solved this board but did not originate it).
  - Our own exact-cover run reproduced all of these counts, and the 63 fixed pentominoes [S80] (H).
  - Tiling regions with polyomino sets is NP-complete in general [S8] (H).
- **Fun:** The "last piece won't fit" tension and many routes to a solution.
- **Fit:** 4/5. Drag, rotate and flip. A 6×10 board gives about 34 px cells at 360 px, so phones get 4–6-piece sub-puzzles.
- **Boost:** db for user boards. downloads for print-and-cut sets.
- **Content:** Procedural.
  1. Make a random region by tiling a random blob, so a solution is guaranteed.
  2. Count solutions with DLX in a Worker.
  3. Grade difficulty: fewer solutions means harder.
- **Levers:** piece count, region shape, one-sided mode (no flipping), pre-placed pieces, solution count.
- **Remix:** The user paints a target region (initials, a heart) and a live "solvable?" meter checks it. This is the core of the template.
- **IP:** Low.
- **Refs:** [S2][S7][S8]

**A4. Cut into congruent pieces** (Dudeney-style divisions [S9])
- **Rule:** Split a grid shape into k identical pieces. Rotations and reflections are allowed.
- **Fun:** Seeing the symmetry that makes the cut work.
- **Fit:** 4/5. Use cell painting (colour each cell by piece) rather than drawing edges.
- **Content:** Procedural.
  1. Choose a random free polyomino (Redelmeier enumeration [S8]).
  2. Assemble k copies with random symmetry transforms.
  3. Verify connectivity.
  4. Check uniqueness by DLX over all placements of every free n-omino of that size. This is feasible for n ≤ 8 (M, engineering estimate).
- **Levers:** k, piece size, symmetry type, holes.
- **Remix:** The user's shape, or "split this cake fairly for 4".
- **IP:** Low.
- **Refs:** [S8][S9]

**A5. Procedural picture jigsaw**
- **Rule:** Assemble cut pieces into the picture.
- **Fun:** Edge-first ritual. Steady progress.
- **Fit:** 3/5. Use ≤24 pieces on phones. Rotation is optional.
- **Boost:**
  - room: co-op
  - assets: the owner's photo shared with the team. Outsiders "may be refused" assets [S1].
- **Content:** Procedural cuts: a seeded grid with Bézier tab/blank edges, or Voronoi cells from `d3-delaunay` for "shard" puzzles [S60]. The image is procedural SVG art or a local photo picked with a file input [S1].
- **Levers:** piece count, rotation, edge-only hints, image busyness.
- **Remix:** photo, piece count, cut style.
- **IP:** Low.
- **Refs:** [S1][S60]

**A6. Sliding tiles (15-puzzle family)** (the 15 puzzle is commonly credited to Sam Loyd, but he did not invent it [S10])
- **Rule:** Slide tiles into the gap to restore the order or picture.
- **Fact:** A position is solvable iff a parity condition holds. Johnson (1879) proved odd permutations unreachable, and Story (1879) proved even ones reachable [S10] (H). Tatham ships Fifteen and Sixteen (row shifting) under MIT [S3].
- **Fun:** Planning loops. Visible order emerging.
- **Fit:** 5/5 at 3×3–4×4.
- **Boost:** db for best moves. room for same-seed races.
- **Content:**
  - Procedural: scramble by random legal moves, or use a random permutation with a parity check.
  - Par for 3×3 and 4×4: IDA* with the Manhattan distance heuristic (M, standard technique).
- **Levers:** size, picture vs numbers, row-shift variant, timer.
- **Remix:** own photo (file input), letters that spell a message.
- **IP:** Low.
- **Refs:** [S3][S10]

**A7. Tile-rotation restore** (Tatham's Twiddle rotates groups of tiles [S3])
- **Rule:** Rotate tiles in place (easy) or rotate 2×2 blocks that move tiles (hard) until the image is whole.
- **Fun:** Quick satisfaction (easy mode). Permutation planning (block mode).
- **Fit:** 5/5.
- **Content:** Scramble by random inverse moves. Count block-rotation par with BFS on small boards.
- **Levers:** block size, whether orientation must also match.
- **Remix:** image, grid size.
- **IP:** Low.
- **Refs:** [S3]

### B. Rotation, mirroring and mental transformation

**B1. 3D mental rotation: same or mirror?** (Shepard–Metzler paradigm)
- **Rule:** Two views of a cube-arm object are shown. Decide whether one is the other rotated, or its mirror image.
- **Facts:**
  - **Original study:** eight adults, each shown 1,600 pairs. Reaction time is "a strikingly linear function" of angle, from about 1 s at 0° to 4–6 s at 180°, about **60°/s**. Rotation in depth and in the picture plane gave similar slopes [S11] (H).
  - **Vandenberg & Kuse's MRT (1978):** 20 items [S12].
  - **Ganis & Kievit:**
    - 48 objects and 384 stimuli at 0/50/100/150°.
    - Validated on N=54.
    - "Different" stimuli are pseudo-mirrors, made "often by flipping one of the end arms", which keeps the cube count identical [S13] (H).
- **Measured** [S70]:
  - Random four-arm, 10-cube objects with arms of ≥2 cubes give only **12** distinct shapes up to rotation and mirror, so players see repeats quickly.
  - Allowing 1-cube arms gives 168 shapes, one of them achiral.
  - Five arms (arms ≥1 cube) give 958, of which **18 are achiral**.
  - Verification re-ran these by exhaustive enumeration rather than random sampling and got the same counts [S80].
  - Rule: reject achiral shapes, using a CANON check against all 24 rotations of the mirror.
- **Fun:** The click of alignment. A personal "your degrees per second" curve.
- **Fit:** 5/5. Two SVG panels stacked, with big Same and Mirror buttons.
- **Boost:** db for a personal speed curve and streaks. sample for an "explain how to see it" coach.
- **Content:** Procedural.
  1. Generate a random self-avoiding arm chain.
  2. Apply CANON.
  3. Rotate the copy by a quaternion.
  4. Render orthographically with painter's-order cube faces in SVG.
- **Levers:**
  - angle (0–180°) and axis (picture plane vs depth)
  - cube count and arm count
  - distractor type: true mirror vs flipped arm
  - timer, shading and perspective cues
- **Remix:** block colours, "molecule" or "robot arm" skins, difficulty ramp.
- **IP:** Low. Generate our own stimuli. Do not market it as a spatial-IQ measure. Sex-difference findings depend on stimuli and are contested [S12].
- **Refs:** [S11][S12][S13][S70]

**B2. 2D rotate-or-mirror match**
- **Rule:** Pick which option is the target rotated (not mirrored).
- **Fun:** Fast, arcade-like discrimination.
- **Fit:** 5/5.
- **Content:** Procedural.
  1. Make a random asymmetric polyomino, glyph or icon.
  2. Reject shapes with any mirror symmetry (CANON under D4).
  3. Make distractors from mirrors at other angles.
- **Levers:** piece size, angle step (90° down to 15°), number of options, timer.
- **Remix:** letters, emoji, logos the user owns.
- **IP:** Low.
- **Refs:** [S8]

**B3. Beam and mirrors** (avoid boxed-game brand names. Tatham's Black Box is a related beam-deduction game [S3])
- **Rule:** Rotate or place 45° mirrors so a beam from the source hits every target. Optional parts: splitters, colour filters, blockers.
- **Fun:** Tracing light. A satisfying lit-up finish.
- **Fit:** 5/5. Tap to rotate.
- **Boost:** room co-op. sample hints.
- **Content:** Procedural.
  1. Draw a random beam path with turns.
  2. Put mirrors at the turns.
  3. Add decoy mirror cells.
  4. Check uniqueness and par by BFS over mirror states. For ≤8 mirrors that is at most 3⁸ = 6,561 states.
- **Levers:** mirror count, splitters, fixed mirrors, filters (pair colour with a symbol).
- **Remix:** theme (sunlight to plants, lasers in a vault), level editor with a live solver.
- **IP:** Low–Med. The mechanic is generic, but avoid branded names and looks.
- **Refs:** [S3]

**B4. Cube nets and dice views**
- **Rule:** Either decide which nets fold into a cube, or, given a net with symbols, pick the cube view that is possible.
- **Fact:** A cube has 11 distinct nets. So does the octahedron [S14] (H).
- **Fun:** Holding the fold in your head.
- **Fit:** 5/5.
- **Boost:** downloads: a printable net of the user's own cube. sample themes the faces.
- **Content:** SIM-VERIFY.
  1. Fold the net by BFS, tracking face adjacency and symbol orientation.
  2. Make a view from a random corner.
  3. Make distractors: swap opposite and adjacent faces, or rotate one symbol 90°.
  4. Prove each distractor impossible against all 24 orientations.
- **Levers:** asymmetric symbols (arrows force orientation tracking), net type, option count, other polyhedra.
- **Remix:** faces become family photos, initials or vocabulary. Print, cut, fold, gift.
- **IP:** Low.
- **Refs:** [S14]

**B5. Rolling cube** (Tatham's Cube: "Pick up all the blue squares by rolling the cube over them" [S3]. Avoid branded rolling-block names.)
- **Rule:** Roll a cube across a grid. Its bottom face picks up or drops paint. Collect all marks, or end with a target face pattern.
- **Fun:** Tracking orientation without seeing the bottom.
- **Fit:** 5/5. Swipe or arrow buttons.
- **Content:** Procedural. BFS over (position × 24 orientations × collected bitset) gives an optimal par.
- **Levers:** grid size, targets, walls, "end with face X up".
- **Remix:** die skins, map themes.
- **IP:** Low.
- **Refs:** [S3]

### C. Folding and cutting

**C1. Fold and punch (paper-folding prediction)** (the ETS Paper Folding Test is copyrighted and its kit is licensed for research use only [S16] (M, snippet). Use the idea, never the items.)
- **Rule:** A square is folded 1–4 times and punched. Pick, or draw, the hole pattern after unfolding.
- **Fun:** A mental unfolding "aha". Satisfying symmetric results.
- **Fit:** 5/5. The animation is SVG transforms. Answers are 4–6 option tiles or tap-to-place holes on a lattice.
- **Boost:** downloads: print a "snowflake" to cut. room: race.
- **Content:** SIM-VERIFY on a lattice. Each fold is a reflection across a lattice line (horizontal, vertical or diagonal). A punch at point p maps to its images through every folded layer, computed exactly. Distractors:
  - drop one reflection
  - reflect across the wrong axis
  - shift one hole
  - use an asymmetric hole shape mirrored the wrong way
- **Levers:** number of folds, diagonal folds, asymmetric hole shapes, timer, "draw the answer" mode.
- **Remix:** Snowflake/kirigami designer. The user cuts a folded wedge and sees the unfolded pattern, a seasonal hit to print.
- **IP:** Low.
- **Refs:** [S16]

**C2. Fold and cut**
- **Rule:**
  - Forward: given folds and one straight cut, predict the resulting piece or pieces.
  - Reverse: choose fold lines so that one cut yields a target star, letter or heart.
- **Fact:** Demaine, Demaine and Lubiw solved the fold-and-cut problem with the straight skeleton, and Bern, Demaine, Eppstein and Hayes with disk packing. *Every* straight-line cut pattern can be made by folding flat and one complete straight cut [S15] (H). Single polygons, nested ones and even isolated segments are all achievable.
- **Fun:** Magic-trick payoff. The page notes the trick's history before Houdini [S15].
- **Fit:** 4/5.
- **Content:** SIM. Reflect the cut segment back through the folds, then compute faces with polygon clipping [S60]. The reverse mode is limited to 1–3 symmetric folds, which can be checked by simulation.
- **Levers:** folds, cut angle, multi-piece outcomes.
- **Remix:** "cut out your initial" challenges.
- **IP:** Low.
- **Refs:** [S15][S60]

**C3. Crease-pattern flat-fold (mountain/valley assignment)**
- **Rule:** Label each crease as mountain or valley so that the paper folds flat.
- **Facts:**
  - Maekawa's theorem: at any vertex, the numbers of mountain and valley folds differ by two.
  - Kawasaki's theorem: alternate angles around a vertex each sum to 180°.
  - Assigning mountains and valleys for global flat-foldability is NP-complete (Bern & Hayes, 1996) [S73] (H). Their original proof had a flaw, which Akitaya et al. corrected in "Box pleating is hard" (2016) [S73] (M, secondary; the 2016 paper was not read).
- **Fun:** Local rules, global payoff: a tiny constraint puzzle with a real origami result.
- **Fit:** 3/5. Precise crease taps. Use ≤12 creases and wide hit lines.
- **Content:** Small hand-made or procedural patterns that satisfy Kawasaki at every vertex. Check Maekawa locally, and verify globally with a brute-force layer-order check for tiny patterns (M, engineering; NP-completeness limits size).
- **Levers:** vertex count, pre-assigned creases.
- **Remix:** limited.
- **IP:** Low.
- **Refs:** [S73]

**C4. Fold to a target outline**
- **Rule:** Reach a target silhouette from a square in ≤k folds chosen from snapped lattice lines.
- **Fun:** Origami-like planning without dexterity.
- **Fit:** 4/5.
- **Content:** Procedural.
  1. Make targets by random fold sequences: reflect the part of the polygon beyond the line, then take the union [S60].
  2. Find par by BFS over fold sequences.
  3. Accept any sequence whose outline matches (RASTER-CHECK IoU).
- **Levers:** k, allowed fold types.
- **Remix:** the user draws a target and BFS checks whether it is reachable.
- **IP:** Low.
- **Refs:** [S60][S73]

### D. Projection, shadows and isometric views

**D1. Three-view matching (orthographic projection)**
- **Rule:** Given front, side and top silhouettes, pick the 3D object, or the reverse. Expert mode: draw the missing view by tapping grid cells.
- **Fun:** Engineering-drawing insight. "Two views can lie."
- **Fit:** 5/5.
- **Content:** Procedural. Random voxel sets in 3³–4³. Compute the views. Make distractors by local mutations that keep two of the three views, which a brute-force projection check finds.
- **Levers:** voxel count, hidden voids, number of views shown, input mode.
- **Remix:** building, cake or robot skins.
- **IP:** Low.
- **Refs:** (method) [S70]

**D2. Cube-stack counting from an isometric view**
- **Rule:** Count the cubes in a supported stack.
- **Measured** [S70]: a single isometric view determines the count for only:
  - 27.7% of random 3×3 stacks with heights 0–2 (19,683 stacks, 10,788 distinct views)
  - 13.0% with heights 0–3 (262,144 stacks, 85,752 views)
  - 72.8% of 2×2 stacks with heights 0–2
- **Consequence:** A naive generator mostly ships ambiguous puzzles. Generate, then enumerate every heightmap with the same view (our `iso.js` does this) and keep only uniquely countable ones. Alternatively ask for the *minimum* or *maximum* count, or show a second view.
- **Fun:** "Did you count the hidden one?"
- **Fit:** 5/5.
- **Modelling assumption behind the numbers:** each face is shaded by its orientation, every cube is outlined, and no floor grid is drawn. A view is then fully described by which face type fills each triangle of the projected grid.
- **Content:** Procedural + exhaustive verifier. A 3×3 footprint with heights 0–3 took about 3.5 min with the original ray-marching `iso.js`. An independent z-buffer version took about 6 s in Node 22 and gave the same counts [S80] (corrected in verification). Still pre-compute a bank for phones, or restrict runtime checks to small cases.
- **Levers:** footprint, max height, number of views, "how many to complete the cuboid?".
- **Remix:** crates, sugar cubes, gift boxes.
- **IP:** Low.
- **Refs:** [S70]

**D3. Build from views or plan (isometric builder)**
- **Rule:** Stack cubes on an isometric grid until the front, side and top views (or a numbered plan) match.
- **Fun:** Constructive, sandbox-like.
- **Fit:** 4/5. Tapping isometric cells is precise. Use large cells and a plan-view input alternative.
- **Content:** Procedural targets. Score against the minimum and maximum cube counts consistent with the views, computed by brute force for ≤4×4 bases (M, engineering).
- **Levers:** base size, view set, min/max goal.
- **Remix:** the user's building and its views → printable worksheet.
- **IP:** Low.
- **Refs:** [S70]

**D4. Shadow rotation** (avoid the name Shadowmatic, Triada Studio, Apple Design Award 2015 [S63], and its art direction)
- **Rule:** Rotate an abstract object under a light until its shadow matches a target silhouette.
- **Fun:** A sudden recognisable shape out of chaos.
- **Fit:** 3/5. Arcball rotation on touch. Needs three.js 0.160.x UMD (0.160.1 is the last on cdnjs) [S61] or a hand-rolled voxel projector.
- **Content:**
  - Targets made by procedure: the shadow at a hidden random orientation, so it is always solvable. Check IoU ≥ 0.9 on a 64×64 canvas.
  - *Recognisable* silhouettes need hand-made objects. This is the commercial game's appeal and the costly part.
- **Levers:** rotation axes (1 → 3), IoU tolerance, object complexity.
- **Remix:** limited unless combined with D5.
- **IP:** Med.
- **Refs:** [S61][S63]

**D5. Three-shadow sculpture ("one object, three letters")**
- **Rule:** A voxel sculpture casts a different letter or shape along each axis. Either rotate it to read the word, or carve it yourself from a block.
- **Fun:** An impossible-seeming object, made personal.
- **Fit:** 4/5.
- **Boost:**
  - sample: suggests three-letter words
  - downloads: exports the three views and an isometric render
- **Content:** Procedural. The maximal solution is the intersection of the three extruded masks. Verify that each projection still equals its mask and reject letter triples that fail (M, algorithmic reasoning, no source).
- **Levers:** grid resolution, font, minimal voxel count (carve as few as possible).
- **Remix:** the user's initials. Strong gift value.
- **IP:** Low.
- **Refs:** [S70] (method)

**D6. Cube cross-sections**
- **Rule:** Predict, or create, the shape where a plane slices a cube.
- **Fact:** Each side of the section lies on a different face of the cube, so a section has at most 6 sides. Triangles through hexagons are possible (geometric reasoning).
- **Fun:** "A hexagon from a cube?"
- **Fit:** 4/5. Drag plane handles on a wireframe.
- **Content:** Procedural. Clip the cube's edges against the plane and order the points into a polygon.
- **Levers:** challenge goals ("make a regular hexagon", "make a pentagon"), other solids.
- **Remix:** classroom worksheets.
- **IP:** Low.
- **Refs:** —

**D7. Impossible-figure spotter**
- **Rule:** Sort line drawings into buildable and impossible, or move one edge to "fix" an impossible figure.
- **Facts:** The Penrose triangle (tribar) cannot exist as a solid in ordinary 3D space [S65]. Reutersvärd drew it in 1934, and the Penroses published it independently in 1958 (M, snippet).
- **Fun:** Your eyes accept what your logic rejects.
- **Fit:** 4/5.
- **Content:** Build possible figures by projecting random voxel objects. Build impossible ones by editing one junction of a possible drawing, so the answer is known by construction.
- **Levers:** figure size, edit subtlety.
- **Remix:** limited.
- **IP:** Low. Draw our own figures and do not reproduce artworks.
- **Refs:** [S65]

**D8. Forced-perspective paths** (rotate the world until a path "connects")
- **Rule:** Rotate an isometric structure so that disconnected walkways line up visually and become walkable.
- **Fun:** Very high wonder.
- **Fit:** 3/5. Needs 3D and art.
- **Content:** Hand-made levels.
- **IP:** **High** for any look that resembles Monument Valley (ustwo, 2014; Escher-like rotating architecture [S64]). Only consider it as an abstract, clearly distinct style.
- **Refs:** [S64]

### E. Observation and visual search

**E1. Spot the difference (procedural SVG)** ("the seven differences" is the classic French name [S19])
- **Rule:** Find the K differences between two images.
- **Fun:** A steady drip of discoveries. Very broad appeal.
- **Fit:** 5/5. On phones, stack the images, or offer a single image with a toggle or slider (but see E2 on flashing).
- **Boost:**
  - db: daily puzzle
  - room: races
  - downloads: printable pairs
  - sample: "make a pirate harbour" becomes an object list that the page composes into a scene
- **Content:** SG-EDIT.
  1. Compose a scene from an object library with Poisson-disk placement [S46].
  2. Pick K edits from the literature's taxonomy: geometric transform, insertion, deletion and colour change [S19]. Extend it with mirror, swap variant, and change count (stripes, windows).
  3. Keep edits apart: their dilated supports must not overlap. This is the Csurka et al. method [S19].
  4. Enforce salience floors: ΔE2000 for recolours [S45], minimum area, displacement and rotation, and visible fraction ≥ 50% via RASTER-CHECK.
- **Difficulty score:** inverse salience + eccentricity + local clutter. SPOID rates difficulty with saliency and perceptual difference [S20] (snippet).
- **Hit testing:** use each edit's bounding boxes in both images, padded to ≥44 px.
- **Levers:** K, salience floors, clutter, timer, colour-only vs shape-only edits.
- **Remix:** theme, art pack, K, palette. Photo mode is limited to user-selected regions with recolour or flip edits, since realistic photo edits need inpainting [S19].
- **IP:** Low.
- **Refs:** [S19][S20][S45][S46]

**E2. What's changing? (flicker and gradual change)**
- **Rule:** Find the one change in a scene that alternates with a blank, or that slowly morphs.
- **Facts:**
  - Rensink et al.: images shown 240 ms with 80 ms grey blanks. Each image appeared twice before switching (A, A, A′, A′), and 10 observers viewed 48 real-world scenes.
  - Changes in marginal-interest items needed 17.1 alternations (10.9 s) on average, and some needed more than 80 alternations (50 s). Central-interest changes needed 7.3 (4.7 s). Without blanks it took 1.4 alternations (0.9 s) [S17] (H).
  - Mudsplash and gradual-change variants exist [S18].
- **Fun:** "How did I miss that?" A big reveal moment.
- **Fit:** 4/5, because of safety. The flicker loop is about 3.1 cycles per second, above WCAG's three-flash limit when the area is large and the contrast high [S49]. "Large" means more than 25% of a 10° field. Treat about 21,800 CSS px² (25% of the 341×256 block) as the safe ceiling (corrected in verification). Default to gradual morphing (no flashes). Offer flicker only opt-in, with a luminance-matched mid-grey blank, a ≥400 ms cycle and a reduced-motion fallback.
- **Content:** SG-EDIT with one edit. Tag objects as "central" or "marginal" interest to control difficulty [S17].
- **Levers:** edit type, central vs marginal, morph duration.
- **Remix:** scenes, art packs.
- **IP:** Low.
- **Refs:** [S17][S18][S49]

**E3. Hidden objects in procedural SVG scenes** (avoid "Where's Wally/Waldo" and any red-and-white striped searcher [S22]. Avoid "I Spy" as a title; its brand status is not verified here.)
- **Rule:** Find the listed items in a cluttered scene. The genre is HOG, with subtypes such as FrOG, where you find fragments of an object [S21].
- **Fun:** A calm, scanning flow. Collection.
- **Fit:** 4/5. Small items on 360 px need viewBox zoom and pan, and 44 px hit radii.
- **Boost:**
  - sample: theme to item list
  - tts: reads the list aloud to pre-readers. Organization or remix copies only [S1].
  - db: daily scene
- **Content:** Procedural.
  1. Lay out regions (WFC or hand-made backdrops) [S47].
  2. Fill clutter with Poisson-disk placement [S46].
  3. Jitter scale and rotation, and layer items for partial occlusion.
  4. Camouflage targets by picking low-ΔE colours near the local background.
  5. RASTER-CHECK that each target is ≥30–60% visible and unique in its class, unless the task is "find all 5".
- **Art sources:** Quick, Draw! strokes (CC BY 4.0, curate) [S52], Kenney (CC0) [S59], Fluent Emoji (MIT) [S56], Lucide (ISC) [S57].
- **Levers:** density, target size, occlusion, camouflage ΔE, word list vs silhouette list, timer.
- **Remix:** theme packs, the user's own item list, kids mode.
- **IP:** Low–Med (generic genre; branded characters are the risk).
- **Refs:** [S21][S22][S46][S47][S52]

**E4. Odd one out (visual search grid)**
- **Rule:** Tap the single item that differs.
- **Facts:** In *feature* search the target pops out. In *conjunction* search it shares each feature with some distractors, and reaction time rises with set size [S23] (H). This gives a research-grounded difficulty ladder.
- **Fun:** Instant, arcade-fast.
- **Fit:** 5/5.
- **Content:** Procedural. Rules for the grid: one feature differs (easy), two-feature conjunctions (hard), and shrinking differences in colour ΔE, angle and size.
- **Levers:** set size, feature vs conjunction, difference size, timer.
- **Remix:** emoji, icons, letters, team logos.
- **IP:** Low. Provide shape and orientation modes, since about 1 man in 12 has a colour vision deficiency [S50].
- **Refs:** [S23][S50]

**E5. Crowd search for a described target**
- **Rule:** Find the one figure who matches a description, such as "hat, umbrella, green scarf".
- **Fun:** Detective feel.
- **Fit:** 4/5.
- **Boost:** sample writes the clue text. tts reads it.
- **Content:** Procedural.
  1. Build a character composer: parts × colours.
  2. Give distractors one or two of the target's features (conjunction design [S23]).
  3. Use constraint checks to guarantee exactly one match.
- **Levers:** crowd size, number of shared features, clue as text vs picture.
- **Remix:** mascots, team members as parts.
- **IP:** Med if the art drifts toward a famous searcher look [S22]. Low otherwise.
- **Refs:** [S22][S23]

**E6. Visual counting**
- **Rule:** One of three tasks:
  - A flash count: N dots shown for 300–700 ms, then estimate N.
  - Count every triangle or square in a line figure.
  - Count one class of item in a scene.
- **Facts:** Subitizing covers about ≤4 items. Beyond that each extra item costs 250–350 ms, versus 40–100 ms within range [S24] (H).
- **Fun:** Surprise at how wrong a quick estimate is. Pride in a careful count.
- **Fit:** 5/5.
- **Content:** Procedural with exact verifiers. Triangle counts come from enumerating vertex triples whose sides lie on drawn segments. Scene counts come from the scene graph.
- **Levers:** N, exposure time, grouping (dice-like patterns are easier [S24]), overlap.
- **Remix:** themes, classroom counting.
- **IP:** Low.
- **Refs:** [S24]

**E7. Silhouette and fit matching**
- **Rule:** Pick which piece fills the hole, or which shadow belongs to an object.
- **Fun:** Quick spatial judgement.
- **Fit:** 5/5.
- **Content:** Procedural. Cut a piece from a shape. Distractors move one cell or are mirrored, and CANON proves them wrong.
- **Levers:** option count, near-miss subtlety, rotation allowed.
- **Remix:** icons, letters.
- **IP:** Low.
- **Refs:** [S8]

**E8. Dot-camouflage numerals** (pseudo-isochromatic *style*. Never present it as a vision test. The Ishihara test dates from 1917 and its full version has 38 plates [S69] (snippet).)
- **Rule:** Read the number or word hidden in a field of dots.
- **Fun:** A pop-out moment.
- **Fit:** 5/5.
- **Content:** Procedural.
  1. Variable-radius Poisson-disk dots [S46].
  2. A glyph mask rendered on canvas.
  3. Figure and ground colour sets with a controlled ΔE.
- **Accessibility:** Since about 1 in 12 men has a colour vision deficiency [S50], use luminance or texture camouflage by default and hue camouflage only as an option.
- **Levers:** ΔE, dot size spread, glyph weight.
- **Remix:** hidden name or message ("happy birthday, Sam").
- **IP:** Low–Med. Do not copy real plates or make medical claims.
- **Refs:** [S46][S50][S69]

**E9. Stacked-tile pair removal** (solitaire with layered tiles. Avoid traditional mahjong tile art and branded names.)
- **Rule:** Remove matching pairs of free tiles from a layered stack.
- **Fun:** Visual search plus planning.
- **Fit:** 3/5. Small tiles on phones.
- **Content:** Procedural. Fill the layout by reverse play: place pairs only in positions that would be removable, which guarantees one solution (M, standard technique).
- **Levers:** layers, symbol similarity, hints.
- **Remix:** symbol sets (vocabulary, flags).
- **IP:** Med (crowded genre with strong looks).
- **Refs:** —

### F. Colour and perception

**F1. Hue ordering** (avoid app names such as I Love Hue (Zut Games) and Blendoku (Lonely Few, 2013) [S42], and their distinctive looks)
- **Lineage:** The Farnsworth–Munsell 100 Hue test (Farnsworth, 1940s) has 85 caps in four trays. The end caps are fixed anchors, and scoring uses misplacement and how far each cap is off [S40][S41] (H).
- **Rule:** Swap tiles until the colours form a smooth 1D or 2D gradient. Anchor tiles are fixed.
- **Fun:** Calm order out of chaos. A beautiful finished board.
- **Fit:** 5/5. Tap-tap to swap.
- **Boost:**
  - downloads: export the finished palette as CSS or PNG
  - sample: names the palette, or turns "sunset over the sea" into corner colours
  - db: daily board
- **Content:** Procedural.
  1. Pick corner colours in OKLCH.
  2. Interpolate bilinearly in OKLab [S44].
  3. Grade difficulty by the minimum adjacent ΔE (CIEDE2000 [S45]).
  4. Reject boards where any two tiles fall under the "indistinguishable" threshold, so the solution is unique.
- **Levers:** grid size (4×5 → 9×12), anchor density, gamut (pastel, neon, greys), minimum ΔE.
- **Remix:** brand palettes, or a photo's palette by k-means quantization.
- **Accessibility:** a lightness-ramp mode for colour-vision deficiency [S50].
- **IP:** Low–Med. The genre is generic but the app looks are strong.
- **Refs:** [S40][S41][S42][S44][S45][S50]

**F2. Colour-sort tubes (ball or water sort)** (avoid app names and looks)
- **Rule:** Move the top unit(s) between tubes. A unit may go only onto the same colour or into an empty tube. Sort every colour into its own tube.
- **Facts:** Ball and water versions are equivalent in solvability. The puzzles are NP-complete, but every solvable instance has a solution of polynomial length [S43] (H).
- **Fun:** Tidy-up compulsion, with real planning near the end.
- **Fit:** 5/5.
- **Content:** Moves are not freely reversible, so do not scramble by "reverse play". Instead:
  1. Generate random fills.
  2. Verify solvability and par by BFS/A* with state hashing. This is feasible for ≤12 tubes of capacity 4 (M, engineering estimate).
  3. Reject dull ones (a par that is too short).
- **Levers:** colours, capacity, empty tubes, hidden units ("?").
- **Remix:** units become emoji or symbols, which also helps colour-blind players.
- **IP:** Med (saturated ad-driven market). Low with an original framing such as "spice jars" or "bookshelf".
- **Refs:** [S43]

**F3. Colour match and mix**
- **Rule:** Dial sliders (OKLCH, HSL, RGB, or subtractive "paints") to match a target swatch. The score is ΔE2000.
- **Fun:** Hot-and-cold feedback. You learn colour models.
- **Fit:** 5/5.
- **Boost:** db for the daily colour and a shared score distribution (organization only [S1]).
- **Content:** Procedural targets.
- **Levers:** model, number of sliders, preview delay, memory mode (the target disappears).
- **Remix:** brand colours, art-class palettes.
- **IP:** Low.
- **Refs:** [S44][S45]

**F4. Odd shade (adaptive just-noticeable difference)**
- **Rule:** Tap the one tile whose shade differs. The difference shrinks after correct answers and grows after errors, a psychophysics-style staircase (M, standard method).
- **Fun:** "How sharp are my eyes?"
- **Fit:** 5/5.
- **Content:** Procedural, with ΔE steps in OKLab.
- **Levers:** grid size, ΔE start and step, hue region.
- **Remix:** palettes.
- **IP:** Low. Never present the result as a colour-vision diagnosis [S40][S50].
- **Refs:** [S44][S50]

**F5. Colour–word interference (Stroop-style)**
- **Rule:** Tap the *ink* colour, not the colour the word names.
- **Fact:** J. Ridley Stroop described the effect in 1935 in the *Journal of Experimental Psychology* (18, 643–662) [S75] (H).
- **Fun:** Your brain fighting itself.
- **Fit:** 5/5.
- **Boost:** dictation (say the colour). Organization and remix copies only [S1].
- **Content:** Procedural.
- **Levers:** ratio of congruent to incongruent trials, speed, reverse rule.
- **Remix:** shapes and words, or other languages for learners.
- **IP:** Low.
- **Refs:** [S75]

### G. Pattern completion, matrices and symmetry

**G1. Matrix reasoning (Raven-style)** (do not use "Raven's". The test dates from 1936/1938 and is published through Pearson [S35]. Never copy items.)
- **Rule:** Pick the panel that completes a 3×3 matrix.
- **Recipes to copy:**
  - **RAVEN:** 4 rule types (Constant, Progression, Arithmetic, Distribute Three) give 8 instantiations, including Progression with steps of ±1 or ±2. These run over 5 rule-governed attributes and 2 noise attributes in 7 configurations. The dataset has 70,000 problems, and humans scored 84.41% [S36] (H).
  - **PGM:** relations progression, XOR, OR, AND and consistent union, over shape and line objects with size, colour, position, number and type attributes [S37].
- **Trap:** I-RAVEN showed that RAVEN's answer sets had "severe defects": distractors were one-attribute edits of the correct answer, so they gave it away. It proposes an Attribute Bisection Tree for fair answer sets [S38] (H).
- **Fun:** A pure "I see the rule" moment. Feels smart.
- **Fit:** 5/5. A 3×3 SVG grid with eight answer options in two rows.
- **Boost:**
  - sample: explains the rule after the answer
  - db: daily item
  - LLM-proposes rule combinations + page verifier
- **Content:** Our own attributed grammar, with a verifier that brute-forces all rule hypotheses so that exactly one option satisfies every row rule.
- **Levers:** rule-governed attribute count, configuration, rule types, answer-set method.
- **Remix:** shapes become emoji or brand icons. "Teacher mode" picks the rules.
- **IP:** Low with original items and no "Raven" branding.
- **Refs:** [S35][S36][S37][S38]

**G2. Shape-sequence continuation**
- **Rule:** Choose the next figure in a 1D sequence: rotations, counts, alternations.
- **Fun:** Fast rule spotting.
- **Fit:** 5/5.
- **Content:** The G1 grammar along one axis.
- **Levers:** rule count, period length.
- **Remix:** icons.
- **IP:** Low.
- **Refs:** [S36]

**G3. Symmetry completion**
- **Rule:** Complete a pixel drawing so it has a given mirror or rotational symmetry.
- **Fun:** Painting with instant visual payoff.
- **Fit:** 5/5 on 8×8–12×12 grids.
- **Boost:** downloads: kaleidoscope or quilt-block export.
- **Content:** Procedural. Random half-motifs from noise or WFC [S47], or rasterized doodles [S52]. The check is exact cell equality.
- **Levers:** axis (vertical, diagonal), rotational order 2 or 4, grid size, colours.
- **Remix:** the user's pixel art mirrored, quilt patterns.
- **IP:** Low.
- **Refs:** [S47][S52]

**G4. Symmetry spotting**
- **Rule:** Tap every line of symmetry, give the rotation order, or find the one tile that breaks the symmetry.
- **Fun:** Quick geometric insight.
- **Fit:** 5/5.
- **Content:** Procedural motifs with known symmetry groups (CANON).
- **Levers:** subtlety of the break, number of axes.
- **Remix:** logos, letters.
- **IP:** Low.
- **Refs:** [S8]

**G5. Wallpaper and frieze continuation**
- **Rule:** Extend a strip or tiling by placing a motif in the right orientation, or classify the pattern.
- **Fact:** There are 17 wallpaper groups [S62] (H).
- **Fun:** Tile-maker satisfaction. Strong maths-class value.
- **Fit:** 4/5.
- **Content:** Procedural. Apply the group's operations to a random asymmetric motif.
- **Levers:** group, motif complexity.
- **Remix:** the user's motif becomes a tile pattern (download).
- **IP:** Low. Use original motifs and do not imitate any artist's tessellations.
- **Refs:** [S62]

**G6. Rule induction (Bongard-style)**
- **Rule:** Twelve panels in two sets of six. Find the concept that separates them, then classify new panels.
- **Facts:** Bongard's original 100 problems appeared in his 1967 book [S39] (H). Foundalis's index adds problems from many later designers [S39].
- **Fun:** Deep "what is the concept?" thinking.
- **Fit:** 4/5. Twelve panels in a 2-column scroll.
- **Boost:** sample is central. Claude proposes a rule as code (a predicate over the scene graph). The page generates 6+6 examples and verifies them. It also checks a bank of simple predicates, so that no simpler rule separates the sets.
- **Levers:** predicate complexity, distractor similarity.
- **Remix:** users write their own rule and Claude helps make examples.
- **IP:** Low. Do not copy Bongard's or Foundalis's panels.
- **Refs:** [S39]

**G7. Pattern copy with split blocks** (Kohs blocks, 1920. Wechsler's block-design subtest is part of a commercial IQ battery [S74]. Do not copy its items.)
- **Rule:** Rotate two-colour, diagonal-split tiles to reproduce a 2×2–4×4 pattern.
- **Fun:** A tactile rotate-and-match flow.
- **Fit:** 5/5.
- **Content:** Procedural random rotations. Grade by rendered match, since several tile arrangements can look identical.
- **Levers:** grid size, tile types, timer.
- **Remix:** colours, quilt and tile themes.
- **IP:** Low.
- **Refs:** [S74]

### H. Memory

**H1. Pairs (concentration)** (other names include Pairs, Pelmanism, Match Match and Pexeso [S31]. Do **not** title a game "Memory".)
- **Trademark facts:**
  - German mark DE 964625 MEMORY: Ravensburger AG, class 28, goods "Legekarten-Spiele" (laying-card games). Filed 8 Jan 1975, entered in the register 15 Nov 1977, status "registered", protection until 31 Jan 2035. The register flags it as a mark with acquired distinctiveness [S32] (H, register re-read 2026-12-10).
  - On 23 May 2017 the Amsterdam Court of Appeal ruled in Ravensburger B.V. v Jaludo B.V. (ECLI:NL:GHAMS:2017:1952). These were summary (*kort geding*) proceedings, and Jaludo filed no defence on appeal [S76] (H).
    - Mark: Benelux word mark MEMORY, no. 0038328, registered 7 July 1971 for class 28, used in the Benelux since 1961.
    - Validity: the court's starting point was a valid mark, not threatened by invalidity or revocation.
    - Infringement: it found Jaludo's "memory" online pair games infringing, both as a badge of origin and through unfair advantage. That held even for descriptive lines such as "Dit is een leuke Memory-variant" ("a fun Memory variant") and "net als in Memory" ("just like in Memory").
  - Earlier, the EU mark had been held descriptive, a cancellation upheld in 2011 [S33] (M: secondary press report; the EU judgment itself was not read) (confidence downgraded in verification).
- **Rule:** Flip two cards per turn and keep matched pairs.
- **Fun:** Rewarding recall. Great with kids and in 2-player games.
- **Facts:** With perfect memory and optimal play, the expected number of moves → (3 − 2 ln 2)·n/2 + 7/8 − 2 ln 2 ≈ 0.807n − 0.51 for n cards (Velleman & Warrington give it per pair count as (3 − 2 ln 2)p + 7/8 − 2 ln 2 ≈ 1.61p) [S31][S77] (H).
  - For 52 cards that is about **41.4** moves. Our exact dynamic program gives 41.44, matching the formula. Wikipedia's "≈ 41.6", cited to a 2013 ETH report, equals 0.8 × 52 and does not fit the formula [S31][S80] (corrected in verification).
  - Perfect-memory par from the exact program: 16 cards 12.4, 20 cards 15.6, 24 cards 18.9, 30 cards 23.7, 36 cards 28.5 [S80]. Use these values, or the formula, rather than 0.8 × cards, which overstates par by up to 0.5 moves on small boards. Rate players against par (corrected in verification).
- **Naming consequence:** do not use "Memory" as a name for the game anywhere: title, description, comparisons ("like Memory") or `claude:search` text. Write "pairs", "matching pairs" or "concentration" (M, a conservative reading of [S76], which concerned mostly capitalised uses).
- **Fit:** 5/5. 4×4 to 6×6.
- **Boost:**
  - room: turn-based 2-player
  - db: best scores
  - sample: generates *related* pairs (word ↔ picture, country ↔ capital), checked against embedded lists
  - tts: language learning (organization or remix copies)
- **Content:** Procedural shuffles over an icon or photo set.
- **Levers:** pairs count, near-duplicate decoys, related pairs instead of identical ones, reshuffle after a miss, triples.
- **Remix:** family photos (file input), vocabulary decks, team faces.
- **IP:** Low with a generic name.
- **Refs:** [S31][S32][S33]

**H2. Echo sequence (Simon-like)** (avoid "Simon", made by Hasbro and first sold by Milton Bradley in 1978, and its four-quadrant colour disc [S34])
- **Rule:** Repeat a lengthening sequence of lit pads.
- **Fact:** Simon's tones form an A-major triad (with one octave doubling) "designed to always be harmonic, no matter the sequence" [S34] (H). Copy the *principle* with our own pentatonic or triad set in Web Audio, started from a click [S1].
- **Fun:** Rhythm and tension as the run grows.
- **Fit:** 5/5.
- **Boost:**
  - room: "add one step" party mode, players taking turns
  - db: streaks
- **Content:** Procedural.
- **Levers:** number of pads (4 → 9), speed, reverse playback, silent or colourless modes, moving pads.
- **Remix:** pad sounds from built-in synth patches (the assets capability takes no audio [S1]), pad images.
- **Safety:** keep pad flashes ≤3 per second [S49].
- **IP:** Med if the layout echoes the original. Low with a distinct layout.
- **Refs:** [S1][S34][S49]

**H3. Spatial span (Corsi-style)**
- **Rule:** Tap scattered blocks in the order shown, forward or backward.
- **Facts:** The original Corsi test uses up to nine blocks, and the average span is about 5–6 [S26]. Kessels et al. (2000) report a healthy-adult mean of 6.2 (SD 1.3) [S27] (M, secondary).
- **Use:** These norms size the level curve: start at 3 and end around 9.
- **Fun:** A clean personal-best chase.
- **Fit:** 5/5.
- **Content:** Procedural layouts with minimum spacing, via Poisson-disk sampling [S46].
- **Levers:** length, backward mode, speed, distractor flashes.
- **Remix:** pins on a map, constellations.
- **IP:** Low. Make no clinical claims [S29].
- **Refs:** [S26][S27][S29]

**H4. Flash-grid recall**
- **Rule:** A pattern of cells lights briefly. Reproduce it. A twist variant rotates the grid before recall.
- **Fun:** Snapshot memory. The rotation twist combines memory with B2.
- **Fit:** 5/5.
- **Content:** Procedural.
- **Levers:** grid size, lit-cell count, exposure time, rotation.
- **Remix:** pixel-art reveals as rewards.
- **IP:** Low. Avoid brain-training product names.
- **Refs:** [S29]

**H5. Change detection ("what changed?")**
- **Rule:** See an array of coloured shapes, then a blank, then the array again: same or different, and which item changed?
- **Fact:** Visual working memory holds about four items. It stores integrated objects, so four objects with four features each (16 features) are retained as well as four simple ones [S25] (H).
- **Use:** Set size around 4 is the natural difficulty cliff.
- **Fun:** You feel your capacity limit.
- **Fit:** 5/5.
- **Content:** Procedural.
- **Levers:** set size (2–8), feature conjunctions, blank duration.
- **Remix:** icon sets.
- **IP:** Low.
- **Refs:** [S25]

**H6. Kim's game and scene-recall quiz**
- **Rule:** Study a tray of objects. Then name the missing one, or answer questions about the scene ("How many birds were blue?").
- **Facts:** The name comes from Kipling's *Kim* (1901), where the "Jewel Game" uses fifteen jewels on a tray. Scouts and armies use the game for observation training [S30] (H).
- **Fun:** Detective pride.
- **Fit:** 5/5.
- **Boost:** sample phrases varied questions from scene-graph facts, so answers stay exact. tts reads the questions.
- **Content:** SG-EDIT plus Poisson-disk placement [S46].
- **Levers:** item count, study time, question types (count, colour, position, absence).
- **Remix:** classroom vocabulary trays, the user's own photos.
- **IP:** Low. The novel is public domain and the name is generic.
- **Refs:** [S30][S46]

**H7. Put it back (object-location memory)**
- **Rule:** Items leave a room. Drag them back to where they were. The score is the distance error.
- **Fun:** Continuous scoring with near-miss joy.
- **Fit:** 5/5.
- **Content:** Procedural.
- **Levers:** item count, study time, similar items.
- **Remix:** the user's own room photo as the background (file input).
- **IP:** Low.
- **Refs:** —

**H8. N-back**
- **Rule:** Signal when the current item matches the one n steps back. Dual mode adds a second stream, such as position plus sound.
- **Facts:** Kirchner introduced the n-back in 1958. Dual n-back was proposed by Jaeggi et al. in 2003. A 2008 claim that training raises fluid intelligence drew methodological criticism [S28] (H). The FTC's 2016 Lumosity settlement was over "brain training" claims: a $50M judgment, suspended to $2M on financial verification [S29][S78] (M; the FTC page itself could not be loaded).
- **Fun:** Hard, flow-inducing concentration.
- **Fit:** 5/5.
- **Boost:** tts for the audio stream (organization or remix copies).
- **Content:** Procedural, with a controlled target rate.
- **Levers:** n, number of streams, speed.
- **Remix:** stimuli sets.
- **IP:** Low. **Never claim cognitive benefits** [S29].
- **Refs:** [S28][S29]

**H9. Draw from memory**
- **Rule:** See a figure, then redraw it. The score is IoU or chamfer distance on rasterized strokes.
- **Fun:** Funny results. Very social.
- **Fit:** 4/5. Freehand on touch.
- **Boost:** room: everyone redraws the same figure and the results are revealed together. sample gives a playful critique.
- **Content:** Procedural polylines, or curated doodles (CC BY 4.0) [S52].
- **Levers:** figure complexity, study time.
- **Remix:** figure sets.
- **IP:** Low.
- **Refs:** [S52]

### I. Lines, paths and flow

**I1. One-stroke drawing (Euler)**
- **Cross-reference:** Rule, parity fact and generator are in logic-math D2 [S2].
- **Spatial additions:**
  - Figures built from the user's own doodles.
  - A "start here?" hint that lights the odd-degree vertices.
- **Fit:** 5/5.
- **IP:** Low.
- **Refs:** [S2]

**I2. Visit every cell in one line** (Hamiltonian path on a grid with blocked cells)
- **Rule:** Draw one continuous path through every open cell exactly once.
- **Fun:** Fast, tactile, "zen".
- **Fit:** 5/5. Drag.
- **Content:** Procedural. Use a random Hamiltonian path (the backbite generator from logic-math A10 [S2]), block the remaining cells, and fix a start cell. Uniqueness is optional for a casual mode.
- **Levers:** grid size, blocked cells, fixed endpoints, required waypoints.
- **Remix:** the grid mask is the user's initial or an animal silhouette.
- **IP:** Low (many generic "one line" apps; avoid their names).
- **Refs:** [S2]

**I3. Pipe rotation** (Tatham's Net: "Rotate each tile to reassemble the network" [S3])
- **Cross-reference:** logic-math D5 [S2].
- **Spatial additions:**
  - Hexagonal grids.
  - A water-fill animation on solve, respecting reduced motion.
- **Fit:** 5/5.
- **IP:** Low with our own look.
- **Refs:** [S2][S3]

**I4. Timed pipe laying** (avoid Pipe Mania/Pipe Dream: The Assembly Line, 1989, ported by LucasArts. Pieces come from a dispenser and cannot be rotated [S66].)
- **Rule:** Place the dispensed pieces to extend the pipe before the flow arrives.
- **Fun:** Real-time pressure.
- **Fit:** 4/5.
- **Content:** Procedural dispenser with a seeded bag.
- **Levers:** flow speed, preview length, obstacles.
- **Remix:** theme (lava, garden hose).
- **IP:** Med. The mechanic is closely tied to one title, so the look and name must be distinct.
- **Refs:** [S66]

**I5. Mazes (procedural)**
- **Rule:** Draw a path from start to goal.
- **Facts:** Depth-first ("recursive backtracker") mazes favour long corridors. Randomized Kruskal and Prim favour many short dead ends. Wilson's algorithm samples spanning trees without bias [S71][S48] (H).
- **Fun:** Universal, nostalgic and printable.
- **Fit:** 5/5. 44 px corridors give about 8 columns on a phone. Use zoom for larger mazes.
- **Boost:**
  - downloads: printable mazes, popular with classrooms
  - room: race on the same seed
- **Content:** Procedural.
- **Variants:**
  - Shape masks: the user's initial or a picture silhouette.
  - Hex, circular and weave mazes.
  - Isometric multi-level mazes.
  - One-way doors and key–door order (logic layer).
- **Levers:** size, algorithm (style), braid ratio (loops), mask.
- **Remix:** mask shape, theme, difficulty.
- **IP:** Low.
- **Refs:** [S48][S71]

**I6. Pair paths** (Numberlink)
- **Cross-reference:** logic-math C3 [S2]. Avoid the neon-pipes-on-black look of a famous app.
- **Fit:** 5/5.
- **IP:** Low–Med.
- **Refs:** [S2]

**I7. Connect the dots**
- **Rule:** Join numbered dots in order to reveal a picture.
- **Fun:** Reveal anticipation. Great for children.
- **Fit:** 4/5. Use zoom when dots are dense.
- **Boost:** downloads (print).
- **Content:** Procedural. Sample points along SVG paths or doodle strokes [S52]. Xerox researchers built automatic "link-the-dot" sheets from photos [S19].
- **Levers:** dot count, numbering hints, multi-stroke figures.
- **Remix:** the user's drawing becomes a dot puzzle.
- **IP:** Low.
- **Refs:** [S19][S52]

### J. Illusions and picture reveals

**J1. Illusion lab ("adjust until equal")**
- **Rule:** Drag a line, disc or shade until two items *look* equal. Then reveal the truth. Your error is your illusion strength.
- **Content:** Parametric SVG versions of classical illusions: Müller-Lyer, Ebbinghaus, Ponzo, café wall, and Adelson's 1995 checker-shadow lightness illusion [S72].
- **Rights:** Kitaoka's images are copyrighted. He limits web reuse to three images on non-commercial, vision-science pages, with credit and a warning for motion illusions [S51] (H). So we draw our own parametric versions and never copy named artworks.
- **Fun:** Disbelief, then a measured "gotcha".
- **Fit:** 5/5.
- **Boost:** db for an organization-wide "everyone's illusion strength" chart. Gallery viewers cannot write db [S1].
- **Levers:** illusion parameters (fin angle, context contrast).
- **Remix:** pick illusions, set the parameters.
- **IP:** Low for classical illusions. Med for named modern artworks.
- **Refs:** [S1][S51][S72]

**J2. Colour-by-number pixel reveal**
- **Rule:** Fill numbered cells with palette colours to reveal an image.
- **Fun:** Relaxing, with a guaranteed reveal.
- **Fit:** 4/5. Small cells need zoom.
- **Boost:** downloads (PNG). assets (the owner's photo).
- **Content:** Procedural. Quantize a procedural or user image to k colours (k-means or median cut) on a coarse grid. Merge tiny regions.
- **Levers:** grid size, k, region minimum.
- **Remix:** the user's photo (local file input [S1]), palette.
- **IP:** Low (avoid app names).
- **Refs:** [S1]

**J3. Picture-logic reveal** (nonogram)
- **Cross-reference:** logic-math B1 [S2]. "Picross" is a Nintendo trademark [S2].
- **Fit:** 4–5/5.
- **IP:** Low with a generic name.
- **Refs:** [S2]

**J4. Guess as it appears** (stroke-by-stroke, unblur or tile uncover)
- **Rule:** Name the object while it is drawn or revealed. Earlier guesses score more.
- **Fun:** Party energy.
- **Fit:** 5/5.
- **Boost:**
  - sample: a lenient free-text judge [S1]
  - dictation: shout the answer (organization or remix copies)
  - room: everyone guesses at once
- **Content:** Doodle strokes with timestamps from the raw Quick, Draw! data (CC BY 4.0, curate for inappropriate items) [S52], or own vector icons.
- **Levers:** reveal speed, reveal method, category hints.
- **Remix:** the user records their own doodles as the deck.
- **IP:** Low–Med. Credit the dataset but avoid the name and look of Google's game.
- **Refs:** [S1][S52]

### Ranked top-15 for @puzzle

The score is fun × artifact fit × remix value × (low IP risk). The ranking is a judgement call, informed by the entries above.

| Rank | Mechanic (working name) | Rationale |
|---|---|---|
| 1 | **Spot the difference, procedural SVG** (E1) | Universal appeal. The scene graph gives exact answers, salience floors give fair difficulty, and "make a pirate harbour" via sample is an instant remix. Generic genre. |
| 2 | **Fold & punch, plus a snowflake designer** (C1) | Rare in casual galleries. Exact lattice simulation makes it cheap to verify. The printable snowflake is a seasonal, physical remix. |
| 3 | **Gradient (hue ordering)** (F1) | Beautiful thumbnails. OKLab gradients and CIEDE2000 grading come from documented colour science. Palette export and "your brand colours" remixes. Keep the look distinct from the apps. |
| 4 | **Pairs with a perfect-memory par** (H1) | Everyone knows it. Photo and vocabulary decks are the strongest remix in the atlas. The exact perfect-memory par (12.4 moves for 16 cards, 41.4 for 52) gives honest scoring (corrected in verification). Never call it "Memory", even in descriptions. |
| 5 | **Cube nets & dice** (B4) | Verifiable with 24-orientation checks. "Print your own photo cube" bridges screen and table. |
| 6 | **Polyomino packing with your own shape** (A3) | Deep puzzles. The DLX solvability meter makes "Make your own" safe. Classic maths with no brand. |
| 7 | **Mental rotation: same or mirror** (B1) | Research-grounded difficulty (about 60°/s) and a self-measure curve. The generator is ours, with the chirality check our test showed is needed. |
| 8 | **Shape-masked mazes** (I5) | Printable and classroom-friendly. Mask = initial/animal. Wilson's algorithm gives unbiased mazes and the other algorithms give styles. |
| 9 | **Matrix reasoning from our own grammar** (G1) | Evergreen brain-teaser. The RAVEN and PGM recipes plus I-RAVEN's answer-set lesson avoid both IP and solvability bugs. |
| 10 | **Hidden objects in procedural scenes** (E3) | High engagement. Poisson placement and RASTER-CHECK guarantee findability. Costs are art curation and phone zoom UX. |
| 11 | **Tangram studio** (A1) | Classic and generic. Accepting any solution by area and sharing user-made figures make it a living template. |
| 12 | **Three-shadow initials** (D5) | Novel "wow" with gift value. A simple intersection algorithm with a verifier. Fit 4 because of rotation UI. |
| 13 | **Kim's tray & scene quiz** (H6) | Public-domain name. Questions come from scene-graph facts. Teachers remix the trays. |
| 14 | **Odd one out** (E4) | Instant daily format with feature→conjunction difficulty from search research. Remixable with any icon set. |
| 15 | **Illusion lab** (J1) | Curiosity and shareable "my illusion score". Parametric SVG versions of classical illusions avoid rights issues. |

Honourable mentions:
- Colour-sort tubes (F2): IP and market saturation.
- Echo sequence (H2): trade dress.
- Visual counting (E6).
- Cube-stack counting (D2): needs the bank-based verifier.
- Symmetry completion (G3).
- Beam & mirrors (B3).
- Sliding photo tiles (A6).
- Guess-as-it-appears party mode (J4).

---

## Implications for @puzzle

1. **Build one shared visual engine, then ship many games.** The `puzzle-artifact` skill should carry these reusable modules. Together they serve most of the 65 entries.
   - a seeded PRNG
   - a theme-aware scene-graph → SVG renderer
   - Poisson-disk placement
   - a RASTER-CHECK helper (visible fraction, IoU)
   - CANON helpers (D4 and the 24-rotation cube group)
   - an SVG orthographic voxel renderer
   - an OKLab/OKLCH + CIEDE2000 colour module, unit-tested against Sharma's data [S45]
   - polygon clipping [S60]
   - Run heavy verifiers in Workers [S1].
2. **Verification rules by family.** Each must be a test in the skill:
   - Cube counting must be determinable from the views shown [S70].
   - Mirror tasks must reject achiral shapes [S70].
   - Spot-the-difference edits must pass salience floors and must not overlap [S19][S45].
   - Matrix items must have exactly one consistent answer and an unbiased answer set [S38].
   - Sort puzzles must be solved by BFS before shipping [S43].
   - Fold puzzles must be simulated exactly, and every distractor proven wrong.
   - Expensive checks go into pre-computed JSON banks in the artifact's files. A full enumeration of 3×3 footprints with heights 0–3 took about 3.5 min with the first script and about 6 s with a z-buffer version, which would still be slow on a phone [S70][S80] (corrected in verification).
3. **Art policy:**
   - Prefer procedural art first, then CC0, MIT or ISC sets: Kenney, Fluent Emoji, Lucide [S56][S57][S59].
   - CC BY sets (Twemoji, game-icons, Quick, Draw!) are fine with an "About & credits" panel [S52][S53][S58].
   - Avoid share-alike sets in remixable templates [S54].
   - Hand-curate any doodle subset [S52].
   - Do not rely on system emoji where pixel detail matters.
4. **Safety and accessibility are part of game design:**
   - Flashes ≤3 per second, or opt-in low-contrast flicker [S49].
   - A reduced-motion fallback for every animation [S1].
   - Motion-illusion warnings [S51].
   - A symbol or luminance alternative wherever colour carries the answer [S50].
   - No diagnostic or cognitive-benefit claims for any memory, colour or IQ-like game [S29].
5. **Naming blacklist for this domain** (add to the logic-math list [S2]):
   - Memory, including descriptions such as "like Memory" [S32][S33][S76]
   - Simon [S34]
   - Raven's [S35]
   - Where's Wally/Waldo [S22]
   - Shadowmatic [S63]
   - Monument Valley [S64]
   - Pipe Mania/Pipe Dream [S66]
   - Sokoban [S67]
   - Rush Hour [S68]
   - I Love Hue [S42]
   - Blendoku [S42]
   - Unverified, treat as brands: I Spy, branded rolling-block, laser-maze and brain-training product names.
   - Use descriptive generic titles: "Gradient", "Pairs", "Echo", "Fold & Punch", "Odd One Out".
6. **Remix architecture.**
   - **Engine and data:** separate the engine from a theme/content JSON: object library, palette, rules, K, grid size, mask.
   - **Photos:** the viewer's own photos come in through a file input and stay local [S1].
   - **sample:** proposes themes, object lists, rules and question wording. The page always composes and verifies [S1].
   - **downloads:** turns templates into printables (nets, mazes, snowflakes, worksheets), a physical remix most competing web games lack (M, market inference).
7. **Daily and social play.**
   - Seed by date for a "daily".
   - `room` for races (spot-the-difference, mazes, pairs) and turn-taking (echo sequence).
   - `db` for organization-level score distributions.
   - Every game must still be fully playable for gallery viewers with zero capabilities [S1].
8. **Release pipeline.** 65 mechanics times their variant knobs gives years of releases. Suggested seasonal hooks (M, editorial judgement):
   - December: snowflake fold-and-cut (C1).
   - February: heart tangrams and polyominoes (A1/A3).
   - Back-to-school: nets, symmetry and mazes (B4/G3/I5).
   - Halloween: hidden objects and illusions (E3/J1).

---

## Open questions

1. **"I Spy" and "Pentomino(es)" marks.** Is "I Spy" a registered mark covering puzzle games? Is any "Pentomino" mark still live? Neither was verified. Check USPTO TSDR and EUIPO before using either word in a title.
2. **Exact current owner of the Where's Waldo/Wally marks.** Search snippets point to DreamWorks and Classic Media entities [S22]. Verify in TSDR.
3. **ES modules from cdnjs under the artifact CSP.** Can a page `import` three.js `three.module.min.js` (≥0.161) from cdnjs? If so, the UMD constraint for 3D goes away [S1][S61]. This needs a probe in `probes/`.
4. **RASTER-CHECK cost on low-end phones** (`getImageData` at 128–256 px, many candidates). Is `OffscreenCanvas` available in Workers inside the sandbox? Needs a probe.
5. **Emoji consistency in the Claude mobile apps' web views** for pairs and odd-one-out. Needs a probe.
6. **Flicker-mode compliance.** Measure the actual relative-luminance change of our blank versus the scene, in both themes, to apply WCAG's general-flash definition [S49].
7. **Licence of the Ganis & Kievit stimulus files.** The figshare API returns an empty licence field [S13]. This is moot if we generate our own, but should be confirmed before any reuse.
8. **Kenney per-pack licences.** The FAQ says the assets are CC0 [S59]. Confirm the licence file of each pack we use.
9. **Difficulty calibration.** SPOID's model was only read as an abstract [S20], and the salience thresholds in E1 are engineering guesses. A playtest round should fit difficulty weights to solve times.
10. **Tray-style tile matching (E9) and its traditional art.** The IP status of specific tile-art styles was not researched.

---

## Sources

[S1] @puzzle internal — `research/platform/capabilities-and-rules.md` — platform CSP, `data:` URI review limit, blocked/click-gated APIs, file inputs and Workers allowed, capability audiences, assets/tts/sample behaviour — read: full

[S2] @puzzle internal — `research/atlas/logic-math.md` — cross-referenced entries (one-stroke D2, pipe rotation D5, pair paths C3, nonogram B1, number trail A10), DLX, naming blacklist — read: full

[S3] Simon Tatham's Portable Puzzle Collection — https://www.chiark.greenend.org.uk/~sgtatham/puzzles/ — game list and one-line rules (Cube, Fifteen, Sixteen, Twiddle, Net, Netslide, Black Box, Flip, Flood, Inertia, Untangle), MIT licence — read: full

[S4] Wikipedia — Tangram — https://en.wikipedia.org/wiki/Tangram — pieces and areas, parallelogram flip, first use of the word 1848 (Thomas Hill), >6,500 19th-century problems, Loyd's *Eighth Book of Tan* hoax, 13 convex configurations (Wang & Hsiung 1942) — read: full

[S5] Wolfram MathWorld — Tangram — https://mathworld.wolfram.com/Tangram.html — 13 convex tangrams — read: full

[S6] Wikipedia — Ostomachion — https://en.wikipedia.org/wiki/Ostomachion — 14-piece dissection, 17,152 arrangements (Chung, Diaconis, Holmes, Graham; Cutler), dispute — read: full

[S7] Wikipedia — Pentomino — https://en.wikipedia.org/wiki/Pentomino — 12/18/63 counts, rectangle solution counts (2,339 / 1,010 / 368 / 2), Scott 1958 (65 solutions), Golomb 1953 — read: full

[S8] Wikipedia — Polyomino — https://en.wikipedia.org/wiki/Polyomino — free/one-sided/fixed and D4 symmetry classes, Redelmeier enumeration, NP-completeness of tiling regions, Blokus uses all free polyominoes up to pentominoes — read: full

[S9] Project Gutenberg — H. E. Dudeney, *Amusements in Mathematics* (#16713) and *The Canterbury Puzzles* (#27635) — https://www.gutenberg.org/ebooks/16713 ; https://www.gutenberg.org/ebooks/27635 — "Public domain in the USA" status, source of classic dissection problems — read: full (catalogue pages)

[S10] Wolfram MathWorld — 15 Puzzle — https://mathworld.wolfram.com/15Puzzle.html — solvability parity condition (Johnson 1879, Story 1879), not invented by Loyd (Slocum & Sonneveld 2006) — read: full

[S11] Shepard, R. N. & Metzler, J. (1971) "Mental Rotation of Three-Dimensional Objects", *Science* 171:701–703 (PDF copy) — https://web.eecs.umich.edu/~weimerw/2009-150/ps/ps3/mental-rotation.pdf — eight adult subjects × 1,600 pairs each, 10 objects of 10 cubes with three right-angled elbows, linear reaction time, about 1 s at 0° to 4–6 s at 180°, "roughly 60° per second", depth ≈ picture plane, "different" mean 3.8 s, 3.2% errors — read: full (re-read 2026-12-10)

[S12] Wikipedia — Mental rotation — https://en.wikipedia.org/wiki/Mental_rotation — Vandenberg & Kuse 1978 MRT (20 items), contested sex-difference findings and stimulus effects, training effects — read: full

[S13] Ganis, G. & Kievit, R. (2015) "A New Set of Three-Dimensional Shapes for Investigating Mental Rotation Processes", *Journal of Open Psychology Data* 3(1) — https://openpsychologydata.metajnl.com/articles/10.5334/jopd.ai ; figshare API https://api.figshare.com/v2/articles/1045385 — 48 objects, 384 stimuli, 0/50/100/150°, N=54, pseudo-mirror "often by flipping one of the end arms", article CC BY 4.0, figshare licence field empty (re-checked 2026-12-10: `license.value` is null; stimulus zip 30.4 MB) — read: full

[S14] Wolfram MathWorld — Net — https://mathworld.wolfram.com/Net.html — 11 distinct nets of the cube (and of the octahedron) — read: full

[S15] Erik Demaine — Fold-and-Cut problem page — https://erikdemaine.org/foldcut/ — theorem that every straight-line cut pattern can be made by folding and one cut; straight-skeleton and disk-packing methods; history — read: full

[S16] ETS Kit of Factor-Referenced Cognitive Tests (1976) and VZ-2 Paper Folding Test (via search results; ETS PDF returned 401) — https://www-stg-pr.pt.ets.org/content/dam/static-resources/Media/Research/pdf/FRCT-KIT-76.pdf — 72 tests, 23 factors, research-use-only distribution, test copyrighted — read: snippet

[S17] Rensink, R. A., O'Regan, J. K. & Clark, J. J. (1997) "To See or Not to See", *Psychological Science* 8(5):368–373 (PDF copy) — https://homepage.villanova.edu/diego.fernandezduque/Teaching/CognitivePsychology/Lectures_and_Labs/s3Attention/sReading/Rensink_etal_97.pdf — flicker paradigm 240 ms / 80 ms, each image shown twice, 48 scenes, 10 observers; 17.1 alternations (10.9 s) for marginal changes, 7.3 (4.7 s) for central ones, >80 alternations (50 s) on some images, 1.4 (0.9 s) without blanks — read: full

[S18] Wikipedia — Change blindness — https://en.wikipedia.org/wiki/Change_blindness — flicker, mudsplash and gradual-change paradigms — read: full

[S19] Csurka, G., Bouchard, G. & Bressan, M. (2010) "Spare Time Activity Sheets from Photo Albums", *JVRB* 7 — https://www.jvrb.org/jvrb/article/download/7.2010.10/html?inline=1 — automatic spot-the-difference (transformation types, dilated supports, K=7 "seven differences"), link-the-dot and colouring sheets — read: full

[S20] Jin, Shin & Choi (2013) "SPOID: a system to produce spot-the-difference puzzle images with difficulty", *The Visual Computer* (DOI 10.1007/s00371-013-0812-6) — https://link.springer.com/article/10.1007/s00371-013-0812-6 — difficulty from saliency and perceptual difference — read: snippet

[S21] Wikipedia — Hidden object game — https://en.wikipedia.org/wiki/Hidden_object_game — genre definition and subtypes (HO, AHOG, iHOG, FrOG, HOPA) — read: full

[S22] Wikipedia — Where's Wally? — https://en.wikipedia.org/wiki/Where%27s_Wally%3F — Handford, 1987, distinctive red-and-white look, franchise ownership history; plus Justia trademark records listing DreamWorks Distribution / Classic Media Distribution as owners of WHERE'S WALDO? filings — https://trademarks.justia.com/879/80/where-s-87980474.html — read: full (Wikipedia); snippet (trademarks)

[S23] Wikipedia — Visual search — https://en.wikipedia.org/wiki/Visual_search — feature vs conjunction search, pop-out, reaction-time slopes — read: full

[S24] Wikipedia — Subitizing — https://en.wikipedia.org/wiki/Subitizing — ≤4 items; 250–350 ms per item beyond range vs 40–100 ms within; familiar patterns — read: full

[S25] Luck, S. J. & Vogel, E. K. (1997) "The capacity of visual working memory for features and conjunctions", *Nature* 390 — https://www.nature.com/articles/36846 — about 4 items; integrated objects (16 features across 4 objects) — read: full (abstract page)

[S26] Wikipedia — Corsi block-tapping test — https://en.wikipedia.org/wiki/Corsi_block-tapping_test — up to 9 blocks, average span about 5–6 — read: full

[S27] PsyToolkit — Corsi block-tapping task — https://www.psytoolkit.org/library/corsi.html — Kessels et al. (2000) healthy-adult mean span 6.2 (SD 1.3) — read: full (secondary)

[S28] Wikipedia — N-back — https://en.wikipedia.org/wiki/N-back — Kirchner 1958; dual n-back (Jaeggi et al. 2003); contested 2008 fluid-intelligence claim — read: full

[S29] FTC press release, 5 Jan 2016 — "Lumosity to Pay $2 Million to Settle FTC Deceptive Advertising Charges for Its 'Brain Training' Program" — https://www.ftc.gov/news-events/news/press-releases/2016/01/lumosity-pay-2-million-settle-ftc-deceptive-advertising-charges-its-brain-training-program — $2M redress, $50M suspended judgment, claims about cognitive benefits — read: snippet (page returned 404 to our client, again on 2026-12-10 at both the current and legacy URLs; see [S78])

[S30] Wikipedia — Kim's Game — https://en.wikipedia.org/wiki/Kim%27s_Game — Kipling's *Kim* (1901), "Jewel Game" with fifteen jewels, Scout and military use — read: full

[S31] Wikipedia — Concentration (card game) — https://en.wikipedia.org/wiki/Concentration_(card_game) — alternative names; expected moves with perfect memory ≈ 0.8n (52 cards "≈ 41.6", cited to Foerster & Wattenhofer; the formula and our exact DP give 41.4, see [S77][S80]) — read: full

[S32] DPMAregister (German Patent and Trade Mark Office) — trade mark 964625 "MEMORY" — https://register.dpma.de/DPMAregister/marke/register/964625/DE?lang=en — proprietor Ravensburger Aktiengesellschaft, word mark, acquired distinctiveness "Yes", class 28 "Legekarten-Spiele", filed 8 Jan 1975, entered 15 Nov 1977, registered, last extended 12 Dec 2024, protection until 31 Jan 2035 — read: full (re-read 2026-12-10)

[S33] Managing IP — "EU: Memory, good to remember" — https://www.managingip.com/article/b1kbplwfy50jyx/eu-memory-good-to-remember — Amsterdam Court of Appeal 23 May 2017 upheld the Benelux MEMORY mark; earlier EU cancellation as descriptive upheld in 2011 by "the fifth Chamber of the Court" (secondary press commentary; the court decisions are [S76] and an unread EU judgment) — read: full

[S34] Wikipedia — Simon (game) — https://en.wikipedia.org/wiki/Simon_(game) — Baer & Morrison, 1978, Milton Bradley → Hasbro, A-major-triad tones "designed to always be harmonic", based on Atari's Touch Me (1974) — read: full

[S35] Wikipedia — Raven's Progressive Matrices — https://en.wikipedia.org/wiki/Raven%27s_Progressive_Matrices — Raven & Penrose 1936, published 1938, 60 items, now under Pearson via Harcourt — read: full

[S36] Zhang, C. et al. (2019) "RAVEN: A Dataset for Relational and Analogical Visual rEasoNing", CVPR — https://arxiv.org/abs/1903.02741 ; https://github.com/WellyZhang/RAVEN — 70,000 problems, 1,120,000 images, 7 configurations, 4 rules / 8 instantiations, 5+2 attributes, human 84.41%, GPL-3.0 code — read: full (paper sections and README/LICENSE)

[S37] DeepMind — abstract-reasoning-matrices (PGM) — https://github.com/google-deepmind/abstract-reasoning-matrices — relations (progression, XOR, OR, AND, consistent union), objects and attributes, 1.42M files per regime, data "for the purposes of non-commercial research only", Apache-2.0 repo licence — read: full

[S38] Hu, S. et al. (2021) "Stratified Rule-Aware Network for Abstract Visual Reasoning" (I-RAVEN), AAAI — https://arxiv.org/abs/2002.06838 ; https://github.com/husheng12345/SRAN — RAVEN answer-set defects; Attribute Bisection Tree; I-RAVEN — read: full (abstract and README)

[S39] Harry Foundalis — Index of Bongard Problems; Bongard Problems research page — https://www.foundalis.com/res/bps/bpidx.htm ; https://www.foundalis.com/res/diss_research.html — six-vs-six format, Bongard 1967, 100 originals plus many later designers; also Wikipedia "Bongard problem" (twelve images in two sets of six) — read: full

[S40] Wikipedia — Farnsworth–Munsell 100 hue test — https://en.wikipedia.org/wiki/Farnsworth%E2%80%93Munsell_100_hue_test — Farnsworth 1940s; rows with fixed end anchors; scoring by misplacement and displacement — read: full

[S41] X-Rite — FM-100 Hue Test — https://www.xrite.com/categories/visual-assessment-tools/fm-100-hue-test — "four trays containing a total of 85 removable color reference caps" — read: full

[S42] App Store listing "I Love Hue" (seller Zut Games Ltd) and press/Wikipedia for Blendoku (Lonely Few, 2013) — https://apps.apple.com/us/app/-/id1081075274 ; https://en.wikipedia.org/wiki/Blendoku — existence and owners of hue-puzzle app brands — read: snippet

[S43] Ito, T. et al. (2022) "Sorting Balls and Water: Equivalence and Computational Complexity" — https://arxiv.org/abs/2202.09495 — ball and water sort equivalent in solvability; NP-complete; polynomial-length solutions — read: full (abstract)

[S44] Björn Ottosson — "A perceptual color space for image processing" (Oklab) — https://bottosson.github.io/posts/oklab/ — Oklab design (2020); adoption in CSS Color 4/5, Photoshop, Unity, Godot; code public domain/MIT — read: full

[S45] Gaurav Sharma — The CIEDE2000 Color-Difference Formula (implementation notes and test data) — https://hajim.rochester.edu/ece/sites/gsharma/ciede2000/ — Sharma, Wu & Dalal (2005), test data for verifying implementations, discontinuity — read: full

[S46] Bridson, R. (2007) "Fast Poisson Disk Sampling in Arbitrary Dimensions", SIGGRAPH sketch — https://www.cs.ubc.ca/~rbridson/docs/bridson-siggraph07-poissondisk.pdf — O(N) blue-noise sampling — read: full

[S47] Maxim Gumin — WaveFunctionCollapse README and LICENSE — https://github.com/mxgmn/WaveFunctionCollapse — local-similarity conditions, MIT licence — read: full

[S48] Jamis Buck — "Maze Generation: Wilson's algorithm" — https://weblog.jamisbuck.org/2011/1/20/maze-generation-wilson-s-algorithm — uniform spanning trees; Aldous-Broder comparison — read: full

[S49] W3C — Understanding SC 2.3.1 Three Flashes or Below Threshold (WCAG 2.2) — https://www.w3.org/WAI/WCAG22/Understanding/three-flashes-or-below-threshold.html — ≤3 flashes/s; general-flash definition (10% relative luminance, darker < 0.80); 0.006 sr = 25% of any 10° field; "The 341 x 256 pixel block represents a 10 degree viewport", but the same page says the combined flashing area "becomes 341 x 256 CSS pixels, or a flashing area of 87,296 CSS pixels" — read: full (re-read 2026-12-10)

[S50] National Eye Institute — Color Blindness — https://www.nei.nih.gov/learn-about-eye-health/eye-conditions-and-diseases/color-blindness — "About 1 in 12 men"; red-green most common — read: full

[S51] Akiyoshi Kitaoka — Illusion pages (English index) — https://www.ritsumei.ac.jp/~akitaoka/index-e.html — copyright notices; commercial use not free; up to 3 images on non-commercial science pages with credit; motion-illusion sickness warning — read: full

[S52] Google Creative Lab — The Quick, Draw! Dataset README — https://github.com/googlecreativelab/quickdraw-dataset — 50M drawings, 345 categories, moderated but "may still contain inappropriate content", simplified format (256×256, RDP ε=2.0), CC BY 4.0 — read: full

[S53] Twemoji (jdecked fork) README — https://github.com/jdecked/twemoji — graphics CC BY 4.0, code MIT, attribution guidance — read: full

[S54] OpenMoji README — https://github.com/hfg-gmuend/openmoji — graphics CC BY-SA 4.0, code LGPL-3.0, attribution text — read: full

[S55] Noto Emoji README — https://github.com/googlefonts/noto-emoji — fonts OFL 1.1; tools and most images Apache 2.0; flags separate — read: full

[S56] Microsoft Fluent UI Emoji LICENSE — https://github.com/microsoft/fluentui-emoji — MIT — read: full

[S57] Lucide LICENSE — https://github.com/lucide-icons/lucide (raw `LICENSE` on `main`) — ISC; plus an MIT licence (© 2013-present Cole Bemis) for 115 listed icons derived from Feather — read: full (re-read 2026-12-10)

[S58] game-icons.net — About — https://game-icons.net/about.html — CC BY 3.0 with author credit — read: full

[S59] Kenney — Support/FAQ — https://kenney.nl/support — game assets "public domain licensed (CC0)", commercial use allowed — read: full

[S60] npm registry metadata (latest) — https://registry.npmjs.org/<pkg>/latest — three 0.187.0 MIT; polygon-clipping 0.15.7 MIT; simplex-noise 4.0.3 MIT; roughjs 4.6.6 MIT; d3-delaunay 6.0.6 ISC; seedrandom 3.0.5 MIT; culori 4.0.2 MIT; chroma-js 3.3.0 BSD-3-Clause AND Apache-2.0; paper 0.17.0 MIT; matter-js 0.20.0 MIT; earcut 3.2.4 ISC; clipper2-js 1.2.4 Boost; svg-path-properties 2.2.0 ISC; gifenc 1.0.3 MIT — read: full (API)

[S61] cdnjs API and files — https://api.cdnjs.com/libraries/three.js ; https://cdnjs.cloudflare.com/ajax/libs/three.js/0.160.0/three.min.js — UMD `three.min.js` present in r128, 0.160.0 (with "deprecated with r150+, and will be removed with r160" warning) and 0.160.1; 0.161.0 and 0.162.0 list only `three.module(.min).js`; 0.187.0 (latest, MIT) lists only module, core, tsl and webgpu files; `three.min.js` for 0.187.0 returns 404 — read: full (API and file headers, re-checked 2026-12-10)

[S62] Wolfram MathWorld — Wallpaper Groups — https://mathworld.wolfram.com/WallpaperGroups.html — 17 plane symmetry groups — read: full

[S63] Shadowmatic — App Store listing and Wikipedia (via search) — https://apps.apple.com/us/app/-/id775888026 ; https://en.wikipedia.org/wiki/Shadowmatic — Triada Studio Games (Armenia), iOS release 15 Jan 2015, 2015 Apple Design Award — read: full (Wikipedia wikitext, 2026-12-10); App Store listing not read

[S64] Monument Valley (video game) — via search results (Wikipedia, ustwo) — https://en.wikipedia.org/wiki/Monument_Valley_(video_game) — ustwo games, 2 Apr 2014, Escher-like rotating impossible geometry — read: snippet

[S65] Wikipedia — Penrose triangle — https://en.wikipedia.org/wiki/Penrose_triangle — impossible tribar, cannot be a solid in ordinary 3D space; Reutersvärd 1934 / Penrose 1958 (from search results) — read: full (article intro); snippet (dates)

[S66] Wikipedia — Pipe Mania — https://en.wikipedia.org/wiki/Pipe_Mania — The Assembly Line, Amiga 1989; LucasArts ports as Pipe Dream; dispenser of pieces that cannot be rotated — read: full

[S67] Sokoban — via search results (Wikipedia mirrors) — https://en.wikipedia.org/wiki/Sokoban — Thinking Rabbit 1982; Falcon holds the name as a trademark for video games; mechanic itself unprotected — read: snippet

[S68] Rush Hour — ThinkFun product page and Wikipedia via search — https://legacy.thinkfun.com/products/rush-hour/ ; https://en.wikipedia.org/wiki/Rush_Hour_(puzzle) — "Rush Hour®", invented by Nob Yoshigahara — read: snippet

[S69] Ishihara test — via search results — https://en.wikipedia.org/wiki/Ishihara_test — published 1917; full version 38 plates — read: snippet

[S70] @puzzle measurements (this report). Scripts kept in the session scratchpad: `mrot2.js` (random cube-arm objects; CANON over 24 rotations; mirror equality) and `iso.js` (exhaustive heightmap enumeration with exact ray-marched isometric view signatures, viewer at +x+y+z). Results:
- 4 arms, 10 cubes, arms ≥2: 12 distinct shapes, 0 achiral.
- 4 arms, 10 cubes, arms ≥1: 168 shapes, 1 achiral.
- 5 arms, 10 cubes: 958 shapes, 18 achiral.
- Isometric counting: 2×2 h≤2 72.8% determinable; 3×3 h≤2 27.7% (10,788 views of 19,683); 3×3 h≤3 13.0% (85,752 views of 262,144; about 3.5 min in Node 22).
- The mental-rotation counts came from 40,000 random samples per setting. Verification reproduced every count with independent code [S80].
- Read: measured.

[S71] Wikipedia — Maze generation algorithm — https://en.wikipedia.org/wiki/Maze_generation_algorithm — DFS bias to long corridors; Kruskal/Prim bias to short dead ends; Wilson unbiased; Eller's algorithm — read: full

[S72] Wikipedia — Checker shadow illusion — https://en.wikipedia.org/wiki/Checker_shadow_illusion — Edward H. Adelson, MIT, 1995; identical-brightness squares A and B — read: full

[S73] Wikipedia — Mathematics of paper folding — https://en.wikipedia.org/wiki/Mathematics_of_paper_folding — Maekawa's and Kawasaki's theorems; Bern & Hayes (1996) NP-completeness of mountain-valley assignment for flat folding, with the proof later corrected by Akitaya, Cheung, Demaine, Horiyama, Hull, Ku, Tachi & Uehara, "Box pleating is hard" (JCDCGG 2015, LNCS 9943, 2016); Huzita–Justin axioms — read: full

[S74] Wikipedia — Block design test — https://en.wikipedia.org/wiki/Block_design_test — Kohs 1920 (Stanford); adopted by Wechsler in IQ batteries — read: full

[S75] Stroop, J. R. (1935) "Studies of interference in serial verbal reactions", *Journal of Experimental Psychology* 18:643–662 (Classics in the History of Psychology reprint) — https://psychclassics.yorku.ca/Stroop/ — original colour-word interference study — read: full

[S76] Gerechtshof Amsterdam, 23 May 2017, Ravensburger B.V. v Jaludo B.V., ECLI:NL:GHAMS:2017:1952 (case 200.183.512/01, summary proceedings, appeal from ECLI:NL:RBAMS:2015:7379) — https://uitspraken.rechtspraak.nl/details?id=ECLI:NL:GHAMS:2017:1952 (full text via https://data.rechtspraak.nl/uitspraken/content?id=ECLI:NL:GHAMS:2017:1952) — Benelux word mark MEMORY no. 0038328, registered 7 Jul 1971, class 28, used since 1961; respondent filed no defence on appeal; mark treated as valid; descriptive uses ("een leuke Memory-variant", "net als in Memory") still infringing under art. 2.20(1)(d) BCIP; injunction granted — read: full (Dutch original)

[S77] Velleman, D. J. & Warrington, G. S. (2013) "What to Expect in a Game of Memory", *American Mathematical Monthly* 120(9):787 — https://arxiv.org/abs/1208.4854 — for n pairs, optimal expected moves (3 − 2 ln 2)n + 7/8 − 2 ln 2 ≈ 1.61n as n → ∞; ln 2 expected lucky matches — read: full (abstract; PDF searched)

[S78] Wikipedia — Lumosity — https://en.wikipedia.org/wiki/Lumosity — 5 Jan 2016 FTC settlement: $50M, reduced to $2M subject to financial verification; quotes the FTC's findings — read: full (relevant section)

[S79] Claude artifacts server guide, topic "pages" (read 2026-12-10 through the artifacts tool) — CSP host lists; "several hundred different data: URIs" per-file review limit; Web Workers from own files or blob: URLs; "a library only if it does real work, as a UMD build pinned to an exact version at least two weeks old" — read: full

[S80] @puzzle verification script — `research/atlas/spatial-visual-memory.verify.js` (written during this fact-check) — independent z-buffer isometric enumeration (`iso`), exhaustive arm-chain enumeration (`mrot`), exact perfect-memory Concentration DP (`memory`), pentomino exact-cover counts (`pento`). Outputs on Node 22.23:
- `iso`: 2×2 h≤2 72.84%; 3×3 h≤2 27.72% (10,788 views); 3×3 h≤3 12.96% (85,752 views) in about 6 s.
- `mrot`: 12/0, 168/1, 958/18 (distinct/achiral).
- `memory`: 16 cards 12.39, 52 cards 41.44.
- `pento`: 63 fixed; 2 / 368 / 1,010 / 2,339; 65 for the 8×8 board with a central hole.
- Read: measured.

---

## Verification log

_Adversarial fact-check, 2026-12-10._

**Method:**
- Each claim was re-read at the primary source where one was reachable: the register, court database, paper PDF, licence file, package registry or CDN API.
- Numeric claims from our own experiments were re-derived with independent code in `spatial-visual-memory.verify.js` [S80].
- The session's web-search budget ran out early, so sources were reached by direct URL or database lookup only. The EU MEMORY judgment and the Kessels (2000) paper could not be located that way.

**Verdicts:**
- **Confirmed:** the claim stands as written, or with a minor clarification.
- **Corrected:** the report text was changed and marked "(corrected in verification)".
- **Unverifiable:** no primary source was readable, so the claim keeps or gets a lowered confidence.

### Author-flagged claims

| # | Claim | Verdict | Sources and notes |
|---|---|---|---|
| 1 | DE 964625 MEMORY: Ravensburger AG, class 28, filed 8 Jan 1975, entered 15 Nov 1977, registered, protected to 31 Jan 2035 | Confirmed | [S32] re-read. Added: proprietor "Ravensburger Aktiengesellschaft", goods "Legekarten-Spiele", "acquired distinctiveness: Yes", last extension 12 Dec 2024. |
| 2 | Amsterdam Court of Appeal, 23 May 2017: Benelux mark valid and unfair advantage. EU mark found descriptive, upheld in 2011 | Corrected (nuance) and partly unverifiable | Primary ruling found: ECLI:NL:GHAMS:2017:1952 [S76]. Summary proceedings. The respondent filed no defence on appeal. The court treated mark 0038328 as valid. Even descriptive phrases ("net als in Memory") infringed. The EU 2011 part rests only on Managing IP [S33]; CURIA and EUR-Lex refused automated access. Downgraded H → M. |
| 3 | cdnjs three.js: r128 and 0.160.0 have UMD `three.min.js`; 0.160.0 starts with the r150+/r160 deprecation warning; 0.187.0 has no UMD | Confirmed | [S61] API re-queried and file header re-read. Added: 0.160.1 is the last UMD build, and 0.161.0 is module-only. The 0.187.0 `three.min.js` URL returns 404. |
| 4 | Isometric counting: 27.7% (3×3, h≤2, 19,683 stacks / 10,788 views), 13.0% (3×3, h≤3, 262,144 / 85,752), 72.8% (2×2, h≤2) | Confirmed. The "3.5 min" runtime claim was corrected | Original `iso.js` re-run: identical output. An independent z-buffer implementation gives identical view counts and percentages (27.72 / 12.96 / 72.84) [S80]. The z-buffer version runs 3×3 h≤3 in about 6 s, not 3.5 min. The modelling assumption (face shading by orientation, outlined cubes, no floor) is now stated in D2. |
| 5 | Non-planar 4-arm, 10-cube chains: arms ≥2 give 12 shapes, 0 achiral; arms ≥1 give 168, 1 achiral; 5 arms give 958, 18 achiral | Confirmed | The original was a 40,000-sample random search. Exhaustive enumeration gives the same counts (1,152 / 16,128 / 91,200 chains) [S80]. Clarified that the 5-arm figure uses arms ≥1. |
| 6 | Shepard & Metzler: 1,600 pairs; linear RT about 1 s at 0° to 4–6 s at 180°; about 60°/s; "different" mean 3.8 s | Confirmed | [S11] PDF re-read. Clarified: 8 subjects saw 1,600 pairs each, and there were 3.2% errors. |
| 7 | Rensink et al.: 240/80 ms; 17.1 alternations (10.9 s) for marginal changes; >80 (50 s) on some; 1.4 (0.9 s) without blanks | Confirmed. TL;DR corrected | [S17] PDF re-read. The TL;DR implied 17.1 applied to any change. Central-interest changes took 7.3 (4.7 s). Each image was shown twice. |
| 8 | WCAG 2.3.1: ≤3 general or red flashes per second unless ≤0.006 sr (25% of 10°, about 341×256 CSS px); general flash ≥10% change with darker state <0.80 | Confirmed, with a wording correction | [S49] re-read. W3C says the 341×256 block *is* the 10° field, but later says the flashing area "becomes 341 x 256 CSS pixels". The report now advises the conservative 25% reading (about 21,800 CSS px²). |
| 9 | RAVEN: 70,000 problems, 1,120,000 images, 7 configurations, 4 rules / 8 instantiations, human 84.41%, GPL-3.0 | Confirmed | [S36] arXiv PDF text and the repo's LICENSE file (GPL v3). |
| 10 | PGM data "non-commercial research only"; relations progression/XOR/OR/AND/consistent union; 1.42M .npz per regime | Confirmed | [S37] README re-read. The repo's own LICENSE is Apache-2.0, which covers the code, not the data. |
| 11 | Quick, Draw!: 50M drawings, 345 categories, CC BY 4.0, 256×256, RDP ε=2.0, may contain inappropriate content | Confirmed | [S52] README re-read. |
| 12 | Licences: Kenney CC0; Fluent Emoji MIT; Lucide ISC; Twemoji CC BY 4.0 / MIT; OpenMoji CC BY-SA 4.0 / LGPL-3.0; game-icons CC BY 3.0; Noto OFL 1.1 / Apache 2.0; WFC MIT; Oklab public domain or MIT | Confirmed. Lucide corrected | All licence files and pages re-read. Lucide's LICENSE also puts 115 Feather-derived icons under MIT (© Cole Bemis), so both notices must be kept. Noto flag images are public domain or exempt. |
| 13 | npm latest: polygon-clipping 0.15.7 MIT; clipper2-js 1.2.4 Boost; simplex-noise 4.0.3 MIT; roughjs 4.6.6 MIT; d3-delaunay 6.0.6 ISC; culori 4.0.2 MIT; chroma-js 3.3.0 BSD-3-Clause AND Apache-2.0; three 0.187.0 MIT | Confirmed | Registry re-queried. The other six packages in [S60] (seedrandom, paper, matter-js, earcut, svg-path-properties, gifenc) also match. |
| 14 | Pentominoes 12/18/63; rectangle counts 2,339 / 1,010 / 368 / 2; Scott 1958 8×8 with hole: 65 | Confirmed. Attribution reworded | [S7] re-read, and our own exact cover reproduced every count [S80]. Scott solved the board by computer in 1958 but did not originate it. |
| 15 | Concentration: (3−2ln2)n/2 + 7/8 − 2ln2 ≈ 0.8n for n cards; about 41.6 for 52 | Formula confirmed. 41.6 corrected to 41.4 | Formula matches Velleman & Warrington [S77]. The formula gives 41.45 for 52 cards, and an exact optimal-play DP gives 41.44 [S80]. Wikipedia's 41.6 equals 0.8 × 52. The par advice now uses the exact values. |
| 16 | Ball and water sort are equivalent in solvability, NP-complete, with polynomial-length solutions | Confirmed | [S43] abstract re-read. |
| 17 | Cube has 11 nets; Ostomachion has 17,152 square arrangements (CDHG, confirmed by Cutler), disputed | Confirmed | [S14] (cube 11, octahedron 11, Buekenhout & Parker 1998) and [S6] re-read. |
| 18 | VWM about 4 objects, 16 features across 4 objects (Luck & Vogel); Corsi 6.2 (SD 1.3) per Kessels 2000 via PsyToolkit | Confirmed; Corsi at secondary level only | [S25] abstract re-read; [S27] re-read. The Kessels 2000 primary was not read, so it stays M. |
| 19 | FM-100: four trays, 85 removable caps (X-Rite) | Confirmed | [S41] re-read. |
| 20 | Kitaoka: up to 3 images on non-commercial vision-science pages, with credit and a sickness warning; commercial use not free | Confirmed | [S51] re-read. Extra conditions: religious or political sites are declined, and commercial licensing goes through his publisher. |
| 21 | Bern & Hayes 1996 NP-completeness; Maekawa (M−V = ±2); Kawasaki (alternate angles 180°) | Confirmed. Added a caveat | [S73] re-read. Wikipedia notes that the 1996 proof was corrected by Akitaya et al. (2016). That paper was not read (Springer blocked automated access), so the caveat is M. |

### Claims picked by the verifier

| # | Claim | Verdict | Sources and notes |
|---|---|---|---|
| 22 | Simon: Milton Bradley 1978, now Hasbro; tones an A-major triad "designed to always be harmonic" | Confirmed (game facts) | [S34] re-read: second-inversion A-major triad with E doubled an octave lower. The trademark registration itself was not checked, so the Simon naming bullet was downgraded to M. |
| 23 | Tatham's collection is MIT-licensed, with the quoted one-line rules | Confirmed | [S3] page and licence appendix re-read. |
| 24 | Ganis & Kievit: 48 objects, 384 stimuli, 0/50/100/150°, N=54, article CC BY 4.0, figshare licence empty | Confirmed | [S13] article and figshare API re-read (`license.value` is null). Wording changed to "often by flipping one of the end arms". |
| 25 | FTC–Lumosity $2M settlement | Unverifiable at the primary source | ftc.gov returned 404 at both URLs. Wikipedia [S78] gives $50M reduced to $2M on financial verification. Kept at M. |
| 26 | About 1 in 12 men has a colour vision deficiency (NEI) | Confirmed | [S50] re-read. |
| 27 | Tangram: word first known 1848 (Thomas Hill); >6,500 19th-century problems; 13 convex configurations; only the parallelogram needs flipping | Confirmed | [S4][S5] re-read. Wikipedia dates the *Eighth Book of Tan* as both 1903 and 1908 in different places. |
| 28 | Ishihara: 1917, full test 38 plates | Confirmed (secondary) | [S69] Wikipedia wikitext read in full. Upgraded from snippet. |
| 29 | Shadowmatic: Triada Studio, 2015 Apple Design Award | Confirmed (secondary) | [S63] Wikipedia read in full. Upgraded from snippet to M. |
| 30 | Platform: per-file "several hundred data: URIs" review limit; pinned UMD builds requested; Workers allowed | Confirmed | Platform guide read directly [S79], matching [S1]. |
| 31 | Subitizing: 250–350 ms per item beyond range vs 40–100 ms within | Confirmed | [S24] re-read. |
| 32 | Corsi: up to nine blocks, average span about 5–6 | Confirmed | [S26] re-read. |

### Code

The report itself contains no code. Its [S70] scripts sat in the session scratchpad, which is not durable.
- **`iso.js`:** re-run, with identical output. Its ray-marching logic was reviewed and found correct: face labels come from the boundary crossed on entry, and the event times never coincide.
- **`mrot2.js`:** re-run, with identical output.
- **Durable copies:** independent re-implementations, plus two new checks (perfect-memory DP and pentomino counts), are saved in `research/atlas/spatial-visual-memory.verify.js` [S80]. No bugs were found in the original scripts.

---

## Gaps

1. **Per-entry fields are incomplete against the atlas brief.**
   - 36 of 65 entries have no explicit **Boost** (platform capability) line: A4, A7, B2, B5, C2–C4, D1–D4, D6–D8, E2, E4, E6–E9, F2, F4, G2, G4, G5, G7, H3–H5, H7, I1–I4, I6, J3.
   - D8 has no Levers or Remix line.
   - I1, I3, I6 and J3 are bare cross-references to the logic-math atlas, with no Fun, Levers or Remix lines.
   - Most entries fold "content sources with licences" into the Content line, or leave it out.
   - A follow-up pass should add at least a one-line Boost to each entry.
2. **EU MEMORY cancellation (2011).** The underlying General Court / Court of Justice decision still needs a primary read to confirm the court, case number and date. Only a press commentary supports it [S33].
3. **Kessels et al. (2000) Corsi norms.** These are still cited second-hand through PsyToolkit [S27]. The primary (*Applied Neuropsychology* 7(4):252–258) was not read.
4. **Trademark registers for "Simon", "Where's Waldo/Wally", "Sokoban", "Rush Hour", "I Love Hue", "Blendoku" and "I Spy".** None was checked in USPTO TSDR or EUIPO. The naming blacklist rests on Wikipedia, product pages and snippets, apart from MEMORY, which was checked in DPMA and a Dutch court record.
5. **The Benelux ruling was summary and unopposed.** A full Benelux trial on the merits (*bodemprocedure*) was not found. Treat the "valid mark" finding as provisional but practically binding for naming.
