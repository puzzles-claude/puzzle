# Marrowby Lost Property: engine and story pack

*A deduction story in one night shift.* Lost things hang on numbered hooks, in the order they were found. You read a departed clerk's logbook and work out what is on each hook, whose it is and where it was found. Each owner you match comes to the window and gets a short story beat. Each shift ends with a sealed ending that opens only from the solved board.

This pack contains no UI. The visual design is chosen later, by a jury. Everything here works the same whichever design wins.

| File | What it is | Shipped in the page |
|---|---|---|
| `engine.js` | The pure engine: solver, grader, generator, hint ladder, play rules, story check, sealing, calendar, `SPEC`, `selfTest`. ES2020, no dependencies. | Yes, as the body of `<script id="engine">` |
| `story.js` | `CONFIG`: all player-visible words, rules, the story, the house shifts and the casebook pools. | Yes, as the body of `<script id="config">` |
| `authoring/endings.js` | The plain text of the sealed endings. | **Never** |
| `authoring/seal.js` | Seals the endings into `story.js`. Run `node authoring/seal.js`, or add `--check` to change nothing. | Never |
| `test/run.js`, `test/goldens.json` | The full test suite and its golden output. | Never |
| `STORY-NOTES.md` | The story editor's pass against S01–S22, with word counts. | Never |

Run the tests from the repository root:
```
timeout 600 node games/marrowby-lost-property/test/run.js            # full: 200 generated weeks plus Chromium
timeout 600 node games/marrowby-lost-property/test/run.js --quick    # 40 weeks
timeout 600 node games/marrowby-lost-property/test/run.js --update-goldens   # only after a deliberate change
```

## API

`var Engine` (browser) and `module.exports` (Node) hold the same frozen object. The engine never touches the DOM, `Math.random` or the clock. The page passes in "today", `crypto.subtle` and any rng, which must come from `PZ.rng.create`.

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
| `prove(puz, band)` | `{count, solution, tier, steps, inBand, twoSided, essential[], needed[]}`. |
| `countSolutions(puz, 2)` | `{count, nodes, aborted, sols}`. The search stops at 2 solutions. |
| `gradePuzzle(puz)` | `{maxTier, steps, score, label, solvedByLogic}` (the research grader's shape). `grade(puz)` returns `{maxTier, steps}`. |
| `generateZebra(rng, opts)` / `generate(rng, text, opts)` (= `casebook`) | The vendored generator. Every draw comes from `rng`. |
| `casebookFor(PZ, CONFIG, week)` | This ISO week's generated case. Its seed is `PZ.rng.seed('marrowby', rules.gen, 'casebook', week)`. |
| `lint(CONFIG)` | Editor warnings: a line that no shift needs, or a shift graded below its band. |

### Playing

| Call | Returns |
|---|---|
| `newState(puz)` | `{n, m, marks}`. Each mark is `0` blank, `1` ruled out or `2` chosen. |
| `apply(state, action)` | A new state. It returns the same object for a no-op and `null` for an invalid action. Two actions exist: `{type:'cycle', a, v, h}` (blank → ruled out → chosen → blank) and `{type:'set', a, v, h, mark}`, where `mark` is 0/1/2 or `'blank'`/`'no'`/`'yes'`. A choice clears any other choice in the same value row and in the same row-hook column. |
| `isSolved(puz, s)` / `hookState(puz, s, h)` | `hookState` returns `'open'`, `'right'` or `'wrong'`. A hook is `'wrong'` only when all of its rows hold a choice. |
| `events(puz, before, after)` | `[{on:'unit', key:'hook-3'}, {on:'mistake', key:'hook-2'}, {on:'progress', key:'0.5'}, {on:'solved'}]` |
| `hint(puz, s, text)` | One step of the ladder: `{kind, tier, rule, line, lineId, withHelp, where, why, which:{cells, text}, what:{actions, text}}`. `kind` is `step`, `mistake`, `stuck` or `solved`, and `rule` names the deduction (`clue`, `only`, `placed`, `choose`, `whatIf`). A wrong mark always comes first. |
| `check(puz, s, text)` | `{count, cells, text}`, where `text` is, for example, "1 of your marks disagrees with the logbook." |
| `reveal(puz, s)` | The `set` actions that finish the board. These are moves only. |
| `chipLabel(puz, s, a, v, h, text)` | The accessible name of a cell, for example "umbrella, hook 1, chosen". |
| `shareLine(text, {label, ms, hints, revealed, home, total})` | For example "Marrowby Lost Property · Shift 1 · 9:42 · no hints · all five home". |

### Story

| Call | Returns |
|---|---|
| `storyCheck(CONFIG)` | `{errors, warnings, mode}`. It runs in the PZ.story style and is a pure function. Every message reads `CONFIG.path … Fix: …`. Any error sets `mode` to `'off'`. |
| `storyMode(configMode, viewerPref, ok)` | The effective mode. The viewer can only lower it, and `ok === false` forces `'off'`. |
| `beatsFor(ep, event, seenIds, mode)` | The beats for one event, each with `kind` set to `card`, `inline` or `ending`. Short mode returns the hook at start and `ep.short` at the end. Off mode returns `[]`. |
| `journal(ep, seenIds, opened)` | The "Story so far" entries, `{id, text, log}`, in the order seen. |
| `markup(s)` | `[{text, struck}]`. For example, `my ~~last~~ shift` becomes three parts with the middle one struck. |
| `sealKey(puz, s)` | `null` until the board is solved, then the normalised board (`1:UMBRELLA:MRABARA:WAITINGROOM|2:…`). |
| `open(sealed, key, subtle)` | A promise of `{text, log}`. It rejects on a wrong board. |
| `seal(payload, key, subtle, bytes)` | Used by `authoring/seal.js` only. |
| `serialIndex(serial, todayKey, count)`, `serialDate(serial, k)`, `formatDate(key, text)`, `weekKey(todayKey)` | Calendar helpers. Days are `'YYYY-MM-DD'` local keys supplied by the page. |
| `selfTest(CONFIG, PZ)` | `[{ref, name, ok, detail}]`. 38 checks in about 150 ms (H, measured): proofs, band, fact-to-line, a hint-only solve, mistake routing, sealed keys, story check, separation across full/short/off, 24 generated weeks, goldens and the calendar. |

Constants: `GEN` (generator version 1), `SPEC`, `TRIGGERS`, `RUNGS`, `CAPS`, `GOLDEN`.

## How the page wires it, screen by screen

**Boot**
1. Run `PZ.config.check(CONFIG, Engine.SPEC)`. Errors and warnings go to `__qa.errors`. An episode with errors is not offered.
2. Run `sc = Engine.storyCheck(CONFIG)`. `sc.errors` and `sc.warnings` go to `__qa.errors`.
3. Set `mode = Engine.storyMode(CONFIG.story.mode, savedPref, sc.errors.length === 0)`.
4. Register `PZ.config.qa({ answer })`. `answer` maps `Engine.reveal(puz, state)` to cell taps. On a cycle grid, a blank cell needs two taps to become chosen. The QA hook never returns `sealed`, `sealKey` or ending text.

**1. Open (first frame)**
- The first frame shows the title, the shift title, the hook line, the logbook and the board, all together (S03). The board is never hidden behind a title screen.
- The practice page ("Three hooks") comes first on a first visit. It has no hook and no share.
- Shifts unlock in order. A shift is open when `Engine.serialIndex(CONFIG.story.serial, today, shiftCount)` is at least its index (non-practice episodes, counted from 0). Even with `catchUp`, a shift is playable only after the previous one is solved or revealed. This is because later intros and endings assume the earlier ones.
- The start event fires on "Start the shift" or on the first mark. `beatsFor(ep, {on:'start'}, seen, mode)` returns the intro card, at most 40 words. Show it over the visible board as a dialog with "Go on" and "Skip story".

**2. Logbook**
- Show each line as `text.line` ("Line 3") and render it with `markup()`. A struck part is `<s>`, with a visually hidden "crossed out:" before it. All story text uses `textContent` (S18).
- The "Show me where" hint returns `lineId`, which tells the page which line to highlight.

**3. Grid**
- There are three rows (item, owner, place) × N values × N hooks. A tap calls `apply({type:'cycle', a, v, h})`. Each cell's name is `chipLabel(…)`. Keyboard input uses the same action.
- After every move, compute `Engine.events(puz, before, after)` and send each event through `beatsFor`. Record seen ids so that each beat shows once.

**4. Beats (the window)**
- **`unit` events**
  - With a `who` beat: the owner comes to the window. Change the scene, then show the card. The alternative text is `fmt(sceneAlt.window, {name})`.
  - With no `who` (Ticket E): `sceneAlt.empty`, then the card.
- **`mistake` (a full hook that is wrong):** put `text.windowEmpty` in the polite live region, plus the margin `slip` beat. If `rules.checking` is `'off'`, do not show `windowEmpty`.
- **`progress` and `hint` beats** are inline notes, announced once in the polite live region.
- Scene changes are a crossfade of at most 150 ms, or a snap under reduced motion. Cards are dialogs: focus goes to the heading, and Esc or "Go on" closes. Nothing advances automatically and nothing types itself out (S16, S17).
- **Hint rungs (`text.rungs`)**
  1. "Show me where" shows `where` and highlights the line.
  2. "Tell me why" shows `why`.
  3. "Show which" pulses `which.cells`.
  4. "Do it for me" applies `what.actions`, shows `what.text` ("Done, with help: …") and marks the shift helped.
  5. "Check my marks" uses `check()`. Highlight the cells only if the player asks.
  6. "Reveal all" applies `reveal()`, marks the shift revealed and fires `{on:'revealed'}`.
  The first rung pressed fires `{on:'hint'}` for the margin note.

**5. Ending**
1. On `solved`, change the scene to dawn first (`sceneAlt.dawn`). This is the "show".
2. Show `text.sealedWait`, then await `Engine.open(beat.sealed, Engine.sealKey(puz, state), crypto.subtle)`. PBKDF2 takes about 0.1 s.
3. Split the text on the blank line into at most 2 cards. This is the "tell".
4. After Reveal, the `revealed` beat (`helped-N`) is opened the same way. It is quieter and starts "With help,".
5. Then show `winTitle` with `winLine`, or `helpedLine` after Reveal. Show `ep.next`, with `{date}` set to `formatDate(serialDate(serial, k + 1), text)`, then the share line and `story.after.prompt`. The prompt is a line of at most 90 characters, kept on the device.
6. If `open` rejects (a stale seal after a remix, or no `crypto.subtle` outside a secure context), show `winLine` and add the error to `__qa.errors`.
7. In short mode, show `ep.short` instead of the ending. In off mode, show only the win copy.

**6. Journal ("Story so far")**
- Render `Engine.journal(ep, seenIds, opened)`, using the `log` lines. Show `ep.recap` for finished shifts.
- Store the seen ids and the final board for each episode id. Re-open endings from the stored board, and never store ending plaintext.
- The story setting (full / short / off) lives next to the journal.

**Casebook (weekly, story off)**
1. Call `ep = Engine.casebookFor(PZ, CONFIG, Engine.weekKey(today))`, then `Engine.load(ep, [2, CONFIG.rules.casebook.tier], CONFIG.text)`.
2. The title is `text.casebook.title` and the share label is `text.share.casebook`.
3. There are no beats and no window scenes. The same grid and hints apply.

## What is safe to remix, and what protects it

Safe to remix:
- **`text.*`**: every word the player reads. `SPEC` checks lengths, keeps required placeholders (`{line}`, `{hook}`, `{X}`…) and requires fixed-size arrays (`ordinals` 6, `numbers` 7). Translators can change everything, including `facts`, `np` and the date format.
- **`theme`**: empty, for the jury. Every colour must parse as a colour.
- **`rules`**: `hints`, `checking` (`opt-in`/`off`), `timer` (`hidden`/`shown`), `casebook.size` (4–6) and `casebook.tier` (2–3).
- **`story.cast`, beat `text`/`log`, `hook`/`short`/`recap`/`next`, `story.after`**: `storyCheck` enforces the caps (hook ≤ 12 words; card ≤ 60; intro ≤ 40; inline ≤ 90 characters; recap ≤ 25 words; ≤ 450 story words per episode), the triggers, the unit keys, `who` in the cast (with "did you mean"), the spoiler lint, other games' names and over-long lines. Any error turns the story off for viewers, while the puzzle still plays.
- **`episodes[].lines[].says` and `facts`**: every edit is re-proved on load. A shift must have one solution, stay in its band, stay two-sided, and keep the labels named in its facts in its `says` text. Failures read, for example, "has 2 solutions. Fix: add a line such as …" or "lines l1 and l8 cannot both be true". Unknown labels get "did you mean", and unknown verbs, hook numbers out of range and lists of unequal length are all named.
- **Casebook pools (`text.casebook.items/owners/places`)**: at least `size` entries each.

Change with care:
- **`rules.gen`**: changes every generated casebook. Bump it on purpose and regenerate the goldens.
- **`story.serial`**: moves the calendar.
- **Episode `id`**: the journal and saved boards are keyed by it.
- **A shift's `sets` labels or its solution**: this changes the seal key. Re-run `node authoring/seal.js`. `test/run.js` catches a stale seal (`open` fails); `selfTest` is synchronous and cannot.
- **Ending text**: edit `authoring/endings.js` only, then run `seal.js`. That script checks the 60-word, 2-card and 90-character log caps and is idempotent.

`engine.js` is not for remixing.

## Sizes (measured 2026-12-10)

| File | Raw | gzip -9 | Comments and indentation stripped (TypeScript transpile, not shipped) |
|---|---|---|---|
| engine.js | 64,740 B | 21.8 KiB | about 54.2 KB |
| story.js | 23,955 B | 9.1 KiB | about 22.3 KB |
| **engine + story** | **88,695 B = 86.6 KiB** | **30.3 KiB** | **about 74.7 KiB** |
| pz-core.js (for context) | 181,563 B | 61.4 KiB | |

**The 50 KiB target is missed (H).** Measured raw, engine plus story is 86.6 KiB. Most of the engine is required behaviour:
- story validation, about 12 KB, which core C12 is due to take over;
- the explained hint ladder, about 9 KB;
- `SPEC`, about 6 KB;
- `selfTest`, about 5 KB.

There is no minifier offline. Engine plus story is inside the @puzzle game-part budget (warn above 100 KiB, fail above 140 KiB). Core plus engine plus story is about 264 KiB, which leaves about 36 KiB of the 300 KiB page budget for the jury's UI (M).

## Claims

H = measured by tests here; M = reasoned and partly tested; L = judgement or not yet measurable.

| Claim | Level |
|---|---|
| Every house shift has exactly one solution and grades T2. Each is two-sided (no T1 solve), and every line is essential (dropping any one breaks uniqueness). | H |
| A player who only presses "Do it for me" solves every shift from empty. Wrong marks are routed to the mistake rung first (20 seeded mistake players per shift). | H |
| Every constraint maps to its logbook line and fact, and line 1 of each shift holds two facts that hint as "Read line 1 again." | H |
| 200 of 200 generated casebook weeks are unique, T2, two-sided and hint-solvable. Generation takes 1.5 ms at the median and at most about 5 ms. | H |
| The output is byte-identical in Node and headless Chromium (`test/goldens.json`). The generator hash is 751894542. | H |
| There is no `Math.random`, no mulberry32 and no clock in the engine, and all randomness comes from `PZ.rng`. The skill's `engine-test.mjs` passes with 0 failures and 0 warnings, including its Math.random tripwire and 9 fault fixtures. | H |
| No ending text is in the shipped files (a 5-word leak test). The QA answer, hints and Check never contain ending text, a seal or a key. | H |
| The sealed endings are spoiler protection, not security. Anyone who solves the board, or reads the in-memory solution, can open them. | H (by design) |
| The story passes S01–S22 musts on the data and engine side (see STORY-NOTES.md). | M |
| Hint wording reads naturally on generated casebooks (sampled, not read in full). | M |
| The first solve-earned beat lands within a minute for most players. | L (likely not; see open issues) |

## Open issues

1. **Size.** 86.6 KiB raw against the 50 KiB target. The paths to the target are a minifier at build time and moving `storyCheck` into core C12.
2. **Pacing (S06, stretch).** The first owner beat usually comes after 1:00. On the winning move, the last owner card comes straight before the ending; the page should put the dawn scene between them.
3. **Rarely seen beats.** The `mistake` margin beat fires only when a whole hook is complete and wrong.
4. **`windowEmpty` gives wrong-hook feedback** even with `checking: 'opt-in'`. It is part of the "owner comes to the window" design. Pages that set `checking: 'off'` must suppress it.
5. **Page duties.** Catch-up order, `__qa.errors`, dialogs, live regions, reduced motion and `claude:search` meta are the page's job. None of the UI exists yet.
6. **Not built.** Split seats and team features (`rules.teamFeatures` is false). The research `generateCaseFile` was not vendored.
7. **Casebook copy.** Generated casebook text is deliberately plain, with no clerk's voice.
8. **Sealing needs `crypto.subtle`.** It is available only in secure contexts (https or localhost). Elsewhere the page falls back to the win line.
