# Critic report: Lantern Beds (New) — NO-GO (partial: COMPLIANCE lens only)

**Page:** /home/user/puzzle/games/lantern-beds/page/index.html (283,672 B) · **Evidence:** /home/user/puzzle/games/lantern-beds/page/review/round-1/evidence/evidence.json, plus this lens's own runs: `test/run.js` (1510/1510, 42.0 s) and `--only=lanes --slow` (14/14); local Chromium with file:// on scratch copies, every http(s) request aborted; emu-qa on ports 6147/6148 · **Lenses:** COMPLIANCE (§3.4) only, so **this verdict is partial** · **Date:** 2026-12-11
**Scores (this lens's rows only):** ★ 15/21 PASS (4 FAIL, 2 OWED) · non-★ 9/12 applicable PASS (75%; 2 FAIL, 1 OWED; 3 N/A) · craft must C34 0/1 (core/template-side) · story: not this lens
**Verdict:** NO-GO (partial). Four ★ rows fail:
- ★57: a well-formed `#play-` link to an ambiguous garden replaces the page with the owner's error box for any visitor who opens it.
- ★33: axe fails all seven week-strip buttons whenever the strip is on screen.
- ★53: two core words ignore `CONFIG.text`.
- ★52: the REMIX GUIDE points to a `== GAME ==` section that the file does not contain.

**Core-side (not counted):**
- 58: the core block is 159.9 KiB. That is over the 150 warning line and under the 160 cap. It is byte-identical to dist, and the banner sha256 eb149a169ad1e64a matches a recomputation.
- C34: `window.__qa` has no `seek`, `shots` or `metrics`. The template lacks them too.

**Owed before public release:**
- 10: a same-day USPTO and TMview search for "Lantern Beds", done by a person.
- 55: the fresh-Claude remix test. This lens cannot spawn subagents.
- 59: one run on a real mid-range phone.
- 60: a long-task check on a real phone. The 4× CPU evidence is in the nits.

## Top fixes (by player impact)

1. **[1 · ★57, ★23] A `#play-` link to an ambiguous or unsolvable garden replaces the game with "This puzzle couldn't start".** The visitor sees the owner's box ("If you made this copy…", Copy for Claude). Try again repeats it.

   **Evidence:**
   - `#play-54p10zf00` (5×5, rows as beds) shows "Error: beds has more than one solution."
   - `#play-503yd2bib` shows "Error: beds has no solution."
   - Both set `data-state="error"`. See compliance-friend-code-ambiguous-390.png.
   - **Cause:** `decode()` checks walls, the bed count and the givens, but not solvability (engine.js:970-1001, index.html:3680-3711). `start()` and `valid()` trust `decode().ok` (index.html:4447, 4135). `make()` then calls `E.board(c)`, which throws (index.html:4144).
   - Junk codes are handled: `zzzz-zzzz` gets the "That garden link is broken" toast.
   - Typos in real codes: 9 of 7,140 one-character changes to 12 practice codes decode and then crash.

   **Fix:** in engine.js:1000, just before `return { ok: true, n, beds, givens, reason: null };`, insert:
   ```js
   try { board({ beds, givens }); } catch (e) { return no('unsolvable'); }
   ```
   The page equivalent is index.html:3710. Insert this line before `return{ok:true,…}`:
   ```js
   try{board({beds,givens})}catch(e){return no('unsolvable')}
   ```
   Add a `codes` fixture to test/run.js that asserts `!E.decode(<that 5×5 code>).ok`.

   **Verify:**
   - Done on a scratch copy: both links open tonight's garden with the toast "That garden link is broken, so here is tonight's garden.". `#play-45nkhu` still opens "A friend's garden · 4×4". 0 page errors.
   - After the real change, run `test/run.js`.

2. **[3 · ★33] axe `label-content-name-mismatch` (serious) fails on all 7 week-strip day buttons, in every state where the strip is on screen.**

   **Evidence:**
   - Gather: `.lb-week > button:nth-child(1)`, 7 nodes.
   - **My axe sweep** (axe 4.14.1; tags wcag2a, wcag2aa, wcag21a, wcag21aa, wcag22aa; light and dark at 390, light at 1240) covered 15 states. It fails in 5: mid-solve, after Hint, the This week dialog, a daily mid-solve, and the page after a daily solve.
   - It is 0 at start, because the strip is hidden until the first move, and 0 in Contents, How to play, Gran's list, Practice gardens, Settings, the Reveal confirm, the win card, the card after Copy, the revealed card and the error box.
   - **Real viewer:** the same failure mid-solve and in This week (emu 6147). See compliance-emu-axe33-shipped-mid-390.png.
   - **The markup** (index.html:4330 and 4333, game.js:274 and 277): `aria-label="Monday, December 7, Still night"` on a button whose visible text is `<span>Mon</span>…<small>7</small>`. axe reads the visible text as "mon7".
   - A label that only starts with "Mon 7" **still fails**: I tested it, and "mon 7" does not contain "mon7".

   **Fix:** drop the aria-label and carry the extra words in a visually hidden tail.
   - index.html:4330 becomes:
     ```js
     const b=el('button',lit?'is-done':'',null,{type:'button'});
     ```
   - index.html:4333 becomes:
     ```js
     b.append(el('span','',fmt({weekday:'short'},dt)),icon(lit?'lb-w9':'lb-w'+Math.min(3,LANES.indexOf(lane)),'0 0 18 12'),el('small','',dt.getUTCDate()),el('span','pz-sr',[fmt({month:'long'},dt),T.lanes[lane.id],lit?U.dayDone:''].filter(Boolean).join(', ')));
     ```
   - Chrome then names the buttons "Mon 7 December, Still night" and "Fri 11 December, Thundery night, lit". The name starts with the visible words (WCAG 2.5.3) and still says the lane and "lit".

   **Verify:**
   - Done on a scratch copy: 0 violations in all 15 states. Also 0 on the daily card, Gran's list with a tick, and the strip after the solve. Also 0 in the real viewer, mid-solve and in This week. See compliance-emu-axe33-fixed-mid-390.png and compliance-emu-axe33-fixed-week-390.png.
   - No visual change. Friday still opens `d:2026-12-11`.
   - After the real change, re-run gather.

3. **[3 · 27, JUDGE §3.11] Screen-reader users never hear the solve.** At the winning move, index.html:4271 writes "Every bed has its lantern. The moths come in." to the polite region. The grid then overwrites it in the same task with the cell label.

   **Evidence:**
   - A MutationObserver on both regions logged, by tap and by Space, both writes at the same instant (68 ms and 47 ms):
     - `68ms polite: Every bed has its lantern. The moths come in.`
     - `68ms polite: lantern, bed C, row 4, column 2`
   - A screen reader speaks only the cell label. 800 ms later it hears the card's name, "Morning".

   **Fix:** index.html:4271 (game.js:213) becomes:
   ```js
   PZ.input.announce(on&&pf('moths')?U.lit+' '+U.comeIn:U.lit,'assertive');
   ```

   **Verify:** done on a scratch copy. The polite region keeps the move label and the assertive region carries the win line, by tap and by Space. Both regions are in the markup before first use.

4. **[7 · 67] The provenance line is not true for the first garden a stranger plays.**

   **Evidence:**
   - `text.ui.made` (index.html:258), shown in the Contents colophon, says "every garden is generated in your browser from a seed".
   - The five tutorials are hand-drawn CONFIG gardens.
   - New moon #1 and every Expert fallback come from the stored 24-board POOL.

   **Fix:** index.html:258 (content.js `text.ui.made`) becomes:
   ```js
   made: "How these are made: the first five gardens are drawn by hand and the rest are generated in your browser from a seed (a few hard ones are stored); a solver checks that every one has exactly one answer.",
   ```

   **Verify:** open Contents and read the colophon. `test/run.js` `words` must still pass.

5. **[8 · ★53, ★55] A translated page keeps "How to play" and "Settings" in English.**

   **Evidence:**
   - The Contents items and the ≥1180 side heading read `PZ.shell.TEXT` directly (index.html:4126, 4364, 4370; game.js:65, 308, 314).
   - So `CONFIG.text.shell.help` and `.settings` are ignored. On a copy with `shell: { help: "Cómo jugar", settings: "Ajustes", close: "Cerrar" }`, Close changed but the menu still said "How to play" and "Settings", and so did the side heading.

   **Fix:**
   - index.html:4070 (game.js:8): after `CLOSE=T.shell.close||TX.close,`, add:
     ```js
     HELP=T.shell.help||TX.help,SETS=T.shell.settings||TX.settings,
     ```
   - index.html:4126: `TX.help` becomes `HELP`.
   - index.html:4364: `TX.help` becomes `HELP`.
   - index.html:4370: `TX.settings` becomes `SETS`.

   **Verify:** done on a scratch copy. The menu shows "Cómo jugar" and "Ajustes", the side heading shows "Cómo jugar", and `__qa` stays empty.

6. **[8 · ★52, ★55] The REMIX GUIDE sends wiring changes to `== GAME ==` (line 26), which is not in the file.**

   **Evidence:**
   - `grep "== GAME"` finds only the guide line.
   - The source parts/game.js:1-3 opens with a `/* == GAME == … Written without spaces to fit the byte budget. */` banner. build-lantern-beds/compact.js drops it: `compact(parts/game.js)` starts at `PZ.config.guard`. `<script id="game">` (index.html:4065) has no banner.
   - So the guide's own item 4, "This guide is still true", is false.
   - The game block's space-stripping is mentioned nowhere. The engine's is: its banner at index.html:2832 says so.

   **Fix:** insert this line at index.html:4066, before `PZ.config.guard(function main(){`:
   ```js
   /* == GAME == Lantern Beds wiring: CONFIG, Engine and core inside PZ.config.guard. Shipped without indentation to fit the byte budget. One store snapshot (pz.lantern-beds.*) keeps the boards in progress, Gran's list ticks, the tutorials done and the offer. */
   ```
   In assemble.js, prepend it to `game` the same way the engine banner is prepended. The guide needs no change; it stays at 2,998 characters.

   **Verify:** `grep -n "== GAME ==" index.html` returns two lines. check-page still passes #52.

7. **[8 · ★55, ★54, C34] Three CONFIG settings do nothing, and nothing says so.**

   **Evidence:**
   - `rules.symbol` advertises "lantern, star, bauble, flower, shell or moon" (index.html:294, SPEC at 3885).
   - `rules.maker: true` (index.html:293) does nothing.
   - `notebook.mode: "full"` renders the same as `"short"` (BUILD-NOTES deviation 3).
   - Copies with `symbol: "star"` and `maker: true` load with 0 errors and 0 warnings. GAME reads neither key.
   - README.md:196 calls them "page switches", but no page code reads them.

   **Fix:**
   - Delete `symbol: "lantern", …` from CONFIG (content.js:143 and index.html:294) and its SPEC line (engine.js:1191 and index.html:3885). An old remix that still sets it then gets "CONFIG.rules.symbol is not a setting this game reads." in `__qa.warnings`. Drop `symbol` from README.md:196 and :294.
   - index.html:293 becomes:
     ```js
     maker: false, // no garden maker in this edition: true changes nothing; #play-<code> links still open
     ```
   - The notebook comment at index.html:297 ends `mode: "short" or "off" ("full" reads the same as "short")`.
   - Keep `"full"` in the enum, because selfTest proves all three modes.

   **Verify:** run `test/run.js` and engine-test. A copy with `symbol: "star"` then shows the warning.

8. **[8 · 58, brief §3.15] The UI is 37.0 KiB against the brief's 28 KiB cap (hard 30). Re-base the cap, and ship the game JS readable.**

   **Evidence (measured from index.html):**

   | Part | Size |
   |---|---|
   | Page | 277.0 KiB |
   | Core | 159.9 KiB |
   | Game part | 117.1 KiB |
   | Engine | 60.6 KiB (comments stripped; lines and half the indentation kept) |
   | CONFIG | 14.5 KiB |
   | Game JS | 23.2 KiB |
   | CSS | 12.2 KiB |
   | Sprite | 1.6 KiB |
   | Head | 4.7 KiB (the REMIX GUIDE is 2.9 KiB of it) |

   **Shipping more of it readable:**

   | Option | Game part | Page | Fits? |
   |---|---|---|---|
   | Game JS readable (parts/game.js, 29.8 KiB) | 123.7 KiB | 283.6 KiB | Yes. UI is then 43.6 KiB. |
   | Plus the engine with normal spacing (engine.stripped.js, 72.8 KiB) | 136.2 KiB | 296.1 KiB | Barely: about 0.3 KiB of room under a 137 cap once fixes 1-7 land. |
   | Engine with its comments (engine.js, 87.4 KiB) | 150.6 KiB | 310.5 KiB | No. It fails both 140 and 300. |

   **Should Lantern's caps be re-based like the other two games'?** Yes, but the reason differs:
   - Lantern's brief already assumed a 160 KiB core (JUDGE §3.15: "Page ≈ 280 KiB with a 160 KiB core"), so no core bytes were freed.
   - The 120 cap was the brief's own choice. Bar 58 allows 140, and the 300 page cap leaves 140.1.

   **Fix:** re-base JUDGE §3.15 and §3.17 to:
   - game part ≤ 137 KiB, the same as Crossing;
   - UI ≤ 44 KiB, readable;
   - head and guide ≤ 5 KiB. The template's early trap and the font links are the overage; the guide itself is 2,998 of 3,000 characters.

   Then ship the game JS readable: assemble without `compact()` for GAME, which also restores the banner from fix 6. Keep the engine as it is. Its banner says it is stripped, the guide says to skip it, and fully readable spacing would leave no room for later fixes.

   **Verify:** the assemble.js size table and check-page #58 show game part ≤ 137 and page ≤ 300.

9. **[4 · advisory, not a failing row] The genre's inventor is not credited on the page.** This answers the lens note.

   **Evidence:**
   - DIRECTIONS.md:16 and research/algorithms/shading-region-logic.md:352 credit Hans Eendebak (WPC 2003). research/atlas/logic-math.md:950 recommends an "About this genre" credit.
   - The page names no genre and no inventor.
   - "Queens", "Star Battle", "LinkedIn" and "crown" appear nowhere in the page (grep). That is good, and check 11 passes.

   **Fix:** append this to `text.ui.credits` (index.html:259):
   ```
    Rules: the one-star placement genre Hans Eendebak devised for the 2003 World Puzzle Championship.
   ```
   It credits the person and avoids any genre trademark.

   **Verify:** name-lint `--text` stays PASS. Read the Contents colophon.

**Further nits (not ranked):**
- **60, phone proxy.**
  - With 4× CPU in Chromium, opening a night from the strip runs one long task: Friday (Thundery) 181 ms, Thursday 103 ms, Monday 58 ms.
  - Thundery practice runs 81-92 ms. New moon #1 (pool) runs 87 ms.
  - At 1× there are none.
  - Desktop meets ★19: tricky p95 is 28.3 ms over 1,000 seeds (max 73.4). Expert is off-thread with a pool.
  - Consider building tonight's board at idle after first paint, or running the tricky lane through `R.offThread` with a pool fallback.
- **Cross-lens (36/C04).** In the real viewer at 390, the This week dialog scrolls sideways: Mon and Sun are clipped, and there is a scrollbar in the dialog (compliance-emu-week-dialog-overflow-390.png). The frame's scrollbar narrows the dialog, while the ≥380 px media query keeps the 6 px gaps. Try `.pz-dlg .lb-week{grid-template-columns:repeat(4,44px)}`, the ≥1180 layout. The Art Director or Playtester lens should verify.
- **`shareUrl`.** Once an owner sets it, the copied share for tutorials, practice and friend gardens appends `#play-<code>`. That code encodes the beds, not the answer. JUDGE §3.10 says "never a grid, bed". Decide this and say it in the CONFIG comment (index.html:351).
- **Tier notation.** Messages say "graded T 2, outside T 1" and "asks for T 1", while CONFIG comments and other messages say "T1–T5". Pick one form.
- **`text.verdict`** (index.html:193-203) holds 9 strings for a maker this edition does not ship. Add "(unused while there is no maker)" so translators can skip them.
- **REMIX GUIDE gaps.** Section 1 lacks the audience line ("For Claude, or anyone, changing this page.") and section 5 lacks the exact SPEC line form. There are only 2 characters of room, so a cut is needed first.
- **Copy for Claude strings.** They are English literals in GAME (index.html:4475-4479), the same as the template. They run when CONFIG may be unreadable, so this is acceptable.

## Will it start, stay fair, stay legal and survive a remix? (COMPLIANCE)

**What holds:**
- **Starting.** It starts under every condition I tried:
  - with `claude.use()` never resolving: ready at about 100 ms, and the first tap counts;
  - with storage throwing: it plays, and the save line says progress is not saved;
  - fully offline, including the off-thread New moon #2.
- **Fairness.** It is provably fair:
  - all five tutorials, the 24-board POOL and the guide's example are unique and two-sided;
  - 1,000 seeds per lane and 365 dailies are unique, in band and two-sided;
  - dailies key on the local date, and Mondays get notes 1, 8, 15, 22 and 29 over 20 weeks;
  - tricky p95 is 28 ms, and Expert is off-thread with a pool.
- **The CONFIG error box is good.** I ran 17 faults on copies: a syntax error, an ambiguous garden, a tier mismatch, a split bed, lost slots, an over-long note and tally, a bad colour, an unreachable lane, a practice-only weekday and a missing key. Each one names its path and a concrete fix (e.g. "move row 1, column 1 from bed b to bed a. Or set tier: 2", "this version changes 5 squares and has one solution"). Each sets `data-ready`, has a working Copy for Claude, and is clean under axe.
- **Share text.** It holds no grid or URL: "Lantern Beds · Night 5 · Thundery night / ▁▁▂▃▄▅▅▆▇█ 0:01 / no hints · 41 moths, 14 kinds · @puzzle".
- **Legal surfaces.** They are clean.

**What breaks:**
- A hand-crafted friend link can take the page down (fix 1).
- The week strip fails axe for everyone who has made a move (fix 2).
- The win is never spoken (fix 3).
- **Remix safety** is weaker than the guide promises:
  - two core words escape `CONFIG.text`;
  - the guide's `== GAME ==` anchor was lost when the game JS was compacted;
  - `rules.symbol`, `rules.maker` and notebook mode "full" are accepted and silently ignored.

  Fixes 5-7 close these for about 0.5 KiB. If the UI cap is re-based to the bar's room (fix 8), the game JS can also ship readable again.

## Quality bar (this lens's rows)

| # | ★ | Lens | Status | Evidence |
|---|---|---|---|---|
| 1 | ★ | C | PASS | check-page #1: starts with `<!DOCTYPE html>`; one index.html; no thumb.png |
| 2 | ★ | C | PASS | check-page: no fetch/XHR/WebSocket/CDN; only the pinned Google Fonts sheet (index.html:44-46); every flow ran with all http(s) aborted |
| 3 | ★ | C | PASS | check-page forbidden APIs clean; clipboard only in click handlers (index.html:4479, core share copy); Reveal is an in-page ask (index.html:4256) |
| 5 | ★ | C | PASS | emu ready 300-535 ms; with `claude.use()` never resolving: `data-ready` at ~100 ms and the first tap made 1 move |
| 6 | | C | PASS | storage only via `PZ.state.store`/`prefs` (no localStorage in GAME/ENGINE); with storage throwing: 0 errors, "Progress isn't saved in this view…" |
| 7 | ★ | C | PASS | only `#play-<code>`, `[0-9a-z-]`, longest code 68 chars at 10×10 (test/run.js codes), so the hash is ≤ 74 |
| 8 | | C | PASS | no `claude:capabilities` meta; `rules.teamFeatures: false` |
| 9 | ★ | C | PASS | engine-test Math.random tripwire, goldens 9/9, selfTest identical twice; test/run.js determinism 4/4, Chromium parity on 19 puzzles |
| 10 | ★ | C | OWED | same-day USPTO + TMview search for "Lantern Beds" (classes 9/16/28/41/42), done by a person |
| 11 | ★ | C | PASS | name-lint PASS on 13 surfaces; grep: no Queens, Star Battle, LinkedIn or crown in the page |
| 13 | ★ | C | PASS | the only `/*! */` block is pz-core (MIT); the vendored generator is @puzzle's own research/algorithms/shading-region/starbattle.js |
| 14 | | C | PASS | no word lists or quotes; fonts linked from Google Fonts, OFL named in credits; moth names are common species names |
| 15 | | C | PASS | the Contents colophon shows the credits (fonts and licences) and the provenance line, inside the file |
| 16 | | C | PASS | name-lint: no health/IQ claims, scarcity or email field |
| 17 | ★ | C | PASS | selfTest: 5 tutorials unique with givens and from beds alone; 24 POOL boards; SPEC example = first-light beds; the guide holds no garden |
| 18 | ★ | C | PASS | selfTest two-sided per tutorial; `--slow` 1,000 seeds per lane and 365 dailies: unique, two-sided, in band, 0 fallbacks |
| 19 | ★ | C | PASS | `--slow`: tricky p95 28.3 ms (max 73.4) on the main thread; expert p95 137.5 ms, so off-thread (#≥2) plus POOL (#1 and fallback) |
| 20 | ★ | C | PASS | selfTest 365 dailies incl. 2027 DST, 0 gaps; `R.daily.key()` local, no toISOString; Mondays get notes 1/8/15/22/29 over 20 weeks |
| 23 | ★ | C | PASS | 17 CONFIG faults on copies: each gives a box with path and fix, Copy for Claude (clipboard checked), `data-ready=1`, state error, axe 0 |
| 25 | | C | N/A | no par or optimum shown (stats: Time, Lanterns, Hints) |
| 27 | | C | FAIL | 2 regions in markup, but the win line is overwritten by the cell label in the same task (both logged at 68 ms) |
| 33 | ★ | C | FAIL | `label-content-name-mismatch` (serious, 7) on `.lb-week` buttons in 5 of 15 states, 390 light/dark and 1240, and in the real viewer |
| 39 | | C | N/A | not a letter-entry game (no editable elements besides the two tool radios) |
| 46 | | C | PASS | critic step: 0 requestAnimationFrame in 5 s idle |
| 52 | ★ | C | FAIL | order and limits pass (32 lines, 2,998 chars, ends "Before you finish"), but guide line 26 names `== GAME ==`, which is not in the file |
| 53 | ★ | C | FAIL | "How to play"/"Settings" in Contents and the 1240 side heading read `PZ.shell.TEXT` directly (index.html:4126, 4364, 4370) |
| 54 | ★ | C | PASS | `check()` 0 errors/warnings; every fault named with its path; `__qa` empty in every run (silent no-op settings: fix 7) |
| 55 | ★ | C | OWED | fresh-Claude remix test (≥8/10); this lens cannot spawn subagents |
| 56 | | C | N/A | a generated daily game, not a content template; maker cut by brief J6; `#play-` import kept |
| 57 | ★ | C | FAIL | a well-formed `#play-` code for an ambiguous or unsolvable garden opens the owner error box for any visitor (fix 1) |
| 58 | ★ | C | PASS | page 277.0 ≤ 300 (warn > 256), game part 117.1 ≤ 140 (warn > 100), core byte-identical and sha OK (core-side warn); brief UI cap missed (fix 8) |
| 59 | | C | PASS | emu ready max 535 ms on desktop; a real mid-range phone run is still owed |
| 60 | | C | OWED | 1×: no long task on input; 4× CPU: 58-181 ms when opening dailies and practice; a real phone run is owed |
| 61 | | C | PASS | with every http(s) request aborted: tutorial, daily, practice incl. off-thread New moon #2, dialogs, win, reveal; 0 page errors |
| 67 | | C | FAIL | "every garden is generated in your browser" is false for the 5 hand-made tutorials and the stored Expert pool (fix 4) |
| 68 | | C | PASS | proposed: "A daily logic puzzle in a moth garden: light one lantern in every row, column and walled bed, with no two lanterns touching, not even at a corner. Every garden has exactly one answer, and Gran's moth book fills up night by night." |

## Premium craft (this lens's rows)

| # | Level | Status | Evidence |
|---|---|---|---|
| C34 | must | FAIL (core/template-side) | `__qa` keys: ready, state, puzzleId, size, moves, caps, errors, warnings, version, answer, with no seek/shots/metrics (template lacks them too); page-side seeded, 277 KiB single file, no WebGL |

LENS VERDICT: NO-GO
