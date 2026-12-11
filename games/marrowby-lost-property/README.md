# Marrowby Lost Property: engine and story pack

*A deduction story in one night shift.* Lost things hang on numbered hooks, in the order they were found. You read a departed clerk's logbook and work out what is on each hook, whose it is and where it was found. Each owner you match comes to the window and gets a short story beat. Each shift ends with a sealed ending that opens only from the solved board.

This pack contains no UI. The jury chose D1 "Last Lamp" with grafts from D3 (`design/JUDGE.md`); this pack carries the engine and content side of that brief. `design/ENGINE-NOTES.md` lists what changed in engine 2.0.0 and the API the UI must call.

| File | What it is | Shipped in the page |
|---|---|---|
| `engine.js` | The pure engine: solver, grader, generator, hint ladder, play rules, shift calendar, the seal key, the options core's `PZ.story` needs (`storyOpts`), content lint, `SPEC`, `selfTest`. ES2020, no dependencies, no crypto. | Yes, as the body of `<script id="engine">` |
| `story.js` | `CONFIG`: all player-visible words (`text.ui` included), the theme's five inputs, rules, the story, the house shifts and the casebook pools. | Yes, as the body of `<script id="config">` |
| core's `pz-story` block | `PZ.story`: checks, runs, journals and opens the story. Not in this folder: `core/dist/pz-story.inline.js`, unedited. | Yes, as `<script id="pz-story">` after `pz-core` |
| `authoring/endings.js` | The plain text of the sealed endings, with their `sign` fields. | **Never** |
| `authoring/seal.js` | Seals the endings into `story.js` with `PZ.story.seal`. Run `node authoring/seal.js`, or add `--check` to change nothing. | Never |
| `test/run.js`, `test/goldens.json` | The full test suite and its golden output. | Never |
| `STORY-NOTES.md` | The story editor's pass against S01–S22, with word counts. | Never |

Run the tests from the repository root:
```
timeout 900 node games/marrowby-lost-property/test/run.js            # full: 200 generated weeks plus Chromium
timeout 600 node games/marrowby-lost-property/test/run.js --quick    # 40 weeks
timeout 600 node games/marrowby-lost-property/test/run.js --update-goldens   # only after a deliberate change
```
`test/run.js` loads `core/dist/pz-core.js` and `core/dist/pz-story.js`, and expects core's wording for story faults.

## API

`var Engine` (browser) and `module.exports` (Node) hold the same frozen object. The engine never touches the DOM, `Math.random`, the clock or `crypto`. The page passes in "today" and any rng, which must come from `PZ.rng.create`.

The puzzle model:
- `puz` is `{N, M, keys:['item','owner','place'], values, clues, lines, solution}`.
- A value id is `x = a*N + v`, where `a` is the row and `v` the value index.
- Hooks `h` are 0-based in code and shown as "hook h+1".

### Proving and loading

| Call | Returns |
|---|---|
| `load(ep, band, text)` | `{ok, puz, proof, problems, message}`. Compiles one episode and proves it. On failure, `message` is an editor's sentence such as `has 2 solutions. Fix: add a line such as "The cake tin came fourth."`. `puz.solution` is set only when `ok`. |
| `band(episodes, i)` | The tier band for episode `i`: `[1,2]` for practice, `[2,2]` for shifts 1–3, `[2,3]` after that. Tier 4 is never allowed. |
| `compile(ep)` | `{puz, problems}`. Every constraint carries `line` and `fact`. `puz.lines[i].clues` lists the constraint indices of logbook line `i`, and one line can hold two facts. |
| `lineValues(puz, i)` | **New (E4).** The value ids named by the facts of logbook line `i` (0-based), sorted, no repeats: 1 to 3 ids on every house and casebook line. Facts only, so it works before the shift is proved. Shift 1 line 1 gives umbrella and waiting room. |
| `prove(puz, band)` | `{count, solution, tier, steps, inBand, twoSided, essential[], needed[]}`. |
| `countSolutions(puz, 2)` | `{count, nodes, aborted, sols}`. The search stops at 2 solutions. |
| `gradePuzzle(puz)` | `{maxTier, steps, score, label, solvedByLogic}` (the research grader's shape). `grade(puz)` returns `{maxTier, steps}`. |
| `generateZebra(rng, opts)` / `generate(rng, text, opts)` (= `casebook`) | The vendored generator. Every draw comes from `rng`. |
| `casebookFor(PZ, CONFIG, week)` | This ISO week's generated case. Its seed is `PZ.rng.seed('marrowby', rules.gen, 'casebook', week)`. |
| `lint(CONFIG)` | Editor warnings, each `CONFIG.path … Fix: …`: a line no shift needs; a shift graded below its band; a logbook line with an unclosed `~~`; a line that does not mention a value its facts name; a `next` line with a placeholder other than `{date}`. |

### Playing

| Call | Returns |
|---|---|
| `newState(puz)` | `{n, m, marks}`. Each mark is `0` blank, `1` ruled out or `2` chosen. |
| `apply(state, action)` | A new state. It returns the same object for a no-op and `null` for an invalid action. Two actions exist: `{type:'cycle', a, v, h}` (blank → ruled out → chosen → blank) and `{type:'set', a, v, h, mark}`, where `mark` is 0/1/2 or `'blank'`/`'no'`/`'yes'`. A choice clears any other choice in the same value row and in the same row-hook column. |
| `isSolved(puz, s)` / `hookState(puz, s, h)` | `hookState` returns `'open'`, `'right'` or `'wrong'`. A hook is `'wrong'` only when all of its rows hold a choice. |
| `events(puz, before, after)` | `[{on:'unit', key:'hook-3'}, {on:'mistake', key:'hook-2'}, {on:'progress', key:'0.5'}, {on:'solved'}]`. Pass each to `tale.fire(on, key)`. |
| `hint(puz, s, text)` | One step of the ladder: `{kind, tier, rule, line, lineId, withHelp, where, why, which:{cells, text}, what:{actions, text}}`. `kind` is `step`, `mistake`, `stuck` or `solved`, and `rule` names the deduction (`clue`, `only`, `placed`, `choose`, `whatIf`). A wrong mark always comes first. **E2:** `where` and `why` never name a hook. They point to the line or the value; "Show which" and "Do it for me" name the cells. A clue's `why` is the line's fact, then `text.hints.rel` (what the relation means), then, when the marks already settle the other value, `text.hints.known`. `Engine.HOOK` is the test pattern (`/\bhooks? \d/i`). |
| `check(puz, s, text)` | `{count, cells, text}`, where `text` is, for example, "1 of your marks disagrees with the logbook." |
| `reveal(puz, s)` | The `set` actions that finish the board. These are moves only. |
| `chipLabel(puz, s, a, v, h, text)` | The accessible name of a cell, for example "umbrella, hook 1, chosen". |
| `shareLine(text, {label, ms, hints, revealed, home, total})` | For example "Marrowby Lost Property · Shift 1 · 9:42 · no hints · all five home". |

### Calendar

Days are `'YYYY-MM-DD'` local keys supplied by the page.

| Call | Returns |
|---|---|
| `shifts(CONFIG, today, done)` | **New.** One entry per episode, in CONFIG order: `{id, n, practice, state, date, note}`. `done` is `{[episode id]: true}` for each shift solved or revealed. `n` is 0 for practice, then 1, 2, 3. `state` is `'open'`, `'waiting'` or `'done'`. Practice and shift 1 are open on every date. Shift n ≥ 2 opens on `serialDate(serial, n−1)` and only once shift n−1 is done. `note` is `ui.shiftNew` (open), `ui.shiftSigned` (done; practice `ui.shiftDone`), the short date while the date is ahead ("Wed 10 Feb"), or `ui.shiftLocked` ("Opens after shift 1") once the date has come. `date` is the opening day key, or `null`. |
| `serialIndex(serial, today, count)` | The newest shift index the calendar allows. It is never below 0: before `serial.start` it is 0, so shift 1 stays open (it returned −1 before 2.0.0). |
| `serialDate(serial, k)`, `formatDate(key, text, short)`, `weekKey(today)`, `dayNum(key)` | `formatDate(…, true)` uses `dates.daysShort` and `dates.monthsShort` ("Wed 10 Feb"); without `short` it gives "Wednesday 10 February". |

### Story: core's `PZ.story`, with Marrowby's options

E1 moved the story check, the runner helpers and sealing out of the engine. The page uses core's `PZ.story` (the pz-story block) for all of them. The engine only answers its questions about a shift.

| Engine | Use |
|---|---|
| `storyOpts` | `{content:'episodes', triggers, keys, labels, reveals}`. Pass it as `PZ.config.load(CONFIG, Engine.SPEC, {app:'marrowby', story: Engine.storyOpts})` and to `PZ.story.check(CONFIG, Engine.storyOpts)`. `keys(ep,'unit')` gives `hook-1`…`hook-N`. `labels(ep)` lists every item, owner and place. `reveals(ep, key)` lists the values on that hook in the proved solution, so a unit beat may name its own owner and no other. |
| `sealKey(puz, s)` | `null` until the board is solved, then the normalised board (`1:UMBRELLA:MRABARA:WAITINGROOM|2:…`). It is the `unlock` key for `tale.fire('solved', null, {unlock})` and for `PZ.story.open(beat.sealed, key)`. |
| `solutionKey(puz, pos)`, `norm(s)` | The same key from a solution vector; `norm` matches `PZ.story.norm`. |

The old engine calls map to core like this: `storyCheck` → `PZ.story.check(CONFIG, Engine.storyOpts)`; `storyMode` → `PZ.story.mode`; `beatsFor` → `PZ.story.beats`; `journal` → `PZ.story.journal` or `tale.journal()`; `markup` → `PZ.story.markup`; `open`/`seal` → `PZ.story.open`/`PZ.story.seal` (same v1 format; every old seal opens); `TRIGGERS`/`CAPS` → `PZ.story.TRIGGERS`/`PZ.story.CAPS`. `markHits` is gone; `name-lint.mjs` and `test/run.js` check marks.

| Call | Returns |
|---|---|
| `selfTest(CONFIG, PZ)` | `[{ref, name, ok, detail}]`. 42 checks with the pz-story block, 40 without (the two `PZ.story.check` rows), in about 60–110 ms. It covers proofs, band, fact-to-line, a hint-only solve with no hook named in Where or Why, mistake routing, sealed keys, the content lint, separation across full/short/off, 24 generated weeks, `lineValues` on every line, goldens, the calendar and `shifts`. |

Constants: `GEN` (generator version 1), `SPEC`, `RUNGS`, `HOOK`, `KEYS`, `VERB`, `MARK`, `GOLDEN`.

## How the page wires it, screen by screen

**Boot**
1. Run `cfg = PZ.config.load(CONFIG, Engine.SPEC, {app: 'marrowby', story: Engine.storyOpts})`. Config errors stop the page with core's overlay. Story errors and warnings go to `__qa` and turn the story off, never the puzzle.
2. Set `ok = !!PZ.story && PZ.story.check(cfg, Engine.storyOpts).errors.length === 0`. For each shift, `tale = PZ.story.run({story: cfg.story, item: ep, app: 'marrowby', prefs, ok, shell, show})`. `show(beat)` draws every beat yourself (counterfoil cards, the last page). Beats arrive with `parts` (`~~word~~` as `{struck:true}`).
3. Register `PZ.config.qa({ answer })`. `answer` maps `Engine.reveal(puz, state)` to cell taps. On a cycle grid, a blank cell needs two taps to become chosen. The QA hook never returns `sealed`, `sealKey` or ending text.
4. Optional, QA only: `Engine.lint(cfg)` warnings to `__qa.warnings`.

**1. Shifts and open (first frame)**
- The Shifts page lists `Engine.shifts(cfg, today, done)`: open = lit lamp + `note`; waiting = `note` (the short date, or "Opens after shift n"); done = lamp out + `note`. Store `done` per episode id.
- The first frame shows the title, the shift title, the hook line, the logbook and the board, all together (S03). The board is never hidden behind a title screen. The practice page ("Practise on three hooks") is a link, never a gate.
- `tale.fire('start')` on "Start the shift" or the first mark gives the intro card (at most 40 words).

**2. Logbook**
- Show each line as `text.line` ("Line 3"), rendered from `PZ.story.markup()`. A struck part is `<s>`, with a visually hidden "crossed out:" before it. All story text uses `textContent` (S18).
- Line focus: `Engine.lineValues(puz, i)` gives the value ids line `i` names, so the page can light their rows. "Show me where" returns `lineId` for the line to highlight.
- **Carry-over (shifts 2–3, Full mode only):** if the player left a line after the previous shift, show it on the ruled line above line 1 from load, with `ui.noted` in the margin. Its accessible name is `fmt(ui.carried, {yourLine: ui.yourLine, line, noted: ui.noted})`. Set it with `textContent`; never put it in the share text.

**3. Grid**
- There are three rows (item, owner, place) × N values × N hooks. A tap calls `apply({type:'cycle', a, v, h})`. Each cell's name is `chipLabel(…)`. Keyboard input uses the same action.
- After every move, send each of `Engine.events(puz, before, after)` to `tale.fire(on, key)`. `PZ.story.run` keeps the seen ids under `pz.marrowby.story` (`story.serial.id`).

**4. Beats (the window)**
- **`unit`:** a counterfoil card signed with the cast `name` verbatim, then `ui.receivedBy` and `ui.returned`. The alt text is `fmt(sceneAlt.window, {name})`. With no `who` (Ticket E) the alt is `sceneAlt.empty` and the lamp stays lit.
- **`mistake` (a full hook that is wrong):** `text.windowEmpty` in the polite live region, plus the margin `slip` beat. If `rules.checking` is `'off'`, do not show `windowEmpty`.
- **`progress` and `hint` beats** are inline notes, announced once in the polite live region.
- **Hint rungs (`text.rungs`):** Where, Why, Which (pulses `which.cells`), What (applies `what.actions`, marks the shift helped), Check (`check()`), Reveal (`reveal()`, marks it revealed and fires `revealed`). The first rung pressed fires `hint`.

**5. Ending**
1. On `solved`, douse the lamps in owner order (`sceneAlt.dawn`); the kept lamp has `sceneAlt.keep`.
2. `key = Engine.sealKey(puz, state)`. In Full mode, `tale.fire('solved', null, {unlock: key})` shows the two last-page cards; after Reveal, `fire('revealed', null, {unlock: key})` opens `helped-N`.
3. **In every mode**, open the sealed beat yourself to read `sign`: `PZ.story.open(beat.sealed, key)` gives `{text, log, sign?}`. Show the text only in Full.
   - `sign: {player: true, log}` (shift 1, `dawn-1`): show `ui.receivedBy` with `ui.sign` and `ui.notYet`. "Sign for it" writes `ui.you` on the line, the tag and the journal, and adds `sign.log` to the journal. `tale.journal()` keeps only `{text, log}`, so the page stores the sign log itself. "Not yet" leaves the sign line waiting in the journal.
   - `sign: {name}` (shift 3, `dawn-3` and `helped-3`): the fifth tag reads `name` ("O. Marsh") and its lamp goes out.
4. Then `winTitle` with `winLine`, or `helpedLine` after Reveal. When the last page was not shown (Skip story, Not yet, or Escape before its end), `ui.lastPageKept` is the line instead (after `helpedLine` when helped), so the sheet keeps one line. The result's Time counts play only: the clock waits while a story card is up and stops at the last mark; `ep.next` with `{date}` = `formatDate(serialDate(serial, k + 1), text)`; the share line; `story.after.prompt` (≤ 90 characters, kept on the device, then `ui.lineLeft`). Short mode shows `ep.short`; Off mode shows the win copy.
5. If `open` fails (a stale seal after a remix, or no `crypto.subtle` outside a secure context), show `winLine`. `PZ.story.run` puts its own failure in `__qa.errors`.

**6. Journal ("Story so far")**
- Render `tale.journal()` (`log` lines), grouped by shift, with `ep.recap` for finished shifts, the player's lines and the sign log.
- Store seen ids and the final board per episode id. Re-open endings from the stored board; never store ending plaintext.
- The story setting (full / short / off) lives next to the journal. After Skip story, neither it nor Settings shows a mode as chosen (Settings says `ui.skipToast`), and choosing any mode ends the skip, which also clears the skip's caption and chip.
- The Contents count names the shift ("Shift 2 · 0 of 7"): `journalItem()` counts the current shift's beats.

**Casebook (weekly, story off)**
1. Call `ep = Engine.casebookFor(PZ, cfg, Engine.weekKey(today))`, then `Engine.load(ep, [2, cfg.rules.casebook.tier], cfg.text)`.
2. The title is `text.casebook.title` and the share label is `text.share.casebook`. No beats, no window scenes; the same grid and hints.

## What is safe to remix, and what protects it

Safe to remix:
- **`text.*`**: every word the player reads. `SPEC` checks lengths, keeps required placeholders and requires fixed-size arrays (`ordinals` 6, `numbers` 7, `days`/`daysShort` 7, `months`/`monthsShort` 12). Translators can change everything, including `facts`, `np` and the date format. The page's engine block carries the legend for SPEC's notation (search `SPEC: CONFIG.text`); a new `text` key needs a line in SPEC, or the check drops it.
  - **Core's words** (`text.shell`, `input`, `save`, `story`, `feel`, and `config` for the error box; core 0.2.1): a misspelt key is a warning with "did you mean". A word that is a function in core (such as `story.of`) may stay a function or become text with `{0}`, `{1}` for its arguments (`"{0} of {1}"`); a named slot such as `{n}` is a warning, because core shows it as typed, and any other value stops the page with a named fault. A `text.np.labels` key that matches no label in any shift is a warning.
  - **`text.ui`**: buttons and labels ≤ 18 characters; sentences ≤ 90. `shiftLocked` keeps `{n}`, `endKicker` keeps `{label}`, `carried` keeps `{yourLine}`, `{line}` and `{noted}`. `practise` is a link label (≤ 30).
  - **`text.hints`**: `where`, `why`, `rel` and `known` must never name a hook. `SPEC` rejects `{hook}`, `{hooks}` or "hook 3" there: "CONFIG.text.hints where.only names a hook (…). Fix: point to the line or the value; Show which names the cells." `rel.directLeft` and `rel.leftOf` keep `{X}` and `{Y}`; `known.*` keeps `{X}`.
  - **`text.sceneAlt`**: `dawn`, `keep` (the kept lamp), `window` (`{name}`), `empty`.
- **`theme`**: the five world inputs `band`, `tile`, `ink`, `fill`, `glow`. Each must be a colour (hex or `oklch(L C h)`); `PZ.theme` derives the dark set.
- **`rules`**: `hints`, `checking` (`opt-in`/`off`), `timer` (`hidden`/`shown`), `casebook.size` (4–6) and `casebook.tier` (2–3).
- **`story.cast`, beat `text`/`log`, `hook`/`short`/`recap`/`next`, `story.after`**: core's `PZ.story.check` enforces the caps (hook ≤ 12 words; card ≤ 60; intro ≤ 40; inline ≤ 90 characters; log ≤ 92; recap ≤ 25 words; ≤ 450 story words per episode), the triggers, the unit keys `hook-1`…`hook-N` (with "did you mean"), `who` in the cast, two cards on one key, the spoiler lint (a unit beat names only its own hook's values) and other games' names. Any error shows the fault box (with Copy for Claude) instead of the page, so a broken story never ships quietly. `Engine.lint` adds the logbook checks above.
- **`episodes[].lines[].says` and `facts`**: every edit is re-proved on load. A shift must have one solution, stay in its band and stay two-sided. Failures read, for example, "has 2 solutions. Fix: add a line such as …" or "lines l1 and l8 cannot both be true". Unknown labels get "did you mean", and unknown verbs, hook numbers out of range and lists of unequal length are all named.
- **Casebook pools (`text.casebook.items/owners/places`)**: at least `size` entries each.

Change with care:
- **`rules.gen`**: changes every generated casebook. Bump it on purpose and regenerate the goldens.
- **`story.serial`**: moves the calendar and the `shifts` notes.
- **Episode `id`**: the journal, `done` and saved boards are keyed by it.
- **A shift's `sets` labels or its solution**: this changes the seal key. Re-run `node authoring/seal.js`, then `--check`. `test/run.js` catches a stale seal; `selfTest` is synchronous and cannot.
- **Ending text and `sign`**: edit `authoring/endings.js` only, then run `seal.js`. It checks ≤ 60 words, ≤ 2 cards, `log` and `sign.log` ≤ 90 characters, and that `sign` is `{player: true, log}` or `{name}` with a name written exactly as in `story.cast`. It is idempotent.

`engine.js` is not for remixing.

## Goldens: the deliberate change in 2.0.0

`test/goldens.json` was regenerated once, for E2. Only the four `hints` hashes changed, because the Where and Why sentences changed wording (no hook named; the line's relation and what the marks already know). The casebook cases, the generator hash (751894542) and the seal-key hashes are byte-identical to 1.x.

| Shift | hints hash 1.x | hints hash 2.0.0 |
|---|---|---|
| three-hooks | 1654763496 | 942900432 |
| seed-tray | 1182763330 | 2948759909 |
| sun-hat | 3286317635 | 1879792587 |
| suitcase | 59716956 | 997036802 |

## Sizes (measured 2026-12-10)

"Inline-stripped" is `require('core/build.js').stripInline(src)`, the bytes the page inlines.

| File | Raw | Inline-stripped | gzip -9 (raw) | Brief (JUDGE §3.15) |
|---|---|---|---|---|
| engine.js 1.x | 64,740 B | 57,812 B = 56.5 KiB | 21.8 KiB | 56.5 |
| **engine.js 2.0.0** | **55,474 B** | **47,757 B = 46.6 KiB** | **18.9 KiB** | **43.5 after E1: over by 3.1** |
| story.js 1.x | 23,955 B | 23,639 B = 23.1 KiB | 9.1 KiB | 23.4 |
| **story.js now** | **25,781 B** | **25,468 B = 24.9 KiB** | **9.9 KiB** | **cap 24.2: over by 0.7** |
| pz-story block (core) | 23,492 B | (already inline) | 8.8 KiB | fixed |

E1 cut the story sections (§10–12) from 15,971 B to 3,136 B, saving 12.5 KiB; the 3,136 B left are the seal key, `storyOpts` and the logbook checks moved into `lint`. E2–E4, `shifts` and the new selfTest rows added 2.7 KiB back (SPEC +1.2, selfTest +1.2, calendar +0.7, hints −0.5). CONFIG grew 1.8 KiB with the brief's own text: `text.ui`, the hint `rel`/`known` strings, the theme inputs, short dates and the re-sealed endings. With the UI and frame at their caps (22 + 3.5), the game part is about 120 KiB, inside the brief's 125. `test/run.js` reports these figures.

## Claims

H = measured by tests here; M = reasoned and partly tested; L = judgement or not yet measurable.

| Claim | Level |
|---|---|
| Every house shift has exactly one solution and grades T2. Each is two-sided (no T1 solve), and every line is essential (dropping any one breaks uniqueness). | H |
| A player who only presses "Do it for me" solves every shift from empty. Wrong marks are routed to the mistake rung first (20 seeded mistake players per shift). | H |
| No Where or Why names a hook, on the house shifts and on every generated week tested (`Engine.HOOK`). `SPEC` rejects hint text that names one. | H |
| Every constraint maps to its logbook line and fact; `lineValues` gives 1 to 3 values on every line. | H |
| 200 of 200 generated casebook weeks are unique, T2, two-sided and hint-solvable. | H |
| The output is byte-identical in Node and headless Chromium (`test/goldens.json`). The generator hash is 751894542. | H |
| There is no `Math.random`, no mulberry32, no clock and no crypto in the engine. The skill's `engine-test.mjs`, run on a scratch page holding only config, pz-core and engine, passes with 0 failures and 0 warnings (53 rows, 9 fault fixtures). | H |
| Shift 1 is open on every date; on 2026-12-10 shift 2 shows "Wed 10 Feb"; on 2027-02-11 with shift 1 unsolved it shows "Opens after shift 1". | H |
| No ending text, journal line or sign line is in the shipped files (a 5-word leak test). The QA answer, hints and Check never contain ending text, a seal or a key. | H |
| Every 1.x seal opens with core's `PZ.story.open`; the re-sealed `dawn-1`, `dawn-3` and `helped-3` carry their `sign`. | H |
| The sealed endings are spoiler protection, not security. Anyone who solves the board, or reads the in-memory solution, can open them. | H (by design) |
| The story passes S01–S22 musts on the data and engine side (see STORY-NOTES.md). | M |
| The first solve-earned beat lands within a minute for most players. | L (likely not; see open issues) |

## Open issues

1. **Size.** The owner re-based the caps on 2026-12-11: game part ≤ 137 KiB (target 135), page ≤ 300 KiB, CONFIG ≤ 27 KiB, no separate UI cap. The page ships the engine and game.js through terser with names kept (no mangle, no compress), which drops the indentation: on core 0.2.1 (shell 0.3.2) the engine is 38.6 KiB in the page, the game part 134.5 KiB, CONFIG 26.9 KiB and the page 294.4 KiB. `test/run.js` gates on page/index.html (see page/BUILD-NOTES.md).
2. **Core differences the page must handle.** Core 0.2.1 keeps `sign` in the journal, gives it to the short-mode line, and stops on a `story.after.max` outside 1–90, so the page no longer works around these. The page still opens the sealed ending itself in `finale`, because a replay skips seen beats, and it checks a plain-text `sign`'s keys and log, because core checks only that `sign` is an object. Core 0.2.1's toolbar says nothing for Undo and Redo, so the page says "Undone"/"Redone" itself (a `CORE-WORKAROUND`, for core 0.2.2).
3. **Pacing (S06, stretch).** The first owner beat usually comes after 1:00. On the winning move, the last owner card comes straight before the ending; the dawn douse sits between them.
4. **Rarely seen beats.** The `mistake` margin beat fires only when a whole hook is complete and wrong.
5. **`windowEmpty` gives wrong-hook feedback** even with `checking: 'opt-in'`. Pages that set `checking: 'off'` must suppress it.
6. **Page duties.** Catch-up order, `__qa`, dialogs, live regions, reduced motion and `claude:search` meta are the page's job. None of the UI exists yet.
7. **Not built.** Split seats and team features (`rules.teamFeatures` is false). The research `generateCaseFile` was not vendored.
8. **Sealing needs `crypto.subtle`.** It is available only in secure contexts (https or localhost). Elsewhere the page falls back to the win line.
