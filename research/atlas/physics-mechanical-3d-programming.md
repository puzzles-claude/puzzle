# Atlas: Physics, Mechanical, 3D, Programming and Automation Mechanics

_Scope: a catalogue of 65 mechanics in eight families: 2D physics sandboxes, chain reactions and marble machines, mechanisms (gears, pulleys, linkages, locks, trains), 3D (twisty, voxel, burr, perspective), circuits and logic, programming puzzles, automation and factories, and cellular automata. It includes an engine and renderer table with CDN builds, licences and determinism notes, a measured experiment on how physics levels break under tiny perturbations, and a validation recipe. Each entry has an artifact-fit score, a content pipeline, remix hooks and IP risk. Overlaps with the logic-math and spatial atlases are cross-referenced, not repeated · Researched 2026-12-10_

---

## TL;DR

- **Engine picks for a single-file artifact.** These are the builds that load from an allowlisted CDN as a classic `<script>`, which is what the platform asks for [S1][S4][S6] (H):
  - **2D, default:** matter.js 0.20.0 (MIT): `matter.min.js` is 83,476 bytes on cdnjs.
  - **2D with joints:** planck.js 1.5.1 (MIT, a Box2D rewrite): `planck.min.js` is 297,211 bytes. Use it when the puzzle needs gear, pulley, rope, wheel or motor joints, or continuous collision [S8].
  - **3D:** three.js UMD stops at 0.160.x. Both 0.160.0 and 0.160.1 ship the same `three.min.js` (669,884 bytes, byte-identical, prints a deprecation warning); 0.160.1 is the true last one (corrected in verification) [S4][S6]. The UMD `OrbitControls` disappeared in 0.148. Later versions have no classic-script build: 0.161.0 ships ES modules plus a CommonJS `three.cjs`, and neither loads as a plain `<script>` (corrected in verification: not "ES-module only") [S6].
  - **Not loadable as a classic script:** cannon-es and Rapier ship only ESM/CJS builds.
  - **Lightweight 3D:** Zdog 1.1.3 (MIT, 29,737 bytes, pseudo-3D) or CSS `preserve-3d` [S21] are the light routes for twisty cubes and voxel puzzles.
- **Cross-browser determinism is not guaranteed for float JS engines.** This matters for daily puzzles and leaderboards.
  - **The spec:** ECMA-262 makes `Math.sin/cos/atan2/exp/pow` "implementation-approximated". Among the root and transcendental functions only `Math.sqrt` is exactly rounded; `+ − × ÷`, `Math.abs/floor/round/fround` are exact too (corrected in verification: "only `Math.sqrt`" overstated it) [S12] (H).
  - **The engines:** Firefox uses the platform libm for sin/cos/tan unless fingerprinting resistance is on. A SpiderMonkey developer notes that V8 moved sin/cos from fdlibm to glibc [S13] (H). In V8's source that switch is a build option, `v8_use_libm_trig_functions = is_clang`, so clang builds such as Chrome get glibc-derived sin/cos. Node's gyp build never sets it, so Node keeps fdlibm. From V8 15.0 (Chrome 150, stable 30 Jun 2026) every `Math` function is routed through LLVM's libc instead [S81][S82][S83] (H for the source code; M for what each shipped binary does).
  - **A measurement:** a 2026 report found Node 20 (V8 11.3) and Chrome 149 (V8 14.9) return different `Math.sin`/`Math.cos` bits, and the same rigid-body scene diverged after 900 steps [S14] (M: one unreplicated third-party report). The report calls this a V8 *version* difference. V8 11.3 and 14.9 have the same trig code and the same build default, so the build-flag difference above is the likelier cause (corrected in verification, M) [S81][S82].
  - **Our engines:** matter.js and planck.js both call sin/cos in every step (verified in source) [S7][S8].
  - **The exception:** only Rapier's `-deterministic` builds document a cross-platform guarantee. Rapier's user-guide page states the guarantee for "the WASM/Typescript/JavaScript version" without naming packages, and the package README limits it to the `-deterministic` builds. Follow the README (clarified in verification) [S9][S10]. They need WebAssembly, which the sandbox has not yet been probed for [S1].
- **Measured: physics levels are chaotic, so never validate by state hash and never ship a knife-edge goal** [S19] (H, measured, matter.js 0.20.0, Node 22; re-run bit-for-bit in verification with the durable script [S84]):
  - Perturbing a ball's start x by only ±1e-12 px changed the final state bits in 99–100% of runs in all three test scenes.
  - A naive "ball into cup" level failed in **26.5%** of runs at ±1e-12 px. A 14-domino chain flipped its outcome in **13%** of runs at ±1e-9 px.
  - Rebuilding the cup as a funnel-shaped basin gave **100%** success out to ±10 px and **98%** at ±30 px. It was also unaffected by halving the timestep or by a 1-ulp trig perturbation.
  - Rule: design goals as basins, and gate every level with a perturbation sweep (recipe in Findings).
- **Prefer discrete simulations for content that must be verified.** Grid marble logic, gear graphs, rolling blocks, cellular automata and toy virtual machines are exact, BFS-solvable and identical on every device. Keep continuous physics for sandboxes and for "feel", with tolerant goals (H, reasoning plus [S19]).
- **Names to avoid** (registered or product names, verified at the level shown):
  - "Rube Goldberg": registered trademarks of Rube Goldberg Inc., which requires prior written permission for any use [S35] (H).
  - "Rubik's": word marks remain. The EU **shape** mark was cancelled by EUIPO on 19 Jun 2017, after the CJEU's ruling of 10 Nov 2016 (C-30/15 P). The General Court confirmed the cancellation on 24 Oct 2019 (T-601/17) because the cube shape's essential characteristics are needed for its rotating technical result [S24] (H; later appeals not checked).
  - GRAVITRAX: US registration 5435526 [S43] (M, snippet).
  - Video games: Cut the Rope (ZeptoLab, 2010) [S39], Where's My Water? (Disney, 2011) [S40], Crayon Physics Deluxe [S38], World of Goo [S41], Poly Bridge [S42], The Incredible Machine [S37], Bloxorz [S44].
  - Physical puzzles and toys: Turing Tumble [S32], Pyraminx [S28].
  - Programming and factory games: Human Resource Machine, TIS-100, SHENZHEN I/O, Opus Magnum, SpaceChem, Turing Complete, Factorio, shapez [S53].
  - Board game: "The Game of Life" (Milton Bradley/Hasbro) [S69]. Call the cellular automaton "Life" or "Life-like".
- **Twisty facts for generators:**
  - 3×3 cube: 43,252,003,274,489,856,000 states [S23]. God's number is 20 in the half-turn metric (proven July 2010) and 26 in the quarter-turn metric (Aug 2014) [S22] (H).
  - 2×2 cube: 3,674,160 states, God's number 11 (half-turn) and 14 (quarter-turn) [S25] (H; re-derived by BFS [S84]).
  - Tetrahedral twisty: 933,120 positions ignoring the tips, God's number 11, counting each 120° or 240° turn as one move [S28] (H; our BFS reproduces the full distance table [S84]).
  - Solver: `cubejs` 1.3.2 (MIT) implements Kociemba's two-phase algorithm. Its README says initialisation takes 4–5 s and solves typically take 0.01–0.4 s [S27] (H). In verification on Node 22 (one cloud CPU) it initialised in 1.2–1.3 s. Two runs of 30 random solves had medians of 31–39 ms, slowest solves of 0.2–1.0 s and never more than 22 moves [S84]. Phones will be slower. Run it in a Worker either way.
  - Phones: prefer minis and 2D ring puzzles.
- **Mechanical classics give exact anchors:**
  - Seven-piece cube: 240 solutions [S29].
  - Solid six-piece burrs: 119,979, and the maximum level with notchable pieces is 5 [S30].
  - Chinese rings: minimum moves (2^(n+1)−2)/3 for even n and (2^(n+1)−1)/3 for odd n [S31].
  - Inglenook sidings: always solvable iff (h−1)+m1+m2+m3 ≥ w+M, for w > 1 wagons (Blackburn's Theorem 1 also requires w < h+Σm and at least two sidings, or three when h = 1; clarified in verification). The classic set-up is 8 wagons, a headshunt of 3 and sidings of 3/3/5 [S49].
  - All (H). The 240, the Chinese-rings minimum for n ≤ 12 and the 2×2 and tetrahedral counts above were re-derived by exhaustive search in verification [S84].
- **Programming puzzles fit artifacts very well and have public academic ancestors:**
  - Ancestors: Karel (Pattis, 1981, five primitives) [S54], the Little Man Computer (Madnick, 1965, 100 mailboxes) [S56], Logo turtle graphics (Papert, late 1960s) [S61], Markov string-rewriting [S65] and Turing machines.
  - Blockly: Apache-2.0, UMD `blockly.min.js` 799,478 bytes in 13.5.0. Pin **13.5.0**: 13.5.1 is only 3 days old and breaks the platform's two-week pinning rule [S1][S5][S6] (H).
  - JS-Interpreter: Apache-2.0. It runs user code "line by line in isolation" without `eval` [S63]. The npm build sets the global `JSInterpreter` (not `Interpreter`) and bundles the Acorn parser (MIT, as `globalThis.acorn`) (added in verification; tested in Node) [S6].
- **Circuits and comparator puzzles have provable par:**
  - NAND is functionally complete (Sheffer, 1913), and XOR takes 4 NANDs [S50].
  - Size-optimal sorting networks are known for n ≤ 12 (…, 25, 29, 35, 39 comparators). n = 9 and 10 were settled in 2014, and n = 11 and 12 only in 2020 (Harder).
  - The 0-1 principle verifies a network with 2^n binary inputs [S51] (H).
- **Cellular automata are tiny, deterministic and deep:**
  - Life (B3/S23, Gardner, Oct 1970) is Turing-complete [S68]. So is Wireworld (Silverman, 1987) [S74].
  - The 256 elementary rules collapse to 88 equivalence classes [S72].
  - Langton's ant enters its 104-step "highway" after 9,977 steps [S75] (H).
  - The Life Lexicon is CC BY-SA 3.0 [S70]. Share-alike, so use it as a reference, not as copy.
- **Platform reality:**
  - Public-gallery viewers get very little. They can read `db` (if signed in) but not write it, and cannot join `room`. `sample` and `downloads` may or may not reach them, so design for zero capabilities (corrected in verification: [S1] says "very little", as an inference, not "zero") [S1] (M).
  - So Opus-Magnum-style global solution histograms [S59] cannot collect gallery players' scores. Ship precomputed par distributions from our own solvers instead.
  - Device motion is blocked, so tilt mechanics need drag or button input [S1].
- **Top picks:** gear trains, marble-track builders, instruction-slot robots, rotate-the-world gravity mazes and rope swinging lead the ranked 15 (end of Findings).

---

## Findings

### How to read an entry

Format: **Generic name** (names to avoid) · **Rule** · **Fun** · **Fit** 1–5 · **Boost** (platform capability) · **Content** (generation method) · **Sources/licences** · **Levers** (difficulty) · **Remix** (what a "Make your own" user changes) · **IP** risk · **Refs**.

**Fit scale** (shared with the logic-math and spatial atlases [S2][S3]):
- 5: plays well at 360 px with 44 px targets, is single-file and can be fully procedural.
- 4: needs precise drag, rotate or 3D input, or more UI.
- 3: needs large boards, curated content, text entry or many small targets.
- 2: content-hungry, or awkward on touch.

**Generation shorthand used below:**

- **SEED:** an inline seeded PRNG (mulberry32), keyed by date or `#hash`, so daily puzzles and races need no server [S2].
- **DSIM:** discrete simulation on integers or a grid with fixed tick order. It is exact on every JS engine because it uses no float transcendental functions. A BFS, IDA* or exhaustive solver gives par and uniqueness.
- **CSIM:** continuous rigid-body simulation in an engine (matter.js or planck.js), with a fixed timestep. Accept a level only after PERTURB.
- **PERTURB:** an authoring-time robustness sweep, described in the validation recipe below. The reference solution must succeed in at least 99% of jittered runs.
- **REV:** construct from the solved state by legal inverse moves. The result is solvable by construction.
- **DLX:** exact cover with Knuth's Algorithm X [S3].
- **CANON24:** a canonical form over the 24 cube rotations, for dedupe [S2].
- **TESTS:** hidden randomised input/output cases for programming puzzles. These catch hard-coded answers.
- **LLM+V:** `sample` proposes a level or task as JSON, and the page's own verifier accepts or rejects it [S1].

### Engines and renderers under the artifact CSP

The platform allows scripts only inline or from cdnjs (preferred), jsDelivr `/npm/`, unpkg and a few other hosts. It asks for "a UMD build pinned to an exact version at least two weeks old" [S1] (H). Whether `<script type="module">` imports and `WebAssembly.instantiate` work in the frame is **not yet probed** [S1].

**Physics engines:**

| Engine (version, publish date) | Licence | Classic-script build | Size | Puzzle-relevant features | Determinism notes |
|---|---|---|---|---|---|
| **matter.js** 0.20.0 (2024-06-23) | MIT | cdnjs `matter-js/0.20.0/matter.min.js` (UMD) | 83,476 B | See the matter.js notes below | Repeatable in the same process (measured [S19]). Uses trig every step (notes below). |
| **planck.js** 1.5.1 (2026-10-12) | MIT in the package; cdnjs metadata says Zlib | cdnjs `planck-js/1.5.1/planck.min.js`; jsDelivr `planck@1.5.1/dist/planck.min.js` (UMD) | 297,211 B | Box2D-style joints: revolute, prismatic, **gear, pulley, rope, wheel**, weld, motor, distance, friction. Continuous collision against static and kinematic bodies is always on; the `bullet` flag extends it to dynamic-vs-dynamic ("prevented from tunneling through other moving bodies"; clarified in verification). | A rewrite of Box2D v2, so it does not inherit Box2D v3's cross-platform work [S11]. `Position.getTransform` calls `Math.cos/sin` [S8]. |
| p2.js 0.7.1 | MIT | cdnjs UMD | — | Older 2D engine | Not assessed |
| cannon.js 0.6.2 | MIT | cdnjs UMD | — | The legacy 3D original | Not assessed |
| **cannon-es** 0.20.0 | MIT | **None.** ESM, plus a CJS file that calls `require('perf_hooks')` at top level | 346 KB | The maintained 3D fork | Not assessed |
| **Rapier** 0.21.0 (2026-09-25), `@dimforge/rapier2d-deterministic-compat` | Apache-2.0 | **None.** ESM/CJS only. The `-compat` builds embed the WASM as base64 (2D `rapier.cjs` is 3,455,175 B). The package also carries a separate 2,436,321 B `.wasm` and an ESM `rapier_wasm2d.js` glue file. | 3.4 MB | Full joints, continuous collision, `world.takeSnapshot()` | "Fully cross-platform deterministic" (the user guide says this of the JS version in general; the README limits it to `-deterministic` builds). The main build is only "locally deterministic". Inputs built with `Math.sin/cos` break it [S9][S10]. |
| box2d-wasm 7.0.0 | Zlib | UMD entry plus a `.wasm` file | 161 KB wasm | Box2D 2.4 | Not assessed |
| box2d3-wasm 6.0.0 | MIT | ESM only | — | Box2D v3 | Box2D v3 is cross-platform deterministic in native builds [S11]. The WASM port is not verified. |
| oimo 1.0.9 | MIT | cdnjs UMD | — | Light 3D | Not assessed |

Sources for the table: [S4][S5][S6][S7][S8][S9][S10][S11] (H for versions, sizes and licences).

**matter.js notes:**

- **Features:**
  - constraints (distance and spring)
  - composites: `chain`, `stack`, `pyramid`
  - ray and point queries
  - concave bodies, but only if poly-decomp is supplied (otherwise "the convex hull of each vertex set will be used")
  - no continuous collision in its feature list [S7]
- **Trig every step:** `Body.update` calls `Vertices.rotate`, which calls `Math.cos/sin` [S7].
- **Timestep:** since 0.20 the default Runner uses a fixed timestep. `Engine.update` warns when delta exceeds 1000/60 [S7].
- **Randomness:** `Common._seed` is a linear congruential generator [S7]. Reset it per level.

**3D and pseudo-3D renderers:**

| Option | Licence | Build | Size | Use |
|---|---|---|---|---|
| three.js 0.160.0 | MIT | UMD `build/three.min.js`. 0.160.1 (2024-01-22) ships the same file byte for byte and is the true last UMD release (corrected in verification). It warns that the UMD builds "are deprecated with r150+, and will be removed with r160". No UMD controls since 0.148 (`examples/js` returns 404). | 669,884 B | Real 3D only where needed. Write your own arcball. |
| three.js ≥ 0.161 (latest 0.187.0) | MIT | No classic-script build. 0.161.0 ships `three.module.js`, `three.module.min.js` and a full CommonJS `three.cjs` (1,291,554 B), which needs `exports` and so does not load as a plain `<script>` (corrected in verification: not "ESM only"). By 0.187 `three.cjs` just re-exports the ES module. | — | Needs a module-import probe first |
| Babylon.js 9.37.1 | Apache-2.0 | UMD `babylon.js` | 8,927,135 B | Too heavy for phone-first games |
| **Zdog** 1.1.3 | MIT | jsDelivr `zdog@1.1.3/dist/zdog.dist.min.js`. Not on cdnjs. | 29,737 B | "Round, flat, designer-friendly pseudo-3D engine", rendering to canvas or SVG. Cubes, twisty minis, voxels. |
| Isomer 0.2.6 | MIT | cdnjs | — | Isometric canvas scenes |
| CSS 3D transforms | — | `transform-style: preserve-3d` is "Baseline, widely available" [S21] | 0 | A 3×3 cube is 26 cubies of DOM. Crisp text, theme via CSS variables, no WebGL context loss. |
| Hand-rolled SVG orthographic voxel projection | — | About 100 lines [S2] | 0 | Voxel and rolling-block puzzles |

Sources: [S4][S5][S6][S21] (H). The WebGL guidance from MDN is to batch draw calls, handle `webglcontextlost` and beware `mediump` precision artefacts on mobile [S20] (H). Our inference (M): default to CSS or Zdog for anything cube-shaped, and use three.js 0.160 only for free-form 3D (shadows, arbitrary meshes).

**Logic and programming libraries:**

| Library | Licence | Build | Notes |
|---|---|---|---|
| Blockly **13.5.0** (2026-11-19) | Apache-2.0 | cdnjs `blockly/13.5.0/blockly.min.js` (UMD header sets `root.Blockly`) | 799,478 B (13.4.0: 790,865 B). 13.5.1 was published 2026-12-07, so it is too new under the two-week rule [S1][S5][S6]. |
| JS-Interpreter (via npm `js-interpreter` 6.0.2, an unofficial packaging by a third party, published 2026-06-01) | Apache-2.0, bundling Acorn (MIT) | `lib/js-interpreter.min.js`, 93,826 B. UMD that sets the global **`JSInterpreter`** and `globalThis.acorn` (checked in verification: it ran a loop in 111 `step()` calls in Node) | "A sandboxed JavaScript interpreter in JavaScript. Execute arbitrary ES5 JavaScript code line by line in isolation and safety." [S63][S6] |
| cubejs 1.3.2 (2019) | MIT | `lib/cube.js` + `lib/solve.js` on jsDelivr. Classic scripts that set `this.Cube`. | Kociemba two-phase, ≤22 moves [S27] |
| poly-decomp 0.3.0 | MIT | `build/decomp.min.js`, 5,609 B | Needed for concave drawn shapes in matter.js [S6][S7] |

### Determinism, chaos and level validation

**What the spec and engines guarantee:**

1. **ECMA-262** says the behaviour of `acos … atan2, cbrt, cos, cosh, exp, … pow, random, sin, sinh, tan, tanh` "is not precisely specified". It recommends, but does not require, fdlibm. `Math.sqrt` returns the exactly rounded square root. Exponentiation (`**`, `Math.pow`) is "implementation-approximated" [S12] (H).
2. **Firefox** "globally switch[es] between the platform libm or fdlibm" for sin/cos/tan, and uses fdlibm only under fingerprinting resistance. A SpiderMonkey developer (André Bargull) notes that V8 "recently switched their implementation from fdlibm to glibc" for sin/cos (bug 1823880, resolved for Firefox 113) [S13] (H).
   - **What V8's source shows** (added in verification): the glibc-derived sin/cos is compiled in only when the build flag `v8_use_libm_trig_functions` is set. Its default is `is_clang` in both the 11.3 and 14.9 branches, so Chrome (built with clang) uses it [S81]. Node's gyp build files for v20, v22 and v24 never mention it, so Node keeps V8's fdlibm port [S82] (M: build files read, binaries not disassembled).
   - From the 15.0 branch on, `ieee754.cc` sends every `Math` function (sin, cos, atan2, exp, pow, …) to LLVM's libc (`LIBC_NAMESPACE::shared::*`) [S81]. Chrome 150, the first with V8 15.0, went stable on 30 Jun 2026 [S83]. Current Chrome therefore differs from both Chrome 149 and Node. Treat engine trig bits as a moving target (H for source, M for what each binary ships).
3. **A measured cross-engine divergence (2026):** a rigid-body scene stepped 900 times at 1/30 s hashed differently in Node 20 (V8 11.3) and Chrome 149 (V8 14.9). A kinematic-only scene agreed. `Math.sqrt` agreed, but `Math.sin`/`Math.cos` did not. The author's fix replaced the 32 trig call sites with fdlibm kernels built from exactly specified operations [S14] (M: one third-party report, not replicated here). The author reads it as a V8 *version* difference. Item 2 makes a build-configuration difference (fdlibm in Node, glibc-derived trig in Chrome) the likelier cause (corrected in verification, M).
4. **Box2D v3** reached cross-platform determinism by avoiding fast-math, disabling fused multiply-add (FMA) and writing its own `atan2`. Its "Falling Hinges" CI test checks a sleep step count and a transform hash. It notes that `sqrtf` is deterministic and that `atan2f` differed across platforms [S11] (H). It does not offer rollback determinism.
5. **Rapier JS** guarantees identical snapshot hashes across "different browsers, operating systems, and processors" for the same version and the same insertion order. It warns that "transcendental functions like Math.sin, Math.cos are not cross-platform determinis[tic]" when building inputs [S9]. The user-guide page states the guarantee for "The WASM/Typescript/JavaScript version of Rapier" without naming packages. The package README says the main build "does **not** guarantee cross-platform determinism" and that only the `-deterministic` builds do [S10]. Rely on the README's narrower statement (clarified in verification; H that the two pages differ).
6. **Fixed timestep:** decouple simulation from rendering with an accumulator. A semi-fixed timestep "is not exactly the same due to the limited precision of floating point arithmetic" [S16] (H). Floating-point replays are reliable only with "the same compiler, … same architecture" [S15] (H).

**Experiment [S19]: how fragile is a physics level?**

The set-up:
- **Engine and runtime:** matter.js 0.20.0 in Node 22.23.5.
- **Runs:** 900 steps at 1000/60 ms (15 simulated seconds).
- **Perturbations:** N = 200 per ε. The start x was offset by ±ε·k/200 for k = 1…200.
- **Outcome:** the puzzle's success predicate.
- **"1-ulp trig":** every `Math.sin`/`Math.cos` result was multiplied by (1+2⁻⁵²). This *models* a last-bit library difference; it is not a real second engine.

| Scene | Same-process repeat | Outcome flips at ±1e-12 px | ±1e-9 | ±1e-6 | ±1e-3 | ±1 px | 1-ulp trig | Timestep halved |
|---|---|---|---|---|---|---|---|---|
| Peg board, ball into one of 11 bins | Identical | 0% | 0% | 23.5% | 90.5% | 88% | Same bin, different final bits | **Bin changed** |
| Naive ramp → cup (ball can rest on the rim) | Identical | **26.5%** | 25% | 30% | 25% | 16% | Same outcome, different bits | Same |
| 14-domino chain, last domino must fall | Identical | 1% | **13%** | 48% | 87% | 64% | Same outcome, different bits | **Changed** |
| **Redesigned hopper**: the same ramp feeds a V-funnel into a cup whose rims sit below the funnel mouth | — | 0% | — | 0% | 0% | 0% (100% success; 98% at ±30 px) | Same | Same |

What the experiment shows:

- **Final-state bits** differed in 99–100% of perturbed runs in every scene. A state hash therefore cannot certify a solution across devices.
- **Knife-edges matter more than chaos.** The naive cup's knife-edge is its left rim, which the ball's path strikes. In verification, of the 53 failures at ±1e-12 px, 42 bounced off the rim and rolled back out to the floor, and 11 came to rest on top of the rim (corrected in verification: the original text named only rim-resting) [S84]. Its failure rate stays at about 25% for every ε from 1e-12 to 0.1 px, so the level is effectively a weighted coin flip. The same ramp with a basin-shaped catch was robust to ±10 px.
- **Halving the timestep** changed outcomes in two of three scenes. The step size is part of the level definition.

**Validation recipe for continuous-physics levels** (engineering judgement built on [S11][S15][S16][S19], M–H):

1. **Pin everything.** Engine version, fixed `delta` (for example 1000/60), iteration counts, gravity, body insertion order and `Common._seed`. Store them in the level JSON with an `engineVersion` field.
2. **Basins, not knife-edges.** Make goals as cups, funnels, trigger zones with dwell time ("inside for 1.0 s") or "touches at any time". Never use "rests exactly at" or "stops on".
3. **PERTURB at authoring time** (in Node or a Worker):
   - Run the reference solution across jitter: position ±0.5–2 px, angle ±0.5°, impulse ±2%, `delta` of 1000/60 and 1000/120, plus the trig-ulp model.
   - Require at least 99% success (at least 198 of 200 runs). Store the measured margin as metadata.
   - Reject levels whose *unsolved* state succeeds in more than 1% of runs (accidental wins).
4. **Judge the player locally.** Success is decided on the player's own device by the same predicate. For replays and leaderboards, store **inputs + seed + engineVersion** and re-simulate with a tolerant predicate. Never compare raw state.
5. **Where scores must be comparable across devices**, either move the mechanic to DSIM, or use Rapier `-deterministic` after a WASM probe [S9][S10].
6. **Scripted parts.** Fans, conveyors, switches and triggers can be deterministic scripts layered on top of physics. This shortens chaotic chains (M).

### Platform realities for this domain

1. **Gallery viewers get very little, so design for zero capabilities.** [S1] infers that they keep local storage, possibly `sample` and `downloads`, and read-only `db` when signed in (corrected in verification from "zero capabilities"). A template must be complete offline. `db` is readable but not writable for outside visitors, `room` is unavailable to them, and copies start empty [S1] (H). Social "solution histograms" therefore work only inside an organisation. For the gallery, embed par distributions computed by our solvers and bots (M).
2. **No device motion and no camera** [S1]. Tilt mazes become rotate buttons or drag-to-tilt.
3. **Touch:** use `touch-action: none` on the play surface so drags do not scroll the host panel (the `probes/runtime` page already does this on its boards). Gesture conflicts inside the Claude apps remain an open probe item (M, engineering).
4. **Workers are allowed** from `blob:` URLs or the artifact's own files [S1]. Run solvers there: Kociemba initialisation (4–5 s) [S27], PERTURB sweeps, DLX and BFS.
5. **`eval` and WASM are unprobed** [S1]. JS-Interpreter avoids `eval` [S63]. Rapier and box2d-wasm need WASM.
6. **Downloads** (capability) give GIF or PNG replays. Shareable solution GIFs were a deliberate design driver in Opus Magnum [S59] (H).
7. **Reduced motion:** every physics game needs a "step" mode or an instant-result mode when `prefers-reduced-motion` is set (M, platform design rule [S1]).

---

### A. 2D physics sandboxes

**A1. Draw-to-solve** (avoid "Crayon Physics" (Petri Purho; IGF 2008 grand prize; released January 2009 [S38]), "Brain It On!" and the crayon-on-paper look)
- **Rule:** Strokes become rigid bodies, free or pinned. Make the ball touch the goal, or make two objects meet.
- **Fun:** Many valid answers. "My silly contraption worked."
- **Fit:** 4/5. Finger drawing is natural. Pins and an ink meter add UI.
- **Boost:** downloads (GIF of the solve); org `db` gallery of solutions; LLM+V level ideas.
- **Content:** Hand-made levels with an ink budget, using CSIM + PERTURB.
  - Convert strokes by RDP simplification into chains of thin rectangles (stable) rather than concave hulls.
  - Closed shapes need poly-decomp; otherwise matter.js uses the convex hull [S7].
- **Levers:** ink budget, stroke count, pins on or off, moving obstacles, low gravity.
- **Remix:** level editor ("draw a level, then prove it solvable"), object skins.
- **IP:** Med. The genre is generic; the name and art style are not.
- **Refs:** [S7][S19][S38]

**A2. Rope cutting and swinging** (avoid "Cut the Rope", Om Nom, candy-to-creature (ZeptoLab, 2010) [S39])
- **Rule:** A payload hangs from ropes. Swipe to cut them, timed so that it swings into the goal.
- **Fun:** Pendulum intuition and a one-swipe payoff.
- **Fit:** 5/5. Swiping is native touch.
- **Boost:** downloads (GIF); `sample` reskins the payload and goal.
- **Content:** Ropes as Verlet particles with stick constraints solved by relaxation [S17], or position-based dynamics [S18]. A 200-line custom solver avoids engine dependence.
  - Generate by placing the goal on the payload's swing arc.
  - Use PERTURB on *cut time*: require a success window of at least 150 ms.
- **Levers:** rope count, window width, air jets, moving goal, bubbles (anti-gravity).
- **Remix:** gift mode, with a payload of your own photo and a friend's name on the goal.
- **IP:** Med–High on look; the mechanic is generic.
- **Refs:** [S17][S18][S39]

**A3. Remove-the-blocks**
- **Rule:** Tap blocks to delete them so that "keep" pieces stay on screen and "drop" pieces fall off, or so a target lands on a pad.
- **Fun:** Predicting the collapse, in two or three taps.
- **Fit:** 5/5.
- **Boost:** `sample` themes; org `db` for a "fewest taps" board.
- **Content:** CSIM + search.
  1. Generate random stacks.
  2. Simulate all tap orders up to depth 3 (about 10³ runs).
  3. Keep levels with few winning orders, then PERTURB them.
- **Levers:** taps allowed, block materials (static, bouncy, glass), a timer.
- **Remix:** block shapes from emoji or letters ("knock my name down").
- **IP:** Low. Use generic naming.
- **Refs:** [S19]

**A4. Stack-and-balance tower** (avoid Jenga and branded tower games)
- **Rule:** Drop the given pieces on a base. The tower must stay above a height line for 3 s.
- **Fun:** Tension and physical intuition.
- **Fit:** 5/5. Drag to position, tap to rotate.
- **Boost:** `room` turn-taking ("don't topple it") for owners and their orgs.
- **Content:** SEED piece queues. Max-height mode needs no proof. "Fill the silhouette" mode needs a PERTURB-checked reference.
- **Levers:** piece shapes (polyomino outlines), friction, wind, preview length.
- **Remix:** pieces drawn by the user, themes.
- **IP:** Low–Med.
- **Refs:** [S19]

**A5. Torque balance beam** (the physical twin of logic-math E7 [S3])
- **Rule:** Place weights on a pivoted beam so it balances (Σ m·d = 0), or so it tips and rolls a ball to a target.
- **Fun:** Discovering the law of moments by play.
- **Fit:** 5/5. Snap positions.
- **Content:** DSIM with integer masses and positions. Uniqueness by enumeration. Physics only animates the result.
- **Levers:** unknown masses, nested beams, a limited weight set.
- **Remix:** classroom sets.
- **IP:** Low.
- **Refs:** [S3]

**A6. Projectile / slingshot** (avoid Angry Birds characters, slingshot and pig-fort trade dress; generic artillery is fine)
- **Rule:** Choose angle and power to hit targets or topple a structure.
- **Fun:** Arc prediction.
- **Fit:** 5/5.
- **Boost:** `room` turn-based duel (org only).
- **Content:** The closed-form ballistic equation gives the exact angle window for each target. Require a window of at least 1.5°. Use CSIM only for structures.
- **Levers:** wind, preview-dot length, moving targets, shots.
- **Remix:** themes, "hit my friend's castle".
- **IP:** Med (look).
- **Refs:** —

**A7. One-shot bank shot** (billiards and mini-golf geometry)
- **Rule:** One stroke. The ball must bank off cushions or bumpers into the hole.
- **Fun:** A trick-shot "whoa".
- **Fit:** 5/5.
- **Content:** DSIM for ideal reflections: the mirror-image method unfolds the table to give exact bank angles. CSIM with friction only for the "real" variant.
  - Generate by computing the set of successful angles, then keep levels whose winning window is at least X°.
- **Levers:** required banks, window width, moving bumpers, friction.
- **Remix:** course designer.
- **IP:** Low.
- **Refs:** cross-ref beam puzzles in [S2] B3.

**A8. Slice-to-drop**
- **Rule:** Swipe a straight cut. The pieces fall, and at least X% of the area must land in the bin. Variant: halve the area to within ±2%.
- **Fun:** Area estimation and the slicing feel.
- **Fit:** 5/5.
- **Content:** Polygon clipping [S2]. A bisecting line exists in every direction, by the intermediate value theorem (H, maths), so "halve it" levels are always solvable. Score by area error.
- **Levers:** cuts allowed, tolerance, shape complexity.
- **Remix:** cut your own drawn shape.
- **IP:** Low.
- **Refs:** [S2]

**A9. Truss bridge builder** (avoid World of Goo (2D Boy, 2008) goo balls [S41] and Poly Bridge (Dry Cactus, 2016) low-poly look [S42])
- **Rule:** Connect joints with beams and road within a budget. A load crosses, and members break above a stress limit.
- **Fun:** Engineering creativity; seeing the weak member glow.
- **Fit:** 3/5. Joint placement is precise. Use a snap grid and zoom.
- **Boost:** downloads (load-test GIF); `sample` critiques a design described as JSON; org `db` "cheapest bridge" board.
- **Content:** Verlet particles with stick constraints and relaxation [S17]. Stress is the per-constraint correction magnitude.
  - Terrains are hand-made. Price par comes from our own random-search optimiser.
  - PERTURB with the load's mass ±5%.
- **Levers:** budget, span, materials, anchor count, load type.
- **Remix:** terrain editor ("my town's river").
- **IP:** Med.
- **Refs:** [S17][S41][S42]

**A10. Rotate-the-world gravity maze** (avoid branded tilt-maze toys. Device motion is blocked [S1].)
- **Rule:** Rotate the board 90°. Everything slides along gravity until blocked. Get each ball into its hole.
- **Fun:** Global moves with interacting balls.
- **Fit:** 5/5. Two rotate buttons or a swipe.
- **Content:** DSIM on a grid. BFS gives optimal par. REV generation: scatter from the solved state with inverse moves, then keep levels whose BFS depth falls in the target band.
- **Levers:** number of balls, sticky tiles, one-way gates, ice.
- **Remix:** level editor with a live BFS "solvable in N" meter.
- **IP:** Low.
- **Refs:** [S1]

**A11. Fluid routing** (avoid Where's My Water? (Creature Feep / Disney, 2011) [S40] and its bathroom-alligator look)
- **Rule:** Dig soil, open valves or rotate pipes so enough liquid reaches the goal while avoiding hazards.
- **Fun:** Flowing water is mesmerising, and mixing is emergent.
- **Fit:** 4/5. Finger digging.
- **Content:** Grid "falling-sand" liquid (H7) in integer cells is deterministic and cheap. Validate the quantity reaching the goal with a margin of at least 20%.
  - LiquidFun's particle fluids sit on Box2D under a zlib-style licence [S79], but they are C++ with no maintained classic-script build (M).
- **Levers:** particle budget, evaporation, colour mixing, timed valves.
- **Remix:** themes (coffee, lava, paint).
- **IP:** Med.
- **Refs:** [S40][S77][S79]

**A12. Orbital slingshot**
- **Rule:** Launch a probe; planets bend its path. Reach the target or achieve orbit. Variant: place the planets yourself.
- **Fun:** Elegant, counter-intuitive curves.
- **Fit:** 5/5.
- **Content:** N-body motion with a fixed-step symplectic integrator. Leapfrog/velocity-Verlet keeps orbits stable (M, numerical-methods practice).
  - Generate by sweeping launch angle and speed, then keep levels with a single bounded success window.
- **Levers:** preview length, planet count, fuel nudges.
- **Remix:** design a solar system.
- **IP:** Low.
- **Refs:** [S16]

**A13. Field steering** (charges and magnets)
- **Rule:** Place fixed + and − charges so a moving charged puck threads a maze to the goal.
- **Fun:** Invisible forces made visible with field lines.
- **Fit:** 4/5.
- **Content:** Coulomb 1/r² forces with a fixed step, plus PERTURB. Levels are hand-made.
  - Prior art: PhET's "Electric Field Hockey". PhET licenses simulation *files* under CC BY 4.0, and source licences vary by repository [S80] (M, snippet). Take the idea, not assets.
- **Levers:** charge budget, walls, puck charge.
- **Remix:** classroom.
- **IP:** Low.
- **Refs:** [S80]

**A14. Timing drop**
- **Rule:** One tap releases a held object onto moving platforms, conveyors or a rotating wheel so that it ends in the goal.
- **Fun:** One-button rhythm.
- **Fit:** 5/5.
- **Content:** DSIM for platform motion (periodic, integer ticks). Physics only for the final settle. Success windows are computed exactly.
- **Levers:** window width, number of drops, platform speed.
- **Remix:** skins.
- **IP:** Low.
- **Refs:** —

**A15. Light and optics** (refraction, lenses, prisms, splitters; mirrors alone are spatial B3 [S2])
- **Rule:** Place and rotate glass blocks, prisms and lenses so coloured beams hit matching sensors (Snell's law).
- **Fun:** Real optics as play.
- **Fit:** 5/5. Tap to rotate in 15° steps.
- **Content:** Exact 2D ray tracing with angle snapping. REV from a solved layout. BFS over rotation states for ≤8 pieces [S2].
- **Levers:** refraction index, dispersion (colour split), piece count.
- **Remix:** "light up my initials".
- **IP:** Low.
- **Refs:** [S2]

### B. Chain reactions, marble runs and contraptions

**B1. Contraption builder** (do **not** use "Rube Goldberg": "Rube Goldberg & Rube Goldberg Machine Contest are registered trademarks of Rube Goldberg Inc.", and use "must be secured prior to use and requested in writing" [S35]. Avoid The Incredible Machine (Dynamix, 1993) [S37]. Generic: "chain-reaction machine", "contraption".)
- **Rule:** Place parts from an inventory (ramps, balls, levers, fans, ropes, pulleys, conveyors, balloons, scissors) so a cascade achieves a goal, such as "ring the bell".
- **Fun:** The long-cascade payoff and alternative solutions. Contests have run since Purdue's in 1949 [S36] (H).
- **Fit:** 3/5. Many parts with precise placement. Use a snap grid and a parts drawer.
- **Boost:**
  - downloads: replay GIF, the core share loop
  - LLM+V: `sample` writes a whimsical goal and part list, and the page verifies a reference build
  - org `db`: gallery
- **Content:** CSIM on a grid-snapped layout, plus scripted triggers to break chaos (validation recipe, item 6). Hand-made levels with a reference solution and PERTURB.
- **Levers:** inventory size, fixed parts, minimum chain length, "use every part".
- **Remix:** sandbox, "build a machine that does X". This is the highest remix value in the atlas.
- **IP:** Med (names and part art).
- **Refs:** [S19][S35][S36][S37]

**B2. Domino layout**
- **Rule:** Place a limited number of dominoes to carry a topple from the trigger to every target, through branches, AND-junctions and stairs.
- **Fun:** The cascade.
- **Fit:** 4/5.
- **Content:** DSIM: a topple-propagation graph. Domino i knocks domino j if their gap is ≤ height and the angle is within a cone, with tick timing for AND-junctions.
  - Physics is cosmetic only. Our CSIM 14-domino chain flipped outcome in 13% of runs at ±1e-9 px [S19].
- **Levers:** count, branches, timing gates, gaps.
- **Remix:** "spell your name in dominoes", then watch it fall.
- **IP:** Low.
- **Refs:** [S19]

**B3. Marble-run track builder** (avoid GraviTrax (Ravensburger; US reg. 5435526 [S43], snippet) and its hex-tile look)
- **Rule:** Place track tiles (straight, curve, drop, splitter, switch, lift) on a grid so marbles from sources reach cups by colour or order.
- **Fun:** Building, then watching. A toy feel.
- **Fit:** 5/5. Tile grid, tap to rotate.
- **Boost:** downloads (GIF); `#hash` share codes for tracks.
- **Content:** DSIM. Tiles are graph edges, marbles move one tile per tick, and switches toggle. Exhaustive or BFS solving over the tile inventory gives par. CSIM is cosmetic.
- **Levers:** inventory, colours, switch logic, timing ("arrive in this order").
- **Remix:** sandbox, track gallery, themes (candy, space).
- **IP:** Med (trade dress); the mechanic is generic.
- **Refs:** [S43]

**B4. Marble logic board** (avoid the "Turing Tumble" name and parts look. Prior art: the Digi-Comp II, John Godfrey, 1965, E.S.R. Inc. [S33].)
- **Rule:** Balls fall through a pegboard of ramps, toggling bits, crossovers, interceptors and gear-linked bits. Program the board so the output matches a target (count to 5, alternate colours, add two numbers).
- **Fun:** Building a computer from marbles.
  - Turing Tumble's model is P-complete, and an infinite-board extension is Turing-complete [S32].
  - Aaronson showed the Digi-Comp II model is CC-complete [S33] (H).
- **Fit:** 5/5.
- **Content:** DSIM, exact. Targets come from small functions. Verify by simulation; par is the part count.
- **Levers:** allowed parts, part budget, ball supply.
- **Remix:** challenge editor, "make a machine that spells my age in binary".
- **IP:** Med–Low (the name and look are owned; the logic is not).
- **Refs:** [S32][S33]

**B5. Billiard-ball logic**
- **Rule:** Place fixed bumpers so balls entering at input ports collide and leave at outputs that compute AND, OR, NOT-with-constant or a Fredkin gate.
- **Fun:** Computation from collisions. Fredkin and Toffoli's 1982 reversible "conservative logic" model [S34] (H).
- **Fit:** 4/5.
- **Content:** DSIM on a lattice: 45° moves and unit-time collisions. Verify with all 2ⁿ inputs.
- **Levers:** bumper budget, timing, gate type.
- **Remix:** classroom.
- **IP:** Low.
- **Refs:** [S34]

**B6. One-tap cascade**
- **Rule:** Place one trigger (or k triggers) in a field of drifting items. Each triggered item triggers neighbours within a radius. Maximise the count, or reach the target.
- **Fun:** Instant, explosive and readable.
- **Fit:** 5/5.
- **Content:** DSIM: seeded drift on integer ticks and a graph of trigger radii. Brute force over grid trigger positions gives the daily optimum.
- **Levers:** radius, item speed, required percentage.
- **Remix:** palettes, sounds.
- **IP:** Low.
- **Refs:** —

### C. Mechanisms: gears, pulleys, linkages, locks, trains

**C1. Gear train connect**
- **Rule:** Place gears from an inventory on pegs so the input drives the output at the target direction and speed.
- **Fun:** Meshing teeth and ratio arithmetic.
- **Fit:** 5/5. Pegs give snap.
- **Content:** DSIM on the mesh graph. The speed ratio follows the tooth counts. Each external mesh reverses direction, so idlers change direction but not ratio [S45] (H). Backtracking finds a solution and the minimal gear count.
- **Levers:**
  - target ratio (for example 3:2 from 8/12/16/24 teeth)
  - compound gears (two gears sharing an axle)
  - belts (no reversal)
  - limited pegs
- **Remix:** clock-maker theme, user-set ratio.
- **IP:** Low.
- **Refs:** [S45]

**C2. Jam-free gear network**
- **Rule:** Add gears so that *every* gear turns, and the marked ones turn the required way.
- **Fun:** Graph theory in disguise. An odd cycle of meshed external gears locks (a direction-parity argument; H, reasoning).
- **Fit:** 5/5.
- **Content:** DSIM. Two-colouring by BFS checks for jams and gives directions. Generate random peg layouts and count completions for uniqueness.
- **Levers:** graph size, fixed gears, required directions, peg scarcity.
- **Remix:** a "make it spin" toy.
- **IP:** Low.
- **Refs:** [S45]

**C3. Pulley lift (block and tackle)**
- **Rule:** Thread a rope through fixed and moving pulleys so a capped pull force lifts the load.
- **Fun:** The "aha" that more pulleys trade distance for force. Ideal mechanical advantage = the number of supporting rope parts [S46] (H).
- **Fit:** 4/5. Threading UI.
- **Content:** DSIM, symbolic: count segments, optionally with per-pulley friction loss. Enumerate threadings for par.
- **Levers:** force cap, pulley count, rope length, counterweights.
- **Remix:** classroom.
- **IP:** Low.
- **Refs:** [S46]

**C4. Linkage designer**
- **Rule:** Adjust link lengths and pivots of a four-bar (later a six-bar) so a coupler point traces a target curve, or the output rocks through a target angle.
- **Fun:** Mesmerising motion; real engineering.
- **Fit:** 4/5. Drag joints.
- **Content:** Kinematics only (circle intersections each frame), so it is exact and deterministic.
  - Grashof: if S+L ≤ P+Q, the shortest link can fully rotate [S47] (H).
  - Score by Hausdorff distance to the target path.
- **Levers:** link count, tolerance, target complexity.
- **Remix:** the user draws the target path; walking-machine designer.
- **IP:** Low.
- **Refs:** [S47]

**C5. Lock-mechanism deduction**
- **Rule:** An abstract pin or wheel-pack lock gives feedback per probe (binding order, click positions). Deduce the combination in the fewest probes.
- **Fun:** Tactile deduction.
- **Fit:** 5/5.
- **Content:** DSIM with a SEED-hidden code. An information-theoretic par comes from a minimax solver over the probe tree.
- **Levers:** pins, feedback noise, probe budget.
- **Remix:** themes (safe, vault, diary).
- **IP:** Low. Keep it abstract, not a picking tutorial.
- **Refs:** —

**C6. Chinese rings** (baguenaudier: a public-domain disentanglement puzzle, cited by Pacioli in 1509 [S31])
- **Rule:** Ring k can move only if ring k−1 is on and all lower rings are off. Remove all n rings.
- **Fun:** Discovering recursion and Gray code (Lucas's solution).
- **Minimum moves:** (2^(n+1)−2)/3 for even n, (2^(n+1)−1)/3 for odd n [S31] (H). Under the single-ring rule above, a BFS matches the formula for n = 1…12 [S84]. Physical sets that let rings 1 and 2 move together need fewer moves, so state which rule the game uses.
- **Fit:** 5/5.
- **Content:** DSIM. Par is the formula.
- **Levers:** n, an optional binary display, an undo budget.
- **Remix:** skins (keys on a keyring).
- **IP:** Low.
- **Refs:** [S31]. Cross-ref Tower of Hanoi, logic-math F4 [S3].

**C7. Siding shuffle** (Inglenook-type train shunting. Credit Alan Wright's "Inglenook Sidings" and John Allen's "Timesaver" as classics [S48].)
- **Rule:** Using a locomotive and a short headshunt, rearrange wagons in sidings to make a train in a target order.
- **Fun:** Planning under capacity limits; toy-train charm.
- **Fit:** 4/5. Tap a wagon, then tap a destination.
- **Content:** DSIM. BFS gives optimal moves.
  - Classic parameters: w = 8 wagons, headshunt h = 3, sidings m₁ = m₂ = 3 and m₃ = 5.
  - Always solvable iff (h−1)+m₁+m₂+m₃ ≥ w+M, where M = max(h−1, m₁, m₂, m₃) [S49] (H).
  - Conditions (added in verification): Blackburn's Theorem 1 covers s sidings and assumes w < h+Σmᵢ and "natural" start and finish sets. The inequality is the whole story when w > 1, s > 1 and h > 1. With h = 1 the puzzle also needs s > 2, and w = 1 is always solvable [S49].
  - Use this as the editor's instant solvability meter, with those guard conditions coded in.
- **Levers:** siding lengths, wagon count, target length, run-around loops.
- **Remix:** track editor, "build my birthday train".
- **IP:** Low.
- **Refs:** [S48][S49]

### D. 3D: twisty, voxel, burr and perspective

**D1. Twisty cube, 2×2 and 3×3**
- **Names:** avoid "Rubik's". Rubik's Brand Ltd holds the word marks [S23]. The EU shape mark was cancelled because its black grid lines are "necessary to obtain the technical result consisting of the rotating capability" [S24] (H). The General Court also held that colour differences were not an essential characteristic of that mark [S24]. Use "twisty cube" or "3×3 turning cube", with a themed palette.
- **Rule:** Turn layers to restore each face.
- **Fun:** Deep mastery and algorithm learning.
- **Fit:**
  - 2×2: 4/5.
  - 3×3: 3/5. Swipe ambiguity at 360 px. Offer tap-face-then-arrow controls.
- **Boost:** `room` races on the same scramble (org); `sample` explains the next step; downloads (printable net).
- **Content:**
  - Random-state scrambles: cubejs's two-phase solver gives a ≤22-move solution, and its inverse is the scramble (checked in verification with `Cube.inverse`). The README quotes 4–5 s initialisation; we measured 1.2–1.3 s on Node 22. Use a Worker either way [S27][S84].
  - "Solve in n moves" dailies with IDA*-proven depth.
  - State counts: 43,252,003,274,489,856,000 for 3×3 [S23] and 3,674,160 for 2×2 [S25]. A complete 2×2 distance table fits in a typed array, so every daily can have an exact optimal par (M, engineering).
  - God's number: 20 half-turn and 26 quarter-turn for 3×3 [S22]; 11 and 14 for 2×2 [S25].
- **Render:** CSS `preserve-3d` with 26 cubies [S21], or Zdog [S6]. three.js 0.160 only if needed.
- **Levers:** size, scramble depth, picture cubes (centre orientation matters), timer.
- **Remix:** photo faces, palettes, "message cube" (letters on stickers).
- **IP:** Med.
- **Refs:** [S21][S22][S23][S24][S25][S26][S27]

**D2. Twisty minis** (1×3×3 "floppy", 2×2×1, 1×2×3)
- **Rule:** Like D1, but every turn is a 180° slab flip.
- **Fun:** A full solve in one to three minutes on a phone.
- **Fit:** 5/5. Tap an axis to flip; no 3D picking needed.
- **Content:** Full BFS of the state space at build time gives an exact God's number and distance-graded dailies (M; state counts not sourced, compute them).
- **Levers:** size, picture stickers.
- **Remix:** photo minis.
- **IP:** Low.
- **Refs:** [S26]

**D3. Other twisty polyhedra** (avoid the product names Pyraminx (Uwe Mèffert; introduced by Tomy in 1981 [S28]), Megaminx and Skewb [S23]. Generic: "tetrahedral twisty", "dodecahedral twisty".)
- **Rule:** Turn the faces or tips of a tetrahedron or dodecahedron.
- **Fun:** Variety for cube fans.
- **Fit:** 3/5. 3D picking.
- **Content:** The tetrahedral puzzle has 933,120 positions (ignoring tips) and God's number 11, counting each 120° or 240° turn as one move [S28] (H). A full BFS is feasible and gives optimal par: our sticker-model BFS ran in well under a minute in Node and reproduced the published distance table (1, 8, 48, … 2,457, 32) [S84]. Each tip adds up to one more move.
- **Levers:** shape, depth.
- **Remix:** palettes.
- **IP:** Med (names).
- **Refs:** [S23][S28]

**D4. 2D ring and disc rotation** (cross-ref spatial A7, Tatham's Twiddle [S2])
- **Rule:** Overlapping rings of tiles rotate. Restore the picture or colour pattern.
- **Fun:** Twisty group theory with clean 2D touch.
- **Fit:** 5/5.
- **Content:** REV scrambles. IDA* with pattern-database heuristics for small boards. Commutator hints.
- **Levers:** ring count, overlap size, picture vs colour.
- **Remix:** the user's photo split onto rings.
- **IP:** Low. Avoid product names.
- **Refs:** [S2]

**D5. Rolling cuboid** (avoid Bloxorz (Damien Clarke, 2007; 33 levels [S44], snippet) and its look. Cross-ref spatial B5, rolling cube [S2].)
- **Rule:** Roll a 1×1×2 block across tiles to stand it upright in the exit hole. Fragile tiles break under a standing block, and switches toggle bridges.
- **Fun:** The footprint depends on orientation.
- **Fit:** 5/5. Swipes; isometric SVG.
- **Content:** DSIM. State = (x, y, three orientations) × switch bits. BFS gives par. Generate by carving a random walk from the goal, adding traps, and BFS-checking.
- **Levers:** fragile tiles, switches, split blocks, par slack.
- **Remix:** level editor with a BFS meter.
- **IP:** Med (look).
- **Refs:** [S2][S44]

**D6. Polycube packing** (seven-piece cube in the style of Piet Hein's Soma, 1933. Avoid "Soma" and "Bedlam" as product names; generic: "seven-piece cube".)
- **Rule:** Assemble the pieces into a 3×3×3 cube or a target figure.
- **Fun:** A 3D jigsaw with many solutions. There are 240 distinct cube solutions, first enumerated by Conway and Guy [S29] (H). Our exhaustive search found 11,520 placements in total: 480 up to rotation and 240 up to rotation and reflection [S84].
- **Fit:** 3/5. 3D placement is hard on phones. Offer a layer-slice UI.
- **Boost:** db (org) "solutions found" album; downloads (printable pieces).
- **Content:** DLX [S3] with CANON24 dedupe. Generate figures from random sub-assemblies, then count solutions.
- **Levers:** pieces, target shape, "find k distinct solutions". 4×4×4 sets (13 pieces) for experts [S29].
- **Remix:** the target is the user's own voxel figure.
- **IP:** Low–Med.
- **Refs:** [S3][S29]

**D7. Burr disassembly**
- **Rule:** Slide sticks along the axes to take an interlocking burr apart, or to assemble it. The **level** is the number of moves needed to free the first piece.
- **Facts:** There are 119,979 solid six-piece burrs. Cutler showed the highest level with notchable pieces is 5 (139 such puzzles). The highest level for a multi-solution six-piece burr is 12 [S30] (H).
- **Fun:** Hidden internal voids and long move sequences.
- **Fit:** 3/5.
- **Content:** DSIM on voxel pieces. BFS over translations. Search random notch sets for high levels.
- **Levers:** level, piece count, a ghost view of hidden voids.
- **Remix:** engrave initials on the sticks.
- **IP:** Low.
- **Refs:** [S30]

**D8. 3D tap-out unblock**
- **Rule:** Each block in a 3D cluster points in a direction. Tap a block to slide it out if its path is clear. Clear the cluster.
- **Fun:** Quick ordering; a satisfying pop.
- **Fit:** 4/5. Rotate the view, then tap.
- **Content:** DSIM. REV generation (insert blocks in reverse order with clear paths) guarantees solvability. Difficulty = depth of the dependency graph.
- **Levers:** size, blocker density, mis-tap penalty.
- **Remix:** voxel art of the user's choice.
- **IP:** Med. Recent mobile hits use this genre; avoid their names and looks (unverified).
- **Refs:** —

**D9. Perspective alignment** (cross-ref spatial D8 [S2]. **High** IP risk for anything resembling Monument Valley.)
- **Rule:** Rotate an orthographic world in 90° steps. Gaps that line up in projection become walkable.
- **Fun:** Wonder.
- **Fit:** 3/5.
- **Content:** DSIM. Walkability is computed on the projected 2D grid, then BFS.
- **Levers:** rotation axes, path length.
- **Remix:** limited.
- **IP:** High (look).
- **Refs:** [S2]

**D10. Gravity maze in a box** (avoid branded 3D ball-maze toys)
- **Rule:** Rotate a voxel box in 90° steps. Marbles fall along gravity through internal tunnels to the exit.
- **Fun:** A 3D A10.
- **Fit:** 4/5. Rotate buttons and a cut-away view.
- **Content:** DSIM. BFS over 24 orientations × marble cells [S2].
- **Levers:** box size, marbles, one-way trapdoors.
- **Remix:** editor.
- **IP:** Low–Med.
- **Refs:** [S2]

### E. Circuits and logic

**E1. Gate builder against a truth table** (avoid NandGame and Turing Complete (LevelHead, Oct 2021) [S53] names and level text. "All Nand to Tetris materials and tools and every item appearing in this website" are CC BY-NC-SA 3.0 Unported, and the authors ask that project solutions not be posted publicly [S52] (H; page read in full during verification). Do not reuse their specs, tests or chip sequence.)
- **Rule:** Wire the allowed gates to implement a target truth table.
- **Fun:** Complexity from one primitive. NAND alone is enough (Sheffer, 1913). XOR takes 4 NANDs [S50] (H).
- **Fit:** 4/5. Use a column layout or netlist rows rather than free wiring.
- **Boost:** LLM+V: `sample` proposes "a doorbell that rings if exactly two buttons are pressed", and the page checks the table. Org `db` minimum-gate board.
- **Content:** DSIM with exhaustive 2ⁿ checks. Minimal gate par by brute force for n ≤ 4.
- **Levers:** allowed gate set, gate budget, depth (delay) budget.
- **Remix:** custom targets.
- **IP:** Low.
- **Refs:** [S50][S52][S53]

**E2. Build-a-computer ladder**
- **Rule:** NOT → AND → XOR → half adder → full adder → 4-bit adder → ALU → register → counter. Each solved part becomes a reusable component.
- **Fun:** "I built a computer."
- **Fit:** 3/5. A long arc that needs persistence.
- **Boost:** `artifact` stores progress; `downloads` for a certificate.
- **Content:** As E1, with hierarchical components.
- **Levers:** budgets per stage.
- **Remix:** limited.
- **IP:** Med. The ladder is textbook; avoid copying any course's sequence, names or text [S52].
- **Refs:** [S50][S52]

**E3. Switches and lamps**
- **Rule:** Set switches, or add wires, so exactly the target lamps light (series and parallel logic). Variant: a black box, where you find which switch drives which lamp in the fewest tests.
- **Fun:** Electrical intuition and deduction.
- **Fit:** 5/5.
- **Content:** DSIM over a Boolean graph. Black-box par by minimax.
- **Levers:** lamps, two-way switches, hidden wiring.
- **Remix:** "wire my house" theme.
- **IP:** Low.
- **Refs:** [S80] (inspiration)

**E4. Karnaugh cover**
- **Rule:** Cover every 1 on a 4×4 map with the fewest power-of-two rectangles, with wraparound.
- **Fun:** Visual packing that is secretly algebra.
- **Fit:** 5/5.
- **Content:** DSIM. Exhaustive minimum cover for ≤4 variables. Daily SEED functions.
- **Levers:** don't-cares, 5-variable double maps.
- **Remix:** classroom.
- **IP:** Low.
- **Refs:** —

**E5. Sorting networks**
- **Rule:** Place comparators between horizontal wires so any input comes out sorted. Use as few comparators, or as few layers, as possible.
- **Fun:** Par chasing against proven optima.
- **Facts:**
  - Size-optimal counts for n = 1…12 are 0, 1, 3, 5, 9, 12, 16, 19, 25, 29, 35, 39. Optimality of 25 and 29 (n = 9, 10) was proven in 2014, and of 35 and 39 (n = 11, 12) in 2020 (Harder, arXiv:2012.04400).
  - Depth optima are known up to n = 17.
  - The 0-1 principle lets you verify with 2ⁿ binary inputs [S51] (H).
- **Fit:** 4/5. At 360 px, use about 8 wires.
- **Content:** DSIM.
- **Levers:** n, size vs depth goal, given prefix.
- **Remix:** classroom.
- **IP:** Low.
- **Refs:** [S51]

**E6. Two-layer wire routing**
- **Rule:** Connect pin pairs on a grid using two layers. Vias cost points, and wires may not cross within a layer.
- **Fun:** Circuit-board neatness.
- **Fit:** 4/5.
- **Content:** DSIM. A SAT-style backtracking solver gives the minimum vias. Cross-ref pair paths, logic-math C3 [S3].
- **Levers:** layers, via cost, grid size.
- **Remix:** themes.
- **IP:** Low.
- **Refs:** [S3]

### F. Programming puzzles

**F1. Instruction-slot grid robot** (avoid Lightbot (Danny Yaroslavski) [S55] and its look. Karel (Pattis, 1981; five primitives: move, turnLeft, …) [S54] is the academic ancestor.)
- **Rule:** Fill a few instruction slots (forward, turn, jump, light, call P1/P2) so the robot lights every target.
- **Fun:** Loops and recursion by stealth; compression.
- **Fit:** 5/5. Tap a palette to fill slots.
- **Boost:**
  - `room`: pair mode, one writes and one predicts (org)
  - `sample`: "explain why my program fails" from the trace JSON
  - org `db`: fewest-slots board
- **Content:**
  - "Program-first" generation: random structured programs with procedures run on an empty grid, and the trace becomes the level. Solvable and compressible by construction.
  - Iterative-deepening search over short programs gives par (M, engineering).
- **Levers:** slot counts, procedure count, conditionals on tile colour, stack depth.
- **Remix:** themes, an editor that uses program-first generation.
- **IP:** Low–Med (look).
- **Refs:** [S54][S55]

**F2. Visual blocks (Blockly)** (Blockly Games, Apache-2.0, is prior art [S62])
- **Rule:** Snap blocks (repeat, if-path-ahead, while) to steer a character through a maze, or to draw.
- **Fun:** A first real program.
- **Fit:** 3/5 on phones (block drag at 360 px is cramped) and 5/5 on desktop.
- **Content:**
  - Blockly 13.5.0 UMD [S4][S6].
  - Generate JS and step it with JS-Interpreter, so blocks highlight as they run [S63].
  - Mazes from Wilson's algorithm [S2].
- **Levers:** block budget, available blocks.
- **Remix:** teacher-made mazes and goals.
- **IP:** Low (Apache-2.0; credit Blockly).
- **Refs:** [S2][S4][S6][S62][S63]

**F3. Turtle reproduction** (Logo turtle graphics; Papert added turtles to Logo in the late 1960s [S61])
- **Rule:** Write a short program (repeat, forward, turn, pen) that draws the target figure. Score by program length.
- **Fun:** Geometric loops with beautiful output.
- **Fit:** 4/5. Use a token keyboard, not free typing.
- **Boost:** downloads (SVG or PNG of the drawing); `sample` names the figure.
- **Content:** Generate random short programs, render them, and dedupe by canonical drawing. Accept answers by rasterised IoU ≥ 0.98 [S2]. Par = the generator's program length.
- **Levers:** token budget, nesting depth, colour commands.
- **Remix:** draw your own target and share it as a challenge.
- **IP:** Low.
- **Refs:** [S2][S61]

**F4. Mailbox assembly** (avoid Human Resource Machine (Tomorrow Corporation, 2015): office workers, look, level text [S57][S53]. The underlying model is the Little Man Computer (Madnick, 1965; 100 mailboxes, 3-digit instructions) [S56].)
- **Rule:** A tiny instruction set (IN, OUT, COPYTO, COPYFROM, ADD, SUB, JUMP, JUMPZ, JUMPNEG) transforms an input stream into the expected output.
- **Fun:** Real programming with no syntax. HRM scored size and speed separately, and meeting both "may be mutually exclusive", which is the replay hook [S57] (H).
- **Fit:** 4/5. Drag-to-reorder list; jumps drawn as arrows.
- **Boost:** `sample` debugging coach; org `db` size and speed histograms.
- **Content:** TESTS (randomised inputs per task plus edge cases) and a reference program. LLM+V: `sample` proposes a task and a reference solution, and the page runs both against TESTS.
- **Levers:** instruction set, memory slots, size and speed targets.
- **Remix:** custom tasks.
- **IP:** Med (look); the mechanic is generic.
- **Refs:** [S53][S56][S57]

**F5. Multi-node assembly** (avoid TIS-100 and SHENZHEN I/O (Zachtronics) [S58][S53])
- **Rule:** A grid of tiny CPUs, each with a few registers and instructions, talks through ports to build a pipeline.
- **Fun:** Parallelism and deadlock-hunting.
- **Prior art:** TIS-100 used 12 nodes with 15 instructions each, ranked by nodes, instructions and cycles [S58] (H). Choose different numbers.
- **Fit:** 3/5. Phones need a tap-insert instruction keyboard.
- **Content:** TESTS. Deterministic tick semantics.
- **Levers:** nodes, instructions per node, port topology.
- **Remix:** custom tasks.
- **IP:** Med.
- **Refs:** [S53][S58]

**F6. Tape machine** (avoid product names. The Turing-machine model is public.)
- **Rule:** Lay out states on a grid that read a tape or queue of coloured symbols, then accept, reject or rewrite.
- **Fun:** Deep computer science made tactile.
- **Fit:** 4/5.
- **Content:** TESTS from a language spec, plus adversarial short strings.
  - Bonus "longest-running 2- or 3-state machine" challenges echo the busy beaver. S(5) = 47,176,870 steps was proven in 2024 by an online collective [S66] (H). The Busy Beaver Challenge announced the Coq-checked proof on 2 Jul 2024 [S85], and our simulation of the champion machine halts after exactly 47,176,870 steps with 4,098 ones [S84].
- **Levers:** states, symbols, tape vs queue.
- **Remix:** custom languages.
- **IP:** Low.
- **Refs:** [S66]

**F7. Finite-automaton designer**
- **Rule:** Draw states and transitions so the machine accepts exactly a target language (for example "binary numbers divisible by 3").
- **Fun:** Elegant minimal machines.
- **Fit:** 4/5.
- **Content:** An exact equivalence check by product construction or minimisation. No test sampling needed (H, standard automata theory).
- **Levers:** state budget, alphabet, language family.
- **Remix:** classroom.
- **IP:** Low.
- **Refs:** —

**F8. String rewriting**
- **Rule:** Write ordered rules (for example `ba→ab`) that transform any input into the target: sort it, reverse it, double it, count in unary.
- **Fun:** Turing-complete with almost no syntax. Markov algorithms are Turing-complete [S65] (H).
- **Fit:** 5/5. Short text.
- **Content:** TESTS with step limits. Par = rule count.
- **Levers:** rule budget, alphabet, step limit.
- **Remix:** custom tasks.
- **IP:** Low. Avoid commercial rewrite-game titles.
- **Refs:** [S65]

**F9. Parallel manipulators** (avoid SpaceChem's two-waldo 10×8 grid [S60] and Opus Magnum's alchemy hex look [S59])
- **Rule:** Program two or more arms (rotate, grab, drop, pivot) on a grid to assemble products from inputs. A collision crashes the run.
- **Fun:** Choreography. Opus Magnum ranked cost, cycles and area, and was built so players could share GIFs [S59] (H).
- **Fit:** 3/5. Timeline editing on a phone is cramped.
- **Boost:** downloads (GIF); org `db` three-metric histograms.
- **Content:** DSIM with TESTS. Ship a precomputed par distribution for gallery viewers.
- **Levers:** arms, instruction budget, area cap.
- **Remix:** theme (kitchen, LEGO-like bricks without brand).
- **IP:** Med–High (look).
- **Refs:** [S59][S60]

**F10. Scheduling code** (elevators, traffic lights; prior art Elevator Saga (MIT, 2015) [S64])
- **Rule:** Write JavaScript callbacks that move N passengers within a time or move budget.
- **Fun:** Real code against a real-feeling system.
- **Fit:** 2/5 on phones (typing) and 4/5 on desktop.
- **Boost:** `sample` as a code coach. This is the most natural `sample` use in this atlas.
- **Content:** SEED passenger streams. User code runs in JS-Interpreter with a step budget and no `eval` [S63]. Whether `'unsafe-eval'` works is unknown [S1].
- **Levers:** load, budget, elevator count.
- **Remix:** new scenarios.
- **IP:** Low.
- **Refs:** [S1][S63][S64]

### G. Automation and factory

**G1. Conveyor routing** (avoid Factorio (Wube; 1.0 on Steam, 14 Aug 2020 [S53]) art and terms)
- **Rule:** Lay belts, splitters, mergers and priority junctions so items reach sinks at the target rates.
- **Fun:** Flow and the hum of a working factory.
- **Fit:** 4/5. Tile grid.
- **Content:** DSIM with tick-based items. Steady-state rates are computed analytically. Puzzles: "feed three sinks 2:1:1 from one source".
- **Levers:** tile inventory, rates, crossing rules.
- **Remix:** sandbox.
- **IP:** Low–Med.
- **Refs:** [S53]

**G2. Shape factory** (avoid shapez (Tobias Springer, 2020 [S53]): its code is GPL-3.0 [S67], so do not copy code or look)
- **Rule:** Cut, rotate, stack and paint shapes on belts to deliver a target shape.
- **Fun:** Composition through operations.
- **Fit:** 4/5.
- **Content:** DSIM. REV generates targets from a random operation tree, so they are reachable by construction. Par = operation count.
- **Levers:** operation set, belt space, throughput requirement.
- **Remix:** the target is the user's logo, as quadrant colours.
- **IP:** Med.
- **Refs:** [S53][S67]

**G3. Production ratio planner**
- **Rule:** Given recipes with rates, choose machine counts so the output hits a target exactly with no waste.
- **Fun:** LCM puzzles that feel like engineering.
- **Fit:** 5/5. Number steppers.
- **Content:** DSIM with exact rational arithmetic. Small integer programs give the minimum machine count.
- **Levers:** recipe depth, by-products, power cap.
- **Remix:** themes (bakery, potion shop).
- **IP:** Low.
- **Refs:** —

**G4. Item sorter**
- **Rule:** Place filters and sensors ("if red, go left") so a mixed stream ends in the correct bins.
- **Fun:** A decision tree built as a machine.
- **Fit:** 5/5.
- **Content:** DSIM with TESTS (random streams). Par = filter count. Equivalent to a minimal decision tree.
- **Levers:** attributes, filter types, bins.
- **Remix:** sort the user's own categories (vocabulary, chores).
- **IP:** Low.
- **Refs:** —

### H. Cellular automata

**H1. Life objectives** (say "Life" or "Conway's Life". Avoid the board-game brand "The Game of Life" (Milton Bradley 1860/1960; Hasbro since 1984) [S69].)
- **Rule:** B3/S23: a cell is born with exactly 3 neighbours and survives with 2 or 3 [S68]. Place at most k cells so that after N generations a target appears, the board is empty, or a marked cell is alive. Or design a still life.
- **Fun:** Emergent surprise. First published by Gardner in October 1970 [S68] (H).
- **Fit:** 4/5. 44 px cells allow about 8 columns at 360 px. Use pinch-zoom, or bigger boards with a lens.
- **Content:** DSIM. Brute force over placements (for example C(64,3) = 41,664) proves uniqueness and par.
  - The Life Lexicon is CC BY-SA 3.0 [S70]: cite its facts and names, but do not copy its text.
- **Levers:** k, N, board size, rule variants (other B/S strings).
- **Remix:** "make a pattern that writes my initial".
- **IP:** Low–Med (name).
- **Refs:** [S68][S69][S70]

**H2. Find the parent**
- **Rule:** Given a pattern, place cells whose next generation is exactly that pattern.
- **Fun:** Time-reversal detective work. Some patterns have no parent ("Garden of Eden" orphans). The first explicit Life example (9×33) was found in 1971. In two dimensions, deciding whether a rule has a Garden of Eden is undecidable [S71] (H).
- **Fit:** 4/5.
- **Content:** Pick a random parent, compute the child, and check that other parents are absent with a backtracking or SAT search within the frame.
- **Levers:** size, number of allowed parents, the "prove it's an orphan" mode.
- **Remix:** limited.
- **IP:** Low.
- **Refs:** [S71]

**H3. Rule detective (elementary automata)**
- **Rule:** Watch rows evolve and infer the 8-bit rule by toggling the 8 neighbourhood outputs.
- **Fun:** A pure induction daily.
- **Facts:** 256 rules form 88 inequivalent classes under mirroring and black-white complement, and 64 rules are amphichiral [S72]. Rule 110 is Turing-complete (Cook, 2004) [S73] (H). Both counts were re-derived by enumeration in verification [S84].
- **Fit:** 5/5.
- **Content:** SEED the rule and start row. Hide rows to raise difficulty. Every rule's output is exact.
- **Levers:** visible rows, random vs single-cell start, two-state vs three-state rules.
- **Remix:** palette, then print the evolved pattern as a poster (downloads).
- **IP:** Low.
- **Refs:** [S72][S73]

**H4. Wire-signal circuits (Wireworld)**
- **Rule:** Four states. A conductor becomes an electron head if exactly 1 or 2 neighbours are heads [S74]. Paint conductors to build diodes, gates and clocks that meet a spec.
- **Fun:** Electronics in pixels. Turing-complete (Silverman, 1987) [S74] (H).
- **Fit:** 4/5. Cell painting.
- **Content:** DSIM with TESTS (input pulse trains).
- **Levers:** cell budget, timing windows.
- **Remix:** neon themes.
- **IP:** Low.
- **Refs:** [S74]

**H5. Ant prediction** (Langton's ant, 1986)
- **Rule:** Predict where the ant is, or a cell's colour, after N steps. Variant: pre-paint k cells so the ant reaches a goal.
- **Fun:** Order from chaos. On a white grid the ant wanders chaotically, then builds a 104-step "highway" after 9,977 steps [S75] (H). Our simulation agrees: the move sequence is periodic with period 104 from move 9,977 on [S84].
- **Fit:** 5/5.
- **Content:** DSIM. Multi-colour "turmites" (LR strings) for variety [S75].
- **Levers:** N, colours, obstacles.
- **Remix:** palettes, posters.
- **IP:** Low.
- **Refs:** [S75]

**H6. Sandpile toppling**
- **Rule:** A cell holding 4 grains topples one grain to each neighbour. Add the fewest grains to reach a target stable pattern.
- **Fun:** Avalanches. The result is independent of toppling order (Dhar's abelian property), which keeps the puzzles fair (Bak–Tang–Wiesenfeld, 1987) [S76] (H).
- **Fit:** 5/5.
- **Content:** DSIM. BFS or ILP for minimum additions on small grids.
- **Levers:** grid size, thresholds, sinks.
- **Remix:** fractal posters (downloads).
- **IP:** Low.
- **Refs:** [S76]

**H7. Falling-sand alchemy**
- **Rule:** Particle elements interact (water + lava → stone). Puzzles: produce a goal material or fill a vessel. Also works as a sandbox.
- **Fun:** Emergent material play. The genre began with a 2005 Java applet on a Japanese blog [S77].
- **Fit:** 4/5. Typed-array grids; keep around 200×300 cells on phones (M).
- **Content:** DSIM with a fixed update order (randomness from SEED only). Hand-made goals.
  - Prior art: Sandspiel (MIT) and The Powder Toy (GPL-3.0) [S78]. Copy nothing from the GPL project.
- **Levers:** element palette, quantities, timers.
- **Remix:** "invent an element" (`sample` proposes rules as JSON, the page validates them).
- **IP:** Low.
- **Refs:** [S77][S78]

*Cross-referenced elsewhere, not repeated:* toggle grids (logic-math D4), water jugs (F3), Tower of Hanoi (F4), balance mobiles (E7) [S3]; beam and mirrors (B3), rolling cube (B5), isometric builder (D3), three-shadow sculpture (D5) [S2].

### Ranked top-15 for @puzzle

The score is fun × artifact fit × remix value × (low IP risk), with a bonus for exact (DSIM) verification. The ranking is a judgement call based on the entries above.

| Rank | Mechanic (working name) | Rationale |
|---|---|---|
| 1 | **Gearbox: connect and jam-free gears** (C1 + C2) | Exact graph simulation, satisfying motion, ratio maths for classrooms, a clock-maker remix. No brand owns gears. |
| 2 | **Marble track builder** (B3, with B4 logic levels later) | Toy appeal with discrete, provable levels. The sandbox plus `#hash` track codes make a natural remix. Keep the look distinct from GraviTrax. |
| 3 | **Instruction-slot robot** (F1) | Program-first generation guarantees solvable, compressible levels. Fit 5. Strong for teachers and parents. |
| 4 | **Rotate-the-world gravity maze** (A10) | BFS par, two-button input, live solvability meter in the editor. Replaces tilt, which the sandbox blocks. |
| 5 | **Rope swing and cut** (A2) | Top-tier fun from a 200-line Verlet solver. Timing windows are validated by PERTURB. Gift reskins. Avoid the famous look. |
| 6 | **Rolling cuboid** (D5) | Tiny state space, exact BFS, isometric SVG, endless procedural levels. |
| 7 | **Rule detective** (H3) | A 20-second daily with exact answers and poster output. 88 rule classes give years of variety. |
| 8 | **Twisty minis and 2×2 photo cube** (D2/D1) | CSS 3D with no WebGL. Full-BFS optimal par. Photo faces are a gift remix. Generic naming avoids the "Rubik's" word marks. |
| 9 | **Contraption builder** (B1) | The highest remix value (sandbox, GIF replays). Fit 3 and chaos risk keep it at 9. Never use "Rube Goldberg". |
| 10 | **Domino layout** (B2) | Discrete topple graph for correctness with physics as eye candy. "Spell your name in dominoes". |
| 11 | **Draw-to-solve** (A1) | Creative and open-ended. Generous basin goals and PERTURB make it shippable. |
| 12 | **Bank shot** (A7) | Exact mirror-image geometry gives fair windows. A course editor for remixes. |
| 13 | **Sorting networks** (E5) | Proven optimal par for n ≤ 12 and a 2ⁿ verifier. Unique in casual galleries. |
| 14 | **Siding shuffle** (C7) | Toy-train charm, BFS par and a published solvability formula for the editor. |
| 15 | **Life objectives and find-the-parent** (H1/H2) | A famous public-domain automaton with brute-force-provable puzzles. Mind the board-game name. |

Honourable mentions:
- Gate builder (E1) and mailbox assembly (F4): strong, but more UI.
- Chinese rings (C6).
- Sandpile (H6).
- Slice-to-drop (A8).
- Shape factory (G2).
- Turtle reproduction (F3).
- Bridge builder (A9): fit 3.
- Wireworld circuits (H4).

---

## Implications for @puzzle

1. **Build two shared engines, not 65 games.**
   - **Discrete kit (DSIM):** grid, tick loop, SEED, BFS/IDA*/DLX in a Worker, replay as inputs, `#hash` level codes. It serves about 45 entries.
   - **Physics shell (CSIM):** a wrapper around matter.js 0.20.0 (or planck.js 1.5.1 when joints are needed). It provides a fixed timestep, `Common._seed` reset, a goal-predicate DSL (zone + dwell time), an input recorder and the PERTURB validator from the recipe above. It serves the A and B families.
2. **Pin versions in the skill.** Per the two-week rule [S1]:
   - cdnjs `matter-js/0.20.0`, cdnjs `planck-js/1.5.1`
   - jsDelivr `zdog@1.1.3`, cdnjs `three.js/0.160.0` (only for free-form 3D; 0.160.1 is byte-identical)
   - cdnjs `blockly/13.5.0`, jsDelivr `cubejs@1.3.2`, jsDelivr `poly-decomp@0.3.0`
   - Re-check dates before each publish.
3. **No level ships without a verifier.**
   - DSIM levels carry a solver-proven par.
   - CSIM levels carry a PERTURB report (success rate, margin, timestep check). The experiment [S19] showed that a plausible-looking cup level fails in a quarter of runs from a 1e-12 px change.
   - The skill should refuse to publish a CSIM level below 99% success.
4. **Scores and races.**
   - **Exact games** (DSIM): replays are reproducible, so org leaderboards in `db` and `room` races can be trusted.
   - **Physics games:** treat scores as local or self-reported. If cross-device fairness becomes essential, probe WASM and evaluate Rapier `-deterministic` [S9][S10].
5. **Gallery-first design.** Every template must be complete with zero capabilities [S1]. Social features (histograms, shared solution albums) are bonuses for orgs and for owners of copies. For the gallery, embed precomputed par histograms from our bots.
6. **3D on phones.**
   - Default to CSS 3D or Zdog. Use three.js 0.160 only for shadows or free meshes. Batch draw calls and handle context loss [S20].
   - Offer non-gesture controls (tap face + arrow) for all twisty puzzles.
   - Remember that three.js ≥0.161 needs module imports that are unprobed [S1].
7. **The "level editor with a live solvability meter" is the signature remix of this domain.** It covers marble tracks, gravity mazes, rolling blocks, trains (Blackburn's formula [S49]), gears and twisty minis. "Make your own" becomes "make a level that provably works".
8. **`sample` roles that fit here:**
   - LLM+V level and task proposals (gate truth tables, programming tasks, contraption goals), always machine-checked
   - code coaching for F4–F10
   - explaining the next step of a twisty solve
   - Never let `sample` judge physics success.
9. **Naming checklist for the skill** (generic alternatives in brackets):
   - Rube Goldberg [contraption, chain-reaction machine]
   - Rubik's [twisty cube]
   - GraviTrax [marble track]
   - Turing Tumble [marble logic]
   - Cut the Rope [rope swing]
   - Bloxorz [rolling block]
   - Pyraminx, Megaminx, Skewb [tetrahedral or dodecahedral twisty]
   - Soma, Bedlam [seven-piece cube]
   - Lightbot [robot slots]
   - Human Resource Machine [mailbox CPU]
   - TIS-100 [node CPU]
   - Opus Magnum, SpaceChem [arm workshop]
   - Factorio, shapez [belt factory]
   - The Game of Life [Life automaton]
   - Where's My Water? [water routing]
   - Crayon Physics [draw-to-solve]
10. **Accessibility for physics games:**
    - `prefers-reduced-motion`: step or instant-result mode
    - keyboard nudging for placement
    - marble identity by symbol, not colour alone
    - captions for audio cues
    - a "show trajectory" assist for players who struggle with timing

---

## Open questions

1. **Module scripts and WASM in the frame.** Can a page `import` three.js ESM from jsDelivr? Does `WebAssembly.instantiate` work (Rapier, box2d-wasm)? Neither is probed [S1]. The `probes/runtime` page tests WASM and `new Function`, but results are not recorded yet.
2. **Real cross-device divergence for matter.js levels.**
   - Our trig-ulp run is a model [S19], and the only real measurement is V8-vs-V8 [S14].
   - Chrome 150+ (V8 15.x) computes `Math.*` with LLVM's libc [S81][S83]. Whether those results are correctly rounded, and so whether they now match other engines more often, was not checked.
   - Needed: one probe artifact that runs a fixed level set on iOS Safari (JavaScriptCore), Android Chrome, desktop Firefox and the Claude apps, and records outcome and state hashes to an org `db`. It should also log raw `Math.sin`/`Math.cos` bits for a fixed list of inputs.
3. **WebGL in Claude mobile apps.** Availability, frame rate, `devicePixelRatio` and context-loss frequency in the app webviews are unknown [S1].
4. **Gesture conflicts.** Do swipes inside the artifact (twisty turns, rope cuts) conflict with the host's panel gestures on iOS and Android, even with `touch-action: none`?
5. **Trademark status not verified by registry search:** Pyraminx, Megaminx, Skewb, Soma, Bedlam, Turing Tumble, Lightbot, Bloxorz and recent 3D "tap-out" titles. Only Rube Goldberg [S35], GRAVITRAX [S43] (snippet) and the Rubik's EU shape case [S24] were checked. In verification, Justia and USPTO TSDR refused automated access, so GRAVITRAX is still snippet-only. Whether Rubik's Brand appealed T-601/17 to the Court of Justice was also not checked (the curia search page needs JavaScript). A legal-file pass should run USPTO and EUIPO searches.
6. **Licences read only via search snippets:** PhET [S80]. It is used only as an "idea only" source. (Nand2Tetris [S52] was read in full during verification.)
7. **Continuous collision in matter.js.** It lists no CCD [S7]. What is the tunnelling threshold at our body sizes and speeds? planck's `bullet` flag is the fallback [S8].
8. **Phone performance budgets.** Bodies per frame for matter.js and planck.js, falling-sand grid size, and Kociemba initialisation time on mid-range Android all need measuring in a probe.
9. **Twisty mini state counts** (1×3×3, 2×2×1, 1×2×3) and God's numbers. Compute them by BFS in the algorithms track before shipping D2.

---

## Sources

[S1] @puzzle internal — `research/platform/capabilities-and-rules.md` — CSP script hosts; "UMD build pinned to an exact version at least two weeks old"; blocked APIs (motion, camera, alert); Workers allowed; `eval`/WASM unprobed; audience rules (gallery viewers read-only `db`, no `room`); reduced-motion and theme rules — read: full

[S2] @puzzle internal — `research/atlas/spatial-visual-memory.md` — cross-referenced entries (A7 tile rotation, B3 beam and mirrors, B5 rolling cube, D3 isometric builder, D5 three-shadow, D8 forced perspective); SEED, CANON, RASTER-CHECK conventions; polygon clipping; three.js UMD finding; Wilson mazes — read: full

[S3] @puzzle internal — `research/atlas/logic-math.md` — cross-referenced entries (C3 pair paths, D4 toggle grid, E7 balance mobiles, F3 water jugs, F4 Tower of Hanoi); DLX — read: full

[S4] cdnjs API — https://api.cdnjs.com/libraries/{matter-js, planck-js, three.js, cannon.js, p2.js, oimo, blockly, isomer, babylonjs, zdog} — matter-js 0.20.0 MIT `matter.min.js`; planck-js 1.5.1 (metadata licence "Zlib"); three.js latest 0.187.0; cannon.js 0.6.2 MIT; p2.js 0.7.1 MIT; oimo 1.0.9 MIT; blockly 13.5.1 Apache-2.0 latest, 13.5.0 available; isomer 0.2.6 MIT; babylonjs 9.39.0 Apache-2.0; zdog not listed — read: full (API)

[S5] npm registry metadata — https://registry.npmjs.org/{pkg} — versions, licences, publish dates: matter-js 0.20.0 (2024-06-23); planck 1.5.1 MIT (2026-10-12); three 0.160.0 (2023-12-22), 0.161.0 (2024-01-31), 0.187.0 (2026-10-30); cannon-es 0.20.0 MIT; @dimforge/rapier*-compat 0.21.0 Apache-2.0 (2026-09-25); box2d-wasm 7.0.0 Zlib; box2d3-wasm 6.0.0 MIT; jolt-physics 1.1.2 MIT; blockly 13.5.0 (2026-11-19), 13.5.1 (2026-12-07); cubejs 1.3.2 MIT (2019-04-27); js-interpreter 6.0.2 Apache-2.0; zdog 1.1.3 MIT (2022-01-22); poly-decomp 0.3.0 MIT; babylonjs 9.37.1 (2026-11-18) — read: full (API)

[S6] jsDelivr data API and files — https://data.jsdelivr.com/v1/packages/npm/{pkg}@{ver} and https://cdn.jsdelivr.net/npm/... — file sizes (matter.min.js 83,476 B; planck.min.js 297,211 B; three@0.160.0 three.min.js 669,884 B; three@0.161.0 has no three.min.js; zdog.dist.min.js 29,737 B; blockly@13.5.0 blockly.min.js 799,478 B (13.4.0: 790,865 B); js-interpreter.min.js 93,826 B; decomp.min.js 5,609 B; rapier2d-deterministic-compat rapier.cjs 3,455,175 B; box2d-wasm UMD entry + 161,347 B wasm; babylon.js 9.37.1 8,927,135 B via cdnjs); headers (three 0.160 deprecation warning; three 0.187 `three.cjs` re-exports ESM; Zdog "pseudo-3D engine", MIT; Blockly UMD wrapper; cannon-es CJS `require('perf_hooks')`); three@0.147.0 has `examples/js/controls/OrbitControls.js`, 0.148.0 returns 404. Added in verification: three@0.160.1 `build/three.min.js` is byte-identical to 0.160.0 (also on cdnjs); three@0.161.0 `build/` holds `three.cjs` (1,291,554 B, full CommonJS), `three.module.js` and `three.module.min.js`; js-interpreter UMD exports the global `JSInterpreter` and bundles Acorn (MIT) per `js-interpreter.min.js.LICENSE.txt`; rapier2d-deterministic-compat also ships `rapier_wasm2d_bg.wasm` (2,436,321 B) and an ESM `rapier_wasm2d.js` — read: full (files)

[S7] matter.js 0.20.0 build, README and CHANGELOG — https://cdn.jsdelivr.net/npm/matter-js@0.20.0/ — "added new Matter.Runner with default fixed timestep"; Runner `delta` docs; `Engine._deltaMax = 1000/60` warning; `Bodies.fromVertices` needs poly-decomp, else convex hull; `Common._seed` LCG; `Body.update` → `Vertices.rotate` → `Math.cos/sin`; feature list (no CCD listed); MIT — read: full (source sections)

[S8] planck.js 1.5.1 — https://cdn.jsdelivr.net/npm/planck@1.5.1/ (README, LICENSE.txt, dist/planck.js, dist/planck.d.ts) — "JavaScript/TypeScript rewrite of Box2D"; MIT (Erin Catto, Ali Shakiba); UMD header; joint classes (Revolute, Prismatic, Gear, Pulley, Rope, Wheel, Weld, Motor, Distance, Friction, plus Mouse); `bullet` flag ("prevented from tunneling through other moving bodies … all bodies are prevented from tunneling through kinematic and static bodies"); `math_sin/math_cos` in `Position.getTransform` — read: full (source sections)

[S9] Rapier — "Determinism" (JavaScript user guide 0.21) — https://rapier.rs/docs/user_guides/javascript/determinism — "fully cross-platform deterministic … even with different browsers, operating systems, and processors"; same insertion order; snapshot MD5; Math.sin/cos warning — read: full

[S10] Rapier JS package README — https://cdn.jsdelivr.net/npm/@dimforge/rapier2d-deterministic-compat@0.21.0/README.md — main build "does not guarantee cross-platform determinism (but it is still locally deterministic)"; `-deterministic` builds guarantee it; `-compat` embeds WASM as base64 — read: full

[S11] Erin Catto, "Determinism", Box2D blog, 27 Aug 2024 — https://box2d.org/posts/2024/08/determinism/ — algorithmic, multithreaded and cross-platform determinism in v3; Falling Hinges CI (sleep step, transform hash); fast-math, FMA (`-ffp-contract=off`), custom atan2; sqrtf deterministic; no rollback determinism — read: full

[S12] ECMA-262 (living standard) — https://tc39.es/ecma262/ — §21.3.2 note (acos … sin … tanh "not precisely specified"; fdlibm recommended); Math.sin "implementation-approximated"; Math.sqrt exact; Number::exponentiate implementation-approximated — read: full (relevant sections)

[S13] Mozilla Bugzilla 1823880, "Make fdlibm (sin/cos/tan) fingerprinting resistance precise" (resolved FIXED, Firefox 113, 2023-04-05) — https://bugzilla.mozilla.org/show_bug.cgi?id=1823880 — Firefox switches between platform libm and fdlibm; comment: "V8 also recently switched their implementation from fdlibm to glibc" — read: full (REST API comments 0–7)

[S14] Codeberg perplexdotgg/bounce issue #8, "Simulation diverges between JS engines: Math.sin/Math.cos in the per-step integrator" (2026-08-03) — https://codeberg.org/perplexdotgg/bounce/issues/8 — Node 20 (V8 11.3) vs Chrome 149 (V8 14.9): rigid scene hashes differ, kinematic scene agrees; sqrt agrees, sin/cos differ; fix with fdlibm kernels — read: full

[S15] Glenn Fiedler, "Floating Point Determinism", Gaffer On Games, 24 Feb 2010 — https://gafferongames.com/post/floating_point_determinism/ — same compiler and architecture requirement; transcendental differences (Battlezone 2 anecdote) — read: full

[S16] Glenn Fiedler, "Fix Your Timestep!", Gaffer On Games — https://gafferongames.com/post/fix_your_timestep/ — accumulator loop, spiral of death, semi-fixed "not exactly the same" — read: full

[S17] Thomas Jakobsen, "Advanced Character Physics" (IO Interactive, GDC 2001) — https://www.cs.cmu.edu/afs/cs/academic/class/15462-s13/www/lec_slides/Jakobsen.pdf — Verlet integration, constraint relaxation, sticks, cloth and ropes — read: full (sections 1–4)

[S18] Müller, Heidelberger, Hennix, Ratcliff, "Position Based Dynamics", VRIPHYS 2006 — https://matthias-research.github.io/pages/publications/posBasedDyn.pdf — position-based constraint projection, controllability — read: abstract and introduction

[S19] @puzzle measurement (this report) — originally scripts in the session scratchpad (`physx/bin/sens.js`, `robust.js`; matter-js 0.20.0 `build/matter.js` from jsDelivr, sha256 016f1080…416ce; Node 22.23.5). Durable copy: `research/atlas/physics-mechanical-3d-programming.verify.js physics` [S84]. Three naive scenes plus one redesigned scene; N = 200 per ε, 900 steps at 1000/60. Results as tabled (peg board 0/0/23.5/90.5/88% flips; naive cup 26.5/25/30/25/16%; dominoes 1/13/48/87/64%; hopper 100% success to ±10 px, 98% at ±30 px; state-hash differences 99–100%). Re-run in verification: identical JSON output — read: measured

[S20] MDN, "WebGL best practices" — https://developer.mozilla.org/en-US/docs/Web/API/WebGL_API/WebGL_best_practices — batch draw calls, handle context loss, mediump artefacts on mobile, devicePixelRatio handling — read: full

[S21] MDN, "transform-style" — https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/transform-style — `preserve-3d`, Baseline widely available — read: full

[S22] cube20.org — https://www.cube20.org/ and https://www.cube20.org/qtm/ — God's number 20 (half-turn metric, July 2010; Rokicki, Kociemba, Davidson, Dethridge; about 35 CPU-years donated by Google); 26 in the quarter-turn metric (Aug 2014) — read: full

[S23] Wikipedia, "Rubik's Cube" — https://en.wikipedia.org/wiki/Rubik%27s_Cube — 43,252,003,274,489,856,000 states; Rubik's Brand Ltd word marks; 10 Nov 2016 CJEU outcome; twisty family names (Pyraminx, Skewb, Megaminx) — read: full (plain-text extract)

[S24] General Court of the EU, Press Release No 131/19, 24 Oct 2019, Case T-601/17 Rubik's Brand v EUIPO — https://curia.europa.eu/site/upload/docs/application/pdf/2019-10/cp190131en.pdf — history (1999 registration, 2006 Simba Toys action, CJEU C-30/15 P of 10 Nov 2016, EUIPO cancellation 19 Jun 2017); black lines "necessary to obtain the technical result"; colour differences not an essential characteristic — read: full

[S25] Wikipedia, "Pocket Cube" — https://en.wikipedia.org/wiki/Pocket_Cube — 3,674,160 positions; 11 (any turns) / 14 (quarter turns) — read: full (extract)

[S26] Wikipedia, "Optimal solutions for the Rubik's Cube" — https://en.wikipedia.org/wiki/Optimal_solutions_for_the_Rubik%27s_Cube — Thistlethwaite, Kociemba two-phase (IDA*, phase bounds 12/18) — read: full (extract)

[S27] cubejs 1.3.2 README, LICENSE and lib — https://cdn.jsdelivr.net/npm/cubejs@1.3.2/ — Kociemba two-phase "22 moves or less"; `initSolver` "4-5 seconds"; solves "0.01s to 0.4s, rarely up to 2s"; worker helper; MIT; classic script sets `this.Cube` — read: full

[S28] Wikipedia, "Pyraminx" — https://en.wikipedia.org/wiki/Pyraminx — patented by Uwe Mèffert, introduced by Tomy in 1981; 933,120 positions; maximum 11 twists — read: full (extract)

[S29] Wikipedia, "Soma cube" — https://en.wikipedia.org/wiki/Soma_cube — Piet Hein, 1933; 240 solutions (Conway and Guy); Bedlam cube 4×4×4 — read: full (extract)

[S30] Wikipedia, "Burr puzzle" — https://en.wikipedia.org/wiki/Burr_puzzle — 119,979 solid burrs; 25 notchable pieces → 221 puzzles, 314 solutions; Cutler 1990: max level 5 with notchable pieces (139 puzzles); level 12 maximum — read: full (extract)

[S31] Wikipedia, "Baguenaudier" — https://en.wikipedia.org/wiki/Baguenaudier — Chinese rings; Pacioli 1509; Lucas and Gray code; minimum-move formula (OEIS A000975) — read: full (extract)

[S32] Wikipedia, "Turing Tumble" — https://en.wikipedia.org/wiki/Turing_Tumble — P-complete; Turing-complete extension; inspired by the Digi-Comp II; parts list — read: full (extract)

[S33] Wikipedia, "Digi-Comp II" — https://en.wikipedia.org/wiki/Digi-Comp_II — John Godfrey, 1965, E.S.R. Inc.; Aaronson CC-completeness — read: full (extract)

[S34] Wikipedia, "Billiard-ball computer" — https://en.wikipedia.org/wiki/Billiard-ball_computer — Fredkin and Toffoli, 1982, conservative logic — read: full (extract)

[S35] Rube Goldberg Institute — https://www.rubegoldberg.org/ (footer and terms page) — "Rube Goldberg & Rube Goldberg Machine Contest are registered trademarks of Rube Goldberg Inc."; permission "must be secured prior to use and requested in writing" — read: full

[S36] Wikipedia, "Rube Goldberg machine" — https://en.wikipedia.org/wiki/Rube_Goldberg_machine — Purdue contest from 1949; other contests — read: full (extract)

[S37] Wikipedia, "The Incredible Machine" — https://en.wikipedia.org/wiki/The_Incredible_Machine — Dynamix, 1993; Contraption Maker successor — read: full (extract)

[S38] Wikipedia, "Crayon Physics Deluxe" — https://en.wikipedia.org/wiki/Crayon_Physics_Deluxe — Petri Purho; released 5 Jan 2009; IGF 2008 grand prize — read: full (extract)

[S39] Wikipedia, "Cut the Rope" — https://en.wikipedia.org/wiki/Cut_the_Rope — ZeptoLab franchise from 2010; Om Nom — read: intro

[S40] Wikipedia, "Where's My Water?" — https://en.wikipedia.org/wiki/Where%27s_My_Water%3F — Creature Feep / Disney Mobile, 2011 — read: intro

[S41] Wikipedia, "World of Goo" — https://en.wikipedia.org/wiki/World_of_Goo — 2D Boy, 13 Oct 2008; structure building with goo balls — read: full (extract)

[S42] Wikipedia, "Poly Bridge" — https://en.wikipedia.org/wiki/Poly_Bridge — Dry Cactus, from 2016 — read: full (extract)

[S43] Justia Trademarks, GRAVITRAX (serial 79209095, reg. 5435526) — https://trademark.justia.com/792/09/gravitrax-79209095.html — registered US word mark (Ravensburger) — read: snippet

[S44] Bloxorz (Damien Clarke / DX Interactive, 2007; 33 levels) — search results incl. https://jayisgames.com/review/bloxorz.php — read: snippet

[S45] Wikipedia, "Gear train" — https://en.wikipedia.org/wiki/Gear_train — speed ratio from tooth counts; torque ratio — read: full (extract)

[S46] Wikipedia, "Block and tackle" — https://en.wikipedia.org/wiki/Block_and_tackle — mechanical advantage = number of supporting rope parts — read: full (extract)

[S47] Wikipedia, "Four-bar linkage" — https://en.wikipedia.org/wiki/Four-bar_linkage — Grashof condition S+L ≤ P+Q — read: full (extract)

[S48] Wikipedia, "Train shunting puzzle" — https://en.wikipedia.org/wiki/Train_shunting_puzzle — categories; Inglenook Sidings (Alan Wright) and Timesaver (John Allen) — read: full (extract)

[S49] Simon R. Blackburn, "Inglenook Shunting Puzzles", arXiv:1810.07970v2 (2019); Electronic Journal of Combinatorics 26(2) P2.8 — https://arxiv.org/abs/1810.07970 — classic w = 8, h = m₁ = m₂ = 3, m₃ = 5; always solvable iff (h−1)+m₁+m₂+m₃ ≥ w+M — read: abstract and introduction (PDF)

[S50] Wikipedia, "NAND logic" — https://en.wikipedia.org/wiki/NAND_logic — functional completeness (Sheffer, 1913); XOR from four NANDs — read: full (extract)

[S51] Wikipedia, "Sorting network" — https://en.wikipedia.org/wiki/Sorting_network — 0-1 principle; optimal size for n ≤ 12 (0 … 35, 39); depth table to 17; 2014 optimality proofs — read: full (HTML)

[S52] Nand2Tetris licence — https://www.nand2tetris.org/license — "All Nand to Tetris materials and tools and every item appearing in this website are protected under a Creative Common Attribution-NonCommercial-ShareAlike 3.0 Unported License"; request not to post project solutions publicly. (The separate `nand2tetris/web-ide` code repository is MIT.) — read: full (page fetched in verification)

[S53] Steam store API (appdetails) — https://store.steampowered.com/api/appdetails?appids={1444480, 1318690, 427520, 375820, 504210, 558990} — Turing Complete (LevelHead, 2 Oct 2021); shapez (Tobias Springer, 7 Jun 2020); Factorio (Wube, 14 Aug 2020); Human Resource Machine (Tomorrow Corporation, 15 Oct 2015); SHENZHEN I/O (Zachtronics, 17 Nov 2016); Opus Magnum (Zachtronics, 7 Dec 2017) — read: full (API)

[S54] Wikipedia, "Karel (programming language)" — https://en.wikipedia.org/wiki/Karel_(programming_language) — Pattis, 1981; five basic instructions — read: full (extract)

[S55] Wikipedia, "Lightbot" — https://en.wikipedia.org/wiki/Lightbot — Danny Yaroslavski; procedures and loops via symbols — read: full (extract)

[S56] Wikipedia, "Little Man Computer" — https://en.wikipedia.org/wiki/Little_Man_Computer — Stuart Madnick, 1965; 100 mailboxes; 3-digit instructions — read: full (extract)

[S57] Wikipedia, "Human Resource Machine" — https://en.wikipedia.org/wiki/Human_Resource_Machine — inbox/outbox commands; size and speed challenges "may be mutually exclusive"; Tomorrow Corporation — read: full (extract)

[S58] Wikipedia, "TIS-100" — https://en.wikipedia.org/wiki/TIS-100 — 12 nodes; 15 instructions per node; ACC/BAK; leaderboards by nodes, instructions, cycles — read: full (extract)

[S59] Wikipedia, "Opus Magnum" (video game article) — https://en.wikipedia.org/wiki/Opus_Magnum — ranking by cost, cycles and area; GIF sharing as a design driver; 2026 DLC — read: full (extract)

[S60] Wikipedia, "SpaceChem" — https://en.wikipedia.org/wiki/SpaceChem — two waldos on a 10×8 reactor grid; 2011 — read: full (extract)

[S61] Wikipedia, "Turtle graphics" — https://en.wikipedia.org/wiki/Turtle_graphics — Logo; Papert added turtle graphics in the late 1960s — read: full (extract)

[S62] Blockly Games README and LICENSE — https://raw.githubusercontent.com/google/blockly-games/master/{README.md,LICENSE} — "educational games that teach programming", Apache License 2.0 — read: full

[S63] JS-Interpreter README and LICENSE (Neil Fraser) — https://raw.githubusercontent.com/NeilFraser/JS-Interpreter/master/{README.md,LICENSE} — "sandboxed JavaScript interpreter … ES5 … line by line in isolation and safety"; Apache 2.0 — read: full

[S64] Elevator Saga README and LICENSE.txt — https://raw.githubusercontent.com/magwo/elevatorsaga/master/ — "The elevator programming game"; MIT (c) 2015 Magnus Wolffelt — read: full

[S65] Wikipedia, "Markov algorithm" — https://en.wikipedia.org/wiki/Markov_algorithm — string-rewriting system; Turing-complete — read: full (extract)

[S66] Wikipedia, "Busy beaver" — https://en.wikipedia.org/wiki/Busy_beaver — S(5) = 47,176,870; proven in 2024 by an online collective (Rocq proof) — read: full (extract)

[S67] shapez.io LICENSE — https://raw.githubusercontent.com/tobspr-games/shapez.io/master/LICENSE — GNU GPL v3 — read: full

[S68] Wikipedia, "Conway's Game of Life" — https://en.wikipedia.org/wiki/Conway%27s_Game_of_Life — 1970; Gardner, Scientific American, Oct 1970; B3/S23; Turing-complete; Golly — read: full (extract)

[S69] Wikipedia, "The Game of Life" — https://en.wikipedia.org/wiki/The_Game_of_Life — Milton Bradley 1860 / 1960 edition; Hasbro acquisition 1984 — read: full (extract)

[S70] Life Lexicon (Stephen Silver, Golly help files via Debian sources) — https://sources.debian.org/data/main/g/golly/3.3-1.1/gui-common/Help/Lexicon/lex.htm — CC BY-SA 3.0 Unported — read: full

[S71] Wikipedia, "Garden of Eden (cellular automaton)" — https://en.wikipedia.org/wiki/Garden_of_Eden_(cellular_automaton) — orphans; Moore–Myhill theorem; undecidable in 2D; first explicit Life GoE (Banks, 1971; 9×33) — read: full (extract)

[S72] Wikipedia, "Elementary cellular automaton" — https://en.wikipedia.org/wiki/Elementary_cellular_automaton — 256 rules; 88 inequivalent; 64 amphichiral — read: full (extract)

[S73] Wikipedia, "Rule 110" — https://en.wikipedia.org/wiki/Rule_110 — Cook's 2004 proof of Turing completeness — read: full (extract)

[S74] Wikipedia, "Wireworld" — https://en.wikipedia.org/wiki/Wireworld — Brian Silverman 1987; four states; head rule "exactly one or two"; Turing-complete — read: full (extract)

[S75] Wikipedia, "Langton's ant" — https://en.wikipedia.org/wiki/Langton%27s_ant — 1986; chaos until 9,977 steps; 104-step highway; turmite LR naming — read: full (extract)

[S76] Wikipedia, "Abelian sandpile model" — https://en.wikipedia.org/wiki/Abelian_sandpile_model — Bak–Tang–Wiesenfeld 1987; Dhar abelian property; toppling rule — read: full (extract)

[S77] Wikipedia, "Falling-sand game" — https://en.wikipedia.org/wiki/Falling-sand_game — CA-based genre; 2005 Dofi-Blog origin — read: full (extract)

[S78] Sandspiel LICENSE (MIT, 2018 Max Bittker) and The Powder Toy LICENSE (GPL-3.0) — https://raw.githubusercontent.com/MaxBittker/sandspiel/master/LICENSE ; https://raw.githubusercontent.com/The-Powder-Toy/The-Powder-Toy/master/LICENSE — read: full (licence headers)

[S79] LiquidFun Box2D License.txt — https://raw.githubusercontent.com/google/liquidfun/master/liquidfun/Box2D/License.txt — zlib-style permissive licence (Erin Catto, 2006–2013) — read: full

[S80] PhET licensing — https://phet.colorado.edu/en/licensing/html — HTML simulation files CC BY 4.0; source-code licence stated inconsistently across pages, so use per-repository licences — read: snippet

[S81] V8 source, `src/base/ieee754.cc`, `third_party/glibc/src/sysdeps/ieee754/dbl-64/s_sin.c`, `BUILD.gn` and `gni/v8.gni` on branch-heads 11.3, 12.4, 13.x, 14.0–14.9 and 15.0–15.4 — https://chromium.googlesource.com/v8/v8/+/refs/branch-heads/14.9/src/base/ieee754.cc (and the same path on the other branches) — `v8_use_libm_trig_functions = is_clang`; `#if defined(V8_USE_LIBM_TRIG_FUNCTIONS)` → `glibc_sin/glibc_cos` (11.3–14.9); from 15.0, `#include "third_party/llvm-libc/src/shared/math.h"` and `double sin(double x) { return LIBC_NAMESPACE::shared::sin(x); }` for all Math functions — read: full (source files, fetched in verification)

[S82] Node.js gyp build files — https://raw.githubusercontent.com/nodejs/node/v20.19.2/tools/v8_gypfiles/{features.gypi, v8.gyp, toolchain.gypi} (also v22.12.0 and v24.0.0) — no mention of `libm` or `glibc`, so `V8_USE_LIBM_TRIG_FUNCTIONS` is not defined in Node builds — read: full (grep of files, in verification)

[S83] Chromium Dash milestone schedule API — https://chromiumdash.appspot.com/fetch_milestone_schedule?mstone=150 — Chrome 149 stable 2026-06-02; Chrome 150 stable 2026-06-30; Chrome 151 stable 2026-07-28 — read: full (API, in verification)

[S84] @puzzle verification script — `research/atlas/physics-mechanical-3d-programming.verify.js` (written during this fact-check) — modes `physics` and `cupfail` ([S19] scenes; needs matter-js 0.20.0), `twisty` (2×2 BFS: 3,674,160 states, depth 11 half-turn and 14 quarter-turn; tetrahedral BFS: 933,120 states, depth 11, distance table 1/8/48/288/1,728/9,896/51,808/220,111/480,467/166,276/2,457/32), `soma` (11,520 placements; 240 up to rotation and reflection), `rings` (BFS = closed form for n ≤ 12), `ca` (88 ECA classes, 64 amphichiral; ant periodic from move 9,977), `bb5` (47,176,870 steps, 4,098 ones), `cubejs` (init 1.2–1.3 s; ≤22 moves) — Node 22.23.5 — read: measured

[S85] Busy Beaver Challenge, "[July 2nd 2024] We have proved 'BB(5) = 47,176,870'" — https://discuss.bbchallenge.org/t/july-2nd-2024-we-have-proved-bb-5-47-176-870/237 — proof formalised in Coq; theorem statement reviewed by independent Coq experts — read: full (first post)

---

## Verification log

_Adversarial fact-check, 2026-12-10. Method: every claim was re-fetched from the primary file, registry, source tree or document named, using curl and the cdnjs, npm, jsDelivr and Chromium Dash APIs. Numbers that can be computed were re-derived by independent code in [S84], and the [S19] experiment was re-run. "Corrected" means the report text was changed in place and marked "(corrected in verification)" or "(clarified in verification)"._

**Author-flagged claims**

1. **matter.js 0.20.0: MIT, `matter.min.js` 83,476 B, published 2024-06-23, changelog "added new Matter.Runner with default fixed timestep".** Confirmed. The cdnjs file is 83,476 B and the cdnjs licence is MIT. The npm time is 2024-06-23T22:26Z. The CHANGELOG line is verbatim. `Engine._deltaMax = 1000/60`, the `Common._seed` LCG and `Body.update → Vertices.rotate → Math.cos/sin` were confirmed in `build/matter.js` (the rotate call runs only when angular velocity ≠ 0) [S4][S5][S7].
2. **planck 1.5.1: UMD `planck.min.js` 297,211 B, MIT (Erin Catto, Ali Shakiba), cdnjs metadata "Zlib", Gear/Pulley/Rope/Wheel/Motor joints, `bullet` flag.** Confirmed. The file is 297,211 B on both cdnjs and jsDelivr, with a UMD header. LICENSE.txt and the header say MIT, and the cdnjs API says "Zlib". All eleven joint classes are present. The bullet note was refined: continuous collision against static and kinematic bodies is always on, and `bullet` adds dynamic-vs-dynamic [S4][S5][S8].
3. **three.js 0.160.0 is the last `build/three.min.js` (669,884 B, warns "deprecated with r150+"); 0.161.0 ships only ESM; OrbitControls UMD is present in 0.147.0 and 404 from 0.148.0.** Corrected.
   - 0.160.1 (2024-01-22) also ships `build/three.min.js`, byte-identical to 0.160.0 and also on cdnjs.
   - 0.161.0 ships a full CommonJS `three.cjs` (1,291,554 B) next to its ES modules. Neither format loads as a classic script, so the practical advice is unchanged.
   - The size, the warning text ("…deprecated with r150+, and will be removed with r160") and the OrbitControls 200/404 pair were confirmed [S5][S6].
4. **cannon-es 0.20.0 ships ESM plus a CJS with top-level `require('perf_hooks')`; Rapier 0.21.0 deterministic-compat ships ESM/CJS with embedded WASM (2D `rapier.cjs` 3,455,175 B), Apache-2.0.** Confirmed.
   - cannon-es `dist/` holds only `cannon-es.js` (ESM, ends in `export {…}`) and `cannon-es.cjs.js`. The cjs file has `const performance = require('perf_hooks') && …` at module level.
   - Rapier's `rapier.cjs` is 3,455,175 B, and package.json says "inlined webassembly as base64" and Apache-2.0. Addition: the package also ships a raw `.wasm` and an ESM glue file [S5][S6][S10].
5. **ECMA-262: sin/cos/atan2 implementation-approximated with fdlibm only recommended; `Math.sqrt` exact; `Number::exponentiate` implementation-approximated.** Confirmed against the ES2027 living draft (§21.3.2 note, §21.3.2.31, §21.3.2.33, §6.1.6.1.3) [S12]. The TL;DR's "Only `Math.sqrt` is exactly specified" was corrected, because arithmetic, `abs`, `floor`, `round` and `fround` are exact too.
6. **Mozilla bug 1823880 (fixed in Firefox 113): platform libm for sin/cos/tan unless fingerprinting resistance; comment says V8 switched sin/cos from fdlibm to glibc.** Confirmed via the Bugzilla REST API: RESOLVED FIXED, target 113, `cf_status_firefox113: fixed`. Comment 1 (André Bargull) holds the V8 quote, so "Mozilla engineer" became "SpiderMonkey developer" [S13].
   - Added from V8 source: the glibc path is gated by `v8_use_libm_trig_functions = is_clang`.
   - From V8 15.0, all `Math` functions go through LLVM libc [S81][S82][S83].
7. **Codeberg bounce #8 (2026-08-03): Node 20 (V8 11.3) vs Chrome 149 (V8 14.9) hashes differ after 900 steps at 1/30 s; sqrt agrees, sin/cos differ.** Confirmed as reported (Codeberg API: created 2026-08-03, open, tables as quoted) [S14].
   - Downgraded to M, because it is one unreplicated report.
   - The issue's "version difference" reading is contradicted by V8's source. In the 11.3 and 14.9 branches the fdlibm sin/cos code is unchanged (the `ieee754.cc` diff touches only comments, `pow` and `tanh`), the vendored glibc `s_sin.c` is byte-identical, and the `is_clang` default is the same. Node never defines the flag. The likelier cause is a build-configuration difference [S81][S82].
8. **Rapier docs say "fully cross-platform deterministic" only for `-deterministic` packages; main build "locally deterministic".** Corrected (attribution).
   - The user-guide page (JS 0.21) makes the claim for "The WASM/Typescript/JavaScript version of Rapier" with no package qualifier.
   - The restriction, and the "locally deterministic" wording, come from the package README. The report now cites the README as the binding statement [S9][S10].
9. **matter.js experiment: naive cup 26.5% failure at ±1e-12 px; 14 dominoes 13% flips at ±1e-9; funnel 100% to ±10 px and 98% at ±30 px; hashes differ in 99–100%.** Confirmed. The original scripts were re-run on the same `matter.js` (sha256 016f1080…416ce, identical to a fresh jsDelivr download) and produced byte-identical JSON. A durable re-implementation in [S84] gives the same numbers.
   - The explanation was corrected: 42 of the 53 cup failures bounced off the rim and out, and only 11 rested on it.
   - Caveat: one engine, one Node build, so cross-browser numbers remain unmeasured.
10. **Rube Goldberg Inc.: "Rube Goldberg & Rube Goldberg Machine Contest are registered trademarks"; permission "must be secured prior to use and requested in writing".** Confirmed verbatim in the rubegoldberg.org site footer. The fuller sentence covers use of "our trademark (RUBE GOLDBERG) in any way or in any media" [S35]. Registry status was not independently checked.
11. **Rubik's EU shape mark: CJEU set aside the GC judgment 10 Nov 2016 (C-30/15 P); EUIPO cancelled 19 Jun 2017; GC confirmed 24 Oct 2019 (T-601/17).** Confirmed in General Court Press Release 131/19, read in full. It also says the GC found EUIPO wrong to treat colour differences as an essential characteristic [S24]. Any later appeal is unchecked (the curia search needs JavaScript).
12. **3×3: 43,252,003,274,489,856,000 states; God's number 20 HTM (July 2010) and 26 QTM (Aug 2014); 2×2: 3,674,160 and 11/14; tetrahedral: 933,120 and 11.** Confirmed.
    - The 3×3 facts come from cube20.org (both pages, including the bound tables) [S22].
    - The 2×2 and tetrahedral numbers were re-derived by BFS [S84]. Our tetrahedral distance table equals Wikipedia's [S28].
    - The tetrahedral 11 ignores tips and counts 120° and 240° turns as one move each. This was added to the text.
13. **cubejs 1.3.2 (MIT): Kociemba two-phase, ≤22 moves; `initSolver` 4–5 s; solves 0.01–0.4 s.** Confirmed from the README and LICENSE (npm time 2019-04-27). The README adds "may take up to 1.5-2 seconds".
    - Our measurement: initialisation took 1.2–1.3 s on Node 22, and 60 random solves all took ≤22 moves, with medians of 31–39 ms.
    - The inverse-as-scramble trick was checked with `Cube.inverse` [S27][S84].
14. **Blockly 13.5.1 published 2026-12-07 (too new); 13.5.0 (2026-11-19) UMD `blockly.min.js` 799,478 B, Apache-2.0.** Confirmed from the npm `time` field and file sizes on cdnjs and jsDelivr (13.4.0: 790,865 B; 13.5.1: 800,369 B). The UMD wrapper sets `root.Blockly`, and the bundle contains `javascriptGenerator` and the built-in blocks [S5][S6].
15. **Inglenook classic 8 wagons, headshunt 3, sidings 3/3/5; Blackburn: always solvable iff (h−1)+m1+m2+m3 ≥ w+M.** Confirmed from arXiv:1810.07970v2, §1.1 and Theorem 1, read in the PDF. Clarified: the iff holds under Theorem 1's conditions (w > 1, s > 1, h > 1, w < h+Σm, natural start and finish sets, with separate rules for h = 1 and w = 1) [S49].
16. **Size-optimal sorting networks known for n ≤ 12: 0, 1, 3, 5, 9, 12, 16, 19, 25, 29, 35, 39; 0-1 principle with 2^n inputs.** Confirmed from the Wikipedia wikitext table and the zero-one section. Added: n = 11 and 12 were settled in 2020 (Harder, arXiv:2012.04400) [S51].
17. **256 ECA rules in 88 classes; Langton's ant highway of 104 steps after 9,977; Life Lexicon CC BY-SA 3.0; S(5) = 47,176,870 proven 2024.** Confirmed.
    - 88 classes and 64 amphichiral were enumerated [S84].
    - The ant's moves are 104-periodic from move 9,977 [S84].
    - The Lexicon file says "Creative Commons Attribution-ShareAlike 3.0 Unported licence (CC BY-SA 3.0)" (Golly 3.3 copy) [S70].
    - The bbchallenge announcement is dated 2 Jul 2024, with a Coq proof [S85]. Our simulation of the champion halts after 47,176,870 steps with 4,098 ones [S84].

**Six further claims chosen for decision relevance**

18. **Nand2Tetris materials are CC BY-NC-SA 3.0 (was snippet-only).** Confirmed and upgraded to H: the licence page was read in full. Added: the authors ask that solutions not be posted, and the separate web-ide code repository is MIT [S52].
19. **JS-Interpreter is Apache-2.0 and the npm build is an unofficial packaging.** Confirmed. Upstream LICENSE is Apache 2.0, and npm `js-interpreter` 6.0.2 is by a third party (repository aminmarashi/JS-Interpreter).
    - Added: the UMD exposes the global `JSInterpreter` and bundles Acorn (MIT). Both licences are listed in `js-interpreter.min.js.LICENSE.txt`.
    - It was tested in Node: a five-iteration loop finished in 111 `step()` calls [S6][S63].
20. **Seven-piece cube: 240 solutions.** Confirmed by exhaustive search: 11,520 placements, 480 up to rotation and 240 up to rotation and reflection [S29][S84].
21. **GRAVITRAX is a registered US mark (reg. 5435526).** Unverifiable this pass. Justia (403) and USPTO TSDR (404 without an API key) refused automated access, and the Ravensburger pages show only "GraviTrax" without ®. It remains M, snippet [S43].
22. **shapez code GPL-3.0; The Powder Toy GPL-3.0; Sandspiel MIT; LiquidFun's Box2D zlib-style; Blockly Games Apache-2.0; Elevator Saga MIT.** Confirmed from each repository's LICENSE file [S62][S64][S67][S78][S79].
23. **Zdog 1.1.3: MIT, `zdog.dist.min.js` 29,737 B, not on cdnjs.** Confirmed. The npm time is 2022-01-22, the header says "Licensed MIT", jsDelivr gives 29,737 B and the cdnjs API answers "Library not found" [S4][S5][S6].

**Additional spot checks (all confirmed):**
- box2d-wasm 7.0.0 is Zlib, with UMD and ES entries and a 161,347 B `.wasm`. box2d3-wasm 6.0.0 is MIT and ESM-only (`.mjs` plus `.wasm`) [S5][S6].
- The Babylon.js 9.37.1 `babylon.js` on cdnjs is 8,927,135 B [S6].
- matter.js's README feature list has no continuous collision [S7].
- Box2D v3 determinism: fast-math avoided, FMA off (`-ffp-contract=off`), custom `atan2f`, "sqrtf is deterministic", and the Falling Hinges CI test [S11].
- Steam developers and dates for all eight titles cited, including TIS-100 (20 Jul 2015) and SpaceChem (2 Mar 2011) [S53].
- Opus Magnum: ranks by cycles, cost and area; GIF sharing was a design driver; the 2026 DLC exists (released 17 Mar 2026) [S59].
- The Turing Tumble P-completeness and Turing-completeness citations, and the Digi-Comp II CC-completeness claim, match Wikipedia's references [S32][S33].
- Burr counts: 119,979 solid burrs, a maximum level of 5 with notchable pieces (139 puzzles), and 12 for multi-solution burrs [S30].
- Chinese rings: BFS equals the closed form for n ≤ 12 [S84].
- The [S1] statements on the two-week UMD rule, the audience rules and Workers match `research/platform/capabilities-and-rules.md`. That file says gallery viewers get "very little", not "zero", which led to the corrections above.

**Code:** the report's only non-trivial code is the [S19] experiment. It ran without bugs and reproduced exactly. It is now saved, with the new checks, in `physics-mechanical-3d-programming.verify.js` [S84], because the original scratchpad copy is not durable.

## Gaps

The brief is covered: 65 mechanics, the engine table, determinism notes and a ranked top 15. These parts are thin or missing:

1. **three.js and WebGL performance on phones** (named in the brief) has no measurements: only MDN guidance [S20] and the CSS/Zdog default. A probe should record frame time for a 26-cubie cube in CSS 3D, Zdog and three.js 0.160 on a mid-range Android phone, an iPhone and inside the Claude apps.
2. **Real cross-engine determinism** is unmeasured. There is no JavaScriptCore or SpiderMonkey data, and no data for Chrome 150+ with LLVM libc (Open questions 2).
3. **Registry-level trademark checks** are missing for every name except the Rubik's EU shape case. GRAVITRAX remains snippet-level (Open questions 5).
4. **Twisty-mini state counts** for the 1×3×3, 2×2×1 and 1×2×3 are still uncomputed (Open questions 9). The BFS code in [S84] can be adapted.
