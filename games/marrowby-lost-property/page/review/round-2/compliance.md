# Critic report: Marrowby Lost Property (New) — GO (compliance lens; partial)

**Partial verdict: COMPLIANCE lens only (skill §3.4), round 2.** The other lenses report separately; the full verdict merges them.

**Page:** /home/user/puzzle/games/marrowby-lost-property/page/index.html (299,930 B) · **Evidence:** round-2/evidence/evidence.json + gather.log, plus my own runs: Playwright file:// on scratch copies, and the emulator on ports 6167/6168 (anon, 390, light) · **Lenses:** COMPLIANCE · **Date:** 2026-12-11
**Scores (this lens's rows):** ★ 18/21 PASS, 1 N/A (7), 2 OWED (10, 55), 0 FAIL · non-★ 11/12 applicable (92%), 3 N/A, 1 FAIL (61) · craft C34 (must): page side passes, core side fails (not counted) · story: not this lens
**Verdict:** GO (partial). Every ★ row in this lens passes or is on the human-only owed list.
- Round 1's two ★ failures are closed: ★23 now has Copy for Claude, and ★53 core words can be changed from CONFIG.
- The page's rules, seals, dates, sizes and visitor text are clean.
- The remaining fixes are about remixing, not playing. The most important: the load-time remix check fires at 1,500 ms, after standard QA has already read `__qa`. As a result, a remix that has lost its endings passes emu-qa clean.

**Core-side (not counted):**
- 58: the core block is 159.9 KiB (warns above 150).
- C34: `__qa` has no `seek`, `shots` or `metrics`, in core or in the template.
- pz-story is 23.2 KiB (warns above 20).
- Core's `prose()` default text and `chapter()`, which takes no text (fix 3).
- `sign` is refused on a plain-text beat (fix 6).
- text.shell/input/save/story keys are unchecked, the same as in template.html:3101 (fix 4).

**Owed before public release:**
- 10: a same-day USPTO and TMview search for "Marrowby Lost Property" (classes 9/16/28/41/42), by a person.
- 55: the fresh-Claude remix test. This session has no subagents. My prediction: about 7/10 now, and 8/10 or better after fixes 2–6.
- 59: one real mid-range phone run.

## Previous fixes (round 1, COMPLIANCE)

| R1 fix | Status | Evidence |
|---|---|---|
| 1 save line (6) | HELD | Footer reads "Progress is saved on this device only." (emu start step). With storage throwing: "Progress isn't saved in this view. It lasts until you close the page.", `caps.save` "memory", 0 errors |
| 2 share time floors (66) | HELD | engine.js:470 uses `Math.floor`. The emu share line "…Shift 1 · 0:17 · 1 hint · all five home" matches the card |
| 3 core words in CONFIG.text (★53, ★55) | PARTLY | Marked-copy scan of 14 surfaces: every core word is reachable through `text.shell/input/save/story` except "crossed out:" (fix 3). Misspelt override keys are silently ignored (fix 4) |
| 4 Copy for Claude, story faults draw the box (★23) | HELD | 12 of 13 fault copies draw the box with field + fix + a 44-px Copy for Claude, with `data-ready=1` and state=error. Unknown `who`, a bad `story.mode` and a bad `serial.start` now show the box. Clicked in the real viewer, it reads "Copied" (compliance-fault-box-anon-390.png) |
| 5 load-time remix check (★55, ★54) | PARTLY | The "parasol" and "Tomas" copies warn "…beats[9].sealed no longer opens…", and a `says` that drops "Priya" gets a lint warning. But the warnings arrive at +1,500 ms: emu-qa on the parasol copy prints PASS with 0 warnings (fix 2) |
| 6 silently ignored fields | HELD | `hints:false` removes Hint and its setting. `timer:"shown"` shows "0:01" and a "Show timer" setting. `after.max:40` gives maxlength 40. Every `CONFIG.text` key is read by game.js or engine.js; the dead keys are gone |
| 7 REMIX GUIDE works page-only (★55, ★52) | PARTLY | Changing an ending to `text:` works: two last pages, 0 warnings. The `/*! == ENGINE ==` marker survives, and the save id is fixed. Still open: guide line 29 points at `page/src` and `assemble.mjs` (against owner ruling 9); a text ending silently drops `sign`; there is no way to read an ending in order to translate it (fixes 5, 6) |
| 8 bytes (58) | HELD (re-based by ruling 1) | Page 292.90 KiB ≤ 300. Game part 132.97 ≤ 137 hard (target 135). CONFIG 25.81 ≤ 27. UI 30.48 (js 20.23 + css 10.25), no separate cap. The "readable is about 141 KiB" claim is true only for `stripInline` (141.86); a names-kept build is 136.21 (fix 5) |
| 9 credits/provenance (15, 67) | HELD (changed per ruling 8) | How to play: "A solver checks every shift and makes the weekly casebook, so there is one answer and you never need to guess." This is true (see 67). Credits: "words and drawings by the @puzzle house. Fonts: …" |
| 10 `answer()` and the win run (C34, 4) | HELD | Gather win run PASS as owner and anon (rows 4 and 31). My emu anon run reached "All home", with focus on Copy result |
| 11 CORE-WORKAROUND notes | HELD, with a new risk | The GAME banner lists all 7 (it survives as `/*!`), and the toolbar role is now conditional (game.js:56). The new #7 (the Story so far count) subtracts unconditionally (fix 8) |
| 12 casebook fallback (19) | HELD | A copy with `text.casebook.items` cut to 3 warns "Casebook 2026-W50 could not be made: …"; shift 1 plays, and Contents hides the casebook (the message is vague: fix 11) |
| Nits | 3 done, 5 declined | Done: the unknown-label message now has "Fix:"; the syntax box is unchanged (core); harness #35 now uses `data-pz-board`. Declined, and I accept: the ` · ` joiner, "Loading…", the art colours outside the theme (but see fix 9 for `dark.well`), `ui.carried` naming Marsh. Still open: "drawings", credit licences (nits) |

**Regressions and new risks:**
- (a) The remix check (r1 fix 5) runs too late to be seen by the house QA tools (fix 2).
- (b) CORE-WORKAROUND #7 will undercount by one once core stops counting the Reveal ending (fix 8).
- (c) Story faults now stop play with the box, as round 1 asked. But engine.js:665 still says "a story fault turns the story off, never play" (nit).
- No size regression: page +8.0 KiB and game part +8.1 KiB, both within the re-based caps.

## Ranked fixes (COMPLIANCE, by player impact)

1. **[6 · 61] The result card fetches a font file after load; offline, the share curve falls back.**
   - Evidence: I let fonts load, went offline (Playwright `setOffline`) and solved shift 1 and the casebook. There were 0 errors, but one request came after the first frame: fonts.gstatic.com …/ibmplexmono/v23/-F6qfjptAgt5VM-kVkqdyU8n3twJwupkp-8tFQ.woff2, which failed with `net::ERR_INTERNET_DISCONNECTED`.
   - That file is Plex Mono's "symbols2" subset (unicode-range U+2500-259F). The curve "▂▃▄▅▆▇█" in `.pz-dlg .pz-share` (index.html:164, game.css:66, `font:… var(--o)`) requests it at the win. Online, the request lands mid-card.
   - Fix, either one (both measured: 0 requests offline):
     - (a) Warm the subset at load. Add to game.css: `.top::after{content:"▁";position:absolute;opacity:0;font:500 12px var(--o);pointer-events:none}` (+95 B; the look is unchanged).
     - (b) Set the share block in the system monospace: `font:500 14px/1.5 ui-monospace,Menlo,Consolas,monospace`.
     - The ART DIRECTOR lens should pick.
   - Verify: the offline run (scratch `t-offline.cjs`) shows `offlineRequests: []`.

2. **[8 · ★55, ★54] The load-time remix check fires after emu-qa reads `__qa`, so a remix that lost its endings passes QA clean.**
   - Evidence:
     - emu-qa on the "parasol" copy (umbrella → parasol in shift 1's sets and line 1) printed `PASS [] []` with 0 warnings. emu-qa's settle is 1,000 ms (emu-qa.mjs:74 `settleMs: 1000`).
     - Playwright shows the two warnings arriving at +1,500 ms (game.js:421, shipped as `},1500)` at index.html:3907).
     - `selfTest` and engine-test cannot see seals (README: selfTest is synchronous). So nothing in the remix-test scoring (`--emu`) catches a page whose last pages and sign line are gone.
     - I ran the same copy with a 0 ms delay: the warnings arrived 7–8 ms after ready. At 1× and 4× CPU there was no new long task (the only one is the existing 61–94 ms boot task).
   - Fix: game.js:421 `}, 1500);` → `}, 0);`. Keep the comment "once the page is idle".
   - Verify: emu-qa on a parasol copy FAILs and lists "CONFIG.episodes[1].beats[9].sealed no longer opens…". The shipped page still has `__qa.warnings` = []. My long-task script shows 0 long tasks on input.

3. **[8 · ★53] `text.story.struck` is ignored, so a translated page still says "crossed out:" to screen readers.**
   - Evidence:
     - The marked-copy scan left exactly one unmarked string: "crossed out:" (the hidden prefix of `~~last~~` and `~~leaving~~`).
     - A copy with `story: { struck: "tachado:" }` still reads "crossed out: " in `.lb s .pz-sr`, with 0 warnings.
     - Cause: game.js:162, 225 and 358 call `Y.prose(x)`, so core falls back to its default (`prose(text, T = TEXT)`, core/src/story.js:179).
   - Fix:
     - After game.js:9, add `const YT = { ...Y.TEXT, ...T.story };`.
     - Pass it in all three places: `Y.prose(L.says, YT)`, `Y.prose(b.text, YT)` and `Y.prose(p.text, YT)`. Cost: about 40 B.
     - In the CONFIG comment (story.js:102-103, index.html:304-305), change `story (Story so far when empty)` → `story (Story so far when empty; struck: what a screen reader says before a crossed-out word)`.
     - File a core bug: `chapter(text)` takes no text.
   - Verify: the `tachado:` copy reads "tachado: " in the logbook.

4. **[8 · ★54, ★55] Misspelt keys in text.shell/input/save/story are silently ignored, and the CONFIG comment does not say where the key names are.**
   - Evidence:
     - A copy with `shell: { setings: "Ajustes", actions: { undoo: "Deshacer" } }, input: { colum: … }, save: { devise: … }, story: { emtpy: … }` loaded with 0 warnings, and everything stayed English.
     - The same copy spelt correctly showed "Deshacer", "columna 1" and "Se guarda aquí.".
     - The SPEC makes these four keys bare objects (engine.js:628). The template has the same gap (template.html:3101).
   - Fix, after game.js:22:
     ```js
     [['shell', C], ['input', PZ.input.TEXT], ['save', PZ.state.TEXT], ['story', Y.TEXT]].forEach(([k, ref]) => {
       const chk = (o, r, p) => { for (const x in o) if (!(x in r)) P.qa().warnings.push('CONFIG.text.' + p + x + ' is not one of core\'s words, so it changes nothing.' + (P.near(x, Object.keys(r)).replace(' Did', ' Fix: did') || ' Fix: delete it.')); else if (x == 'actions' || x == 'rows') chk(o[x], r[x], p + x + '.'); };
       chk(T[k], ref, k + '.'); });
     ```
     That is about 0.35 KiB. Then story.js:102 → `// core's own words; keys as in PZ.shell.TEXT, PZ.input.TEXT, PZ.state.TEXT and PZ.story.TEXT (search "const TEXT"); a value that is a function there must stay a function`.
   - Verify: the typo copy lists 5 warnings, each with "Fix: did you mean …". The shipped page has none.

5. **[8 · ★55, C34; owner rulings 1 and 9] GAME ships mangled, though a names-kept build fits; guide line 29 points at repo files.**
   - Evidence, the shipped side: the GAME block is 4 lines of mangled code (index.html:3904-3907, up to 7,935 chars a line), so a gallery remixer cannot find `finale` or `result`.
   - Evidence, the measurements (scratch `sizes.mjs`):

     | Build | GAME | Game part | Note |
     |---|---|---|---|
     | `stripInline` | 29.12 KiB | 141.86 KiB | the builder's figure |
     | terser `{compress:false, mangle:false, format:{comments:/^!/, max_line_len:160}}` | 23.46 KiB, 175 lines | 136.21 KiB | page 296.14 KiB |

     The names-kept copy played to "All home" with 0 errors and 0 warnings (pages/named-ui.html). Ruling 1 defines readable as "names … kept, whitespace may be tidy"; this build keeps the names but drops the comments.
   - Evidence, the guide: index.html:28-29 says "with the source folder, edit page/src and run assemble.mjs". Ruling 9 says not to point at repo files.
   - Fix, the build:
     - assemble.mjs:20 (the MIN branch) → `minify(src, { compress: false, mangle: false, format: { comments: /^!/, max_line_len: 160, ecma: 2020 } })`, and drop the `const`→`let` replace.
     - Optionally drop the two preconnects (index.html:44-45, 127 B) to reach 136.09.
   - Fix, the guide: replace lines 28-29 with:
     ```
     New rules go in "== ENGINE ==" (pure: no DOM, no Math.random, no Date). "== GAME ==" is the page (names kept,
       comments stripped): find a function by name (finale, result, journal); keep its CONFIG reads.
     ```
   - The page today is 299,930 B, only 70 B under a decimal "300 KB" (the C34 wording), but 7.1 KiB under the ruling's 300 KiB. The names-kept build is 303,247 B: the owner should confirm that KiB is the unit.
   - If the owner keeps mangling, write instead: `"== GAME ==" is minified: change behaviour only through CONFIG.`
   - Verify: check-page shows a game part ≤ 137 KiB and a page ≤ 300 KiB; `grep -c "function finale" index.html` gives 1; the win run passes as owner and anon.

6. **[8 · ★55] The guide's path for endings silently loses the sign line, and an ending cannot be read in order to translate it.**
   - Evidence:
     - The plain-ending copy shows two last pages and no "Received by / Sign for it". The shipped dawn-1 shows `[Turn the page] [Not yet / Sign for it] [Close the logbook]` (emu).
     - Adding `sign` to a text beat warns "beats[9].sign is not a beat setting. Fix: delete it." (core).
     - So any remix that relabels or translates (requests 1, 2 and 5) loses shift 1's signing, shift 3's "O. Marsh" stub, and shift 3's last lamp going out (JUDGE §3.17 #7).
     - The guide says "translate", but the only copy of the text is sealed.
     - This console snippet opens any ending (tested on dawn-1 and dawn-3):
       `e = CONFIG.episodes[i]; r = Engine.load(e, Engine.band(CONFIG.episodes, i), CONFIG.text); PZ.story.open(beat.sealed, Engine.solutionKey(r.puz, r.puz.solution))`
   - Fix:
     - (a) In the CONFIG header comment (story.js:1-3), add `To read a sealed ending (spoilers): in the console, e = CONFIG.episodes[i]; r = Engine.load(e, Engine.band(CONFIG.episodes, i), CONFIG.text); PZ.story.open(<beat>.sealed, Engine.solutionKey(r.puz, r.puz.solution)).` That is about 190 B; CONFIG is 25.81 of 27 KiB.
     - (b) Replace guide lines 21-22 with:
       ```
         Endings are sealed to the answer (the comment atop CONFIG shows how to read one). To change one, replace
           sealed: "…" with text: "…" (a blank line splits pages); text has no sign line (shift 1 Sign for it, shift 3
           last lamp). Keep every label in sets as written, or sealed endings stop opening.
       ```
     - (c) File a core bug: allow `sign` on a plain-text beat.
   - Cost of the guide changes: fixes 5, 6 and 9 together come to 2,996 chars and 34 lines once these trims are made:
     - line 9: drop `, "Last Lamp"`;
     - line 10 → `Skip the "== CORE pz-core" and "== STORY pz-story" blocks when reading; never edit them.`;
     - line 11 → `Edit with a whole CONFIG line as old_text: bare keys such as title: also occur in the core.`;
     - lines 14-15 → `text.ui: page buttons; text.hints: hint rungs; text.shell / input / save / story: core's own words (Undo, Settings, the save line, "row 1, column 1"; keys as in the core's TEXT objects).`;
     - line 18 → `the cast (names are signed as written)`;
     - line 25 → `Never list a set in hook order or its reverse.`;
     - line 26 → `…<title>, claude:search. Ids stay ASCII. Sets labels: see Endings.`;
     - line 27: drop `; the weekly casebook has no story`.
   - Verify: check-page #52 shows ≤ 3,000 chars and ≤ 40 lines (I measured 2,996/34 on a scratch copy); the console snippet opens dawn-3.

7. **[8 · ★54 via the guide's checklist] The "Quieter" recipe gives a warning.**
   - Evidence: a copy with `story.mode: "short"` gives `__qa.warnings` = ["CONFIG.episodes[0].short is missing, so short mode shows the default solve line. Fix: add one sentence of at most 90 characters."]. Guide line 27 offers this recipe, and checklist item 5 wants warnings empty.
   - Fix: story.js:120 (three-hooks) → add `short: "There. You'll be fine on your own.",`. Or, if the STORY EDITOR lens prefers no last page after practice, make the guide say "give the practice a short: line too".
   - Verify: the short-mode copy shows `__qa.warnings` = [], and mode "off" stays [] (it is [] today).

8. **[8 · ★55, core upgrade] CORE-WORKAROUND #7 (the Story so far count) breaks when core fixes the count.**
   - Evidence: game.js:377 `j.note.replace(/\d+$/, (n) => n - (ep.beats || []).some((b) => b.on == 'revealed'))` always subtracts. Core counts every card beat (core/src/story.js:279). Once core stops counting the Reveal ending, Contents reads "0 of 6" for shift 1. The other six workarounds are safe if core fixes them:
     - the toolbar role is now guarded;
     - the sealed open, the `.is-out` rule and the after.max cap are idempotent;
     - the card time keeps 860 ms;
     - the page builds its own journal.
   - Fix: `const note = j && (Y.version == '0.2.0' ? j.note.replace(/\d+$/, (n) => n - (ep.beats || []).some((b) => b.on == 'revealed')) : j.note);`. That is +26 B. File the core bug.
   - Verify: the shipped Contents shows "Story so far 0 of 7" (emu menus). A copy with `PZ.story` stubbed to version 0.2.1 shows core's own note.

9. **[8 · ★55, remix requests 1, 2 and 4] `theme.dark.well` stays green under a new theme.**
   - Evidence: in a copy with the request-4 colours (band #00205B, fill #E4002B) there are 0 warnings in light and dark. But in dark the open line's well is still `oklch(.24 .025 165)` green under a navy canopy (compliance-remix-brand-dark-390.png). The guide's theme line names five inputs only (index.html:16).
   - Fix: guide line 16 → `band (the canopy, stays dark), tile (paper), ink, fill (a ringed hook), glow (morning);` plus a new line `dark.well, the open line in dark mode: re-tint it to match band.` This is counted in fix 6's total.
   - Verify: a remixer following the guide re-tints it, and the dark screenshot shows no green well.

10. **[8 · 58] The budget checks in the repo still test the old caps.**
    - Evidence:
      - test/run.js "Sizes" passes "game part with the UI and frame at their caps (… + 22 + 3.5) within the brief's 125 KiB (122.3 KiB)". That number is not the page's; the shipped game part is 132.97. The same row prints "CONFIG 25.2 KiB (brief cap 24.2) OVER".
      - JUDGE §3.15, §3.16 #10 and §3.17 #14 still say 125 and 22.
    - Fix:
      - In test/run.js's size section, measure `page/index.html` the way check-page does (page minus the `pz-core` block), and gate at 137 with a warning above 135. Gate CONFIG at 27.
      - Add one line under JUDGE §3.15: "Re-based by the owner, 2026-12-11: game part ≤ 137 (target 135), page ≤ 300, CONFIG ≤ 27, no separate UI cap."
    - Verify: run.js prints "game part 132.97 KiB ≤ 137".

11. **[8 · 19, remix request 6] The casebook warning names a core internal, not the field to fix.**
    - Evidence: "Casebook 2026-W50 could not be made: PZ.rng.sample: k must be an integer, 0 to the length (got 5) Fix: check CONFIG.text.casebook and rules.casebook."
    - Fix: game.js:120 →
      ```js
      const n = R.casebook.size, few = ['items', 'owners', 'places'].filter((k) => T.casebook[k].length < n);
      P.qa().warnings.push('Casebook ' + week() + ' could not be made: ' + (few.length ? 'CONFIG.text.casebook.' + few.join(', ') + ' needs at least ' + n + ' entries (rules.casebook.size). Fix: add more, or lower rules.casebook.size.' : x.message));
      ```
    - Verify: the 3-item copy names `items` and the number 5.

## What compliance sees (COMPLIANCE lens)

**Platform.**
- The page is one self-contained file: 299,930 B, starting with `<!DOCTYPE html>`.
- Its only network use is the pinned Google Fonts sheet and its two preconnects.
- The GAME block has no fetch, storage, hash or HTML sinks; its only browser API is the clipboard, inside the Copy for Claude click.
- It renders first: with `claude.use` never resolving, it was ready in 139 ms, a tap moved the board in 72 ms, and there were 0 `use()` calls.
- No capability meta.
- Storage failure shows core's memory line with 0 errors.
- At 4× CPU there are 0 long tasks on input, including taps through the remix check; the only long task is one 93 ms task at boot.
- Offline after load the game plays to the win and the casebook, apart from the late font file in fix 1.

**Correctness.**
- `node test/run.js` passed 232/232, with goldens byte-identical in Chromium.
- `node authoring/seal.js --check`: 6 ok, 0 problems.
- The shipped CONFIG is byte-identical to story.js, and the engine to `stripInline(engine.js)`.
- JUDGE §3.17 test 4 passes: hint-only solves of the 4 stored shifts (selfTest) and 200 + 24 casebook weeks give 0 Where/Why lines that name a hook.
- Test 5 passes:
  - the 5-word leak test is clean (192 phrases);
  - my static scan of the page finds only the five intended dawn-3 echoes of logbook lines;
  - a live scan of the DOM, `__qa`, localStorage and the live regions at start and with one hook left finds 0 hits;
  - `__qa` exposes only `answer` as a function, and it returns selectors;
  - the share names nobody.
- Dates: a 403-day sweep in New York, London and Auckland had 0 gaps and 0 repeats across 58 casebook weeks, with 0 failures and at most 11 ms per week. The four 2027 DST dates are fine.

**Remix safety: what is now good.** A Claude with only the page can safely change CONFIG:
- 12 fault fixtures draw the box with field, fix and Copy for Claude, including story faults. In the real viewer the click gives "Copied".
- Changing an owner or label warns that the sealed endings no longer open.
- A line that drops a name gets a lint warning.
- The guide's new-shift recipe works, and its errors name a concrete line to add ("…add a line such as "The lamp post find came fourth."").
- `hints`, `timer`, `after.max` and `serial` all take effect.
- Request-4 brand colours give 0 audit warnings in both modes.

**Remix safety: what is still weak.** Two hazards are silent:
- the seal warning fires after standard QA reads (fix 2);
- misspelt override keys produce no warning (fix 4).

Three paths are lossy or unexplained:
- a text ending drops the sign line;
- an ending cannot be read in order to translate it;
- `dark.well`.

GAME is unreadable to a page-only remixer, although a names-kept build fits under the hard cap (fix 5).

My prediction for the owed test 55:
- Fail: 8 (team game: there is no GAME path) and 5 (Spanish: the silent typos, "crossed out:", endings it cannot read).
- At risk: 1 and 2 (relabels drop endings, and QA says PASS).
- Pass: 3, 4, 6, 7, 9 and 10.
- That is about 7/10. Fixes 2–6 make 1, 2 and 5 pass, which gives at least 8.

**The seven CORE-WORKAROUNDs.** All are listed in the surviving `/*!` banner. Six are safe if core fixes them; #7 is not (fix 8). The banner says each is "marked where it is", but only 2 of the 7 inline marks survive the build (nit).

**Sizes.** These are under the owner's re-based caps:

| Part | KiB | Cap |
|---|---|---|
| Page | 292.90 | 300 |
| Game part | 132.97 | 137 (target 135) |
| CONFIG | 25.81 | 27 |
| UI (js 20.23 + css 10.25) | 30.48 | none |
| Engine | 48.34 | — |
| pz-story | 23.22 | — |

The lens brief's "UI 24.6 against 22" no longer applies (ruling 1).

**#35.** This is no longer a harness artefact. `data-pz-board` marks line 1's rows, and every 360/390 run has the board in view; at 390×592 the rows sit at y 337–450.

## Quality bar (COMPLIANCE rows)

| # | ★ | Lens | Status | Evidence |
|---|---|---|---|---|
| 1 | ★ | C | PASS | check-page: one index.html, `<!DOCTYPE html>`, 299,930 B, no thumb.png |
| 2 | ★ | C | PASS | check-page; GAME grep: no fetch/XHR/WS; only the Google Fonts sheet + 2 preconnects (index.html:44-46) |
| 3 | ★ | C | PASS | check-page clean; clipboard only in the Copy for Claude click (game.js:431-433) and core Copy |
| 5 | ★ | C | PASS | `use()` never resolves: ready 139 ms, tap moved the board in 72 ms, 0 `use()` calls; emu ready 316-542 ms |
| 6 |  | C | PASS | footer "Progress is saved on this device only."; storage throwing → memory line, 0 errors |
| 7 | ★ | C | N/A | no hash or route builders (GAME has no `location`/hash) |
| 8 |  | C | PASS | no `claude:capabilities` meta; nothing awaits `use()` |
| 9 | ★ | C | PASS | engine-test tripwire; run.js goldens identical in Chromium; casebook seed `PZ.rng.seed('marrowby', rules.gen, …)` |
| 10 | ★ | C | OWED | trademark search by a person (name-lint clean is not clearance) |
| 11 | ★ | C | PASS | name-lint, 15 surfaces; run.js strict name-lint including endings |
| 13 | ★ | C | PASS | name-lint: only @puzzle MIT `/*! */` notices |
| 14 |  | C | PASS | no third-party lists or quotes; casebook pools original; fonts from Google Fonts, named |
| 15 |  | C | PASS | Contents colophon "Credits: words and drawings by the @puzzle house. Fonts: Newsreader, Archivo, IBM Plex Mono." (licences: nit) |
| 16 |  | C | PASS | name-lint: no claims, scarcity or email field |
| 17 | ★ | C | PASS | selfTest + run.js: 4 stored shifts count 1, every line needed, no giveaway row order; 224 casebook weeks unique; guide has no puzzle examples |
| 18 | ★ | C | PASS | 3 shifts two-sided at T2, practice T2 in band T1-T2; run.js 200/200 casebook weeks two-sided |
| 19 | ★ | C | PASS | casebook ≤ 11 ms (58 weeks × 3 time zones); generation failure → warning, casebook hidden, shifts play |
| 20 | ★ | C | PASS | `PZ.rng.daily.key`; 403-day sweep NY/London/Auckland: 0 gaps or repeats; 2027 DST dates OK |
| 23 | ★ | C | PASS | 12 fault copies: box + field + fix + 44-px Copy for Claude, data-ready=1; emu click "Copied"; a misspelt key warns |
| 25 |  | C | N/A | no par or target shown |
| 27 |  | C | PASS | 2 live regions in the markup; card and move announcements once (my live-region capture) |
| 33 | ★ | C | PASS | axe 0 on 16 surfaces as anon at 390 light (emu): start, 5 menu dialogs, card, hint, reveal ask, counterfoil, 3 last pages, result, journal; dark 390/360 0 |
| 39 |  | C | N/A | not a letter-entry game |
| 46 |  | C | PASS | 0 rAF in 5 s idle (gather) |
| 52 | ★ | C | PASS | check-page order; guide 32 lines / 2,982 chars with "Before you finish" (content: fixes 5, 6, 9) |
| 53 | ★ | C | PASS | marked-copy scan of 14 surfaces reaches every word through CONFIG.text; one residual, "crossed out:" (fix 3) |
| 54 | ★ | C | PASS | check and lint 0 on the shipped page; emu `__qa` lists empty; override keys unchecked, as in the template (fix 4) |
| 55 | ★ | C | OWED | no subagents; predicted ≈7/10 (fails 8 and 5; 1 and 2 at risk) until fixes 2-6 |
| 56 |  | C | N/A | story game, not a content or maker template |
| 57 | ★ | C | PASS | Leave a line: `textContent`, maxlength 90 (a 120-char paste keeps 90), `<img onerror>` stays text with 0 img nodes; device only, never shared |
| 58 | ★ | C | PASS | page 292.90 ≤ 300; game part 132.97 ≤ 140 (ruling: 137); core sha eb149a169ad1e64a matches (159.9 warn is core-side) |
| 59 |  | C | PASS | ready ≤ 542 ms in the emulator (real phone owed) |
| 60 |  | C | PASS | 4× CPU long-task observer: 0 tasks on input (taps through the remix check, lines, hints, Contents, casebook solve) |
| 61 |  | C | FAIL | offline after load plays to the win, but the win requests Plex Mono "symbols2" for the share curve (fix 1) |
| 67 |  | C | PASS | How to play: "A solver checks every shift and makes the weekly casebook…"; true (En.load proves on open, selfTest two-sided, casebook proved) |
| 68 |  | C | PASS | proposed: "Marrowby Lost Property is a story deduction puzzle at a small railway station's lost-property window: read the night clerk's logbook and work out which hook holds each lost thing, whose it is and where it was found. Three night shifts, a practice page and a weekly casebook." |

## Premium craft (COMPLIANCE rows)

| # | Level | Status | Evidence |
|---|---|---|---|
| C34 | must | FAIL (core-side, not counted) | Page side passes: `answer()` drives the standard win run (gather 4/31 PASS, owner and anon); seeded; 299,930 B; no WebGL. Core side fails: `__qa` has no `seek`, `shots` or `metrics` (core config.js and template: 0 hits) |

## Nits
- engine.js:665 says "a story fault turns the story off, never play", but the page now shows the box (game.js:21-22). Update the comment, and the README's wiring note.
- The GAME banner says CORE-WORKAROUNDs are "each marked where it is", but only index.html:84 and :3906 survive the build. Write "each marked in page/src", or use `/*! */` for all seven.
- `__qa.errors` lists each story fault twice: once from core's `load` and once from the page's `fail`.
- Credits: name the licences, e.g. `Credits: @puzzle (MIT). Fonts (SIL OFL): Newsreader, Archivo, IBM Plex Mono.`. "drawings" is generous for CSS art.
- The "Translate" recipe should mention two things:
  - core TEXT values that are functions (`story.of`, `input.blanks`, `input.help.values`) must stay functions;
  - gendered articles go through `text.np.labels` or a shift's `np`.
- `story.after.max` above 90 is capped without a word (a CORE-WORKAROUND documented only in page/src).
- The syntax-error box still adds "ReferenceError: CONFIG is not defined" (core guard; declined; accepted).
- Scratch for this lens: /tmp/claude-0/s/745098434361/scratchpad/critic-marrowby-lost-property-r2-compliance/
  - test scripts `t-*.cjs`, `steps-r2.js`, `sizes.mjs`;
  - the proposed guide, `guide-proposed.txt` (2,996 chars, 34 lines);
  - the remix copies in `pages/`.

LENS VERDICT: GO
