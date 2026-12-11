# Critic report: Marrowby Lost Property (New) — GO (PLAYTESTER lens only; the verdict is partial)

**Page:** /home/user/puzzle/games/marrowby-lost-property/page/index.html · **Evidence:** /home/user/puzzle/games/marrowby-lost-property/page/review/round-3/evidence/evidence.json, plus my own emulator runs on ports 6161,6162. Step files and outputs are in /tmp/claude-0/s/745098434361/scratchpad/critic-marrowby-lost-property-r3-playtester/:
- round-2 runs re-run on the new page: k, k2 and k3 (keyboard, 1240×800); a (anon play, 390×844); a2 (anon ending, 390×844); b (360×640 ending with a tap skip); c (card fit, 360×640); d (Skip story, practice, casebook); e and e3 (real-finger reflow and idle demo, 390 and 360); f (stall offer on a fake clock, purist switch);
- new this round: n1 (reload while the final counterfoil waits); n2 (Hint at once after a first strike, and the Reveal path); n3 (a full but wrong board, story skipped); n5 (320×568 targets, with and without a classic scrollbar); n6 (6 undos in 30 s); n7 (Hint as a stranger's first act); n8 (closing a card at the end of the page, 360×640).

**Lenses:** PLAYTESTER (§3.1) · **Date:** 2026-12-11
**Scores (this lens's rows only):** ★ 8/8 · non-★ 9/10 applicable (90%; 44 and 49 N/A) · craft musts 10/10, stretch 1/2 · story: not this lens
**Verdict:** GO (partial). Every ★ row and every craft must in this lens passes. Round 2's NO-GO (cards trapping the keyboard) is fixed. One non-★ row fails: row 21 (saved state restores), because a reload while the final counterfoil waits loses the morning (fix 1). That one failure uses up this lens's whole non-★ allowance (9/10 = 90%), so fix 1 must land before release. Fixes 2 and 3 are regressions from the round-2 card model; they are not gate rows, but a player hits them.
**Core-side (not counted):** none in this lens. The one CORE-WORKAROUND on my path is the `cardAt` +60 ms at index.html:3646. It is marked with `/*!`, and it is safe:
- the last page comes at 883 ms (run a2);
- a tap skip brings the page 8 ms after the tap, because the extra wait runs only when the sequence was not skipped (run b);
- with reduced motion there is no extra wait (game.js:326).

**Owed before public release:**
- One real first-time player timed on the practice and on shift 1. ★47 and C18 rest on the bot's 0:06 practice and the grade (36, T2).
- One real 320 px phone, to confirm the 44.0 px cells measured with the scrollbar hidden (run n5). This is part of row 59's real-phone run.

## Previous fixes (round 2 → round 3)

| R2 fix | What it was | Status | Evidence now |
|---|---|---|---|
| 1 | Story cards trap the keyboard (★26) | HELD | run k2: from the Place grid, Tab walks Undo → Redo → Hint → Skip story → Go on → out of the frame → Contents. Enter on Go on: `defaultPrevented: false`, the card closes, focus returns to "red glove, hook 3, chosen". Run k3: Shift+Tab leaves the card; Escape closes it from anywhere. A keyboard-only solve (101 keys) reaches the last page, Sign for it, the result and Copy |
| 2 | Go on hidden at 360×640 | HELD | run c: Go on (515–563) sits inside the card (329–573) on the start card and on all four counterfoils. Card plus footer cover 45–51% (playtester-counterfoil-360x640.png). The story text under the sticky row is read by scrolling the card |
| 3 | Check sheet's primary button empty | HELD | run a `wrongHook`: buttons `Check my marks, Reveal all, Show me where*, Close`. Pressing it gives "Something on the board disagrees with the logbook." and then "Tell me why" (playtester-check-sheet-390.png) |
| 4 | Board end unreachable under a card or sheet | HELD, with a regression | run a, page end at 390×844: the start card top is at 499, the sealed band bottom at 460; counterfoil top 421, last Place cell 380 (playtester-counterfoil-page-end-390.png). But removing that padding now drops the board under the finger (R1, fix 2) |
| 5 | Unclosed cards pile up before the morning | HELD | run k: the start card closed on the first Owner mark (up > 1.5 s). Counterfoils No. 4, 2, 5, 1, 3 showed one at a time. After the last mark only No. 3 stands, and Enter on Go on brings the last page (playtester-kb-final-card-1240.png) |
| 6 | Finished casebook gives no next step | HELD | run d: after closing the result, and again after a reload, the caption reads "Casebook done. A new one opens Monday 14 December." (playtester-casebook-reload-390.png). Run a2: closing a shift's result shows "Next shift: Wednesday 10 February…" and the "Casebook, week 50" chip at once |
| 7 | Tag 5 lags the signature | HELD | runs a2 and b: in the same step as the inked line ("Received by you"), tag 5 reads "seed tray / you" (playtester-signed-390.png) |
| 8 | Practice goal asks for places | HELD | run d: "Find each lost thing's hook and owner." |
| nits | hint written twice; "Undo restart"; undo-burst offer; focus after Go on | HELD | The hint is announced and the caption stays clear under the sheet (run a hint shot). The Restart chip reads "Undo restart" and restores every mark (run a). Run n6: 6 undos → "Stuck? A hint shows which line to read next." with a Hint chip. Run k2: focus returns to the cell |

**Regressions introduced by the round-2 fixes:**
- **R1, from fixes 4 and 5:** when a card closes while the player is scrolled into its padding, the board drops by the card's height (244 px at 360×640) under the finger. The 1.5 s rule makes the player's own mark close the card. Fix 2.
- **R2, from the one-card model.** `card()` shuts the hint sheet, and the opening is told on a 700 ms timer. A player who taps Hint before the opening has the sheet taken away by the start card. That also breaks ruling 3's "the start card is always first", because the hint's margin note is told before it. Fix 3.

**Found this round, not regressions:**
- fix 1 is old: the morning has waited on the cards since round 1;
- fix 4 (the full but wrong board);
- fix 5 (keyboard focus on the final card).

## Top fixes (by player impact)

1. **[1 · 21, C15, ruling 3 "the ending never lost"] If the page reloads while the final counterfoil waits, the shift can never finish on its own.** A phone that drops the tab, or a player who closes it on seeing "all five home", comes back to a full, correct board and no morning. Restore never re-checks the win.
   - Evidence, run n1 at 390×844 (anon):
     - Before the reload: state `playing`, rail "all five home", card No. 3 up, Undo and Hint off (playtester-final-card-up-390.png).
     - After the reload: state `playing`, no card, no dialog, five lit lamps, Undo and Hint **enabled**, caption empty (playtester-reload-final-card-lost-390.png).
     - Tapping Hint does nothing: the sheet stays shut, because `En.hint` returns `solved`.
     - 91 s later the page offers "Stuck? A hint shows which line to read next." plus a Hint chip, on a solved board. The timer keeps running.
     - The only way on is to clear a ring and make it again (run n1 `remake`). Then the morning and the last page come.
   - Cause:
     - game.js:172 sets `done = !!B.d && En.isSolved(puz, prev)`.
     - `B.d` is written only inside `finale` (game.js:316).
     - `finale` waits for the final card's Go on (game.js:226, `Promise.all(ps).then(...)`).
     - game.js:200 (index.html:3601–3602) then treats a solved but unfinished board as play.
   - Fix, game.js:200, replace `if (done) { F.still((L) => morning(L, mode())); after(); } else { timer.start(); rest(); }` with:
     ```js
     if (done) { F.still((L) => morning(L, mode())); after(); }
     else if (En.isSolved(puz, prev)) { won = 1; shell.bindHistory(null); lock(); setTimeout(() => finale(!!B.rv), 0); } // solved, but the page closed before the morning: run it now
     else { timer.start(); rest(); }
     ```
     `B.o` (arrival order) and `B.t` are already saved, so the douse order and the time are right.
   - Verify: re-run n1.
     - After the reload, the lamps go out in arrival order with lamp 5 lit, and the last page opens within about 1 s. The result shows the saved time.
     - A second reload lands on "Next shift…" with the casebook chip, and no "Stuck?" offer comes.
     - With Reveal used (`B.rv`), the restore runs the quiet path.

2. **[3 · brief §3.16 risk 1 "no reflow under a finger", regression R1] Closing a card at the end of the page drops the board 244 px under the thumb, and the next tap marks a cell the player never aimed at.** The bottom padding exists so the last rows can be reached above a card, which makes this the designed path on phones. The 1.5 s rule then makes the player's own mark close the card.
   - Evidence, run n8 at 360×640: counterfoil No. 2 is up with `padding-bottom: 244px` and the page is scrolled to its end (footbridge row top 187, scrollY 921, document 1561; playtester-page-end-before-tap-360.png). The first emulated click after the wheel scroll was not delivered (a harness artifact: no events). Then:
     - A tap on footbridge 4 strikes it and closes the card (it had been up over 1.5 s).
     - The padding goes to `""`, the document to 1317, and scrollY clamps to 677. The footbridge row jumps from top 187 to top 431 (playtester-page-end-after-jump-360.png).
     - The next tap at the same screen point struck **carriage 2, hook 4**. A double-tap meant to ring footbridge 4 leaves two strikes, one of them wrong.
   - The same jump follows Go on, Escape or the hint sheet's Close at the page end; run n8's first version measured +244 px after Go on.
   - Fix, game.js:62–66 (index.html:3544–3546): let the padding shrink only off screen.
     ```js
     const pad = () => { // room after the board for an open card or hint sheet on a phone; it shrinks only off screen, so nothing moves under a finger
       const s = cardCur || (!hs.hidden && hs), want = s && getComputedStyle(s).position == 'absolute' ? s.offsetHeight : 0;
       const now = parseFloat(mb.style.paddingBottom) || 0, seen = Math.max(0, Math.ceil(scrollY + innerHeight - D.documentElement.scrollHeight + now));
       const v = Math.max(want, Math.min(now, seen)), px = v ? v + 'px' : '';
       mb.style.paddingBottom == px || (mb.style.paddingBottom = px);
     }, ro = new ResizeObserver(() => requestAnimationFrame(pad));
     ro.observe(hs); W.addEventListener('scroll', () => mb.style.paddingBottom && requestAnimationFrame(pad), { passive: true });
     ```
     `seen` is the part of the padding on screen. Keeping at least that much means the document never gets shorter than the current scroll position, so the browser never clamps. The rest goes as the player scrolls up.
   - Verify:
     - Re-run n8. After the tap that closes the card, the footbridge row stays at top 187 (0 px), and the next tap at the same point rings footbridge 4.
     - A 50 px upward wheel moves every row exactly 50 px.
     - e and e3 still read 0 px, and at the page end a fresh counterfoil still clears the last Place cell.

3. **[5 · first 10 seconds, binding ruling 3 "start card always first", regression R2] A stranger whose first act is Hint loses the hint to the start card mid-read.** The hint's margin note is told before the opening, against the ruling. On the first mark, the start card arrives 700 ms later and shuts the sheet. The next Hint restarts at rung 1, because any mark clears the hint.
   - Evidence:
     - Run n7 (390×844, fresh, anon): Hint shows "Read line 1 again." and the margin note "In the margin, in pencil: Read it twice. Nobody minds." (playtester-hint-first-390.png).
     - "Tell me why" shows "Line 1 says the waiting room find came first."
     - The player strikes umbrella 2, as the hint suggests. 200 ms later the sheet is still up; at 1.4 s the sheet is gone and "The seed tray" card sits in its place (playtester-hint-replaced-by-start-card-390.png).
     - Run n2: a strike, then Hint within 150 ms, gives the same result at 1.25 s.
   - Cause:
     - `hintStep` (game.js:279–284; index.html:3630–3631) calls `tell('hint')` without telling the opening first.
     - `card()` sets `hs.hidden = true` (game.js:262).
   - Fix, game.js:280, after `if (done || won || !hintsOn()) return;`, add:
     ```js
     if (!begun) { clearTimeout(st); armed = 0; begun = 1; return void tell('start').then(() => hintStep()); } // ruling 3: the opening first, then the hint
     ```
     The opening shows and Go on opens the hint. With the story skipped or off, `tell` resolves at once and the hint opens straight away. On a reloaded shift, core has already seen the opening, so no card shows.
   - Verify:
     - Re-run n7. The first Hint shows "The seed tray". Go on opens the sheet on "Read line 1 again.", and a mark brings no card 1.4 s later.
     - Re-run n2 and get the same.
     - With Skip story on, Hint opens at once.

4. **[6 · §3.1 "a full but wrong board must say so and offer Check", 45] A full but wrong board says a station-clock line, and its Check offer is gone after 10 s.** The error sentence is written when each wrong hook fills. Then any inline story note, such as progress 0.5, overwrites it. The "Check my marks" chip removes itself after 10 s (game.js:83).
   - Evidence, run n3 (390×844, story skipped; Priya and June swapped, so hooks 3 and 4 are wrong; the last ring is a right one):
     - At +1 s the caption reads "The station clock says three. Somewhere down the line, a goods train sighs." with the chip.
     - At +12 s it reads the same and there is **no chip**. The rail says "three of five home", and tags 3 and 4 lack the stamp (playtester-full-wrong-board-12s-390.png).
     - The next offer is the 90 s stall chip.
   - Fix:
     - CONFIG `text.ui`: add `notQuite: "Not quite. Every hook is full, but not every item is home.",` (58 characters). Add `notQuite:90` to Engine.SPEC's ui caps next to `stuck:90` (index.html:3429).
     - game.js, after the events loop (line 224, before `begun || arm();`), add:
       ```js
       if (!En.isSolved(puz, s) && keys(N).every((k) => En.hookState(puz, s, k) != 'open')) Promise.all(ps).then(() => { if (prev != s || won) return; stuck = 1; shell.setStatus(U.notQuite); hintsOn() && chip(null, T.rungs.check, () => { hs.hidden = false; checkMarks(); }, 1); });
       ```
       This waits for the inline notes, so nothing overwrites it, keeps the chip until the next change, and clears through the existing `stuck` path.
   - Verify: re-run n3. At +1 s and at +12 s the caption reads "Not quite…" with a kept "Check my marks" chip. The chip dashes the six wrong rings. One more mark clears the line.

5. **[6 · C09 polish, §3.11 "focus … back to the completing cell"] After the final mark the board is locked, but keyboard focus stays on it. Go on, the only thing that moves the shift on, is 5 Tabs away.**
   - Evidence: run k `kbCards` reads "tabs to Go on: 5" with the final counterfoil up. Undo, Redo and Hint are disabled, and taps and keys on the board do nothing (`won`).
   - Fix, game.js:226: inside `if (En.isSolved(puz, s)) { … }`, after `lock();`, add:
     ```js
     requestAnimationFrame(() => { const g = cardCur && cardCur.querySelector('.is-primary'); g && D.activeElement && D.activeElement.closest('[role=grid]') && g.focus(); });
     ```
     Focus moves only when it is on the board. Go on still returns it to the cell, and the last page then takes it.
   - Verify: re-run k. After the 15th O, focus is "Go on <card>", and one Enter brings the last page at about 860 ms.

## The builder's declines (BUILD-NOTES "Round 2 fixes" → Declined)

- **`--lab:58px` at 320: accept the decline, not its reason.**
  - 320 is in scope. Row 36 asks for "works at 320×568", and JUDGE §3.17 test 1 covers 320 for sideways scroll.
  - Both hold: run n5 shows no horizontal scroll and the whole board playable (playtester-320x568-hooks.png). Targets are owed at 360 by the brief (§3.16 risk 8) and by ★37 at every width.
  - On a real 320 px phone the cells are **44.0 px**. Phones use overlay scrollbars, and run n5 with the classic scrollbar hidden gives 0 targets under 44.
  - The gather's 41 px is its 15 px desktop scrollbar: 289 − 62 − 4 − 6 − 12 = 205 / 5 = 41.
  - `--lab:58px` would not even fix the harness (41.8 px). No page change is needed. The cheapest fix is in the harness: measure the 320 run with an overlay or hidden scrollbar.
  - The margin is 0.0 px, so any later change to `--lab`, the shell padding or the 3 px gaps at ≤ 340 px must re-check this.
- **Ticket E titles ("The seed tray", "The sun hat", "The suitcase"): keep.**
  - The title nudges one pairing out of 15 (Ticket E's item), and the story already does the same:
    - shift 1's hook line says "One has no name";
    - shift 3's hook line is "A packed suitcase hangs at Marrowby Halt", and its line 8 sets the suitcase at the cottage gate in Marsh's own hand.
  - The solver proves each shift without the titles, so no puzzle becomes ambiguous; at most one placement gets easier. The titles carry Ticket E's arc in Contents and on the start card.
- **Bigger lamps on phones: accept.** The light moment reads at 390: lamps 4 → 2 → 1 → 3 go out with lamp 5 burning (playtester-douse-500ms-390.png). At 360×640 the canopy cannot grow without pushing line 1's teach line under the footer (★35).
- **Muted struck digit in dark: accept.** In dark the slash carries the struck state clearly (builder shot shots/mid-play-dark.png), and the greyscale critic shot separates every state.
- **Contents "Shifts" heading wrap: accept as core-side** (core's markup). It does not hurt play: Contents reads "Night shift 2 · The sun hat / Wed 10 Feb" (run d).

**Further nits (not ranked):**
- Shift 2 opens "Wednesday 10 February", 61 days from today. After the shift, the practice and this week's casebook, there is nothing new until Monday's casebook. This is the owner's serial-date ruling (JUDGE §3.17 test 10), so I am not re-raising it, but it is the answer to "would I come back tomorrow?".
- After Skip story, "Not yet" or Reveal, the result's fifth tag is blank (evidence/shots/win-anon-step-win.png, playtester-reveal-result-390.png). JUDGE §3.9 allows "or stays blank". To a stranger it reads as a missing label, while the canopy above says "Ticket E". This is the owner's call. If changed: game.js:360 `… : B.sg == 1 ? U.you : B.sn || at(1, k)`.
- Below 1180 px the hint sheet's 2×2 grid reads Check my marks, Reveal all, *next rung*, Close. The step a learner wants sits third. `.hs:not(.cd) .pz-acts` could order the primary first (`.hs .is-primary{order:-1}`).
- With Skip story on, inline notes still write the caption ("Crossings-out are allowed…", "The station clock says three…"). That is fine on its own; fix 4 stops them hiding a full-board error.

## What a player feels (PLAYTESTER)

**The first frame** still tells a stranger what to do in one look:
- the goal line;
- line 1 open with its ten cells;
- "One tap strikes a hook out. Two taps ring it.";
- a "Practise first" chip.

The ghost ring arrives on its own at about 5 s and is gone the frame after a press. Lines open under a real finger with 0 px movement at both phone sizes. The cards finally behave:
- one at a time;
- Go on always in view at 360×640;
- the board stays live underneath;
- a card I ignore closes on my next mark;
- by keyboard, Tab, Enter and Escape all do what they should, and focus comes back to my cell.

The hints teach (line → fact → cells → move). Undo, Redo, Restart and the stall and undo-burst offers behave.

**The delight is still the Last Lamp.** I make the last ring and the sky turns. The lamps go out in the order my owners came (4, 2, 1, 3) while Ticket E's burns on. "The last page" arrives at 883 ms, and a tap at 230 ms brings it 8 ms later. Then "That's you." and Sign for it inks "you" on the line and on tag 5 in the same breath.

**Where it frays now are the edges of the new card model:**
- if the tab dies while the final counterfoil waits, I come back to a solved board with no morning, a dead Hint button and, 90 s later, an offer of help;
- on a phone, when I scroll to reach the Place rows past a card and make my mark, the board falls 244 px and my second tap lands on another row;
- if my first act is Hint, the opening card takes the hint away a second after my first mark;
- a full board that is wrong talks about the station clock.

None of these blocks the ★ rows, but fixes 1 and 2 will be felt.

**Coming back:**
- a reload mid-shift returns the exact marks;
- a finished shift greets me with "Next shift…" and the casebook chip;
- a finished casebook greets me with "Casebook done. A new one opens Monday 14 December."

## Quality bar (rows for this lens)
| # | ★ | Lens | Status | Evidence |
|---|---|---|---|---|
| 4 | ★ | P | PASS | win run owner + anon PASS; run a2 anon real clicks through 5 cards, last page, Sign, result, Copy "Copied"; 0 page errors |
| 21 | | P | FAIL | restore never re-checks a solved board: reload with the final card up → `playing`, no morning, Hint dead, "Stuck?" at 90 s (run n1; game.js:172, 200; fix 1) |
| 22 | | P | PASS | run a `reloadMid`: 75-mark string identical, moves 15 → 15, no card replayed |
| 24 | | P | PASS | rungs "Read line 3 again." → "Line 3 says the carriage 2 find came second." → "Look at carriage 2, hook 2." → "Done, with help…"; a wrong mark routes to the mistake rung (runs a, f) |
| 26 | ★ | P | PASS | auto FAIL overturned: "tab stops 4" counts the hidden Hooks grids; real walks give 1 stop per visible grid, and cards no longer trap (k, k2, k3) |
| 28 | ★ | P | PASS | tap cycles; X/O/Backspace keys; no drags; no context menu needed |
| 34 | | P | PASS | `rules.timer: "hidden"`, `timerShown: false`; time and Crossings-out only on the result |
| 38 | ★ | P | PASS | core PZ.input grid, core block byte-identical (sha eb149a16); burst 20 → 20 |
| 40 | | P | PASS | critic burst: 20 taps → 20 moves (994 ms) |
| 41 | ★ | P | PASS | board live under cards (run a: 2 → 4); 0 rAF idle; last page 883 ms; real-finger reflow 0 px (e, e3); the page-end jump is fix 2 |
| 42 | | P | PASS | breath, arrival-order douse, card 883 ms, tap skip 8 ms, 0 animations; Reveal uses `still()`, lamps final at 100 ms, share "revealed" (a2, b, n2) |
| 43 | ★ | P | PASS | 22 undos → 0, redo; Ctrl+Y, Ctrl+Shift+Z and the Redo button; Restart → "Undo restart" restores every mark (critic, run a) |
| 44 | | P | N/A | no sound ships; core PREFS `haptics: false` (index.html:1239) |
| 45 | | P | PASS | Check opt-in; "1 of your marks disagrees with the logbook."; a wrong hook says "Nobody comes to the window yet…"; full-board gap is fix 4 |
| 47 | ★ | P | PASS | practice offered in the first frame (bot 0:06, run d); shift 1 graded 36 (T2), 4 of 7 lines name a hook; owner ruling 4 (R1) |
| 48 | | P | PASS | `text.rule` is 90 words; the worked example is the practice, selfTest-proved |
| 49 | | P | N/A | no difficulty lanes: story shifts, practice, weekly casebook |
| 50 | | P | PASS | 90 s stall (run f) and 6 undos in 30 s (run n6) offers, ≤ 1 per 2 min, ≤ 3 per shift; "Show the Hint button" purist switch hides both |
| 51 | | P | PASS | the saved puzzle comes first; solved shift → "Next shift…" + chip; casebook → "Casebook done. A new one opens Monday 14 December." (a2, d) |
| 66 | ★ | P | PASS | opt-in Copy; "Marrowby Lost Property · Shift 1 · 0:22 · no hints · all five home" + bars; url false; no names |

## Premium craft (rows for this lens)
| # | Level | Status | Evidence |
|---|---|---|---|
| C02 | must | PASS | ready 371–597 ms (matrix); the first tap is honoured (after-tap: moves 1, "ruled out") |
| C03 | must | PASS | goal line 45 chars; about 52 words above the fold at 390×844, every phrase set by the brief or owner rulings (round-2 note stands) |
| C11 | must | PASS | core `.is-down` press unchanged (core sha eb149a16); the press is visible in the matrix after-tap shot |
| C13 | must where applies | PASS | douse travels lamp to lamp 4 → 2 → 1 → 3 at 110 ms steps (run a2 frames at 300/500/700 ms) |
| C14 | must | PASS | result figures count up in tabular figures; card and share both read 0:22 |
| C15 | must | PASS | 120 ms breath; last page at 883 ms; result focus on "Copy result" (runs a2, k) |
| C16 | must | PASS | no particles; a tap at 230 ms → page 8 ms later, lamps final, 0 running animations (run b) |
| C17 | must | PASS | unlimited, labelled Undo and Redo; Restart → "Shift restarted." plus a 10 s "Undo restart" chip |
| C18 | must | PASS | level 1 = the first-frame practice (6 rings, bot 0:06); idle ghost at about 5 s, `times: 2`, gone the frame after a press (e, e3) |
| C19 | stretch | PASS | line (region) → fact and relation (why) → cells (which) → move; Close always there |
| C29 | must | PASS | no streaks, energy or countdowns; the next shift is a date |
| C31 | stretch | FAIL | spoiler-free share line, but no deterministic replay `#hash` |

LENS VERDICT: GO
