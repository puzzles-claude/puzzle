# Lantern Beds: engine and content

Pure rules and content for **Lantern Beds**, a star-placement logic grid: light one lantern in every row, every column
and every bed, and lanterns never touch, not even at a corner. There is no UI here. Everything a page needs to play,
hint, check, share and remix a garden is a pure function on top of `PZ.rng`, `PZ.config` and `PZ.state` from `core/`.

Every claim below carries a mark: **H** measured or proved here by a test you can rerun; **M** measured here but
depends on the machine or a small sample; **L** a judgement or estimate, not measured.

| file | what it is |
|---|---|
| `engine.js` | the ENGINE block: `<script id="engine">` body (sets `globalThis.Engine`) and a Node module (`require`). ES2020, no dependencies, MIT notice kept. |
| `content.js` | the CONFIG block: `var CONFIG = {...}` (title, rule text, lanes, week, tutorials, the Moth Book notebook, theme inputs, all player words). Also a Node module (`{ CONFIG }`). |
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
// daily  = { key: '2027-01-06', number: 31, weekday: 'wed', lane: 'standard', seed: 'lantern-beds:g1:daily:2027-01-06' }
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
| `encode(puzzle)`, `decode(code)` | a board code carrying the garden itself (walls bitfield, base 36) and its givens; 44 characters at 8×8, 55 at 9×9 with givens (H), so it fits a `#play-<code>` route to 9×9. `decode` never throws: `{ok: false, reason}`; since round 1 it also refuses a well-formed code whose garden has no answer, two answers or needs a guess (`reason: 'unsolvable'`), so a crafted `#play-` link cannot reach the error box. |
| `bedColouring`, `canonical`, `relabel`, `parseBeds`, `validateBeds`, `formatBeds`, `parseGivens`, `formatGivens`, `validateGivens`, `givensProblem`, `borderMoves`, `applyMoves` | helpers |
| `fill(template, vars)` | a `CONFIG.text` template with its `{slots}` filled: `fill(text.ui.meter, {lit: 4, n: 7})` -> "4 of 7 lanterns" |
| `noteFor(notebook, number)` | the note `{id, a, b, tally?}` for daily #number: `notebook.notes[(number - 1) % notes.length]`; `null` when the notebook is off or absent, or for a preview (`number` null). The page shows none on tutorials, practice boards or codes. |
| `weekdayGuard(PZ.rng, rules, notebook)` | `null`, or the editor warning when the notes are whole weeks (a multiple of 7) and `rules.dailyStart` is not a Monday: "CONFIG.rules.dailyStart is a Tuesday, so the notes land on other weekdays than written. Fix: use a Monday such as 2026-12-07." The page pushes it to `__qa.warnings` and the console. |
| `SPEC`, `TEXT`, `LANES`, `WEEK`, `POOL`, `GEN`, `APP`, `version` | for `PZ.config.check` and the page; `TEXT.ui` lists the page's own text keys with their slots |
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
  // On solve (Engine.isSolved, why 'do' or 'commit'): notebook.solved, or notebook.helped when state.help > 0;
  // a revealed board gets neither and no celebration. The daily note: Engine.noteFor(cfg.notebook, daily.number);
  // show note.a with the board and note.b after the solve; note.tally (optional) is the card title
  // (fill(text.ui.morningTally, {tally})), the share line and the moth count (parseInt(note.tally, 10)).
  // Share a board: '#play-' + Engine.encode(puzzle).
});
// Theme: PZ.theme.init({ prefs, theme: cfg.theme, regions: 4 }). regions: 4 matters: the beds use region-1..4, and
// with core's default 8 the generated region-6 sits too close to region-4 in dark mode (audit ΔE 0.025 < 0.03).
// Weekday guard, once at load: const w = Engine.weekdayGuard(PZ.rng, rules, cfg.notebook); if (w) warn it.
```

**No leak (H).** Everything the page may show before Check, Hint, Reveal or the solve comes from the player's own
marks: `view`, `conflicts`, `progress`, `statusText`, `isSolved` and the meter (`progress(s).lit / n`, capped at 92%
until `isSolved`). `test/run.js` (state group) runs 60 mark patterns on each of five boards, against the puzzle and a
twin whose stored solution is wrong, and requires identical output; it fails on an engine whose `view` flags wrong lanterns or whose
`progress` counts right ones. Only `check`, `hint`, `rung` and `{type: 'reveal'}` read `puzzle.solution`.

Daily scheme (H): one board per local date, seeded `PZ.rng.daily.seed('lantern-beds', 1, key)` (exactly
`'lantern-beds:g1:daily:YYYY-MM-DD'`). The lane follows `rules.week`: Monday and Tuesday Relaxed, Wednesday and
Thursday Standard, Friday and Saturday Tricky, Sunday Standard (a gentle week that peaks before the weekend and lands
softly). The lanes are named Still night, Warm night, Thundery night and New moon (`text.lanes`). Expert is practice
only. Archive numbers count from `rules.dailyStart`: 2026-12-07, a Monday, is night 1 (2026-12-10 is night 4; earlier
dates are previews with `number: null`). Changing `dailyStart` renumbers the archive but never changes a board (H: 14
dailies compared under 2026-12-07 and 2027-01-04). With a Monday start each of the 35 notes keeps the weekday it was
written for: Mondays get notes 1, 8, 15, 22 and 29, Fridays and Saturdays are always Thundery nights (H: a 365-night
sweep). The tutorials come first, in CONFIG order; a new player who arrives on a Friday or Saturday is offered a still
night first (JUDGE.md 3.11 step 4, a page feature; the progression lint below covers tutorials + Relaxed).

## 4. CONFIG: what a remixer may change

`PZ.config.check(CONFIG, Engine.SPEC)` refuses anything unsafe with the path and a fix (H: 9 engine-test fixtures and
31 named faults in `test/run.js`, each with its exact message).

| field | safe to change | notes |
|---|---|---|
| `text.*` | yes, all of it | every player word. `{slots}` must stay: "CONFIG.text.hint.single must keep {spot}." `text.rule` at most 120 words. Hint sentences should stay under 140 characters. `text.lanes` needs a name for every lane. `text.ui` holds the page's own 59 keys (buttons, kickers, the card and its share alt text, Gran's list, settings, the offer, the loupe tip, How to play, credits, the warm-night step, the stuck offer, tomorrow's line), each one line in `Engine.TEXT.ui` with its slots: `meter` {lit} {n}, `kickerDaily` {n} {lane}, `kickerPreview` and `kickerPractice` {lane}, `kickerTutorial` {name} {i} {count}, `kickerCode` {size}, `morningTally` {tally}, `logColophon` {done} {total}, `manyHints` {n}, `alt` {title} {kicker} {time} {hints}, `altTally` {tally}, `move` {verb} {mark} {cell}, `logPage` {n} {total}, `doneToday` {lane}. A new UI key goes in `Engine.TEXT.ui` too. |
| `theme.*` | yes | core 0.2's five world inputs `band`, `tile`, `ink`, `fill`, `glow` as `"#rrggbb"` or `"oklch(L C h)"`; dark mode derives from them. `light` / `dark` take an input or a `PZ.theme.TOKENS` name exactly as core reads it, so the bed tints are `"region-1"`..`"region-4"` (quoted; `region1` is refused with that fix). `hue` 0–360 (only when there is no band), `ground`, `radius` 0–30, `font` one family name or "". The shipped world is night umber and actinic violet (JUDGE.md 3.2); core gives it 0 notes and a clean audit with `regions: 4` (H). |
| `rules.archiveDays`, `daily`, `hints`, `checking`, `timer`, `bedLetters`, `teamFeatures` | yes | page switches; the engine never reads them. `maker` and `symbol` left the SPEC in round 1 (the page read neither): a CONFIG that still sets them gets "is not a setting this game reads" in `__qa.warnings`. |
| `rules.week` | yes | any non-practice lane per weekday |
| `rules.dailyStart` | yes, with care | renumbers the archive (boards stay) |
| `rules.lanes` | yes, checked | size 5–10, tiers [lo, hi], maxTries 1–5000, practiceOnly, autoDots. A band the generator never reaches at that size, or reaches too rarely for maxTries (99% within maxTries, from `REACH`), is refused with the maxTries it needs. Changing a lane changes its boards. |
| `notebook.*` | yes | The Moth Book. Not `story`: a top-level `story` key makes `build-page.mjs` add the 18.6 KiB pz-story block, and `check-page.mjs` fails the page without it; `CONFIG.story` is now named as unread. mode short/off ("full" left the SPEC in round 1: it read the same as short; the puzzle never reads the mode: H), hook ≤ 70 characters and 12 words, solved/helped ≤ 90, notes `{id, a, b, tally?}` with `a + " " + b` ≤ 90 characters and `tally` ≤ 24 ("24 moths, 11 kinds", its first number is the moth count), no links. With whole weeks of notes (a multiple of 7), keep `rules.dailyStart` on a Monday, or `weekdayGuard` warns. |
| `puzzles` (between the `/*PUZZLES*/` markers) | yes, checked | `{id, name, beds, givens?, tier?}`. Refused with a one-move fix when not unique ("has 2 solutions. Fix: move row 1, column 2 from bed a to bed b."), not solvable by reasoning, or not at its `tier` ("Or set tier: 2."); the same garden twice (turned or mirrored) is refused. |
| `shareUrl` | yes | "" or an https address |
| `Engine.GEN`, `POOL`, `GOLDEN`, `REACH`, generator code | no | changing the generator changes every board: add 1 to GEN, rerun `tools/make-pool.js --write` and `test/run.js --write-goldens` |

## 5. Measured numbers

Machine: 4-core Intel Xeon @ 2.30 GHz, Node v22.23.5, headless Chromium 158 (Playwright). Phones will be slower (L).

| what | value | mark |
|---|---|---|
| `engine.js` | 89,036 B raw (86.9 KiB), 29,328 B gzip; comments stripped (`core/build.js` `stripInline`, as the page build inlines it) 74,554 B (72.8 KiB, cap 73.5), 23,111 B gzip | H |
| `content.js` | 14,096 B raw (13.8 KiB), 5,368 B gzip; the CONFIG block (no module line, comments kept) 14,007 B (13.7 KiB, cap 14.5), 5,318 B gzip; comments stripped 11,563 B | H |
| engine (stripped) + CONFIG block | 86.5 KiB, 27.8 KiB gzip: the page's game part warns at 100 KiB once GAME and CSS are added (JUDGE.md 3.15: unavoidable, cap 120) | H |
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
  still rebuilds the old tutorial 5, kept as the generator's last-resort board (`FALLBACK`).
- Every traced step on 520 boards (10,548 steps, all five techniques) is sound; each stated reason re-checks; every
  T5 trial is confirmed by a separate T1+T2 closure written apart from the engine.
- Counting with givens equals a separate brute force on 400 cases; true marks never raise the tier (240 boards).
- One-slip gardens: one move fixes 100/100 at 6×6 and 8×8, every fix re-proved by brute force.
- Tutorials 2-4 ship verbatim from gap-2. Tutorial 1 is seed 1975 of `tools/make-first-light.js`, a 5×5 with
  irregular beds, all T1; since round 4 its one open square is the lantern of the bed with a colour of its own (the
  tool's rule; it prints the shipped line byte for byte). Tutorial 5 (round 4) is seed 18140 of
  `tools/make-first-garden.js`: the same seeded search (`Engine.attempt`, seeds `lantern-beds:g1:tutorial:5:<i>`),
  filtered for a 6×6, max T3, two-sided, exactly one attack step on a bed, a why that fits two caption lines. All five
  are re-proved (one solution by brute force with and without givens, stated tier, two-sided, teaching moment
  present); `lintProgression` is clean on tutorials + the next three Standard (T3) boards. `notebook.tutorials`
  gives each tutorial its own card line, and none repeats `solved` or `helped`.
- Contact sheet (`test/audit/contact-sheet.png`, 80 boards, checked by eye): no blank, pre-solved or repeated board;
  closest pair in a lane differs in 22% of walls; Relaxed boards are T1 (8/20) or T2 (12/20), and a T1 board is a
  chain of single-square deductions from one small bed, which is the gentle Monday on purpose (L).
- Words: the 35 Moth Book notes of JUDGE.md 3.12 J9 (longest 89 characters with both halves), each with a tally
  "N moths, K kinds" (singular at 1, K ≤ N, ≤ 24 characters); the longest result card (kicker, "Morning: {tally}", a,
  b) is 29 words, 143 characters (cap 60 words); present tense, British spelling, no exclamation marks, no emoji;
  `name-lint.mjs --text` PASS (0 fail, 0 warn) on all CONFIG words (the 60 UI keys included) and on the engine comments.
- Theme: core's palette with the shipped inputs and `regions: 4` gives 0 notes and a clean audit in all four sets. The
  board is a night garden in both modes (round 3): the page gives the board core's dark tokens, so CONFIG has no light
  tints; ink on the beds is 7.3–9.7:1, gravel paths 4.6–6.1:1, and a dark kerb under each path keeps every path sample
  under lantern light at 3.35:1 or more (first frame, idle demo, solves, How to play; round 4). High contrast keeps core's light board.
- `engine-test.mjs` on a scratch page (config, `core/dist/pz-core.js`, engine): PASS, 0 fail, 0 warn; 9/9 fault
  fixtures named with a CONFIG path; 30/30 selfTest proofs, identical across two fresh contexts.

## 6. Running the tests

```
timeout 900 node games/lantern-beds/test/run.js            # 18 groups, 1,513 checks, 44 s here (M)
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
- The daily notes sit inside `notebook` (an object, so engine-test's content fixtures land on `puzzles`), never in a
  top-level `story`: core and the page build read that key as a PZ.story page (JUDGE.md 3.13 E1).
- The weekday guard is an engine function (`weekdayGuard`), so its exact message is tested here and the page only
  forwards it.
- Goldens: unchanged. The Moth Book build changes no generator, GEN, POOL or golden (JUDGE.md 3.13); `GOLDEN` and the
  19 Chromium digests are byte-identical to before. `dailyStart` moved to 2026-12-07, which renumbers nights only.
- `CONFIG.theme.font` now follows core 0.2 (one family name, at most 40 characters, as `PZ.theme.init` accepts), like
  `radius` 0–30 (E3); the old pattern allowed "Georgia, serif", which core 0.2 would refuse with a warning.
- The CONFIG comments lost their column padding (838 B) to stay inside 14.5 KiB with room for the page's own keys;
  every comment word is kept.

## 8. Open issues

1. **Size.** Engine stripped 73.3 of 73.5 KiB and CONFIG 15.6 of 16 KiB (`test/run.js` size group enforces both
   caps; CONFIG's cap moved from 14.5 to 16 KiB with the round-1 owner ruling that re-based the game part to 137 KiB); the game part will pass the 100 KiB warning line once GAME and CSS are added, as JUDGE.md 3.15 expects.
   With `rules.maker: false`, dropping `autoRepair` and `verdict` would save about 5 KB, but `text.verdict` is still
   required by `TEXT` and the maker may return (JUDGE.md: if the UI lands under 24 KiB), so both stay for now.
2. **Expert on the main thread** is 525 ms p95 at 4× (M): it must run through `offThread`, with `poolBoard` for the
   first board of a visit. Tricky is 110 ms p95 at 4× on the main thread: off thread recommended.
3. **UI text keys:** the 30 J8 keys are in `TEXT.ui`. The page's share and alt lines, hint-count variants, the loupe
   caption and the solve's live-region line (JUDGE.md 3.8–3.10, 3.14) are not; the UI build adds one line each.
4. **Theme:** the page must call `PZ.theme.init` with `regions: 4` (see section 3). Since round 3 the board is a
   night garden in both modes and the light tints are gone; the offer buttons are "Try a still night" and "Play this
   one" (story editor).
5. **Real-phone timings** are not measured (L); CDP throttling is only an approximation and does not reach Workers.
6. A first visit on Friday or Saturday meets a Tricky (T4) daily right after the tutorials: the page offers a still
   night first (JUDGE.md 3.11 step 4; words in `text.ui.offer*`). Since round 4 tutorial 5 teaches attack (T3), so
   the T3 nights (Wednesday, Thursday, Sunday) follow on from it.
7. `poolBoard` costs about 30 ms cold in Node (one T5 trace plus first-run JIT; M).
