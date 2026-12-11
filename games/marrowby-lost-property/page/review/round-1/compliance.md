# Critic report: Marrowby Lost Property (New) — NO-GO

**Partial verdict: COMPLIANCE lens only (skill §3.4).** The other lenses report separately, and the full verdict merges them.

**Page:** /home/user/puzzle/games/marrowby-lost-property/page/index.html (291,693 B) · **Evidence:** round-1/evidence/evidence.json + gather.log, plus my own runs (Playwright file:// in scratch; emulator ports 6167/6168 at 1400×1100, anon 390×844 and 360×640) · **Lenses:** COMPLIANCE · **Date:** 2026-12-11
**Scores (this lens's 37 rows):** ★ 16/21 PASS, 1 N/A (7), FAIL 23 and 53, OWED 10 and 55 · non-★ 10/12 applicable (83%), 3 N/A · craft C34 (must) FAIL · story: not this lens
**Verdict:** NO-GO (partial). Two ★ rows fail. ★23: the CONFIG error box has no "Copy for Claude". ★53: about 30 core words a player sees or hears ("Undo", "Hint", "Settings", "Copy result", "row 1, column 1" and others) cannot be changed from `CONFIG.text`. The template already has the wiring that closes both. The page's own rules, seals, dates and puzzles are clean.
**Core-side (not counted):** 58 core block 159.96 KiB (warns above 150; 0.04 KiB under the fail line). pz-story is 23.25 KiB against the brief's "fixed 18.8". C34: core and template `__qa` have no `seek`, `shots` or `metrics`. Six core bugs carry page workarounds (see the lens paragraph). Core's `PZ.config.load` keeps playing on story errors (index.html:471).
**Owed before public release:**
- 10: a same-day USPTO and TMview search for "Marrowby Lost Property" (classes 9/16/28/41/42), by a person.
- 55: the fresh-Claude remix test (`remix-test.mjs` with subagents; this run had none). My predictions are in the lens paragraph.
- 59: one real mid-range phone run.
- 61: the emulator offline toggle. A file:// solve made 0 requests after ready, but fonts were blocked, so lazy font-file loads are untested.

## Ranked fixes (COMPLIANCE, by player impact)

1. **[6 · 6] Nothing on screen says where progress lives.** Evidence:
   - game.js:22-27 never passes `store` to `PZ.shell.init`, so core's footer save line stays empty (bindStore runs only `if (o.store)`, index.html:2757).
   - With localStorage throwing, the page had no error and `__qa.caps.save` read "memory", but no line told the player progress would be lost.
   - The only mention is the REMIX GUIDE's comment at index.html:39, which no player sees.

   Fix: game.js:23, add `store,` after `prefs,`. Core then shows "Progress is saved on this device only." (or the memory line) in `footer.pz-foot`. Cost: 7 B. The ART DIRECTOR lens should place the line below the tools.

   Verify: an anon load shows the device line under the tools. A run with `localStorage` stubbed to throw shows "Progress isn't saved in this view. It lasts until you close the page."

2. **[6 · 66 (PLAYTESTER, cross-lens)] The share time disagrees with the card time.** Evidence: in a file:// full solve, the result card read "Time 0:11" and the share read "Marrowby Lost Property · Shift 1 · 0:12 · no hints · all five home". The engine rounds and core floors:
   - engine.js:470 `Math.round((o.ms || 0) / 1000)`
   - core formatTime, index.html:2223-2224, `Math.floor`

   Fix: engine.js:470, `Math.round(` → `Math.floor(`. Rebuild with assemble.mjs.

   Verify: solve in 11.6 s and see "0:11" on both the card and the share. `node test/run.js` still passes; update any share golden that assumed rounding.

3. **[8 · ★53, ★55] Core words cannot be changed from CONFIG, and REMIX GUIDE line 13 is untrue.**

   Evidence: I set every `CONFIG.text` value to a marked copy in a scratch page and listed the visible and aria text that stayed unmarked:
   - toolbar and menus: Undo, Hint, Contents, How to play, Settings, Close
   - share: Copy result, Copied
   - help: the Controls text
   - settings rows: Motion (Auto (follow device), Reduce, Full), Colours (Standard, High contrast (colour-blind safe)), Story (Full, Short, Off), Haptics and "Works on some Android phones."
   - Story so far, when empty: "Nothing yet."
   - every cell's spoken "row N, column N"

   The page passes no `text` to any core module:
   - game.js:13 store
   - game.js:22 shell.init
   - game.js:55 input.grid
   - game.js:100 `Y.run`

   It also reads `PZ.shell.TEXT` directly (game.js:4, used at :42-43 and :306-311) and `Y.TEXT.empty` (game.js:296). A Spanish remix (request 5) leaves all of these in English. Guide line 13 says "CONFIG.text every word on screen and for screen readers".

   Fix (the template's pattern, template.html:116-118, 3194, 3198, 3291):
   - **SPEC**, engine.js:607: after `casebook: {…},` add `shell: null, input: null, save: null, story: null,`. `null` becomes an optional object that defaults to `{}`, per specOf at :609.
   - **CONFIG**, story.js after line 41 (index.html after :101): add `shell: {}, input: {}, save: {}, story: {},`, each with the template's one-line comment, for example `// overrides for core words: buttons, settings, the save line, "row 1, column 1"`.
   - **game.js:4**: drop `X = PZ.shell.TEXT`. After line 6 add `const X = { ...PZ.shell.TEXT, ...T.shell, actions: { ...PZ.shell.TEXT.actions, ...(T.shell.actions || {}) } };`.
   - **game.js:13**: `PZ.state.store({ app: APP, text: T.save })`.
   - **game.js:23**: add `text: T.shell,`.
   - **game.js:56**: add `text: T.input,`.
   - **game.js:100**: add `text: T.story,` to `Y.run({…})`.
   - **game.js:296**: `T.story.empty || Y.TEXT.empty`.
   - **REMIX GUIDE line 13**: add `text.shell / input / save / story override core words (Undo, Settings, the save line, "row 1, column 1").` The guide is at 31 lines and 2,725 chars, so it has room.

   Cost: about 0.4 KiB.

   Verify: in a scratch copy, set:
   - `text.shell = { actions: { undo: "Deshacer", hint: "Pista" }, settings: "Ajustes" }`
   - `text.input = { row: "fila", column: "columna" }`
   - `text.save = { device: "Se guarda solo en este dispositivo." }`
   - `text.story = { empty: "Nada aún." }`

   Then check that:
   - the toolbar and Contents read Deshacer, Pista and Ajustes;
   - a cell's accessible name ends "fila 1, columna 1";
   - the footer and the empty Story so far show the Spanish lines;
   - `__qa.warnings` is empty.

4. **[8 · ★23] The CONFIG error box has no "Copy for Claude", and a story error shows no box at all.** Evidence: I ran nine fault fixtures on scratch copies. Seven draw the box, set `data-ready="1"` and `state=error`, and name the field and a fix. Examples:
   - "line 71: … Unexpected identifier 'rows' This is usually a missing comma, quote or bracket near that line."
   - "CONFIG.episodes[1].lines[5].facts[0] names hook 6; this shift has hooks 1 to 5."
   - "CONFIG.episodes[1] has 2 solutions. Fix: add a line such as "Tomasz's came second.""
   - "CONFIG.text.ui.night must keep {n}."
   - "CONFIG.theme.band must be a colour like "#3a7bd5"."

   The buttons are only "Try again" and "Start fresh" ("Try again" alone after a syntax error). The string "Copy for Claude" is absent from the page.

   A misspelt top-level key only warns, which is correct. A misspelt cast id in a beat's `who` shows no box: play continues, the story is silently off (`storyOk` false, game.js:18), and the only trace is `__qa.errors` "…who "abaraa" is not in story.cast. Fix: did you mean "abara"?".

   Fix:
   - (a) Append the template's `copyForClaude` IIFE (template.html:3457-3470, quoted in full there) right after the closing `});` of `PZ.config.guard` at the end of game.js. Add its two CSS rules (template.html:63-64: `.pz-copy-claude{min-height:44px;…}` and `.pz-copy-text{white-space:pre-wrap;user-select:all;…}`) to game.css.
   - (b) game.js:18: `const se = Y ? Y.check(cfg, En.storyOpts).errors : []; if (se.length) { P.fail(se, { app: APP }); return; }`, then `const storyOk = !!Y;`. `P.load` has already pushed these messages to `__qa.errors` (index.html:471), and `fail` draws only new ones, so the box might come up empty. In that case use `throw Error(se.join('\n'))`, as game.js:107 does.
   - (c) REMIX GUIDE line 38: end it with ", with Copy for Claude".

   Cost: about 0.9 KiB.

   Verify: rerun the syntax, hook-out-of-range and unknown-`who` faults. Each shows the box with a 44-px "Copy for Claude" whose text lists each item. A click shows "Copied", or shows the text to select.

5. **[8 · ★55, ★54] Remix-breaking content passes the load check: renamed labels silently drop the endings, and the content lint never runs on the page.** Evidence (scratch copies):
   - Renaming the seed tray's "umbrella" to "parasol" (in sets, line and fact) loads with 0 errors and 0 warnings. After the solve there is no last page, no sign, and lamp 5 stays blank. The only trace is `__qa.errors` "PZ.story: CONFIG beat "dawn-1" did not open. Fix: seal it again from the solved board.", which a page-only remixer cannot do.
   - Renaming owner "Tomasz" to "Tomas" gives the same silent loss.
   - Dropping a name from a line's `says` that its facts use (so the line reads false) loads with 0 warnings. `Engine.lint` (engine.js:557-580, exported) catches it, but only `selfTest` and test/run.js call it.

   Fix: after `P.ready(…)` (game.js:327), add an idle check that writes warnings in the house format:
   ```js
   setTimeout(() => { const qw = P.qa().warnings; qw.push(...En.lint(cfg));
     EPS.forEach((e, i) => { const r = En.load(e, En.band(EPS, i), T); if (!r.ok) return;
       (e.beats || []).forEach((b, j) => b.sealed && Y.open(b.sealed, En.solutionKey(r.puz, r.puz.solution))
         .then((p) => p || Promise.reject()).catch(() => qw.push('CONFIG.episodes[' + i + '].beats[' + j + '].sealed: this ending no longer opens with the shift\'s answer (a label or owner in sets changed). Fix: put the old words back, or replace sealed with text: "…".'))); }); }, 0);
   ```
   Measure it on a throttled run; it must stay off the input path.

   Verify:
   - The shipped page still has `__qa.warnings` = [] (seal.js --check: 6 ok, 0 problems).
   - The "parasol" copy warns on load, naming `episodes[1].beats[…]`.
   - The `says` copy warns "…does not mention Tomasz, which its facts name. Fix: …".

6. **[8 · ★55; 62 cross-lens] Twelve CONFIG fields are accepted, then silently ignored.** Evidence: each was changed in a scratch copy with 0 errors, 0 warnings and no visible effect:
   - `rules.hints: false`: the Hint button stays.
   - `rules.timer: "shown"`: no timer.
   - `rules.checking`, `rules.confirm`, `rules.teamFeatures`
   - `story.after.max` 40 or 400: the field stays 90 (game.js:268-269).
   - Never read at all: `text.start` "Start the shift" (index.html:70), `text.hook`, `text.subtitle` (★62: the genre subtitle is in no visible text), `story.setting`, `story.serial.catchUp`, `cast[].role`.

   A remixer asked to "add a timer" (request 9) or "easier for kids, no hints" will flip these and ship a page that ignores them. That is the "no silent failure" rule (remix-guide §5-7).

   Fix, for each field either wire it or delete it from story.js, the CONFIG and the SPEC:
   - **Wire:**
     - game.js:23 `toolbar: cfg.rules.hints ? ['undo', 'hint'] : ['undo']`
     - game.js:23 `settings: [...(cfg.rules.timer == 'shown' ? ['timer'] : []), 'motion', 'colors', 'story']`, passing `timer` to shell.init
     - game.js:268-269 `const mx = Math.min(ST.after.max || 90, 90);`, using `mx` for `maxlength` and `.slice`
   - **Delete:** `confirm`, `checking`, `teamFeatures`, `text.start`, `text.hook`, `setting`, `catchUp`, `role`. This saves about 0.25 KiB of CONFIG, which is over its brief cap (25.56 against 24.2).
   - **`text.subtitle`:** show it under the title, or let the ART DIRECTOR lens decide; ★62 needs it in the header.

   Verify: `rules.hints: false` removes Hint, `after.max: 40` caps the field at 40, and a scan of SPEC keys against the code finds no key that nothing reads.

7. **[8 · ★55, ★52] The REMIX GUIDE sends a gallery remixer to files the artifact does not contain.** Evidence:
   - **Lines 20-21:** endings are edited "in authoring/endings.js … run authoring/seal.js". A "Make your own" remixer has only index.html, so translating (request 5) or retheming (requests 1 and 2) any ending is impossible. Translating any `sets` label or owner re-keys every seal (fix 5).
   - **Lines 27-28:** "== ENGINE ==" is not in the shipped page (0 hits; the marker is a plain comment at engine.js:4, stripped on build), and GAME "ships minified: edit page/src/game.js", which is also absent.
   - **Line 29:** `APP = "marrowby"` shipped as `let e="marrowby"`.

   I checked the page-only path. A scratch copy with dawn-1's `sealed: "…"` replaced by `text: "PLAIN ENDING page one.\n\nPLAIN ENDING page two."` solved to two "The last page" cards showing both pages, with 0 errors and 0 warnings.

   Fix:
   - engine.js:1 → `/*! == ENGINE == Marrowby Lost Property engine 2.0.0 (GEN 1). @puzzle, MIT licence.`, so the marker survives `stripInline`.
   - Guide lines 20-21 → `Endings are sealed to the answer. To change or translate one with only this file, replace its sealed: "…" with text: "…" (pages split on a blank line; it then shows in the source). Keep every label and owner in sets as written, or the sealed endings stop opening.`
   - Guide line 25 → add `Translating labels in sets: see Endings.`
   - Guide lines 27-28 → `"== GAME ==" is minified; with only this file, change it through CONFIG. With the source folder: page/src, then assemble.mjs.`
   - Guide line 29 → `the "marrowby" save id (pz.marrowby.*)`.

   Keep the guide at 40 lines or fewer and 3,000 chars or fewer.

   Verify: check-page row 52 still passes, and a fresh reader can find each quoted marker in index.html.

8. **[8 · 58, brief §3.15/§3.16 #10/§3.17 #14] The UI breaks the brief's hard cap, and fixes 3-5 push the game part past 125 KiB.** I argue the cap is stale. Evidence, measured from index.html:
   - core 159.96, pz-story 23.25, engine 46.80, CONFIG 25.56, UI 24.61 (js 15.54 + css 9.07), frame 4.67
   - game part 124.89 (brief 125), page 284.86 (gzip 98.2)

   The brief derived "game part ≤ 125 (page ≈ 296)" from core at 171.3 KiB (JUDGE §3.15). Core now ships at 159.96, which frees 11.3 KiB. The same ≈296 page target allows about 136 KiB, and quality bar 58 allows 140. The never-cut list (line focus, Hooks page, tags, lamps, counterfoils, last page and sign line, carry-over, hint sheet, Skip story, accessibility) is nearly all of the UI, so cutting 2.6 KiB means cutting craft players see.

   Fix:
   - Re-base §3.15, §3.16 #10 and §3.17 #14 to game part ≤ 135 KiB and UI ≤ 32 KiB readable, keeping page ≤ 300.
   - Ship GAME readable (`stripInline` instead of terser: js 23,075 B + css 8,972 B + about 410 B, roughly +7.1 KiB). That gives page ≈ 292 KiB and game part ≈ 132 KiB, and makes GAME editable for the remixer in fix 7.
   - Free lever: the two font preconnects (index.html:43-44, 127 B).

   If the owner keeps 125/22, cut in the brief's own order (bespoke 1240 columns, cottage/valance scallop, perforation art, journal grouping, lamp glyphs in Shifts) and measure each cut before fixes 3-5 land.

   Verify: check-page sizes, page < 300 KiB, game part within the re-based cap.

9. **[8 · 15, 67] Credits are honest but incomplete.** The claim "each shift solver-checked" is true: `En.load` proves every shift on open, and the casebook is proved as it is generated. But the line omits that casebooks are generated in the browser and that the code is MIT. Evidence: Contents colophon (index.html:101, story.js:41): "Credits: story and drawings by the @puzzle house; each shift solver-checked. Fonts: Newsreader, Archivo, IBM Plex Mono."

   Fix: story.js:41 and `CONFIG.text.ui.credits`, 119 chars (SPEC max 120): `Credits: @puzzle (MIT). Shifts by hand, casebooks generated, all solver-checked. Fonts: Newsreader, Archivo, Plex Mono.`

   Verify: engine-test reports no length error, and the Contents colophon shows the line.

10. **[8 · C34, 4] The page's QA answer breaks the standard win run, and no adapted steps file ships.** Evidence:
    - gather rows 4 and 31 failed with `locator('[role=gridcell][data-r="#g0 [role=row]:nth-child(1) …"][data-c="2"]')`.
    - game.js:315 returns `[selector, taps]`, while the contract (qa-recipe.md:93) is `[[row, col], …]`.
    - The builder's own tour A steps were not shipped.
    - My own steps did win as anon in the emulator: "All home", focus on Copy result, share "…Shift 1 · 0:23 · 1 hint · all five home", `__qa.errors` empty (round-1/compliance-result-anon-390.png, compliance-result-anon-360.png). So row 4 is a harness artefact.

    Fix: ship `page/qa-steps-win.js`. It reads `__qa.answer()` as `[selector, taps]`, clicks `taps` times, and closes story dialogs through `dialog[open] .is-primary`. Name it in BUILD-NOTES so gather-evidence runs it for 4 and 31. Also document the shape in the game.js:314 comment.

    Verify: the next gather shows rows 4 and 31 PASS as anon.

11. **[8 · ★55] Four of the six CORE-WORKAROUND notes vanish in the shipped page, and one could break on a core upgrade.** Evidence: only index.html:51 (`.is-out`) and the `/*!` cardAt note in GAME survive; the `//` notes at game.js:45, 221, 267 and 289 are stripped by terser. The workaround at game.js:45 sets `role=region` unconditionally, which would overwrite a future core `role=toolbar`.

    Fix:
    - game.js:1 banner: add `CORE-WORKAROUNDs: feel.solve cardAt cap; .is-out CSS; story.after.max; journal sign; Short-mode sealed open; toolbar landmark.`
    - game.js:45 → `E.toolbar.getAttribute('role') == 'group' && E.toolbar.setAttribute('role', 'region');`
    - File the six as core bugs.

    Verify: `grep -c CORE-WORKAROUND index.html` returns 2 or more and lists all six, and axe still reports 0 at start.

12. **[8 · ★19] No fallback if the weekly casebook fails to generate, and boot always generates it.** Evidence: game.js:319 calls `caseEp()` on every boot. engine.js:161-191 throws after 60 attempts, and that throw would put the whole page in the error box. Risk for the shipped CONFIG is nil: 1,047 weeks (20 years) generate with 0 fails and max 5.7 ms, and size/tier extremes (6/3, 4/3, 6/2) give 0 fails, p95 ≤ 6.1 ms. Only a remix can reach this.

    Fix: game.js:319 → `const ce = (() => { try { return caseEp(); } catch (e) { P.qa().warnings.push('Casebook ' + week() + ': ' + e.message); return null; } })();` then `S.e == (ce && ce.id)`. Hide the casebook entry when `ce` is null.

    Verify: a scratch copy with `Engine.casebook` stubbed to throw still opens shift 1 and lists a warning.

## What compliance sees (COMPLIANCE lens)

**Core platform checks pass.** The file is one self-contained page:
- no network beyond the pinned Google Fonts sheet;
- no blocked APIs, with clipboard only inside Copy;
- render-first: ready in 143 ms with `claude.use` stubbed never to resolve, a tap moving the board, and 0 `use()` calls;
- no capability meta.

The engine is clean. `node test/run.js` passed 226/226, with goldens byte-identical in Chromium and the 5-word leak test clean. `seal.js --check` reported 6 endings ok and 0 problems. My own 5-word scan of the shipped page found only five dawn-3 echoes of logbook lines the player already sees, so JUDGE acceptance tests 4 and 5 pass.

**Dailies and unlocks key on the local date.** Date checks run:
- a 403-day sweep in New York and London: 0 gaps, 0 repeats, 58 distinct weekly casebooks, the four 2027 DST dates fine;
- a 20-year sweep: 0 failures.

**Accessibility checks pass.** axe reported 0 violations in every state, as anon at 390 and 360:
- start; Contents (with the colophon); How to play; Settings; Statistics; Story so far, empty and full;
- start card; hint sheet; reveal ask; counterfoil; both "The last page" cards; result.

The live regions announce each move once ("umbrella, hook 1, ruled out, row 1, column 1") and the win once. At 4× CPU throttle, input produced 0 long tasks.

**Visitor text is safe.** The "Leave a line" field stores at most 90 chars and renders through `textContent`; an `<img onerror>` payload showed as text. It never leaves the device and never enters the share. Only its author sees it, so the "Made by a visitor" label and a blocklist do not apply.

**Harness #35 is an artefact.** It measures `main.pz-stage`, which by design holds the canopy and the whole logbook. In my runs, line 1's 10 cells and the tools stayed in view:
- 360×640 anon frame 551: cells 335-428, tools 484-551 (compliance-first-anon-360x640.png);
- 390×844 frame 755: cells 416-514.

The ART DIRECTOR lens owns the remaining 551-px question: the band hides the kicker and hook.

**The six CORE-WORKAROUNDs are behaviourally safe:**
- card time: the +60 ms applies only when `feel.solve` was not skipped and motion is full;
- `.is-out`: a duplicate rule, harmless;
- journal sign and Short-mode open: the page builds its own journal and ignores core's Short show;
- `after.max`: hard-codes 90 and ignores CONFIG (fix 6);
- toolbar `role=region`: the one that could clobber a future core role (fix 11).

They are documented only in page/src and BUILD-NOTES, not in the artifact.

**The page fails on what this lens exists for: a stranger's remix.**
- The REMIX GUIDE promises every word is in `CONFIG.text`, but core words are not.
- The error box lacks the one button a remixer needs.
- Twelve CONFIG fields do nothing.
- Endings, the heart of the story, can only be edited or translated with a source folder the gallery copy does not have, and a translated label silently erases them.

My predictions for the owed remix test (55):
- Fail: 9 (add a timer, silently ignored); 5 (Spanish: core words and every ending stay English); 1 and 2 (space or Christmas: endings untouched or lost).
- Pass: 3 (easier, with an extra hook line, which loaded fine), 4 (brand colours: the theme swap works and the audit names fixes, but the canopy and nameboard art colours do not follow), 6, 7, 10.
- Request 8 (team game) is unlikely in minified GAME.

That is about 6/10. Fixes 3-7 lift it to the ≥8 the bar needs.

**Sizes.** The page is 284.86 of 300 KiB and the game part 124.89 of 140 (the brief's 125). The 22 KiB UI cap is stale for the reason given in fix 8. The 58 core-block warning is core's.

## Quality bar (COMPLIANCE rows)

| # | ★ | Lens | Status | Evidence |
|---|---|---|---|---|
| 1 | ★ | C | PASS | check-page: one index.html, `<!DOCTYPE html>`, 291,693 B, no thumb.png |
| 2 | ★ | C | PASS | check-page; read code: no fetch/XHR/WS outside core; only Google Fonts sheet + preconnects (index.html:43-45) |
| 3 | ★ | C | PASS | check-page clean; clipboard only in core Copy click; no audio |
| 5 | ★ | C | PASS | use() stubbed never-resolving: ready 143 ms, tap moved board, 0 use() calls; emu ready 324-612 ms |
| 6 |  | C | FAIL | storage throwing: no error, caps.save "memory", but no save line — `store` not passed to shell.init (game.js:22) |
| 7 | ★ | C | N/A | no hash or route builders; nothing encodes content in links |
| 8 |  | C | PASS | no `claude:capabilities` meta; nothing awaits use() |
| 9 | ★ | C | PASS | engine-test tripwire armed; test/run.js goldens byte-identical in Chromium; seeds via PZ.rng.seed('marrowby', GEN, …) |
| 10 | ★ | C | OWED | trademark search by a person (name-lint clean is not clearance) |
| 11 | ★ | C | PASS | name-lint 15 surfaces clean; guide, credits and share name only @puzzle |
| 13 | ★ | C | PASS | name-lint: only @puzzle MIT `/*! */` notices; nothing vendored |
| 14 |  | C | PASS | no word lists or quotes; story original; fonts from Google Fonts named in Credits |
| 15 |  | C | PASS | Contents colophon "Credits: … Fonts: Newsreader, Archivo, IBM Plex Mono." survives a copy (fix 9 completes it) |
| 16 |  | C | PASS | name-lint; read all copy: no claims, scarcity or email field |
| 17 | ★ | C | PASS | selfTest: every shift count 1 and every line needed; casebook proved at open; guide has no puzzle examples |
| 18 | ★ | C | PASS | selfTest two-sided T2 per shift; test/run.js 200/200 casebook weeks T2 two-sided |
| 19 | ★ | C | PASS | casebook p95 3.2 ms (max 10.4 at 6/3); 1,047 weeks 0 fails; no stored fallback (fix 12, remix-only risk) |
| 20 | ★ | C | PASS | PZ.rng.daily.key local date; 403-day sweep NY+London 0 gaps/repeats; DST 2027-03-14/28, 10-31, 11-07 ok |
| 23 | ★ | C | FAIL | 7 of 9 fault fixtures draw the box (field + fix, data-ready=1); none has "Copy for Claude"; bad `who`: no box |
| 25 |  | C | N/A | no par or target shown (time only) |
| 27 |  | C | PASS | 2 live regions in markup; 31 move announcements, 0 repeats; win announced once |
| 33 | ★ | C | PASS | axe 0 at start, mid-solve (hint, reveal ask), every dialog (14 surfaces in all) and result, anon 390 and 360 |
| 39 |  | C | N/A | not a letter-entry game |
| 46 |  | C | PASS | 0 rAF in 5 s idle (gather) |
| 52 | ★ | C | PASS | check-page order; guide 31 lines / 2,725 chars, ends with "Before you finish" (content truth: fix 7) |
| 53 | ★ | C | FAIL | ~30 core strings (Undo, Hint, Settings, Copy result, "row N, column N", "Nothing yet." …) not in CONFIG.text; no text passed (game.js:13/22/55/100) |
| 54 | ★ | C | PASS | shipped page: check no errors, no warnings, content lint 0, __qa lists empty (remix gaps: fixes 5, 6) |
| 55 | ★ | C | OWED | remix-test.mjs needs subagents; predicted ≈6/10 (fails 9, 5, 1, 2) |
| 56 |  | C | N/A | story game (T6/T8), not a content or maker template |
| 57 | ★ | C | PASS | Leave a line: textContent, capped 90, `<img onerror>` stays text; device-only, never shared |
| 58 | ★ | C | PASS | page 284.86 KiB ≤ 300 (warn); game part 124.89 ≤ 140; core sha eb149a169ad1e64a matches (159.96 KiB warn is core-side) |
| 59 |  | C | PASS | ready 143-612 ms desktop/emulator (real phone owed) |
| 60 |  | C | PASS | long-task observer at 4× CPU: 0 tasks > 50 ms on input (taps, hints, Check, Contents, casebook open/solve) |
| 61 |  | C | OWED | offline toggle not run; file:// solve made 0 requests after ready with fonts blocked |
| 67 |  | C | PASS | provenance "each shift solver-checked" is true (En.load proves on open); fix 9 adds "casebooks generated" |
| 68 |  | C | PASS | proposed: "A story deduction puzzle at a small railway station's lost-property window: read the night clerk's logbook and work out which hook holds each lost thing, whose it is and where it was found. Three night shifts, a practice page and a weekly casebook." |

## Premium craft (COMPLIANCE rows)

| # | Level | Status | Evidence |
|---|---|---|---|
| C34 | must | FAIL | Page-side: `answer()` breaks the standard win run and no adapted steps ship (fix 10). Core-side: no `seek`, `shots` or `metrics`. Seeded, ≤ 300 KB and no WebGL pass |

## Nits
- game.js:95 and :288 hard-code the ' · ' joiner. Move it into the format: `ui.night: "Night shift {n} · {title}"`.
- index.html:50 `#pz-app:empty::before{content:"Loading…"}` is an English literal; the template has the same.
- The art colours (`--cr`, `--nk`, `--br`, `--bu`, `--ha`, index.html:50) sit outside `CONFIG.theme`. A brand-colour remix leaves the nameboard cream and the ink green-black.
- `ui.carried` hard-codes "Marsh's hand" (story.js:36). A sealed `sign.name` "O. Marsh" is never checked against `story.cast`, so renaming the clerk gets 0 errors and a stub still reading "O. Marsh".
- The fault message "names "umbrella", which is not in this shift's sets." has no "Fix:" clause.
- The syntax-error box adds a second item, "ReferenceError: CONFIG is not defined", which is noise.
- Story so far shows the shift-1 recap right after shift 1, which is a STORY EDITOR call.
- "drawings" is generous for CSS art.
- Harness note: #35 picks `main.pz-stage` before `[role=grid]` because of selector order. Suggest letting a page declare its goal block with `data-pz-board`.

LENS VERDICT: NO-GO
