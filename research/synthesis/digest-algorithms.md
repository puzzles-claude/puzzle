# Digest: algorithms research (generators, solvers, uniqueness checkers, difficulty graders)

_Six reports and four code folders in `research/algorithms/` · 2026-12-10 · H/M/L confidence labels are the sources' own · **[inference]** marks reasoning added in this digest; everything else comes from a source report · All self-tests were re-run for this digest (Node, `timeout`-bounded)_

**File keys.** NLS = `number-latin-square.md` + folder `number-latin-square/` · SRL = `shading-region-logic.md` + `shading-region/` · PLC = `path-loop-connection-sliding.md` + `path-loop-connection-sliding/` · STP = `spatial-tile-physics.md` + `spatial-tile-physics/` · WP = `word-puzzles.md` + `word-puzzles.code.js` / `.measure.js` · DED = `deduction-and-ai-native.md` + `deduction-and-ai-native.code.js`. "VL" = the report's verification log.

---

## 1. TL;DR

1. **One pipeline fits every family.** Seed the RNG, plant a solution, derive the clues, prove uniqueness, thin the clues, then reject the puzzle if the tier below can also solve it. Uniqueness is proved by a capped counter (limit 2) or by a deduction-only solver that finishes. The last step is Tatham's two-sided rule. All six reports converge on this (NLS §4.1, SRL §1, PLC §1.1, STP §1, DED §1.3).
2. **The code checks out.** In this session 24 test runs passed. Two were skipped for missing optional dependencies: `test_physics.js` (matter-js/planck) and `sat_crosscheck.js` (logic-solver). Slowest: `test_tiles` 54 s, `test_slide` 23 s, `test_boxes` 19 s.
3. **Ready for a template today [inference]:** the families with tested code, guaranteed uniqueness or validity, and desktop generation in ≤ ~50 ms. That covers sudoku and its Latin cousins, nonograms, no-guess mines, one-star placement, pair paths, loops, toggles, mazes, packing, beams, merge, block-fit, logic grids, the code-breaker and seven word mechanics (§5, readiness table).
4. **Not built (described only):** kakuro, arrow sudoku, Light Up, Tents, Hitori, binary grids, Nurikabe, two-star placement, pearl loops, bridges, pipes, tangram, physics cut/draw (each report's Gaps).
5. **Precompute these, or run them in a Worker:** optimal 15-puzzle (0.3–24 s), expert traffic-jam, 4+ box pushing, 9–10-piece packings, physics validation, daily crossword fills, and hard sudoku on phones (PLC §12; STP §13; WP §2.4; NLS §6).
6. **Grade by the techniques a puzzle needs, not by clue count or search size.** Sudoku givens correlate with solve time at r ≈ 0.25–0.27; the hardest technique reaches 0.70–0.86 (NLS §5.2, H). Minimum moves predicts traffic-jam time (Spearman 0.90) but not box pushing (0.41) (PLC §1.2, H). No tier is calibrated on players.
7. **AI's role is narrow.** Claude proposes, parses or rewords. Code verifies, holds secrets and picks hints. A page makes at most one `sample` call per viewer action (DED TL;DR 3, 9–11).
8. **Word games need two lists:** curated answers (3,170 five-letter words) and ENABLE for accepts (296.7 KB inline). Every letter generator scans against a blocklist and re-rolls (WP TL;DR 1–3, 7).
9. **No source has phone timings.** Everything is Node on a server core. Budget against the 50 ms long-task threshold (NLS §6).
10. **Fix the library seams first:** mulberry32 vs sfc32 defaults, a UTC `dailySeed` default against the local-date rule, and two different `dlx.js` and `jigsaw.js` files (§6).

---

## 2. Hard rules (MUST / NEVER)

| # | Rule | Source |
|---|---|---|
| **Uniqueness and search** |||
| A1 | MUST prove uniqueness with a counter capped at 2 (`\|G\|+1` under symmetry) or a sound deduction-only solver that completes the grid. NEVER count all solutions to test uniqueness. | NLS §3; SRL §1; STP §2 Pitfalls; PLC Impl Do 2 |
| A2 | NEVER run an unbounded search. Node-cap every check, and treat `aborted` as "not unique" (keep the clue or reject the level). | NLS TL;DR 2, §2; STP §2 Pitfalls |
| A3 | NEVER let wall-clock time decide generator output; use attempt and node caps. | NLS §6, §7 |
| A4 | NEVER use `Math.random` in a generator. Seed every RNG with the generator version in the seed (`game:version:YYYY-MM-DD`), and bump the version on any code change. | NLS §7, Don't; STP §1; PLC TL;DR 13 |
| A5 | MUST grade two-sided: the target tier solves the puzzle and the tier below does not. | NLS §4.1; SRL §1; PLC §1.1 |
| A6 | NEVER put uniqueness-based techniques (UR, BUG) in the acceptance solver. | NLS §3 |
| A7 | NEVER grade sudoku by clue count or backtracking effort. Tier by the hardest technique needed. | NLS §5.2, Don't |
| A8 | MUST clamp the tiers offered per size, and check the clamps in CI with `exp_tiers.js`. A 6×6 sudoku never reached "hard". | NLS §5.4 |
| A9 | Count only the visible answer, never helper variables. | SRL §1, §11 |
| A10 | NEVER trust "the generator made it". Re-check the final clue set, and re-check after every user edit. | SRL Don't 1; STP Impl 3 |
| **Family-specific** |||
| B1 | Pair paths: NEVER use non-strict (self-touching) covers; 0% of them were unique. Minimum path length is 3. | PLC §2, Don't |
| B2 | Sliding tiles: shuffle with a uniform permutation plus a parity fix. NEVER call a random-move scramble uniform. NEVER optimal-solve a 4×4 on load. | PLC §8, Don't |
| B3 | Mines: always no-guess, made by solve → perturb → re-solve. NEVER use pure rejection at expert density (10.9% success) or whole-board perturbation by default. | SRL §3, Don't 3 |
| B4 | Random nonograms: keep the 3×3 blur. Without it, 0 of 600 30×30 grids were accepted. | SRL Don't 2 |
| B5 | Star placement: NEVER trust random regions (≤0.7% unique). Repair them. | SRL §4, Don't 4 |
| B6 | Tents: generate only a unique tree–tent matching, but accept any valid matching from players. | SRL §8 |
| B7 | Box pushing: unlimited undo is mandatory. Use at most 3 boxes live. | PLC §10 |
| B8 | Match-3: always ship a reshuffle. Dead boards occur 1.3–66 times per 1,000 moves. | STP §8 |
| B9 | Jigsaw: snap pieces by identity, never by shape or pixels. Images only from a file input or procedural art; NEVER bundle copyrighted images. | STP §6 |
| B10 | Physics: fixed timestep shipped with the level, fresh world per simulation. NEVER use a variable dt or compare state hashes across devices. matter.js static parts ≥30 px thick, or planck with continuous collision. | STP §12, Don'ts |
| **Words** |||
| C1 | Duplicate-letter feedback MUST be two-pass. Filter candidates by re-scoring (`patternCode(g,w) === observed`), never by hand-written colour rules. | WP §2.2, Don't |
| C2 | Every generator that emits letters MUST scan all 8 directions (bent paths for adjacency grids) against the blocklist and re-roll. Filter *lists* by whole word, never by substring. | WP TL;DR 7, §1.3 |
| C3 | NEVER pick answers from the accept list. Merge a remixer's custom answers into the accept set at load. | WP §1.4, Don't |
| C4 | NEVER ship share-alike or non-commercial data (wordfreq, Spread the Wordlist, Wiktionary, OpenSubtitles) inside remixable artifacts. Avoid dwyl and the tournament lexicons. | WP TL;DR 2, Don't |
| **AI (`sample`)** |||
| D1 | Every AI-generated puzzle MUST pass a deterministic verifier before a player sees it. | DED TL;DR 8 |
| D2 | NEVER ask an LLM to write a logic puzzle, to keep a secret, or to check its own puzzle. Secrets live in page JS. | DED §5.1, Don't |
| D3 | Call `sample` only on a viewer action or once at load. NEVER from loops, timers or automatic retries; no page-side timeout; never block first paint. Hide the feature on the documented error codes. | DED §6.1, Don't |
| D4 | NEVER award points, end a game or write shared data on one LLM ruling. LLM output never reaches shared state. | DED §6.3, Don't |
| D5 | Hints come from the solver. Claude may reword a hint, never choose it. | DED §1.6, Impl Do |
| D6 | NEVER present clues in random order. | DED §1.7 |
| **Licences and names** |||
| E1 | Port ideas, not code, from GPL/LGPL/AGPL tools: HoDoKu (GPL-3), QQWing (GPL-2+), Sudoku Explainer (LGPL-2.1), Ahle's numberlink (AGPL-3.0). Tatham's MIT code may be ported if the notice is kept. | NLS TL;DR; PLC Don't; SRL §13 |
| E2 | NEVER reproduce commercial level sets: traffic-jam challenge cards, classic warehouse packs, Fogleman's database (licence unstated). Generate our own. | PLC Impl Do 5, Don't |
| E3 | Generic names only. Flagged: Sudoku, KAKURO (Nikoli JP); KENKEN, HIDATO, NUMBRIX, PICROSS (US); Queens, Tango; Binairo/Takuzu; Mastermind; Rush Hour, Sokoban, Lights Out, Flow; Wordle and "-dle" names. | NLS TL;DR; SRL TL;DR 12; PLC TL;DR 14; WP §4; DED TL;DR 14 |

---

## 3. Key numbers and facts

**Runtime budget.** A main-thread task of 50 ms or more is a "long task" (NLS §6, H). All timings below are Node on one cloud x86 core; phones are slower by an unmeasured factor. Show a spinner after 150 ms (SRL §14).

**How often random instances are unique, and what repair costs**

| Family | Fact | Conf. |
|---|---|---|
| One-star regions | Random maps unique 0.7% (6×6), 0/300 (8×8, 10×10); repair works at 2.3 ms (8×8) | M (measured) |
| Nonogram | Line-solvable: 4×4 census 51,234 of 65,536; 6×6 70.78% (supports Batenburg's 70.76%); 15×15 random 59 of 200. Blurred pictures are line-solvable 63.4% at 15×15 and 12.5% at 30×30 (before the mono filter) | H/M |
| Pair-path covers | Strict covers ≈80–88% unique raw (7×7, 9×9); non-strict 0% | H |
| Packing | Unique without hints: 84% (3 pieces) → 19% (8) → 3% (10 pieces, median 47 rival solutions) | H |
| Mines rejection | No-guess share at 30×16/99: 10.9%. Perturbation produced every board asked for | M |
| Merge (no-spawn) | Solvable 199/200 (4×4, no walls) → 142/200 (6×6, 8 walls) | M |
| Physics drops | 41/150 random levels accepted at 60 Hz; only 10 kept their window at 120 Hz | H |
| Kakuro | Naive generator ≈1,400 fills per unique 6×6, failing 13/20; **unreproducible** | L (downgraded) |

**Payloads**

| Item | Size |
|---|---|
| 365 precomputed 9×9 sudokus | ≈30 KB (NLS §6) |
| 500 traffic-jam levels (36-char strings) | ≈18 KB (PLC §9) |
| ENABLE, all 172,820 words, front-coded gzip+base64 | 296.7 KB; decode ≈30 ms gunzip + 15–18 ms split + 26–54 ms `Set` (WP §1.5, H) |
| ENABLE 5-letter accept list / 3,170 answers | 15.2 KB / 7.0 KB (WP §1.5) |
| Code-breaker 4×6 feedback table | 1,679,616 bytes (DED §2.3) |
| matter.js 0.20.0 / planck 1.5.1 min | 83,476 B (cdnjs) / 297,211 B (jsDelivr only) (STP §12) |

**Human-difficulty predictors**

| Predictor | Correlation with solve time | Conf. |
|---|---|---|
| Sudoku givens | r 0.25 / 0.27 | H (NLS §5.2) |
| Sudoku hardest technique (SE) | 0.70 / 0.86 | H |
| Sudoku combined model | 0.84 / 0.95 | H |
| Traffic-jam minimum moves | Pearson 0.77 / Spearman 0.90 | H (PLC §1.2, §9) |
| Box-pushing minimum moves | Spearman 0.41 (model 0.61; with hill-climbing 0.73) | H |

**Reference scales** (NLS §5.1, H). Sudoku Explainer rates by the hardest step: hidden single 1.0–1.5, naked single 2.3, X-Wing 3.2, chains 6.6+ (original mode; say which mode). HoDoKu sums step scores into bands capped at 800/1000/1600/1800.

**Tier mixes.**
- 4×4 sudoku has only 288 solution grids (NLS §1, H).
- Generated 8×8 star maps: T1 2%, T2 12%, T3 52%, T4 27%, T5 8% (SRL §4, M).
- Unfiltered 5×5 logic grids need tier 3 82% of the time, yet `maxTier ≤ 2` still yields 100/100 (DED §1.5).

**Phone fit at 360 px** (SRL §14, M). These sizes fit: star 8×8 (43 px cells), binary 6×6/8×8, Light Up 7×7, Hitori ≤8×8, Tents 8×8 (38 px) and mines 9×9 (38 px). A nonogram 8×8 gets 36 px cells, below the 44 px target, and needs drag painting; 16×16 mines and 10×10+ nonograms need zoom. Hexes fit about 8 per row (STP §5, L) and pair paths ≤7–8 columns (PLC Impl 3, L).

**LLM reliability** (2023–25 models; DED §5.1):
- Claude 3.5 Sonnet solved 1.0% of X-Large logic grids.
- A plain LLM kept a Hangman secret 2–12% of the time.
- English yes/no judging reached 79.6–84.3% zero-shot, so budget 10–20% disputable rulings.
- At 99% validity per puzzle, a 30-day run has a 26% chance of at least one broken puzzle.

**`sample`** (DED §6.1):
- `quick` answers in "a second or two"; `default` takes 5–60 s to first text.
- The viewer pays and consents on the first call.
- Calls are memory-less; input ≤ 256 KiB.
- Access for public-gallery outsiders is not stated.

---

## 4. Decisions already made, and recommended defaults

**Contract and determinism**
- **Contract:** `generate({size, tier, seed}) → {puzzle, solution, rating}` and `validate(puzzle) → {count ≤ 2, tierNeeded}`, both kept in the page so a remixer's Claude can re-validate. Ship levels as `{seed, generatorVersion, puzzle, solution, grade}` (PLC Impl 1; STP Impl 4).
- **PRNG:** sfc32 + xmur3 from `rng.js` (NLS §7, H).
- **Daily seed:** `${gameId}:${generatorVersion}:${YYYY-MM-DD}` on the viewer's local date; UTC only when `db`/`room` shares results. `dailyPick` prevents repeats (NLS §7; WP §3).
- **Heavy work:** over ~50 ms goes to a `blob:` Worker with a time-sliced fallback (`generateRatedAsync`); over ~200 ms on desktop is precomputed (NLS §6; PLC Impl 10).

**Per family**

| Family | Default (source) |
|---|---|
| Sudoku | Easy = singles; Medium = + locked candidates; Hard = + pairs/triples; Expert = + X-Wing/XY-Wing/Swordfish. 180° symmetry. Beginners: `minClues` ≈ 36. Hints name the rater's next technique (NLS Impl) |
| Cage / inequality / skyscraper | Generate on demand: cages all sizes, inequality ≤6×6, skyscraper ≤5×5 (≤6×6 at 10–16 ms) (NLS §6) |
| Nonogram | Daily: 50% black, one blur, ship `line` grade only, bucket by sweeps. Phones 8×8, or 10×10 with zoom. "Make your own" via `minimalGivens` / `adaptPicture` (SRL Impl 2) |
| Mines | No-guess; first click plus its 8 neighbours safe; ≤20% density default; teach the L2 "wing" rule (SRL Impl 3, §3) |
| Star placement | 8×8 one-star; T1–T3 Easy, T4 Medium, T5 Hard. Two-star 10×10 is a desktop mode (SRL Impl 4) |
| Pair paths | Strict covers; `maxLen` sets pair count; numbers on dots as well as colours; easy = tier 1, medium = tier 2 with few trials (PLC §2, Impl 3) |
| Edge loops | Face-colouring loop + random-flip pass; clue removal under the graded solver; optional auto-cross assist (PLC Impl 4) |
| Transport genres | Par = exact optimum: traffic-jam BFS moves (live ≤20 moves), minimum pushes plus box lines, minimum toggle presses (PLC Impl 5, 7, 8) |
| Mazes | Algorithm as the texture knob (Wilson "fair", backtracker "winding", Prim "bushy"); endpoints at maximum distance (PLC Impl 9) |
| Packing / beams / block-fit | Region painter answering "impossible / unique / N"; beams rotate mode casual, place mode hard; fair dealer, seeded daily deal (STP Impl 2–3, §10–11) |
| Physics | matter.js by default; planck for joints and continuous collision. Judge thresholds: knife-edge < 12 px, too easy > 25%, needle < 0.5% (engineering defaults, L). Win = inside the goal for 30 consecutive steps (STP §12) |
| Logic grid | Generate at load; casual `maxTier ≤ 2`; N ≤ 7; keep a Name attribute; number the houses; clues easiest-first (DED §1) |
| Code-breaker | Min-count feedback; precomputed 4×6 table; "codes left" counter; minimax post-game analysis (DED §2) |
| Word games | Answers = 2of12 ∩ ENABLE − blocklist (3,170 five-letter); accept = ENABLE (8,636 five-letter). Answers ≤10 KB, accept ≤300 KB inline, decoded after first paint. Content in one `PUZZLE_DATA` block. Credits panel for CC BY data (WP Impl) |
| Zipf banding | ≥4.5 easy, 3.5–4.5 medium, 2.5–3.5 hard, <2.5 obscure (WP §1.2; L heuristic) |
| Escape / hunt / mystery | Path-based, with 2–4 chains feeding a meta that needs ⌈0.75n⌉ feeders. In mysteries, an accusation must cite means, motive and opportunity (DED §3.3–3.5) |
| AI calls | `quick` for turns, `default` for one-off generation; `cache:false`; enum/JSON outputs; memoized rulings; ~40 calls per game (DED §5.3, §6) |

**Spatial template order already proposed** (STP Impl 2): polyomino fill, photo jigsaw, mirror beams, merge, block-fit, match-3, physics.

---

## 5. Reusable assets inventory

All modules are dependency-free ES2020 (except physics and SAT) and browser- and Worker-safe. The NLS modules were also tested concatenated into one script (NLS §8). "Unique" = guaranteed by a counter or by deductive acceptance.

**`number-latin-square/`** (run tests from that folder)

| File | Key functions | Status / speed | Unique? | Limits |
|---|---|---|---|---|
| `rng.js` | `xmur3`, `sfc32`, `makeRng` → `{next, int, pick, shuffle}`, `dailySeed` | Matches bryc's code | — | `dailySeed` defaults to `utc = true` (§6) |
| `sudoku.js` | `makeGeometry`, `propagate`, `countSolutions({limit, maxNodes, extra, unitBranching})`, `solvesWithoutGuessing`, `generateSolved`, `symmetryOrbits`, `digPuzzle`, `generatePuzzle`, `makeRater`, `generateRated`, `generateRatedAsync`, `TECH`, `TIER_NAMES` | Tested; rater sound on 300 puzzles. 9×9 uniqueness check 0.05 ms. Medians: easy 6 ms, medium 42 ms, hard 106 ms (max 959), expert 68 ms | Yes | Tiers stop at Swordfish; 6×6 never reaches hard; ±50% run variance |
| `cages.js` | `partitionCages`, `chooseOp`, `evalOp`, `cageTuples`, `makeCageConstraint`, `generateCageLatin`, `sumCombos` | Tested. Medians: 6×6 0.6 ms, 9×9 5.3 ms; 34 ms with `requireNoGuess` | Yes | Grading is "no guess" or Keen levels, not a technique ladder |
| `variants.js` | `combine`, `inequalityConstraint`, `thermoPairs`, `skyscraperConstraint`, `killerConstraint`, `assembleAndStrip`, `generateInequality`, `generateSkyscraper` | Tested. Inequality 6×6 1.4 ms; skyscraper 6×6 10–16 ms | Yes | **No arrow hook.** Killer: hook plus `exp_killer.js` only (40 unique from 226 tries, ≤30 ms), no packaged generator |
| `numberpath.js` | `makeGrid`, `randomHamiltonianPath` (corrected backbite), `countPathSolutions`, `generateNumberPath` | Tested (uniformity assert). 6×6 ≈2 ms; 8×8 32–50 ms | Yes (capped DFS) | Minimal clues by default; set a clue floor for easy |
| `jigsaw.js` | `randomRegions` (irregular sudoku regions) | Tested. Unique 9×9 in 49–52 ms (max ~120) | via sudoku.js | 27/57 layouts rejected |
| `dlx.js` | `createDLX`, `sudokuExactCover` | 0.30–0.37 ms per check | — | Slower than bitmasks for Latin squares |

**`shading-region/`**

| File | Key functions | Status / speed | Unique? | Limits |
|---|---|---|---|---|
| `nonogram.js` | `solveLine`, `propagate`, `lineSolve`, `probeSolve`, `countSolutions` (`maxNodes`), `grade` → `line\|probe\|search\|multiple\|unknown`, `sweepDifficulty`, `generateRandom`, `minimalGivens`, `adaptPicture`, `diffCells`, `encodeId`/`decodeId` | Tested (census, brute force). Line solve 2 µs per 15-cell line; 0.28 ms per accepted 15×15, ≈10 ms per 30×30 | Yes (line-solvable) | No colour nonograms |
| `minesweeper.js` | `makeGeometry`, `counts`, `solve` (L1/L2/L3), `generate` | Tested. 30×16/99 mean 3–4 ms; dense presets 123–167 ms | No-guess verified end to end | Perturbs only non-adjacent cells |
| `starbattle.js` | `countSolutions`, `humanSolve` (T1–T5), `generate`, `growRegions` | Tested. 8×8 2.3 ms; 10×10 77–80 ms (max ~450) | Yes | One star only |
| `sat_crosscheck.js` | SAT encodings for nonogram, one-star, Hitori (lazy cuts) | Agreed 470/470; 60–120× slower | — | Test tool only; skipped here (logic-solver not installed) |
| `verify_report_code.js`, `bench_nonogram.js` | Check the SRL §2.8 block; reproduce numbers | Passed (9 s) | — | — |

**`path-loop-connection-sliding/`**

| File | Key functions | Status / speed | Unique? | Limits |
|---|---|---|---|---|
| `pairs.js` | `randomPathCover`, `countSolutions` (frontier DP), `generate`, `grade` (tiers 1–3), `rate`, `tracePaths` | DP agrees with two brute forces. 7×7 1.3 ms; 12×12 55 ms (worst 134) | Yes | Tiers not validated on humans |
| `loop.js` | `randomLoop`, `cluesOf`, `solveGraded`, `countSolutions` (DFS), `generate` | 7×7 tier 1 3–5 ms; tier 2 110–152 ms; 10×10 tier 1 16–27 ms | Yes; counter checked only ≤7×7 | No plug-DP loop counter |
| `slide.js` | `solve` (BFS), `analyzeCluster`, `generate`, `minimize`, `makeCodec` | Reproduces 6 of Fogleman's rows exactly; solve ≤16 ms | Optimal par | Live best ≈18 moves per 1 s |
| `tiles.js` | `permParity`, `isSolvable`, `randomSolvable`, `makeHeuristic`, `solveIDA` | Parity agrees with BFS; IDA* 0.3–24 s on a 4×4 | — | No greedy hint function in the code |
| `toggle.js` | `pattern`, `analyse`, `solve`, `generate` | 7×7 0.05–0.09 ms; matches OEIS and BFS | Exact minimum presses | — |
| `maze.js` | `backtracker`, `wilson`, `aldousBroder`, `kruskal`, `primCells`, `primEdges`, `growingTree`, `binaryTree`, `braid`, `metrics` | 100×100 in 0.5–5 ms (Aldous–Broder 14 ms) | Perfect by construction | McClendon measure not player-validated |
| `boxes.js` | `solve`, `deadSquares`, `farthestFromGoals`, `generate` | Per 60 rooms: 2 boxes 28–80 ms; 3 boxes 0.44–0.94 s; 4 boxes 2.3–4.4 s | Exact minimum pushes | Push count is a poor difficulty metric |

**`spatial-tile-physics/`**

| File | Key functions | Status / speed | Unique? | Limits |
|---|---|---|---|---|
| `dlx.js` | `createDLX` (secondary columns, givens, limit, `maxNodes`) | Matches brute force | — | Different API from the NLS `dlx.js` |
| `polyomino.js` | `enumerateFree`, `buildPlacements`, `solvePacking`, `countDistinct`, `growBlob`, `makeUniquePacking`, `logicSolve`, `gradePacking` | Reproduces OEIS and the 2/368/1010/2339/65 counts. 6 pieces 4 ms; 10 pieces 81 ms (max 543) | Yes (hint added until unique) | Grader not calibrated on players |
| `hex.js` | Axial/cube math, layouts, `hexReflect`, `enumerateFreePolyhexes`, `solveHexPacking` | Tested | Counter only | No hex unique-puzzle generator |
| `jigsaw.js` | `makeEdges`, `piecePath`, `createAssembly`, `loadUserImage`, `renderPieceCanvases` | 600 outlines in 10–16 ms | n/a | Small corner tangent kink (cosmetic) |
| `match3.js` | `generateNoMatch`, `validMoves`, `reshuffle`, `playMove`, `solveClear` | Board plus move check 5–11 µs | `solveClear` exact | Random clear-the-board puzzles only 0–3% solvable |
| `merge.js` | `move`, `spawn`, `solve` (BFS), `countShortest` | 6×6 with walls 14.8 ms | Optimal par | Generator must drop unsolvable seeds |
| `blockfit.js` | `deal` (fair), `canPlaceAll`, `botTurn`, `playGame` | 2–7 ms per bot game | n/a | — |
| `beam.js` | `trace`, `solve`, `generate` | Rotate mode < 1 ms; place 8×8 6.3 ms (max 31) | Yes (on the mirrors used) | — |
| `physics_sweep.js` | `sweep`, `winningIntervals`, `judge`, `makeMatterSimulator` | 53–81 ms per 191 drops; test skipped here (matter-js not installed) | Window, not uniqueness | Only 1-D drop; same-machine determinism only |
| `snippet_dlx_pentomino.js` | ~50-line DLX plus pentomino packer | Prints 8 / tiling / 4 | — | — |

**Root files**

| File | Key functions | Status |
|---|---|---|
| `word-puzzles.code.js` | `frontDecode`, `gunzipBase64`, `scoreGuess`/`patternCode`/`filterCandidates`, `hardModeViolation`, `bestGuessByEntropy`, `wordsPlayableOn` + `buildTrie` + `findWordsInGrid`, `makeWordSearch`/`findOccurrences`, `buildLadderIndex`/`ladderBFS`, `anagramIndex`/`scramble`, `hivePuzzles`, `derangedKey`, `localDayNumber`/`dailyPick`, `fillCrossword`, `clueRuleViolations`, `validateGroupingPuzzle`/`groupingAmbiguity` | Self-tests pass. Word search fixed in verification. Grid DFS < 0.3 ms; mini fill 27 ms |
| `word-puzzles.measure.js` | Reproduces every WP [M] figure | Needs downloaded corpora; not re-run here |
| `deduction-and-ai-native.code.js` | `generateZebra`, `countSolutions`, `gradePuzzle`, `nextDeduction`, `hintFor`, `clueText`, `feedback`, `knuthTree`, `consistentCodes`, `proposeVerifyRetry` (`maxTries` 1), `verifyThemedWords`, `twentyQTurn`, `generateCaseFile`, `checkAccusation`, `makeAsk`, `HIDE_FEATURE_CODES`, `analyzePuzzleGraph` | Self-tests pass (0.6 s). 5×5 zebra 1.7 ms (unique, irreducible); Knuth tree 206 ms |

**Readiness by family** [inference, from the status above]

| Verdict | Families |
|---|---|
| **Ready: live generation, ≤ ~50 ms desktop** | Sudoku (4×4, 6×6, 9×9 easy, X, jigsaw); cages; inequality ≤6×6; skyscraper ≤5×5; number path ≤6×6; nonogram; mines (classic densities); one-star ≤9×9; pair paths ≤10×10; edge loop tier 1; light toggles; mazes; traffic-jam easy; sliding tiles 3×3/3×4; packing ≤8 pieces; beams; merge puzzle mode; block-fit; match-3 endless; photo jigsaw; word guessing/search/grid/ladder/anagram/cryptogram; logic grid; code-breaker |
| **Ready with a Worker or precompute** | Hard and expert 9×9 sudoku (max ~1 s); 8×8 number path; 10×10 one-star; 12×12 pair paths; edge loop tier 2; 3-box pushing; 9–10-piece packing; 4×4 tiles (par precomputed); expert traffic-jam (offline list); hive and ladder sets (offline); mini crossword fill |
| **Partial: code exists, needs packaging or validation** | Killer (no generator function or sum ladder); thermo (hook only); physics drop (authoring-time validation); hex (no unique generator); clear-the-board match-3; grouping, chains and clues (validators only, need an LLM pipeline); `sample` concepts |
| **Not built** | Kakuro (only `sumCombos`), arrow sudoku, Light Up, Tents, Hitori, binary grids, Nurikabe, Norinori/LITS/Heyawake, two-star placement, pearl, bridges, pipes, row/column shift and twiddle solvers, tangram, physics cut/draw, colour nonograms |

---

## 6. Conflicts and corrections

| Topic | Side A | Side B | Status |
|---|---|---|---|
| Default PRNG | NLS §7: "Avoid mulberry32" (skips about ⅓ of 32-bit values; 32-bit state); `rng.js` is sfc32+xmur3. SRL §14: "Seed every RNG (the sibling `number-latin-square/rng.js`)" | `nonogram.js`, `minesweeper.js` and `starbattle.js` `defaultRng`, WP `dailyPick`, and the DED generators all use mulberry32 | **Open.** `makeRng` has the same `{next, int, shuffle}` shape, so it can be passed in [inference]. Switching changes seeded output, so bump the version |
| Daily date | `rng.js` `dailySeed(..., utc = true)`; NLS §7 "Decide between UTC and local dates" | WP §3 `localDayNumber`: the local date by default, UTC only for shared `db`/`room`. Product digest R8: "MUST compute the daily from the local date" | **Open.** The code default disagrees with the cross-report rule |
| Web Workers | NLS draft: `blob:` Workers "unverified" | Platform docs: Workers from own files or `blob:` work. A blob Worker ran in the emulator (PLC [S38]; `platform/probe-runtime.md` #23) | Corrected in NLS VL 14 |
| `'unsafe-eval'` / WASM | SRL OQ 1 and §11: status "unstated", probe needed | `platform/probe-runtime.md` rows 38–39: `new Function`/`eval` and `WebAssembly.instantiate` allowed (emulator only) | Resolved in the emulator; not yet tested in production or the apps |
| Backbite uniformity | NLS draft: backbite "satisfies detailed balance" | Plain move biased about 2:1 at boundaries; corrected move fixed in code; ergodicity unproved | Corrected (NLS VL 13). Number-path seeds changed |
| Kakuro generator figures | Draft: ≈1,400 fills, 13/20 failures (H) | Script absent | Downgraded to L (NLS VL 9) |
| Arrow sudoku | Draft: thermo and arrow planted "with the hook active" | No arrow hook exists | Corrected (NLS VL 18) |
| Pair-path uniqueness | 88% / 82% unique; 1,200 boards checked | 80–88% across seeds; 600 boards × 2 rules | Corrected (PLC VL 1–2) |
| 15-puzzle IDA* time | 0.3–17 s | 0.3–24 s (this session's `test_tiles`: 54 s) | Corrected (PLC VL 25) |
| Pair-path rules | Nikoli: no fill-every-cell rule | Wikipedia's "well-designed" convention and mobile versions require fill-all | Both kept; the generator supports both rules |
| Nonogram 6×6 base rate | Wensveen 71.97% | Batenburg 70.76%; measured 70.78% ± 0.20 | Measurement supports Batenburg |
| Smaller corrections | Killer has four player levels; Jacobson–Matthews "exactly uniform"; Hitori clamp "no side ≥ 4"; mines perturb "far" cells; Star Battle/Tents "no result" | UI fixes Advanced (`npairs` bug); approximately uniform; `w < 4 \|\| h < 4`; boundary first; NP-complete | Corrected (NLS VL 12, 16, 17; SRL VL 5, 9, 13) |
| Word-search rule | "Every target word exactly once, no blocklisted word anywhere" | Threw on SUN/SUNFLOWER, STAR/RATS, CLASS; now every occurrence must lie inside one placed answer | Code fixed (WP VL) |
| NYT trade dress | DMCA claim: 5×6 grid plus green tiles | Plus yellow tiles and "the keyboard directly beneath the grid" | Corrected (WP VL 9) |
| `sample` retries / timeout | `proposeVerifyRetry` defaulted to 3 calls; `makeAsk` had a 45 s timer | `maxTries` 1, one call per click; no page timeout | Code fixed (DED VL 9, 22) |
| Judge accuracy | ≈88%, "about 10% disputable" | That figure is for Chinese data; English 79.6–84.3%, budget 10–20% | Corrected (DED VL 14) |
| Beam complexity | "Theory agrees beam routing can be easy" | Deflektor's L result needs 16-direction mirrors; it does not transfer to two-state mirrors | Corrected (STP VL 9) |
| Library collisions [inference] | NLS `dlx.js` (`createDLX`, `sudokuExactCover`) and `jigsaw.js` (sudoku regions) | STP `dlx.js` (secondary columns, `maxNodes`) and `jigsaw.js` (picture pieces) | Rename or merge before building one library |

---

## 7. Open questions and gaps that matter

1. **Phone speed.** No source has phone or in-app Worker timings; the emulator probes ran on desktop Chromium. This decides size presets and the live-vs-precompute split (NLS OQ 1; SRL OQ 2; PLC OQ 5; STP OQ 3; WP OQ 3).
2. **Human calibration.** No tier in any family has been validated against player solve times (NLS OQ 3; SRL OQ 5; PLC OQ 1; STP OQ 1; DED OQ 1).
3. **Ladders for Latin variants.** Only classic, jigsaw and diagonal sudoku have technique ladders. The other Latin families grade by "no guessing" or Tatham levels (NLS Gaps).
4. **Unbuilt generators.**
   - Kakuro: is a constructive generator possible at 8×8–12×12 (NLS OQ 4)?
   - The arrow hook.
   - Tatham ports for Light Up, Tents, Hitori, binary grids and Nurikabe (SRL OQ 6).
   - Pearl, bridges and pipes, plus a plug-DP loop counter for 10×10+ (PLC OQ 2–3, 7).
   - Two-star placement.
   - Hard clear-the-board match-3 levels (STP OQ 5).
5. **`sample`.** Can gallery outsiders call it? What are the real latency and `rate_limited` rates? How accurate are today's models as judges (DED OQ 2–4; WP OQ 6)?
6. **Physics determinism** across V8, SpiderMonkey and JSC is unmeasured. It gates client-verified daily physics (STP OQ 2).
7. **Licences.** Is a wordfreq-selected answer list share-alike (WP OQ 1)? What are the licences of the prevalence and age-of-acquisition norms and of Leipzig (WP OQ 4), and of Fogleman's database (PLC OQ 4)?
8. **Names needing a `legal/` decision.**
   - Sudoku and kakuro (Nikoli JP marks), plus the other Nikoli genre names.
   - Minesweeper.
   - Slitherlink, Numberlink, Masyu and Hashiwokakero outside Japan.
   - 20Q, Akinator, Murdle and Strands.

   (NLS OQ 7; SRL OQ 4; PLC OQ 6; WP OQ 5; DED OQ 7)
9. **Transport compression.** Is artifact HTML served gzipped? If so, the base64-gzip step may be unnecessary (WP OQ 2).
10. **Not re-verified here:** `test_physics.js` and `sat_crosscheck.js` (dependencies missing), `word-puzzles.measure.js` (needs corpora), and the benches.

---

## 8. Where to read more

| Need | Go to |
|---|---|
| Latin engine, heavy tails, per-family generators, rating scales, phone delivery modes | NLS §2, §4.1–4.9, §5, §6–7 |
| Shading engine; nonogram solver (tested block), repair, sweeps; mines; star repair; other genres' Tatham recipes | SRL §1, §2.1–2.8, §3–4, §5–10 |
| SAT in the browser; phone cell sizes | SRL §11, §14 |
| Plant/prove/grade; pair-path DP; loops, pearl, bridges, pipes | PLC §1, §2, §3–6 |
| Mazes; tiles, traffic jam, boxes, toggles; performance | PLC §7, §8–11, §12 |
| DLX and symmetry; unique packing; hex; jigsaw | STP §2, §3, §5, §6 |
| Match-3, merge, block-fit, beams; physics; clone-risk case law | STP §8–11, §12, §8–10 |
| Word lists, licences, blocklists, embedding | WP §1.1–1.5 |
| Feedback, entropy, grid finder, word search, crossword, other word mechanics | WP §2.1–2.10 |
| Daily rotation, difficulty signals, brands | WP §3–4 |
| Logic grids (skeleton §1.8); code-breaker; hunt and mystery structure | DED §1, §2, §3 |
| LLM evidence, patterns A–F, `sample` budget, concepts, safety | DED §5–6 |
| Every correction | Each report's "Verification log" |
