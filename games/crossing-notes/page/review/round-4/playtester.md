# Critic report: Crossing Notes (New), round 4 (final) — NO-GO (PLAYTESTER lens only; the verdict is partial)

**Page:** /home/user/puzzle/games/crossing-notes/page/index.html (303,514 B, unchanged during this review) · **Evidence:** /home/user/puzzle/games/crossing-notes/page/review/round-4/evidence/evidence.json, plus my own runs:
- emulator ports 6153,6154: owner 390×592 and anon 390×551, real viewer, web fonts;
- local Playwright with CDP touch and the real web fonts at 320×568, 360×551, 360×640, 375×667, 390×551, 390×592, 390×844 and 1240×800.

Scripts, scratch copies and raw output are in /tmp/claude-0/s/745098434361/scratchpad/critic-crossing-notes-r4-playtester/. · **Lenses:** PLAYTESTER (§3.1) only · **Date:** 2026-12-11

**Scores (this lens's rows only):** ★ 7/8 · non-★ 10/12 (83%) · craft musts 8/8 applicable (C13 and C18 N/A), stretch 1/2 · story: not this lens

**Verdict:** NO-GO. The decisive reason is ★66, a regression from the new Help row: a **Gentle** solve, which starts with 9 of 33 letters given, shows "Help: no hints" on the card and shares "no hints · @puzzle". The share names no lane, so it looks exactly like an unaided solve. The fix is +70 B (fix 1). Every round-3 fix held except the Help row, which is PARTLY: besides ★66, it ignores a change on the current grid without saying so (fix 2). Row 50 also fails again: moving the offer to 90 s lets two offers come 91 s apart, against "≤1 offer per 2 min" (fix 3).

**Core-side (not counted):**
- ★38 and ★41 now rest on core 0.2.1's `PZ.words.keyboard(…, { down: true })` (index.html:3169, 3323). The 0.2.0 page workaround is gone, and the keyboard passes 20/20 paced, 20/20 burst, 20/20 two-thumb and 1 letter per 20 px slide at 551, 592 and 640.
- One core 0.2.1 change causes the regression in fix 4. The shell now shows a tool's returned sentence only if the tool wrote no status itself (index.html:2809, `if (n === wrote)`).

**Owed before public release:** two-thumb typing on a real phone (row 59, compliance's row). `shareUrl` is set at publish (owner ruling).

## Two cold first sessions on week 1 (the ★47 waiver)

The same solver models as round 3 (`cold.mjs`): real touch on the on-screen keys, real waits (no fake clock) and real web fonts. Neither solver used any help.

| Model | Frame | Card timer | From page open | Notes |
|---|---|---|---|---|
| **A**, a quick stranger: 6 s on the first frame; reads 3.3 words/s; 0.45 s per key; 2 typos fixed with Delete; skips 1 Down once | 390×844 | **2:27** | **2:37** (156.6 s) | 33 letters, 37 keys. Statuses: the tip, then "Solved. The sheet turns over." `scrollY` 0. No clue clipped. 0 errors. Round 3: 2:27 / 2:37 |
| **B**, a slower stranger: 8 s on the first frame; reads 2.5 words/s; thinks ×1.5; 0.55 s per key; 3 typos fixed with Delete; types LINE for ROPE and clears it; skips 1 Down twice | 390×844 | **3:47** | **3:58** (238.5 s) | 47 keys. Every typo, the word-end one included, is fixed with one Delete, and the grid solves at once. Round 3 on the live page: 4:15 / 4:27 (the Delete trap); on the fixed copy: 3:46 / 3:58 |
| **B** on a short phone | 360×640 | **3:46** | **3:58** (238.1 s) | The same, `scrollY` 0, 0 errors |

**Ruling: the waiver condition holds.** A quick first-timer finishes in about 2½ minutes and a slow one in just under 4. The first letter goes in on the second tap: a square, then a key. Screenshots: `playtester-cold-A-card-390x844.png` and `playtester-cold-B-card-390x844.png`. The stale clue line under the sheet is gone.

## Previous fixes

| Id (round 3) | Status | Evidence (round 4) |
|---|---|---|
| 1 The Delete trap (lens question; ★47 condition) | **HELD** | Live page, touch at 390×844 (`probe4.mjs`): after DAWN and ROPE, LANTF, then one Delete gives LANT_RN; then E gives LANTERN, and the cursor moves on to 9 Across. Physical key at 1240 (`probe5.mjs`): TIDF → TID_ → TIDE. New edge cases (`del-edge.mjs`, `del-undo.mjs`): (1) a typo that makes the cursor skip the crossing T, where one Delete clears the typo and not the T; (2) Next, then Delete, which steps back without clearing; (3) Undo after a word-end typo. In every case JETTY and KETTLE stay intact. Delete at an empty word start still steps back first (`probe2.mjs`). Model B solves clean |
| 2 The clue slip (★35, brief §3.5) | **HELD** | `clues.mjs`, every clue of all six weeks at 390×844, 390×551, 360×640 and 320×568: **0/216 overflow**; the slips are 48–60 px. Neither cold solve met a clipped clue. `fitall.mjs`: 0/60 active words under the dock at 360×551, 390×551, 320×568, 360×640, 390×640 and 390×844 |
| 3 The Help setting (rows 49 and 50) | **PARTLY** | It is in: Standard / Gentle / No hints. After Start again, No hints hides the bulb, the Check sheet offers only "Check the grid" on a full grid, and the setting survives a reload. Gentle gives 9 of 33 letters. Four problems, all found by real play: (a) a Gentle solve says "no hints" on the card and in the share (**★66**, fix 1); (b) choosing a lane changes nothing on the current grid, not even an untouched one, and nothing says so (fix 2); (c) after choosing No hints mid-puzzle, 90 s later the page says "Tap the bulb for one letter." (fix 2); (d) offers can come 91 s apart (fix 3) |
| 4 The offer no longer replaces the full-grid sentence | **HELD** | `offer.mjs`, fake clock: "Every square is filled. Check shows what to fix." is still there at 1 s and at 201 s. After one Delete the grid is no longer full, and the offer comes back 91 s later |
| Nit: stale clue line on the solved sheet | **HELD** | `.cn-x2` is hidden on every card (15 runs of `card.mjs`; emulator anon) and after Close |
| Nit: the tip stays for the whole first solve | Unchanged | Both cold solves show the tip until "Solved" |
| Nit: skip to the card | Unchanged | 25–29 ms from the skip tap, at 390×844, 360×640 and 390×551 (`skip.mjs`; dispatch included; brief ≤ 20 ms) |
| Nit: the card scrolls inside on short phones | **Improved** | Week 1 has no inner scroll at 551, 568, 592 and 640 (221/221 and 237/237). Weeks 4 and 6 at 320×568: see the owner's question below |
| Nit: the Undo chip makes the dock taller | Unchanged | Emulator owner 592: rows 7–8 sit under the dock for the chip's 10 s |

**Regressions introduced since round 3:**
1. **★66**, from the Help row: Gentle is reported as "no hints" (fix 1).
2. **Row 50**, from the 90 s change: the offer is re-armed 90 s after any key, so offers come 91 s and 95 s apart (fix 3).
3. **From the core 0.2.1 migration:** after the offer, or after an earlier hint, the bulb's sentence never shows, so the status line goes blank. On a full wrong grid, the bulb marks a letter while the line keeps "Every square is filled…" (fix 4).
4. **From the 0.2.1 sheet fit plus the win-scroll workaround:** in the real viewer as anon at 551, Close leaves the page at `scrollY` 19 with the play bar sliced through its title (fix 6). Round 3's same frame showed the bar whole (`round-3/story-editor-emu-anon-after-close-390.png`).

## Owner's question: the 320×568 card for weeks 4 and 6

**Judgement: not a gate failure for this lens.**
- The player still wins and shares (★4, ★66's mechanics), and the week's line is wholly above the buttons.
- Time and Help sit 13 px (week 4) and 32 px (week 6) under the button bar.
- The card scrolls inside to reach them (275/250 and 294/250), and both values are in the share text.
- The brief lists 320×568 as a fit size, so it is a blemish on a size the page supports, not a broken flow.

**Cheapest fix: 0 B.** In index.html:164, change `max-height:max(250px,var(--cn-room,46svh))!important` to `max-height:max(296px,var(--cn-room,46svh))!important`.
- Verified on a scratch copy with `card.mjs`:
  - weeks 4 and 6 at 320×568: stats 461–486, above the buttons at 498, with no inner scroll;
  - week 6 at 390×551 loses its 9 px inner scroll;
  - 551, 592 and 640 otherwise unchanged;
  - the header is never cut.
- The trade: at 320×568, week 6's card rises 44 px and covers Teodor's signature until Close (`playtester-card-w6-320x568-now-vs-296.png`).
- If the story editor wants the signature kept, this stays a funded nit.

## The two CORE-WORKAROUNDs

- **Card height** (index.html:164, marked): safe, and does what it says. The line and stats sit above the buttons for weeks 1, 4 and 6 at 390×551, 360×640, 390×592 and 375×667, and for week 1 at 320×568 (`card.mjs`; emulator owner 592 and anon 551).
- **Win scroll** (index.html:3634–3636, marked): safe. `D.onscrollend` is used nowhere else and is nulled after 900 ms. While the card is open, the header is never cut: 15 local runs give `[-56,0]`, `[-60,-4]` or `[0,56]`, and 3 real-viewer runs give `[-60,-4]`. It does not cover Close: see regression 4 and fix 6.

## Top fixes (by player impact)

1. **[6 · ★66, 49 · REGRESSION of the Help row] A Gentle solve is reported as unaided: "Help: no hints" on the card and "no hints · @puzzle" in the share, after 9 of 33 letters were given. No share ever names the lane.**
   Evidence:
   - `help.mjs` on the live page: Gentle, then Start again ("9 of 33 letters"), solve. The card reads "Time 0:17 | Help no hints", and the clipboard holds "Crossing Notes · Merrin Reach · Week 1 / ▁▁▁▁▁▁▄▅▇█ 0:17 / no hints · @puzzle".
   - The real viewer (emulator owner 592) shows the same: "Help no hints" (`playtester-emu-owner-gentle-card-592.png`).
   - Cause: `helpText()` (index.html:3614–3618) counts only checks, hints and reveals.

   Fix: in index.html:3617, replace the `return [c && …].filter(Boolean).join(', ') || U.noHelp;` line with:
   ```js
    const x = [c && (c > 1 ? say(U.checkN, { n: c }) : U.check1), n && (n > 1 ? say(U.hintN, { n }) : U.hint1)].filter(Boolean).join(', ') || U.noHelp;
    return hist.state.assist === 'relaxed' ? U.gentle + ', ' + x : x;
   ```
   The card then reads "Help Gentle, no hints", and the share ends "Gentle, no hints · @puzzle". Gift shares go through the same function. It uses existing strings only. **+70 B.**

   Verify: on the scratch copy (`patched-all/`), `help.mjs` prints the card and clipboard above (`playtester-gentle-card-now-vs-fix-390x844.png`). `gentle320.mjs`: at 390×551 the stats stay on one row; at 320×568 they wrap to two rows and need fix 5.

2. **[6 · 50, 49 · the Help row is silent about when it applies] A stranger who opens Settings first and picks Gentle gets no letters. A player who picks No hints mid-puzzle keeps the bulb, and 90 s later is told "Tap the bulb for one letter."**
   Evidence:
   - `help.mjs`: Gentle chosen on the untouched poster, then the first tap gives "0 of 33 letters", given 0. The real viewer (`emu-steps.js`, owner 592) shows the same.
   - No hints chosen after 3 letters: bulb still shown. At 95 s: "Tap the bulb for one letter." (`playtester-nohints-midpuzzle-then-offer-390x844.png`).
   - The row has no note (`playtester-help-row-now-vs-fix-390x844.png`, left). Help text item 3 does not mention it.
   - Only Start again (which wipes the grid) or next week applies the lane. So a No hints player who later wants help must restart.

   Fix, three parts:
   - (a) A lane change applies at once to a grid with no moves. In index.html:3436, `prefs.subscribe((k) => { if (k === 'story' && puz) {` → `prefs.subscribe((k) => { if (k === 'lane' && puz && !done && !hist.moves) { const pl = mode === 'play'; delete all[key]; open(key); if (pl) play(); } if (k === 'story' && puz) {` **+125 B.**
   - (b) No hints silences the offer at once. In index.html:3450, `.hidden) { offN++;` → `.hidden && prefs.get('lane') !== 'expert') { offN++;` **+34 B.**
   - (c) The row says what it does and when:
     - index.html:3304, `{ name: 'lane', label: U.help, options:` → `{ name: 'lane', label: U.help, help: U.laneNote, options:`;
     - CONFIG `text.ui`, after `noHint: "No hints",` (index.html:375), add `laneNote: "Gentle fills in each word’s first letter. No hints hides the bulb. A change applies to a fresh grid: a new week, or Start again.",`;
     - in the engine's SPEC word list (index.html:3253; engine.js:1107), `noHint keys` → `noHint laneNote keys` (update the README and tests).
     - **+173 B.**

   Verify (`f5.mjs`, `help.mjs`, `nohint-offer.mjs` on `patched-all/`, which passes check-page and engine-test with `__qa.errors` and `warnings` empty):
   - Gentle on the poster: 9 given before the first tap. In play with 0 moves: Gentle gives 9; No hints hides the bulb. With 1 move a change waits, as the note says.
   - No hints mid-puzzle: no offer at 95 s.
   - Settings shows the note (`playtester-help-row-now-vs-fix-390x844.png`, right).

3. **[6 · 50 (non-★) · REGRESSION of the 90 s ruling] Offers can come 91 s apart; row 50 says "≤1 offer per 2 min".**
   Evidence: `offer.mjs`, fake clock. The first offer comes at 89.9 s; a key at 91 s; the second offer at 181.1 s; a key; the third at 276.1 s. The timer re-arms 90 s after every change (index.html:3449–3450), so after a quick key the spacing is about 90 s. At 120 s this could not happen.

   Fix:
   - index.html:3298, `offT = 0, offN = 0,` → `offT = 0, offN = 0, offAt = 0,`.
   - index.html:3450, `offN++; shell.setStatus(U.offer); capHint = true; } }, 9e4);` → `offN++; offAt = Date.now(); shell.setStatus(U.offer); capHint = true; } }, Math.max(9e4, offAt + 12e4 - Date.now()));`
   - **+68 B.**

   Verify: on `patched-all/` the offers come at 89.9, 276.1 and 396.1 s, at least 120 s apart. The first is still at 90 s, at most 3 a puzzle, and the full-grid sentence holds at 201 s.

4. **[6 · 24, 45, C19 · REGRESSION of the core 0.2.1 migration] The hint's own sentence vanishes whenever it follows the "Stuck?" offer or an earlier hint. So the very path the offer recommends ends with a blank status line.**
   Evidence:
   - `offerbulb.mjs`, 390×844: offer, then the bulb. The status is "" and the live region holds "One letter of 1 Down is in."; the second bulb also gives "".
   - `hint.mjs`: on a clean word, hint 1 shows "One letter of 6 Across is in."; hints 2 and 3 show "" although the word fills (`playtester-offer-then-bulb-now-vs-fix-390x844.png`, left).
   - On a full grid with one wrong letter, the bulb marks the letter, and the line keeps "Every square is filled. Check shows what to fix." instead of "Marked what’s wrong in 5 Across."
   - Cause: `changed()` writes the status (index.html:3485 clears it after `capHint`; index.html:3493 writes `P.full`). Core 0.2.1 then drops the returned sentence (index.html:2809). Round 3 on 0.2.0 showed it.

   Fix: in index.html:3558, replace `return say(T.hints[x.kind], { clue: tag(e), n: x.kind === 'fix' ? x.cells.length : x.n });` with:
   ```js
    const t = say(T.hints[x.kind], { clue: tag(e), n: x.kind === 'fix' ? x.cells.length : x.n });
    shell.setStatus(t); return t;
   ```
   **+34 B.**

   Verify: on `patched-all/`, the sequence reads "One letter of 1 Down is in." → "1 Down is filled in."; the full grid reads "Marked what’s wrong in 5 Across." → "Fix the marked letters first: 1 still wrong."

5. **[3 · 36 (art director's), brief §3.18 test 4 · owner's question] At 320×568, weeks 4 and 6 hide Time and Help under the buttons.** Fix fix 1 needs this too, because Gentle's two-row stats then slip 2 px under the buttons at 320.
   Fix: index.html:164, `max(250px,` → `max(296px,`. **0 B.**
   Evidence and verification: the section above (`card.mjs`, `gentle320.mjs`).

6. **[6 · C17/C15 · REGRESSION] Real viewer, anon 390×551: after the card's Close, the page rests at `scrollY` 19, slicing the play bar through "CROSSING NOTES".**
   Evidence: emu-qa anon, twice (`emu2.txt`, `emu4.txt`): `afterClose {"y":19}` (`playtester-emu-anon-after-close-551.png`). Owner 592 rests at 0. Locally the page has no scroll room after Close, so this only shows in the viewer's frame.
   Fix: in index.html:3636, append after the `setTimeout(…, 900);` (inside the same CORE-WORKAROUND):
   ```js
    d.addEventListener('close', () => { const r = X.header.getBoundingClientRect(); if (r.top < 0 && r.bottom > 0) scrollBy(0, r.top); }, { once: true });
   ```
   **+152 B.**
   Verify: emu-qa anon on `patched-all/` (`emu3.txt`): `afterClose {"y":0}`. Locally `close.mjs` still gives 0 at 551, 568, 640 and 844.

7. **[6 · C17] After Start again, or the chip's Undo, the clue bar names 4 Across, but the grid shows no active-word wash until the first key.** The same was true in round 3 (`round-3/compliance-emu-restart-chip-anon-390.png`).
   Evidence: `restart.mjs`: `washed: 0` after Start again and after Undo. The real viewer shows the same (`emu-steps.js`, `afterStartAgain.washed 0`) (`playtester-start-again-wash-now-vs-fix-390x844.png`, left).
   Fix: in `play()`, index.html:3446, ` meter(); offer();` → ` draw(); offer();`. `draw()` already calls `meter()`. **−1 B.**
   Verify: `washed: 4` after both (right panel). `probe4.mjs` still gives LANTERN.

**Bytes:** all seven together are **+655 B**, measured on `patched-all/index.html` (304,169 B):
- the game part is 140,369 B, 943 B under the 141,312 B hard cap (check-page: 137.1 KiB; engine-test PASS);
- the page is 297.0 KiB.

Fixes 1–4 alone are +504 B.

## The 90% non-★ gate

- In this lens, 44 (ruled) and 50 fail.
- With compliance's 56 (ruled), the page has 28/31 = 90.3% (27/30 = 90.0% if row 25 is N/A).
- The gate is met only if every other non-★ row in every lens passes. Fix 3 restores the one-row margin for +68 B.

## What a player feels (PLAYTESTER)

**Getting going is quick and calm.**
- The poster says "Fill the grid. Teodor writes on the back."
- The first letter goes in on the second tap.
- No clue is ever cut by the airmail slip.
- The active word never hides under the keys.

**Typing is trustworthy now.**
- Every typo in both cold solves comes out with one Delete.
- A fix at the end of a word no longer breaks DAWN.
- Week 1 takes 2½ minutes for a quick stranger and just under 4 for a slow one.

**The new Help row is where the page stumbles.**
- Pick Gentle before you start and nothing happens.
- Pick No hints halfway and the page still offers the bulb.
- Finish a Gentle week and the card and share say "no hints", which is not true.
- Tap the bulb because the page told you to, and the status line goes blank instead of saying what it did.

**The moment of delight is still the turn.** The window light comes up at about 127 ms. Teodor's note shows through the paper mirrored. The sheet turns over at about 900 ms to his line about TIDE, a word I had just typed.

There are no streaks, countdowns or guilt. Coming back the same week greets me with the back and "Next crossing on Monday."

## Quality bar (this lens's rows)

| # | ★ | Lens | Status | Evidence |
|---|---|---|---|---|
| 4 | ★ | P | PASS | gather win run as owner and anon. Both cold solves reach the card. Gift solve to "Write one back" (`gift.mjs`). Anon real-viewer solve at 551 (`emu-anon.js`) |
| 21 | | P | PASS | The win is the fill matching the answer. A solved week reloads solved, with the back (`play.mjs` reloadSolved) |
| 22 | | P | PASS | Reload mid-puzzle: 9 moves and 12 letters on the same puzzle; the lane is kept per puzzle (`play.mjs`, `help.mjs`) |
| 24 | | P | PASS | Wrong word → "Marked what’s wrong in 4 Across." → "Fix the marked letters first…". The visible sentence is lost after an offer or an earlier hint (fix 4) |
| 26 | ★ | P | PASS | gather keyboard row: 1 Tab stop, role gridcell, "blank, 1 Down, row 2, column 1" |
| 28 | ★ | P | PASS | No drags. Tap-only solves with CDP touch at 390×844 and 360×640, and in the emulator as owner and anon |
| 34 | | P | PASS | `timer: false` by default (index.html:3284); time shows only on the card |
| 38 | ★ | P | PASS | Core `down: true` (index.html:3169, 3323): 20/20 paced, 20/20 burst, 20/20 two-thumb, 1 per 20 px slide at 592, 551 and 640 (`keys.mjs`) |
| 40 | | P | PASS | gather burst: 20 keys → 20 moves (208 ms) |
| 41 | ★ | P | PASS | Keys commit on `pointerdown`. Light at 127–129 ms after the key. 0 animations at 1.6 s |
| 42 | | P | PASS | Card at 897–923 ms after the key (`misc.mjs card`). Reveal: no halo, "Solved with help", the helped beat, "with help" |
| 43 | ★ | P | PASS | gather undo: 20 Undos → 0, Redo on. The Start again chip restores 3 moves (`restart.mjs`), and its saved lane with them (index.html:3578) |
| 44 | | P | FAIL | No sound (declined; owner ruling). Haptics off by default |
| 45 | | P | PASS | Full grid, one wrong letter: "Every square is filled. Check shows what to fix.", 33 of 33, strip `matrix(0.92…)`, no halo, no card. Check: "1 letter needs another look." |
| 47 | ★ | P | PASS (waiver) | Owner ruling. A 2:27 / 2:37 and B 3:47 / 3:58 at 390×844; B 3:46 / 3:58 at 360×640 (`cold.mjs`) |
| 48 | | P | PASS | `help[0..2]` is about 85 words, with the OTTER worked example (index.html:246–248) |
| 49 | | P | PASS (ruling) | Standard / Gentle / No hints, ranked by help given. The owner ruled that this row closes 49. Its honesty on the card needs fix 1 |
| 50 | | P | FAIL | The 90 s offer, ≤3 a puzzle, and No hints all work, but offers come 91 s apart (fix 3). No hints chosen mid-puzzle still gets the offer (fix 2b) |
| 51 | | P | PASS | Reload opens the saved puzzle. A solved week shows the back and "Next crossing on Monday." |
| 66 | ★ | P | FAIL | No URL and no letters, but a Gentle solve shares "no hints" and no share names the lane (fix 1) |

## Premium craft (this lens's rows)

| # | Level | Status | Evidence |
|---|---|---|---|
| C02 | must | PASS | Ready in 344–659 ms (gather) and 716–988 ms (my emulator runs); the first tap enters play on the square tapped |
| C03 | must | PASS (ruling) | The goal line has 41 characters; the owner ruled the first frame calm |
| C11 | must | PASS | `.is-down` and the 2 px ledge; the letter types on `pointerdown` |
| C13 | must where it applies | N/A | Multi-cell results (Check, Reveal) persist and are stated in a sentence. The solve is one sheet-wide light |
| C14 | must | PASS | Tabular read-out; the stats roll up. The one-frame final-value flash is core-side |
| C15 | must | PASS | Breath 127 ms; card at 897–923 ms; focus on Share (house) or "Write one back" (gift) |
| C16 | must | PASS | No particles; 0 animations at 1.6 s; a skip tap brings the card in 25–29 ms (CDP, dispatch included) |
| C17 | must | PASS | Unlimited, labelled Undo and Redo. Start again has a 10 s Undo chip. Nits: no word wash after it (fix 7); bar sliced after Close at 551 (fix 6) |
| C18 | must | N/A | Genre: a crossword is solved by reading (the basis of the ★47 waiver) |
| C19 | stretch | PASS | Hint goes from a crossing letter to the whole word, and marks a wrong word instead |
| C29 | must | PASS | No energy, streak or countdown. "The backs so far 1 of 6" is a collection. The offer is one quiet line |
| C31 | stretch | FAIL | A spoiler-free share line, but no `#hash` replay (gifts are codes by design) |

## Further nits (owner's call)

- **Screen readers on a full wrong grid:** the hint's echo is followed at once by the clue bar's live announcement of 5 Across, which replaces it (`offerbulb.mjs` `live`). Compliance should judge this.
- **The Undo chip:** for its 10 s it makes the dock taller and hides rows 7–8 at 551–592 (unchanged).
- **Gentle on week 6 at 320×568:** even with fix 5, the two-row stats plus week 6's long line would scroll about 30 px inside the card.
- **Two "Standard" options in Settings:** one under Colours and one under Help. Each group names its own, but a quick reader may pause.
- **The tip** stays in the status line for the whole first solve. **The 320 play-bar title** reads "CROSSING…" (known gap).
- **Row 49 default:** the default lane is Standard, not the most relaxed (Gentle). The owner's ruling settles this; no change asked.
- **The gift loop** is unchanged and works:
  - a cut code gives "The code is cut short…";
  - a junk paste gives "That doesn’t look like a gift code…";
  - an email-quoted code opens the envelope with focus on "Unfold it";
  - the reply goes to "Write one back" addressed to Jo (`gift.mjs`).

LENS VERDICT: NO-GO
