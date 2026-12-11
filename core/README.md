# @puzzle core

Status: **0.2.1, released 2026-12-11: a fix release, built, tested, and inside its size gate** ([`CHANGES-0.2.1.md`](CHANGES-0.2.1.md); pages move with [`MIGRATION-0.2.1.md`](MIGRATION-0.2.1.md); [`BACKLOG-0.2.1.md`](BACKLOG-0.2.1.md) has the status of each item). It carries the house style the second jury chose, **C2 "Light as material"**. [`API.md`](API.md) is the contract, and [`CHANGES-0.2.md`](CHANGES-0.2.md) says what changed since v0.1.0. `src/` holds the seven core modules and five optional kits, `test/` their node and Chromium tests, `build.js` the bundler, `dist/` the built core and kit blocks, and `demo/` a complete game made with it ("Shade count", `index.html`), the same game with a story (`story.html`), and the screenshots of the 0.2.0 emulator tour (`demo/shots/`, with `contact-sheet.png`).

## What core is

Seven plain-JavaScript files that every @puzzle page carries, plus five optional kits that a page carries only when it uses them. Saving, undo, input, accessibility, theming, page chrome and the light moments then work the same way everywhere, and are tested once. Every page carries the core block, then its kits, then its own CONFIG, engine and game code.

| module | does |
|---|---|
| `PZ.config` | checks CONFIG (the REMIX shape, with an optional `story`) with readable messages, shows an error overlay instead of a blank page, owns `window.__qa` |
| `PZ.rng` | seeded randomness, daily keys and numbers, off-thread generation |
| `PZ.state` | undo/redo, saves (account, device, memory), settings, boot order |
| `PZ.theme` | five world inputs (band, tile, ink, fill, glow) to every `--pz-*` token in light, dark and high contrast (7:1), with a contrast audit; follows the platform theme |
| `PZ.input` | the accessible board: mouse, touch, keyboard and screen reader, announcements, keycap travel (`press`), forced-colours rules |
| `PZ.feel` | the light events (ignite, sweep, expose, douse, stars), the light moment of a solve, the idle demo, haptics, the play timer |
| `PZ.shell` | the band, board frame, Contents and colophon, meter, caption, tools, Mark toggle, density modes, dialogs, settings, help with a worked example, the result card, share text that shows the shape of a solve, never its cells |
| kit `PZ.story` (`pz-story`) | story pages: `CONFIG.story` checks, full/short/off, seen beats and the journal, sealed endings, the story look (inline cards, the chapter end in the result card, Story so far, logbook) |
| kit `PZ.words` (`pz-words`) | word games: on-screen letter keys and the clue bar |
| kit `PZ.sound` (`pz-sound`) | synthesized sounds, off until the player turns Sound on |
| kit `PZ.codes` (`pz-codes`) | puzzle codes, `#routes` and links, save codes (the Transfer row), cell encodings, days played |
| kit `PZ.canvas` (`pz-canvas`) | the canvas under an overlay board |

Core uses only classic scripts: no ES modules, no bundler, no npm runtime dependencies, nothing from a CDN. It runs inside the claude.ai artifact sandbox, and its pure parts also run in node.

## Size

Pages carry the **inline build**: module headers kept, in-body comments stripped, nothing minified or renamed. The gates (API.md §4, check-page check 58):
- the core block warns above 150 KiB and fails above 160 KiB;
- any one module in it fails above 60 KiB;
- the page warns above 256 KiB and fails above 300 KiB;
- the game part (the page minus the core block, every kit included) warns above 100 KiB and fails above 140 KiB;
- each kit has its own line: story 20/24 KiB, words 12/16, sound 10/12, codes 12/14, canvas 4/5 (warn/fail).

0.2.1's core block is **163,763 B (159.9 KiB)** as shipped (the dated dist block; 163,757 in the dev build): it passes the 160 KiB gate with 77 B to spare (0.2.0: 163,771 shipped, 163,772 dev; 0.2.0-pre 175,191). The kits: story 24,487 B (23.9 KiB, over its warning line, under its 24 KiB gate), words 7,545, sound 9,124, codes 11,815, canvas 3,057. Every word core shows comes from one text map, `CONFIG.text.<section>` (API.md §2.10), and `test/text.browser.js` fails on any English that bypasses it. The pre-release ratchet in `build.js` (`GATE.preCeiling`) is now 160 KiB too (it was 191, then 172), so any core change must pay for its own bytes. The per-module table, before and after, is in API.md §4 and CHANGES-0.2.md.

## How a game includes it

1. Build with `node core/build.js`. It writes:
   - `core/dist/pz-core.inline.js`: **the build pages carry**;
   - `core/dist/pz-core.inline.html`: the same inside `<script id="pz-core">`;
   - `core/dist/pz-core.js`: the full build with every comment, for reading;
   - `core/dist/pz-<kit>.inline.js`, `pz-<kit>.inline.html` (`<script id="pz-<kit>">`) and `pz-<kit>.js` for each kit (story, words, sound, codes, canvas). `build-page.mjs` in the puzzle-artifact skill adds the kits a page uses and removes the rest.

   Options:
   - `--date 2026-12-10` puts that date in the banner (default `dev`);
   - `--only config,rng,state` builds a subset (`shell` pulls in `input`);
   - `--check` only checks (sizes, headers, forbidden APIs, node-safe load, inline safety, identical exports, and that the demo holds this build) and writes nothing;
   - `--demo` also puts the inline builds into the `core/demo/*.html` pages (each kit block only where a page has one).
2. Paste the inline build, unchanged, into the game page after the CONFIG block. Its banner reads `== CORE pz-core <version> inline sha256:<hash> ==` and the block ends with `== END CORE ==`. A later Claude can then see which core a copy holds, and upgrade it by replacing the whole block. A page whose CONFIG has a story also carries the story block right after it (banner `== STORY pz-story <version> inline sha256:<hash> ==`, end `== END STORY ==`). The skill's `build-page.mjs` does both, and adds or removes the story block to match CONFIG. Without the block the core runs the same: no `PZ.story`, no Story settings row, no warnings or errors (the story is simply not run; check-page flags the missing block).

```html
<script id="config">/* REMIX GUIDE + CONFIG + CONTENT */</script>
<script id="pz-core">/* core/dist/pz-core.inline.js */</script>
<script id="pz-story">/* story pages only: core/dist/pz-story.inline.js */</script>
<script id="pz-sound">/* then pz-words, pz-sound, pz-codes, pz-canvas: each only if the page uses it */</script>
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
node core/test/run-all.js --only story     # one module (ids: build, config, rng, state, theme, input, feel, shell, story, words, sound, codes, canvas, contrast, text, demo)
node core/test/run-all.js --node           # node tests only (no browser)
node --test core/test/story.test.js        # one file directly
node core/test/demo.browser.js             # one browser file directly
```

`run-all.js` runs each file in its own process, one at a time, prints a summary table, and exits non-zero if any step failed or timed out. 0.2.1: 26 steps and 586 checks, all passing on `src/` and on the inline build (0.2.0: 25 steps, 570 checks; 0.2.0-pre: 20 steps, 550 checks; v0.1: 18 steps, 504 checks). `contrast.test.js` is the contrast CI gate (graft 7): it sweeps the theme derivation over 64 seeds, every 5° of hue, the C2 proof fills (pink `#FF4F9A`, lemon `#FFF27A`) and hostile owner inputs, and fails if any role pair in light, dark or high contrast misses its need (API.md §2.7).

The emulator check of the demo (viewer tiers, widths, light and dark) uses the puzzle-artifact skill's `scripts/emu-qa.mjs` (it follows `research/platform/emulator-qa.md`). It is not part of `run-all.js`; the 0.2.0 tour and its results are in CHANGES-0.2.md, the screenshots in `demo/shots/`.

Requirements:
- Node 22.
- Playwright and Chromium are already installed: `require('playwright')` works. Do not run `playwright install`.
- axe-core and fast-check come from `probes/qa-harness/node_modules`.
- acorn, if installed, is used as an oracle for the comment stripper; the test is skipped without it.
- The emulator runs use the recipe in `research/platform/emulator-qa.md`.

API.md §5 has the per-module test plan and the emulator port pairs.

## The demo

`demo/index.html` is a complete single-file game built on core: "Shade count", a 5x5 tile puzzle where each number counts the shaded tiles in its 3x3 block. It is a byte copy of the skill's `assets/template.html` and carries the core block plus the sound and codes kits:
- a quiet first frame: the band with the title and a hook, the board, nothing else until the first move;
- a seeded daily board (every board has one answer that plain logic reaches), random boards with codes, three picture plates;
- drag and keyboard input, undo and redo, the Mark toggle, hints with a ring and a caption, a light meter;
- the Contents (How to play with a worked example, plates, Settings) and a colophon; sound off until turned on;
- the solve as a light moment (develop), then the result card by about 800 ms, whose share line is the shape of the solve, with no tiles and no link;
- an idle demo (twice at most), saved progress, and CONFIG checking.

A commented-out line under CONFIG (`// CONFIG.rules.size = 12;`) shows the error box when uncommented. `test/demo.test.js` and `test/demo.browser.js` test it. After a change in `src/`, run `node core/build.js --demo` to put the new builds into the demos.

`demo/story.html` ("Harbour lights") is the same game, byte for byte in its core, engine and game scripts, with a story: `CONFIG.story`, a hook, a short line and beats on each level, and the story block after the core. It opens on the first plate with the opening card inline under the board (never a modal), notes progress in the status line, and puts the ending in the result card as a chapter with a drop cap; Story so far is in the Contents, and Skip story or Settings > Story lowers it to Short or Off.
