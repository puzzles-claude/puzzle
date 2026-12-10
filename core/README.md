# @puzzle core

Status: **v0.1.0, built and tested.** [`API.md`](API.md) is the contract. `src/` holds the seven modules, `test/` their node and Chromium tests, `build.js` the bundler, `dist/` the built core, and `demo/index.html` a complete game made with it ("Shade count").

## What core is

Seven plain-JavaScript files that every @puzzle game shares. The first goal was about 60 KB in total; the built core is about 181 KB including comments (budgets in API.md §4). That is above the 48 KiB that one `edit_version` call can replace, so a game copies the core once and edits only its own blocks. Each game builds on them so that saving, undo, input, accessibility, theming, sound and page chrome work the same way everywhere, and are tested once.

| module | does |
|---|---|
| `PZ.config` | checks CONFIG with readable messages, shows an error overlay instead of a blank page, owns `window.__qa` |
| `PZ.rng` | seeded randomness, daily puzzles, share codes, `#hash` routes, off-thread generation |
| `PZ.state` | undo/redo, saves (account, device, memory), settings, boot order, streaks |
| `PZ.theme` | accessible light/dark palettes as `--pz-*` CSS tokens, following the platform theme |
| `PZ.input` | the accessible board: mouse, touch, keyboard and screen reader, plus announcements |
| `PZ.feel` | sounds, haptics, small animations, the win sequence, the play timer |
| `PZ.shell` | layout, toolbar, dialogs, settings, help, toasts, win panel, copy and share |

Core uses only classic scripts: no ES modules, no bundler, no npm runtime dependencies, nothing from a CDN. It runs inside the claude.ai artifact sandbox, and its pure parts also run in node.

## How a game includes it

1. Build: `node core/build.js`, which writes `core/dist/pz-core.js` and `core/dist/pz-core.inline.html` (the same code inside `<script id="pz-core">`).
   - `--date 2026-12-10` puts that date in the banner (default `dev`); `--only config,rng,state` builds a subset (`shell` pulls in `input`);
   - `--check` only checks (sizes, headers, forbidden APIs, node-safe load, and that the demo holds this build) and writes nothing;
   - `--demo` also puts the build into `core/demo/index.html`.
2. Paste the built file, unchanged, into the game page after the CONFIG block. Its banner reads `== CORE pz-core <version> sha256:<hash> ==` and it ends with `== END CORE ==`, so a later Claude can see which core a copy holds and upgrade it by replacing the whole block:

```html
<script id="config">/* REMIX GUIDE + CONFIG + CONTENT */</script>
<script id="pz-core">/* core/dist/pz-core.js */</script>
<script id="engine">/* pure rules */</script>
<script id="game">PZ.config.guard(function main() { /* wiring, see API.md §2.4 */ });</script>
```

In a multi-file artifact, ship `pz-core.js` as one of the artifact's files and use `<script src="pz-core.js"></script>`. API.md §8 lists the open question about how copies treat multi-file artifacts.

Do not edit core inside a game. Every module says so in its header: `ENGINE: games call this API; change CONFIG in the game, not this code`. If core needs a change, change `core/src/<id>.js`, update `API.md`, rebuild and re-run the tests.

## Running the tests

```sh
node core/build.js --check                 # size budgets, header line, forbidden APIs, node-safe load, demo in sync
node core/test/run-all.js                  # build check + every node test + every Chromium (Playwright) test, with timeouts
node core/test/run-all.js --only input     # one module (ids: build, config, rng, state, theme, input, feel, shell, demo)
node core/test/run-all.js --node           # node tests only (no browser)
node --test core/test/state.test.js        # one file directly
node core/test/demo.browser.js             # one browser file directly
```

`run-all.js` runs each file in its own process, one at a time, prints a summary table, and exits non-zero if any step failed or timed out.
The emulator check of the demo (viewer tiers, widths, light and dark) follows `research/platform/emulator-qa.md`; it is not part of `run-all.js`, because the harness must be pasted into a heredoc each time.

Requirements:
- Node 22.
- Playwright and Chromium are already installed: `require('playwright')` works. Do not run `playwright install`.
- axe-core and fast-check come from `probes/qa-harness/node_modules`.
- The emulator runs use the recipe in `research/platform/emulator-qa.md`.

API.md §5 has the per-module test plan and the emulator port pairs.

## The demo

`demo/index.html` is a complete single-file game built on core: "Shade count", a 5x5 tile puzzle where each number counts the shaded tiles in its 3x3 block. It uses every module: a seeded daily board (every board has one answer that plain logic reaches), drag and keyboard input, undo and redo, a timer, sound, theme, settings, help, hints, a win panel with a share grid and a seed link, saved progress, and CONFIG checking. A commented-out line under CONFIG (`// CONFIG.rules.size = 12;`) shows the error box when uncommented. `test/demo.test.js` and `test/demo.browser.js` test it. After a change in `src/`, run `node core/build.js --demo` to put the new build into the demo.
