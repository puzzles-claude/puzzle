# Engineering puzzle games as single-file HTML artifacts

_Scope: architecture, rendering, input, animation, persistence and sandbox realities for puzzle templates that run as one HTML document in the claude.ai artifact frame (phones from 360 px to 1240 px desktop). · Researched 2026-12-10 · Confidence legend: **H** = primary source read in full or measured here; **M** = primary source but indirect or measured only in an emulated setup; **L** = inference or a single secondary source._

Companion files in this folder (tested code; the report quotes from them):

- `html5-puzzle-engineering.code.js`: the pure-logic core. It has no DOM access, so it runs in the page, in a Worker and in node. Run `node html5-puzzle-engineering.code.js` and it executes its self-test.
- `html5-puzzle-engineering.dom.js`: browser helpers (canvas, pointer, keys, sound, workers, boot, autosave, theme, dialogs, FLIP), exercised in headless Chrome 158 via Playwright 1.63 ([M1] to [M5]).

Measurement labels: **[M1]** input tests (mouse, CDP touch, keyboard), **[M2]** sandboxed-iframe tests, **[M3]** user-activation timing, **[M4]** rendering cost benchmark, **[M5]** layout test, **[M6]** node tests. All ran in this sandbox: headless Chrome 158.0.8127.88 on a 4-core Xeon at 2.3 GHz, and node 22.23.5. These numbers are indicative, not phone measurements.

---

## TL;DR

1. **Split every template into a pure core plus thin I/O layers**, following Simon Tatham's split: *params* (CONFIG), *description* (givens), *state* (undoable), *ui* (cursor, mode, counters; not undoable) and *drawstate* (renderer cache) [S1] H. Every move is a small serialisable action applied by one pure `apply(state, action)`, so undo, saves, replays, hints and Worker solvers share one code path [S1][S27][S29] H.
2. **Undo is a stack of immutable states; the save is an action log.** A 50×50 copy-on-write took 0.6 to 2.4 µs. 1,000 snapshots took 20.1 MB as plain arrays in node but 2.5 to 2.7 MB as strings or `Uint8Array`s [M6] H. In Chrome 158, which compresses V8 pointers, the plain arrays took 10.1 MB [V7][S51] H (corrected in verification). Group a drag into one step, make Restart undoable [S42] H, and keep mistake and hint counters outside undo [S1] H. The undo limit must not trim the saved move log: the original `createHistory` did, and the bug is fixed in `code.js` (corrected in verification).
3. **Persist the puzzle description, not only the seed.** Tatham's seeds are "not guaranteed to produce the same result" across versions [S2] H. Put a generator version in the seed string. Save `{app, v, gen, savedAt, data}`, migrate step by step, refuse newer versions, and back up unreadable saves [S28] H.
4. **Default PRNG: `sfc32` seeded by `xmur3(string)`.** It passes PractRand and BigCrush; `mulberry32` skips about a third of 32-bit outputs [S3] H. Never shuffle with `sort(() => rng() - 0.5)`, and keep generators off `Math.sin`/`exp`/`pow`: both are implementation-defined [S46] H.
5. **Count daily-puzzle days with `Date.UTC(y, m, d)`.** `floor((localMidnight − epoch) / 86400000)` gave 8 and 9 March 2026 the same day number in New York and skipped one in November [M6] H.
6. **Pick the renderer by board size and per-frame churn.** Updating all cells of 50×50 at 6× CPU throttling cost 19.6 ms (DOM), 31.1 ms (SVG) and 3.1 ms (Canvas 2D) [M4] M. Use DOM up to about 15×15, SVG for lines, loops and hexes up to about 30×30, Canvas beyond, and WebGL only for 3D or shaders.
7. **Phones force a size decision.** A 360 px phone leaves a 328 px board: 44 px cells (WCAG 2.5.5) fit up to 7×7, 24 px cells (2.5.8) up to 13×13 [S49][S52] H [M5]. Larger boards need zoom, a magnifier or a cursor mode.
8. **One Pointer Events listener on the board plus math hit-testing.** Touch is implicitly captured by the first element touched [S5] H. Per-cell `pointerenter` painted **1 of 10** cells under touch, 10 of 10 with a mouse [M1] H. Use `setPointerCapture`, `getCoalescedEvents()` (Safari 18.2+ [S26] H) and Bresenham gap-filling.
9. **`touch-action: none` on the board.** Without it a touch drag fired `pointercancel` and scrolled the page 254 px [M1][S6] H. Touch listeners on window, document or body default to passive and cannot `preventDefault()` [S7] H.
10. **Unlock audio on `pointerup`, `keydown` or `click`, never touch `pointerdown`.** The HTML spec grants touch activation only at `pointerup`/`touchend` [S16] H, and the test agreed [M3] H. An `AudioContext` made at load stayed `suspended` until `resume()` ran in a tap [M2] H.
11. **Storage can throw, be partitioned or vanish.** In a sandbox without `allow-same-origin`, `localStorage` and `indexedDB` threw `SecurityError` [M2] H. Chrome 115+ partitions third-party storage [S20] H. Safari 17+ gives cross-origin frames 10% of the main frame's quota [S18] H. Since Safari 13.1, ITP deletes a site's script-writable storage after seven days of Safari use without interaction on that site [S19] H. How that rule applies to a partitioned cross-site artifact frame is not documented (M). Use a never-throwing store with an in-memory fallback.
12. **Blocked modals fail silently.** In the sandbox `alert()` returned `undefined`, `confirm()` `false` and `prompt()` `null`, each in 0 ms; `<dialog>.showModal()` worked [M2][S21] H. Build confirmations as `<dialog>`.
13. **Render on events, not in a perpetual loop.** Coalesce changes into one `requestAnimationFrame`, apply state at once and let visuals interpolate [S1][S35] H. Budgets: input response under 100 ms, about 10 ms of work per animation frame, tasks under 50 ms [S36][S37] H.
14. **Generators and solvers run in a `blob:` Worker** (allowed by the platform [S48] H; inherits the page CSP [S11] H) with a timeout and cancel. Worker output matched the main thread, a runaway was killed at 301 ms, and the sliced fallback made no long tasks [M1] H.
15. **Budget 300 to 900 lines per template:** about 200 to 300 of inlined core, 150 to 350 of rules/generator/solver, 100 to 200 of rendering and input, 80 to 150 of CSS. js13k postmortems repeat: separate logic from rendering, skip redundant redraws, state the goal explicitly [S43][S45] H.

---

## Findings

### 1. Architecture

#### 1.1 The five-way split (borrowed from a 40-game codebase)

Simon Tatham's Portable Puzzle Collection is a long-lived open-source puzzle codebase (MIT, C, also compiled to JS). It splits every game into four structures plus a shared "mid-end" [S1] H:

| Tatham structure | What it holds | Test for "does X go here?" (paraphrasing [S1]) | Artifact equivalent | Undoable | Saved |
|---|---|---|---|---|---|
| `game_params` | anything that shapes generation (size, difficulty) | "would the user expect to control it from presets or Custom?" | `CONFIG` + `params` | no | yes |
| game description | the literal initial puzzle | — | `puzzle` (givens, regions, clues) as a compact string | no | yes |
| `game_state` | everything a player expects restored on undo | "would a player expect that data item to be restored on undo?" | `state` (cells, marks, `lastMove`, `cheated`) | **yes** | via move log |
| `game_ui` | cursor, drag in progress, input mode; also "highly persistent" data such as the Mines death counter, which is "too important to permit the player to revert by Undo" | — | `ui` (cursor, mode, selection, mistakes, hintsUsed) | no | counters only |
| `game_drawstate` | what is currently on screen, so redraw touches only changed squares; may be torn down at any time | — | renderer cache (last-drawn value per cell, canvas size) | no | never |

Further rules from [S1] H that carry straight over to JS:

- **Moves are strings or small objects** (`interpret_move` makes them, `execute_move` applies them). The mid-end keeps the move strings, writes them to disk on save, and replays them on load; `execute_move` "may return NULL" for "a corrupt save file". In JS: `apply(state, action)` returns a new state, the *same* state for a no-op, or `null` for an invalid action. Because play runs through the same encoding, saving is effectively self-testing.
- **The keyboard cursor lives in `game_ui`.** Otherwise "the user would have to separately undo every cursor move operation".
- **Solve sets a `cheated` flag** that propagates to later states and suppresses the victory flash.
- **Animations read a `lastMove` field** (inverted on undo). "Failing to animate undo properly seems to be a common error."
- **Write the generator first.** It has "the highest chance of turning out to be completely infeasible".

The js13k postmortems say the same at small scale. Auroriax built *Edge Not Found* so that "the game & rendering logic are separated" to make undo possible, and calls undo "the most important functionality any puzzle game should support" [S43] H.

#### 1.2 Phases as an explicit state machine

Game *phases* (as opposed to board state) belong in a small table. Illegal events are then ignored instead of corrupting the game (`PHASES` and `transition` in `code.js`):

```js
const PHASES = {
  boot:    { ready: 'intro', restore: 'playing' },
  intro:   { start: 'playing' },
  playing: { pause: 'paused', win: 'won', giveUp: 'review' },
  paused:  { resume: 'playing', giveUp: 'review' },
  won:     { next: 'intro', review: 'review' },
  review:  { next: 'intro' },
};
const transition = (phase, event) => (PHASES[phase] && PHASES[phase][event]) || phase;
```

The win check runs once per committed move: `if (isSolved(state)) phase = transition(phase, 'win')`. The play clock runs only in `playing` while the document is visible (`createClock`). Store elapsed milliseconds, never a start timestamp, because the platform docs warn that "a log stays open for hours" [S48] H.

#### 1.3 Immutable state, action log, undo/redo

Two classic designs exist:

- **Snapshot stack.** `{past, present, future}`. On undo, move `present` to the front of `future` and pop `past`. A new action pushes `present` onto `past` and *clears* `future` [S27] H. Persistent or immutable data makes this cheap: "undo just means switching back to the old object" [S29] H.
- **Command objects with `undo()`.** Each command stores what it changed [S29] H. pzprjs (the engine behind puzz.link) takes this route: its `OperationManager` keeps `OperationList`s with a `position` pointer, a `chainflag` groups operations into one step, and `isModify` merges consecutive edits of one cell [S41] M.

**For artifact puzzles the snapshot stack wins on simplicity.** Copy-on-write of a 2,500-cell board, and the memory held by 1,000 such snapshots, measured in node with `--expose-gc` [M6] H:

| Cell representation | copy-on-write per move (3 runs of 10,000) | 1,000 snapshots, 50×50 (node 22) | 1,000 snapshots, 15×15 (node 22) | JSON-ready |
|---|---|---|---|---|
| plain `Array` of small ints | 1.6–2.4 µs | 20.1 MB | 1.9 MB | yes |
| `Uint8Array` | 0.7–1.2 µs | 2.7 MB | 0.4 MB | no (convert in save) |
| string, 1 char per cell (`encodeCells`) | 0.6–1.0 µs | 2.5 MB | 0.3 MB | yes |

Node 22 is built without V8 pointer compression (`process.config.variables.v8_enable_pointer_compression` is `0`), so it stores each small int in 8 bytes. Chrome compresses tagged values to 32 bits on 64-bit platforms [S51] H. The same test in Chrome 158 measured 10.05 MB for plain arrays at 50×50 (0.93 MB at 15×15), 2.62 MB for `Uint8Array` and 2.53 MB for strings [V7] H (corrected in verification: the node figures overstate browser memory for plain arrays by about 2×). Plain arrays are fine up to about 15×15, where 1,000 snapshots take under 2 MB. For bigger boards, use strings (immutable, JSON-friendly, one byte per cell in V8) or typed arrays. `JSON.stringify` of a 2,500-cell array took 0.02 ms [M6]. PuzzleScript compresses older snapshots into `Int32Array` diffs (`consolidateDiff`) [S42] H; that only pays off for very long sessions on very large boards.

Patterns that matter in play (all in `createHistory`, tested in [M6]):

- **No-op detection by identity.** If `apply` returns the same object, nothing is recorded, so tapping a cell that is already filled creates no undo step.
- **Strokes.** `beginStroke()` on pointerdown, `dispatch()` for every painted cell, `endStroke()` on pointerup: one undo step. `cancelStroke()` on `pointercancel` rolls the whole stroke back.
- **Restart is a normal, undoable action**, as in PuzzleScript's `DoRestart`, which calls `addUndoState(backupLevel())` first [S42] H.
- **A history limit** (default 1,000) bounds memory. The undo count is capped, not the move count. Actions that fall off the bottom of the undo stack move into a `trimmed` list that `log()` prepends, so the save still replays from the puzzle start. (Corrected in verification: the original `push()` discarded them, so a save after more than `limit` moves replayed only the last `limit` moves. In a 30-move test with `limit: 10` it restored 10 painted cells instead of 30 [V8]. The fix and a regression test are now in `code.js`.)
- **Replay for loading.** The save stores `moves` (actions up to `present`) and `redo` (the redo tail). Load replays them through `apply`. An invalid move stops the replay but keeps the valid prefix, which is Tatham's corrupt-save stance [S1].

```js
// from createHistory() in html5-puzzle-engineering.code.js (excerpt; replay() and log() omitted here)
dispatch(action) {
  const next = apply(present, action);
  if (next == null || next === present) return false;           // invalid or no-op: nothing recorded
  if (stroke) { stroke.actions.push(action); present = next; emit('stroke'); return true; }
  push(present, action); present = next; emit('do'); return true;   // push() moves overflow into `trimmed`
},
beginStroke() { if (!stroke) stroke = { base: present, actions: [] }; },
endStroke() {
  if (!stroke) return;
  const s = stroke; stroke = null;
  if (s.actions.length) push(s.base, { type: 'batch', actions: s.actions }); // one undo step per drag
  emit('do');
},
cancelStroke() { if (!stroke) return; present = stroke.base; stroke = null; emit('cancel'); },
undo() {
  if (stroke || !past.length) return false;
  const { state, action } = past.pop();
  future.unshift({ state: present, action });
  present = state; emit('undo'); return true;
},
```

In development, `deepFreeze(initialState)` makes any accidental mutation inside `apply` throw a `TypeError` in strict mode. The self-test checks that a frozen state survives a dispatch untouched [M6].

#### 1.4 Deterministic randomness

| Generator | State | Quality per maintainer [S3] | Use |
|---|---|---|---|
| `sfc32` | 128-bit | "passes PractRand, as well as Crush/BigCrush (TestU01)"; "one of the fastest" | **default for generators** |
| `mulberry32` | 32-bit | "passes all tests of gjrand", but "appears to skip a third of all 32-bit values" | cosmetic jitter, particles |
| `splitmix32` | 32-bit | recommended by mulberry32's author instead | alternative 32-bit |
| `xoshiro128**` | 128-bit | "poor randomness in the lower bits"; fails linear-complexity and binary-rank tests | avoid with `& mask` |

All confidence H. Seeding: hash the seed *string* with `xmur3` to fill every state word, because "similar seeds … can cause correlations in weaker PRNGs, resulting in … randomly generated levels being similar" [S3] H.

```js
function makeRng(seedString) {                         // code.js: xmur3 + sfc32, public domain (bryc)
  const h = xmur3(String(seedString));
  const next = sfc32(h(), h(), h(), h());
  for (let i = 0; i < 15; i++) next();                 // cheap warm-up (PractRand seeds sfc32 with 12-15 rounds)
  return {
    next, int: (n) => Math.floor(next() * n),
    pick: (a) => a[Math.floor(next() * a.length)],
    shuffle(a) { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(next() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; },
    fork: (label) => makeRng(seedString + '/' + label),  // independent sub-stream per level or phase
  };
}
```

(The tested file uses a temporary variable instead of destructuring swap. Both are correct.) A chi-square test over 200 seeds gave a median of 7.93 and a 95th percentile of 16.90, against expected values of 8.34 and 16.9 for df = 9 [M6] H.

Determinism hazards, all of which break "same seed → same puzzle" across browsers or versions:

- **`Math.random()` anywhere in the generator**, including inside a library.
- **`arr.sort(() => rng() - 0.5)`.** ECMA-262: "The sort order is implementation-defined if sortCompare is not a consistent comparator" [S46] H. Use Fisher-Yates.
- **Branching on `Math.sin`, `Math.cos`, `Math.exp` or `Math.pow` results.** These return "an implementation-approximated Number value" [S46] H. Integer operations and `Math.imul` are exact.
- **A changed generator.** "Random seeds are not guaranteed to produce the same result if you use them with a different version of the puzzle program … Use a descriptive game ID if you aren't sure" [S2] H. Tatham supports both `params#seed` and `params:description` IDs [S1] H.

So include `g<version>` in every seed string (`dailySeed('slide', 3, '2026-12-10', '7x7')` gives `slide:g3:daily:2026-12-10:7x7`), store the generated description in the save, and treat a seed as a share code, not a database key.

#### 1.5 Daily puzzles without time-zone bugs

Choose one of these deliberately:

- **Local day** (`localDayKey`): the puzzle changes at the player's midnight. Friends in different zones see different puzzles for some hours.
- **UTC day** (`utcDayKey`): everyone has the same puzzle at the same instant. Choose this when results are compared through `db` or `room`.

Then compute the puzzle number from calendar parts:

```js
const pad2 = (n) => String(n).padStart(2, '0');
const localDayKey = (d = new Date()) => d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate());
function dayNumber(dayKey, epochKey = '2026-01-01') {
  const toUtc = (k) => { const [y, m, d] = k.split('-').map(Number); return Date.UTC(y, m - 1, d); };
  return Math.round((toUtc(dayKey) - toUtc(epochKey)) / 86400000);
}
```

Measured in node with `TZ=America/New_York` [M6] H:

| Local date (noon) | naive `floor((localMidnight − localEpoch)/864e5)` | `dayNumber(localDayKey())` |
|---|---|---|
| 2026-03-08 | 66 | 66 |
| 2026-03-09 | **66** (repeat) | 67 |
| 2026-11-01 | **303** (should be 304) | 304 |
| 2026-11-02 | 305 (304 skipped) | 305 |

The self-test walks every hour of 2026 and asserts that the day number never jumps by more than one. It passed in New York, Istanbul, Lord Howe (30-minute DST), Kiritimati (UTC+14) and St John's (UTC−3:30) [M6] H.

#### 1.6 Saves: envelope, versions, migrations

The platform docs say: "When you change a page, what people have already saved must still load … keep its keys and ids, or convert it" [S48] H. redux-persist's `createMigrate` is a sound model. It runs "every migration whose version is above the version of the stored state, up to the current version, in ascending order". It refuses to downgrade: on a newer stored version it logs "downgrading version is not supported" and returns the state unchanged [S28] H.

```js
// envelope = { app, v, gen, savedAt, data }. migrations[v] converts data from v to v+1.
function migrateEnvelope(env, { app, version, migrations }) {
  if (!env || typeof env !== 'object' || env.app !== app || typeof env.v !== 'number') return { ok: false, reason: 'foreign' };
  if (env.v > version) return { ok: false, reason: 'newer' };     // saved by a newer page: never guess
  let data = env.data, v = env.v;
  try {
    while (v < version) {
      const step = migrations[v];
      if (typeof step !== 'function') return { ok: false, reason: 'gap@' + v };
      data = step(data); v++;
    }
  } catch (e) { return { ok: false, reason: 'threw@' + v + ':' + (e && e.message) }; }
  return { ok: true, data, from: env.v };
}
```

`loadSave` adds three rules. Unparseable JSON, a foreign app and a failed migration are copied to `<key>.bad` before a fresh start. A `newer` save is left untouched (a stale cached page must not overwrite it). Every outcome is a status (`empty`, `ok`, `migrated`, `corrupt`, `newer`, …) that the UI can explain. What to store: `{puzzle: description, params, moves, redo, ui: {mistakes, hintsUsed, mode}, elapsedMs, phase}`. Keys are namespaced (`pz.<game>.v1.<puzzleId>`) because nothing documented guarantees that two artifacts never share an origin (open question).

### 2. Rendering

#### 2.1 Choosing a renderer

Measured main-thread cost of changing **every** cell once (JS plus style recalculation; raster excluded), median of 25 runs, headless Chrome 158 with CPU throttling [M4] M:

| Board | DOM grid, 1× / 4× / 6× (ms) | SVG `<rect>`s, 1× / 4× / 6× | Canvas 2D full redraw, 1× / 4× / 6× |
|---|---|---|---|
| 10×10 | 0.2 / 0.6 / 1.1 | 0.3 / 1.1 / 1.5 | 0.0 / 0.1 / 0.1 |
| 30×30 | 1.0 / 4.5 / 6.6 | 1.7 / 7.3 / 10.5 | 0.2 / 0.9 / 1.4 |
| 50×50 | 2.7 / 11.7 / 19.6 | 4.1 / 20.0 / 31.1 | 0.5 / 2.3 / 3.1 |

The same benchmark animated a full-board change on every frame for 40 frames at 6× throttling. At 50×50 the median frame interval was 38.6 ms for DOM, 38.1 ms for SVG (90th percentile 62.2 ms), and 16.7 ms for both Canvas variants. At 30×30 the medians were all 16.7 to 16.9 ms, but the DOM's 90th percentile reached 23.5 ms. Changing one cell per frame kept a 16.7 ms median everywhere, at every size (90th percentile ≤ 18.2 ms) [M4] M.

An independent re-run during verification, with a different harness (class toggles, `setAttribute('fill')`, `fillRect`; 720 px board), confirmed the ordering. Main-thread cost at 50×50 and 6× was 15.9 ms for DOM, 23.5 ms for SVG and 3.1 ms for Canvas [V6] M. Frame intervals depended on the canvas backing-store size. At device scale factor 1 the medians were 33.4 ms for DOM, 50.0 ms for SVG and 16.7 ms for Canvas. At device scale factor 3, a 2160×2160 backing store also made the Canvas median 33.3 ms in headless Chrome's software raster [V6] M. So "Canvas holds 60 fps" depends on the device and on backing-store size as well as on script cost (qualified in verification). Measure on real GPUs before relying on it. Alex Russell's 2024 baseline devices are the Galaxy A51 and Pixel 4a class, and he notes that JS is "at least three times more expensive, byte-for-byte" than other content [S39] H. 6× throttling of a desktop core is a common stand-in for such phones, but it is not one of them (L).

Decision matrix (synthesis of [M4], [S10], [S9] and the platform rules; confidence M):

| Use | When | Strengths | Costs |
|---|---|---|---|
| **DOM / CSS grid** (cells are `<button>`s or `div`s) | ≤ 15×15, cells with text, numbers, notes, icons; word and number puzzles | accessibility nearly free (`role="grid"`, real focus), CSS transitions, crisp text, theme by CSS variables | ~N² nodes; full-board restyles get heavy past ~30×30 |
| **SVG** | lines, loops, paths, regions, hexes and irregular shapes up to ~30×30 | resolution-independent, CSS-stylable, per-shape events, easy hex math | most expensive per element in [M4]; keep DOM count low |
| **Canvas 2D** | ≥ 30×30, nonograms, pixel puzzles, many simultaneous animations, particles | cheapest bulk update; dirty-cell redraw | you own DPR, hit-testing, focus ring, text, theme colours and accessibility |
| **WebGL** (three.js from cdnjs) | real 3D (cube puzzles), shader effects, >10k animated sprites | GPU | size, complexity, context loss; rarely needed for 2D grids |
| **Hybrid** | canvas board + DOM overlay for cursor, selection, popovers and a11y text | best of both | two coordinate systems (use one `getBoundingClientRect`) |

#### 2.2 Phones decide the board, not the renderer

On a 360 px viewport with 16 px gutters the board is 328 px wide. Tested CSS (§2.5) gave exactly 328×328 at 360×640 [M5] H.

| N×N | 5 | 7 | 9 | 10 | 13 | 15 | 20 | 30 | 50 |
|---|---|---|---|---|---|---|---|---|---|
| cell px at 328 | 65.6 | 46.9 | 36.4 | 32.8 | 25.2 | 21.9 | 16.4 | 10.9 | 6.6 |

WCAG 2.2: SC 2.5.8 (AA) requires "at least 24 by 24 CSS pixels" unless spacing or other exceptions apply. SC 2.5.5 (AAA) uses "at least 44 by 44 CSS pixels" [S49][S52] H. So up to 7×7 meets 44 px, up to 13×13 meets 24 px, and anything bigger needs a touch strategy: pinch-zoom and pan (a two-pointer layer above `bindBoardPointer`), a magnifying lens under the finger, an on-screen d-pad cursor (Tatham's keyboard-cursor model [S1]), or nonogram-style row painting where only the start cell needs precision. With a mouse, 50×50 at 720 px gives usable 14.4 px cells.

#### 2.3 Crisp Canvas: devicePixelRatio and the device-pixel content box

The classic recipe (MDN) sizes the backing store to `cssSize × devicePixelRatio` and calls `ctx.scale(dpr, dpr)` [S8][S10] H. It fails at fractional sizes and ratios, because the browser "snaps fractional pixel values to integer, physical pixel values … one browser might render the element at 792px … another … at 791px", which causes blur or moiré [S9] H. `ResizeObserver` with `{box: 'device-pixel-content-box'}` reports the true device-pixel size after layout and before paint [S9] H. It is supported in Chrome 84+ and Firefox 108+, **not in Safari** [S26] H.

Measured with Chrome forced to a device scale factor of 2.625: a canvas of 333.31 CSS px square got a **875×874** device-pixel box. The two axes differed because of position-dependent snapping [M1] M. The verification re-run reproduced this. The same canvas got 875×875 at most offsets and 875×874 or 874×875 at others (for example left 4.81 px, top 14.69 px). A 200.7 px canvas got 526×527, while `round(cssW × dpr)` gives 527 for both axes [V4] H. Harness note: with `--force-device-scale-factor` alone, a default Playwright context reports `devicePixelRatio` as 1 while the device-pixel box is scaled. Set the context's `deviceScaleFactor` as well when testing the Safari fallback path. So scale x and y separately:

```js
// from fitCanvas() in html5-puzzle-engineering.dom.js
const ro = new ResizeObserver((entries) => {
  const e = entries[entries.length - 1];
  const box = e.contentBoxSize && e.contentBoxSize[0];
  cssW = box ? box.inlineSize : e.contentRect.width;
  cssH = box ? box.blockSize : e.contentRect.height;
  const dp = e.devicePixelContentBoxSize && e.devicePixelContentBoxSize[0];
  const dpr = window.devicePixelRatio || 1;
  devW = dp ? dp.inlineSize : Math.max(1, Math.round(cssW * dpr));   // Safari path
  devH = dp ? dp.blockSize : Math.max(1, Math.round(cssH * dpr));
  apply();                                   // sets canvas.width/height, then ctx.setTransform(devW/cssW, 0, 0, devH/cssH, 0, 0)
});
try { ro.observe(canvas, { box: 'device-pixel-content-box' }); } catch (_) { ro.observe(canvas); }
```

Further canvas rules [S10] H:

- `getContext('2d', {alpha: false})` when the board is opaque.
- Pre-render repeated glyphs (digits, icons) to offscreen canvases.
- Batch paths, avoid `shadowBlur`, round coordinates, and "render screen differences only". Tatham's drawstate array of "what the square currently looks like" is that idea in practice [S1] H.

Auroriax found that skipping rendering "when nothing changes … caused a more significant improvement than I originally expected" [S43] H.

**Canvas colours do not follow the theme.** The platform sets `data-theme="dark"`, `"light"` or nothing on the root [S48] H, and `light-dark()` only works in CSS (Safari 17.5+) [S26] H. Resolve CSS variables to `rgb()` at draw time, and redraw when `data-theme` or `prefers-color-scheme` changes (`cssColor`, `watchEnv`). Tested: switching `data-theme` from light to dark changed the resolved `--paint` from `rgb(29, 78, 216)` to `rgb(147, 197, 253)` and triggered the redraw hook [M1] H.

Font note: emoji render differently across devices, and pixel-emoji tricks fight anti-aliasing [S44] H. The platform's design rules also exclude emoji icons [S48]. Draw symbols as paths.

#### 2.4 Hit-testing

Prefer **math over the DOM**. Convert `clientX/Y` to board coordinates once per event with `getBoundingClientRect()`, which already includes CSS transforms (zoom and pan layers). Then:

```js
function squareCellAt(x, y, rect, cols, rows) {           // x, y local CSS px
  if (x < 0 || y < 0 || x >= rect.width || y >= rect.height) return -1;
  return Math.floor((y / rect.height) * rows) * cols + Math.floor((x / rect.width) * cols);
}
```

10,000 math hit-tests took 0.1 to 6.4 ms even at 6× throttling [M4] M. Hexes (pointy-top, axial) use Red Blob Games' cube rounding, which resets "the component with the largest change" so that q + r + s = 0 [S32] H. `pixelToHex` in `code.js` round-trips every hex in a radius-6 map at five interior offsets [M6] H. Under touch implicit capture, `event.target` stays fixed at the first element (§3.1), so never read the cell from `event.target` during a drag.

#### 2.5 Responsive square boards

The platform requires `height:100%` on `html, body` ("not 100vh"), no sideways scroll, 16 px gutters, and correct layout at 400 px and at ~700 px beside a chat [S48] H. Inside a frame, viewport units refer to the frame. On a top-level mobile page, `100vh` is the *large* viewport and `dvh` tracks the toolbars, which "do not update at 60fps" [S38] H. Container query units size a square that fits both axes (container queries and `cq*` units: Safari 16+ [S26] H):

```css
html, body { height: 100%; margin: 0; }
body { display: grid; grid-template-rows: auto minmax(0, 1fr) auto; }
.stage { container-type: size; min-height: 0; display: grid; place-items: center; padding: 8px 16px; }
.board { width: min(100cqi, 100cqb); aspect-ratio: 1; max-width: 720px;
         touch-action: none; -webkit-user-select: none; user-select: none; -webkit-touch-callout: none; }
@container (max-width: 420px) { .hint { display: none; } }
```

Measured [M5] H: 360×640 → 328 px board; 390×844 → 358 px; 700×500 → 380 px (height-bound); 1240×800 → 680 px. `scrollWidth` never exceeded the viewport. At 360×300 the board shrank to 180 px, so set a minimum cell size and let the page scroll instead. `container-type: size` needs a definite height, which the `minmax(0, 1fr)` row supplies; without one the container collapses to zero height (L, standard containment behaviour).

Safe areas: `env(safe-area-inset-*)` came with iOS 11. Combine it with `max()` so a margin never drops to 0 [S23] H. The platform warns that `viewport-fit=cover` makes the iOS app draw the page under its top bar, so use it only together with inset padding [S48] H.

### 3. Input

#### 3.1 Pointer Events and implicit capture

Pointer Events unify mouse, pen and touch, and Safari has supported them since 13, iOS included [S24][S26] H. The key fact for boards: "If the event is pointerdown, the associated device is a direct manipulation device, and the target is an Element, then set pointer capture … as described in implicit pointer capture" [S5] H. While captured, "`pointerover`, `pointerenter`, `pointerleave`, and `pointerout` will not fire" [S4] H.

Measured [M1] H: a 10×10 DOM grid that painted on per-cell `pointerenter` got 10 cells with a mouse drag and **1 cell** with the same touch drag.

The robust pattern (`bindBoardPointer` in `dom.js`):

1. One listener set on the board element, with `touch-action: none`.
2. On `pointerdown`: accept only `isPrimary` (mouse buttons 0 and 2), call `preventDefault()` (no text selection, no compatibility mouse events), `setPointerCapture(pointerId)`, and `focus({preventScroll: true})` so the keys work next.
3. On `pointermove`: iterate `ev.getCoalescedEvents()` when present, map each sample to a cell with math, and walk a line from the last cell to the new one.
4. On `pointerup`: commit. On `pointercancel`: roll back. On `lostpointercapture`: treat as up.
5. `contextmenu` → `preventDefault()` on the board only, so right-click can mean "mark".

`getCoalescedEvents()` is `[SecureContext]` [S5] and reached Safari only in 18.2 [S26] H, so gap-filling must not depend on it. Measured: a mouse drag from (0,0) to (9,9) with two intermediate samples painted all ten diagonal cells and undid as one step; a touch drag with two `touchmove`s painted a full row of ten [M1] H.

```js
function visit(cell) {                              // inside bindBoardPointer
  if (cell < 0 || cell === active.last) return;
  if (toCR && fromCR) {                             // Bresenham: a fast drag never skips cells
    let [c0, r0] = toCR(active.last); const [c1, r1] = toCR(cell);
    const dx = Math.abs(c1 - c0), dy = -Math.abs(r1 - r0), sx = c0 < c1 ? 1 : -1, sy = r0 < r1 ? 1 : -1;
    let err = dx + dy;
    while (c0 !== c1 || r0 !== r1) {
      const e2 = 2 * err;
      if (e2 >= dy) { err += dy; c0 += sx; }
      if (e2 <= dx) { err += dx; r0 += sy; }
      onEnter && onEnter(fromCR(c0, r0), active.info);
    }
  } else if (onEnter) onEnter(cell, active.info);
  active.last = cell;
}
```

For **path and loop puzzles** use the 4-connected `cellsOnLine4` and the `extendPath` rule: stepping back retracts, a new adjacent free cell extends, jumps and self-crossings are ignored (same array returned, so history records nothing). Both are tested [M6] H.

**Drag-to-paint semantics** (pattern, M): the first cell decides the stroke's *mode*. If it was empty, the stroke fills; if it was filled, the stroke erases; with right-click or a long-press, the stroke marks. Every later cell gets that mode, so a drag never toggles back and forth. Store the mode in `ui`, not in `state`.

#### 3.2 Stopping scroll, zoom and selection

- `touch-action` decides at gesture start whether the browser pans or zooms. When it does, the page gets `pointercancel` [S6] H. Measured: a vertical drag on a `touch-action: auto` region produced `pointerdown`, `pointermove` and `pointercancel`, and the page scrolled 254 px [M1] H. `touch-action: none` on the board stopped it. MDN warns that `none` "may inhibit operating a browser's zooming capabilities", so apply it to the board only and keep the text zoomable [S6] H.
- `touch-action: manipulation` on buttons removes double-tap zoom and the click delay. WebKit's historic delay was 350 ms. `width=device-width` already removes it at initial scale [S22] H.
- `touchstart`/`touchmove`/`wheel` listeners on `window`, `document`, `documentElement` and `body` **default to `passive: true`**, so `preventDefault()` there does nothing [S7] H. With Pointer Events plus `touch-action` you need no touch listeners at all.
- `-webkit-user-select: none` (iOS still needs the prefix) and `-webkit-touch-callout: none` (iOS only) on the board stop selection loupes and callouts [S26] H.
- Use `@media (hover: hover)` for hover styles so a tap does not leave a sticky highlight [S50] H.

#### 3.3 Long-press, right-click and swipes

There is no long-press event. Start a timer on `pointerdown` (450 ms in `dom.js`), cancel it if the pointer moves more than about 10 px, and suppress the following "up" action. Tested: a 650 ms hold fired `onLongPress` once and no `onUp` [M1] H. Swipe games can use 2048's rule: act on release if `max(|dx|, |dy|) > 10` px [S40] H.

#### 3.4 Keyboard and focus

WAI-ARIA APG grid pattern: a grid "always contains multiple focusable elements", but "only one of the focusable elements contained by the grid is included in the page tab sequence" [S33] H. Arrows move one cell and stop at edges. Home and End go to the row ends, Ctrl+Home and Ctrl+End to the grid corners, and Page Up/Down move by an author-chosen number of rows [S33] H.

Two implementations exist [S34] H:

- **Roving tabindex** (DOM cells): `tabindex="0"` on the current cell and `-1` on the rest. The user agent scrolls the focused cell into view for free.
- **`aria-activedescendant`** (one focusable container). Its value is the `id` of an element inside the container, which assistive technology treats as focused [S34] H. That suits SVG boards, whose cells are DOM elements. A bare `<canvas>` has no cell elements to reference, so a Canvas board can use it only with a parallel DOM of cells, for example a visually hidden `role="grid"`. Otherwise the drawn cursor has to be announced through a live region. (Corrected in verification: the original text listed Canvas as a direct `aria-activedescendant` case.)

Clicks must update the same focus state, or switching "between pointer and keyboard" becomes confusing [S34] H.

`bindBoardKeys` maps these keys plus Space/Enter (Shift = alternate mark) and Ctrl/⌘+Z, Shift+Z or Y, calling `preventDefault()` only for handled keys. Measured: all reached the board and the tall page did not scroll [M1] H. Keep the cursor in `ui` [S1] H.

**Focus inside the artifact frame.** HTML's "allow focus steps" let `focus()` work only with transient activation or the `focus-without-user-activation` feature, whose default allowlist is `'self'` [S16] H. The artifact frame is a separate origin (`window.origin` was `"null"` in a sandboxed test [M2]), so by the spec a script cannot take focus from the host page.

Measured in headless Chrome: `board.focus()` at load did set `document.activeElement` inside a cross-site frame. `document.hasFocus()` stayed `false`. Keys reached the frame only because the test host had no focused control [M2] M.

Design for the strict case: show a visible "tap or click the board to play" focus affordance, focus on the first `pointerdown`, and never rely on keys before the first interaction.

#### 3.5 iOS and Safari quirks to design around

| Quirk | Fact | Source |
|---|---|---|
| Pointer Events | Safari 13+, iOS included | [S24][S26] H |
| `getCoalescedEvents()` | Safari 18.2+ only | [S26] H |
| device-pixel-content-box | not supported in Safari | [S26] H |
| `devicePixelRatio` on browser zoom | does not change in Safari before 26.4 (BCD note, WebKit bug 124862) | [S26] H |
| `touch-action` | Safari 13+ (`manipulation` since iOS 9.3) | [S26] H |
| `user-select` | iOS needs `-webkit-user-select` | [S26] H |
| Long-press callout | `-webkit-touch-callout: none`, iOS only | [S26] H |
| Double-tap zoom delay | 350 ms historically; avoided by `width=device-width` at initial scale or `touch-action: manipulation` | [S22] H |
| Vibration | `navigator.vibrate` is not in Safari; Chrome Android blocks it in cross-origin iframes (since 55) and requires a user gesture (since 60) | [S26] H |
| Fullscreen | iOS: iPad only, not iPhone; an overlay button cannot be disabled and swipe-down exits | [S26] H |
| Audio | `AudioContext` goes `interrupted` when the user leaves the page; call `resume()` | [S14] M |
| Audio session | `navigator.audioSession` (Safari 16.4+) with types `playback`, `transient`, `ambient`… | [S26][S47] H |
| iPad user agent | Safari on iPad sends the macOS user agent by default, so never sniff the UA for touch; use `pointerType` and `(pointer: coarse)` | [S24] H |
| `OffscreenCanvas` 2D | Safari 16.4+ (also usable in a Worker) | [S25][S26] H |
| `scheduler.yield()` | Chrome 129, Firefox 142, not Safari: always provide a fallback | [S26] H |
| Storage | 7-day ITP cap (Safari 13.1+; its effect on a cross-site iframe partition is not documented); a cross-origin frame partition gets 10% of the main frame's quota (Safari 17+) | [S18][S19] H; iframe case M |

### 4. Animation loops and performance budgets

**Render on demand.** Turn-based puzzles have no simulation to tick. Coalesce changes into one frame and keep requesting frames only while something is animating:

```js
let queued = false;
const requestRender = () => { if (!queued) { queued = true; requestAnimationFrame(frame); } };
function frame(t) {
  queued = false;
  draw(history.state, ui, anim);          // reads anim.progress(id) for in-flight effects
  if (anim.busy) requestRender();         // stop the loop when nothing moves: battery and CPU
}
history.subscribe(requestRender);
```

- **State never waits for an animation.** The move applies at once and the renderer interpolates from the previous state (Fifteen-style) or from `lastMove` (Sixteen-style) [S1] H. On new input call `anim.finishAll()` so rapid taps never queue. `createAnimator` keeps time-based progress and treats `ms = 0` as already finished, which is how reduced motion works [M6] H.
- **Time comes from the rAF timestamp or `performance.now()`**, never frame counts. Otherwise "the animation will run faster on high refresh-rate screens" [S12] H.
- **The frame can disappear.** rAF "calls are paused in most browsers when running in background tabs or hidden iframes". An iframe's visibility state equals its parent's, and hiding it with CSS fires no event [S12][S13] H. Background timers are throttled (Chrome budget-based after 10 s) [S13] M. Pause the clock on `visibilitychange` and save on `visibilitychange: hidden` and `pagehide` (`autosave` in `dom.js`).
- **Real-time puzzles** (falling blocks, timed sliders) use a fixed timestep with an accumulator. Clamp the frame delta (Fiedler clamps at 0.25 s) to avoid the "spiral of death" after a tab switch [S31] H. Render with `alpha = accumulator / dt` interpolation [S30][S31] H.
- **DOM tile motion uses FLIP.** Measure First, apply Last, Invert with a transform, then Play. Stick to "compositor-only props like transform and opacity". The about 100 ms after an interaction is a window for such pre-computation [S35] H. `flipPrepare` uses `element.animate` (Safari 13.1+ [S26]), finishes in-flight animations first and skips the animation under `prefers-reduced-motion: reduce`. Tested: 3 tiles animated for 199 ms; under reduce, 0 animations [M1] H.
- **Budgets (RAIL):** respond within 100 ms; "produce each frame in an animation in 10 ms or less", because the browser needs about 6 ms of each 16 ms frame; do idle work "in 50 ms or less" [S36] H. Tasks over 50 ms are *long tasks* [S37] H. In practice, for a low-end phone, `apply` plus win check plus redraw should stay under ~10 ms per move, and anything longer belongs in a Worker (§5.5).

### 5. Persistence and sandboxed-iframe realities

#### 5.1 Storage that may throw, be partitioned, or be wiped

| Fact | Source |
|---|---|
| `localStorage` throws `SecurityError` for an opaque origin, or when "the request violates a policy decision … browsers will probably interpret [blocked cookies] as an instruction to prevent the page from persisting data" | [S17] H |
| Private modes may give "an empty localStorage object with a quota of zero"; feature-detect by writing a test key | [S17] H |
| Sandboxed frame without `allow-same-origin`: `localStorage` → `SecurityError`, `indexedDB` → `SecurityError`, `origin` = `"null"` | [M2] H |
| Chrome 115+ partitions third-party storage by (origin, top-level site) | [S20] H |
| WebKit (Safari 17.0, iOS/iPadOS 17): a cross-origin frame's quota is "currently 10% of the main frame's origin quota"; eviction is least-recently-used per origin | [S18] H |
| Safari ITP (Safari 13.1, iOS/iPadOS 13.4) deletes "all of a website's script-writable storage after seven days of Safari use without user interaction on the site" (localStorage, IndexedDB…). Home Screen web apps keep their own day counter. Whether and how it applies to a partitioned cross-site iframe such as the artifact frame is not stated | [S19] H; iframe case M |
| Platform: browser storage "survives a republish, reaches no other viewer or device", is for "conveniences" and "may be missing or throw" | [S48] H |

`createSafeStorage` probes once with set and remove, then mirrors every write into a `Map`. Reads fall back to the map, and writes report `false` on quota errors instead of throwing. It is tested for local, blocked and quota-full backends [M6], and it chose `memory` mode inside the sandboxed frame [M2] H. 2048's `fakeStorage` is the same idea [S40] H. Template copy should say progress is kept "on this device", because a "Make your own" copy is probably a different artifact with different storage (open question).

#### 5.2 Republish survival: hot snapshot first

From the platform docs: register `window.claude?.hot?.snapshot(() => state)` with plain JSON, and boot through `hot.ready(start)` or `start(hot.data ?? {})` [S48] H. Order: hot snapshot, then the local save, then a new puzzle.

```js
function boot(start, getSnapshot) {                  // dom.js
  const hot = window.claude && window.claude.hot;
  if (hot && hot.snapshot) hot.snapshot(getSnapshot);
  if (hot && hot.ready) hot.ready(start); else start((hot && hot.data) || {});
}
```

The snapshot is `{puzzle, moves, redo, ui, elapsedMs, phase}`, which is also the save payload, so one serializer serves both. Tested with a stub `claude.hot` [M1] H.

#### 5.3 Blocked UI primitives

Measured in a sandboxed frame without `allow-modals` [M2] H:

- `alert()` returned `undefined` in 0 ms;
- `confirm()` returned **`false`** in 0 ms;
- `prompt()` returned `null` in 0 ms;
- each logged "Ignored call to 'alert()'. The document is sandboxed…" (and likewise for the others);
- `<dialog>.showModal()` opened.

MDN confirms that `<dialog>` "is allowed regardless" of `allow-modals` [S21] H. The dangerous one is `confirm()`: code such as `if (confirm('Restart?')) restart()` silently never restarts. Use `ask(message)`, which returns a promise from an in-page `<dialog>` (tested [M1] H).

#### 5.4 Sound

- **Activation rules:** an activation-triggering event is a trusted `keydown` (not Esc), `mousedown`, `pointerdown` **only for mouse**, `pointerup` **only for non-mouse**, or `touchend` [S16] H. Measured on a fresh page: touch `pointerdown` reported `userActivation.isActive = false`, and `pointerup` and `click` reported `true` [M3] H.
- **Chrome:** since Chrome 71, a context created before a gesture "will be created in the 'suspended' state, and you will need to call resume() after the user gesture" [S15] H; MDN agrees [S14] H. In a cross-site frame, a load-time context stayed `suspended` after a tap until `resume()` ran [M2] H.
- **Pattern** (`createSound`): create or resume the context lazily inside `pointerup`, `keydown` or `click` capture listeners. Synthesize blips with an oscillator and gain envelope (no files, no CSP or asset issues; the platform's `assets` capability does not accept audio [S48] H). Provide a mute toggle, check `state === 'running'` before playing, and never make sound the only feedback.

#### 5.5 Workers from `blob:` URLs

The platform says Workers work "from the page's own files or blob: URLs" [S48] H. A Worker script "must be same-origin … or a blob: or data: URL" [S11] H. Blob-URL workers "inherit the CSP of the document" [S11] H, so the same CDN rules apply inside. `runInWorker(fn, input, {libs, timeoutMs, onProgress})` stringifies the function plus any library source (for example the whole `code.js`), posts the input, and supports progress messages, a timeout (`terminate()`) and `cancel()`.

Measured [M1] H:

- a seeded generator gave identical output in the Worker and on the main thread;
- an infinite loop was terminated at 301 ms with a 300 ms timeout;
- `cancel()` rejected with `cancelled`;
- progress messages arrived in order.

When `new Worker` throws, `runSliced(function*(){…})` runs the generator in 8 ms slices, yielding through `scheduler.yield()` where it exists and `setTimeout(0)` elsewhere. 400 ms of sliced work produced **no** long-task entries, while a deliberate 150 ms block produced one 150 ms entry [M1] H. A `setTimeout` yield works because it starts a new task; promise microtasks "don't yield to the main thread" [S37] H.

#### 5.6 Code-size discipline (300–900 lines)

A template is read and remixed by another Claude, so size is a feature. Suggested budget (L, synthesis):

| Part | Lines | Notes |
|---|---|---|
| CONFIG + REMIX guide comment | 20–40 | one object: size, palette, rules toggles, copy |
| Inlined core (only what is used) | 150–300 | RNG 40, history 90, saves 70, geometry 30, clock 15 |
| Rules: `apply`, `isSolved`, generator, solver, hint | 150–350 | generator first, per Tatham [S1] |
| Render + input glue | 100–200 | one renderer; `bindBoardPointer`/`bindBoardKeys` |
| CSS | 80–150 | tokens with `light-dark()` plus `data-theme` overrides [S48] |

Rules of thumb:

- No framework. A library comes only from cdnjs at a pinned version, and only if it replaces more than about 150 lines of your own code.
- No bit-packing "until you actually run out of space". The 2024 js13k postmortem lost days to it [S45] H.
- Every template states its goal and shows a win state. The same postmortem's biggest failure was "no indication of success or failure" [S45] H.

---

## Implications for @puzzle

**Do**

1. Ship every template on the same skeleton: `CONFIG`, `params`, `puzzle`, `state`, `ui`, a pure `apply`, `isSolved`, `render`, plus `code.js` pieces inlined. Put `cheated`, `lastMove` and `cells` in `state`; put `cursor`, `mode`, `mistakes`, `hintsUsed` and `drag` in `ui`.
2. Record every mutation as an action through `createHistory`. Group drags with `beginStroke`/`endStroke`, roll back on `pointercancel`, make Restart undoable, and save `{puzzle, moves, redo}`.
3. Seed generation with `makeRng(dailySeed(game, GEN, dayKey, params))`, and use `dayNumber(localDayKey())` (or `utcDayKey` for shared results) for the "#123" label. Bump `GEN` whenever generator output changes and keep the description in the save.
4. Use `{app, v, gen, savedAt, data}` envelopes with step migrations from day one, even at v1. Keep a `*.bad` backup, and never overwrite a save that has a newer `v`.
5. Pick the renderer with the §2.1 matrix. Keep boards at 7×7 or smaller for touch-first daily puzzles. Above 13×13 ship a zoom/pan or cursor mode.
6. Give the board `touch-action: none`, `-webkit-user-select: none`, `user-select: none`, `-webkit-touch-callout: none` and one Pointer Events listener set with capture and math hit-testing. Give buttons `touch-action: manipulation` and 44 px minimum targets.
7. Make the board one tab stop with the APG key map, visible focus, and a focus affordance before the first interaction. Announce moves and wins through an `aria-live` region for Canvas and SVG boards.
8. Unlock sound and other gesture-gated APIs on `pointerup`, `keydown` or `click`. Synthesize sounds and include a mute switch.
9. Run any generator or solver step that can exceed about 10 ms in `runInWorker`, with a timeout, a cancel and a `runSliced` fallback. Show a skeleton board while it runs.
10. Render on demand. Make animations time-based and skippable (`finishAll` on input) and zero-length under reduced motion. Redraw Canvas on theme change with resolved CSS colours.
11. Boot through `hot` → local save → new puzzle, and autosave on commit (debounced), `visibilitychange: hidden` and `pagehide`.
12. QA each template in Playwright with mouse, CDP touch and keyboard, at 360×640, 700×500 and 1240×800, in light, dark and unset themes, with and without reduced motion. **Playwright's `page.evaluate` grants transient user activation** (in [M3] it made touch `pointerdown` report `isActive: true`), so never call it just before testing a gesture-gated feature.

**Don't**

- Don't use `alert`/`confirm`/`prompt`. `confirm` silently returns `false`.
- Don't attach `pointerenter`/`mouseover` per cell for drags, and don't read the cell from `event.target` during a drag.
- Don't use `Math.random()`, sort-based shuffles or transcendental-math branches in generators.
- Don't derive day numbers by dividing local millisecond differences.
- Don't size a canvas once at load, don't assume `width === height` in device pixels, and don't hard-code colours in Canvas.
- Don't rely on `localStorage`, `vibrate`, fullscreen on iPhone, `getCoalescedEvents` or `scheduler.yield` existing. Feature-detect each one.
- Don't run a perpetual `requestAnimationFrame` loop in a turn-based puzzle.
- Don't put a Worker script on a CDN URL (it must be same-origin or `blob:`/`data:` [S11]).

**Reusable library surface (from the two companion files):**
`makeRng, dailySeed, localDayKey, utcDayKey, dayNumber, transition, createHistory, applyWithBatch, createSafeStorage, loadSave, writeSave, migrateEnvelope, squareCellAt, cellsOnLine, cellsOnLine4, extendPath, pixelToHex, createClock, createAnimator, encodeCells/rle` (core) and `fitCanvas, bindBoardPointer, bindBoardKeys, createSound, runInWorker, runSliced, boot, autosave, watchEnv, cssColor, ask, flipPrepare` (DOM).

---

## Open questions

1. **Real artifact frame behaviour.** Does keyboard input reach the frame before a click on claude.ai, in the mobile apps and in the desktop app? Does `focus()` at load work there? Does `prefers-reduced-motion` pass through? The probe in `probes/runtime` should log these.
2. **Origin model.** Is the artifact origin per artifact, per version or shared? Do two artifacts ever share `localStorage`? Does a "Make your own" copy keep any save? (This sets the key-namespacing policy.)
3. **The iOS app's WKWebView.** Does it share Safari's ITP 7-day cap and its storage quotas? Does the hardware silent switch mute Web Audio, and does `navigator.audioSession.type = 'playback'` change that inside the artifact frame? No primary source read here covers it.
4. **Phone numbers.** [M4] used desktop CPU throttling in headless Chrome. The renderer thresholds should be re-measured on a real low-end Android (Galaxy A-series class [S39]) and an older iPhone, including raster and paint, which [M4] excludes.
5. **`hot.snapshot` limits.** Size limit, call frequency, and whether `ready` calls `start` exactly once ([S48] marks this unverified).
6. **Hosts not reachable from this session:** `www.chiark.greenend.org.uk` (Tatham docs read via a GitHub mirror), `web.dev` (read via the `GoogleChrome/web.dev` GitHub source, which may lag the live pages) and `js13kgames.com` (rules page not read). Allowing them would let a later pass check the mirrors against the originals.

---

## Sources

- [S1] Simon Tatham, *Developer documentation for Simon Tatham's puzzle collection* (`devel.but`, GitHub mirror `ghewgill/puzzles`) — https://github.com/ghewgill/puzzles/blob/master/devel.but — mid-end undo list, five structures, interpret/execute_move, keyboard cursor in game_ui, drawstate diffing, cheated flag, animation of moves, "generate first" — read: full (relevant chapters)
- [S2] Simon Tatham, *Simon Tatham's Portable Puzzle Collection* manual (`puzzles.but`, same mirror) — https://github.com/ghewgill/puzzles/blob/master/puzzles.but — descriptive game IDs vs random seeds; seeds not stable across versions — read: full section
- [S3] bryc, *Pseudorandom number generators* — https://github.com/bryc/code/blob/master/jshash/PRNGs.md — sfc32/mulberry32/splitmix32/xoshiro code, quality notes, xmur3 seeding — read: full
- [S4] MDN, *Pointer events* — https://developer.mozilla.org/en-US/docs/Web/API/Pointer_events — event model, capture, boundary events suppressed while captured, implicit capture on touch — read: full (source markdown)
- [S5] W3C, *Pointer Events* (Editor's Draft) — https://w3c.github.io/pointerevents/ — implicit pointer capture for direct manipulation, stream suppression and pointercancel, `[SecureContext] getCoalescedEvents` — read: relevant sections in full
- [S6] MDN, *touch-action* — https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/touch-action — gesture ownership, pointercancel, accessibility warning — read: full
- [S7] MDN, *EventTarget.addEventListener()* (passive) — https://developer.mozilla.org/en-US/docs/Web/API/EventTarget/addEventListener — passive defaults on window/document/body — read: relevant sections
- [S8] MDN, *Window.devicePixelRatio* — https://developer.mozilla.org/en-US/docs/Web/API/Window/devicePixelRatio — canvas DPR scaling, zoom effects — read: full
- [S9] Surma, *Pixel-perfect rendering with devicePixelContentBox* (web.dev; read from `GoogleChrome/web.dev` GitHub source) — https://web.dev/articles/device-pixel-content-box — pixel snapping, moiré, device-pixel-content-box code — read: full
- [S10] MDN, *Optimizing canvas* — https://developer.mozilla.org/en-US/docs/Web/API/Canvas_API/Tutorial/Optimizing_canvas — pre-render, layers, alpha:false, render differences only — read: full
- [S11] MDN, *Using Web Workers* (CSP section) and *Worker() constructor* — https://developer.mozilla.org/en-US/docs/Web/API/Web_Workers_API/Using_web_workers , https://developer.mozilla.org/en-US/docs/Web/API/Worker/Worker — blob/data workers inherit CSP; same-origin or blob/data only — read: relevant sections
- [S12] MDN, *Window.requestAnimationFrame()* — https://developer.mozilla.org/en-US/docs/Web/API/Window/requestAnimationFrame — paused in hidden iframes; use timestamps — read: full intro and parameters
- [S13] MDN, *Page Visibility API* — https://developer.mozilla.org/en-US/docs/Web/API/Page_Visibility_API — iframe visibility equals parent; timer throttling — read: full
- [S14] MDN, *Web Audio API best practices* (autoplay), *BaseAudioContext.state* (iOS `interrupted`), *Autoplay guide* — https://developer.mozilla.org/en-US/docs/Web/API/Web_Audio_API/Best_practices , https://developer.mozilla.org/en-US/docs/Web/API/BaseAudioContext/state , https://developer.mozilla.org/en-US/docs/Web/Media/Guides/Autoplay — read: full
- [S15] Chrome for Developers, *Autoplay policy in Chrome* — https://developer.chrome.com/blog/autoplay — Web Audio since Chrome 71, suspended context, iframe delegation — read: full
- [S16] WHATWG, *HTML Standard*: §6.4 user activation, §6.6 focus ("allow focus steps"), policy-controlled feature defaults — https://html.spec.whatwg.org/multipage/interaction.html , https://html.spec.whatwg.org/multipage/infrastructure.html — read: relevant sections in full
- [S17] MDN, *Window.localStorage* and *Using the Web Storage API* — https://developer.mozilla.org/en-US/docs/Web/API/Window/localStorage , https://developer.mozilla.org/en-US/docs/Web/API/Web_Storage_API/Using_the_Web_Storage_API — SecurityError cases, storageAvailable test — read: full
- [S18] WebKit blog, *Updates to Storage Policy* (Aug 2023) — https://webkit.org/blog/14403/updates-to-storage-policy/ — quotas, cross-origin frame 10% quota, eviction — read: full
- [S19] WebKit blog, *Full Third-Party Cookie Blocking and More* (Mar 2020) — https://webkit.org/blog/10218/full-third-party-cookie-blocking-and-more/ — 7-day cap on script-writable storage — read: relevant section in full
- [S20] Chrome for Developers, *Storage partitioning* — https://developer.chrome.com/docs/privacy-sandbox/storage-partitioning/ — partitioned third-party storage since Chrome 115 — read: full
- [S21] MDN, *`<iframe>`: sandbox attribute* — https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/iframe — allow-modals, allow-same-origin, dialog allowed regardless — read: relevant section
- [S22] WebKit blog, *More Responsive Tapping on iOS* (Dec 2015) — https://webkit.org/blog/5610/more-responsive-tapping-on-ios/ — 350 ms delay, fast-tap rules, touch-action: manipulation — read: full
- [S23] WebKit blog, *Designing Websites for iPhone X* (Sep 2017) — https://webkit.org/blog/7929/designing-websites-for-iphone-x/ — viewport-fit, env(safe-area-inset-*), max() — read: full
- [S24] WebKit blog, *New WebKit Features in Safari 13* — https://webkit.org/blog/9674/new-webkit-features-in-safari-13/ — Pointer Events, iPad desktop UA — read: relevant sections
- [S25] WebKit blog, *WebKit Features in Safari 16.4* — https://webkit.org/blog/13966/webkit-features-in-safari-16-4/ — OffscreenCanvas 2D, Fullscreen API on iPadOS, user activation API — read: relevant sections
- [S26] MDN *browser-compat-data* (JSON on `main`, read 2026-12-10) — https://github.com/mdn/browser-compat-data — version data for PointerEvent, getCoalescedEvents, devicePixelContentBoxSize, OffscreenCanvas, aspect-ratio, container queries, light-dark, dvh, structuredClone, dialog, Element.animate, vibrate, requestFullscreen, Scheduler.yield, user-select, -webkit-touch-callout, devicePixelRatio, AudioSession — read: full entries
- [S27] Redux docs, *Implementing Undo History* — https://redux.js.org/usage/implementing-undo-history — past/present/future algorithm — read: full
- [S28] redux-persist, `docs/migrations.md` and `src/createMigrate.ts` — https://github.com/rt2zz/redux-persist — ascending migrations, no downgrade — read: full
- [S29] Robert Nystrom, *Game Programming Patterns: Command* — https://gameprogrammingpatterns.com/command.html — undo/redo lists, persistent data structures — read: full
- [S30] Robert Nystrom, *Game Programming Patterns: Game Loop* — https://gameprogrammingpatterns.com/game-loop.html — fixed update, variable render, interpolation — read: full
- [S31] Glenn Fiedler, *Fix Your Timestep!* — https://gafferongames.com/post/fix_your_timestep/ — accumulator, 0.25 s clamp, spiral of death — read: full
- [S32] Red Blob Games, *Hexagonal Grids* — https://www.redblobgames.com/grids/hexagons/ — cube rounding, pixel↔hex — read: relevant sections
- [S33] W3C WAI-ARIA APG, *Grid Pattern* — https://www.w3.org/WAI/ARIA/apg/patterns/grid/ — one tab stop, key map — read: full keyboard section
- [S34] W3C WAI-ARIA APG, *Developing a Keyboard Interface* — https://www.w3.org/WAI/ARIA/apg/practices/keyboard-interface/ — roving tabindex vs aria-activedescendant — read: relevant section
- [S35] Paul Lewis, *FLIP Your Animations* — https://aerotwist.com/blog/flip-your-animations/ — FLIP steps, compositor-only properties, 100 ms window — read: full
- [S36] web.dev, *Measure performance with the RAIL model* (GitHub source `fast/rail`) — https://web.dev/articles/rail — 100 ms / 10 ms / 50 ms budgets — read: full
- [S37] web.dev, *Optimize long tasks* (GitHub source) — https://web.dev/articles/optimize-long-tasks — 50 ms long tasks, setTimeout yielding vs microtasks — read: relevant sections
- [S38] web.dev, *The large, small, and dynamic viewport units* (GitHub source) — https://web.dev/blog/viewport-units — svh/lvh/dvh semantics and throttled updates — read: full
- [S39] Alex Russell, *The Performance Inequality Gap, 2024* — https://infrequently.org/2024/01/performance-inequality-gap-2024/ — budgets, JS cost, Galaxy A51/Pixel 4a baselines — read: relevant sections
- [S40] Gabriele Cirulli, 2048 source: `js/local_storage_manager.js`, `js/keyboard_input_manager.js` — https://github.com/gabrielecirulli/2048 — fakeStorage fallback, 10 px swipe threshold — read: full files
- [S41] pzprjs (puzz.link engine), `src/puzzle/Operation.js` — https://github.com/robx/pzprjs/blob/master/src/puzzle/Operation.js — OperationManager history, chained operations, merge of repeated edits, trial mode — read: relevant parts
- [S42] PuzzleScript, `src/js/engine.js` — https://github.com/increpare/PuzzleScript/blob/master/src/js/engine.js — undo stack with diff consolidation; restart pushes an undo state — read: relevant functions
- [S43] Auroriax, *Edge Not Found* js13k 2020 postmortem (README) — https://github.com/Auroriax/js13k-2020 — logic/render separation for undo, skip-render when unchanged, ~79 kB → <13 kB zipped — read: full
- [S44] lopis, *Meow Mountain: postmortem of a 13kb game* — https://dev.to/lopis/meow-mountain-postmortem-of-a-13kb-game-5fb6 — emoji rendering varies by device; image-free graphics — read: full
- [S45] M. Dupree, *JS13K 2024 Postmortem* — https://sites.engineering.ucsb.edu/~mdupree/blog/JS13K_2024_Postmortem.html — show goals and win state; don't bit-pack prematurely — read: full
- [S46] ECMA-262 (living standard) — https://tc39.es/ecma262/ — implementation-approximated Math functions; sort order with inconsistent comparators — read: relevant sections
- [S47] W3C, *Audio Session API* (Editor's Draft) — https://w3c.github.io/audio-session/ — session types playback/transient/transient-solo/ambient/auto — read: full
- [S48] @puzzle internal, `research/platform/capabilities-and-rules.md` (digest of the artifact platform's own docs, runtime contract 0.2.109) — CSP, blocked APIs, storage wording, hot snapshot boot, theme attribute, layout rules, Workers from blob: — read: relevant sections in full
- [S49] W3C, *Understanding SC 2.5.8 Target Size (Minimum)* (WCAG 2.2) — https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html — 24×24 minimum; 2.5.5 uses 44×44 — read: full
- [S50] MDN, *hover* media feature — https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/At-rules/@media/hover — hover-capable primary input detection — read: full
- [S51] V8 blog, *Pointer Compression in V8* (30 Mar 2020) — https://v8.dev/blog/pointer-compression — 32-bit offsets instead of 64-bit tagged pointers in Chrome; up to 43% smaller V8 heap — read: full (added in verification)
- [S52] W3C, *Understanding SC 2.5.5 Target Size (Enhanced)* (WCAG 2.2) — https://www.w3.org/WAI/WCAG22/Understanding/target-size-enhanced.html — "at least 44 by 44 CSS pixels" (AAA) — read: SC text in full (added in verification)

Measurements (this session, reproducible from the scratch harness described above; companion code files contain the code under test):

- [M1] Playwright 1.63 + Chrome 158.0.8127.88 headless: mouse drag, CDP touch drag, long-press, keyboard, `touch-action: auto` vs `none`, Workers, `runSliced` long tasks, theme recolour, FLIP, `ask()`, hot boot, forced DSF 2.625 canvas box.
- [M2] Sandboxed `<iframe sandbox="allow-scripts">`: storage, IndexedDB, alert/confirm/prompt, `<dialog>`, origin; cross-site frame: focus on load, keys before and after a click, AudioContext state.
- [M3] User-activation timing on a fresh page: touch vs mouse, with and without a preceding Playwright `evaluate`.
- [M4] Rendering benchmark: DOM grid vs SVG rects vs Canvas 2D, N = 5…50, CPU throttling 1×/4×/6×, DSF 3.
- [M5] Square-board CSS layout at 360×640, 390×844, 700×500, 1240×800, 360×300.
- [M6] node 22.23.5: core self-test (RNG, chi-square, history, migrations, storage fallbacks, geometry, hex round-trip, path helpers, animator, encodings) in six time zones; DST comparison; copy-on-write cost and snapshot memory (`--expose-gc`) for Array, Uint8Array and string boards.

Verification measurements (2026-12-10, independent harnesses written for the fact-check, same Chrome 158 / Playwright 1.63 / node 22.23.5):

- [V1] User activation on a fresh page by event type: touch (CDP `Input.dispatchTouchEvent`), touch after a preceding `page.evaluate`, and mouse.
- [V2] 10×10 DOM grid painting on per-cell `pointerenter`: CDP touch drag vs mouse drag along one row.
- [V3] `<iframe sandbox="allow-scripts">` on an https top page: `localStorage`, `indexedDB.open`, `window.origin`, `alert`/`confirm`/`prompt` return values and timing, `<dialog>.showModal()`.
- [V4] `devicePixelContentBoxSize` under `--force-device-scale-factor=2.625` for canvases of 333.31, 200.7 and 100.5 CSS px at many fractional offsets.
- [V5] node `TZ=America/New_York`: naive local-midnight division vs `dayNumber(localDayKey())` for 8 and 9 March and 1 and 2 November 2026.
- [V6] Rendering re-run: 30×30 and 50×50, CPU throttling 1× and 6×, main-thread cost (median of 25) and rAF frame intervals for full-board changes per frame, at device scale factor 1 and 3.
- [V7] Snapshot memory in Chrome 158 (`--enable-precise-memory-info --js-flags=--expose-gc`, `performance.memory.usedJSHeapSize`) and in node 22 (`process.memoryUsage()`), 1,000 copy-on-write snapshots.
- [V8] node: `createHistory` with `limit: 10`, 30 moves, then `log()` and `replay()`; before and after the fix. Also a browser smoke test of `bindBoardPointer` + `createHistory` (touch and mouse drags paint 10 cells and undo as one step) and of `runInWorker` (same seeded output as the main thread; a 300 ms timeout fired at 302 ms).

---

## Gaps

The report covers every part of the brief. These smaller items are missing or thin. They are listed for a later pass and were not researched here:

- No code snippet for safe-area handling (`viewport-fit=cover` plus `max(16px, env(safe-area-inset-left))` padding). §2.5 describes it only in prose.
- No WebGL guidance beyond the decision-matrix row: no context-loss handling and no minimal three.js-from-cdnjs board.
- No two-pointer pinch-zoom/pan layer or magnifier for boards above 13×13. §2.2 recommends one but gives no pattern or code.
- All performance numbers come from headless desktop Chrome with CPU throttling (see Open question 4). There are no Safari/WebKit runtime measurements, and the WebKit host was not available to Playwright here.

## Verification log

Adversarial fact-check, 2026-12-10. The checker tried to refute each claim from primary sources or independent re-measurement, not from the author's harness.

| # | Claim (short) | Verdict | Evidence |
|---|---|---|---|
| 1 | HTML spec: `pointerdown` is activation-triggering only for mouse, `pointerup` only for non-mouse. Touch `pointerdown` gave `isActive=false`; `pointerup`, `touchend` and `click` gave `true` | **confirmed** | HTML Standard user-activation text read directly ("pointerdown", provided the event's pointerType is "mouse"; "pointerup", provided … not "mouse"; "touchend") [S16]. [V1] reproduced it: touch `pointerdown=false`, `touchstart=false`, `pointerup=true`, `touchend=true`, `click=true`. Note that `click` is not itself in the spec list; it is `true` because the earlier `pointerup`/`touchend` already activated the page |
| 2 | Touch pointers are implicitly captured on `pointerdown`. Per-cell `pointerenter` painted 1 of 10 cells (touch) vs 10 of 10 (mouse) | **confirmed** | Pointer Events ED: direct-manipulation inputs "SHOULD behave exactly as if setPointerCapture was called on the target element just before the invocation of any pointerdown listeners" [S5]. [V2] reproduced 1 vs 10 |
| 3 | `getCoalescedEvents()` is `[SecureContext]` and reached Safari only in 18.2 | **confirmed** | Pointer Events ED IDL: `[SecureContext] sequence<PointerEvent> getCoalescedEvents();` [S5]. BCD `api/PointerEvent.json`: Safari 18.2, iOS mirror, Chrome 58, Firefox 59 [S26] |
| 4 | `devicePixelContentBoxSize` not in Safari; read axes separately (333.31 px → 875×874 at DSF 2.625) | **confirmed** | BCD `ResizeObserverEntry.devicePixelContentBoxSize`: Safari `false`, Chrome 84, Firefox 108 [S26]. [V4] got 875×874 and 874×875 at some offsets and 875×875 at others; naive rounding was off by one device pixel for a 200.7 px canvas. Harness caveat added in §2.3 |
| 5 | Sandbox without `allow-same-origin`: `localStorage`/`indexedDB` throw `SecurityError`; `alert` → `undefined`, `confirm` → `false`, `prompt` → `null` in ~0 ms; `<dialog>.showModal()` works | **confirmed** (console text unverified) | [V3]: `SecurityError` ×2, origin `"null"`, `undefined`/`false`/`null` in 0 to 0.2 ms, dialog `open === true`. The "Ignored call" console messages were not captured by the verification harness (the sandboxed frame's log entries did not reach the main-target CDP session), so that detail rests on [M2] only |
| 6 | WebKit: cross-origin frames get 10% of the main frame's quota; ITP 7-day cap; Chrome partitions third-party storage from 115 | **confirmed**, scope narrowed | WebKit blog (Aug 2023): "currently 10% of the main frame's origin quota", from Safari 17.0 [S18]. WebKit blog (Mar 2020): seven days of Safari use without interaction, Safari 13.1 / iOS 13.4 [S19]. Chrome docs: "enabled for all users on Chrome 115 and later", keyed by origin + top-level site (+ ancestor bit) [S20]. Versions added in the text; the iframe case of ITP downgraded to M |
| 7 | bryc: sfc32 passes PractRand and BigCrush; mulberry32 skips about a third of 32-bit outputs | **confirmed** | `PRNGs.md` read directly: "passes PractRand, as well as Crush/BigCrush (TestU01)". mulberry32 "appears to skip a third of all 32-bit values", per a later comment by its author, who recommends SplitMix32 [S3]. bryc also says xmur3 is good "on paper" but "I haven't tested it thoroughly" (L for the seeding hash itself) |
| 8 | `TZ=America/New_York`: naive day number 66 for both 8 and 9 March 2026; `Date.UTC` version 66 and 67 | **confirmed** | [V5]: naive 66/66 and 303/305 (304 skipped); `dayNumber` 66/67 and 304/305. The patched self-test also passed in New York, Lord Howe, Kiritimati, St John's and Istanbul |
| 9 | 50×50 at 6×: DOM 19.6 ms, SVG 31.1 ms, Canvas 2D 3.1 ms; frame intervals 38.6 / 38.1 / 16.7 ms | **confirmed in order and magnitude; qualified** | [V6] with a different harness: 15.9 / 23.5 / 3.1 ms main-thread cost. Frame-interval medians were 33.4 / 50.0 / 16.7 ms at DSF 1, but Canvas fell to 33.3 ms with a 2160² backing store at DSF 3 (software raster). Caveat added to §2.1; stays M |
| 10 | 1,000 snapshots of 2,500 cells: 20.06 MB plain arrays, 2.69 MB `Uint8Array`, 2.54 MB strings (node 22); 15×15 plain 1.86 MB | **corrected** (scope) | [V7] node reproduced 20.20 / 2.83 / 2.70 MB. Node 22 is built without pointer compression; in Chrome 158 the same test measured 10.05 / 2.62 / 2.53 MB (15×15 plain 0.93 MB) [S51]. The text now states both runtimes; the recommendation stands |
| 11 | WCAG 2.2 SC 2.5.8 (AA) 24×24, SC 2.5.5 (AAA) 44×44; at 328 px, 44 px fits 7×7 and 24 px fits 13×13 | **confirmed** | W3C Understanding docs for 2.5.8 and 2.5.5 read directly [S49][S52]; 328/44 = 7.45 and 328/24 = 13.67 |
| 12 | Playwright's `page.evaluate` grants transient user activation and can mask activation bugs | **confirmed** | [V1]: after one `page.evaluate(() => 1)`, touch `pointerdown` reported `isActive=true` (it was `false` on a fresh page) |
| 13 | `createHistory`: "the undo count is capped, not the move count" | **corrected (code bug fixed)** | [V8]: with `limit: 10` and 30 moves, `log()` returned 10 moves and the replayed save had 10 painted cells instead of 30. Fixed with a `trimmed` action list in `code.js`; regression assertions added; self-test passes |
| 14 | `aria-activedescendant` is the pattern for Canvas and SVG boards | **corrected** | APG *Developing a Keyboard Interface*: the value is "the id of the element within the container" [S34]. A bare canvas has no such element, so Canvas needs a DOM proxy or a live region. §3.4 rewritten |
| 15 | Passive defaults for `touchstart`/`touchmove`/`wheel` on window, document, documentElement and body | **confirmed** | MDN `addEventListener` source (mdn/content): defaults to `true` for wheel, mousewheel, touchstart and touchmove on those four targets [S7] |
| 16 | redux-persist runs ascending migrations and refuses downgrades | **confirmed** | `docs/migrations.md` sentence matches verbatim; `src/createMigrate.ts` logs "downgrading version is not supported" and returns the state unchanged [S28] |
| 17 | ECMA-262: inconsistent comparators make sort order implementation-defined; `Math.sin` etc. are implementation-approximated | **confirmed** | tc39.es/ecma262 read: "The sort order is implementation-defined if sortCompare is not a consistent comparator"; `Math.sin` returns "an implementation-approximated Number value" [S46] |
| 18 | Compat rows in §3.5 (`scheduler.yield` Chrome 129 / Firefox 142 / no Safari; `light-dark()` Safari 17.5; `devicePixelRatio` zoom note before Safari 26.4; `OffscreenCanvas` 2D Safari 16.4; container queries Safari 16; `Element.animate` Safari 13.1; `vibrate` notes; iOS fullscreen iPad-only; `AudioSession` Safari 16.4) | **confirmed** | BCD JSON on `main` read directly for each entry [S26]. The `devicePixelRatio` row can be raised from M to H |
| 19 | WebKit 350 ms tap delay; `width=device-width` at initial scale and `touch-action: manipulation` remove it | **confirmed** | WebKit blog *More Responsive Tapping on iOS* read directly [S22] |
| 20 | APG grid: one tab stop; Home/End, Ctrl+Home/End, Page Up/Down by an author-chosen number of rows | **confirmed** | APG grid pattern read directly: "Only one of the focusable elements contained by the grid is included in the page tab sequence" [S33] |

Code checked: `node html5-puzzle-engineering.code.js` passes (after the fix) in six time zones. `dom.js` was loaded into headless Chrome together with `code.js` ([V8]). `bindBoardPointer` touch and mouse drags each painted 10 cells and undid as one step, and `runInWorker` matched the main thread and timed out at 302 ms for a 300 ms limit. No other defects were found in `dom.js`.

Not re-verified, and kept at the author's confidence: the platform-internal [S48] statements, the cross-site focus behaviour in §3.4 (M), the `AudioContext` cross-site test [M2], the FLIP and long-press timings [M1], and the js13k postmortem quotes [S43][S45].
