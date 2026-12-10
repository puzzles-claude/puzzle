# @puzzle core

Status: **API designed, code not written yet.** [`API.md`](API.md) is the contract. `src/`, `test/` and `build.js` do not exist yet. The commands below are what they must provide.

## What core is

Seven small plain-JavaScript files, about 60 KB in total including comments, that every @puzzle game shares. Each game builds on them so that saving, undo, input, accessibility, theming, sound and page chrome work the same way everywhere, and are tested once.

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

1. Build: `node core/build.js`, which writes `core/dist/pz-core.js`. For a subset, run `node core/build.js --only config,rng,state`.
2. Paste the built file, unchanged, into the game page after the CONFIG block:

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
node core/build.js --check             # size budgets, header line, forbidden APIs, node-safe load
node core/test/run.js                  # build check + node tests + Chromium (Playwright) tests
node core/test/run.js --only input     # one module
node core/test/run.js --emu            # also run fixtures in the artifact emulator (each module uses its own ports)
```

Requirements:
- Node 22.
- Playwright and Chromium are already installed: `require('playwright')` works. Do not run `playwright install`.
- axe-core and fast-check come from `probes/qa-harness/node_modules`.
- The emulator runs use the recipe in `research/platform/emulator-qa.md`.

API.md §5 has the per-module test plan and the emulator port pairs.
