# Critic report: Lantern Beds (New) — GO (partial: COMPLIANCE lens only)

**Page:** /home/user/puzzle/games/lantern-beds/page/index.html (303,414 B) · **Evidence:** /home/user/puzzle/games/lantern-beds/page/review/round-3/evidence/evidence.json, plus this lens's own runs, all in /tmp/claude-0/s/745098434361/scratchpad/critic-lantern-beds-r3-compliance/:
- `test/run.js`: 1513/1513 in 18 groups, 46.1 s (run.log).
- `node tools/make-first-light.js` (make-first-light.out), plus a Node grade of tutorial 1 and the SPEC example (ex.js).
- 24 CONFIG faults on scratch copies (faults.log, faults2.js).
- An axe sweep on file:// with every http(s) request aborted: 15 states × 390 light, 390 dark and 1240 light. Also high contrast light and dark, and forced colours, at start, the "Stuck?" toast, a clash and the win (axe-sweep.log, axe-hc2.log).
- Friend links on a fresh and a returning device, at 320, 360, 390 and 1240 (links.log, returning.js).
- Long tasks at 1× and 4× CPU, with a 4× CPU profile (longtask.log, prof.js).
- Storage throwing, `claude.use()` never resolving, reload, a 91 s fake clock, the live-region log, New moon offline, and four time zones (probes.log, render-first.js).
- Core's words in translated copies (given.js), and what `theme.tile` paints (tile.js).
- emu-qa on ports 6147/6148, owner and anon, 390 light (emu.json).

**Lenses:** COMPLIANCE (§3.4) only, so **this verdict is partial** · **Date:** 2026-12-11

**Scores (this lens's rows only):**
- ★ 19/21 PASS (0 FAIL; 2 OWED, 10 and 55, both on the human-only list).
- Non-★ 12/12 applicable PASS (100%; 3 N/A: 25, 39, 56).
- Craft must C34 0/1 (core/template-side).
- Story: not this lens.
- **The 90% non-★ gate across all lenses** (owner's request; table at the end): 28/28 applicable non-★ rows pass on the evidence I could check (100%). The gate needs 26 of 28, so the page can absorb at most 2 non-★ failures from the other lenses.

**Verdict:** GO (partial). Every compliance gate row passes, and all five round-2 fixes held. The provenance line is true for the new tutorial 1: the tool reproduces it byte for byte. What is left is four remix papercuts. The worst one: a translated copy still speaks English "given", "row" and "column" on every square, because `text.given` does nothing.

**Core-side (not counted):**
- 58: the core block is 159.9 KiB, over its 150 warn line and under its 160 fail line. It is byte-identical to dist, and the banner sha256 eb149a169ad1e64a matches a recomputation.
- C34: `__qa` has no `seek`, `shots` or `metrics`. The template lacks them too.
- Core's own words for each square ("given", "row", "column", "flagged") live in `PZ.input.TEXT`, behind an empty override object. Core 0.2.1 ("core words from CONFIG") should ship them filled in. The page-side half is fix 1.
- The CORE-WORKAROUND audit: 8 are marked, each scoped and safe (index.html:99, 157, 191, 4330, 4472, 4528, 4548, 4735). The Copy tick shows only in core's success branch (index.html:2914). One workaround is unmarked: `night()` (fix 3). The 4330 workaround is safe in English, but it is what makes `text.given` dead in translations (fix 1).
- axe's best-practice `region` rule (not WCAG) flags the meter, caption, toolbar and controls. It is not counted.

**Owed before public release:**
- 10: a same-day USPTO and TMview search for "Lantern Beds", done by a person.
- 55: the fresh-Claude remix test. This lens cannot spawn subagents. Request 5, "Translate to Spanish", will score Intent 1 until fix 1 lands.
- 59: one run on a real mid-range phone.
- 60: a re-measure of the "Tonight's garden" tap on that phone.

## Previous fixes (round 2 compliance report)

| R2 fix | Check | Status | Evidence now |
|---|---|---|---|
| 1. The broken-link message was hidden by `.lb-quiet` | 57, 65, 45 | HELD | 4 broken codes on a fresh device open t:first-light with the `.lb-bad` line under the board (index.html:4795). It is in view at 320×568 (y 452–495), 360×551 (492–535), 390×592 (551–573) and 1240×752 (697–719), and it stays after a move. axe finds 0 violations, and the line is spoken once. compliance-broken-link-line-390x592.png |
| 2. Tonight's board was built on the tap (181 ms at 4×) | 60 | HELD | It is now prefetched at idle (index.html:4743-4746, 4797-4798). At 1×: 0 long tasks on the tap in 6/6 runs, tap → daily in 48–82 ms, and 0 long tasks in load + idle. At 4×: 113, 127, 137 and 196 ms (214 in round 2). Idle rAF is 0, and the same board opens (d:2026-12-11, 64 cells). |
| 3. The provenance line was untrue | 67 | HELD | index.html:366 uses my wording. See "Provenance, re-verified" below. |
| 4. The Translate recipe left out the tutorial names | ★52, ★55 | HELD | index.html:25 "the tutorial names". The guide is 33 lines and 2,980 characters. |
| 5. The compactor wrote "T 1" | 23, 54 | HELD | `grep -c 'T \${'` gives 0. A copy with the tier changed says "is graded T1, outside T2 … Or set tier: 1." A copy with lane 0 at size 10 says "asks for T1 at size 10 … use tiers T2–T5". |
| Nit: `teamFeatures` comment | 54 | HELD | index.html:407 "true changes nothing here (no team features are built)" |
| Nit: engine version | 9 | HELD | engine.js:38 and index.html:2957 both say `VERSION='1.1.0'` |
| Nit: status literal while New moon builds | ★53 | HELD | `text.ui.making` (index.html:374), used at index.html:4747 |
| Nit: a broken link on a fresh device skipped the tutorials | 51 | HELD | It opens `t:first-light` with the line. A returning device keeps its saved t:lone-bed (with its move) and shows the line. |
| Nit: translators cannot find core's words | ★53, ★55 | NOT HELD, and worse than I thought | `text.given` is dead, and row and column stay English (fix 1) |
| Nit: JUDGE.md sizes | spec | NOT HELD | JUDGE.md:229-230 and 250 still say UI ≤ 28 KiB and game part ≤ 120 KiB. JUDGE.md:58 still puts the bed tints in `theme.light`. |
| Copy for Claude English literals | ★53 | Accepted (unchanged) | index.html:4820-4832 runs when CONFIG may be unreadable |

**Declined items:** the builder declined nothing in this lens this round. The two "For the owner" items (Reveal draws hollow lanterns; the given's ring sits under the conflict outline) belong to PLAYTESTER and ART DIRECTOR.

**Regressions from the round-3 changes (none fail a row):**
1. **`theme.light` bed tints are now silently ignored** (fix 2). The night board deleted them, but core's API, JUDGE.md:58 and any older copy still put them there.
2. **`night()` is a new core workaround without the marker** (fix 3).
3. **`theme.tile`'s comment, "the squares", is now plainly untrue** (fix 4). Every square wears a night bed tint in both modes.
4. Outside the page: `test/run.js` still labels tutorial 1 "ships the gap-2 garden verbatim". It now ships seed 1975 of make-first-light.js.

Nothing else regressed. check-page has 0 FAIL. `__qa.errors` and `__qa.warnings` are empty in every run. All 61 `text.ui` keys are declared and used. There are 0 page errors in any run.

### Provenance, re-verified (tutorial 1 now comes from tools/make-first-light.js)

- `node tools/make-first-light.js` takes 0.6 s and prints six fits. One line is `lantern-beds:g1:tutorial:1:1975 aaabb/aabbb/cabdb/ccebb/cceee givens ....*/...../...*./*..../..*..`. That equals index.html:465 byte for byte: the beds and the givens the tool derived ("every lantern but the first off the edge"). Its seed carries APP and GEN (`PZ.rng.seed(E.APP, E.GEN, 'tutorial', 1, i)`).
- In Node, the beds alone give exactly 1 solution at T1 (counts 0/5/0/0/0, two-sided). With its givens, it is 1 solution at T1 with one step. selfTest says the same, and test/run.js brute-forces it.
- Tutorials 2–5 (index.html:466-469) equal research/synthesis/gap-2/make-tutorials.log:7-16. Those are seeds 10047, 2258 and 518, and `lantern:g1:practice:19:relaxed`, which selfTest still rebuilds.
- "found by a search for what each one teaches" is true for all five. Tutorial 1's search keeps only all-T1 boards, which teach the goal alone. It also filters for garden shapes (an L, a long bed, a bed held inside another), and seed 1975 was chosen over 506 for its shapes (BUILD-NOTES:37). "Generated in your browser from a seed (a few hard ones are stored)" is true: 24 Expert POOL boards serve a visit's first New moon and the abort fallback. "A solver checks that every one has exactly one answer" is true for tutorials, POOL, dailies and practice (test/run.js), and friend codes are checked by `E.decode` before use.
- The colophon renders the line: compliance-colophon-provenance-390.png, and in the emulator for owner and anon.

## Top fixes (by player impact)

1. **[3 · ★53, ★55 (request 5), 54, C34] A translated copy speaks English "given", "row N, column N" on every square, and `CONFIG.text.given` does nothing.** A screen-reader player of any non-English remix hears mixed languages on all 25–64 squares.

   **Evidence (given.js, on copies):**
   - Shipped: "lantern, bed B, given, row 1, column 5".
   - Translate every `text` value the way the guide says (`given: "GIVENX"`, `row: "fila {n}"`, `cell`, `bed`, `lantern`, `empty`), and the label reads "farol, parterre B, given, row 1, column 5".
   - The cause is two things:
     - The CORE-WORKAROUND at index.html:4330 strips the engine's `T.given` and lets core add its own word.
     - Core's `cellLabel` takes "given", "row" and "column" from `PZ.input.TEXT` merged with `text.input`, which ships as `{ wrong: "flagged" }` (index.html:377).
   - So the translatable key is dead, and the live ones are invisible. The remix-test acceptance for request 5 is "all text values incl. screen-reader labels" (Intent 1 → 9/10 at best).

   **Fix (+40 B, measured on a copy):**
   - index.html:377 (content.js, CONFIG) becomes:
     ```js
         input: { wrong: "flagged", row: "row", column: "column" }, // core's words in each square's spoken name (wrong: a clash)
     ```
   - index.html:4344 (GAME, `makeGrid`): `text: T.input,` becomes `text: { given: T.given, ...T.input },`. `text.given` then reaches core's label, and the 4330 workaround still strips the engine's copy, so nothing is said twice.
   - **Bytes:** trim the comment at index.html:4582-4583 to `// -- the light, after isSolved: halos in reading order, then moths from the nearest edge; two more in the band` (−70 B).

   **Verify:** done on a scratch copy.
   - fix1-es.html gives "farol, parterre B, dada, flagged, fila 1, columna 5".
   - Shipped English labels are unchanged, and `__qa` stays empty.
   - Re-run `test/run.js` (config group) and engine-test.

2. **[8 · 54, C34] `theme.light` bed colours are accepted and silently do nothing, because the board is a night garden in both modes.**

   **Evidence:**
   - A copy with `light: { "region-1": "#e8e0a0", … }` added (faults.log, "theme.light region tints (old remix)") loads with `__qa.warnings` [] and bed 1 still `rgb(85, 78, 37)`.
   - Core's API (`theme = {…, light, dark}`) and JUDGE.md:58 both tell a remixer to put bed tints there. So do older copies of this page, which shipped them until round 2.
   - The guide's line 16 is right, but a "space theme" remix that sets both modes gets no effect and no message.

   **Fix (+217 B, measured):** after index.html:4206 (`if (wg) { … }`), insert:
   ```js
   if (Object.keys(cfg.theme.light || {}).some((k) => k.startsWith('region-'))) QA().warnings.push('CONFIG.theme.light bed colours are not used: the beds are a night garden in both modes. Fix: put them in theme.dark.');
   ```
   **Bytes:**
   - index.html:59 becomes `/* gravel paths; pattern ink at 20% at most */` (−54 B).
   - index.html:4607 becomes `// -- the band line, the offer, the week strip, Gran's list` (−52 B).
   - index.html:280's comment becomes `// rungs 1-2; each filled line <= 88 characters (two caption lines at 360 px)` (−26 B).

   **Verify:** done on scratch copies.
   - fix2-old.html puts exactly that line in `__qa.warnings`.
   - Shipped, and a copy with only `light: { ink }`, keep `__qa.warnings` empty.

3. **[8 · C34, round-3 ruling "each CORE-WORKAROUND is safe and marked"] `night()` is a core workaround without the marker.**

   **Evidence:**
   - index.html:4228-4237 copies every `PZ.theme.tokens('dark')` value inline onto the board, the example and the Lantern swatch. BUILD-NOTES:80 says why: "There is no scoped dark-token API".
   - `grep -c CORE-WORKAROUND` gives 8, and none is on `night()`. The core-0.2.1 migration greps that marker and will leave the inline copy in place.
   - The workaround itself is safe: axe finds 0 violations on the night board in light, dark and high contrast. It re-runs on every theme change (index.html:4238). High contrast removes it.

   **Fix:** index.html:4228-4229 become:
   ```js
   // CORE-WORKAROUND: core 0.2.0 has no scoped dark tokens, so in light mode the board, example and Lantern swatch copy
   // core's dark tokens inline (its dark audit checks them); high contrast keeps its light board. Per board and theme change.
   ```
   That is +10 B, from the same comment's rewrite.

   **Verify:** `grep -c CORE-WORKAROUND index.html` gives 9.

4. **[8 · ★52 ("this guide is still true"), C34] `theme.tile`'s comment says "the squares", but no square shows it.**

   **Evidence:** tile.js, on a copy with `tile: "oklch(.9 .1 150)"`:
   - In light mode the body goes `rgb(251,245,236)` → `rgb(240,249,241)`, and the cards change with it.
   - Every square keeps its bed tint (`rgb(57, 79, 45)`) in both modes.
   - In dark mode nothing visible changes.

   A "brand colours" remix (request 4) that sets `tile` to recolour the board will see only the page around it change.

   **Fix:** index.html:382 (content.js) becomes:
   ```js
       tile: "oklch(.955 .015 75)", // the page and cards in light mode (the squares wear the bed tints)
   ```
   That is +54 B.

   **Bytes:**
   - index.html:387 becomes `    // bed tints (keys quoted): primrose, rosebay, fern, heather (night beds in both modes)` (−16 B).
   - index.html:86 drops "(night() in the game JS)" (−25 B).

   **Verify:** reading the line.

**Bytes for fixes 1–4, net:**
- Additions: about +321 B.
- Named cuts: about −243 B.
- Net: about +80 B. The game part goes from 139,642 B (136.4 KiB) to about 139,720 B, which stays under the ruled 137 KiB (140,288 B).

**Further nits (not ranked):**
- **`notebook.tutorials` with the wrong count passes silently.** With 4 lines, tutorial 5's card falls back to `solved`; with 6 lines, the extra one is ignored (faults.log). The fallback is graceful, and a warning would make "Add 20 more levels" noisy. Instead, say so in the CONFIG comment (index.html:414): append "; a tutorial with no line uses solved" (+38 B).
- **`__qa.moves` misses the winning move.** It reads 0 on the solved t:first-light in the gather's win state and in probe 1. `win()` locks the board, unbinding core's history listener before that listener records the move, because the game subscribes first (index.html:4756 before `lock` at 4759). Add `QA({ moves: hist.moves });` as the first line of `win()` and `shown()` (+44 B, from comment cuts). This only affects QA tooling.
- **Check 60 at 4× is met against the owner's target but not by much:** 113–196 ms. A 4× profile puts `offer()` at 29–37 ms of self time, because `app.clientWidth` (index.html:4622) forces a layout in the middle of the rebuild. Either read the width before `grid.resize`, or use `innerWidth` as `fitCard()` does. Re-measure on the owed real phone.
- **`test/run.js`** (tutorials group) still labels first-light "ships the gap-2 garden verbatim". Relabel it to "ships its recorded garden (gap-2, or make-first-light seed 1975)". This is outside the page.
- **JUDGE.md §3.15, §3.17 and line 58** are stale (sizes and light tints). Update them to the round-1 and round-3 rulings, so a later critic measures the page against the right spec.
- **axe under forced colours** reports `color-contrast` on the band title, kicker and primary button (1.04:1 "#fff9f5 on #ffffff"). That is axe reading the author colours, not the forced ones: the page renders black on white. See compliance-forced-colours-start-390.png. Not counted.
- **For PLAYTESTER (not a compliance row):** after the card's "Tonight's garden" or "Next garden", the next board opens without scrolling back.
  - In the real viewer the 8×8's top is cut by 38 px (owner) and 75 px (anon): emu checksEnd board top −38 and −75. See compliance-emu-tonight-board-cropped-anon-390.png.
  - On file:// at 390×551 and 390×592, the board is in view (top 17), but the band and the "Night 5 · Thundery night" kicker sit at y −118.
  - `open()` never resets the scroll that `lift()` and `fitCard()` made.

## Will it start, stay fair, stay legal and survive a remix? (COMPLIANCE)

**It starts every way I tried:**
- With `claude.use()` never resolving, it is ready in 202 ms and the first tap counts.
- With `localStorage` and `sessionStorage` throwing, it is ready in 321 ms with 0 errors. `caps.save` is "memory", and the save line reads "Progress isn't saved in this view. It lasts until you close the page."
- At 1× it is ready in 126–155 ms on file://, and in 318–565 ms in the real viewer.
- With every http(s) request aborted, all of these work, with 0 requests after load: tutorial, daily, every dialog, the win, Reveal, a stored New moon #1 and an off-thread New moon #2.
- In four time zones the daily key is the local date. Kiritimati 2026-12-14 is "Night 8 · Still night" (a Monday, note 8), London on DST night 2027-03-28 is Night 7, and Pago Pago on 2027-01-10 is Night 35.

**It is provably fair:**
- `test/run.js` passes 1513/1513. That covers:
  - 5 tutorials, the 24 POOL boards and the SPEC example `abbb/aabb/ccdd/ccdd`, all unique, with tier and two-sided grades checked;
  - 200 seeds per lane, with tricky p95 at 28.7 ms and expert p95 at 160.6 ms off-thread with the POOL fallback;
  - 365 dailies with no repeats;
  - a hint-only player solving 560/560 boards;
  - codes up to 68 characters at 10×10 that round-trip and refuse garbage.
- Tutorial 1 is new and is reproduced by its own tool.

**CONFIG errors are handled well:**
- I ran 24 faults on scratch copies. 14 give the error box, each with `data-ready=1`, state `error`, its CONFIG path and a concrete fix. Copy for Claude copies the list (read back from the clipboard), and axe finds 0 violations.
- New this round, and good:
  - the tier notation is fixed ("T1, outside T2");
  - a touching given names both squares;
  - an ambiguous tutorial gets a 5-square repaint ("has 14 solutions … this version changes 5 squares and has one solution (T1)");
  - a split bed is named;
  - `notebook.tutorials` rejects an over-long or non-text line at its index.
- 6 more go to `__qa.warnings` with their fix ("Did you mean "theme"?", "Did you mean "tutorials"?", "rules.symbol is not a setting this game reads", "dailyStart is a Tuesday…", a dark tint clash, a dark tint against the ink).
- 4 pass silently. Two are gaps: the light tints (fix 2) and the tutorial-line count, too few or too many (a nit). The third, a tutorial mutation that stayed unique, is correct behaviour.

**Legal surfaces are clean:**
- name-lint passes on 13 surfaces, and there is no "Queens", "Star Battle", "LinkedIn" or "crown" anywhere.
- The OFL fonts, MIT core and code, and the genre's inventor (Hans Eendebak, WPC 2003) are in the colophon.
- The only `/*! */` notice is pz-core (MIT).

**Remix safety is good, with four papercuts:**
- The guide is true about the compacted engine and the readable GAME, and it names the tutorials in its Translate recipe. All 61 `text.ui` keys are live.
- The papercuts:
  - a translation leaves core's square words in English (fix 1);
  - light bed tints are dead (fix 2);
  - one core workaround is unmarked (fix 3);
  - `tile`'s comment is wrong (fix 4).

**Accessibility, for this lens's rows:**
- axe finds 0 violations in all of these: 45 file:// states (390 light and dark, 1240), 8 high-contrast states (light and dark: start, the "Stuck?" toast, a clash, the win), and in the real viewer for owner and anon (start, mid-solve, This week, Gran's list, the win, and tonight with the Friday offer).
- The win is announced once. In the emulator: polite cell label, then assertive "Every bed is lit. The moths come in." at +150 ms.

**Sizes (round-3 ruling: page cap 300, game part target 137, hard 138; engine compacted; GAME and CSS readable):**

| Part | Size |
|---|---|
| Page | 296.3 KiB (303,414 B), 3.7 KiB under 300 |
| Core | 159.9 KiB, byte-identical |
| Game part | 136.4 KiB (139,642 B), 646 B under the ruled 137 |
| Engine | 60.7 KiB, compacted; its source budget is "engine stripped 73.4 of 73.5 KiB" (run.log) |
| GAME | 36.8 KiB, readable |
| CSS | 15.9 KiB, readable |
| CONFIG | 16.0 KiB (budget 15.9 of 16) |
| Guide | 2,980 of 3,000 characters |

Fixes 1–4 net about +80 B after the named comment cuts. The guide has 20 characters left, so no fix here touches it.

## Quality bar (this lens's rows)

| # | ★ | Lens | Status | Evidence |
|---|---|---|---|---|
| 1 | ★ | C | PASS | check-page #1: `<!DOCTYPE html>`; one index.html of 303,414 B; no thumb.png |
| 2 | ★ | C | PASS | check-page: no fetch/XHR/WebSocket/CDN outside the pinned Google Fonts sheet (index.html:45-47); 0 requests after load with http(s) aborted |
| 3 | ★ | C | PASS | check-page forbidden APIs clean; clipboard only in click handlers (core copy index.html:2908, Copy for Claude 4827); Reveal is `shell.ask` (4503) |
| 5 | ★ | C | PASS | `use()` never resolving: ready 202 ms and the first tap counts; nothing awaits `claude.use`; emu ready 318–565 ms |
| 6 | | C | PASS | storage only via `PZ.state.store`/`prefs`; with storage throwing: 0 errors, save "memory", line "Progress isn't saved in this view…" |
| 7 | ★ | C | PASS | only `#play-<code>` (`[0-9a-z-]`), longest code 68 at 10×10 (run.log codes), hash ≤ 74 characters; `<img…>` hash ignored, no dialog |
| 8 | | C | PASS | no `claude:capabilities` meta (grep 0); `teamFeatures: false` |
| 9 | ★ | C | PASS | engine-test Math.random tripwire, goldens 9/9, selfTest twice identical; tutorial 1 seed carries APP and GEN; Chromium parity 19 puzzles |
| 10 | ★ | C | OWED | same-day USPTO + TMview search for "Lantern Beds" (classes 9/16/28/41/42), by a person |
| 11 | ★ | C | PASS | name-lint PASS on 13 surfaces; grep finds no Queens, Star Battle, LinkedIn or crown |
| 13 | ★ | C | PASS | the only `/*! */` block is pz-core (MIT); the engine is @puzzle's own research code, credited "game and code by @puzzle (MIT)" |
| 14 | | C | PASS | no word lists or quotes; fonts linked from Google Fonts with OFL named; moth names are common species names |
| 15 | | C | PASS | the Contents colophon carries credits, licences, genre credit and provenance (compliance-colophon-provenance-390.png) |
| 16 | | C | PASS | name-lint: no health/IQ claims, scarcity or email field |
| 17 | ★ | C | PASS | 5 tutorials unique with givens and from beds alone (selfTest + brute force); 24 POOL; SPEC example unique (Node, 1 solution); the guide holds no garden |
| 18 | ★ | C | PASS | two-sided T1/T1/T2/T2/T2 (selfTest); 200×4 lanes and 365 dailies unique, two-sided, in band, 0 fallbacks |
| 19 | ★ | C | PASS | tricky p95 28.7 ms; expert p95 160.6 ms runs off-thread with POOL #1 and the abort fallback (selfTest; offline New moon #2 OK) |
| 20 | ★ | C | PASS | selfTest 365 dailies incl. 2027 DST; 4 time zones give the local date (Kiritimati Mon = Night 8); Mondays fall on notes 1/8/15/22/29 |
| 23 | ★ | C | PASS | 14 error-box faults (plus engine-test 9/9) with path and fix, Copy for Claude (clipboard read back), `data-ready=1`, state error, axe 0; syntax error names line 266 |
| 25 | | C | N/A | no par or optimum shown (stats: Time, Lanterns, Hints) |
| 27 | | C | PASS | 2 live regions in markup; win: polite cell label, then assertive "Every bed is lit. The moths come in." at +150 ms, once (file:// and emu) |
| 33 | ★ | C | PASS | axe 0: 45 file:// states, 8 high-contrast states, emu owner and anon at start, mid, This week, Gran's list, win, tonight + offer |
| 39 | | C | N/A | not a letter-entry game (0 editable elements besides the two tool radios) |
| 46 | | C | PASS | 0 requestAnimationFrame in 5 s idle (critic step; my runs at 1× and 4×) |
| 52 | ★ | C | PASS | order OK; 33 lines, 2,980 characters, 9 sections, "Before you finish"; true apart from the `tile` comment and core's words (fixes 1, 4) |
| 53 | ★ | C | PASS | 61/61 `text.ui` keys declared and used; GAME literals are only punctuation, "×" and "@puzzle"; markers and ids OK (core-word gap: fix 1) |
| 54 | ★ | C | PASS | `check()` 0/0 on the shipped page; unknown keys warn with a fix; `__qa` empty in every run (silent `theme.light` tints: fix 2) |
| 55 | ★ | C | OWED | fresh-Claude remix test (≥ 8/10); this lens cannot spawn subagents; request 5 is at risk until fix 1 |
| 56 | | C | N/A | a generated daily game, not a content template; the maker is cut by brief J6; `#play-` import kept |
| 57 | ★ | C | PASS | codes carry walls and givens only, are solver-validated before use, are labelled "A friend's garden · N×N", and a broken one says so under the board |
| 58 | ★ | C | PASS | page 296.3 ≤ 300; game part 136.4 ≤ 137 (ruled) and ≤ 140; core byte-identical with sha OK (159.9 core-side warn) |
| 59 | | C | PASS | ready ≤ 565 ms in the emulator, 126–155 ms on file://; a real mid-range phone run is still owed |
| 60 | | C | PASS | Tonight tap: 0 long tasks at 1× (6/6); 113–196 ms at 4×, inside the owner's "0 at 1×, well under 200 at 4×"; phone re-measure owed |
| 61 | | C | PASS | every http(s) request aborted: tutorial, daily, dialogs, win, Reveal, New moon #1 (stored) and #2 (off-thread); 0 requests after load |
| 67 | | C | PASS | index.html:366 is true: make-first-light.js seed 1975 reproduces tutorial 1 exactly; gap-2 log matches tutorials 2–5 |
| 68 | | C | PASS | proposed: "A daily logic puzzle in a moth garden: light one lantern in every row, column and walled bed, with no two lanterns touching, not even at a corner. Every garden has exactly one answer, and Gran's moth book fills up night by night." |

## Premium craft (this lens's rows)

| # | Level | Status | Evidence |
|---|---|---|---|
| C34 | must | FAIL (core/template-side) | `__qa` keys: ready, state, puzzleId, size, moves, caps, errors, warnings, version, answer; no seek, shots or metrics (the template lacks them too). Page side: seeded, one file, no WebGL; `__qa.moves` misses the winning move (nit) |

## The 90% non-★ gate across all lenses (owner's request)

There are 31 non-★ rows. 3 are N/A (25, 39, 56), leaving 28. The gate needs 90%, which is 26 of 28, so at most 2 may fail. Rows owned by other lenses are my reading of this round's evidence. Their own reports make the final call.

| # | Lens | Status | Evidence (round 3) |
|---|---|---|---|
| 6, 8, 14, 15, 16, 27, 46, 59, 60, 61, 67, 68 | C | PASS ×12 | this report |
| 21 | P | PASS | the win is a rule check, `E.isSolved` (index.html:4451), rechecked on restore (4753); selfTest "the last lantern solves" |
| 22 | P | PASS | 3 moves, an undo and a redo survive reload identically (probes.log 2) |
| 24 | P | PASS | engine-test: the hint follower solves Relaxed and Tricky; test/run.js 560/560 boards by hints; a wrong mark routes to Check |
| 31 | A | PASS | reduced-owner-step-win.png: lit at rest, card by opacity; Motion is in Settings |
| 32 | A | PASS | critic-owner-step-forced-colors.png and compliance-forced-colours-start-390.png: walls, letters, lanterns and outlines visible |
| 34 | P | PASS | timer hidden by default (evidence `timerShown: false`); no countdown or streak |
| 36 | A | PASS | w320 anon: hScroll false, board in view; my 320×568 run as well |
| 40 | P | PASS | burst: 20 taps → 20 moves (993 ms) |
| 42 | P | PASS (provisional) | card at about 800 ms (`cardAt: 800`); after Reveal, no halos or moths and a quiet "Every lantern shown" card (sweep s390d-revealed). The Reveal look is under the owner's provisional ruling |
| 44 | P | PASS | no audio by design; haptics are core-default off |
| 45 | P | PASS | clashes are outlined and named ("Two lanterns share row 1. Move one of them."); Check is opt-in in Contents |
| 48 | P | PASS | the rule is 48 words, and the first garden that shows it is proved |
| 49 | P | PASS | lanes Still T1–2, Warm T3, Thundery T4, New moon T5; Still night first |
| 50 | P | PASS | R2 FAIL fixed: fake clock 91 s on an untouched tutorial shows the toast "Stuck? Hint shows where to look." in view, with Hint in view (probes.log 3); caps at index.html:4469 |
| 51 | P | PASS | a returning device lands on its saved board with its moves (returning.js); "Every bed is lit. Tomorrow: …" (index.html:4765) |
| 65 | A | PASS | kickers "First light · 1 of 5" and "Night 5 · Thundery night", week dates, @puzzle; codes round-trip (selfTest 65) |

**Result: 28/28 (100%) on my evidence.** The three round-2 non-★ failures (50, 60, 67) are all fixed. One row to watch is the PLAYTESTER's call: the next garden opening scrolled, with the board cut by 38–75 px in the real viewer (see the nits). It touches C16 and ★35-adjacent ground, not a non-★ row, so it does not move this gate.

LENS VERDICT: GO
