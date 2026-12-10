# Shading and region logic puzzles: exact solvers, unique generators, difficulty grading and mobile fit

_Scope: nonogram, no-guess mine fields, star placement (Star Battle family), binary grids (Binairo/Takuzu family), Hitori, Light Up (Akari), Tents, Nurikabe; briefly Norinori, LITS, Heyawake. Rules, unique generators, solvers, SAT in the browser, difficulty grading, phone sizes, JS speed, names · Researched 2026-12-10 · Confidence legend: **H** = primary source (or its source code) read, or reproduced by our own node run; **M** = primary source read in part, or reliable secondary source; **L** = snippet, inference or unverified._

**Companion code** in `shading-region/` next to this file. It is plain ES2020, runs in the browser or a Worker, and has no dependencies; only `sat_crosscheck.js` optionally loads `logic-solver`. Every file was tested in Node 22.

| File | Contents | Self-test |
|---|---|---|
| `nonogram.js` | Exact O(n·k) line solver, propagation, probing, solution counter, sweep difficulty, grader, random generator, two picture repairs, text ids | `node test_nonogram.js` |
| `minesweeper.js` | 3-level deduction solver; no-guess generator (solve, perturb, re-solve) | `node test_minesweeper.js` |
| `starbattle.js` | One-star exact counter, region-repair generator, 5-tier grader | `node test_starbattle.js` |
| `sat_crosscheck.js` | SAT encodings (nonogram, star placement, Hitori with lazy connectivity cuts) vs our solvers | `node sat_crosscheck.js` |
| `bench_nonogram.js` | Reproduces the nonogram **[M]** numbers | `node bench_nonogram.js` |
| `verify_report_code.js` | Checks the §2.8 code block of this file against brute force, `nonogram.js` and the 4×4 census | `node verify_report_code.js` |

**[M]** = measured by us [S35] on one cloud x86 core with Node 22. We did not test phones, so read the timings as relative.

---

## TL;DR

1. **Uniqueness checks cost milliseconds at phone sizes**, even though every genre here is NP-complete in general (Star Battle via the equivalent "Parks" puzzle [S38]; Tents only via an informal 2012 proof sketch [S39]; see §12). Use an exact propagator plus DFS that stops at 2 solutions. Measured costs [M]:
   - grading random 15×15 nonograms: mean 3 ms, worst 61–73 ms;
   - unique 10×10 one-star maps: mean 77–80 ms;
   - no-guess 30×16/99 mine fields: mean 3–4 ms.

   (Ranges = two separate runs on the same kind of machine; expect ±30% run-to-run.) Generate in a Web Worker with a node cap. H
2. **Random nonograms: use Tatham's recipe.** Blur noise once and threshold at 50% black. Reject single-colour lines. Keep only pictures that *line solving alone* completes, which implies uniqueness [S1]. This takes 0.3 ms per accepted 15×15 and 10 ms per 30×30 [M]. Without the blur, acceptance at 30×30 is 0 of 600 [M]. H
3. **Line-solvable is the right ceiling for casual nonograms.**
   - Our 4×4 census reproduces the published one exactly: 51,234 of 65,536 pictures are line-solvable. A further 1,128 are unique, and every one of those yields to one-cell probing [S11][M].
   - At 6×6 we measured 70.78% ± 0.20%, which supports Batenburg et al.'s 70.76% over a thesis's 71.97% [S9][S11][M].
   - Newspaper nonograms are typically of this class [S12].

   H
4. **One exact line solver drives everything:** generation, uniqueness, hints ("row 7 forces cells 3–5") and difficulty. Ours is an O(n·k) DP taking 2 µs per 15-cell line. It matches brute force on 200,000 lines (§2.8) [M]. H
5. **User-drawn pictures need repair.** Offer two fixes:
   - Tatham's minimal *givens*: pre-filled cells [S1].
   - Batenburg's *adapt*: blacken the best extra pixel [S9].

   Our two 12×12 test drawings (2 and 20 solutions as drawn) needed 1 and 3 givens, or 1 and 3 extra pixels [M]. H
6. **Grade two-sided: solvable at tier T, not at T−1.** This is Tatham's rule for Singles (plus a "sneaky" step) and Light Up [S2][S3]. For nonograms, use Batenburg's sweep count [S9]; the 15×15 median is 8 [M]. H
7. **No-guess mines: solve, perturb, re-solve** (Tatham's `mineperturb`) [S6].
   - Rejection alone gives a no-guess board only 10.9% of the time at expert density, and 0.9% at 25% density [M].
   - Perturbation produced every board we asked for, including the dense 16×16/99 preset (123 ms mean) [M].
   - Above a critical density, inference-only play becomes almost impossible [S26][S27].

   H
8. **Random star-placement regions are almost never unique:** 0 of 300 at 8×8 and 10×10 [M]. Repair: move a second solution's star cell into a neighbouring region that already holds another of its stars. This takes 2.3 ms at 8×8 and 77 ms at 10×10 [M]. H
9. **SAT can run in the page but is a test tool, not the engine.** `logic-solver` 2.0.1 is MIT-licensed MiniSat compiled to JS, served as ESM by jsDelivr. It works with string-eval disabled in Node, both as the npm package and as the jsDelivr ESM bundle under simulated browser-main-thread and module-Worker globals [S32][S33][M]; a real artifact frame is still untested. It agreed on 470 of 470 instances (350 against our solvers, 120 Hitori against brute force) but was roughly 60–120× slower [M]. H/M
10. **Connectivity rules: use lazy cuts.** These cover Hitori, Heyawake, the Nurikabe sea and LITS. For each stranded white component, add one clause and re-solve. This matched brute force on 120 of 120 Hitori instances [M]. A 2026 study (Python/PySAT, 5 s timeout) found that SAT wins on Binairo but backtracking wins on Hitori, because of the repeated connectivity checks with whole-assignment blocking clauses [S23]. The Hitori SAT deficit is size-driven: SAT solved 91% at 8×8–16×16, 17% at 18×18–26×26 and none from 28×28 up [S23]. H
11. **Tents: the tree–tent matching must be unique when generating.** Players' answers may use any matching. A unique matching is found greedily in O(V+E) [S4]. H
12. **Names to avoid.**
    - PICROSS is a live US registration owned by Nintendo of America (Reg. 6,077,332) [S14].
    - Binairo and Takuzu are EU marks per Wikipedia, which cites EUIPO records accessed in 2019; their current status was not checked (EUIPO/TMview unreachable from here) [S22].
    - Queens and Tango are LinkedIn's names [S31].
    - Nikoli genre names are unverified.

    Use generic titles in Tatham's style (Pattern, Singles, Light Up, Unruly, Mines). H/M/L
13. **Phone fit (360 px, 44 px targets).** About 7–8 cells fit across without zoom: star 8×8, binary 6×6–8×8, Light Up 7×7, Hitori ≤8×8, nonogram ≤8×8 with clues. A 15×15 nonogram or 16×16 mines needs zoom or a cursor. M

---

## Findings

### 1. One architecture for all shading puzzles

Every genre here is a grid of binary decisions (shaded or not, mine or not, star or not) under constraints. One five-layer engine fits them all. It is also the pattern in Tatham's collection, where every generator calls the game's own solver [S1]–[S6].

| Layer | Job | Nonogram example |
|---|---|---|
| State | `Uint8Array`: 0 unknown, 1 shaded, 2 unshaded | — |
| Propagator | Exact local rules to a fixpoint; detect contradictions | Line solver on dirty rows and columns (µs) |
| Technique ladder | Human-named rules, cheapest first; record the highest tier used | line → probe → search (ms) |
| Counter | DFS over the propagator; stop at 2; return both solutions | `countSolutions(p,{limit:2})` |
| Generator | Full solution → clues → accept, reject or repair | random picture → line-solvable? |

Rules that follow:

- **Count only the visible answer** (the shading), never helper variables (§11).
- **Ladder-solvable implies unique**, and it also guarantees a no-guess path. Tatham's generators accept only what the game's own solver finishes [S1][S2][S3][S5]. Keep the counter for editors and tests.
- **Grade two-sided:** tier T solves the puzzle and tier T−1 does not (Singles' `new_game_is_good`; Light Up's final check) [S2][S3].
- **Run in a Worker with a node cap** (`maxNodes`). Workers from own files or `blob:` URLs work [S36]. Redraw when the cap is hit.

### 2. Nonogram (picture logic)

**Rules.** Shade cells so that each row's and column's clue lists, in order, the lengths of its black runs. Runs are separated by at least one white cell [S7][S13]. Solved puzzles usually show a picture. Tatham's generated ones look like noise; one user told him this is good, because it stops guessing from the picture [S7].

**Complexity.** Solvability is NP-complete (Ueda & Nagao 1996). Deciding whether a given solution is unique is NP-hard. In practice, published puzzles are mostly "simple", meaning solvable one line at a time [S9][S12][S13]. H

#### 2.1 The line solver ("Settle")

Settling a line fixes every unknown cell that takes the same value in *every* arrangement of the clue that fits the known cells. Batenburg & Kosters solve this with a polynomial dynamic program [S9][S12]; Wikipedia's summary is that their solver "solves lines in quadratic time at most" [S13]. Ours uses two reachability tables:

- `F[j][i]`: the prefix [0, i) fits blocks 0..j−1, where each non-final block owns its separator;
- `B[j][i]`: the suffix [i, n) fits blocks j..k−1.

A cell can be black if some valid block placement covers it; a difference array marks this in O(1) per placement. A cell can be white if it is a separator, or if `F[j][c] && B[j][c+1]`. Total cost: O(n·k).

- **Correctness.** It matches brute force on 200,000 random partial lines (n ≤ 12, 39,808 infeasible) [M].
- **Speed.** 1.2 µs per line at n = 10, 2.0 µs at 15, 2.9 µs at 20, 5.5 µs at 30 [M].
- **Wolter's survey.** His webpbn.com survey is the standard comparison of solvers [S12][S13]. Snippets say his pbnsolve uses probing and caches line solutions [S15, snippet]. We could not reach the site. L

Human techniques such as overlap and edge forcing are special cases of Settle. For finer grading, a weaker overlap-only tier could sit below it (not implemented).

#### 2.2 Propagation, probing and search

- **Propagation.** Queue dirty lines and settle each. Every changed cell dirties the crossing line. Tatham handles the most-changed lines first, and "deductions involving more than one row and/or column at a time are not supported" [S1].
- **Probing.** Assume a cell is black and propagate. If that contradicts, the cell is white, and vice versa. This is the single-guess step of Batenburg & Kosters' Solver1 [S10] and Wensveen's "probe" [S11].
- **Unique but not line-solvable.** Tatham's 4×4 example `4x4:2/1/2/1/1.1/2/1/1` (found by Bella Image) [S1]: line solving makes no progress, and one probe solves it [M].
- **2-SAT relaxation.** Batenburg & Kosters also derive a 2-SAT instance from the line information. Variables that take the same value in all its satisfying assignments can be fixed [S10]. This is an alternative middle tier.
- **Search.** DFS branches on the line with the fewest unknowns and stops at 2. It returns both grids, so an editor can show `diffCells(a, b)`.

#### 2.3 How common are unique and line-solvable puzzles?

| Size | Line-solvable ("simple") | Notes |
|---|---|---|
| 4×4, all 65,536 | **51,234 (78.18%)** | Matches Wensveen Table 3 exactly [S11][M] |
| 4×4, unique but not simple | **1,128** | All solved by one probe [M]; Wensveen's "Probing Unique" is also 1,128 [S11] |
| 4×4, exactly two solutions | **10,100** | Same as Wensveen [S11][M] |
| 5×5 | 74.54% ± 0.19 (200k samples) [M] | Full enumeration 74.44% [S11] |
| 6×6 | 70.78% ± 0.20 [M] | Full enumeration 70.76% [S9]; Wensveen's 71.97% covers only 30 of 68.7 billion pictures, enumerated sparse-first [S11] |
| 8×8 / 10×10 | 60.83% ± 0.43 / 50.57% ± 0.69 [M] | — |

For 6×6 simple puzzles, the mean sweep difficulty is 4.51 and the maximum is 26 [S9].

Of 200 uniform random 15×15 pictures: 59 line-solvable, 4 probe-solvable, 0 needing deeper search, 137 ambiguous [M]. Uniqueness nearly always comes with line-solvability. H

#### 2.4 Generator A: random puzzles (Tatham's `pattern.c`)

Tatham's steps [S1]:

1. Fill the grid with uniform noise.
2. Apply one 3×3 box average, "to gently bias this in favour of _some_ reasonably thick areas". Skip averaging along a dimension of size 2.
3. Threshold at the median, giving 50% black.
4. Reject if any row or column of length 3 or more is all one colour ("a bit too easy").
5. Accept only if line solving completes it.

He says this is fine "provided you keep grid size below around 30" [S1]. H

Our measurements at 50% black [M]:

| Size | Smoothed: line-solvable | + mono filter | ms per accepted | Sweeps median (range) | Unsmoothed: line-solvable |
|---|---|---|---|---|---|
| 10×10 | 82.6% | 46.1% | 0.10 | 5 (3–13) | 52.2% |
| 15×15 | 63.4% | 54.0% | 0.28 | 8 (5–19) | 25.4% |
| 20×20 | 44.5% | 42.4% | 0.92 | 11 (6–27) | 5.7% |
| 25×25 | 25.7% | 25.2% | 2.94 | 16 (9–33) | 0.2% |
| 30×30 | 12.5% | 11.2% | 9.95 | 23 (14–55) | 0 of 600 |

Sample sizes: 3,000 per cell up to 20×20 and 600 at 25×25 and 30×30, so the 95% intervals are about ±1.8 points at 15×15 and ±2.6 points at 30×30. The "+ mono filter" column is drawn from a separate sample, which is why 20×20 unsmoothed shows 7.3% after filtering against 5.7% before. An independent re-implementation written during verification (different line solver, RNG and seeds) gave 64.7% (n = 6,000) at 15×15 smoothed, 11.8% (n = 600) at 30×30 smoothed, 27.2% (n = 3,000) at 15×15 unsmoothed and 0 of 600 at 30×30 unsmoothed. All are consistent with the table [M].

Density matters too. On smoothed 15×15 grids the line-solvable share is 14.6% at 30% black, 63.8% at 50% and 92.1% at 70% [M]. Batenburg & Kosters' 30×30 density plots show the same trend [S10]. Denser pictures are easier but blobbier. For a daily random puzzle, keep 50% black and one blur, and bucket by sweep count into Easy, Medium and Hard. M

#### 2.5 Generator B: from a picture (the "Make your own" hook)

Hand-drawn pixel art is rarely unique. Both of our original 12×12 test drawings, a sailboat and a key, had 2 and 20 solutions as drawn [M]. There are two published repairs.

- **Givens (Tatham's `patternpicture`).** Start with every cell given. In random order, un-give each cell unless line solving then fails [S1]. The givens that remain "tell you which parts of the image are giving rise to ambiguities", so the artist can tweak those areas [S1]. Our drawings needed 1 and 3 givens [M].
- **Adapt (Batenburg, Henstra, Kosters & Palenstijn).** While the picture is not line-solvable, blacken the still-unknown white pixel that minimises:

  α·(unknowns after line solving) + β·(source grey value, 0 = black) + γ·(number of earlier variants with that pixel black).

  Example weights are α = γ = 8, β = 1. The loop terminates, because an all-black grid is solvable. "Vary" keeps adding pixels to make easier variants [S9]. Our drawings needed 1 and 3 extra pixels, giving sweeps 4 and 8 [M]. Our `adaptPicture` samples 64 candidates per step, where the paper scans all of them.

An editor can run all of this live; it takes milliseconds at ≤20×20 [M].

#### 2.6 Difficulty

- **Levels.** `grade()` returns `line`, `probe`, `search` or `multiple`. Ship only `line` for casual play.
- **Within `line`: Batenburg's sweep count.** Count alternating full row and column passes from a blank grid. It is at most mn+1. Starting with columns instead of rows changes it by at most 1 [S9]. Wensveen averages the two orders [S11].
- **Always run the grader.** Difficulty "can vary wildly, by changing just a single pixel" [S9].

#### 2.7 Variants and sizes

- **Sizes.** Tatham's presets: 10, 15, 20, 25 and 30 square; 25 and 30 are dropped on slow systems [S1]. Picross DS ranges from 5×5 to 25×20 [S13]. Phones: 5×5 to 8×8 without zoom; 10×10 needs zoom or a cursor (§14).
- **Colour nonograms.** Runs of different colours need no gap between them [S13]. The DP generalises: require a separator only between runs of the same colour. Not implemented here.
- **Controls worth copying (Tatham).** Left click = black, right click = white, middle click or Shift = undecided. Dragging paints a segment. Cursor keys plus Enter and Space also work [S7]. On touch, use a fill/cross toggle and axis-locked drag painting.

#### 2.8 Node-tested core (line solver + uniqueness checker)

The block below is a self-contained, condensed version of `nonogram.js`. `shading-region/verify_report_code.js` extracts this exact block from the markdown and runs four checks [M]:

- `solveLine` matches brute force and the module on 100,000 random partial lines (21,868 infeasible);
- the solution count (limit 2) and line-solvability match the module on 3,000 random puzzles from 2×2 to 12×12;
- Tatham's 4×4 example comes out unique and not line-solvable;
- the full 4×4 census reproduces 51,234 line-solvable and 52,362 unique.

It takes about 9 s. Encoding: 0 = unknown, 1 = black, 2 = white.

```js
// nonogram-core.js - exact line solver + propagation + solution counter (uniqueness check).
'use strict';
const UNK = 0, FILL = 1, EMPTY = 2;

function clueOf(cells, start, step, n) {           // run lengths of FILL cells
  const out = []; let run = 0;
  for (let i = 0; i < n; i++) {
    if (cells[start + i * step] === FILL) run++; else if (run) { out.push(run); run = 0; }
  }
  if (run) out.push(run);
  return out;
}
function cluesFromGrid(g, w, h) {
  const rows = [], cols = [];
  for (let y = 0; y < h; y++) rows.push(clueOf(g, y * w, 1, w));
  for (let x = 0; x < w; x++) cols.push(clueOf(g, x, w, h));
  return { w, h, rows, cols };
}

// Settle one line: returns a new Uint8Array with every forced cell set, or null if impossible.
function solveLine(line, clue) {
  const n = line.length, k = clue.length, W = n + 1;
  const pe = new Int32Array(W), pf = new Int32Array(W);        // prefix counts of EMPTY / FILL
  for (let i = 0; i < n; i++) { pe[i + 1] = pe[i] + (line[i] === EMPTY); pf[i + 1] = pf[i] + (line[i] === FILL); }
  const noEmpty = (a, b) => pe[b] === pe[a];
  const F = new Uint8Array((k + 1) * W), B = new Uint8Array((k + 1) * W);
  for (let i = 0; i <= n; i++) F[i] = pf[i] === 0 ? 1 : 0;      // F[j][i]: [0,i) fits blocks 0..j-1
  for (let j = 1; j <= k; j++) {
    const L = clue[j - 1], r = j * W, p = (j - 1) * W;
    for (let i = 1; i <= n; i++) {
      const s = i - 1 - L;
      F[r + i] = (F[r + i - 1] && line[i - 1] !== FILL) ||                       // free white
        (s >= 0 && F[p + s] && noEmpty(s, s + L) && line[i - 1] !== FILL) ||     // block + separator
        (i === n && n >= L && F[p + n - L] && noEmpty(n - L, n)) ? 1 : 0;       // block at the end
    }
  }
  if (!F[k * W + n]) return null;
  for (let i = 0; i <= n; i++) B[k * W + i] = pf[n] === pf[i] ? 1 : 0;           // B[j][i]: [i,n) fits blocks j..k-1
  for (let j = k - 1; j >= 0; j--) {
    const L = clue[j], r = j * W, q = (j + 1) * W;
    for (let i = n - 1; i >= 0; i--) {
      B[r + i] = (line[i] !== FILL && B[r + i + 1]) ||
        (i + L <= n && noEmpty(i, i + L) &&
          (i + L === n ? j === k - 1 : line[i + L] !== FILL && B[q + i + L + 1])) ? 1 : 0;
    }
  }
  const canFill = new Int32Array(W), canEmpty = new Uint8Array(n);
  for (let j = 1; j <= k; j++) {                                   // every valid placement of block j
    const L = clue[j - 1], p = (j - 1) * W, q = j * W;
    for (let s = 0; s + L <= n; s++) {
      const e = s + L;
      if (!F[p + s] || !noEmpty(s, e)) continue;
      if (e === n ? j !== k : line[e] === FILL || !B[q + e + 1]) continue;
      canFill[s]++; canFill[e]--;                                  // difference array
      if (e < n) canEmpty[e] = 1;                                  // its separator
    }
  }
  for (let j = 0; j <= k; j++) for (let c = 0; c < n; c++)
    if (line[c] !== FILL && F[j * W + c] && B[j * W + c + 1]) canEmpty[c] = 1;   // free whites
  const out = new Uint8Array(n);
  for (let c = 0, run = 0; c < n; c++) {
    run += canFill[c];
    out[c] = run > 0 && canEmpty[c] ? UNK : run > 0 ? FILL : EMPTY;
  }
  return out;
}

// Settle dirty lines to a fixpoint. Line ids: rows 0..h-1, columns h..h+w-1. false = contradiction.
function propagate(p, grid, dirty) {
  const { w, h } = p, queue = dirty ? dirty.slice() : [...Array(w + h).keys()];
  const queued = new Uint8Array(w + h); for (const id of queue) queued[id] = 1;
  while (queue.length) {
    const id = queue.shift(); queued[id] = 0;
    const isRow = id < h, idx = isRow ? id : id - h, n = isRow ? w : h;
    const at = (t) => (isRow ? idx * w + t : t * w + idx);
    const line = Uint8Array.from({ length: n }, (_, t) => grid[at(t)]);
    const res = solveLine(line, isRow ? p.rows[idx] : p.cols[idx]);
    if (!res) return false;
    for (let t = 0; t < n; t++) if (res[t] !== line[t]) {
      grid[at(t)] = res[t];
      const other = isRow ? h + t : t;
      if (!queued[other]) { queued[other] = 1; queue.push(other); }
    }
  }
  return true;
}

// Count solutions up to `limit` (2 = uniqueness check). Returns { count, solutions }.
function countSolutions(p, limit = 2) {
  const { w, h } = p, solutions = [];
  (function rec(grid, dirty) {
    if (solutions.length >= limit || !propagate(p, grid, dirty)) return;
    const c = grid.indexOf(UNK);
    if (c < 0) { solutions.push(grid); return; }
    const d = [Math.floor(c / w), h + (c % w)];
    const a = grid.slice(); a[c] = FILL; rec(a, d);
    grid[c] = EMPTY; rec(grid, d);
  })(new Uint8Array(w * h), null);
  return { count: solutions.length, solutions };
}
const isLineSolvable = (p) => { const g = new Uint8Array(p.w * p.h); return propagate(p, g) && !g.includes(UNK); };

if (typeof module !== 'undefined') module.exports = { UNK, FILL, EMPTY, cluesFromGrid, solveLine, propagate, countSolutions, isLineSolvable };
```

The full module adds several things on top of this core:

- reusable workspaces, so the hot loop does not allocate;
- a smarter branching cell;
- probing, node caps and grading;
- sweep difficulty, the generators and picture repair;
- `WxH:cols/rows` ids in Tatham's layout, for example `4x4:2/1/2/1/1.1/2/1/1` [S1].

### 3. No-guess mine fields (Minesweeper genre)

**Rules.** Uncover every safe cell. Each uncovered cell shows how many of its 8 neighbours hold mines. Some versions make the first click safe, and some make its neighbours safe too [S24]. Classic presets: 9×9/10, 16×16/40, 30×16/99 [S24].

**Complexity.**
- *Consistency* is NP-complete (Kaye 2000) [S24]. It asks whether any mine layout fits the board.
- *Inference* is coNP-complete [S25]. It asks whether any cell is provably safe. The 2024 MIT Hardness Group paper found a flaw "present in all published results" of this proof and fixed it.
- *Solvability* is coNP-complete, by the same paper [S25]. It asks whether the player can win without risk.
- Hardness peaks at a density phase transition [S26]. Above the critical density, the game is unsolvable with high probability; below it, a linear-time algorithm wins [S27].

H

**Tatham's method (`mines.c`)** [S6]:

1. Place mines, keeping the first-click cell and its neighbours clear.
2. Simulate the player. The solver keeps "sets" of unknown cells with mine counts:
   - it resolves sets with no mines or all mines;
   - it compares the two "wings" of overlapping sets, and splits subsets;
   - only as a last resort does it reason from the global mine count.
3. When stuck, call `mineperturb`. It fills or empties a stuck set by swapping mines with other cells. In order of preference, those are unknown cells on the boundary of the known area, then unknown cells beyond it, and as a very last resort known cells not within one square of the start (corrected in verification: the earlier text said "far unknown cells" only) [S6]. The whole attempt is abandoned if the solver's perturb count stops falling.

He allows perturbing the whole unknown area only after 100 failed tries (`allow_big_perturbs = (ntries > 100)`). That mode works at any density, but boards "tend to be a bit boring, with mines packed densely into far corners" [S6]. His presets go up to 9×9/35 (43.2%) and 16×16/99 (38.7%) [S6]. H

**Our `minesweeper.js`** re-solves from scratch after every perturbation, so each accepted board is verified end to end. Its rule levels:
- L1: single-clue rules;
- L2: pairwise wings;
- L3: global mine count.

Results [M]:

| Preset | Random boards no-guess (L1 / L2 / L3) | Generate mean / max | Perturbations | Hardest rule L1/L2/L3 (200 boards) |
|---|---|---|---|---|
| 9×9/10 | 64.0 / 82.5 / 83.3% | <0.1 / <1 ms | 0.1 | 152 / 45 / 3 |
| 16×16/40 | 23.6 / 58.6 / 59.5% | 0.3 / 1 ms | 0.4 | 68 / 126 / 6 |
| 30×16/99 | 0.0 / 9.9 / 10.9% | 3.2 / 15 ms | 2.6 | 1 / 174 / 25 |
| 9×9/35 · 16×16/99 · 30×16/170 | — | 2 · 123 · 135 ms | 7.6 · 21.9 · 35.9 | 10/10 generated each |

Timings vary between runs. A verification re-run of `test_minesweeper.js` gave 4.0 ms mean and 22 ms max at 30×16/99, and 4 · 156 · 167 ms for the dense presets. The percentages and rule counts reproduced exactly, since the seeds are fixed. Our perturbation draws only from cells not adjacent to the opened area, which is simpler than Tatham's boundary-first order.

On 16×16, rejection alone succeeds 89.8% of the time at 26 mines, 57.3% at 41, 21.2% at 51 and 0.9% at 64 mines (25%) [M]. Across 3,000 random boards the solver never opened a mine or flagged a safe cell [M].

Design notes:
- **Difficulty = density + hardest rule.** At expert density, 87% of boards need the wing rule (L2) [M], so teach it.
- **Daily variant.** Tentaizu, the paper variant, starts with cells revealed and asks only for the mines; it usually has a unique solution [S24]. Generate it with the same solver plus a clue-removal pass.

### 4. Star placement (Star Battle family)

**Rules.** "Fill some cells with stars so that each row, column, and bold region contains the indicated number of stars. Stars cannot be placed in adjacent cells that share an edge or corner" [S29].
- **Origin.** Hans Eendebak invented the genre for WPC 2003 in Arnhem [S29].
- **Sizes.** GMPuzzles calls 4×4 (1★) and 8×8 (2★) trivial, and prefers at least 8×8 for 1★ and 10×10 for 2★ [S29].
- **LinkedIn's Queens** is "one Queen per row, column, and colored region". The help page does not state a no-touch rule [S31].

H

**Random regions are almost never unique.** Plant a no-touch star permutation and grow one region per star. Such maps are unique 0.7% of the time at 6×6, and 0 of 300 times at 8×8 and 10×10 [M]. Our generator repairs them:

1. Plant a permutation with |pᵣ − pᵣ₊₁| ≥ 2, then grow regions by random flood fill.
2. Count solutions with an exact row-by-row backtracker. It checks columns, regions and diagonals, and checks ahead that every unused region still has room.
3. While a second solution S′ exists, take a star cell of S′ that is empty in the intended solution S. Move it into an adjacent region that already holds another star of S′, keeping its old region connected. S stays valid and S′ dies.
4. Accept only if the technique ladder solves it, optionally within a tier window.

Mean time [M]:

| Size | Mean time |
|---|---|
| 6×6 | 0.6 ms |
| 8×8 | 2.3 ms |
| 9×9 | 12.8 ms |
| 10×10 | 77 ms (max 437 ms) |

The counter matched brute force on 400 maps and SAT on 200 more [M].

**Technique tiers** (`humanSolve`; the tier boundaries are our design):

| Tier | Rule | Hardest tier needed, generated 8×8 (n=60) [M] |
|---|---|---|
| T1 | Only one candidate in a unit → star; a star clears its row, column, region and neighbours | 2% |
| T2 | Confinement: a region inside one row (column) clears the rest of it, and vice versa | 12% |
| T3 | Attack: a cell whose star would empty some unit is not a star | 52% |
| T4 | Pigeonhole: k regions in k rows or columns (k = 2, 3), and vice versa | 27% |
| T5 | Trial: the star leads to a contradiction under T1–T2 | 8% |

On phones, 8×8 one-star gives 43 px cells. Treat two-star 10×10 as a desktop mode; the SAT encoding (§11) covers k stars.

### 5. Binary grids (Binairo / Takuzu family; Tatham's "Unruly")

**Rules.** Use two symbols.
- Each row and column holds equal numbers of each.
- No line has three identical symbols in a row.
- Optional: no two rows, and no two columns, are identical. Tatham's Unruly leaves this off by default as "rarely used" [S5].

**Credits.** Tohu-Wa-Vohu is by Adolfo Zanellati [S7]. Binairo is by Peter De Schepper and Frank Coussement (2009) [S22]. Binairo is NP-complete (De Biasi) [S23]. M

**Generator (`unruly.c`)** [S5]:
1. Fill cells in random order, running the solver after each to set forced cells. Restart if the result breaks a rule.
2. "Winnow the clues": empty cells in random order, keeping a cell empty only if the solver still finishes at the target tier.
3. Reject if the solver one tier down also finishes.

| Tier | Techniques [S5] |
|---|---|
| Trivial | No-three (`00_` → 1, `0_0` → 1); a line with a single gap |
| Easy | Completed counts; row/column uniqueness when enabled |
| Normal | Near-complete lines: quotas interacting with the no-three rule |

**Solver.** In a 2026 benchmark, SAT solved 100% of Binairo instances from 8×8 to 26×26, with a median of 0.038 s. The best backtracking variant solved 48.4% within 5 s [S23]. At artifact sizes (≤10×10), propagation plus DFS is enough. M

**Sizes and names.** Tatham's presets are 8, 10 and 14 [S5]; use 6×6 or 8×8 on phones. Avoid these names:
- Binairo and Takuzu (EU marks per Wikipedia, EUIPO 008217754 and 011842028) and Binero (France) [S22];
- Tango (LinkedIn) [S31];
- Tic-Tac-Logic (Conceptis) [S22].

M

### 6. Hitori (Tatham's "Singles")

**Rules.**
- No number repeats among the white cells of a row or column.
- Black cells never share a side.
- The white cells form one connected network [S16].

**Credits.** Nikoli, first published in 1990 [S19]. It is NP-complete (Hearn & Demaine 2009) [S19]. M

**Generator (`singles.c`, by James Harvey)** [S2]:
1. Start from a Latin rectangle of order max(w, h).
2. Add black cells in random order, after each applying the forced-white rules. Restart on contradiction.
3. Under each black cell, put a number that "must appear in white cells at least once more in the same column or row". Otherwise "blackening squares in the finished puzzle becomes optional".
4. Accept only if the target tier solves it and one tier lower, plus a "sneaky" step, does not. The sneaky step asserts that a number unique in its row and column is white. That follows from how puzzles are generated, not from the rules.

**Techniques.** The tiers are Easy and Tricky. Grids with *either* side below 4 are forced to Easy: the code tests `(w < 4 || h < 4)`, so a 3×8 grid is downgraded too. The comment lists only 2×2, 2×3 and 3×3 (corrected in verification: the earlier text said "no side of at least 4") [S2]. Implemented techniques [S2]:
- sandwich and triple (ST, SP);
- pairs (PI);
- corner and edge patterns (CC, CE, QM, QC, TC, DC);
- offset pairs (IP);
- "removesplits" (MC): a black cell there would split the whites, so the cell is white.

H

**Solver.** In the 2026 study, propagation-based backtracking solved 99.8% of Hitori instances, while the best SAT backend solved 22.3%. SAT time went into the loop of connectivity checks and blocking clauses [S23]. Our per-component cut (§11) matched brute force on 120 of 120 instances, with 9.6 cuts on average [M]. At artifact sizes, use propagation plus DFS with an articulation check, like `removesplits`. Tatham's presets are 5–12 [S2]; use 5×5 to 8×8 on phones.

### 7. Light Up (Nikoli's "Akari")

**Rules.**
- Bulbs light their row and column up to a black cell.
- Every white cell must be lit.
- Bulbs may not light each other.
- A numbered black cell touches exactly that many bulbs orthogonally [S16][S18].

**Credits.** Nikoli developed it in 2001 [S16]. It is NP-complete (McPhail 2005) [S18]. H/M

**Generator (`lightup.c`, by James Harvey)** [S3]:
1. Place 20% black cells with symmetry (the preset default).
2. Put a bulb on every white cell, then remove bulbs in random order where nothing goes dark.
3. Number all black cells. Strip the numbers the solver did not use, then try removing each remaining number, keeping a removal only if the puzzle stays good.
4. Reject if a lower tier also solves it.
5. After 20 failed grids, add 5 points of black.

The tiers [S3][S7]:
- **Easy:** no backtracking.
- **Tricky:** adds "discount sets". If a bulb at D would leave some unlit cell or clue with no possible bulb, D is not a bulb.
- **Hard:** recursion up to depth 5, where "some guesses will probably be necessary".

Presets are 7, 10 and 14; builds for slow systems use 12 in place of 14 [S3]. On phones use 7×7 (49 px).

### 8. Tents

**Rules.**
- Tents equal trees in number.
- Each tent pairs with its own orthogonally adjacent tree.
- Tents never touch, even diagonally.
- The row and column counts match the clues [S7].

Tatham does not know who invented it [S7].

**Uniqueness of the pairing.** Tatham checked every published instance he could find; the tree–tent matching was always unique. So he generates only puzzles with a unique matching, while accepting any valid matching from players. He adapts Hall's theorem to show that a unique perfect matching is found greedily in O(V+E): repeatedly match a vertex that has only one option [S4]. H

**Generator** [S4]:
1. Use w·h/5 trees. w·h/4 is the maximum, but it forces "regimented" layouts.
2. Place tents without touching.
3. Attach trees via `matching.c`.
4. Reject rows or columns with neither tent nor tree.
5. Grade two-sided. Accept only if the solver succeeds at the target tier (Easy or Tricky) and fails one tier lower. Tricky is downgraded to Easy on grids of 4×4 or smaller (corrected in verification: the earlier text said only "succeeds at Easy or Tricky") [S4].

Presets are 8, 10 and 15 [S4]. On a phone, 8×8 plus the clue column fits at about 38 px.

### 9. Nurikabe ("Islands")

**Rules (Nikoli).**
- Each number is the size of its white area, and each area holds exactly one number.
- All black cells form one connected wall.
- There are no 2×2 black blocks [S16].

**Credits.** It first appeared in Puzzle Communication Nikoli #33 (March 1991), by "renin" [S17][S30]. Other names: Islands, Islands in the Stream, Cell Structure [S17][S30].

**Complexity.** NP-complete even with only the clues 1 and 2 [S17]. GMPuzzles recommends ≥10×10 for hand-made puzzles [S30]. M

**Published ladder** (Stephan T. Lavavej's MIT-licensed solver, Microsoft/nurikabe) [S34]. It runs "increasingly expensive steps of analysis" and returns as soon as one succeeds:
1. complete islands;
2. single liberties;
3. dual liberties (an N−1 island with exactly two diagonal liberties);
4. unreachable cells, which are black;
5. potential pools;
6. contradictions;
7. confinement (imagine a cell's colour; if some region could no longer be completed, the cell is the other colour);
8. optional hypotheticals, guessing near white cells first.

Each step is a natural difficulty tier. H

**Generator (our recommendation; not built, so L).**
1. Grow random islands of size 1–6 that never touch orthogonally, keeping the sea connected and pool-free.
2. Put each island's clue in a random cell.
3. Check with the ladder or SAT. Use lazy cuts for the sea and an exactly-one owner per white cell.
4. Repair by moving clues or reshaping the ambiguous islands.

Use 7×7 to 9×9 on phones.

### 10. Norinori, LITS, Heyawake (optional)

- **Norinori.** Nikoli: "Place blocks in twos in consecutive black squares. Each area surrounded by bold lines must contain two black squares" [S16].
  - NP-complete (Biro & Schmidt 2017) [S20].
  - SAT: exactly 2 per region, and each shaded cell has exactly one shaded neighbour. All constraints are local.
  - Good on phones at 6×6–8×8.
- **LITS** (formerly Nuruomino).
  - Shade one tetromino per region. Same-shaped tetrominoes (rotations and reflections included) may not touch along an edge. All shading is connected, with no 2×2 block [S16].
  - The first appearance is disputed: Wikipedia says Nikoli #106 [S20], while Nikoli's own page says "Puzzle Cyclopedia" [S16].
  - NP-complete [S20].
  - Encode as one placement choice per region, plus lazy connectivity cuts.
- **Heyawake.**
  - Numbered rooms hold that many black cells. Blacks never share a side, and whites stay connected.
  - "White cells cannot stretch across more than two rooms in a straight line" [S16].
  - First appeared in Nikoli #39, September 1992. NP-complete (Holzer & Ruepp 2007) [S21].
  - Use Hitori's machinery plus room cardinalities.

### 11. SAT in the browser

**`logic-solver` 2.0.1** (Meteor, MIT, released 2016) [S32]:
- It "contains a copy of MiniSat… compiled from C++ to JavaScript using Emscripten".
- API: `exactlyOne`, `atMostOne`, bit-vector sums (`Logic.sum`, `equalBits`), `solveAssuming` and `forbid`.
- `minisat.js` is 236,993 bytes, or 68.5 kB gzipped; `logic-solver.js` is 16.3 kB gzipped; it needs `underscore` [M].
- jsDelivr serves an ESM bundle at `https://cdn.jsdelivr.net/npm/logic-solver@2.0.1/+esm` (239,100 bytes). It imports `/npm/underscore@1.8.3/+esm` from jsDelivr [S33][M]. The bundle header says "Do NOT use SRI with dynamically generated files". For a pinned, reproducible template, copy `minisat.js` and `logic-solver.js` into the artifact's own files instead.
- The Emscripten glue calls `eval` in `ccall`/`cwrap`. Our tests still pass under `node --disallow-code-generation-from-strings` [M].
  - In verification, the jsDelivr ESM bundle (underscore import rewritten to a local copy) also solved a test formula under that flag in two simulations. One mimicked a browser main thread: no `require`, no `importScripts`, and a `print` that throws if called. The other mimicked a module Worker, with an `importScripts` that throws.
  - In the main-thread case, Emscripten takes its "shell" branch and binds `Module.print` to the global `print` (`window.print` in a browser). That function is never called in normal solving [M].
  - The artifact CSP's `'unsafe-eval'` status is unstated [S36]; probe it in a real frame.

**Counting.** Solve, then `forbid` the solution restricted to the *answer* variables. Repeat until 2 solutions or UNSAT (`satCount()` in `sat_crosscheck.js`).

**Encodings tested** [M]:

| Genre | Encoding | Result |
|---|---|---|
| Nonogram | Block-start variables with `exactlyOne` per block; order implications; cell ↔ OR of covering starts, per row and per column | 150/150 agree; 10.8 ms vs DFS 0.17 ms |
| One-star | `exactlyOne` per row, column and region; ban diagonal neighbours | 200/200; 7.5 ms vs 0.09 ms |
| Hitori | No adjacent blacks; for equal numbers in a line, `b_i ∨ b_j`; **lazy cut** per stranded white component C: `b_c ∨ b_o ∨ OR_{x∈∂C} ¬b_x` | 120/120 vs brute force (5×5), 9.6 cuts mean |

Verification re-run (string-eval disabled): nonogram 150/150, 15.2 ms vs 0.21 ms; one-star 200/200, 9.5 ms vs 0.09 ms; Hitori 120/120. The slowdown factors were 72× and 105× [M].

**Untested sketches (L).**
- *Binairo:* `equalBits(sum(line), n/2)` per line and no-three clauses.
- *Light Up:* `atMostOne` per row and column segment; cover each white cell; clue sums.
- *Tents:* tent and edge variables with `exactlyOne` per tree; check matching uniqueness with Tatham's greedy rule.

**Use SAT** for new genres, test cross-checks and a "verify my puzzle" button. Do not use it as the gameplay engine: it is roughly 60–120× slower and gives no human-readable steps [M].

### 12. Complexity summary

| Genre | Result | Source | Conf. |
|---|---|---|---|
| Nonogram | NP-complete; uniqueness given a solution NP-hard (Ueda & Nagao 1996) | [S12][S13] | H |
| Minesweeper | Consistency NP-complete (Kaye 2000; also on hex and triangle grids, de Bondt); inference and solvability coNP-complete (2024 fix); phase transition | [S24]–[S28] | H |
| Nurikabe | NP-complete with 1s and 2s only (Holzer, Klein & Kutrib 2004) | [S17] | M |
| Hitori | NP-complete (Hearn & Demaine 2009) | [S19] | M |
| Light Up | NP-complete (McPhail 2005) | [S18] | M |
| Binairo | NP-complete (De Biasi 2012) | [S23] | M |
| Norinori, LITS | NP-complete (Biro & Schmidt 2017) | [S20] | M |
| Heyawake | NP-complete (Holzer & Ruepp 2007) | [S21] | M |
| Star Battle | NP-complete for every (c, r) stars per column and row, proved for the rule-identical "Parks" puzzle (Minevich, Cunningham, Karan, Gyllinsky 2024). Corrected in verification: the earlier text said "No result found" | [S38] | M |
| Tents | NP-complete by reduction from planar 3SAT, but only in an informal proof sketch (De Biasi 2012, "The Complexity of Camping", v0.04). Corrected in verification: the earlier text said "No result found" | [S39] | L/M |

### 13. Names, credits and trademarks

| Genre | Avoid in titles | Generic title | Credit | Conf. |
|---|---|---|---|---|
| Nonogram | **PICROSS**: US Reg. 6,077,332, Nintendo of America; live, §71 & 15 accepted 2026-09-20 [S14]. Also Conceptis "Pic-a-Pix" [S37] | Nonogram, Picture Logic, Pattern | Named after Non Ishida; name coined by James Dalgety [S13] | H/M |
| Mines | "Minesweeper" (registry unchecked); Windows look | Mines, Mine Logic | Origin unclear: Mined-Out (1983), SunOS *Mines* (1987, Tom Anderson), Microsoft Minesweeper (1990) [S24] (corrected in verification: the earlier text credited only Microsoft 1990) | L |
| Star placement | Queens (LinkedIn) [S31] | Stars, Star Placement | Hans Eendebak, WPC 2003 [S29] | H/L |
| Binary grid | Binairo, Takuzu, Binero [S22]; Tango [S31]; Tic-Tac-Logic | Unruly, Two-Tone, Binary Puzzle | Zanellati [S7]; De Schepper & Coussement [S22] | M |
| Hitori | Nikoli name (unverified) | Singles, Unique Cells | Nikoli 1990 [S19] | L |
| Light Up | "Akari" (Nikoli; unverified) | Light Up, Lamps | Nikoli 2001 [S16] | L |
| Tents | — | Tents, Tents & Trees | Unknown [S7] | M |
| Nurikabe | Nikoli name (unverified) | Islands [S30] | renin, Nikoli 1991 [S17] | L |
| Norinori / LITS / Heyawake | Nikoli names (unverified) | Domino Shade / Tetro Shade / Rooms (our ideas) | Nikoli [S16] | L |

Tatham's code is MIT-licensed [S8]. You may reimplement the ideas freely, but copying code means keeping the notice.

### 14. Mobile sizing and performance budget

Assumptions: 344 px of usable width on a 360 px phone, and about 14 px per clue number in nonogram gutters (our estimate).

| Board | Cell size | Verdict |
|---|---|---|
| Nonogram 5×5 / 8×8 / 10×10 (gutters ≈ 42 / 56 / 70 px) | 60 / 36 / 27 px | 8×8 is OK with drag painting, though 36 px is below the 44 px target; 10×10 needs zoom or a cursor |
| Star placement 8×8 / 10×10 | 43 / 34 px | 8×8 |
| Binary grid 6×6 / 8×8 | 57 / 43 px | Both |
| Light Up 7×7 / 10×10 | 49 / 34 px | 7×7 |
| Tents 8×8 + clues | 38 px | OK |
| Hitori 6×6 / 8×8 | 57 / 43 px | Both |
| Mines 9×9 / 16×16 | 38 / 21 px | 9×9; 16×16 needs zoom and a flag toggle |

**Budget** [M].
- Means under 15 ms:
  - nonograms up to 30×30;
  - star maps up to 9×9;
  - mines at the classic densities.
- Slower:
  - star 10×10 (77 ms mean, 437 ms worst);
  - dense mines (123–135 ms).

Generate in a Worker and show a spinner after 150 ms. Seed every RNG (the sibling `number-latin-square/rng.js`) so dailies reproduce, and version the generator.

---

## Implications for @puzzle

**Do**
1. **One engine per genre** (propagator, ladder, counter, generator). Start from the companion files. Expose `grade()` so a remixer's Claude can explain why a puzzle is Easy or Hard.
2. **Nonogram templates.**
   - *Daily random:* Tatham's pipeline, bucketed by sweeps. On phones, 8×8, or 10×10 with zoom or a cursor; 15×15 on desktop.
   - *Make your own:* a pixel editor with a uniqueness meter, `diffCells` highlights, and "add hint cells" (`minimalGivens`) and "auto touch-up" (`adaptPicture`). This is the strongest remix hook in the family.
   - Ship `line`-grade puzzles only, except in an Expert mode.
3. **Mines:** always no-guess, with a safe opening on the first click and its 8 neighbours. Use solve, perturb and re-solve, at ≤20% density by default. Offer next-deduction hints.
4. **Star placement:** 8×8 one-star with tiers (T1–T3 Easy, T4 Medium, T5 Hard). Remixers can paint regions; the editor suggests a one-cell border move that restores uniqueness.
5. **Binary grid:** fill, then winnow at the target tier; 6×6 and 8×8. Swapping the two symbols for emoji or colours is a safe remix hook.
6. **Explain every hint** as a ladder step ("Row 4: the 7 must cover cells 3–6").
7. **Keep the tests with the code:** brute-force checks, the SAT cross-check, the 4×4 census and `verify_report_code.js`.

**Don't**
1. Don't trust "the generator made it". Re-check the final clue set, and re-check after every user edit.
2. Don't drop the blur in random nonograms; acceptance at 30×30 becomes 0 of 600 [M].
3. Don't use pure rejection for expert mines (10.9%) [M], or whole-board perturbation by default (corner packing) [S6].
4. Don't trust random star regions (≤0.7% unique) [M].
5. Don't use Picross, Queens, Tango, Binairo or Takuzu in titles or metadata. Use generic titles for Nikoli genres until `research/legal/` clears them.
6. Don't make SAT the gameplay engine [M].

**Patterns.**
- Grade two-sided [S2][S3].
- Repair rather than reject: givens, adapt, region moves, perturbation.
- Use lazy cuts for connectivity.

---

## Open questions

1. **Artifact CSP.** Are `'unsafe-eval'` and WebAssembly allowed? This is unverified [S36]. `logic-solver` ran without string-eval in Node; probe it in a real artifact.
2. **Phone timings.** All timings come from a cloud x86 core. Measure the generators in a Worker on a mid-range Android phone before fixing size presets.
3. **Wolter's survey.** webpbn.com was unreachable from this environment, so the pbnsolve claims are snippet-level [S15]. Allow webpbn.com in the session network settings to read it. The verification pass also failed to resolve webpbn.com. The Wayback Machine lists a 2026-10-12 snapshot, but the connection to web.archive.org dropped on each try.
4. **Registry checks.** The Nikoli genre names and "Minesweeper" (US, EU, JP) have not been checked; this belongs in `research/legal/`.
5. **Human calibration.** Do sweep counts and star tiers predict human solve times? Collect solve times per tier and refit.
6. **Unbuilt generators.** Nurikabe, Light Up and Tents are described here but not built, and two-star Star Battle is not supported. Port Tatham's MIT code next.
7. **Keep code and report in sync.** Re-run `verify_report_code.js` after editing §2.8 or `nonogram.js`.

---

## Sources

[S1] Tatham, Portable Puzzle Collection, `pattern.c` (git 8291b01, 2026-11-28) — https://git.tartarus.org/simon/puzzles.git — random generator, "below around 30", line solver, Bella Image 4×4 example, `patternpicture` givens, presets — read: full

[S2] Tatham collection, `singles.c` (James Harvey) — same repo — techniques, Latin-square generator, numbers under blacks, two-sided grading with "sneaky" step, presets — read: full

[S3] Tatham collection, `lightup.c` — same repo — generator, number stripping, discount sets, recursion depth 5, tiers, presets — read: full

[S4] Tatham collection, `tents.c` — same repo — unique-matching policy, Hall-theorem greedy proof, w·h/5 generator, presets — read: full

[S5] Tatham collection, `unruly.c` (Lennard Sprong, 2012) — same repo — rules, unique-rows option, tiers, fill-then-winnow generator, presets — read: full

[S6] Tatham collection, `mines.c` — same repo — set solver, perturbation, far-corner caveat, `ntries > 100`, presets — read: full (generator and solver)

[S7] Tatham collection, manual `puzzles.but` — same repo — rules, credits (Zanellati, Harvey, unknown Tents inventor), controls, tier descriptions — read: full (relevant chapters)

[S8] Tatham collection, `LICENCE` — same repo — MIT terms — read: full

[S9] Batenburg, Henstra, Kosters, Palenstijn, "Constructing Simple Nonograms of Varying Difficulty" (2009) — https://liacs.leidenuniv.nl/~kosterswa/constru.pdf — Settle, sweep difficulty, 6×6 70.76%, mean 4.51 and max 26, Generate/Adapt/Vary — read: full

[S10] Batenburg, Kosters, "Nonograms" (NVTI 2012) — https://liacs.leidenuniv.nl/~kosterswa/nvti2012.pdf — 2-SAT reasoning, Solver1 probing, density plots — read: full (sections used)

[S11] Wensveen, "Probing Sequences for Nonograms" (LIACS BSc thesis, 2022) — https://theses.liacs.nl/pdf/2021-2022-WensveenR.pdf — Table 3 census (4×4, 5×5, partial 6×6), probe definitions, two-order sweep average — read: full

[S12] Löffler, Rote, Terziadis, Weinberger, "On Solving Simple Curved Nonograms" (arXiv 2505.01554) — https://arxiv.org/html/2505.01554v1 — literature survey: NP-completeness, uniqueness NP-hardness, simple class in newspapers, Wolter survey — read: sections 1–2

[S13] Wikipedia, "Nonogram" — https://en.wikipedia.org/wiki/Nonogram — history, names, Picross trademark claim, colour rule, line-solver note, Picross DS sizes — read: full

[S14] USPTO TSDR, PICROSS, serial 79278074 — https://tsdr.uspto.gov/statusview/sn79278074 — Reg. 6,077,332, Nintendo of America, live, §71 & 15 accepted 2026-09-20 — read: full

[S15] Wolter, "Survey of Paint-by-Number Puzzle Solvers" — https://webpbn.com/survey/ — pbnsolve probing and line caching — read: snippet (host unreachable)

[S16] Nikoli English rule pages (Nurikabe, Hitori, Akari, Norinori, LITS, Heyawake) — https://www.nikoli.co.jp/en/puzzles/ — official rules, Akari 2001, LITS origin — read: full

[S17] Wikipedia, "Nurikabe (puzzle)" — https://en.wikipedia.org/wiki/Nurikabe_(puzzle) — renin 1991, other names, NP-completeness — read: full

[S18] Wikipedia, "Light Up (puzzle)" — https://en.wikipedia.org/wiki/Light_Up_(puzzle) — rules, McPhail 2005 — read: full

[S19] Wikipedia, "Hitori" — https://en.wikipedia.org/wiki/Hitori — Nikoli #29 (1990), Hearn & Demaine — read: full

[S20] Wikipedia, "LITS" — https://en.wikipedia.org/wiki/LITS — history, Biro & Schmidt (EuroCG 2017) for LITS and Norinori — read: full

[S21] Wikipedia, "Heyawake" — https://en.wikipedia.org/wiki/Heyawake — Nikoli #39 (1992), Holzer & Ruepp 2007 — read: full

[S22] Wikipedia, "Takuzu" (wikitext) — https://en.wikipedia.org/wiki/Takuzu — names, EU and French marks, Tango, Tic-Tac-Logic, origins — read: full

[S23] Zandomeneghi, Findling, Kurz, "Taming the Search Space: Solving and Generating Hitori and Binairo Puzzles" (arXiv 2608.00768v2, 2026) — https://arxiv.org/abs/2608.00768 — SAT vs backtracking results, blocking clauses, NP-completeness references — read: full

[S24] Wikipedia, "Minesweeper (video game)" — https://en.wikipedia.org/wiki/Minesweeper_(video_game) — rules, presets, first-click variants, history, Kaye 2000, tentaizu — read: full

[S25] MIT Hardness Group, Hendrickson, Tockman (arXiv 2404.14519) — https://arxiv.org/abs/2404.14519 — inference proof flaw and fix; solvability coNP-complete — read: abstract

[S26] Dempsey, Guinn, "A Phase Transition in Minesweeper" (arXiv 2008.04116) — https://arxiv.org/abs/2008.04116 — empirical phase transition — read: abstract

[S27] Louf, "Phase transition for Minesweeper" (arXiv 2506.01634) — https://arxiv.org/abs/2506.01634 — coarse phase-transition proof — read: abstract

[S28] de Bondt, "The computational complexity of Minesweeper" (arXiv 1204.4659) — https://arxiv.org/abs/1204.4659 — NP-completeness on hex and triangle grids, PP-hardness — read: abstract

[S29] Grandmaster Puzzles, "Star Battle Rules and Info" — https://www.gmpuzzles.com/blog/star-battle-rules-and-info/ — rules, Eendebak/WPC 2003, sizes — read: full

[S30] Grandmaster Puzzles, "Nurikabe Rules and Info" — https://www.gmpuzzles.com/blog/nurikabe-rules-and-info/ — history, names, sizes — read: full

[S31] LinkedIn Help, games page — https://www.linkedin.com/help/linkedin/answer/a6863543 — Queens and Tango rules — read: full

[S32] Meteor, `logic-solver` 2.0.1 (npm, README, LICENSE) — https://www.npmjs.com/package/logic-solver — MIT, MiniSat via Emscripten, API, release date — read: full

[S33] jsDelivr ESM build of logic-solver 2.0.1 — https://cdn.jsdelivr.net/npm/logic-solver@2.0.1/+esm — exists (239,100 bytes), underscore import — read: full

[S34] Lavavej, Nurikabe solver (Microsoft/nurikabe, MIT) — https://github.com/microsoft/nurikabe — analysis ladder — read: full (solve loop and comments)

[S35] Our measurements — `research/algorithms/shading-region/*.js` (Node 22.23.5, cloud x86) — every [M] number — read: full (run)

[S36] @puzzle platform notes — `research/platform/capabilities-and-rules.md` — Workers work; `'unsafe-eval'`/WASM unstated — read: relevant sections

[S37] @puzzle atlas — `research/atlas/logic-math.md` — Conceptis and LinkedIn product names — read: relevant sections

[S38] Minevich, Cunningham, Karan, Gyllinsky, "Parks: A Doubly Infinite Family of NP-Complete Puzzles and Generalizations of A002464" (arXiv 2411.02251, 2024) — https://arxiv.org/abs/2411.02251 — (c, r)-tree Parks (c per column, r per row, one count per park, no two adjacent even diagonally), i.e. Star Battle rules, is NP-complete for every c, r; also lists Tents as NP-complete, citing [S39] — read: abstract + introduction + Section V heading (added in verification)

[S39] De Biasi, "The Complexity of Camping" (v0.04, July 2012, informal proof sketch) — https://www.nearly42.org/vdisk/cstheory/tentsnpc2.pdf — Tents is NP-complete via planar 3SAT — read: pages 1–2 (added in verification)

[S40] Debian source mirror of Tatham's collection, `sgt-puzzles` 20250730.a7c7826-1 — https://sources.debian.org/src/sgt-puzzles/20250730.a7c7826-1/ — used in verification to re-read `pattern.c`, `mines.c`, `tents.c`, `singles.c`, `lightup.c`, `unruly.c`, `puzzles.but` and `LICENCE`, because git.tartarus.org's web view now refuses crawlers (HTTP 403). Every passage of [S1]–[S8] checked in verification was found verbatim in this snapshot — read: full (relevant functions) (added in verification)

[S41] npm registry metadata for `logic-solver` — https://registry.npmjs.org/logic-solver — 2.0.1 published 2016-05-16T22:21:51Z, MIT, dependency `underscore ^1.7.0`; the tarball holds `minisat.js` (236,993 B; 68,513 B gzip) and `logic-solver.js` (62,285 B; 16,345 B gzip) — read: full (added in verification)

---

## Gaps

Compared with the research brief, these parts are missing or only sketched. The missing research was not written in verification.

1. **Generators not built or measured in JS** for Nurikabe, Light Up, Tents, Hitori and Binairo. The brief asks for "generator with uniqueness … JS performance" for each genre. Only nonogram, mines and one-star placement have working, timed JS generators. The others are described from Tatham's C code or recommended (Nurikabe, L).
2. **Human-technique grading distributions** exist only for nonograms (sweeps), mines (rule levels) and one-star placement (T1–T5). Light Up, Tents, Hitori, Binairo and Nurikabe have published ladders (Tatham, Lavavej) but no measured tier mix.
3. **SAT encodings for Binairo, Light Up and Tents are untested sketches.** Only nonogram, one-star and Hitori were cross-checked.
4. **Two-star (and k-star) Star Battle** is not supported by the generator or the counter. The only claim about it is that the SAT encoding covers k stars.
5. **Trademarks.** Nikoli genre names (Nurikabe, Hitori, Akari, Norinori, LITS, Heyawake) and "Minesweeper" have not been checked in any registry. The brief asks to "note which names are trademarks". Only PICROSS was checked first-hand (USPTO). Binairo, Takuzu and Binero are second-hand via Wikipedia.
6. **Jan Wolter's webpbn survey** was not read (host unreachable twice). It is a named primary source in the brief.
7. **Phone timings** and a real artifact-frame test of `logic-solver` (CSP, Worker) are missing. All timings are from cloud x86 cores.

## Verification log

Verification pass on 2026-12-10, adversarial and independent of the author's scratch files.

- **Tatham code.** Re-downloaded from the Debian mirror [S40], because the git.tartarus.org web view returns 403.
- **Other sources.** Fetched fresh with curl.
- **Census and sampling checks.** Re-implemented from scratch (`scratchpad/vsh-code/indep_nonogram.js`: memoised-recursion line solver, mulberry32 RNG, own Tatham-style generator).
- **Companion code.** Every test re-run with Node 22.23.5:
  - `test_nonogram.js`, `test_minesweeper.js`, `test_starbattle.js`, `bench_nonogram.js` and `verify_report_code.js` all passed;
  - `sat_crosscheck.js` passed under `--disallow-code-generation-from-strings`, with logic-solver 2.0.1 and underscore 1.13.8 from the npm registry.
- **§2.8 code block.** Extracted from this markdown and cross-checked against the independent solver:
  - `solveLine` agreed on 60,000 random partial lines (n = 1–30, 6,384 infeasible), plus edge cases (empty clue, full line, over-long clue, n = 1);
  - `countSolutions` and `isLineSolvable` agreed with brute force and the independent line solver on 300 random rectangles from 2×2 to 4×4, including non-square ones.
- **Code bugs.** None found; no code was changed.

| # | Claim (flagged unless noted) | Verdict | Evidence / sources |
|---|---|---|---|
| 1 | 4×4 census: 51,234 line-solvable; 52,362 unique; the 1,128 unique-not-simple all yield to one-cell probing; 10,100 with exactly two solutions; matches Wensveen Table 3 | **confirmed** | Independent enumeration reproduced all five numbers. It also found 58,196 distinct clue sets, and 5,050 clue sets × 2 pictures = 10,100. Wensveen Table 3 lists 51,234 / 1,128 / 10,100 / 3,074 [S11, PDF re-read] |
| 2 | 6×6 sample 70.78% ± 0.20 matches Batenburg's full-enumeration 70.76%, not Wensveen's 71.97%; Wensveen covers 30 of 68.7 billion pictures, sparse-first | **confirmed** | Independent sample, n = 200k, other seed: 70.65% ± 0.20. Batenburg et al.: "for n = 6, out of 2^36 images, 70.76%" [S9]. Wensveen §3.5.3: generated "starting with an empty Nonogram followed by all Nonograms with one filled cell, expanding the number of filled cells … 44% of all 6×6" [S11] |
| 3 | `pattern.c` recipe (one 3×3 box average, median threshold, reject monochrome lines of length ≥ 3, accept if line-solvable); 63.4% at 15×15 and 12.5% at 30×30 before the mono filter; unsmoothed 30×30: 0 of 600 | **confirmed** (CIs added) | `generate()` and `generate_soluble()` read [S40]. The 2×n special case, `w > 2` / `h > 2` and the odd-size random index all match. Independent re-implementation: 64.7% (n = 6,000), 11.8% (n = 600), 0/600 |
| 4 | USPTO PICROSS: serial 79278074, Reg. 6,077,332 (2020-06-16), Nintendo of America Inc., live, §71 & 15 accepted 2026-09-20 | **confirmed** | TSDR status page fetched 2026-12-10 [S14]. It is a Madrid (66A) extension of IR 1512985A |
| 5 | `mines.c` enables whole-area perturbation only when `ntries > 100`, because such boards pack mines "densely into far corners" | **confirmed** | `ctx->allow_big_perturbs = (ntries > 100)` and the `mineperturb` comment [S40]. Related wording fix: `mineperturb` prefers *boundary* unknown cells first, not far cells (§3 **corrected**) |
| 6 | Mines: rejection yields no-guess 30×16/99 boards 10.9% of the time; the perturbation generator averages 3.2 ms (max 15 ms); 87% of expert boards need the wing rule | **confirmed** (timings vary) | Re-run: 10.9% and 174/200 = 87% reproduced exactly. Timing was 4.0 ms mean, 22 ms max. Solver rules checked for soundness by hand: the wing rule a − b = \|A∖B\| forces a = \|A∖B\| and b = 0 |
| 7 | One-star maps unique 0.7% (6×6) and 0% (8×8, 10×10); repair loop 2.3 ms at 8×8, 77 ms at 10×10 (max 437) | **confirmed** | Re-run: 0.7% / 0.0% / 0.0% of 300; 2.3 ms; 80.1 ms (max 450). Repair argument checked: the moved cell is never S's star, so S stays valid and S′ gets two stars in one region |
| 8 | `tents.c` uses w·h/5 trees, generates only unique-matching puzzles, and proves via Hall's theorem that a unique perfect matching is found greedily in O(V+E) | **confirmed** | `int ntrees = w * h / 5;`, the policy comment and the Hall's-theorem comment [S40]. Related fix: acceptance is two-sided (target tier solves, tier − 1 fails), plus a 4×4 downgrade (§8 **corrected**) |
| 9 | `singles.c`: Tricky is accepted only if Easy plus the "sneaky" step fails; grids with no side ≥ 4 are downgraded to Easy | **corrected** | First half confirmed (`new_game_is_good`, `solve_specific(…, diff-1, true)`). Second half is wrong: the code downgrades when `w < 4 \|\| h < 4`, i.e. *either* side below 4 [S40] |
| 10 | logic-solver 2.0.1 (MIT, 2016-05-16): `minisat.js` 236,993 B (68.5 kB gz); eval in the glue, yet cross-checks pass with code generation disallowed; jsDelivr `+esm` exists | **confirmed** | npm registry and tarball [S41]: sizes exact, gzip 68,513 B, `eval` present in `cwrap`/`getCFunc`. Cross-check re-run with the flag. `+esm`: HTTP 200, 239,100 B, imports underscore 1.8.3. Added: the ESM bundle also ran under simulated main-thread and module-Worker globals with the flag |
| 11 | Zandomeneghi et al. 2026: SAT solved 100% of Binairo (8×8–26×26, median 0.038 s), best backtracking 48.4%; Hitori: propagation backtracking 99.8%, best SAT 22.3%, with time dominated by connectivity checks and blocking clauses | **confirmed** | arXiv 2608.00768v2 PDF, Tables 1–3 and §7 [S23]. Added nuance: Python/PySAT, 5 s timeout, Hitori sizes up to 54×54; SAT solved 91% at 8–16 |
| 12 | Nikoli's LITS page says "first appeared in Puzzle Cyclopedia" (originally Nuruomino); Wikipedia says Puzzle Communication Nikoli #106; the sources conflict | **confirmed** | Nikoli EN page fetched: "It first appeared in Puzzle Cyclopedia. The original name was Nuruomino." Wikipedia wikitext: "first printed in Puzzle Communication Nikoli #106", renamed in #112, uncited [S16][S20] |
| 13 | (unflagged) §12: Star Battle and Tents have "No result found" for complexity | **corrected** | Parks (= Star Battle rules) is NP-complete for all (c, r) [S38]. Tents is NP-complete per De Biasi's informal sketch [S39] |
| 14 | (unflagged) Mines credit "Microsoft Minesweeper 1990" | **corrected** | Wikipedia: origin unclear; Mined-Out (1983) and SunOS Mines (1987) predate it [S24] |
| 15 | (unflagged) Batenburg's *Adapt* objective and weights α = γ = 8, β = 1; sweep count ≤ mn + 1; row/column start differs by ≤ 1; "vary wildly, by changing just a single pixel" | **confirmed** | constru.pdf re-read (Figs. 2, 7–9) [S9] |
| 16 | (unflagged) Light Up generator: 20% black, MAX_GRIDGEN_TRIES 20, +5% black, MAXRECURSE 5, two-sided check; presets | **confirmed** (preset wording refined) | `lightup.c` [S40]. 12×12 replaces 14×14 only on SLOW_SYSTEM builds |
| 17 | (unflagged) Unruly: unique rows "rarely used", winnow, tier − 1 rejection, presets 8/10/14, Sprong 2012; Tohu-Wa-Vohu by Zanellati | **confirmed** | `unruly.c` and `puzzles.but` [S40] |
| 18 | (unflagged) Lavavej Nurikabe ladder order and MIT licence | **confirmed** | `nurikabe.cpp` solve loop and LICENSE via raw.githubusercontent.com [S34] |
| 19 | (unflagged) Minesweeper complexity: consistency NP-complete (2000); inference coNP-complete with a flaw "present in all published results"; solvability coNP-complete; phase transition; Louf's linear-time result below the critical density | **confirmed** | arXiv API abstracts of 2404.14519, 2008.04116, 2506.01634 and 1204.4659 [S25]–[S28]. Louf calls it a "coarse" transition |
| 20 | (unflagged) "Newspaper nonograms are typically of the simple class" | **confirmed** | Löffler et al. §1: "tend to be of this simple type [3]" [S12] |
| 21 | (unflagged) GMPuzzles sizes (trivial 4×4/1★ and 8×8/2★; preferred ≥ 8×8 / ≥ 10×10), Eendebak WPC 2003 Arnhem; Nurikabe in Communication 33 (1991) by れーにん; ≥ 10×10 recommended | **confirmed** | GMPuzzles pages fetched [S29][S30] |
| 22 | (unflagged) LinkedIn Queens help text lacks a no-touch rule | **confirmed** | Help page fetched: "only one Queen per row, column, and colored region" [S31] |
| 23 | (unflagged) Binairo and Takuzu are EU marks; Binero is a French mark | **unverifiable** (downgraded) | Only Wikipedia's 2019-dated EUIPO citations; EUIPO and TMview were unreachable (empty reply / 403) [S22] |
| 24 | (unflagged) pbnsolve uses probing and caches line solutions | **unverifiable** | webpbn.com does not resolve; the Wayback snapshot connection dropped [S15] |
