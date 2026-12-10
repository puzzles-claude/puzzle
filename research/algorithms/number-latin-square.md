# Number & Latin-square puzzles: generators, solvers, uniqueness and difficulty grading

_Scope: sudoku (classic, mini, irregular/jigsaw, killer, thermo, arrow, diagonal), arithmetic-cage Latin squares (generic names calcudoku/mathdoku), kakuro-style cross sums, futoshiki-style inequality squares, skyscrapers, and consecutive-number paths. Covers rules, unique-solution generation, fast solvers, human-technique grading, JS performance on phones, and daily seeded generation. Includes node-tested JS. · Researched 2026-12-10 · Confidence legend: **H** = primary source read in full or our own reproducible measurement · **M** = secondary source, or a primary source read only in part · **L** = inference, or a single weak source_

All the code in this report is in `research/algorithms/number-latin-square/`, together with tests and benchmarks. Run `node test_sudoku.js`, `node test_cages.js` and the other test files there; all six test files exit 0. "Measured" numbers come from Node v22.23.5 on a 2.30 GHz Intel Xeon (4 vCPU) server [S37]. Phones will be slower, and nobody has measured by how much yet (see Open questions).

## TL;DR

- **Build one engine and reuse it for every family.** Store candidates as bitmasks, propagate naked and hidden singles, branch on the minimum-remaining-values (MRV) cell, and add a per-family "constraint hook" for cages, inequalities, skyscraper clues, thermometers, killer sums and kakuro runs. This is how Simon Tatham structures Solo/Keen/Unequal/Towers, which share one `latin.c` core [S1–S5, H]. Our `sudoku.js` does the same in about 400 lines. It checks a 9×9 puzzle for uniqueness in about 0.05 ms [S37, H].
- **Test uniqueness by counting solutions up to 2. Never search without a cap.** Search time on bad inputs is heavy-tailed. Norvig's naive search spent 188.79 s on one multi-solution puzzle [S8, H]. On that same puzzle our cell-only MRV used 658,727 nodes (3.7 s). Also branching on "where can digit d go in unit u" (Knuth's S heuristic [S9]) cut it to 26 nodes [S37, H]. When digging, treat a capped search as "not unique".
- **The generator to copy is Tatham's loop, which is fill → dig → rate.** Fill a random solved grid. Remove clue orbits (180° symmetry by default) in random order. Keep a removal only if a solver limited to the target technique tier still solves the puzzle. A complete solve by sound deductions also proves uniqueness. Accept the result only if its final tier equals the target, otherwise regenerate [S1, S2, S4, H]. Measured: easy 9×9 takes a median 6 ms, medium 42 ms, hard 106 ms (p90 339 ms, max 959 ms) [S37, H].
- **Grade by the human techniques needed, not by clue count.** Clue counts barely differed across our tiers (medians 27–28) [S37, H]. In Pelánek's data the number of givens correlated with human solve time at only r ≈ 0.25–0.27. Sudoku Explainer's "hardest technique" rating reached 0.70–0.86, and combined models reached up to 0.95 [S22, H].
- **Two reference scales are available.** Sudoku Explainer rates a puzzle by its hardest step: hidden single 1.0–1.5, naked single 2.3, pointing 2.6, X-Wing 3.2, XY-Wing 4.2, chains 6.6+ [S20, H]. HoDoKu sums per-step scores (naked single 4, hidden single 14, locked candidates 50, X-Wing 140…) into Easy/Medium/Hard/Unfair/Extreme bands at 800/1000/1600/1800 [S18, S19, H].
- **Small grids have difficulty ceilings, so clamp the target per size.** Tatham clamps 2×2 sudoku to Trivial, Keen 3×3 to Normal and Towers ≤3×3 to Hard [S1, S2, S4, H]. With our technique set, 6×6 sudoku reached "medium" in only 13 of 30 tries and never reached "hard" [S37, H].
- **Arithmetic-cage puzzles are cheap to generate.** Keen's pipeline is: Latin square → dominoes (p = 3/4) → fold singletons in → pick ops with quality filters → check "solvable at this level but not the one below" [S2, H]. Our port makes a unique 6×6 in a median 0.6 ms and a 9×9 in 5 ms. Requiring "no guessing" raises a 9×9 to a median 34 ms [S37, H].
- **Kakuro is the hard case.** Its decision problem is NP-complete [S14, H], and a random fill plus a uniqueness check almost never produces a unique grid. Our naive generator needed about 1,400 digit fills per unique 6×6 board and failed 13 of 20 times [S37, H]. Ship kakuro precomputed or curated, or invest in a constructive generator.
- **Generate number-path puzzles with backbite moves.** These are the 4-neighbour and 8-neighbour consecutive-path puzzles. Backbite is a Markov chain on Hamiltonian paths that satisfies detailed balance [S17, H]. Then remove clues while uniqueness holds. Unique 6×6 puzzles take a median 2 ms and 8×8 about 30–37 ms [S37, H].
- **Phones: pick a budget, then pick a delivery mode.** A main-thread task of 50 ms or more counts as a "long task" [S38, H]. Easy sudoku, cage puzzles and small variants can be generated on demand. For hard tiers, either time-slice with `generateRatedAsync` (same output as the sync version for the same seed) or ship a precomputed table: 365 9×9 puzzles take about 30 KB. Whether `blob:` Web Workers are allowed is unverified: `worker-src` falls back to `child-src`, then `script-src`, then `default-src` [S27, H].
- **Daily puzzles: seed a strong PRNG from a string such as `game:version:YYYY-MM-DD`.** We use sfc32 seeded through xmur3, both public domain/MIT [S26, H]. Stop on attempt or node caps, never on wall-clock budgets.
- **Trademarks: use generic names.** KENKEN (US Reg. 3551731 and 3941027), HIDATO (Reg. 3623342) and NUMBRIX (Reg. 3652773 and 3767787) are all live US registrations [S28–S30, H]. "Sudoku" is a registered trademark of Nikoli in Japan [S31, H]. Tatham's renaming (Solo, Keen, Unequal, Towers) is the model to follow [S7, H].
- **Licences: port ideas from Tatham, not code from the GPL tools.** Tatham's collection is MIT-licensed [S7, H]. HoDoKu is GPL-3, QQWing GPL-2+ and Sudoku Explainer LGPL-2.1 [S18, S21, S25, H]. Their numbers can be cited, but their code should not be pasted into templates.

## Findings

### 1. The families at a glance

| Family (generic name to use) | Rules (short) | Structure | Name / IP flag | Complexity |
|---|---|---|---|---|
| Number place / sudoku: classic 9×9, mini 6×6 (3×2 boxes), 4×4 | Each digit 1..N once per row, column and box [S32] | Latin square + boxes | "Sudoku" is Nikoli's registered TM in Japan; Nikoli warned unaffiliated apps in 2023 [S31, H]. Tatham calls it "Solo" [S7] | Deciding whether another solution exists (ASP) is complete for "Number Place", which implies NP-completeness [S13, H] |
| Irregular ("jigsaw") | Same, but the regions are irregular [S33] | Latin + irregular regions | — | — |
| Diagonal / "X" | Both main diagonals also hold 1..N [S7] | + 2 units | — | — |
| Killer | No digit givens. Cage sums; no repeats inside a cage [S33] | Latin + boxes + cage(sum, distinct) | — | — |
| Thermo | Digits strictly increase from the bulb [S32] | + chains of inequalities | — | — |
| Arrow | The circle digit equals the sum along the arrow; digits may repeat on an arrow [S32] | + sum constraints | — | — |
| Arithmetic cages (calcudoku / mathdoku) | Latin square; each cage combines to the target with + − × ÷. − and ÷ are 2-cell only [S7] | Latin + cage(op, target) | **KENKEN is a registered US TM** [S28, H]. Tatham calls it "Keen" | — |
| Inequality square (futoshiki-style) | Latin square + "<"/">" between neighbours [S7] | Latin + inequalities | Tatham: "Unequal". Attributed to Tamaki Seto, 2001 [S35, M] | — |
| Skyscrapers ("towers") | Latin square; edge clue = number of towers visible from that side [S7] | Latin + line-permutation constraints | Tatham: "Towers" | NP-complete [S15, H] |
| Cross sums (kakuro-style) | 1–9 in white cells; each run sums to its clue with no repeats [S34] | Runs only | "Cross Sums" was Dell's name [S34, M] | NP-complete; ASP-complete [S13, S14, H] |
| Consecutive number path | Fill 1..N so consecutive numbers touch: orthogonally or also diagonally [S35] | Hamiltonian path | **HIDATO and NUMBRIX are registered US TMs** [S29, S30, H] | — |

Grid-count facts. These come from McGuire et al., whose 2012 exhaustive search proved that 17 is the minimum number of clues for 9×9 [S12, H]:

| Size | Distinct solution grids | Minimum clues for a unique puzzle |
|---|---|---|
| 4×4 | 288 | 4 |
| 6×6 | 28,200,960 | 8 |
| 8×8 | 29,136,487,207,403,520 | 14 |
| 9×9 | 6,670,903,752,021,072,936,960 (5,472,730,538 essentially different) | 17 |

Implication: a 4×4 "kids" mode has only 288 solution grids. Daily 4×4 puzzles will repeat their solutions quickly, so vary them through clue patterns instead.

### 2. One engine for all Latin-square families

Tatham's `latin.c` provides a shared candidate "cube", positional elimination, set elimination, forcing chains and recursion. Each game plugs in "user solvers" ordered by difficulty. `latin_solver_top` tries each permitted mode from the easiest, restarts from the easiest after any progress, and finally recurses if allowed [S5, H]. Keen maps simple, set, extreme-set, forcing and recursive reasoning to `(DIFF_EASY, DIFF_HARD, DIFF_EXTREME, DIFF_EXTREME, DIFF_UNREASONABLE)`. Unequal uses `(DIFF_LATIN, DIFF_SET, DIFF_EXTREME, DIFF_EXTREME, DIFF_RECURSIVE)` [S2–S5, H].

Our JS port (`sudoku.js`):

- **Representation:** `cand[cell]` is an `Int32Array` of bitmasks, with digit d mapped to bit d−1. A geometry object lists the units (rows, columns, boxes or irregular regions, optional diagonals), the peers of each cell, and a peer matrix.
- **Propagation:** naked singles eliminate from peers. A unit pass computes `once`/`twice` masks to find hidden singles and detects a missing digit (contradiction). Then the optional `extra(cand)` hook runs, returning −1 for a contradiction, 1 if it changed something, 0 otherwise. Repeat to a fixpoint. This is Norvig's two propagation rules [S8, H] in typed-array form.
- **Branching:** take the MRV cell. If the best cell has more than 2 candidates, also scan for a (unit, digit) pair with fewer possible places and branch on those places. This is the bitmask analogue of Knuth's S heuristic of choosing the exact-cover column with the fewest 1s [S9, H].
- **Hooks shipped, all tested:** arithmetic cages (tuple filter), killer cages and kakuro runs (sum + distinct tuples), inequalities and thermometers (min/max bounds), skyscraper clues (line-permutation filter, the same as Towers' "hard" deduction [S4, H]).

**Bitmasks vs DLX.** Sudoku is an exact-cover problem with 729 rows and 324 columns [S10, H]. We implemented DLX on flat typed arrays (`dlx.js`) and checked it against the bitmask solver on 200 minimal 9×9 puzzles [S37, H]:

| Solver | Uniqueness check per minimal 9×9 |
|---|---|
| Bitmask propagation + MRV | 0.05 ms |
| DLX incl. building the structure | 0.30 ms (≈0.23 ms of that is building it) |

Recommendation: use bitmasks for Latin families, and keep DLX for genuine exact-cover puzzles such as polyomino tilings. For calibration, the fastest native solver (tdoku) takes about 2.7 µs per puzzle on 17-clue sets and 42 µs on SE-11+ sets; Norvig's algorithm ported to C takes 2,476 µs on SE-11+ [S24, H]. Speed is not the bottleneck in the browser. Heavy tails and the rating loop are.

**Heavy tails.** In Norvig's million random puzzles, one took 188.79 s, and that puzzle had multiple solutions. With randomised value order, 3 of 30 runs took about 190 s [S8, H]. On his `hard1`, our cell-only MRV took 658,727 nodes (3.7 s); unit-digit branching took 26 nodes. Across 3,000 fresh Norvig-style random puzzles, both heuristics stayed under 736 nodes. 2,992 of those puzzles had multiple solutions and 7 had none, which matches Norvig's "about 0.2%" unsolvable [S8, S37, H]. `countSolutions` defaults to `maxNodes = 1e5`; digging uses 5e4 and treats `aborted` as "keep the clue".

### 3. Uniqueness

- **Theory:** ASP is complete for Number Place, Cross Sum and Slither Link [S13, H]. Building/skyscraper puzzles are NP-complete [S15, H], and so is Cross Sum [S14, H]. In practice, capped propagation search handles instances of 9×9 and smaller easily.
- **Practice:** `countSolutions(geo, givens, {limit: 2})`. Exactly 1 with `aborted === false` means unique.
- **Logic-solver shortcut:** if a solver that uses only sound deductions fills the whole grid, the solution is unique. Solo therefore removes a clue whenever `solver(...).diff <= maxdiff` [S1, H]. Never use uniqueness-based techniques (UR, BUG) in that acceptance solver. HoDoKu lists them as ordinary Hard-level steps [S19, H], so a HoDoKu-style rater must switch them off when it acts as the generator's gate.
- **Planted clues:** derive variant clues (thermos, arrows, inequalities) from the planted solution, then dig or strip with the same test.

### 4. Generators, family by family

**4.1 Classic sudoku.** Tatham's `gridgen` fills the top row with a shuffled permutation, which "cannot introduce any bias". It then runs a randomised MRV backtracker with random tie-breaks and a step limit of `area*area` [S1, H]. `new_game_desc` then:
1. computes symmetry orbits (none, 2-fold and 4-fold rotations, and reflections);
2. shuffles them and removes each orbit if the solver, capped at the target difficulty, still solves the grid;
3. accepts only if the final difficulty equals the target, otherwise loops ("nasty, but it seems to be unpleasantly hard to generate difficult grids otherwise") [S1, H].

Tatham's TODO also notes that his "Trivial" puzzles feel harder than newspaper "easy" ones [S1, H]. Our `generateRated` measured, on 9×9 [S37, H]:

| Target tier | Median | p90 | Max | Attempts (median / max) |
|---|---|---|---|---|
| 1 easy (singles) | 6.0 ms | 7.5 ms | 33 ms | 1 / 1 |
| 2 medium (+ locked candidates) | 42 ms | 119 ms | 207 ms | 8 / 36 |
| 3 hard (+ pairs/triples) | 106 ms | 339 ms | 959 ms | 17 / 152 |
| 4 expert (+ X-Wing, XY-Wing, Swordfish) | 68 ms | 315 ms | 737 ms | 10 / 104 |
| Uniqueness-only digging | 1.1–1.8 ms | 2.4 ms | 3.1 ms | — |

Timings vary roughly ±50% between runs. For a beginner tier, use `digPuzzle(..., {minClues: 36})`. Minimal easy puzzles had 26–30 clues and a median of 6.8 simultaneously available singles, against about 4.5 for the harder tiers [S37, H].

**4.2 Jigsaw.** Tatham's `divvy.c` grows simply connected k-ominoes, using an 8-neighbour transition count == 2 test, and retries on failure [S6, H]. Our `jigsaw.js` starts from the regular boxes and swaps boundary cells while keeping both regions connected. With a 2,000-node fill cap, 27 of 57 layouts had no fill and were rejected. A unique 9×9 took a median 49–52 ms (max about 120 ms) [S37, H]. Tatham clamps jigsaw sizes 2 and 3 to Trivial [S1, H].

**4.3 Killer.** Solo's killer mode places domino cages, merges singletons, computes sums and solves from an empty grid. It also tries merging cages to make the puzzle harder [S1, H]. In commit 8291b01, `merge_some_cages()` never increments `npairs`, so on our reading it always returns false [S1, M]. Our experiment (cages ≤4, repeated-digit cages rejected) produced 40 unique no-given 9×9 killers from 226 tries, with a median of 3.8 ms and a max of 25 ms [S37, H]. Tatham's killer levels are Trivial, Simple, Intermediate and Advanced [S1, H].

**4.4 Thermo, arrow, diagonal.** For diagonal, add the two diagonal units (`diagonals: true`). For thermo and arrow, plant the constraint from the solved grid, then dig with the hook active. Our tests confirm that the planted solution is accepted, and that a reversed thermometer or a wrong killer sum yields 0 solutions [S37, H]. Rating these variants needs technique steps for sums (combinations, innies/outies). sudokuwiki scores these, e.g. "Killer Innies/Outies 5", "Rule of Parity 50", "Cage/Unit Overlap 60" [S23, H].

**4.5 Arithmetic cages.** Keen's pipeline [S2, H]:
1. `latin_generate`: build the square row by row as a random bipartite matching. No backtracking is needed, and "all possible squares are possible outputs" [S5, H]. Exactly uniform squares need Jacobson–Matthews MCMC, which is not known to mix rapidly [S16, H].
2. Place dominoes with p = 3/4, then fold singletons into blocks smaller than `MAXBLK = 6`.
3. Choose ops with quality filters. For 2-cell cages: avoid sums of 3, 4, 2w−1 and 2w−2, avoid a difference of w−1, and allow division only for small integer quotients. Cages of 3+ cells get + or ×.
4. Accept if the puzzle is solvable at `diff` but not at `diff−1`. 3×3 is clamped to Normal.

Keen's levels are Easy (union over cage layouts), Normal, Hard (digits forced into a line by every layout), Extreme and Unreasonable [S2, S5, H]. Our `cages.js` measured [S37, H]:

| n | Median | Max | Solvable with no guessing |
|---|---|---|---|
| 4 | 0.3 ms | 1.8 ms | 31/40 |
| 5 | 0.4 ms | 1.7 ms | 30/40 |
| 6 | 0.6 ms | 1.6 ms | 15/40 |
| 7 | 0.7 ms | 2.7 ms | 9/15 |
| 8 | 2.6 ms | 6.4 ms | — |
| 9 | 5.3 ms | 16.6 ms | with `requireNoGuess`: 34 ms median, 95 ms max |

**4.6 Inequality squares.** Unequal's `game_assemble` repeatedly adds the clue at the cell with the most remaining possibilities until the capped solver succeeds. `game_strip` then removes redundant clues. It allows `MAXTRIES = 50`, then lowers the difficulty, and never uses recursion while adding clues [S3, H]. Its levels are Trivial, Easy, Tricky, Extreme and Recursive [S3, H]. Our `generateInequality` measured 4×4 0.3 ms, 5×5 0.6 ms, 6×6 1.4 ms and 7×7 10.7 ms (max 73 ms). A 6×6 kept about 11 signs and 3.6 givens [S37, H].

**4.7 Skyscrapers.** Towers derives all edge clues from the Latin square, then removes grid numbers and edge clues (Easy keeps all edge clues). Its "hard" deduction enumerates line permutations, which Tatham says is too slow at size 9 [S4, H]. Ours measured 4×4 0.9 ms, 5×5 1.8 ms and 6×6 10–16 ms [S37, H]. Keep runtime generation at ≤6×6; for larger sizes, precompute.

**4.8 Kakuro-style cross sums.**
- Runs have at least 2 cells, digits 1–9, no repeats in a run [S34, M].
- `sumCombos()` confirms that 30-in-7 has exactly two digit sets. 34 of the 120 (length, sum) pairs have exactly one digit set [S37, H].
- The naive generator needed about 1,400 fills per unique 6×6 board and failed 13 of 20 times. Repair heuristics did worse [S37, H].
- Recommendation: precompute or curate kakuro; don't generate it at runtime [S37, M].

**4.9 Number paths.**
- Solution path: backbite moves [S17, H]. The move satisfies detailed balance; ergodicity has numerical support but no proof, and open boundaries bias the sampling.
- `numberpath.js` starts from a serpentine path, applies 50·cells moves, then removes clues while a capped DFS (distance and parity pruning) still proves uniqueness.
- Measured [S37, H]:

| Board and adjacency | Median time | Remaining clues (median) |
|---|---|---|
| 6×6, 4-neighbour | 1.8 ms | 5 of 36 |
| 8×8, 4-neighbour | 28–37 ms | 9 of 64 |
| 7×7, 8-neighbour | 32 ms | 18 of 49 |

- For easier tiers, set a clue floor.

### 5. Difficulty grading

**5.1 Reference scales.**

| Technique | Sudoku Explainer [S20] | HoDoKu score / level [S19] | Our tier |
|---|---|---|---|
| Hidden single (last cell / box / line) | 1.0 / 1.2 / 1.5 | Full house 4, hidden single 14 / Easy | 1 |
| Naked single | 2.3 | 4 / Easy | 1 |
| Pointing / claiming | 2.6 / 2.8 | 50 / Medium | 2 |
| Naked pair | 3.0 | 60 / Medium | 3 |
| X-Wing | 3.2 | 140 / Hard | 4 |
| Hidden pair | 3.4 | 70 / Medium | 3 |
| Naked triple | 3.6 | 80 / Medium | 3 |
| Swordfish | 3.8 | 150 / Hard | 4 |
| Hidden triple | 4.0 | 100 / Medium | 3 |
| XY-Wing / XYZ-Wing | 4.2 / 4.4 | 160 / 180, Hard | 4 (XY) |
| Unique rectangle | 4.5+ | 100 / Hard | excluded |
| Naked quad / jellyfish / hidden quad | 5.0 / 5.2 / 5.4 | 120 / 160 / 150 | 5 |
| Forcing chains | 6.6 / 7.0 + length | X-chain 260, nice loop 280 / Unfair | 5 |
| Nishio / multiple / dynamic / nested | 7.5 / 8.0 / 8.5 / 8.5+ | forcing chain 500, net 700 / Extreme | 5 |

- **Sudoku Explainer:** ER is the maximum step difficulty while always applying the easiest hint. EP and ED are the first-placement and first-step ratings [S20, H].
- **HoDoKu:** a puzzle's level is at least that of its hardest step, and scores are summed. Level maxima are 800/1000/1600/1800 [S18, S19, H].
- **Tatham:** see §4 for each game's levels [S1–S4, H].
- **sudokuwiki (2025):** each step scores points × F, where F = C/727·20 (C = candidates on the board). Totals are normalised as log5(score)·2 into the bands Kids, Gentle, Moderate, Tough, Diabolical and Extreme. The author filters out easy puzzles with a very hard bottleneck [S23, H].

**5.2 What predicts human difficulty** [S22, H]:

| Metric | r (fed-sudoku.eu) | r (sudoku.org.uk) |
|---|---|---|
| Backtracking nodes | 0.16 | 0.25 |
| Number of givens | 0.25 | 0.27 |
| Dependency (available simple moves) | 0.67 | 0.69 |
| Serate (SE max technique) | 0.70 | 0.86 |
| Serate linear model | 0.78 | 0.86 |
| Combined | 0.84 | 0.95 |

Practical rule: assign the tier by the hardest technique, then sort within the tier by score and availability.

**5.3 Our rater (`makeRater`).** It applies the easiest productive technique and restarts from the easiest after each step. The ladder: singles → generalised locked candidates → naked/hidden pairs → naked/hidden triples → X-Wing → XY-Wing → Swordfish.
- Soundness: across 300 random minimal puzzles, every elimination and placement matched the unique solution.
- Tier distribution in that sample: easy 173, medium 16, hard 14, expert 23, beyond 74 [S37, H].

**5.4 Size ceilings.** For 6×6, tier 2 fell back in 17 of 30 runs and tier 3 in 30 of 30 [S37, H]. Offer only the tiers the generator reaches for each size, and check this in CI with `exp_tiers.js`.

### 6. Performance in the artifact

- **Budget:** a main-thread task of 50 ms or more is a long task [S38, H].
- **On demand (sync):** easy sudoku, uniqueness-only sudoku, all cage sizes, inequality ≤6×6, skyscraper ≤5×5, number path ≤6×6.
- **Time-sliced:** `generateRatedAsync` yields with `setTimeout(0)` between attempts and matches the sync output for the same seed (tested).
- **Web Worker:** `blob:` support depends on the CSP fallback chain [S27, H]. Treat workers as unavailable until probed (L).
- **Precompute:** an 81-character string per puzzle, so 365 days ≈ 30 KB.
- **Determinism:** never use time budgets to decide output; use attempt and node caps.

### 7. Daily and seeded generation

- **PRNG:** sfc32 seeded by xmur3. Avoid mulberry32 for long streams (it skips about a third of 32-bit values) [S26, H]. No `Math.random()` in the generation path.
- **Seed string:** `${gameId}:${generatorVersion}:${YYYY-MM-DD}` (`dailySeed`). Bump the version whenever generator code changes. Decide between UTC and local dates and state the choice in the UI.
- **Hybrid:** a precomputed table plus the live generator for dates after the table ends.

### 8. Code (tested; files in `research/algorithms/number-latin-square/`)

**Modules:**
- `rng.js`: xmur3, sfc32, `makeRng`, `dailySeed`
- `sudoku.js`: `makeGeometry`, `propagate`, `countSolutions({limit, maxNodes, extra, unitBranching})`, `solvesWithoutGuessing`, `generateSolved`, `symmetryOrbits`, `digPuzzle`, `generatePuzzle`, `makeRater`, `generateRated`, `generateRatedAsync`, `TECH`, `TIER_NAMES`
- `cages.js`: `partitionCages`, `chooseOp`, `cageTuples`, `makeCageConstraint`, `generateCageLatin`, `sumCombos`
- `variants.js`: `combine`, `inequalityConstraint`, `thermoPairs`, `skyscraperConstraint`, `killerConstraint`, `assembleAndStrip`, `generateInequality`, `generateSkyscraper`
- `numberpath.js`: `makeGrid`, `randomHamiltonianPath` (backbite), `countPathSolutions`, `generateNumberPath`
- `dlx.js`: `createDLX`, `sudokuExactCover`
- `jigsaw.js`: `randomRegions`

**Tests:** `test_sudoku.js`, `test_rater_soundness.js`, `test_cages.js`, `test_variants.js`, `test_numberpath.js`, `test_jigsaw.js`.

**Benches and experiments:** `bench_sudoku.js`, `bench_dlx.js`, `exp_heavytail.js`, `exp_tiers.js`, `exp_killer.js`.

The modules can be concatenated into one inline `<script>`; they use top-level `var` and function declarations, and a single-script vm simulation was tested.

```js
const rng = makeRng(dailySeed('number-place-9', 'v1'));
const geo = makeGeometry({ size: 9, boxW: 3, boxH: 3 });
const { puzzle, solution, rating } = await generateRatedAsync(geo, rng, 2);
const cage = generateCageLatin(6, makeRng('cage-6:v1:2026-12-10'), { requireNoGuess: true });
```

## Implications for @puzzle

**Do**
- Build every Latin-family template on `sudoku.js` plus a family hook. Plant variant constraints from the solution, then dig or strip with capped `countSolutions`.
- Use Tatham's accept-only-at-target loop, and clamp the tiers offered per size.
- Back difficulty tiers with techniques: Easy = singles; Medium = + locked candidates; Hard = + pairs/triples; Expert = + X-Wing/XY-Wing/Swordfish. Sort within a tier by score and availability. For beginners, use `minClues` ≈ 36.
- Make hints technique-based. The rater already knows the next easiest step, so the hint can name it.
- Use 180° symmetry by default.
- For daily puzzles: `dailySeed`, deterministic caps, `generateRatedAsync`, and a precomputed fallback for hard tiers and kakuro.
- Keep the generator readable and parameterised (size, tier, symmetry, seed) so remixes are safe.
- Use generic game names, and leave final naming to `legal/`.

**Don't**
- Don't use unbounded searches, wall-clock cutoffs, or `Math.random()`.
- Don't grade by clue count or backtracking effort [S22].
- Don't use uniqueness-based techniques in the acceptance solver.
- Don't copy GPL or LGPL code into templates.
- Don't promise runtime kakuro or minimal number paths at easy tiers.
- Don't recreate the trademarked commercial brands [S28–S31].

## Open questions

1. How fast are phones? Answer this with a `probes/` benchmark artifact.
2. Does the artifact CSP allow `blob:` workers?
3. Can tiers be calibrated against real player solve times (e.g. via `db`, subject to privacy review)?
4. Which constructive generator works for 8×8–12×12 kakuro?
5. What technique ladders fit number paths and sum variants?
6. Is the `npairs` behaviour in Tatham's `merge_some_cages()` a bug?
7. Is "sudoku" usable as a name in each target market? This needs a `legal/` review.

## Sources

- [S1] Tatham, `solo.c` (commit 8291b01, 2026-11-28) — https://git.tartarus.org/simon/puzzles.git — supports solver levels, gridgen, symmetry digging, the acceptance loop, killer, clamps, TODO notes — read: full (relevant functions)
- [S2] Tatham, `keen.c` — same repo — supports the cage pipeline, op filters, levels and clamp — read: full (relevant functions)
- [S3] Tatham/Harvey, `unequal.c` — same repo — supports assemble/strip, MAXTRIES, levels — read: full (relevant functions)
- [S4] Tatham, `towers.c` — same repo — supports clue generation, deductions, size-9 note, clamps — read: full (relevant functions)
- [S5] Tatham, `latin.c`/`latin.h` — same repo — supports the shared solver loop and latin_generate — read: full (relevant functions)
- [S6] Tatham, `divvy.c` — same repo — supports polyomino partition and connectivity — read: header + core
- [S7] Tatham, `puzzles.but` + `LICENCE` — same repo — supports the rules, names and MIT licence — read: full (relevant chapters)
- [S8] Norvig, "Solving Every Sudoku Puzzle" — https://norvig.com/sudoku.html — supports propagation, MRV, timings, the heavy tail, random puzzles — read: full
- [S9] Knuth, "Dancing Links", arXiv cs/0011047 — https://arxiv.org/abs/cs/0011047 — supports DLX and the S heuristic — read: full (relevant sections)
- [S10] Wikipedia, "Exact cover" — https://en.wikipedia.org/wiki/Exact_cover — supports 729×324 — read: partial
- [S11] Wikipedia, "Sudoku solving algorithms" — https://en.wikipedia.org/wiki/Sudoku_solving_algorithms — supports background — read: partial
- [S12] McGuire et al., arXiv 1201.0749 — https://arxiv.org/abs/1201.0749 — supports the 17-clue minimum and grid counts — read: partial
- [S13] Yato & Seta, IEICE E86-A(5) 2003 — https://typeset.io/pdf/complexity-and-completeness-of-finding-another-solution-and-35honna3d2.pdf — supports ASP-completeness — read: partial
- [S14] Seta, thesis 2002 — https://www.cs.umd.edu/~gasarch/COURSES/858/S21/papers/tak.pdf — supports Cross Sum NP-completeness — read: abstract
- [S15] Iwamoto & Matsui, IEICE E99.A 2016 — https://www.jstage.jst.go.jp/article/transfun/E99.A/6/E99.A_1145/_article — supports Building puzzle NP-completeness — read: abstract
- [S16] Aryapoor & Mahmoodian, arXiv 1005.0121 — https://arxiv.org/abs/1005.0121 — supports Jacobson–Matthews mixing — read: partial
- [S17] Oberdorf et al., arXiv cond-mat/0508094 — https://arxiv.org/abs/cond-mat/0508094 — supports backbite — read: partial
- [S18] HoDoKu manual ch.4 — https://hodoku.sourceforge.net/en/docs_cre.php — supports levels and scores — read: full
- [S19] HoDoKu `Options.java` — https://raw.githubusercontent.com/1to9only/HoDoKu/master/src/sudoku/Options.java — supports base scores and level maxima — read: relevant part
- [S20] Sudoku Explainer rating code via SukakuExplainer — https://raw.githubusercontent.com/SudokuMonster/SukakuExplainer/master/diuf/sudoku/solver/ — supports technique ratings and ER/EP/ED — read: relevant methods
- [S21] SukakuExplainer README — https://raw.githubusercontent.com/SudokuMonster/SukakuExplainer/master/README.md — supports LGPL-2.1 and serate — read: full
- [S22] Pelánek, arXiv 1403.7373 — https://arxiv.org/abs/1403.7373 — supports metric correlations — read: partial
- [S23] Stuart, "Grading Puzzles" — https://www.sudokuwiki.org/Grading_Puzzles — supports the 2025 scheme — read: full
- [S24] tdoku README — https://raw.githubusercontent.com/t-dillon/tdoku/master/README.md — supports native benchmarks — read: full
- [S25] QQWing — https://qqwing.com/about.html — supports GPL-2+ and difficulty names — read: full
- [S26] bryc PRNGs.md + LICENSE — https://raw.githubusercontent.com/bryc/code/master/jshash/PRNGs.md — supports sfc32/xmur3/mulberry32 caveat and licence — read: partial
- [S27] MDN CSP worker-src — https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Content-Security-Policy/worker-src — supports the fallback order — read: full
- [S28] USPTO TSDR KENKEN sn 77195266 / 77976074 — https://tsdr.uspto.gov/statusview/sn77195266 — supports live registrations — read: full
- [S29] USPTO TSDR HIDATO sn 76681952 — https://tsdr.uspto.gov/statusview/sn76681952 — supports a live registration — read: full
- [S30] USPTO TSDR NUMBRIX sn 76690127 / 76693347 — https://tsdr.uspto.gov/statusview/sn76693347 — supports live registrations — read: full
- [S31] Automaton 2023-08-30 — https://automaton-media.com/en/news/20230830-21220/ — supports Nikoli's Japanese TM — read: full
- [S32] WPF Sudoku GP 2015 R1 IB — https://gp.worldpuzzle.org/sites/default/files/2015_SudokuRound1_IB_v1.pdf — supports thermo/arrow rules — read: full
- [S33] WPF GP 2015 R8 IB + LMI ISC 2024 IB — https://gp.worldpuzzle.org/sites/default/files/Puzzles/2015/2015_SudokuRound8_IB.pdf, https://logicmastersindia.com/lmitests/ISC2024IB.pdf — supports killer/irregular rules — read: full
- [S34] Wikipedia "Kakuro" — https://en.wikipedia.org/wiki/Kakuro — supports rules and combinations — read: full
- [S35] Wikipedia "Futoshiki", "Hidato" — https://en.wikipedia.org/wiki/Futoshiki — supports origins and rules — read: partial
- [S36] Wikipedia "Sudoku" — https://en.wikipedia.org/wiki/Sudoku — supports the 6×6 mini variant — read: partial
- [S37] Own measurements — `research/algorithms/number-latin-square/*.js` (Node 22.23.5, Xeon 2.30 GHz, 2026-12-10) — supports all [S37] numbers — read: n/a
- [S38] MDN PerformanceLongTaskTiming — https://developer.mozilla.org/en-US/docs/Web/API/PerformanceLongTaskTiming — supports long task ≥50 ms — read: full
