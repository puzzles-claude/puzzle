# Critic report: Crossing Notes (New) — NO-GO (partial: COMPLIANCE lens only)

**Page:** /home/user/puzzle/games/crossing-notes/page/index.html (300,809 B) · **Evidence:** /home/user/puzzle/games/crossing-notes/page/review/round-1/evidence/evidence.json, plus this lens's own runs (local Chromium on scratch copies; emu-qa on ports 6157/6158) · **Lenses:** COMPLIANCE (§3.4) only, so **this verdict is partial** · **Date:** 2026-12-11
**Scores (this lens's rows only):** ★ 14/21 PASS (5 FAIL, 2 OWED) · non-★ 11/14 applicable PASS (79%; 2 FAIL, 1 OWED, 1 N/A) · craft must C34 0/1 · story: not this lens
**Verdict:** NO-GO (partial). Four things are wrong. Every player who types into a numbered square triggers an axe violation. Strangers' gift text appears under the @puzzle band with no "Made by a visitor" label and no blocklist. From 2027-01-25 the weekly reruns are presented as new weeks. And `text.ui`, 87 strings, is never checked, so a remix can silently show "undefined".
**Core-side (not counted):** 58: the core block is 159.9 KiB (warn > 150; passes 160; the banner hash matches a recomputation; byte-identical to dist). C34: `__qa` has no `seek`, `shots` or `metrics`, but the template lacks them too.
**Owed before public release:**
- 10: a same-day USPTO and TMview search, done by a person.
- 55: the fresh-Claude remix test. This lens could not spawn subagents.
- 59: one run on a real mid-range phone.

## Top fixes (by player impact)

1. **[3 · ★33] Every filled square that carries a clue number fails axe `label-content-name-mismatch` (serious). The maker's tablist also fails `aria-required-children` (critical).**

   **Evidence:**
   - Gather, critic step 18: `label-content-name-mismatch (serious, 1) .cn-r`.
   - `.cn-r` is only the selector axe chose for the cell that Hint revealed (1 Down, which has the number 1). The cause is not the reveal mark.
   - **Reproduced (axe 4.14.1, local Chromium):** after 1 wrong and 3 right letters, 3 nodes fail: `div[aria-label="Q, 1 Down, row 1, column 1"]`, `"J, 2 Down, row 2, column 4"`, `"D, 3 Down, row 2, column 7"`. In the real viewer (emu-qa, 6157/6158) 4 nodes fail after 6 typed letters.
   - **The markup:** `<div role="gridcell" aria-label="Q, 1 Down, row 1, column 1"><span aria-hidden="true">Q</span><i class="cn-n" aria-hidden="true">1</i></div>`. axe reads the rendered text "Q1" as the visible label, and "q1" does not occur in "q 1 down row 1 column 1". Squares without a number pass.
   - **The maker:** `.cn-tabs` has `role="tablist"` but also holds the Close button (ui-src/game.js:439, 442 = index.html:3676, 3679). axe fails it in both tabs and after a refused copy.

   **Fix:**
   - **(a) Numbers:** draw them with generated content. The screen-reader name and the look stay the same.
     - game.js:95 (index.html:3332) becomes `m.cells.forEach((i) => { if (m.num[i]) grid.cellEl(i / m.cols | 0, i % m.cols).append(h('i', { class: 'cn-n', 'aria-hidden': 'true', 'data-n': m.num[i] })); });`
     - style.css:51 (index.html:92): append `.cn-n::before{content:attr(data-n)}`.
   - **(b) Tablist:**
     - game.js:439 becomes `tabs = h('div', { class: 'cn-tabs' })`.
     - game.js:442 becomes `tabs.append(h('div', { role: 'tablist', class: 'cn-tl' }, F.tf, F.tb), btn(U.close, 'cn-x', () => { open(key); }));`.
     - style.css:137 (index.html:178): append `.cn-tl{display:flex;gap:6px}`.
   - Together these add 95 B.

   **Verify:**
   - Already done on a scratch copy with both changes: 0 violations (tags wcag2a, wcag2aa, wcag21a, wcag21aa, wcag22aa) in 16 states. They are: poster, play, mid-solve, after Hint, the Check popover, Contents, Help, Settings, the journal empty and with one back, the opener empty and with the envelope, the maker's front and back tabs, solved with the card, and the card closed.
   - Also 0 violations in the real viewer mid-solve. The numbers still draw: `compliance-emu-fix33-mid-solve-390.png`.
   - After the real change: re-run gather and add an axe step mid-solve and in the maker.

2. **[4 · ★57] Text from strangers is shown as @puzzle's own: there is no "Made by a visitor, not by @puzzle" label anywhere, and no blocklist.**

   **Evidence:**
   - "visitor" appears 0 times in the page.
   - I opened a hostile test gift: title `<b>Bold</b> & "quotes"`, recipient `<img src=x onerror=alert(1)>`.
     - The band shows the stranger's title as the H1, under "@puzzle", with nothing else: `compliance-gift-visitor-shipped-390.png`.
     - The back shows their message, and there is no label there either: `compliance-gift-visitor-solved-390.png`.
   - What works:
     - Rendering is safe: text only, 0 `<img>` injected, and `<` and `>` are folded to ‹ ›.
     - The caps hold: title 40, names 30, message 280, 20 words, clue 92.
   - The blocklist hook exists (`decodeGift(rng, text, { blocklist })`, `sanitizeGift(…, { blocklist })`), but the page passes no list at game.js:68, 375, 380, 394 or 490. README Open issue 2 says "No list ships".

   **Fix:**
   - **The label:**
     - CONFIG.text.ui, after `someone:` (ui-text.js:88 = index.html:414): add `visitor: "Made by a visitor, not by @puzzle",`.
     - game.js:146 becomes `function hookLine() { shell.setHook(!puz.house ? U.visitor : storyOn() ? puz.hook : ''); }`. Gifts never have a hook, so the label takes that slot on the poster.
     - game.js:398: after the `envMeta` paragraph, add `h('p', { class: 'cn-hint' }, U.visitor),`.
     - game.js:289: after the signature, add `!p.house && h('p', { class: 'cn-hint' }, U.visitor)`.
   - **The list:**
     - Add `rules.blocklist: [ … ]` to CONFIG, a reviewed list (the owner picks the source, as README Open issue 2 says).
     - Engine.SPEC rules, beside `clueBar` (engine.js:1149): `blocklist: { type: 'array', default: [], max: 300, items: { type: 'string', max: 30 } },`.
     - Pass `{ blocklist: RU.blocklist }` as the third argument of `E.decodeGift` at game.js:68, 375 and 394.
     - Add `blocklist: RU.blocklist` to the `sanitizeGift` options at game.js:380 and 490.

   **Verify:**
   - The label is already prototyped on a scratch copy. It shows on the envelope, the gift poster and the back at 360 and 390, with axe clean and 0 errors: `compliance-gift-visitor-fixed-360.png`.
   - For the list: a gift whose message holds a listed word must give `text.gift.blocked` in the opener. Add that case to run.js.

3. **[4 · 15] The Credits line does not name the fonts, their licence, or the public-domain code in the engine.**

   **Evidence:** text.help[6] (index.html:231) says "Credits: game and code by @puzzle (MIT); fonts from Google Fonts." The page loads Archivo, IBM Plex Mono and Newsreader, which are under the OFL. The ENGINE's `/*!` notice credits xmur3 (bryc) and fmix32 (Austin Appleby), both public domain.

   **Fix:** text.help[6] becomes:

   > How these are made: the words and clues are written by hand for each crossing; your browser lays out the grid and checks it. Credits: game and code by @puzzle (MIT), with the public-domain xmur3 hash (bryc) and fmix32 mixer (Austin Appleby); fonts Archivo, IBM Plex Mono and Newsreader (SIL Open Font License) from Google Fonts. No outside images, sounds or word lists.

   It is 369 characters; the SPEC cap is 400. Edit it in content.js:19 and drop the matching `rep(…)` at mkconfig.js:27.

   **Verify:** Contents → How to play shows the line, and the page opens with 0 `__qa` errors.

4. **[5 · ★20] From 2027-01-25 (week 7), every week is an unlabelled rerun shown as a new week.**

   **Evidence:**
   - `E.weekly` returns `{week: 7, index: 1, repeat: true}` for 2027-01-25.
   - The page ignores `repeat`; `text.repeat` "From the archive" is read nowhere.
   - The first frame says "MERRIN REACH · WEEK 7", with a "WK 7" postmark and week 2's hook: `compliance-week7-shipped-390.png` (Playwright clock).
   - The card and share text then say "Week 7".
   - text.help[5] and claude:search both promise "A new house crossing" every Monday.
   - The selfTest sweep (365/365) checks that weeks change on Mondays, not that repeats are labelled.

   **Fix:**
   - game.js:76-77 (index.html:3313-3314): change the `return` so that `week: i + 1` and `kicker: say(U.kicker, { n: i + 1 }) + (+a > cfg.puzzles.length ? ' · ' + T.repeat : '')`.
   - game.js:360: `seen.set(id, { week: cfg.puzzles.indexOf(p) + 1, p })`.
   - text.help[5] becomes: "A house crossing goes up every Monday at the ferry hut in Merrin Reach, with a note from the keeper. When the new ones run out, old ones come back from the archive."
   - In claude:search, "A new house crossing comes every Monday" becomes "A house crossing comes every Monday".

   **Verify:**
   - Already prototyped: on 2027-01-25 it shows "MERRIN REACH · WEEK 2 · FROM THE ARCHIVE" with a WK 2 postmark, and `__qa` lists are empty: `compliance-week7-fixed-390.png`.
   - Add a run.js check: every week after the last puzzle carries `text.repeat`.

5. **[8 · ★54, C34] `check()` does not cover `CONFIG.text.ui`, so a remix that drops or misspells one of its 87 strings fails silently.**

   **Evidence:**
   - engine.js:1136 has `for (const k of ['shell', 'input', 'save', 'ui']) TEXT[k] = { type: 'object', default: {} };`. This is the one engine change in the build, and it accepts any `ui` object.
   - Fault runs on scratch copies; in each one `__qa.errors` and `.warnings` stay empty and the page reports "playing":
     - delete `text.ui.kicker`: the band reads "undefined";
     - drop `{n}` from it: the band says "Merrin Reach" with no week;
     - rename `unfold` to `unfould`: the opener's primary button is blank.

   **Fix:**
   - Replace engine.js:1136 with:

     ```js
     for (const k of ['shell', 'input', 'save']) TEXT[k] = { type: 'object', default: {} };
     TEXT.ui = { type: 'object', required: true, props: Object.assign(textGroup('kicker:n postmark:n from:name for:name how house gifts noGifts restart restarted undo undoLetter:ch:clue undoClear:clue undoMark tip nextWeek keys clueKick:num:dir:len block blank right shown check checkWord checkGrid reveal checkFull checkEmpty cancel close story on off live:name dear:name showAnswers showNote result cardGift:name cardHouse:n words time help noHelp withHelp check1 checkN:n hint1 hintN:n shareGift:time:help:curve shareHouse:n:curve:time:help share copyNote:name writeBack journalEmpty also:text paste pasteHint clear codeRead to:name envMeta:title:n:from unfold example:name front back tabFront tabBack dearWord theirName yourName wordsFor:name them word:n clueFor:n remove:n addWord envelope note noteCount:n:max withLove send folding folded codeLabel showAll someone'),
       { keysText: { type: 'object', default: {}, props: textGroup('letters del prev next turn') } }) };
     ```

     Add `visitor` and any other new key from fixes 2 and 9 to this list.
   - Move ui-text.js into content.js, so that run.js checks the CONFIG the page ships, and drop the `ui` splice at mkconfig.js:6.
   - Re-minify. This adds 924 B.

   **Verify:** already prototyped. The shipped CONFIG gives 0 errors and 0 warnings, and each fault gets a message:
   - deleted kicker: "CONFIG.text.ui.kicker is missing. It must be text of 1 to 300 characters.";
   - no `{n}`: "CONFIG.text.ui.kicker must keep {n}.";
   - `unfould`: an error for `unfold`, plus the warning "Did you mean "unfold"?".

   With `ui` in content.js, `run.js --quick` passes 164/164.

6. **[8 · ★52] The REMIX GUIDE is missing 3 of the 9 sections and part of a fourth, and one of its lines is false.**

   **Evidence:** index.html:9-34 is 26 lines and 2,458 characters.
   - Missing: the audience line (§1); where new behaviour goes and the SPEC line form (§5); content limits (§8); the closing line about the error box (§9).
   - The recipes cover only "new week" and "translate".
   - "CONFIG.story cast and place" is false: in a fault run, setting `story.setting.place` to "Lake Town" changed nothing on screen.
   - The guide tells a later Claude to leave the minified ENGINE, but a new setting needs a SPEC line there. That line can be found by its text (`clueBar:{type:'int',default:46,min:30,max:92}` is intact in the minified engine), and the guide should say so.

   **Fix:** replace lines 9-34 with the guide below (33 lines, 2,933 characters). Apply it together with fixes 4, 5 and 7, which its lines on `text.repeat`, required `text.ui` keys and story describe.

   ```
   REMIX GUIDE: "Crossing Notes", an @puzzle page, version 1.0.0 (core 0.2, "Light as material"; world: Onion Skin).
   For Claude, or anyone, changing this page.
   Skip the core and kit blocks ("== CORE pz-core" to "== END CORE ==", "== WORDS pz-words") and never edit them.
     "== ENGINE ==" is the rules, minified: leave it. Edit with a whole CONFIG line as old_text (bare keys such as
     title: or light: also occur in the core).
   A usual remix changes only CONFIG (search "== CONFIG =="):
     CONFIG.text      every word on screen and for screen readers. Translate values, never keys; keep each {placeholder}.
                      text.page: wrap line, Check results, buttons (18 characters at most). text.ui: the page's own words
                      (card, maker, opener); every key is needed. Core's: text.shell, text.input, text.save.
     CONFIG.theme     band (stays dark), tile (paper), ink, fill (cursor), glow (window light); light/dark per mode.
     CONFIG.rules     assist ("relaxed" gives first letters, "standard", "expert"), clueBar, firstWeek (a Monday),
                      maxLane, phoneGrid, gen.
     CONFIG.puzzles   weekly house crossings between the /*PUZZLES*/ markers, in order from rules.firstWeek, at most 60:
                      { id, title (40), hook (70), entries: [5-20 { answer (3+ letters A-Z), clue (92) }], note (60
                      words), beats }. After the last one, old weeks rerun marked text.repeat.
     CONFIG.story     cast (the names beats' who may use); story.mode "off" hides hook, notes and beats.
     CONFIG.demoGift  the example gift in the opener and the maker's placeholders.
   Recipes: new week: append a puzzle (id lowercase-with-hyphens). Easier: rules.assist "relaxed". Brand colours: the
     five theme inputs. New place or keeper: text.ui kicker, cardHouse, shareHouse, text.help, story.cast. Translate:
     every text value, lang, <title>, claude:search.
   New behaviour: wiring in "== GAME ==" (its words in text.ui) and the <style> block. A new CONFIG key needs a line
     in Engine.SPEC inside ENGINE: find a sibling such as clueBar:{type:'int' and add one beside it in that form.
   Keep: APP = "crossing-notes", window.__qa, the error trap, PZ.config.guard, /*PUZZLES*/ markers, Engine.selfTest.
   Platform: no alert/confirm/prompt; copy starts from a click; gifts are pasted codes, never links; no outside files
     but Google Fonts.
   Before you finish:
     1. Every line inside CONFIG ends with a comma; every quote and bracket is closed.
     2. <title> (2-4 words), text.title and the claude:search meta (2-4 sentences, under 600 characters) describe it.
     3. No other game's name anywhere, and no "like X".
     4. This guide is still true.
     5. If you can run the page: window.__qa.errors and window.__qa.warnings are both empty.
   If CONFIG has a problem, the page shows a box that names each field and its fix, with Copy for Claude.
   Progress, opened gifts and the draft stay on this device; a copy starts with none.
   ```

   **Verify:** check-page #52 rows: ≤ 40 lines, ≤ 3,000 characters, ends with "Before you finish". Then check every line against the code.

7. **[8 · C34] Ten CONFIG fields are checked but never read, and the CONFIG header makes a false claim about `unit` beats.**

   **Evidence:**
   - Fault runs: changing `text.weekly`, `text.subtitle` or `story.setting.place` changes nothing on screen.
   - game.js never reads `text.weekly`, `text.status`, `text.lanes.*`, `text.page.inline`, `story.setting`, `story.cast[].role`, `beats[].alt` or `beats[].key`.
   - `story.mode` "full" and "short" behave the same (game.js:19).
   - The CONFIG header (index.html:217-218) says a `unit` beat "goes to the journal once Check, Hint or Reveal confirms that word". In fact journal() (game.js:366-368) shows it for every solved week. In my run the journal said "Also that week: Yuki has the bell…" although BELL was never checked.
   - `text.subtitle` is never displayed. Check 62 belongs to the Art Director.

   **Fix:**
   - Delete `weekly`, `status`, `lanes {…}`, `page.inline` and `story.setting` from CONFIG (content.js and the page). This saves 373 B.
   - Delete their SPEC entries, about −150 B:
     - engine.js:1121: drop `weekly:n` and `status:done:total`;
     - delete engine.js:1127 (`lanes`);
     - engine.js:1133: drop `inline`;
     - delete engine.js:1171 (`setting`).
   - Keep `text.repeat`, which fix 4 wires in.
   - Rewrite index.html:217-218 as: "No story during play: each puzzle's note and solved beat show at the solve; its `unit` beat shows in the journal as "Also that week" once the week is solved."
   - Either show `text.subtitle` in the header (the Art Director's call) or delete it.

   **Verify:** run.js and selfTest pass. On a scratch copy, editing each remaining field changes what is on screen.

8. **[8 · 58 brief caps] The 32 KiB UI cap is wrong, not the page. Do not collapse GAME to meet it.**

   **Evidence:**
   - Game part: 137,007 B (133.8 KiB). That is 209 B under the brief's 134 KiB and 6,353 B under the 140 KiB gate.
   - Page: 293.8 KiB, under the 300 KiB gate. UI: 47.4 KiB.
   - The 32 KiB figure (JUDGE §3.16) predates §3.10-3.14: the maker with live lint and off-thread rebuild, the opener, the journal, the card wiring and fit-to-room. Even the brief's own line items (≤ 20 or 14, + 7, + 2.5) sum to about 30 KiB without them.
   - There is no safe fat to cut:
     - GAME has 447 B of indentation and 1,372 B of comments; the comments are the only map of the light moment and the CORE-WORKAROUNDs.
     - terser with `passes=2` or `passes=3` saves 8 B.
     - The "whitespace-only collapse, −6 KiB" in BUILD-NOTES would have to strip those comments and the operator spacing. That would leave a later Claude a minified ENGINE and an unreadable GAME (C34 and check 55).

   **Fix:**
   - Re-baseline JUDGE §3.16 to UI ≤ 48 KiB and game part ≤ 137 KiB, which keeps 3 KiB under the gate.
   - Cut the dead CONFIG and SPEC in fix 7 (−0.5 KiB).
   - Fixes 1-7 add about +1.9 KiB, giving a game part of about 135.7 KiB and a page of about 295.7 KiB. Both are inside the gates.

   **Verify:** the check-page #58 rows after the fixes.

9. **[8 · 56] The maker makes a gift code for a person but has no "Copy for Claude" for the owner.** Owners can't turn their words into a week of their own without hand-writing CONFIG.

   **Evidence:** makerUi()/send() (game.js:438-510) offer only "Fold and copy". There is no "Save into this page" either; leave that out, because the gallery edition must declare no capabilities.

   **Fix:**
   - Add to text.ui: `forClaude: "Copy for Claude"`, `forClaudeText: "Add this crossing to CONFIG.puzzles in my Crossing Notes page, after the last one:"` and `forClaudeDone: "Copied. Paste it into a chat with Claude."`.
   - In makerUi() (game.js:453-454), add a secondary button beside Fold and copy. It copies `U.forClaudeText + '\n' + JSON.stringify({ id: 'my-week', title: dr.title, hook: '', entries: used().map(([e]) => ({ answer: e.answer, clue: e.clue })), note: dr.message }, null, 1)`.
     - On success it shows `U.forClaudeDone` in `F.st`.
     - On refusal it reuses send()'s fallback: the read-only box with the text selected.
   - About +0.4 KiB.

   **Verify:** paste the copied text into CONFIG.puzzles on a scratch copy; the page opens with 0 `__qa` errors.

**Further nits** (not ranked):
- **60, 4× CPU** (the repo's phone proxy): input long tasks of 76 ms on the first tap, 61 ms at the solve and 52 ms when opening the maker. There are none at 1×.
  - The first tap runs `setMode → fit(true)`, which builds, appends, measures and removes the whole back on every mode change (game.js:137-140).
  - Fix: cache the note's height per puzzle in open().
- **A cascaded error offers a non-word.** With the answer "B3LL", the second error says `key "BELL" is not an answer … use one of BLL, ROPE…`. Skip the beat-key check (engine.js:1085 `beatCheck`) when that answer already has an error.
- **The maker's Close button reuses `cn-x`**, the class for block squares. Rename it `cn-close`. The tabs also have no `aria-controls` and no arrow-key movement (the APG tab pattern).
- **C34 says "≤ 300 KB".** The page is 300,809 B: 293.8 KiB, so it passes 58's KiB gate, but it is 809 B over a decimal reading.
- **`__qa` exposes ready, state, puzzleId, size, moves, caps, errors, warnings, version and answer**, but not `seek`, `shots` or `metrics`. The template has the same gap.
- **README.md:341 describes `#<id>` and `#wk-<n>` permalinks** that the page does not have (`location.hash` is never read or written). The README isn't shipped, but fix it so the next builder doesn't add them.
- **A rerun week starts a fresh save** (`h:7:tea-hatch`) even if week 2 was solved. The Playtester may prefer to reuse that solve.
- **English strings in GAME:** "Copy for Claude", "Please fix these problems…", "Select the text below and copy it" and the throw at game.js:81. They are English by design, because they run when CONFIG may be broken; the template does the same.

## Will it start, stay fair, stay legal and survive a remix? (COMPLIANCE)

**It starts and plays without trouble:**
- One file; no network after the first frame (0 requests offline, and the maker's off-thread build works offline).
- Ready in 108 ms even with `claude.use` never resolving.
- Storage that throws costs nothing but the save line, which then reads "Progress isn't saved in this view…".
- Eight broken-CONFIG fixtures, a syntax error among them, each gave the error box with "Copy for Claude" and a fix that names the problem. The box falls back to selectable text when the clipboard is refused (`compliance-fault-island-390.png`).
- The engine is sound. The shipped ENGINE is byte-identical to a fresh terser run of engine.js. The suite passes 167/0 on the source and 166/1 on the minified copy; the one failure is the negative control, which patches source lines that minified code cannot have. The no-leak probe and the selfTest no-leak check both pass on the minified copy, and the control proves on the source that the probe does catch a leak.
- Old CN1 codes all open in the page: demo, minimal, unicode and the 2,123-character one.
- `location.hash` is never touched.
- House and gift share text carry no letters and no URL.
- Copying makes the code before the click and has a working refusal path.
- Both CORE-WORKAROUNDs are safe and commented:
  - the extra 100 ms card wait clears its listeners, and the page has no infinite animation for `finish()` to reject;
  - the clue announcement fires once per word change.

**What fails is about strangers and remixers:**
- Gift text sits under the @puzzle band with no label and no blocklist.
- After week 6 the page presents reruns as new weeks.
- The only engine change, which silenced a warning, leaves `text.ui` unchecked, so a translation or rename can ship "undefined" with clean `__qa` lists.
- The guide misses its "where new behaviour goes" section and claims a `story.setting` that nothing reads.

None of this needs more bytes than the 140 KiB gate allows. The brief's 32 KiB UI cap was an early forecast and should be raised; GAME should not be minified to meet it.

## Quality bar (COMPLIANCE rows)

| # | ★ | Lens | Status | Evidence |
|---|---|---|---|---|
| 1 | ★ | C | PASS | check-page #1 doctype; one file, 300,809 B (293.8 KiB), no thumb.png |
| 2 | ★ | C | PASS | check-page: only the pinned Google Fonts sheet; offline after ready: 0 requests (local run) |
| 3 | ★ | C | PASS | no forbidden APIs (check-page); clipboard only in click handlers (game.js:504-509, 530; core copy); no audio |
| 5 | ★ | C | PASS | emu ready 342-533 ms; `claude.use` never resolving: ready 108 ms, a key made a move |
| 6 | | C | PASS | PZ.state.store/storage only; throwing storage: no error, "Progress isn't saved in this view…"; 1240 shot: "saved on this device only" |
| 7 | ★ | C | PASS | no hash builder; gifts are pasted text codes (96-2,123 chars); `location.hash` "" before and after solve and gift |
| 8 | | C | PASS | no `claude:capabilities` meta; core's account save probes use() with a device fallback |
| 9 | ★ | C | PASS | engine-test tripwire, 2-context determinism; Chromium goldens 26/26; shipped ENGINE = terser(engine.js) byte for byte |
| 10 | ★ | C | OWED | same-day USPTO/TMview search by a person (name-lint clean is not clearance) |
| 11 | ★ | C | PASS | name-lint: no third-party names on 15 surfaces; meta-check REVIEW (Monday, Merrin, Reach) coined or generic |
| 13 | ★ | C | PASS | `/*!` notices: core MIT, engine MIT + xmur3/fmix32 (PD), pz-words; terser kept them |
| 14 | | C | PASS | no word lists, quotes or inlined fonts; clues hand-written (help[6]) |
| 15 | | C | FAIL | Credits omit the font names, OFL and the PD hash credits (index.html:231); fix 3 |
| 16 | | C | PASS | name-lint: no health/brain claims, scarcity or email field |
| 17 | ★ | C | PASS | selfTest + run.js: all 6 house crossings build and validate (10x12 and 11x11); demo gift round-trips; guide has no content example |
| 18 | ★ | C | PASS | grade is computed (E.friendliness), not declared: all 6 "friendly", ≥ 2 crossings per entry, longest unchecked run 2-3 |
| 19 | ★ | C | PASS | house builds 0.2-1.5 ms (Chromium 1×/4×); maker builds off-thread (game.js:494); gifts carry their layout; failure → error box |
| 20 | ★ | C | FAIL | local date ✓ (365/365 sweep), but from 2027-01-25 reruns show as "WEEK 7" and `text.repeat` is unused (`compliance-week7-shipped-390.png`); fix 4 |
| 23 | ★ | C | PASS | 8 browser fault fixtures + 9 engine + 8 word-list fixtures; box + Copy for Claude + refusal fallback; data-ready=1; syntax error names line 221 |
| 25 | | C | N/A | no par, optimum or target is shown (elapsed time only) |
| 27 | | C | PASS | 2 live regions in markup; clue announced once per word change; win announced once ("Solved. Turned over: a note from Teodor.") |
| 33 | ★ | C | FAIL | label-content-name-mismatch on numbered filled cells (3-4 nodes mid-solve) + aria-required-children on the maker tablist; fixes verified (0 in 16 states); fix 1 |
| 39 | | C | PASS | 0 editable elements during play; in-page keys; text fields only in the opener and maker forms |
| 46 | | C | PASS | critic steps: 0 rAF in 5 s idle |
| 52 | ★ | C | FAIL | order and lengths pass (check-page), but sections 1, 5, 8 and the §9 tail are missing; "story … place" is false; fix 6 |
| 53 | ★ | C | PASS | all UI and aria strings in CONFIG.text, except the error-box strings (template pattern, CONFIG may be broken) and the throw at game.js:81 |
| 54 | ★ | C | FAIL | text.ui (87 keys) unchecked (engine.js:1136): a deleted key shows "undefined", a misspelt one a blank button, with empty `__qa` lists; fix 5 |
| 55 | ★ | C | OWED | fresh-Claude remix test (no subagents in this lens) |
| 56 | | C | FAIL | maker gives a text code but no "Copy for Claude" for CONFIG.puzzles (no Save, rightly); fix 9 |
| 57 | ★ | C | FAIL | textContent ✓ and caps ✓, but no "Made by a visitor, not by @puzzle" label and no blocklist (`compliance-gift-visitor-shipped-390.png`); fix 2 |
| 58 | ★ | C | PASS | page 293.8 ≤ 300 KiB; core 159.9 KiB, hash and bytes match (core-side warn); game part 133.8 ≤ 140 KiB (warn); brief caps in fix 8 |
| 59 | | C | OWED | desktop ready 342-533 ms (emu), 108 ms local; a real mid-range phone run is owed |
| 60 | | C | PASS | long-task observer at 1×: 0 input long tasks (first tap, typing, hint, solve, maker); 4× proxy 76/61/52 ms in the nits |
| 61 | | C | PASS | context offline after ready: 0 requests; play, solve and maker rebuild all work |
| 67 | | C | PASS | help[6]: "the words and clues are written by hand…; your browser lays out the grid and checks it" |
| 68 | | C | PASS | proposed: "Crossing Notes is a small crossword on airmail paper: solve it, then hold the sheet to the light and turn it over to read the note on the back. Make one from your own words and send it to someone as a gift code." |

## Premium craft (COMPLIANCE row)

| # | Level | Status | Evidence |
|---|---|---|---|
| C34 | must | FAIL | seeded (GEN), DOM only (no WebGL), 293.8 KiB ✓. Fails on two counts. Page-own: `text.ui` unchecked (fix 5), 10 ignored CONFIG fields (fix 7), guide gaps (fix 6). Template-wide: `__qa` has no seek/shots/metrics. The minified ENGINE is safe, because the guide says to leave it and SPEC lines can be found by their text. |

**How this lens tested.** The scratch scripts are in /tmp/claude-0/s/745098434361/scratchpad/critic-crossing-notes-r1-compliance/:
- `audit.js`: 16-state axe sweep and play to the win;
- `faults.js`: 15 CONFIG fixtures on copies (8 error boxes, 7 silent);
- `gifts.js`: old codes, hostile gift, copy and refusal, throwing storage, dark mode;
- `weeks.js`: clock-driven weeks and render-first;
- `perf.js`: long tasks and offline;
- `emu/steps.js`: real viewer, ports 6157/6158;
- `test-src.log` and `test-min.log`: the full suite on source and minified.

The page was never edited. Every fix was prototyped on copies (`page-fix-all.html`, `page-fix-more.html`).

LENS VERDICT: NO-GO
