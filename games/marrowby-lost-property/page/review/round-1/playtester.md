# Critic report: Marrowby Lost Property (New) — NO-GO (PLAYTESTER lens only; the verdict is partial)

**Page:** /home/user/puzzle/games/marrowby-lost-property/page/index.html · **Evidence:** /home/user/puzzle/games/marrowby-lost-property/page/review/round-1/evidence/evidence.json, plus my own emulator runs (ports 6161,6162; step files and saved reports in /tmp/claude-0/s/745098434361/scratchpad/critic-marrowby-lost-property-r1-playtester/: run-a anon 390×844 human-paced solve, run-b2 anon 360×640, run-c2/run-c3 owner 1240×800 keyboard, run-d skip-story solve, run-e reduced motion, run-f How to play) · **Lenses:** PLAYTESTER (§3.1) · **Date:** 2026-12-11
**Scores (this lens's rows only):** ★ 5/8 · non-★ 8/10 applicable (80%; 44 and 49 N/A) · craft musts 8/10, stretch 1/2 · story: not this lens
**Verdict:** NO-GO (partial). There are three ★ failures. The Logbook/Hooks tabs trap keyboard focus (★26). There is no redo anywhere, though How to play promises Control+Y (★43). The first puzzle cannot be finished in under 60 s (★47). Worse than any ★ row: every hand-made puzzle's answer is the main diagonal of the Hooks board.
**Core-side (not counted):** none in this lens.
**Owed before public release:** nothing owed by this lens. The ★47 verdict below comes from counting the interactions a solve needs. A timed run with a real first-time person would still be worth doing after the fixes.

**The two automatic results I was asked to settle:**
- **★4 (anon plays to the win and shares): the automatic FAIL is wrong. It PASSES.** The generic win script reads `__qa.answer()` as `[row, col]`. This page returns `[selector, taps]` (src/game.js:315), so the script built the bad locator `[data-r="#g0 …"]`. In my run-a, an anon viewer at 390×844 played shift 1 with real clicks:
  - a wrong full hook, hints, and four counterfoils;
  - the last page, then "Sign for it";
  - the result card, `data-pz-dialog=win`, with focus on "Copy result";
  - Copy, after which the button read "Copied".

  The share box read `Marrowby Lost Property · Shift 1 · 0:33 · 2 hints · all five home` / `▁▁▁▁▂▂▂▂▂▂`, with no URL and no names. `__qa.errors` and `__qa.warnings` were empty. The clipboard read-back is blocked by the emulator's permissions policy, which is the known noise.
- **★26 (4 Tab stops):** the "4" is a counting artefact. It includes the three Hooks grids, which sit in a `display:none` panel while Logbook is showing. The real stops, from my Shift+Tab walks in run-c2:
  - Logbook page: Line 1 → `[grid Line 1]` → Lines 2–8 → Undo → Hint.
  - Hooks page: Hooks tab → `[grid Item]` → `[grid Owner]` → `[grid Place]` → Undo → Hint.

  That is one Tab stop per labelled grid, with roving tabindex and arrows inside each grid. For a logbook of separate line grids, and three Item/Owner/Place blocks, this is a sensible design and not a fault. **But ★26 still FAILS, for a different reason: a keyboard trap on the tabs** (fix 2).

## Top fixes (by player impact)

1. **[2 · puzzle integrity, 47, C18] The answer to every hand-made puzzle is the diagonal: row k of every block goes on hook k.** All four authored episodes list each `sets` array in hook order: three-hooks, seed-tray, sun-hat and suitcase. The Hooks page shows rows in that order. So the solution is r1c1, r2c2 … r5c5 in Item, Owner and Place. Line 1 ("…so hook 1" for the first row) and line 6 ("Ticket E goes on the last hook" for the last row) all but say so. A stranger who spots the staircase fills 15 rings without reading a line, and shifts 2–3 are then free.
   - Evidence:
     - run-a `__qa.answer()`: `#g0 r1c1 … r5c5 #g1 r1c1 … r5c5 #g2 r1c1 … r5c5`.
     - CONFIG at index.html:180, 193–195, 224–226 and 255–257, checked against each episode's unit-beat hook keys.
     - Screenshots playtester-diagonal-1240.png and playtester-douse-650ms.png. The finished board is a staircase.
   - Fix: reorder each `sets` list in CONFIG so no block reads in hook order. Order does not change the seals: `solutionKey` takes one label per block per hook (index.html:3540).
     - seed-tray: item `["red glove", "umbrella", "seed tray", "violin case", "cake tin"]`, owner `["Tomasz", "Priya", "Mr Abara", "Ticket E", "June"]`, place `["windowsill", "waiting room", "platform bench", "carriage 2", "footbridge"]`.
     - sun-hat: item `["sun hat", "toy rabbit", "knitting", "sheet music", "bird book"]`, owner `["Tomasz", "Mrs Lindqvist", "Wen", "Ticket E", "Kofi"]`, place `["level crossing", "bike rack", "booking hall", "cottage gate", "flower tub"]`.
     - suitcase: item `["suitcase", "bike lamp", "library book", "umbrella", "jar of honey"]`, owner `["Priya", "Noor", "Ticket E", "Mr Abara", "June"]`, place `["waiting room", "footbridge", "signal box", "cottage gate", "ticket machine"]`.
     - three-hooks: item `["flask", "kite", "scarf"]`, owner `["Luis", "Ben", "Mrs Osei"]`.
     - Add an `Engine.selfTest` row: for every authored episode and block, fail if more than one row's solution hook equals its row index. Add one line to the REMIX GUIDE recipe: "List each set in any order except hook order."
   - Verify:
     - `__qa.answer()` no longer reads r1c1 r2c2…;
     - `seal.js --check` reports 0 problems;
     - `test/run.js` passes (update goldens if they hash value order);
     - engine-test passes, with the new row green.
2. **[3 · ★26, C09, WCAG 2.1.2] Keyboard trap: once focus reaches the Logbook or Hooks tab, Tab and Shift+Tab do nothing.** `b.onkeydown = (e) => /Arrow[LR]/.test(e.key) && tab(1 - k, 1)` returns `false` for every key except the arrows. An `on*` handler that returns false cancels the event. A keyboard player entering from the top (Contents → Logbook tab) can never reach a line, a grid, Undo or Hint.
   - Evidence:
     - run-c2 `tabOrder.fwd`: `button:Contents, tab:Logbook, tab:Logbook, tab:Logbook, tab:Logbook`.
     - `shiftTabOnTab`: still `tab:Logbook`.
     - A Tab keydown dispatched on the tab gives `defaultPrevented: true`.
     - The handler: src/game.js:36, shipped as index.html:3742 `n.onkeydown=e=>/Arrow[LR]/.test(e.key)&&ke(1-t,1)`.
   - Fix (src/game.js:36): `b.onkeydown = (e) => { if (/Arrow[LR]/.test(e.key)) { e.preventDefault(); tab(1 - k, 1); } };`
   - Verify: Tab from Contents walks Logbook tab → Line 1 → `[grid Line 1]` → Lines 2–8 → Undo → Hint. On the Hooks page it walks Hooks tab → Item → Owner → Place → Undo → Hint. Once inside the grids, a keyboard-only solve already works: run-c3, 55 keys including the counterfoils, with focus back on the completing cell after each card.
3. **[3 · brief risk 1, 41] Tapping a line while the line above it is open, at the top of the page, moves the tapped line up about 110 px under the finger.** Its rows land where the finger was. The scroll correction at src/game.js:83 (`W.scrollBy(0, …)`) cannot scroll above 0, and the page is at the top on every first visit.
   - Evidence:
     - run-a, 390×844: line 2 moved 528 → 415 (−113 px), line 3 −114 px. Line 8, with the page scrolled to 327, moved 0.
     - run-b2, 360×640: line 2 moved 520 → 412 (−108 px).
     - Screenshots playtester-line2-before-360.png and playtester-line2-after-360.png. The violin-case cells now sit where line 2 was tapped.
   - Fix (openLine/closeLine, src/game.js:75–90): let lines toggle on their own. Keep a Set of open lines, and stop closing the open line when another is tapped. A tap then only adds rows below the tapped line, and nothing above it changes. The hint's rung-1 pin opens its line without closing others. If "one open line" must stay, keep the old line open whenever `W.scrollY` is less than its rows' height, and close it once it has scrolled out of view.
   - Verify: rerun the reflow probe in run-a.js (step "reflow") at 360×640 and 390×844. `moved` must be 0 for lines 2, 3 and 8.
4. **[5 · ★47, C18] The first puzzle a stranger meets cannot be finished in 60 s.** Shift 1 is a T2, 8-line, 75-cell board. It needs 15 rings, which is 30 taps on touch. It also brings up about 8 modal cards: the start card, five counterfoils and two last-page cards. My bot already knew the answer and still took 0:33 on the game's own clock (playtester-result.png), with no reading and no deduction. A person reading about 120 words of lines and deducing the place chain needs several minutes. The practice "Three hooks" is 6 rings, but it is only reachable through ☰ → How to play or Shifts. Shifts 1–3 are all T2, so the progression is flat (engine-test #18 rows).
   - Fix:
     - On a first visit, offer the practice in the first frame without gating it. A caption chip that stays until the first mark: `chip(U.goal, U.practise, () => go(EPS.find((x) => x.practice)))` in `start()` (src/game.js:321), with the chip's 10 s timeout dropped for this one.
     - Regrade seed-tray to the T1–T2 band, for example by making line 8 a direct `rightBefore` or adding one direct `hook` fact, so the story shifts run easy → harder. If the owner wants ★47 met to the letter, the first visit must open on the 3-hook page.
   - Verify:
     - engine-test shows seed-tray graded below the sun hat;
     - the first frame has a one-tap route to the practice;
     - a fresh person times the practice at under 60 s.
5. **[5 · C03, 64/35 goal] The first frame has no goal line, and the most natural first tap does the opposite of what the player means.** Line 1 says "…so hook 1", so a stranger taps "1" on the umbrella row. One tap strikes it out: the label reads "umbrella, hook 1, ruled out". The teach line comes only after 5 s idle. Outside the lines there are about 33 words above the fold at 390×844. The hook "Five lost things hang at Marrowby Halt tonight. One has no name." is 64 characters and states no task. "Work out what is on each hook…" lives only in How to play.
   - Evidence:
     - run-a `firstTap` label `umbrella, hook 1, ruled out`;
     - playtester-first-tap-strikes.png;
     - playtester-first-390x844.png, where the caption is empty;
     - playtester-idle-demo.png, where the teach line appears at 5.6 s.
   - Fix:
     - Add `CONFIG.text.ui.goal: "Find each lost thing's hook, owner and place."` (45 characters), with `goal: 45` in Engine.SPEC `TEXT.ui`.
     - At src/game.js:136, replace `shell.setStatus('')` with `shell.setStatus(hist.moves ? '' : U.goal + ' ' + U.teach)`.

     Both lines fit the caption's three reserved lines, so nothing reflows.
   - Verify: at 360×640 and 390×844 the first frame's caption shows the goal and "One tap strikes a hook out. Two taps ring it." before any input.
6. **[6 · ★43] There is no redo anywhere, and How to play promises it.** The toolbar has only Undo and Hint (src/game.js:23). The grid's commands have no `redo` (src/game.js:59), so Control+Y and Control+Shift+Z do nothing. How to play still says "Control+Z undoes and Control+Y redoes."
   - Evidence: run-b2 `redo`: moves 8 → 7 after Control+Z, still 7 after Control+Y and Control+Shift+Z, and `redoBtn: false`. See also playtester-how-to-play.png.
   - Fix:
     - Add `redo: () => done || hist.redo()` to the grid commands (src/game.js:59).
     - Add `'redo'` to `toolbar` and `on: { redo: () => done || hist.redo() }` (src/game.js:23–26).
     - Give the footer grid one more column (`.pz-tools{grid-template-columns:auto auto minmax(0,1fr) auto}`, game.css:48).
   - Verify: after Undo, Redo is enabled and puts the mark back. Control+Y does the same. Restart's Undo chip still restores the board (it already does: run-b2 `restart` 5 → 0 → 5).
7. **[6 · 51] Coming back gives the player nothing to do.** Reloading a solved shift lands on a silent board: the caption is empty, Hint is disabled, and no next step is shown. For a December visitor the next story shift is "Wednesday 10 February", 61 days away (serial start 2027-01-27, every 14 days). Tomorrow brings nothing new either, because the casebook changes weekly.
   - Evidence: run-a `reload` (`cap: ""`), playtester-reload-solved.png and playtester-contents.png (Shift 2 "Wed 10 Feb", Shift 3 "Wed 24 Feb").
   - Fix:
     - At src/game.js:137, in the `done` branch, set the caption to the shift's `next` line (the same `fmt(ep.next, {date})` as src/game.js:272). Add a chip to the next open item: casebook, or practice if it is unsolved.
     - Set `CONFIG.story.serial` to open shifts relative to release, for example `start: "<publish date>", every: 7`. Better still, open shift k the day after the player finished shift k−1.
   - Verify: reload after the solve shows "Next shift: …" and a one-tap next puzzle. Contents shows shift 2 at most 7 days out.
8. **[6 · 45, §3.1 "full but wrong board"] A wrong full hook says so, but it doesn't offer Check, and the Check text then goes stale.** The caption reads "Nobody comes to the window yet. Look at that hook again." Check sits two taps away inside the Hint sheet. After a Check, fixing the mark by hand leaves "1 of your marks disagrees with the logbook." in the caption.
   - Evidence: playtester-wrong-full-hook.png. In run-a `hintMistake`, the last entry, after the fix, still reads `cap: "1 of your marks disagrees with the logbook."`.
   - Fix:
     - At src/game.js:153, use `if (ev.on == 'mistake') chip(T.windowEmpty, T.rungs.check, () => { hs.hidden = false; checkMarks(); });`.
     - In `onChange` (src/game.js:146), call `shell.setStatus('')` before `bad.clear()` when `bad.size` was non-zero.
   - Verify: a wrong full hook shows a "Check my marks" chip. After fixing the flagged cell, the caption clears.
9. **[6 · 50] Hints are never offered, and there is no purist switch.** Nothing reacts to 90 s without progress, 3 errors in 60 s or 6 undos in 30 s. Settings holds only motion, colours and story (src/game.js:23).
   - Fix:
     - In `onChange`, reset a stall timer: after 90 s with no move, `chip(U.stuck, X.actions.hint, hintStep)`, at most once per 2 min and 3 times per shift. Use `U.stuck: "Stuck? A hint shows which line to read next."`.
     - Add a "Hints" setting that hides the Hint button.
   - Verify: on a fake clock, the offer appears at 90 s, never more than 3 times, and never with the purist switch on.
10. **[6 · ★41 note, story in the way] The five counterfoils are modal sheets in the middle of play.** Each completed hook covers the lower 40–60% of the board until the player taps "Go on". A tap on the board behind the sheet does nothing. With the start card, that is six interruptions before the ending's two cards.
    - Evidence: run-a `finish.cards` (No. 2, 3, 5, then 4) and playtester-counterfoil.png (sheet top 498 of 844).
    - Fix: make counterfoils light-dismiss. In `sheet()` (src/game.js:178–181), for `c == 'cfd'`, add `d.addEventListener('click', (e) => e.target === d && d.close())`. A tap above the card then closes it and focus returns to the cell. "Skip story" stays for players who want none.
    - Verify: tapping the canopy or board above an open counterfoil closes it without making a mark, and focus is back on the completing cell.
11. **[7 · story path] "Skip story" loses "Sign for it" for good, and the result card's promise is half true.** After Skip story and a solve, the result says "The last page is in Story so far." But Story so far holds only a one-line log, "Ticket E is for whoever comes next: you. The seed tray is yours now.", with no Sign line. `pages` is false (src/game.js:228), so `B.sg` stays undefined, and the journal offers the sign only when `q.sg != null` (src/game.js:289). The builder's known gap, where the sign is offered only after "Not yet", is real, and this case is worse.
    - Evidence: run-d `j.btns: ["Turn back on", "Close"]` and playtester-journal-after-skip.png.
    - Fix:
      - In `finale`, when `S.sk` and `pay && pay.sign && pay.sign.player`, set `B.sg = 0`.
      - In `journal()`, show the solved beat's full `p.text` (both last-page paragraphs) instead of `p.log`.
    - Verify: Skip story, solve, and Story so far shows the last page and a "Sign for it" button that inks "you" on the line, the tag and the lamp row.
12. **[7 · copy] Three small trust breakers on the result and the footer.**
    - (a) The next-action button and the Contents both read "Casebook 2026-W50", an ISO week code. Format `{week}` as the week's Monday through `Engine.formatDate`: "Casebook, week of Mon 7 Dec".
    - (b) Restart leaves two identical "Undo" buttons and an empty caption (playtester-restart-chip.png). Add `ui.restarted: "Shift restarted."` and use it in the chip at src/game.js:311.
    - (c) The card shows Time 0:12 while the share line says 0:13 (run-b2 `reveal`). `formatTime` floors (index.html:2224) but `shareLine` rounds (index.html:3487). Change it to `Math.floor`.
    - Verify: read the result card after a solve at x.9 seconds, and the restart footer.

**Further nits (not ranked):**
- A ringed cell with focus draws a dark dashed ring. It looks like the red dashed "wrong" outline that Check draws (playtester-current-ringed-cell.png against playtester-check-wrong-cell.png). Use a solid focus ring on filled cells.
- The Story so far radio shows "Full story" while the story is skipped (playtester-journal-after-skip.png).
- After a key skip of the light moment, an Enter within 800 ms is swallowed by core's click guard. In run-c3, "Turn the page" pressed about 0.6 s after Space did nothing.
- Line 8 opens its rows as "June, carriage 2", the reverse of the line's wording.
- At phone width the result's light curve reads as a featureless dark slab (playtester-result.png). That is for the art director.
- The practice result says "The last page is in Story so far."
- The Crossings-out count on the result can't be hidden (34).
- `__qa.answer()` does not follow the template's `[row, col]` contract, which is why the automatic ★4 run failed. Either follow the contract or have qa-steps-win handle the selector form. That is for compliance.

## What a player feels (PLAYTESTER)

The first frame is inviting, but it never says what to do. My first, obvious tap on "1" (the line says hook 1) struck the umbrella out, and nothing had told me one tap means "no".

The start card waits politely: 707 ms after the second tap of a double tap. Hints teach well:
- "Read line 6 again."
- "Line 6 says the item on Ticket E came fifth."
- "Look at Ticket E, hook 5."

On a wrong board the hint turns into "Something on the board disagrees with the logbook". Restart is undoable, and a reload brings back the exact marks.

What spoils it, in the order I met it:
- Tapping line 2 at the top of the page yanks it up 108–113 px under my thumb.
- Five modal counterfoils make me reach for "Go on" all night.
- Halfway through I noticed every ring sits on the diagonal, and after that I didn't need the logbook at all.
- A keyboard player can't get past the tab bar.

The light moment works:
- card at 887 ms;
- lamps out in my arrival order 1-2-3-4, with Ticket E's lamp left burning;
- a tap at 200 ms brings the card about 22 ms later;
- the reduced-motion card arrives at 444 ms with 0 animations;
- the canopy stays visible above the last page.

The moment of delight is real: "That's you…", then "Sign for it" inking "you" on the line, the tag and the lamp row. It deserves a fair puzzle in front of it, and a reason to come back sooner than 10 February.

At 320 px the cells are 41 px only because of the emulator's 15 px scrollbar. With overlay scrollbars the arithmetic gives (320 − 16 − 62 − 4 − 6 − 12) / 5 = 44 px, which is tappable on a real phone.

## Quality bar (rows for this lens)
| # | ★ | Lens | Status | Evidence |
|---|---|---|---|---|
| 4 | ★ | P | PASS | run-a: anon real clicks to `data-pz-dialog=win`; Copy → "Copied"; share has no URL or names; auto FAIL was a locator-shape mismatch (game.js:315) |
| 21 | | P | PASS | isSolved checks rings against the proved-unique solution (index.html:3362); restore re-checks `B.d && isSolved` (game.js:113); undo off after the solve |
| 22 | | P | PASS | run-b2 reloadMid: 75-cell mark string identical, moves 9 → 9, no start card again |
| 24 | | P | PASS | run-a: wrong mark → rung 1 "Something on the board disagrees…", rung 3 outlines the cell; clean hint "Read line 6 again." names no hook |
| 26 | ★ | P | FAIL | run-c2: Tab and Shift+Tab stuck on tab:Logbook, keydown defaultPrevented (game.js:36, index.html:3742); the multi-grid design itself is sound |
| 28 | ★ | P | PASS | no drags; tap cycles; X/O keys; Shift+Enter, right-click or long press for strike (How to play); no context menu needed |
| 34 | | P | PASS | no timer or counter in play (`rules.timer: "hidden"`; critic defaults timerShown false); time and Crossings-out only on the result card |
| 38 | ★ | P | PASS | core PZ.input grid; burst 20 → 20; CDP touch tap 1 change, 0 pointercancel (run-b2 touchTap) |
| 40 | | P | PASS | critic burst: 20 taps → 20 moves (1007 ms) |
| 41 | ★ | P | PASS | run-c2: `.is-down` 0 ms after pointerdown, mark about 17 ms after pointerup; 0 rAF idle (story sheets are modal: fix 10) |
| 42 | | P | PASS | breath 120 ms, last page at 887 ms; Reveal: `still()`, result at 81 ms with ≤ 2 animations, "Every item is home, with help." |
| 43 | ★ | P | FAIL | undo unlimited (21 → 0) and Restart undoable, but no redo: Control+Y does nothing, no button (run-b2 redo) |
| 44 | | P | N/A | no sound and no haptics ship (BUILD-NOTES deviation 4); nothing to mute |
| 45 | | P | PASS | checking opt-in ("Check my marks"); errors in a sentence ("1 of your marks disagrees with the logbook"); conflicting rings auto-cleared (index.html:3355) |
| 47 | ★ | P | FAIL | shift 1 is T2, 8 lines, 15 rings (30 taps) and about 8 cards; a bot that knew the answer took 0:33; practice hidden behind ☰ |
| 48 | | P | PASS | rule text 78 words (CONFIG text.rule, index.html:69); worked example = practice "Three hooks", selfTest-proved |
| 49 | | P | N/A | no difficulty lanes: story shifts, practice and a weekly casebook |
| 50 | | P | FAIL | no stall, error or undo-burst offer and no purist toggle (settings: motion, colors, story; game.js:23) |
| 51 | | P | FAIL | continue-first works (run-b2, run-a reload), but a solved reload shows an empty caption and no next step (playtester-reload-solved.png) |
| 66 | ★ | P | PASS | opt-in Copy; "Marrowby Lost Property · Shift 1 · 0:33 · 2 hints · all five home" + block glyphs; no URL or names; reveal shows "revealed" |

## Premium craft (rows for this lens)
| # | Level | Status | Evidence |
|---|---|---|---|
| C02 | must | PASS | ready 324–612 ms (matrix); first tap honoured at once (run-a firstTap) |
| C03 | must | FAIL | about 33 words outside the lines above the fold at 390×844; no goal line (the hook is 64 characters, no task) |
| C11 | must | PASS | `.is-down` at 0 ms; `translateY(1.5px) scale(.965)` drops the top edge about 2.3 px on a 47 px cell |
| C13 | where applies | PASS | douse travels lamp to lamp (110 ms steps: 400 ms `.46 .85 1 1`, 650 ms `0 0 .32 .76`); board consequences ≤ 2 cells |
| C14 | must | PASS | result stats count up over 420 ms (index.html:2398) in tabular-nums; time mismatch is a nit (fix 12c) |
| C15 | must | PASS | 120 ms breath; last page at 887 ms; result focus on "Copy result" (the last page focuses its heading, which is acceptable) |
| C16 | must | PASS | no particles; done by about 810 ms; a tap at 200 ms → card 22 ms later (run-b2), a key 24 ms later (run-c3); 0 animations after |
| C17 | must | PASS | unlimited labelled Undo; Restart → "Undo" chip for 10 s restores 5/5 marks (run-b2 restart) |
| C18 | must | FAIL | level 1 not solvable in ≤ 30 s (see 47); idle teach line at 5.6 s, demo twice (`times: 2`) |
| C19 | stretch | PASS | line (region) → relation (why) → cells (which) → move (Do it); skippable, Close always there |
| C29 | must | PASS | no streaks, energy or countdowns; "Next shift: Wednesday 10 February" is a date; failure copy informs |
| C31 | stretch | FAIL | spoiler-free line, but no deterministic replay `#hash` |

LENS VERDICT: NO-GO
