# Gap 1: the Crossing Notes criss-cross layout builder, built and stress-tested

_Scope: the missing generator for prototype #2 (SYNTHESIS §6.2): implement it, validate it independently, measure real capacity on ENABLE word lists, and set the entry cap, the phone defaults and the switch to a larger grid · Researched 2026-12-10 · Confidence legend: **H** = measured here and re-run, or read in full from the primary source; **M** = derived from measurements plus stated assumptions; **L** = inference_

Code: `research/synthesis/gap-1/` (MIT header; Node 22, no npm dependencies). Experiment IDs E1–E12 are listed in the experiment log at the end.

## TL;DR

1. **The builder exists and keeps the §6.2 promise.** `crossing-layout.js` (GEN `cn:g1`) implements §6.2 steps 1–5 as written. It adds a complete backtracking search, an independent `validateLayout`, a `friendliness` meter, a lane policy (`buildCrossword`) and named `CONFIG.puzzles[i].entries[j].answer: problem; fix` errors. Over **22,400 builds (11,934 layouts)** there were **0 validator failures and 0 malformed error strings**. The test suite has 39 checks (adversarial lists and 13 validator negative controls) and all of them pass. **H** (E3, E5, E9)
2. **The 5–30 entry range cannot be met. Capacity is a letter budget, not an entry count.** In lists of 8 or more answers, at least 99.4% of builds succeed up to **60 letters in 10×12, 72 letters in 13×13 and 95 letters in 15×15**. Above that, success falls steeply: 10×12 manages 80% at 63–65 letters and 24% at 66–70. **Thirty entries never fit: 0 of 1,200 lists in any box.** **H** (E5)
3. **The §6.2 greedy, as written, is not enough.** It places every word for only **68.5%** of 8-word lists in 10×12 (ENABLE, 4–8 letters), and it fails on the spec's own CONFIG example: for the 8 kitchen herbs, its best permutation leaves MINT out. Adding the complete search raises the 8-word rate to **100%** and solves the herbs list in 440 nodes. **H** (E5, E8)
4. **The plateau of about 9 words in 10×12 is mostly the box itself.** A large-budget complete search of 40 lists of 4–8-letter words found that 95% of 9-word lists fit; 10-word lists: 72.5% fit, 25% have no layout, 2.5% unknown; 11-word lists: 17.5% fit, 20% have no layout, 62.5% unknown. A separate naive search confirmed 4 "no layout" proofs; two of them are this oracle's 9-word cases. **H** (E6, E7)
5. **Recommended phone lane at 360 px: 10×12, at most 60 letters.** That is about **8 answers of 6–8 letters, or 10 answers of 3–6 letters** (measured: 100% at n = 8 with 4–8-letter words; 99.5% at n = 10 with 3–8-letter words). The cap is the letter count. The builder shows a live counter. **H** for the numbers, **[D]** for the rule.
6. **Switch to a larger grid automatically at 61 letters.** 61–72 letters go to **13×13** (about 26.5 px cells at 360 px, above the 24 px floor; pinch zoom on). **15×15** (73–95 letters) is **opt-in only**. Its cells are about 22.9 px at 360 px, below QB37's 24 px floor, so it needs a zoom-and-pan board. Above the active lane's letter budget, the builder gives a named error **before** any search. **Hard cap: 20 entries.** **M** (geometry) / **H** (capacity)
7. **Timing.** The production config is 40 permutations plus at most 1,000,000 placement tests. Its p95 is **≤ 57 ms** and its worst case **≤ 72 ms** per build in Node 22 (single process, 4,200 builds per profile). Under the lane policy, p95 is **≤ 17 ms**, because over-budget lists fail at once. In Chromium 158 the slowest lists took up to **245 ms at 4× and 338 ms at 6× CPU throttling**, so **run the builder off-thread** (QB60). The cap counts placement tests, not milliseconds, so output stays deterministic. **H** (E5, E9, E10)
8. **Determinism holds across engines, with one trap.** The 20 goldens are byte-identical in Node 22 and headless Chromium 158, with 0 `Math.random` calls. **However, `PZ.rng.create` (15 warm-up draws) and the research `makeRng` (12) produce different streams.** Only 4 of 19 golden layouts coincide, so the goldens must be regenerated with the RNG that ships. **H** (E11)
9. **Bugs found and fixed, or flagged, on the way:**
   - The first build ignored `minCrossings > 1`. The validator caught it.
   - "Shuffle layout" was a no-op: 5 seeds gave 2 distinct grids. It now picks the s-th distinct layout.
   - `normAnswer` silently drops Æ Œ Ø Ł Þ Đ Ĳ (Ørsted → RSTED, Æsir → SIR). This is now a named error.
   - `sanitizeGift` **drops the layout field**, so §6.2's "codes carry the solved layout" cannot work. It also turns **Café into CAF**, keeps 2-letter answers and silently truncates answers to 15 letters.

   **H** (E3, E12)
10. **Some lists are impossible at any size.** 12.5% of random 5-word lists of 3–8-letter words fail in every box: 5% for no shared letters, 7.5% because the crossings jam. The same happens to two hand-written lists, eight family names and fifteen 3-letter words for young learners; both were proved impossible up to 15×15 by two independent searches. The error therefore says "add a word that shares letters with it", not "use a bigger grid". **H** (E7, E8)
11. **Keep `minCrossings` fixed at 1.** With `minCrossings: 2`, only 0–21% of random lists of 5–12 words built in any box. **H** for this generator, **M** that it is intrinsic (E4).
12. **What "friendly" looks like.** Typical layouts average **1.6–2.1 crossings per entry**, **14–22% checked letters** and a **longest unchecked run of 4.2–5.7** (maximum 7). Grid density is 36–47%. This sits near Agarwal & Joshi's reported 45–55% utilisation for larger grids. The meter bands should be set against these numbers. **H** (E5); bands **[D]**
13. **Agarwal & Joshi 2020 (arXiv 2007.04663) is now read in full** (it was abstract-only in WP). They pick a *subset* of a vocabulary to fit and grow the grid. They report that random permutations of 26 words into 13×13 mostly stall below 11–12 words. Their "pebble and sand" ordering **hurt** in our all-words-must-fit setting: 44% vs 63% at n = 8. **H** (S3, E2)

## 1. What was built

| File | Role |
|---|---|
| `crossing-layout.js` | `GEN`, `LANES`, `normAnswer` (verbatim from USE), `lostLetters`, `seedFor`, `checkEntries`, `layoutCrossword`, `buildCrossword`, `validateLayout`, `friendliness`, `numberGrid`, `render`. Runs in Node (CommonJS) and as a classic browser script (`globalThis.CrossingLayout`). |
| `test.js` | 39 checks: adversarial lists, lane policy, 13 validator negative controls, friendliness, determinism, 20 goldens, and a 630-build random smoke test. `node test.js`; `--write-goldens` rewrites the goldens. |
| `goldens.json` | 20 determinism goldens (19 layouts plus 1 named failure). Each stores answers, options, seed, digest and an ASCII picture. |
| `chromium-goldens.js` | Re-runs the goldens in headless Chromium through the preinstalled Playwright, then times the slowest lists at 1×/4×/6× CPU throttling. Uses `timing-lists.json`. |
| `bench.js` | `run <profile> <spec\|prod>`: the n × box sweep. `lanes <profile> <zoom\|large>`: the lane policy. `table`: prints the Markdown tables. Results are in `results/*.json`. |
| `verify-infeasible.js` | An independent naive exhaustive search used to cross-check "no layout" proofs (§2.4). |
| `realistic.js` | Seven hand-written lists (spelling words, herbs, names, jargon and others) in each box. |

**Layout format** (what a puzzle code should store): `{ gen:'cn:g1', seed, cols, rows, placements:[{ entry, answer, row, col, dir:'across'|'down', number }] }`. There is one placement per entry, in entry order. Numbering is standard (row-major; a cell is numbered if it starts an across or down run of 2 or more letters).

**Algorithm `cn:g1`.** Steps 1–5 follow §6.2 [S1]. Step 6 and the selection rule in step 5 are new.

1. Choose the rng: `opts.rng`, or `rngFactory(seedFor(answers, layoutSeed))`. The seed is `cn:g1:<xmur3 hex of answers>:<layoutSeed>`, the format of `PZ.rng.seed('cn', 1, …)`.
2. Run K = 40 permutations, longest first, with seeded tie-breaks. The first word goes across on even permutations and down on odd ones. Duplicate permutations are skipped.
3. For each word, enumerate every legal perpendicular placement through a placed letter:
   - the letters agree;
   - the crossed cell is not already used in this direction;
   - the cells before and after the word are empty;
   - every new cell has empty perpendicular neighbours;
   - the bounding box stays within `maxCols × maxRows`.

   These checks preserve the invariant "every maximal run is an entry" by construction.
4. Choose the placement with the most crossings, then the smallest bounding-box area, then a seeded uniform tie-break. Words that cannot be placed are deferred and retried until a pass places nothing.
5. A layout is **complete** when every word is placed and every entry has at least `minCrossings` crossings. Distinct complete layouts are ranked by crossings, then area. `layoutSeed` 1 takes the best one; seed s takes the ((s − 1) mod count)-th, so **Shuffle** visibly changes the grid.
6. If no permutation gave a complete layout, run a **complete depth-first search**:
   - **Branching:** the word with the fewest legal placements first (MRV); every placement, in step-4 order; then a "defer" branch (place this word later).
   - **Dead-word pruning:** placements through existing letters only ever disappear, so a word with no placement that shares no letter with any unplaced word is dead.
   - **Transposition table:** a Zobrist hash of the placement set [S10], shared across restarts that use the same start word.
   - **Restarts:** Luby restarts (256 × 1,1,2,1,1,2,4,… nodes) [S9] from the three longest words in both directions.
   - **Budget:** at most 1,000,000 placement tests and 100,000 nodes, never measured in clock time.

**Completeness caveat (H, E7).** The generator only adds a word if its new cells have empty neighbours. It therefore cannot build a **2×2 block of letters**: the control list AB/CD/AC/BD has a valid 2×2 layout, which the naive search finds and the generator does not. Its "no layout" flag (`stats.proved`) therefore means "no layout without 2×2 blocks". The validator accepts 2×2 blocks, which are legal crosswords, so a decoded code that contains one still plays. No user-facing message claims impossibility.

**Validator** (`validateLayout`, independent code path). It checks:
- the GEN;
- the box size, and that the box is tight around the letters;
- each entry is placed exactly once, with the right answer text;
- crossing letters agree;
- no two placements overlap in the same direction;
- every maximal run of 2 or more letters is exactly one placed entry, and the run count equals the entry count;
- the grid is one 4-connected component;
- each entry has at least `minCrossings` crossings;
- numbering is standard, re-derived independently.

Every message has the form `CONFIG.puzzles[i]…: problem; fix: …`. The 13 negative controls each produce at least one error: shifted word, wrong number, missing entry, duplicate placement, flipped direction, wrong answer text, oversized box, `minCrossings` too high, wrong GEN, loose box, side-by-side words (accidental CD), two pieces, and CAT+S making CATS.

**Named failures** (examples produced by the code):
- `CONFIG.puzzles[0].entries[0].answer: QUIZ shares no letters with the other answers; fix: add a word that crosses it or remove it.` (the spec's own wording)
- `…entries[2].answer: APPLE repeats entries[0]; fix: remove one or change it.` This also catches duplicates that only appear after accent folding (Café / CAFE).
- `…entries[3].answer: … is in a group of answers that shares no letters with the rest (BEER, REED, DEER); fix: add a word that links the groups or remove the group.`
- `…entries[0].answer: "Ørsted" has letters that are not A-Z after removing accents (Ø); fix: spell it in plain A-Z, e.g. Æ->AE, Œ->OE, Ø->O, Ł->L, Þ->TH.`
- `…entries[0].answer: ENCYCLOPEDIAS has 13 letters but the grid is 10x12 (longest fit 12); fix: …`. A 12-letter word is accepted in 10×12 and placed down.
- `CONFIG.puzzles[0].entries: 20 answers with 105 letters in total; a 13x13 grid reliably holds about 72; fix: remove words or use shorter answers to cut 33 letters.` (lane policy)
- `…entries[5].answer: LUCY could not cross the other answers in any grid up to 15x15 (best layout placed 7 of 8); fix: add a word that shares letters with it, change it, or remove it.` (lane policy)
- `…entries[j].answer: W did not fit in a 10x12 grid (best layout placed 11 of 14 entries; also left out: …); fix: remove 3 entries, use shorter answers, or allow a larger grid.` (single box)

## 2. Evidence

### 2.1 Method (E5)

- **Words.** ENABLE (`dolph/dictionary` `enable1.txt`, 172,823 words) [S4]. There are two length profiles:
  - **nat48**: uniform over all 4–8-letter ENABLE words. Mean 6.8 letters, skewed long (28,420 eight-letter words against 3,903 four-letter ones). This is the orchestrator's probe distribution.
  - **uni38**: the length is uniform in 3..8, then a uniform word of that length. Mean 5.5 letters, closer to spelling lists and names.
- **Lists.** 200 seeded lists per profile and size, for n = 5, 8, 10, 12, 15, 20 and 30. The same lists are used in every box and every config.
- **Boxes.** 10×12, 13×13 and 15×15.
- **Configs.**
  - **spec**: §6.2 as written (40 permutations, no backtracking).
  - **prod**: the shipped defaults (spec plus the step-6 search).
  - **lanes**: `buildCrossword` with `maxLane` set to `zoom` or `large`.
- **Machine.** A 4-vCPU cloud VM running Node v22.23.5. The prod timings below come from single-process re-runs. The success counts in those re-runs matched the first, 4-process run in **21/21 cells for nat48 and 21/21 for uni38**, as expected from deterministic code.

### 2.2 Success rate, n × box (every output validated)

**prod: % of lists fully placed (mean words placed when not)**

| n | nat48 10×12 | nat48 13×13 | nat48 15×15 | uni38 10×12 | uni38 13×13 | uni38 15×15 |
|---|---|---|---|---|---|---|
| 5 | 99.5 | 99.5 | 99.5 | 87.5 | 87.5 | 87.5 |
| 8 | **100** | 100 | 100 | 97 | 97 | 97 |
| 10 | 32 (9.3) | **100** | 100 | **99.5** | 100 | 100 |
| 12 | 0.5 (9.7) | 73.5 (11.7) | **100** | 48 (11.4) | **99** | 99.5 |
| 15 | 0 (10.1) | 1 (12.6) | 87.5 (14.9) | 1 (12.4) | 63.5 (14.6) | **100** |
| 20 | 0 (10.4) | 0 (13.2) | 0 (17.0) | 0 (13.1) | 1.5 (16.7) | 59.5 (19.5) |
| 30 | 0 (10.5) | 0 (13.8) | 0 (18.1) | 0 (13.7) | 0 (18.3) | 0 (23.2) |

**spec (§6.2 greedy only), same lists**

| n | nat48 10×12 | nat48 13×13 | nat48 15×15 | uni38 10×12 | uni38 13×13 | uni38 15×15 |
|---|---|---|---|---|---|---|
| 5 | 94.5 | 96.5 | 97 | 79 | 80 | 80 |
| 8 | 68.5 (7.7) | 99.5 | 100 | 74 | 81.5 | 82 |
| 10 | 7 (8.5) | 93.5 | 100 | 50 | 90 | 93 |
| 12 | 0 (9.0) | 28.5 (11.2) | 100 | 11.5 | 84 | 95 |
| 15 | 0 | 1 | 60.5 | 0 | 27 | 91 |
| 20 | 0 | 0 | 0 | 0 | 1 | 31.5 |
| 30 | 0 | 0 | 0 | 0 | 0 | 0 |

**How to read this.**
- The orchestrator's crude probe placed all of an 8-word list in 27/60 cases (45%). The §6.2 greedy reaches 68.5% on 200 lists, and the full builder 100%.
- At n = 12 the spec places 9.0 words on average and the builder 9.7. This is the reported plateau of about 9.
- The flat n = 5 row (identical in every box) is not about capacity. For nat48, 1 list per box failed the content check (no shared letters). For uni38, 25 of 200 lists fail in every box: 10 at the content check and 15 proved impossible (§2.4).
- Among successful prod layouts, the share that needed the step-6 search was:
  - 32% at nat48 n = 8 in 10×12;
  - 78% at nat48 n = 10 in 10×12;
  - 61% at nat48 n = 12 in 13×13;
  - 47% at uni38 n = 20 in 15×15.

  The search is what makes the tight lanes usable.

### 2.3 Capacity is a letter budget (E5, n ≥ 8, both profiles pooled, prod)

| Total letters | 10×12 | 13×13 | 15×15 |
|---|---|---|---|
| 41–50 | 100% (206) | 100% | 100% |
| 51–55 | 99.5% (191) | 99.5% | 99.5% |
| **56–60** | **99.4%** (169) | 100% | 100% |
| 61–62 | 94.9% (39) | 100% | 100% |
| 63–65 | 80.2% (81) | 100% | 100% |
| 66–70 | 24.3% (173) | 99.4% | 100% |
| **71–72** | 5.7% (53) | **100%** | 100% |
| 73–75 | 1.4% (70) | 97.1% | 100% |
| 76–80 | 0.9% (110) | 91.8% | 100% |
| 81–85 | 0% | 77.4% (159) | 100% |
| 86–90 | 0% | 30.7% (75) | 98.7% |
| **91–95** | 0% | 2.8% (36) | **100%** |
| 96–100 | 0% | 2.5% (80) | 97.5% |
| 101–110 | 0% | 0% | 78.8% (203) |
| 111+ | 0% | 0% | 6.5% (706) |

At 1–40 letters, success is 87.8% in every box (49 lists). These are the short-word structural failures (§2.4), not capacity.

The budgets fit the density data. Successful layouts fill 36–47% of their box (E5), close to the 45–55% utilisation that Agarwal & Joshi report for larger grids [S3 §11.2]. Their source, Harris (1990), achieved 43.75% black squares in 8×8 [S3, citing Harris 1990; secondary].

### 2.4 How much of the limit is search, and how much is geometry (E6, E7)

**Oracle (E6).** nat48, 10×12, the first 40 lists per n, complete DFS with no restarts and 2,000,000 nodes:

| n | Layout found | Proved no layout (without 2×2 blocks) | Unknown at cap | Production builder (200 lists) |
|---|---|---|---|---|
| 9 | 38 | 2 | 0 | not in the sweep; 81/100 at a 20k-node budget (E4) |
| 10 | 29 | 10 | 1 | 32% |
| 11 | 7 | 8 | 25 | — |
| 12 | 0 | 0 | 40 | 0.5% |

So at n = 10 at most about 75% of lists are solvable in 10×12, and the production budget gets 32%. Above the 60-letter budget (n = 10 nat48 averages 68 letters) the gap is partly search effort. More budget buys little, though: at nat48 n = 10, success went 24% → 34% → 41% → 54% at 5k / 20k / 60k / 200k nodes, with p95 of 14 / 44 / 145 / 448 ms (E4). The letter budget avoids that whole region.

**Independent cross-check of the proofs (E7).** `verify-infeasible.js` is a separate, deliberately naive search:
- it checks only clashes and the box while searching, so every valid layout is reachable in any order, *including* 2×2 blocks;
- it memoises placement sets;
- it accepts a full layout only if `validateLayout` passes.

It agreed with every proof it could finish:
- eight family names in 15×15: none, 35,478 states;
- fifteen 3-letter words in 15×15: none, 17,154 states;
- two random 9-word lists in 10×12: none, 235,031 and 1,242,474 states.

Two 10-word lists stopped at the 4,000,000-state cap (inconclusive). On the controls, it found the herbs layout in 10×12 and the 2×2 block that the generator cannot build.

**Why a list can be impossible at any size** (a worked case from E8). In NOBBY, LUCULENT, OLEA, HAP, KEX, the word KEX can only cross LUCULENT's E: OLEA's E is next to the A that HAP must use. That blocks LUCULENT's N, so NOBBY must cross OLEA's O. That cell sits next to LUCULENT's L, which forces NOBBY to lie alongside LUCULENT, and that is illegal. Lists of 3–5-letter words with few shared letters behave like this often. Random 5-word uni38 lists fail this way 7.5% of the time, plus 5% with no shared letter at all.

### 2.5 Timing (E5, E9, E10)

**prod, Node 22, single process, nat48 (ms, p50 / p95 / max over 200 lists)**

| n | 10×12 | 13×13 | 15×15 |
|---|---|---|---|
| 5 | 0.14 / 0.43 / 2.5 | 0.09 / 0.20 / 0.6 | 0.09 / 0.19 / 0.6 |
| 8 | 0.37 / 1.96 / 12.9 | 0.33 / 0.45 / 0.8 | 0.32 / 0.46 / 0.9 |
| 10 | 41.0 / 56.7 / 70.5 | 0.55 / 0.99 / 5.0 | 0.50 / 0.63 / 1.4 |
| 12 | 37.4 / 54.7 / 58.3 | 3.5 / 46.6 / 54.6 | 0.66 / 0.79 / 1.3 |
| 15 | 34.1 / 51.7 / 62.9 | 31.8 / 39.4 / 61.7 | 1.1 / 32.1 / 49.9 |
| 20 | 32.6 / 38.6 / 52.5 | 29.5 / 49.2 / 56.1 | 28.7 / 35.3 / 47.7 |
| 30 | 32.0 / 38.9 / 60.8 | 29.5 / 40.2 / 48.0 | 27.7 / 35.1 / 47.8 |

uni38 has the same shape (worst cell max 71.6 ms, p95 ≤ 53.6 ms). Builds that succeed in a box with room to spare take under 2 ms at p95. A failure costs the whole budget, about 30–40 ms at p50, whatever n is, because the cap counts placement tests: 1,000,000 tests take about 26–47 ns each (E9).

**Lane policy (E9).** `buildCrossword` across all 5,600 lane runs (4-process run): **p95 ≤ 17 ms, max ≤ 71.5 ms.** Lists over the letter budget are rejected in under 0.1 ms at p50 and never searched.

**Chromium 158, slowest of 40 seeded lists per case (median of 3; E10)**

| List | 1× | 4× | 6× |
|---|---|---|---|
| n8, 10×12, builds | 1.5 ms | 4.8 ms | 11.6 ms |
| n9, 10×12, builds | 62.8 ms | 190 ms | 278 ms |
| n10, 10×12, fails | 51.6 ms | 245 ms | 338 ms |
| n14, 13×13, builds | 29.0 ms | 219 ms | 221 ms |
| n16, 15×15, builds | 31.4 ms | 151 ms | 225 ms |
| n30, 15×15, fails | 29.8 ms | 147 ms | 209 ms |

CPU throttling at 4× and 6× is the repo's phone proxy [S8]. No real phone was measured. These timings vary from run to run: a repeat run gave 41.8 ms instead of 62.8 ms for n9 at 1×, so read them as ±50%.

### 2.6 Adversarial lists (test.js, all pass)

| Case | Result |
|---|---|
| CAT / CATS / SCAT / TACO / COAST | Valid layout. CAT never sits inside CATS: the run check would reject it. |
| STAR / RATS / ARTS / TSAR / TARS (reversals and anagrams) | Valid layout |
| LEVEL / RADAR / REFER / CIVIC / ROTOR / RACECAR | Valid layout |
| APPLE twice; Café + CAFE | Named "repeats entries[k]" error |
| QUIZ + BAKED / BREAD / DEAR / READ | Named "shares no letters" error, worded exactly as in §6.2 |
| MOON / NOON / MONO + BEER / REED / DEER | Named "group … shares no letters with the rest" error |
| CHAMPIONSHIP (12) in 10×12 | Placed down |
| ENCYCLOPEDIAS (13) | Named "longest fit 12" error |
| Café, Crème brûlée, Jalapeño, Smörgåsbord, Piñata, naïve | Folds to CAFE, CREMEBRULEE, JALAPENO, SMORGASBORD, PINATA, NAIVE; valid layout |
| Ørsted, Æsir, 東京 | Named "not A-Z after removing accents" error, no longer silent |
| Straße | STRASSE, because JS `toUpperCase` maps ß to SS |
| OX; 4 entries; 31 entries | Named errors |
| 20 eight-letter words in 10×12 | Named "did not fit … also left out …" error |
| `minCrossings: 2` | Honoured, or a named error |
| 13 validator negative controls | Each is caught |
| Random smoke: 30 lists × 7 sizes × 3 boxes | 325 layouts validated, 305 named failures |

### 2.7 Determinism (E11)

- The **20 goldens** cover the herbs list with seeds 1, 2, 3 and 7, in 13×13 and in 15×15; nested; anagrams; accents; long-down; 10 random lists; and one named failure. They are identical between Node 22 and HeadlessChrome/158.0.8127.88 (20/20), with **0 `Math.random` calls**. A Node test also trips on any `Math.random` call.
- **Shuffle:** for the three test lists, seeds 1–5 give at least 4 distinct layouts each. Before the fix, the herbs list gave only 2.
- **RNG trap:** `core/src/rng.js` `create()` discards 15 warm-up draws [S6], while `research/…/rng.js` `makeRng()` discards 12 [S5]. Same seed string, different stream: 0.6426… against 0.9500… on the first draw. With `rngFactory: PZ.rng.create`, the outcomes still match (20/20 built or failed alike) but only **4/19 layouts are identical**. The goldens in `goldens.json` are pinned to `makeRng`, as the brief asked.

### 2.8 Friendliness and minCrossings (E4, E5)

Means over successful prod layouts in each cell:

| | Crossings per entry | Checked letters | Longest unchecked run | Density |
|---|---|---|---|---|
| nat48 (n 5–15) | 1.70–2.06 | 14.4–17.9% | 4.8–5.7 (max 7) | 37–47% |
| uni38 (n 5–20) | 1.62–1.98 | 17.2–22.2% | 4.2–4.7 (max 7) | 36–43% |

Criss-cross checking is low by nature: two words share one letter. With `minCrossings: 2`, the success rate on 100 lists was:

| Lists | 10×12 | 13×13 | 15×15 |
|---|---|---|---|
| nat48, n = 8 | 0% | 15% | 21% |
| nat48, n = 10–12 | 0–1% | 0–1% | 0–1% |
| uni38, n = 5–12 | 0–3% | 0–3% | 0–3% |

The search applies the constraint only at the leaf, so a guided search might do somewhat better. Every entry needing 2 crossings forces cycles in the crossing graph, though, and random lists rarely allow them (**M**).

### 2.9 Realistic lists (E8, `realistic.js`)

| List | Entries / letters | 10×12 | 13×13 | 15×15 |
|---|---|---|---|---|
| Kitchen garden (the §6.2 CONFIG example) | 8 / 42 | builds; **the spec greedy fails, the search solves it** | builds | builds |
| Planets | 8 / 47 | builds 10×11 | builds | builds |
| Team jargon (workplace remix) | 10 / 62 | builds 10×12 (search, 0.7 ms) | builds 11×11 | builds |
| Spelling words (classroom remix: "this week's 12 spelling words") | 12 / 64 | builds 10×12 (search, 32 ms) | builds 13×11 | builds |
| Family names (gift remix) | 8 / 40 | **impossible** | impossible | impossible (proved twice) |
| Fifteen 3-letter words (young learners) | 15 / 45 | **impossible** | impossible | impossible (proved twice) |
| Book-club words | 20 / 105 | 14 of 20 placed | 19 of 20 placed | builds 15×15 |

Two of the three remix examples in §6.2 work, and the classroom one needs the 13×13 lane under the letter budget. The gift example is exactly the kind of list (names with few shared letters) that can be impossible, and the builder must say so clearly.

### 2.10 What the one literature source actually says (S3, read in full)

Agarwal & Joshi treat "unconstrained crossword puzzle generation" [S3]. The input is a vocabulary, and both the layout and the grid geometry are outputs.

- **Word choice and grid size.** The algorithm fits as many words as it can from a vocabulary of about two dozen words, which is a different problem from "all of the author's words must fit". It starts with an N×N grid, where N is the longest word, and grows N by 1 every 500-iteration epoch. Resetting the grid on each expansion beat continuing with it (§4, §11.1).
- **Placement and backtracking.** Placement is greedy through an intersection. It backtracks with `victim()` (remove a word so that another fits; a tabu list stops cycles) and LIFO `wraparound()` (§3, §8).
- **Ordering.** "Pebble and sand" places words that share letters with the fewest others first. In their 13×13 / 26-word example it saturated at 17 words against 16 for the reverse order (§6.3).
- **Order sensitivity.** Over 69,082 random permutations without backtracking, about 80% stalled below 12 words and 60% below 11, against a best of 17 (§6.1, Fig. 2e). With their backtracking, more than 90% of permutations fit 14 words within 50 iterations (§8.3).
- **Utilisation.** Grids reach about 45–55% utilisation on average as the word count grows (§11.2).

**Our measurement (E2).** In our setting, pebble ordering was worse than longest-first: 44% against 63% at n = 8 in 10×12, and 1% against 3% at n = 10. A random order was better (79%) and 200 permutations better still (78% / 8%). None of these comes close to the complete search, so `cn:g1` keeps §6.2's longest-first greedy for its cheap first pass and puts the effort into step 6. The paper's "grow the grid" idea becomes our lane escalation, reset on each lane, as the paper recommends.

## 3. Recommendation (concrete numbers) and what it changes

**R1 Generator.** Ship `cn:g1` as built:
- 40 permutations;
- then the complete DFS with dead-word pruning, a transposition table and Luby restarts (`restartBase` 256);
- capped at `backtrackWork` 1,000,000 placement tests and `backtrackNodes` 100,000;
- `minCrossings` fixed at 1.

Port it into the page with `rngFactory: PZ.rng.create` and **regenerate the 20 goldens** with that RNG before freezing `cn:g1`. Run it through `PZ.rng.offThread`, and show "Building…" only if it takes longer than about 150 ms. *(Changes SYNTHESIS §6.2 "Generator / solver source and guarantee", steps 1–5 → 1–6; WP §2.4. QB9: the goldens use the shipped rng. QB19/QB60: p95 ≤ 57 ms desktop, worst case 338 ms at 6×, hence off-thread.)*

**R2 Entry cap and lanes.**

| Lane | Box | Letter budget | Typical entries | Cell size at 360 px | When |
|---|---|---|---|---|---|
| phone (default) | 10×12 | **≤ 60** | about 8 × 7-letter or 10 × 5-letter | (360 − 16)/10 ≈ 34 px wide | always tried first |
| zoom | 13×13 | **61–72** | about 10 × 7-letter or 12 × 5–6-letter | ≈ 26.5 px, pinch zoom on | **automatic** at 61+ letters |
| large | 15×15 | **73–95** | about 12–15 × 6-letter | ≈ 22.9 px, **below the 24 px floor** | opt-in only (`rules.maxLane: "large"`), with a zoom-and-pan board; for desktop- or tablet-first remixes |

- Content format: **5–20 entries** (was 5–30); answers 3 letters up to the top lane's longest side (12 for the default lanes, 15 for large).
- If the total exceeds the active lane's budget, give a named error *before* searching (`buildCrossword`).
- The builder shows a live counter ("54 of 60 letters fit a phone grid; 72 with zoom").
- If the list has 3 or more 3-letter answers, show a hint: "short words cross poorly, so add a few longer words" (E5: the n = 5 row; E8: the young-learner list).

*(Changes §6.2 CONFIG `rules.maxCols/maxRows` → `rules.maxLane` (`"phone"` / `"zoom"` / `"large"`, default `"zoom"`), the "Content format" bullet (5–30 → 5–20 plus letter budget), the "hard cap 13×13 with pinch zoom" comment (kept, with 15×15 now opt-in), and the remix hook `rules.maxCols`. QB37: 15×15 at 360 px breaks the 24 px floor unless it is zoomed.)*

**R3 Definition of done, rewritten with measured targets.**
- **DoD 1** becomes:
  - 200 lists × n ∈ {5, 8, 10, 12, 15, 20, 30} × 3 boxes × 2 length profiles, plus the adversarial file;
  - **0 validator failures and 0 malformed errors** (met: 22,400 builds);
  - **at least 99% success for lists within the letter budget with n ≥ 8** (met: 99.4–100%);
  - over-budget lists get the named letter-budget error;
  - "impossible list" failures get the words-not-size message.
- **DoD 2** keeps 20 goldens, now in Node **and** Chromium (met with `makeRng`; redo with `PZ.rng.create`).
- **DoD 7** adds a check: the 13×13 lane at 360×640 keeps cells ≥ 24 px and the board, clue bar and keyboard fit. This is an estimate: 13 × 26.5 = 344 px of board plus about 165 px of keyboard (3 rows of 48 px keys) plus about 110 px of header and clue bar is about 620 px. **M**: the header and clue-bar heights are assumptions; verify in the emulator.

**R4 Codes carry the layout, and the decoder validates it.**
- Encode the normalised answers plus `l: [[row, col, dirBit], …]` per entry.
- On decode, run `sanitizeGift`, then `validateLayout`. If the result is invalid, rebuild with `cn:g1`, and say so only if the rebuild also fails.
- Fix `sanitizeGift`:
  - keep `l`;
  - fold accents with `normAnswer` *before* stripping non-A–Z (today Café → CAF);
  - reject answers under 3 or over 15 letters instead of silently keeping or truncating them.

*(Changes §6.2 "Content format", second bullet; USE code; QB7/QB57; DoD 4 should add a fixture "a code carrying a layout round-trips and validates".)*

**R5 Content checks** (`checkEntries`; part of `check()`, QB23/QB54). Make these named errors:
- `lostLetters`, i.e. letters `normAnswer` would drop (Æ Œ Ø Ł Þ Đ Ĳ, non-Latin);
- duplicates after folding;
- letter-disjoint groups;
- no shared letter;
- length limits per lane.

Also add an optional fold table (Æ→AE, Œ→OE, Ø→O, Ł→L, Þ→TH, Đ→D) as a "fix it for me" button. *(Changes §6.2 "Content format", first bullet.)*

**R6 Friendliness meter bands [D].** These are based on the E5 means.
- **Friendly:** at least 2.0 crossings per entry and no unchecked run longer than 4.
- **Typical:** 1.6–2.0 crossings per entry, or an unchecked run of 5.
- **Tough:** any entry with an unchecked run of 6 or more. Suggest "add a word that crosses X".

Do not expose `minCrossings` as a remix knob: at 2, 0–21% of lists build. *(Changes §6.2 "Difficulty tiers and grading", friendliness-meter bullet; remix hooks.)*

**R7 Shuffle layout.** "Shuffle" increments `layoutSeed`; seed s shows the s-th distinct layout, wrapping when there are fewer. If only one layout exists, the button says "This is the only layout at this size". *(Changes §6.2 "Daily / seed mode", seed sentence.)*

## Open questions

1. **Real-phone timing.** All phone numbers are 4× and 6× CPU throttling in desktop Chromium (the repo's proxy [S8]). Run `chromium-goldens.js`-style timing on one real mid-range Android and one older iPhone before release (QB59).
2. **Board height at 360×640.** The keyboard and clue-bar heights are estimates. If 10×12 gives cells under 32 px tall once the keyboard is shown, a 10×11 phone lane may suit better; its letter budget would need a new sweep (about 4 minutes with `bench.js`).
3. **Lists between 61 and 72 letters on the phone lane.** At 61–65 letters, 10×12 builds 80–95% of lists. Trying the phone lane first for 61–65 letters would keep more puzzles at 34 px cells at the cost of about 40 ms per failure. It is not measured whether players prefer that.
4. **A guided `minCrossings: 2` search.** It is not known whether a search that prunes toward 2 crossings could reach useful rates in 13×13 or 15×15, which would allow a "friendlier" lane.
5. **2×2 blocks.** The generator never builds them. Whether a 2×2-capable placement rule would raise capacity is unmeasured. The naive search can enumerate such layouts but is too slow for live use.

## Sources

- [S1] SYNTHESIS §6.2 and §7 — `/home/user/puzzle/research/SYNTHESIS.md` — the spec, its steps 1–5, DoD 1–11, QB7/9/19/37/57/60 — read: full (§6.2, §7)
- [S2] Word-puzzle engineering §2.4 — `research/algorithms/word-puzzles.md` — WP's description of the freeform layout; abstract-only use of S3 — read: full section
- [S3] C. Agarwal, R. K. Joshi, "Automation Strategies for Unconstrained Crossword Puzzle Generation", arXiv:2007.04663v1 (9 Jul 2020) — https://arxiv.org/abs/2007.04663 (PDF https://arxiv.org/pdf/2007.04663) — algorithm, pebble-and-sand ranking, victim/LIFO backtracking, permutation statistics, 45–55% utilisation, Harris 1990 citation — read: full (28 pages, `pdftotext`; figure contents described only by their captions and text)
- [S4] ENABLE word list via `dolph/dictionary` `enable1.txt` — https://github.com/dolph/dictionary — 172,823 words used for every random list (scratch copy) — read: file used directly
- [S5] `research/algorithms/number-latin-square/rng.js` — xmur3 + sfc32, `makeRng` with 12 warm-up draws — read: full
- [S6] `core/src/rng.js` (PZ.rng 0.1.0) — `create()` with 15 warm-up draws, `seed()` format — read: relevant parts
- [S7] `research/product/use-cases-workplace-education-gifts.code.js` — `normAnswer`, `sanitizeGift`, `encodeGift` — read: relevant parts and executed (E12)
- [S8] `research/engineering/qa-automation.md` §M3 and `html5-puzzle-engineering.md` [M4] — 4×/6× CPU throttling used as the phone proxy — read: relevant parts
- [S9] M. Luby, A. Sinclair, D. Zuckerman, "Optimal speedup of Las Vegas algorithms", Information Processing Letters 47 (1993) 173–180 — the restart schedule 1,1,2,1,1,2,4,… — read: not re-read here (standard reference). The schedule itself is checked by the code's output.
- [S10] A. L. Zobrist, "A New Hashing Method with Application for Game Playing" (1970) — XOR hashing of placement sets — read: not re-read here (standard technique)

## Experiment log

All commands were run from `/home/user/puzzle/research/synthesis/gap-1` unless a scratch path is given. ENABLE path: `/tmp/claude-0/s/745098434361/scratchpad/enable/enable1.txt` (override with `ENABLE=`).

- **E1** `node -e` on USE `normAnswer`: Café→CAFE, Straße→STRASSE, Æsir→SIR, Œuvre→UVRE, Ørsted→RSTED, Łódź→ODZ, Þór→OR, Đakovo→AKOVO, Ĳssel→SSEL, 東京→"".
- **E2** Scratch `explore.js` (100 lists, nat48, 10×12, greedy only), % fully placed:

  | Variant | n = 8 | n = 10 | n = 12 |
  |---|---|---|---|
  | spec | 63 | 3 | 0 |
  | area-first | 64 | 4 | — |
  | pebble | 44 | 1 | — |
  | random order | 79 | 4 | — |
  | 200 permutations | 78 | 8 | 0 |

  Mean words placed at n = 12 ranged from 8.8 to 9.5. Later search variants, at a 20k-node budget and n = 10:

  | Variant | n = 10 |
  |---|---|
  | branch-3 DFS (1.5k nodes, the first version) | 6% |
  | complete DFS, no restarts | 18% |
  | + Luby restarts (base 16 / 64 / 256) | 23% / 24% / 26% |
  | + dead-word pruning and transposition table | 25% (no restarts); 31% (base 64); 34% (base 256) |
  | least-constraining-value order (5k nodes) | 19% at 17 ms p50: dropped |
- **E3** `node test.js` → `39 passed, 0 failed`. Regressions caught during development, each now a test:
  - `minCrossings: 2` ignored (validator: "BASIL has 1 crossing, needs 2");
  - Shuffle giving 2 distinct layouts from 5 seeds;
  - the loose-box negative control.
- **E4** Scratch `budget.js` (100 lists, `restartBase` 256), success / p95:

  | Lists | 5k nodes | 20k | 60k | 200k |
  |---|---|---|---|---|
  | nat48 n = 9 | 72% / 10 ms | 81% / 35 ms | 89% / 104 ms | 91% / 353 ms |
  | nat48 n = 10 | 24% / 14 ms | 34% / 44 ms | 41% / 145 ms | 54% / 448 ms |
  | uni38 n = 12 | 31% | 44% | 50% | — |

  Scratch `mincross.js`: the `minCrossings: 2` rates in §2.8.
- **E5** `node bench.js run {nat48,uni38} {spec,prod} 200`, then `node bench.js table`. Results are in `results/*.json` (each per-list row is `[n, box, letters, ok, ms]`). The prod files were re-run single-process into scratch, matched in all 21/21 cells, and the single-process copy was kept for timing. Totals with the lane runs: 22,400 builds, 11,934 layouts, 0 validator failures.
- **E6** Scratch `oracle.js nat48 10x12 9,10,11,12 40 2000000`. The n = 9 row was run before the transposition table existed; n = 10–12 were run with it. Results are in §2.4.
- **E7** `node verify-infeasible.js` (family names; herbs control; 2×2 control) and `node verify-infeasible.js '[["short words 15 @15x15", [...], 15, 15]]'`. Scratch `xcheck.js 9 10 12 2 4000000` and `xcheck.js 10 10 12 3 4000000`: 2 proofs confirmed, 2 capped at 4M states, and the third n = 10 run stopped by hand.
- **E8** `node realistic.js` (§2.9). The NOBBY / LUCULENT / OLEA / HAP / KEX case comes from uni38 n = 5, list 6 in the 15×15 run.
- **E9** `node bench.js lanes {nat48,uni38} {zoom,large} 200` → `results/*-lanes-*.json`. Scratch `work.js` (run at a 1.5M-test cap): 26–47 ns per placement test, and failing builds took 40–64 ms whatever n was. At the shipped 1,000,000-test cap, failures take 28–41 ms at p50 (§2.5).
- **E10** `timeout 300 node chromium-goldens.js` → "HeadlessChrome/158.0.8127.88 - goldens identical to Node: 20/20; Math.random calls: 0", plus the throttled timings in §2.5.
- **E11** `node -e` loading `core/src/rng.js` and passing `rngFactory: PZ.rng.create` over `goldens.json` → "same outcome 20/20, identical layouts 4/19". The first draws for `cn:g1:abc:1` were 0.6426 (makeRng) and 0.9500 (PZ.rng).
- **E12** `sanitizeGift({ e:[["Café",…],["OX",…],["SUPERCALIFRAGILISTIC",…]], l:[…] })` → `{"v":1,…,"e":[["CAF",…],["OX",…],["SUPERCALIFRAGIL",…]]}`: the layout is dropped, Café becomes CAF, the 2-letter answer is kept and the long answer is truncated to 15.
