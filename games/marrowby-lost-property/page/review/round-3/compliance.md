# Critic report: Marrowby Lost Property (New) — GO (compliance lens; partial)

**Partial verdict: COMPLIANCE lens only (skill §3.4), round 3.** The other lenses report separately; the full verdict merges them.

**Page:** /home/user/puzzle/games/marrowby-lost-property/page/index.html (298,223 B) · **Evidence:** round-3/evidence/evidence.json + gather.log, plus my own runs: Playwright over file:// on scratch copies, the emulator on ports 6167/6168 (anon, 390, light), and the full suite run against the page's own shipped blocks · **Lenses:** COMPLIANCE · **Date:** 2026-12-11
**Scores (this lens's rows):** ★ 18/21 PASS, 1 N/A (7), 2 OWED (10, 55), 0 FAIL · non-★ 12/12 applicable (100%), 3 N/A, 0 FAIL · craft C34 (must): page side passes, core side fails (not counted) · story: not this lens
**Verdict:** GO (partial). Every ★ row in this lens passes or is on the human-only owed list, and round 2's one non-★ failure (61, offline) is closed.
- All 11 round-2 compliance fixes held.
- The names-kept engine is byte-for-byte the build of engine.js, and the full suite passes on it (234/234).
- Five remix-side fixes remain:
  - one is a regression: a shape error in `episodes` or `beats` now shows a raw TypeError;
  - the other four are CONFIG paths that fail silently or with a misleading message. The worst: a translated `text.story.of` empties the Contents menu.
- None of them reaches a player of the shipped page.

**Core-side (not counted):**
- 58: the core block is 159.9 KiB (warns above 150).
- pz-story is 23.2 KiB (warns above 20; it is counted in the game part).
- C34: `__qa` has no `seek`, `shots` or `metrics`.
- Core's type messages carry no "Fix:", e.g. "CONFIG.text.skipStory must be text of 1 to 18 characters. It is …".
- Override objects (`text.shell/input/save/story`) are bare objects in the SPEC, the same as in the template, so nothing type-checks their values (fix 1).
- The Contents "Shifts" heading wrap is core's markup.
- The syntax box's second "ReferenceError: CONFIG is not defined".

**Owed before public release:**
- 10: a same-day USPTO and TMview search for "Marrowby Lost Property" (classes 9/16/28/41/42), by a person.
- 55: the fresh-Claude remix test. This session cannot start subagents. My prediction: 8/10 now, 9/10 after fixes 1, 4 and 5.
- 59: one real mid-range phone run.

## Previous fixes (round 2, COMPLIANCE)

| R2 fix | Status | Evidence |
|---|---|---|
| 1 share font offline (61) | HELD | `.pz-share` is `font:500 14px/1.5 ui-monospace,Menlo,Consolas,monospace` (index.html:177). Offline after load, shift 1 and the casebook were solved with 0 requests and 0 errors (t-offline.cjs) |
| 2 remix check at 0 ms (★54, ★55) | HELD | emu-qa on the "parasol" copy: `VERDICT: FAIL … __qa.warnings (#54): CONFIG.episodes[1].beats[9].sealed no longer opens…` plus beats[10]. The shipped page's warnings are [] |
| 3 `text.story.struck` (★53) | HELD | A copy with `struck: "tachado:"` reads "tachado: " in the logbook. The marked-copy scan of 13 surfaces and the live region leaves no unreachable core word |
| 4 misspelt override keys (★54) | HELD | The 5-typo copy gives 5 warnings, each "Fix: did you mean …"; spelt right, they give "Deshacer", "columna 1" and "Se guarda aquí.". Values are still unchecked (new fix 1) |
| 5 names-kept GAME, page-only guide (★55, C34) | HELD | `function finale/result/journal/contents/morning` each occurs once. There are 0 hits for `page/src` or `assemble` in the page. Guide lines 31-32 are page-only |
| 6 endings: sign on text and the read snippet (★55) | HELD, with new gaps | The CONFIG header snippet (index.html:230-231) opens all 6 sealed endings. A text dawn-1 with `sign` shows Received by / Sign for it with 0 warnings. But the lifted `sign` is never checked (fix 2), and the lift breaks shape errors (fix 3) |
| 7 "Quieter" recipe (★54) | HELD | `story.mode: "short"` gives warnings [] and a last page of `ep.short` with Sign for it |
| 8 count workaround version-guarded | HELD | index.html:3683 `Y.version=="0.2.0"?…:j.note`. `PZ.story.version` is "0.2.0", and Contents reads "Story so far 0 of 7" (8 card beats, less the Reveal ending) |
| 9 `dark.well` in the guide | HELD | Guide line 17. Request-4 brand colours give 0 warnings in light and dark (t-brand4.cjs) |
| 10 repo budget checks (58) | HELD | run.js Sizes: game part 131.30 ≤ 137 KiB, CONFIG block 27,215 B ≤ 27 KiB, page 298,223 ≤ 307,200 B. JUDGE §3.15, §3.16 #10 and §3.17 #14 are re-based |
| 11 casebook warning (19) | HELD | "Casebook 2026-W50 could not be made: CONFIG.text.casebook.items needs at least 5 entries (rules.casebook.size). Fix: add more, or lower rules.casebook.size." (`places` names itself too) |
| Nits | 6 done, 1 declined | Done: engine.js:665 and the README say a story fault shows the box; the banner lists workarounds by function; story faults are listed once in `__qa.errors`; the credits name MIT and SIL OFL; the Translate recipe covers functions and articles; `after.max` above 90 warns. Declined (core guard): the syntax box's second ReferenceError. I accept that |

**Regressions and new risks:**
- **(a) Regression: CORE-WORKAROUND #8 (the `sign` lift, index.html:3519) runs before `P.load`.** As a result, `episodes: {…}` or `beats: {…}` now gives "TypeError: (e.beats || []).forEach is not a function" in place of core's "CONFIG.episodes[0].beats must be a list. It is an object." (fix 3).
- **(b) The same lift removes `sign` from every check** (fix 2).
- **(c) The names-kept engine is denser than round 2's** (about 700 indented lines → 284 lines of up to 160 characters). It is still usable: see "Owner's questions" and fix 4.
- **No size regression:** the page is 291.23 KiB (−1.7) and the game part 131.30 KiB (−1.7).

**Declined items (BUILD-NOTES "Round 2 fixes" → Declined):**
- **`--lab:58px` at 320: ACCEPT the decline.** The emulator's 320 FAIL is a harness artefact; details are under "Owner's questions".
- **Ticket E titles: KEEP.** No compliance check is affected:
  - uniqueness and the two-sided grade are proved on the logbook lines alone (selfTest, run.js "House shifts"); titles never reach the solver;
  - the 5-word leak test covers ending text, and the titles hold none.
- **Muted struck digit in dark; bigger phone lamps:** no compliance angle. Theme audit 0 in both modes, axe 0. This is the ART DIRECTOR's call.
- **Contents "Shifts" heading wrap:** it is core's markup, so it goes on the core-side list.

### Owner's questions (round-3 rulings)

**1. Can a later Claude with only the page follow the REMIX GUIDE and safely change CONFIG and, where the guide allows, the engine's SPEC, with the engine shipped names-kept? Yes, with one cheap repair (fix 4).**
- **The shipped engine block is exactly terser's names-kept output of engine.js.** I rebuilt it in scratch and it matched byte for byte. I then ran the full `test/run.js` against the page's own engine and CONFIG blocks in a scratch fake repo: **234/234**. That includes the purity rows, every proof, and goldens byte-identical in node and Chromium. The CONFIG block is byte-identical to story.js.
- **CONFIG is untouched:** commented and indented. 14 fault copies give the box with the field and Copy for Claude. In the real viewer the click reads "Copied" (compliance-fault-box-anon-390.png).
- **The SPEC is findable and editable.**
  - `const TEXT={title:40,…` is at index.html:3426, and `const SPEC=Object.freeze({` is a few lines below.
  - A new key `text.ui.team: "Team {n}"` plus `team:"30 n",` in the table gave 0 warnings.
  - "Team" without `{n}` gave the box "CONFIG.text.ui.team must keep {n}."
- **What is lost is the legend that explains the table's notation, and indentation.**
  - The legend is engine.js:602-604, a `//` comment, so it was stripped in round 2 too.
  - A new key without a table line gets "is not a setting this game reads. Did you mean "teach"?", which points away from the SPEC.
- **Restoring readability does not fit.** I measured terser beautify with indent 0: game part 138.33 KiB, over the 137 hard cap. So the dense build stays, and fix 4 adds a `/*!` legend (+210 B).

**2. CORE-WORKAROUNDs.** There are ten now; round 1 had six. All ten are listed by function in the GAME banner (index.html:3513-3517). Three carry inline `/*!` marks (index.html:90, 151 and 3646); the rest are marked in page/src.

| # | Workaround | Site | Safe when core fixes it? |
|---|---|---|---|
| 1 | toolbar landmark | :3547 | Yes: it changes only `role="group"` |
| 2 | Short mode opens the sealed ending | :3644 | Yes: idempotent |
| 3 | `cardAt` 800 + 60 ms | :3646-3647 | Yes: still 860 ms |
| 4 | `Y.chapter("")` filled by `Y.prose(…, YT)` | :3650 | Yes |
| 5 | `after.max` cap and warning | :3666 | Yes |
| 6 | the page's own journal and sign line | `journal()` | Yes |
| 7 | the Story so far count | :3683 | Yes, guarded by version. If 0.2.1 does not fix the count after all, Contents reads "0 of 8" |
| 8 | `.is-out` | :91 | Yes |
| 9 | kicker 12 px, h3 16 px | :151 | Yes |
| 10 | `sign` lift | :3519 | Works if core later accepts `sign`, but it is unvalidated and breaks shape errors: fixes 2 and 3 |

**3. Is 320 in scope for this page's gate rows?** Yes, for check 36 and JUDGE §3.17 test 1: no sideways scroll from 320, plus pinch zoom. Both pass (emu: hScroll false; the viewport meta allows zoom). ★37's 44 px is specified at 360 (JUDGE §3.16 #8, test 11), and at 320 the page meets it on a phone.
- In Playwright at 320×568 with mobile (overlay) scrollbars, the cells are **44×44**, 0 targets are under 44, and axe reports 0.
- The emulator's viewer draws a classic 15 px scrollbar, which leaves 305 px. At 305 the cells are 41×41: exactly the harness's "small 10/24".
- 41 px is also above the 24 px floor and WCAG 2.5.8.
- So no page fix is needed. If the owner wants the gather row green, fix the harness instead: measure 320 with overlay scrollbars, or at 320 plus the scrollbar width.

## Ranked fixes (COMPLIANCE, by player impact)

All five are tier 8 (remix). None reaches a player of the shipped page. Fixes 1, 2 and 5 reach the players of a remix.

Together they add about 1.3 KB:
- game part ≈ 132.6 KiB (target 135);
- page ≈ 299.5 kB (still under 300,000 B);
- CONFIG ≈ 27,375 B (cap 27,648).

1. **[8 · ★54, ★55 (remix 5, translate)] A translated function word loads clean, then empties the Contents menu.**
   - Evidence:
     - A copy with `story: { of: "{n} de {m}" }`, a natural translation, loads with 0 errors and 0 warnings.
     - Opening Contents throws "T.of is not a function" (core: "a game callback threw"). Contents then holds only How to play and Settings: no shifts, practice, casebook, Story so far, Statistics or Restart (compliance-contents-of-string-390.png).
     - `__qa.errors` gets the error only after that click, so emu-qa and `remix-test --emu` pass the copy.
     - The guide (line 15) and the CONFIG comment (index.html:333-334) say "a function stays a function", but nothing checks it.
     - Core has 9 such words. Only `story.of` breaks this page: `shell.alt/moves/hints/time` as strings played to the win and Statistics with 0 errors.
   - Fix, in src/game.js:28-31 (index.html:3529-3531). `cfg.text` is frozen, so a bad value cannot be dropped; fail to the box instead:
     - before `[['shell', C], …` add `const fb = [];`;
     - in `chk`, before `else if (o[x] && r[x] && typeof r[x] == 'object' …`, insert
       `else if (typeof r[x] == 'function' && typeof o[x] != 'function') fb.push('CONFIG.text.' + p + x + ' must stay a function, as in core: ' + r[x] + '. Fix: write it as one, keeping its arguments.');`
     - after the closing `});` of the forEach add `if (fb.length) return P.fail(fb, { app: APP, title: T.title });`.
     - Measured: +244 B (scratch pages/fixed-fncheck*.html).
   - Verify:
     - The "{n} de {m}" copy shows the box "CONFIG.text.story.of must stay a function, as in core: (n, m) => n + ' of ' + m. Fix: …" with Copy for Claude.
     - `of: (n, m) => n + " de " + m` reads "Story so far 0 de 7".
     - The 5-typo copy still gives 5 warnings, and the shipped page gives none.

2. **[8 · ★54, ★55 (remix 1, 2, 5: any ending made plain text)] A plain-text ending's `sign` is never checked, so a typo silently loses the signing.**
   - Evidence: the lift (index.html:3519, src/game.js:10) deletes `sign` before `P.load`, so neither core nor the page sees it. dawn-1 as `text:` with:
     - `sign: { plyer: true, lg: "You signed." }`: 0 warnings. The last page shows an empty "RECEIVED BY" stub and only "Close the logbook", and lamp 5 stays lit over a blank tag (compliance-sign-typo-lastpage-390.png).
     - `log: 5`: the journal prints "5".
     - a 140-character `log`: shown whole. seal.js caps sealed logs at 90.
   - Fix:
     - Replace src/game.js:10 with:
       ```js
       const SG = {}, SW = []; // CORE-WORKAROUND: core takes `sign` only inside a sealed ending; checked here, since core never sees it
       (Array.isArray(CONFIG.episodes) ? CONFIG.episodes : []).forEach((e, i) => e && Array.isArray(e.beats) && e.beats.forEach((b, j) => {
         if (!b || b.text == null || !b.sign) return;
         const s = b.sign, at = 'CONFIG.episodes[' + i + '].beats[' + j + '].sign';
         for (const k in s) if (!['player', 'name', 'log'].includes(k)) SW.push(at + '.' + k + ' is not a sign setting. Fix: use player: true with log: "…", or name: "…".');
         if (s.log != null && (typeof s.log != 'string' || s.log.length > 90)) SW.push(at + '.log must be text of at most 90 characters.');
         SG[e.id + '/' + b.id] = s; delete b.sign; }));
       ```
     - After the `const cfg = P.load(…)` line add `SW.forEach((w) => P.qa().warnings.push(w));`.
     - Measured: +446 B, which includes fix 3.
     - CONFIG header (story.js:229, index.html:229): `…keeps its sign line if you add sign: { … } to it.` → `…keeps its sign line if you add sign: { … } to it (player: true and log: "…" let the player sign; name: "…" signs for someone).`, about +85 B.
   - Verify:
     - The typo copy warns "CONFIG.episodes[1].beats[9].sign.plyer is not a sign setting. Fix: …", and the same for `lg`.
     - The 140-character copy warns "…sign.log must be text of at most 90 characters."
     - A correct sign, and the shipped page, give 0 warnings.

3. **[8 · ★23 · regression from CORE-WORKAROUND #8] A shape error in `episodes` or `beats` now shows a raw TypeError instead of the field.**
   - Evidence:
     - The practice's `beats: { … }` gives a box reading "TypeError: (e.beats || []).forEach is not a function" (compliance-fault-beats-typeerror-390.png).
     - `episodes: { x: 1 }` gives "TypeError: (CONFIG.episodes || []).forEach is not a function".
     - With the lift guarded, core names both: "CONFIG.episodes[0].beats must be a list. It is an object." and "CONFIG.episodes must be a list of 1 to 60 items. It is an object."
     - The box and Copy for Claude still appear, so ★23 holds. But guide line 42 promises a box "that names each field and its fix".
   - Fix: the `Array.isArray` guards in fix 2's code. Alone they cost +48 B: `(Array.isArray(CONFIG.episodes) ? CONFIG.episodes : []).forEach((e) => e && Array.isArray(e.beats) && e.beats.forEach(…))`.
   - Verify: both copies show core's messages (scratch `pages/fixed-sign-beatsobj.html` does).

4. **[8 · ★55 (remix 8), C34 · the names-kept engine] The shipped SPEC table has no legend, so a new `CONFIG.text` key reads as a typo.**
   - Evidence: see Owner's question 1.
     - `team: "Team {n}"` without a table line is dropped from cfg, with only "CONFIG.text.ui.team is not a setting this game reads. Did you mean "teach"?".
     - With `team:"30 n",` in the table it works.
     - The notation (`40`, `'?80'`, `'60 n'`, `'#7x12'`) is explained only in engine.js:602-604, which does not ship.
   - Fix:
     - engine.js:602-604 → `/*! SPEC: CONFIG.text, checked on load. 40 = up to 40 characters; '?80' may be empty; '60 n' must keep {n}; '#7x12' = 7 strings of up to 12. A new CONFIG.text key needs a line here, or check() drops it. */`. Measured: the engine builds to 39,382 B (+210 B), game part 131.50 KiB.
     - CONFIG header (story.js:232, index.html:232), before "Words a player reads…": `A new text key also needs a line in the engine's SPEC (search "/*! SPEC").` About +75 B.
   - Verify: `grep -c "/\*! SPEC" index.html` gives 1, and the `team` copy behaves as above.

5. **[8 · ★54, remix 5] An `np.labels` key that matches no label is silently ignored, and the hints go ungrammatical.**
   - Evidence:
     - With the key misspelt, or left as "Ticket E" after a translator renames the label, there are 0 warnings.
     - Shift 1 line 6's fact then reads "Ticket E's came fifth" instead of "the item on Ticket E came fifth" (`Engine.factText`).
   - Fix: in src/game.js, before `const storyOk = …` (index.html:3531), add:
     ```js
     for (const k in T.np.labels || {}) [...EPS.flatMap((e) => Object.values(e.sets)), ...Object.values(T.casebook)].some((l) => Array.isArray(l) && l.includes(k)) || P.qa().warnings.push('CONFIG.text.np.labels["' + k + '"] matches no label in any shift\'s sets, so it changes nothing. Fix: write the key as the label is written in sets.');
     ```
     Measured: +315 B.
   - Verify: the "Tiket E" copy gives that warning. The shipped page, and a key naming a casebook owner, give none.

## What compliance sees (COMPLIANCE lens)

**Platform.**
- One self-contained file: 298,223 B, starting with `<!DOCTYPE html>`, no capabilities meta.
- The only network use is the pinned Google Fonts sheet and its two preconnects (index.html:47-49).
- GAME has no fetch, storage, hash, `innerHTML` or clipboard calls. Its only clock read is `Date.now()` for spacing hint offers. ENGINE passes every purity row.
- Render-first: with `claude.use` never resolving, the page was ready in 146 ms with 0 `use()` calls, and a tap moved the board in 58 ms. In the emulator, ready took 371-597 ms.
- With storage throwing, the page shows "Progress isn't saved in this view. It lasts until you close the page." (`caps.save` "memory"), with 0 errors.
- At 4× CPU there were 0 long tasks on input: taps, lines, hints, Contents, and a casebook solve. The only long task is one 82 ms task at boot.
- Offline after load, shift 1 and the casebook solved with 0 requests.

**Correctness.**
- `seal.js --check`: 6 ok, 0 problems.
- The full `test/run.js`: 234/234 on the repo, and 234/234 again on the page's own shipped engine and CONFIG.
- JUDGE §3.17 test 4 holds: hint-only solves of the 4 stored shifts and 200 casebook weeks never name a hook.
- Test 5 holds:
  - the 5-word leak scan (244 phrases) hits only the five intended dawn-3 echoes of logbook lines;
  - before the solve there is no ending text in the DOM, the live regions or `__qa`;
  - localStorage holds no ending text after the solve;
  - `__qa` exposes only `answer` as a function;
  - the share line is "Marrowby Lost Property · Shift 1 · 0:17 · 1 hint · all five home" plus the curve.
- Dates: a 403-day sweep in New York, London and Auckland had 0 gaps and 0 repeats, with 58 distinct casebook weeks, ≤ 12 ms each. The 2027 DST dates are correct, and shift 2 reads "Opens after shift 1" once its date passes unsolved.

**Remix safety: what is good.**
- 14 fault copies draw the box with the field and Copy for Claude. Among them: a syntax error, an unknown `who`, a bad story mode, a bad date, a bad colour, a hook out of range, two solutions with a suggested line, and a hint that names a hook.
- Relabels warn at ready, and emu-qa fails them.
- Typo'd core words warn.
- The new-shift recipe works, and its lint names a set listed in hook order.
- `hints`, `timer`, `after.max`, `serial` and `story.mode` all take effect.
- Brand colours give 0 audit warnings in both modes.
- The GAME is findable by name. The engine's SPEC can be extended.

**Remix safety: what is still weak.** Four CONFIG paths fail silently, and one shape error lost its field name:
- `text.story.of` as a string (fix 1);
- a plain-text `sign` (fix 2);
- `episodes` or `beats` not being lists (fix 3);
- `np.labels` keys (fix 5);
- a new text key without a SPEC line (fix 4).

**Remix test 55, predicted:**
- Pass: 1, 2, 3, 4, 6, 7, 9 and 10. Relabels now warn, and endings can be read and rewritten with their sign.
- At risk: 5 (the Spanish translation, through fixes 1 and 5) and 8 (the team game: GAME and SPEC edits in dense code).
- That is about 8/10, and 9/10 after fixes 1, 4 and 5.

**Sizes.** All are under the owner's KiB caps (ruling 1):

| Part | Size | Cap |
|---|---|---|
| Page | 291.23 KiB (298,223 B) | 300 KiB. It is also 1,777 B under a decimal 300 kB |
| Game part | 131.30 KiB | 137 hard, 135 target |
| CONFIG block | 27,215 B | 27 KiB |
| Engine | 38.25 KiB | — |
| GAME JS | 26.48 KiB | — |
| Game CSS | 11.62 KiB | — |
| pz-story | 23.2 KiB | core-side warning |
| Core | 159.9 KiB | core-side warning; sha eb149a169ad1e64a matches |

**#35.** The board is still marked with `data-pz-board`, and the board is in view in every 360/390 matrix run.

## Quality bar (COMPLIANCE rows)

| # | ★ | Lens | Status | Evidence |
|---|---|---|---|---|
| 1 | ★ | C | PASS | check-page: one index.html, `<!DOCTYPE html>`, 298,223 B, no thumb.png |
| 2 | ★ | C | PASS | check-page clean; only the Google Fonts sheet and 2 preconnects (index.html:47-49); GAME/ENGINE have no fetch, XHR or WebSocket |
| 3 | ★ | C | PASS | check-page forbidden-API row clean; GAME has no clipboard (the box's Copy is core's, inside its click) |
| 5 | ★ | C | PASS | `use()` never resolves: ready 146 ms, a tap moved the board in 58 ms, 0 `use()` calls; emu ready 371-597 ms |
| 6 |  | C | PASS | Footer "Progress is saved on this device only."; storage throwing → memory line, 0 errors |
| 7 | ★ | C | N/A | No hash or route builders (GAME has no `location` or hash) |
| 8 |  | C | PASS | No `claude:capabilities` meta; nothing awaits `use()` |
| 9 | ★ | C | PASS | engine-test tripwire; 234/234 on the shipped engine, goldens identical in node and Chromium; seed `PZ.rng` with `rules.gen` |
| 10 | ★ | C | OWED | Trademark search by a person (name-lint clean is not clearance) |
| 11 | ★ | C | PASS | name-lint 15 surfaces; run.js strict name-lint including endings |
| 13 | ★ | C | PASS | name-lint: only @puzzle MIT `/*! */` notices (ENGINE banner names the vendored research code, MIT) |
| 14 |  | C | PASS | Casebook pools original; no quotes or word lists; fonts named with SIL OFL |
| 15 |  | C | PASS | Contents colophon: "Credits: words and CSS art by the @puzzle house (MIT). Fonts (SIL OFL): Newsreader, Archivo, IBM Plex Mono." |
| 16 |  | C | PASS | name-lint: no claims, scarcity or email field |
| 17 | ★ | C | PASS | selfTest: 4 stored episodes count 1, every line needed, no giveaway row order; run.js 200 casebook weeks unique; no puzzle examples in the guide or comments |
| 18 | ★ | C | PASS | selfTest: practice T2 in band T1-T2, three shifts T2 two-sided; run.js 200/200 weeks two-sided |
| 19 | ★ | C | PASS | Casebook ≤ 12 ms per week; 0 long tasks at 4×; a failure gives a field-named warning, hides the casebook, and the shifts play |
| 20 | ★ | C | PASS | `PZ.rng.daily.key`; 403-day sweep in NY/London/Auckland: 0 gaps or repeats; 2027 DST dates OK; shift unlocks on local date |
| 23 | ★ | C | PASS | 14 fault copies: box + field + 44 px Copy for Claude, `data-ready=1`; real viewer "Copied". The shape-error message regressed (fix 3) |
| 25 |  | C | N/A | No par or target shown |
| 27 |  | C | PASS | 2 live regions in the markup; live-region log: each move, card and morning line said once |
| 33 | ★ | C | PASS | axe 0 on 16 surfaces (emu, anon 390 light: start, 5 menu dialogs, start card, hint, Check, Reveal ask, counterfoil, 3 last pages, result, journal); dark 390/360 0 on 5 each; 320 start 0 |
| 39 |  | C | N/A | Not a letter-entry game |
| 46 |  | C | PASS | 0 rAF in 5 s idle (gather) |
| 52 | ★ | C | PASS | check-page order; guide 35 lines / 2,996 chars with "Before you finish"; its content is true (fix 3 restores line 42) |
| 53 | ★ | C | PASS | Marked-copy scan of 13 surfaces and the live region: every word reaches CONFIG.text; theme in CONFIG.theme; `/*PUZZLES*/` markers; 80 ids valid |
| 54 | ★ | C | PASS | `__qa` errors and warnings empty in every emu run; every Engine.SPEC path checked; override values, plain-text sign and np.labels unchecked (fixes 1, 2, 5) |
| 55 | ★ | C | OWED | No subagents; predicted ≈ 8/10 (5 and 8 at risk) |
| 56 |  | C | N/A | Story game, not a content or maker template |
| 57 | ★ | C | PASS | Leave a line: text nodes via `h()`, `maxlength` 90 plus `slice(0, mx)`, device only, never shared, shown only to its writer |
| 58 | ★ | C | PASS | Page 291.23 ≤ 300 KiB; game part 131.30 ≤ 137 (bar 140); core block byte-identical, sha matches (159.9 warning is core-side) |
| 59 |  | C | PASS | Ready ≤ 597 ms in the emulator (real phone owed) |
| 60 |  | C | PASS | 4× CPU long-task observer: 0 tasks on input; one 82 ms boot task |
| 61 |  | C | PASS | Offline after load: shift 1 and the casebook solved with 0 requests (round-2 FAIL closed) |
| 67 |  | C | PASS | How to play: "A computer solver checks every shift and makes the weekly casebook…"; true: load-time uniqueness proof, two-sided grades, casebook proved |
| 68 |  | C | PASS | Proposed: "Marrowby Lost Property is a story deduction puzzle at a small railway station's lost-property window: read the night clerk's logbook and work out which hook holds each lost thing, whose it is and where it was found. Three night shifts, a practice page and a weekly casebook." |

## Premium craft (COMPLIANCE rows)

| # | Level | Status | Evidence |
|---|---|---|---|
| C34 | must | FAIL (core-side, not counted) | Page side passes: `answer()` drives the standard win run (gather 4 PASS, owner and anon); seeded; 298,223 B; no WebGL. Core side: `__qa` has no `seek`, `shots` or `metrics` |

## Nits
- The guide is at 2,996 of 3,000 characters. Any later guide change needs a trim first; fixes 2 and 4 put their words in the CONFIG header and the engine instead.
- Core's length message for a too-long translated button ("CONFIG.text.skipStory must be text of 1 to 18 characters. It is …") has no "Fix:". Raise it as a core bug ("Fix: shorten it, or raise the number in the engine's SPEC").
- After fixes 1-5 the page is about 460 B under a decimal 300 kB. That is fine under ruling 1 (KiB), but keep it in mind if C34 is ever read in kB.
- Gather's ★26 auto row FAILs ("tab stops 4"), as it did in round 2. It belongs to PLAYTESTER, outside this lens, and is flagged so the merge does not miss it.
- Scratch for this lens is /tmp/claude-0/s/745098434361/scratchpad/critic-marrowby-lost-property-r3-compliance/:
  - test scripts `t-*.cjs` and `steps-r3.js`;
  - emulator results `emu-r3.json` (report /opt/frame-emulator/run/look-SUUktd/report.json);
  - the shipped-block suite log `run-shipped.log` (fake repo in `fakerepo/`);
  - the tested fix copies `pages/fixed-*.html`;
  - the engine build sizes in `sizes-eng.mjs`.

LENS VERDICT: GO
