# Crossing Notes: engine and content pack

Crossing Notes is a crossword built from your own words. A giver writes 5 to 20 answers, each clued with a moment the two of them share, and adds a message. The page lays out a grid, and the solver works through it to reach the message. There is also a weekly house crossing set in an invented ferry hut called Merrin Reach.

This folder holds the **rules and content only**. There is no UI, and nothing here touches the DOM.

| File | What it is |
|---|---|
| `engine.js` | One ES2020 file with no dependencies. On a page it is the `<script id="engine">` body and sets `globalThis.Engine`. In Node it is `module.exports`. It never calls `Math.random` or `Date`. |
| `content.js` | `var CONFIG = {...}`: page text, theme, rules, 6 house crossings with story, and a demo gift. |
| `test/run.js` | The test suite: `timeout 900 node games/crossing-notes/test/run.js`. Add `--quick` to skip Chromium, the time-zone sweep and timings. |
| `test/goldens.json` | 26 golden layouts and the demo gift code, made with `PZ.rng.create`. |
| `test/make-goldens.js` | Regenerates the goldens and prints any digest that changed. |
| `test/old-codes.json` | Four gift codes frozen from engine 1.0.0. Never regenerate it: the tests open each one to prove old `CN1-` codes still work. |
| `test/render.js` | `render(layout)`: the ASCII picture of a grid, for the goldens and logs (moved out of the engine in 1.2.2). |
| `test/chromium.js` | Headless Chromium check: goldens byte-identical, `selfTest`, and timings at 1× and 4× CPU throttle. |
| `test/page.js` | Headless Chromium on the built `page/index.html`: the Help row, the offers, the card's Help value and share line, the bulb's sentence (round 4). |

Confidence tags used below: **H** means measured here by a test that would fail otherwise. **M** means measured on a proxy, or follows from a design argument. **L** means an estimate.

---

## 1. API

Every seeded function takes `rng` first. That is the `PZ.rng` module (only `.create(seed)` is used, plus `.daily` for `weekly`), or any function `seed -> generator` with `next/int/shuffle/pick`. The engine draws randomness from nowhere else. **H**: a `Math.random` tripwire in Node and in Chromium counts 0 calls.

### 1.1 Answers and lists

```js
Engine.normAnswer('Café')   // { answer: 'CAFE', error: null }
Engine.normAnswer('Ærø')    // { answer: 'R', error: { code: 'lost', chars: ['Æ', 'Ø'] } }
Engine.normAnswer('ox')     // { answer: 'OX', error: { code: 'short' } }
```

- Accents fold, so Café becomes CAFE and Straße becomes STRASSE.
- Spaces, hyphens, apostrophes and full stops only separate words, so "ice-cream" becomes ICECREAM.
- Nothing is dropped silently. Each of these is a named error: letters outside A–Z after folding (Æ Œ Ø Ł Þ Đ Ħ Ŧ Ŋ, non-Latin scripts), digits, symbols, answers under 3 letters, and answers over the grid's longest line.

**Errors.** Every builder or list error has this shape:

```
{ code, path, j, word, params, problem, fix, message }
```

where `message` is `path: problem; fix: fix`. Examples:

```
CONFIG.puzzles[0].entries[3].answer: BUZZ shares no letters with the other answers; fix: add a word that shares letters with it, or remove it.
CONFIG.puzzles[0].entries[4].answer: "Æsir" has letters that are not A-Z after removing accents (Æ); fix: spell it in plain A-Z, e.g. Æ->AE.
CONFIG.puzzles[0].entries[5].answer: "2nd" has digits (2); fix: spell numbers as words, e.g. 2 -> TWO.
```

Error codes:

- `missing`, `lost`, `digit`, `symbol`, `short`, `long`, `repeat`, `count`, `list`.
- `island` (one word shares no letters), `group` (a cluster shares no letters with the rest).
- `budget` (too many letters for the largest allowed lane).
- `nofit` and `stuck` (the search could not place a word).
- `crossings`.

When a list is impossible, the fix always names the words, for example "add a word that shares letters with it". It never says "use a bigger grid".

`CONFIG.text.maker.<code>` holds the maker-facing wording, with `{word}`, `{n}`, `{max}` and similar placeholders. Fill them with `Engine.say(text, err.params)`.

Other list functions:

- `Engine.checkEntries(entries, opts)` returns `{ answers, errors }`. It runs all content checks before any layout.
- `Engine.counter(entries, { maxLane, phoneGrid })` is the live letter counter for a maker form:

  ```js
  Engine.counter(herbs) // { entries: 8, letters: 42, lane: 'phone', max: 60, top: 72, left: 30, over: 0 }
  ```

### 1.2 Lanes and the builder (generator `cn:g1`)

| Lane | Box | Letter budget | When |
|---|---|---|---|
| `phone` | 10×12 (or 11×11 with `rules.phoneGrid: "11x11"`, budget 55) | 60 | Default. About 34 px cells at 360 px. |
| `zoom` | 13×13 | 72 | Automatic from 61 letters, or if the phone box fails. |
| `large` | 15×15 | 95 | Only with `rules.maxLane: "large"`. Below the 24 px cell floor on phones. |

Hard caps: 5–20 entries, 3–15 letters per answer.

```js
const b = Engine.build(PZ.rng, entries, { layoutSeed: 1, maxLane: 'zoom', phoneGrid: '10x12', path: 'CONFIG.puzzles[0]' });
// ok:    { ok: true, gen: 'cn:g1', seed: 'cn:g1:edcd5ae6:1', cols: 10, rows: 12, lane: 'phone', letters: 42, tried: ['phone'],
//          placements: [{ entry, answer, row, col, dir: 'across'|'down', number }], stats: { perms, restarts, nodes, distinct, ... } }
// fail:  { ok: false, gen: 'cn:g1', errors: [ ... ], best?: { placed, of, unplaced } }
Engine.digest(b)          // 'fb1f1233' (hex8 of the placements), used by the goldens
Engine.packLayout(b)      // 'cn:g1/10x12/2.4a 7.3a 1.5d ...'; Engine.unpackLayout(text, entries) reverses it
```

- **Seed.** The seed is `cn:g1:<hex8 of the answers>:<layoutSeed>`, the same as `PZ.rng.seed('cn', 1, hex, s)`.
- **Same input, same grid.** Same answers and `layoutSeed` give the same grid on every device. **H**: 26/26 goldens are byte-identical in Node 22 and HeadlessChrome/158.
- **Greedy phase.** 40 greedy permutations run first.
- **Search phase.** If greedy fails, a depth-first search runs with Luby restarts and a Zobrist transposition table.
- **Caps.** The search is capped by nodes (`backtrackNodes` 100,000) and by placement tests (`backtrackWork` 1,000,000). It is never capped by time, so results do not depend on device speed.
- **layoutSeed.** `layoutSeed` *s* picks the *((s-1) mod count)*-th of the distinct complete layouts found. They are ranked by crossings, then area.
- **Lane fallback.** `build` tries the smallest lane whose letter budget fits, then larger ones up to `maxLane`.
- **Single box.** `layout()` / `layoutSteps()` build in exactly one box: `{ maxCols, maxRows }`.
- **Progress.** `buildSteps(rng, entries, opts)` is a generator that yields `{ phase: 'greedy'|'search', step }` and returns what `build` returns.

Checking and measuring a layout:

- `Engine.validateLayout(layout, entries, rules)` returns `string[]`. An empty array means valid. It checks bounds, letters, overlaps, touching words, connectivity, numbering and minimum crossings. It is guarded against garbage such as `null` placements, non-integer positions and an empty grid.
- `Engine.friendliness(layout)` returns `{ entries, crossingsPerEntry, minCrossings, checkedPct, longestUnchecked, density, band, word }`. The band is:
  - `friendly` when crossings per entry are ≥ 2.0 and the longest unchecked run is ≤ 4.
  - `tough` when the run is ≥ 6 or crossings per entry are < 1.6.
  - `typical` otherwise.
  - `word` names the entry to fix.
  - A layout that is a tree (no loops) scores 2(n-1)/n, which is 1.78 for 9 words. So "friendly" needs at least one loop.

### 1.3 Solving model (pure; used for both play and tests)

```js
const m = Engine.model(layout, entries); // { cols, rows, n, sol, acr, dwn, num, entries, cells }
// m.entries: [{ k, j, id: '3a', num, dir, answer, clue, len, cells }] in clue order: across by number, then down
let s = Engine.start(m, { assist: 'standard' }); // { sol, fill, mark, assist, checks, reveals, hints, mistakes, done }
s = Engine.apply(s, { type: 'letter', i: 24, ch: 'B' });
```

**Cells.** A cell index is `i = row * cols + col`. `sol` and `fill` are strings, with `.` for blocks and empty squares.

**Marks.** `mark` holds one character per cell:

| Mark | Meaning | Locked? |
|---|---|---|
| `.` | no mark | no |
| `x` | checked, wrong | no |
| `c` | checked, right | yes |
| `r` | revealed | yes |
| `g` | given (relaxed assist) | yes |

**Actions** for `apply(state, action)`:

- `{type:'letter', i, ch}`
- `{type:'clear', i}`
- `{type:'check'|'reveal'|'hint', cells?}`. Without `cells`, the action covers the whole grid.

**Return values.** `apply` never mutates the state. It returns:

- a new state;
- **the same object** for a no-op, which `PZ.state.history` does not record;
- `null` when the action is not allowed. That covers a locked cell, a block, a bad character, a finished grid, and hints in expert mode.

**Assist levels:**

- `relaxed` gives each word's first letter.
- `standard` allows everything.
- `expert` allows no hints or reveals, and Check only on a full grid.

**Reading the state:**

- `letters(m, s)` returns `{ filled, total }`: squares with a letter, right or wrong alike, and all letter squares. Use it for every visible count: the meter, the "28 of 42 letters" read-out, the screen-reader text and the share curve.
- `progress(m, s)` is `filled / total`, 0..1.
- `isSolved(s)` (also `s.done`) is the solve.
- `outcome(s)` is `playing`, `clean`, `hinted` or `revealed`. A reveal always reads as solved with help.
- `units(m)` lists the answers.
- `solution(m)` returns `m.sol`.

**No leak (H).** Nothing the engine exports counts right letters. Right and wrong show only in the marks that Check, Hint and Reveal write (`x`, `c`, `r`) and at the solve. A test types a right and a wrong letter into the same square from 1,050 seeded states (7 grids × 3 assist levels × 50): `progress`, `letters`, `events`, `outcome` and the cursor come out the same every time, except for the solve itself. A negative control patches the 1.0.0 leak back in and checks that both this test and `selfTest` catch it.

**Story hooks.** `events(m, before, after)` returns trigger records, for example `[{ on: 'unit', key: 'TIDE' }]`. The triggers are:

- `unit`: a word confirmed by Check, Hint or Reveal (every square marked `c`, `r` or `g`). Typing alone never fires it, even when the word is right.
- `progress`: letters filled, key `'0.25'`, `'0.5'` or `'0.75'`.
- `mistake`, `hint`.
- `solved` or `revealed`. Typing the last letter gives exactly `[{ on: 'solved' }]`.

`start` and `idle` come from the page clock. The page reads unit, solved and revealed, so CONFIG beats take only those three (1.2.1).

### 1.4 Cursor and keyboards (kept outside the undo history)

The cursor is a separate value, `view = { cur, dir: 'across'|'down' }`, so moving it never adds an undo step.

```js
let view = Engine.startView(m, s);                 // first empty cell of the first unfinished word
const r = Engine.input(m, s, view, intent, { skipFilled: true, jumpOnComplete: true });
// -> { action: {type:'letter', i, ch} | {type:'clear', i} | null, view, command?: 'undo'|'redo' }
```

**Intents:**

- `letter {ch}`, `backspace`, `delete`
- `move {dr, dc}`, `toggle`, `tap {i}`, `clue {k}`
- `next`, `prev`, `home`, `end`
- `undo`, `redo`

**Conventions.** These follow common crossword conventions and are not copied from any product:

- **Typing.** Typing fills the cell and moves on. It skips filled cells, and wraps to an empty cell earlier in the word.
- **Finishing a word.** Completing a word jumps to the first empty cell of the next unfinished word.
- **Correcting a full word.** Typing into a word that was already full moves one cell at a time, with no jump.
- **Backspace.** It clears the current letter. On an empty cell it steps back and clears that one. At the start of a word it moves to the last cell of the previous word. Locked cells are never cleared. Straight after a letter, Backspace clears that letter (the view a letter returns carries `back`), even when typing skipped filled cells or jumped to the next word; so a typo fixed with Delete and the right letter never lands on a crossing word (1.2.2).
- **Changing direction.** Tapping the selected cell, or pressing Space, toggles across/down. Tapping a new cell keeps the direction if that cell has a word in it.
- **Arrows.** An arrow across the current direction first turns, then moves. Along the direction it moves and jumps over blocks.
- **Word navigation.** Enter and Shift+Enter (or `next`/`prev`) go to the next or previous unfinished word.

Input sources:

- **Physical keyboards.** `Engine.keyIntent(keyboardEvent, { tabMovesClue })` maps keys to intents. It returns `null` for anything the page should leave alone. Tab is left to the browser unless `tabMovesClue` is set. Ctrl/Cmd+C stays with the browser. Ctrl/Cmd+Z is undo; Shift+Ctrl/Cmd+Z and Ctrl/Cmd+Y are redo. Accented keys fold, so é becomes E.
- **On-screen keyboards.** `Engine.softKey(name)` maps the page's own keys: `'a'..'z'`, `back`, `turn`, `next`, `prev`.
- **Phone system keyboards.** The page never opens the phone's own keyboard; it uses its on-screen keys. `textIntents` (the `beforeinput` mapper) was test-only and left the engine in 1.2.2.

**Check and reveal.** `Engine.scope(m, view, 'letter'|'word'|'grid')` gives the cells for Check and Reveal:

```js
apply(s, { type: 'reveal', cells: Engine.scope(m, view, 'word') })
```

### 1.5 Hint ladder

```js
const h = Engine.hint(m, s, view);  // { kind: 'check'|'fix'|'letter'|'word', k, cells, n? } | null
const a = Engine.hintAction(h);     // { type: 'check', cells } | { type: 'hint', cells } | null
```

The ladder works in this order:

1. **Wrong letters first.** If any filled letter is wrong and unmarked, the hint is `check` for one word that contains a wrong letter, preferring the current word. Its action *is* the Check of that word, and `text.hints.check` says so ("… They are marked."). `n` is the number of marks that Check adds in that word; it never counts wrong letters elsewhere in the grid. A hint never fills a letter on top of a wrong one.
2. **Marked but not fixed.** If every wrong letter is already marked, the hint is `fix`, with no action. The page says "{n} marked letters are still wrong".
3. **One letter.** Otherwise the hint gives one letter of the current word, preferring a cell that also helps the crossing word. If the current word is full, it moves on to the next unfinished word.
4. **Whole word.** The next hint on a word that already has a revealed letter gives the whole word.

`CONFIG.text.hints` has the wording. **H**: the tests cover the route to Check, the `fix` case and the letter-then-word sequence.

### 1.6 Weekly house crossing

```js
const wk = Engine.weekly(PZ.rng, CONFIG.puzzles.length, PZ.rng.daily.key(new Date()), CONFIG.rules.firstWeek);
// { week: 8, monday: '2027-02-01', index: 5 }
```

- **Weeks.** Weeks run Monday to Sunday on the viewer's **local** date. Week *n* shows puzzle *n-1*. Before `firstWeek`, it is week 1.
- **No repeats (1.2.1).** `index` is `min(week - 1, count - 1)`: the list is never shuffled or repeated. The seeded weekly cycles of 1.0–1.2.0 are gone, because the page never showed them.
- **The page's arc.** It caps `week` at the number of puzzles and gives each player the earliest posted week they have not solved, so nobody skips a note. A late starter's card offers "Go to week {n}" until they have caught up, then "Make a gift". When all are solved the status reads "That's every crossing so far.", and a replay (Start again on a solved week) shows "From the archive" in the status line. No "Week 7" ever shows.
- **H, 2027 sweep.** Every 2027 date gives one posted week that moves on only on Mondays and never goes back.
- **H, time zones.** A child-process sweep over 6 time zones (UTC, New York, London, Lord Howe, Chatham, Kolkata) at every hour around the DST changes passes 2,190 checks per zone.

### 1.7 Visitor text, lint and gifts

**Cleaning.** `Engine.clean(text, multiline)` does the following:

- Applies NFC and turns line separators into `\n`.
- Removes control characters, bidi embeddings/overrides/isolates, zero-width space, word joiners, the BOM, tag characters and invisible fillers. It keeps ZWJ/ZWNJ and LRM/RLM, so emoji and Arabic/Indic text still work.
- Replaces `<` and `>` with ‹ and ›.
- Collapses runs of spaces.

**Clue lint.** `Engine.lint(entries, { path, clueBar })` returns `[{ code, level, j, path, params, message }]`:

| Code | Level | Meaning |
|---|---|---|
| `clueEmpty` | error | the clue is empty |
| `clueLong` | error | over 92 characters |
| `clueBar` | warn | over `rules.clueBar`, default 46, the clue bar width on a phone |
| `giveaway` | error | the clue contains the answer, an inflection of it (S, ES, D, ED, ING, ER, ERS, LY), or words that run together into it |
| `root` | warn | the clue shares a 4+ letter stem with the answer |
| `other` | warn | the clue names another answer |

Characters are counted as graphemes.

**Gift sanitizer.** `Engine.sanitizeGift(gift, { mode: 'make'|'decode', maxLen, clueBar, blocklist })` returns `{ ok, gift, errors, warnings }`.

- **Shape.** The gift is `{ title, to, from, message, entries: [{ answer, clue }] }`.
- **Never truncates.** Anything over a cap is a named error: `titleLong`, `toLong`, `fromLong`, `messageLong`, `messageEmpty`, `lines`, `count`, `long`, `repeat`, `link`, `blocked`, plus the answer and clue errors.
- **Links.** A web address anywhere is an error, because gifts carry no links.
- **Contact details.** Email addresses and phone numbers give a `pii` **warning** when making a gift: anyone with the code can read it.
- **Blocklist.** `blocklist` is a list of words the page refuses, matched on whole words after folding. The page ships `rules.blocklist`; the engine has no list of its own.

Gift codes are covered in section 4.

### 1.8 CONFIG helpers and self-test

- **`Engine.SPEC`** is the rule set for `PZ.config.check(CONFIG, Engine.SPEC)`. Custom checks run the builder and the clue lint on every puzzle, so a bad answer is reported at its path:

  ```
  CONFIG.puzzles[0].entries[2] answer: "Ærø" has letters that are not A-Z after removing accents (Æ Ø); fix: ...
  CONFIG.rules.firstWeek must be a Monday.
  ```

  The shipped CONFIG checks with **0 errors and 0 warnings** (**H**).

  - `text.page` holds the page's own lines (see §3). Its placeholders are checked: `wrap` {from} {title}, `wrapUrl` {from} {title} {url}, `copied` {to}, `checkBad` {n}, `journalCount` {n} {total}. `make` and `open` are button labels of 18 characters at most.
  - `theme` takes core 0.2's five world inputs `band tile ink fill glow`, each as `'#rrggbb'`, `'oklch(L C h)'` (L from 0 to 1, or a percentage) or `[L, C, h]`, the forms `PZ.theme` reads. `theme.light` and `theme.dark` take an input or a `PZ.theme.TOKENS` name per mode, for example `dark: { tile: 'oklch(.34 .014 80)' }`.
- **`Engine.prepare(rng, checkedConfig, i)`** returns the layout for puzzle *i*, plus `.model`. It is cached per puzzle object. A stored `layout` string is used if it still validates; otherwise the layout is built from the entries.
- **`Engine.selfTest(CONFIG, PZ)`** returns 21 checks `[{ ref, name, ok, detail? }]`:
  - house builds, validation, friendliness and lint;
  - determinism and the 4 built-in goldens;
  - 8 fault lists, each with its named error;
  - the demo gift round trip, with a flipped character reading as `typo` and a cut code as `incomplete`;
  - the hint route to Check;
  - typing to solve, and reveal reading as `revealed`;
  - **no leak** (ref 45): from 50 seeded part-filled states of puzzle 0, a right and a wrong letter in the same square give the same `progress`, `letters` and `events`;
  - the 2027 weekly sweep (one posted week per date, moving on only on Mondays, never back).

  **H**: it takes 12–13 ms in Node, 18 ms in Chromium and 62 ms at 4× throttle. The output is identical across runs.
- **Constants:** `VERSION` (`'1.2.3'`), `GEN`, `LANES`, `CAPS`, `DEFAULTS`.
- **Utilities:** `fold`, `hash32` (xmur3, the same as `PZ.rng.hash`), `seedFor`, `numberGrid`, `entryAt`, `say`.
- **Test-only:** `encodeRaw` is an unchecked packer. Pages must not use it.

---

## 2. Wiring a page (maker and solver)

The page owns the DOM, the focus and the timers. The engine owns every rule.

### 2.1 Solver

```js
const R = PZ.rng, res = PZ.config.check(CONFIG, Engine.SPEC);  // show res.errors in the core's error panel
const C = res.value;
const wk = Engine.weekly(R, C.puzzles.length, R.daily.key(new Date()), C.rules.firstWeek);
const p = Engine.prepare(R, C, wk.index), m = p.model;          // p.ok false -> show p.errors[0].message
const h = PZ.state.history(Engine.apply, Engine.start(m, { assist: C.rules.assist }));
let view = Engine.startView(m, h.state);

function step(intent) {
  if (!intent) return;
  const r = Engine.input(m, h.state, view, intent);
  if (r.command) h[r.command]();                                  // undo / redo
  const before = h.state;
  if (r.action) h.dispatch(r.action);
  view = r.view;
  for (const ev of Engine.events(m, before, h.state)) keep(ev);   // match puzzle.beats by on + key; unit beats go to the journal
  const L = Engine.letters(m, h.state);                            // filled letters only: never a count of right ones
  meter(L.filled / L.total); readout(Engine.say(C.text.counter, { letters: L.filled, max: L.total }));
  draw();                                                          // cells from h.state.fill / mark, cursor from view
}
document.addEventListener('keydown', (e) => { const it = Engine.keyIntent(e); if (it) { e.preventDefault(); step(it); } });
keyboardButton.onclick = () => step(Engine.softKey(button.dataset.key));
cell.onclick = () => step({ type: 'tap', i });  clueRow.onclick = () => step({ type: 'clue', k });
checkWord.onclick = () => h.dispatch({ type: 'check', cells: Engine.scope(m, view, 'word') }); // then text.page.checkBad / checkBad1 / checkGood
hintBtn.onclick = () => { const x = Engine.hint(m, h.state, view); say(C.text.hints[x ? x.kind : 'none'], ...); const a = Engine.hintAction(x); if (a) h.dispatch(a); };
```

- **No story during play.** Draw right and wrong letters alike until Check, Hint or Reveal marks them. A full grid that is not solved shows `text.page.full`. The note and the solved beat show at the solve; `unit` beats ("Also that week") wait for the journal, `text.page.journal`.

- **No permalinks.** The page reads no URL hash. The SPEC still refuses puzzle ids that clash with claude.ai's reserved names (settings, sidebar, customize, upgrade, downloads, comment and comment-*), so a later hash route stays safe.
- **Rendering text.** Use `textContent` for every clue, note, beat and gift field, and never `innerHTML`. The engine already turns `<` and `>` into ‹ and ›, but treat that as a second line of defence, not the first.
- **Finish card.** `Engine.outcome(state)` decides between `text.solved` and `text.solvedHelp`.

### 2.2 Maker

```js
// live, on every keystroke (cheap): counter and lint
const c = Engine.counter(rows, { maxLane: C.rules.maxLane, phoneGrid: C.rules.phoneGrid });  // "{letters} of {max} letters"
const issues = Engine.sanitizeGift(form, { mode: 'make', clueBar: C.rules.clueBar }).errors;   // say(text.maker[e.code], e.params)

// on "Make it": build off the main thread, then encode
const input = { entries: gift.entries, opts: { maxLane: C.rules.maxLane, phoneGrid: C.rules.phoneGrid } };
const lay = await PZ.rng.offThread(function* (inp) { return yield* Engine.buildSteps(PZ.rng, inp.entries, inp.opts); },
  input, { scripts: ['pz-core', 'engine'], onProgress: spin });
const out = Engine.encodeGift(PZ.rng, Object.assign({}, gift, { layout: lay }));  // { ok, code, layout, warnings } | { ok:false, errors }
const band = Engine.friendliness(out.layout);                                       // text.bands[band.band] with {word}
```

- **Sharing.** The giver copies `Engine.say(C.text.page.wrap, { from, title })` (or `wrapUrl` with `{ url: C.shareUrl }` when it is set), a blank line, then `out.code`. Build the code before the click, so `clipboard.writeText` runs inside it; then show `text.page.copied`, or `copyFailed` with the text selected. The solver pastes the whole message into an "Open a gift" box, and the page runs `Engine.decodeGift(PZ.rng, pasted)`. On `ok: false`, show `C.text.gift[reason]`.
- **Building in a page script.** `buildSteps` yields often, so `offThread` can also use its main-thread fallback. One search restart can still block for up to about 50 ms at 1× speed (see Open issues).

---

## 3. CONFIG: what is safe to remix

| Field | Safe to change? | Notes |
|---|---|---|
| `text.*` | Yes | Keep each `{placeholder}`. The SPEC names any that go missing. `text.shell`, `text.input`, `text.save` and `text.config` (the error box's words) are passed through to the core. `text.page` holds the page's own lines: the gift wrap sentence, copy results, Check results, the solve status, "How it works", the two gift buttons (18 characters at most) and the journal label. |
| `theme.*` | Yes | The five world inputs `band`, `tile`, `ink`, `fill`, `glow` (`#rrggbb`, `oklch(L C h)` or `[L, C, h]`), `ground`, `light` / `dark` (an input or a `PZ.theme.TOKENS` name per mode), `radius` and `font`. |
| `story.*`, `puzzles[i].hook`, `.note`, `.beats` | Yes | The puzzle never reads them. `story.mode: "off"` removes the story and leaves the puzzles unchanged. A note is at most 60 words, and a note plus its solved (or revealed) beat at most 80. A card beat is at most 60 words; an inline beat is at most 90 characters. A `unit` beat fires only when Check, Hint or Reveal confirms its word. |
| `puzzles[i].entries[j].clue` | Yes | The lint runs: a giveaway is an error, and anything over `rules.clueBar` is a warning. |
| `puzzles[i].entries[j].answer` | Yes | The grid is rebuilt, and any problem is a named error at that path. Changing answers changes the grid. |
| `rules.assist`, `rules.clueBar` | Yes | |
| `demoGift` | Yes | The SPEC checks it as a real gift: it is sanitized and built. |
| `shareUrl` | Yes | Empty, or an `https://` address. |
| `puzzles[i].title` | Yes | At most 40 characters. |
| Adding puzzles | Yes, **at the end** | The weekly schedule is by index. Appending keeps every past week. Inserting or reordering changes what past and future weeks show. |
| `puzzles[i].id` | Care | It is part of the save key, so changing it loses players' saved progress on that week. It may only use `a-z0-9-` and may not be a reserved name. |
| `puzzles[i].layoutSeed`, `.layout`, `rules.phoneGrid`, `rules.maxLane` | Care | These change the grid. `layout` freezes a grid as a string; delete it to rebuild from the entries. |
| `rules.firstWeek` | Care | It must be a Monday, and moving it shifts the whole schedule. |
| `rules.gen` | No | Only `1` exists, which is generator `cn:g1`. A new generator gets a new number, so old grids never change. |

---

## 4. Gift sharing: design and limits

**Why a pasted code and not a link.** The platform passes only a plain `#name` between the artifact URL and the page. It allows `[A-Za-z0-9-_.~:]`, at most 128 characters. Anything else arrives as an empty hash with no error. The platform rules also say to keep private values out of the hash. Sources:

- `research/platform/capabilities-and-rules.md`, the location.hash quote.
- `research/platform/probe-room.md`, H2 and finding 14.
- `research/platform/native-features.md` §1.

A gift holds personal clues and a message, and the measured codes are 96 to 2,123 characters. So a gift **never** goes in the URL. It travels as a text code that the giver sends by any messenger.

**What the code carries.** The code holds the **solved layout** as well as the words. A future generator can therefore never change an old gift. This follows the gap-1 R4 recommendation, and SYNTHESIS item 65.

**Format.** `CN1-` is followed by Crockford base32 (`0-9 A-Z` without I, L, O, U):

1. **Header:** 3 length symbols and a check symbol.
2. **Body bits:**
   - version (3 bits), generator (3), flags (3), entry count (5), cols-1 (4), rows-1 (4);
   - then for each entry: length-3 (4 bits), the letters (5 bits each), row (4), col (4), down (1);
   - then title, to, from, message and the clues, as static canonical Huffman text. The 69 most common characters (English letters, punctuation, digits, common accents) get short codes. Capitals use a SHIFT symbol. Any other character is an escape plus 16 or 21 bits, so emoji and any script round-trip exactly.
3. **CRC-24:** 5 symbols, using the OpenPGP polynomial.

**Reading is forgiving:**

- Case does not matter.
- O reads as 0, and I/L read as 1.
- Spaces, hyphens, en/em dashes and line breaks are ignored.
- Email quote marks (`>` and `> >` at the start of each line), soft hyphens and zero-width characters (U+200B–U+200D, U+2060, U+FEFF) are ignored too. None of them is in the alphabet. Before 1.1 a quoted code stopped at the first `>` and read as "incomplete, 52 of 600".
- Full-width characters are read after NFKC normalisation.
- Text around the code is ignored. Only plain ASCII letters and digits count as symbols, so a ligature like `ﬆ` cannot become two symbols.

**Backward compatible (H).** The format is unchanged in 1.1. `test/old-codes.json` freezes four codes made by engine 1.0.0: the demo (604 characters), a minimal gift (96), a Unicode gift with emoji, CJK, Arabic and astral letters (706) and a 20-word 15×15 gift (2,123). Each one opens as sent, in lower case and email-quoted, with the same fields and the same grid, and re-encodes to the same code byte for byte.

**Integrity (H).**

- CRC-24 catches every error burst of up to 24 bits. That covers every single wrong character (5 bits) and every swap of two neighbours (10 bits).
- The tests change every character of the demo code and swap every neighbour pair. All 1,176 corrupted codes are refused as `typo` or `incomplete`, and none decodes to a different gift.
- Random multi-character damage slips through about 1 time in 16.7 million (**M**).

**Untrusted input.** `decodeGift(rng, text, { blocklist })` returns `{ ok, gift, layout, rebuilt }` or `{ ok: false, reason, detail }`.

- **Reasons:** `empty`, `notCode`, `tooLong`, `incomplete`, `typo`, `newer` (a `CN2-` or later code), `invalid` (it decodes but breaks a rule), `blocked`, `layout`.
- **Re-checked from scratch.** Every decoded field is cleaned and checked again, with the same caps as the maker. Answers on read may be up to 15 letters.
- **Layout.** The decoded layout is validated. If it does not fit the words, it is rebuilt with `cn:g1` and the result says `rebuilt: true`.
- **H, hostile codes.** The tests build codes with valid checksums around these contents: script tags, bidi overrides, links, over-long text, bad letters, a count field of 31 entries, a lying layout, and a header claiming 30,000 symbols. Every one either comes out as inert text or is refused by name.

**Limits:**

| Limit | Value |
|---|---|
| Entries | 5–20 |
| Answer length | 3–13 letters when making (so a gift fits the zoom lane), 15 when reading |
| Clue | ≤ 92 characters; ≤ 46 recommended |
| Title | ≤ 40 |
| To / from | ≤ 30 each |
| Message | ≤ 280 characters and ≤ 6 lines |
| Body | ≤ 4,000 symbols (about 4,013 characters), checked from the header before the body is read |
| Pasted text | ≤ 12,000 characters |

**Measured code lengths (H):**

| Gift | Length |
|---|---|
| Minimal (5 short words, short clues) | 96 characters |
| House-style (9 words, 37-character clues) | 445 |
| Demo gift (9 words, 280-character message) | 604 |
| Maximum text (20 words, 92-character clues, 280-character message) | 2,123 |

**Privacy.** The code is **not encrypted** and **not signed**:

- Anyone who has it can read it.
- Anyone can make one.

The help text says so, and the maker warns about contact details.

---

## 5. House crossings (content.js)

**The setting.** The house pack is six weekly crossings from the ferry hut at Merrin Reach, one a week:

- Teodor is the keeper. His notes end "Tide: …".
- Nkem runs the tea hatch.
- Yuki rings the bell.
- Mariana claims what is left on the bench.
- Hamid mends boats.

All names, places and events are invented.

**Each puzzle has:**

- 9 entries, with clues of at most 46 characters;
- a hook of at most 12 words and 70 characters;
- a note of 38–44 words;
- three beats: one keyed to an answer, one for solved and one for revealed, where the revealed beat reads "Solved with help". A note plus its solved or revealed beat is at most 80 words (the longest is week 6 at 76).

**The arc (the judge's C2–C3).** Week 1 opens on "The first boat leaves at six. The bell is missing." The far-lamp code is planted twice: Nkem flashes twice from the hatch in week 2 ("the kettle is on"), and in week 4 "three flashes would mean come across". The sealed letter on the hut shelf (week 3, unchanged) pays off in week 6: a lamp on the far bank flashes three times, and the letter Teodor carries "was always addressed to the tea hatch".

**Friendliness (H)**, measured in both the 10×12 and 11×11 phone boxes:

| Puzzle | Entries / letters | Grid | Crossings per entry | Longest unchecked | Checked | Band |
|---|---|---|---|---|---|---|
| morning-boat | 9 / 42 | 9×9 | 2.00 | 2 | 27% | friendly |
| tea-hatch | 9 / 44 | 7×10 | 2.22 | 2 | 29% | friendly |
| left-on-bench | 9 / 55 | 10×10 | 2.22 | 3 | 22% | friendly |
| night-crossing | 9 / 44 | 9×10 | 2.22 | 3 | 29% | friendly |
| market-day | 9 / 49 | 10×9 (9×10 in 11×11) | 2.22 | 3 | 26% | friendly |
| high-water | 9 / 51 | 9×11 | 2.00 | 3 | 21% | friendly |

**Demo gift.** "Our year in nine words", from Kit to Rosa. The answers are KITE, PANCAKES, TENT, ATTIC, PUDDLE, LIGHTHOUSE, TRAIN, PIANO and OWL, and the clues are personal in style.

**Checks.** All CONFIG strings pass `name-lint`, which looks for marks and claims, and the gift has no real people.

---

## 6. Measurements

### 6.1 Sizes

The target was ≤ 45 KiB raw for engine and content together. **This pack is over it.**

Measured for 1.1.0 (gzip -9; "stripped" is `core/build.js` `stripInline`, comments removed, the size the page budget counts):

| File | Raw | gzip | Stripped | Stripped gzip |
|---|---|---|---|---|
| engine.js | 91,846 B (89.7 KiB) | 30,389 B | 80,777 B (78.9 KiB) | 25,598 B |
| content.js | 19,327 B (18.9 KiB) | 6,832 B | 17,291 B (16.9 KiB) | 6,090 B |
| **Total** | **111,173 B (108.6 KiB)** | **37,221 B (36.3 KiB)** | **98,068 B (95.8 KiB)** | **31,688 B (30.9 KiB)** |
| engine.js 1.0.0 minified (terser `-c -m`, `/*!` notice kept; selfTest passes; not re-measured for 1.1, no terser here) | 52,844 B | 20,599 B | | |

- 1.0.0 was 88,609 / 17,547 B raw and 78,770 / 16,004 B stripped. 1.1 adds 2,007 B stripped to the engine (the colour reader for the five theme inputs, `text.page`, the no-leak self-check) and 1,287 B to content (mostly `text.page`). The judge's estimate was ≈ 77.4 KiB for the engine and ≈ 18.0 KiB for content: the engine is 1.5 KiB over, content 1.1 KiB under, so together they are 0.4 KiB over (95.8 against 95.4 KiB).
- The total sits inside the skill's ≤ 140 KiB budget for the game part, but above its 100 KiB raw warning line (95.8 KiB stripped).
- The engine sections are, in raw bytes (1.0.0 → 1.1.0):

  | Section | Bytes |
  |---|---|
  | generator | 18.5k |
  | model and cursor | 14.6k → 15.3k |
  | CONFIG SPEC | 10.7k → 11.8k |
  | gift codes | 10.2k → 10.4k |
  | numbering and validator | 9.3k |
  | text and lint | 9.0k |
  | answers | 7.1k |
  | selfTest | 5.7k → 6.9k |

### 6.2 Builder timings

The search is capped by nodes, so the same list does the same work everywhere. Times below are wall-clock.

| Set | Node 22 p50 | p95 | max |
|---|---|---|---|
| House + demo + herbs (realistic lists, 40 builds) | 0.25 ms | 0.43 ms | 0.64 ms |
| Goldens (random word-list draws, 100 builds) | 0.36 ms | 42.5 ms | 46.3 ms |
| gap-1 worst-case timing lists (30 builds) | 23.6 ms | 49.3 ms | 49.7 ms |

Headless Chromium, median of 5 runs after a warm-up, at 1× and with **4× CPU throttle** (the usual phone proxy):

| List | 1× | 4× |
|---|---|---|
| House crossings (each) | 0.2–0.5 ms | 1.0–1.6 ms |
| Demo gift | 0.2 ms | 0.6 ms |
| gap-1 n8 (10×12) | 1.0 ms | 6.8 ms |
| gap-1 n9 (10×12, needs search) | 25.7 ms | 122.1 ms |
| gap-1 n10 (impossible, search runs to its cap, then named error) | 47.9 ms | 215.7 ms |
| gap-1 n14 (13×13) | 31.7 ms | 141.6 ms |
| selfTest (21 checks, 1.1.0) | 17.9 ms | 62.3 ms |

Confidence: **H** for these machines. **M** that 4× throttle stands in for a mid-range phone; no real device was measured. The builder rows are from 1.0.0; 1.1 does not touch the builder, and the 1.1 run gave the same figures within noise (n9 25.8 / 118.7 ms, n10 49.1 / 225.8 ms).

---

## 7. Tests

`timeout 900 node games/crossing-notes/test/run.js` runs **167 tests in 13 suites, with 0 failures** (1.0.0: 152), in about 7 s. `--quick` runs 164 (1.0.0: 149).

| # | Suite | Tests | New in 1.1 |
|---|---|---|---|
| 1 | answers | 5 | |
| 2 | adversarial lists ported from gap-1 | 16 | |
| 3 | lanes and counter | 7 | |
| 4 | validator negative controls | 16 | |
| 5 | friendliness | 2 | |
| 6 | determinism, goldens and port fidelity | 7 | |
| 7 | house crossings and story caps | 22 | the C2/C3 lines word for word; ending with help ≤ 80 |
| 8 | CONFIG/SPEC with 26 fault fixtures | 31 | `text.page` placeholders, labels and absence; theme inputs; the §3.2 world through `PZ.theme.palette`; C4/C7/C8 text |
| 9 | solving model, cursor, keys, hints and events | 27 | E2 events rewritten; `letters`; no leak over 1,050 states; the negative control; the word-scoped Check hint |
| 10 | gifts | 22 | E5 quoted and invisible-character pastes; the frozen 1.0.0 codes |
| 11 | weekly and DST | 4 | |
| 12 | offThread, selfTest (21/21), and the skill's `engine-test.mjs` on an assembled page (PASS, 9/9 faults) | 5 | |
| 13 | Chromium goldens, timings and sizes | 3 | |

### 7.1 Goldens in 1.1.0

`make-goldens.js` reports **no golden changed**: all 26 layouts, both named failures and the demo gift code (604 characters) are byte-identical. E1–E7 change play state, story events, the gift reader and the SPEC, and none of them touches the builder, the encoder or the seeds. The house goldens are built from the answers only, so the new hook, note and beats cannot move them. The one line that changed in `goldens.json` is its label `"engine": "1.0.0"` → `"1.1.0"`, because `VERSION` went up with the new meaning of `progress` and `unit`. `GEN` stays `cn:g1`.


### 7.2 1.2.0 (round 1): SPEC only

1.2.0 changes no rule, layout, code or seed. It drops SPEC entries for CONFIG fields the page never read: `cast[].role`, the story beats' `who`, `text.ui` `forClaude`/`forClaudeText`/`forClaudeDone`, `lane`/`relaxed`/`standard`/`expert`, `offer` and `postmark`, `text.page.howItWorks` and `text.gift.empty`. `content.js` drops the same fields, and `test/run.js` pins the new first-frame line (`inline`). The goldens are unchanged, so `goldens.json` keeps its `"engine": "1.1.0"` label.

### 7.3 1.2.1 (round 2): the weekly schedule and SPEC

`weekly()` drops the seeded repeat cycles: `index` is `min(week - 1, count - 1)` and there is no `repeat` flag. selfTest #20 now checks that the posted week moves on only on Mondays and never goes back. The SPEC drops CONFIG inputs the page never read: beat triggers other than unit, solved and revealed, the beats' `who` and `alt`, and story mode `"full"`. `content.js` drops `theme.hue` (core uses the five world inputs). `text.ui` gains `offer`. No layout, code or seed changes; the goldens are unchanged.

### 7.4 1.2.2 (round 3): test-only exports out

The engine drops what only the tests used: `render` (now `test/render.js`), `textIntents` and `TRIGGERS`, and the theme SPEC drops `hue` (a stray `theme.hue` now warns as unknown). The story SPEC gains one check: with the story on, an empty `cast` fails as `CONFIG.story needs at least one person in cast (cast[0] signs the notes)`. `input()` fixes the Delete trap: a letter's view keeps `back` (the square just typed, unless it is locked), and the next Backspace clears that square. Before, a typo that filled a word jumped the cursor to the next word, and one Delete stepped back onto a crossing letter. Tests: the trap on the hand-made grid (jump, last empty square, plain step, locked square); three cursor asserts compare `{cur, dir}` only. `text.ui` gains `std`, `gentle`, `noHint` (the Help row). No layout or seed changes; the goldens are unchanged.

### 7.5 1.2.3 (round 4): two text keys

The SPEC accepts `text.config`, the words of core 0.2.1's error box (`heading`, `claude`, `copied`, `select`, `ask`), with no warning; before, a translated box warned "not a setting this game reads". `text.ui` gains `laneNote`, the note under the Help row. No rule, layout, code or seed changes; the goldens are unchanged. `test/page.js` (new, run by `test/run.js` unless `--quick`) drives the built page in headless Chromium: the Help row (a change applies at once to an untouched grid and waits once a square is filled; its note; No hints stops the offers; a remixed `rules.assist` shows its level and Standard can be had), the offers (the first after 90 s, then at least 120 s apart, 3 at most), the card's Help value and share line for Standard, Gentle and No hints with and without bulbs, the bulb's own sentence, and the word wash after Start again. `CN_PAGE=<file>` points it at another build.

**Adding a SPEC line.** A new CONFIG text key needs its name in the matching `textGroup('…')` list in `engine.js`, or the page names it as unknown on open. Write it as `name`, or `name:a:b` when the text must keep `{a}` and `{b}`. A new rule is one entry beside a sibling, such as `clueBar: { type: 'int', …}`. Add the value to `content.js`, then run `test/run.js --quick`. On the page the ENGINE block is minified: find the sibling by its text and add the entry beside it, as the REMIX GUIDE says.
---

## 8. Claims and confidence

**H: measured here, and a test fails if it breaks.**

- Layouts are deterministic and byte-identical in Node and Chromium (26/26 goldens and the demo code).
- No `Math.random` call.
- All six house crossings are friendly in both phone boxes.
- Every single-character change and neighbour swap in a gift code is caught.
- Codes made by 1.0.0 still open and re-encode byte for byte; email-quoted codes open.
- No leak: a right and a wrong letter look the same to every count and event until Check, Hint, Reveal or the solve.
- Hostile codes come out inert or are refused.
- Impossible lists name the word and never suggest a bigger grid.
- The posted week changes only on local Mondays and never goes back.
- `selfTest` passes in under 1 s.
- The cursor model follows the conventions listed in section 1.4.

**M: measured on a proxy, or argued from the design.**

- 4× throttle approximates a mid-range phone.
- The miss rate for random multi-character code damage is about 2^-24.
- Gift text is safe to show **if** the page uses `textContent`.
- Search phases are ported faithfully from gap-1. The greedy phase matched 27/27 on 300 random lists. The search phase matched 246/273 because of a fixed hash bug (see Open issues).

**L: estimate.**

- A gift code is about 445–600 characters for typical gifts. Non-English text costs more, because each character outside the Huffman table takes 16 or 21 extra bits.
- A 13×13 zoom grid fits 360 px phones with cells of 24 px or more (estimate from gap-1; check in the emulator).

---

## 9. Open issues

1. **Size is over target.** The pack is 103.7 KiB raw against a 45 KiB target (34.5 KiB gzip). A minified engine is 52.8 KB. Reaching 45 KiB would mean dropping features, such as the hint ladder, the gift codec or `selfTest`, or splitting the maker out of the solver.
2. **Blocklist data.** The `blocklist` hook works and is tested. The page ships its own short `rules.blocklist`; the engine has no list of its own. Candidates, still unchecked, are an MIT-licensed profanity list or the CC BY 4.0 "naughty words" list. Either needs a review for false positives on names before use.
3. **Phone box.** gap-1 recommends 10×12, and other research mentions 11×11. Both are supported through `rules.phoneGrid`, and the house pack is friendly in both. The emulator should decide.
4. **Main-thread fallback.** Without a Worker, `offThread` runs `buildSteps` in 8 ms slices. One search restart can still block for about 50 ms at 1×, or about 230 ms at 4×, on impossible lists. Finer yields inside `dfsSearch` would fix this, but would change nothing in the results.
5. **Search phase differs from gap-1.** The port fixes a signed-key bug in the gap-1 transposition table. Greedy layouts are identical. Some search-phase layouts differ, and the fixed version solves more lists (101 against 95 of 300). The goldens are made from this engine.
6. **Long codes.** Typical gifts give 450–600 characters. That is fine to paste into a messenger but impossible to type. A word dictionary in the codec could cut maybe 20–30% (**L**), at the cost of size.
7. **No real-phone timing.** All phone figures come from the 4× throttle.
8. **Error wording differs in two places.** `PZ.config.check` reports custom-check messages in the core's form, `CONFIG.puzzles[0].entries[2] answer: ...`. Builder errors use the exact form `CONFIG.puzzles[0].entries[2].answer: ...`. Both name the path and the fix.
9. **House notes are fiction.** They are written in the keeper's voice for an invented setting. The page should not present them as written by a real person.
10. **Not a signature.** A gift code proves nothing about who made it. The finish card should say "from {name}" only as the code states it.
