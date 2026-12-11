# Critic report: Marrowby Lost Property (New) — GO (COMPLIANCE lens; partial)

**This verdict is partial: COMPLIANCE lens only (skill §3.4), round 4, the final check.** The other lenses report separately, and the full verdict merges them.

**Page:** /home/user/puzzle/games/marrowby-lost-property/page/index.html (300,076 B, core 0.2.1, pz-story 0.2.1) · **Evidence:** round-4/evidence/evidence.json + gather.log + matrix-report.json. My own runs:
- emulator on ports 6137/6138: matrix re-run, axe on 16 surfaces, the translated fault box;
- Playwright over file:// on scratch copies;
- `seal.js --check`, and `test/run.js` both on the source and with `--page-engine`.

**Lenses:** COMPLIANCE · **Date:** 2026-12-11

**Scores (this lens's rows):**
- ★: 18/21 PASS, 1 N/A (7), 2 OWED (10, 55), 0 FAIL.
- Non-★: 12/12 applicable (100%), 3 N/A, 0 FAIL.
- Craft C34 (must): the page side passes; the core side fails (not counted).
- Story: not this lens.
- **Whole-page non-★ gate, all lenses: 26/26 applicable (100%; the gate needs 24).** See the table below.

**Verdict:** GO (partial). Every ★ row in this lens passes or is on the human-only owed list, and every non-★ row passes.
- The 0.2.1 migration left no `CORE-WORKAROUND`, and no regression in a compliance row.
- Check 5 is settled as PASS. My matrix re-run had 16/16 runs ready in 350–734 ms. The gather's 1,911 ms was the viewer: 1,870 ms, then the page 41 ms after it.

**Core-side (not counted):**
- 58: the core block is 159.9 KiB (warns above 150; the sha 727679b6156952b1 matches).
- pz-story is 23.9 KiB (warns above 20; fails above 24; 82 B spare).
- C34: `__qa` has no `seek`, `shots` or `metrics`. 0.2.1 declined them: "the core block has no room".
- Core's type messages carry no "Fix:". Examples: "CONFIG.story.after.max must be a whole number from 1 to 90.", "…must keep {n}."
- The shell toolbar speaks an Undo or Redo only if the handler returns a string (fix 2).
- In forced colours the cursor ring and the hint ring look alike (core 0.2.2 backlog, per ruling).

**Owed before public release (by a person; every lens):**
- **10 ★**: a same-day USPTO + TMview search for "Marrowby Lost Property" (classes 9/16/28/41/42), logged with date and links.
- **55 ★**: the fresh-Claude remix test, 10 requests, needing ≥ 8/10. This session cannot start subagents. My prediction is 9/10, with request 8 (team game, a dense GAME edit) at risk.
- **59**: one real mid-range phone run, covering ready ≤ 1 s and the 320 px cell check PLAYTESTER asked for. ART DIRECTOR's C27 p95 frame time can ride on the same run.
- PLAYTESTER (round 3, still open): one real first-time player, timed on the practice and on shift 1 (★47, C18).
- ART DIRECTOR (round 3, still open):
  - the human half of C33: show the 390 shot to one stranger;
  - the gallery's real 1200×630 capture.
- At publish (not a test): paste the row-68 description below.
- Not owed:
  - 33 beyond the start: axe ran on 16 surfaces;
  - 60 and 61: I tested both;
  - the blind look-alike test (ruling: no `shots/blind/`).

## Previous fixes (round 3, COMPLIANCE)

| R3 fix | Status | Evidence |
|---|---|---|
| 1 function words stay functions (★54, ★55) | HELD, extended for 0.2.1 | run.js fixtures: `of: "{0} de {1}"` passes, and Contents reads "0 de 7"; `"{n} de {m}"` warns; `5` gives the box. My copies: `feel.unit: 5` gives the box "…must be a function, as in core: …, or text with {0}, {1}…"; `input.help.range: "{a} a {b}"` warns; `config.claud` warns "did you mean "claude"" (index.html:3558-3561) |
| 2 a plain-text ending's `sign` is checked | HELD | A copy with `sign.log: 5` warns "…sign.log must be text of at most 90 characters. Fix: shorten it." (index.html:3545-3548). A plain dawn-1 with `sign` shows Received by, Sign for it, and tag 5 "you", with no lift (0.2.1 accepts it) |
| 3 `Array.isArray` guard (★23) | HELD | run.js C3: "CONFIG.episodes[0].beats must be a list. It is an object." No TypeError |
| 4 the SPEC legend | HELD | `/*! SPEC: CONFIG.text` appears once (index.html:3453); the CONFIG header points to it (index.html:232-233) |
| 5 orphan `np.labels` keys | HELD | run.js C5 passes (index.html:3562) |
| R3 regressions (a) shape error, (b) unchecked `sign` | CLOSED | As fixes 3 and 2 |
| Nits | 1 done, 3 open | Done: the syntax box no longer adds the second ReferenceError. Open: the guide is still at 2,996/3,000; core's length message still has no "Fix:" (core-side); the page moved from 460 B under a decimal 300 kB to **76 B over** (see the nits) |

**Declined items and rulings (BUILD-NOTES "The coordinator's rulings"):**
- **(b) The fifth tag reads "Ticket E": verified.** It does so after Skip story (gather win-anon-step-after-copy.png), in Off mode, after Reveal, and on a plain-text ending with no sign.
- **(c) and (d): accepted.** Not re-raised.
- **(a) The result sheet's `!important`: accepted as an override, but the ruling's own check fails in one state.**
  - When "The last page is in Story so far." shows (after Skip story, Not yet, or Escape on a last page), the figures sit under the actions. That is fix 1.
  - Tour P measured only the path without the note.

**0.2.1 workaround sites (lens notes): each is now core's, and each is safe.**

| Old site | On 0.2.1 | Evidence |
|---|---|---|
| card time | `F.solve(…,{cardAt:860,hold:420})`, core cap 1,200 | the source, and core's `cardMax: 1200` |
| `.is-out` CSS | core's global `.is-out{opacity:0}` | index.html:2211; no copy in game.css |
| `after.max` | core error at 1–90 | a copy with max 120 shows the box "CONFIG.story.after.max must be a whole number from 1 to 90." |
| journal sign | core's journal carries `sign` | emu journal: "…You signed for the seed tr…" |
| Short mode open | core's `short-end` carries `sign` | Short mode: shift 1 shows Sign for it; shift 3 shows "Received by O. Marsh", lamp 5 out with "O. Marsh"; run.js M.17 passes |
| toolbar `role=region` | `.pz-play` region "Progress and tools" holds the meter, tools and controls; the footer stays outside; `.pz-side` is complementary | emu landmarks list; axe 0 |
| `sign` lift, Story so far count, `Y.chapter` words, kicker and h3, forced-colours primary, Copy for Claude | core's | Story so far: 0 of 7, then 7 of 7 after a solve, 2 of 7 after Reveal. A struck word on a plain last page reads "tachado:". The box's Copy for Claude reads "Copiado" in the real viewer |

## The 0.2.1 migration checks asked for

1. **No stale `CORE-WORKAROUND`: PASS.**
   - 0 hits in the page, page/src, engine.js, story.js, test/run.js, README.md, STORY-NOTES.md and authoring/. Only BUILD-NOTES' history mentions it.
   - No dead copies are left: there is no `.pz-sub`, `h3`, `ButtonText`, `.is-out` or `pz-copy` rule in game.css, and no `copyForClaude`, `SG[` or `Y.version` in the page.
2. **The new core text keys can be overridden from CONFIG: PASS.** Engine.SPEC has `feel:null, config:null` (index.html:3471). My t-keys copies:
   - **`shell.panel`**: "Progreso y herramientas" renames the `.pz-play` region.
   - **`input.help.alt` / `input.help.range`**: "Mayús+" and "{0} a {1}" change `helpText`.
   - **`feel.unit`**: "{0} u{1}" and a function both work.
   - **`config.claude/copied/select/ask`, plus `heading` as "{0}"**: the real viewer shows "No se pudo abrir Marrowby Lost Property", then "Copiar para Claude" → "Copiado" (compliance-fault-box-es-390.png); the copied text starts "Arregla:".
   - All of these give 0 warnings. A misspelt key warns with "did you mean"; a named slot warns; a number gives the box.
   - On this page `help.alt`, `help.range` and `feel.unit` never reach the screen: the values x and o clash with no read key, and the result uses the short clock. Translating them is harmless.
3. **The REMIX GUIDE still matches the page: PASS, with two stale phrases** (fix 3):
   - Lines 14-15 say "a function stays a function". Under 0.2.1 the page accepts `{0}`/`{1}` text, and its own CONFIG comment (index.html:336) says so.
   - The core-words list omits `config`, the error box.
   - Every other claim held when tested:
     - markers;
     - `hints: false` (no Hint button) and `timer: "shown"` (a clock);
     - Short and Off modes;
     - plain-text endings with and without `sign`;
     - relabels warn "sealed no longer opens…";
     - `finale`, `result` and `journal` each occur once;
     - the read-a-sealed-ending snippet opens dawn-1/2/3 and helped-3;
     - the box names the field, with Copy for Claude.

## Whole-page non-★ gate (all lenses)

**26 applicable / 26 PASS = 100%.** The 90% gate needs 24 of 26, so the page has 2 rows of slack.
- 5 rows are N/A: 25, 39, 56 (C) and 44, 49 (P).
- The P and A rows are carried from those lenses' round-3 reports. Where I re-tested a row this round, the evidence says so. A different round-4 verdict from those lenses overrides mine.

| # | Lens | Status | Evidence (round 4) |
|---|---|---|---|
| 6 | C | PASS | footer "Progress is saved on this device only."; with storage throwing: "Progress isn't saved in this view…", 0 errors |
| 8 | C | PASS | no `claude:capabilities` meta; 0 `use()` calls |
| 14 | C | PASS | casebook pools are original; fonts named with SIL OFL |
| 15 | C | PASS | Contents colophon: "Credits: words and CSS drawings by the @puzzle house (MIT). Fonts (SIL OFL): …" |
| 16 | C | PASS | name-lint: no claims, scarcity or email |
| 21 | P | PASS (re-tested) | reload with the final card up: the last page opens 922 ms after the reload (t-reload.cjs); round 3's FAIL is closed |
| 22 | P | PASS (re-tested) | reload mid-play: the Hooks page's marks are identical (10 marked), moves 19 → 19, Undo on |
| 24 | P | PASS | run.js Hint ladder 23/23; Where/Why name no hook (7/17/27/27 hints, casebook 200/200); a wrong mark goes to the mistake rung |
| 27 | C | PASS | 2 live regions in the markup; each move, card and morning line said once (emu log); toolbar Undo is silent (fix 2, core-side) |
| 31 | A | PASS | gather reduced run PASS; the reduced win shows the end state (reduced-owner-step-win.png) |
| 32 | A | PASS | forced colours: board, lamps, marks and the primary edge all read (critic-owner-step-forced-colors.png) |
| 34 | P | PASS | `timer: "hidden"`; gather "timer shown by default: false" |
| 36 | A | PASS (re-tested) | my matrix at 320 ×4: no h-scroll, small targets 0/24; zoom allowed |
| 40 | P | PASS | gather burst: 20 taps → 20 moves |
| 42 | P | PASS | card at 860 (`cardAt:860`); Reveal: "With help, every item is back on its hook…", line "Every item is home, with help." |
| 45 | P | PASS | Check is opt-in; "1 of your marks disagrees with the logbook." (emu); `ui.notQuite` |
| 46 | C | PASS | gather: 0 rAF in 5 s idle |
| 48 | P | PASS | `text.rule` is 90 words; the worked example is the practice, proved by selfTest |
| 50 | P | PASS | round-3 P, unchanged code: 90 s / 6-undo offers, ≤ 1 per 2 min, ≤ 3; purist switch |
| 51 | P | PASS | round-3 P; a finished shift lands on "Next shift…" + chip (BUILD-NOTES tour L) |
| 59 | C | PASS | ready 350–734 ms (emu), 160–260 ms (headless); real phone owed |
| 60 | C | PASS | 4× CPU: 0 long tasks on input (16 taps + casebook solve); one 120 ms boot task |
| 61 | C | PASS | offline after load: shift 1 and the casebook solved with 0 requests |
| 65 | A | PASS | "Shift 1" kicker; dated shifts in Contents; credits in the colophon |
| 67 | C | PASS | "A computer solver checks every shift and makes the weekly casebook…": true (load-time uniqueness, two-sided grades, 200/200 weeks) |
| 68 | C | PASS | proposed description below |

## Ranked fixes (by player impact)

Fixes 1 and 2 reach players of the shipped page, but neither is a COMPLIANCE gate row. Fix 3 is remix-side. Together they add about +137 B: the page goes to about 300,213 B (293.2 KiB), and the game part to about 133.26 KiB.

1. **[3 · phone fit · owner ruling (a); ART DIRECTOR/PLAYTESTER rows, not COMPLIANCE] When "The last page is in Story so far." shows, the figures sit under the actions on phones.**
   - The note shows after Skip story, Not yet, or Escape on a last page.
   - Evidence, real viewer:
     - win-owner-step-after-copy.png (390×592): Time, Hints and Crossings-out are hidden behind Close, Copied and Story so far.
     - win-anon-step-after-copy.png (anon frame): the labels show, but their values are under the buttons.
     - reduced-owner-step-win.png: the same.
   - Measured at sheet scroll 0 (t-sheet.cjs, fallback fonts), how far the figures run below the top of the actions:
     - 390×592: +38 px;
     - 360×551 and 390×551: +19 px;
     - 360×640: +2 px.
     - Without the note: −16, +3 and −33 px.
     - Tour P never measured the note: it adds 35 px between Leave a line and the figures (index.html:3701, src/game.js:383).
   - Fix (+40 B, measured): when the ending is not "with help", the note takes the line's place, so the sheet keeps the no-note geometry. In src/game.js:382-383, replace
     `shell.win({ kicker: …, title: T.winTitle, line: B.hp || B.rv ? T.helpedLine : T.winLine,`
     `body: h('div', '', lr, tale && m != 'off' && !ep.practice && (S.sk || cut || (sg && sg.player && B.sg != 1)) && h('p', 'pz-note', U.lastPageKept)), curve: c,`
     with
     `const kp = tale && m != 'off' && !ep.practice && (S.sk || cut || (sg && sg.player && B.sg != 1)), hp = B.hp || B.rv;`
     `shell.win({ kicker: …, title: T.winTitle, line: hp ? T.helpedLine : kp ? U.lastPageKept : T.winLine,`
     `body: h('div', '', lr, hp && kp && h('p', 'pz-note', U.lastPageKept)), curve: c,`
   - Copy: the title "All home" is followed by "The last page is in Story so far." That is STORY EDITOR's call. The fallback is to put the note after the curve: `(cv || d.querySelector('.pz-stats')).after(note)`.
   - Verify:
     - Tour P with Skip story, and again with Not yet: the figures end above the actions at 320×568, 360/390×551, 390×592, 360×640 and 390×844.
     - Leave a line stays in view.
     - The scratch prototype pages/proto-keptline.html gives exactly the no-note numbers at all six sizes (compliance-sheet-kept-note-390x592.png is the "before").
2. **[3 · 27, screen reader; core-side behaviour, page opt-in] The toolbar Undo and Redo change the board silently.**
   - Evidence (t-said2.cjs, live-region log):
     - a tap, then Undo, then Redo on the toolbar announce nothing;
     - Ctrl+Z on the grid announces "Undone".
     - Core's shell echoes a toolbar handler's result only when it is a string (index.html:2660). The page's `on.undo` and `on.redo` return booleans (index.html:3570, src/game.js:56).
     - 0.2.0 behaved the same, so this is not a regression.
   - Fix (+101 B, measured), in src/game.js:
     - before `const shell = PZ.shell.init(` add `const IW = PZ.config.text('input', PZ.input.TEXT, T.input);`
     - line 56 → `on: { undo: () => { done || won || hist.undo() && PZ.input.echo(IW.undo); }, redo: () => { done || won || hist.redo() && PZ.input.echo(IW.redo); }, hint: () => hintStep() },`
     - The words come from CONFIG (`text.input.undo/redo`), and the caption keeps the goal line.
     - Returning the string instead (+67 B) also works, but it replaces the goal line with "Undone".
     - File the core side for 0.2.2: the toolbar should treat `true` as `T.undo`/`T.redo`, as the grid command does (index.html:2042).
   - Verify: the toolbar Undo says "Undone" and Redo says "Redone" once each; the caption still reads "Find each lost thing's hook, owner and place." (scratch pages/proto-undo.html does).
3. **[8 · ★52, ★55] Two guide phrases are stale under 0.2.1.**
   - Evidence: index.html:14-15 (src/guide.txt:7-8) say "text.shell / input / save / story … a function stays a function".
     - 0.2.1 lets a function word be `{0}`/`{1}` text. The page accepts it, and its CONFIG comment (index.html:336) says so.
     - The list leaves out `config`, the error box, which a translator would miss.
   - Fix (−4 characters, so the guide stays at 2,993/3,000), in guide.txt:7-8:
     - replace `text.shell / input / save / story: core's own words (Undo,` + newline + `    Settings, the save line, "row 1, column 1"; keys as in the core's TEXT objects; a function stays a function).`
     - with `text.shell / input / save / story / config: core's words (Undo,` + newline + `    the save line, the error box; keys as in core's TEXT objects; a function may be text with {0}, {1}).`
   - Verify: check-page reports the guide ≤ 3,000 characters and ≤ 40 lines.

## What compliance sees (COMPLIANCE lens)

**Platform.**
- One file: 300,076 B, doctype first. The only network use is the pinned Google Fonts sheet and its two preconnects (index.html:47-49).
- CONFIG, ENGINE and GAME have no fetch, storage, `innerHTML`, clipboard, `location` or dialog calls. ENGINE's one "Math.random" is in its banner comment. GAME's `Date.now()` only spaces hint offers and cards; its one `new Date(…T12:00:00Z)` reads the weekday of a local date key.
- Render-first:
  - with `claude.use` never resolving: ready in 160–260 ms, 0 `use()` calls, and a tap moved the board in 58–89 ms;
  - in the emulator: 16/16 runs ready in 350–734 ms, each 28–106 ms after the viewer.
- At 4× CPU: 0 long tasks on input.
- Offline after load: 0 requests.

**Correctness.**
- `seal.js --check`: 6 ok, 0 problems.
- `test/run.js`: 243/243 on the source, and 243/243 with `--page-engine`, with goldens byte-identical in node and Chromium.
- Hint-only solves name no hook: house shifts 7/17/27/27, casebook 200/200.
- The 5-word leak scan (244 phrases) hits only the five intended dawn-3 echoes.
- Before the solve there is no ending text in the DOM, the live regions or `__qa` (its only function is `answer`). Storage holds no ending text.
- The share line is "Marrowby Lost Property · Shift 1 · 0:18 · 1 hint · all five home" plus the curve.
- Dates: a 403-day sweep in New York, London and Auckland had 0 gaps or repeats, with 58 distinct weeks at ≤ 11 ms each. The 2027 DST dates are correct.

**Remix safety.**
- 17 fault copies show the box with the field and core's 44 px Copy for Claude, and 3 more warn and play on. The syntax box no longer adds the ReferenceError.
- Relabels and cast renames warn "sealed no longer opens…".
- Brand colours give 0 audit warnings in light and dark.
- `serial` dates, `hints`, `timer`, and the Short and Off modes all take effect.
- Plain-text endings with `sign` work on core alone.
- With only the page, a later Claude can change shift text, owners, dates, theme and words, including core's.
- No CONFIG field is silently ignored. The exceptions are the two nits below: a function given for a core word that is plain text, and `sign.player`'s type.

**Sizes** (owner caps in KiB):

| Part | Size | Cap |
|---|---|---|
| Page | 300,076 B (293.04 KiB) | 300 KiB (7,124 B spare) |
| Game part | 133.12 KiB | 137 hard, 135 target |
| CONFIG | 27,488 B | 27 KiB (160 B spare) |
| pz-story | 23.9 KiB | core-side |
| Core | 159.9 KiB | core-side |

**#35:** gather PASS, and the board is in view in all 16 of my matrix runs (compliance-matrix-anon-light-360.png).

## Quality bar (COMPLIANCE rows)

| # | ★ | Lens | Status | Evidence |
|---|---|---|---|---|
| 1 | ★ | C | PASS | check-page: one index.html, `<!DOCTYPE html>`, 300,076 B, no thumb.png |
| 2 | ★ | C | PASS | only the Google Fonts sheet and 2 preconnects (index.html:47-49); 0 requests offline after load |
| 3 | ★ | C | PASS | check-page forbidden APIs clean; GAME has no clipboard (Copy for Claude and Copy result are core's, inside a click) |
| 5 | ★ | C | PASS | `use()` never resolves: ready 160–260 ms, tap → board 58–89 ms; emu re-run 16/16 ready 350–734 ms (gather's 1,911 = viewer 1,870 + 41) |
| 6 |  | C | PASS | save line on screen; storage throwing → memory line, 0 errors |
| 7 | ★ | C | N/A | no hash or route builders (no `location` in GAME) |
| 8 |  | C | PASS | no `claude:capabilities` meta; nothing awaits `use()` |
| 9 | ★ | C | PASS | engine-test tripwire; 243/243 on the shipped engine; goldens identical in node and Chromium; seeds from `PZ.rng` with `rules.gen` |
| 10 | ★ | C | OWED | a person's same-day trademark search (name-lint clean is not clearance) |
| 11 | ★ | C | PASS | name-lint: 15 surfaces clean; run.js Names 7/7 |
| 13 | ★ | C | PASS | name-lint `/*! */` notices MIT only; the ENGINE banner names the vendored research code (MIT) |
| 14 |  | C | PASS | casebook pools original; no quotes or word lists; fonts with SIL OFL |
| 15 |  | C | PASS | Contents colophon lists the MIT words and drawings and the three OFL fonts |
| 16 |  | C | PASS | name-lint: no claims, scarcity or email field |
| 17 | ★ | C | PASS | selfTest: 4 stored episodes, count 1, every line needed; casebook 200/200 unique; no puzzle examples in the guide |
| 18 | ★ | C | PASS | practice T2 in band T1-T2; three shifts T2 two-sided; 200/200 weeks two-sided |
| 19 | ★ | C | PASS | casebook p90 3.7 ms, max 10.7; failure → named warning, casebook hidden, shifts play |
| 20 | ★ | C | PASS | `PZ.rng.daily.key`; 403-day sweep in 3 time zones, 0 gaps or repeats; 2027 DST OK; shift unlock on local date |
| 23 | ★ | C | PASS | 17 fault copies: box + field + Copy for Claude, `data-ready=1`; real viewer "Copiado" (compliance-fault-box-es-390.png) |
| 25 |  | C | N/A | no par or target shown |
| 27 |  | C | PASS | 2 live regions in the markup; moves, cards and morning said once; toolbar Undo silent (fix 2, core-side) |
| 33 | ★ | C | PASS | axe 0 on 16 emu surfaces (anon light 390); dark 390 and 360: 0 on 5 surfaces each |
| 39 |  | C | N/A | not a letter-entry game |
| 46 |  | C | PASS | gather: 0 rAF in 5 s idle |
| 52 | ★ | C | PASS | check-page order; guide 35 lines and 2,996 characters with "Before you finish"; true but for two stale phrases (fix 3) |
| 53 | ★ | C | PASS | GAME literal scan: only owner-facing validation messages and class names; 80 ids valid; `/*PUZZLES*/` markers |
| 54 | ★ | C | PASS | `__qa` errors and warnings empty in 16 + 1 emu runs; new core keys checked (typo, named slot, wrong type) |
| 55 | ★ | C | OWED | no subagents in this session; predicted 9/10 (8 at risk) |
| 56 |  | C | N/A | story game, not a content or maker template |
| 57 | ★ | C | PASS | Leave a line: text nodes only, `maxlength` 90 plus `slice`; `<img onerror>` stays text, 0 img, no XSS; device-only, never shared, seen only by its writer |
| 58 | ★ | C | PASS | page 293.04 ≤ 300 KiB; game part 133.12 ≤ 137 (bar 140); core block byte-identical and sha matches (159.9 warning is core-side) |
| 59 |  | C | PASS | emu ready ≤ 734 ms; a real phone is owed |
| 60 |  | C | PASS | 4× CPU long-task observer: 0 on input; one 120 ms boot task |
| 61 |  | C | PASS | offline after load: shift 1 and the casebook solved, 0 requests |
| 67 |  | C | PASS | How to play: "A computer solver checks every shift and makes the weekly casebook, so there is one answer…": true |
| 68 |  | C | PASS | Proposed: "Marrowby Lost Property is a story deduction puzzle at a small railway station's lost-property window: read the night clerk's logbook and work out which hook holds each lost thing, whose it is and where it was found. Three night shifts, a practice page and a weekly casebook." |

## Premium craft (COMPLIANCE rows)

| # | Level | Status | Evidence |
|---|---|---|---|
| C34 | must | FAIL (core-side, not counted) | Page side passes: `answer()` drives the win run (gather win PASS as owner and anon), seeded, one file, no WebGL. Core side: `__qa` has no `seek`, `shots` or `metrics` (0.2.1 declined them) |

## Nits (the owner decides which to fund)

**Size and budget headroom.**
- The page is **300,076 B: 76 B over a decimal 300 kB**. C34 reads "≤ 300 KB". It is within the owner's KiB ruling. Fixes 1-3 add about 137 B more.
- Headroom for later edits: CONFIG has 160 B, the guide 4 characters, pz-story 82 B (core-side).

**Checks that are still loose.**
- A function given for a core word that is plain text passes silently, and the button then shows the function's source. Example: `config.claude: () => "Copiar"`. The fix is one more branch in the check at index.html:3559.
- `sign.player` is not type-checked: `"yes"` passes, and acts as true.

**Documentation.**
- The SPEC legend (index.html:3453-3455) does not say that `null` means "core's words, checked against core's TEXT". BUILD-NOTES says the legend covers `feel` and `config`, but only the table and the README do.

**Core-side (file these for core).**
- `after.max` above 90 now stops the whole page with "must be a whole number from 1 to 90." The message has no "Fix:".
- Core's length and placeholder messages have no "Fix:" either.

**For the merge.**
- The gather's ★26 auto row FAILs ("tab stops 4"), as in rounds 2-3. It is PLAYTESTER's row and outside this lens.

**Scratch:** /tmp/claude-0/s/745098434361/scratchpad/critic-marrowby-lost-property-r4-compliance/
- scripts: `t-*.cjs`, `steps-r4.js`, `steps-fault4.js`;
- emulator JSON: `emu-matrix.log`, `emu-axe.json`, `emu-fault.json`;
- suite logs: `run-full.log`, `run-page-engine.log`, `seal-check.log`;
- the tested fix prototypes: `pages/proto-keptline.html` and `pages/proto-undo.html`.

LENS VERDICT: GO
