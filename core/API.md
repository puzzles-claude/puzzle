# @puzzle core: API contract

Status: **core 0.2.1 (2026-12-11), a fix release of 0.2.0** (CHANGES-0.2.1.md; pages move with MIGRATION-0.2.1.md). v0.1 implemented this contract for seven modules. 0.2.0 is the first release of the 0.2 line: the style-independent SYNTHESIS §4.3 items (C1–C12), then the house style the second jury chose, **C2 "Light as material"** (research/design-system/jury-2/VERDICT.md): one theme derivation from five inputs, the band-and-board shell, the light events, the story look and the word kit. Five optional blocks ("kits") ride after the core block on the pages that need them: `pz-story` (§3.8), `pz-sound` (§3.9), `pz-words` (§3.10), `pz-codes` (§3.11) and `pz-canvas` (§3.12). The core block passes the 160 KiB gate (§4). What changed, with sizes, is in `core/CHANGES-0.2.md`. This file is the contract that `core/src/*.js` must implement. Games and the puzzle-artifact skill code against it. If code and this file disagree, fix one of them in the same change. Where an older note below (marked v0.1, 0.2.0-pre or a review) disagrees with a "core 0.2.0" block, the 0.2.0 block wins.

Reading order: §0 for the map, §2 for the rules every module shares, §3 for one module, §5 for tests.

---

## 0. Summary

| id | file | what it owns | inline bytes, 0.2.1 (§4) | browser test | emulator ports |
|---|---|---|---|---|---|
| config | `core/src/config.js` | CONFIG/CONTENT validation with readable messages, the error overlay (never a blank page), empty states, the QA page contract (`window.__qa`, `data-ready`, `data-state`) | 16,656 | yes | 5871, 5872 |
| rng | `core/src/rng.js` | seeded PRNG, seed strings, daily keys and numbers, off-thread generation (codes and routes moved to `pz-codes`) | 9,183 | yes | 5811, 5812 |
| state | `core/src/state.js` | undo/redo history with strokes, save store (account, device, memory), never-throwing storage, migrations, boot order, prefs (settings bus) (transfer codes, streaks and cell encodings moved to `pz-codes`) | 20,727 | yes | 5821, 5822 |
| theme | `core/src/theme.js` | five world inputs (band, tile, ink, fill, glow) to every `--pz-*` token in light, dark and high contrast; the contrast audit; light/dark from the platform; contrast and motion modes; resolved colours for canvas | 22,790 | yes | 5841, 5842 |
| input | `core/src/input.js` | the accessible board (APG grid) with pointer, touch, keyboard and screen-reader support; keycap travel (`press`); a lower-level pointer binder; the live-region announcer; pure key and geometry helpers (the canvas overlay moved to `pz-canvas`) | 35,161 | yes | 5831, 5832 |
| feel | `core/src/feel.js` | motion tokens, micro-animations, the light events, the light moment of a solve, the idle demo, haptics, the play timer (sound moved to `pz-sound`) | 17,542 | yes | 5851, 5852 |
| shell | `core/src/shell.js` | the house frame: band, board overlap, light meter, caption, tools, side column, dialogs, Contents, settings, help, result card, share text | 41,079 | yes | 5861, 5862 |
| | | **total, core block** (config … shell, with banner and separators) | **163,763 dated dist block (159.9 KiB; 0.2.0: 163,771): passes the 160 KiB gate (77 B to spare); ratchet 160 KiB, see §4** | | |
| story | `core/src/story.js` | optional story beats: `CONFIG.story` checks, full/short/off modes, seen beats and the journal on the device, sealed endings (deterrence, not security), the story look (inline cards, the chapter end as the result card's text, logbook). Block `pz-story`, story pages only | 23,782 (23.2 KiB; warn 20, fail 24) | yes | 5891, 5892 |
| sound | `core/src/sound.js` | synthesized sounds, off until the player turns Sound on (C20). Block `pz-sound` | 9,179 (9.0 KiB; warn 10, fail 12) | feel's | — |
| words | `core/src/words.js` | the word kit: on-screen letter keys and the clue bar. Block `pz-words` | 7,046 (6.9 KiB; warn 12, fail 16) | node | — |
| codes | `core/src/codes.js` | puzzle codes, `#routes`, share links, save codes (Transfer row), cell encodings, days played. Block `pz-codes` | 11,815 (11.5 KiB; warn 12, fail 14) | rng's, state's | — |
| canvas | `core/src/canvas.js` | the canvas under an overlay board (`grid({render: 'overlay'})`). Block `pz-canvas` | 3,081 (3.0 KiB; warn 4, fail 5) | input's | — |

A kit block is carried only by the pages that use it, after the core block (in the order story, words, sound, codes, canvas); `build-page.mjs` adds and removes them from what the page uses, and `check-page.mjs` verifies each banner and hash and counts each block in the game part (§4). Without a kit, core runs the same: `PZ.feel.play` is silent without `pz-sound`, and the Sound, Story and Transfer settings rows hide without their blocks.

The integration demo, which is not a module, uses ports **5879, 5880**. See §5.4.

The seven core modules and story have browser tests because each touches the DOM or a browser API; the other kits are covered by node tests and by the browser tests of the modules they serve. rng touches `location.hash` and `Worker`. state touches `localStorage` and `window.claude`.

---

## 1. Ground rules (binding)

1. **Plain ES2020 classic scripts.** No ES modules, no bundler, no npm runtime dependencies, no CDN scripts. Each module is one file, `core/src/<id>.js`, wrapped in an IIFE (shape in §2.1).
2. **Node-safe at load.** No module reads `window`, `document`, `navigator`, `localStorage` or `location` while its file is being evaluated. All such access happens inside functions, behind `typeof` guards. Pure functions such as PRNG, history, migrations, palette maths, key intents and ripple delays run in node unchanged.
3. **Sandbox-safe.**
   - No `alert`, `confirm`, `prompt` or `window.open`.
   - Storage may throw `SecurityError`.
   - Web Audio, clipboard and fullscreen work only from a click.
   - Only a plain `#name` hash survives.
   - No network requests to other hosts.
   - Core loads no scripts, fonts or images from anywhere.
4. **Readable over clever.** Each module starts with a header comment, in the shape given in §2.1. It ends with the line `ENGINE: games call this API; change CONFIG in the game, not this code`. Comments say what and why in one line. Long rationale stays in the research file the header cites.
5. **Accessible by default** (WCAG 2.2 AA):
   - full keyboard support and a visible `:focus-visible` ring
   - targets 24 px minimum, 44 px preferred
   - live regions for announcements
   - contrast checked against final colours
   - `prefers-reduced-motion` honoured
   - colour is never the only cue

   Details are in §2.12.
6. **Mobile-first and themed.** Layouts work from 360 px wide with no horizontal scroll. Light and dark follow the platform's `data-theme` attribute, and fall back to `prefers-color-scheme`.
7. **Deterministic.** Anything seeded gives identical output in every browser, in node and in every time zone. Rules are in §2.11.
8. **Keep the verified research fixes:**
   - history keeps a `trimmed` log, so `log()` replays from the start after the undo limit drops old snapshots;
   - day numbers come from `Date.UTC(y, m, d)` on calendar parts, never from local milliseconds, which broke on DST days;
   - pointer input uses one board listener with `setPointerCapture` and maths hit-testing, never per-cell `pointerenter`, which breaks under implicit touch capture;
   - off-thread work ships the scripts it needs, by id or source, into the worker, so library globals exist there (the `loadLib` globals fix).

---

## 2. Cross-module conventions

### 2.1 Namespace and file shape

All of core lives under `globalThis.PZ`. Each file has this shape:

```js
/* PZ.rng: seeded randomness, daily seeds, share codes, #hash routes, off-thread work.
 *
 * API
 *   PZ.rng.create(seed) -> Rng          next/int/range/chance/pick/shuffle/sample/weighted/fork/save
 *   PZ.rng.daily.key(date, opts) -> 'YYYY-MM-DD'
 *   ...one line per public name...
 *
 * ENGINE: games call this API; change CONFIG in the game, not this code
 */
/* Sources: research/engineering/html5-puzzle-engineering.code.js (makeRng, dailySeed, dayNumber), ...
 * (a second comment: the inline build keeps the header above and strips this one, §4) */
(function (PZ) {
  'use strict';
  if (PZ.rng) { console.warn('PZ.rng loaded twice; keeping the first copy'); return; }
  // ...private helpers...
  PZ.rng = Object.freeze({ version: '0.1.0', create, restore, hash, seed, daily, code, route, link, offThread });
})(globalThis.PZ = globalThis.PZ || {});
```

- Public objects are frozen. Games can't monkey-patch core by accident. To change behaviour, pass options.
- Every module exports `version` (semver). The built file `core/dist/pz-core.js` also sets `PZ.coreVersion`; the story block does not.
- If a module loads twice, the first copy wins and the second does nothing. Pasting core twice is then harmless.
- A module never reads another module while its file loads. Cross-module calls look up `PZ.<id>` at call time and check that it is there. See §2.2.

### 2.2 Load order and dependencies

Load order inside `pz-core.js`: **config, rng, state, theme, input, feel, shell.** Then, on story pages only, the `pz-story` block: **story**.

| module | hard dependency (must be loaded) | soft dependency (used if present, else fallback) |
|---|---|---|
| config | none | `PZ.state.storage` for "Start fresh" (fallback: guarded direct `localStorage`) |
| rng | none | none |
| state | none | `PZ.config.qa` to report errors (fallback: `console.error`) |
| theme | none | none. Its hash is internal, so it needs no rng. |
| input | none | `PZ.feel.play` for edge cues; `prefs` passed in. Its CSS falls back to system colours when theme is absent. |
| feel | none | `PZ.theme.reducedMotion` (fallback: `prefs.motion` plus `matchMedia`) |
| shell | **input** (announcer, `.pz-sr`, `helpText`, `press`) | theme (tokens), feel (`formatTime`, `play`), config (`qa`), state (`prefs`, store objects passed in) |
| story (own block) | none | state (`storage`, prefs `story`), shell (`dialog`, `announce`) for the default look, config (`qa`, `near`); without them it keeps seen beats in memory and needs a `show` callback |

**The optional story block.** `PZ.story` is built on its own: `dist/pz-story.js` (full comments), `dist/pz-story.inline.js` and `dist/pz-story.inline.html`, with the banner `== STORY pz-story <version> [inline ]sha256:<16 hex> ==` and the end mark `== END STORY ==`. A page carries it only when its CONFIG has a story, right after `<script id="pz-core">`. The core works without it: there is no `PZ.story`, the shell hides the Story settings row, and a `CONFIG.story` is neither checked nor run, with no warning and no error (games test their CONFIG against `pz-core` alone). check-page FAILs a page whose CONFIG has a story but no block. `build-page.mjs` adds or removes the block from the page's CONFIG; check-page check 58 verifies its banner and hash like the core's and counts its bytes in the game part (warn above 20 KiB, fail above 24 KiB on a line of its own).

Subset builds: `node core/build.js --only config,rng,state` writes `core/dist/pz-core.<ids>.js` and its `.inline.js`. Asking for `shell` adds `input` automatically. Engine-only artifacts, such as a solver page or a test page, can ship config+rng+state. The story is never part of a subset build.

### 2.3 How a game includes core (HTML skeleton)

The default is a single file carrying the **inline build** (`core/dist/pz-core.inline.js`, §4); check-page check 58 compares the page's block with it byte for byte. REMIX F4 found that multi-file pages did not start for anon viewers in 3 of 3 variants, so inline is the only supported option. For the record, `pz-core.js` can be one of the artifact's own files: `<script src="pz-core.js"></script>`. The frame CSP has `'self'` in `script-src` (probe-runtime.md §6).

```html
<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Garden Path</title>
<meta name="claude:search" content="...two to four sentences...">
<!-- REMIX GUIDE: ... (at most 40 lines; ends with the "Before you finish" checklist) -->
<script>/* pz early trap: catches errors before core loads (with line numbers, at most 20), and still says something if core never ran */
window.__pzErrors=[];addEventListener('error',function(e){__pzErrors.length<20&&__pzErrors.push((e.lineno?'line '+e.lineno+': ':'')+String(e.message||e.error))});addEventListener('unhandledrejection',function(e){__pzErrors.length<20&&__pzErrors.push(String(e.reason&&e.reason.message||e.reason))});addEventListener('load',function(){var d=document.documentElement,a=document.getElementById('pz-app')||document.body;if(d.dataset.ready||window.__qa)return;d.dataset.ready='1';d.dataset.state='error';a.setAttribute('role','alert');a.textContent="This puzzle couldn't start. "+__pzErrors.join(' ')+' A missing comma, quote or bracket near that line is the usual cause.'});</script>
<style>/* game CSS: unlayered, so it always beats core's @layer pz */</style>
</head>
<body>
<div id="pz-app"></div>
<div class="pz-sr" data-pz-live="polite" aria-live="polite" aria-atomic="true"></div>
<div class="pz-sr" data-pz-live="assertive" aria-live="assertive" aria-atomic="true"></div>

<script id="config">/* REMIX GUIDE ... */ const CONFIG = { ... }; const CONTENT = [ ... ];</script>
<script id="pz-core">/* contents of core/dist/pz-core.inline.js, unchanged (0.2.0; §4) */</script>
<script id="pz-story">/* story pages only: contents of core/dist/pz-story.inline.js, unchanged; then pz-words, pz-sound,
   pz-codes, pz-canvas in that order, each only where the page uses it (build-page.mjs adds and removes them) */</script>
<script id="engine">/* pure rules: no DOM, no Math.random, no Date.now; may use PZ.rng and PZ.state.history */</script>
<script id="game">/* wiring: see §2.4 */</script>
</body>
</html>
```

- The two live regions are in the initial markup and empty. Screen readers only announce changes to regions that already existed. If they are missing, `PZ.input.announce` creates them on first use. That is a fallback only, because the first message may then be lost.
- QA loads `pz-core` and then `engine` into one `node:vm` context, with the `Math.random` tripwire from `probes/qa-harness/engine-loader.js`. That works because §1.2 makes core node-safe. The skill's loader must run `extractScript(html, 'pz-core')` before `engine`.
- The `claude:search` meta comes right after `<title>` (capabilities-and-rules.md §1.9), and the REMIX GUIDE comes next (remix-architecture.md F1).
- The early trap records `line N:` with each error, so a CONFIG typo is reported with its line. `PZ.config.guard` copies these first into the overlay and adds "This is usually a missing comma, quote or bracket near that line." to a SyntaxError (remix-architecture.md F5). If core never runs (its block is missing or broken), the trap's `load` handler writes a plain message into `#pz-app` and sets `data-ready`, so a page is never blank and a harness never hangs.
- Inside the scripts, the banners `/* == CONFIG == */`, `/* == ENGINE == */` and `/* == GAME == */` mark the three blocks a remixer may edit; the core block between `== CORE pz-core <version> sha256:<hash> ==` and `== END CORE ==` is replaced whole, never edited, and so is a story page's block between `== STORY pz-story <version> sha256:<hash> ==` and `== END STORY ==`. `core/demo/index.html` is the reference page; `core/demo/story.html` is the same game with a story.

### 2.4 Wiring example (the shape every game follows)

```js
PZ.config.guard(function main() {
  const cfg   = PZ.config.load(CONFIG, SPEC);                 // bad CONFIG: overlay with readable list, then stop
  const prefs = PZ.state.prefs(cfg.id);                        // shared settings bus (§2.6)
  PZ.theme.init({ prefs, seed: cfg.theme.seed, hue: cfg.theme.hue });
  PZ.feel.init({ prefs });
  const store = PZ.state.store({ app: cfg.id, version: 1, account: cfg.accountSave });
  const timer = PZ.feel.timer();
  let hist = null, grid = null, day = null;

  const shell = PZ.shell.init({
    title: cfg.title, prefs, store, timer,
    toolbar: ['undo', 'redo', 'restart', 'settings', 'help'],
    help: { title: 'How to play', body: cfg.howTo },
    on: {
      undo: () => hist.undo(), redo: () => hist.redo(), restart: () => hist.restart(),
      reset: () => store.clear().then(() => start(null, 'fresh')),
    },
  });

  function start(saved, source) {                              // called by boot, and again on reset/remote adopt
    day = saved ? saved.day : PZ.rng.daily.key();
    const seed = PZ.rng.daily.seed(cfg.id, cfg.gen, day);
    const puzzle = Engine.generate(PZ.rng.create(seed), cfg);  // pure and seeded
    hist = PZ.state.history(Engine.apply, puzzle.start);
    if (saved) hist.replay(saved.moves);
    timer.restore(saved && saved.timer);
    hist.subscribe(onChange);
    shell.bindHistory(hist);                                   // replaces any earlier binding
    if (!grid) grid = PZ.input.grid(shell.els.stage, {
      rows: cfg.size, cols: cfg.size, label: cfg.title + ' board', prefs,
      cell: (r, c) => Engine.view(hist.state, r, c),           // {text, spoken, given, filled, bad, ...}
      onAction: (r, c, name, value) => { hist.dispatch({ type: name, r, c, value }); },
      drag: 'paint',
      onStrokeStart: () => hist.beginStroke(),
      onStrokeCell: (r, c) => { hist.dispatch({ type: 'paint', r, c }); },
      onStrokeEnd: () => { hist.endStroke(); },
      onStrokeCancel: () => hist.cancelStroke(),
      commands: { undo: () => hist.undo(), redo: () => hist.redo(), status: () => Engine.statusText(hist.state) },
    });
    else grid.resize(cfg.size, cfg.size);
    grid.refresh();
    PZ.config.qa({ puzzleId: seed, size: { rows: cfg.size, cols: cfg.size } });
    timer.start();
  }

  const snapshot = () => ({ day, moves: hist.log(), timer: timer.toJSON() });

  function onChange(state, why) {
    grid.refresh();
    timer.input();
    if (why === 'do' || why === 'stroke') PZ.feel.play('place');
    if (why !== 'stroke') store.save(snapshot());              // debounced; never throws
    if (Engine.isSolved(state) && (why === 'do' || why === 'commit')) {
      const ms = timer.complete();
      PZ.feel.win({ cellEl: grid.cellEl, rows: cfg.size, cols: cfg.size, from: grid.cursor })
        .then(() => shell.win({
          stats: [{ label: 'Time', value: PZ.feel.formatTime(ms) }],
          share: PZ.shell.shareText({ title: cfg.title, number: PZ.rng.daily.number(day), time: ms }),
        }));
    }
  }

  PZ.state.boot({ store, start, snapshot, isPristine: () => hist.moves === 0, connect: true });
  PZ.config.ready('playing');
});
```

### 2.5 Observables, callbacks and errors

- **Subscriptions.** Everything observable has `subscribe(fn) -> unsubscribe`. Calling `unsubscribe` twice is harmless. If a subscriber or game callback throws, core catches it and reports it with `console.error` and `__qa.errors` through `PZ.config.qa` when present. The other subscribers still run.
- **Programmer errors throw.** Examples: a wrong argument type, a missing required option, an unknown action or setting name. Core throws `TypeError` or `RangeError` with the message `PZ.<module>.<fn>: <what is wrong> (got <value>)`. These are bugs found while building a game. `PZ.config.guard` turns them into the overlay.
- **Environment failures never throw.** Examples: no storage, no audio, no clipboard, no Worker, the database is unreachable, a read-only viewer. Core returns `false`/`null` or resolves with a status, records a `reason` string, and keeps the game playable.
- **Promises reject only with an `Error` that has a `.code`.** Codes: `timeout`, `cancelled`, `worker-error`, `unavailable`, `refused`. If the player dismisses a dialog, the promise resolves with `false` or `null`. It never rejects.
- **Positions.** Callbacks take positional `(r, c)`. Collections hold `{ r, c }` objects. Rows and columns are 0-based in code and 1-based in spoken text.

### 2.6 The prefs bus

`PZ.state.prefs(app, defaults?)` returns one object that the game passes to `theme.init`, `feel.init`, `input.grid` and `shell.init`. Each module reads and subscribes to the keys it owns. Changes apply immediately; there is no Save button.

| pref | default | values | read by | effect |
|---|---|---|---|---|
| `sound` | `true` | bool | feel | mute all sounds |
| `volume` | `0.7` | 0–1 | feel | master gain (capped at 0.9) |
| `haptics` | `false` | bool | feel | `haptic()` is a no-op unless true; opt-in only |
| `motion` | `'auto'` | `auto` \| `reduce` \| `full` | theme, feel | sets `data-pz-motion` and `--pz-dur`; `auto` follows `prefers-reduced-motion` |
| `colors` | `'standard'` | `standard` \| `contrast` | theme, shell | the colour-blind-safe state colours and pieces (Okabe–Ito based), plus the matching share-grid glyphs |
| `timer` | `true` | bool | shell | shows or hides the header timer; the timer keeps running |
| `checking` | `'rules'` | `off` \| `rules` \| `answer` | game | core only stores it; the game decides which cells are `bad` |
| `coords` | `'after'` | `before` \| `after` \| `none` | input | where coordinates go in spoken cell labels |
| `edge` | `'speech'` | `speech` \| `sound` \| `none` | input | feedback when arrows hit the board edge |

There is no theme (light/dark) pref. The platform owns the theme, and its rule is that a page follows it. Games add their own prefs by passing extra defaults: `PZ.state.prefs(app, Object.assign({}, PZ.state.PREFS, { autoFill: false }))`. They can then show them with a custom settings row (§3.7).

### 2.7 CSS: layers, tokens, fallbacks

- All core CSS lives in `@layer pz { ... }`. Each module injects its CSS once, on first use, as `<style data-pz-css="<id>">`. Unlayered game CSS always wins over a layer, so games restyle without `!important`.
- Class prefix: `pz-`. State classes: `is-*`.
- Every `var()` in core CSS has a system-colour fallback, so input and shell are usable even without theme:

  | tokens | fallback |
  |---|---|
  | bg, surface, board, cell | `Canvas` |
  | ink, entry | `CanvasText` |
  | ink-muted, edge, grid | `GrayText` |
  | focus, sel-ring | `Highlight` |
  | primary / on-primary | `ButtonFace` / `ButtonText` |
  | accent-text | `LinkText` |
  | ok, warn, bad | `CanvasText` (always with a non-colour cue) |

  The base rule sets `color-scheme: light dark`.
- `@media (forced-colors: active)`: cells keep a 1 px border and focus keeps its outline. Core sets no `forced-color-adjust: none`. **0.2.0-pre:** input's board rules in this query are `!important` inside `@layer pz`. A layered `!important` beats every unlayered rule, so no game CSS can make a filled cell look empty, hide the grid or drop the focus ring in Windows High Contrast. Overlay boards (`.is-overlay`) draw their own and are left alone. `input.browser.js` proves it with Playwright `forcedColors: 'active'` against hostile game CSS.
- `.is-down` (0.2.0-pre, `PZ.input.press`): set on a pressed `.pz-btn`, `[data-pz-press]` or board cell from pointer and key events (Space, Enter), and cleared on release, cancel, blur or leaving the element. Core gives it no look of its own; the house style decides the pressed state (§3.5).

**Owner input: five world inputs ("Light as material", core 0.2.0).** `CONFIG.theme` takes five colours, as `#rrggbb`, `oklch(L C h)` or `[L, C, h]`: `band` (the title band and the board frame's hue), `tile` (the board surface), `ink` (text and givens), `fill` (the lit or filled state) and `glow` (the light: the meter, the solve sweep, accents). Any input left out comes from `hue` (or the seed's hue, `PZ.rng.hash(seed) % 360`). One derivation gives every token below, for light, dark and high contrast: dark mode derives from the light inputs (the band at most L 0.33, tiles at L 0.255, ink near white, fill and glow at least L 0.74 and 0.80), so an owner sets one world, not two. High contrast (C2 §11) is a separate set: the poles (near black on white, or the reverse), one fill and one light, Okabe–Ito pieces; the contrast layer holds only the tokens that differ. `CONFIG.theme.light` and `CONFIG.theme.dark` take an input or any token below for that mode only. Then every pair in the table is solved, grounds first (each must leave room for 7:1 text), then each foreground in table order. A colour that fails moves in OKLCH lightness only, keeping its chroma and hue, and a note names it with the fix, for example `CONFIG.theme.light.entry "#ddd" was changed to "#505050" so it keeps 4.5:1 on cell, cell-alt, sel, peer and same. Fix: use "#505050", or a colour further from its background.` A pale `fill` (under 3:1 on the tile, like pink `#FF4F9A` or lemon `#FFF27A`) keeps its colour and gets an ink edge (`fill-edge` = ink): the fill is never darkened into mud. Unknown keys and unreadable colours get a note too, and the generated value stays. Notes go to `console.warn` and `__qa.warnings`, never to the page: the owner sees them, viewers never do. Token names stay abstract (role, not colour), so any house style can map onto them. `init({tokens})` went in 0.2 and throws, naming `theme.light` and `theme.dark`.

**Per-mode colour tokens** (`--pz-<name>`; the JS name is camelCase). theme emits them for light and dark, and for contrast mode where they differ. The "must meet" column is the audit contract (§3.4 `audit`); `core/test/contrast.test.js` is its CI check.

| token | role | must meet |
|---|---|---|
| `bg` | page background | — |
| `surface` | panels, cards, dialogs | — |
| `band` / `on-band` / `on-band-2` | the title band (and the primary button) / its text / its second voice (subtitle, hook) | on-band 4.5:1 on band; on-band-2 4.5:1 on band |
| `art` | the band's motif (decorative) | — |
| `ink` | main text, given digits | 7:1 on bg, surface, mark, cell, cell-alt, sel, peer, same, region-1..8 |
| `ink-muted` | secondary text, pencil marks | 4.5:1 on bg, surface, cell, cell-alt, sel, peer, same |
| `edge` | control borders | 3:1 on bg, surface |
| `primary` / `on-primary` | primary button fill (the band) / its text | on-primary 4.5:1 on primary; primary 3:1 on surface (0.2.1: the dark button was 1.01:1) |
| `glow` | the light: meter fill, sweep, star reveal (decorative) | — |
| `accent` / `on-accent` / `accent-text` | the light where it must read / text on it / accent text and links | accent 3:1 on bg, surface; on-accent 4.5:1 on accent; accent-text 4.5:1 on bg, surface |
| `mark` | highlighter behind a word or a fresh logbook line (dark: the band's hue, never olive) | ink 7:1 on it |
| `focus` | focus ring | 3:1 on bg, surface, cell |
| `board` | the board frame (dark in both modes) | — |
| `cell` / `cell-alt` | cell fill (the tile) / checker or box shading | — |
| `grid` / `grid-strong` | thin cell lines / box and region borders | 3:1 on cell and cell-alt / 3:1 on cell |
| `line` / `rule` / `well` / `tick` | dividers / ruled lines / the meter's well / its tick marks (decorative) | — |
| `entry` | player-entered values (givens use ink) | 4.5:1 on cell, cell-alt, sel, peer, same |
| `fill` / `fill-edge` / `on-fill` | the lit or filled cell / its edge (ink when the fill is pale) / marks on it | fill-edge 3:1 on cell; on-fill 4.5:1 on fill |
| `sel` / `sel-ring` | selected cell fill / its outline | ink 7:1 on sel; sel-ring 3:1 on sel and cell |
| `peer` / `same` | same row/col/box highlight / same-value highlight | ink 7:1 on each |
| `ok` / `warn` / `bad` | success, warning, error text and marks | 4.5:1 on bg, surface, cell (bad also on cell-alt, sel, peer, same) |
| `frame` / `frame-hi` / `frame-lo` | board housing and bevel | decorative, no requirement |
| `piece-1`..`piece-6` | piece fills (Paul Tol bright; Okabe–Ito in contrast mode) | pairwise ΔE(OKLab) ≥ 0.10; ≥ 0.04 under protan and deutan simulation |
| `on-piece-1`..`on-piece-6` | text or symbols on a piece | 4.5:1 on its piece |
| `piece-edge` | rim around pieces | 3:1 on cell |
| `region-1`..`region-8` | region tints (cages, jigsaw regions) | ink 7:1; every pair ΔE ≥ 0.03 (C9: a graph colouring can put any two side by side) |

**Fixed tokens** (same in every mode; theme emits them, and games may override them in their own CSS):

| token | default |
|---|---|
| `--pz-radius` / `--pz-radius-sm` | `14px` / `10px` (`CONFIG.theme.radius` sets both) |
| `--pz-focus-w` | `3px` (0.2.1: `--pz-stroke` went; nothing read it) |
| `--pz-font` | `"Archivo", system-ui, -apple-system, "Segoe UI", Roboto, sans-serif` (core loads no fonts; `CONFIG.theme.font` names one) |
| `--pz-font-num` / `--pz-font-display` | `var(--pz-font)`; numbers use `font-variant-numeric: tabular-nums` |
| `--pz-font-voice` | `"Newsreader", "Iowan Old Style", Charter, Georgia, serif`: the story voice, the hook, drop caps |
| `--pz-font-mono` | `"IBM Plex Mono", ui-monospace, Menlo, monospace`: logbook numerals, codes |
| `--pz-dur` / `--pz-dur-fast` | `180ms` / `100ms`; both `0ms` when `data-pz-motion="reduce"` |
| `--pz-ease` / `--pz-spring` | `cubic-bezier(.16,1,.3,1)` / a `linear()` spring (keycap return) |
| `--pz-target` | `44px` |

0.2.1 removed `--pz-ease-back`, `--pz-target-min` and `--pz-gutter` with `--pz-stroke`: no core or game CSS read them.

**Board tokens** (input sets these on the board element): `--pz-cols` and `--pz-rows` (integers), and `--pz-cell-size`, the current cell size in px, kept up to date by a `ResizeObserver`. (It was named `--pz-cell` in v0.1 of this file, which clashed with the `cell` colour token: inside the board the size would have replaced the cell fill.) Games may also set `--pz-gap` (default `2px`; always `0px` in overlay mode) and `--pz-cell-max` (default `64px`, the largest cell), on `:root`, the host or the board: input only reads them.

### 2.8 Data attributes

| attribute | on | written by | values |
|---|---|---|---|
| `data-theme` | `<html>` | **platform** | `light` \| `dark`; core reads it and never writes it. It can arrive 50–181 ms late. |
| `data-pz-mode` | `<html>` | theme | effective `light` \| `dark` (the one source for CSS and canvas) |
| `data-pz-motion` | `<html>` | theme | effective `reduce` \| `full` |
| `data-pz-colors` | `<html>` | theme | `standard` \| `contrast` |
| `data-ready` | `<html>` | config | `"1"` once the first playable frame, or the error overlay, is on screen |
| `data-state` | `<html>` | config | `loading` \| `playing` \| `solved` \| `failed` \| `error` |
| `data-pz-live` | live regions | page / input | `polite` \| `assertive` |
| `data-pz-board` | the `role="grid"` element | input | present |
| `data-pz-cell`, `data-r`, `data-c` | each gridcell | input | 0-based row and column |
| `data-pz-part` | shell parts | shell | `header` \| `title` \| `timer` \| `toolbar` \| `stage` \| `controls` \| `status` \| `save` \| `toast` |
| `data-pz-action` | buttons | shell | `undo` \| `redo` \| `hint` \| `check` \| `restart` \| `new` \| `settings` \| `help` \| `copy` \| `next` \| `close` \| custom |
| `data-pz-dialog` | `<dialog>` | shell | `ask` \| `help` \| `settings` \| `win` \| `custom` |
| `data-pz-fail` | overlay or banner | config | `overlay` \| `banner` |
| `data-pz-css` | injected `<style>` | each module | module id |

Cell classes, set by input from the game's `cell()` view:
- always: `pz-cell`
- states: `is-given`, `is-filled`, `is-marked`, `is-bad`, `is-empty`, `is-current` (the keyboard cursor; since 0.2.1 shown only while the grid has focus)
- indexed: `pz-region-N`, `pz-piece-N` (1-based)
- anything in `cls`

### 2.9 Storage keys

| key | owner | content |
|---|---|---|
| `pz.<app>.<slot>` | state.store | envelope `{ app, v, gen, savedAt, data }` as JSON. `savedAt` is a number (ms); there are no `Date` objects. |
| `pz.<app>.<slot>.bad` | state.store | the last corrupt, foreign or unmigratable raw value, kept for recovery |
| `pz.<app>.prefs` | state.prefs | `{ v: 1, values: {...} }` |
| `pz.<app>.<other>` | the game | extra game data through `PZ.state.storage` (e.g. `pz.<app>.stats`) |
| `__pz_probe__` | state.storage | written and removed once, to test storage |
| `data/users/<uid>/<slot>` | state.store (account mode) | the same envelope in the artifact database. It needs the `db` capability, declared by the skill, not by core. |

The app id must match `/^[a-z0-9-]{2,32}$/`; anything else throws a TypeError. Storage is partitioned per artifact origin and top-level site, so keys never collide across artifacts. The prefix still keeps "Start fresh" scoped to one game.

### 2.10 Text

- Each module has a frozen `TEXT` object of English defaults. Each constructor or `init` takes `text: { ... }` overrides, so games can reword or localise.
- Counts use functions: `blanks: (n) => n === 1 ? '1 blank' : n + ' blanks'`.
- **The text map (0.2.1).** Every word core shows can be changed from one place, `CONFIG.text`, by section:

  | `CONFIG.text.<section>` | module's defaults | what it holds |
  |---|---|---|
  | `shell` | `PZ.shell.TEXT` | buttons (`actions.undo` …), dialogs, settings rows (`rows.motion: ['Motion', 'Auto (follow device)', …]`), the result card, share alt text, landmark names (`toolbar`, `panel`) |
  | `input` | `PZ.input.TEXT` | cell words (`blank`, `given`, `row`, `column` …), readouts, `undo`/`redo`, `help.*` (How to play's control lines, `alt: 'Alt+'`, `range`) |
  | `save` | `PZ.state.TEXT` | the save line (`device`, `memory`, `account` …) |
  | `feel` | `PZ.feel.TEXT` | `unit(n, i)`: "1 hour", "2 minutes", "3 seconds" in the spoken time |
  | `config` | `PZ.config.TEXT` | the error overlay and banner, Copy for Claude, the empty state |
  | `story` | `PZ.story.TEXT` | Skip story, Continue, Story so far, `of(n, total)`, plates |
  | `words` | `PZ.words.TEXT` | the letter keys' and clue bar's labels |
  | `codes` | `PZ.codes.TEXT` | the Transfer row |

  `PZ.config.load(CONFIG, …)` registers `CONFIG.text` as the map (before it checks anything, so even the error overlay is in the page's language); `PZ.config.text(map)` sets it by hand. Each module reads its words as `PZ.config.text(section, TEXT, own)`: its `TEXT`, then the map's section, then the call's own `text` option, merged key by key (nested objects too). A word that is a function in `TEXT` may be given as a string with `{0}`, `{1}` for its arguments: `CONFIG.text.shell.moves = "{0} jugadas"`. Strings the game passes (titles, labels, help bodies, cell `spoken`) are the game's own. `core/test/text.browser.js` pseudo-localises the whole map and fails if any English from core still shows, in the DOM, in an accessible name or in a live region.
- Modules still run without `PZ.config` (the call's `text` over `TEXT`, one level deep), as before.
- Text goes into the DOM with `textContent` only. Core never assigns `innerHTML`; build.js checks this. SVG icons are built with `createElementNS`.
- Wording rules: plain verbs, sentence case, no blame ("That number is already in this row", not "Invalid move"). Save texts are exactly the probe-tested strings (§3.3 `store.text`).

### 2.11 Determinism

- Core never calls `Math.random`; build.js checks this.
  - Seeded randomness comes only from `PZ.rng`.
  - Unseeded randomness uses `crypto.getRandomValues` or a small internal LCG: new share codes, sound pitch variation, confetti.
- Seeds are strings that include a generator version: `'<game>:g<GEN>:<parts...>'`. Bump GEN when the generator changes, so old seeds don't silently produce new puzzles.
- Integer maths uses `Math.imul` and `>>> 0`. Floats come from `uint32 / 2^32`, which is exact in IEEE doubles.
- Seeded code never branches on `sin`, `cos`, `pow`, `exp`, `cbrt` or `log`: engines may differ in the last ulp.
  - theme is the one place that uses them.
  - It quantises lightness to 0.005 steps and solves to target + 0.02 contrast margin, so a 1-ulp difference can't flip a hex value at a threshold.
  - Golden tests compare node and Chromium (§5).
- Sorts that affect output use total comparators, with ties broken by index.
- Day keys come from calendar parts and day numbers from `Date.UTC`.
- Local midnight is the default rollover, so each player gets the new puzzle at their own midnight. The puzzle for a given `YYYY-MM-DD` is the same for everyone.

### 2.12 Accessibility defaults (what core guarantees, so games don't re-solve them)

- **Keyboard:**
  - Everything works without a pointer. Boards follow the APG grid pattern (§3.5).
  - Arrow keys and Space never scroll the frame while the board is focused.
  - The viewer focuses the frame before any click. If focus is on `<body>`, arrow keys enter the board.
- **Focus:**
  - The ring is `outline: var(--pz-focus-w) solid var(--pz-focus, Highlight)`, with at least 3:1 contrast.
  - Dialogs move focus in and return it to the opener on close. Toasts never take focus.
- **Targets:** toolbar and dialog buttons are at least 44×44 CSS px. Board cells are at least 24 px. input reports a warning in `__qa.warnings` when a board renders smaller, and boards larger than 13×13 at 360 px are out of core (§6).
- **Announcements:** one polite and one assertive live region. A repeated message gets a trailing NBSP so it is read again. Cell labels lead with the value ("5, given, row 3, column 2").
- **Errors:** an error is never colour-only. `is-bad` also gets an underline or diagonal mark, `aria-invalid="true"`, and the word "wrong" in its label.
- **Motion:** `data-pz-motion="reduce"` sets durations to 0, removes ripple and confetti, and turns shakes into a colour flash. `auto` follows the OS.
- **Contrast:** the palette is audited on final hex values (§2.7 table). Contrast mode uses Okabe–Ito-based state colours and pieces, and pieces also carry silhouettes or symbols. That part is the game's job; core gives `pz-piece-N` hooks.
- **Zoom:** boards with drag use `touch-action: pinch-zoom`, so pinch zoom keeps working. Everything else uses `manipulation`. All sizes are in `rem` or container units.

### 2.13 How core degrades in the sandbox

| capability | sandbox behaviour (research) | what core does |
|---|---|---|
| `alert`/`confirm`/`prompt` | blocked; `confirm` shows a viewer toast | never called; `shell.ask` uses `<dialog>` |
| `window.open` | returns `null` but may open | never called |
| `#hash` | only plain `#name` survives; reserved names are taken by the viewer | `rng.route` validates; invalid or reserved gives `null`/`false` |
| `localStorage` | may throw `SecurityError`; partitioned | `state.storage` never throws; memory fallback; status text says so |
| `window.claude.use('db')` | `null` when unavailable; can take 60+ s; view tier read-only; anon has no db | `store` starts on device at once, connects with a 15 s timeout, never blocks render |
| `claude.hot` | handed over nothing in the emulator | `boot` treats it as a bonus; the device copy restores |
| keys before click | delivered to the frame; `activeElement` is body; arrows scroll | `grid({ globalKeys: true })` takes arrows into the board and prevents scroll |
| touch implicit capture | breaks per-cell `pointerenter` | one board listener, explicit capture, maths hit-testing |
| `getCoalescedEvents` | Safari 18.2+ only | used when present; Bresenham gap-fill always |
| `data-theme` | arrives 50–181 ms late | theme watches it with a `MutationObserver` plus a `matchMedia` listener |
| `light-dark()` | missing in Safari < 17.5 | not used; separate blocks keyed on `data-pz-mode` |
| `AudioContext` | starts suspended; resumes only from a click, `keydown` or `pointerup` | unlock listeners; `play()` returns `false` before unlock; schedules during a pending gesture resume (Safari first tap) |
| `navigator.vibrate` | absent on Safari; returns `true` even when blocked | opt-in pref; `try/catch`; the return value is not trusted |
| clipboard | works only from a click (document focus) | `shell.copy` from the click handler; read-only textarea fallback |
| `Worker` | `worker-src 'self' blob:` | blob worker; if construction throws, a sliced main-thread fallback |
| `crypto.getRandomValues` | present | used for new codes; LCG fallback seeded from `performance.now()` |
| `fetch` to other hosts | blocked by CSP | never used |
| script error at start | blank page | `config.guard` shows the overlay; `data-state="error"` |

---

## 3. Modules

Each module section lists: purpose, sources (research files and the functions taken from them), the public API, events, degradation, and the first items to cut if the file goes over budget.

### 3.1 `PZ.config` (16.3 KiB inline in 0.2.1; v0.1 goal 4 KB). Validation, failure overlay, QA contract

**Purpose.** Remixers edit only CONFIG and CONTENT. A mistake there must produce a clear list of what to change, never a blank page. config also owns the page contract that QA waits on.

**Sources.**
- YOL-HARITASI.md §G: remix architecture, the validator that shows a clear error instead of crashing, the empty state for copies.
- qa-automation.md §3–4: the `window.__qa` contract, `data-ready`, `data-state`.
- probe-persistence.md: the `qa.errors` pattern in `start()`.
- capabilities-and-rules.md §1–2: no `alert`, the blank-page risk.
- procedural-theming.code.js: the `validate(v, s, path)` path-message style.
- accessibility.md: `role="alert"` and focus to the heading.

**API**

```
PZ.config.check(value, spec, opts?) -> { ok: bool, value: object|null, errors: string[], warnings: string[] }
```

- `spec`: field name mapped to a rule, or a single rule. Rule keys:
  - `type`: `'string' | 'number' | 'int' | 'bool' | 'array' | 'object' | 'color' | 'any'`. `color` means `#rgb` or `#rrggbb`.
  - `required` (bool), `default` (copied when the field is missing, never used to replace a wrong value; it goes through the same rule, so nested `props` defaults fill too and a bad default is reported; `default: null` is kept as `null`)
  - `min`, `max`: number bounds, or length bounds for strings and arrays. String length counts characters as a person sees them (`Intl.Segmenter` graphemes where present, else code points), so `"❤️"` and `"é"` are 1.
  - `enum`: allowed values; the message lists them
  - `pattern`: RegExp or string
  - `hint`: plain words for the message, e.g. `'capital letters A–Z, 3 to 8 long'`
  - `items` (rule for array elements), `props` (spec for object properties), `unique` (`true`: array elements distinct; a key such as `'word'`: `item.word` distinct). Message: `CONTENT[4].word repeats "MOSS". Each one must be different.`
  - `check(v, root) -> string | undefined`: custom message. It runs only when every other rule passed, and gets the frozen, defaults-filled copies (`root` is the whole checked value). The path goes in front of the returned phrase: `'must have 6 rows.'` gives `CONFIG.grid must have 6 rows.` A throw becomes `CONFIG.grid could not be checked (Error: …).` `undefined`, `null`, `false` and `''` mean fine (so `v.length !== 6 && 'must …'` works); any other value, such as `true` from a predicate, becomes `CONFIG.grid could not be checked (check() must return a message or nothing (got true)).`
  - `label`: the human name in messages; `example`: shown when the field is missing
- A spec with a string `type` is one rule; anything else is a field map. So a single rule must have a `type`.
- `opts`: `{ name = 'CONFIG', strict = false }`. Unknown keys are warnings, or errors when `strict`, and are left out of `value`. `name: ''` checks `{ CONFIG, CONTENT }` in one call, with paths starting at `CONFIG.` and `CONTENT[`, so a custom `check` can compare the two.
- Returns `value`, a deep-cloned, defaults-filled, deep-frozen copy, when `ok` is true. The input is never mutated.
- Message style (one sentence each, with a path, what is expected, and what it is now):
  - `CONFIG.size must be a whole number from 4 to 12. It is 15.`
  - `CONFIG.title is missing. Add one, for example: title: "Garden Path".`
  - `CONTENT[3].word must be capital letters A–Z, 3 to 8 long. It is "apple".`
  - `CONFIG.theem is not a setting this game reads. Did you mean "theme"?` (Levenshtein ≤ 2)
- Never throws on hostile input: cycles, throwing getters, proxies, huge arrays, very deep nesting. It stops after 50 errors and adds "…and N more". Non-plain objects (`Date`, `Map`, class instances) under `any` are passed through, not copied. A spec mistake, such as an unknown `type`, also comes back as an error (`CONFIG could not be checked (TypeError: unknown type for CONFIG.a (got strin)).`), so `load` shows it in the overlay.

```
PZ.config.load(value, spec, opts?) -> frozen value
```

Runs `check`. Warnings go to `console.warn` once and into `__qa.warnings`. On errors it calls `fail(errors, opts)` and throws `PZ.config.STOP`, a frozen Error with `code: 'pz-stop'` that `guard` swallows. `opts` adds `{ title, app }` for the overlay. `app` is remembered, so a later crash (for example a corrupt save breaking `start()`) still offers **Start fresh**.

```
PZ.config.fail(errorsOrError, { title, app, details }?) -> void
```

- **Before `ready()`:** replaces the contents of `#pz-app` (or `<body>`) with an overlay `<section role="alert" data-pz-fail="overlay">`. It contains:
  - heading "This puzzle couldn't start", or "<title> couldn't start" when `title` is given (`tabindex="-1"`, focused where the frame allows it; see Degrades)
  - one line: "Something in its settings or code needs a fix. If you made this copy, the list below says what to change."
  - a `<ul>` of messages
  - `<details>` (closed) with technical details in a `<pre>`: stack traces, `details`, then the config version and user agent
  - a second failure before ready adds its messages to the same list
  - buttons: **Try again** (reload) and **Start fresh** (removes only the `pz.<app>.*` keys, then reloads; hidden when no `app` is known)

  Sets `data-state="error"` and `data-ready="1"` before drawing, so harnesses never hang even if drawing fails.
- **After `ready()`:** a non-blocking banner `role="alert" data-pz-fail="banner"` at the top of the shell: "Something went wrong. Reloading may fix it." with **Reload** and **Dismiss** buttons. It records the error and keeps the game on screen. It does not take focus, and there is only ever one banner; later errors are only recorded.
- Every call records each **new** message in `__qa.errors` and logs the raw errors with `console.error('PZ.config:', ...)`. A message seen before adds nothing (no list item, banner, or log line), and recording stops after 100 distinct messages, so an error thrown on every animation frame cannot grow memory, the list, or screen-reader announcements. Without a DOM (node) it only records them.
- The overlay lists the early trap's errors first, so a typo in the CONFIG script shows its `SyntaxError` above the `ReferenceError: CONFIG is not defined` it causes (checked in the viewer, ports 5871/5872).
- If `<body>` does not exist yet (core and `guard` placed in `<head>`), the overlay is drawn on `DOMContentLoaded` instead of never.
- While the overlay is on screen, `ready()` does nothing: the page stays `data-state="error"`, so QA never reads a broken page as playing. If the game draws over the overlay and calls `ready()` again, normal life resumes (state set, later errors get the banner).
- Banner **Dismiss** returns focus to the element that had it when the banner appeared, if focus was inside the banner (keyboard players don't land on `<body>`).
- The CSS (`<style data-pz-css="config">`, injected on first draw) follows `html[data-theme]`, else `prefers-color-scheme`, through `color-scheme`. The focus ring falls back to `CanvasText`, not `Highlight`: Chromium's `Highlight` is `rgba(0,65,198,.8)` in both schemes, under 3:1 on dark `Canvas` (measured in config.browser.js runs).

```
PZ.config.guard(fn) -> fn's return value | undefined
```

- Runs `fn` in `try/catch`. A sync throw calls `fail`. A returned promise gets a `.catch` that calls `fail`, and `guard` returns that handled promise, so it resolves (to `undefined` on failure) and never rejects.
- On first call in a browser, it installs `error` and `unhandledrejection` listeners. They route to the overlay before ready and to the banner after. Benign `ResizeObserver loop …` error events are ignored. A `STOP` that escapes outside `guard` (a later `load()` in a click handler or promise) is cancelled with `preventDefault()`, so it logs no "Uncaught" error.
- Copies `window.__pzErrors` from the early trap into `__qa.errors`.
- Swallows `STOP`.

```
PZ.config.empty(el, { title, text, action: { label, run } }?) -> HTMLElement
```

An empty state for content that is legitimately missing: a remix copy with an empty CONTENT array, or no levels unlocked. Defaults are "Nothing to play yet" and "Add puzzles to CONTENT at the top of the file." It uses a heading and a paragraph, not an error.

```
PZ.config.qa(patch?) -> qa object
PZ.config.ready(state = 'playing') -> void
```

- `qa` merges `patch` into `window.__qa`, creating it on first call, and mirrors `state` to `html[data-state]` and `ready` to `html[data-ready]`. If a QA harness set its own `window.__qa` first (`probes/qa-harness/qa.js` does), `qa` keeps that object and adds the missing fields. Plain-object fields (`caps`, `version`, `size`) merge one level, so `qa({ caps: { audio: true } })` keeps the other caps. In node it writes to an internal object, so it can be tested.
- `ready` sets `__qa.ready = true`, `data-ready="1"` and the state. Call it after the first playable render.

```
window.__qa = {
  ready: false, state: 'loading',            // loading | playing | solved | failed | error
  puzzleId: null, size: null,                // {rows, cols}
  moves: 0,                                  // kept current by shell.bindHistory
  caps: {},                                  // filled by modules: {storage, save: 'account'|'device'|'memory', audio, worker}
  errors: [], warnings: [],                  // errors starts as window.__pzErrors
  version: { core: PZ.coreVersion, game: null, gen: null },
}
```

`PZ.config.TEXT`, `PZ.config.STOP`, `PZ.config.version`.

`TEXT` keys: `heading(title)`, `lead`, `details`, `retry`, `fresh`, `banner`, `reload`, `dismiss`, `empty`, `emptyText`.

**Events.** None. Errors flow into `__qa.errors`.

**Degrades.**
- If `location.reload()` is refused in the frame, "Try again" re-runs the last `guard` function after clearing the root. Emulator answer to §8.1 (2026-12-10, owner, 360 px, ports 5871/5872): `location.reload()` works inside the viewer frame. "Try again" and "Start fresh" both reloaded it, and "Start fresh" removed `pz.garden.*` while `pz.other.*` survived. The fallback stays for other hosts.
- If storage is blocked, "Start fresh" clears the memory store (through `PZ.state.storage.clear`). Without state, a `localStorage` that throws `SecurityError` is skipped and the page still reloads.
- The viewer frame's permissions policy refuses `focus()` before a click ("focus-without-user-activation is not allowed", a console error). The overlay therefore moves focus to its heading only when `permissionsPolicy`/`featurePolicy` allows it or the user has just clicked. Otherwise `role="alert"` alone announces it, and the console stays clean.

**0.2.0-pre (SYNTHESIS C1, C12).**
- (Removed in 0.2.1: no page called it; the template builds its own SPEC.) `PZ.config.remix({content = 'puzzles', item, min = 1, max = 500, text, rules, more})` returned a spec for the REMIX F3 shape: `{lang, text, theme: {light, dark, radius, font, hue, ground}, rules, <content>: [{id, ...item}], story}`. The game passes its own rules for one content entry (`item`), for `text` and `rules`, and any other top-level keys in `more`. `theme.light` and `theme.dark` are worlds (§2.7, §3.4). Content ids match `^[a-z0-9-]{1,30}$` and are unique. Each entry may carry `beats`, `hook`, `short`, `recap` and `next` for the story.
- `story` is an optional top-level key. `check` leaves its inside to `PZ.story.check`: with `PZ.story` loaded, a clean check adds `story: {errors, warnings, mode}` (`opts.story` is passed on as its options; `false` skips it). `load` puts story errors in `__qa.errors` and story warnings in `__qa.warnings`, and **plays on**: a story fault turns the story off, never the puzzle.
- `PZ.config.near(word, list)` is exported (`' Did you mean "x"?'` or `''`); `PZ.story` uses it for its own did-you-mean.
- Message style. Every message starts with the CONFIG path, then the problem, then the fix: `CONFIG.puzzles[0].n must be a whole number from 3 to 9. It is 12.`, `CONFIG.colour is not a setting this game reads. Fix: delete it, or check its spelling.` Custom rules return the phrase and core adds the path (SYNTHESIS §10 row 11). The path is followed by a space, not a colon, as in v0.1: the games' own tests match these messages (`/^CONFIG\.rules\.firstWeek must be a Monday/`), and story.md and Marrowby use the same form.

**Cut first if over budget:** the Levenshtein suggestions, keeping only "is not a setting this game reads". **0.2.0-pre:** not landed; §4 says why and what each item saves.

---

### 3.2 `PZ.rng` (9.0 KiB inline in 0.2.1; v0.1 goal 6 KB). Seeds, days, codes, routes, off-thread work

**Purpose.** Everything that turns a seed into the same output everywhere. Also the small URL and identity helpers games use to share a specific puzzle.

**Sources.**
- html5-puzzle-engineering.code.js:
  - `makeRng` (xmur3 seeding sfc32, 15 warm-up draws; `next`, `int`, `range`, `chance`, `pick`, `shuffle`, `fork`)
  - `dailySeed`, `localDayKey`, `utcDayKey`, `dayNumber` (the DST fix)
- html5-puzzle-engineering.dom.js:
  - `runInWorker` (libs into the worker, timeout, cancel, error codes)
  - `runSliced` (8 ms slices)
- html5-puzzle-engineering.md: determinism rules, the DST bug, Fisher–Yates over sort-shuffle.
- procedural-theming.code.js: `xmur3`, `sfc32`, `rngFrom`, `wpick` (weighted pick).
- probe-runtime.md §5–6: route regex, reserved names, which hashes survive.
- capabilities-and-rules.md: hash routing, CSP `worker-src 'self' blob:`.

**API**

```
PZ.rng.create(seed: string|number) -> Rng
  rng.seed                       the seed as a string
  rng.next() -> number           [0, 1); sfc32 uint32 / 2^32
  rng.int(n) -> int              [0, n); RangeError unless 1 ≤ n ≤ 2^32 and an integer
  rng.range(lo, hi) -> int       [lo, hi] inclusive
  rng.chance(p) -> bool
  rng.pick(array) -> element     RangeError on empty
  rng.shuffle(array) -> array    in-place Fisher–Yates; returns the same array
  rng.sample(array, k) -> array  k distinct elements, new array
  rng.weighted(weights) -> index|key   number[] gives an index; {key: weight} gives a key (insertion order)
  rng.fork(label) -> Rng         independent stream seeded from seed + '/' + label; draws on the parent don't change it
  rng.save() -> { seed, state: [a, b, c, d] }
PZ.rng.restore(saved) -> Rng     continues exactly where save() was taken (state survives JSON); not validated: pass what save() gave
PZ.rng.hash(str) -> uint32       xmur3 first output; for ids and checksums
PZ.rng.seed(gameId, gen, ...parts) -> 'gameId:g<gen>:part1:part2'   null, undefined and '' parts are skipped
```

`create` throws `TypeError` unless the seed is a string or a finite number; a number is seeded as its string (`12345` and `'12345'` give the same stream). `seed` (and `daily.seed`) throw `TypeError` unless `gameId` and `gen` are each a non-empty string or a finite number, so a missing `gen` can't silently become `'gundefined'`. Argument errors are `RangeError`s named after the method:
- `range` unless `lo` and `hi` are integers with `lo ≤ hi`;
- `sample` unless `k` is an integer from 0 to the length;
- `chance` unless `p` is a number (not `NaN`); values outside 0–1 act as 0 or 1, so float drift past 1 is harmless;
- `weighted` unless every weight is a number ≥ 0 and finite, and one is above 0 (a string weight such as `'2'` used to concatenate). Zero weights are never picked;
- `pick` takes its error from `int` (empty array).

The streams equal the research `makeRng` exactly (tested).

```
PZ.rng.daily.key(date = new Date(), { utc = false }?) -> 'YYYY-MM-DD'   local calendar parts by default
PZ.rng.daily.number(key, epoch = '2026-01-01') -> int                   days since epoch via Date.UTC(y, m-1, d); DST-safe
PZ.rng.daily.fromNumber(n, epoch = '2026-01-01') -> key                 for archives ("Puzzle #212")
PZ.rng.daily.seed(gameId, gen, key, extra?) -> 'gameId:g<gen>:daily:YYYY-MM-DD[:extra]'
PZ.rng.daily.msToNext(now = new Date(), { utc = false }?) -> ms         until the next midnight (local or UTC); 1 ms to 25 h
```

`date`/`now` may be a `Date` (from any realm) or epoch ms; `null`/`undefined` mean now. Anything else (a string, whose parsing depends on the zone, `''`, `true`) or an invalid date throws `RangeError`. `fromNumber` throws `RangeError` unless `n` is an integer. `number`, `fromNumber` (its epoch) and `daily.seed` throw `RangeError` unless the key is a real calendar date in `YYYY-MM-DD` form (so `#daily-2026-02-30` from a URL is caught). A local midnight that DST skips (America/Santiago, America/Havana) counts from the first instant of the next day. Tested every 15 minutes of 2026 in UTC, Los Angeles, St John's, Istanbul, Lord Howe, Kiritimati, Santiago and Havana.

**Share codes** are short random puzzle ids a person can read aloud or type. Crockford base32 (`0-9 A-Z` without I, L, O, U) plus one check character.

```
PZ.rng.code.make(len = 6) -> string        len-1 random chars + check; crypto.getRandomValues, LCG fallback; len 2..10 else RangeError
PZ.rng.code.parse(text, len?) -> { ok, code, reason }   uppercases; O→0, I/L→1; strips spaces and hyphens; reason: 'empty'|'chars'|'length'|'check', null when ok
PZ.rng.code.format(code, group = 3) -> 'K7M-2QX'
PZ.rng.code.toInt(code) -> int | null / PZ.rng.code.fromInt(n, len = 6) -> code    the payload (code minus its check char) as a number
```

- Codes are 2 to 10 characters long, check included. `parse` without `len` (or with `null`) accepts any length in that range; with `len` it requires exactly that length (reason `'length'`), and a `len` outside 2..10 throws `RangeError`. On failure `code` is `null`. Only ASCII `a-z` are uppercased, so `'ß'` (which `toUpperCase` turns into `'SS'`) gives `'chars'`.
- `format` throws `TypeError` unless `code` is a string (so a failed `parse(...).code` never shows as `NUL-L`), and `RangeError` unless `group` is an integer ≥ 1.
- `toInt` parses first and returns `null` for text that does not parse. `fromInt(n, len)` needs `0 ≤ n < 32^(len-1)` (a 10-character code holds up to 2^45), else `RangeError`. Use it to give level numbers stable codes.

The check character is the sum of `value × weight` mod 32, with odd weights 1, 3, 5, … by position. Odd weights are invertible mod 32, so every single-character typo is detected. Most adjacent swaps are detected too.

**Routes** use plain hashes only: letters, digits and single hyphens, at most 64 characters. Underscore is not used, so core matches the platform docs strictly. The first segment is the name and the rest is the argument: `#p-K7M2QX` gives `{name: 'p', arg: 'K7M2QX'}`, and `#daily-2026-12-10` gives `{name: 'daily', arg: '2026-12-10'}`.

```
PZ.rng.route.parse(hash) -> { name, arg, raw } | null     pure; '#' optional; arg is '' when absent; null for '', '#n=4', '#/x', '#a_b', reserved, > 64 chars
PZ.rng.route.format(name, arg?) -> '#name-arg' | null     pure; null when name is not a string or number, or the result would not parse back to the same name
PZ.rng.route.get() -> { name, arg, raw } | null           reads location.hash; null in node
PZ.rng.route.set(name, arg?) -> bool                      assigns location.hash (the form that works in the frame); false if invalid, if there is no location, or if the assignment throws; true and no-op if equal
PZ.rng.route.clear() -> void                              location.hash = '' (its echo is suppressed too)
PZ.rng.route.subscribe(fn(route|null)) -> unsubscribe     'hashchange'; TypeError unless fn is a function; echoes of our own set()/clear() are suppressed; a throwing fn is reported (console.error, __qa.errors)
PZ.rng.route.RESERVED                                     ['settings','sidebar','customize','upgrade','downloads','comment']
PZ.rng.link(base, route) -> string | null                 base must be an https URL (CONFIG.shareUrl); route is '#name-arg', 'name-arg' or {name, arg}; returns base without hash + route
```

A route is refused when its **name** (first segment), compared case-insensitively, is in `RESERVED`. That covers the platform's `comment-*` and, conservatively, also `#comment`, `#Settings` and `#settings-2`. Echo suppression matches each `hashchange` event's `newURL` against a queue of hashes this module set, so two quick `set` calls are both suppressed and a later back-navigation to the same hash still reaches subscribers.

The frame cannot know its own public claude.ai URL, because `location` inside the frame is the content origin. `link()` therefore needs the share URL from CONFIG. Without it the win panel shows only the code.

Set routes only on real navigation (a new puzzle, a level), not on every move. Each `set` adds a history entry in the frame.

**Off-thread work**

```
PZ.rng.offThread(fn, input, { scripts = [], timeoutMs = 8000, onProgress, worker = true }?) -> Promise<result> & { cancel() }
```

- `fn` is a self-contained `function`, `function*`, arrow or `async` function taking `(input)` (not a method shorthand: its source is sent to the worker). A generator may `yield` progress values; they reach `onProgress` at most 10 times per second (the first at once). The generator's `return` value is the result; an `async` function's resolved value is the result.
- `scripts`: `<script>` element ids (`'pz-core'`, `'engine'`) or literal source strings (functions are accepted as source too). They are evaluated in the worker before `fn`, so the engine and `PZ.rng` exist there. An id whose element has `src=` (a multi-file artifact) is loaded with `importScripts(src)`. An id that names no `<script>` element throws `TypeError` at once, wherever there is a document, so on the fallback path too (in node, without a document, ids are not checked). Scripts are not needed by the fallback: the page already has them. Scripts are joined into one worker source, so a `'use strict'` at the top of the first one applies to all of them there.
- `input`, progress values and the result must be structured-cloneable; if not, the promise rejects with `'worker-error'` on both paths. The fallback copies them with `structuredClone` (when present), as `postMessage` does, so `fn` never changes the caller's `input` and progress values are snapshots.
- Rejects with an `Error` whose `code` is `'timeout'`, `'cancelled'`, or `'worker-error'` (message: the worker's message, e.g. `fn`'s own error message, or a script syntax error). The fallback uses the same codes, so `fn` throwing rejects with `'worker-error'` on both paths. `cancel()` after settling does nothing.
- **Fallback:** used when `Worker` or `Blob` is missing, or `new Worker` throws, or the worker fails to start (an `error` event with no message: Chromium reports a CSP that refuses `blob:` workers this way, tested with `worker-src 'self'`), or `worker: false` is passed. An `error` event with a message (a script's `SyntaxError`, an uncaught throw) is a `'worker-error'`, not a fallback. The blob URL is revoked on every path, including a throwing constructor.
  - The same driver runs on the main thread, starting in a macrotask. A generator runs in 8 ms slices, each in its own `setTimeout` task, so frames keep coming (tested: rAF gaps under 50 ms). Timeout and cancel stop it between slices.
  - A plain function runs once; core `console.warn`s when one run blocks the page for over 50 ms.
  - In node there is no `Worker`, so this same fallback runs.
- `fn` is the same code on the same seed in both paths, so the worker and fallback results are identical. Tests check this in node and Chromium.
- `fn` and the driver run in `performance.now()` time; `performance` must exist (it does in browsers, workers and node).

**Events.** `route.subscribe`.

**Degrades.**
- Without `crypto` (or if it throws), codes use an LCG seeded from `performance.now()` (`Date.now()` if `performance` is missing); there is no `Math.random`.
- Without `Worker`, generation is sliced.
- An invalid route gives `null`.
- rng never touches storage, `document` (except `getElementById` in `offThread` scripts) or `navigator`, so a storage `SecurityError` cannot affect it (tested).

**0.2.0-pre (SYNTHESIS C4).** `route.MAX` is 120. `route.parse`, `route.format` and `link` return `null` for a payload over 120 characters, because the viewer drops a hash over 128 (probe-runtime §5); the game then falls back to a text code. Sources moved to a second comment (§2.1).

**Cut first if over budget:** `code.toInt`/`fromInt`, `daily.fromNumber`, `sample`. **0.2.0-pre:** not landed; §4 says why and what each item saves.

**Size (v0.1.0, implementation note).** `core/src/rng.js` is about 15.4 KB raw (15,720 bytes), header and comments included; without comments the code alone is about 12.2 KB. That is over the 6 KB budget and the 6.9 KB hard limit in §4, and the API above cannot fit 6.9 KB without minifying. Measured by section: PRNG with its Rng methods about 3.7 KB, `offThread` about 4.3 KB, codes about 2.3 KB, routes and `link` about 2.3 KB, daily about 1.8 KB, header about 0.8 KB. The review on 2026-12-10 added about 3 KB: argument checks that stop silent wrong answers, and an `offThread` fallback that matches the worker. Cutting all three "cut first" items saves only about 0.7 KB, so they are kept. §0 and §4 still say 6 KB; whoever owns those tables decides between raising rng's budget (suggested 16 KB, hard 18 KB) and trimming the API.

**Emulator check (2026-12-10, ports 5811/5812, owner and anon, 360 px, light and dark).** The fixture, with rng.js inlined, ran in the real viewer with no page errors, no horizontal scroll and no small targets:
- A blob worker ran inside the artifact frame in about 9 ms, with `PZ` and `Engine` defined there and no `document`. The worker and fallback results were identical, and `timeoutMs: 80` gave `'timeout'`.
- `route.set` changed the frame hash without reloading the frame. The viewer URL followed it, but in one run it had not caught up 300 ms after a scripted `set` (it had by 2 s).
- `#p-CODE` in the viewer URL reached the frame at load and survived a reload. A plain hash changed in the viewer while the page was open reached subscribers.
- Reserved names typed into the viewer URL (`#comment-1`, `#settings`, `#Settings-2`) reached the frame at load; `route.get()` gave `null`, so the game shows its start view. A live change of the viewer hash to `#comment-7` did not reach the frame.

---

### 3.3 `PZ.state` (20.2 KiB inline in 0.2.1; v0.1 goal 12 KB). History, saves, prefs, boot

**Purpose.** Everything that remembers. That covers moves (undo and redo), progress across reloads, devices and viewer tiers, settings, and streaks. It never throws on environment problems.

**Sources.**
- html5-puzzle-engineering.code.js:
  - `createHistory` (snapshot stack, strokes, `trimmed` log fix, `replay` keeping the valid prefix)
  - `applyWithBatch`, `transition` (pure apply contract)
  - `migrateEnvelope` (step migrations, statuses), `createSafeStorage` (probe key, Map mirror)
  - `loadSave`, `writeSave`, `encodeCells`/`decodeCells` (base 36), `rle`/`unrle`, `deepFreeze`
- html5-puzzle-engineering.dom.js: `boot` (hot, then save, then fresh), `autosave` (debounce, `pagehide`).
- probe-persistence.md §4–6:
  - `createSaveStore` with `localBackend`, `memoryBackend`, `cloudBackend`
  - `useCap` (15 s), `withTimeout`, RETRYABLE codes, `connect()`, own-doc `onSnapshot`, `savedAt` adoption
  - tiers (owner/editor/interact write, view read-only, anon no db)
  - `saveText`/`SAVE_TEXT`; the doc size limit (~256 KiB) and `Date` refusal
- game-feel-and-ux.ux.js: `updateStreak` (events start/already/extend/frozen/broken/repaired/past).
- game-feel-and-ux.md: the settings table, which becomes the prefs defaults.
- capabilities-and-rules.md: `claude.hot`, storage partitioning, db limits.

**API: history**

```
PZ.state.history(apply, initial, { limit = 1000, freeze = false }?) -> History
```

`apply(state, action) -> newState | state | null`:
- the same `state` (by identity) is a no-op and is not recorded;
- `null` (or `undefined`) means invalid: not recorded, and `dispatch` returns `false`;
- the action types `batch` and `restart` are built in: history applies them itself, so the game's `apply` never sees them;
- a throw from `apply` inside `dispatch` is a game bug and propagates; inside `replay` it is reported and counts as an invalid action.

States must not be mutated. `freeze: true` deep-freezes every state so tests catch mutation. Parts that were frozen before are not walked again, so it stays cheap on large boards (1000 moves replayed on a 30×30 board with pencil marks: about 50 ms, against 740 ms when every state was walked whole).

| member | meaning |
|---|---|
| `state`, `initial` | current state, and the state `restart` goes back to |
| `canUndo`, `canRedo`, `inStroke` | booleans |
| `moves` | `log().length`: recorded steps since the start, including trimmed ones and excluding undone ones |
| `last` | `{ action, why }` of the last change, or `null` |
| `dispatch(action) -> bool` | apply; `true` if the state changed |
| `beginStroke()` / `endStroke() -> bool` / `cancelStroke() -> bool` | group many dispatches into one undo step. A stroke of one action is logged as that action, not as a batch. `cancelStroke` restores the pre-stroke state and records nothing. Both return `true` when they changed something. |
| `undo() -> bool`, `redo() -> bool` | |
| `restart() -> bool` | built-in action `{type:'restart'}`: back to `initial`, recorded, so undoable. `false` when already at `initial`. A stroke in progress is committed first. No confirm dialog is needed. |
| `reset(initial)` | new puzzle: clears both stacks and the log |
| `log() -> action[]` | every recorded action from the start, including trimmed ones, `{type:'batch', actions}` and `{type:'restart'}`; excludes undone actions |
| `redoLog() -> action[]` | the redo stack, next first |
| `replay(actions, redoActions = []) -> { ok, applied }` | from `initial`: applies `actions` and stops at the first invalid one, keeping the valid prefix (`ok: false`). Then validates and restores the redo stack. |
| `subscribe(fn(state, why, last)) -> unsubscribe` | `why` is one of `do` \| `stroke` \| `commit` \| `cancel` \| `undo` \| `redo` \| `restart` \| `load` \| `reset` |

- `stroke` fires for each live change inside a stroke, so boards repaint during a drag.
- `commit` fires once when `endStroke` records the stroke.
- Games save on everything except `stroke`.
- Events arrive in order. A change made inside a subscriber (an auto-fill that dispatches) is delivered after the current event has reached every subscriber, so a renderer never draws an older state last. A chain of more than 10 000 events is stopped and reported, so a subscriber that answers every change with another change cannot hang the page. The same holds for `store.subscribe` and `prefs.subscribe`.
- When the undo stack passes `limit`, the oldest snapshot is dropped and its action is appended to `trimmed`. `log()` is `trimmed + stack`, so `replay(log())` from `initial` always reproduces `state`. This is the verified regression fix.

**API: save store**

```
PZ.state.store({ app, slot = 'save', version = 1, migrations = {}, account = false, delayMs = 600, text }) -> Store
```

| member | meaning |
|---|---|
| `info` | `{ mode: 'account'\|'device'\|'memory', reason, canSubmit, uid }` |
| `text() -> string` | one line for players (exact strings below) |
| `load() -> { status, data, savedAt }` | **synchronous** device read. `status`: `empty` \| `ok` \| `migrated` \| `corrupt` \| `newer` \| `foreign` \| `gap@n` \| `threw@n` |
| `save(data) -> void` | writes the envelope to the device **at once** (a republish inside the delay lost moves: probe-persistence.md B22), then to the account when connected, debounced by `delayMs`. Data equal to the last save is not written again. `savedAt` strictly increases within a session. Flushes on `pagehide` and on `visibilitychange` to hidden. Never throws: data that is not JSON is reported and skipped. |
| `flush() -> Promise<void>` | write the pending account copy now; one account write at a time, newest data only |
| `clear() -> Promise<void>` | remove the device and account copies (the `.bad` backup stays; a `newer` save is left alone) |
| `connect({ timeoutMs = 15000 }?) -> Promise<info>` | only with `account: true`. Calls `claude.use('db')` with a timeout and reads the account copy. Emits `remote` when it is newer. For RETRYABLE failures (`unavailable`, `timeout`) it retries once after 30 s. |
| `subscribe(fn(event, payload)) -> unsubscribe` | `'status'` with `info`; `'remote'` with `{ data, savedAt, source: 'account'\|'tab'\|'hot' }` |

- Migrations: `migrations[n](data) -> data` upgrades from version n to n+1, in steps. The first step gets a copy, so a migration may change its input: account data arrives frozen from the db (probe-persistence.md A18), and the caller's envelope never changes.
- `corrupt`, `foreign`, `gap@n` (no migration from n) and `threw@n` (migration n threw): the raw value is copied to `.bad`, `load` returns `data: null`, and saving continues.
- `newer` (the save has `v` above `version`): the save is left untouched, and this session writes to memory only. Its reason is `newer-save`, and its text is "This save is from a newer version of the game. Progress isn't saved here." `save()` writes nothing then, but a changed save still counts as a move for `boot`.
- `device-save-failed` clears itself: the next save that fits on the device goes back to device mode.
- Envelopes over 200 KiB (UTF-8 bytes) stay on the device; the reason is `too-big` and the mode `device`. A later smaller save goes back to the account. The db document limit is about 256 KiB. The account receives `JSON.parse` of the envelope, so it never sees a `Date` (refused by the db) or `undefined`.
- Account writes time out after 15 s. `unavailable` or `timeout` is retried once after 2 s (probe-persistence.md §4.7); any other failure, or a second one, gives `account-save-refused:<code>` and device mode for the rest of the session.
- An account copy from a newer game version is never written: reason `account-newer`, device mode. An account copy this version can't read (`corrupt`, `foreign`, `gap@n`, `threw@n`) is copied to the device `.bad` first, then replaced by the device copy.
- `connect` uploads the device copy only after the account read answered, and only when this device's own copy is strictly newer than the account copy (probe-persistence.md pitfall 7). A newer copy that another tab reported does not count: that tab uploads its own.
- `clear()` also cancels a retry of an account write that was failing when it was called, so the deleted copy can't come back.
- `info.reason` values: `''`, `storage-blocked`, `device-save-failed` (quota), `newer-save`, `no-db`, `no-user`, `read-only-viewer`, `account-unreadable:<code>`, `account-save-refused:<code>`, `account-newer`, `too-big`. `canSubmit` is `true` only in account mode (and stays `true` for `too-big`).
- `text` overrides `PZ.state.TEXT` (keys `account`, `device`, `memory`, `readOnly`, `unreachable`, `refused`, `newer`), per §2.10.
- Each store reports `__qa.caps.save` (the mode) and `__qa.caps.storage` through `PZ.config.qa` when config is loaded.
- Other tabs: a `storage` event produces `remote` with `source: 'tab'`. Account: `onSnapshot` on its own doc produces `remote` with `source: 'account'`. `gen` is `<session id>.<n>`, so this session's own writes are skipped; a copy must also have a `savedAt` above the newest one this session has seen. `remote` data is already migrated, and it is a plain copy the game may change.
- `store.text()` returns exactly the probe-tested strings (probe-persistence.md §4.3):

  | situation | text |
  |---|---|
  | account | "Progress is saved to your account." |
  | device | "Progress is saved on this device only." |
  | memory | "Progress isn't saved in this view. It lasts until you close the page." |
  | device, read-only viewer | "You can play, but this view can't save to your account. Progress is kept on this device." |
  | device, account unreachable or timeout | "Couldn't reach your account. Progress is kept on this device." |
  | device, account save refused | "Saving to your account was refused. Progress is kept on this device." |
  | `newer-save` (any mode) | "This save is from a newer version of the game. Progress isn't saved here." |

- Emulator check (2026-12-10, ports 5821/5822, `--caps user,db`, the state fixture as one file): owner gave account mode, and after its device copy was wiped a reload adopted the account copy (`start` sources `fresh`, then `account`); view-only gave `read-only-viewer` and the exact text; anon (`use()` returns `null`) gave `no-db` and the device text; `--knob dbOffline` let the game play at once on the device copy and showed "Couldn't reach your account…" (`account-unreadable:unavailable`) about 2 s later. All with zero page errors, at 360 and 1240 px, light and dark. Re-run after the review fixes (same ports and flags; owner, view-only, anon): the owner again adopted the account copy, which the real db hands over frozen, after the device copy was wiped; view-only and anon gave their exact texts; zero page errors, no horizontal scroll and no target under 44 px.

**API: boot**

```
PZ.state.boot({ store, start, snapshot, isPristine = () => true, connect = false }) -> { source, status }
```

1. **Synchronous:** `store.load()`. On `ok` or `migrated` it calls `start(data, 'save')`, otherwise `start(null, 'fresh')`. The first render never waits. If `start(data, 'save')` throws (a save the game can't read), boot reports the error, copies the raw save to `.bad` and calls `start(null, 'fresh')`. That save is never uploaded to the account, so it can't spread to other devices. `status` is the `load()` status.
2. If `window.claude.hot` exists, boot registers `hot.snapshot(() => ({ app, v, gen, savedAt, data: snapshot() }))`, an envelope, so a republished page with a higher `version` migrates it. When `hot.ready` or `hot.data` delivers a payload for this app that is newer than the device copy, it is treated as `remote` with `source: 'hot'`.
3. On `remote`: if the player hasn't moved and the remote copy is newer, boot calls `start(data, source)`. "Hasn't moved" means no `store.save()` with changed data since the last `start` **and** `isPristine()`. The store tracks the first part, so games normally pass no `isPristine`. Avoid `() => hist.moves === 0` (the §2.4 sketch): a returning player's replayed moves count, so a newer account copy from another device would never be adopted. Otherwise boot keeps local progress, which overwrites the remote copy on the next save.
4. `connect: true` calls `store.connect()` after the first render, without awaiting it.
5. Calling `boot` again on the same store replaces the earlier boot: a remote copy then calls only the newest `start`.

**API: prefs, storage, migrations, transfer, streaks, encodings**

```
PZ.state.PREFS                                  frozen defaults (§2.6)
PZ.state.prefs(app, defaults = PZ.state.PREFS) -> Prefs
  get(name) -> value                            TypeError for unknown names
  set(name, value) -> bool                      false if the value has the wrong type (that of its default), is outside the
                                                enum, is not finite, or (volume) is outside 0-1; the same value: true, no event
  all() -> object (copy) ; reset() -> void
  subscribe(fn(name, value, all)) -> unsubscribe    also fires for changes made in another tab

PZ.state.storage                                never throws; probes once, on first use
  ok -> bool (real storage works) ; get(key) -> string|null ; set(key, value) -> bool (false: kept in memory only)
                                                get returns the value kept in memory when the last set failed (quota)
  remove(key) -> bool ; keys(prefix = '') -> string[] ; clear(prefix = '') -> number (count removed)

PZ.state.migrate(envelope, { app, version, migrations }) -> { status, data, from }      pure

PZ.state.exportCode(data, { app, version = 1 }) -> 'PZ1.<app>.<base64url(UTF-8 JSON of { app, v, data })>.<fnv1a base36>'
  deterministic (no savedAt); the checksum covers 'PZ1.<app>.<payload>'
PZ.state.importCode(code, { app, version = 1, migrations }) -> { ok, data, reason }      whitespace in the code is ignored
  reason: '' (ok) | 'format' | 'checksum' | 'foreign' | 'newer' | 'corrupt' | 'gap@n' | 'threw@n'

PZ.state.streak(record, dayNo, { maxFreezes = 2, earnFreezeEvery = 7, repairDays = 0 }?) -> { record, event }
  record: { current, best, last, freezes, earned, repair } ; event: start|already|extend|frozen|broken|repaired|past    pure
  earned: played days counted towards the next rest day (a break resets it); repair: null | { from, days }
  a gap of n days uses n rest days if there are enough (frozen), else breaks; with repairDays > 0 a broken run longer
  than 1 is restored as from + days after repairDays days in a row (the break day counts, so 1 acts as 2); a new break
  cancels it

PZ.state.cells.encode(values: int[] /* 0..35 */) -> string ; decode(str, length?) -> int[]    RangeError on bad input
                                                               (cells.rle/unrle: removed in 0.2.0-pre, a cut-first item)
PZ.state.freeze(obj) -> obj                                    deep freeze; cycle-safe; typed arrays are left as they are;
                                                               objects it froze before are not walked again
PZ.state.TEXT, PZ.state.version
```

Transfer codes move progress between devices and between viewer tiers, because storage is partitioned and view-tier viewers cannot write to an account. shell's settings can show them (§3.7).

**Events.** `history.subscribe`, `store.subscribe`, `prefs.subscribe`.

**Degrades.**
- `localStorage` throws: memory mode, and the text says so.
- `claude` is absent or `use` returns `null`: device mode.
- A view-tier viewer: device mode with reason `read-only-viewer`.
- `use` hangs: the timeout leads to device mode, with one retry.
- `hot` gives nothing: no effect.

**0.2.0-pre (SYNTHESIS C5, C12).** `streak(record, dayNo, opts)` also returns `played`, the number of days played in the last 30 (the day itself included); this is the headline a game shows ("12 of the last 30 days"). `current`, `best`, freezes and repair stay for games that opt in to a run count. `broken` is an event name only: no "streak lost" or other loss copy anywhere in core. `streak(r, d, {look: true})` counts without recording. The record keeps `days`, the day numbers played in the last 30; a v0.1 record without it is read as its current run. Prefs gain `story: 'full' | 'short' | 'off'` (default `'full'`), read by `PZ.story` and shown by the shell's `story` settings row.

**Cut first if over budget:** `streak` (it can move to the game layer), `cells.rle`, `redoLog` restore in `replay`. **0.2.0-pre:** `cells.rle` and `unrle` are removed (option C, §4: nothing outside core used them). `streak` (C5) and `redoLog` (the demo) are in use and stay.

**Measured size (2026-12-10, after the review fixes):** `state.js` is 28.2 KB raw (23.3 KB without comments), over the 12 KB budget and the 13.8 KB hard limit. By part: header and helpers 3.5, history 4.2, storage 1.5, migrate 1.0, store 10.0, boot 1.5, prefs 2.0, transfer codes 1.5, streak 1.4, cells 1.5 KB. The review added about 1.7 KB (ordered events with a loop stop, the frozen-data copy, the `.bad` copy of unreadable account saves, `clear` and boot fixes). The three cuts above save about 2.5 KB. Reaching the budget would also need prefs, transfer codes and cells moved to another module (about 5 KB), plus the store's account path (connect, retries, remote events) cut back; that is a budget decision, not done here.

---

### 3.4 `PZ.theme` (22.3 KiB inline, v0.4.1). Five inputs to every token; light/dark, high contrast and motion modes

**Core 0.2.0: theme 0.4.0, the C2 derivation (supersedes the World of 0.3.0-pre below).**
- **Inputs.** `init({prefs, seed, hue, ground, pieces, regions, theme})`, where `theme` is `CONFIG.theme`: `{band, tile, ink, fill, glow, hue, ground, radius: 0–30, font, light: {}, dark: {}}`. The five inputs (`PZ.theme.INPUTS`) are the title band (stays dark in both modes), the light-mode tile, the ink, a shaded tile, and the glow of the light events. A colour is `#rrggbb`, `oklch(L C h)` or `[L, C, h]`. Missing inputs come from the seed's hue (or `hue`, or the band's hue). `hue` is read only for a missing `band`, `ink` or `fill`; with all three set it is a note (0.2.1: "CONFIG.theme.hue is not read: band, ink and fill are set. Fix: delete it."), so emu-qa (#54) flags it. Dark mode derives from the light inputs; `light`/`dark` override an input or any `PZ.theme.TOKENS` name for that mode only. **Focus apart from the glow (0.2.1):** dark `focus` is the glow; `theme.dark.focus` (or `theme.light.focus`) sets it, and an own `focus` also sets `sel-ring` (the cursor ring); both are still walked to 3:1 on cell, sel and surface with a note; high contrast keeps its own. `init({tokens})` is ignored (0.2.1; it threw in 0.2.0).
- **One derivation, one audit.** Every other token (61 in `TOKENS`: bg, surface, board, cell, sel, mark, band, on-band, on-band-2, glow, well, tick, art, rule, fill-edge, …) derives from the inputs, and each §2.7 pair is solved by moving OKLCH lightness only, against the final hex. Text pairs are 7:1 on the ground and cell states (`ink`), 4.5:1 for the rest; 3:1 for edges, focus and grid lines.
- **High contrast (C2 §11).** `palette().contrast.light/dark` is a full layer, not a few state colours: the band darkens (L ≤ 0.30), and every 4.5:1 text pair is solved to **7:1** (`audit(tokens, hc)` with `hc` true lifts them; on-piece labels keep 4.5). The Okabe–Ito pieces and states replace Tol's.
- **The audit warns, moves and reports.** A failing owner colour moves in lightness and gives a note in the "CONFIG.theme.x … Fix: …" form; notes and residual failures go to `console.warn` and `__qa.warnings`, never to the page. The pink `#FF4F9A` and lemon `#FFF27A` fills keep their colour and get readable digits (`contrast.test.js`, the CI gate of graft 7, sweeps 64 seeds, 72 hues and hostile inputs).
- **Pure:** `audit(tokens, hc)`; `palette({..., inputs, world})` returns `{seed, hue, inputs, light, dark, contrast, weak, audit, notes}`.

**Purpose.** Produce a palette that passes the audit in §2.7 from a seed or a hue. Emit it as `--pz-*` tokens. Keep `data-pz-mode`, `data-pz-motion` and `data-pz-colors` in step with the platform and the prefs. Give canvas code resolved colours.

**Sources.**
- procedural-theming.code.js:
  - colour maths: `oklch`, `maxChroma`, `cusp`, `linToOklab`/`oklabToLin`, `contrast`, `luminance`, `deltaEOK`
  - `solve` (STEP 0.005, MARGIN 0.02), `onColor`, `minPairDE` and `vienot` (CVD check)
  - `audit` (RULES, QUALITY `piecesNormal` 0.1, `piecesCvd` 0.04, `regionsNormal` 0.03)
  - `toCSS` (explicit blocks), `flatTokens`, `validate`
- procedural-theming.md §1.7–1.9, §4–5: token roles, the cross-engine caveat, THEME knobs.
- visual-art-direction.kit.js:
  - `stateLayer` (entry, sel, peer, same, selRing, dangerInk, successInk)
  - `auditStates`, `STATE_RULES`
  - `rimFor` (rims follow the surface, which gives piece-edge)
  - `PIECES`, `SERIES` (radius 14, motion 180 ms, `cubic-bezier(.2,.8,.2,1)`)
- visual-art-direction.md: the Paul Tol bright and Okabe–Ito sets, and silhouettes as a second cue.
- probe-runtime.md: `data-theme` arrives 50–181 ms late; theme-handling pattern.
- capabilities-and-rules.md: follow the platform theme; no in-page theme switch.

**API**

```
PZ.theme.init({ prefs, seed = 'pz', hue, ground = 'tint', pieces = 'tol', regions = 8, tokens }?) -> { palette, mode }
```

- Builds a palette, or uses `tokens: { light, dark, contrast? }` given by the game. It injects `<style data-pz-css="theme">` and starts the mode watcher. `init()`, `init(null)` and `palette(null)` use the defaults.
  - Game `tokens` are laid over the palette generated from `seed`/`hue`, so a partial set works (`{ light: { ink: '#1b1b1b' } }`). Names may be kebab or camelCase (`inkMuted`, `piece3`); values must be `#rgb` or `#rrggbb`. Anything else, a name outside `[a-z0-9-]`, or a key other than `light`, `dark`, `contrast` (and `light`, `dark` inside `contrast`) throws `TypeError`, so a flat `{ ink: '#000' }` is reported instead of silently ignored. Messages name the token: `PZ.theme.tokens: ink must be #rgb or #rrggbb (got red)`.
  - The palette that `init` applies is audited, with or without game `tokens` (custom `pieces` can fail too). Failures do not stop the game: the first five go to `console.warn` and `__qa.warnings` as `PZ.theme: light ink-muted/bg is 2.327, needs 4.5`. A generated palette with the built-in pieces never warns.
- The watcher uses a `MutationObserver` on `<html data-theme>`, plus `matchMedia` change listeners for `(prefers-color-scheme: dark)` and `(prefers-reduced-motion: reduce)`. It is installed once, however often `init` runs.
- It sets `data-pz-mode`, `data-pz-motion` and `data-pz-colors`, and follows prefs `motion` and `colors`. A prefs object without those keys, or whose `get` throws, gives the defaults (`auto`, `standard`). Each attribute is written only when its value changes, so unrelated prefs (a volume slider being dragged) cause no mutations on `<html>`.
- Calling it again replaces the palette, the `<style>` text (there is only ever one element) and the prefs subscription, and notifies subscribers.

```
PZ.theme.palette({ seed = 'pz', hue, ground = 'tint'|'white'|'field', pieces = 'tol'|'okabe'|hex[], regions = 8 }?) -> Palette    pure
  Palette = { seed, hue, light: Tokens, dark: Tokens, contrast: { light: Partial<Tokens>, dark: Partial<Tokens> },
              audit: { ok, failures: [{ mode, pair, ratio, need }] } }
```

- The hue comes from `hash(seed) % 360` unless given. `hash` is xmur3's first output, so the hue equals `PZ.rng.hash(seed) % 360`. The accent hue is the hue + 150°, 180° or 210°, picked by the seed's hash, so `hue` alone fixes the main colour but not the accent.
- Each token's lightness is solved in 0.005 steps until its required contrast + 0.02 is met against the **final hex** of its backgrounds. The solver reads the same rule table as `audit`, so the two cannot drift apart.
- `ok` is false only when no solution exists. That can't happen for the built-in roles: a test proves it over 500 seeds × each ground, and every half-degree hue × each ground.
- `Tokens` objects are keyed by kebab name (`palette.light['ink-muted']`), all values `#rrggbb` lowercase. `light` and `dark` hold every name in `TOKENS` except the regions: `region-1`..`region-<regions>`, so fewer than 8 when `regions` < 8 and up to `region-12`.
- `pieces`: `'tol'` is Paul Tol bright without grey (`#4477aa #ee6677 #228833 #ccbb44 #66ccee #aa3377`). `'okabe'` is Okabe–Ito without reddish purple (`#e69f00 #56b4e9 #009e73 #f0e442 #0072b2 #d55e00`); leaving out reddish purple gives the widest CVD separation of the 6-of-7 choices (ΔEOK 0.156 normal, 0.115 protan, 0.112 deutan). A `hex[]` must hold exactly 6 colours; the audit reports a set that is too close. Pieces keep their hex in both modes; `piece-edge` carries the 3:1 against the board.
- `regions`: an integer from 0 to 12. Region N has hue `hue + (N-1)·45°`.
- `contrast.light` and `contrast.dark` hold exactly `ok`, `warn`, `bad`, `piece-1..6` and `on-piece-1..6`: the Okabe–Ito pieces, and state colours solved on the Okabe–Ito hues (bluish green 165°, orange 77°, vermilion 48°) instead of the standard 150°, 70° and 27°.
- `audit.failures[].mode` is `'light'`, `'dark'`, `'light-contrast'` or `'dark-contrast'` (each contrast layer laid over its mode). `pair` is `'fg/bg'` for a contrast rule, `'pieces'`, `'pieces protan'` or `'pieces deutan'` for the piece floors, and `'region-N/region-<N+1>'` for adjacent regions (matched by number, whatever order the keys come in). `ratio` is the contrast ratio or ΔEOK, floored to 3 decimals (a 4.4999 never reads as 4.5); a missing token gives `ratio: 0`.
- Errors: unknown `ground` or a bad `regions` throws `RangeError`; a non-number `hue`, or `pieces` that are not `'tol'`, `'okabe'` or 6 hex strings, throws `TypeError` (`PZ.theme.palette: each piece must be #rgb or #rrggbb (got red)`).

```
PZ.theme.css(palette) -> string      pure. @layer pz { :root{color-scheme:light; fixed tokens; light}  :root[data-pz-mode=dark]{color-scheme:dark; dark}
                                       :root:not([data-pz-mode=dark])[data-pz-colors=contrast]{contrast.light}
                                       :root[data-pz-mode=dark][data-pz-colors=contrast]{contrast.dark}
                                       :root[data-pz-motion=reduce]{--pz-dur:0ms;--pz-dur-fast:0ms} }
PZ.theme.mode() -> 'light'|'dark'    order: data-theme ('light' or 'dark' exactly; other values are ignored), then prefers-color-scheme, then 'light'
PZ.theme.color(name, mode = mode()) -> '#rrggbb'     name in camelCase or kebab ('inkMuted', 'piece-3'); honours contrast mode
PZ.theme.tokens(mode = mode()) -> { [kebabName]: hex }   a copy, with the contrast layer applied when data-pz-colors is contrast
PZ.theme.reducedMotion() -> bool     prefs.motion 'reduce' gives true; 'full' gives false; 'auto', or any other value, follows matchMedia
PZ.theme.subscribe(fn({ mode, colors, motion })) -> unsubscribe    fires on any effective change; canvas games redraw here
PZ.theme.contrast(a, b) -> ratio ; PZ.theme.oklch(L, C, h) -> hex (gamut-clamped) ; PZ.theme.deltaE(a, b) -> number
PZ.theme.onColor(fill, { hue, target = 4.5 }?) -> hex ; PZ.theme.audit(tokens, hc?) -> { ok, failures }    pure (hc: 7:1 text)
PZ.theme.TOKENS                      the 61 per-mode colour names (core 0.2.0), kebab case; PZ.theme.INPUTS: band, tile, ink, fill, glow
```

- `css()`: the contrast-light block uses `:not([data-pz-mode=dark])`, because at equal specificity it would otherwise override the dark tokens. Every name and value goes through the same check as `init({ tokens })`, so a hand-made palette cannot produce broken CSS. A palette without `contrast` gives empty contrast blocks. The fixed tokens of §2.7 are emitted in the first block; they are not in `TOKENS`.
- `color()` throws `TypeError` for an unknown name, including names that exist only on `Object.prototype` (`constructor`, `__proto__`); `color()` and `tokens()` throw `RangeError` for a mode other than `'light'`/`'dark'`. Before `init`, both use the default palette (`seed: 'pz'`).
- `color()` is cheap enough to call per cell in a canvas redraw: it copies nothing, keeps one live `MediaQueryList` per query, and never throws and catches internally. 2,700 calls (a 30×30 board, 3 colours per cell) take about 1 ms in Chromium; they took 14–33 ms in v0.1.0.
- Game CSS is unlayered, so a plain `:root { --pz-dur: 250ms }` would beat the reduce block. Games set `--pz-dur`/`--pz-dur-fast` inside `:root:not([data-pz-motion=reduce])` (the module header says so; `theme.browser.js` checks both forms).
- `subscribe` gets a frozen `{ mode, colors: 'standard'|'contrast', motion: 'reduce'|'full' }`. It fires once per effective change (a repeated `data-theme`, an OS switch while `data-theme` is set, or an unrelated pref change does not fire), and on every `init`. A throwing subscriber is reported (`console.error`, `__qa.errors`) and the others still run.
- `onColor` tries a near-white and a near-black tinted with `hue`, then `#ffffff` and `#000000`, each needing `target + 0.02`. If none reaches it (a `target` above 4.58 on a mid grey), it returns the better of white and black.
- `audit(tokens)` takes one mode's tokens (kebab or camelCase names) and returns failures without `mode`.

Why `data-pz-mode` and not CSS keyed straight on `data-theme` plus a media query:
- one resolution path serves CSS and canvas;
- late `data-theme` arrival is handled in one place;
- contrast mode then needs 4 blocks instead of 8.

Before `init` runs, `color-scheme: light dark` and the system-colour fallbacks keep the page readable.

**Events.** `subscribe`.

**Degrades.**
- No `MutationObserver` or `matchMedia`: light mode only, no crash. With only `MutationObserver` missing, a `data-theme` present at `init` is still used; with only `matchMedia` missing or throwing, `data-theme` is still followed live.
- If `data-theme` never arrives, `prefers-color-scheme` decides.
- theme never reads storage, so a `localStorage` that throws `SecurityError` cannot affect it (tested in node and Chromium).

**0.3.0-pre (SYNTHESIS C2, C9; remix safety).**
- `init({theme})` takes `CONFIG.theme`: `{hue, ground, light: World, dark: World, radius: 0–30, font}`. `palette({world: {light, dark}})` is the pure form. A World is `{bg, ink, board, accent, line, fill?}` as `#rrggbb` or `oklch(L C h)` (§2.7 says how every other token derives from it). With no `hue`, the hue follows the accent.
- Every §2.7 pair is solved, in light, dark and both contrast layers. A colour that fails moves in OKLCH lightness only. `init` and `palette` return `notes`, one per moved or refused value, in the "CONFIG.path … Fix: …" style; `init` sends them to `console.warn` and `__qa.warnings`, never to the page.
- `on-accent`, `on-primary` and `on-fill` are derived (the best of ink, white and black, then solved to 4.5:1).
- `audit()` covers all pairs: ink on every region, every region pair ΔE ≥ 0.03 (a colouring can put any two side by side), and ink-muted, entry and bad on every cell state.
- `radius` (whole px, 0–30) sets `--pz-radius` and `--pz-radius-sm`; `font` (a family name, or `""` for the system font) sets `--pz-font`. A value that could break the CSS is refused with a note.
- Hostile inputs in `theme.test.js` (`C2 …`): the jury's pink and lemon fills (digits at 3.07:1 and 1.15:1 before), a near-black board in light mode, a pale board in dark mode, REMIX F3's own 1.4:1 grid line, `oklch()` input, junk values (`"red"`, `"oklch(1 2)"`, `7`), unknown names, a non-object mode, and CSS injection in `font` (`x;}body{display:none`) and `radius` (99). Each one gives a palette whose audit passes in all four variants, with notes and never a throw. `audit()` checks every region pair by number (C9).

**Cut first if over budget:** `ground: 'field'`, the generated `region-*` (falling back to fixed tints), `deltaE` export. **0.2.0-pre:** not landed; §4 says why and what each item saves.

**Review (v0.2.0, 2026-12-10).** An adversarial review found and fixed, each with a test that failed first:
- pencil marks (`ink-muted`) were under 4.5:1 on `sel` (down to 4.12) in about a third of light palettes, although visual-art-direction.md asks for 4.5:1 on every cell state. `ink-muted` and `bad` are now solved and audited on cell, cell-alt, sel, peer and same (§2.7). This changed 3 of the 5 golden fingerprints, hence 0.2.0;
- `color('constructor')` returned a function instead of throwing;
- the region audit compared keys in insertion order, so `{ region-1, region-3, region-2 }` missed region-1/region-2;
- `color()` cost 5–12 µs per call (a throw-and-catch when no prefs were passed, a new `MediaQueryList` and a 49-key copy per call): 14–33 ms per 30×30 canvas redraw;
- every pref change rewrote the three `data-pz-*` attributes (300 mutation records for a 100-step volume drag);
- `init({ tokens: { ink } })` and `init({ tokens: { contrast: { ok } } })` were silently ignored; `init(null)` and `palette(null)` threw a raw destructuring error;
- `init` warned only when game `tokens` were given, not for custom `pieces` that fail the audit;
- an unknown `motion` pref value meant full motion instead of following the OS;
- `oklch()` with a huge chroma (1e9) returned grey, because 24 halvings could not reach the gamut edge;
- colour errors always said `PZ.theme.color`, even when the bad value came from `tokens` or `pieces`.

**Implementation note (v0.1.0; size updated for v0.2.0).**
- *Size.* v0.2.0 is 19,853 bytes raw: the review fixes and the remix note in the header added about 1.7 KB. v0.1.0 was about 18 KB raw (18,149 bytes), header and comments included: well over the 7 KB budget and the 8.05 KB hard limit in §4. Measured by section: header and helpers about 1.5 KB, colour maths with the CVD simulation about 3.3 KB, the rule table and `audit` about 2.0 KB, the generator with `palette`, `flat`, `hash` and `css` about 7.1 KB (`build` alone 2.1 KB, the fixed-token CSS 1.0 KB), and the live state (`mode`, watcher, `init`, `tokens`, `color`, `subscribe`, `TOKENS`) about 4.3 KB. Comments are about 3.2 KB. The three "cut first" items save under 0.5 KB together, so they are kept. Fitting 8 KB would mean dropping whole parts of this section's API (game `tokens`, the CVD audit, the contrast layer). Whoever owns §0 and §4 decides between raising theme's budget (suggested 18 KB, hard 20 KB) and trimming the API.
- *Cross-engine.* Raw floats can differ in the last bits between engines: `deltaE('#4477aa', '#ee6677')` was 0.26912709142676894 in Chromium 158 and 0.2691270914267687 in node 22 (V8 12.4). The hex output did not differ: 245 palettes (40 seeds × 3 grounds, a 3° hue sweep over both piece sets, the 5 golden seeds) are byte-identical in Chromium and node. That is the 0.005 steps and the 0.02 margin at work. WebKit and Firefox are still untested (§8.4).
- *Emulator (2026-12-10, ports 5841/5842, owner).* The fixture inlined as one file passed at 360 and 1240 px in light, dark, unset (system dark) and unset-light: `data-pz-mode` matched, every computed `--pz-*` equalled `PZ.theme.tokens()`, no page errors, no horizontal scroll, no small targets. With the viewer in dark and the system in light, `data-theme` arrived after `init` in 6 of 6 loads; each time the mode went light then dark, `subscribe` fired once for the change, and the canvas redrew with the dark board colour. Clicking "High contrast colours" in the frame switched `--pz-piece-1` to `#e69f00`, and keyboard Tab + Enter set `data-pz-motion="reduce"` with `--pz-dur: 0ms`.

---

### 3.5 `PZ.input` (34.3 KiB inline in 0.2.1, v0.3.1; v0.1 goal 14 KB). The accessible board, pointer binder, announcer

**Purpose.** One component that every grid game uses for input, so mouse, touch, keyboard and screen readers all work the same way and pass the same tests. For boards that are not grids (hex, free placement), the lower-level `pointer()` gives the same drag behaviour.

**Sources.**
- accessibility.grid.js: `create(host, opts)`, which becomes `grid`.
  - APG structure, roving tabindex, `keyIntent`, `moveCursor`, `colName`, `coordText`, `cellLabel`, `lineSummary`, `scan`, `helpText`, `DEFAULT_KEYS`
  - `getAnnouncer` (NBSP repeat, mirror)
  - the `tapCell` and `swallowNextClick` fixes, the focusin handler
- accessibility.md §3, §6–13: value-first labels, readout keys active only on focus, edge feedback, live-region rules, drag alternatives (WCAG 2.5.7).
- html5-puzzle-engineering.dom.js: `bindBoardPointer` (`cellAt`, long-press 450 ms, slop), `bindBoardKeys`.
- html5-puzzle-engineering.code.js: `squareCellAt`, `cellsOnLine`, `cellsOnLine4`, `extendPath`.
- html5-puzzle-engineering.md: the implicit pointer-capture bug, `getCoalescedEvents`, `touch-action`, the click retargeting under capture, no DOM rebuild in `pointerdown`.
- probe-runtime.md §6: keys reach the frame before a click; arrows scroll the frame.
- game-feel-and-ux.md: long-press and right-click mean "mark".

**API: grid**

```
PZ.input.grid(host: Element, opts) -> Grid
```

| option | default | meaning |
|---|---|---|
| `rows`, `cols` | required | integers 1–60 |
| `label` | required | accessible name of the grid |
| `describedBy` | — | id of an element with the rules summary |
| `render` | `'dom'` | `'dom'`: real cells showing `text`. `'overlay'`: transparent cells over a `<canvas aria-hidden="true">` that input creates and sizes; the game draws on it. The overlay carries ARIA, focus ring and hit areas with real geometry, so touch exploration by screen readers works. |
| `cell(r, c)` | required | returns a view `{ text, spoken, short, given, filled, marked, bad, empty, region, piece, cls }`. All fields are optional. `spoken` defaults to `text` or "blank". |
| `prefs` | — | reads `coords` and `edge` |
| `values` | `[]` | keys that enter a value, e.g. `['1',…,'9']`, giving `onAction(r, c, 'value', key)`. Backspace and Delete give `'clear'`. |
| `tap` | `'primary'` | what a click, tap, Enter or Space does: `'primary'` \| `'secondary'` \| `'select'` (only moves the cursor) \| `fn(r, c, ev) -> name` |
| `rightClick`, `longPress` | `true`, `true` | right-click, a 450 ms press, and Shift+Enter or Shift+Space give `'secondary'` (mark) |
| `drag` | `false` | `'paint'`: every entered cell, in order, gap-filled. `'path'`: 4-connected path with backtracking. |
| `shiftPaint` | `true` when `drag` | Shift+Arrow paints, the keyboard equivalent of dragging |
| `coords` | prefs or `'after'` | `'before'`\|`'after'`\|`'none'`; coordinates read "row 3, column 2". (`coordStyle: 'a1'`, "B3", was removed in 0.2.0-pre, option C; the option is now ignored.) |
| `edge` | prefs or `'speech'` | `'speech'` \| `'sound'` \| `'none'`. At the edge: say "Edge", call `onCue('edge')`, or nothing. Only arrows cue; Home/End/Ctrl+Home/End at their target are silent. A held arrow (key repeat) cues once. The same setting gives the feedback for a Shift+Arrow step that a `'path'` refuses: "The path can't go there" (`TEXT.blocked`), `onCue('invalid')`, or nothing |
| `keys` | `DEFAULT_KEYS` | readout keys `{ readRow:'r', readCol:'c', readRegion:'g', status:'s', nextEmpty:'n', help:'?' }`. They work only while the grid has focus. A readout key that collides with `values` moves to Alt+key automatically. |
| `globalKeys` | `true` | arrows, Home/End, Enter or Space (with or without Shift) pressed while focus is on `<body>` move focus into the grid and act; the frame doesn't scroll. Value keys are not taken. A board whose cell can't take focus (hidden, `visibility: hidden`, inside `inert`, behind a modal) takes nothing: input acts only once focus has landed |
| `onAction(r, c, name, value)` | — | returns an optional string to announce; otherwise the updated cell label is announced |
| `onStrokeStart(r, c, name)` | — | return `false` to refuse the stroke |
| `onStrokeCell(r, c, path?)` / `onStrokeEnd(cells)` / `onStrokeCancel()` | — | `'paint'`: each cell once per stroke, in order, the first cell included. `'path'`: called whenever the path changes (an extension or a step back), with a copy of the path as `path`; `onStrokeEnd` gets the final path. `onStrokeEnd` returns an optional message. Escape, `pointercancel` or `lostpointercapture` gives `onStrokeCancel` and "Stroke cancelled"; `destroy()` gives `onStrokeCancel` and says nothing. A stroke is always closed by exactly one `onStrokeEnd` or `onStrokeCancel` |
| `onCursor(r, c)` | — | cursor moved |
| `onLayout({ width, height, cell, dpr })` | — | after each resize; in overlay mode the canvas is already resized when this runs |
| `onCue(name)` | `PZ.feel.play` if present | `'edge'` (an arrow at the edge), `'invalid'` (a Shift+Arrow step the path refuses); only when `edge` is `'sound'` |
| `commands` | `{}` | `{ undo, redo, check, hint, status: () => string, region: (r, c) => string, help: () => string }`. A string result is announced. For `undo`/`redo` any other result except `false` announces "Undone"/"Redone". Without `status`/`region` the readout says "Not available here"; without `help` it reads `helpText` |
| `text` | — | overrides `PZ.input.TEXT` |

| Grid member | meaning |
|---|---|
| `el` | the `role="grid"` element (`data-pz-board`) |
| `cursor` | `{ r, c }` |
| `moveTo(r, c, { announce = true, focus = true }?)` | |
| `focus()` | |
| `refresh(cells?)` | re-reads `cell()` for all cells, or for `[{r, c}]`, and patches text, classes and ARIA. Never rebuilds nodes and never moves focus. |
| `cellEl(r, c) -> Element` | |
| `canvas`, `ctx()` | overlay mode only: the canvas, and a 2D context scaled to CSS px |
| `act(name, value?)` | act at the cursor, for on-screen controls such as a number pad |
| `command(name)` | run a command, as if its key was pressed: `'undo'`, `'redo'`, `'check'`, `'hint'`, any other own key of `commands`, or a readout: `'row'`, `'col'`, `'region'`, `'status'`, `'next'`, `'prev'`, `'help'`. Anything else throws `RangeError` |
| `setOption(name, value)` | `coords`, `coordStyle`, `edge`, `tap`, `drag`, `values`, `label`. `drag` is checked as in `grid()` (`RangeError`) |
| `resize(rows, cols)` | rebuild for a new size, keeping the cursor clamped |
| `destroy()` | closes an open stroke with `onStrokeCancel` (silently), then removes the board and its document, window and prefs listeners. Calling it twice is harmless |

**Structure.**
- `div[role=grid][aria-label]`, then `div[role=row]`, then `div[role=gridcell]`.
- Exactly one cell has `tabindex="0"` (roving tabindex).
- `aria-label` is value-first: "5, given, row 3, column 2" or "blank, wrong, row 1, column 2".
- Givens get `aria-readonly="true"`. Bad cells get `aria-invalid="true"`.

**Keyboard** (APG grid):
- Arrows move and stop at edges.
- Home/End go to row start and end. Ctrl+Home/End go to the first and last cell. (PageUp/PageDown and `pageRows` were removed in 0.2.0-pre, option C: the keys do nothing on the board and are not taken from the page.)
- Enter or Space is primary. Shift+Enter or Shift+Space is secondary.
- Value keys enter values. Backspace and Delete clear.
- Ctrl/Cmd+Z undoes. Ctrl/Cmd+Shift+Z and Ctrl/Cmd+Y redo.
- Readout keys (`keys`) read a row, column, region or status, jump to the next empty cell (Shift: the previous one), or open help. The Alt+key form matches `ev.code` (`KeyR`, `Digit1`), so macOS Option characters still work.
- Escape cancels a stroke and says "Stroke cancelled".
- A Shift+Arrow stroke ends when Shift is released, focus leaves the grid, or another key is pressed (any key but Shift, handled by the board or not).
- In `'path'` mode a Shift+Arrow step the path refuses (it would cross itself) keeps the cursor on the path's end and gives the `'invalid'` feedback (see `edge`), so the keyboard pen never leaves the path.
- A held key (auto-repeat, `ev.repeat`) keeps moving the cursor, and undo/redo repeat, but it acts, reads and cues only once: holding Space does not toggle a cell 30 times a second, and holding an arrow at the edge does not repeat "Edge".

**Pointer:**
- One `pointerdown` listener on the grid, with `setPointerCapture`.
- Maths hit-testing: the board rect is cached per stroke, and a point in a gap counts as no cell.
- `getCoalescedEvents` is used when present. Bresenham gap-fill between successive cells is always on.
- Tap or drag: staying within 8 px and the same cell is a tap on `pointerup`. Leaving the cell starts a drag, when drag is enabled.
- Taps act on `pointerup`, so the `click` that follows is swallowed: a `click` within 1 s of a pointer event on the grid is ignored.
- Long-press: touch and pen only, 450 ms within the slop gives secondary.
- Right-click (and macOS Ctrl+click): `contextmenu` is prevented, and the action is secondary. A `contextmenu` that a touch or pen press raises is ignored, judged by the pointer type of the last press rather than by time, so a right-click right after a tap still works.
- `pointercancel` and `lostpointercapture` give `onStrokeCancel`. (On a normal release browsers fire `lostpointercapture` after `pointerup`, when the press is already over; before it, capture was taken away.)
- A new primary press of the same pointer type cancels a press whose release was never seen (capture failed and the button came up outside), so it can neither block the board nor make the next `pointerup` tap the old cell.
- A right-click in the middle of a drag is ignored (its menu is still prevented); the drag goes on and ends with `onStrokeEnd`.
- A fast drag can cross many cells in one `pointermove`: each gets `onStrokeCell` at once, but the board refreshes once per event (in a microtask), not once per cell, and before it moves focus.
- A `click` with no pointer sequence before it is treated as a tap on that cell. That is how screen-reader double-taps and switch access arrive.
- The cell from `pointerdown` is remembered, because capture retargets `click` to the grid.
- The first `pointerdown` moves the roving focus there with `focus({ preventScroll: true })`.
- `touch-action`: `pinch-zoom` when `drag` is on, otherwise `manipulation`.

**API: pointer, announcer, pure helpers**

```
PZ.input.pointer(el, opts) -> { destroy() }
  opts: cellAt(x, y) -> {r, c} | null     (client coordinates; or give rows/cols for a uniform grid)
        four = false                       gap-fill with 4-connected lines
        onDown(cell, ev) -> false|void     false ignores this pointer
        onTap(cell, ev), onLongPress(cell, ev), onDragStart(cell, ev), onDrag(cell, ev) /* per new cell */,
        onDragEnd(cells, ev), onCancel()
        longPressMs = 450, slopPx = 8, touchAction = 'pinch-zoom', rightClick = true
  longPressMs 0 turns long-press off; touchAction null leaves el.style alone. Without cellAt, rows and cols must be
  integers (else TypeError).
  A right-click calls onLongPress(cell, ev) with ev.type 'contextmenu'. Callbacks that throw are logged, not rethrown.

PZ.input.announce(text, priority = 'polite') -> void    uses the [data-pz-live] regions (creates them if missing);
                                                         a repeat gets a trailing NBSP; a polite message clears after 5 s;
                                                         priority other than 'polite'|'assertive' throws RangeError
PZ.input.echo(text) -> void                             announce(text) only if nothing was announced in this task
                                                         (0.2.1: Undo/Redo use it, so the game's line from the same tick
                                                         stays). mirror() went in 0.2.1: games show their own status line.

PZ.input.keyIntent(ev: {key, ctrlKey, metaKey, shiftKey, altKey}, { values, keys }) ->
    { type: 'move', to: 'up'|'down'|'left'|'right'|'home'|'end'|'first'|'last', paint: bool }
  | { type: 'act', name: 'primary'|'secondary'|'value'|'clear', value } | { type: 'command', name: 'undo'|'redo' }
  | { type: 'read', what: 'row'|'col'|'region'|'status'|'next'|'prev'|'help' } | null
PZ.input.moveCursor({r, c}, to, { rows, cols }) -> { r, c, edge: bool }     an unknown `to` (such as 'pageDown') is a RangeError
PZ.input.coordText(r, c, text?) -> 'row 3, column 2'          text: a TEXT-shaped object for other words; anything else is ignored
PZ.input.cellLabel(view, r, c, { coords = 'after', text }?) -> string
PZ.input.lineSummary(views, { name, text }?) -> 'Row 3: 5, blank, 7, blank, 2. 2 blanks.'
PZ.input.cellsOnLine(r0, c0, r1, c1, four = false) -> [{r, c}]    Bresenham; 4-connected inserts the corner cell
PZ.input.extendPath(path, cell, { four = true, backtrack = true }?) -> new path    moving onto the previous cell pops
PZ.input.helpText({ values, keys, drag, tap, commands }) -> string[]              lines for the help dialog
PZ.input.TEXT, PZ.input.DEFAULT_KEYS
```

**Injected CSS** (`@layer pz`):
- `.pz-sr` (visually hidden)
- `.pz-grid`: CSS grid of `repeat(var(--pz-cols), 1fr)` with `aspect-ratio: var(--pz-cols) / var(--pz-rows)`
- cell states, as in §2.12. `is-bad` is not colour alone: dashed border, underline and a corner mark (top-right since 0.2.1). `is-marked` falls back to `CanvasText`.
- the focus ring (`:focus-visible`, solid) and the cursor (`is-current`, solid since 0.2.1, shown only while the grid has focus; in forced colours `Highlight`, again only with focus, never at rest)
- sizing tokens from §2.7: `--pz-cell-size` (set by layout), `--pz-gap`, `--pz-cell-max`; every `var(--pz-*)` has a system-colour fallback. Core only reads `--pz-gap` and `--pz-cell-max`, never sets them, so a game can set them on `:root`, the host or the board
- overlay mode: transparent cells and gap 0 (whatever `--pz-gap` says), so cell (r, c) is at (c × cell, r × cell) on the canvas; the outline stays visible. The canvas also follows `devicePixelRatio` changes that leave the board's CSS size alone (browser zoom, a move to another screen), through a `(resolution: Ndppx)` media query
- `direction: ltr` on the board, so columns run left to right on a `dir="rtl"` page too (hit-testing and "column 1" rely on it); `-webkit-tap-highlight-color: transparent`, so mobile browsers don't flash the whole board on each tap
- `forced-colors` and `prefers-reduced-motion` rules

**Events.** The callbacks above.

**Degrades.**
- No `getCoalescedEvents`: Bresenham gap-fill only.
- No `ResizeObserver`: sizes are measured on `resize` events.
- No `elementFromPoint` needed (maths hit-testing).
- No pointer events at all: click and keyboard only.

**0.2.0-pre (craft-engineering, accessibility a and b).**
- `press(root, {selector = 'button,[role=button],[data-pz-press]'})` -> `{clear, destroy}` sets `.is-down` on the matching element under a primary pointer press (until pointerup, cancel, lost capture or leave) or a held Space or Enter (until keyup), and clears it when focus leaves. One capture-phase listener set per root. The board calls it for its cells, and the shell for `.pz-btn` and `[data-pz-press]` on the document. `:active` alone never fired under emulated touch. Core adds no look of its own (style integration).
- Forced colours: §2.7. The board rules are `!important` inside `@layer pz` and beat any game CSS.

**Cut first if over budget:** `coordStyle: 'a1'`, `scan`-style `nextEmpty` readout, `PageUp`/`PageDown`. **0.2.0-pre:** `coordStyle: 'a1'` (with `colName`) and PageUp/PageDown (with `pageRows`) are removed (option C, §4: nothing outside core used them). `setOption('coordStyle', …)` is now a RangeError ("unknown option"), and `grid({coordStyle, pageRows})` ignores them. The `nextEmpty` readout stays (help text and tests use it).

**Measured size (2026-12-10, after the review fixes):** 38.7 KB unminified, against the 14 KB budget and the 16.1 KB hard limit in §4. Rough split: header comment 2.8 KB; setup and `TEXT` 2.4; `keyIntent` and `moveCursor` 2.9; labels and `lineSummary` 1.8; `cellsOnLine` and `extendPath` 1.4; `helpText` 1.1; announcer 1.3; CSS 3.4; `pointer()` 4.9; `grid()` 17.2. The review added about 3.5 KB (stale-press and right-click-mid-drag handling, the DPR watch, held-key and path-refusal rules, batched refresh, cancel on `destroy()`). The three cuts above save about 1.5 KB. Reaching 16 KB would also mean dropping overlay mode, path drag, Shift+Arrow painting and the readout keys, each of which a test covers. That is a budget decision, not an implementation one, so the module ships whole for now.

---

### 3.6 `PZ.feel` (17.1 KiB inline, v0.4.1). Motion, the light events, the solve, the idle demo, haptics, timer

**Purpose.** Make actions feel responsive within the sandbox's audio rules and the reduced-motion pref. Run the standard win sequence and keep a fair play timer.

**Sources.**
- game-feel-and-ux.sfx.js:
  - `createSfx`: unlock on `pointerup`, `keydown` and `click`; 35 ms same-sound gap; 12 voices; ±12 cent variation; maxGain 0.9
  - `RECIPES` (tick, pick, place with pentatonic step, remove, undo, redo, error, hint, chime, win, stuck), `MELODIC`
  - `FLOOR` 1e-4 (never ramp to 0), `buildMaster` (compressor), `renderInto`
- game-feel-and-ux.ux.js:
  - `EASE`, `MOTION`, `motion(kind, reduced)`, `shakeKeyframes`
  - `rippleDelays(w, h, ox, oy, {metric, stepMs = 45, maxTotalMs, reduced})`
  - `createPlayTimer` (start, pause, resume, complete, elapsed, toJSON, restore), `formatTime`
- game-feel-and-ux.md §1–6, §11–16: motion tokens (press 80, select 100, place 140 back-ease, error 300, lineDone 350, winCascadeMax 900, winPanelDelay 700); the win sequence; no celebration after Solve or Reveal.
- html5-puzzle-engineering.dom.js: `createSound`, `flipPrepare`.
- html5-puzzle-engineering.code.js: `createClock`, `createAnimator`.
- visual-art-direction.kit.js: `pm` (Park–Miller LCG), `SPRINGS`.
- libraries-and-cdn.md: a canvas burst in 40–60 lines; no confetti library.
- probe-runtime.md: audio resume needs a click; `vibrate` returns `true` even when blocked.

**API (core 0.2.0, feel 0.4.0).** Sound is the optional `pz-sound` block (§3.9); `flip`, `pulse`, `motion`, `ripple`, `burst` and `celebrate` (the confetti) are gone: the house style celebrates with light.

```
PZ.feel.init({ prefs, sounds }?) -> void       connects prefs (motion, haptics); with pz-sound on the page, PZ.sound.init({prefs, sounds})
PZ.feel.play(name, opts?) -> bool              PZ.sound.play(name, opts) when the block is there; false (silent) without it
PZ.feel.haptic(pattern = 10) -> bool           only when prefs.haptics and navigator.vibrate exist; try/catch; the result is not proof
PZ.feel.MOTION = { press: 80, select: 100, place: 140, error: 300, line: 350, rippleStep: 45, rippleMax: 560, winSettle: 120, winHold: 300, winPanel: 760, cardMax: 1200 }
PZ.feel.EASE   = { out: 'cubic-bezier(.16,1,.3,1)', back: 'cubic-bezier(.34,1.56,.64,1)', inOut: 'cubic-bezier(.65,0,.35,1)' }
PZ.feel.reduced() -> bool                      prefs.motion 'reduce'/'full' wins; 'auto' follows PZ.theme.reducedMotion(), else matchMedia
PZ.feel.pop(el) -> Animation|null              place: scale 1 -> 1.08 -> 1, back ease
PZ.feel.shake(el, { px = 6, ms = 300 }?) -> Animation|null    reduced: a colour flash (class is-flash) for ms instead
PZ.feel.rippleDelays(rows, cols, from: {r, c}, { stepMs = 45, maxTotalMs = 560 }?) -> number[][]   pure; Chebyshev rings
```

**The light events (C2 §3).** Light is the material: it ignites, sweeps, develops, douses and draws stars. Each event sets its **end state at once** (a class: `is-on`, or `is-out` for `douse`), then animates opacity and transform into it with `fill: 'backwards'`. So skipping is `finish()`, a finished event leaves zero running animations, reduced motion shows the end state with no motion, and nothing ever animates `filter`. Each returns the ms until it ends.

```
light.ignite(els, { step = 55, max = 560, dur = 460, from = 'scale(.55)', cls = 'is-on', delay = 0 }?) -> ms
    els lit one after another (the step shrinks so the run ends within max); a cell of the .pz-fx layer glows ($glow ring)
light.expose(els, o?) -> ms                    a print developing: fade only (from 'none', dur 380, step 70)
light.douse(els, { step = 120, dur = 420, delay = 0 }?) -> ms      artificial light going out (class is-out)
light.sweep(layer, { dur = 620, delay = 0, cls = '' }?) -> ms      one band of light crosses the layer
light.stars(layer, points: [x, y, r][], links: [i, j][] = [], { step = 26, max = 420 }?) -> ms
    four-point stars in an SVG on a 0..100 box, then the lines between them (a constellation)
PZ.feel.fx(grid, rows, cols) -> { layer, cells, clear() }
    the light layer over a board: div.pz-fx (aria-hidden, pointer-events none, z-index 4) with one <i> per cell in the
    board's own grid; a new layer replaces the old; forced colours hide it
PZ.feel.still(compose(light)) -> any           runs compose with every event at its end state and no motion (a restored solve)
PZ.feel.solve(compose(light), { cardAt = 760, hold = 300, breath = 120 }?) -> Promise<skipped>
    a light moment: a held breath (120 ms) of stillness, then compose(light); resolves at cardAt (clamped to 120–1200 ms; 800 before 0.2.1).
    Any tap or key finishes every event at once, resolves true and is swallowed (it never lands on Undo or the board);
    a tap's own click is swallowed for 800 ms after it, a key's never (0.2.1: Enter on the card's button is not eaten).
    Reduced motion: compose runs still, the board holds for `hold` ms, then it resolves.
PZ.feel.win({ cellEl, rows, cols, from, cardMs = 760, compose }?) -> Promise<skipped>
    the standard solve: the 'solve' sound and a buzz after the breath, then compose(light), or by default the board's
    cells ignite in rings from `from` (the last move); open shell.win() when it resolves (by about 800 ms).
PZ.feel.demo(play(light) -> cleanup?, { after = 4500, again = 15000, times = 2, hold = 50 }?) -> { stop(), shown }
    the idle demo (C18): play after `after` ms with no input, again `again` ms later, at most `times` times; the lit
    picture stays `hold` ms after its last animation, then cleanup() runs (0.2.1; Lantern uses hold: 1200). Any
    pointerdown, keydown, wheel or touchstart cancels it within the same frame (its animations are cancelled and
    cleanup() runs) and it never comes back; it never runs under reduced motion or on a hidden page.
```

**Choosing a light moment** is the game's job (the skill's `reference/design-language.md`): the template's solve sweeps the board and then exposes the shaded tiles, top row first; a word game ignites the solved word; a star map draws its constellation. **Light never leaks correctness:** an event runs after a solve, on a demo, or on the player's own action, never to say whether a move is right.

Games must not call `win` after Solve or Reveal. In that case they call `shell.win({ revealed: true })`, which shows a plain summary.

```
PZ.feel.timer({ now = () => performance.now(), idleMs = 60000 }?) -> Timer
  start(), pause(), resume(), input() (activity; starts or resumes any pause), complete() -> ms, elapsed() -> ms,
  running, completed, toJSON() -> { ms, completed }, restore(json | null), dispose()
  pauses on visibilitychange to hidden (and resumes on visible if it was running) and after idleMs without input(),
  so time away isn't counted: time more than idleMs after the last input is never counted (worked out lazily, no
  timers). start(), resume() and input() while the page is hidden (a background tab, a save adopted there) count
  nothing and start the timer when the page becomes visible; pause(), complete() and restore() cancel that.
  complete() freezes the time for good; restore() leaves it paused until start() or input(); bad JSON gives 0.
  dispose() pauses it and removes its visibilitychange listener: call it on a timer you replace. One timer per page,
  reset with restore(null) for a new puzzle (as in §2.4), needs no dispose.
PZ.feel.formatTime(ms, { long = false }?) -> '4:07' | '1:02:05' | '4 minutes 7 seconds'     long form is for screen readers;
  zero units are left out ('1 hour 5 seconds', '0 seconds'); negative or non-finite ms count as 0
```

**Degrades.**
- No `AudioContext`: `state()` returns `'unavailable'` and `play` returns `false`.
- No WAAPI: the animation helpers return `null`.
- No `vibrate`: `haptic` returns `false`.
- Reduced motion: as above.

**0.3.0-pre (craft-engineering, accessibility c and d).**
- `win({cardMs = 700})` resolves `Promise<skipped>`. The result card opens at `cardMs`, clamped to 150–900 ms. Any tap or key during the sequence skips to the end at once: the ripple finishes, the confetti goes, and the promise resolves with `true`. The skipping press is swallowed, so it never lands on Undo or the board. Under reduced motion the solved board holds still for `MOTION.winHold` (300 ms), then the card opens.
- `idle({after = 3000, onChange})` -> `{idle, poke, off}` sets `html[data-pz-idle]` after `after` ms without input, or while the page is hidden. CSS animations on `.pz-ambient` and `[data-pz-ambient]` pause then. `loop(step)` -> `{stop}` runs `step(dt)` on requestAnimationFrame only while the page is awake: zero rAF while idle (check 46).
- No motion animates `filter` (`pulse` uses opacity and transform).

**Core 0.2.0:** `flip` is removed (the skill's engines.md E4 now points at the light events and `pop`), and the confetti, ripple and `pulse` went with the house style; the sound recipes are in `pz-sound`.

**Cut first if over budget (0.2.0-pre note):** `flip`, the `euclid` metric, `edge` and `hint` recipes. (`edge` is what `PZ.input` plays when `edge` is `'sound'`, so cutting it also means changing input's default cue.) **0.2.0-pre:** the `euclid` metric is removed (option C, §4). `flip` stays: the skill's `reference/engines.md` recommends `feel.flip/pop` for piece and card games. `edge` and `hint` are in use (input's default cue; the demo).

**Review (v0.2.0, 2026-12-10).** An adversarial review found and fixed these, each with a test that failed first (`feel.test.js › review: …`, `feel.browser.js › review: …`):
- a timer started (or given `input()`) while the page was hidden counted up to `idleMs` of hidden time, e.g. a game booted in a background tab; it now waits for the page to become visible;
- `restore()` or `pause()` while hidden was undone by the next visibilitychange, which restarted the timer;
- every `timer()` added a visibilitychange listener that was never removed; `dispose()` removes it;
- `timer({ now: Date.now() })` or a string `idleMs` failed late or silently (a string concatenates); both are checked when the timer is made;
- `init({ sounds })` after `init({ prefs })` dropped the prefs, so a muted player heard sounds and the motion and haptics prefs were ignored;
- `play('toString')` (any `Object.prototype` name) did not throw the RangeError for an unknown sound;
- an unknown `prefs.motion` value forced full motion, ignoring `prefers-reduced-motion`, while theme treated it as `auto`;
- `flip()` skipped any element with an infinite animation, because `finish()` throws on those;
- under reduced motion, a second `shake()` of the same cell lost its flash early to the first one's timer;
- `burst(Infinity)` and counts of 2^31 or more gave 0 particles (`count | 0` wraps);
- the first mouse drag stroke (and a first right-click mark) was silent: audio unlocked only on `pointerup`. Mouse `pointerdown` is a user activation and now unlocks too.

**Measured size (review, 2026-12-10):** `feel.js` v0.2.0 is 22,945 bytes raw (18.4 KB without comments, 8.7 KB gzipped), over the 6 KB budget and the 6.9 KB hard limit, like the other modules. By part: header 1.2, sound (context, unlock, recipes, the kit) 8.4, motion helpers 3.5, ripple, confetti and win 5.4, timer and `formatTime` 2.9 KB. The review fixes added about 1.4 KB. The cuts above save about 1.1 KB (`flip` alone 0.85). Reaching 6.9 KB would also mean dropping the recipe kit (`sound.define`, `a.tone`, `a.noise`), confetti or the timer's visibility handling; that is a budget decision, not done here.

---

### 3.7 `PZ.shell` (40.1 KiB inline, v0.3.1). The house frame: band, board, meter, tools, dialogs, Contents, result card

**Purpose.** The frame around the board, so every game has the same responsive, accessible chrome: title, toolbar, stage, controls, status and save lines, settings, help, toasts and the win panel. It also owns copy and share text.

**Sources.**
- game-feel-and-ux.md:
  - settings table: sound 70 %, reduced motion Auto/Reduce/Full, colours Standard/High contrast, show timer, error checking, haptics off; theme is not a setting; reset sits behind a dialog
  - toast, win panel, the `copyResult` fallback, the pattern library
- game-feel-and-ux.ux.js: `shareText(o) -> {text, alt}` (throws on unknown tokens), `GLYPH` sets (color, contrast), `formatTime`.
- html5-puzzle-engineering.dom.js: `ask(message, {ok, cancel})` on `<dialog>`.
- html5-puzzle-engineering.md: responsive CSS (body grid `auto minmax(0,1fr) auto`, `.stage{container-type:size}`, `.board{width:min(100cqi,100cqb)}`).
- visual-art-direction.md: layout and SERIES chrome rules.
- accessibility.md: dialog focus rules, targets, live regions.
- capabilities-and-rules.md: no `alert`/`confirm`; no in-page theme switch; `clipboard-write` in the iframe allow list.
- probe-runtime.md: clipboard only from a click; `window.open` returns `null`; `confirm` shows a toast.
- libraries-and-cdn.md: inline SVG icons, no icon font, no emoji icons.
- puzzle-design-theory.md: an explicit win state, undo and restart always available, hint as where-to-look plus check-my-work.

**API**

```
PZ.shell.init(opts) -> Shell
```

**Core 0.2.0: shell 0.3.0, the C2 frame (where it differs from the v0.1 tables below, this block wins).**
- **The band and the first frame (graft 1).** A full-bleed band (`$band`, text `$on-band`) holds the mark (`@puzzle`), the Contents button (`data-pz-action="menu"`, first tab stop), the kicker (`subtitle`: "Daily No. 344", "Plate I of III · Sailboat"), the title (`h1`, the display face, uppercase) and the `hook` (one serif line, 12 words at most). The board overlaps the band's foot by `--pz-lap` (52 px). The first frame is quiet: title, hook, board. The meter appears with `setMeter` (the template calls it after the first move); the status line is empty until the game sets it. `els.lede` sits under the board for inline story cards; `art` puts a world's motif behind the band (`.pz-art`, decorative).
- **Options added:** `hook`; `menu` (Contents items `{label, note, run, off}`, a string heading, or a function returning them; default How to play + Settings); `colophon` (credits under the Contents); `help.example` (a Node or a function returning one: the worked-example tile, graft 4) and `help.caption`; `art`. Toolbar actions add `'mark'` (C6): a toggle with `aria-pressed` that calls `on.mark(down)`; the game sets its tap to the secondary action while it is down.
- **Members added:** `setHook(text)`, `setMeter(p 0–1, text, spoken)` (fills the meter bar and warms the board toward the glow through `--pz-p`; `spoken` goes to the status line), `menu(items?)`.
- **Layout.** One column (band, stage, lede, meter, caption, tools, controls, side, footer) up to 1179 px; from **1180 px** a side column on each side of the stage (C2 §12). 0.2.1: the columns, the sheet-or-panel card and `fit()` all switch on `@media (min-width:1180px)` (the viewport), so they never disagree; the meter, caption, toolbar and controls sit in `.pz-play` (`role=region`, `display:contents`, named by `text.shell.panel`, "Progress and tools"), the footer outside it, and `.pz-side` is `role=complementary`. The stage is `container-type: inline-size`; the board's cell size comes from `--pz-fit` (the height the frame leaves it). **Density (C8):** `data-pz-density` on the root is `full`, `compact` (frame under 760 px tall) or `min` (under 640 px), chosen on every resize; compact and min shrink the band and the title, and min hides the kicker and the hook. No horizontal scroll at 320 px.
- **Keycap travel (graft 3).** Buttons get `.is-down` from pointer and key events (`PZ.input.press`): 2 px of travel, then the spring brings them back. The focus ring is `$focus` on the page and `$on-band` in the band, visible in light mode too.
- **Dialogs.** One 150 ms entry (opacity and an 8 px rise, the `pz-in` keyframes, defined once); a dialog that closes fades as a still copy while the next fades in (a 120 ms crossfade, graft 5); reduced motion holds still. **Focus without user activation:** a dialog opened before the player's first action moves no focus and adds a `__qa` warning ("opened before any player action. Fix: show it inline, or after a tap"); the house rule is that modals open only after a player action, and the opening story beat is inline. Without `showModal` the dialog is shown (not modal).
- **The Contents** (`menu()`, graft 2): a table of contents with dotted leaders and right-hand notes (page numbers: "344", "I", "II"), headings, the story's "Story so far" item, Settings, then the colophon.
- **The result card** (`win`, C2 §9). `win({title, kicker, line, body, stats, share, curve, link, code, next, revealed})`: a kicker, the title, the story's `line` (serif), the light curve (an SVG of `curve`, or of `share.curve`), figures that count up from zero in 420 ms (graft 6; times as m:ss; still under reduced motion), Copy result, Next first. On phones (under 1180 px) it is a bottom sheet with no veil, at most `min(46svh, 330px)` tall. 0.2.1: when the room under the stage is 150 px or more the sheet takes just that room and nothing scrolls (the band's top line stays); otherwise it takes the room the board leaves and the band scrolls away only as far as the stage needs, never past the stage's top, so it never covers the board; on wide frames it is a side panel beside the board. It appears when the game calls it: after `PZ.feel.win` resolves, by about 800 ms; a tap skips the light moment to it.
- **Toasts** live in the caption line (`[data-pz-part=toast]`, shown in place of the status for `ms`, then the status comes back), announced politely, never focused.
- **Settings.** Sound is off by default (C20) and its row shows only with `pz-sound`; there is no volume row (0.2.1: `'volume'` throws "unknown settings row"; 0.2.0 dropped it silently). Story shows only with `pz-story`, Transfer only with `pz-codes` (`PZ.codes.exportCode`/`importCode` build the codes).
- **Share.** `shareText({title, number, time, moves, hints, curve, link, template})` -> `{text, alt, curve}`: the shape of the solve, never its cells. `grid`, `shareGrid` and `shareLeaks` are gone (0.2.1: a `grid` is ignored, it was a TypeError in 0.2.0; check-page still FAILs #66 on one).
- **Designed-card discipline (graft 8):** the start position is a poster. At 1200 × 630, its 1:1 centre crop (630 × 630) holds the whole title, the hook and the whole board, and no text is cut at a crop edge: measured on the template and the story demo, light and dark (title 74 px and 17 px from the crop's sides, board 125 px from the sides and 49 px and 26 px from the bottom; `core/demo/shots/26-27`). A long title is the risk: check a new one with the crop.

| option | default | meaning |
|---|---|---|
| `root` | `'#pz-app'` | Element or selector |
| `title`, `subtitle` | required, — | |
| `prefs` | — | settings rows read and write it |
| `toolbar` | `['undo','redo','restart','settings','help']` | from `undo` `redo` `hint` `check` `restart` `new` `mark` `settings` `help`, or `{ action, label, icon, run }` for custom buttons (`icon`: an `ICONS` name or 24×24 path data; no icon gives a text button). An unknown name is a RangeError; `hint`, `check` and `new` without their `on` handler are a TypeError. `undo`, `redo` and `restart` without a handler call the bound history. A handler that returns a non-empty string has it announced and shown in the status line. |
| `settings` | `['sound','motion','colors','timer']` | `haptics` is added automatically when `navigator.vibrate` exists, `prefs` has `haptics` and no row (string or custom) is already named `haptics`: after `timer`, else before `transfer`/`reset`, else last. Opt-in (core 0.2.0: `'volume'` is ignored): `'checking'`, `'coords'`, `'edge'`, `'transfer'` (needs `on.exportCode` and `on.importCode`), `'reset'` (needs `on.reset`). Custom rows: `{ name, label, options: [{ value, label }], help }` bound to a game pref: radios with `options`, a switch without. Unknown row names are a RangeError; a row for a pref that `prefs` doesn't know throws its TypeError at `init`. Without `prefs` only `transfer` and `reset` show. |
| `help` | — | `{ title, body: string\|string[]\|Node, controls = true }`. `controls` appends `PZ.input.helpText(...)`: `true` uses its defaults, an object is passed to it as the board's options (`{ values, keys, drag, tap, commands }`), `false` leaves it out. Anything but such an object (a string, an array, a Node) is a TypeError at `init`. |
| `on` | `{}` | handlers: `undo`, `redo`, `hint`, `check`, `restart`, `new`, `reset`, `exportCode() -> string`, `importCode(code) -> bool\|string` (`true` loaded; a string is the message shown; `false` shows "That code didn't work…"). A handler that throws or rejects is reported (`console.error`, `__qa.errors`), never thrown. |
| `store` | — | shows `store.text()` in the save line and updates it on `'status'` |
| `timer` | — | shows the elapsed time in the header when `prefs.timer` (`role="timer"`; read aloud by the status key, never live) |
| `text` | — | overrides `PZ.shell.TEXT` |

**Layout inside `root`.** Mobile-first single column. From 900 px container width there are two columns: board, and a side panel with controls and status. It uses container queries, and has no horizontal scroll at 360 px.

- `init` replaces `root`'s children with the shell and adds the class `pz-root` (the `pz` container). `destroy` removes both. A second `init` on a root that already holds a shell destroys that shell first (its timer, `?` key listener and prefs, history and store subscriptions), so calling `init` again never leaks.
- The stage is `container-type: size` with `min-height: 18rem`; a `[data-pz-board]` child gets `width: min(100%, cols × --pz-cell-max, 100cqb × cols / rows)`, so a board fits both axes. On a short frame the page scrolls vertically instead of shrinking the board.
- Shell CSS also sets `html, body { height: 100% }`, the body's margin, background, colour and font, and, at zero specificity (`:where(:root)`, so PZ.theme's blocks win), `color-scheme: light dark`; 0.2.1 dropped the `data-theme` rules, which fought PZ.theme's own, else `light dark`. It carries its own `.pz-sr` rule as well.

```html
<div class="pz-shell">
  <header data-pz-part="header"><h1 data-pz-part="title">…</h1><p>subtitle</p><span data-pz-part="timer" role="timer">…</span></header>
  <div class="pz-play" role="region" aria-label="Progress and tools"><!-- 0.2.1: meter, caption, toolbar, controls -->
    <div data-pz-part="toolbar" role="group" aria-label="Game controls"><button type="button" data-pz-action="undo" aria-label="Undo">svg</button>…</div></div>
  <main data-pz-part="stage" class="pz-stage"><!-- the game's board --></main>
  <div data-pz-part="controls"><!-- game controls: number pad, piece tray --></div>
  <footer><p data-pz-part="status"></p><p data-pz-part="save"></p></footer>
</div>
```

- Toolbar buttons are plain tab stops, not an APG toolbar, at least 44×44.
- Labels are visible from 480 px container width, and icon-only below that with `aria-label` and `title`.
- A disabled action uses `aria-disabled="true"`, so focus is never dropped.

| Shell member | meaning |
|---|---|
| `els` | `{ root, header, title, timer, toolbar, stage, controls, status, save }` |
| `setTitle(title, subtitle?)` | |
| `setEnabled(action, bool)` | sets or removes `aria-disabled`; an action that is not on the toolbar is a no-op |
| `bindHistory(history) -> unsubscribe` | keeps undo, redo and restart enabled correctly (restart while `state !== initial`), and sets `__qa.moves`; replaces any previous binding; `null` unbinds. A value without `subscribe` is a TypeError, thrown before the current binding changes. |
| `bindStore(store) -> unsubscribe` | the same as the `store` option; `null` unbinds; a bad value throws before the current binding changes |
| `setStatus(text)` | visible status line, not announced |
| `announce(text, priority?)` | `PZ.input.announce` + status line. While a modal dialog is open the page behind it is inert (screen readers drop its live regions), so `announce`, toasts and copy results speak through a `role="status"` region inside the top dialog instead. |
| `toast(text, { ms = 4000, tone = 'info'\|'ok'\|'warn' }?)` | visible, announced politely, never takes focus and holds nothing to press; one at a time; stays while the pointer is over it (WCAG 2.2.1); shown inside the top open dialog when there is one. A bad `tone` is a RangeError. `action` was removed in 0.2.0-pre (option C): passing one is a TypeError ("has no action button since core 0.2 (use ask or dialog)"); a choice goes in `ask` or `dialog`. |
| `ask(text, { title, ok = 'OK', cancel = 'Cancel', danger = false }?) -> Promise<bool>` | modal `<dialog>`. Initial focus is on cancel when `danger`, otherwise on ok. Esc gives `false`. Focus returns to the opener. Without `title` the message labels the dialog; with a `title` the message describes it (`aria-describedby`), so screen readers read the question too. |
| `dialog({ title, body, actions: [{ label, value, primary, danger }], dismissible = true }) -> Promise<value\|null>` | general modal, labelled by its heading. `body`: string, string[] (paragraphs) or a Node. No `actions` gives one Close (`null`); `value` defaults to the label; initial focus is the first primary, non-danger action, else the first. `dismissible: false` refuses Escape (Chromium lets a second Escape without a new click close it; that resolves `null`). **Focus in every shell dialog:** initial focus goes to the control named here; when that control would leave the top of a long dialog out of view (help on a phone), focus goes to the heading instead (`tabindex="-1"`, APG). Shell calls `focus()` without a user-activation check: the artifact frame does not allow `focus-without-user-activation`, but Chromium honours `focus()` there anyway, and a browser that enforces the policy simply ignores the call. A check made dialogs opened more than 5 s after the last gesture start on the wrong control, and left the no-`showModal` fallback without focus at all. |
| `help() -> Promise`, `settings() -> Promise` | open those dialogs |
| `win({ title = 'Solved!', stats: [{label, value}], share, link, code, next: { label, run }, revealed = false }) -> Promise<'next'\|'close'>` | modal win panel with stats (a `<dl>`), **Copy result** (if `share`), **Next** (if `next`) and Close. Sets `__qa.state = 'solved'` (also when `revealed`). `share` is a string or `shareText()`'s `{ text, alt }`: the text is shown `aria-hidden` and `alt` is read instead. `link` is added on its own line to the copied text unless the text already has it. `code` shows as "Puzzle code: …". Focus starts on Next, else Copy result, else Close. `next.run` is called after the panel has closed, with `__qa.state` set back to `'playing'` first (the next puzzle is not solved; Close and Escape keep `'solved'`). `revealed` gives the title "Solution shown", a plain summary line and no share (and no celebration). Esc gives `'close'`. Throws `TypeError` (and opens nothing, and leaves `__qa` alone) if `stats` is not an array of objects, `next.run` is not a function, or `share` is neither a string nor an object with `text`. |
| `copy(text, { button }?) -> Promise<'clipboard'\|'manual'>` | call it from a click (`writeText` is called synchronously, inside the user activation). On failure (no `navigator`, no `clipboard`, a throw or a rejection) it shows a read-only `<textarea>` with the text selected and focused, labelled "Press Ctrl+C (or long-press) to copy": under the buttons when `button` sits in a dialog's action row, otherwise in a small dialog of its own. On success the button reads "Copied" for 2 s and "Copied" is announced. |
| `destroy()` | |

**Settings dialog.** Changes apply immediately.

| row | control |
|---|---|
| Sound | switch, off by default (C20); only with the `pz-sound` block. (The volume slider went in core 0.2.0.) |
| Motion | radio: Auto (follow device) / Reduce / Full |
| Colours | radio: Standard / High contrast (colour-blind safe) |
| Show timer | switch |
| Haptics | switch, with the note "Works on some Android phones." |
| Error checking | radio: Off / Rule conflicts / Wrong answers |
| Coordinates | radio: Before value / After value / Off |
| At the board edge | radio: Say "edge" / Play a sound / Nothing |
| Story (0.2.0-pre, row `'story'`) | radio: Full / Short / Off, pref `story`; `PZ.story` uses the lower of this and `CONFIG.story.mode`. Shown only when `PZ.story` is loaded (the page carries the `pz-story` block); otherwise the row is skipped, so one game can list it with or without a story |
| Transfer progress | only with the `pz-codes` block. **Copy save code** and **Paste save code** (`on.exportCode`/`on.importCode`; games build them with `PZ.codes.exportCode(snapshot(), { app })` and `PZ.codes.importCode`, since a store exposes neither its data nor its app id). Paste opens a dialog with a textarea; a good code closes it and toasts "Progress loaded"; a bad one shows its message under the textarea, which it describes (`aria-describedby`), and announces it. |
| Reset progress | danger button, then `ask()` (focus on Cancel), then the settings dialog closes and `on.reset` runs |

Switches are `<input type="checkbox" role="switch">` and radios are native, inside 44 px tall labels. Initial focus is the first control. Turning Haptics on calls `PZ.feel.haptic(20)` as a test buzz. A value the prefs refuse puts the control back. The dialog's prefs subscription ends when it closes.

The save line always shows `store.text()`.

**Global keys.** While no dialog is open and focus is not in a text field, `?` opens help, unless an earlier handler called `preventDefault` (the board's own `?` readout reads help aloud; a game that wants the dialog there passes `commands: { help: () => { shell.help(); return ''; } }` to `input.grid`). Native `<dialog>` handles Escape.

**Statics (pure)**

```
PZ.shell.shareText({ title, number, time, moves, hints, curve, link, template }?) -> { text, alt, curve }
    template tokens {title} {number} {time} {moves} {hints} {curve} {link}; an unknown token throws TypeError;
    default template '{title} {number} · {time} · {moves} · {hints}\n{curve}' -> 'Lattice #42 · 2:05 · 34 moves · 1 hint\n▁▂▅█';
    no {link} by default: a URL appears only in a template that names it (C7); curve: numbers (through shareCurve) or a string;
    grid: a TypeError since core 0.2.0 ("shares no grid since core 0.2; pass curve"): share the shape of the solve, never the cells;
    number -> '#42'; time in ms (the same output as feel's formatTime; shell has its own copy); moves -> '1 move' | 'n moves';
    hints -> 'n hints', left out when 0;
    an empty token drops its ' · ' separator, and a line that only had empty tokens is dropped; a line with no empty token
    is kept exactly as written;
    alt is a plain-words version for screen readers: 'Lattice #42: solved, time 2 minutes 5 seconds, 34 moves, 1 hint.';
    curve: up to 10 samples of the curve, for the result card's light curve (shell.win draws it as an SVG)
PZ.shell.shareGrid, PZ.shell.shareLeaks    REMOVED in core 0.2.0 (with shareText's grid)
PZ.shell.shareCurve(values: number[], { width = 8 }?) -> '▁▃▅█'    progress samples in time order
PZ.shell.ICONS -> ['undo','redo','restart','hint','check','new','settings','help','close','copy','next']
PZ.shell.TEXT
```

**Degrades.**
- No `<dialog>`/`showModal` (very old browsers), or `showModal` throws: core 0.2.0 shows the same `<dialog>` with `open` (not modal); its buttons work and focus moves in after a player action. (The v0.1 `aria-modal` box went with the restyle.)
- Clipboard refused: the textarea fallback.
- No container queries: the single-column layout.
- No `ResizeObserver`: no change, since layout is CSS.

**0.2.0-pre (SYNTHESIS C5, C7, C12; share safety).**
- Share the shape of the solve, never its cells. `shareText({title, number, time, moves, hints, curve})` gives `Title #12 · 3:41 · 27 moves · 1 hint` and a progress curve. The default template has no `{link}`: a URL appears only when the template names `{link}`, or when the game passes `link` to `win()` (an owner's opt-in, `CONFIG.shareUrl`).
- `shareCurve(values, {width = 8})` -> `'▁▃▅█'` draws progress samples in time order, such as satisfied clues after each move. It keeps the last sample of each slice, scales to the largest value, and clamps negatives to 0.
- `shareGrid(rows, {glyphs})` defaults to `'contrast'` (⬜🟧🟦⬛, colour-blind safe); `'color'` gives the old ⬜🟩🟨⬛.
- The guard. `shareLeaks(grid, solution)` compares the grid and the solution cell by cell, in reading order (strings, row strings or arrays; equal lengths only). It is true when guessing each cell's value from its glyph gets at most a tenth as many cells wrong as always guessing the solution's commonest value, so a one-glyph-per-value copy, or one with a few cells changed, is a leak. `shareGrid(rows, {solution})` then throws a RangeError. `shareText({grid, solution})` drops the grid, logs `PZ.shell.shareText: the grid shows the solution. Fix: share the shape of the solve (time, moves, hints, curve), not the cells` with `console.error` and adds it to `__qa.errors`. A game that passes no `solution` gets no guard, so the default share has no grid at all.
- Settings rows gain `story` (Story: Full, Short, Off) for `PZ.story` (story.md §6). Without the `pz-story` block the row is hidden.
- The toast `action` button is removed (option C, §4); a toast is text only.
- Buttons get `.is-down` through `PZ.input.press`; `destroy()` removes its listeners.

**Cut first if over budget:** the `transfer` row (it can move to a game-level dialog), the toast `action`, the two-column layout, the `volume` slider. **0.2.0-pre:** the toast `action` is removed (option C, §4). The `volume` slider stays: the demo, `assets/template.html` and an eval page list it in `settings`, and an unknown row throws. `transfer` is in use (the demo) and the two-column layout is a style decision.

**CSS fallbacks that differ from §2.7.** `ink-muted` falls back to `CanvasText`, not `GrayText`: Chromium's `GrayText` is `#808080`, 3.94:1 on a white `Canvas`, and axe failed the subtitle and timer with it (shell.browser.js, input + shell only). The focus ring falls back to `CanvasText`, as in config. `edge` keeps `GrayText` (3:1 is enough for borders).

**Measured size (review, 2026-12-10):** `shell.js` is 37.1 KB raw (37,953 bytes; 13.2 KB gzipped), over the 11 KB budget and the 12.65 KB hard limit, like the other modules. The review fixes added about 1.5 KB (the double-init guard, toast focus return and hover, the long-dialog heading focus, the extra programmer-error checks, the share-text whitespace rule) and removed the focus guard and the `formatTime` delegation. Before the review, by part: header and TEXT 4.5, icons 1.0, share text 3.0, CSS 5.7, helpers 1.4, init and toolbar 5.3, lines and toasts 2.7, dialogs, ask and help 4.4, settings and paste 3.7, win and copy 3.4 KB. The four cuts above save about 2.5 KB. Reaching 11 KB would also need the fallback dialog, the help and settings dialogs' generality and most comments gone; that is a budget decision, not done here.

**Tests (2026-12-10).** `node --test core/test/shell.test.js` (34 tests, with a small fake DOM for init, dialogs, settings, copy and failure modes) and `node core/test/shell.browser.js` (16 Chromium checks, including axe on the page and with ask, help, settings and win open, light and dark, with and without theme) pass. A run in the real artifact viewer (frame emulator; one page with all seven modules inlined; light, dark and both system schemes at 360, 720 and 1240 px; settings, copy save code, Escape, `?`, win, Copy result, Next, toast) showed no page errors, no horizontal scroll, no target under 44 px, and the clipboard write from a click succeeded.

**Review (2026-12-10).** An adversarial review added 13 node tests and 3 Chromium checks (47 and 19 in all; each failed against the code before its fix) and serves the browser fixture with `Permissions-Policy: focus-without-user-activation=()`, as the artifact frame has. Fixed:
- a user-activation guard around `focus()` skipped every focus move made more than 5 s after the last gesture (an Escape after reading help, a win panel opened late): native dialogs started on the first button instead of the documented one, and the no-`showModal` fallback got no focus at all; in the real viewer the old code put a late win panel's focus on Close, not Next;
- help on a 360×640 phone opened scrolled to the bottom (focus on Close), with the title and rules out of view;
- `init` twice on one root leaked the first shell's timer interval, `?` listener and subscriptions (in node the interval kept the process alive);
- `ask` with a title did not expose its question to screen readers;
- a focused toast button dropped focus to `<body>` when it went; a toast with an action vanished under the pointer;
- `bindHistory({})` and `bindStore({})` unbound the current binding before throwing; `help: 'text'`, `win({ share: {} })` and `win({ stats: [null] })` failed silently or late;
- after Next, `__qa.state` stayed `'solved'` for the new puzzle;
- `shareText` trimmed spaces out of grid lines; a custom `haptics` row was doubled, and the automatic one landed after the Reset button; a `text.rows` string override showed only its first letter; the paste error was not tied to its textarea.

A run in the real viewer after the fixes (ports 5861/5862; owner and anon; light, dark and unset at 360, 720 and 1240 px; 18 runs plus a step script) gave zero page errors, no horizontal scroll and no target under 44 px. It confirmed that the frame's feature policy does not allow `focus-without-user-activation` (only `clipboard-write` of the focus and clipboard features), that a win panel opened 6 s after the last gesture starts on Next, that Escape 6 s after opening help returns focus to the Help button, and that Copy save code reaches the clipboard. The node test's fake elements now print compactly, because one failing `assert.equal` on two elements inspected the whole fake DOM and ran out of memory.


### 3.8 `PZ.story` (the optional `pz-story` block, 23.9 KiB in 0.2.1; warn 20, fail 24). Story beats, the story look, journal, sealed endings

**The block.** `PZ.story` is not in the core block. It ships as its own block, `core/dist/pz-story.inline.js` (`dist/pz-story.js` with full comments, `dist/pz-story.inline.html` ready to paste), with the banner `/*! == STORY pz-story <version> [inline ]sha256:<16 hex> == …` and the end mark `/* == END STORY == */`; the hash covers the body, as for the core. Only pages whose CONFIG has a story carry it, as `<script id="pz-story">` right after `<script id="pz-core">` (§2.3). Its bytes count in the page's game part, with a line of their own in check 58: warn above 20 KiB, fail above 24 KiB (§4). It keeps the full validator (`check`, warnings included): in-page warnings protect owners who remix story text, and a story page can afford them. Without the block the core runs as before: `PZ.story` is undefined, `PZ.config.check` leaves `CONFIG.story` alone (no `story` result, no warning, no error), and the shell hides its Story row. The missing block is caught where the page is assembled: check-page.mjs FAILs it (#52) and build-page.mjs adds the block when CONFIG has a story. `core/demo/story.html` is the demo with a story: the same core, engine and game as `index.html`, plus `CONFIG.story` and the block.

**Core 0.2.1.** Short mode opens the sealed ending with the solve's key: `fire('solved', …, {unlock})` returns the `short-end` beat carrying the ending's `sign`, and the ending goes into Story so far in short and off mode too. `journal()` items carry `sign`; any beat may have a `sign` (an object the game reads), plain-text endings included. The Story so far count matches the journal (a solved and a revealed ending count once). `chapter(text, words)` takes the text (a one-letter first word is read once, not as "Atap"). `after.max` must be 1–90. An ending is said; the status line keeps the game's own line.

**Core 0.2.0: the story look (C2 §10).** The block now draws the story in the house's editorial voice (the serif `--pz-font-voice`), and it is 23.2 KiB (23,782 B): over its 20 KiB warning line, under the 24 KiB fail line.
- **Cards are inline, never modal.** A card is a `section.pz-card` in the shell's `els.lede`, under the board (never over the grid), labelled by the cast member (`aria-label`, an `h2` with the name) or "Story", with an optional kicker (`run({kicker(beat)})`, e.g. "Plate I of III"), the text in serif paragraphs, and Skip story and Continue. It is drawn at once (`fire` resolves when it is shown, not when it is read), one card at a time (a new card replaces the one on show, which is already in the journal), and it takes no focus. So the opening beat sits in the first frame, inline, and no dialog opens before the player acts. Continue removes it and gives focus back to the board if the card had it; Skip story also lowers the Story setting to short and toasts "Story cards are off. They stay in Story so far; Settings turns them back on."
- **The ending is the result card's own text (C2's chapter end).** `run()` does not draw an ending: it announces it (polite region and status line), takes away a card still on show, and `fire('solved')` resolves with it. The game passes `PZ.story.chapter(beat.text)` as `shell.win`'s `body`, with no `line`: kicker, title, the chapter in the serif with a **drop cap** (`.pz-chap`, the first letter 3.2em, floated), the light curve, then the figures. So on a phone the ending is in the bottom sheet beside the board, never hidden under it (the 0.2.0 tour found the earlier inline chapter card under the sheet). A `run({show})` game draws endings itself, as before.
  ```js
  const chapter = (beats) => { const t = beats.filter((b) => b.kind === 'ending').map((b) => b.text).join('\n\n'); return t ? PZ.story.chapter(t) : undefined; };
  PZ.feel.win({ …, compose }).then(() => tell('solved')).then(chapter)
    .then((end) => shell.win({ …, line: end ? '' : T.winLine, body: end }));
  ```
- **"Story so far"** is the journal, a dialog opened from the Contents: `run()` returns `journalItem()` -> `{label: 'Story so far', note: 'n of m' (cards seen of this puzzle's cards), run}` for `shell.init({menu})`, and `showJournal()` opens it (kicker and text of every card seen, in order).
- **Look helpers** for games: `prose(text)` -> `<div>` of `<p>` with `~~struck~~` handled; `chapter(text, words)` -> `div.pz-chap` (0.2.1: a one-letter first word is an `aria-hidden` cap plus the letter in `.pz-sr`, so Chrome does not read "Atap"; `textContent` holds the letter twice); `logbook(lines, {fresh})` -> `ol.pz-log`, a ruled logbook with lower-roman numerals in mono and the fresh line highlighted in `$mark`; `roman(n)`; `style(doc)` injects the CSS once (`@layer pz`).
- Short mode and inline notes are unchanged: an inline note goes to `shell.announce` (status line and polite region).

**Purpose.** Optional story around a puzzle (narrative-puzzles §4–§5, story.md): a hook, cards at the start and between units, short inline notes during play, an ending, a journal of what was read. The puzzle never reads the story. A story fault turns the story off and never blocks play.

**Sources.** research/craft/narrative-puzzles.md §4.2, §4.8, §5; `.claude/skills/puzzle-artifact/reference/story.md`; the Marrowby Lost Property validator and seal, **ported, not imported** (core never depends on a game; `story.test.js` checks that no game name appears in the code).

**CONFIG shape** (the `story` key in REMIX F3, §3.1):

```js
story: { mode: "full",                       // "full" | "short" | "off"; the viewer's Story setting can only lower it
  cast: [{ id: "marsh", name: "O. Marsh" }], setting: "…",
  serial: { id: "marrowby", start: "2027-01-27", every: 7 },   // optional; seen beats are kept under serial.id
  after: { prompt: "…", keep: "device" } },  // optional
puzzles: [{ id: "night-1", hook: "…", short: "…", recap: "…", next: "…",
  beats: [{ id: "open", on: "start", who: "marsh", text: "…" },
          { id: "half", on: "progress", key: "0.5", text: "…" },
          { id: "dawn", on: "solved", sealed: "v1:salt:iv:text" }] }]
```

**Triggers** (`TRIGGERS`): `start`, `unit` and `node` show a card; `progress` (key "0.25", "0.5" or "0.75"), `mistake`, `hint`, `idle` and `return` show an inline note; `solved` and `revealed` show the ending. `unit` and `node` beats need a key; `return` plays at most once per local day. **Caps** (`CAPS`, [words, characters]): hook 12/70, intro 40/240, card 60/320, inline –/90, ending 80/640 in at most 2 cards of 60 words, recap 25/160, log –/92, alt –/120, and at most 450 story words per puzzle.

**API**
- `check(cfg, {content, triggers, keys(item, on), labels(item), reveals(item, key)})` -> `{errors, warnings, mode}`.
  - `content` is the content key (found from episodes, puzzles or levels when not given). `triggers` are the ones this engine fires. `keys` lists the valid keys of a unit or node beat. `labels` and `reveals` drive the spoiler warnings.
  - Messages use the core style, word for word as story.md §5: `CONFIG.puzzles[0].beats[2].on is "finish", which this game never fires. Fix: use one of start, unit, …. Did you mean "solved"?`
  - Errors cover: shape; ids (`^[a-z0-9-]{1,30}$`, unique); the cast (ids, repeated names); serial (id, a real date, every 1–60); `after`; triggers and keys; `who` in the cast; text xor sealed; caps; links; unclosed `~~`; the ending's cards; story words per puzzle; the sealed format and length.
  - Warnings cover: unknown keys (with did-you-mean); a missing hook, a missing short line in short mode, a missing solved beat in full mode; an ignored key; a sealed beat that is not an ending; a second card for the same trigger and key ("two cards back to back"); answers named before their beat reveals them.
  - Any error means `mode: 'off'`.
- `mode(cfgMode, pref, ok = true)` -> the lower of CONFIG's mode and the viewer's pref (`off < short < full`), or `'off'` when `ok` is false.
- `run({story, item, app, prefs, ok, shell, show, kicker, text})` -> `{mode(), fire(on, key, {unlock}) -> Promise<beats shown>, seen(), journal(), reset(), showJournal(), journalItem()}`.
  - Seen beat ids and the return day live under `pz.<serial.id or app>.story` through `PZ.state.storage`, so they survive reloads and never throw.
  - A beat is marked seen before it is shown. Skipping keeps it in the journal.
  - `mode()` reads `prefs.get('story')` on every fire, so the Story setting applies at once.
  - In short mode, start shows the hook and solved/revealed the `short` line, both as inline notes. Off shows nothing.
  - `fire` throws a RangeError for an unknown trigger; displays run one after another.
  - A sealed beat opens with `unlock` (the solved key). A wrong key, or a `show` that throws, is a QA error (`PZ.story: CONFIG beat "dawn" did not open. Fix: seal it again from the solved board.`) and play goes on.
- **Events and look.** With `show(beat)`, the game draws every beat itself: `beat = {id, on, kind: 'card'|'inline'|'ending', text, parts: [{text, struck}], who, alt, log}`, frozen; a returned promise is awaited. Without it, the default look uses `PZ.shell`: the inline cards described at the top of this section (0.2.0-pre used `shell.dialog`); an ending is announced, not drawn (above); one `<p>` per paragraph, `~~word~~` as `<s>` with a hidden "crossed out:" prefix for screen readers. An inline note goes to `shell.announce` (status line and polite region).
- `journal(item, seen, opened)` -> `[{id, text, log}]` in the order read; sealed beats appear once opened. `markup('a ~~b~~')` -> `[{text, struck}]`. `beats(item, {on, key}, seen, mode)` is the pure selection behind `fire`.
- `seal(payload, key, {subtle, bytes})` -> `'v1:salt:iv:text'`. `open(sealed, key, {subtle})` -> the payload, and rejects on a wrong key. The scheme is PBKDF2-SHA-256 with 100,000 iterations into AES-GCM-256, over JSON, with unpadded base64url parts: the same format as Marrowby, whose sealed ending opens in the tests. `norm(s)` makes a key from solution words (NFD, accents dropped, A–Z 0–9 upper case). **Deterrence, not security:** anyone who runs the solver can open a sealed ending.
- `TRIGGERS`, `CAPS`, `TEXT` (`skip`, `continue`, `struck`; `run({text})` overrides them), `version`.

**Settings.** The shell's `story` row (§3.7) writes prefs `story` (§3.3). It shows only when this block is on the page.

**Degrades.** Without `PZ.state`, seen beats live in memory for the page's life. Without `PZ.shell` and without `show`, nothing is drawn, but beats are still marked and returned. Without `crypto.subtle`, sealed beats stay shut (a QA error) and the rest plays. In node everything except drawing works.

**Tests.** `story.test.js` (17 tests: static shape, every check rule and message, hostile input, the hook into `PZ.config.load`, mode, beats, journal, seal/open with the Marrowby fixture, run with persistence, the pref, the return day, sealed unlock and the default shell look). `story.browser.js` (ports 5891/5892, 5 checks in core 0.2.0: an inline card under the board named after the cast member, never over the grid, no focus moved, `<s>` with a spoken prefix; an inline note reaches the polite region; Skip story keeps beats in the journal and lowers the setting; seen survives a reload; a node-sealed ending opens in Chromium, is announced, takes the card on show away, and `chapter()` makes it the result card's text with a drop cap, before the figures; Story so far from the Contents; axe in light and dark with a card and with the journal open).

### 3.9 `PZ.sound` (the optional `pz-sound` block, 8.9 KiB; warn 10, fail 12). Synthesized sounds, off by default

**The block.** `core/dist/pz-sound.inline.js`, banner `/*! == SOUND pz-sound <core version> [inline ]sha256:… ==`, end mark `/* == END SOUND == */`, after the core (and after `pz-story`/`pz-words` when present). `build-page.mjs` adds it when the game calls `PZ.feel.play(` or `PZ.sound`. Without it `PZ.feel.play()` returns false and the Sound settings row is hidden.

```
PZ.sound.init({ prefs, sounds }?)          PZ.feel.init calls it when the block is on the page
PZ.sound.play(name, { step, redo, delay }?) -> bool     tap place remove undo error hint line solve edge (an unknown name: RangeError)
PZ.sound.unlock() -> Promise<state>        call from a click; settles within 300 ms
PZ.sound.state() -> 'unavailable'|'muted'|'locked'|'suspended'|'running'
PZ.sound.define(name, recipe(a, opts)); PZ.sound.names()      a = { t, tone(freqHz, ms, o), noise(ms, o) } as in v0.1 §3.6
```

**C20: sound is off by default.** `PZ.state.PREFS.sound` is `false`; the player turns it on in Settings, and that click creates and resumes the `AudioContext`. The unlock, the 35 ms same-sound gap, the 12 voices, the compressor master, the 1e-4 ramp floor and the LCG detune are v0.1's. There is no volume: the master gain is fixed (the slider went in core 0.2.0).

### 3.10 `PZ.words` (the optional `pz-words` block, 7.4 KiB in 0.2.1; warn 12, fail 16). The word kit: letter keys and the clue bar

**The block.** `core/dist/pz-words.inline.js`, banner `/*! == WORDS pz-words … ==`, end mark `/* == END WORDS == */`. `build-page.mjs` adds it when the game calls `PZ.words`; it counts against the game part.

```
PZ.words.keyboard(host, { onKey(letter), onDelete(), rows = ['qwertyuiop', 'asdfghjkl', 'zxcvbnm⌫'], text, down = false }) -> { el, hide(on), reveal(board), destroy() }
PZ.words.cluebar(host, { onPrev(), onNext(), onTurn(), text, live = false }) -> { el, set(label, clue), hide(on), destroy() }
PZ.words.TEXT, version
```

- **Keys.** A `role="group"` of buttons in the house look; keycap travel from pointer events (`PZ.input.press`); `pointerdown` is prevented, so a key press never moves focus off the board. **Phone keys are 48 px tall (44 px at the `min` density).** On a narrow phone a key may be narrower than 44 px: never narrower than 24 px, with 4 px between keys, which meets **WCAG 2.5.8 Target Size (Minimum)** through its spacing exception (a 24 px circle centred on each key touches no other key's circle). That is the one documented exception to the 44 px rule. The keys hide on wide screens with a fine pointer and hover (a real keyboard is there); forced colours keep their borders.
- **Clue bar.** Previous, the clue (its label and text, `aria-live="polite"`), Next, and a turn button for the direction. 0.2.1: `live: true` also says each new clue through `PZ.input.announce` ("1 Across: …"), once per change and never while the bar is hidden.
- **Down (0.2.1).** `keyboard({down: true})` types on `pointerdown` and drops the click that follows, so rolled or overlapping thumbs keep every letter; keys ease over .12 s.
- **The current word.** Board cells the game gives `cls: 'is-word'` wear `$mark` (a warm highlight solved for 7:1 ink in both modes, which replaces the muddy olive of the old dark-mode highlight).

### 3.11 `PZ.codes` (the optional `pz-codes` block, 11.5 KiB; warn 12, fail 14). Codes, routes, links, transfer, streaks

**The block.** `core/dist/pz-codes.inline.js`, banner `/*! == CODES pz-codes … ==`, end mark `/* == END CODES == */`. `build-page.mjs` adds it when the game calls `PZ.codes`. These APIs were `PZ.rng.code`/`route`/`link` and `PZ.state.exportCode`/`importCode`/`streak`/`cells` in v0.1 and 0.2.0-pre; their behaviour is unchanged (§3.2, §3.3 describe it), only the namespace moved.

```
PZ.codes.make(len = 6) -> 'K7M2QX'; parse(text, len?) -> { ok, code, reason }; format(code, group = 3) -> 'K7M-2QX'; toInt(code); fromInt(n, len)
PZ.codes.route.parse/format/get/set(name, arg)/clear/subscribe(fn)/RESERVED/MAX    plain #name-arg only (<= 120 chars, else null)
PZ.codes.link(base, route) -> 'https://…/#p-K7M2QX' | null        base is CONFIG.shareUrl
PZ.codes.exportCode(data, { app, version }) -> 'PZ1.…'; importCode(code, { app, version, migrations }) -> { ok, data, reason }
PZ.codes.streak(record, dayNo, { maxFreezes, earnFreezeEvery, repairDays, look }) -> { record, event, played }
PZ.codes.cells.encode(values 0–35) / decode(s, length?)
PZ.codes.row(kit)                                       the Transfer row PZ.shell draws (internal); TEXT, version
```

Needs `PZ.state` for `importCode` and `PZ.shell` for the row. Without the block the shell hides Transfer, and a page without random puzzles or links needs none of it.

### 3.12 `PZ.canvas` (the optional `pz-canvas` block, 3.0 KiB; warn 4, fail 5). The canvas under an overlay board

**The block.** `core/dist/pz-canvas.inline.js`, banner `/*! == CANVAS pz-canvas … ==`, end mark `/* == END CANVAS == */`. `build-page.mjs` adds it when the game calls `PZ.canvas` or passes `render: 'overlay'` to `PZ.input.grid`.

```
PZ.canvas.attach(board, { win, layout }) -> { el, size(w, h, dpr), ctx(), destroy() }     called by PZ.input.grid (internal)
```

Games draw through the Grid as before (§3.5): `grid.canvas`, `grid.ctx()` (2D, scaled so 1 unit is 1 CSS px) and `onLayout({width, height, cell, dpr})`. The canvas is sized in device pixels and re-armed on a `(resolution: …dppx)` change, so it stays sharp through zoom and moving between screens. Overlay boards have no gaps, so cell (r, c) is drawn at (c × cell, r × cell). `grid({render: 'overlay'})` without the block throws a TypeError that names it.

---

## 4. Size budgets and static checks

**Budgets (core 0.2.0; SYNTHESIS C3, C10, C11; gap-4 §5; check-page check 58).** What costs is reading, not a platform cap: every remix reads the page, so the gates sit on the block a page actually carries, the **inline build** inside `<script id="pz-core">`, banner and separators included. 1 KiB = 1024 bytes.

| what | warn above | fail above | why |
|---|---|---|---|
| core block (inline build) | 150 KiB | 160 KiB | about 54k tokens per read; leaves room for the game part |
| any one module in it | — | 60 KiB | one `edit_version` call (64 KiB of `old_text`) can replace it |
| page | 256 KiB | 300 KiB | at most half of a 200K window per read |
| game part (page minus core block; every kit block counts here) | 100 KiB | 140 KiB | 300 − 160 |
| story block (`pz-story`, story pages only) | 20 KiB | 24 KiB | its own line in check 58 and in `build.js` |
| words block (`pz-words`, word games) | 12 KiB | 16 KiB | the same |
| sound block (`pz-sound`, pages that play sounds) | 10 KiB | 12 KiB | the same |
| codes block (`pz-codes`, codes, routes, links, save codes) | 12 KiB | 14 KiB | the same |
| canvas block (`pz-canvas`, overlay boards) | 4 KiB | 5 KiB | the same |

Gzip is recorded, not gated. The v0.1 budgets (the 60 KB target and 66 KB hard limit, the per-module 4–14 KB goals, and v0.1's 187 KB budget and 215 KB hard limit on source) are retired: they were exceeded 2.1–3.9 times and guided nothing.

**Minifying is not used.** Measured on v0.1 (gap-4 §5), it saves 44% of the bytes (about 77 KiB) but only 26–35% of the tokens a remixer's Claude reads, and it puts the core on one line of about 100,000 characters that nobody can read, diff or patch. The smallest build measured, a terser-minified subset, was 94.2 KiB. Whether to change this is the owner's decision (CHANGES-0.2.md, "Size").

**Measured (2026-12-10).** Before: 0.2.0-pre after options A and C (CHANGES-0.2.md §4). After: core 0.2.0, C2 "Light as material", with the kits split out. Bytes; inline is what pages carry.

| module | v0.1 inline | 0.2.0-pre source | 0.2.0-pre inline | 0.2.0 source | **0.2.0 inline** | change (inline) |
|---|---|---|---|---|---|---|
| config | 14,989 | 19,470 | 17,393 | 18,941 | **16,795** | −598 |
| rng | 13,266 | 15,964 | 13,207 | 11,040 | **9,211** | −3,996 (codes and routes to `pz-codes`) |
| state | 25,245 | 28,977 | 24,878 | 24,307 | **20,853** | −4,025 (transfer codes, streaks, cell encodings to `pz-codes`) |
| theme | 16,935 | 26,373 | 22,158 | 26,639 | **22,655** | +497 (five inputs, high contrast at 7:1) |
| input | 34,127 | 41,459 | 36,177 | 40,713 | **35,248** | −929 (canvas overlay to `pz-canvas`; keycap travel added) |
| feel | 20,052 | 27,456 | 23,726 | 20,457 | **17,591** | −6,135 (sound to `pz-sound`; flip, pulse, ripple, burst, celebrate out; light events in) |
| shell | 34,911 | 40,746 | 36,986 | 45,897 | **40,800** | +3,814 (the C2 shell: band, Contents, meter, caption, Mark, density, worked example, result card) |
| **core block** | **160,156** | **201,289** | **175,191 (171.1 KiB)** | **188,791** | **163,772 (159.9 KiB)** | **−11,419: passes the 160 KiB gate** |
| story (`pz-story`) | — | 20,059 | 19,059 | 25,472 | **23,782 (23.2 KiB)** | +4,723 (the story look: inline cards, the chapter end, journal, logbook) |
| words (`pz-words`) | — | — | — | 7,313 | **7,046 (6.9 KiB)** | new: keys and clue bar |
| sound (`pz-sound`) | — | in feel | in feel | 10,533 | **9,179 (9.0 KiB)** | moved out of feel; no volume |
| codes (`pz-codes`) | — | in rng, state | in rng, state | 13,891 | **11,815 (11.5 KiB)** | moved out of rng and state |
| canvas (`pz-canvas`) | — | in input | in input | 3,483 | **3,081 (3.0 KiB)** | moved out of input |

**0.2.1 (2026-12-11), inline:** config 16,656 (−139), rng 9,183 (−28), state 20,727 (−126), theme 22,790 (+135), input 35,161 (−87), feel 17,542 (−49), shell 41,079 (+279); **core block 163,757 in the dev build (0.2.0: 163,772, −15); the dated dist block is 163,763 (0.2.0: 163,771, −8)**; story 24,487 (+705), words 7,545 (+499), sound 9,124 (−55), codes 11,815, canvas 3,057 (−24). Removed dead and duplicated code (remix, mirror, four unread tokens, the 0.1 shims, repeated strings) paid for the fixes; see CHANGES-0.2.1.md.

(v0.1 inline is v0.1's source through today's inline transform; v0.1 shipped only the full build, 181,563 B. The core block's total includes the banner, the `coreVersion` line and the separators, 619 B.)

**The gate passes, and the ratchet is 160 KiB.** Core 0.2.0 is a release (no "-" in the version): `build.js` fails it above 160 KiB, and it is 163,772 B, 68 B under. `GATE.preCeiling`, the ceiling for a later pre-release, is lowered to **160 KiB** (it was 191 KiB with the story inside, then 172 KiB after options A and C), so a pre-release may no longer carry more than a release may. check-page check 58 passes with a WARN (over the 150 KiB warning line). There is no room left: any core change must pay for its bytes in the same change.

**Cut, and moved out.** Option C landed every item nothing outside core used: `cells.rle`/`unrle` (§3.3), `coordStyle: 'a1'` and PageUp/PageDown with `pageRows` (§3.5), the `euclid` metric (§3.6) and the toast `action` (§3.7). 0.2.0 also cut `flip` (`reference/engines.md` E4 now points at the light events, §3.6), the `volume` slider (the template, the demo and the eval page dropped it), `pulse`, `motion`, `ripple`, `burst`, `celebrate` and the confetti (the light moment replaces them), and `shareGrid`/`shareLeaks` (`shareText` refuses a `grid`, C7). Moved to kits, so pages that do not use them do not carry them: sound (`pz-sound`), codes, routes, links, save codes, streaks and cell encodings (`pz-codes`), the canvas overlay (`pz-canvas`). Still in use, so never candidates: `sample` and `daily.fromNumber` (games), `near` (`PZ.story`), `ground: 'field'` (the games' enums), the `hint` recipe and `redoLog` (the demo), `edge` (input's default cue).

**Builds.** `node core/build.js` checks every module, then writes three files for the core and three for each kit block:
- `core/dist/pz-core.js`: the full build, every comment kept, for reading and debugging.
- `core/dist/pz-core.inline.js`: **the build pages carry.** It keeps each module's header comment (the first comment, starting `/* PZ.<id>:`) and any `/*!` notice, and strips every other comment, the "Sources" comment included. Lines left empty by a comment go; trailing spaces go. **Nothing is minified or renamed**: code, indentation and names are byte for byte the source. The banner says `inline`: `/*! == CORE pz-core 0.2.0 inline sha256:<16 hex> == …`.
- `core/dist/pz-core.inline.html`: the inline build inside `<script id="pz-core">`.
- `core/dist/pz-<kit>.js`, `pz-<kit>.inline.js` and `pz-<kit>.inline.html` (`<script id="pz-<kit>">`) for each kit: story, words, sound, codes, canvas. Banner `/*! == <KIT> pz-<kit> 0.2.0 inline sha256:<16 hex> == …` (e.g. `== STORY pz-story …`), end mark `/* == END <KIT> == */`, no `coreVersion` line; the hash covers the body. Their gates are in the table above.

`--demo` also writes the inline builds into every `core/demo/*.html` page: the core block always, the story block where the page has one (`story.html`). `--check` writes nothing and fails when a demo holds a different build. `--only a,b` writes `core/dist/pz-core.<ids>.js` and `.inline.js` for engine test pages (asking for shell adds input). `--date YYYY-MM-DD` stamps the banner. The hash covers the body only, so builds of the same source on different days share it.

**The comment stripper** is a small tokenizer in `build.js` (`scanComments`), with no dependencies. It knows strings, template literals with nested `${}`, and regex literals versus division (decided by the previous significant token, including `)` after `if`/`while`/`for`, `++`/`--`, keywords and ASI). `build.test.js` checks it against acorn as an oracle when acorn is installed: identical comment ranges and identical token streams before and after stripping, for every module.

**Checks.** The build **fails** on any of these, and over the size gates above:

1. **Header:** the first comment contains the module name, an `API` section and the exact ENGINE line.
2. **Shape:** the file is one IIFE of the form in §2.1, sets `PZ.<id>`, and has no `import`/`export` statements.
3. **Node-safe:** the file evaluates in a fresh `node:vm` context with only `globalThis` and `console`, so no `window`, `document` or `navigator`. Afterwards `PZ.<id>.version` exists.
4. **Forbidden patterns** (regex over the source, comments stripped):
   - `alert(`, `confirm(`, `prompt(`, `window.open`, `Math.random`, `.innerHTML`, `outerHTML =`, `insertAdjacentHTML`, `document.write`, `eval(`, `new Function`, `fetch(`, `XMLHttpRequest`, `WebSocket`, `light-dark(`
   - any `http://` or `https://` URL outside comments, except the SVG namespace string `http://www.w3.org/2000/svg` used with `createElementNS`
5. **Storage:** `localStorage` appears only in `state.js`, and in `config.js` inside the guarded "Start fresh" fallback.
6. **CSS:** every injected CSS string starts with `@layer pz`, and every `var(--pz-` has a fallback.
7. **Inline-safe:** neither bundle contains `</script` or `<!--`, and no line starts with `-->`.
8. **Same API:** both bundles load whole in a bare `node:vm` context, twice (the first copy wins), and export the same shape: keys, types and constant values (`exportShape`). The same holds for the two bundles of each kit, which must not set `PZ.coreVersion`.
9. **Kits after core:** each inline kit block loads after the inline core in one context, adds exactly `PZ.<kit>` and leaves `PZ.coreVersion` alone; for the story, `PZ.config.check` hands a CONFIG story to `PZ.story.check`.
10. **Demo:** each `core/demo/*.html` carries this inline core, and this inline kit block for each `<script id="pz-<kit>">` it has.

**The whole suite runs on both builds.** `node core/test/run-all.js` runs every node and browser step against `src/`. `node core/test/run-all.js --inline` copies `core/` to a temporary folder, replaces each `src/<id>.js` with its inline form, and runs every step again there.

---

## 5. Test plan

### 5.1 Infrastructure

| file | runs in | purpose |
|---|---|---|
| `core/build.js` | node | build plus the static checks in §4 (the first gate) |
| `core/test/load.js` | node | helper: evaluates listed `src/` files in one `node:vm` context with the `Math.random` tripwire from `probes/qa-harness/engine-loader.js` and returns `PZ` |
| `core/test/<id>.test.js` | `node --test` | pure logic, plus DOM-free parts with stubs |
| `core/test/page.js` | node | helper: serves an in-memory page at `https://pz.test/` through Playwright `page.route` (a real origin, so storage, `blob:` workers and clipboard permissions behave), with the module and its dependencies inlined from `src/` |
| `core/test/<id>.browser.js` | Playwright Chromium | DOM, audio, pointer, layout; axe-core |
| `core/test/emu/<id>.html` | artifact emulator | a fixture artifact per module, run in the real viewer with the emulator-qa.md recipe on that module's ports |
| `core/test/emu/run.js` | node | the emulator harness (PORT, CONTENT_PORT, VIEWERS, THEMES, WIDTHS, STEPS, SERVE_FLAGS per emulator-qa.md §3) |
| `core/test/run-all.js` | node | runs build `--check`, then every `*.test.js` (`node --test`), then every `*.browser.js`, one at a time, each under a timeout, and prints a summary table. `--only <id>[,<id>]`, `--node`, `--browser`, `--verbose`, `--inline` (every step again on a copy of `core/` whose `src/` is the inline build, §4). Non-zero exit on any failure or timeout. (Planned as `run.js`; emulator runs are not in it, see §5.4.) |
| `core/test/build.test.js` | `node --test` | the comment stripper, every module through the build checks, a planted fault per check, the banner and hash, and the CLI |
| `core/test/demo.test.js`, `demo.browser.js` | node, Chromium | the demo game: CONFIG checks and their messages, generation, hints, replay, the inlined core, then play, layout, axe and the failure paths in a browser |

Shared rules:
- Every child process runs under a timeout: node tests 120 s, each browser file 360 s (run-all.js), each emulator fixture 240 s.
- Playwright: `require('playwright')` and `chromium.launch()` with no options. Never run `playwright install`.
- axe-core comes from `probes/qa-harness/node_modules/axe-core/axe.min.js`, run with tags `wcag2a, wcag2aa, wcag21a, wcag21aa, wcag22aa`. A test passes with zero violations.
- fast-check comes from `probes/qa-harness/node_modules/fast-check` for property tests (fixed seed, 200 runs).
- Touch uses CDP `Input.dispatchTouchEvent`.
- Overflow check: `document.documentElement.scrollWidth <= clientWidth` at 360 px.
- Each browser page fails the test on any console error or `pageerror`.
- Emulator runs bootstrap with `/usr/bin/python3 -I /mnt/skills/examples/artifact-emulator/scripts/bootstrap.py` and use only the module's own two ports.

### 5.2 Per module

**config** (ports 5871, 5872)
- *node:*
  - a message table for every rule type: missing required with example; wrong type; out of range for int, number and length; enum listing values; pattern with hint; nested paths `CONTENT[3].clues[0]`; `unique`; custom `check`; an unknown key gives a "Did you mean" warning, or an error with `strict`
  - defaults filled and the result deep-frozen; the input object untouched
  - hostile input (a cycle, a throwing getter, a 100 000-element array) never throws and caps at 50 errors
  - `qa()` in node writes the internal object
- *browser:*
  - a bad CONFIG gives the overlay: `role="alert"`, heading focused, list, details, `data-state="error"`, `data-ready="1"`
  - "Start fresh" removes only `pz.<app>.*`: other keys survive
  - `guard` catches a sync throw, a rejected promise and a later `setTimeout` throw (the banner after `ready`, not the overlay)
  - early-trap errors appear in `__qa.errors`
  - the `__qa` fields have the types in §3.1
  - axe passes on the overlay, light and dark
- *emulator:* a broken-CONFIG fixture shows the overlay inside the viewer (no blank frame) at 360 and 1240 px, light and dark. "Try again" reloads inside the frame, which answers open question §8.1. An after-ready error fixture shows the banner.

**rng** (ports 5811, 5812)
- *node:*
  - **golden vectors:** the first 8 `next()` values, and `int(10)`, `shuffle([0..9])` and `pick` for seeds `'a'`, `12345` and `'pz:g1:daily:2026-12-10'`, compared exactly
  - `fork` independence; `save`/`restore` continuation; `sample` distinctness; `weighted` for both forms
  - property tests: `int(n)` in range, `range(lo, hi)` inclusive
  - a loose chi-square check on `int(10)` over 10⁵ draws
  - the vm tripwire shows `Math.random` is never touched
  - **time-zone sweep:** child processes with `TZ` set to UTC, America/Los_Angeles, America/St_Johns, Europe/Istanbul, Australia/Lord_Howe and Pacific/Kiritimati, across 2026-03-08, 2026-03-29, 2026-10-25 and 2026-11-01. `daily.number` is consecutive, and `key` comes from local parts (the DST regression).
  - `msToNext` is within (0, 25 h]
  - `code`: a `make`/`parse` round trip over 10⁴ codes; every single-character substitution of one code is detected (exhaustive); O/I/L normalisation
  - `route.parse`/`format` table: accepts `#p-K7M2QX` and `#daily-2026-12-10`; rejects `#n=4`, `#/x`, `#a_b`, `#settings`, `#comment-1` and 65 characters
  - `link` accepts https only
- *browser:*
  - the same golden vectors in Chromium (cross-engine determinism)
  - `route.set`, `get` and `subscribe` with echo suppression
  - `offThread`: the worker result deep-equals the direct result; `timeoutMs: 50` gives `code: 'timeout'`; `cancel()` gives `'cancelled'`; a throwing `fn` gives `'worker-error'`; with `Worker` deleted by an init script, the sliced fallback returns the same result and `requestAnimationFrame` gaps stay under 50 ms
- *emulator:* `#p-K7M2QX` survives a reload in the viewer; a blob worker runs inside the artifact frame; `route.set` doesn't navigate the viewer.

**state** (ports 5821, 5822)
- *node:*
  - **history:**
    - `null` gives `dispatch` `false` and no undo entry; returning the same state records nothing
    - a stroke is one undo step; `cancelStroke` restores
    - `restart` is undoable; `reset` clears
    - `why` sequence for a scripted session
    - a throwing subscriber is isolated
    - **trimmed regression:** `limit: 5` with 12 moves gives `log().length === 12`, and `replay(log())` from `initial` deep-equals `state`
    - `replay` stops at the first invalid action and keeps the prefix
    - property test: random dispatch, undo and redo sequences; undo-all gives `initial`; redo-all gives the pre-undo state; `freeze: true` throughout
  - **migrate:** all eight statuses; `.bad` written for corrupt, foreign, gap and threw
  - **storage:** a stub that throws `SecurityError` on access gives memory mode and never throws; a quota error on `set` returns `false`
  - **store** with a stubbed `window.claude`:
    - owner gives account mode; view gives device with `read-only-viewer`; anon gives device
    - a `use()` that never resolves gives device with `account-unreadable:timeout` (fake timers), then one retry
    - a refused write gives `account-save-refused:*`
    - `text()` equals the six strings exactly
    - `savedAt` is a number; there are no `Date` values
    - an envelope over 200 KiB gives `too-big`
    - debounce coalesces 10 saves into 1 write
  - **boot order:** save, then `start('save')`; empty gives `fresh`; a newer remote while pristine is adopted; a newer remote after moves is ignored
  - **exportCode/importCode:** round trip; a flipped character gives `checksum`; another app gives `foreign`; a higher version gives `newer`
  - **streak:** the event table over 40 days, including DST dates
  - **prefs:** wrong type or enum refused; unknown name throws; subscribers called
  - **cells:** encode/decode round-trip property tests (`rle` was removed in 0.2.0-pre)
- *browser:*
  - a real `localStorage` round trip
  - `localStorage` getter throwing, via an init script: memory mode and the exact memory text
  - two pages on one origin: `remote` with `source: 'tab'`
  - flush on `pagehide`: navigate away and back, and the data is there
  - a corrupt save boots fresh and leaves `.bad`
- *emulator* (VIEWERS owner, view, anon):
  - owner: an account save survives a reload
  - view and anon: device mode with the exact texts
  - `--knob dbOffline`: device mode with "Couldn't reach your account…"
  - republish mid-game: progress restored from the device copy (`hot` is a bonus)
  - `__qa.caps.save` reports the mode

**theme** (ports 5841, 5842)
- *node:*
  - `palette()` for 500 seeds × each `ground` passes `audit` in light, dark and both contrast variants, per the §2.7 table, including the piece CVD minimum
  - golden hex for 5 seeds (a determinism lock)
  - `contrast()` matches WCAG reference pairs (`#777777` on `#ffffff` gives 4.48)
  - `oklch` clamps to gamut
  - `onColor` results are ≥ 4.5
  - `css()` has no `light-dark(`, has exactly the 5 rule blocks, and emits every name in `TOKENS`
  - `TOKENS` equals the §2.7 list, a parse of this file
- *browser:*
  - `init` sets `data-pz-mode` from `emulateMedia({ colorScheme })`
  - setting `data-theme="dark"` 150 ms late flips the mode, and `subscribe` fires once
  - `color('ink')` equals the computed `--pz-ink`
  - `reducedMotion()` follows prefs and `emulateMedia({ reducedMotion })`
  - the Chromium golden hex equals node's
- *emulator:* light and dark viewer themes; screenshots of a token swatch page; computed `--pz-bg` matches the palette for each mode; axe colour-contrast has zero violations on a page that shows every text pair.

**input** (ports 5831, 5832)
- *node:*
  - `keyIntent` table: arrows, Home/End, Ctrl+Home/End, PgUp/PgDn, Enter, Space, Shift+Enter, values, Backspace, Delete, Ctrl/Cmd+Z/Y/Shift+Z, readout keys, a collision with values moving the readout to Alt
  - `moveCursor` edges and paging
  - `cellLabel` for every coords and style option and state: "5, given, row 3, column 2" and "blank, wrong, B3"
  - `lineSummary`
  - `cellsOnLine` property: consecutive cells adjacent (8- or 4-connected), with endpoints included
  - `extendPath` backtracking
- *browser:*
  - ARIA structure, with exactly one `tabindex="0"`
  - arrows stop at the edges; the edge cue fires; the focus ring is visible
  - mouse tap gives `primary`; right-click gives `secondary` with no context menu
  - **CDP touch long-press** of 450 ms gives `secondary` and no click afterwards
  - **CDP touch drag** across 6 cells gives `onStrokeCell` for every cell in order, with **zero `pointercancel`**, for both `paint` and `path` (the implicit-capture regression)
  - a fast mouse drag with jumps is gap-filled; Escape cancels a stroke
  - a synthetic `click` with no pointer events acts on that cell (the AT tap)
  - keys pressed while focus is on body enter the grid, and `scrollY` stays 0
  - announcements land in the polite region, and a repeat differs by NBSP
  - `refresh()` keeps focus and node identity
  - overlay mode passes the same tests, with the canvas sized to `dpr`
  - a 9×9 board at 360 px has cells ≥ 24 px; a 16×16 board raises the `__qa.warnings` entry
  - axe passes on the grid
- *emulator:* keyboard before any click inside the viewer; a CDP touch drag inside the real iframe with zero `pointercancel`; computed `touch-action` is `pinch-zoom` on drag boards.

**feel** (ports 5851, 5852)
- *node:*
  - the `rippleDelays` table: corner and centre origins, each metric, the `maxTotalMs` cap
  - `motion()` normal and reduced
  - `formatTime` short and long
  - timer with a fake clock: idle pause, hidden pause, `toJSON`/`restore`
  - confetti particle generation is deterministic for a seed (the pure part)
  - every recipe run against a **strict mock AudioContext**: no ramp to ≤ 0; every node stopped and disconnected; ≤ 12 live voices; the same sound twice within 35 ms gives one; peak gain ≤ 0.9
- *browser:*
  - `play()` before any gesture returns `false`
  - after `page.click`, `sound.state()` is `'running'` and `play` returns `true`
  - `prefs.sound = false` makes `play` return `false`
  - a `navigator.vibrate` stub is called only when `prefs.haptics`
  - reduced motion (emulated): `shake` returns `null` and sets the flash class; `celebrate` is skipped; `win` resolves in ≤ 200 ms
  - full motion: `win` resolves in 650–800 ms
  - the confetti canvas is removed afterwards and never intercepts clicks
  - the `Math.random` tripwire via an init script
- *emulator:* audio unlocks from a click inside the viewer (`running` within 50 ms); `haptic()` doesn't throw.

**shell** (ports 5861, 5862)
- *node:* `shareText` tokens, an unknown token throwing, and the `alt` text; `shareGrid` for both glyph sets.
- *browser:*
  - layout at 360, 768 and 1240 px: no horizontal scroll; toolbar buttons ≥ 44×44; the stage board fits
  - `ask`: modal; focus on cancel when `danger`; Esc gives `false`; focus returns to the opener
  - `dialog` is labelled by its heading
  - settings rows change prefs live and reflect changes made elsewhere
  - help contains `input.helpText` lines
  - `toast` is announced politely, hides itself and never takes focus
  - `copy`: with the clipboard permission granted it returns `'clipboard'`; with `writeText` rejecting, the textarea is shown and selected and it returns `'manual'`
  - `win`: stats render; Copy and Next work; `revealed` has no share; `__qa.state` is `'solved'`
  - `bindHistory` toggles undo and redo
  - the save line shows `store.text()`
  - screenshots light and dark
  - axe on the page and with each dialog open
- *emulator:* the full shell in the viewer at 360 and 1240 px, light and dark, for owner, view and anon, with the right save-line text per tier. Copy from a click resolves. An instrumented page proves that `window.open`, `alert` and `confirm` are never called.

**story** (0.2.0-pre, §3.8)
- *node* (`story.test.js`): the static shape; every `check` rule, with the story.md §5 messages word for word; hostile input never throws; the hook into `PZ.config.check` and `load`; `mode`, `beats`, `journal`, `markup`, `norm`; seal and open (round trip, wrong key, bad input, no crypto, a Marrowby-sealed fixture); `run` (persistence under the serial id, the pref, `ok: false`, the return day, sealed unlock, a throwing `show`, no `PZ.state`, and the default shell look on a fake DOM).
- *browser* (`story.browser.js`, ports 5891/5892): the card dialog and its accessible name, `<s>` with a spoken prefix, the inline note in the polite region, seen beats across a reload, a node-sealed ending opened in Chromium, axe in light and dark.

**0.2.0-pre additions in the other modules** (test names start with the SYNTHESIS item where there is one):
- config `C1: …` (the remix spec, message shape, the story key);
- rng `C4: …` (120-character payloads);
- state `C5: …` (days in the last 30, no loss copy in core);
- theme `C2 …` (worlds and hostile inputs) and `audit() checks every pair of regions … (C9)`;
- input `forced colours: core rules win over hostile game CSS` (Playwright `forcedColors: 'active'`) and `.is-down: …`;
- feel: the win skip by tap and by key inside `full motion: …`; the 300 ms hold under reduced motion; the 150–900 ms card clamp; `idle (check 46): … zero rAF calls`;
- shell `C7: …` (contrast glyphs, no URL unless `{link}`, `shareCurve`, `shareLeaks` and the guard), `.is-down: …` and the Story row;
- build `scanComments`, the acorn oracle, `stripInline`, identical export shapes, the gates and the ratchet.

### 5.3 Regression list (each has a named test)

| regression | test |
|---|---|
| trimmed history log | `state.test.js › history trimmed log replays from the start` |
| DST day numbers | `rng.test.js › daily number across TZ and DST` |
| implicit touch capture | `input.browser.js › touch drag visits every cell without pointercancel` |
| click retargeted under capture | `input.browser.js › tap after drag acts on the tapped cell once` |
| libraries missing in worker | `rng.browser.js › offThread scripts define PZ and Engine in the worker` |
| exponential ramp to 0 | `feel.test.js › no ramp reaches zero` |
| keys before click scroll the frame | `input.browser.js › body arrows enter grid, scrollY 0` |
| late `data-theme` | `theme.browser.js › late data-theme flips mode once` |

### 5.4 Integration demo (ports 5801, 5802 in v0.1)

`core/demo/index.html` ("Shade count") is a complete single-file game wired as in §2.4, with all seven core modules and the core inlined (0.2.0-pre: the inline build), and no story block: a 5×5 board where each number counts the shaded tiles in its 3×3 block (planned as a test fixture at `core/test/emu/demo.html`; it became a real game so it can serve as the reference page). Node and Chromium checks are in `core/test/demo.test.js` and `demo.browser.js`; the emulator run uses the emulator-qa.md harness with viewers owner and anon at a 640 px viewport height for click steps (remix-architecture.md F11: clicks below about y 655 do not reach the frame).

The scripted runs:
- solve it by keyboard and by CDP touch;
- reload mid-game and check the progress is restored;
- reach `__qa.state === 'solved'` with the win panel open;
- zero console errors;
- axe passes;
- at 360 and 1240 px, light and dark, owner and view tiers;
- the core block is byte-identical to `dist/pz-core.inline.js` (`demo.test.js`), and check-page.mjs check 58 measures it (§4);
- the win share is a progress curve with no tiles and no URL (`demo.browser.js`).

`core/demo/story.html` ("Harbour lights") is the same page with a story: the same core, engine and game (`demo.test.js` compares them byte for byte), plus `CONFIG.story`, story lines on the three levels, and the `pz-story` block right after the core. The game code runs a story only when both `PZ.story` and `CONFIG.story` are there, so `index.html` shows that the core plays with the block absent (no `PZ.story`, no Story row, no errors) and `story.html` that it plays with it (a start card, a progress note, the ending card before the win panel, and Settings > Story > Short lowering it; `demo.browser.js`).

---

## 6. Out of core (stays in games or the skill)

These are deliberately not in core. Games copy them from research when needed.
- **Hex and other non-square geometry:** `pixelToHex`. Games use `input.pointer` with their own `cellAt`.
- **Zoom and pan** for boards larger than 13×13 on phones.
- **Hint cache** (`createHintCache`) and the **phase machine** (`PHASES`).
- **Fullscreen.**
- **Leaderboards, rooms and shared samples:** shared db docs and db rules. state only exposes `info.canSubmit`.
- **AI** (`claude.use('ai')`).
- **Font loading:** games may load Figtree or Atkinson Hyperlegible Next from Google Fonts and override `--pz-font*`.
- **Textures and patterns:** truchet, weave, noise, critters.
- **Solvers, generators, uniqueness checks**, and the level editor with `publish()`.
- **`fitCanvas`:** covered by overlay mode in input.
- **`watchEnv`** beyond what theme and feel need.

---

## 7. Changes from the starting module set

All seven starting modules are kept: rng, state, input, theme, feel, shell, config. No module was added or removed. The adjustments to what each module owns, with reasons:

1. **Off-thread generation lives in `rng`** (`offThread`), not in an 8th "worker" module. It is about 1.5 KB, and it exists only to run seeded generation without freezing the page. It must give exactly the result of a direct run on the same seed, which is a determinism property that belongs with rng.
2. **The QA page contract lives in `config`** (`qa`, `ready`, `__qa`, `data-ready`, `data-state`). Both config and the QA contract answer "did the page start, and if not, why". The error overlay must set `data-ready` so harnesses never hang.
3. **prefs, boot, transfer codes, streaks and cell encodings live in `state`.** They are all "what is remembered". prefs is the one settings bus the other modules read (§2.6), so it must not depend on theme, feel or shell.
4. **The announcer lives in `input`, and shell hard-depends on input.** Board announcements are the main use of the announcer, and input must work without shell (canvas games, custom layouts). shell reuses the same regions instead of making a second pair.
5. **The play timer lives in `feel`**, not state. It is pacing UI tied to visibility and idle events. Its JSON goes into the game's save through `toJSON`/`restore`.
6. **Share text and share grids live in `shell`**, next to the win panel and copy, not in feel.
7. **The canvas variant of the board is a transparent overlay grid** with real geometry, not a visually hidden grid. Screen-reader touch exploration needs cells where they appear, and the CSS focus ring then draws over the canvas.
8. **No light/dark switch** in core settings. The platform rule is that the page follows the platform theme. theme resolves `data-pz-mode` from `data-theme`, then `prefers-color-scheme`.

---

## 8. Open questions (each has a test that answers it)

1. Does `location.reload()` work inside the viewer frame? This matters for config "Try again" and "Start fresh". The config emulator fixture answers it. If it doesn't, re-run the `guard` function on a cleared root.
2. `claude.hot.ready` semantics: is it called once with `{}` on a fresh load, and may `snapshot` be registered before `ready`? This is unverified (capabilities-and-rules.md §2). `boot` never waits on it, so either answer is safe.
3. Multi-file artifacts with `<script src="pz-core.js">`: `'self'` is in `script-src`. How "Make your own" copies multi-file artifacts is open (capabilities-and-rules.md question 18). The skill should default to inline until that is checked.
4. Cross-engine determinism of theme (`pow`, `cbrt`) is tested only in node and Chromium. WebKit and Firefox are not installed here. The 0.02 margin and the 0.005 steps are the mitigation.
5. The account save doc path `data/users/<uid>/<slot>` needs db rules that only the artifact can declare. The skill must declare them, and core cannot check them. Without them, `store` stays in device mode, with the reason recorded.
6. `remix-architecture.md` does not exist yet. config's spec format (§3.1) assumes one CONFIG object plus CONTENT arrays at the top of the file, as YOL-HARITASI.md §G describes. If that document picks a different shape, change `check` before any game ships.
