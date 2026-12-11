# Critic report: Crossing Notes (New) — NO-GO (partial: COMPLIANCE lens only, round 2)

**Page:** /home/user/puzzle/games/crossing-notes/page/index.html (305,050 B) · **Evidence:** /home/user/puzzle/games/crossing-notes/page/review/round-2/evidence/evidence.json, plus this lens's own runs (local Chromium on scratch copies; emu-qa on ports 6157/6158) · **Lenses:** COMPLIANCE (§3.4) only, so **this verdict is partial** · **Date:** 2026-12-11
**Scores (this lens's rows only):** ★ 18/21 PASS (2 FAIL: 10, 57; 1 OWED: 55) · non-★ 12/14 applicable PASS (86%; 1 FAIL: 56; 1 OWED: 59; 1 N/A: 25) · craft must C34 0/1 · story: not this lens
**Verdict:** NO-GO (partial). Three gaps in the page's own work remain, and all three are small:
- a stranger's gift reaches the result card and the "Your gifts" list with no "Made by a visitor" line (★57);
- no genre subtitle appears anywhere on the page (★10, the question asked);
- five kinds of CONFIG input pass `check()` and then do nothing (C34).

Fixes 2, 3 and 6 close them. Fixes 5 and 6 pay for fixes 2–7 and still save 377 B net. Fix 1 can cost nothing.
**Core-side (not counted):**
- 58: the core block is 159.9 KiB (warns above 150, fails above 160). Its banner hash and bytes match dist.
- C34: `__qa` has no `seek`, `shots` or `metrics`. The template doesn't have them either.

**Owed before public release:**
- 10: a same-day USPTO and TMview search for "Crossing Notes", by a person, once fix 3 closes the page's part of the row.
- 55: the fresh-Claude remix test. This lens cannot spawn subagents.
- 59: one run on a real mid-range phone. The emulator is ready in 367–642 ms.

## Previous fixes (round 1 → round 2)

| Id | Round-1 fix | Builder | Status | Evidence |
|---|---|---|---|---|
| C1 | [3 · ★33] axe on numbered squares and the maker tablist | done | HELD | axe 0 in 16 states at 390 light, 1240 dark and 360×640 (audit.js); 0 in 3 emulator states (mid-solve, gift poster, gift solved) |
| C2 | [4 · ★57] "Made by a visitor" label and blocklist | done (S2) | PARTLY | The label is on the envelope, the poster band and the back. The blocklist refuses a gift in the opener (`gift.blocked`) and in the maker (Send is disabled). The label is missing from the result card and the Your gifts list (fix 2) |
| C3 | [4 · 15] credits | done | HELD | Help names Archivo, IBM Plex Mono and Newsreader (SIL OFL), plus xmur3 and fmix32 (public domain) |
| C4 | [5 · ★20] reruns shown as new weeks | done (S5) | HELD | Fake clock from 2026-12-11 to 2027-03-01: each reload opens the earliest unsolved week, "Go to week n" appears, then "That's every crossing so far."; "Week 7" never appears. A node sweep from 2026-11-30 to 2027-12-31 shows the posted week moves on only on Mondays and never goes back |
| C5 | [8 · ★54] `text.ui` unchecked | done | HELD | Deleting `ui.kicker` or `ui.visitor`, or `{n}` from the kicker, each opens the error box with Copy for Claude |
| C6 | [8 · ★52] guide sections | done | HELD | 30 lines, 2,821 chars, 9 sections, and true. Three small remix traps remain (fix 7) |
| C7 | [8 · C34] ten unread CONFIG fields | done (S12) | PARTLY | The listed fields are gone from CONFIG. BUILD-NOTES says beat `who` was removed, but it is still in SPEC (engine.js:1094, 1169). Still accepted and then ignored: `theme.hue`, `story.mode` "full", beat `on` start/progress/mistake/hint/idle, and beat `alt` (fix 6) |
| C8 | [8 · 58] brief caps | ruling 1 | HELD | Page 297.9/300 KiB. Game part 141,279 B (138.0 KiB), 33 B under the 141,312 B hard cap |
| C9 | [8 · 56] Copy for Claude in the maker | declined (bytes) | DECLINED, accepted | The reason held: the feature is about 410 B and there were 33 B of headroom. After this report's fixes there are about 410 B, so it now fits only if the owner spends all the headroom (fix 8). 56 stays FAIL; it is a non-★ row |

**Declined round-1 nits, judged:**
- **4× first-tap long task.** It is 74 ms now (76 ms in round 1). The reason given, "would change engine behaviour", does not apply: the note-height cache belongs in GAME (`setMode → fit(true)`). It stays a nit, and 60 passes at 1×.
- **B3LL cascade.** Decline accepted, because the fix changes an engine message. The second error still offers "BLL" as an answer.
- **Tab arrow keys.** Decline accepted (axe is clean; the Playtester's call).
- **Done and holding:** the maker's Close is `cn-close`, the tabs have `aria-controls`, and the README permalink line is fixed.

**Regressions:**
1. **The restart chip now covers Contents.** The "Start again" Undo chip no longer covers a square (the round-1 nit), but on every phone it now covers the Contents (≡) button (fix 1). The Story Editor found the same thing.
2. **A side effect on ★57.** The gift card is now titled with the gift's own title (a round-1 nit). That makes the result card, the one gift surface without the label, look most like @puzzle's own (fix 2).

Nothing else regressed:
- the suite passes on the source and on the minified engine;
- no-leak and selfTest pass;
- old codes open, the hash is untouched and the share text is clean;
- the page works offline, and the error box works.

## The subtitle question (meta-check WARN on 62)

**Decision: a genre subtitle must appear on the page, but a `text.subtitle` key must not come back.**

**What the rules ask:**
- ★10 and legal-naming §2.1 want the coined name plus a plain genre subtitle.
- ★62 wants the generic subtitle "in the page header and in `claude:search`".
- legal-naming puts the genre "in `claude:search` and Help".

**What the page has today:**
- `claude:search` has the genre ("a small crossword").
- The header does not (`Merrin Reach · Week 1`).
- Help never says "crossword".

So ★10's page part fails today. I marked 10 OWED in round 1 and missed this. The old `text.subtitle` was never read, so it never reached the screen; removing it changed nothing a player sees.

**Where the genre goes:**
- **The header.** The header already has a subtitle slot: core's `.pz-sub`, filled by `shell.setTitle(title, kicker)`. Put the genre there, as in fix 3.
  - It is the line the gallery thumbnail shows, because the thumbnail is the first-frame screenshot (metadata-thumbnail §2).
  - It also costs no new header line.
  - Two costs:
    - one more word above the fold, 31 → 32 (ruling 2 leaves "busy" to the Art Director);
    - an archive replay's kicker ("… · From the archive") now wraps at 390 too. It already wraps at 320 and 360.
- **Help.** help[0] says "crossword" (fix 3).
- **No new key.** A new `text.subtitle` would either be unread again (C34) or cost a header line plus code.

**meta-check's WARN:** it looks only for `text.subtitle || text.tagline || text.goal`, so after fix 3 its WARN on 62 is a known false positive.
- Log it in BUILD-NOTES.
- In the owner's card block (metadata-thumbnail §4), fill the line in by hand: `subtitle  Merrin Reach crossword · Week {n} (text.ui.kicker, the header's subtitle slot)`.

**Fallback, if the Art Director rejects the header word:** change "Fill the grid" to "Fill the crossword" in `page.goal` and `page.inline` (index.html:334-335). That is +10 B and 0 words, on the first frame. It meets legal-naming, but not ★62's "page header" wording.

## Byte ledger (ruling: every fix says where its bytes come from)

All of fixes 2–7 together were measured on a scratch copy: page-fix5.html is 304,674 B. check-page, engine-test and name-lint all PASS on it.

| Change | Fix | Bytes |
|---|---|---|
| ENGINE: `weekly()` without the dead rerun shuffle | 5 | −394 |
| ENGINE: SPEC trims and the selfTest line | 6, 5 | −282 |
| CONFIG `theme.hue` line deleted | 6 | −11 |
| CONFIG `story.mode` comment | 6 | −8 |
| Card visitor line | 2 | +20 |
| Your gifts label (visitor codes only) | 2 | +87 |
| Kicker and help[0] genre | 3 | +15 |
| `.cn-back p` `overflow-wrap` | 4 | +23 |
| Guide lines | 7 | +173 |
| **Net, fixes 2–7** | | **−377 B** |

That gives a page of 297.5 KiB and a game part of 140,902 B (137.6 KiB), 410 B under the hard cap.

Fix 1 (the chip) costs nothing, or saves bytes, if it moves to the dock: that drops a 72 B CSS rule and about 50 B of code. Any other placement must be measured against the 410 B. Fix 8 (about 410 B) would use all of it.

## Top fixes (by player impact)

1. **[3 · cross-lens Playtester/Art Director · 43, 37] After "Start again", the Undo chip sits on the Contents (≡) button for 10 s on every phone. A tap on ≡ hits Undo and puts the old grid back.**
   - **Evidence:**
     - emu-qa, anon, 390×640: the chip is at [8, 6, 67×48] and Contents at [4, 8, 44×44]; they overlap by 1,760 px².
     - `elementFromPoint` at the Contents centre returns the chip.
     - The chip has no visible pill on the band, so "Undo" prints over ≡ and the title (compliance-emu-restart-chip-anon-390.png).
     - Cause: index.html:136 (style.css:91) `.pz-band>.cn-chip{position:absolute;left:8px;top:6px;z-index:2;margin:0}`, plus index.html:3558 (game.js:305), which appends the chip to `X.header` in bar mode.
   - **Fix:**
     - The Playtester and Art Director choose the place. This lens's constraints:
       - it covers no control and no square;
       - it keeps a visible pill and its 44 px height.
     - I tried `left:52px` and rejected it: it overlaps the title, and it has no pill.
     - The Story Editor's option pays for itself (−120 B or so):
       - use `dock.append(b)` in both modes, and count the dock's extra height before `fit()`;
       - delete line 136;
       - delete the `root.classList.contains('cn-bar') ? X.header : ` branch.
   - **Verify:** after Start again, at 390×640 and 360×640, mid-solve and on a solved week:
     - `elementFromPoint` at the Contents centre returns Contents;
     - the chip's rect meets no button and no `[role=gridcell]`;
     - the screenshot shows a pill.

2. **[4 · ★57] A stranger's gift reaches the result card and the "Your gifts" list with no "Made by a visitor, not by @puzzle" line.**
   - **Evidence:**
     - emu-qa, anon, 390×640 (the artifact frame is 551 px tall): the modal card's top is at 311 and covers the back's label (295–343). The card's H2 is the visitor's title.
     - The card's `aria-describedby` is only `cn-bn` (the visitor's note). A screen reader hears the stranger's words with no label while the rest of the page is inert (compliance-emu-gift-card-anon-390.png).
     - "Your gifts" lists the visitor's title and name with no label (yourgifts.js).
   - **Fix (+107 B, paid by fixes 5–6):**
     - index.html:3617 (game.js:364): replace `line: beat ? beat.text : '',` with `line: beat ? beat.text : p.vis ? U.visitor : '',`
     - index.html:3696 (game.js:443): replace `body: ul.children.length ? ul : U.noGifts` with `body: ul.children.length ? h('div', {}, ul, gifts().some((x) => x.code !== demoC()) && h('p', 'cn-hint', U.visitor)) : U.noGifts`. The example gift is the page's own, so it stays unlabelled.
   - **Verify:**
     - **The card:** open the hostile gift and solve it. The card holds the label line, and `aria-describedby` is `cn-bn cn-ln` (compliance-fix-gift-card-390x551.png). At 390×551 the line sits under the action row until the card is scrolled, which is the known P4 gap; the description still carries it.
     - **Your gifts:** it shows the line after a visitor's code and not after the example (compliance-fix-yourgifts-390.png). axe is clean in both.

3. **[4 · ★10, cross-lens ★62] No genre subtitle appears anywhere on the page. The header says "Merrin Reach · Week 1", and Help never says "crossword".**
   - **Evidence:**
     - meta-check WARN on 62;
     - legal-naming §2.1 ("the genre goes in `claude:search` and Help");
     - index.html:342 and 250.
   - **Fix (+15 B):**
     - `CONFIG.text.ui.kicker` (index.html:342, content.js:104) becomes `kicker: "Merrin Reach crossword · Week {n}",`.
     - In `CONFIG.text.help[0]` (index.html:250, content.js:12), replace `"Fill the grid from the clues.` with `"Fill the crossword from the clues.`.
     - Do not add `text.subtitle`. Log meta-check's WARN on 62 in BUILD-NOTES as a key-name false positive (see the decision above). The card (`cardHouse`) and the share line (`shareHouse`) are separate keys and do not change.
   - **Verify:**
     - The header kicker stays on one line at 320, 360 and 390: 275 px (kick.js; real fonts in the emulator, compliance-fix-kicker-anon-360.png).
     - name-lint PASS.
     - meta-check shows only the WARN on 62 and the REVIEW on 63.

4. **[6 · cross-lens Art Director · 57] A long unbroken word in a visitor's note is cut off at the paper's edge on the back.**
   - **Evidence:**
     - With the hostile gift at 390, "‹script›alert(1)‹/scri" is clipped (compliance-emu-gift-card-anon-390.png).
     - The paragraphs overflow by 11 px and 42 px in a 151 px back. `.cn-back` has `overflow:hidden`, so the reader loses part of a stranger's message and can't tell.
     - index.html:115 (style.css:70).
   - **Fix (+23 B):** `.cn-back p{position:relative;margin:0 0 8px;overflow-wrap:anywhere}`.
   - **Verify:** `scrollWidth <= clientWidth` for every `.cn-back p` with the hostile gift (the prototype gives 0 overflow).

5. **[8 · ★20, ★58] `Engine.weekly` still computes the rerun shuffle for after week 6, which GAME no longer reads, and selfTest's ★20 row certifies that dead path instead of the posted week players get.**
   - **Evidence:**
     - engine.js:778–793 holds the shuffle.
     - GAME uses `Math.min(n, E.weekly(...).week)` (game.js:73–78).
     - selfTest (engine.js:1248) requires `w.index` to change on every Monday for ever, which the page never shows after week 6.
     - These bytes are the cheapest source for the ruling's ledger.
   - **Fix (−394 B minified):**
     - Replace weekly() and its comment (engine.js:776–793) with:
       ```js
       // Week n (Monday to Sunday, local date keys) since rules.firstWeek; week 1 before it. GAME caps it at the list.
       function weekly(rng, count, key, firstWeek) {
         const D = rng.daily, d = D.number(key), f = D.number(firstWeek), mon = (x) => x - ((((x + 3) % 7) + 7) % 7);
         const w = Math.max(0, Math.floor((mon(d) - mon(f)) / 7));
         return { week: w + 1, monday: D.fromNumber(Math.max(mon(d), mon(f))), index: Math.min(w, count - 1) };
       }
       ```
     - engine.js:1248: replace `(!prev || mon || prev.index === w.index) && (!prev || !mon || n < 2 || prev.index !== w.index)` with `(!prev || mon || prev.week === w.week) && (!prev || w.week >= prev.week)`.
     - engine.js:1252: the label becomes `'every local date of 2027 has one posted week, moving on only on Mondays, never back (DST dates included)'`.
     - run.js:894–915: the three weekly tests check reruns. Replace them with three tests:
       - week n starts on its Monday;
       - `index` is `min(week − 1, count − 1)`;
       - the week never goes back across 2027, the four DST dates included.
     - Re-run terser on engine.js to rebuild ENGINE, and bump the engine to 1.2.1.
   - **Verify:**
     - The prototype (eng/engine-bc2.js) passes selfTest 21/21 and engine-test.
     - The posted week matches the shipped engine on every date from 2026-11-30 to 2027-12-31.
     - run.js on the prototype fails only those 3 rerun tests and the 2 SPEC tests in fix 6 (test-bc2.log, 166/5). After the rewrite it must be all PASS, on the source and on the minified mirror.

6. **[8 · C34] Five kinds of CONFIG input pass `check()` with no warning and are never used.**
   - **Evidence** (probes on copies, all with empty `__qa` lists):
     - **Beat triggers.** `on: "start"` and `"progress"` (and mistake, hint and idle) never show. GAME reads only unit, solved and revealed (game.js:361, 390).
     - **Beat `who` and `alt`.** Both are accepted, and `who` is even checked against the cast (engine.js:1094, 1169).
     - **`story.mode` "full".** It acts as "short": game.js:24 only tests `!== 'off'`.
     - **`theme.hue: 192`** (index.html:442). Core uses the five world inputs when they are given: the palette tokens are identical for hue 192, hue 20 and no hue.
   - **Fix (−282 B with fix 5's selfTest line, −19 B in CONFIG):**
     - engine.js:1168: replace `enum: TRIGGERS.slice()` with `enum: ['unit', 'solved', 'revealed']`. Keep `TRIGGERS` and its README entry for the engine API, and add to README:169 "the page reads unit, solved and revealed".
     - engine.js:1169 becomes `key: { type: 'string', max: 15 }, text: ruleStr(320) } } },`.
     - Delete engine.js:1093–1094, and drop `cast` from line 1088.
     - engine.js:1174: replace `enum: ['full', 'short', 'off']` with `enum: ['short', 'off']`.
     - Delete ` hue: 192,` (index.html:442, content.js:204).
     - The comment at index.html:588 (content.js:350) becomes `// "short" or "off"; the viewer's Story setting can only lower it`.
     - run.js:378: the fixture becomes `c.puzzles[0].beats[0].on = 'start'`, expecting `/^CONFIG\.puzzles\[0\]\.beats\[0\]\.on must be one of "unit", "solved", "revealed"/`.
     - run.js:385: the regex becomes `"short", "off"`.
   - **Verify** (fix5probe.js on the prototype):
     - `on: "start"` → `__qa.errors` "…on must be one of "unit", "solved", "revealed". It is "start"."
     - `who` → warning "…who is not a setting this game reads."
     - mode "full" → error "…must be one of "short", "off"."
     - A story-only fault turns the story off (the S11 design).
     - The shipped CONFIG keeps both `__qa` lists empty.

7. **[8 · ★55, C34] The guide misses three remix traps, each found by a probe.**
   - **Evidence:**
     - **A new text.ui key.** Adding `text.ui.myNew` and reading `U.myNew` gives only the warning "not a setting this game reads", and the screen shows "undefined" (newkey.js). The key has to be added to the word list inside ENGINE.
     - **Bare keys as old_text.** `title:` occurs 33 times in the page, so an edit whose old_text is a bare key either fails or lands in the core.
     - **`claude:search` names the place.** It mentions Merrin Reach, the ferry hut and the keeper, but the "New place or keeper" recipe doesn't list it.
   - **Fix (+173 B):**
     - index.html:10–11 become:
       ```
       Skip and never edit the core and kit blocks ("== CORE pz-core" to "== END CORE ==", "== WORDS pz-words").
         "== ENGINE ==" is the rules, minified to fit: leave it but for a SPEC line (New behaviour). Edit with a whole CONFIG
         line as old_text: bare keys such as title: also occur in the core.
       ```
     - At index.html:25, replace `story.cast. Translate` with `story.cast; claude:search. Translate`.
     - After index.html:28, add the line `  A new text.ui key: add it to the word list that starts "kicker:n from:name" (name:placeholder).`
   - **Verify:** check-page reports 32 lines and 2,994 chars (≤ 3,000; only 6 spare, so re-run it after any rewording). On a copy, a new key added as the line says renders, with empty `__qa` lists.

8. **[8 · 56] (Owner's call) The maker has no "Copy for Claude".** The decline is accepted for this release. If the owner funds it, use the round-1 fix 9 text in makerUi() (game.js:453–454) and the three `text.ui` keys. It is about 410 B, which uses all the headroom left after fixes 1–7. Verify by pasting the copied text into `CONFIG.puzzles` on a copy: 0 `__qa` errors.

## Will it start, stay fair, stay legal and survive a remix? (COMPLIANCE)

**It starts, plays and recovers without trouble:**
- It is one file, and after load it makes no network requests (0 offline; the maker still builds offline).
- It is ready in 143 ms with `claude.use` never resolving, and the first key makes a move.
- With storage that throws, it shows "Progress isn't saved in this view…" and nothing else changes.
- 17 broken-CONFIG copies were tried. 15 open the error box with a concrete fix and Copy for Claude, and the copy falls back to selected text when the clipboard is refused; a syntax error names CONFIG line 247. Of the other two, a bad beat key turns the story off and names itself in `__qa.errors` (the S11 design), and an empty cast gives no error (a nit).

**The engine is sound:**
- The shipped ENGINE is byte-identical to terser(engine.js 1.2.0).
- The suite passes 171/0 on the source and 170/1 on the minified copy. The one failure is the negative control, which patches source lines.
- The no-leak probe passes on the minified copy (1,050 states, 0 differ), and selfTest passes 21/21.
- The guide says the engine is minified, and how to add a SPEC line.

**Gifts:**
- All four old CN1 codes open, and `location.hash` is never touched.
- Share text carries no letters and no URL.
- The clipboard is used only in click handlers. A refused or throwing copy leaves a focused, selected textarea.
- Visitor text renders through `textContent`: 0 `img` elements are injected and axe is clean. The blocklist works in both directions.

**Weeks:** the weeks follow the local date and the ruling-4 schedule in 6 time zones and on every date swept.

**The CORE-WORKAROUNDs are safe and documented.** Each of the four is marked in code and listed in BUILD-NOTES. The keyboard one acts only on `.pz-key` with button 0, and lets a detail-0 click (keyboard or screen reader) through to core.

**What fails is narrow:**
- the result card and the gift list miss the visitor label;
- the genre lives only in `claude:search`;
- the C7 clean-up stopped short of SPEC, so a remixer can still write beats and settings that do nothing.

Fixes 5–6 buy all of it back, and leave about 410 B under the hard cap.

## Quality bar (COMPLIANCE rows)

| # | ★ | Lens | Status | Evidence |
|---|---|---|---|---|
| 1 | ★ | C | PASS | check-page #1 doctype; one file, 305,050 B (297.9 KiB), no thumb.png |
| 2 | ★ | C | PASS | only the pinned Google Fonts sheet; offline after ready: 0 requests (perf1.js) |
| 3 | ★ | C | PASS | no forbidden APIs (check-page); clipboard only in Share, Fold and copy, Copy a reply and Copy for Claude clicks; refusal paths tested |
| 5 | ★ | C | PASS | emu ready 367–642 ms; `claude.use` never resolving: ready in 143 ms, and the first key moves |
| 6 | | C | PASS | storage that throws: ready, "Progress isn't saved in this view…", 0 errors |
| 7 | ★ | C | PASS | `location.hash` "" before and after solve and gift; gifts are pasted codes (96–2,123 chars) |
| 8 | | C | PASS | no `claude:capabilities` meta; core's account save falls back to the device |
| 9 | ★ | C | PASS | shipped ENGINE = terser(engine.js) byte for byte; selfTest 21/21; engine-test PASS; Math.random tripwire |
| 10 | ★ | C | FAIL | no genre subtitle on the page (header or Help), only in `claude:search`; fix 3. Then OWED: same-day USPTO/TMview search |
| 11 | ★ | C | PASS | name-lint PASS; meta-check REVIEW 63 (Merrin, Reach) are coinages |
| 13 | ★ | C | PASS | `/*!` notices kept: core, pz-words, engine MIT; xmur3 and fmix32 credited as public domain |
| 14 | | C | PASS | no third-party word lists, quotes or inlined fonts; the blocklist is the page's own ROT13 list |
| 15 | | C | PASS | Help credits the OFL fonts and the public-domain hashes (C3 HELD) |
| 16 | | C | PASS | name-lint: no health or brain claims, no scarcity, no email field |
| 17 | ★ | C | PASS | selfTest and run.js: all 6 house crossings build and validate; the demo gift round-trips |
| 18 | ★ | C | PASS | the grade is computed (friendliness tests in run.js 171/0), not declared |
| 19 | ★ | C | PASS | selfTest builds all six in 46 ms (gather); the maker builds off-thread, offline too; gifts carry their layout |
| 20 | ★ | C | PASS | local date: 2026-12-11 → 2027-03-01 clock runs; node sweep to 2027-12-31 moves only on Mondays; TZ test in 6 zones; selfTest row targets dead code (fix 5) |
| 23 | ★ | C | PASS | 17 browser fixtures: 15 boxes with Copy for Claude and a refusal fallback; a bad beat key turns the story off (S11 design); an empty cast gives no error (nit). Plus engine-test's fault fixtures; a syntax error names line 247 |
| 25 | | C | N/A | no par or target is shown (elapsed time only) |
| 27 | | C | PASS | 2 live regions in the markup; clue announced once per word change (CORE-WORKAROUND); win announced once |
| 33 | ★ | C | PASS | axe 0 in 16 local states × 3 viewports and in 3 emulator states (compliance-emu-mid-solve-owner-390.png) |
| 39 | | C | PASS | 0 editable elements in play; text fields only in the opener and maker |
| 46 | | C | PASS | gather: 0 rAF calls in 5 s idle |
| 52 | ★ | C | PASS | order, 30 lines, 2,821 chars, 9 sections, "Before you finish"; traps in fix 7 |
| 53 | ★ | C | PASS | new strings (visitor, restarted, allDone, goWeek) are in `text.ui`; error-box English by design (template pattern) |
| 54 | ★ | C | PASS | `text.ui` is a required textGroup; `__qa` lists empty in every run; ignored knobs are C34's (fix 6) |
| 55 | ★ | C | OWED | fresh-Claude remix test (no subagents in this lens) |
| 56 | | C | FAIL | the maker has no "Copy for Claude" (C9 declined for bytes); fix 8, owner's call |
| 57 | ★ | C | FAIL | label on envelope, band and back; textContent ✓, blocklist ✓, caps ✓; not on the result card or Your gifts (compliance-emu-gift-card-anon-390.png); fix 2 |
| 58 | ★ | C | PASS | page 297.9 ≤ 300 KiB; game part 138.0 ≤ 140 (33 B under the 138 hard cap); core 159.9 KiB is core-side |
| 59 | | C | OWED | emu ready ≤ 642 ms; a real mid-range phone run is owed |
| 60 | | C | PASS | 1×: 0 input long tasks; 4× proxy: one 74 ms task on the first tap (nit) |
| 61 | | C | PASS | offline after ready: 0 requests; play, solve and the maker rebuild all work |
| 67 | | C | PASS | help[6]: "the words and clues are written for each crossing; your browser lays out the grid…" |
| 68 | | C | PASS | proposed: "Crossing Notes is a small crossword on airmail paper: fill it from the clues, then hold it to the light and turn it over to read the note on the back. Make one from your own words and send it to someone as a gift code." |

## Premium craft (COMPLIANCE row)

| # | Level | Status | Evidence |
|---|---|---|---|
| C34 | must | FAIL | Seeded (cn:g1), DOM only, 297.9 KiB ✓; the minified ENGINE is documented and edits by SPEC line ✓. **Page-own fail:** beat triggers, `who`/`alt`, mode "full" and `theme.hue` are accepted and ignored (fix 6). **Core-side:** `__qa` has no seek, shots or metrics. |

## Further nits

- **60, 4× first tap: 74 ms.** Cache the note's height per puzzle in `open()`, so `setMode → fit(true)` stops rebuilding the back.
- **B3LL cascade.** The second error offers "BLL". Skip `beatCheck`'s key test when that answer already has an error.
- **An emptied `story.cast` gives no error.** The notes are then signed "Crossing Notes". Give the cast `min: 1` unless the mode is "off".
- **The README still says no blocklist ships**, at README.md:272 and :622 and in the run.js:738 test name. The page does ship one (`rules.blocklist`).
- **Whole-word blocklist hits on innocent notes.** "chink", "spic" and "coon" would refuse "a chink of light" or the surname Coon. Owner's call; matching whole words keeps it rare.
- **engine.js:1088 still lists 'start'** among card triggers. Tidy it with fix 6.
- **C34 says "≤ 300 KB".** 305,050 B passes 58's KiB gate but is 5,050 B over a decimal reading.

## How this lens tested

The scratch scripts are in /tmp/claude-0/s/745098434361/scratchpad/critic-crossing-notes-r2-compliance/:
- `audit.js` and `audit-fix.js`: 16-state axe sweep and a full solve;
- `gifts.js` and `gifts-fix.js`: old codes, hostile gift, blocklist, copy and refusal, throwing storage, `use()` that never resolves;
- `yourgifts.js` and `yourgifts2.js`: the Your gifts list;
- `weeks.js`, `weeks2.js` and `weeks3.js`: fixed clocks;
- `faults.js`: 17 CONFIG fixtures;
- `perf1.js` and `perf4.js`: long tasks and offline;
- `newkey.js`, `kick.js`, `kick-arch.js` and `fix5probe.js`;
- `emu/steps.js` and `emu2/`: the real viewer on ports 6157/6158;
- `mirror/`: the suite on the minified engine (`test-min.log`);
- `mirror2/`: the suite on the trimmed engine (`test-bc2.log`);
- `test-src.log`: the suite on the source;
- `eng/`: the engine trims.

The page was never edited. Every fix was prototyped on copies, page-fix.html through page-fix5.html.

LENS VERDICT: NO-GO
