# Engine 2.0.0: notes for the UI

## What changed

- **E1.** The story check, the runner helpers (`storyMode`, `beatsFor`, `journal`, `markup`), `seal`/`open` and all crypto left the engine. Core's `PZ.story` (the pz-story block) does them. The engine supplies `storyOpts`. `authoring/seal.js` seals with `PZ.story.seal`, and old seals open with `PZ.story.open`. Logbook checks that core lacks moved into `Engine.lint`. No shim was needed.
- **E2.** Where and Why never name a hook. Why is the fact, then `hints.rel`, then `hints.known`. `SPEC` and selfTest reject `Engine.HOOK` (`/\bhooks? \d/i`) in hint text. Only the four hint hashes in the goldens changed.
- **E3.** `SPEC` covers `text.ui`, `sceneAlt.keep`, and `theme.band/tile/ink/fill/glow` as colours.
- **E4.** `lineValues`.
- **Calendar.** `serialIndex` is never below 0. `shifts()` returns the unlock state of every shift.
- **Content.** C1–C3 applied word for word. Added: `ui.carried` (§3.11's name) and `dates.daysShort`/`monthsShort`. Removed: the dead `hints.then` and `hints.list.or`.

## API the UI must call

| Call | Returns |
|---|---|
| `PZ.config.load(CONFIG, Engine.SPEC, {app:'marrowby', story: Engine.storyOpts})` | the checked CONFIG; story faults go to `__qa` and turn the story off |
| `PZ.story.check(cfg, Engine.storyOpts)` | `{errors, warnings, mode}`; `ok = !errors.length` |
| `PZ.story.run({story: cfg.story, item: ep, app:'marrowby', prefs, ok, shell, show})` | `tale`: `fire(on, key, {unlock})` → `Promise<beat[]>`, `mode()`, `seen()`, `journal()` → `[{id, text, log}]`, `reset()`. `show(beat)` gets `{id, on, kind, text, parts, who, log, sign?}` |
| `Engine.events(puz, before, after)` | `[{on, key}]`, each to `tale.fire(on, key)` |
| `Engine.sealKey(puz, state)` | `null` until solved, then the `unlock` key |
| `PZ.story.open(beat.sealed, key)` | `Promise<{text, log, sign?}>`; `sign` is `{player: true, log}` (dawn-1) or `{name: "O. Marsh"}` (dawn-3, helped-3). Call it in every mode: Short-mode `fire` shows only `ep.short`, and `tale.journal()` drops `sign` |
| `Engine.shifts(cfg, today, done)` | `[{id, n, practice, state, date, note}]`; `state` is `'open'`, `'waiting'` or `'done'`; `done` is `{[id]: true}`; `note` is ready to show ("New", "Wed 10 Feb", "Opens after shift 1", "Signed for") |
| `Engine.lineValues(puz, i)` | the sorted value ids (`a*N + v`) that 0-based line `i` names, 1 to 3 |
| `Engine.hint(puz, s, text)` | unchanged shape; `where`/`why` hook-free |
| `Engine.formatDate(key, text, short)` | "Wednesday 10 February", or "Wed 10 Feb" |

Carry-over name, page side, Full mode only, `textContent`: `fmt(ui.carried, {yourLine: ui.yourLine, line, noted: ui.noted})`.

## Tests

- `test/run.js`: before 186/186 (`--quick`, Chromium); after **226/226, full** (200 weeks, Chromium).
- `selfTest`: 38 rows before; 42 with pz-story, 40 without.
- `engine-test.mjs` on a scratch page (config, pz-core, engine): PASS, 0 fail, 0 warn.
- `seal.js` and `--check`: 0 problems; three endings re-sealed with `sign`.

New tests cover E1 purity, the hook pattern, E3 fixtures, `lineValues`, acceptance 10, the signs, `sign.log` leaks, `PZ.story.run`, and core's wording in 23 story fixtures.

## Sizes (KiB; inline-stripped = `stripInline`)

| Part | Raw | Stripped | gzip | Brief |
|---|---|---|---|---|
| engine.js | 54.2 (was 63.2) | **46.6** (was 56.5) | 18.9 | 43.5: over 3.1 |
| story.js | 25.2 (was 23.4) | **24.9** | 9.9 | 24.2: over 0.7 |
| pz-story block | 22.9 | | 8.8 | fixed |

E1 saved 12.5; E2–E4, `shifts` and selfTest cost 2.7. With UI 22 and frame 3.5, the game part is 120.0, under 125.

## Not followed

- The engine and CONFIG figures above are missed; the game-part cap holds.
- "Not yet" is not verb first; "Practise on three hooks" is 23 characters. Both are the brief's words. Render "Practise…" and "Back to the shift" as links.
- Core does not check `story.after.max`. Cap the field at 90.
