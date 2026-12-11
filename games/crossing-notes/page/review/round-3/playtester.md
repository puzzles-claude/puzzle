# Critic report: Crossing Notes (New), round 3 — NO-GO (PLAYTESTER lens only; the verdict is partial)

**Page:** /home/user/puzzle/games/crossing-notes/page/index.html (304,945 B, unchanged during this review) · **Evidence:** /home/user/puzzle/games/crossing-notes/page/review/round-3/evidence/evidence.json, plus my own runs: emulator ports 6161,6162 (owner 390×592 and anon 390×551, web fonts loaded), and local Playwright with CDP touch and the real web fonts (Newsreader, IBM Plex Mono and Archivo all `loaded`) at 320×568, 360×551, 360×640, 375×667, 390×551, 390×640, 390×844, 393×852, 412×915, 414×896, 430×932 and 1240×800. Scripts and scratch copies: /tmp/claude-0/s/745098434361/scratchpad/critic-crossing-notes-r3-playtester/ · **Lenses:** PLAYTESTER (§3.1) only · **Date:** 2026-12-11
**Scores (this lens's rows only):** ★ 8/8 (★47 under the owner's waiver) · non-★ 9/12 (75%) · craft musts 8/8 applicable (C13 and C18 N/A), stretch 1/2 · story: not this lens
**Verdict:** NO-GO. Every ★ row and every craft must in this lens passes, and all eight round-2 fixes held. The NO-GO comes from row 50. The "Stuck?" offer is in, but row 50 also requires a purist toggle, and that toggle went out with the declined Help row. So the page has four non-★ FAILs (44, 49 and 50 here, 56 in compliance): 27/31 = 87.1%, below the 90% gate. A two-option Help row closes row 50 for +152 B (fix 3). Separately, I found a fairness bug that no gate row catches: one Delete after a typo can overwrite a correct crossing letter (fix 1). The week-1 clue slip is also a regression from round 2 (fix 2).
**Core-side (not counted):** ★38 and ★41 still rest on the page's CORE-WORKAROUND (index.html:3304–3306, keys commit on press) and on the `.pz-key` .12 s override (index.html:142). Both hold. `PZ.feel.solve` caps `cardAt`, and the page waits to 880 ms itself (index.html:3599–3605).
**Owed before public release:** typing with two thumbs on a real phone (row 59, compliance's row; chained CDP rollovers are not trustworthy). `shareUrl` is set at publish (owner ruling).

## ★47 waiver: a re-timed cold solve of week 1 at 390×844

The owner's condition: a first-time player finishes week 1 (9 clues, 33 letters) in about 3 minutes with no help. I ran `cold.mjs` against the page at 390×844, with real web fonts, CDP touch on the on-screen keys, and real waits (no fake clock). Two solver models:

| Model | Solver | Card timer | From page open | Notes |
|---|---|---|---|---|
| **A**, round 2's model | 6 s on the first frame. Reads the visible clue and kicker at 3.3 words/s + 1 s. Thinks 4–10 s per clue (1 Down skipped once after 8 s and filled last). 0.45 s per key. 2 typos fixed with Delete. 1.5 s look after each word | **2:27** | **2:37** | 33 letters, 37 key presses, no help. Card: "Time 2:27 · Help no hints". `scrollY` 0 throughout. Statuses seen: the tip, then "Solved. The sheet turns over." Round 2 measured 2:36 / 2:46 with the same model. The ~9 s difference is that round 2 also "read" the screen-reader-only "(switch across and down)" text after every clue |
| **B**, a slower stranger | 8 s on the first frame. Reads at 2.5 words/s + 1.5 s. Thinks ×1.5. 0.55 s per key. 3 typos fixed with Delete. Types LINE for ROPE and spends 6 s seeing it clash before clearing it. Skips 1 Down twice. Taps the empty squares directly once a word is full | **4:15** | **4:27** | On the live page. The grid was full at 4:00 from open, but wrong: the third typo hit the Delete trap in fix 1, which left the typed F in 6 Across (row 5, column 5) and overwrote 3 Down's N (row 5, column 7). The status read "Every square is filled. Check shows what to fix." I gave the solver 20 s to spot the odd word by eye and retype two squares; a real no-help player may take longer, or press Check and lose "no hints" |
| **B**, on a scratch copy with fix 1 | same solver | **3:46** | **3:58** | Same solver and same typos. The word-end typo is fixed with one Delete, and the grid solves at once ("Solved. The sheet turns over."). 47 key presses, `scrollY` 0, no help. This is the slow end of "about 3 minutes" |

**Ruling: the waiver condition holds (PASS).** A capable first-timer finishes in about 2½ minutes, and a slow one in about 3¾ minutes once the Delete trap in fix 1 is gone. Two things still cost real players time in this solve:
- In the 390 px frame, 2 of the 9 clues are struck through by the slip's lower edge: 2 Down and 6 Across (fix 2).
- In model B, the third typo landed in the last empty square of 6 Across. One Delete plus the right letter then corrupted a correct crossing letter (fix 1). On the live page, the solver ended on "Every square is filled. Check shows what to fix." A no-help player has to hunt for the wrong letter by eye, and a player who uses Check instead ends with "1 check" on the card.

Screenshots:
- `playtester-cold-solve-A-card-390x844.png`: the model A card, 2:27, no hints.
- `playtester-cold-solve-B-card-390x844.png`: the model B card on the live page, 4:15. The stale clue line under the sheet is a nit (below).

## Previous fixes

| Id (round 2) | Status | Evidence (round 3) |
|---|---|---|
| 1 Active word under the dock (★35, brief §3.5) | **HELD** | `fitall.mjs`, all six weeks: the first tap on the lowest square from the poster, then every clue in turn with Next. Words not 8 px clear of the dock or below the sticky bar: 0/60 at 360×551, 0/60 at 390×551, 0/60 at 320×568; the worst case is exactly −8 px. `scrollY` stays 0 at 360×640, 390×640 and 390×844. The card frame matches round 2 exactly: 360×640 stats 533–558, buttons 570–640; 390×551 stats 452–477, buttons 481–551; 320×568 stats 471–496, buttons 498–568 |
| 2 Start again Undo chip (C17) | **HELD** (one nit) | Emulator owner (592) and anon (551): a 67×48 pill in `.cn-dock` with background `rgb(255,253,250)`. `elementFromPoint` at the ≡ centre returns `menu`. The chip overlaps 0 buttons and 0 squares, and tapping it restores 3 moves (`playtester` emu run look-jwDBCJ). Local runs at 360×640, 390×551 and 320×568, mid-solve and solved: the same results; it restores 3 and 33 moves and goes after 10 s. Nit: while the chip shows, the taller dock covers 5/33 squares (rows 8–9) at 390×551 and 7/33 at 320×568 for those 10 s (`playtester-undo-chip-320x568.png`) |
| 3 `shareUrl` empty | **Ruling** (publish step) | Still `""` (index.html:607). The copied wrap still reads "…Open Crossing Notes, tap Open a gift…" (`gift.mjs` clipboard). The builder's dummy-URL test is logged (BUILD-NOTES, S5) |
| 4 Help offer and lanes (rows 50 and 49) | **PARTLY** | (a) **HELD.** On a fake clock at 390×844: nothing at 119 s; "Stuck? The bulb gives one letter." at 120 s; the next key clears it; it shows again after each 120 s of idle, 3 times at most, and does not repeat while idle (`misc.mjs offer`). (b) The Help row was declined (296 B). That leaves 49 failing, and **50 failing too**, because row 50 needs "a purist toggle" and "No hints" was part of the declined row. See fix 3 |
| 5 Play-bar title at 15 px | **HELD** | `.cn-bar h1` scrollWidth/clientWidth is 126/126 at 360 and 390. At 320 it is still 126 in 88 px ("CROSSING…"), a known gap |
| 6 Clue-list rows aligned left | **HELD** | Every `.cn-list b` sits at x 16 at 1240 (`pt-1240-play.png`) |
| 7 `firstWeek` | **HELD** | Fixed clocks: on 2026-12-11 it opens week 1. On 2026-12-14 00:30 with week 1 solved it opens week 2; with week 1 unsolved it stays on week 1. So "Next crossing on Monday." is now true |
| 8 Shorter tip | **HELD** | "Tap a square twice to switch direction." is one line (20/20 px) at 320, 360, 390 and 1240 |
| Nit: chained two-finger rollover | Owed (59) | Unchanged; a real-phone test |
| Nit: the tip stays for the whole first solve | Unchanged | In model A the status line shows the tip until the solve |
| Nit: skip to the card | Unchanged | 29–32 ms over CDP at 360×640 and 390×844 (brief: ≤ 20 ms; dispatch is included) |
| Nit: the card scrolls inside on short phones | Unchanged | 248/240 px at 390×551 and 264/254 px at 320×568, which is padding only |

**Regressions introduced by the round-2 fixes:**
1. **The airmail-slip clue bar (art director fix 2) clips clues at 390 px.** Fix 2 below.
2. **The "Stuck?" offer (ruling 4a) overwrites the full-grid sentence.** It also promises a letter that the bulb will not give on a full grid. Fix 4 below.
3. **Nit: the Undo chip in the dock (ruling 2)** hides the grid's bottom rows for 10 s on 551–568 px frames (above).

## Top fixes (by player impact)

1. **[2 · lens question "does anything type into the wrong word?" · ★47 condition] A typo in the last empty square of a word, fixed the natural way (Delete, then the right letter), overwrites a correct letter in the crossing word.**
   Evidence (`probe4.mjs`, `trapshot.mjs`; touch at 390×844). A physical Backspace takes the same engine path: in `probe5.mjs` at 1240, TIDF → Backspace leaves TIDF unchanged.
   - 3 Down DAWN and 7 Down ROPE are in. The player types L A N T, then F instead of E, into 6 Across. The word is now full, so the cursor jumps to 9 Across.
   - One Delete moves the cursor to the **last** square of 6 Across, the N that belongs to DAWN. It does not move to the F, and it clears nothing.
   - The player types E. The grid now reads "LANTFRE", and 3 Down reads "DAWE": two wrong letters, and a correct word broken (`playtester-delete-after-word-fill-390x844.png`, top row).
   - This is not rare. Late in a solve most words are part-filled by their crossings, so every word's last typed letter completes it. In model B the third typo hit this case, and the solver ended on a full grid that is wrong (table above).
   - Help item 2 promises "Backspace clears a letter or steps back."

   Fix, in GAME (the engine is untouched):
   - index.html:3278: `let moved = -1,` → `let jb = [], moved = -1,`
   - In `step()` (index.html:3439–3441), replace `moved = -1;` / `const r = E.input(puz.m, hist.state, view, it);` / `view = r.view;` with:
     ```js
      moved = -1;
      const j = jb; jb = [];
      if (it.type == 'backspace' && j[1] === view.cur) view = j[0];
      const r = E.input(puz.m, hist.state, view, it);
      if (r.action?.ch && E.entryAt(puz.m, r.view) !== E.entryAt(puz.m, view)) jb = [view, r.view.cur];
      view = r.view;
     ```
     A Delete that comes straight after a letter which filled its word now goes back to that letter and clears it. Any other Delete behaves as now. The protection that keeps one Delete at an empty word start from clearing the previous word stays.
   - Bytes: **+195 B** (measured on `patched7/index.html`). They come from fix 2's −39 B plus 156 B of today's 169 B headroom, leaving 13 B. It fits now.

   Verify (done on the scratch copy):
   - The same sequence gives LANT_RN after one Delete and LANTERN after E, and the cursor moves on to 9 Across (bottom row of the screenshot).
   - The same holds with the physical Backspace at 1240: TIDF → TID_ → TIDE.
   - Delete from an empty word start still steps back first (`probe2.mjs`).
   - Model B finishes cleanly on the copy (table above).

2. **[3 · ★35 (art director's row); brief §3.5 "height reserved for the puzzle's longest clue" · REGRESSION of art director fix 2] At 390 px, the airmail slip strikes through the last line of 2 of week 1's 9 clues: "…queue / forms" and "…sun takes / over".**
   Evidence:
   - The slip's height comes from the clue with the most characters, `lg` at index.html:3402–3403. With Newsreader loaded, that clue fits on one line at 390, so the slip is 48 px. Two shorter clues full of wide letters (w, W) wrap to a second line, which runs 7–10 px past the inner edge into the red and blue stripe.
   - `clues.mjs` on every clue of all six weeks: week 1 overflows 2/9 at 390×844, 390×640 and 390×551. Every other week and size has 0, including 360, 375, 393, 412, 414 and 430, and every size with fonts blocked. 390 is the iPhone 12–15 width and the emulator's width.
   - Emulator anon 551: the text ends at 402 while the slip ends at 399, with `overflow: visible` (`playtester-emu-anon-clue-2down-390.png`).
   - It hits the very first puzzle a stranger plays (`playtester-clue-slip-clipped-390x844.png`, top two panels).

   Fix: measure every clue, not the longest string. Replace index.html:3402–3403 with:
   ```js
    const t = clue.el.querySelector('.pz-clue-t');
    if (mode === 'play' && !done) { t.style.height = ''; t.style.height = Math.max(...m.entries.map((x) => (clue.el.classList.toggle('cn-long', [...x.clue].length > 64), clue.set('0', x.clue), t.offsetHeight))) + 'px'; }
   ```
   Bytes: **−39 B**. This one should not wait.

   Verify (done on `patched4`):
   - `clues.mjs` reports 0 overflowing at 390×844, 390×551, 360×551, 360×640 and 320×568.
   - The slip is 60 px for week 1 at 390×844 (bottom two panels of the screenshot).
   - `fitall.mjs` at 390×551 still finds 0/60 words under the dock, and `scrollY` stays 0 at 390×640.

3. **[6 · 50 (non-★ gate) · declined in round 2, kept with a stronger argument] There is no purist toggle, so row 50 fails and the page drops below the 90% non-★ gate.**
   The stronger argument:
   - Row 50 reads "Hints are offered, never forced … a purist toggle". The offer is in, but the toggle went out with the declined Help row.
   - With 44, 49 and 56 failing as accepted, 50 is the fourth non-★ FAIL: 27/31 = 87.1% (gate arithmetic below).

   Fix, a two-option row instead of the 296 B three-lane row (which also flips 49 later):
   - index.html:3264: `timer: false });` → `timer: false, hints: 'on' });`
   - index.html:3284: insert `{ name: 'hints', label: U.help, options: [{ value: 'on', label: U.on }, { value: 'off', label: U.off }] }, ` before `'timer'`.
   - index.html:3357: append ` || prefs.get('hints') === 'off'` to the `.hidden =` expression. It applies on the next puzzle or Start again, as in the builder's 4b plan.

   It reuses `text.ui.help` ("Help") plus On/Off, so it needs no new text key and no new SPEC word. Because the offer already checks whether the bulb is hidden, "Off" also silences "Stuck?".
   Bytes: **+152 B**. With fix 2 it fits today (+113 B, 56 B spare). With fixes 1 and 2 it does not (needs 139 B more), so if fix 1 ships first, this one takes core 0.2.1 bytes.

   Verify (done on `patched2`):
   - Settings lists "Help On | Off", and the pref saves `"hints":"off"`.
   - After Start again the bulb is hidden, and nothing is offered at 125 s.
   - `__qa.errors` and `__qa.warnings` stay empty.

4. **[6 · 45, 50 · REGRESSION of ruling 4a] On a full grid that is wrong, 2 minutes of thinking replace "Every square is filled. Check shows what to fix." with "Stuck? The bulb gives one letter.", and that line is false there.**
   Evidence: `fulloffer.mjs` on a fake clock. At 1 s the status reads the full-grid line. At 121 s it reads the offer (`playtester-fullwrong-then-offer-390x844.png`). The bulb then answers "Marked what’s wrong in 5 Across." and gives no letter. The full-grid sentence is the page's only explanation that the grid is wrong (acceptance test 1).

   Fix: index.html:3477, `if (x.filled === x.total) shell.setStatus(P.full);` → `if (x.filled === x.total) shell.setStatus(P.full), clearTimeout(offT);`
   Bytes: **+20 B**. It fits with fixes 2 and 3; with fixes 1 and 2 it is 7 B over, so it can wait for core 0.2.1.

   Verify (done on `patched8`): the line still reads "Every square is filled…" at 121 s, and the offer still fires at 120 s on a grid that is not full.

**Byte plan (measured on scratch copies against today's 304,945 B):**

| Fix | Bytes |
|---|---|
| 2 | −39 |
| 1 | +195 |
| 3 | +152 |
| 4 | +20 |

- All four together are +328 B, which puts the game part at 141,471 B, 159 B over the 141,312 B cap.
- Before core 0.2.1, the headroom takes either fixes 2 and 1 (+156 B, 13 B spare) or fixes 2, 3 and 4 (+133 B, 36 B spare), not both sets.
- I would build fixes 2 and 1 now, because they are what players hit. Fixes 3 and 4 (+172 B) would then land with the bytes core 0.2.1 frees, before round 4: the keyboard, `cardAt`, cluebar-live-region and landmark CORE-WORKAROUNDs at index.html:3304–3309, 3514 and 3599–3605.
- If the owner needs the non-★ gate met before 0.2.1, build fixes 2, 3 and 4 now, and fix 1 waits.
- The stale-clue nit (+21 B) and the full Help row's extra 144 B also take core 0.2.1 bytes.

## The 90% non-★ gate (owner's question)

- **With 44, 49 and 56 failing:** 28/31 = 90.3%, so the page clears, but only if every other non-★ row in every lens passes. If row 25 (par/target) is N/A for a crossword, the count is 27/30 = 90.0%, which clears exactly. There is no margin either way.
- **As built:** row 50 also fails (no purist toggle), giving 27/31 = 87.1% or 26/30 = 86.7%. **The page misses the gate.**

**Fund first:**
1. Row 50, through the purist toggle in fix 3 (+152 B). It is the cheapest flip and puts the page back at the line.
2. Row 49: grow fix 3 into the three-lane Help row (296 B in all, so 144 B more, from the core 0.2.1 bytes). That gives the gate a one-row margin.
3. Row 44, sound (the 9 KiB kit), last.

Row 56 is compliance's to judge.

## What a player feels (PLAYTESTER)

**Getting going is quick and calm.**
- The poster says "Fill the grid. Teodor writes on the back.", and the first letter goes in after two taps.
- The play bar stays put while the sheet scrolls under it on short phones, and the active word never hides under the keys in any week.
- Typing feels immediate: the burst test lands 20/20, and the light comes 123 ms after the last key.

**Week 1 is a pleasant 2½ minutes**, and a slower stranger finishes in about 3¾ minutes once fix 1 is in. Two things snag:
- At 390 px, the clues for JETTY and LANTERN have their last word struck through by the airmail stripe.
- A natural typo fix at the end of a word can quietly break DAWN. When that happens, the player is left on a full grid with two wrong letters, and the only way out without help is to hunt for them by eye.

**Help is now offered, kindly, after two idle minutes**, but it talks over the full-grid sentence, and no player can turn hints off.

**The moment of delight is still the turn.** The window light comes up at 123 ms, Teodor's note shows through the paper mirrored, and the sheet turns over at 890 ms to his line about TIDE, a word I had just typed. Start again is now a real pill with Undo, which is reassuring.

There are no streaks, countdowns or guilt. Coming back the same week greets me with the back and "Next crossing on Monday.", and that line is now true.

## Quality bar (this lens's rows)

| # | ★ | Lens | Status | Evidence |
|---|---|---|---|---|
| 4 | ★ | P | PASS | gather win run as owner and anon (look-D8FCV7): card, Share, no URL, 0 errors. Model A cold solve to the card. Gift solve to "Write one back" (`gift.mjs`) |
| 21 | | P | PASS | The win is the fill matching the answer. A solved week reloads as solved with the back showing (`play.mjs` reloadSolved) |
| 22 | | P | PASS | Reload mid-puzzle: 9 moves and 12 letters restored on the same puzzle (`play.mjs` reloadMid) |
| 24 | | P | PASS | Wrong word: "Marked what’s wrong in 4 Across.", then "Fix the marked letters first: 1 still wrong." Clean word: "One letter of 6 Across is in.", then "6 Across is filled in." |
| 26 | ★ | P | PASS | gather keyboard row: 1 Tab stop, role gridcell, "blank, 1 Down, row 2, column 1"; arrows move |
| 28 | ★ | P | PASS | No drags. Tap-only solves with CDP touch (390×844, 360×640) and in the emulator (owner and anon) |
| 34 | | P | PASS | The timer pref defaults to `false` (index.html:3264); time shows only on the card |
| 38 | ★ | P | PASS | CORE-WORKAROUND at index.html:3305–3306 is unchanged since round 2's 20/20 pair, slide and burst runs. 0 `pageerror` in this round's touch solves |
| 40 | | P | PASS | gather burst: 20 keys give 20 moves (125 ms) |
| 41 | ★ | P | PASS | Keys commit on `pointerdown` (index.html:3305); `.pz-key` transition is .12 s (index.html:142); light at 123–124 ms |
| 42 | | P | PASS | Light at 123 ms, card at 890–892 ms, 0 animations at 1.6 s. Reveal: no halo, "Solved with help", the `helped` beat, "with help" on the card |
| 43 | ★ | P | PASS | gather undo: 20 Undos back to 0, Redo enabled. The Start again chip restores 3 and 33 moves (emulator and local) |
| 44 | | P | FAIL | No sound (declined: the 9 KiB kit does not fit). Haptics are off by default |
| 45 | | P | PASS | One wrong letter on a full grid: the sentence, 33 of 33, strip `matrix(0.92…)`, halo and lit opacity 0, no card. Check marks the letter ("1 letter needs another look."). The offer later hides the sentence (fix 4) |
| 47 | ★ | P | PASS (waiver) | Owner ruling. Model A: 2:27 on the timer, 2:37 from open. Model B: 4:15 timer / 4:27 from open on the live page (it hit the Delete trap); 3:46 / 3:58 with fix 1 (`cold.mjs`) |
| 48 | | P | PASS | `help[0..2]` runs about 85 words, with the OTTER worked example (index.html:248–250) |
| 49 | | P | FAIL | No player lanes; `assist` is CONFIG-only (declined, 296 B; owner funds it from core 0.2.1) |
| 50 | | P | FAIL | The offer passes the fake-clock test (120 s, ≤3, never with Hint hidden), but there is no purist toggle (fix 3) |
| 51 | | P | PASS | Reload goes to the saved puzzle. A solved week shows the back and "Next crossing on Monday." Week 2 arrives on 2026-12-14 |
| 66 | ★ | P | PASS | Share: "Crossing Notes · Merrin Reach · Week 1 / ▁▂▃▄▅▅▅▆▇█ 2:27 / no hints · @puzzle": no URL, no letters |

## Premium craft (this lens's rows)

| # | Level | Status | Evidence |
|---|---|---|---|
| C02 | must | PASS | Ready in 278–672 ms (emulator); the first tap enters play on the square tapped |
| C03 | must | PASS (ruling) | 31 words above the fold at 390; the owner ruled the first frame calm. The goal line has 41 characters |
| C11 | must | PASS | `.is-down` and the 2 px ledge on `pointerdown`; the letter is typed before release (index.html:3305) |
| C13 | must where it applies | N/A | As in round 2: multi-cell results (Check, Reveal) persist and are stated in a sentence. The solve is one sheet-wide light |
| C14 | must | PASS | Tabular read-out; the stats roll up. The one-frame final-value flash is core-side |
| C15 | must | PASS | Breath 123 ms; card at 890–892 ms; focus on Share (house) or "Write one back" (gift) |
| C16 | must | PASS | No particles; 0 animations at 1.6 s; a tap at 260 ms brings the card in 29–32 ms (CDP) |
| C17 | must | PASS | Unlimited, labelled Undo and Redo. Start again leaves a 10 s Undo pill in the dock that covers no control (nit: the taller dock hides the bottom rows for those 10 s) |
| C18 | must | N/A | Genre: a crossword is solved by reading (the basis of the ★47 waiver), and brief §3.4 forbids an idle demo |
| C19 | stretch | PASS | Hint goes from a crossing letter to the whole word; on a wrong word it marks instead |
| C29 | must | PASS | No energy, streak or countdown. "The backs so far 1 of 6" is a collection. The offer is one quiet line, at most 3 times |
| C31 | stretch | FAIL | A spoiler-free share line, but no `#hash` replay (gifts are codes by design) |

## Further nits
- **A stale clue sits under the solved sheet.** If the last letter typed leaves the cursor on a crossing square, the crossing-clue line under the sheet keeps its text through the card and after Close: "6 Across · 7 letters · Hung at the bow until the sun takes over" above "Next crossing on Monday." (`playtester-stale-clue-after-solve-390x844.png`, 390×844; at 360×640 there is no room, so it is hidden). Model B's card shows it too.
  - Fix: in `win()` after `words = new Set(); grid.refresh();` (index.html:3588), add ` cross.hidden = true;` (+21 B; it can wait for core 0.2.1).
  - Verify (done on `patched9`): `x2.mjs` shows `.cn-x2` hidden on the card and after Close.
- On a full word, Next does not skip to an unfinished clue; near the end, the player taps through full clues or taps the empty squares.
- After fixing a word-end typo on the live page, the cursor stays on the fixed square instead of moving on (fix 1 also cures this).
- The one-time tip stays in the status line for the whole first solve.
- At 320 the play-bar title still ends "CROSSING…".
- At 390×844 the solve scrolls the page by 68 px, so the band leaves the frame behind the card. The card frame is the same as round 2's, so this is not a regression.

LENS VERDICT: NO-GO
