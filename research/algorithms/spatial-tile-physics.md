# Spatial, tile and physics puzzles: exact cover, packing, jigsaw, match-3, merge, block-fit, beams, hex grids and physics validation

_Scope: polyomino and tangram packing (exact cover, Dancing Links, unique-solution generation), jigsaws from the player's image or procedural art, sliding pictures, generic match-3, slide-and-merge and block-fit, mirror beams, hex grids, and 2D physics puzzles with automated validation, as single-file JavaScript artifacts · Researched 2026-12-10 · Confidence legend: **H** = primary source read in full, or reproduced by our node tests; **M** = primary source read in part, reliable secondary source, or our measurement on a modest sample; **L** = abstract/snippet only, inference or engineering judgement. **[M]** = measured with the companion code (Node 22.23, one cloud x86 core; phones are slower)._

**Companion code** (plain ES2020, no dependencies, browser- and Worker-safe, seeded by `rng.js`) is in `research/algorithms/spatial-tile-physics/`. Run `node research/algorithms/spatial-tile-physics/test_<name>.js`; each ends with `all … tests passed`. The physics test needs `npm i --no-save matter-js@0.20.0 planck@1.5.1` (or `MATTER_JS`/`PLANCK_JS` paths) and otherwise prints `skipped`. `bench.js [packing|match3|blockfit|merge|beam|physics|all]` reproduces every [M] number; counts are exact, timings vary.

| File | What it does | Verified by |
|---|---|---|
| `dlx.js` | Algorithm X with dancing links on typed arrays: secondary columns, givens, counters, solution limit, node cap | Knuth's 7-column example; DLX = brute force on 80 random instances |
| `polyomino.js` | Orientations, free-polyomino enumeration, region symmetries, packing solver, symmetry-reduced counting, unique-puzzle generator with hints, human-style grader | OEIS A000105 counts; rectangle counts 2/368/1010/2339 and Scott's 65; 40 generated puzzles unique |
| `snippet_dlx_pentomino.js` | The self-contained snippet in §2 | Output below; counts match `polyomino.js` on five boxes |
| `hex.js` | Axial/cube hex math (after Red Blob Games), layouts, rings, lines, 12 symmetries, hex mirrors, polyhexes, hex packing | Distance = BFS; OEIS A000228 counts; hex DLX = brute force on 40 instances |
| `jigsaw.js` | Seeded Bézier tab cuts with shared edges, outlines, assembly model (groups, snapping, rotation), upload helpers | Neighbours share identical curves; snapping by identity |
| `match3.js` | No-match generation, move finder, reshuffle, cascades with seeded refill, finite "clear the board" mode with an exact solver | `test_tilegames.js`: solver = plain BFS on small boards |
| `merge.js` | Generic slide-and-merge on abstract tiers, walls, seeded spawns, no-spawn puzzle mode with BFS | Hand-checked boards (3 moves; impossible) |
| `blockfit.js` | Bitboard place-and-clear (rows and columns), "fair dealer", greedy bot | `test_tilegames.js` |
| `beam.js` | Mirror-beam tracing, rotate-mode and place-mode solvers, unique-puzzle generator | Generated puzzles are unique, and their solutions light every target |
| `physics_sweep.js` | Engine-agnostic action sweep and level judge, plus a matter.js "drop into the cup" level | `test_physics.js` (matter.js 0.20.0, planck.js 1.5.1) |
| `rng.js`, `bench.js` | Seeded PRNG (xmur3 + sfc32, same API as the sibling reports); benchmark driver | — |

## TL;DR

- **Exact cover is the backbone of every "fit the pieces into the shape" template.** Knuth's Dancing Links (DLX) with the "fewest options first" rule is about 50 lines of JavaScript (tested snippet in §2). Ours counts all 2,339 distinct 6×10 pentomino packings in about 2.3 s and finds a first 6×10 solution in about 10 ms [S1][M]. **H**
- **Unique-solution packing puzzles:** grow a compact blob out of the chosen pieces, count its solutions up to the region's symmetry, and while a rival exists reveal one planted piece the rival does not share. For 3–8 pieces this takes 2–10 ms (median), and 84% down to 19% need no hint. At 10 pieces only 3% are unique unaided (median 47 distinct solutions) and generation takes 81 ms [M]. **H**
- **Grade packings with a human-style logic pass:** forced cells and pieces, then "pocket size must be a multiple of 5", else search. Most puzzles with 5+ pieces need search [M]. Tiers are not yet calibrated against players. **M**
- **Jigsaw:** cut tabs from three cubic Béziers per edge (layout from Draradech's CC0 generator). Store one parameter record per edge, so both neighbours trace the identical curve. Snap by piece identity and rotation, never by shape or pixels. Take images only from a file input (`createImageBitmap` applies EXIF orientation by default) or from procedural SVG [S11][S12][S13]. **H**
- **Match-3:** one row-major pass that bans colours completing a run gives a board with no matches. On 8×8 with ≤6 colours a fresh board virtually always has a move (0 dead boards in 20,000). Dead boards do appear during play: 1.3 per 1,000 moves at 8×8 with 6 colours, 66 per 1,000 at 6×6 with 7. So the template needs a reshuffle [M]. **H**
- **Match-3 optimisation is NP-hard** [S18][S19]. The industry measures difficulty as player success rate and predicts it with agents trained on play data [S20]. **M**
- **Slide-and-merge:** store tiles as abstract tiers. A no-spawn puzzle mode with walls gives deterministic levels that BFS verifies, with optimal solutions of 3–15 moves, in ≤15 ms [M]. Generalised 2048-style play is NP-hard [S24][S25]. **H/M**
- **Block-fit** (drag pieces onto an 8×8 board; full rows *and* columns clear): a "fair dealer" that only deals triples which can all be placed more than doubles a greedy bot's game length. The median goes from 13 to 30 turns [M]. **H**
- **Mirror beams have two good rule sets.** *Rotate* (tap given mirrors; 2^m states): the generator succeeds 97–100% of the time and the solver needs <100 nodes. *Place K mirrors*: needs extra targets and walls to force uniqueness, ≤31 ms [M]. The related decision problems range from L (Deflektor) to NP-complete (LaserTank) [S39][S40]. **M**
- **Hex grids:** store axial coordinates and use cube math (Red Blob Games). Polyhex packing reuses the same DLX with a new neighbour table and 12 symmetries [S8][M]. **H**
- **Physics puzzles:** fixed timestep and a fresh world per simulation. Validate a level by sweeping the action space and judging the winning set (unsolvable / knife-edge / too easy). Of 150 random "drop" levels only 27% passed at 60 Hz, and only 7% kept their winning window at 120 Hz, so the timestep is part of the level [M]. matter.js has no continuous collision: a ball tunnels through a 10 px floor at 60 Hz. planck.js's continuous collision holds a 2 px floor even at 30 Hz [M]. **H**
- **Determinism:** same-process replays are bit-identical [M]. Float determinism across browsers and CPUs is not guaranteed [S35][S36][S45]. Ship seeds and validated action windows, not state hashes. **M**
- **Clone risk:** mechanics are ideas, which copyright excludes [S29]. But a court protected Tetris's look: the 20×10 field, ghost piece, next-piece preview, lock colour change, garbage lines and game-over fill. This was a summary-judgment ruling, and the court said these elements "standing alone" might not amount to infringement; what it found troubling was the "wholesale copying of the Tetris look" [S27]. Another court let a Triple Town claim survive a motion to dismiss on similarity of theme and setting [S28] (precision added in verification). Use generic names and original or abstract art, and change board geometry or rules. **H**

## Findings

### 1. One architecture for all of these templates

Every generator here follows the same pipeline as the sibling reports [S44]:

1. Seed the RNG.
2. Plant a solution (a blob of pieces, a beam path, a picture, a solved board).
3. Verify with an exact solver, stopping at the second solution.
4. Harden until unique (reveal a piece, add a target or wall).
5. Grade with a human-style solver or bot.
6. Ship `{seed, generatorVersion, puzzle, solution, grade}`.

Generation never calls `Math.random`; physics also needs a fixed timestep. Solvers that can exceed ~50 ms belong in a Worker, which the platform allows "from the page's own files or blob: URLs" [S47]. Images can only be `data:`/`blob:` URIs or the artifact's own files, so jigsaw and sliding art comes from a file input or is generated [S47]. **H**

### 2. Exact cover and Dancing Links

**The problem.** Given a 0/1 matrix, choose rows so that every column has exactly one 1. Exact cover is NP-complete and one of Karp's 21 problems [S2]. Knuth's Algorithm X is plain backtracking over it:

1. Pick a column c deterministically.
2. For each row r with a 1 in c, include r.
3. Delete every column r covers and every row that clashes with r.
4. Recurse, then restore.

"Dancing links" makes delete and restore O(1). Each 1 is a node in circular doubly linked row and column lists. `L[R[x]] = L[x]; R[L[x]] = R[x]` removes a node, and the reverse assignments, done in reverse order, put it back [S1]. **H**

**Two ideas carry the performance.**
- **The S heuristic** branches on the column with the fewest remaining rows. For the 6×10 pentomino rectangle with the X piece limited to the upper-left quarter, Knuth reports 902,631 nodes and 309,134,131 link updates. Without the heuristic it takes 28,320,810 nodes and 4,107,105,935 updates [S1]. **H**
- **Secondary columns** must be covered *at most* once. They model optional cells, optional pieces, or "these two things may not cross" [S1]. Our `dlx.js` supports them and pre-selected givens; `select()` is used for hints. **H**

**Pentomino model.** There are 12 piece columns and one column per cell. Each row is one placement: its piece column plus its 5 cell columns. Scott's 8×8-minus-centre board has exactly 1,568 such rows [S1]. Pentominoes were formally defined and named by Golomb from 1953. Knuth traces the chessboard dissection back to Dudeney, "who invented pentominoes in 1907" [S1][S3]. **H**

**Symmetry.** The raw solution count equals (distinct solutions) × |G|, where G is the region's symmetry group, provided at least one piece has no symmetry of its own. Such a piece cannot be mapped onto itself, so no solution is self-symmetric [M, also by argument]. Knuth breaks the symmetry by restricting X [S1]. `countDistinct` generalises this:
- choose the most symmetric piece as the anchor and keep only its orbit-minimal placements;
- where an anchor placement is itself fixed by part of G, restrict an asymmetric piece to placements that are minimal under that part;
- run one DLX subproblem per anchor class.

| Region (12 pentominoes) | Distinct (ours) | Published | Our nodes | Our updates | Time [M] |
|---|---|---|---|---|---|
| 3×20 | 2 | 2 [S3] | 15,293 | 4,666,081 | 52 ms |
| 4×15 | 368 | 368 [S3] | 240,365 | 73,603,408 | 0.54 s |
| 5×12 | 1,010 | 1,010 [S3] | 714,569 | 224,096,558 | 1.7 s |
| 6×10 | 2,339 | 2,339 [S1][S3] | 990,866 | 315,985,254 | 2.3 s |
| 8×8 minus centre 2×2 | 65 | 65 [S1] | 45,438 | — | 0.11 s |

Our raw 6×10 run finds 9,356 = 4 × 2,339 solutions with 1,272,059,651 updates in 9.4 s, about 136 M updates per second in Node [M]. A first 6×10 solution takes 840 nodes (10 ms) in fixed piece order and 2,041 nodes with a shuffled order [M]. Knuth also reports 16,146 ways to cover the full 8×8 with the 12 pentominoes plus the 2×2 square placed anywhere. We did not reproduce that figure [S1]. **H**

**The snippet** (`snippet_dlx_pentomino.js`; runs in 0.14 s in Node [M]). It has primary columns only and records the first solution and the count. The full `dlx.js` adds secondary columns, givens, callbacks and a node cap.

```js
// Self-contained: DLX exact cover + pentomino packing (count and first solution).
function dlx(nCols, rows) {                       // all columns primary
  const n = 1 + nCols + rows.reduce((s, r) => s + r.length, 0);
  const L = new Int32Array(n), R = new Int32Array(n), U = new Int32Array(n), D = new Int32Array(n);
  const C = new Int32Array(n), ROW = new Int32Array(n), S = new Int32Array(nCols + 1);
  for (let c = 0; c <= nCols; c++) { L[c] = c - 1; R[c] = c + 1; U[c] = D[c] = c; }
  L[0] = nCols; R[nCols] = 0;                      // node 0 = root, 1..nCols = column headers
  let k = nCols + 1;
  rows.forEach((cols, r) => {
    const first = k;
    for (const c0 of cols) {
      const c = c0 + 1; C[k] = c; ROW[k] = r; S[c]++;
      U[k] = U[c]; D[k] = c; D[U[c]] = k; U[c] = k;              // append to column c
      L[k] = k === first ? k : L[first]; R[k] = first;           // append to the row's circular list
      R[L[k]] = k; L[first] = k; k++;
    }
  });
  const cover = (c) => { R[L[c]] = R[c]; L[R[c]] = L[c];
    for (let i = D[c]; i !== c; i = D[i]) for (let j = R[i]; j !== i; j = R[j]) { D[U[j]] = D[j]; U[D[j]] = U[j]; S[C[j]]--; } };
  const uncover = (c) => {
    for (let i = U[c]; i !== c; i = U[i]) for (let j = L[i]; j !== i; j = L[j]) { S[C[j]]++; D[U[j]] = j; U[D[j]] = j; }
    R[L[c]] = c; L[R[c]] = c; };
  return function solve(limit = Infinity) {
    const sol = [], found = []; let count = 0;
    (function search() {
      if (R[0] === 0) { if (!found.length) found.push(sol.slice()); count++; return; }
      let c = R[0]; for (let j = R[c]; j !== 0; j = R[j]) if (S[j] < S[c]) c = j;   // fewest options first
      cover(c);
      for (let r = D[c]; r !== c && count < limit; r = D[r]) {
        sol.push(ROW[r]); for (let j = R[r]; j !== r; j = R[j]) cover(C[j]);
        search();
        for (let j = L[r]; j !== r; j = L[j]) uncover(C[j]); sol.pop();
      }
      uncover(c);
    })();
    return { count, first: found[0] };
  };
}
const PENT = { F: '.##/##./.#.', I: '#####', L: '####/#...', N: '##../.###', P: '##/##/#.', T: '###/.#./.#.',
  U: '#.#/###', V: '#../#../###', W: '#../##./.##', X: '.#./###/.#.', Y: '####/.#..', Z: '##./.#./.##' };
function orientations(pic) {                       // the 8 rotations/reflections, deduplicated
  let cells = []; pic.split('/').forEach((row, r) => [...row].forEach((ch, c) => { if (ch === '#') cells.push([r, c]); }));
  const out = new Map();
  for (let k = 0; k < 8; k++) {
    const t = cells.map(([r, c]) => { if (k >= 4) c = -c; for (let i = 0; i < k % 4; i++) [r, c] = [c, -r]; return [r, c]; });
    const mr = Math.min(...t.map((p) => p[0])), mc = Math.min(...t.map((p) => p[1]));
    const norm = t.map(([r, c]) => [r - mr, c - mc]).sort((a, b) => a[0] - b[0] || a[1] - b[1]);
    out.set(JSON.stringify(norm), norm);
  }
  return [...out.values()];
}
function packRect(h, w, names = Object.keys(PENT), limit) {
  const rows = [], meta = [];
  names.forEach((name, p) => {
    for (const o of orientations(PENT[name])) for (let r = 0; r < h; r++) for (let c = 0; c < w; c++) {
      const cells = o.map(([dr, dc]) => [r + dr, c + dc]);
      if (cells.every(([y, x]) => y < h && x < w)) {   // columns: piece p, then cell y*w+x
        rows.push([p, ...cells.map(([y, x]) => names.length + y * w + x)]); meta.push({ name, cells });
      }
    }
  });
  const res = dlx(names.length + h * w, rows)(limit);
  const grid = res.first && Array.from({ length: h }, () => Array(w).fill('.'));
  if (grid) for (const i of res.first) for (const [y, x] of meta[i].cells) grid[y][x] = meta[i].name;
  return { count: res.count, picture: grid && grid.map((row) => row.join('')).join('\n') };
}
console.log(packRect(3, 20).count);          // 8 = 2 distinct solutions x 4 symmetries of the rectangle
console.log(packRect(6, 10, undefined, 1).picture);
console.log(packRect(5, 4, ['L', 'P', 'U', 'Y']).count); // 4 = 1 distinct solution x 4 symmetries
```

Output (Node 22):

```
8
LLXFFTTTWW
LXXXFFTWWN
LUXUFZTWNN
LUUUYZZZNV
PPPYYYYZNV
PPIIIIIVVV
4
```

**Pitfalls.**
- Uniqueness checks use `limit = |G| + 1`, or 2 after symmetry breaking. Never count everything just to test uniqueness.
- Judge uniqueness up to the region's symmetry. A rectangle "has 4 solutions" when it really has one.
- On phones, give every check a node cap and treat `aborted` as "reject this level". `dlx.js` has `maxNodes`.

### 3. Polyomino packing (pentominoes and any polyomino set)

**Facts.**
- Free polyomino counts for n = 1..8 are 1, 1, 2, 5, 12, 35, 108, 369 (OEIS A000105) [S5]. Our `enumerateFree` (grow by one cell, deduplicate by canonical form) reproduces them [M]; Redelmeier's method avoids storing every shape for larger n [S4].
- There are 12 free pentominoes, 18 one-sided and 63 fixed [M]. Golomb named them with the mnemonic "FILiPiNo" plus TUVWXYZ [S3].
- Jigsaw, edge-matching and polyomino packing puzzles are all NP-complete, and each converts into the others [S10, abstract only]. Real-time generation therefore relies on small instances and good pruning, not on a polynomial algorithm. **M**

**A generator for unique puzzles** (`makeUniquePacking`):
1. Choose k pieces, at random or from a curated set.
2. `growBlob` places each piece in a random orientation touching the blob, preferring placements with the most contacts (`compactness` 0..1).
3. The region is the union of the planted cells. G is the subset of the 8 square symmetries that maps the region onto itself.
4. Solve with a limit. Any solution in the planted solution's G-orbit counts as "the same". If a rival exists, reveal one planted piece whose placement the rival lacks (a given, fixed through DLX `select`). Repeat.
5. Grade (below).

Measured over 100 seeds per row (40 for k = 9, 10) at compactness 1.0 [M]:

| Pieces k | Unique with no hint | Mean hints | Distinct solutions before hints: median (max) | Tier 1/2/3 | Time median / p90 / max |
|---|---|---|---|---|---|
| 3 | 84% | 0.16 | 1 (3) | 27/56/17 | 2.0 / 3.6 / 8 ms |
| 4 | 71% | 0.31 | 1 (5) | 21/37/42 | 1.6 / 2.3 / 3 ms |
| 5 | 56% | 0.51 | 1 (10) | 16/22/62 | 2.5 / 3.9 / 5 ms |
| 6 | 44% | 0.66 | 2 (16) | 6/24/70 | 4.0 / 5.9 / 11 ms |
| 7 | 33% | 0.96 | 2 (34) | 4/26/70 | 5.8 / 9.4 / 21 ms |
| 8 | 19% | 1.25 | 5 (95) | 2/28/70 | 9.2 / 17.6 / 55 ms |
| 9 | 5% | 1.73 | 14 (149) | 1/8/31 of 40 | 24.6 / 58.8 / 101 ms |
| 10 | 3% | 2.23 | 47 (625) | 1/10/29 of 40 | 81 / 210 / 543 ms |

**Grader tiers** (`gradePacking`). This is a proxy for human difficulty, not yet calibrated against players. **M**
- **Tier 1:** solved by forced moves alone (a cell with one candidate placement, or a piece with one candidate placement).
- **Tier 2:** also needs pocket pruning: drop placements that leave an empty pocket whose size is not a multiple of the pieces' common size (5 for pentominoes).
- **Tier 3:** needs trial and error.

The grader never claimed to solve any of 27 multi-solution instances [M].

**Difficulty knobs.** Piece count is the main lever (table above). Others: compactness (narrow arms and notches create forced moves, so lower compactness reads easier [L]), hints, reflection (allowing flips gives up to twice the placements per piece), and piece choice (X has one orientation and I two, so both are easy to place).

**Make-your-own.** The player paints a region and picks pieces. DLX answers "impossible / unique / N solutions" at `limit = |G| + 1` in milliseconds for ≤10 pieces. The template can offer "add a hint until unique". Full counts on 60-cell regions take seconds, so run them in a Worker or skip them. **H**

**Clone risk.** Pentominoes are a mathematical object from the 1950s or earlier, and Golomb's letter names are standard. Commercial products build on them; Wikipedia lists Blokus and Lonpos, including Lonpos's 5×11 "101 Game" board [S3]. Do not use product names, packaging, colour sets, or numbered challenge sequences, and do not reproduce a product's exact boards. Generate your own regions. **L (legal judgement)**

### 4. Tangram and free-angle dissections (brief)

- **Facts.** Wang and Hsiung proved in 1942 that the seven tangram pieces form exactly 13 convex shapes. More than 6,500 tangram problems come from 19th-century texts alone [S43]. The spatial atlas covers presentation [S46]. **H**
- **DLX does not apply directly** because pieces are not on a grid. Plant-then-reveal still works: the silhouette is the union of pieces placed by the generator, so it is solvable by construction.
- **Accept any covering, not the planted one.** Many silhouettes have several solutions. Snap rotations to 45° and positions to a fine grid. Rasterise the silhouette and the player's pieces to an offscreen canvas. Accept at ≥98–99% coverage with ≤1–2% overflow. **L (engineering)**
- **Clone risk** is low: the set is traditional. Do not copy silhouette collections from a specific modern book or app. **L**

### 5. Hex grids

- **Coordinates.** Store axial (q, r) and use cube (q, r, s = −q−r) for algorithms. Distance is (|dq| + |dr| + |ds|) / 2. Rotating 60° is (q, r) → (−r, q + r). A ring of radius k has 6k cells, and a hexagon of radius N has 1 + 3N(N+1) [S8][M]. **H**
- **Pixels.** Pointy-top layout: x = size·(√3·q + √3/2·r), y = size·(3/2·r). The inverse uses fractional cube coordinates plus cube rounding. Line drawing interpolates and rounds, with a small epsilon nudge for ties [S8][S9]. `hex.js` implements and round-trip-tests all of this [M]. **H**
- **Polyhexes.** Free counts for n = 1..7 are 1, 1, 3, 7, 22, 82, 333 (OEIS A000228) [S6][M], so there are 7 tetrahexes [S7]. Hex packing is the same DLX with a different neighbour table and the 12 lattice symmetries. Example: the 7 tetrahexes fit a 7×4 rhombus in 18 raw ways, which is 9 up to the rhombus's half-turn, found in 2,111 nodes [M]. **H**
- **Hex mirrors.** Headings are at 60°·d and mirror lines at 30°·m (m = 0..5). A mirror reflects heading d to (m − d) mod 6. This matches Euclidean reflection in all 36 cases [M]. Six mirror orientations against two on squares give richer beam puzzles (§11). **H**
- **Touch targets.** 44 px hexes allow about 8 per row on a 360 px screen. **L**
- **Clone risk:** hex math is generic, and ours is an independent implementation of standard formulas. Avoid hex-puzzle product names and level sets. **L**

### 6. Jigsaw puzzles from the player's image

**Tab geometry.** Draradech's generator draws each interior edge as three cubic Béziers. Tab size defaults to 20% (slider 10–30%) and jitter to 4% (0–13%). Its RNG is the fractional part of `Math.sin(seed)*10000` [S11]. The repository is CC0, except a save function that is "probably cc-by-sa" [S12]. We reuse only the control-point layout, rewritten with a seeded RNG. **H**

Two details found in verification (added in verification):
- Do not keep the `Math.sin` RNG. ECMAScript defines `Math.sin` as returning an "implementation-approximated" value [S48], so the same seed may cut different pieces in different browser engines. The xmur3 + sfc32 generator in `rng.js` uses only integer operations and avoids this.
- Draradech's generator links each edge's start-tangent jitter to the previous edge's end jitter (`a = flip == flipold ? -e : e`). Cut lines therefore pass smoothly through grid corners [S11]. Our `makeEdges` draws `e0` and `e1` independently, which leaves a small tangent kink (up to about atan(0.04/0.2) ≈ 11°) where cut lines cross. It is cosmetic only: both neighbours still share the identical curve. To match the original, set `e0 = -prevEdge.e1 · prevEdge.flip · flip` along each cut line. **H** (source code read)

**Shared edges.** `makeEdges` stores one record `{flip, b, c, d, e0, e1}` per interior edge. A piece outline walks its four edges forward or reversed. Both neighbours therefore use the same numbers, and the test asserts their points are identical [M]. Padding is `ceil(max(W,H)·(3·tab + 2·jitter))`, which is 23 px for 60×50 px pieces at the defaults. 600 outlines take about 10–16 ms and produce 266 KiB of SVG path data [M]. The verification re-run measured 15.8 ms; the original text said "about 10 ms" (corrected in verification). **H**

**Assembly and snapping** (`createAssembly`):
- Pieces live in union-find groups. Each group has a translation and a quarter-turn rotation.
- After a drop, compare only the true grid neighbours of the moved group's pieces. A neighbour group merges when the rotations match and the expected (rotated) offset is within `0.18·min(W,H)`.
- A group locks to the board when it is unrotated and within tolerance of its home position.

Snapping compares identities, never shapes or pixels, so two look-alike pieces can never lock wrongly (tested) [M]. Matching ambiguous pieces is the NP-complete jigsaw problem [S10]. Showing the picture and snapping by identity turns the game into a perception task that needs no solver. **H**

**Image source and privacy.**
- Use `<input type="file" accept="image/*">` or drag-and-drop. Then call `createImageBitmap(file, {resizeWidth, resizeHeight})`. Its `imageOrientation` defaults to `from-image`, which applies EXIF orientation [S13]. For `<img>`, CSS `image-orientation: from-image` does the same [S15]. Browser data lists the explicit `from-image` value from Chrome/Edge 112, Firefox 111 and Safari 16, and as Baseline from April 2023. On older engines EXIF handling may differ, so test one rotated phone photo [S49] (added in verification). **M**
- A canvas becomes tainted only when cross-origin data without CORS approval is drawn into it. Tainting blocks `getImageData`, `toBlob` and `toDataURL`, not drawing [S14]. A local file chosen by the user is not cross-origin, so pixels stay readable, for example to estimate difficulty from edge density [L, inference].
- Without an upload, generate art: SVG gradients, Voronoi cells, stripes, the player's initials. Render it through a `blob:` URL into an image, then a canvas [S47].
- Keep the image in memory, or in `localStorage` only if small. It never needs to leave the device. **M**

**Input and rendering.** Drag with Pointer Events and `setPointerCapture` (Baseline since July 2020) [S16], with `touch-action: none` on the board. Pre-render each piece once into its own canvas with a `Path2D` clip and move canvases with CSS transforms. Watch memory: at devicePixelRatio 2 a 106×96 px padded piece is a 212×192 bitmap (~160 KiB), so 600 pieces need ~95 MiB; above roughly 200 pieces use a shared atlas or draw on demand [L, arithmetic].

**Difficulty knobs.** Piece count (about 12–35 on phones), rotation on or off, uniform regions such as sky, pre-sorted edges; hints are "place one piece" and a ghost image. **L**

**Clone risk:** the jigsaw format is generic; the risk lies in the images. Never bundle copyrighted photos. Use uploads (the player's own) or procedural art. **L**

### 7. Sliding picture puzzles

The numbered-tile engine is in the sibling report [S44 §8]:
- Solvability is permutation parity combined with the blank's distance parity.
- Generate a uniform permutation, then fix the parity with one swap.
- Solve with IDA* (Manhattan distance plus linear conflict).

Picture-specific points:
- **Duplicate-looking tiles.** Images often contain flat areas, so two tiles can look identical. If the win check uses identity, players will "finish" a puzzle the game rejects. Either show faint numbers or treat pixel-identical tiles as interchangeable. With even one interchangeable pair, every arrangement becomes visually solvable, because swapping that pair flips the parity [M, by argument]. **M**
- **Size.** 3×3 on phones and 4×4 on tablets or desktops keep tiles ≥44 px [L]. Art comes from the same upload or procedural pipeline as §6.
- **Clone risk** is low: the format is from the 19th century [S44].

### 8. Match-3 (generic swap-to-match)

**Rules.** k colours on a grid. Swap two adjacent cells; the swap is legal only if it makes a run of ≥3. Runs clear, tiles fall, the top refills, and new runs cascade.

**Generation and moves.** Fill in row-major order and ban the colour that would complete a run of three to the left or above. At most two colours are banned, so k ≥ 3 always succeeds in one pass [M]. A swap is legal if a local `matchAt` test fires at either swapped cell (O(1)) [M].

Fresh no-match boards, 20,000 per row [M]:

| Board | k=4 | k=5 | k=6 | k=7 |
|---|---|---|---|---|
| 6×6: P(no move) / mean moves | 0.00% / 13.3 | 0.04% / 9.2 | 0.24% / 6.8 | 1.14% / 5.2 |
| 8×8 | 0.00% / 27.4 | 0.00% / 19.3 | 0.00% / 14.2 | 0.01% / 10.9 |
| 9×9 | 0.00% / 36.5 | 0.00% / 25.7 | 0.00% / 18.9 | 0.00% / 14.5 |

Generating a board and checking for a move takes about 5–11 µs (4.6–10.9) [M].

**Cascades** after one random legal move on 8×8 with seeded refill, 5,000 moves per row [M]:

| Colours | 1 wave | 2 | 3 | 4 | 5 | 6+ |
|---|---|---|---|---|---|---|
| 4 | 36.6% | 23.4% | 15.3% | 9.7% | 6.3% | 8.6% |
| 5 | 51.3% | 25.8% | 12.3% | 5.9% | 2.8% | 1.9% |
| 6 | 64.7% | 22.9% | 8.5% | 2.6% | 0.9% | 0.4% |

Fewer colours mean long chain reactions. Choose k for the feel you want and cap the animation time, not the logic.

**Dead boards during play** (200 games × 200 random moves) [M]:
- 6×6 with 7 colours: 66.4 per 1,000 moves.
- 8×8 with 6 colours: 1.27 per 1,000.
- 8×8 with 7 colours: 13.7 per 1,000.

`reshuffle` permutes the existing colours until the board has no match and at least one move. It needed a median of 2–7 tries (max 64). Always ship a reshuffle. **H**

**Replays and dailies.** Draw refills from the seeded stream in a fixed order (column by column, bottom-up). Then `seed + move list` reproduces a whole game, which daily challenges and leaderboards need [L].

**A finite puzzle mode: "clear the board".** Gravity, no refill; clear every tile within N moves. `solveClear` is an exact iterative-deepening search with memoisation. It prunes any colour with only 1–2 tiles left, which can never clear, and it matches plain BFS on small boards [M]. Random generate-and-test is wasteful. Of random stacks with no initial match (200 each), only 3.0% are solvable in ≤8 moves at 5 wide × 6 high with 3 colours × 6 tiles (0.6 ms per board), 2.0% with 4 colours × 6, and 0% at 6×7 with 4 × 6 [M].

Build these levels backwards: start from an empty board and "un-clear" runs [L, not implemented].

**Theory and difficulty.**
- Reaching a given score in a fixed number of swaps is NP-hard [S18]. Many other natural questions about generalised match-3 are NP-hard too [S19]. Both are abstract-only reads. **M**
- One industry approach measures difficulty as the average player success rate. It trains a CNN on player moves (800 levels, tested on 200 unseen ones) and predicts success better than an MCTS agent [S20]. Others evolve MCTS "personas" for automated playtesting [S21].
- Without player data, use a bot's win rate over many seeded runs under a move limit as a proxy, and calibrate later with `db` data [L].

**Clone risk (high in this genre).** Juul treats tile matching as a mechanic, not a genre [S17]. Wikipedia traces the line from Shariki (1994) to Bejeweled (2001) and Candy Crush Saga (2012) [S17].
- Avoid those names and words like "Crush" and "Saga". Avoid gem or candy art, saga-style level maps, and the look of known special pieces.
- In February 2014, during public controversy over its brand protection, King filed an express abandonment of its US "candy" trademark application (filed February 2013). King's stated reason was not the backlash. It said it had acquired the early rights to the "Candy Crusher" mark and considered those the best way to protect *Candy Crush* in the US. Its EU "candy" mark was unaffected. In the same period King opposed Stoic's "The Banner Saga" trademark [S30] (corrected in verification: the earlier wording implied the backlash caused the withdrawal). The episode shows how aggressively the space is policed.
- Spry Fox v. Lolapps let a copyright claim survive a motion to dismiss because the clone's setting and theme were too close. That is a pleading-stage ruling, not a finding of infringement [S28].

Use abstract symbols with colour plus shape (also better for colour-blind players) and your own theme. **M**

### 9. Slide-and-merge (generic)

**Rules.** Every move slides all tiles as far as possible. Two equal tiles that meet merge into the next tier. Each tile merges at most once per move: 2048's code tracks this with `mergedFrom` [S23]. In endless mode a new tile spawns after each move; 2048 spawns a 2 with probability 0.9 and a 4 otherwise [S23]. 2048 was released on 9 March 2014 under the MIT licence. Its author called it "conceptually similar" to Threes and a clone of 1024, which was itself a Threes clone [S22]. **H**

**Representation.** Store tiers 1, 2, 3, … and render them as shapes, colours, words or creatures, not powers of two (`merge.js`). Walls are −1; tiles stop at them, and each wall splits a line in two [M].

**Theory.** Generalised 2048 is NP-hard (reduction from 3SAT) [S24], and so are Threes, 1024 and their variants on m×n boards [S25]. Both are abstract-only reads. **M**

**A deterministic puzzle mode** (no spawns; goal: merge everything into one tile). Tiles come from splitting one tier-4 tile, placed at random. Exact BFS, 200 seeds per row [M]:

| Board | Solvable | Optimal moves (range) | Time per puzzle |
|---|---|---|---|
| 4×4, no walls, 6 tiles | 199/200 | 3–7, mostly 4–5 | 0.5 ms |
| 4×4, 3 walls, 6 tiles | 175/200 | 3–15 | 1.3 ms |
| 5×5, 5 walls, 8 tiles | 168/200 | 3–11 | 4.6 ms |
| 6×6, 8 walls, 12 tiles | 142/200 | 4–15 | 14.8 ms |

Walls create depth. Without them, optimal lines are short. BFS gives par, a full solution for hints, and a difficulty score (optimal length plus the number of dead-end first moves) [M/L].

**Clone risk (high for the look).** The name "2048", a 4×4 board of beige number tiles with powers of two and its colour ramp, and the "Threes" name and characters are the recognisable expressions. The MIT licence covers 2048's code; it does not grant use of a name or look [L]. Change the board (walls, other sizes), the symbols (tiers as shapes or words) and the goal (puzzle mode). **L**

### 10. Block-fit with line clears (generic)

**Rules.** The player gets three pieces and drags each onto an 8×8 or 10×10 board. Full rows *and* full columns clear. The game ends when none of the remaining pieces fits. There is no gravity, nothing falls, and there is no timer.

**Implementation** (`blockfit.js`). The board is an `Int32Array` of row bitmasks, and each orientation is a list of row masks. `fits` is a few ANDs. Full columns are the AND of all rows. The 15 generic shapes give 37 fixed orientations; with rotation by the player they are 15 rotatable pieces [M].

**A fair dealer.** Deal a triple only if all three pieces can be placed in some order, clears included (DFS `canPlaceAll`). Otherwise resample, up to 50 tries. A greedy bot over 100 games [M]:

| Board | Random dealer: turns median (p10–p90) | Fair dealer | Time per game |
|---|---|---|---|
| 8×8 | 13 (7–25) | 30 (10–80) | 2–3 ms |
| 10×10 | 17 (11–27) | 41 (15–90) | 4–7 ms |

Fair dealing more than doubles the length of a game. It is the main difficulty dial, along with piece weights and board size. A seeded daily deal makes scores comparable. **H**

**Theory.** Offline Tetris (the whole sequence known) is NP-complete for several objectives [S26, abstract]. The fairness check stays cheap because it only looks three pieces ahead. **M**

**Clone risk (high for falling-block designs).** In Tetris Holding v. Xio (D.N.J., 30 May 2012), the court found the following protected:
- the 20×10 playing field;
- "garbage" lines;
- "ghost" (shadow) pieces;
- the next-piece display;
- the colour change when pieces lock;
- squares filling the board at game over;
- above all, the "wholesale copying of the Tetris look": bright colours, individually delineated squares, the way pieces move and rotate [S27].

This was a summary-judgment opinion. The court said that "standing alone, these discrete elements might not amount to a finding of infringement" and that the wholesale copying of the look troubled it "more than the individual similarities" [S27] (precision added in verification).

Our design avoids falling pieces, a 10×20 well, ghost and lock effects, and the "-tris" name. Give pieces your own palette and style. We found no case law on the drag-and-drop 8×8 sub-genre (open question). **M**

### 11. Light-beam mirror puzzles

**Model** (`beam.js`). A source on the edge fires a beam. `/` and `\` are two-sided mirrors (heading tables `SLASH = [1,0,3,2]` and `BACK = [3,2,1,0]` for up/right/down/left). Walls absorb the beam, and targets let it pass. The player wins when every target is lit.

**Two rule sets:**
- **Rotate.** Mirror cells are given and the player taps to flip them: 2^m states, ideal for phones.
- **Place.** The player puts up to K mirrors on empty cells.

**Solving.** The solver decides each choice cell the first time the beam reaches it, and later visits reuse that decision. Each consistent configuration is therefore visited exactly once, using an undo stack and no copying. Untouched mirrors are "free", so uniqueness is defined on the mirrors the beam actually uses. **H**

**Generation:**
1. Plant a random path with m turns.
2. Put the last target at the path's end and more targets on the path. In rotate mode, add decoy mirror cells off the path.
3. While the solver (limit 2) finds a rival, add a target that the planted path lights but the rival misses.
4. Once the target budget is spent, add a wall on a rival-lit cell off the planted path.

Results, 60 seeds per row [M]:

| Mode, board, mirrors | Success | Targets (median) | Walls median (max) | Full-solve nodes (median) | Generation time |
|---|---|---|---|---|---|
| Rotate 6×6, 3 (+3 decoys) | 100% | 1 | 0 (0) | 20 | <1 ms |
| Rotate 8×8, 6 (+6) | 98% | 1 | 0 (1) | 52 | <1 ms |
| Rotate 10×10, 8 (+8) | 97% | 1 | 0 (1) | 93 | <1 ms |
| Place 6×6, 3 | 100% | 3 | 0 (8) | 1,001 | 0.4 ms |
| Place 7×7, 4 | 100% | 4 | 4 (14) | 3,498 | 1.5 ms |
| Place 8×8, 5 | 98% | 4 | 8 (14) | 5,898 | 6.3 ms (max 31) |

Rotate mode is unique with a single target and searched in under 100 nodes: a calm, casual mode. Place mode needs 3–4 targets and often walls, and 1,000–6,000 nodes: the "hard" mode. Theory only partly covers these rule sets (corrected in verification: the earlier text said "the theory agrees that beam routing can be easy").
- Viglietta shows that Deflektor (rotate mirrors to route a laser) is in L [S39]. That proof rests on Deflektor's mirrors taking any of 16 directions: "the ray never needs to be reflected twice by the same mirror", because one reflection can already send it anywhere. Our two-state `/` `\` mirrors with several targets do not have that property, so the L result does not transfer to them.
- Its sequel Mindbender is NL-hard. Even its Deflektor-like subgame is NL-complete, and Viglietta calls the full game "easily NP-hard and arguably PSPACE-complete" [S39].
- LaserTank is NP-complete even when movement is restricted to one column with only mirrors and blocks [S40].

Our measured node counts are therefore the practical guide. Difficulty comes from multiple targets, limited mirrors and side constraints [L]. **M**

**Variants.**
- Hex beams: 6 headings, mirrors every 30° (§5).
- Coloured beams and filters.
- "Count what you see in mirrors", as in Tatham's *Undead*. It credits the type to David Millar, who called it "Haunted Mirror Maze" [S41]. Tatham's collection is MIT-licensed [S42].

**Clone risk:** optics is generic. Avoid commercial laser-maze toy names and their challenge cards. If you reuse Tatham code, keep the MIT notice [S42]. **L**

### 12. Physics puzzles (draw, cut, drop, balance)

**Engines** (detailed in the physics atlas [S45]):
- matter.js 0.20.0 (MIT; `matter.min.js` is 83,476 bytes on cdnjs) is the default.
- planck.js 1.5.1 (MIT; a Box2D rewrite) is for gear, pulley, rope and motor joints and for continuous collision. **H**
- planck.js is **not on cdnjs**: the cdnjs API answers "Library not found". Load it from the allowed jsDelivr host instead, `https://cdn.jsdelivr.net/npm/planck@1.5.1/dist/planck.min.js` (297,211 bytes, HTTP 200 on 2026-12-10). matter.js 0.20.0 is on cdnjs [S50] (added in verification). **H**

**Fixed timestep, fresh world.**
- matter.js's `Runner.delta` is "the fixed timestep size used for Engine.update calls"; the recommended value is 1000/60 ms or smaller, and that is the default [S31].
- planck's `World.step(timeStep)` says the "time step … should not vary" [S33].
- Decouple rendering with an accumulator [S34].
- For validation, call `Engine.update(engine, delta)` directly in a loop, build a fresh world per attempt, and reset `Common._seed = 0`. matter.js's `Common.random` is a seeded LCG (×9301 + 49297 mod 233280) [S32]. **H**

**Determinism.**
- Replaying the same binary on the same machine can be exact [S35]. Our matter.js run gave bit-identical final positions for 381 drops in one process [M].
- Across machines, one needs the same compiler and architecture or a strict IEEE mode [S35]. Box2D v3 also disables FMA and implements its own trigonometry [S36].
- The JS engines call `Math.sin`/`Math.cos`, whose results the language does not pin down. ECMA-262 specifies them as "implementation-approximated" [S45][S48].

Never validate across devices with state hashes. Validate *windows* of winning actions at author time, and ship the timestep with the level. **M**

**Tunnelling.** matter.js has no continuous collision. In our test a ball of radius 10 px, falling about 515 px, passes through a 10 px static floor at 60 Hz but stops at 120 Hz. planck.js holds a ball on a 2 px floor at 30 Hz, and the same ball tunnels when `continuousPhysics: false` [M][S33]. Rules: make static parts ≥30 px thick in matter.js (our cup walls), or use planck with continuous collision. Always validate at the shipped delta. **H**

**Concave shapes.** `Bodies.fromVertices` uses the convex hull unless the poly-decomp library is supplied [S32]. For player-drawn strokes, build the body from a chain of thin rectangles or circles along the path, or decompose it yourself [L].

**Validation by sweep** (`physics_sweep.js`):
1. Discretise the player's action, e.g. drop x every 2 px.
2. Simulate each action in a fresh world.
3. Find the winning intervals and judge the level:
   - *unsolvable*: no winning drop;
   - *knife-edge*: the widest window is <12 px;
   - *too easy*: more than 25% of drops win;
   - *needle in a haystack*: fewer than 0.5% win.

These thresholds are engineering defaults [L]. Success means "inside the goal for 30 consecutive steps", never "comes to rest exactly at". Examples [M]:
- An open drop into a cup wins in one window (290–377 px; 87 px wide, 23.1% of drops) and is accepted.
- Adding a tilted catch-all ramp makes 76.6% of drops win, so that level is rejected as too easy.

**Generate-and-test numbers** [M]. We made 150 random levels with 2–3 ledges and simulated 191 drops each:
- 41 (27%) were accepted at 60 Hz.
- For only 10 of those did ≥80% of the drops in the widest 60 Hz window still win at 120 Hz.
- Rejections: 69 unsolvable, 21 too easy, 19 knife-edge.
- Each level took 53–81 ms, about 545k–813k engine steps per second.

So random levels are rarely good, a level validated at one timestep is a different level at another (lock the runner's delta), and validation belongs in the authoring loop, in a Worker. **H**

**Multi-step actions** (cut ropes in order, place planks, draw lines) need search, not a sweep. Ropossum, a generator and solver for *Cut the Rope* levels, runs a depth-first search over states simulated with the game's physics. At each step a Prolog agent lists only "sensible" actions; the "void" (wait) action filled 72.3% of states. Results:
- 4,500 evolved levels: 335 passed the design constraints and 123 were playable.
- Proving a level playable took 29.8 ± 58.3 s and explored 115 nodes on average.
- Proving a level unplayable took 210.6 ± 167.6 s and 638 nodes [S37][S38].
- Physics ran at 60 updates per second, but the agent was asked for its next action only every 10–17 physics steps, depending on the previous action. Rope cuts were followed by 10 steps, void by 12, air-cushion and bubble by 15, and rockets by 17. This "adaptive time step" is a cheap way to shrink the search tree [S37] (added in verification).

For artifacts: keep actions discrete and few (cut rope i at a coarse tick; one of K plank slots), prune with reachability rules, and search in a Worker at author time. **M**

**Other sub-types.**
- **Balance:** a beam on a fulcrum with integer weights at integer positions balances when Σ w·x = 0. Check it exactly with integers, with no engine needed. Use the engine only to *show* the tipping [H, mathematics].
- **Cut:** split a polygon along the player's line, then simulate.
- **Draw:** validate with the designer's stroke plus sampled perturbations of it (±N px), and accept only if the designer's solution is robust [L].

**Accessibility.** Nudge buttons, keyboard fine-tuning, trajectory preview, slow motion; under `prefers-reduced-motion` show the outcome path instead of a long animation. **L**

**Clone risk (high).** Do not use names, characters or set-ups from known physics games. Examples: the rope-candy-creature format studied in [S37]; slingshot-birds-versus-pigs; named "brain" physics apps; crayon-drawn looks. Use your own goals (deliver a ball to a cup, balance a scale), your own art, and generic titles. **L**

### 13. Performance summary

| Task | Measured cost [M] | Where to run |
|---|---|---|
| Count all distinct 6×10 pentomino packings | 2.3 s | Worker, author time only |
| First 6×10 solution | 10 ms | Anywhere |
| Unique packing, 6 / 10 pieces | 4 ms / 81 ms median (max 543 ms) | Worker for k ≥ 8 |
| Hex packing, 7 tetrahexes in a 7×4 rhombus | 2,111 nodes, <10 ms | Anywhere |
| 600 jigsaw outlines | ~10–16 ms | Main thread |
| Match-3 board and move check | 5–11 µs | Main thread |
| Block-fit simulated game (bot) | 2–7 ms | Anywhere |
| Merge puzzle BFS, 6×6 | 14.8 ms | Anywhere |
| Beam place mode 8×8 generation | 6.3 ms median, 31 ms max | Anywhere |
| Physics sweep, 191 drops | 53–81 ms | Worker or author time |

## Implications for @puzzle

**Build first.**
1. **One shared `dlx.js`.** It serves packing, polyhex and fairness checks. Run anything that can take more than 50 ms in a Worker from a `blob:` URL [S47].
2. **Template order by value and risk:**
   1. Polyomino "fill the shape" with unique generation, hint escalation and a Make-your-own region painter.
   2. Photo jigsaw from an upload, with a procedural fallback and the sliding-picture variant.
   3. Mirror beams: rotate mode for casual players, place mode for hard puzzles, hex as a remix.
   4. Merge puzzles with walls and par.
   5. Block-fit with a fair dealer and a daily seed.
   6. Match-3 with abstract symbols plus a "clear the board" puzzle mode.
   7. Physics drop or balance levels, validated by sweep.
3. **Make-your-own hooks: the player edits, the solver certifies before sharing.** Packing: "impossible / unique / N solutions", then auto-add hints. Beams: place mirrors; the generator adds targets until unique. Merge: place tiles and walls; BFS reports par. Physics: place ledges; the sweep shows the winning window and refuses knife-edge or trivial levels. Jigsaw and sliding: upload and choose a piece count.
4. **Ship each level as `{seed, generatorVersion, puzzle, solution, grade}`**, and re-verify in development builds.

**Patterns.** Colour *and* shape on tiles; 44 px targets; keyboard paths for drag, rotate and flip; instant outcomes for cascades and physics under `prefers-reduced-motion`; `localStorage` wrapped in try/catch; uploaded images kept on the device.

**Don'ts.**
- Never name a template after a commercial game. Avoid candy or gem art, 2048 tile palettes, the falling-tetromino well with ghost and next-piece preview, and known physics-game characters.
- Never bundle copyrighted images or fetch remote ones (blocked anyway).
- Never count all solutions just to test uniqueness, use `Math.random` in generators or a variable `dt` in physics, or compare physics state hashes across devices.

## Open questions

1. **Human calibration.** How do packing tiers, beam node counts and merge par map to real solve times and quit rates? Anonymous solve times in `db` could supply the success-rate data the industry uses [S20].
2. **Cross-engine determinism.** Does one matter.js level at one delta give identical outcomes in V8, SpiderMonkey and JavaScriptCore? Unmeasured; it decides whether a daily physics challenge can be verified on the client.
3. **Worker speed on phones in the gallery runtime.** `blob:` Workers are documented as working [S47]; phone timings for 50–500 ms jobs are unmeasured.
4. **Legal status** of the drag-and-drop 8×8 block-fit sub-genre and of merge mechanics beyond 2048 and Threes: no case law found. L until counsel reviews.
5. **Hard "clear the board" match-3 levels** by reverse construction: proposed, not implemented.
6. **Full 12-pentomino unique puzzles.** At 10 pieces generation already needs a median 2.2 hints and 81 ms; curated irregular 60-cell regions may beat online generation. Untested.
7. **Jigsaw memory** at DPR 3 on low-memory phones: unmeasured (the ~95 MiB in §6 is arithmetic).

## Sources

[S1] Donald E. Knuth, "Dancing Links" (arXiv cs/0011047, 2000) — https://arxiv.org/abs/cs/0011047 — Algorithm X, the dancing-links cover/uncover operations, the S heuristic; 1,568 rows for Scott's board and its 65 solutions; 6×10: 2,339 solutions, 902,631 nodes / 309,134,131 updates (28,320,810 / 4,107,105,935 without S); secondary columns; 16,146 full-chessboard dissections; Dudeney 1907 — read: full

[S2] Wikipedia, "Exact cover" — https://en.wikipedia.org/wiki/Exact_cover — NP-complete, one of Karp's 21 problems — read: full

[S3] Wikipedia, "Pentomino" — https://en.wikipedia.org/wiki/Pentomino — Golomb 1953 and the FILiPiNo names; rectangle counts 2,339 / 1,010 / 368 / 2; Blokus, Lonpos and the 5×11 "101 Game" — read: full

[S4] Wikipedia, "Polyomino" — https://en.wikipedia.org/wiki/Polyomino — enumeration methods (Redelmeier, transfer matrices), free/one-sided/fixed definitions — read: full

[S5] OEIS A000105, b-file — https://oeis.org/A000105/b000105.txt — free polyomino counts 1, 1, 2, 5, 12, 35, 108, 369, … — read: full

[S6] OEIS A000228, b-file — https://oeis.org/A000228/b000228.txt — free polyhex counts 1, 1, 3, 7, 22, 82, 333, … — read: full

[S7] Wikipedia, "Polyhex (mathematics)" — https://en.wikipedia.org/wiki/Polyhex_(mathematics) — 7 free tetrahexes, chirality, enumeration conventions — read: full

[S8] Amit Patel (Red Blob Games), "Hexagonal Grids" — https://www.redblobgames.com/grids/hexagons/ — axial/cube coordinates, distance, rotation, rings, spirals, layouts, pixel conversion, rounding, line drawing — read: full

[S9] Red Blob Games, "Implementation of Hex Grids" — https://www.redblobgames.com/grids/hexagons/implementation.html — layout matrices and the start-angle convention — read: partial

[S10] Erik D. Demaine and Martin L. Demaine, "Jigsaw Puzzles, Edge Matching, and Polyomino Packing: Connections and Complexity", Graphs and Combinatorics 23 (2007) — https://erikdemaine.org/papers/Jigsaw_GC/ — all three are NP-complete and inter-convertible — read: snippet (abstract page)

[S11] Draradech, jigsaw generator source — https://raw.githubusercontent.com/Draradech/jigsaw/master/jigsaw.html — three-Bézier tab layout, tab size 20% (10–30%), jitter 4% (0–13%), `Math.sin` RNG — read: full

[S12] Draradech, jigsaw README (licence) — https://raw.githubusercontent.com/Draradech/jigsaw/master/README.md — CC0 except the save function ("probably cc-by-sa") — read: full

[S13] MDN, "Window: createImageBitmap()" — https://developer.mozilla.org/en-US/docs/Web/API/Window/createImageBitmap — `imageOrientation` default `from-image` (EXIF), `resizeWidth`/`resizeHeight` — read: full

[S14] MDN, "Allowing cross-origin use of images and canvas" — https://developer.mozilla.org/en-US/docs/Web/HTML/How_to/CORS_enabled_image — what taints a canvas and which reads then throw — read: full

[S15] MDN, "image-orientation" — https://developer.mozilla.org/en-US/docs/Web/CSS/image-orientation — `from-image` uses EXIF data — read: partial

[S16] MDN, "Element: setPointerCapture()" — https://developer.mozilla.org/en-US/docs/Web/API/Element/setPointerCapture — Baseline, widely available since July 2020 — read: partial

[S17] Wikipedia, "Tile-matching video game" — https://en.wikipedia.org/wiki/Tile-matching_video_game — Juul: a mechanic, not a genre; Shariki (1994) → Bejeweled (2001); Candy Crush Saga (2012) — read: full

[S18] Toby Walsh, "Candy Crush is NP-hard" (arXiv 1403.1911) — https://arxiv.org/abs/1403.1911 — score in a fixed number of swaps is NP-hard — read: snippet (abstract)

[S19] Luciano Gualà, Stefano Leucci, Emanuele Natale, "Bejeweled, Candy Crush and other Match-Three Games are (NP-)Hard" (arXiv 1403.5830) — https://arxiv.org/abs/1403.5830 — natural questions on generalised match-3 are NP-hard — read: snippet (abstract)

[S20] Gudmundsson et al., "Human-Like Playtesting with Deep Learning" (IEEE CIG 2018) — https://www.gwern.net/doc/reinforcement-learning/imitation-learning/2018-gudmundsson.pdf — difficulty as average success rate; CNN trained on player moves; 800 training / 200 test levels; better than MCTS — read: partial

[S21] Mugrai, de Mesentier Silva, Holmgård, Togelius, "Automated Playtesting of Matching Tile Games" (arXiv 1907.06570, IEEE CoG 2019) — https://arxiv.org/abs/1907.06570 — procedural personas by evolving MCTS utility functions — read: snippet (abstract)

[S22] Wikipedia, "2048 (video game)" — https://en.wikipedia.org/wiki/2048_(video_game) — released 9 March 2014, MIT; "conceptually similar" to Threes; clone of 1024, itself a Threes clone — read: full

[S23] Gabriele Cirulli, 2048 repository: README, LICENSE.txt, js/game_manager.js, js/grid.js — https://raw.githubusercontent.com/gabrielecirulli/2048/master/js/game_manager.js (and siblings) — MIT licence (2014); spawn 2 with p = 0.9, else 4; `mergedFrom` single-merge rule — read: full

[S24] Abdelkader, Acharya, Dasler, "On the Complexity of Slide-and-Merge Games" (arXiv 1501.03837) — https://arxiv.org/abs/1501.03837 — NP-hardness of 2048 decision problems via 3SAT — read: snippet (abstract)

[S25] Stefan Langerman, Yushi Uno, "Threes!, Fives, 1024!, and 2048 are Hard" (arXiv 1505.04274) — https://arxiv.org/abs/1505.04274 — NP-hard to reach a given tile on m×n boards — read: snippet (abstract)

[S26] Demaine, Hohenberger, Liben-Nowell, "Tetris is Hard, Even to Approximate" (arXiv cs/0210020) — https://arxiv.org/abs/cs/0210020 — offline Tetris objectives NP-complete and inapproximable — read: snippet (abstract)

[S27] Tetris Holding, LLC v. Xio Interactive, Inc., Opinion (D.N.J., 30 May 2012) — https://cases.justia.com/federal/district-courts/new-jersey/njdce/3:2009cv06115/235418/61/0.pdf — protected expression: 20×10 field, garbage lines, ghost pieces, next-piece display, lock colour change, game-over fill; "wholesale copying of the Tetris look" — read: partial (facts and the expression analysis)

[S28] Eric Goldman, "Recent Ruling in Triple Town/Yeti Town Game App Dispute…" (3 Oct 2012), on Spry Fox v. Lolapps, No. 2:12-cv-00147-RAJ, W.D. Wash. 18 Sept 2012 — https://blog.ericgoldman.org/?p=10653 (redirects to /archives/2012/10/recent_ruling_i.htm) — ruling on a motion to dismiss; 6×6 grid "functional"; rules get thin protection; claim adequately pled on similar setting and theme. A secondary source: the order itself was not read — read: full

[S29] U.S. Copyright Office, Circular 33, "Works Not Protected by Copyright" — https://www.copyright.gov/circs/circ33.pdf — exclusion of "any idea, procedure, process, system, method of operation…" — read: full

[S30] Alex Wawro, "King files to abandon 'candy' trademark in the U.S." (Game Developer, 25 Feb 2014) — https://www.gamedeveloper.com/business/king-files-to-abandon-candy-trademark-in-the-u-s- — express abandonment filed; EU mark unaffected; Candy Crusher and Banner Saga context — read: full

[S31] matter.js docs, "Matter.Runner" — https://brm.io/matter-js/docs/classes/Runner.html — `delta` is the fixed timestep; recommended ≤ 1000/60 ms; default 1000/60 — read: partial

[S32] matter.js 0.20.0 source (npm package: src/core/Common.js, src/factory/Bodies.js) — https://www.npmjs.com/package/matter-js — `Common._seed` LCG (9301, 49297, 233280); `fromVertices` falls back to the convex hull without poly-decomp; MIT — read: partial (those files)

[S33] planck.js 1.5.1 (npm package: README, dist/planck.d.ts) — https://www.npmjs.com/package/planck — Box2D rewrite; `continuousPhysics` option; `step(timeStep)` "should not vary"; MIT — read: partial

[S34] Glenn Fiedler, "Fix Your Timestep!" — https://gafferongames.com/post/fix_your_timestep/ — fixed dt with an accumulator, decoupled rendering — read: full

[S35] Glenn Fiedler, "Floating Point Determinism" — https://gafferongames.com/post/floating_point_determinism/ — same-machine replays can be exact; cross-machine needs the same compiler and architecture or a strict IEEE mode — read: full

[S36] Erin Catto, "Determinism" (Box2D blog, Aug 2024) — https://box2d.org/posts/2024/08/determinism/ — Falling Hinges CI test; disable FMA; custom trigonometry for cross-platform determinism — read: full

[S37] Mohammad Shaker, Noor Shaker, Julian Togelius, "Evolving Playable Content for Cut the Rope through a Simulation-Based Approach" (AIIDE 2013) — https://cdn.aaai.org/ojs/12690/12690-52-16207-1-2-20201228.pdf — Prolog agent plus DFS over simulated states; 4,500 → 335 → 123 playable; 29.8 ± 58.3 s vs 210.6 ± 167.6 s; 115 vs 638 nodes; void action 72.3% — read: full

[S38] Michael Cook, "The Saturday Paper — Guaranteed Candy" (Game Developer, 30 Nov 2013) — https://www.gamedeveloper.com/design/the-saturday-paper-guaranteed-candy — explanation of the Ropossum solver's state abstraction and "sensible moves" — read: full

[S39] Giovanni Viglietta, "Gaming is a hard job, but someone has to do it!" (arXiv 1201.4995) — https://arxiv.org/pdf/1201.4995 — Deflektor in L; Mindbender NL-hard — read: partial (summary table, §3.2, §3.5)

[S40] Per Alexandersson, Petter Restadh, "LaserTank is NP-complete" (arXiv 1908.05966) — https://arxiv.org/abs/1908.05966 — NP-complete even in one column with only mirrors and blocks — read: snippet (abstract)

[S41] Simon Tatham's Puzzles manual, "Undead" — https://www.chiark.greenend.org.uk/~sgtatham/puzzles/doc/undead.html — mirror-sight rules; invented by David Millar as "Haunted Mirror Maze" — read: full

[S42] Simon Tatham's Puzzles, licence — https://www.chiark.greenend.org.uk/~sgtatham/puzzles/doc/licence.html — MIT licence — read: full

[S43] Wikipedia, "Tangram" — https://en.wikipedia.org/wiki/Tangram — 13 convex configurations (Wang & Hsiung 1942); 6,500+ problems from 19th-century texts — read: full

[S44] @puzzle internal, "Path, loop, connection and sliding puzzles" — research/algorithms/path-loop-connection-sliding.md — shared generator architecture; sliding-tile parity, uniform shuffles, IDA* (§8) — read: full

[S45] @puzzle internal, "Physics, mechanical, 3D and programming puzzles" atlas — research/atlas/physics-mechanical-3d-programming.md — engine table (matter.js 83,476 B, planck.js 297,211 B, licences), trig in every step, determinism notes, validation recipe — read: full

[S46] @puzzle internal, "Spatial, visual and memory puzzles" atlas — research/atlas/spatial-visual-memory.md — dissection, packing and picture-assembly entries — read: partial

[S47] @puzzle internal, "Platform capabilities and rules" — research/platform/capabilities-and-rules.md — images only data:/blob:/own files; file inputs and dropped files work; Workers from own files or blob: URLs; storage may throw — read: partial

[S48] Ecma International, ECMA-262 (2025), §21.3.2.31 "Math.sin" — https://tc39.es/ecma262/2025/#sec-math.sin — returns "an implementation-approximated Number value", so `Math.sin`-based RNGs and trigonometry are not portable across engines (added in verification) — read: partial (that section)

[S49] web-features (W3C WebDX Baseline data), `data.json` — https://unpkg.com/web-features/data.json — `pointer-events-api` (incl. `setPointerCapture`) Baseline low 2020-07-28; `createImageBitmap` `imageOrientation: "from-image"` from Chrome/Edge 112, Firefox 111, Safari 16 (Baseline low 2023-04-06) (added in verification) — read: full (those entries)

[S50] cdnjs API and jsDelivr — https://api.cdnjs.com/libraries/matter-js , https://api.cdnjs.com/libraries/planck , https://cdn.jsdelivr.net/npm/planck@1.5.1/dist/planck.min.js — matter-js 0.20.0 (MIT) on cdnjs, 83,476-byte `matter.min.js`; planck "Library not found" on cdnjs; planck 1.5.1 min build on jsDelivr is 297,211 bytes (checked 2026-12-10, added in verification) — read: full

## Gaps

These parts of the brief are covered only partly (added in verification; the missing research is not written here):
- **Tangram / free-angle dissections:** there is no companion code, no measured performance and no difficulty model. The raster-coverage acceptance thresholds (98–99%) are untested engineering guesses.
- **Physics "cut" and "draw" sub-types:** only the 1-D drop sweep is implemented and measured. Polygon cutting, drawn-stroke bodies, the perturbation-robustness check and multi-step search (beyond the Ropossum summary) are not implemented or validated.
- **Hex-grid puzzles as a family:** hex packing and hex mirrors are covered. Other hex genres and a hex-specific difficulty model are not discussed, and there is no generation or solvability measurement beyond the 7-tetrahex example.
- **Sliding picture puzzles:** generation, solvability and difficulty are delegated to the sibling report [S44]. The interchangeable-tile parity argument is not tested in code.
- **Jigsaw difficulty and rotation:** piece-count and rotation knobs are engineering judgement [L], with no measurement or player data.

## Verification log

Adversarial re-check on 2026-12-10. Primary sources were downloaded and read directly (curl plus pdftotext), and the companion code was re-run in Node 22.23. In the verification run, all 11 polyomino, 8 hex, 5 jigsaw and 12 tile-game tests passed, and so did the 4 physics tests (matter-js 0.20.0 and planck 1.5.1 installed in a scratch folder).

| # | Claim | Verdict | Sources / method |
|---|---|---|---|
| 1 | Knuth: 6×10 with X in the upper-left quarter takes 902,631 nodes / 309,134,131 updates; without S, 28,320,810 / 4,107,105,935 | confirmed (verbatim) | arXiv cs/0011047 PDF, p. 11 [S1] |
| 2 | Knuth: Scott's 8×8-minus-centre has exactly 1,568 rows and 65 essentially different solutions | confirmed | [S1] pp. 2–3; reproduced: `buildPlacements` gives 1,568 placements and `countDistinct` gives 65 (45,438 nodes) |
| 3 | Wikipedia: 2,339 / 1,010 / 368 / 2 solutions for 6×10 / 5×12 / 4×15 / 3×20 | confirmed | Pentomino wikitext [S3]; Knuth also gives 2,339; `test_polyomino.js` reproduces all four; the snippet alone gives 9,356 raw 6×10 = 4 × 2,339 and 4,040 raw 5×12 = 4 × 1,010 |
| 4 | OEIS A000105 gives 1, 1, 2, 5, 12, 35, 108, 369 and A000228 gives 1, 1, 3, 7, 22, 82, 333 | confirmed | OEIS b-files [S5][S6]; `test_polyomino.js` and `test_hex.js` reproduce them |
| 5 | Tetris Holding v. Xio (D.N.J., 30 May 2012): the protected elements listed, and "wholesale copying of the Tetris look" | confirmed, with precision added | Opinion PDF read for those sections (signed "Dated: May 30, 2012", Wolfson J.) [S27]. Added: summary-judgment ruling; the elements "standing alone" might not suffice |
| 6 | Spry Fox v. Lolapps (W.D. Wash., 18 Sept 2012): 6×6 grid functional, thin protection for rules, claim proceeds on setting and theme | confirmed (secondary source), with precision added | Goldman blog read in full via curl [S28]. Added: motion-to-dismiss stage. The order itself was not read |
| 7 | matter.js: `Runner.delta` is the fixed timestep, recommended ≤ 1000/60 ms, default 1000/60; `Common._seed` LCG ×9301 + 49297 mod 233280 | confirmed | brm.io Runner docs, and matter-js 0.20.0 `src/core/Runner.js` and `src/core/Common.js` (initial `_seed = 0`) [S31][S32] |
| 8 | Ropossum (AIIDE 2013): 4,500 → 335 → 123; 29.8 ± 58.3 s vs 210.6 ± 167.6 s; 115 vs 638 nodes; void 72.3% | confirmed (verbatim) | AAAI PDF, "Results and Analysis" [S37]. Added: adaptive time step of 10–17 physics steps per decision |
| 9 | Viglietta: Deflektor in L, Mindbender NL-hard. Alexandersson & Restadh: LaserTank NP-complete in one column with mirrors and blocks | confirmed; the inference drawn from it was **corrected** | arXiv 1201.4995 PDF, §§ on Deflektor and Mindbender [S39]; arXiv 1908.05966 abstract [S40]. The L proof relies on 16-direction mirrors, so it does not cover our two-state rotate mode |
| 10 | 2048: released 9 March 2014 under MIT; `game_manager.js` spawns a 2 with probability 0.9, else a 4 | confirmed | `addRandomTile`: `Math.random() < 0.9 ? 2 : 4`; LICENSE.txt "Copyright (c) 2014"; Wikipedia wikitext [S22][S23]. `merge.js` checked to merge the pair nearest the wall first, as 2048 does |
| 11 | Draradech: CC0 except the save function ("probably cc-by-sa"); `Math.sin(seed)*10000` RNG; tab 20% (10–30), jitter 4% (0–13) | confirmed | README.md and jigsaw.html source [S11][S12]. UI tab 20% maps to t = 0.1 (= tab/200), which matches `jigsaw.js`. Added notes on `Math.sin` portability [S48] and the dropped tangent link |
| 12 | Companion measurement: 150 drop levels → 41 accepted at 60 Hz, 10 robust at 120 Hz; 69 unsolvable / 21 too easy / 19 knife-edge | confirmed (exact re-run) | `bench.js physics` with matter-js 0.20.0 reproduced every count; 57 ms per level |
| 13 | Unique-packing table (hint rates, tiers, solution counts) | confirmed | `bench.js packing` reproduced every count exactly. Times differ slightly (k = 9 median 28.0 ms vs 24.6 ms; k = 10 median 94.8 ms vs 81 ms, max 503 ms vs 543 ms); machine variance, as the header warns |
| 14 | Match-3 tables: dead-board rates, cascades, dead boards in play, reshuffle tries, clear-the-board rates | confirmed | `bench.js match3` reproduced every percentage, count and rate exactly |
| 15 | Block-fit fair dealer: median 13 → 30 (8×8), 17 → 41 (10×10); merge BFS table; beam generator table | confirmed | `bench.js blockfit/merge/beam` reproduced them; merge 4×4 no-wall histogram sums to 199/200 |
| 16 | 600 jigsaw outlines in "about 10 ms" | **corrected** to 10–16 ms | `test_jigsaw.js` re-run: 15.8 ms |
| 17 | King "candy" abandonment "after a backlash" | **corrected** | Game Developer article read in full [S30]. King's stated reason was the acquired "Candy Crusher" rights; the US application was filed in Feb 2013 |
| 18 | `createImageBitmap` `imageOrientation` default `from-image` (EXIF); `setPointerCapture` Baseline since July 2020 | confirmed, with a browser-version caveat | MDN source (mdn/content) [S13]; web-features data [S49] |
| 19 | Red Blob Games hex facts: distance, 60° rotation (q, r) → (−r, q + r), ring 6k, hexagon 1 + 3N(N+1), pointy layout basis | confirmed | redblobgames.com/grids/hexagons page text [S8]; `test_hex.js` passes |
| 20 | Box2D v3 disables FMA and uses custom trig; Fiedler on same-machine vs cross-machine determinism | confirmed | box2d.org determinism post [S36]; gafferongames article [S35] |
| 21 | Tangram: 13 convex shapes (Wang & Hsiung 1942); 6,500+ problems | confirmed | Tangram wikitext [S43] |
| 22 | Tatham Undead credits David Millar ("Haunted Mirror Maze") | confirmed | Tatham manual page [S41] |
| 23 | Gudmundsson et al.: success rate as difficulty; 800 training / 200 unseen levels; CNN beats MCTS | confirmed | PDF read [S20] (the 800 levels build the prediction model) |
| 24 | Demaine & Demaine: jigsaw, edge-matching and packing NP-complete and inter-convertible; Walsh: Candy Crush score problem NP-hard | confirmed (abstracts only, as labelled) | erikdemaine.org abstract [S10]; arXiv 1403.1911 abstract [S18] |
| 25 | matter.js `matter.min.js` is 83,476 bytes on cdnjs, MIT; planck 1.5.1 MIT | confirmed; added that planck is not on cdnjs | cdnjs file and API; npm registry; jsDelivr [S50] |

Code review notes:
- No functional bugs were found. The snippet output and all asserted counts reproduce.
- One cosmetic deviation was found in `jigsaw.js` (independent end-tangent jitter, so cut lines kink at corners) and is documented in §6. The code was left unchanged, because the shared-curve guarantee and the tests are unaffected.
- `WebFetch` could not resolve some hosts in this environment (developer.mozilla.org, blog.ericgoldman.org), so those pages were read with curl through the proxy instead. Nothing was left unverifiable for that reason.
