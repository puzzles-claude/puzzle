# Gap 2 — Lantern Beds solver kit: step trace, hint sentences, region repair, givens, verified tutorials, lane timings

_Scope: the pieces SYNTHESIS §6.1 (Lantern Beds) assumes but that did not exist: a solver step trace, hint rungs 1–2, an editor repair message for hand-painted boards, a `givens` field, verified tutorial boards, a corrected CONFIG sample, a bed 4-colouring, and measured practice-generation times per lane band · Researched 2026-12-10 · Confidence legend: **H** = reproduced by our own Node/Chromium run in this task (log named), or read in primary source/code; **M** = measured but on a stand-in (CDP throttling, not a phone) or small sample; **L** = inference_

Code (all new, `starbattle.js` untouched — `git diff` on it is empty): `research/synthesis/gap-2/`

| file | what it is | run |
|---|---|---|
| `lantern-kit.js` | the kit: `traceSolve`, `hintText`, `nextHint`, `grade`, `countSolutions` with givens, `suggestRepair`, `autoRepair`, `bedColouring`, `parseBeds`/`validateBeds`/`parseGivens` | library (Node `require`, or after `starbattle.js` in a page) |
| `test-kit.js` → `test-kit.log` | equality with `humanSolve`, step soundness, hint coverage, givens, hint-following player, repair rates, colouring, fault fixtures | `node test-kit.js` (~2 min) |
| `make-tutorials.js` → `make-tutorials.log` | seeded search for the five tutorials | `node make-tutorials.js` |
| `verify-tutorials.js` → `verify-tutorials.log` | proves the shipped tutorial strings + `lintProgression` | `node verify-tutorials.js` |
| `bench-core.js`, `bench-lanes.js` → `bench-lanes.log`, `bench-results.json` | (f) timings: Node + headless Chromium 158 at 1×/4×/6× CDP throttle, 200 sfc32 seeds per lane | `node bench-lanes.js 200` (~10 min) |
| `attempt-outcomes.js` → `attempt-outcomes.log` | what one generator attempt yields, per size | `node attempt-outcomes.js` (~5 min) |

## TL;DR

1. **The gap's diagnosis is correct.** `beds: "aabb/aabb/ccdd/ccdd"` has exactly two solutions (column-of-row `[1,3,0,2]` and `[2,0,3,1]`) and `humanSolve` stops unsolved (`maxTier 5, tierCounts [0,0,0,2,1,4]`). It is structural: a 4×4 board has only **2** no-touch permutations at all, so any 4×4 bed map that both satisfy is ambiguous. **H** (E3)
2. **Corrected sample (= tutorial 1):** `beds: "abbb/aabb/ccdd/ccdd", givens: "..*./*.../...*/...."` — one square moved by `suggestRepair`, unique with and without givens, T1 with givens, two-sided. **H** (E2)
3. **`traceSolve` agrees exactly with `humanSolve`** (solved, contradiction, maxTier, tierCounts, final lanterns) on 500 generated boards (T1..T5 = 27/70/208/160/35), plus 500 unrepaired and 300 random maps. Every one of 10,094 atomic steps on the 500 boards replays soundly and re-checks with an independent checker; every T5 trial is confirmed by a separately written T1+T2 closure. **H** (E1)
4. **Hint rungs 1–2 exist for every technique and variant** (30 variants seen, T1–T5). Longest rung-2 sentence is 114 chars (limit 140), they name beds by letter, and T5 names the trial square and the row/column/bed it empties. The SYNTHESIS example sentence is reproduced word for word. **H** (E1)
5. **`nextHint(player)`** turns a player's board into the next step: wrong marks → `mistake` (route to rung 5 Check); otherwise correct marks become givens and the first traced step is the hint. 200 boards were solved from empty by applying only hints; 500/500 random correct partial boards stay solvable and never get harder. p95 ≤ 1.8 ms at 4× throttle. **H** (E1, E4)
6. **`suggestRepair` fixes every "one-slip" board with one square move** (300/300 at 6×6 and 8×8, both ≥2 and 0 solutions; p95 7.7 ms Node at 8×8, 42.6 ms at 4× for 8×8 T4). The message follows `PZ.config.check`'s phrase style: `CONFIG.puzzles[0].beds has 2 solutions. Fix: move row 1, column 2 from bed a to bed b.` **H** (E1, E4)
7. **But free-hand paintings are rarely one move from unique:** an unrepaired 8×8 has a median of >100 solutions and 0% are fixed by one or two moves; `autoRepair` (keeps one of the painter's own solutions) fixes 79% with a median of 13 changed squares. So the **painter should start from a valid generated garden and reshape it**, not from a blank board. **H** (E1)
8. **Givens are honoured by counting and tracing:** the givens-aware counter equals a brute-force filter on 400 random (beds, lit, dots) cases; touching or doubled givens are rejected. **H** (E1)
9. **Five wordless tutorials, each proved unique (beds alone and with givens), in tier and two-sided:** 4×4 T1 + givens; 5×5 T1 one-square-bed chain with no diagonal reliance; 6×6 T2 opening on a bed inside one column; 6×6 T2 where a bed's last square is decided purely by a diagonal neighbour; 6×6 Relaxed T2 from practice seed 19. `lintProgression` is clean once the next three Relaxed boards are included. **H** (E2)
10. **`bedColouring`** 4-colours 2,000/2,000 maps (n = 4–10); a corner-aware 4-colouring held on 99.8%. With `PZ.theme` `regions: 4`, all six tint pairs measured ΔE_OK ≥ 0.038 (floor 0.03). **H** (E1, E6)
11. **The SYNTHESIS Expert estimate is wrong.** "≈25 ms … about 11 attempts × 2.2 ms" assumed the T5 share of *successful* boards (9%). Per attempt, 87% of 8×8 repairs fail, and only **1.0–1.2%** of attempts give a T5 board: ~100 attempts. With `generate`'s default `maxTries: 200`, **23 of 200 Expert seeds abort (11.5%)**. **H** (E4, E5)
12. **Measured p50 / p95 (ms), 200 seeds:** Node — Relaxed 0.74 / 3.7, Standard 0.89 / 3.3, Tricky 4.9 / 19.2, Expert (maxTries 2000) 25.2 / 98.7. Chromium at 4× CPU throttle — 3.4 / 19.6, 3.9 / 14.9, 21.5 / 91.9, 107.8 / 453.8 (max 860). Node and Chromium build byte-identical boards for every seed (goldens). **H** host, **M** as a phone proxy (E4)
13. **Recommendation:** Relaxed and Standard **live** on the main thread; Tricky **offThread** with one-board prefetch; Expert **offThread with `maxTries: 2000` + prefetch, plus a small stored pool** (24 boards ≈ 1.6 KB) for the first board of a visit and as the abort fallback (check 19's "never a blank board"). Expert misses the desktop p95 ≤ 50 ms bar, so it cannot be live. **M**
14. **CDP CPU throttling does not slow a blob: Worker** (fixed loop: main 42 → 190 → 274 ms at 1×/4×/6×; worker 40.6 ms at every rate). Worker timings under CDP throttling are therefore meaningless for phones; estimate offThread latency from the throttled main-thread numbers (+10–26 ms worker start-up). **H** (E4)

---

## Findings

### 1. What was missing, re-checked

- `humanSolve(n, regions)` returns `{solved, maxTier, tierCounts}`, plus `star` when solved and `contradiction: true` when a unit empties. It has no step record. So SYNTHESIS §6.1 adaptation 2 ("make `humanSolve` record a step trace") was unbuilt [S1] **H**.
- The editor-repair loop exists only inside `generate()`. It moves a square of the *other* solution S′ that the planted solution S leaves empty, so it needs S. It cannot handle a board with 0 solutions, and it has no message [S1] **H**.
- §6.1's content format has only `beds`, but tutorial 1 is "4×4, three lanterns already lit" [S2] **H**.
- The CONFIG sample `aabb/aabb/ccdd/ccdd` fails ★17 and ★18 [S2 §7]. `countSolutions` gives `[1,3,0,2]` and `[2,0,3,1]`. `humanSolve` returns `solved: false, maxTier: 5, tierCounts [0,0,0,2,1,4]` (E3, first line) **H**.
  - Why: the number of no-touch permutations (one per row and column, no two in adjacent rows in adjacent columns) is 2, 14, 90, 646, 5,242, 47,622 and 479,306 for n = 4…10 (our enumeration; these are the terms of OEIS A002464, "Hertzsprung's problem", which could not be fetched from this session [S12]).
  - So **every 4×4 board has at most two solutions, and it is unique only if its beds break one of the two permutations.** The symmetric 2×2-block layout keeps both. **H**

### 2. (a) `traceSolve(n, regions, {givens, maxTier, stopAfter})`

**Design.** `traceSolve` re-runs `humanSolve`'s exact algorithm with recording hooks; `starbattle.js` is not edited. It keeps:
- the same unit indices (rows `0..n-1`, columns `n..2n-1`, beds `2n..3n-1`);
- the same tier order (T1 → T5, restarting at T1 after any progress) and the same scan order inside each tier;
- the same per-pass semantics.

That last point matters for "agree with `tierCounts`". `humanSolve` counts **passes**, and a T2 or T3 pass applies every deduction it finds in one sweep. So the trace emits **atomic steps** tagged with `pass`. Each step is valid on the state left by the step before it, and `tierCounts` is the number of passes per tier.

**Step schema** (every field is filled by the kit):

```js
{ tier: 1..5, technique: 'single' | 'confine' | 'attack' | 'pigeonhole' | 'trial',
  unit,            // unit index; for T5 the unit the trial empties
  cells,           // what the step reasons about (rung 3 "Which" pulses these):
                   //  T1 the square; T2 the unit's free squares; T3 trial square + attacked unit's free squares;
                   //  T4 every free square of the k units; T5 trial square + the emptied unit
  placements, eliminations,           // rung 4 "What" applies exactly these
  target,                             // T2: the row/column/bed the unit is confined to
  units, targets,                     // T4: the k source units and k target units
  trial, touchOnly,                   // T3: the square ruled out; true if it touches every free square of the unit
  trial, emptied, chain,              // T5: trial square, emptied unit, forced T1/T2 steps of the trial
  decidedBy: { line, diag, deduction, given },  // why the unit's closed squares are closed (see §6)
  n, pass, index }
```

**Evidence (E1, `test-kit.log`)** **H**:
- **Equality.** `solved`, `contradiction`, `maxTier`, `tierCounts` and the final lantern set are deep-equal to `humanSolve` on:
  - 500 boards from `generate` (sizes 5–10, sfc32 seeds `lantern:g1:kit-test:gen:<i>`, natural tier mix T1..T5 = 27/70/208/160/35);
  - 500 planted-but-unrepaired maps (11 solved);
  - 300 random partitions (170 contradictions).
- **Soundness, by replay from an empty board.** Every placement is on the unique solution and no elimination is. Each step's stated reason re-checks on the replayed state:
  - T1: the unit had exactly that one free square;
  - T2: the unit's free squares all lie in `target`, and `eliminations` is exactly the rest of `target`;
  - T3: every free square of the unit is seen by the trial square;
  - T4: the k units' free squares lie in exactly the k targets.
  - Each T5 trial is confirmed by a separately written T1+T2 closure.
  - Steps: 3,746 single, 1,707 confine, 4,241 attack, 279 pigeonhole, 121 trial.
- **Cost.** `traceSolve` takes about 2× `humanSolve`'s time (672 vs 326 ms for the 500 boards). A full trace has p95 24.6 ms at 4× throttle on Expert boards (E4).
- **`stopAfter: 1`** returns after the first pass. `nextHint` uses it, so a hint costs ≤ 1.8 ms p95 at 4× (E4).

### 3. (b) `hintText(step, {letters, words})` → `{where, why}`

Templates (bed letters are the painter's own letters, upper-cased; `words` lets a remix rename "bed"/"lantern"). Counts are atomic steps over the 500 generated + 500 unrepaired boards (13,339 steps), from `test-kit.log`:

| technique (variant) | rung 1 Where | rung 2 Why (real output) | n |
|---|---|---|---|
| T1 single (row / column / bed) | Look at row 1. | Row 1 has only one free square left, at column 4, so its lantern goes there. | 2,651 / 353 / 873 |
| T1 single, decided only by a diagonal touch | Look at bed D. | Bed D has one free square left, at row 4, column 3: lanterns can't touch, even at a corner. | 2 |
| T2 bed → column / row | Look at bed F. | Bed F fits only in column 2, so no other square in column 2 can hold a lantern. | 735 / 777 |
| T2 row / column → bed | Look at row 2. | Every free square in row 2 is in bed B, so no square of bed B outside row 2 can hold a lantern. | 306 / 308 |
| T2 row → column, column → row | Look at row 2. | Row 2 fits only in column 8, so no other square in column 8 can hold a lantern. | 23 / 65 |
| T3 attack (line / touch-only) | Look at bed H. | A lantern at row 8, column 6 would rule out every free square of bed H, so that square gets a dot. / … would touch every free square of bed B … | 2,788 / 3,012 |
| T4 pigeonhole k = 2 | Look at beds B and C. | Beds B and C fit only in rows 2 and 3, so those rows can't hold a lantern outside beds B and C. | 417 |
| T4 pigeonhole k = 3 | Look at columns 8, 9 and 10. | Columns 8, 9 and 10 fit only in beds C, G and I, so those beds can't hold a lantern outside columns 8, 9 and 10. | 230 |
| T5 trial (empties a bed / column / row) | Look at row 2, column 8. | If row 2, column 8 held a lantern, the moves it forces would leave bed H with no free square. So it gets a dot. | 250 / 179 / 370 |

- Rung 1 is never longer than 28 characters and rung 2 never longer than 114, against the 140 limit. No sentence contains `undefined` or `NaN`. T4 has a shorter fallback sentence for anything over 140; it never triggered. **H**
- The SYNTHESIS example ("Bed C fits only in column 4, so no other square in column 4 can hold a lantern.") is the T2 bed→column template verbatim. **H**
- The T2 pigeonhole variants also cover rows↔columns, all six source/target pairs that `humanSolve`'s tier 4 tries [S1]. **H**
- Rung 2 for T3/T5 tells the player which square gets a dot. That is the point of rung 2 ("Why") in §6.1's ladder. Rung 1 only names a unit, or for T5 the square to think about. **L** (playtest).

### 4. `nextHint` and wiring the ladder

`nextHint(n, regions, {lit, dots}, solution)`:

1. Any lantern off the solution, or dot on it → `{kind: 'mistake', cells}`. The UI should then offer rung 5 ("2 of your marks conflict…") rather than a hint built on a false premise.
2. If all n lanterns are lit → `{kind: 'solved'}`.
3. Otherwise the player's correct marks become givens, and `traceSolve(…, {stopAfter: 1})` returns `{kind: 'step', step, text: {where, why}}`. Rung 3 pulses `step.cells`; rung 4 applies `step.placements` and `step.eliminations`.

Evidence **H** (E1):
- 200 boards were solved from empty by a "player" who only applies rung-4 hints (3,225 hints). No `stuck` occurred.
- The technique set is monotone in true facts: on all 500 generated boards, random correct partial marks (lanterns and dots) never stopped the solve and never raised `maxTier`. So a hint always exists while the board has no wrong marks.

### 5. (c) `suggestRepair(n, regions, {where, letters, givens, band, depth, auto})` and `autoRepair`

**Algorithm.**
1. Count with a cap of 101.
2. If not (unique, solved by T1–T5, inside `band`), try every legal one-square move. A legal move takes a square into an orthogonally adjacent different bed, and its old bed stays one non-empty connected piece.
3. Score each move: 3 = unique, solvable and in band; 2 = unique and solvable but outside the band; else reject. Pick the first best move in row-major order, so the result is deterministic.
4. `depth: 2` adds a greedy second move.
5. For boards with ≥2 solutions and no 1–2-move fix, `autoRepair` keeps one of the board's own solutions S. Every other solution S′ found (up to 23) offers moves of its lantern squares that S leaves empty; such a move kills S′ (its new bed holds two of S′'s lanterns, its old bed none) and never touches S.
   - Tries alternate a random pick and a greedy pick, with a fixed seed.
   - The fewest-changed-squares result that is unique, solvable and in band wins.
   - It returns the repaired `beds` string, so `check()` can print it for Claude to paste.

**Output** (real, E3): `{ status: 'many', count: 2, moves: [{row: 1, col: 2, from: 'a', to: 'b'}], alternatives: 8, after: {count: 1, tier: 3, solved: true}, phrase: 'has 2 solutions. Fix: move row 1, column 2 from bed a to bed b.', message: 'CONFIG.puzzles[0].beds has 2 solutions. Fix: …', short: '2 solutions: move row 1 col 2 to bed b' }`.
- `phrase` is what a `PZ.config.check` custom rule returns; core prefixes the path [S3 §3.1].
- `short` is the in-page maker's verdict.
- Other statuses:
  - `none`: "has no solution";
  - `guess`: "has 1 solution, but reasoning alone (T1–T5) cannot reach it";
  - `band`: "is graded T4, outside T1–T2".
- If no move works: "No single-square move fixes it; repaint a larger area", or `autoRepair`'s repaired string.

**Success rates** (E1; "failing" = not unique, or not solvable by T1–T5) **H**:

| board source | failing boards | solutions (median) | 1 move fixes | +2nd move | `autoRepair` on the rest (≥2 solutions) | suggestRepair p95 |
|---|---|---|---|---|---|---|
| one-slip 6×6 (unique board + 1 random legal move) | 150 (92 ≥2, 58 zero) | 2 | **100%** | — | — | 2.9 ms |
| one-slip 8×8 | 150 (99 ≥2, 51 zero) | 2 | **100%** | — | — | 7.7 ms |
| unrepaired planted 6×6 (free-hand stand-in) | 196 | 14 | 7.7% | 29.1% total | 137/139, p50 4 squares changed (max 14), p95 10 ms | 0.5 ms |
| unrepaired planted 8×8 | 100 | >100 | 0% | 0% | 79/100, p50 **13** squares changed (max 26), p95 136 ms | 0.7 ms |
| random partitions 6×6 | 143 (87 zero) | 0 | 35.7% | 76.2% total | 16/16 | 0.6 ms |
| random partitions 8×8 | 100 (62 zero) | 0 | 12.0% | 43.0% total | 18/23 | 3.3 ms |

- Times are from the final run; they move by up to ~30% between runs on this VM.
- Every reported fix was re-checked: count = 1, `humanSolve` solves it, and `validateBeds` passes (connected beds, n beds).
- The one-slip 100% is expected. Undoing the slip is always a legal move: the moved square still touches its old bed, and its new bed was connected before it arrived. It is still the case the maker meets most.

**A tested and rejected idea.** Giving `generate()`'s own repair loop the wider move pool cuts 8×8 repair failures from 87% to 72%, but each attempt costs 4–7× more. Expected time per T5 board rose from 33 ms to 59–161 ms (E5). Keep `generate()` as is.

### 6. (d) Givens: format, counting, tracing, and the verified boards

**Format.** Add an optional `givens` field to a puzzle, the same shape as `beds`: `*` lantern, `x` dot, `.` open. Example: `"..*./*.../...*/...."`.
- `parseGivens`/`formatGivens`/`validateGivens` reject a wrong shape, unknown characters, a lantern on a dot, two lanterns in one row/column/bed, and touching lanterns.
- `countSolutions(…, {givens})` forces given rows and bans dotted squares. It equals a brute-force filter of all solutions on 400 random cases.
- `traceSolve(…, {givens})` applies dots, then lanterns (each must still be open, else `invalidGivens`), then solves. Grade with givens = `traceSolve` with givens. (`humanSolve` cannot take givens; the two are proved equal without them.) **H** (E1)

**"Uses the diagonal clause".** For every step, `decidedBy` classifies each closed square of the step's unit:
- `line`: some lit lantern already shares a row, column or bed with it, other than the step's own unit;
- `diag`: only a diagonal touch explains it;
- `deduction` or `given`.

This lets a tutorial be checked for whether it needs "not even diagonally". Diagonal reliance turned out to be nearly universal: only 2 of 6,000 seeded 5×5 T1 boards, and 8 of 5,977 6×6 T1 boards, avoid it (scratch measurement, same kit) **M**. So tutorial 2 needed a 200k-seed search (seed 10047).

**Verified boards (E2 `verify-tutorials.log`; search in E3)** **H**:

| # | id | size | beds | givens | solutions beds / +givens | grade [T1..T5 passes] | two-sided | concepts (from trace) | rung-2 hint at the teaching step |
|---|---|---|---|---|---|---|---|---|---|
| 1 | first-light | 4×4 | `abbb/aabb/ccdd/ccdd` | `..*./*.../...*/....` | 1 / 1 | T1 [1,0,0,0,0] | yes | goal | Row 4 has only one free square left, at column 2, so its lantern goes there. |
| 2 | lone-bed | 5×5 | `aaaaa/aabbb/acccc/ccccd/ccedd` | — | 1 / 1 | T1 [5,0,0,0,0] | yes | goal, one-square bed | Bed E has only one free square left, at row 5, column 3, so its lantern goes there. |
| 3 | long-bed | 6×6 | `baadcc/badddc/dddddc/eeedff/eeffff/efffff` | — | 1 / 1 | T2 [6,2,0,0,0] | yes | goal, confinement | Bed B fits only in column 1, so no other square in column 1 can hold a lantern. |
| 4 | corner-light | 6×6 | `aaaaaa/bbaaaa/eecdda/eeefda/eeefdd/eeffdd` | — | 1 / 1 | T2 [6,1,0,0,0] | yes | goal, one-square bed, confinement, diagonal | Bed B has one free square left, at row 2, column 1: lanterns can't touch, even at a corner. |
| 5 | first-garden | 6×6 | `aaaccc/aaecbb/aaecff/deecff/eeeeef/eeeeff` | — | 1 / 1 | T2 [6,2,0,0,0] | yes | goal, one-square bed, confinement, diagonal | Bed D has only one free square left, at row 4, column 1, so its lantern goes there. |

How each board teaches its idea:
- **1.** The repaired CONFIG sample. Three lanterns are lit, and the only open square is row 4, column 2. Under the halo that square is the one unlit spot.
- **2.** Bed e is one square, at row 5, column 3. Lighting it leaves bed d, then bed b, then bed c with one square each, and the last lantern completes row 1 (bed a). No step needs the diagonal clause, so it does not leak tutorial 4's idea.
- **3.** Bed b is a vertical bar in column 1. The first deduction clears the rest of column 1. Then row 6's free squares all lie in bed f, and single squares follow. No one-square bed, and no diagonal reliance.
- **4.** Bed c is one square (row 3, column 3; tutorial 2's idea comes back). Its lantern closes the diagonal square (row 2, column 2) of two-square bed b, and nothing else closes it. So bed b's lantern must go at row 2, column 1. This is step 2 of the trace, a "pure diagonal" single.
- **5.** The board for practice seed `lantern:g1:practice:19:relaxed`. `generate(6, PZ.rng.create(…), {minTier:1, maxTier:2})` rebuilds it byte-for-byte (golden asserted).

More checks:
- Seeds for 2–4: `lantern:g1:tutorial:<k>:<i>` with i = 10047, 2258 and 518.
- **Tints** (`bedColouring` with corner-aware colouring held on all five): 0123, 12031, 122031, 230312, 210013.
- **`lintProgression`** [S6], with `uses` measured from each trace, not declared, and prerequisites goal → one-square bed → confinement and goal → diagonal:
  - five tutorials alone: 1 issue, "'diagonal' (from corner-light) is reused in only 1 later level(s)". With five levels, a concept first used in level 4 can only be reused once, so this is structural;
  - five tutorials + the next three Relaxed practice boards (seeds 20–22, stand-ins for the daily): **clean**.
- The "uses" read off the trace follow the solver's scan order (rows before beds). A human may well see a bed single where the solver logs a row single. **L**

### 7. (e) `bedColouring(n, regions, {corners})` → `{colour: Int8Array, corners}`

- The bed adjacency graph uses edge contacts; with `corners: true`, corner contacts too.
- Colouring is DSatur order plus backtracking with 4 colours, taking the least-used colour first for balanced tints.
- A grid partition into connected beds is a plane map, so edge-adjacency 4-colouring always exists (four-colour theorem); backtracking over ≤10 nodes is instant.
- Results (E1) **H**:
  - 2,000/2,000 random maps (n = 4–10) were valid;
  - corner-aware 4-colouring succeeded on 1,995/2,000 (99.8%); the other five fell back to edges only (`corners: false` is reported).
- Theme fit (E6) **H**:
  - `PZ.theme.palette({seed, regions: 4})` for seeds "lantern", "garden" and "night", light and dark: all **six** pairs of `region-1..4` have ΔE_OK 0.038–0.103, above the 0.03 floor.
  - But `theme.audit` only compares `region-N` with `region-N+1` [S5]. A graph colouring can put tints 1 and 3, or 1 and 4, side by side, so the all-pairs result is the one that matters.

### 8. (f) Practice-generation time per lane band

**Setup.**
- Seeds `PZ.rng.seed('lantern', 1, 'practice', i, lane)` (sfc32 via `core/src/rng.js` [S4]), i = 1…200 per lane.
- `starbattle.generate(n, rng, {minTier, maxTier, maxTries})`.
- Node v22.23.5: a fresh process per lane. Headless Chromium 158.0.8127.88 (Playwright): a fresh context and page per lane, scripts inlined, `Emulation.setCPUThrottlingRate` rate 1, 4 and 6 [S11].
- Host: Intel Xeon @ 2.30 GHz, 4 cores (VM).
- 4× is Lighthouse's default mobile CPU multiplier, applied live over CDP in its devtools mode, and it is relative to the host [S10]. Our engineering report used 6× as a phone stand-in [S8], so both are shown.
- The "gen" times include seeds that abort.

| runtime | lane band (maxTries) | gen p50 | gen p95 | gen max | first call (cold) | attempts p50 / p95 | seeds >50 ms | aborts /200 | painter verdict p95 | full trace p95 | next hint p95 | one-slip repair p95 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Node | Relaxed 6×6 T1–T2 (200) | 0.74 | 3.74 | 10.6 | 8.3 | 6 / 30 | 0 | 0 | 0.12 | 0.23 | 0.13 | 0.93 |
| Node | Standard 7×7 T3 (200) | 0.89 | 3.29 | 11.4 | 4.9 | 5 / 18 | 0 | 0 | 0.33 | 0.38 | 0.21 | 2.6 |
| Node | Tricky 8×8 T4 (200) | 4.91 | 19.2 | 45.2 | 12.6 | 13 / 58 | 0 | 0 | 1.0 | 1.1 | 0.37 | 7.1 |
| Node | Expert 8×8 T5 (200) | 25.1 | 70.0 | 91.9 | 91.9 | 60 / 174 | 42 | **23** | 5.8 | 5.8 | 0.38 | 31.2 |
| Node | Expert 8×8 T5 (2000) | 25.2 | **98.7** | 189.7 | 107.9 | 71 / 287 | 43 | 0 | 5.0 | 5.4 | 0.34 | 32.9 |
| Chromium 1× | Relaxed | 0.8 | 4.0 | 9.5 | 8.9 | 6 / 30 | 0 | 0 | 0.2 | 0.3 | 0.2 | 1.4 |
| Chromium 1× | Standard | 0.9 | 4.3 | 6.9 | 5.4 | 5 / 18 | 0 | 0 | 0.3 | 0.4 | 0.2 | 2.6 |
| Chromium 1× | Tricky | 4.8 | 20.3 | 44.6 | 9.6 | 13 / 58 | 0 | 0 | 1.0 | 1.4 | 0.4 | 10.1 |
| Chromium 1× | Expert (2000) | 24.6 | 96.2 | 190.2 | 97.6 | 71 / 287 | 39 | 0 | 4.3 | 4.9 | 0.4 | 26.0 |
| **Chromium 4×** | **Relaxed** | **3.4** | **19.6** | 44.0 | 33.3 | 6 / 30 | 0 | 0 | 0.9 | 1.4 | 0.9 | 5.0 |
| **Chromium 4×** | **Standard** | **3.9** | **14.9** | 25.8 | 19.9 | 5 / 18 | 0 | 0 | 1.4 | 1.9 | 1.0 | 11.1 |
| **Chromium 4×** | **Tricky** | **21.5** | **91.9** | 214.2 | 59.4 | 13 / 58 | 46 | 0 | 5.2 | 5.3 | 1.8 | 42.6 |
| Chromium 4× | Expert (200) | 108.5 | 309.4 | 378.0 | 378.0 | 60 / 174 | 150 | 23 | 22.5 | 24.6 | 1.6 | 117.9 |
| **Chromium 4×** | **Expert (2000)** | **107.8** | **453.8** | 859.5 | 402.8 | 71 / 287 | 148 | 0 | 21.6 | 24.4 | 1.6 | 123.0 |
| Chromium 6× | Relaxed | 4.3 | 25.6 | 66.4 | 66.4 | 6 / 30 | 2 | 0 | 1.6 | 2.0 | 1.4 | 6.7 |
| Chromium 6× | Standard | 6.5 | 23.8 | 58.3 | 18.7 | 5 / 18 | 1 | 0 | 2.6 | 3.1 | 2.0 | 17.1 |
| Chromium 6× | Tricky | 31.6 | 130.4 | 366.3 | 52.6 | 13 / 58 | 64 | 0 | 7.6 | 7.9 | 3.8 | 49.8 |
| Chromium 6× | Expert (2000) | 174.2 | 665.7 | 1383.9 | 604.1 | 71 / 287 | 174 | 0 | 33.4 | 36.6 | 2.5 | 193.7 |

(All times in ms. Source: `bench-lanes.log`, `bench-results.json`. The Expert (200) row at 1× and 6× is in the log.)

**Checks on the setup** **H** (E4):
- **Goldens.** A hash of all generated `beds` strings per lane is identical in Node and in Chromium at 1×, 4× and 6×. Same seed → same board (DoD item 3).
- **Throttle calibration.** The same fixed integer loop took a median of 42.2 / 189.6 / 274.0 ms on the main thread at 1× / 4× / 6×, an effective 4.5× and 6.5×. In a blob: Worker in the same page it took 40.7 / 40.6 / 40.5 ms: **CDP throttling did not reach the Worker.** The CDP method's own description says only "Enables CPU throttling to emulate slow CPUs" [S11]. On a real phone the worker core is as slow as the main one, so offThread latency ≈ the throttled main-thread figures, plus 10–26 ms worker start-up [S7].

**Why Expert is slow: per-attempt outcomes** (E5, 4,000 attempts per size, replica of one `generate` attempt) **H**:

| size | T1 | T2 | T3 | T4 | T5 | repair failed | ms/attempt (Node) | expected attempts for the lane band |
|---|---|---|---|---|---|---|---|---|
| 6×6 | 2.3% | 6.8% | 27.7% | 5.5% | 2.4% | 55.3% | 0.12 | T1–T2: 11 (measured mean 10.1) |
| 7×7 | 0.9% | 3.1% | 13.0% | 5.9% | 1.8% | 75.3% | 0.17 | T3: 8 (measured 6.7) |
| 8×8 | 0.3% | 1.7% | 5.3% | 4.7% | **1.0%** | **87.0%** | 0.33 | T4: 21 (measured 20.4); T5: **100** (measured 98.3) |

- SYNTHESIS §6.1's tier table (8×8: T5 9%) is a share of *successful* boards. Here T5 is 1.0/13.0 ≈ 7.7% of successes, which agrees.
- But the practice estimate multiplied 11 attempts by the 2.2 ms cost of a whole successful `generate()` call. The right product is ~100 attempts × 0.33 ms ≈ 33 ms mean, with a geometric tail: Node mean 34 ms, p95 99 ms, max 190 ms with maxTries 2000.
- With the default `maxTries: 200`, P(abort) ≈ 0.99²⁰⁰ ≈ 13%; measured 23/200 = 11.5%. That also breaks §6.1 DoD item 1 ("zero aborts"). **H**

**Recommendation per lane** (bar: ★19 "p95 ≤50 ms on desktop (else `offThread` or precompute)", and §6.1's own "offThread if a phone exceeds 50 ms"):

| lane | desktop p95 | 4× p95 / max | decision |
|---|---|---|---|
| Relaxed 6×6 T1–T2 | 3.7 ms | 19.6 / 44 ms | **live**, main thread |
| Standard 7×7 T3 | 3.3 ms | 14.9 / 26 ms | **live**, main thread |
| Tricky 8×8 T4 | 19.2 ms | 91.9 / 214 ms (46 of 200 seeds >50 ms) | **offThread**: start generating board k+1 when board k opens, so the wait is hidden |
| Expert 8×8 T5 | 98.7 ms (fails ★19) | 453.8 / 860 ms | **offThread + prefetch**, `maxTries: 2000` (0 aborts in 200), plus a **stored pool of 24 Expert boards** (64 base-36 chars each ≈ 1.6 KB) for the first board of a visit and for an abort |

- Painter verdict (capped count + grade): p95 ≤ 23 ms at 4× even on Expert boards → **live after every stroke**.
- `suggestRepair`: p95 42.6 ms (Tricky) and 123 ms (Expert) at 4× → run it debounced after the verdict, or offThread.
- `autoRepair`: p95 136 ms in Node at 8×8 → offThread only, behind an explicit "Auto-fix" button.
- `nextHint`: ≤ 1.8 ms p95 at 4× → live.

---

## Implications for @puzzle — concrete changes

**SYNTHESIS.md §6.1 (Lantern Beds)**

1. **CONFIG fields, `puzzles` sample.** Replace `{ id: "first-light", name: "First light", beds: "aabb/aabb/ccdd/ccdd", note: "tutorial 1" }` with `{ id: "first-light", name: "First light", beds: "abbb/aabb/ccdd/ccdd", givens: "..*./*.../...*/....", note: "tutorial 1" }`.
2. **Content format.** Add: "`givens` (optional): same shape as `beds`; `*` lantern lit at start, `x` dot, `.` open. `check()` rejects bad shape, unknown characters, a lantern on a dot, two lanterns in one row/column/bed, and touching lanterns. Uniqueness and grade are computed with the givens. House boards must also be unique from `beds` alone, so a remix that deletes givens stays valid." Maker hash: append givens as base-36 cell indices after a `~`. Not built; see open questions.
3. **Generator / solver source, adaptation 2.** Replace with: "Step trace: `research/synthesis/gap-2/lantern-kit.js` `traceSolve` (a recording re-run of `humanSolve`; CI keeps `test-kit.js`'s equality test)."
4. **Add adaptation 3:** "Expert: `maxTries: 2000`."
5. **Editor message.** Use the core phrase style: `CONFIG.puzzles[2].beds has 2 solutions. Fix: move row 4, column 5 from bed c to bed d.` In-page: `2 solutions: move row 4 col 5 to bed d`. Messages for 0 solutions, "needs guessing" and "outside T1–T2" as in §5.
6. **Difficulty tiers.** Under the tier table, add the per-attempt row from §8. Replace "Expert 8×8 T5 ≈ 9%" with "≈1% of attempts (~100 attempts)".
7. **Onboarding / tutorial.** Replace the five-item list with the five verified boards in §6 (strings, seeds, teaching step). Note that tutorials run with `autoDots` off and the halo on, so the diagonal in tutorial 4 is seen, not auto-marked.
8. **Hint ladder.** State that rungs 1–4 come from `nextHint`:
   - rung 1 = `text.where`;
   - rung 2 = `text.why`;
   - rung 3 pulses `step.cells`;
   - rung 4 applies `step.placements` and `step.eliminations`.
   - A `mistake` result routes to rung 5 (Check), never to a hint.
   - Claude's T2 rewording receives `{where, why}` as the fact base.
9. **Daily / seed mode, Practice.** Replace "generated live (expected ≈25 ms … `offThread` if a phone exceeds 50 ms)" with the per-lane decision table in §8: Relaxed/Standard live; Tricky offThread + prefetch; Expert offThread + prefetch + maxTries 2000 + 24-board stored pool.
10. **Remix hooks, "Paint a garden".** The maker starts from a valid generated garden at the chosen lane and reshapes it, with a live verdict after each move (one-slip boards: 100% fixable by one move). "Start blank" stays available, but its fix is **Auto-fix** (`autoRepair`, offThread), which can change 13 squares at 8×8.
11. **Accessibility, bed tints.** "Tints = `bedColouring(n, regions, {corners: true}).colour[bed]` → `region-(k+1)` with `PZ.theme` `regions: 4`."
12. **Definition of done, item 1.**
    - "zero aborts" needs `maxTries: 2000` on Expert;
    - "generation p95 ≤50 ms on desktop" is unreachable for Expert. Reword to "p95 ≤50 ms on desktop for live lanes; Expert/Tricky offThread with prefetch, and a stored fallback".
    - Add "and every CONFIG sample in SYNTHESIS, API.md and the REMIX GUIDE passes `check()`".

**SYNTHESIS.md §7 quality bar**

- **★17:** the SYNTHESIS sample itself failed. Add to the test line: "including every example in docs". For boards with `givens`, count with the givens.
- **★18:** grade with givens via `traceSolve`. "Two-sided" = `traceSolve(…, {maxTier: T−1}).solved === false` (implemented as `grade().twoSided`).
- **★19:** the per-lane table above is the evidence. Note in the test line that CDP CPU throttling does not reach Workers, so offThread is judged from throttled main-thread runs.
- **★23 (fault fixtures):** `validateBeds` supplies six ready messages: wrong size, ragged row, unknown letter, too few beds, split bed, not a string. Each is one sentence, as `PZ.config` requires.
- **★47:** `lintProgression` with trace-derived `uses` is clean when the first dailies are included. Within the five tutorials, level 4's concept can be reused only once; the linter flags that, by construction.
- **Theme owner (`core/src/theme.js`):** when a game colours a graph, `audit` should compare all `region-*` pairs, not only N/N+1. For `regions: 4` all pairs already pass (≥0.038).

**Page budget.** `lantern-kit.js` is 34.4 KB raw and 29.0 KB without comments (8.4 KB gzip); `starbattle.js` is 9.9 KB without comments. That is ~39 KB of the 150 KB page before minification. In the page, `traceSolve` can replace `humanSolve` for grading (they are proved equal), but `generate()` calls `humanSolve` internally, so both stay unless `starbattle.js` is changed.

## Open questions

1. **Real phones.** All 4×/6× numbers come from CDP throttling of a 2.3 GHz Xeon VM. It is host-relative [S10] and does not throttle Workers (E4). Re-measure Tricky/Expert generation on a Galaxy-A-class Android and an older iPhone.
2. **Human calibration of hints and tiers.** Is the T3 sentence ("would rule out every free square of bed H") understood? Do T4 and T5 rungs help or overwhelm? Do the derived tutorial concepts (solver scan order) match what players perceive? Needs the G7 playtest.
3. **Faster Expert generation.** A generator that hill-climbs a unique map toward T5 instead of restarting (87% of 8×8 attempts are thrown away) was not explored. A wider repair-move pool made it slower (E5).
4. **Free-hand repair quality.** `autoRepair` changes a median of 13 of 64 squares on a random 8×8 painting, which is a different garden. A repair that minimises visual change (e.g. prefers moves along long borders) was not tried.
5. **Hash encoding of givens** within ★7's 120-character limit, and whether `givens` should also allow pre-placed dots in the maker UI. Proposed, not built.
6. **Tier-4 hint wording for rows↔columns pigeonholes** ("Columns 1 and 6 fit only in rows 1 and 10, …") is logically right but rare (5 of 13,339 steps) and abstract. It may deserve its own sentence after playtesting.

## Sources and experiment logs

- [S1] `research/algorithms/shading-region/starbattle.js` — `countSolutions`, `humanSolve` tiers and return shape, `generate` repair loop and `maxTries: 200` default — read: full (and `test_starbattle.js`, full)
- [S2] `research/SYNTHESIS.md` §6.1 (Lantern Beds brief: CONFIG sample, content format, adaptations, tutorials, hint ladder, practice estimate, DoD) and §7 checks 7, 17–19, 23, 47 — read: §6.1 full, §7 those lines
- [S3] `core/API.md` §3.1 `PZ.config.check` custom-rule phrase format; §3.2 `offThread` contract — read: those sections
- [S4] `core/src/rng.js` — sfc32 + xmur3 seeding, `seed()` format `id:g<gen>:…`, `offThread` — read: full
- [S5] `core/src/theme.js` — `palette({regions})`, `deltaE`, region audit compares N with N+1 only — read: header and audit code
- [S6] `research/design/puzzle-design-theory.md` §7 — `lintProgression` source (copied verbatim into `verify-tutorials.js`) and its warning semantics — read: §7 and verification table
- [S7] `research/platform/probe-runtime.md` — blob: Worker allowed by the artifact CSP (`worker-src 'self' blob:`), start-up 10–26 ms, main thread keeps painting — read: TL;DR item 10, table row 23, CSP line
- [S8] `research/engineering/html5-puzzle-engineering.md` — 6× throttling used as a phone stand-in, with the caveat that it is not a phone — read: TL;DR 6 and §§ on throttled measurements
- [S9] `research/algorithms/shading-region-logic.md` §4 — star-placement rules, random maps almost never unique, repair argument, tier ladder — read: §4 and verification rows
- [S10] Lighthouse, "Throttling" — https://github.com/GoogleChrome/lighthouse/blob/main/docs/throttling.md — default 4× CPU multiplier; devtools mode applies it live via `Emulation.setCPUThrottlingRate`; throttling is host-relative, calibrate with `benchmarkIndex` — read: full (via fetch)
- [S11] ChromeDevTools devtools-protocol, `pdl/domains/Emulation.pdl` — https://github.com/ChromeDevTools/devtools-protocol/blob/master/pdl/domains/Emulation.pdl — `setCPUThrottlingRate`: "Enables CPU throttling to emulate slow CPUs"; `rate`: "Throttling rate as a slowdown factor (1 is no throttle, 2 is 2x slowdown, etc)" — read: that entry. (chromedevtools.github.io could not be reached from this session.)
- [S12] OEIS A002464 (Hertzsprung's problem) — https://oeis.org/A002464 — **not fetched** (oeis.org could not be reached from this session). The values 2, 14, 90, 646, 5,242, 47,622 and 479,306 for n = 4…10 were computed locally by enumeration; the identification with A002464 is from memory (L), and the counts themselves are H.

Experiment logs, all under `research/synthesis/gap-2/`:
- **E1** `test-kit.log` (`node test-kit.js`): (a) equality and replay, (b) hint table, (c) repair rates, (d) givens, (e) colouring, fault fixtures; ends "all lantern-kit tests passed".
- **E2** `verify-tutorials.log` (`node verify-tutorials.js`): tutorial table, lint; ends "all tutorial boards verified".
- **E3** `make-tutorials.log` (`node make-tutorials.js`): the CONFIG sample's two solutions and `humanSolve` result, its `check()` message, and the tutorial search results.
- **E4** `bench-lanes.log` + `bench-results.json` (`node bench-lanes.js 200`): the timing table, calibration, goldens, host.
- **E5** `attempt-outcomes.log` (`node attempt-outcomes.js`): per-attempt outcomes and the rejected wider-pool variant.
- **E6** Tint check, run ad hoc:
  ```
  require('core/src/theme.js'); const T = PZ.theme;
  for seed of ['lantern', 'garden', 'night'], for mode of light/dark:
    p = T.palette({seed, regions: 4}); print T.deltaE over all 6 pairs of region-1..4
  ```
  Minimum 0.038 (night, light, pair 2/3); maximum 0.103.
