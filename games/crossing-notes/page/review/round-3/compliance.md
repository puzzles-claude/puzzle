# Critic report: Crossing Notes (New) — NO-GO (partial: COMPLIANCE lens only, round 3)

**Page:** /home/user/puzzle/games/crossing-notes/page/index.html (304,945 B) · **Evidence:** /home/user/puzzle/games/crossing-notes/page/review/round-3/evidence/evidence.json and gather.log, plus this lens's own runs (local Chromium on scratch copies; emu-qa on ports 6167/6168) · **Lenses:** COMPLIANCE (§3.4) only, so **this verdict is partial** · **Date:** 2026-12-11
**Scores (this lens's rows only):** ★ 19/21 PASS (0 FAIL; 2 OWED: 10, 55) · non-★ 12/14 applicable PASS (85.7%; 1 FAIL: 56; 1 OWED: 59; 1 N/A: 25) · craft must C34 1/1 · story: not this lens
**Verdict:** NO-GO (partial). Every ★ row of this lens passes or is owed, and C34 passes. The NO-GO is the release's non-★ 90% gate, which the owner asked this lens to judge:
- With 44, 49 and 56 declined, and 65 still failing (Art Director), the page reaches at most 26/30 = 86.7%. That needs 27.
- Fix 2 frees 717 B in the engine. That pays for row 49 (296 B) and leaves room for the Art Director's 54 B row-65 fix. With both rows, the page reaches 27/30 = 90.0% on today's evidence, and 28/30 once the phone run passes.

**Core-side (not counted):**
- 58: the core block is 163,802 B (159.96 KiB). It warns above 150 KiB and fails above 160, so 41 B spare.
- C34: `__qa` has no `seek`, `shots` or `metrics`.
- C34: the decimal "300 KB" reading is exceeded (304,945 B) only because of the core. The page is 297.8 KiB.
- The core's win card scrolls the page by `stage.top − 4` (index.html:3030–3032); see Regressions.

**Owed before public release:**
- 10: a same-day USPTO and TMview search for "Crossing Notes", by a person. The page's part of the row passes now.
- 55: the fresh-Claude remix test. This lens cannot spawn subagents.
- 59: one run on a real mid-range phone. The emulator is ready in 278–656 ms.

## The non-★ 90% gate (owner's question)

**Not cleared. Fund 49 first, and take 65 with it.**

**The arithmetic:**
- There are 31 non-★ rows. Row 25 is N/A, so 30 apply, and 90% needs 27 PASS.
- **Failing today:**
  - 44: declined; no sound kit, 9 KiB.
  - 49: declined; 296 B.
  - 56: declined by owner ruling.
  - 65: no date on screen. The Art Director failed it in rounds 1, 2 and 3, and the owner's round-3 ruling does not mention it (art-director.md fix 4).
- 59 is OWED, from the human-only list.
- **Today:** 26/30 = 86.7% if 59 is counted as passing ahead of the phone run, or 25/30 = 83.3% if it is not. Either way the gate is not cleared.

**At risk: 50 (the Playtester's call).**
- Row 50 asks for an offer after 90 s with no progress, after 3 errors in 60 s, or after 6 undos in 30 s, plus a purist toggle.
- The page offers "Stuck?" once after 120 s with no progress (index.html:3432–3434), at most 3 times a puzzle.
- The only purist route is hiding Hint in CONFIG, which a player cannot do.
- If the Playtester fails 50, a third row must flip.

**Which row to fund first: 49.**
- It is the row players feel.
- It is measured at 296 B.
- A "no hints" lane would also give row 50 its purist toggle.
- With 49 alone, the page reaches 27/30 = 90.0% only if 59 is counted in advance, so there is no margin.

**Then 65:** the Art Director's fix 4 (+54 B) fits today. With 49 and 65:
- 27/30 = 90.0% on today's evidence;
- 28/30 = 93.3% after the phone run.

**If 50 also fails:** 56 (about 410 B) is the next row. It still fits after the ledger below, with about 137 B to spare.

**The others:** 44 (9 KiB) cannot fit, and its decline stands.

**Byte ledger** (game part today 141,143 B; hard cap 141,312 B; 169 B spare):

| Change | Bytes | Measured on | Now or 0.2.1 |
|---|---|---|---|
| Fix 2: test-only engine exports and SPEC `hue` out | −717 | trimmed engine, terser output (−683) + page copy (−34) | now (engine-only, no core change) |
| Row 49, help lanes (owner's figure) | +296 | round-3 rulings | now, paid by fix 2 |
| Fix 1: visitor label above the gift title | +39 | page copy | now |
| Fix 3: guide rename line | −17 | page copy; check-page PASS on 52 | now |
| Art Director fixes 1–4 (includes row 65, +54) | +21 | art-director.md | now |
| **Total** | **−378** | game part 140,765 B, **547 B under the cap** | |

- Without fix 2, the same set comes to +339 B, which is 170 B over the cap. So row 49 ships now only with fix 2. Otherwise it waits for core 0.2.1.
- Waiting for core 0.2.1:
  - the win-card scroll;
  - the core's own `hue` in its base theme spec (index.html:756);
  - `__qa` seek, shots and metrics;
  - the core block size.

## Previous fixes (round 2 → round 3)

| Id | Round-2 fix | Builder | Status | Evidence |
|---|---|---|---|---|
| C1 | [3] The restart Undo chip covered Contents (≡) | done | HELD | chip3.js at 390×640, 360×640, 390×551 and 320×568, mid-solve and solved. The chip sits in the dock as a 68×48 pill and overlaps 0 buttons or cells. The ≡ hit test returns Contents. A tap restores the moves (3 or 33). The status reads "Started again." Emulator: chip [162,499,67,48] in the 551 frame (compliance-emu-restart-chip-anon-390.png, compliance-chip-solved-390x640.png) |
| C2 | [4 · ★57] Visitor label on the result card and in Your gifts | done | HELD as specified | The card line is "Made by a visitor, not by @puzzle", with `aria-describedby="cn-bn cn-ln"`, and axe 0 on the card. Your gifts carries the label (compliance-emu-gift-card-anon-390.png, compliance-emu-your-gifts-anon-390.png). On short frames the line sits under the sticky action row: fix 1 |
| C3 | [4 · ★10] Genre subtitle | done | HELD | Kicker "Merrin Reach crossword · Week {n}" (CONFIG line 340). help[0] reads "Fill the crossword from the clues…". `text.subtitle` did not come back |
| C4 | [6 · 57] Long visitor word cut off on the back | done | HELD | `overflow-wrap:anywhere`: the hostile gift's back paragraph overflows by 0 px |
| C5 | [8 · ★20, ★58] Dead weekly shuffle | done | HELD | Engine 1.2.1. The shipped ENGINE equals terser(engine.js) byte for byte. run.js gives 171/0 on the source. The minified mirror gives 170/1, and its only failure is the leak negative control. Fixed-clock runs from 2026-12-11 to 2027-03-01 never show "Week 7" |
| C6 | [8 · C34] Unread CONFIG inputs | done | PARTLY | Beat `on:"start"` errors and turns the story off. `who` and `alt` warn. Story mode "full" errors. **But `theme.hue` is still accepted with no warning.** BUILD-NOTES:121 calls this core-side, yet the page's own SPEC re-declares it (engine.js:1132). Removing it there makes a stray `hue: 20` warn "CONFIG.theme.hue is not a setting this game reads", and the shipped page keeps 0 warnings (hue.js). This is folded into fix 2 (−34 B) |
| C7 | [8 · ★55, C34] Three guide traps | done | HELD | All three lines are in the guide: 32 lines, 2,994 chars, 9 sections. A new trap, renaming, is fix 3. The guide is 6 chars under its cap, so any addition must pay for itself |
| C8 | [8 · 56] Copy for Claude in the maker | declined (owner) | DECLINED, accepted | 56 stays FAIL. It is not needed for the gate if 49 and 65 land. It is the third row to fund if the Playtester fails 50 |

**Declined items, judged:**
- **49, help lanes: decline overturned on bytes.**
  - It was declined at 127 B over the cap.
  - Fix 2 frees 717 B by removing exports that only the tests use, with no player-facing change. So the bytes reason no longer holds.
  - The gate needs the row.
- **44, sound: decline accepted.** About 9 KiB cannot fit, even after fix 2.
- **56, Copy for Claude in the maker: owner ruling accepted.** If the owner funds it, it fits after fix 2.
- **shareUrl stays empty: accepted.** The share text is "Crossing Notes · Merrin Reach · Week 1 / ▁▁▂▂▂▃▄▅▇█ 0:02 / 1 check · @puzzle". It has no URL, no letters and no grid, and the hash stays "".
- **Round-2 nits:**
  - **Fixed:**
    - the README blocklist line;
    - `'start'` in beatCheck.
  - **Still there (listed under Further nits):**
    - the 4× first tap, now 65 ms (it was 74);
    - the B3LL cascade, which still offers "BLL";
    - an emptied `story.cast` gives no error;
    - the run.js:737 test name still says "no list ships";
    - whole-word blocklist false positives (owner's call).

**Regressions:**
1. **At the win, the page slides up and cuts the header (cross-lens: Art Director and Playtester; core-side code).**
   - **Where:** core 0.2.0's win card calls `scrollBy({top: min(stage.bottom − card.top + 16, stage.top − 4)})` when the card would cover the stage (index.html:3030–3032). The trace in winscroll4.js shows one `scrollBy({top: 22.95, behavior: 'smooth'})` at 896 ms.
   - **How far:** at 390×592 the page scrolls 23 px and the kicker line is cut off (compliance-win-bar-390x592.png). Other frames scroll 60 px at 551, 9 px at 640 and 68 px at 755.
   - **New in round 3:** round 2's owner win shot at 592 kept the header whole. The likely cause is that the stage now starts lower or the card is taller.
   - **Not the cause:** focus moving to Share. `preventScroll` on `cp.focus()` (index.html:3632) changes nothing.
   - **Fix:** core 0.2.1 should scroll only enough to clear the overlap, never past the header.
   - It is not one of this lens's rows.
2. **The ★57 card line is clipped on short frames.** This is a gap in C2 rather than a regression (round 2 had no line at all): fix 1.

Nothing else regressed:
- the suite passes on the source and the mirror;
- no-leak: 1,050 states, 0 differ;
- old CN1 codes open;
- the hash is untouched;
- the error box and its refusal path work;
- the page works offline;
- axe is 0 everywhere.

## Top fixes (by player impact)

1. **[4 · ★57] On short phones the "Made by a visitor, not by @puzzle" line on a gift's result card is hidden under the sticky Close / Copy a reply row.**
   - **Evidence:** cardline.js and compliance-card-label-before-after-390x551.png.
     - A hostile gift with a two-line title shows 7 of the line's 25 px at 390×551 and 360×551.
     - Any title at 320×568 shows 0 px.
     - One-line titles at 551 px or taller are fine.
     - Screen readers still get it through `aria-describedby`.
     - The envelope, poster, back and Your gifts are labelled, so this is the last visual gap.
   - **Fix:** index.html:3627 (ui-src/game.js:377): `if (ln) ln.id = 'cn-ln';` → `if (ln) ln.id = 'cn-ln', g && d.querySelector('h2').before(ln);`
     - This puts the label between the kicker and the visitor's title, on gift cards only. House cards keep the story line under the title.
     - +39 B; fits today's headroom.
   - **Verify:**
     - Re-run cardline.js at 390×551, 360×551 and 320×568. The line should show 25/25 px everywhere except the hostile two-line title at 320×568 (14/25; the card scrolls).
     - The order should read kicker, line, title.
     - `aria-describedby` should still be "cn-bn cn-ln", and axe 0 on the card.
     - The emulator gift run as anon should pass.

2. **[8, decides the release gate · 49, 65 (non-★ 90%), ★58, C34] Free 717 B so row 49 can ship. The engine ships three exports only the tests use, plus a theme key the page never reads.**
   - **Evidence:** a trimmed engine.js through the same terser command.
     - ENGINE goes from 54,402 to 53,719 B (−683).
     - selfTest stays 21/21, and encodeGift round-trips (604 chars).
     - `run.js --quick` on the trimmed source gives 165/3, and the 3 failures are exactly the removed exports' own tests.
     - GAME calls none of them: `grep TRIGGERS|textIntents ui-src/game.js` finds 0.
     - Removing `hue` (−34 B) is tested above under C6.
     - Do not touch `encodeRaw`: `encodeGift` uses it (engine.js:972).
   - **Fix, in engine.js:**
     - Delete `const TRIGGERS = …` (line 631) and `TRIGGERS,` from the export at line 1243.
     - Move `render` (lines 540–544) into a test helper, e.g. test/render.js, and drop `render,` from line 1245.
     - Delete `textIntents` (lines 741–748), its mention in the header (line 10) and `textIntents,` at line 1247.
     - Delete `hue: { type: 'number', min: 0, max: 360 }, ` at line 1132.
     - Set VERSION to '1.2.2'.
   - **Fix, in the tests:**
     - run.js:259 and make-goldens.js:45 take `render` from the helper.
     - test/chromium.js:27 runs inside the page, so compare `digest` only there, or pass the helper in with `page.evaluate`.
     - run.js:540–548: move the textIntents tests with the function, or delete them.
     - run.js:637: assert the SPEC beats enum `['unit','solved','revealed']` instead of `E.TRIGGERS`.
   - **Fix, in README:** update lines 87, 169, 202 and 300.
   - **Then:** re-run assemble, build row 49 (+296 B), and take the Art Director's fix 4 for row 65 (+54 B).
   - **Verify:**
     - The ENGINE block equals terser(engine.js) and is about 53,685 B.
     - selfTest 21/21. run.js passes on the source, and the minified mirror fails only the negative control.
     - The shipped page has `__qa.errors` and `.warnings` [].
     - A stray `theme.hue` warns.
     - The 4 old CN1 codes in codes.json still open.
     - The game part is 140,765 B or less with all the ledger items in, and check-page passes row 58.

3. **[8 · ★55, ★52, C34] Renaming the game is a remix trap the guide does not mention. "Crossing Notes" is hard-coded in five CONFIG strings, and the guide's line 2 sends a renamer only to `<title>`, `text.title` and `claude:search`.**
   - **Evidence:** the name is in `text.ui.wrap` (line 323: "…Open Crossing Notes, tap Open a gift…"), shareGift (391) and shareHouse (392), as well as `<title>`, `text.title` and the meta. A rename following the guide today leaves the old name in every share and in the gift wrapper.
   - **Fix:** the guide is at 2,994 of 3,000 chars, so the change pays for itself.
     - index.html:9: delete " For Claude, or anyone, changing it."
     - index.html:37 becomes `  2. <title> (2-4 words), text.title, claude:search (2-4 sentences, under 600 characters) and every "Crossing Notes" in text name it.`
     - −17 B; 2,977 chars.
   - **Verify:** check-page PASS on 52 (≤40 lines, ≤3,000 chars, 9 sections).

## Will it start, stay fair, stay legal and survive a remix? (COMPLIANCE)

**It starts, stays fair and stays legal.**
- **It starts:** ready in 278–656 ms in the emulator, and in 99 ms when `use()` never resolves.
- **Storage:** with storage that throws, the page says where progress lives.
- **Offline:** no requests after ready, and the maker builds offline.
- **The engine** is byte-identical to its tested source. selfTest builds all six crossings in 37–38 ms, and the no-leak probe finds nothing on the minified engine.
- **Dailies** follow the local date: 365/365 in the sweep, the right posted week on four fixed clocks, and "Week 7" never appears.
- **Errors:** 24 CONFIG fault fixtures each open the error box with Copy for Claude and a working refusal fallback.
- **Gifts:**
  - old codes of 96–2,123 chars open, and the hash stays "";
  - the share text carries no letters or URL;
  - a hostile gift renders as text, with 0 injected elements and a label on every surface.

**Two gaps remain, and they are small:**
- the label can sit under the sticky buttons on a short phone (fix 1);
- a remixer who renames the game will miss five strings (fix 3).

**The release gate:** the bigger question is the non-★ 90% gate, which this page misses by one row today and by two on strict counting. The cheapest way through is to stop shipping test scaffolding in the engine (fix 2), spend those bytes on the Help lanes (row 49), and take the Art Director's 54 B date. That clears the gate with about 547 B still under the cap.

## Quality bar (COMPLIANCE rows)

| # | ★ | Lens | Status | Evidence |
|---|---|---|---|---|
| 1 | ★ | C | PASS | doctype; one file, 304,945 B (297.8 KiB); no thumb.png |
| 2 | ★ | C | PASS | only the pinned Google Fonts sheet; requests other than fonts: []; offline after ready: 0 (perf1.js) |
| 3 | ★ | C | PASS | no forbidden APIs (check-page); clipboard only in click handlers; refused and throwing copy both leave the text selected |
| 5 | ★ | C | PASS | emu ready 278–656 ms; `use()` never resolving: ready in 99 ms, first key moves |
| 6 | | C | PASS | storage that throws: ready, "Progress isn't saved in this view…", 0 errors |
| 7 | ★ | C | PASS | `location.hash` "" before and after solve and gift; gifts are text codes (96–2,123 chars) |
| 8 | | C | PASS | no `claude:capabilities` meta; the account save falls back to the device |
| 9 | ★ | C | PASS | ENGINE = terser(engine.js 1.2.1) byte for byte; run.js 171/0 source, 170/1 mirror (negative control only); selfTest 21/21 |
| 10 | ★ | C | OWED | page part passes: "Merrin Reach crossword" kicker, help[0] "Fill the crossword…"; same-day USPTO/TMview search owed |
| 11 | ★ | C | PASS | name-lint PASS; Merrin and Reach are coinages; no third-party names in title, meta, UI, guide, share |
| 13 | ★ | C | PASS | `/*!` MIT notices kept for core, pz-words and engine; xmur3 and fmix32 credited as public domain |
| 14 | | C | PASS | no third-party word lists, quotes or inlined fonts; the blocklist is the page's own ROT13 list |
| 15 | | C | PASS | help[6] credits Archivo, IBM Plex Mono, Newsreader (OFL), xmur3, fmix32 |
| 16 | | C | PASS | no health, brain or IQ claims, no scarcity, no email field |
| 17 | ★ | C | PASS | selfTest and run.js: all 6 house crossings build and validate; the demo gift round-trips |
| 18 | ★ | C | PASS | grade computed by the friendliness tests in run.js (171/0), not declared |
| 19 | ★ | C | PASS | selfTest builds all six in 37–38 ms (gather); the maker builds off-thread, offline too |
| 20 | ★ | C | PASS | local-date sweep 365/365 (gather); fixed clocks 2026-12-11 → 2027-03-01 post the right week; no "Week 7" |
| 23 | ★ | C | PASS | 24 browser fault fixtures: every error opens the box with Copy for Claude and a refusal fallback; the syntax error names line 245 |
| 25 | | C | N/A | no par or target shown (elapsed time only) |
| 27 | | C | PASS | 2 live regions in the markup; clue announced once per word change; win announced once (audit.js) |
| 33 | ★ | C | PASS | axe 0 in 16 states at 390 light, 1240 dark and 360×640; 0 in the emulator (mid-solve, gift card) |
| 39 | | C | PASS | 0 editable elements in play; text fields only in the opener and maker; the `.pz-key` workaround is safe (kb.js) |
| 46 | | C | PASS | gather: 0 rAF calls in 5 s idle |
| 52 | ★ | C | PASS | order correct; guide 32 lines, 2,994 chars, 9 sections, ends "Before you finish"; rename trap in fix 3 |
| 53 | ★ | C | PASS | every new string is in `text.ui`; a new key that follows the guide renders; error-box English by design |
| 54 | ★ | C | PASS | `__qa.errors` and `.warnings` [] on the shipped page; deleted `ui.offer` errors; unknown ui key warns; `hue` remnant in fix 2 |
| 55 | ★ | C | OWED | fresh-Claude remix test (no subagents in this lens) |
| 56 | | C | FAIL | the maker has no Copy for Claude; declined by owner ruling (C8) |
| 57 | ★ | C | PASS | label on envelope, poster, card line, back and Your gifts; textContent (0 injected img); blocklist; caps; card clipping is fix 1 |
| 58 | ★ | C | PASS | page 297.8 ≤ 300 KiB; game part 141,143 ≤ 141,312 B hard cap (169 B spare); core 159.96 KiB core-side |
| 59 | | C | OWED | emu ready ≤ 656 ms; a real mid-range phone run is owed |
| 60 | | C | PASS | 1×: 0 input long tasks; 4× proxy: one 65 ms task on the first tap (nit) |
| 61 | | C | PASS | offline after ready: 0 requests; play, solve and the maker all work |
| 67 | | C | PASS | help[6]: the words and clues are written for each crossing, and the browser lays out and checks the grid |
| 68 | | C | PASS | proposed: "Crossing Notes is a small crossword on airmail paper: fill it from the clues, then hold it to the light and turn it over to read the note on the back. Make one from your own words and send it to someone as a gift code." |

## Premium craft (COMPLIANCE row)

| # | Level | Status | Evidence |
|---|---|---|---|
| C34 | must | PASS (page-own) | `__qa.ready`; seeded (no Math.random); one file; no WebGL. Core-side: no seek, shots or metrics, and the decimal 300 KB reading is exceeded only by the core. The `hue` remnant goes in fix 2 |

## Further nits

- **An emptied `story.cast` (`[]`) passes `check()` with no error.** The beats then name nobody. Make the cast spec require at least one entry when the engine is next touched (fix 2), and add a run.js test.
- **The B3LL cascade.** A non-letter in an answer gives a second error that offers "BLL" as the answer.
- **The first tap at 4× CPU** is one 65 ms long task (74 in round 2). Row 60 passes at 1×.
- **run.js:737's test name** still says "no list ships", but the blocklist does ship.
- **The blocklist matches whole words,** so it has false positives (owner's call).
- **"Six" is hard-coded** in help[5] and in `claude:search`. A remix that adds a week must edit both. The guide has no room to say so until fix 3 lands; 0.2.1 can add it.
## How this lens tested

**Engine and tests:**
- Diffed the shipped ENGINE against terser(engine.js 1.2.1): identical.
- Ran test/run.js on the source (171/0) and on a minified mirror (170/1, the negative control only).
- Ran the no-leak probe on the minified engine: 1,050 states, 0 differ.
- Built a trimmed engine and ran selfTest, encodeGift and `run.js --quick` on it.

**Browser runs.** Local Chromium on scratch copies under /tmp/claude-0/s/745098434361/scratchpad/critic-crossing-notes-r3-compliance/:
- faults.js: 24 CONFIG fixtures, including the new trigger, `who`/`alt`, "full", http shareUrl and new-key ones.
- gifts.js:
  - old, hostile and blocked codes;
  - maker copy and refusal;
  - throwing storage;
  - `use()` that never resolves.
- weeks.js: four fixed clocks.
- audit.js: axe in 16 states × 3 viewports, the announcer log and requests.
- perf1.js and perf4.js: long tasks, offline.
- chip3.js and cardline.js: hit tests and the label's visible pixels.
- kb.js and card.js: the CORE-WORKAROUNDs.
- winscroll2.js and winscroll4.js: the win-scroll trace.
- hue.js: SPEC `hue` with and without a stray key.
- newkey3.js: the guide's new-key recipe.

**Emulator:**
- emu-qa on ports 6167/6168 as anon at 390 light: axe mid-solve, the restart chip, the gift poster, the card and Your gifts.
- Result: PASS.
- `__qa` lists empty, hash "".

**Screenshots.** All were opened and checked:
- compliance-emu-restart-chip-anon-390.png
- compliance-chip-solved-390x640.png
- compliance-emu-gift-poster-anon-390.png
- compliance-emu-gift-card-anon-390.png
- compliance-emu-your-gifts-anon-390.png
- compliance-card-label-before-after-390x551.png
- compliance-win-bar-390x592.png

**Gate counts:** cross-checked against art-director.md (row 65 FAIL, fix 4 at +54 B).

LENS VERDICT: NO-GO
