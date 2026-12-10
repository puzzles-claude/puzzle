# @puzzle core

Status: **0.2.0-pre, built and tested; over its size budget (see Size).** [`API.md`](API.md) is the contract, and [`CHANGES-0.2.md`](CHANGES-0.2.md) says what changed since v0.1.0. `src/` holds the eight modules (seven in the core block, plus `PZ.story` in its own optional block), `test/` their node and Chromium tests, `build.js` the bundler, `dist/` the built core and story blocks, and `demo/` a complete game made with it ("Shade count", `index.html`) and the same game with a story (`story.html`).

## What core is

Eight plain-JavaScript files that @puzzle games share. Each game builds on them so that saving, undo, input, accessibility, theming, sound, page chrome and story beats work the same way everywhere, and are tested once. Every page carries the first seven as the core block; only pages with a story also carry `PZ.story`, as a second block.

| module | does |
|---|---|
| `PZ.config` | checks CONFIG (the REMIX shape, with an optional `story`) with readable messages, shows an error overlay instead of a blank page, owns `window.__qa` |
| `PZ.rng` | seeded randomness, daily puzzles, share codes, `#hash` routes and links (payloads up to 120 characters), off-thread generation |
| `PZ.state` | undo/redo, saves (account, device, memory), settings, boot order, days played in the last 30 |
| `PZ.theme` | accessible light/dark palettes as `--pz-*` CSS tokens, from a seed, a hue or a small world of owner colours, following the platform theme |
| `PZ.input` | the accessible board: mouse, touch, keyboard and screen reader, announcements, `.is-down` press states, forced-colours rules |
| `PZ.feel` | sounds, haptics, small animations, the skippable win sequence, the idle helper, the play timer |
| `PZ.shell` | layout, toolbar, dialogs, settings, help, toasts, win panel, copy, and share text that shows the shape of a solve, never its cells |
| `PZ.story` | **its own block, story pages only.** Optional story beats: checks `CONFIG.story`, full/short/off modes, seen beats and the journal on the device, sealed endings, a minimal accessible card |

Core uses only classic scripts: no ES modules, no bundler, no npm runtime dependencies, nothing from a CDN. It runs inside the claude.ai artifact sandbox, and its pure parts also run in node.

## Size

Pages carry the **inline build**: module headers kept, in-body comments stripped, nothing minified or renamed. The gates (API.md §4, check-page check 58):
- the core block warns above 150 KiB and fails above 160 KiB;
- any one module in it fails above 60 KiB;
- the page warns above 256 KiB and fails above 300 KiB;
- the game part (the page minus the core block, the story block included) warns above 100 KiB and fails above 140 KiB;
- the story block, on its own line, warns above 20 KiB and fails above 24 KiB.

0.2.0-pre's core block is **175,191 B (171.1 KiB)**, over the 160 KiB gate; the story block is **19,059 B (18.6 KiB)**. Pre-releases are still built, with an "OVER BUDGET" warning, but never above the ratchet in `build.js` (`GATE.preCeiling`, 172 KiB; it only goes down). A release over 160 KiB fails. The size decision (options A and C) and what is left are in CHANGES-0.2.md §4.

## How a game includes it

1. Build with `node core/build.js`. It writes:
   - `core/dist/pz-core.inline.js`: **the build pages carry**;
   - `core/dist/pz-core.inline.html`: the same inside `<script id="pz-core">`;
   - `core/dist/pz-core.js`: the full build with every comment, for reading;
   - `core/dist/pz-story.inline.js`, `pz-story.inline.html` (`<script id="pz-story">`) and `pz-story.js`: the optional story block, for story pages only.

   Options:
   - `--date 2026-12-10` puts that date in the banner (default `dev`);
   - `--only config,rng,state` builds a subset (`shell` pulls in `input`);
   - `--check` only checks (sizes, headers, forbidden APIs, node-safe load, inline safety, identical exports, and that the demo holds this build) and writes nothing;
   - `--demo` also puts the inline builds into the `core/demo/*.html` pages (the story block only where a page has one).
2. Paste the inline build, unchanged, into the game page after the CONFIG block. Its banner reads `== CORE pz-core <version> inline sha256:<hash> ==` and the block ends with `== END CORE ==`. A later Claude can then see which core a copy holds, and upgrade it by replacing the whole block. A page whose CONFIG has a story also carries the story block right after it (banner `== STORY pz-story <version> inline sha256:<hash> ==`, end `== END STORY ==`). The skill's `build-page.mjs` does both, and adds or removes the story block to match CONFIG. Without the block the core runs the same: no `PZ.story`, no Story settings row, no warnings or errors (the story is simply not run; check-page flags the missing block).

```html
<script id="config">/* REMIX GUIDE + CONFIG + CONTENT */</script>
<script id="pz-core">/* core/dist/pz-core.inline.js */</script>
<script id="pz-story">/* story pages only: core/dist/pz-story.inline.js */</script>
<script id="engine">/* pure rules */</script>
<script id="game">PZ.config.guard(function main() { /* wiring, see API.md §2.4 */ });</script>
```

Ship core inline. REMIX F4 found that multi-file pages did not start for anon viewers.

Do not edit core inside a game. Every module says so in its header: `ENGINE: games call this API; change CONFIG in the game, not this code`. If core needs a change:
1. change `core/src/<id>.js`;
2. update `API.md`;
3. rebuild;
4. re-run the tests on both builds.

## Running the tests

```sh
node core/build.js --check                 # gates, header line, forbidden APIs, node-safe load, same exports, demo in sync
node core/test/run-all.js                  # build check + every node test + every Chromium (Playwright) test, with timeouts
node core/test/run-all.js --inline         # the same steps on a copy of core/ whose src/ is the inline build
node core/test/run-all.js --only story     # one module (ids: build, config, rng, state, theme, input, feel, shell, story, demo)
node core/test/run-all.js --node           # node tests only (no browser)
node --test core/test/story.test.js        # one file directly
node core/test/demo.browser.js             # one browser file directly
```

`run-all.js` runs each file in its own process, one at a time, prints a summary table, and exits non-zero if any step failed or timed out. 0.2.0-pre: 20 steps and 550 checks, all passing on `src/` and on the inline build (v0.1: 18 steps, 504 checks).

The emulator check of the demo (viewer tiers, widths, light and dark) follows `research/platform/emulator-qa.md`. It is not part of `run-all.js`, because the harness must be pasted into a heredoc each time.

Requirements:
- Node 22.
- Playwright and Chromium are already installed: `require('playwright')` works. Do not run `playwright install`.
- axe-core and fast-check come from `probes/qa-harness/node_modules`.
- acorn, if installed, is used as an oracle for the comment stripper; the test is skipped without it.
- The emulator runs use the recipe in `research/platform/emulator-qa.md`.

API.md §5 has the per-module test plan and the emulator port pairs.

## The demo

`demo/index.html` is a complete single-file game built on core: "Shade count", a 5x5 tile puzzle where each number counts the shaded tiles in its 3x3 block. It carries the core block only, no story block:
- a seeded daily board (every board has one answer that plain logic reaches);
- drag and keyboard input, undo and redo;
- a timer, sound, theme, settings, help (with credits) and hints;
- a win panel whose share line is the shape of the solve (time, moves, hints and a progress curve), with no tiles and no link;
- saved progress, and CONFIG checking.

A commented-out line under CONFIG (`// CONFIG.rules.size = 12;`) shows the error box when uncommented. `test/demo.test.js` and `test/demo.browser.js` test it. After a change in `src/`, run `node core/build.js --demo` to put the new builds into the demos.

`demo/story.html` ("Harbour lights") is the same game, byte for byte in its core, engine and game scripts, with a story: `CONFIG.story`, a hook, a short line and beats on each level, and the story block after the core. It opens on the first level with a card, notes progress, and shows the ending before the win panel; Settings > Story lowers it to Short or Off.
