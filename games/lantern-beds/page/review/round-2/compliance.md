# Critic report: Lantern Beds (New) — GO (partial: COMPLIANCE lens only)

**Page:** /home/user/puzzle/games/lantern-beds/page/index.html (301,430 B) · **Evidence:** /home/user/puzzle/games/lantern-beds/page/review/round-2/evidence/evidence.json, plus this lens's own runs, all in /tmp/claude-0/s/745098434361/scratchpad/critic-lantern-beds-r2-compliance/:
- `test/run.js`: 1511/1511 in 18 groups, 43.9 s.
- An axe sweep on file:// with every http(s) request aborted: 15 states × 390 light, 390 dark and 1240 light, plus 4 daily-solve states × light and dark.
- 26 CONFIG faults on scratch copies.
- Crafted `#play-` links, time zones, storage throwing, `claude.use()` never resolving, and a long-task observer at 1× and 4× CPU.
- emu-qa on ports 6147/6148, owner and anon.

**Lenses:** COMPLIANCE (§3.4) only, so **this verdict is partial** · **Date:** 2026-12-11

**Scores (this lens's rows only):**
- ★ 19/21 PASS (0 FAIL, 2 OWED: 10 and 55, both on the human-only list).
- Non-★ 10/12 applicable PASS (83%; 2 FAIL, 60 and 67; 3 N/A).
- Craft must C34 0/1 (core/template-side).
- Story: not this lens.

**Verdict:** GO (partial). Every ★ row in this lens now passes. Two non-★ rows fail: 60 (a long task on the "Tonight's garden" tap) and 67 (the provenance line I proposed last round is untrue). Both count against the page-wide 90% non-★ line, and both are cheap to fix (fixes 2 and 3).

**Core-side (not counted):**
- 58: the core block is 159.9 KiB, over its 150 warn line and under its 160 fail line. It is byte-identical to dist, and the banner sha256 eb149a169ad1e64a matches a recomputation.
- C34: `__qa` has no `seek`, `shots` or `metrics`. The template lacks them too.

**Owed before public release:**
- 10: a same-day USPTO and TMview search for "Lantern Beds", done by a person.
- 55: the fresh-Claude remix test. This lens cannot spawn subagents.
- 59: one run on a real mid-range phone.
- 60: a re-measure on a real phone after fix 2.

## Previous fixes (round 1 compliance report)

| R1 fix | Check | Status | Evidence now |
|---|---|---|---|
| 1. A crafted `#play-` link crashed the page | ★57 | PARTLY HELD | No crash: `decode()` refuses unsolvable gardens (index.html:3811). `#play-54p10zf00`, `#play-503yd2bib` and a random 10×10 code open `d:2026-12-11` with state playing and 0 errors. There is a `codes` test fixture. **But** the "That garden link is broken" toast never shows: see fix 1. |
| 2. Week-strip buttons failed axe | ★33 | HELD | 0 violations in 45 + 8 file:// states and in emu (owner and anon): start, mid-solve, This week, Gran's list and win. |
| 3. Screen readers never heard the win | 27 | HELD | Tap: polite cell label at 66 ms, assertive "Every bed has its lantern. The moths come in." at 214 ms. Space: 24 and 174 ms. Same order in emu. |
| 4. The provenance line was untrue | 67 | NOT HELD (my wording) | The new line says "the first five gardens are drawn by hand". research/synthesis/gap-2/make-tutorials.log:3-16 shows otherwise: tutorial 1 is a solver repair of a sample, tutorials 2-5 came from a seeded search, and 5 is `lantern:g1:practice:19:relaxed` (engine.js:1289). See fix 3. |
| 5. "How to play" and "Settings" ignored `CONFIG.text` | ★53 | HELD | On a copy with `shell: {help, settings, close, contents}` in Spanish, the menu reads "Índice", "Cómo jugar" and "Ajustes", the 1240 side heading reads "Cómo jugar", and `__qa` is empty. |
| 6. The `== GAME ==` banner was missing | ★52 | HELD | index.html:4171; the guide line 27 says GAME ships readable. |
| 7. Silently ignored CONFIG fields | 54/55 | HELD | `symbol` and `maker` now give `__qa.warnings` "…is not a setting this game reads. Fix: delete it…". `mode: "full"` gives the error box "must be one of "short", "off"". |
| 8. Size caps re-based | 58 | HELD as ruled | Game part 134.4 KiB (target 137); GAME 36.3 and CSS 15.3 ship readable; the engine stays compacted, and the guide says so (index.html:10-11). |
| 9. Genre credit | advisory | HELD | Colophon: "Rules: the one-star placement genre Hans Eendebak devised for the 2003 World Puzzle Championship." There is no "Queens", "Star Battle", "LinkedIn" or "crown" anywhere (grep). |
| Nit: This week dialog at 390 | 36 | HELD | emu: dialog scrollWidth 337 = clientWidth 337. compliance-emu-week-dialog-390.png |
| Nit: `shareUrl` | 66 | HELD | index.html:451-452 explains it. The default share has no URL. With `shareUrl` set, tutorial and friend shares append `#play-45nkhu-23xvi`, which holds beds and givens, not the answer. |
| Nit: tier notation | 23 | NOT HELD; the decline reason is false for the page | engine.js writes `T${…}`, but the shipped engine says "T 1": the compactor adds a space. See fix 5. |
| Nit: `text.verdict` comment | 53 | HELD | index.html:290 "(unused while this edition has no maker)" |
| Nit: guide audience and SPEC line form | ★52 | HELD | index.html:9 "For Claude, or anyone, changing it."; index.html:28-29 |
| Nit: 4× CPU long task | 60 | Declined; overturned | See below and fix 2. |

**The declined items:**
- **The 181 ms Friday task at 4× CPU** (mine): overturned on new evidence.
  - On desktop at 1×, the "Tonight's garden" tap on the first tutorial card makes a long task of 55–101 ms in 10 of 10 fresh runs.
  - Its cold first Friday `Engine.generate` takes 34–76 ms in the page, against 17 ms warm in Node. The rest is dialog close, focus and grid rebuild.
  - Every new player takes this path on a Friday or Saturday. Fix 2 removes the long task at 1× (verified) and cuts 4× from 214 to 128 ms.
- **The tier notation:** not accepted. The fix is about 12 bytes (fix 5).
- **The 1180–1240 side card over Mon–Thu:** outside this lens. No compliance objection: it is a modal dialog, and axe finds 0 violations on the 1240 win card.
- **`--lb-globe:#fff` in dark mode (index.html:58):** accepted for now. Everything else follows `CONFIG.theme`, so ★53 holds. Note that a remixed `glow` will not reach the dark-mode globe. A remix-safe option is `color-mix(in oklab,var(--pz-glow) 25%,#fff)`. That is the Art Director's call.

**Regressions from the round-1 fixes:**
- One, and it is mine: the provenance sentence I wrote last round is false (fix 3).
- The hidden broken-link toast (fix 1) may be older than this round. Round 1 checked the toast's text, not whether it could be seen.
- Nothing else regressed:
  - check-page has 0 FAIL;
  - `__qa.errors` and `__qa.warnings` are empty in every run;
  - all 59 `text.ui` keys are declared and used;
  - there are 0 page errors in any run.

## Top fixes (by player impact)

1. **[5 · 65, 45, R1 fix 1] A broken friend link lands on tonight's 8×8 with no visible explanation.** The toast is in the DOM and spoken, but `.lb-quiet` hides it.

   **Evidence:**
   - At index.html:139, `.lb-quiet :is(.pz-meter,.pz-cap,…){visibility:hidden;opacity:0}` hides `.pz-cap` until the first move. index.html:4741 puts the message there with `shell.toast`, which expires after 4 s.
   - At 100, 600 and 2,000 ms, at 390 and at 1240, the toast is hidden by `.pz-cap`, and the app keeps `lb-quiet`.
   - So a sighted visitor sees "Night 5 · Thundery night" and the offer, with no reason why their friend's garden did not open. See compliance-broken-link-toast-hidden-390.png.
   - Every broken link takes this path, and truncated chat links are common.

   **Fix:** index.html:4741 (parts/game.js:571) becomes:
   ```js
     if (m && k[0] !== 'c') { shell.els.lede.prepend(el('p', 'lb-bad', U.badCode)); shell.announce(U.badCode); } // under the board: the caption is hidden until the first move
   ```
   The line sits under the board, stays after moves, and goes with the next garden. A CSS-only alternative, `.pz-cap:not(:has(>.pz-toast:not([hidden])))` at index.html:139, shows the toast but leaves it at y≈704, below the fold in a 592 px phone frame.

   **Verify:** done on a scratch copy.
   - The line is visible at 360×551 (#play-zzzz), 390×592 (starts at y 555 under the board) and 1240×752.
   - axe finds 0 violations, the line stays after a move, and there are 0 errors. See compliance-broken-link-lede-fixed-390x592.png.

2. **[6 · 60, ★19 support] The "Tonight's garden" tap blocks the main thread for 55–101 ms on desktop. At 4× CPU it is 214 ms.**

   **Evidence:**
   - The long-task observer, on 10 fresh 1× runs (tutorial 1 → card → Tonight's garden, Friday tricky), recorded 58, 56, 69, 62, 57, 62, 63, 101, 55 and 55 ms.
   - A CPU profile puts the solution counter `rec` (engine block line 3050) on top. In-page cold Friday generation takes 34–76 ms, then dialog close and focus follow.
   - Check 60 says "Generation above 50 ms runs offThread or is precomputed".

   **Fix:** precompute tonight's board at idle after the first paint.
   - index.html:4695-4696 (parts/game.js:525-526) become:
     ```js
     const pre = {}; // tonight's garden, made at idle after the first paint, so the tap that opens it stays short (quality bar 60)
     function open(k, made, then) {
       const ticket = ++making, x = made || pre[k] || make(k);
       delete pre[k];
     ```
   - After index.html:4742 `if (source !== 'save') save();` insert:
     ```js
       const t = tonight(), idle = window.requestIdleCallback || ((f) => setTimeout(f, 1500));
       if (t !== k && t[0] === 'd') idle(() => { if (key !== t && !pre[t]) pre[t] = make(t); }, { timeout: 3000 });
     ```
   - It costs about 0.4 KiB, and the game part stays under 137.

   **Verify:** done on a scratch copy.
   - 1×: 0 long tasks on the tap in 5 of 5 runs.
   - 4×: 214 → 128 ms. The rest is DOM work, on an occasional navigation.
   - Idle rAF in 5 s is still 0, and the same board opens (`d:2026-12-11`, 64 cells).
   - Re-run `test/run.js` and the critic steps.

3. **[7 · 67] The provenance line is untrue.** The tutorials were found by a solver search, not drawn by hand. This is my wording from round 1.

   **Evidence:**
   - index.html:355 says "the first five gardens are drawn by hand".
   - gap-2/make-tutorials.log:3-16 says otherwise:
     - tutorial 1 is a solver repair of a sample;
     - tutorials 2-4 are seeds 10047, 2258 and 518;
     - tutorial 5 is the practice seed `lantern:g1:practice:19:relaxed`, which selfTest rebuilds (engine.js:1289).
   - See compliance-colophon-provenance-390.png.

   **Fix:** index.html:355 (content.js:107) becomes:
   ```js
         made: "How these are made: the first five gardens were found by a search for what each one teaches, and the rest are generated in your browser from a seed (a few hard ones are stored). A solver checks that every one has exactly one answer.",
   ```
   That is 232 characters, under the 300 cap. name-lint `--text` passes.

   **Verify:** open Contents and read the colophon. Run `test/run.js` (no test locks `made`).

4. **[8 · ★55, ★52] The Translate recipe leaves the tutorial names in English.**

   **Evidence:**
   - Guide line 25 says "Translate: every text value, the notebook, lang, <title> and claude:search."
   - The kicker on the first frame is built from `puzzles[].name` (index.html:4280): "First light · 1 of 5".
   - Those names live in the PUZZLES array, not in `text`, so a translation that follows the guide keeps them in English.
   - The template's recipe names them ("level names").

   **Fix:** index.html:25 (parts/head.html:25) becomes:
   ```
     Translate: every text value, the notebook, the tutorial names, lang, <title> and claude:search. Ids stay ASCII.
   ```
   That adds about 20 characters; the guide stays under 3,000.

   **Verify:** check-page #52 still passes (≤ 40 lines, ≤ 3,000 characters).

5. **[8 · 23, 54] The compactor writes "T 1" into the shipped engine's messages, so the owner's error box mixes "T 1" and "T2" in one sentence.**

   **Evidence:**
   - A copy with lane 0 at size 10 and tiers [1, 1] shows "asks for T 1 at size 10, … Fix: use tiers T2–T5".
   - A tier mismatch shows "is graded T 1, outside T 2" (compliance-fault-box-tier-notation-390.png shows "(T 1)").
   - engine.js:457, 490, 499, 505, 1152 and 1271 write `T${…}`. The page has `T ${…}` 12 times, at index.html:3323, 3356, 3365, 3371, 3945 and 4060.
   - The cause: build-lantern-beds/compact.js:28 puts a space between a template chunk ending in a letter and the `${` token.
   - This is why "the engine already writes T2" (BUILD-NOTES) is true for engine.js but not for the page.

   **Fix:**
   - In compact.js:28, make the space condition `if (b !== '${' && ((wa && wb) || …)) out += ' ';`. `${` only ever follows a template chunk.
   - Re-assemble, or replace `T ${` with `T${` at the six page lines.

   **Verify:** `grep -c 'T \${' index.html` gives 0. The tier-mismatch copy says "is graded T1, outside T2". engine-test passes.

**Further nits (not ranked):**
- **`rules.teamFeatures` (index.html:395).** It is in the SPEC, but no page code reads it. Setting it to true changes nothing, which is the same class of problem as R1 fix 7, but it is house convention. End the comment with `; true changes nothing in this edition (no team features are built)`.
- **Engine version.** engine.js:38 says `VERSION = '1.0.0'`, while the guide (index.html:9) and `__qa.version.game` say 1.1.0. Bump it to '1.1.0'; GEN is unaffected.
- **A status literal.** `say('…')` at index.html:4697 is a user-facing literal shown while New moon #2 builds off-thread. Move it to `text.ui` (for example `making: "Setting out the beds…"`), or accept the ellipsis.
- **A broken link on a fresh device skips all five tutorials** and lands on tonight's Thundery 8×8. This is for the Playtester. Consider falling back to the normal fresh-device start (`t:first-light`) with a neutral `badCode` such as "That garden link is broken, so here is another garden."
- **Translators cannot find the core's words without reading the core.** `text.shell`, `input` and `save` are empty override objects. This is template-side (core 0.2.1): list the override keys in a CONFIG comment, or ship them filled in.
- **JUDGE.md §3.15 and §3.17** still state a game part ≤ 120 KiB and a UI ≤ 28 KiB. Update them to the round-1 ruling (game part ≤ 137, hard 138; no UI cap; GAME and CSS readable), so later critics measure the page against the right spec.
- **Copy for Claude.** Its English literals (index.html:4765-4776) stay as accepted last round: they run when CONFIG may be unreadable.

## Will it start, stay fair, stay legal and survive a remix? (COMPLIANCE)

**It starts every way I tried:**
- With `claude.use()` never resolving: ready in 102 ms, and the first tap counts.
- With `localStorage` throwing: 0 errors, `caps.save` is "memory", and the save line reads "Progress isn't saved in this view. It lasts until you close the page."
- Offline with every http(s) request aborted: tutorial, dailies, practice (including off-thread New moon #2), every dialog, the win and Reveal.
- In four time zones, the daily key matches the local date. For example, Kiritimati shows `d:2026-12-14` "Night 8 · Still night" (a Monday, note 8), and London's DST night works.

**It is provably fair:**
- `test/run.js` passes 1511/1511. That covers 5 tutorials, the 24 POOL boards and the SPEC example, all unique and two-sided; 200 seeds per lane; 365 dailies with no repeats; and Mondays get notes 1, 8, 15, 22 and 29.
- Crafted friend codes are now refused before they can reach the board. `decode()` takes at most 3.9 ms on 3,000 random codes up to 10×10.

**CONFIG errors are handled well:**
- I ran 26 faults on scratch copies.
- 20 of them give the error box. Each sets `data-ready=1` and state `error`, names its path with a concrete fix, has a Copy for Claude that copies the list, and is clean under axe.
- The other 4 go to `__qa.warnings` with their fix ("Did you mean "theme"?", "dailyStart is a Tuesday… use a Monday").
- One CONFIG change on its own (the Spanish shell words) played cleanly with nothing in `__qa`.

**Legal surfaces are clean:**
- name-lint passes on 13 surfaces, and no third-party game name appears anywhere.
- The OFL fonts and the genre's inventor are credited in the colophon.

**Remix safety is much better than in round 1:**
- GAME ships readable, under its banner.
- The guide is true about the compacted engine and says what not to touch.
- No CONFIG field is silently ignored, apart from the house-convention `teamFeatures`.

**What is left is small:**
- a broken-link message nobody can see (fix 1);
- a cold-JIT hitch on a path every new player takes (fix 2);
- my own untrue provenance sentence (fix 3);
- two remix papercuts (fixes 4 and 5).

**Sizes (lens note):**

| Part | Size |
|---|---|
| Page | 294.4 KiB |
| Core | 159.9 KiB |
| Game part | 134.4 KiB, 2.6 KiB under the ruled 137 |
| Engine | 60.6 KiB, compacted |
| GAME | 36.3 KiB, readable |
| CSS | 15.3 KiB, readable |
| CONFIG | 15.6 KiB |
| Head and guide | 4.7 KiB |

The re-basing asked for last round is done: Lantern now matches Crossing at a game part of ≤ 137 KiB. The engine cannot also ship readable. engine.stripped.js is 72.8 KiB (+12.2), which would make the game part 146.6 KiB and fail 140, and the page 306.6 KiB and fail 300. Keep it compacted, as the guide says.

## Quality bar (this lens's rows)

| # | ★ | Lens | Status | Evidence |
|---|---|---|---|---|
| 1 | ★ | C | PASS | check-page #1: starts with `<!DOCTYPE html>`; one index.html, 301,430 B; no thumb.png |
| 2 | ★ | C | PASS | check-page: no fetch/XHR/WebSocket/CDN; only the Google Fonts sheet (index.html:45-47); the only request in an aborted-network run is that sheet |
| 3 | ★ | C | PASS | check-page forbidden APIs clean; clipboard only in click handlers (index.html:4772, core share); Reveal is `shell.ask` (index.html:4465) |
| 5 | ★ | C | PASS | emu ready 297-647 ms; `use()` never resolving: ready 102 ms, tap made 1 move; nothing awaits `claude.use` (store `account` off) |
| 6 | | C | PASS | storage only via `PZ.state.store`/`prefs`; localStorage throwing: 0 errors, save line "Progress isn't saved in this view…" |
| 7 | ★ | C | PASS | only `#play-<code>` (`[0-9a-z-]`), longest code 68 at 10×10 (test codes), hash ≤ 74 chars |
| 8 | | C | PASS | no `claude:capabilities` meta (grep); `rules.teamFeatures: false` |
| 9 | ★ | C | PASS | engine-test: Math.random tripwire, goldens 9/9, selfTest twice identical; test determinism 4/4, Chromium parity 19 puzzles |
| 10 | ★ | C | OWED | same-day USPTO + TMview search for "Lantern Beds" (classes 9/16/28/41/42), by a person |
| 11 | ★ | C | PASS | name-lint PASS on 13 surfaces; grep: no Queens, Star Battle, LinkedIn or crown |
| 13 | ★ | C | PASS | the only `/*! */` block is pz-core (MIT); the generator is @puzzle's own research code, credited "game and code by @puzzle (MIT)" |
| 14 | | C | PASS | no word lists or quotes; fonts linked from Google Fonts, OFL in the colophon; moth names are common species names |
| 15 | | C | PASS | the Contents colophon carries credits, licences and provenance inside the file (compliance-colophon-provenance-390.png) |
| 16 | | C | PASS | name-lint: no health/IQ claims, scarcity or email field |
| 17 | ★ | C | PASS | selfTest: 5 tutorials unique with givens and beds alone; 24 POOL boards; SPEC example `abbb/aabb/ccdd/ccdd` = first-light; guide holds no garden |
| 18 | ★ | C | PASS | selfTest two-sided per tutorial (T1/T1/T2/T2/T2); test lanes 200×4 and 365 dailies: unique, two-sided, in band, 0 fallbacks |
| 19 | ★ | C | PASS | Node: tricky p95 27.3 ms (max 47.2), daily tricky p95 36.2; expert p95 151 ms goes off-thread with POOL #1 and fallback (selfTest) |
| 20 | ★ | C | PASS | selfTest 365 dailies incl. 2027 DST; `R.daily.key()` local; 4 time zones give the local date; Mondays get notes 1/8/15/22/29 |
| 23 | ★ | C | PASS | 20 error-box faults: path and fix, Copy for Claude (clipboard read back), `data-ready=1`, state error, axe 0; syntax error names line 255 |
| 25 | | C | N/A | no par or optimum shown (stats: Time, Lanterns, Hints) |
| 27 | | C | PASS | 2 regions in markup; win line assertive at +150 ms after the polite cell label (tap and Space, file:// and emu); once |
| 33 | ★ | C | PASS | axe 0 in 45 file:// states (390 light/dark, 1240), 8 daily-solve states, emu owner and anon: start, mid, This week, Gran's list, win |
| 39 | | C | N/A | not a letter-entry game (0 editable elements besides the two tool radios) |
| 46 | | C | PASS | critic step: 0 requestAnimationFrame in 5 s idle; same on the fix-2 copy |
| 52 | ★ | C | PASS | order OK; guide 33 lines, 2,933 chars, 9 sections, ends "Before you finish"; true about ENGINE/GAME (Translate gap: fix 4) |
| 53 | ★ | C | PASS | all 59 `text.ui` keys declared and used; shell words read `text.shell` (Spanish copy); PUZZLES markers and ids OK |
| 54 | ★ | C | PASS | `check()` 0/0; unknown keys warn with a fix (`symbol`, `maker`, `them`); `__qa` empty in every run |
| 55 | ★ | C | OWED | fresh-Claude remix test (≥ 8/10); this lens cannot spawn subagents |
| 56 | | C | N/A | a generated daily game, not a content template; maker cut by brief J6; `#play-` import kept |
| 57 | ★ | C | PASS | codes carry walls and givens only (no visitor text), are solver-validated before use and are labelled "A friend's garden · N×N"; the hidden toast is fix 1 |
| 58 | ★ | C | PASS | page 294.4 ≤ 300 (warn), game part 134.4 ≤ 140 and the ruled 137, core byte-identical and sha OK (core-side warn) |
| 59 | | C | PASS | emu ready max 647 ms on desktop; a real mid-range phone run is still owed |
| 60 | | C | FAIL | "Tonight's garden" tap: 55–101 ms long task at 1× (10/10 runs), 214 ms at 4×; generation not precomputed (fix 2) |
| 61 | | C | PASS | every http(s) request aborted: tutorial, dailies, practice incl. off-thread New moon #2, dialogs, win, Reveal; 0 page errors |
| 67 | | C | FAIL | "the first five gardens are drawn by hand" is untrue: gap-2 make-tutorials.log shows a solver repair and seeded searches (fix 3) |
| 68 | | C | PASS | proposed: "A daily logic puzzle in a moth garden: light one lantern in every row, column and walled bed, with no two lanterns touching, not even at a corner. Every garden has exactly one answer, and Gran's moth book fills up night by night." |

## Premium craft (this lens's rows)

| # | Level | Status | Evidence |
|---|---|---|---|
| C34 | must | FAIL (core/template-side) | `__qa` keys: ready, state, puzzleId, size, moves, caps, errors, warnings, version, answer; no seek, shots or metrics (template lacks them too). Page side: seeded, single file 294.4 KiB, no WebGL |

LENS VERDICT: GO
