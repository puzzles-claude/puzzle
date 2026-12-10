# Engines, generators, solvers and proofs

Sources: `research/SYNTHESIS.md` §4 (engines), §6 (prototype briefs); `research/synthesis/digest-algorithms.md` (ALG);
`research/synthesis/gap-1.md` (crossword layout), `gap-2.md` (Lantern Beds kit), `gap-4.md` (size); `core/API.md` §6 (out of core).
All research code is dependency-free ES2020, Node- and Worker-safe, and its self-tests pass (ALG TL;DR 2).

## Contents
1. The pipeline · 2. The six engines and their kits · 3. Readiness by family · 4. Per-family defaults · 5. Determinism and
dailies · 6. Performance · 7. Words · 8. AI (`sample`) · 9. Engine contract in the page · 10. Vendoring a kit

## 1. The pipeline (every family)

seed → plant a solution → derive clues → **prove uniqueness** → thin clues while still unique → **two-sided tier check**.

- Uniqueness: a counter capped at 2 (`|G|+1` under symmetry) or a sound deduction-only solver that completes. Never count
  all solutions. Node-cap every search; `aborted` counts as "not unique" (ALG A1-A2). Count with givens if any (check 17).
- Never let wall-clock time decide output; caps are attempts and nodes (A3).
- Two-sided: tier T solves it, tier T-1 does not, e.g. `traceSolve(…, {maxTier: T-1}).solved === false` (A5; check 18).
- Grade by the hardest technique needed, never by clue count (sudoku givens r ≈ 0.25 vs hardest technique 0.70-0.86, A7).
- Re-check the final clue set and every user edit; never trust "the generator made it" (A10).
- Tatham's rule: a player "can only fail to complete through demonstrable lack of skill". Solver-check the whole pool
  (digest-product R9). Run a contact-sheet audit of 20 random instances: nothing trivial, pre-solved or near-duplicate (R17).

## 2. The six engines (SYNTHESIS §4.2)

| Engine | Covers | Kit code to vendor (paths under `research/`) | Core it leans on |
|---|---|---|---|
| **E1 Grid Logic**: square-cell state grids with regions, clues, cycles (empty → mark → fill) | star placement, number place, picture logic, mines, beams, toggles, cage math | Model kit: `synthesis/gap-2/lantern-kit.js` (`traceSolve`, `hintText`, `nextHint`, `grade`, `countSolutions` with givens, `suggestRepair`/`autoRepair`, `bedColouring`, `parseBeds`/`validateBeds`/`parseGivens`) over `algorithms/shading-region/starbattle.js`. Others: `algorithms/shading-region/nonogram.js`, `minesweeper.js`; `algorithms/number-latin-square/sudoku.js`, `variants.js`, `cages.js` (Tatham notice unresolved), `rng.js`; `algorithms/spatial-tile-physics/beam.js`; `algorithms/path-loop-connection-sliding/toggle.js` | `PZ.input.grid`, pointer drag-paint, `state.history` strokes, theme `region-1..8`/`piece-1..6`, `rng.offThread` |
| **E2 Path & Line**: paths through cells or along edges | number trails, pair paths, mazes, loops | `algorithms/number-latin-square/numberpath.js`; `algorithms/path-loop-connection-sliding/pairs.js`, `maze.js`, `loop.js` (notice unresolved). SVG path overlay above a DOM grid | `input.extendPath`, `input.pointer` with capture, `input.announce` |
| **E3 Move & Slide**: discrete moves with verified par | sliding blocks, box pushing, merge, sort | `algorithms/path-loop-connection-sliding/slide.js` (`makeCodec`), `boxes.js`, `tiles.js`; `algorithms/spatial-tile-physics/merge.js`. Par by BFS/IDA*, off-thread or precomputed; "moves / par" only when proven, else "target" (check 25) | `input.pointer` (axis lock, tap-tap), `state.history`, `rng.offThread`, `feel.pop` |
| **E4 Pieces, Cards & Images** | packing, photo jigsaw, pairs/memory, block fit | `algorithms/spatial-tile-physics/dlx.js`, `polyomino.js`, `jigsaw.js` (picture pieces), `blockfit.js`; `tiles.js` parity. Images only from a local file input, never uploaded or stored | `input.pointer`, `shell` dialogs, piece tokens, `feel.pop`; the solve as a light moment (`PZ.feel.light`: `sweep` the assembled picture, `douse` the seams, `ignite` the frame; API.md §3.6) |
| **E5 Word** | crossword from your words, word search, ladders, ciphers, anagram wheels | `synthesis/gap-1/crossing-layout.js` (GEN `cn:g1`: `layoutCrossword`, `buildCrossword` lanes, `validateLayout`, `friendliness`, `checkEntries`, `normAnswer`); `algorithms/word-puzzles.code.js` (`makeWordSearch`, `fillCrossword`, `clueRuleViolations`, `dailyPick`, `scoreGuess`/`patternCode`); `product/use-cases-workplace-education-gifts.code.js` (`checkWordPack`, `sanitizeGift` **must be fixed first**: drops the layout, turns Café into CAF, keeps 2-letter answers, truncates at 15 silently; `encodeGift`/`decodeGift`) | `input.grid`, `input.announce`, `rng.daily`, `rng.offThread` (builder up to 338 ms at 6× throttle), `shell.copy`, density modes |
| **E6 Case, Campaign & Deck** | logic-grid mysteries, lock trails, hunts, quizzes | `atlas/narrative-meta-progression.verify.js` (DAG campaign, PBKDF2→AES-GCM answer locks: deterrence, not security); `algorithms/deduction-and-ai-native.code.js` (`generateZebra`, `countSolutions`, `gradePuzzle`, `nextDeduction`, `hintFor`, `clueText`, `generateCaseFile`, `checkAccusation`, `knuthTree`) | `shell.dialog`, `state.store` per lock, `rng.code`, `input.grid`, `feel.win` |

Deferred: board/card classics (needs a renderer and BSD chess.js), physics (Lab only).
Library seams to fix when vendoring: `nonogram.js`, `minesweeper.js`, `starbattle.js`, WP `dailyPick` and DED default to
mulberry32 (pass `rng` from `PZ.rng.create` instead and bump GEN); `rng.js dailySeed` defaults to UTC (use local); there
are two different `dlx.js` and two `jigsaw.js` (ALG §6).

## 3. Readiness (ALG §5)

- **Live, ≤ ~50 ms desktop:** sudoku 4×4/6×6/9×9 easy, X, jigsaw; cages; inequality ≤6×6; skyscraper ≤5×5; number path ≤6×6;
  nonogram; mines (classic densities, no-guess); one-star ≤9×9; pair paths ≤10×10; edge loop tier 1; toggles; mazes;
  traffic-jam easy; sliding tiles 3×3/3×4; packing ≤8 pieces; beams; merge puzzle mode; block-fit; match-3 endless;
  photo jigsaw; word guessing/search/grid/ladder/anagram/cipher; logic grid; code-breaker.
- **Worker or precompute:** hard/expert 9×9 sudoku (max ~1 s); 8×8 number path; 10×10 one-star; 12×12 pair paths; loop tier 2;
  3-box pushing; 9-10-piece packing; 4×4 tiles (par precomputed); expert traffic-jam; mini crossword fill; Lantern Beds Tricky/Expert.
- **Not built:** kakuro, arrow sudoku, Light Up, Tents, Hitori, binary grids, Nurikabe, two-star, pearl, bridges, pipes,
  tangram, colour nonograms. Do not promise these without building and proving a generator.

## 4. Per-family defaults (ALG §4)

| Family | Default |
|---|---|
| Number place | Easy singles; Medium + locked candidates; Hard + pairs/triples; Expert + X-Wing/XY-Wing/Swordfish; 180° symmetry; beginners ≈36 givens; hints name the next technique; 6×6 never reaches hard (clamp tiers per size) |
| Picture logic | Daily 50% black with one 3×3 blur (without it 0/600 30×30 accepted); ship line-solvable only; phones 8×8 or 10×10 with zoom |
| Mines | No-guess by solve → perturb → re-solve; first click and neighbours safe; ≤20% density |
| Star placement | 8×8 one-star; T1-T3 Easy, T4 Medium, T5 Hard; random regions are ≤0.7% unique, always repair. Lantern Beds lanes: Relaxed 6×6 T1-T2, Standard 7×7 T3, Tricky 8×8 T4 (offThread), Expert 8×8 T5 (offThread, `maxTries: 2000`, stored pool of 24) (gap-2 TL;DR 11-13) |
| Pair paths | Strict covers only (non-strict 0% unique); min path 3; numbers on dots as well as colours |
| Transport (slide, push, toggle) | Par = proven optimum; unlimited undo mandatory for pushing; ≤3 boxes live |
| Mazes | Algorithm as texture (Wilson fair, backtracker winding, Prim bushy); endpoints at max distance |
| Logic grid | Generate at load; casual `maxTier ≤ 2`; N ≤ 7; keep a Name attribute; clues easiest-first, never random order (D6) |
| Mystery / hunt | Path-based, 2-4 chains feeding a meta needing ⌈0.75n⌉ feeders; an accusation cites means, motive and opportunity |
| Crossword from a list | Capacity is a letter budget, not an entry count: phone lane 11×11 ≤55 letters (29 px cells at 360), zoom 13×13 ≤72, large 15×15 ≤95 opt-in; hard cap 20 entries; `minCrossings` 1; named error *before* search when over budget; "add a word that shares letters" when impossible (gap-1 TL;DR 2-11; gap-3 TL;DR 6) |

## 5. Determinism and dailies

- `PZ.rng.create(seed)` is sfc32 + xmur3 with **15** warm-up draws; research `makeRng` uses 12, so goldens differ
  (only 4 of 19 crossword goldens matched). Regenerate goldens with `PZ.rng.create` (SYNTHESIS §4.1; gap-1 TL;DR 8).
- Seeds always include the generator version: `PZ.rng.seed(APP, GEN, size, kind, arg)`; bump `rules.gen` whenever output
  changes (digest-engineering rule 16). Save the generated description, not only the seed.
- Dailies: `PZ.rng.daily.key()` on the local date, `PZ.rng.daily.seed(APP, GEN, key, ...)`; UTC only when results are
  compared through `db`/`room`. Day numbers from calendar parts via `Date.UTC`, never millisecond division (DST).
  A one-year sweep must show no gaps or repeats and handle 2027 DST dates (Mar 14, Mar 28, Oct 31, Nov 7) (check 20).
  Keep a 150-day runway of stored dailies when generation is not live.

## 6. Performance

- Main-thread tasks <50 ms; generation p95 ≤50 ms desktop or it goes `PZ.rng.offThread(fn, input, {scripts:['pz-core','engine'], timeoutMs})`
  with prefetch and a stored pool fallback (check 19). CDP CPU throttling does **not** slow blob Workers, so judge phone
  proxies on throttled main-thread runs (gap-2 TL;DR 14). Show a spinner only after 150 ms; never a blank board.
- No perpetual rAF loop in a turn-based puzzle; render on demand (digest-engineering rule 20; check 46).

## 7. Words (ALG C1-C4; legal §5.2)

- Answers from a curated list (2of12 ∩ ENABLE − blocklist: 3,170 five-letter words), accepts from ENABLE. Never pick
  answers from the accept list; merge a remixer's custom answers into accepts at load.
- Inline a per-length list (5-letter accepts 15.2 KB), never all of ENABLE (296.7 KB) under the size budget.
- Every letter generator scans all 8 directions (bent paths for adjacency grids) against the blocklist and re-rolls.
- Duplicate-letter feedback is two-pass; filter by re-scoring (`patternCode(g,w) === observed`).
- Allowed data: ENABLE, public-domain 12dicts, SCOWL with notice. Never wordfreq-derived, Spread the Wordlist, dwyl, TWL06, SOWPODS.
- Letter-deduction games must change grid shape (not 5×6), feedback encoding, keyboard layout and name (legal rule 12).

## 8. AI (`sample`) is a T2 extra, never the game

Claude proposes, parses or rewords; code verifies, holds secrets and picks hints. Every AI-made puzzle passes a
deterministic verifier before a player sees it; never ask an LLM to write a logic puzzle or keep a secret; `sample` only
on a viewer action or once at load, never in loops/timers/retries; never let one LLM ruling award points or write shared
data (ALG D1-D6; digest-product R28-R32). Generate at authoring time and verify with a solver instead whenever possible.

## 9. The engine contract in the page

`<script id="engine">` defines a pure `Engine` (no DOM, no `Math.random`, no `Date`) with at least:
`generate(rng, ...)`, `apply(state, action)` (returns new state, the same object for a no-op, `null` for invalid),
`isSolved`, the solver/grader, `hint`, `SPEC` (the CONFIG schema for `PZ.config.check`, core/API.md §3.1) and
`selfTest(config, PZ)` → `[{ref, name, ok, detail}]`. `selfTest` proves every stored puzzle unique and in tier, checks
determinism and goldens, and (for dailies) sweeps a year. `scripts/engine-test.mjs` runs it in node:vm with tripwires.
Generators and solvers live in ENGINE, never in core (core/API.md §6).

The game script adds one QA hook: `PZ.config.qa({ answer: () => [[row, col], ...] })`, the taps that would finish the
current board from its current state, so `assets/qa-steps-win.js` can play to the win as a signed-out visitor (check 4).
It reveals nothing the in-page engine does not already make computable. Games whose moves are not single taps return
whatever their win steps need and adapt the steps file. Never expose a sealed story ending this way.

## 10. Vendoring a kit

1. Copy only the functions you need into ENGINE (keep each kit's MIT header as a `/*! … */` notice; the research code is @puzzle's own, MIT).
2. Make every function take `rng` as a parameter; delete `Math.random` defaults and mulberry32 fallbacks.
3. Rename colliding names (`dlx`, `jigsaw`).
4. Port the kit's own tests into `selfTest` (a small subset that runs in < 1 s), regenerate goldens with `PZ.rng.create`.
5. Never inline GPL/LGPL/AGPL/MPL/EPL code; ideas from HoDoKu, QQWing, Sudoku Explainer or Ahle's numberlink only.
   Tatham ports need his full notice with all 15 contributors; `cages.js` and `loop.js` have unresolved provenance: do not ship them until resolved (check 13).
