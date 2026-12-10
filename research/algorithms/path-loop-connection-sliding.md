# Path, loop, connection and sliding puzzles: generators, uniqueness, solvers and difficulty

_Scope: connect-the-pairs paths, edge loops (slitherlink-style), pearl loops (masyu-style), island bridges, pipe-rotation networks, mazes, numbered sliding tiles, traffic-jam sliding blocks, box pushing, light-toggle grids and row/column/rotation tile puzzles, as single-file JavaScript for Claude artifacts · Researched 2026-12-10 · Confidence legend: **H** = primary source read in full, or reproduced by our own node test; **M** = primary source read in part, a reliable secondary source, or our measurement on a small sample; **L** = snippet, inference or engineering judgement. **[M]** after a number means we measured it with the companion code (Node 22 on a cloud x86 core; phones will be slower)._

**Companion code** (all plain ES2020, no dependencies, browser-safe, seeded by `rng.js`). Folder: `research/algorithms/path-loop-connection-sliding/`. Run any test with `node research/algorithms/path-loop-connection-sliding/test_<name>.js`. Each test ends with `all … tests passed`.

| File | What it does | How it was checked |
|---|---|---|
| `pairs.js` | Connect-the-pairs generator (unique by construction), exact solution counter (frontier DP), solution extraction, human-style grader | 600 random small boards × 2 rule variants = 1,200 counts agree with an independent brute-force counter (corrected in verification). Generated 5×5 and 6×6 puzzles are unique by DP and by brute force; verification added an independent pruned brute force that also confirmed 30 generated 6×6–8×8 puzzles |
| `slide.js` | Traffic-jam block puzzles: optimal BFS solver, whole-cluster analysis, random generator | Reproduces six rows of Fogleman's database exactly (moves and cluster size); re-checked against his page in verification |
| `tiles.js` | Numbered sliding tiles: parity test, uniform solvable shuffle, IDA* with Manhattan distance + linear conflict | Parity agrees with full BFS on 2×3, 2×4, 3×3. IDA* matches BFS on 400 8-puzzle states |
| `toggle.js` | Light-toggle grids over GF(2): solvability, minimum presses, uniform generator | Nullity matches OEIS A075462 for n = 1..19. Minimum presses equal BFS distance on every state of 3×3, 4×4, 4×5 |
| `maze.js` | Backtracker, Wilson, Aldous–Broder, Kruskal, two Prim variants, growing tree, binary tree, braiding, texture metrics | Wilson and Aldous–Broder hit all 192 spanning trees of a 3×3 grid uniformly. Texture matches Pullen's table |
| `boxes.js` | Box pushing: push-optimal BFS solver, dead squares, reverse-play ("pull") generator | Forward solver agrees with the reverse-search depth on every generated level |
| `loop.js` | Edge-loop puzzles: Tatham-style face-colouring loop generator, graded deductive solver, clue removal, exact DFS counter | The deduced loop equals the planted loop. Exact count = 1 |

---

## TL;DR

1. **One pipeline fits nearly every genre here.**
   1. Plant a random *solution*.
   2. Derive the clues from it.
   3. Prove the puzzle is unique, either with an exact counter or with a *deduction-only* solver. A purely deductive solver can only finish a puzzle that has one solution.
   4. Remove clues while the proof still holds.
   5. Reject the puzzle if a weaker solver tier can also finish it ("too easy").

   Tatham's Loopy, Pearl and Bridges all do exactly this, including the "solvable at difficulty − 1 → regenerate" step [S1][S2][S3]. H
2. **Connect-the-pairs: forbid self-touching paths and uniqueness comes almost free.** We tested random path covers in which no path touches itself (no two non-consecutive cells of one path are adjacent). With all paths ≥ 3 cells, about 80–88% of them were already uniquely solvable (7×7 and 9×9, fill-every-cell rule; the verification re-run with fresh seeds gave 83–85% at 7×7 and 80–81% at 9×9). When self-touching was allowed, 0% were [M]. Our generator adds an exact frontier-DP counter and a "split a path" repair, which provably never adds solutions. It returns a guaranteed-unique puzzle in **0.2–0.3 ms (5×5) to 50–55 ms (12×12)** [M]. H
3. **Don't reuse the well-known open-source pair generator.** It is AGPL-3.0, and its README warns: "You can't use numberlink for checking if a puzzle is unique". The solver assumes the solution fills the grid and no path touches itself [S24]. Ours is independent. Zucker's solver work gives the pruning ideas (forced moves, stranded regions, bottlenecks) and the SAT alternative [S22][S23]. H
4. **Traffic-jam block puzzles are best done as BFS over whole state clusters.**
   - Our ≈ 210-line JS solver (corrected in verification: `slide.js` is 212 lines) reproduces Fogleman's published 60-, 58-, 55-, 54-, 51- and 50-move puzzles *and* their exact cluster sizes. Each takes ≤ ~16 ms to solve and ≤ ~55 ms to analyse in full over three runs [S8][M].
   - Hard instances are rare. In Fogleman's complete 6×6 database (2,577,412 puzzles) the most common optimum is 11 moves, and the maximum is 51 moves with no walls (60 with one wall) [S8].
   - Our random-restart generator found best puzzles of **12–27 moves with a 1 s budget**, and 24–32 moves with 10 s (Node) [M].
   - So ship a precomputed, curated list for "expert" levels. H
5. **Minimum moves is a good difficulty metric for traffic-jam puzzles, but a poor one for box pushing.** Across 45 traffic-jam instances, shortest-path length correlated with human solving time at Spearman 0.90. For 35 box-pushing levels it was only 0.41. A random-walk-plus-optimality model raised that to 0.61 [S32]. For box pushing, grade with "box lines" or simulated solvers as well as pushes [S31]. H
6. **Numbered sliding tiles.**
   - Solvability is one parity test: permutation parity XOR the blank's taxicab-distance parity [S17]. We verified it against full BFS on 2×3, 2×4 and 3×3 [M].
   - Generate uniformly by shuffling, then swap two tiles if the parity is wrong (Tatham's fifteen.c does the same) [S5].
   - The 8-puzzle's entire 181,440-state space takes under 1 s of BFS, and its maximum is 31 moves [M][S17].
   - Optimal 15-puzzle solving with IDA* (Manhattan + linear conflict) took **0.3–24 s per uniform random instance** in Node across three runs [M] (corrected in verification; the third run's slowest board took 24.3 s). Average optimal length is 52.55 [S18]. Never do it on page load. H
7. **Light-toggle grids are linear algebra over GF(2).**
   - Solving, the solvability test and minimum presses each take microseconds: 0.05–0.09 ms for generate+solve at 7×7 [M].
   - 5×5 plus-pattern: rank 23, so 2²³ = 8,388,608 solvable boards, each with 4 press-solutions. The hardest needs 15 presses (7,350 boards). We reproduced this exhaustively [M][S19][S20].
   - Random presses give a uniform random *solvable* start [S6]. H
8. **Choose a maze algorithm for its texture.** On 100×100 grids [M], measured against Pullen's table [S14] (Pullen in parentheses):

   | Algorithm | Dead ends | Cells on the solution | Notes |
   |---|---|---|---|
   | Recursive backtracker | 10.0% (10) | 21.9% (19.0) | Long and winding |
   | Wilson / Aldous–Broder | 29.4% (29) | 4.8% (4.5) | The only uniform ones |
   | Kruskal | 30.5% (30) | — | |
   | Prim | 32–36% (32–36) | 2.2% | Bushy, short solution |

   Every perfect maze is solvable by construction. Difficulty comes from decision points, dead-end depth and solution length, and loops can be added by "braiding". H
9. **Box pushing: generate in reverse.**
   - BFS of *pulls* from the solved state reaches only solvable states, and the BFS depth is the exact minimum number of pushes [S31]. Our forward solver confirmed this on every generated level [M].
   - Cost grows exponentially with the number of boxes. For 60 candidate rooms our code needs ≈ 30–80 ms for 2 boxes (7×7), ≈ 0.4–0.9 s for 3 and 2.3–4.4 s for 4 (8×8) across three runs [M]. Taylor & Parberry report 3.4 h for 4 boxes and 26 h for 5 on a 36-cell room (corrected in verification: not "larger outlines"). Their times are not comparable with ours: they search every goal placement and use memory-saving iterative deepening instead of BFS [S31].
   - So use ≤ 3 boxes live, and precompute anything harder. H
10. **Edge loops (slitherlink-style).**
    - Use Tatham's face-colouring loop generator: grow an inside region whose boundary stays one simple loop, by allowing a cell to change colour only when its 8-neighbour ring shows exactly 2 colour transitions [S1].
    - Then remove clues while a deductive solver still finishes.
    - Our JS version: 3–5 ms for 7×7 easy, 110–150 ms for 7×7 "needs trial" puzzles. It keeps 41–55% of the clues [M]. H
11. **Pearls, bridges and pipe networks: copy Tatham's proven recipes and pitfalls** [S2][S3][S4]:
    - Pearl biases the loop toward black-pearl corners, and fudges 5×5 "Tricky" to Easy because it "is not generable".
    - Bridges' generator grows islands outward and accepts only grids its 3-stage deductive solver finishes.
    - Net avoids four-way cross tiles, "perturbs" ambiguous regions until the solution is unique, and proves that a wrapping grid 2 cells wide can never be unique. H
12. **Worst-case hardness doesn't bite at artifact sizes.**
    - NP-complete in general: pair-connecting, slitherlink, masyu, bridges, pipes.
    - PSPACE-complete: traffic-jam blocks and box pushing.
    - NP-hard: shortest 15-puzzle solution [S26][S27][S28][S29][S30][S33][S34][S17].
    - At ≤ 12×12, exact methods take milliseconds for path and loop genres. Search-space genres (blocks, boxes, big tile puzzles) are the exception. M
13. **Engineering rules.**
    - Seed everything.
    - Run generation in a Web Worker: the platform allows Workers from the page's own files or blob: URLs [S35].
    - Store each puzzle as (genre, size, seed, generator version) plus the solution, so remixes stay valid.
    - Keep generator and validator in the page, so a viewer's Claude can change sizes without breaking uniqueness. M
14. **Names:** never title a template Rush Hour (ThinkFun), Sokoban (Falcon), Lights Out (Tiger/Hasbro), Flow/Flow Free or Pipe Mania/Pipe Dream, and avoid Nikoli's genre names in titles [S30][S33][S19][S36]. M. Also steer clear of well-known app titles in these genres, such as Unblock Me or Infinity Loop; we did not check their trademark status. L. Use descriptive names such as "Pair Paths", "Loop Line", "Pearl Loop", "Island Bridges", "Pipe Spin", "Crate Pusher" and "Light Flip". "Gridlock" is a common word, but check it before use, as it is a plausible product name (L).

---

## Findings

### 1. The common architecture

**1.1 Plant, derive, prove, thin, grade.** Tatham's collection uses the same pattern across genres:

- **Loopy** [S1]:
  1. `add_full_clues` draws a random loop and writes every clue.
  2. It repeats until `game_has_unique_soln(state, diff)`.
  3. `remove_clues` shuffles all faces and blanks each clue whose removal keeps the puzzle solvable at that difficulty.
  4. Finally: "if (params->diff > 0 && game_has_unique_soln(state, params->diff-1)) … Rejecting board, it is too easy". H
- **Pearl** [S2] places "the maximal clue array", runs `pearl_solve(... diff)`, rejects "too easy: try again", then removes clues one at a time, putting back any whose removal breaks solvability. H
- **Bridges** [S3] regenerates when the grid "is solvable at difficulty %d (too easy)" or "not solvable at difficulty %d (too hard)". H

The deductive solvers never guess. Bridges' solver ends with the comment "If we can be bothered, write a recursive solver to finish here". So "solved by deduction" implies the solution is unique, and the tier of the weakest solver that finishes gives the difficulty for free [S3]. H

**1.2 Two kinds of difficulty signal.**
- *Deduction depth*: which tier of rules is needed, and how many trial ("if X then contradiction") steps. Use it for constraint genres: pairs, loops, pearls, bridges, pipes.
- *Search depth*: minimum moves, plus the *shape* of the state space. Use it for transport genres: blocks, tiles, boxes, toggles.

For transport puzzles, Jarušek & Pelánek collected over 400 hours of human solving data. Static metrics such as state-space size "do not provide a statistically significant correlation with problem difficulty". Shortest-path length works well for traffic-jam puzzles but poorly for box pushing [S32]. H

Two details added in verification [S32]: for box pushing, adding a Manhattan-distance hill-climbing bonus to their model raised the correlation to 0.56 (Pearson) / 0.73 (Spearman). Their box-pushing Pearson values are unstable: removing one outlier level moves the model's Pearson from 0.39 to 0.80, so prefer rank (Spearman) correlation when you calibrate tiers. Their 35 box-pushing levels all had 4 boxes and were mostly taken from standard collections. H

**1.3 Runtime budget.** Everything below was measured single-threaded in Node. On phones, budget several times more (L). The platform docs list "Web Workers from the page's own files or blob: URLs" as working [S35]. Generate in a Worker and keep the main thread for input. M

### 2. Connect-the-pairs ("pair paths")

**Rules and variants.**
- Nikoli's rules: connect equal numbers; lines pass through cell centres and "never twice through the same cell"; lines "cannot cross, branch off, or go through the cells with numbers". There is **no** rule that every cell must be filled [S25]. Wikipedia adds that a puzzle is conventionally "well-designed only if it has a unique solution and all the cells in the grid are filled", though some designers do not require this [S26] (added in verification).
- Mobile versions add "all of the empty cells are filled". Zucker notes that range from 5×5 to 14×14 with 5 to 16 colours [S22].
- Both variants are NP-complete in general [S26]. H

**Prior generators.**
- Thomas Ahle's `gen.py` builds a covering of the grid by paths. It rejects grids with stray loops (`has_loops`), with a path's two ends adjacent (`has_pair`), and with a path "touching itself, which is generally not allowed in pseudo-unique puzzles" (`has_tripple`).
- The project is **AGPL-3.0**, and its README warns: "You can't use numberlink for checking if a puzzle is unique" [S24]. H
- Zucker's C solver does a best-first search [S22]:
  - one "active" colour at a time, choosing the most-constrained colour;
  - zero-cost forced moves;
  - dead-end checks;
  - "stranded colour / stranded region" tests via connected components;
  - "chokepoint" tests.
- His later SAT version is ≈ 3× less code, with a worst case of ≈ 0.4 s vs 1.6 s for the C solver on his suite. The C solver is still faster on most puzzles, especially small ones; SAT wins on the worst cases. Its CNF encoding does *not* forbid stray cycles, so it adds blocking clauses after each spurious cycle [S23]. H

**Our generator** (`pairs.js`, independent code):

1. **Random strict path cover.** Every cell starts as its own path. Repeatedly join two path *ends* on adjacent cells. Choose the join that makes the shortest merged path, breaking ties at random, which keeps lengths balanced. A join is allowed only if the two paths touch *only* at that edge (strict: no path ever touches itself).
2. **Reject** covers with any path shorter than 3 cells.
3. **Dots** go on each path's two ends.
4. **Exact count** with the frontier DP (cap 2).
5. **If not unique, split a long path** into two legal halves and recount (up to 3 times), else restart.

**Splitting can only help.** Take any solution of the split puzzle. The two new dots sit on adjacent cells, so re-joining them gives a solution of the original puzzle, and distinct solutions stay distinct. So the solution count can only fall. H (proof)

**Frontier ("plug") DP for exact counting.** Process cells in row-major order. The state is the label on each of the w+1 edges crossing the frontier:
- 0 = no line;
- 1..K = a partial line that already contains a dot of that colour;
- > K = an uncoloured partial line, whose two open ends share a label (renumbered canonically).

Transitions at each cell, with incoming left plug L and up plug U:

```
dot of colour k:   exactly one of {L, U, right, down}
                   L or U coloured k  -> path complete;  coloured j != k -> reject
                   L or U uncoloured p -> relabel p's other end as k
ordinary cell:     L and U  -> join (same uncoloured label = closed loop -> reject;
                               two different colours -> reject; else merge labels)
                   one of L/U -> continue right or down
                   neither   -> open a new uncoloured pair (right + down)
                               [+ "stay empty" when cells may be empty]
end: count of the all-zero state
```

Equal states are merged in a `Map` with saturating counts. One stored predecessor per state is enough to rebuild a solution (`wantSolution`) [M]. We checked the counter against an independent DFS brute force on 600 random boards (3–5 × 3–4, 1–4 pairs), each counted under both rule variants: all 1,200 counts agreed, 457 of them non-zero [M] (corrected in verification: 600 boards, not 1,200). H

Verification added a second, independently written brute force (pairs routed one by one, pruned by connectivity). It agreed with the DP on 600 more counts (300 boards of 3–5 × 3–5, both rules). It also confirmed that 10 generated puzzles each at 6×6, 7×7 and 8×8 have exactly one solution; `test_pairs.js` itself brute-forces only boards of ≤ 36 cells. 8×8 brute force took ~22 s for 10 puzzles, so the DP is the only practical counter beyond that [M]. H

**Measured** (30 seeds per size, 10 for 12×12; fill-every-cell rule unless stated; final test run, timings varied up to ~30% between runs; no failures) [M]:

| Board | ms per unique puzzle (worst) | Pairs (avg) | Covers tried | Exact counts | Grader: tier 1 / tier 2 / tier 3 (of 40) |
|---|---|---|---|---|---|
| 5×5 | 0.2 (1) | 4.6 | 2.3 | 1.2 | 35 / 5 / 0 |
| 6×6 | 0.5 (3) | 5.8 | 3.7 | 1.1 | 29 / 11 / 0 |
| 7×7 | 1.3 (4) | 7.3 | 3.5 | 1.1 | 24 / 16 / 0 |
| 8×8 | 2.5 (5) | 9.8 | 5.2 | 1.2 | 22 / 17 / 1 |
| 9×9 | 11.1 (74) | 12.1 | 7.3 | 2.1 | 15 / 22 / 3 |
| 10×10 | 16.3 (80) | 14.7 | 11.4 | 1.7 | 10 / 30 / 0 |
| 12×12 | 55.1 (134) | 20.9 | 16.9 | 1.5 | – |
| 7×7, empty cells allowed | 2.5 (8) | 7.7 | 3.8 | 1.2 | – |
| 9×9, empty cells allowed | 13.7 (42) | 12.2 | 5.7 | 1.2 | – |

**Uniqueness of raw covers** (200 covers each) [M]:

| Board | Cover type | Unique (fill-every-cell) | Unique (empty cells allowed) | Avg pairs |
|---|---|---|---|---|
| 7×7 | Strict | 88% | 87% | 7.7 |
| 7×7 | Non-strict | 0% | 0% | 3.9 |
| 9×9 | Strict | 82% | 79% | 12.0 |
| 9×9 | Non-strict | 0% | 0% | 6.0 |
| 7×7 | Strict, length cap 8 | 96% | 96% | 9.4 |
| 9×9 | Strict, length cap 10 | 91% | 89% | 14.0 |

Verification re-ran this table with two fresh seed sets (200 qualifying covers each) [M]:
- Strict 7×7: 85% and 83% unique (fill-every-cell). Strict 9×9: 80% and 81%.
- Non-strict: 0% in every case.
- Capped: 96–97% (7×7, cap 8) and 86–94% (9×9, cap 10).

So the 88% above sits at the top of the sampling range. Read the strict figures as "≈ 80–88%".

Two catches:
- Only about 22–26% (7×7) and 13–15% (9×9) of strict covers have every path ≥ 3 cells (corrected in verification; the verification runs gave 22–24% at 7×7). Rejection is cheap, though: covers take microseconds.
- The `maxLen` option is the main pair-count knob. More pairs means shorter paths and easier puzzles.

H for the numbers. M for how far they generalise beyond our generator.

**Difficulty grading** (`grade()`):
- **Tier 1** applies sound local rules until nothing changes. Each dot needs 1 line and each other cell needs 2. A line may not join two colours or close a loop.
- **Tier 2** adds one-edge trials: assume an edge is a line (or not), run tier 1, and on contradiction take the opposite.
- **Tier 3** means tier 2 stalls. The puzzle is still unique, but needs stranded-region or bottleneck reasoning à la Zucker [S22].

Grading takes ≤ 1 ms. On every generated puzzle, the edges the grader decided agreed with the planted solution [M]. Use it this way:
- easy = tier 1;
- medium = tier 2 with few trials;
- hard = tier 2 with many trials, or tier 3.

Combine with board size and pair density: our `rate()` reports cells per pair, longest path and turns per cell. Human validation of these tiers is an open question. M

### 3. Edge loops (slitherlink-style: numbers count loop edges around a cell)

**Rules** (Nikoli): one loop along grid edges. The numbers count the loop edges around their cell. The loop never crosses or branches [S25]. NP-complete [S27]. H

**Loop generation (Tatham `loopgen.c`)** [S1]:
- Colour faces WHITE (inside) and BLACK (outside, including "the infinite space outside the grid"). Grow both regions from a seed. A face may take a colour only if walking round it shows "exactly 2" colour transitions. This avoids "creating a loop of faces of this colour" and corner meetings, so the boundary is always one simple loop.
- Faces are picked by a score that favours fewer same-coloured neighbours, for "loopy and twisty" boundaries.
- A pass flips faces that have exactly one opposite-coloured neighbour, to grow "tendrils" into clumps.
- Then "one final pass making random flips", because a locally maximal loop "allows a player to make some illicit deductions". H

Our `randomLoop()` uses the same 8-neighbour transition test on square grids. 300 random boards (3–10 per side) all produced one simple loop with every dot of degree 0 or 2 [M]. H

**Loopy's solver tiers** [S1]:
- Easy = `trivial_deductions` + `loop_deductions`.
- Normal adds `dline_deductions`: pairs of adjacent lines at a dot, "at least one / at most one" bits.
- Tricky enables extra dline cases.
- Hard adds `linedsf_deductions`: equivalence classes of lines "known identical to or opposite to one another".
- The code comments sketch a further inside/outside "flip dsf" technique as future work. H

**Our version** (`loop.js`):
- **Tier 1:** cell counts, dot degree 0 or 2, and loop closure. Closing a chain is allowed only if it finishes the whole puzzle.
- **Tier 2:** one-edge trials.
- **Clue removal:** keep each removal while the graded solver still finishes.
- **Too easy:** reject tier-2 requests that tier 1 can solve.

Measured [M]:

| Board / tier | ms per puzzle (two runs) | Clues kept |
|---|---|---|
| 5×5, tier 1 | 3–5 | 55% |
| 7×7, tier 1 | 3–5 | 51% |
| 7×7, tier 2 | 111–152 | 41% |
| 10×10, tier 1 | 16–27 (three runs) | 48% |

The exact DFS counter confirmed uniqueness on every ≤ 7×7 output [M]. H

**UX note:** edge-tapping is fiddly on phones. Use generous hit areas along edges, tap to cycle line / cross / blank, and drag to draw. M

### 4. Pearl loops (masyu-style)

**Rules** (Nikoli): one loop through cell centres, and it must pass through every circle [S25] (the every-circle rule was added in verification).
- A white circle is passed straight through, with a turn in at least one adjacent cell.
- A black circle is a turn, and the loop goes straight through the next cell on both sides.

NP-complete (Friedman) [S28]. H

**Tatham's `pearl.c` recipe** [S2]:
1. Generate a loop with the shared `loopgen` and a **bias function** "in favour of loops with more scope for Pearl black clues". This "seems to improve the success rate", because such loops are more often "soluble with all valid clues put in".
2. Put every valid clue in. A straight is a white candidate if at least one neighbour on the loop is a corner. A corner is a black candidate if both loop neighbours are straights.
3. Solve. If not uniquely solvable, generate a new loop. If solvable at the easier difficulty, "too easy: try again".
4. Remove clues one at a time, preferring the over-represented type ("to combat a general tendency … in favour of many white clues and few black"), and put back any whose removal breaks solvability.

Known pitfalls:
- "5x5 Tricky is not generable (the generator will spin forever trying)", so it is silently downgraded to Easy.
- The TODO notes that generation "is still pretty slow". H

**For @puzzle:** reuse `loop.js`'s face-colouring generator and edge-state solver idea on cell-centre edges, and add the pearl rules as tier-1 propagators. We did not implement this (open question below). M

### 5. Island bridges (hashiwokakero-style)

**Rules:** numbers give each island's bridge count. Bridges are orthogonal and at most two per pair; they don't cross; and everything is connected [S25]. NP-complete [S29]. H

**Tatham's `bridges.c`** [S3]:
- **Generator:**
  1. Place a random first island.
  2. Repeatedly pick an island and a direction, and create a new island along that ray, at least 2 cells away. If loops are allowed and the ray reaches an existing island, join that island with probability `expansion`. Otherwise the new island goes at the maximum free distance with probability `expansion`, else at a random distance.
  3. Join the two with 1..maxb bridges.
  4. Stop at the island target (`islands`% of cells, at least 3) or after 50 consecutive failures.
  5. Reject grids that don't touch all four sides.
  6. Accept only if the deductive solver finishes at the requested difficulty and not at the one below.
- **Solver stages:** stage 1 uses whole-island properties; stage 2 individual connections; stage 3 "groups of islands" (would connecting create an isolated subgraph?).
- **Presets:** 7×7 / 10×10 / 15×15, maxb 2, islands 30%, expansion 10%, loops allowed, difficulty 0–2.
- The header proposes a cleaner solver design: edges with min/max bridge counts, crossing lists, and per-island "liberties" tracked with a disjoint-set structure. That is a good blueprint for a JS port. H

### 6. Pipe rotation networks (Net/"pipes") and other rotation/tile-shift puzzles

**Net** (Tatham, after the Flash game FreeNet) [S7][S4]:

**Generation:**
1. Grow a random spanning tree from the centre. After a tile gets its third connection, drop its fourth option, so no full-cross tiles (which "only have one orientation") ever appear. The code comment proves this can never strand cells.
2. Run a solver. While the solution is ambiguous, `perturb()` each ambiguous section: close a join along its perimeter, then break the resulting loop elsewhere. If the number of ambiguous sections doesn't fall, regenerate.
3. Optionally add barriers.
4. Shuffle the rotations, re-shuffling until at least one edge is mismatched and no loop is lit at the start ("a bit rude to light up a 'HEY, YOU DID SOMETHING WRONG!' indicator").

**Theorem in the code:** a wrapping Net that is 2 cells wide or tall can never have a unique solution. Its `validate_params` refuses that combination.

Determining solvability of Pipes is NP-complete (Král et al. 2004; De Biasi 2012, via Wikipedia) [S34]. H for Tatham, M for the complexity attribution.

**Row/column shifting ("Sixteen")** [S5]:
- Shuffle by random row and column moves, avoiding immediate undo or "so many times as to turn it into fewer moves in the opposite direction".
- Or use a uniform permutation, where "If both dimensions are odd, there is a parity constraint" (fix it with a final swap).
- Netslide combines Net's generation with Sixteen's moves [S7]. H

**Rotation of 2×2 blocks ("Twiddle")** is shuffled by a long random move sequence, without analysing "its full symmetry properties" [S5]. H

**For @puzzle:** pipe rotation is the most phone-friendly genre in this family: tap = rotate, one cell at a time. Use Tatham's generator and uniqueness approach, highlight the component connected to the source, and keep grids ≤ 9×9 on phones. M

### 7. Mazes

**Algorithms and texture.** Pullen's table describes 100×100 mazes with start and end in opposite corners [S14]. We ran our implementations on the same setup, 10 seeds each [M]:

| Algorithm | Dead ends % ours (Pullen) | Solution % of cells ours (Pullen) | Turns per step | Decision points on route | ms (100×100) | Uniform? |
|---|---|---|---|---|---|---|
| Recursive backtracker | 10.0 (10) | 21.9 (19.0) | 0.64 | 156 | 1.6–2.2 | Never [S14] |
| Growing tree 50/50 newest/random | 20.2 (10–49 depending on the pick rule) | 3.4 | 0.60 | 120 | 2.9–3.5 | No |
| Wilson | 29.4 (29) | 4.8 (4.5) | 0.59 | 233 | 3.8–4.6 | **Yes** |
| Aldous–Broder | 29.3 (29) | 4.8 (4.5) | 0.59 | 236 | 14–15 | **Yes** |
| Kruskal | 30.5 (30) | 4.2 (4.1) | 0.58 | 226 | 2.6–2.8 | No |
| Prim, random edge ("simplified") | 32.3 (32) | 2.2 (2.3) | 0.48 | 139 | 2.5–3.2 | No |
| Prim, random frontier cell ("modified"; Buck's version) | 35.6 (36) | 2.2 (2.3) | 0.45 | 149 | 2.4–2.9 | No |
| Binary tree | 25.0 (25) | 2.0 (2.0) | 0.00 | 98 | 0.5 | Never, biased |

A 3×3 grid has 192 spanning trees. In 57,600 samples, Wilson and Aldous–Broder hit all of them, with χ² = 200 and 180 on 191 degrees of freedom (≈ 191 expected if uniform). The recursive backtracker produced only 88 of them (χ² = 83,317) [M]. H

**Descriptions** [S10][S11][S12][S13][S14]:
- Buck: the backtracker "generates the fewest dead-ends … particularly long and winding passages". Prim's "tend to be heavy on the cul-de-sacs". Wilson "converges more rapidly than Aldous-Broder".
- Pullen: a high "river" factor means "fewer but longer dead ends". The dead-end share of a 2D orthogonal *perfect* maze can be at most 66%.
- Wilson's paper: the algorithm samples uniform spanning trees in expected time proportional to the mean hitting time, never more than about twice as slow as Aldous–Broder and "usually much faster" [S15].

H for the descriptions. The runtime bound was M; verification raised it to H after reading the paper's abstract and section 2 with a raw text extraction. The abstract says the new algorithm "is never slower (by more than a factor of two), and is usually much faster" than Aldous–Broder on graphs where the old algorithm works.

**Wilson in a few lines** (from `maze.js`):

```js
inTree[rng.int(n)] = 1;
for (const start of rng.shuffle([...Array(n).keys()])) {
  if (inTree[start]) continue;
  let u = start;
  while (!inTree[u]) { next[u] = rng.pick(neighbours(u)); u = next[u]; } // keep only the LAST exit = loop erasure
  for (u = start; !inTree[u]; u = next[u]) { carve(u, next[u]); inTree[u] = 1; }
}
```

**Quality metrics** (all in `metrics()`):
- dead-end %;
- junction %;
- solution length and coverage;
- turns per step;
- decision points (junction cells on the route).

McClendon gives a formal measure [S16]:
- Hallway complexity is γ(h) = D(h)·Σ θ(wᵢ)/(d(wᵢ)·π): turn angle over distance between turns, times hallway length.
- Maze complexity is log[γ(T) + Σ γ(Bᵢ)].
- Difficulty is δ(M) = log[γ(T)·Π(γ(Bᵢ)+1)], where T is the solution and Bᵢ the branches off it. His three example mazes score 3.3, 12.5 and 14.7.

It is not validated on players; the paper only gives worked examples. M

**Patterns.**
- "Braiding" removes dead ends by knocking through walls. `braid()` reduced dead ends to 0% and created loops [M], so mazes get multiple routes.
- Any perfect maze becomes a unicursal labyrinth by splitting passages lengthwise. Buck says so in a comment reply on [S10], and Pullen describes the same construction [S14].
- For a daily maze: Wilson for "fair", the backtracker for "long winding", Prim for "bushy, short solution". Place start and goal at maximum tree distance (two BFS passes) for the longest route. H/M

### 8. Numbered sliding tiles (15-puzzle family)

**Solvability:** Johnson & Story (1879) showed half of all arrangements are unreachable. The invariant is "the parity of the permutation of all 16 squares plus the parity of the taxicab distance … of the empty square from the lower right corner". All even permutations are solvable on m×n boards with m, n ≥ 2 [S17]. H

**Our checks** (`tiles.js`, [M]):
- `isSolvable()` agrees with full BFS on every arrangement of 2×3, 3×2, 2×4, 4×2 and 3×3; exactly half are reachable in each case.
- God's number: 21 for 2×3 (1 state), 36 for 2×4 (1 state), 31 for 3×3 (2 states).

The 3×3 figure matches the published 31 [S17]. The 15-puzzle needs at most 80 single-tile moves, with 17 such positions [S17]. H

**Generation:** take a uniform permutation; if it has the wrong parity, swap two tiles. Tatham places all but the last two tiles at random and orders those two by parity [S5]. Both are uniform over solvable boards. Scrambling by random moves is *not* uniform and makes easy boards. H

**Solvers** (Felner, Korf & Hanan, 1,000 random 15-puzzles, 500 MHz PC) [S18]:

| Heuristic | Avg nodes | Avg time | Memory |
|---|---|---|---|
| Manhattan distance | 401 M | 53 s | — |
| + linear conflict | 40 M | 10 s | — |
| Additive pattern databases 5-5-5 | 3.09 M | 0.54 s | 3.1 MB |
| Additive pattern databases 6-6-3 | 0.62 M | 0.16 s | 34 MB |
| Additive pattern databases 7-8 | 36,710 | 0.028 s | 577 MB |

Average optimal length: 52.552 moves.

Our JS IDA* with Manhattan + linear conflict (2 per tile that must leave its line, via longest increasing subsequence) [M]:
- On 60-step scrambles it generated ~5.8× fewer nodes than Manhattan alone, and agreed on optimal length.
- On 12 uniform random boards it needed 1.2–64 M nodes, **0.33–16.8 s** in two runs and 0.45–24.3 s in the verification run, for 47–60 moves. The node counts are deterministic; only the times vary between machines and runs.

**For @puzzle:**
- 3×3 / 3×4: optimal hints by BFS or IDA* are instant.
- 4×4: show par as "≈ optimal" from a precomputed solve, or use a greedy hint (Tatham's `compute_hint`: fill the top row or left column first, moving the next tile "diagonally towards its place") [S5].
- Optimal 4×4 live solving needs a Worker and a 5-5-5 PDB (≈ 3 MB) [S18].

H for sources, M for our timings.

### 9. Traffic-jam sliding blocks

**Model** (Fogleman) [S8]:
- 6×6 grid; cars are 2 long, trucks 3; each piece moves only along its axis.
- A *move* = one piece sliding any distance; a *step* = one cell.
- Goal = primary piece at the right edge. Optional single-cell walls.
- A *cluster* is the set of mutually reachable states. Moves are reversible, so it is an undirected graph.
- "Unsolved" = the farthest state of its cluster. "Minimal" = no piece can be removed without changing the solution. H

**His results** [S8]:
- Enumerating all 6×6 states (27,103,652,325) took 3 h 10 m on a 4-core iMac.
- The full database, with up to 2 walls, needed 16 h 50 m on a 72-core EC2 instance (about $50). It holds **2,577,412** puzzles covering 9,698,093,879 states.
- Hardest: **51 moves** with no walls, **60** with one, **58** with two.
- "The most common number of moves in the database is 11 and hard puzzles are rare."
- The largest cluster has 541,934 states but needs only 15 moves.
- Canonical-state trick: a board is skipped if any piece can move up or left, `(((Horz >> 1) & ~RightColumn) | (Vert >> 6)) & ~All`. This makes 33% of enumerated boards canonical instead of < 1%, so no global visited set is needed.
- Code is MIT [S9]. The database's licence is not stated. H

Wikipedia adds two separate records (corrected in verification: these are two different starts, not one) [S33]:
- the hardest start counted in *steps* needs 93 steps (Collette, Raskin & Servais);
- counted in *moves*, the hardest needs 51 moves (Fogleman).

Generalised Rush Hour is PSPACE-complete (Flake & Baum 2002), even with only 2-long cars (Tromp & Cilibrasi 2005) [S33]. H

**Our implementation** (`slide.js`):
- State = one offset per piece, packed into a mixed-radix integer.
- Moves are generated by scanning free cells along each piece's axis.
- `solve()` is a BFS with parent pointers. `analyzeCluster()` enumerates the cluster, then runs a multi-source BFS from all goal states, giving every state's exact distance to the goal.

Validation against Fogleman's rows [M]:

| Fogleman row (his moves, cluster size) | Our moves | Our cluster | Solve ms | Cluster ms |
|---|---|---|---|---|
| `IBBxooIooLDDJAALooJoKEEMFFKooMGGHHHM` (60, 2332) | 60 | 2,332 | 13.6 | 11.7 |
| `BBoKMxDDDKMoIAALooIoJLEEooJFFNoGGoxN` (58, 9192) | 58 | 9,192 | 14.6 | 29.3 |
| `ooBBMxDDDKMoAAJKoNooJEENIFFLooIGGLox` (55, 9712) | 55 | 9,712 | 12.4 | 27.1 |
| `BBBKCCDDoKoLIAAKoLIoJEEMFFJooMooxoHH` (54, 1845) | 54 | 1,845 | 1.7 | 4.2 |
| `GBBoLoGHIoLMGHIAAMCCCKoMooJKDDEEJFFo` (51, 4780) | 51 | 4,780 | 8.4 | 13.0 |
| `BBIooMGHIoLMGHAALNGCCKoNooJKDDooJEEx` (50, 14385) | 50 | 14,385 | 5.2 | 38.5 |

(Final test run. An earlier run gave cluster times up to 41 ms, and the verification run gave solves up to 16.4 ms and cluster analyses up to 54.2 ms. Moves and cluster sizes were identical in every run, and all six rows match Fogleman's published list exactly [S8].)

Each solution is also replayed move by move to the exit. H

**Generator** (`generate()`):
1. Random placement with Fogleman's "interesting" filters: no other horizontal piece on the exit row, no row full of horizontals, no column full of verticals.
2. Cluster analysis (skip clusters > 20–50k states).
3. Take one of the farthest states.
4. Minimise: drop pieces whose removal leaves the optimal move count unchanged.
5. Keep the best within a time budget.

Best puzzle per run [M] (`test_slide.js` and a scratch experiment; cluster limit 2×10⁴ unless stated):

| Budget | Pieces | Best moves per run |
|---|---|---|
| 200 ms | 11 | 8, 17, 7, 8, 7 |
| 1 s | 11 | 18, 19, 13, 22, 12 and 17, 22, 17, 20, 19, 14 (mean 18.2) |
| 1 s | 13 | 20, 17, 27, 19, 23, 18 (mean 20.7) |
| 3 s | 11 | 16, 19, 23, 24, 20 |
| 10 s | 13 (limit 5×10⁴) | 28, 32, 24, 25 |

The 32-move result, `FFFJJoooICMMAAICEoBBHHEDLooGGDLooKKo`, re-solves to 32 moves.

Live generation is fine for easy and medium (≤ 20 moves). Ship an offline-generated list for 30–60-move expert levels. Each level is a 36-character string, so 500 levels ≈ 18 KB. H

**Difficulty:**
- Use the move count. Over 45 human-tested 6×6 puzzles it correlated with solving time at Pearson 0.77 / Spearman 0.90, and the random-walk model added nothing [S32].
- Secondary signals: cluster size and "bottleneck" structure. Fogleman suggests bottlenecks "could somehow be used to estimate the difficulty" [S8]. M
- Our code also returns the distance histogram of the cluster, from which you can derive "how many states are dead-end detours".

### 10. Box pushing (warehouse puzzles)

**Background.** Deciding solvability is NP-hard (Dor & Zwick 1999) and PSPACE-complete (Culberson 1997) [S30]. On the standard 90-level XSokoban suite, branching factors reach 136 and solutions 97–674 pushes. The Festival solver (2020) was the first to solve all 90 [S30]. H

**Reverse-play generation (Taylor & Parberry 2011)** [S31]:
1. Build an empty room from randomly rotated or flipped 3×3 templates. Reject:
   - disconnected floor;
   - any 4×3 or 3×4 open floor ("bushy, but not very deep state spaces");
   - floor cells walled on three sides.
2. Place goals by brute force over combinations.
3. Find the state **farthest** from the goal state by searching *in reverse* ("Any state reachable when moving in reverse will be solvable when played normally"). It uses iterative deepening twice instead of a visited set, to save memory.

Distance metric: moves and pushes are poor. **"box lines"** (consecutive pushes of one box in one direction count once) "corresponds fairly well with the difficulty". "Box changes" may be better.

Their runtime plot against room area is fitted by an exponential. On a 2×2-template room (36 cells): 2 boxes 1.9 s (48 moves), 3 boxes 2.7 min (69), 4 boxes 3.4 h (100), 5 boxes 26 h (109). They found 2-box levels quick to make but "very easy", and levels with 4 or more boxes "can be very interesting, and difficult" [S31]. H

**Our implementation** (`boxes.js`):
- The state key is the sorted box cells plus the *canonical* player cell (smallest cell the player can reach).
- **Dead squares:** pull a box from every goal. A box cell can be pulled to c+d only if c+d and c+2d are floor. Every floor cell never reached is dead: a box there can never be solved.
- **Reverse BFS** of pulls from all "boxes on goals, player in any region" states. The last non-empty layer is the set of hardest starts, and its depth is the minimum number of pushes.
- **Forward push-optimal BFS** (with dead-square pruning) returned exactly the reverse depth on all 18 generated levels [M].

Speed [M]:

| Boxes | Room | Pushes | Time per 60 candidate rooms |
|---|---|---|---|
| 2 | 7×7 | 10–13 | 28–80 ms |
| 3 | 8×8 | 16–20 | 0.44–0.94 s |
| 4 | 8×8 | 21–28 | 2.3–4.4 s |

(Ranges cover three full test runs; the verification run was the slowest. Push counts were identical in every run.)

H

**For @puzzle:**
- ≤ 3 boxes live in a Worker; 4+ precomputed.
- Show the dead-square overlay as an optional assist.
- Undo is mandatory. Deadlocks are the core frustration, and Wikipedia's summary is that a careless move makes a level unsolvable "unless the player undoes enough steps" [S30].

### 11. Light-toggle grids (GF(2))

**Algebra:** pressing is commutative and self-inverse, so a solution is a set of cells pressed at most once [S19]. The press matrix A works over GF(2):
- A board b is solvable iff b ⟂ every left-kernel vector.
- Solutions = x₀ + ker A.
- Minimum presses = the lightest vector in that coset.

`toggle.js` does Gauss–Jordan elimination on 32-bit word rows and walks the 2^k kernel coset in Gray-code order. H

**Facts reproduced exhaustively** [M]:
- Kernel dimension for n×n plus-pattern grids, n = 1..19, matches OEIS A075462 (2^nullity solutions of the all-ones problem: 1,1,1,16,4,1,1,1,256,1,64,…) [S21].
- 5×5: 8,388,608 = 2²³ solvable boards, maximum 15 presses (7,350 boards), full distribution in `test_toggle.js`. Jaap gives "at most 2²³ positions" and "no position that needs more than 15 button presses" [S19]. Anderson & Feil (1998) proved there are exactly four press-solutions per solvable 5×5 board [S20].
- Verification compared our whole 0–15 press distribution with Jaap's lights × presses table [S37]: every column sum matches ours, including 7,350 at 15 presses. One cell of Jaap's printed "Total" row reads 476,104 for 7 presses, but his own column sums to 467,104 (our value), and only 467,104 makes the row total 8,388,608. That cell looks like a transposition typo on his page. H
- 4×4: 4,096 of 65,536 boards solvable (nullity 4).
- 3×3 and 4×5: every board solvable.
- Minimum presses equal BFS distance on all states of 3×3, 4×4, 4×5 and 4×4 X-pattern. H

**Generator:**
- Press each cell with probability ½ and apply A. By Tatham's coset argument this is uniform over solvable boards ("we can simply choose equiprobably from elements of the input space") [S6].
- Grade by minimum presses. For easy boards, press exactly k random cells and keep the board if its minimum is k.
- Variants: X-pattern, knight, or Tatham's "Random" per-cell patterns. Tatham rejects random matrices with two identical rows [S6].
- History: Tiger Electronics' 1995 product. Jaap lists three US patents (5,417,425, 5,573,245 and 5,603,500) and dates them 23 May 1995. Any US patent from the mid-1990s is past its maximum term by now (L, our inference) [S19][S20]. Jaap calls "Lights Out" Tiger's trademarked name. Avoid the name. H

### 12. Performance summary for templates

All measurements [M], Node 22, one core:

| Task | Typical | Guidance |
|---|---|---|
| Pair-path 7×7 unique puzzle + grade | ~1–3 ms | Live, even on phones |
| Pair-path 12×12 | 50–55 ms (worst 134) | Live in a Worker |
| Edge loop 7×7 tier 2 | 110–150 ms | Live in a Worker |
| Traffic-jam solve (≤ 15k-state cluster) | 1.7–16 ms | Live |
| Traffic-jam hard generation | best of 24–32 moves per 10 s | Precompute expert sets |
| 8-puzzle full BFS | 0.7–0.9 s for all 181,440 states | Precompute or per-board BFS |
| 15-puzzle optimal IDA* (MD+LC) | 0.3–24 s | Not live; greedy hints |
| Light toggle 7×7 generate+solve | 0.05–0.09 ms | Live |
| Maze 100×100 (any algorithm except Aldous–Broder) | 0.5–5 ms | Live |
| Box pushing, 3 boxes, 8×8 | ~0.4–0.9 s per 60 rooms | Live in a Worker; 4+ boxes precompute |

(Ranges updated in verification to include a third run on the same kind of machine. Expect ±50% between runs; treat these as orders of magnitude.)

---

## Implications for @puzzle

**Do**

1. **Use one generator contract for every template.** Shape:

   ```
   generate({size, tier, seed}) -> {puzzle, solution, rating}
   validate(puzzle) -> {count (capped at 2), tierNeeded}
   ```

   Both functions live in the page, so a viewer's Claude can change size, theme or rules and re-run `validate` instead of trusting itself. Make the seed the share key: (genre, generator version, size, tier, seed).
2. **Prove uniqueness, don't hope for it.**
   - Path and loop genres: an exact counter (frontier DP or DFS with cap 2) *and* a tiered deductive grader. Ship only puzzles the target tier finishes, and reject those the tier below finishes (Tatham's rule).
   - Transport genres: BFS optimal-move count = par.
3. **Pair paths:**
   - generate strict (non-self-touching) path covers;
   - minimum path length 3;
   - `maxLen` to tune the pair count;
   - check with the exact counter;
   - grade with `grade()`.

   Show numbers or letters *on* the dots as well as colours, for colour-blind players. Use drag input along cells, and 44 px cells. On a 360 px phone this means ≤ 7–8 columns (inference from 44 px targets, L).
4. **Edge loops:** use the face-colouring loop with the 2-transitions rule, plus a random-flip pass, then clue removal under the graded solver. Offer "cross" marks and auto-cross around 0-clues as an assist toggle.
5. **Traffic-jam:**
   - Live-generate easy and medium levels (≤ 1 s in a Worker).
   - Ship a curated hard list as 36-character strings that we generated ourselves, not copied from Fogleman's database (its licence is unclear).
   - Par = optimal moves. Use BFS for hints: the next move on an optimal path.
6. **Sliding tiles:** uniform solvable shuffles with the parity fix. Par from precomputed optimal solves for 4×4. Hint = Tatham-style greedy.
7. **Box pushing:** reverse-pull generation, ≤ 3 boxes live, forward-BFS verification, a dead-square assist, unlimited undo, and par = minimum pushes (show box lines too).
8. **Light toggles:** generate by random presses, so every board is solvable. Par = minimum presses (exact). Offer "show solution", which is cheap and exact.
9. **Mazes:** let the template pick its texture with one parameter (algorithm). Place endpoints at maximum distance. Offer braiding (0–100%) for "multiple routes". Report solution length and decision points as the difficulty.
10. **Run generation in a Worker** from a blob: URL [S35]. A blob: Worker also ran in our artifact-emulator probe [S38]. Precompute anything over ~200 ms on desktop.

**Don't**

- Don't use non-strict random path covers for pair puzzles: 0% were unique in our test.
- Don't ship scrambles made by random moves as "uniform" for tile puzzles.
- Don't optimal-solve 4×4 tile puzzles on load.
- Don't copy AGPL code (Ahle's numberlink) into remixable artifacts. Tatham's MIT code may be ported with the notice kept [S7]. Fogleman's code is MIT [S9].
- Don't reproduce a specific commercial level set (traffic-jam challenge cards, classic warehouse level packs). Generate our own instances.
- Don't use trademarked titles. See TL;DR 14 and the trademark notes collected in [S36].

**Patterns worth extracting into the shared library**

- `rng.js`: seeded PRNG.
- `frontierCount`: plug DP, reusable for loop and pearl uniqueness.
- `propagate + trial` grader skeleton (`pairs.grade`, `loop.solveGraded`).
- `bfsCluster`: generic reversible-state BFS, as in slide.js.
- `reversePull`: as in boxes.js.
- `gf2`: from toggle.js.
- Maze generators plus `metrics`.

---

## Open questions

1. **Human validation of our tiers.** Do `pairs.grade` tiers and `loop.js` trial counts predict solve time and quit rate? This needs telemetry from the `db` capability or a small playtest. Jarušek & Pelánek's random-walk model [S32] is a candidate second metric for transport puzzles.
2. **Pearl loops and bridges in JS.** Neither is implemented yet. Expect Tatham-like costs: Pearl generation is "still pretty slow" in C [S2]. Measure in JS before promising daily live generation.
3. **Frontier DP for loops.** A plug-DP exact counter for edge and pearl loops would replace DFS counting on 10×10+ boards. It is not written yet.
4. **Traffic-jam database rights.** Fogleman's code is MIT [S9], but the page doesn't state a licence for `rush.txt`. Are mechanically enumerated positions protectable? Ask legal. Until then, generate our own.
5. **Phone performance.** All timings are Node on a server core. Measure the Worker-based generators on mid-range Android and iPhone inside the Claude apps; this is also listed as open in the platform report [S35].
6. **Trademark status of the genre names outside Japan.** Slitherlink, Numberlink, Masyu and Hashiwokakero are unverified. A registry search belongs in `research/legal/` [S36].
7. **Net/pipe generator port.** Tatham's `perturb()` is intricate, so its JS port needs its own tests: the solver must confirm uniqueness after every perturbation.

---

## Gaps

_Added in verification: parts of the brief that this report does not yet cover. These are not researched here._

1. **Pearl loops (masyu-style) and island bridges (hashi-style)** have no JS generator, solver, difficulty grader or JS timing. The brief asks for all four "for each" genre; the report gives only Tatham's C recipes.
2. **Pipe-rotation networks (Net-style)** also lack a JS generator, uniqueness solver, difficulty metric and timing.
3. **Row/column-shift and 2×2-rotation tile puzzles** lack a solver and a difficulty metric (for example, optimal moves by BFS on small boards, or a heuristic). Only the shuffle methods are described.
4. **Branching as a difficulty metric** is not measured for any genre. The only branching numbers are Sokoban's (Wikipedia) and Fogleman's unquantified "bottleneck" idea. The brief lists branching next to min moves and deduction depth.
5. **Edge-loop uniqueness beyond 7×7** relies on the deductive grader alone. The exact DFS counter was checked only up to 7×7, and the plug-DP loop counter is not written (Open question 3).
6. **JS performance on phones or inside a Worker** is not measured. All timings are Node on a server core (Open question 5).

---

## Sources

[S1] Simon Tatham's Portable Puzzle Collection, source release 20261129 — `loopy.c` and `loopgen.c` — https://www.chiark.greenend.org.uk/~sgtatham/puzzles/puzzles.tar.gz — Loopy generation, clue removal, difficulty tiers, face-colouring loop generator and its proof sketch — read: full (generation and solver-tier sections)

[S2] Same release — `pearl.c` — Pearl (masyu) loop bias, maximal clues, clue removal, the 5×5 Tricky exception — read: full (generator section)

[S3] Same release — `bridges.c` — island growth generator, 3-stage solver, presets, "too easy/too hard" rejection — read: full (generator and solver driver)

[S4] Same release — `net.c` — spanning-tree generation without cross tiles, uniqueness solver, `perturb()`, 2-wide wrapping impossibility proof, shuffle rules — read: full (generator section)

[S5] Same release — `fifteen.c`, `sixteen.c`, `twiddle.c` — parity-fixed uniform shuffle, greedy hint, row/column shift parity, move-based shuffles — read: full (generator and hint sections)

[S6] Same release — `flip.c` — GF(2) matrix generation, identical-row rejection, uniform solvable start via random presses, minimum-flip solve — read: full (generator and solver)

[S7] Same release — `puzzles.but` (manual) and `LICENCE` — game credits (FreeNet origin of Net; Nikoli credits; Netslide), MIT licence — read: full (relevant chapters)

[S8] Michael Fogleman, "Solving Rush Hour, the Puzzle" (July 2018) — https://www.michaelfogleman.com/rush/ — definitions, enumeration, canonical states, database counts, hardest puzzles, database rows used in our tests — read: full (fetched with curl)

[S9] fogleman/rush `LICENSE.md` — https://raw.githubusercontent.com/fogleman/rush/master/LICENSE.md — MIT licence of the code — read: full

[S10] Jamis Buck, "Maze Generation: Algorithm Recap" (2011) — https://weblog.jamisbuck.org/2011/2/7/maze-generation-algorithm-recap — algorithm textures, labyrinth trick — read: full

[S11] Jamis Buck, "Maze Generation: Wilson's algorithm" (2011) — https://weblog.jamisbuck.org/2011/1/20/maze-generation-wilson-s-algorithm — loop-erased walk procedure — read: full

[S12] Jamis Buck, "Maze Generation: Recursive Backtracking" (2010) — https://weblog.jamisbuck.org/2010/12/27/maze-generation-recursive-backtracking — procedure, braiding/weave suggestions — read: full

[S13] Jamis Buck, "Maze Generation: Prim's Algorithm" (2011) — https://weblog.jamisbuck.org/2011/1/10/maze-generation-prim-s-algorithm — random frontier-cell Prim — read: full

[S14] Walter D. Pullen, "Think Labyrinth: Maze Algorithms" — https://www.astrolog.org/labyrnth/algrithm.htm — algorithm table (dead-end %, uniformity, relative time, solution %), river factor, Prim variants — read: full (creation sections and table)

[S15] David B. Wilson, "Generating Random Spanning Trees More Quickly than the Cover Time", STOC 1996 — https://sites.math.rutgers.edu/~zeilberg/akherim/WilsonSpanningTree.pdf — algorithm and speed claims ("never slower (by more than a factor of two), and is usually much faster") — read: partial (the default extraction was garbled; verification re-read the abstract and section 2 with `pdftotext -raw`)

[S16] Michael Scott McClendon, "The Complexity and Difficulty of a Maze", Bridges 2001 — https://archive.bridgesmathart.org/2001/bridges2001-213.pdf — hallway complexity γ, maze complexity and difficulty δ formulas — read: full

[S17] Wikipedia, "15 puzzle" — https://en.wikipedia.org/wiki/15_puzzle — Johnson & Story parity invariant, solvability classes, NP-hardness of shortest solutions (Ratner & Warmuth), 80/43/31/24-move bounds, 17 positions at 80 — read: full

[S18] Felner, Korf & Hanan, "Additive Pattern Database Heuristics", JAIR 22 (2004) — https://arxiv.org/pdf/1107.0050.pdf — Table 1: nodes/time/memory for Manhattan, linear conflict, 5-5-5/6-6-3/7-8 PDBs; average optimal length 52.552 — read: partial (sections 1–3, and section 4.2 with Table 1, re-read in verification)

[S19] Jaap Scherphuis, "Lights Out" (Jaap's Puzzle Page) — https://www.jaapsch.net/puzzles/lights.htm — quiet patterns, 2²³ positions, max 15 presses, light chasing, Tiger/Hasbro and patents — read: full (classic 5×5 sections)

[S20] Wikipedia, "Lights Out (game)" — https://en.wikipedia.org/wiki/Lights_Out_(game) — Tiger Electronics 1995, Anderson & Feil four-solution result, solvability on general graphs — read: full

[S21] OEIS A075462 — https://oeis.org/A075462 — number of solutions of the all-ones n×n problem — read: full (data lines)

[S22] Matt Zucker, "Flow Free solver" (2016) — https://mzucker.github.io/2016/08/28/flow-solver.html — best-first search, forced moves, dead ends, stranded colours/regions, chokepoints; size/colour ranges — read: full

[S23] Matt Zucker, "Flow Free redux: eating SAT-flavored crow" (2016) — https://mzucker.github.io/2016/09/02/eating-sat-flavored-crow.html — CNF encoding, cycle problem and incremental blocking clauses, timing comparison — read: full

[S24] Thomas Ahle, `numberlink` README, `gen/gen.py`, `LICENSE` — https://github.com/thomasahle/numberlink — generator filters (loops, adjacent pair ends, self-touching), "can't use numberlink for checking if a puzzle is unique", AGPL-3.0 — read: full (README, generator header, licence header)

[S25] Nikoli English rules pages: Slitherlink, Numberlink, Masyu, Hashiwokakero — https://www.nikoli.co.jp/en/puzzles/slitherlink/ (and /numberlink/, /masyu/, /hashiwokakero/) — official rules — read: full

[S26] Wikipedia, "Numberlink" — https://en.wikipedia.org/wiki/Numberlink — Loyd 1897, Dudeney 1917, Nikoli names, app versions (Flow Free), NP-completeness variants (incl. Adcock et al. zig-zag) — read: full

[S27] Wikipedia, "Slitherlink" — https://en.wikipedia.org/wiki/Slitherlink — origin (Nikoli 1989), alternative names, NP-completeness link — read: full

[S28] Wikipedia, "Masyu" — https://en.wikipedia.org/wiki/Masyu — origin, NP-completeness (Friedman) — read: full

[S29] Wikipedia, "Hashiwokakero" — https://en.wikipedia.org/wiki/Hashiwokakero — NP-completeness (Andersson 2009), alternative names — read: full

[S30] Wikipedia, "Sokoban" — https://en.wikipedia.org/wiki/Sokoban — Imabayashi/Thinking Rabbit history; Falcon's rights (2001) and "Sokoban" trademark (2003); NP-hard and PSPACE-complete; XSokoban suite statistics; Festival; generation literature (Murase 1996, Taylor & Parberry 2011, Kartal 2016) — read: full

[S31] Joshua Taylor & Ian Parberry, "Procedural Generation of Sokoban Levels", LARC-2011-01 (2011) — https://ianparberry.com/techreports/LARC-2011-01.pdf — templates, filters, brute-force goals, reverse search for farthest state, box-lines metric, scoring, runtime tables — read: full

[S32] Petr Jarušek & Radek Pelánek, "What Determines Difficulty of Transport Puzzles?", FLAIRS-24 (2011) — https://cdn.aaai.org/ocs/2518/2518-11200-1-PB.pdf — human data (Sokoban, Rush Hour, Replacement), shortest-path vs model correlations, B≈25 — read: full

[S33] Wikipedia, "Rush Hour (puzzle)" — https://en.wikipedia.org/wiki/Rush_Hour_(puzzle) — Yoshigahara, ThinkFun, PSPACE-completeness (Flake & Baum 2002; Tromp & Cilibrasi 2005), 93 steps / 51 moves — read: full

[S34] Wikipedia, "Pipes (puzzle)" — https://en.wikipedia.org/wiki/Pipes_(puzzle) — names (FreeNet, Net, NetWalk), NP-completeness (Král et al. 2004; De Biasi 2012) — read: full

[S35] @puzzle internal, `research/platform/capabilities-and-rules.md` — Web Workers from own files or blob: URLs listed as working; phone performance open questions — read: full (relevant sections)

[S36] @puzzle internal, `research/atlas/logic-math.md` and `research/atlas/spatial-visual-memory.md` — collected trademark notes (Flow Free, Lights Out, Rush Hour ®, Sokoban/Falcon; unverified status of Nikoli genre names) — read: partial (trademark sections)

[S37] Jaap Scherphuis, "Lights Out tables" (Jaap's Puzzle Page) — https://www.jaapsch.net/puzzles/lotable.htm — lights × presses table for classic 5×5 Lights Out (column sums, 7,350 positions at 15 presses, average 9.8998 presses; OEIS A079873/A079874) — read: full (classic table, parsed and summed in verification)

[S38] @puzzle internal, `research/platform/emulator-qa.md` §10.2 — runtime probe in the artifact emulator: "a worker from a blob" worked — read: partial (section 10)

---

## Verification log

_Adversarial fact-check, 2026-12-10. Every companion test was re-run with `timeout` on Node 22.23 and all passed. Primary sources were re-fetched and read independently: Tatham source release 20261129 (tarball), Fogleman's page, papers via pdftotext, and Wikipedia raw wikitext. Scratch scripts are under the session scratchpad and are not part of the repo. No code bugs were found in the companion files. One bug in our own scratch cross-checker, an adjacent-pair pruning error, was found and fixed before its results were used._

| # | Claim | Verdict | Sources / method |
|---|---|---|---|
| 1 | Strict non-self-touching covers (all paths ≥ 3) unique 88% (7×7) / 82% (9×9); non-strict 0% | **Confirmed, range widened**: fresh seeds gave 83–85% / 80–81%, and non-strict 0% every time. Now stated as ≈ 80–88%. The "26% of covers qualify" figure was corrected to 22–26% | Re-ran with `randomPathCover` + `countSolutions`, 2 × 200 covers per row |
| 2 | `countSolutions` agrees with an independent brute force on 1,200 random boards (457 solvable) | **Corrected**: 600 boards × 2 rule variants = 1,200 counts. All agree, 457 non-zero. Extra: an independent pruned brute force agreed on 600 more counts and confirmed 30 generated 6×6–8×8 puzzles are unique | `test_pairs.js` source and output; new scratch checker |
| 3 | `slide.js` returns 60/58/55/54/51/50 moves with clusters 2332/9192/9712/1845/4780/14385 | **Confirmed**, exactly. Also confirmed the 51-move board in '.' notation and the generated 32-move board (cluster 29,616) | `test_slide.js` run; rows matched against [S8] |
| 4 | Fogleman DB: 2,577,412 puzzles, 9,698,093,879 states; hardest 51 / 60 / 58 by walls; most common 11 | **Confirmed** verbatim. Also confirmed: 27,103,652,325 states and 3h10m; 16h50m on 72 cores for about $50; largest cluster 541,934 states at 15 moves; canonical 33% vs < 1% | [S8] read in full |
| 5 | Jarušek & Pelánek: Rush Hour 0.77 / 0.90; Sokoban 0.19 / 0.41 (model 0.39 / 0.61) | **Confirmed** (Table 2). Added: hill-climbing extension 0.56 / 0.73, and Pearson instability caused by one outlier | [S32] full PDF |
| 6 | Felner/Korf/Hanan: MD 401,189,630 nodes / 53 s; LC 40,224,625 / 10 s; average optimal 52.552 | **Confirmed** (Table 1, 1,000 instances, 500 MHz). PDB rows also confirmed: 3,090,405 nodes / 0.540 s / 3,145 KB; 617,555 / 0.163 s / 33,554 KB; 36,710 / 0.028 s / 576,575 KB | [S18] §4.2 |
| 7 | 5×5 plus pattern: 2²³ = 8,388,608 solvable; maximum 15 presses for 7,350 boards | **Confirmed**. The whole 0–15 distribution matches Jaap's table column sums. Jaap's printed Total-row cell "476,104" (7 presses) is a typo for 467,104 | `test_toggle.js`; [S19]; [S37] parsed and summed |
| 8 | Maze dead ends: backtracker 10.0, Wilson 29.4, Aldous–Broder 29.3, Kruskal 30.5, Prim edge 32.3, Prim cell 35.6, binary tree 25.0; Pullen 10/29/29/30/32/36/25 | **Confirmed**. Our run reproduced the same values. Pullen's table: 10, 29, 29, 30, 32 (simplified = random edge), 36 (modified = random frontier cell), 25. Solution % also matches the report | `test_maze.js`; [S14] table and Prim definitions |
| 9 | `net.c` refuses wrapping puzzles of width or height 2 when unique solutions are requested, with an in-code proof | **Confirmed**: `validate_params` has the proof comment and returns "No wrapping puzzle with a width or height of 2 can have a unique solution" when `full && unique && wrapping` | Tatham `net.c` lines ~332–375 |
| 10 | `pearl.c` silently downgrades 5×5 Tricky to Easy ("not generable … spin forever") | **Confirmed** verbatim in `new_clues()`. The downgrade prints no message | Tatham `pearl.c` ~line 1232 |
| 11 | Ahle's numberlink is AGPL-3.0; README says "You can't use numberlink for checking if a puzzle is unique" | **Confirmed**: README "released under the Affero GPL3" plus the quoted sentence. The LICENSE file is AGPL v3. `gen.py` has `has_loops`/`has_pair`/`has_tripple` and the "pseudo-unique" comment | GitHub raw README, LICENSE, gen/gen.py |
| 12 | Taylor & Parberry runtimes and box-lines metric | **Confirmed** in §10: 36-cell room, 2 boxes 1.9 s, 3 boxes 2.7 min, 4 boxes 3.4 h, 5 boxes 26 h; box lines "corresponds fairly well"; reverse play is solvable. **Corrected** in TL;DR 9: "on larger outlines" was wrong | [S31] full PDF |
| 13 | Zucker: SAT ≈ 3× less code, worst case ≈ 0.4 s vs 1.6 s | **Confirmed**. Added that C is faster on most puzzles | [S23] |
| 14 | Nikoli numberlink rules have no fill-all rule | **Confirmed**. Added Wikipedia's "well-designed" convention (unique and fills every cell) | [S25], [S26] |
| 15 | 15-puzzle parity invariant; 80 moves with 17 positions; 8-puzzle 31; shortest solution NP-hard | **Confirmed** | [S17] raw wikitext |
| 16 | "Hardest start is 93 steps / 51 moves" | **Corrected**: two different configurations (93 steps by Collette et al.; 51 moves by Fogleman). PSPACE-completeness and Tromp & Cilibrasi confirmed | [S33] raw wikitext |
| 17 | Wilson: never more than about 2× slower than Aldous–Broder, usually much faster | **Confirmed** from the abstract; confidence raised from M to H | [S15] via `pdftotext -raw` |
| 18 | McClendon example difficulties 3.3, 12.5 and 14.7; formulas; not validated on players | **Confirmed** | [S16] |
| 19 | Nullity matches OEIS A075462 for n = 1..19 | **Confirmed**: A075462 begins 1,1,1,16,4,1,1,1,256,1,64,1,1,16,1,256,4,1,65536 (a(5) = 4, so rank 23) | OEIS text format; `test_toggle.js` |
| 20 | Sokoban: NP-hard and PSPACE-complete; XSokoban branching 0–136 and 97–674 pushes; Festival first to solve all 90; Falcon rights 2001 and "Sokoban" TM 2003 | **Confirmed** (Wikipedia also gives the kanji-name trademark as 1988) | [S30] raw wikitext |
| 21 | Pipes NP-complete (Král et al. 2004; De Biasi 2012); Net credits FreeNet | **Confirmed** | [S34]; Tatham `puzzles.but` |
| 22 | Tatham quotes: Loopy "too easy" rejection and tiers; Bridges "If we can be bothered…", too easy / too hard, presets 7/10/15 with maxb 2, 30%, 10%; Net "only have one orientation", "HEY, YOU DID SOMETHING WRONG!", perturb and regenerate when ambiguity does not fall; flip "equiprobably"; Sixteen and Twiddle quotes; loopgen "exactly 2", "illicit deductions" | **Confirmed** by grep in source release 20261129. LICENCE is MIT | [S1]–[S7] |
| 23 | `slide.js` is a "230-line" solver | **Corrected** to ≈ 210 lines (212) | `wc -l` |
| 24 | Masyu rules | **Corrected**: added that the loop must pass through every circle | [S25] |
| 25 | Timings: 15-puzzle IDA* 0.3–17 s; boxes 4-box 2.5–3.2 s; slide analysis ≤ 41 ms; 8-puzzle BFS 0.7–0.8 s; loop 10×10 21–27 ms | **Corrected** (ranges widened to include the verification run: 0.3–24 s; 2.3–4.4 s; ≤ 55 ms; 0.7–0.9 s; 16–27 ms). Deterministic outputs (moves, pushes, node counts) were identical | Re-ran every `test_*.js` |
| 26 | Web Workers from own files or blob: URLs work | **Confirmed**: verbatim platform-doc quote in [S35]; blob Worker worked in the emulator probe [S38] | Internal reports |
| 27 | Buck: backtracker "fewest dead-ends … long and winding"; Prim "heavy on the cul-de-sacs"; Wilson "converges more rapidly"; labyrinth trick | **Confirmed**. The labyrinth trick comes from Buck's comment reply, now attributed as such, with Pullen added | [S10], [S14] |
| 28 | Lights Out: Tiger 1995; Anderson & Feil four solutions; three US patents | **Confirmed**. Patent wording adjusted: the expiry is our inference | [S19], [S20] |
| 29 | Fogleman code MIT; database licence not stated | **Confirmed**: LICENSE.md is MIT; the page says only "available for download" | [S8], [S9] |

**Unverifiable in this pass**
- Trademark status of "Flow"/"Flow Free", "Pipe Mania"/"Pipe Dream", "Unblock Me", "Infinity Loop", "Gridlock" and the Nikoli genre names outside Japan. No registry search was done; the claims stay M/L.
- Slitherlink NP-completeness: Wikipedia shows it only through a linked paper title and a category; the original (Yato) was not read. It stays M.
- God's numbers for 2×3 (21) and 2×4 (36): our exhaustive BFS only; no external source was checked.
- Phone and in-app Worker performance: not measurable here.
