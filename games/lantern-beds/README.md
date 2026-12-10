# Lantern Beds: engine and content

Pure rules and content for **Lantern Beds**, a star-placement logic grid: light one lantern in every row, every column
and every bed, and lanterns never touch, not even at a corner. There is no UI here. Everything a page needs to play,
hint, check, share and remix a garden is a pure function on top of `PZ.rng`, `PZ.config` and `PZ.state` from `core/`.

Every claim below carries a mark: **H** measured or proved here by a test you can rerun; **M** measured here but
depends on the machine or a small sample; **L** a judgement or estimate, not measured.

| file | what it is |
|---|---|
| `engine.js` | the ENGINE block: `<script id="engine">` body (sets `globalThis.Engine`) and a Node module (`require`). ES2020, no dependencies, MIT notice kept. |
| `content.js` | the CONFIG block: `var CONFIG = {...}` (title, rule text, lanes, week, tutorials, story notes, all player words). Also a Node module (`{ CONFIG }`). |
| `test/run.js` | every Node test, with a pass/fail summary. `--slow`, `--write-goldens`, `--no-browser`, `--only=group,…`. |
| `test/audit/` | `contact-sheet.txt` and `.png` (20 boards per lane), `bench.txt` (timings). |
| `tools/feasibility.js` | tier reach per size (fills `REACH`). `tools/make-pool.js` builds `POOL`. `tools/bench.js`, `tools/contact-sheet.js`. |

## 1. Quick start

```js
// Node
require('../../core/src/rng.js'); require('../../core/src/config.js');       // defines globalThis.PZ
const Engine = require('./engine.js'), { CONFIG } = require('./content.js');
const cfg = PZ.config.check(CONFIG, Engine.SPEC).value;                       // 0 errors, 0 warnings (H)
const { daily, puzzle } = Engine.dailyBoard(PZ.rng, '2027-01-06', cfg.rules);
// daily  = { key: '2027-01-06', number: 3, weekday: 'wed', lane: 'standard', seed: 'lantern-beds:g1:daily:2027-01-06' }
// puzzle = { n: 7, beds: 'aaabbbb/aacccdd/…', solution: [...], tier: 3, tints: [...], lane: 'standard', … }
let s = puzzle.start;
s = Engine.apply(s, { type: 'cycle', r: 0, c: 0 });                           // empty -> dot
const h = Engine.hint(s, cfg.text);       // { kind: 'step', where: 'Look at bed C.', why: '…', pulse: [{r, c}], action }
s = Engine.apply(s, h.action);            // rung 4: apply the step (counts as help)
Engine.isSolved(s);                       // false until every bed is lit
```

In a page the three blocks load in this order: `<script id="config">` (content.js without its last line, which is
harmless anyway), `<script id="pz-core">`, `<script id="engine">`. `engine-test.mjs` passes on such a page with 0
errors and 0 warnings, 9/9 fault fixtures named with a CONFIG path, and 30/30 selfTest proofs, identical across two
fresh contexts (H, scratch harness page).

## 2. Public API

All randomness comes from an `rng` you pass in (`PZ.rng.create(seed)`); nothing reads `Math.random`, `Date` or the
clock (H: a test arms throwing tripwires on both). Searches are capped by attempts and nodes, never by time. Cells are
`r * n + c` inside the engine and `{r, c}` (0-based) in results. Units: rows `0..n-1`, columns `n..2n-1`, beds `2n..3n-1`.

### Puzzles

| call | returns |
|---|---|
| `generate(rng, { lane, lanes })` | a frozen puzzle. `lane` is a lane id (looked up in `lanes`, default `LANES`) or a lane object. Never null: after `maxTries` it takes a stored POOL board that fits, else the nearest-tier board it found, else tutorial 5. `puzzle.source` says which (`generated`, `pool`, `nearest`, `fallback`). |
| `generateIter(rng, opts)` | the same search as a generator; yields `{attempt, of}` after each attempt and returns the puzzle. For `PZ.rng.offThread`, whose no-Worker fallback slices generators. Same rng draws, same board (H). |
| `revive(clone)` | a puzzle that crossed a Worker (structured clone drops `.start` and the freeze) back to a full puzzle; re-checks the solution against the rules and throws if it is damaged (H). |
| `board({ beds, givens, id, name })` | a CONFIG garden as a puzzle. Throws `Error('beds has more than one solution.')` and the like. |
| `dailyBoard(PZ.rng, keyOrNumber, rules)` | `{ daily, puzzle }` for a date key `'YYYY-MM-DD'` or an archive number. |
| `daily(PZ.rng, keyOrNumber, rules)` | `{ key, number, weekday, lane, seed }`; `number` is `null` before `rules.dailyStart`. |
| `practiceSeed(PZ.rng, laneId, i)` | `'lantern-beds:g1:practice:<i>:<lane>'` |
| `poolBoard(rng)` | one of the 24 stored Expert boards (first Expert board of a visit, no wait; about 30 ms cold in Node, M). |

A puzzle is frozen and JSON-safe: `{ n, beds, givens, regions, letters, solution, tier, tierCounts, tints, lane,
source, attempts, fixed, id, name }`. `solution[y]` is the column of row y's lantern. `tints[bed]` is 0..3, a
4-colouring where beds that share an edge differ, and beds that meet at a corner too on 99.6% of maps (H, 2,000
maps). Beds are named a, b, c … in reading order, so a bed letter never gives away its lantern's row (the generator
numbers beds by row internally). `puzzle.start` (not enumerable) is the first state.

### Play state

A state is `{ p: puzzle, m: marks, help, revealed }`; `m` is a string, one character per square: `*` lantern, `x`
dot, `.` empty. States are never mutated. `apply(state, action)` returns a new state, the same object for a no-op, or
`null` for an invalid action, exactly as `PZ.state.history` expects (H: tested through `history` with `freeze: true`,
strokes, undo, replay and restart).

| action | effect |
|---|---|
| `{type: 'cycle', r, c, autoDots?}` | tap: empty -> dot -> lantern -> empty |
| `{type: 'lantern' \| 'dot', r, c, autoDots?}` | toggle (Space, X) |
| `{type: 'set', r, c, value: 'lantern' \| 'dot' \| 'empty'}` | set one mark |
| `{type: 'paint', r, c, value?: 'dot' \| 'empty'}` | a drag: adds (default) or clears dots; never touches lanterns; passing over a given is a no-op |
| `{type: 'primary' \| 'secondary' \| 'clear', r, c}` | `PZ.input.grid`'s `onAction` names, as they are: cycle, dot, set empty |
| `{type: 'step', lit, dots}` | rung 4 (the hint's `action`); `help + 1` |
| `{type: 'reveal'}` | rung 6; afterwards every move is `null` and the page shows no celebration |

`autoDots: true` (the Relaxed lane's default) also dots the eight neighbours of a new lantern. Givens never change.

| call | returns |
|---|---|
| `isSolved(s)` | n lanterns, one per row, column and bed, none touching |
| `check(s)` | rung 5: `{ cells: [{r, c, mark}], count }` marks that disagree with the solution |
| `conflicts(s)` | rule breaks for `rules.checking: "rules"`: `[{kind: row\|column\|bed\|touch\|full, unit, cells}]` (cached per state) |
| `conflictText(conflict, s, text)`, `checkText(count, text)`, `statusText(s, text)` | sentences from `CONFIG.text` |
| `progress(s)` | `{ lit, n, beds: ['a', …] (beds holding exactly one lantern), solved }` |
| `view(s, r, c, text?)` | a cell for `PZ.input.grid`: `{ mark, given, bed, letter, tint, region (tint + 1), filled, marked, empty, bad, revealed, spoken }`. No colours, no glyphs: the GAME adds `text`/`cls`. `spoken` is value-first ("lantern, given, bed A"); the grid appends the coordinates. |
| `hint(s, text, {autoDots})` | `{kind: 'mistake', cells, count, text}` when any mark is wrong (never a hint built on a wrong mark), else `{kind: 'step', tier, technique, where, why, pulse, action, step}`, or `{kind: 'solved'}` |
| `rung(s, k, text, opts)` | the ladder of SYNTHESIS §6.1: 1 `{text: where}`, 2 `{text: why}`, 3 `{cells}` to pulse, 4 `{action}` to apply, 5 Check `{cells, count, text}`, 6 `{action: {type: 'reveal'}}`. With a wrong mark, rungs 1–4 answer as rung 5 with `routed: true`. |

A player who only presses rung 4 solves every board from empty (H: 560 boards over four lanes; 1,600 with `--slow`),
and every correct partial board has a sound next hint (H: 240 random partial boards). Hint sentences are at most 140
characters (H: longest 114 over 8,085 traced steps). `Engine.hint` p95 is 0.6 ms in Chromium and 2.6 ms at 4× CPU
throttle (M).

### Solver, counter and editor tools

| call | returns |
|---|---|
| `countSolutions(n, regions, {givens, limit = 2, maxNodes = 2e6})` | `{count, solutions, nodes, aborted}`; aborted means "not proved unique" |
| `traceSolve(n, regions, {givens, maxTier, stopAfter, record})` | `{solved, maxTier, tierCounts, steps}`. Tiers: T1 single (a unit with one free square), T2 confinement, T3 attack (a lantern that would empty another unit), T4 pigeonhole (2 or 3 units), T5 trial (a lantern whose T1–T2 consequences empty a unit). Restarts at T1 after progress, so the tier is two-sided by construction, and `grade` re-checks it. |
| `grade(n, regions, {givens})` | `{count, unique, solved, maxTier, tierCounts, twoSided}` |
| `hintText(step, text, letters)`, `nextHint(n, regions, {lit, dots}, solution, opts)` | rung 1–2 words; the next step for any player marks |
| `suggestRepair(n, regions, {letters, where, givens, band, depth, rng})` | for a hand-painted garden: `{ok, status, phrase, message, moves, after}`; `message` reads like core's ("CONFIG.puzzles[0].beds has 2 solutions. Fix: move row 1, column 2 from bed a to bed b.") |
| `autoRepair(n, regions, {rng})` | multi-square repair for paintings with many solutions; requires a PZ rng (TypeError otherwise) |
| `verdict(n, regions, {text, lanes, givens, rng})` | the maker's one line: "One solution · Relaxed", "2 solutions: move row 1, column 2 to bed B" |
| `encode(puzzle)`, `decode(code)` | a board code carrying the garden itself (walls bitfield, base 36) and its givens; 44 characters at 8×8, 55 at 9×9 with givens (H), so it fits a `#play-<code>` route to 9×9. `decode` never throws: `{ok: false, reason}`. |
| `bedColouring`, `canonical`, `relabel`, `parseBeds`, `validateBeds`, `formatBeds`, `parseGivens`, `formatGivens`, `validateGivens`, `givensProblem`, `borderMoves`, `applyMoves`, `fill`, `noteFor(story, number)` | helpers |
| `SPEC`, `TEXT`, `LANES`, `WEEK`, `POOL`, `GEN`, `APP`, `version` | for `PZ.config.check` and the page |
| `selfTest(config, PZ)` | `[{ref, name, ok, detail}]`, 30 proofs in about 230–320 ms in Node, 200–265 ms in Chromium, 0.85 s at 4× throttle (M); engine-test.mjs runs it, the page need not |

## 3. Wiring a page (core/API.md §2.4 shape)

```js
PZ.config.guard(function main() {
  const cfg = PZ.config.load(CONFIG, Engine.SPEC);            // a bad CONFIG: overlay with the messages below, then stop
  const R = PZ.rng, rules = cfg.rules, text = cfg.text, stage = shell.els.stage;  // shell: PZ.shell.init(...) as in §2.4
  const toCell = (v) => Object.assign(v, { text: '', cls: 'mark-' + v.mark });     // GAME: glyphs, tint classes, letters
  let hist = null, grid = null, lane = null, paintValue = 'dot';

  // Today's board. Relaxed and Standard run live (p95 under 20 ms at 4x throttle, M); Tricky and Expert go off thread.
  function makeBoard(job) {                                    // job: { daily } | { lane, i }
    const d = job.daily ? Engine.daily(R, job.daily, rules) : null;
    const laneId = d ? d.lane : job.lane, seed = d ? d.seed : Engine.practiceSeed(R, laneId, job.i);
    lane = rules.lanes.find((l) => l.id === laneId);
    if (laneId === 'relaxed' || laneId === 'standard') return Promise.resolve(Engine.generate(R.create(seed), { lane: laneId, lanes: rules.lanes }));
    return R.offThread(function* (input) {                     // Worker, or 8 ms slices without one
      return yield* Engine.generateIter(PZ.rng.create(input.seed), { lane: input.lane, lanes: input.lanes });
    }, { seed, lane: laneId, lanes: rules.lanes }, { scripts: ['pz-core', 'engine'], timeoutMs: 20000 })
      .then(Engine.revive)
      .catch(() => (laneId === 'expert' ? Engine.poolBoard(R.create(seed)) : Engine.generate(R.create(seed), { lane: laneId, lanes: rules.lanes })));
  }
  // First Expert board of a visit: Engine.poolBoard(R.create(seed)) at once, while the next one is made off thread.

  function start(puzzle, saved) {
    hist = PZ.state.history(Engine.apply, puzzle.start);
    if (saved) hist.replay(saved.moves);
    grid = grid || PZ.input.grid(stage, {
      rows: puzzle.n, cols: puzzle.n, label: text.title + ' board',
      cell: (r, c) => toCell(Engine.view(hist.state, r, c, text)),
      onAction: (r, c, name) => { hist.dispatch({ type: name, r, c, autoDots: lane.autoDots }); },
      drag: 'paint',
      onStrokeStart: (r, c) => { paintValue = hist.state.m[r * puzzle.n + c] === 'x' ? 'empty' : 'dot'; hist.beginStroke(); },
      onStrokeCell: (r, c) => { hist.dispatch({ type: 'paint', r, c, value: paintValue }); },
      onStrokeEnd: () => { hist.endStroke(); }, onStrokeCancel: () => hist.cancelStroke(),
      commands: { undo: () => hist.undo(), redo: () => hist.redo(), status: () => Engine.statusText(hist.state, text),
        hint: () => Engine.rung(hist.state, 1, text).text, check: () => Engine.rung(hist.state, 5, text).text },
    });
  }
  // Hint button: rungs 1 -> 2 -> 3 (pulse cells) -> 4 (hist.dispatch(r.action)) on repeated presses; Check = rung 5
  // (outline r.cells); Reveal = rung 6 behind a confirm, then hist.dispatch({type: 'reveal'}).
  // On solve (Engine.isSolved, why 'do' or 'commit'): story.solved, or story.helped when state.help > 0;
  // a revealed board gets neither and no celebration. The daily note: Engine.noteFor(cfg.story, daily.number);
  // show note.a with the board and note.b after the solve. Share a board: '#play-' + Engine.encode(puzzle).
});
```

Daily scheme (H): one board per local date, seeded `PZ.rng.daily.seed('lantern-beds', 1, key)` (exactly
`'lantern-beds:g1:daily:YYYY-MM-DD'`). The lane follows `rules.week`: Monday and Tuesday Relaxed, Wednesday and
Thursday Standard, Friday and Saturday Tricky, Sunday Standard (a gentle week that peaks before the weekend and lands
softly). Expert is practice only. Archive numbers count from `rules.dailyStart` (2027-01-04 is #1; earlier dates are
previews with `number: null`); changing `dailyStart` renumbers the archive but never changes a board. The tutorials
come first, in CONFIG order; a new player who arrives on a Friday or Saturday should be offered a Relaxed practice
board before the Tricky daily (L: page decision; the progression lint below covers tutorials + Relaxed).

## 4. CONFIG: what a remixer may change

`PZ.config.check(CONFIG, Engine.SPEC)` refuses anything unsafe with the path and a fix (H: 9 engine-test fixtures and
23 named faults in `test/run.js`, each with its exact message).

| field | safe to change | notes |
|---|---|---|
| `text.*` | yes, all of it | every player word. `{slots}` must stay: "CONFIG.text.hint.single must keep {spot}." `text.rule` at most 120 words. Hint sentences should stay under 140 characters. `text.lanes` needs a name for every lane. Add the GAME's own UI keys to `Engine.TEXT` (one line each). |
| `theme.*` | yes | hue 0–360, ground, light/dark colour overrides by `PZ.theme.TOKENS` name, radius 0–24, font list. The values here are placeholders for the art director. |
| `rules.archiveDays`, `daily`, `hints`, `checking`, `timer`, `bedLetters`, `maker`, `symbol`, `teamFeatures` | yes | page switches; the engine never reads them |
| `rules.week` | yes | any non-practice lane per weekday |
| `rules.dailyStart` | yes, with care | renumbers the archive (boards stay) |
| `rules.lanes` | yes, checked | size 5–10, tiers [lo, hi], maxTries 1–5000, practiceOnly, autoDots. A band the generator never reaches at that size, or reaches too rarely for maxTries (99% within maxTries, from `REACH`), is refused with the maxTries it needs. Changing a lane changes its boards. |
| `story.*` | yes | mode full/short/off (the puzzle never reads it: H), hook ≤ 70 characters and 12 words, solved/helped ≤ 90, notes `{id, a, b}` with `a + " " + b` ≤ 90 characters, no links |
| `puzzles` (between the `/*PUZZLES*/` markers) | yes, checked | `{id, name, beds, givens?, tier?}`. Refused with a one-move fix when not unique ("has 2 solutions. Fix: move row 1, column 2 from bed a to bed b."), not solvable by reasoning, or not at its `tier` ("Or set tier: 2."); the same garden twice (turned or mirrored) is refused. |
| `shareUrl` | yes | "" or an https address |
| `Engine.GEN`, `POOL`, `GOLDEN`, `REACH`, generator code | no | changing the generator changes every board: add 1 to GEN, rerun `tools/make-pool.js --write` and `test/run.js --write-goldens` |

## 5. Measured numbers

Machine: 4-core Intel Xeon @ 2.30 GHz, Node v22.23.5, headless Chromium 158 (Playwright). Phones will be slower (L).

| what | value | mark |
|---|---|---|
| `engine.js` | 86,568 B raw (84.5 KiB), 28,421 B gzip | H |
| `content.js` | 11,350 B raw (11.1 KiB), 4,174 B gzip | H |
| engine + content | 95.6 KiB raw, 31.8 KiB gzip: **over the 40 KiB raw target** (see open issues) | H |
| Node `generate` p50 / p95 (300 practice seeds per lane) | Relaxed 0.8 / 3.7 ms, Standard 1.0 / 4.6 ms, Tricky 5.1 / 21.4 ms, Expert 26.3 / 125.7 ms (1,000 seeds: Expert 35 / 147 ms) | M |
| Chromium main thread, unthrottled | Relaxed 0.9 / 4.5, Standard 1.1 / 4.6, Tricky 6.7 / 27.4, Expert 31.6 / 122.9 ms | M |
| Chromium main thread, 4× CPU throttle (CDP; does not reach Workers) | Relaxed 3.8 / 17.8, Standard 4.6 / 18.7, Tricky 26.1 / 109.9 (max 163), Expert 133.6 / 525 (max 887) ms | M |
| 365 dailies 2027-01-01..2027-12-31 (Node `dailyBoard`) | Relaxed p95 3.1 ms, Standard p95 5.8 ms, Tricky p95 36 ms (max 55); whole year 1.7 s | M |
| `engine.js` parse + eval | 1.6 ms, 9.4 ms at 4× | M |
| `PZ.config.check(CONFIG, SPEC)` | 1.4 ms, 5.8 ms at 4× (it proves the five tutorials) | M |
| `suggestRepair` depth 2 on a painted 8×8 | p95 16 ms, 79 ms at 4× | M |
| `PZ.rng.offThread(generateIter)` incl. Worker start | Relaxed 24 ms, Tricky 28 ms, Expert 86–93 ms (seed 1 and 2); sliced fallback the same bytes | M |
| attempts per board | Relaxed p50 6 / p95 28, Standard 5 / 18, Tricky 14 / 55, Expert 70 / 300 (maxTries 200 / 200 / 600 / 2000) | H |
| tier reach per 1,000 attempts (T1..T5) | 6×6: 28, 74, 286, 61, 20; 7×7: 10, 43, 141, 64, 13; 8×8: 2, 21, 60, 51, 9 | M (4,000 attempts a size) |

Quality results (H, `test/run.js`):

- 365 dailies from 2027-01-01: every one unique (counter with a 1e8-node cap, never aborted), two-sided in its lane
  band, generated (0 fallbacks), no two the same garden turned or mirrored; the closest same-size pair still differs
  in 14.3% of its bed walls; at most two one-square beds on any daily.
- 200 practice seeds per lane (1,000 with `--slow`): all unique, two-sided, in band, distinct, 0 fallbacks.
- Golden boards: 9 seeds rebuild in Node and selfTest; 19 full puzzles are byte-identical in headless Chromium
  loading `core/dist/pz-core.js` + `engine.js`, and `PZ.rng.offThread(generateIter)` gives the same bytes in a Worker
  and in the no-Worker fallback.
- Parity: the trace equals the research `humanSolve` and the gap-2 kit trace on 1,000 boards; `generate` equals the
  research generator on 160 seeds (beds, solution, attempts). The research seed `lantern:g1:practice:19:relaxed`
  still rebuilds tutorial 5.
- Every traced step on 520 boards (10,548 steps, all five techniques) is sound; each stated reason re-checks; every
  T5 trial is confirmed by a separate T1+T2 closure written apart from the engine.
- Counting with givens equals a separate brute force on 400 cases; true marks never raise the tier (240 boards).
- One-slip gardens: one move fixes 100/100 at 6×6 and 8×8, every fix re-proved by brute force.
- The five tutorials ship verbatim from gap-2 and are re-proved (one solution by brute force with and without givens,
  stated tier, two-sided, teaching moment is the first deduction); `lintProgression` is clean on tutorials + the next
  three Relaxed boards.
- Contact sheet (`test/audit/contact-sheet.png`, 80 boards, checked by eye): no blank, pre-solved or repeated board;
  closest pair in a lane differs in 22% of walls; Relaxed boards are T1 (8/20) or T2 (12/20), and a T1 board is a
  chain of single-square deductions from one small bed, which is the gentle Monday on purpose (L).
- Words: 36 two-part notes (longest 84 characters with both halves), present tense, British spelling, no exclamation
  marks, no emoji; `name-lint.mjs --text` PASS (0 fail, 0 warn) on all CONFIG words and on the engine comments.

## 6. Running the tests

```
timeout 600 node games/lantern-beds/test/run.js            # 18 groups, 1,473 checks, 45 s here (M)
timeout 600 node games/lantern-beds/test/run.js --slow     # 1,000 seeds per lane, 400 hint players per lane: 104 s
node games/lantern-beds/tools/bench.js 300                 # timings -> test/audit/bench.txt
node games/lantern-beds/tools/contact-sheet.js --png       # 20 boards per lane -> test/audit/
```

## 7. Decisions

- One generator, vendored from the research one with its rng draws unchanged, so research seeds and gap-2 numbers
  carry over (H: parity tests). The fast path (`record: false`) replaces the separate human solver.
- Tricky `maxTries` is 600 (research default 200): only an aborted search sees it; successful boards are unchanged.
- Beds are relabelled in reading order in every puzzle; CONFIG keeps the painter's letters for editor messages.
- POOL lives in engine.js (24 Expert boards, 1.6 KB), proved by selfTest; each board is re-proved on first use only.
- Every player-facing sentence is a CONFIG.text template; the engine keeps only editor-facing English (like core).
- Story notes sit inside `story`, so engine-test's content fixtures land on `puzzles`.

## 8. Open issues

1. **Size.** 95.6 KiB raw with content, against a 40 KiB target; the page's game part warns at 100 KiB, so GAME + CSS
   will push the page over that line (L). Comments are 14 KB of engine.js. Measured cut options: strip comments in the
   page build (-14 KB), drop `autoRepair` and `verdict` if the maker is cut (about -5 KB), shorten selfTest (11 KB).
   I did not cut features without a decision.
2. **Expert on the main thread** is 525 ms p95 at 4× (M): it must run through `offThread`, with `poolBoard` for the
   first board of a visit. Tricky is 110 ms p95 at 4× on the main thread: off thread recommended.
3. **UI text keys** for the GAME (buttons, win panel, maker labels) are not in `TEXT` yet; the shell builder adds one
   line each so `PZ.config.check` knows them.
4. **Theme** values are placeholders (hue 40) for the art director; `symbol` is a page switch the engine ignores.
5. **Real-phone timings** are not measured (L); CDP throttling is only an approximation and does not reach Workers.
6. A first visit on Friday or Saturday meets a Tricky (T4) daily right after T2 tutorials: offer Relaxed practice first.
7. `poolBoard` costs about 30 ms cold in Node (one T5 trace plus first-run JIT; M).
