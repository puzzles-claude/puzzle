---
name: puzzle-artifact
description: Build a premium, original @puzzle game as one self-contained HTML Claude artifact (daily logic grids, crosswords and word games from the user's own words, mystery or escape puzzles with a story, picture, path, sliding and piece puzzles), on the shared @puzzle core, with a solver-proved unique puzzle pool, a REMIX GUIDE and CONFIG a later Claude can safely edit, emulator QA and a critic pass. Use this skill whenever someone asks for a puzzle, brain-teaser, daily game, crossword, word search, logic grid, riddle trail, mystery for a club or class, or a game made from their team's in-jokes, family names or word list as an artifact or page, and when they ask to remix, fix, reskin or translate an existing @puzzle page, even if they never say "@puzzle", "template" or "artifact".
---

# puzzle-artifact

You are making a game for strangers on Claude Explore, so it has to be complete, original, fair and calm with **zero platform
capabilities**, readable at 360 px, and safe for a later Claude to remix. Every rule below cites the repo file that proves
it (paths are relative to the repo root that holds `core/` and `research/`); open the file when you need the evidence.

Scripts live in `scripts/` next to this file (Node 22, no installs). Run them with an absolute path, e.g.
`node /path/to/skills/puzzle-artifact/scripts/check-page.mjs page.html`. Call the skill folder `$SK` below.

## Non-negotiables (read before anything else)

1. **One file.** A single `index.html` starting `<!DOCTYPE html>`, no other files, no `thumb.png`, no CDN scripts, no fetch.
   Multi-file pages did not start for signed-out viewers (research/platform/probe-persistence.md A30; SYNTHESIS §7 checks 1-2).
2. **Zero capabilities.** Signed-out and Explore visitors get `null` for every `claude.use()`. The whole game, win and
   text share must work without them; the gallery edition declares none (research/synthesis/digest-platform.md TL;DR 1; check 4, 8).
3. **Original.** Coined title plus a plain genre subtitle, no third-party game names anywhere (title, meta, UI, comments,
   share text), no "like X", none of the look traps (research/legal/ip-trademarks-licensing.md §2-§7; checks 10-12).
4. **Fair.** Every shipped or stored puzzle is proved unique by a counter capped at 2 or a deduction solver that completes,
   solvable without guessing at its stated tier; no `Math.random`, `GEN` in every seed (research/synthesis/digest-algorithms.md A1-A5; checks 9, 17-20).
5. **Remixable.** Page order `<title>` → `claude:search` → REMIX GUIDE → `var CONFIG` → core → ENGINE → GAME; every
   player-facing word in `CONFIG.text`; `PZ.config.check` names every bad field (research/platform/remix-architecture.md F2-F6; checks 52-54).
6. **Calm and accessible.** No default timers, no lives, unlimited undo, APG grid with one Tab stop, no colour-only cues,
   44 px targets, reduced motion honoured (research/synthesis/digest-engineering.md rules 39-48; checks 26-34).
7. **Never hand-edit the core block.** It is replaced whole by `build-page.mjs`; its banner hash is checked (core/README.md; check 58).
8. **Unattended runs never publish, share, declare or delete artifacts.** Publish only when the person asked for it, privately.

## Workflow

Copy this checklist into your notes and tick it off. Each step names the reference file to open at that point.

```
[ ] 1 Brief            [ ] 4 Content + engine + proofs     [ ] 7 Critic pass
[ ] 2 Name + legal     [ ] 5 Build on core                 [ ] 8 Thumbnail check
[ ] 3 Creative dir.    [ ] 6 Self-QA (scripts + emulator)  [ ] 9 Publish privately (if asked) + report
```

### 1. Brief (5 minutes, write it down)

Write a brief at the top of your working notes:

- **Who and why**: audience (players skew older and female; calm, untimed play is the default: digest-product TL;DR 2),
  occasion (daily gallery game, gift, class, team, book club), and what "done" looks like for them.
- **Mechanic in one sentence** a stranger understands from one frame ("one rule visible in one frame": digest-product TL;DR 3).
- **Engine**: pick E1-E6 from `reference/engines.md` and the research code you will vendor.
- **Content source**: generated (seeded), hand-written, or the user's own list. "My list in, puzzle out" needs an in-page
  maker with a ≤120-char hash or a text code (SYNTHESIS check 56; remix-architecture.md F7).
- **Lanes**: Relaxed first, ≥3 honest presets ranked by solver effort (check 49).
- **Edition**: gallery (no capabilities) unless the user explicitly wants a team copy; then `rules.teamFeatures` (SYNTHESIS §4.1).

If the request is vague, choose sensible defaults and state them; ask only when a wrong guess would waste the build
(e.g. whose words, which language, kids or adults).

### 2. Name and legal gate

Read `reference/legal-naming.md`. Then:

1. Coin a 2-4-word title (not one dictionary word, no `-dle`/`-tris`, no one-letter variant of a game) and a plain genre
   subtitle ("Lantern Beds — a star-placement grid" lives in the header and meta, the `<title>` is "Lantern Beds").
2. `node $SK/scripts/name-lint.mjs --text "<title> <subtitle> <one-line pitch>"` must give no FAIL; review every REVIEW.
3. Same-day trademark knockout search (USPTO + TMview, classes 9/16/28/41/42) and a log line with date, queries and
   results. If you cannot search from here, say so in the report and mark the title "search pending"; never call it cleared.
4. Look-trap review: name the closest existing game and change board proportions, palette, piece art, feedback encoding
   and layout; trade-dress genres also need a new rule (legal §7 item 4; check 12).

### 3. Creative direction (world, story frame, art, motion, sound)

Read `reference/design-language.md` (and `reference/story.md` if the game carries a story, mystery, gift reveal or
campaign). Start from the player's **verb and a material** that has that verb in real life, not from an existing game,
then write the direction card at the top of the game `<style>` before any code (research/craft/global-exemplars.md §6):

```css
/* DIRECTION  "Light as material" (core 0.2)
   VERB+WORLD  verb · world (where, what scale, what hour)      MATERIAL  tiles, board and band in this world
   LIGHT       the one light moment at the solve (ignite, expose, douse, sweep or stars)
   PALETTE     the five CONFIG.theme inputs: band, tile, ink, fill, glow; core derives the rest
   SOUND       off until the player turns it on                MOTION    80/140/300 ms; a 120 ms breath before the light
   TYPE        Archivo (UI, numbers, title), Newsreader (the voice)
   FORBIDDEN   machine-default looks; the nearest game's signature elements; light that tells right from wrong */
```

Commit to one world all the way down: board material, the signature moment, the win, the copy voice. Run the distance
test (board proportions, palette, piece art, feedback encoding, chrome layout vs the nearest game) and avoid the stock
machine looks (cream + serif + rust, pale blue-grey + timid blue, navy + amber, purple gradients, glassmorphism, emoji
icons). The house style is **"Light as material"** (C2): a dark band with the title and a 12-word hook, the board
overlapping it, five theme inputs, one light moment at the solve that never tells right from wrong, and a quiet first
frame (title, hook, board). design-language.md is its rulebook.

### 4. Content, generator, solver and proofs

Read `reference/engines.md`. The pipeline for every family (digest-algorithms TL;DR 1):

**seed → plant a solution → derive clues → prove uniqueness (count to 2, node-capped; `aborted` = not unique) → thin
clues while still unique → two-sided tier check (solves at tier T, not at T-1).**

- Seed with `PZ.rng.seed(APP, GEN, ...)` / `PZ.rng.daily.seed(...)` and `PZ.rng.create(seed)`; never `Math.random`, never the
  clock in ENGINE. Research kits use `makeRng` (12 warm-up draws); the core uses 15, so **regenerate every golden with
  `PZ.rng.create`** before freezing `GEN` (the "golden trap": SYNTHESIS §4.1; gap-1.md TL;DR 8).
- Live generation p95 ≤ 50 ms on desktop, else `PZ.rng.offThread` plus a small stored pool, never a blank board (check 19).
- Dailies key on the viewer's **local** date (`PZ.rng.daily.key()`), never `toISOString` (check 20).
- Every CONFIG example, stored level and tutorial must pass the same proof, including examples you write in the guide
  (SYNTHESIS's own first sample had two solutions: gap-2.md TL;DR 1).
- Put the proofs in `Engine.selfTest(config, PZ)` returning `[{ref, name, ok, detail}]`; `engine-test.mjs` runs it.
- Words: answers from a curated list, accepts from ENABLE; blocklist-scan every letter grid in 8 directions and re-roll;
  never share-alike or NC lists (digest-algorithms C1-C4).
- Hints come from the solver trace (Where → Why → Which → What → Check → Reveal); a board with a wrong mark routes to
  Check, never to a hint built on the mistake (check 24). AI may reword a hint, never choose it.
- A first-five progression: learn → develop → twist → mastery, ≤1 new concept per level, first puzzle trivially easy.

### 5. Build on the core

```bash
node $SK/scripts/build-page.mjs --new /path/to/work/<game>/index.html   # template + current core, verified
```

`assets/template.html` is a complete, emulator-verified game ("Shade count") on the core: replace its identity, CONFIG,
ENGINE and GAME wiring with yours; keep its skeleton. The order is fixed (SYNTHESIS §4.1; core/API.md §2.3):

1. `<!DOCTYPE html>`, `<html lang>`, charset, viewport (never `user-scalable=no`).
2. `<title>` 2-4 words, the coined name only. 3. `<meta name="claude:search">` right after it.
4. The REMIX GUIDE comment (≤40 lines, ≤3,000 chars, 9 sections; `reference/remix-guide.md`).
5. The early error trap `<script>` (copy it verbatim from the template). 6. Unlayered game `<style>` (plan comment first).
7. `<div id="pz-app">` plus the two empty live regions. 8. `<script id="config">` with `var CONFIG = {lang, text, theme,
   rules, <one content array between /*PUZZLES*/ markers>}`. 9. `<script id="pz-core">`, never edited.
10. `<script id="engine">`: pure rules, `SPEC`, `selfTest`. 11. `<script id="game">`: wiring inside `PZ.config.guard(...)`.

Wiring essentials (the template shows each; core/API.md §2.4 and §3 have the contracts):
`PZ.config.load(CONFIG, Engine.SPEC, {title, app})` first; `PZ.state.prefs`, `PZ.theme.init`, `PZ.feel.init`,
`PZ.state.store`, `PZ.shell.init({title, hook, toolbar, settings, help, menu, colophon, on})`, `PZ.input.grid(...)` for
boards, `PZ.state.history` for every move (one drag = one undo step), `PZ.state.boot({store, start, snapshot})`, then
`PZ.config.ready(state)` after the first playable render; at the solve, `PZ.feel.win({compose})` then `shell.win(...)`.
Render first; light up optional capabilities later and only for viewers who get them.
**Kits** are optional blocks after the core, carried only by pages that use them: `pz-story` (CONFIG has a story),
`pz-words` (`PZ.words`: keys and clue bar), `pz-sound` (`PZ.feel.play`/`PZ.sound`), `pz-codes` (`PZ.codes`: random-puzzle
codes, #routes, links, Transfer) and `pz-canvas` (`render: 'overlay'`). `build-page.mjs` adds and removes them from what
the page uses (`--with <kit>` / `--no <kit>` to override); each counts in the game part.
After any change to the core in the repo, re-run `node $SK/scripts/build-page.mjs <page>`.

Things that commonly go wrong: text literals in GAME instead of `CONFIG.text`; `innerHTML` for CONFIG or visitor text;
direct `localStorage`; a theme switch (never add one; follow `data-theme`); `100vh`; `touch-action:none` on boards
(use `pinch-zoom`); emoji as icons; celebrating after Reveal; a timer on by default.

### 6. Self-QA: scripts, then the emulator

Read `reference/qa-recipe.md` once. Then, with **your own two emulator ports** (never another agent's):

```bash
node $SK/scripts/preflight.mjs page.html --ports <A>,<B>          # all gates below in one run
node $SK/scripts/check-page.mjs page.html     # structure, metadata, guide, CONFIG shape, forbidden APIs, size (#1-3, 52-53, 58, 62-63)
node $SK/scripts/name-lint.mjs page.html      # marks, -dle/-tris, "like X", claims, licence notices (#11, 13, 16)
node $SK/scripts/meta-check.mjs page.html     # title/subtitle/claude:search/description/share, prints the gallery card (#62-68)
node $SK/scripts/engine-test.mjs page.html    # core+config+engine in node:vm: CONFIG check, 9 fault fixtures, selfTest (#9, 17, 23, 54)
node $SK/scripts/emu-qa.mjs page.html --ports <A>,<B>              # owner+anon × light+dark × 360/390/1240 + smoke steps
node $SK/scripts/emu-qa.mjs page.html --ports <A>,<B> --steps $SK/assets/qa-steps-win.js --steps-as owner,anon --widths 390 --themes light
```

The last run plays the first puzzle to the win through real clicks as owner and signed-out visitor (check 4), using the
game's QA hook `__qa.answer()` (the template sets it; adapt the steps if your moves are not single taps). Open every
screenshot path emu-qa prints with the Read tool and look at it: board fully visible at 360 and 390, no clipped text, both
themes styled, the anon banner frame (711 px at 360) still fits; a PASS with an ugly screenshot is a FAIL. Fix and re-run
until PASS. Core 0.2.0 passes check 58 (a WARN: 159.9 KiB, over the 150 KiB warning line); never trim the core by hand.

### 7. Critic pass

Run the `puzzle-critic` skill on the finished page, ideally in a fresh subagent that did not build it (it judges against
the 68-check quality bar, the premium craft bar and story quality, and returns top-10 fixes and a go/no-go). Fix every
★ failure and the top fixes, re-run step 6, and repeat until the verdict is GO. For a new template, also run the
remix test: `node $SK/scripts/remix-test.mjs prompts --page page.html` (check 55).

### 8. Thumbnail and gallery metadata

Read `reference/metadata-thumbnail.md`. There is no thumbnail file: the first frame **is** the thumbnail. At load, in light
and dark, it must show the board, the title and a readable goal line, with no spinner, dialog or empty state (check 64).
`node $SK/scripts/meta-check.mjs page.html --shots <emu-qa output dir> [--description "..."] [--share "..."]` checks the
text surfaces, prints the gallery card for your report and lists the first-frame shots; look at the 1240 and 390 ones as
if they were a ~400 px gallery card. Gift pages show a neutral poster, never the reveal (digest-product R41).

### 9. Publish privately and report

Only if the person asked you to publish (never in unattended or test runs): publish the single `index.html` as a new
private artifact, declare no capabilities for the gallery edition, and give the person the link. Then report:

- what you built (title, subtitle, mechanic, lanes, content count, engine kit and its source paths);
- proofs: uniqueness/tier/determinism results from `engine-test`, timings, dailies runway;
- QA: preflight verdict, emulator verdict with 2-4 key screenshot paths, the critic's verdict and remaining fixes;
- legal: name-lint result and the trademark-search status (done with date, or pending);
- the gallery card exactly as `meta-check.mjs` prints it (title, subtitle, claude:search, suggested description);
- known gaps honestly (anything you could not test, such as real phones or screen readers).

## Reference files (open when the step says so)

| File | Read it when |
|---|---|
| `reference/platform.md` | anything about tiers, capabilities, storage, hash links, theme, sandbox APIs, publishing |
| `reference/engines.md` | choosing an engine, vendoring a generator/solver kit, uniqueness, tiers, dailies, performance |
| `reference/remix-guide.md` | writing the REMIX GUIDE, CONFIG, `Engine.SPEC`, the error box, the in-page maker, the remix test |
| `reference/accessibility-mobile.md` | board semantics, keyboard, live regions, colour, targets, phone layout and fitting |
| `reference/game-feel.md` | motion and sound numbers, the win moment, hints and help offers, onboarding, share text |
| `reference/design-language.md` | the house style "Light as material": the five theme inputs, bands in use, choosing a light moment, type, the first frame, do/don't, the direction card |
| `reference/story.md` | story frames, mysteries, gifts, campaigns, voice, length caps, story CONFIG, core's `PZ.story` and the story look |
| `reference/legal-naming.md` | naming, trademark search log, look traps, licences, word lists, quotes, fonts, credits |
| `reference/metadata-thumbnail.md` | `<title>`, `claude:search`, first-frame thumbnail, collection description, share text |
| `reference/qa-recipe.md` | script usage, emulator ports and gotchas, steps files, reading results |
| `reference/size-budgets.md` | page/core/game-part budgets, what to do when over |

The core contract is `core/API.md` (modules `PZ.config`, `rng`, `state`, `theme`, `input`, `feel`, `shell`; kits `story`, `sound`,
`words`, `codes`, `canvas`); the full research
synthesis is `research/SYNTHESIS.md` (quality bar §7, prototype briefs §6).
