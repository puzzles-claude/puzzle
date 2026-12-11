# Critic report: Crossing Notes (New), round 4 (final) — GO (COMPLIANCE lens only; the verdict is partial)

**Page:** /home/user/puzzle/games/crossing-notes/page/index.html (303,514 B, unchanged during this review) · **Evidence:** /home/user/puzzle/games/crossing-notes/page/review/round-4/evidence/evidence.json and gather.log, plus this lens's own runs:
- local Chromium over file:// on scratch copies of the page;
- emu-qa on ports 6159/6160 (owner and anon, 390×844);
- node on the engine source and on a mirror holding the shipped minified engine.

Scripts, scratch copies and raw logs are in /tmp/claude-0/s/745098434361/scratchpad/critic-crossing-notes-r4-compliance/. · **Lenses:** COMPLIANCE (§3.4) only, so **this verdict is partial** · **Date:** 2026-12-11

**Scores (this lens's rows only):** ★ 19/21 PASS (0 FAIL; 2 OWED: 10, 55) · non-★ 12/14 applicable PASS (85.7%; 1 FAIL: 56, declined by ruling; 1 OWED: 59; 1 N/A: 25) · craft must C34 1/1 · story: not this lens

**Verdict:** GO (partial). Every ★ row of this lens passes or is on the human-only owed list, and C34 passes. The only failing row is 56, which the owner declined.

**The release itself is not GO today:**
- **★66 fails** in the playtester's lens: a Gentle solve is reported as "no hints" (playtester fix 1, +70 B).
- **The non-★ 90% gate clears only if the phone run is counted in advance.** Row 50 now fails (fix 2 here, +14 B). Without that fix the gate reads 27/30 = 90.0%, 26/29 = 89.7% or 26/30 = 86.7%, depending on how the owed row 59 is counted. With fix 2 it clears on every reading. See the gate section below.

**Core-side (not counted):**
- 58: the core block is 163,800 B (159.96 KiB). It warns above 150 KiB and fails above 160.
- C34: `__qa` has no `seek`, `shots` or `metrics`. The decimal "300 KB" reading is exceeded (303,514 B) only because of the core; the page is 296.40 KiB.
- Both page-side CORE-WORKAROUNDs are filed in core/BACKLOG-0.2.1.md under "For 0.2.2" (line 68).

**Owed before public release: every row a human still owes, across all four lenses:**
- **10 ★ (C):** a same-day USPTO and TMview search for "Crossing Notes", by a person. The story editor adds a real-place check of "Merrin Reach" in the same sitting. The page's own part of the row passes.
- **55 ★ (C):** the fresh-Claude remix test, 10 requests, ≥ 8/10. This lens cannot spawn subagents. Fixes 3–6 are the traps that test would hit.
- **59 (C):** one run on a real mid-range phone. In the same run:
  - log long tasks on the first tap (see the 4× nit);
  - two-thumb typing (playtester);
  - C27 smoothness (art director, stretch).
- **S16 (story editor):** a real screen-reader pass of the result card, with VoiceOver or NVDA.
- **At publish (owner ruling):** set `shareUrl`, and enter the row-68 description (proposed in the rows table).
- **Row 33 beyond the start state is not owed:** axe gives 0 violations in 16 states at each of 3 frames.

## Previous fixes (round 3 → round 4)

| Round-3 item | Status | Evidence (round 4) |
|---|---|---|
| Fix 1 [★57] The visitor line on a gift's result card was hidden under the sticky row on short phones | **HELD** | The line now sits before the h2 (index.html:3633). `cardline.js`: the line is fully visible (19/19 or 25/25 px) at 390×551, 360×551, 390×755 and 320×568, with the hostile, minimal and unicode codes (compliance-gift-card-hostile-390.png) |
| Fix 2 [gate · ★58, C34] Cut the test-only engine exports and the theme `hue` | **HELD** | See "Engine 1.2.2" below: the exports are gone, the tests still cover them, and the leak control works by another route |
| Fix 3 [★55, ★52] The guide should name every place the game's name lives | **PARTLY** | Line 37 now lists text.title, shareGift and shareHouse, but says `text.ui.wrap`. `wrap` is `text.page.wrap` (index.html:321). My round-3 report gave the same wrong path, so this one is on me as well (fix 5) |
| Nit: an emptied `story.cast` passed `check()` | **HELD** | It is now an error (engine.js:1147), with a fault fixture in run.js. In the page the story turns off and `__qa.errors` names it. Nothing tells a remixer (fix 6) |
| Advice: fund 49 and 65 to clear the 90% gate | **DONE** | 49: Standard / Gentle / No hints (closed by ruling). 65: the dated kicker (art director: PASS) |
| Nit: the B3LL / ZZZ cascade | Not funded | A second error still offers the bad word as a fix ("use one of ZZZ, ROPE…") (compliance-fault-config-text-390.png) |
| Nit: the first tap at 4× CPU | Not funded | One long task, now 81 ms (65 ms in round 3). Row 60 passes at 1× |
| Nit: the stale test name "no list ships" | Not funded | run.js:755 |
| Nit: "Six" is hard-coded | Not funded | help[5] (index.html:251) and `claude:search` (index.html:7) |
| Nit: the blocklist matches whole words only | Owner's call | Unchanged |

**Declined items:**
- 44 (sound) and 56 (Copy for Claude in the maker) stay declined, by ruling. I accept both: 44 would cost about 9 KiB, and 56 about 410 B, which would now compete with fixes 1–2 and the playtester's fixes.
- `shareUrl` stays empty until publish, by ruling. I accept that: `wrapUrl` is used only once it is set.

**Regressions found in this lens's area:**
1. CORE-WORKAROUND 1 does only half its job on phones 700 px tall or more: the stats sit under the buttons (fix 1).
2. Moving the offer to 90 s lets two offers come 91 s apart (fix 2, row 50).
3. Core 0.2.1's new `text.config` keys work, but the page's SPEC calls them unknown (fix 4).
4. The new Help row misreports the lane once `rules.assist` is remixed, and that is the guide's own "Easier" recipe (fix 3).

## The non-★ 90% gate, all lenses (44 and 56 declined)

Rows from the four round-4 reports. The P rows come from playtester.md, the A rows from art-director.md, and the C rows from this report.

| Lens | PASS | FAIL | OWED | N/A |
|---|---|---|---|---|
| P (12) | 21, 22, 24, 34, 40, 42, 45, 48, 49 (ruling), 51 | **44** (declined), **50** | — | — |
| A (4) | 31, 32, 36, 65 | — | — | — |
| C (15) | 6, 8, 14, 15, 16, 27, 39, 46, 60, 61, 67, 68 | **56** (declined) | 59 | 25 |
| **All 31** | **26** | **3** | **1** | **1** |

| How the owed row 59 is counted | Today | With fix 2 (row 50, +14 B) |
|---|---|---|
| As passing in advance (round 3's method; the playtester's) | 27/30 = **90.0%**, met with no spare row | 28/30 = 93.3% |
| Left out until the phone run | 26/29 = **89.7%**, missed | 27/29 = 93.1% |
| Counted against | 26/30 = **86.7%**, missed | 27/30 = 90.0% |

- **Row 50 decides the release gate.** It fails because offers can come 91 s apart, which breaks "≤1 offer per 2 min". The playtester found it, and I reproduced it on a fake clock. Fix 2 closes it for +14 B (or the playtester's fix 3, +68 B).
- **60 and 61:** the art director counted them as owed. This lens wired both tests:
  - a long-task observer: 0 long tasks after ready at 1×;
  - offline after ready: 0 requests, and play, solve and the maker all work.
  
  So both pass here, and the table counts them as PASS.

**Every remaining gate-row failure, in every lens:**
- **★66 (P):** a Gentle solve says "no hints" on the card and in the share (playtester fix 1, +70 B). The ★ gate is missed until it is fixed.
- **50 (P, non-★):** fix 2 here, or playtester fix 3.
- **44 (P) and 56 (C):** declined by ruling, and counted as failing.
- **Nothing else.** No ★ row fails in the A, S or C lenses. Every story must and every craft must passes.

**With ★66 and 50 fixed, the release meets every gate.** The phone run (59) and the people's checks (10, 55, S16) are still owed.

## The owner's checks

### Engine 1.2.2
- **Shipped engine:** the ENGINE block (index.html:3208, "engine.js 1.2.2, minified"; `/*!` MIT notice at line 3209) is terser's output of engine.js 1.2.2, byte for byte apart from the trailing newline, with the build's flags.
- **The test-only exports are gone:** `E.TRIGGERS`, `E.render` and `E.textIntents` are undefined. run.js:654–655 asserts this, and it passes on the source and on the minified mirror.
- **The tests still cover them:** `render()` lives in test/render.js (run.js:19), and chromium.js and make-goldens.js use it. Results:
  - Chromium goldens: 26/26;
  - run.js on the source: **173 passed, 0 failed**;
  - on the minified mirror: **172 passed, 1 failed**.
  
  The one failure is the leak negative control (run.js:696–707), "patch points moved: update this control". That is the only expected gap, since the control patches source lines.
- **The leak control still works on a minified build, by another route** (`leakctl.js`):
  - The shipped minified engine: the probe gives 0/900 differing answers, and selfTest #45 is ok (21/21).
  - The same leak planted in the source, then minified with the same terser settings: 900/900 differ, and selfTest #45 FAILS (50/50), 20/21.
  - The readable leaky build behaves identically.
  - Source and shipped engines agree on 1,050 play states.
- **Gift codes:**
  - The 4 old CN1 codes in test/old-codes.json open and re-encode byte for byte (demo 604 chars, minimal 96, unicode 706, max-large 2,123).
  - 1,176 corrupted codes are refused.
  - The 2027 week sweep gives 365/365.
  - A stray `theme.hue` now warns.

### The two CORE-WORKAROUNDs
| Workaround | Marked | Safe | Does what it says |
|---|---|---|---|
| 1. `!important` card height (index.html:164) | Yes: `/* CORE-WORKAROUND: core 0.2.1's sheet fit hides the line and stats */`. Filed for 0.2.2 | Yes: it sits inside `@media (max-width:1179px)` and touches only the win dialog's `max-height`, with a 250 px floor. `--cn-room` is set from the sheet (index.html:3627). Rotating with the card open (390×844→844×390, 412×915→915×412, 360×640→640×360) keeps the card in view (kicker top at 203/225/173) | **Partly.** The line is clear in every case I ran (66 card cases on 10 phone frames). The stats are clear only on frames under 700 px tall. At 390×844, 393×852, 412×915 and 390×760, and in the real viewer's 755 and 796 frames, the stats sit 13–119 px under the buttons (fix 1) |
| 2. Finishing the win scroll (index.html:3634–3636, 389 B) | Yes: a `// CORE-WORKAROUND` line. Filed for 0.2.2 | Yes: it acts only if `scrollY`, `y > 0` and `d.open`. It scrolls "instant" under reduced motion, and `document.onscrollend` is nulled after 900 ms; nothing else uses it | **Yes, on phones.** The header is never cut: 36 cases (6 frames × 6 weeks), 24 more on 393/412/375/390×760, 6 under reduced motion, and the emulator (owner and anon) — 0 cuts. Not covered: the moment after Close (playtester fix 6), and a desktop player's own scroll (nit) |

### The REMIX GUIDE against the page
32 lines, 2,986 chars, 9 sections. Line 11 says the engine is minified and what not to touch, and line 12 says to edit with a whole CONFIG line as old_text. Each `rules` field the guide names is read by GAME or ENGINE: none is silently ignored. Four places where the guide is not true:

| Guide line | Says | The page | Fix |
|---|---|---|---|
| 16 | "Core's: text.shell, text.input, text.save." | Core 0.2.1's error box reads `text.config`, which the SPEC refuses | 4 |
| 25 | "Easier: rules.assist "relaxed"" | It works, but Settings then says "Help: Standard", and Standard can never be had | 3 |
| 34 | "If CONFIG has a problem, the page shows a box…" | A story problem shows no box: the story turns off silently | 6 |
| 37 | "text.ui.wrap" | The key is `text.page.wrap` (index.html:321) | 5 |

### An emptied `story.cast`
- **The check fails it:** engine.js:1147, as `CONFIG.story needs at least one person in cast (cast[0] signs the notes). Fix: add one, or set mode to "off".`, with a run.js fixture that passes.
- **What the page does** (`faults.js`): the page catches the error (index.html:3276–3279), turns the story off, plays on, and pushes the message into `__qa.errors`.
- **What a remixer sees:** no box and no console line. Deleting the cast key, a bad beat key, a beat on "start" and `mode: "full"` all behave the same.
- **With `mode: "off"`, an empty cast is clean.**

### The new core text keys
| Key | Overrides from CONFIG | Warning |
|---|---|---|
| `text.shell.panel` | Yes: the `.pz-play` region's name changes | none |
| `text.input.help.alt` / `.range` | Accepted (not shown on this page) | none |
| `text.config.{heading, claude, ask}` | **Yes:** "PROBE-HEAD Crossing Notes", the button, and "PROBE-ASK:" in the copied text (compliance-fault-config-text-390.png) | **"CONFIG.text.config is not a setting this game reads. Fix: delete it…"** (fix 4) |
| `text.feel.unit`, `text.words`, `text.codes` | Not needed: `formatTime` is the short form; the keys use `text.ui.keysText`; there is no `PZ.codes` | Warns (harmless) |

### The 0.2.1 regression checklist (this lens's part)
- **`.pz-play` region:** it is named "Progress and tools" (local runs and the emulator), and axe is clean.
- **The clue bar's live region:**
  - two live regions are in the initial markup (check-page #27);
  - each word change announces its clue once;
  - "Solved. Turned over: a note from Teodor." is announced once.
- **`PZ.words.keyboard(…, { down: true })`** (index.html:3323): 0 editable elements in play (row 39).
- **Result sheet and win scroll:** see the workarounds above.
- **The visual items** (tap ring, `.is-bad`, 12 px kicker, h3, dark primary button, forced colours) are the art director's. That lens found two leftovers: `.is-bad` on the cursor, and the hairline on the dark primary button.

## Ranked fixes (this lens)

1. **[3 · cross-lens (art director's fix 1), CORE-WORKAROUND 1 · REGRESSION in effect] On phones 700 px tall or more, the result card hides Time and Help under the buttons. That includes 390×844, the most common phone, in the real viewer.**
   - **Evidence:**
     - `cw.js`, all six weeks per frame. The stats sit under the sticky buttons by:
       - 390×844: weeks 2/4/6, 70/18/57 px;
       - 393×852: weeks 2/4/6, 70/13/52 px;
       - 412×915: weeks 2/6, 31/13 px;
       - 390×760: weeks 1/2/3/4/6, 14/70/14/102/119 px.
     - The real viewer (emu-qa, 390×844):
       - anon, frame 755: week 1 sits 19 px under, with the values cut in half (compliance-emu-anon-card-w1-390x844.png); week 2 sits 70 px under;
       - owner, frame 796: week 2 sits 70 px under.
     - compliance-card-w2-390x844-before-after.png, left: the shipped card.
   - **Cause:**
     - index.html:190 compacts the card only under `max-height:699px`.
     - index.html:3640 adds the second button row when `innerHeight >= 700`.
   - **Fix:** the art director's fix 1, "measure the card, not the screen" (+254 B, verified there). I prefer it.
   - **0 B fallback:** index.html:190 (and ui-src/style.css), `@media (max-height:699px)` → `@media (max-height:999px)`.
     - I verified it at 412×915, 430×932, 390×844, 360×640 and 320×568: every week is clear except 320×568 weeks 4 and 6, which is the ruled case. With 899 instead of 999, 412×915 weeks 2 and 6 stay under.
     - The cost: every phone card loses the curve and the share preview, and about 30 px of the after-bar peeks above the card (compliance-card-w2-390x844-before-after.png, right). That is the art director's call.
   - **Verify:** `cw.js` reports `stats < buttons` for every frame and week. Also run emu-qa anon at 390×844 and take the card step for weeks 1 and 2.

2. **[6 · 50 (non-★), decides the 90% release gate · REGRESSION of the 90 s ruling] Two "Stuck?" offers can come 91 s apart; the row says "≤1 offer per 2 min".**
   - **Evidence:** `offer-fix2.js` on a copy of the shipped page, fake clock:
     - the first offer comes at 91 s;
     - one key 0.2 s later;
     - the second offer comes 91 s after that key, about 92 s after the first.
     
     The playtester's `offer.mjs` gives 91 s and 95 s gaps. The cause is index.html:3450, which re-arms `9e4` after every change.
   - **Fix:** index.html:3450 (and ui-src/game.js), `capHint = true; } }, 9e4);` → `capHint = true; } }, offN ? 12e4 : 9e4);`.
     - **+14 B.** It is a cheaper drop-in for the playtester's fix 3 (+68 B).
     - It edits the end of the same line as the playtester's fix 2(b), so the two combine.
   - **Verify:** `offer-fix2.js` on page-fixoffer.html:
     - the first offer still comes at 91 s;
     - nothing at key + 91 s or key + 119 s;
     - the second offer at key + 121 s, and the third 121 s after the next key;
     - no fourth offer at + 200 s, so ≤ 3 holds.

3. **[8 · 55, 49 · the guide's own "Easier" recipe] After `rules.assist: "relaxed"` (guide line 25), Settings says "Help: Standard" while 9 of 33 letters are given. Picking Standard and then Start again still gives 9, so Standard cannot be had. With `"expert"`, Settings says Standard while Hint is hidden, and picking Standard never brings it back.**
   - **Evidence:** `assist.js` on CONFIG copies (assist.log).
   - **Cause:** index.html:3284 defaults `lane: ''`, and line 3304 labels `''` "Standard". Line 3367 then falls back with `|| RU.assist`, so `''` really means "whatever CONFIG says".
   - **Fix (+15 B):**
     - index.html:3284, `lane: ''` → `lane: RU.assist`. `RU` is defined at line 3280.
     - index.html:3304, `{ value: '', label: U.std }` → `{ value: 'standard', label: U.std }`.
     - No stored prefs exist yet, because the page is unpublished.
     - Apply it with the playtester's fixes 1–2, which touch the same row.
   - **Verify:** `assist-fix.js` (assist-fix.log):
     - "relaxed" shows Gentle, and Standard plus Start again gives 0 letters;
     - "expert" shows No hints, and Standard brings Hint back;
     - the shipped CONFIG still shows Standard and 0 letters.

4. **[8 · 54, 53, 55 · from the 0.2.1 migration] Translating the error box, which core 0.2.1 offers as `CONFIG.text.config.{claude, copied, select, ask}` (core/MIGRATION-0.2.1.md:60), works but raises a warning: "…is not a setting this game reads. Fix: delete it". A translated copy then fails the guide's step 5, and the warning tells Claude to delete a working translation.**
   - **Evidence:** `faults.js`, and compliance-fault-config-text-390.png (the override shows).
   - **Fix (+9 B):**
     - engine.js:1115, `for (const k of ['shell', 'input', 'save'])` → `for (const k of ['shell', 'input', 'save', 'config'])`. Re-minify, so that index.html:3254 `for(const e of['shell','input','save'])` becomes `for(const e of['shell','input','save','config'])`.
     - Note it in README §7.4.
     - Guide line 16, `Core's: text.shell, text.input, text.save.` → `Core's: text.shell, input, save, config.` (−2 chars).
   - **Verify:**
     - `faults-fixcfg.js`: warnings are `[]` and the override shows;
     - run.js on the source with the change gives 173 passed, 0 failed (test-cfg.log);
     - the mirror gives 172/1, with the leak control as the only gap.

5. **[8 · ★52, 55 · round-3 fix 3 PARTLY] Guide line 37 sends a renamer to `text.ui.wrap`, which does not exist; the name lives in `text.page.wrap`.**
   - **Fix:** index.html:37, `text.ui.wrap` → `text.page.wrap` (+2 chars). In the same line, `(2-4 sentences, under 600 characters)` → `(2-4 sentences, <600 chars)` (−10) pays for fix 6.
   - **Verify:** check-page #52. The guide with fixes 4–6 is **2,998 chars and 32 lines**, measured with `guidecount2.js` (limit 3,000).

6. **[8 · 23, 55] A remixer who breaks one note, beat or cast entry loses every note, with no box and no console line, while guide line 34 promises a box.**
   - **Evidence:** `faults.js`, 5 story faults. Each gives `__qa.errors` and play goes on, but no box and no console.error appear.
   - **Fix:** index.html:34 becomes `If CONFIG has a problem, a box names each field and its fix, with Copy for Claude; a story problem only turns the story off.` (+22 chars). The guide's step 5 already sends Claude to `__qa.errors`.
   - **Verify:** count the guide (fix 5), and check-page #52 PASS.

**Bytes:** fixes 2–6 add +38 B in code and +12 chars in the guide. With the art director's fix 1 (+254 B), the playtester's seven fixes (+655 B, with fix 2 here replacing their fix 3) and these, the game part is about 140,600 B. That is about 700 B under the 141,312 B hard cap, and the page is about 297.3 KiB.

## Will it start, stay fair, stay legal and survive a remix? (COMPLIANCE)

**It starts, stays fair and stays legal.**
- It is one file. It makes no request but fonts, and none at all after ready.
- It is ready in 344–659 ms (gather), and at 160 ms even when `claude.use()` never resolves.
- The engine is seeded. The shipped minified engine provably matches its tested source.
- Every week follows the local date, never "Week 7".
- Share text carries no letters and no URL, and the hash is never touched.
- A hostile gift renders as text, under "Made by a visitor, not by @puzzle", on all four surfaces.
- When the clipboard refuses, the page shows the text and selects it.

**Twenty-one broken CONFIGs** each show the box with Copy for Claude, and the refusal path works too.

**Remix safety is where this final round still leaks:**
- The guide's "Easier" recipe produces a Help row that lies (fix 3).
- A translator who reaches the error box is told to delete their work (fix 4).
- Line 37 names a key that does not exist (fix 5).
- One bad story field silently drops every note (fix 6).

None of these fails a gate row on the shipped page. Each would cost a fresh Claude a repair in the owed remix test (★55), and together they cost +38 B and 12 guide characters.

**The player-facing items are on other lenses' rows:**
- The card's stats sit under the buttons on most tall phones (fix 1, which is CORE-WORKAROUND 1 working only half way).
- The 91 s offers decide the 90% gate (fix 2).

## Quality bar (COMPLIANCE rows)

| # | ★ | Lens | Status | Evidence |
|---|---|---|---|---|
| 1 | ★ | C | PASS | check-page #1: the file starts with `<!DOCTYPE html>` |
| 2 | ★ | C | PASS | check-page #2/#3. `perf1.js`: 0 non-font requests; 0 requests at all after ready |
| 3 | ★ | C | PASS | check-page: no forbidden API. Copy starts inside click. The refusal path shows the textarea, focused, with all 383 chars selected |
| 5 | ★ | C | PASS | Ready in 344–659 ms (gather). With `use()` never resolving: ready at 160 ms, and moves work |
| 6 |  | C | PASS | With throwing storage: ready, and "Progress isn't saved in this view. It lasts until you close the page." No direct-storage warning |
| 7 | ★ | C | PASS | No hash or route builder. The hash is "" before and after a solve; gifts are pasted codes; the share has no URL (`shareUrl` ""; ruling) |
| 8 |  | C | PASS | No `claude:capabilities` meta: 0 hits |
| 9 | ★ | C | PASS | check-page: no Math.random/Date in ENGINE. engine-test: tripwire armed, and selfTest twice gives the same result |
| 10 | ★ | C | OWED | The page's part passes ("Merrin Reach crossword" kicker). A same-day USPTO/TMview search by a person is owed |
| 11 | ★ | C | PASS | name-lint PASS on 15 surfaces. meta-check REVIEW 63: "Merrin Reach" is coined (art director: PASS) |
| 13 | ★ | C | PASS | `/*!` MIT notice on the engine (index.html:3209). xmur3 and fmix32 are public domain and credited |
| 14 |  | C | PASS | help[6] credits the fonts (Archivo, IBM Plex Mono, Newsreader; OFL) and the code (xmur3 by bryc, fmix32 by Appleby) |
| 15 |  | C | PASS | check-page "Credits" present. help[6] read in the Help dialog |
| 16 |  | C | PASS | name-lint: no claims, no scarcity, no email field |
| 17 | ★ | C | PASS | selfTest 21/21: all six house weeks, the demo gift and the lanes. 26/26 goldens |
| 18 | ★ | C | PASS | The grade is computed by run.js's friendliness tests (173/0), not declared: each week is "friendly, 2 crossings per entry" in selfTest |
| 19 | ★ | C | PASS | selfTest 41 ms. The maker's build runs through `PZ.rng.offThread` (run.js:962 test). House weeks build in ≤ 1.7 ms at 4× |
| 20 | ★ | C | PASS | 2027 sweep 365/365. `weeks.js`: 12-11 gives week 1 only; 12-21 gives weeks 1→3; 2027-03-01 gives all six, then the archive, never "Week 7" |
| 23 | ★ | C | PASS | 21 CONFIG faults each give the box and Copy for Claude, and the refusal path works. Story faults turn the story off (fix 6) |
| 25 |  | C | N/A | No par or target is shown, only elapsed time |
| 27 |  | C | PASS | Two live regions in the markup. Each clue is announced once per word change; "Solved…" once |
| 33 | ★ | C | PASS | axe 0 in 16 states at 390×844 light, 1240×800 dark and 360×640 light (poster, play, dialogs, maker, gift, card) |
| 39 |  | C | PASS | 0 editable elements in play (check-page). The in-page keyboard uses `down: true` (index.html:3323) |
| 46 |  | C | PASS | Gather: 0 rAF calls in 5 s idle |
| 52 | ★ | C | PASS | check-page order. The guide is 32 lines, 2,986 chars, 9 sections. Its content needs fixes 3–6 |
| 53 | ★ | C | PASS | Every page string is in CONFIG.text. The one GAME literal (index.html:3364) goes to the error box by design. Ids match the pattern |
| 54 | ★ | C | PASS | Shipped page: errors and warnings `[]` (engine-test and emu). `text.config` gives a false warning on remix (fix 4) |
| 55 | ★ | C | OWED | Fresh-Claude remix test; no subagents in this lens |
| 56 |  | C | FAIL | The maker has no Copy for Claude. Declined by ruling |
| 57 | ★ | C | PASS | Hostile gift as text (0 img), with the label on the envelope, poster, card and back; blocklist and caps hold (compliance-gift-card-hostile-390.png) |
| 58 | ★ | C | PASS (page-own) | Page 296.40 KiB (cap 300). Game part 139,714 B (hard cap 141,312). Core block 159.96 KiB (core-side warn) |
| 59 |  | C | OWED | Gather ready ≤ 659 ms. One real mid-range phone run is owed |
| 60 |  | C | PASS | Long-task observer at 1×: 0 after ready. At 4×, the first tap is one 81 ms task (nit) |
| 61 |  | C | PASS | Offline after ready: 0 requests. Play, solve and the maker's build all work |
| 67 |  | C | PASS | help[6] "How these are made…" (meta-check PASS) |
| 68 |  | C | PASS | Proposed: "Crossing Notes is a small crossword on airmail paper: fill it from the clues, then hold it to the light and turn it over to read the note on the back. Make one from your own words and send it to someone as a gift code." |

## Premium craft (COMPLIANCE row)

| # | Level | Status | Evidence |
|---|---|---|---|
| C34 | must | PASS (page-own) | `__qa.ready`; seeded; one file; no WebGL. Remix: the guide says the engine is minified and gives the one edit allowed (a SPEC line). Core-side: no `seek`, `shots` or `metrics`, and the decimal 300 KB reading is exceeded only by the core |

**This lens's counts:** ★ 19 PASS, 0 FAIL, 2 OWED · non-★ 12 PASS, 1 FAIL (56, ruled), 1 OWED, 1 N/A · C34 PASS.

## Further nits (owner's call)
- **"Six" is hard-coded** in help[5] and `claude:search`. The guide's new-week recipe does not mention it, and it has 2 chars to spare after fixes 4–6. The cheapest copy fix is "House crossings go up…" and "Crossings from a ferry hut…go up one a week" (the story editor's call).
- **The Story row says "On" when `story.mode` is "off"**, and toggling it does nothing. Hide the row when the mode is off.
- **The B3LL / ZZZ cascade:** a second error offers the bad word as a fix.
- **The first tap at 4× CPU** is one 81 ms long task (65 ms in round 3), probably the fit pass that measures the tallest clue. Log it in the phone run.
- **The win-scroll finish is not limited to phones.** At 1240×700, after a player's own 120 px scroll, the header stays cut, because the document cannot scroll further. It is harmless.
- **`--cn-room` is stale after a resize** with the card open. The 250 px floor and the rotation runs keep this safe.
- **Guide line 31** says `APP = "crossing-notes"`, but the page uses single quotes (index.html:3274). An exact-match edit would miss.
- **core/BACKLOG-0.2.1.md:68 says the scroll fix is "about 80 B"**; BUILD-NOTES measures 389 B.
- **BUILD-NOTES gives the page as 303,508 B**; it is 303,514 B (shell 0.3.2's late fix).
- **run.js:755's test name** says "no list ships".

## How this lens tested
- **Engine:** run.js on the source and on a mirror with the shipped engine (test-src.log, test-min.log), and on the source with fix 4 (test-cfg.log). `leakctl.js` covers the shipped, leaky-minified and leaky-readable builds; terser output was diffed against the shipped block.
- **Pages:** `faults.js` (35 fixtures, 390×844), `assist.js` and `assist-fix.js`, `cw.js` (all six weeks on 10 phone frames, plus a desktop frame, with fallback copies at 899 and 999), `rot.js`, `audit.js` (axe and announcements in 16 states at 3 frames), `gifts.js`, `cardline.js`, `perf1.js` and `perf4.js`, `weeks.js`, `offer.js` and `offer-fix2.js` (fake clock).
- **Emulator:** emu-qa on ports 6159/6160 with a firstWeek copy at 390×844, owner and anon: VERDICT PASS, errors and warnings `[]`, hash "", panel "Progress and tools".
- **Guide counts:** `guidecount2.js`.
- **Location:** everything is in /tmp/claude-0/s/745098434361/scratchpad/critic-crossing-notes-r4-compliance/.
- **The page was not modified.**

LENS VERDICT: GO
