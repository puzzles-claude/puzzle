# Critic report: Lantern Beds (New) — GO (PLAYTESTER lens only; verdict is partial)

**Page:** /home/user/puzzle/games/lantern-beds/page/index.html · **Evidence:** /home/user/puzzle/games/lantern-beds/page/review/round-3/evidence/evidence.json, plus my own Playwright runs and emulator runs on ports 6141/6142 · **Lenses:** PLAYTESTER (§3.1) · **Date:** 2026-12-11

**Scores (this lens's rows only):** ★ 8/8 · non-★ 12/12 (100%) · craft musts 10/10, stretch 2/2 · story: not this lens

**Verdict:** GO (partial). Every PLAYTESTER gate row passes, and all eight round-2 fixes held. None of the six fixes below is a gate row. Fixes 1–3 still reach most phone players in their first session: they put the right words, and the right part of the page, in view at the right moment.

**Core-side (not counted):**
1. Core `toast()` hides the status, and `setStatus()` writes into that hidden status (index.html:2693, 2724–2729). So a newer line waits behind an older toast. Fix 1 works around it.
2. The "Copied" state is invisible. The workaround at index.html:157 is safe and marked.
3. `shell.win` scrolls the stage into view (index.html:2896), but nothing scrolls the page back to the top for the next board. Fix 2 handles this.
4. `shell.win` has no slot for a second action, so fix 3 relabels Close.
5. Under mouse input, a fresh board after a card can show the focus ring on its current square (playtester-new-board-opens-scrolled-390.png, left panel). This belongs to the dashed-ring item already planned for 0.2.1. Confirm on a phone.

The eight existing CORE-WORKAROUND marks (index.html:99, 157, 191, 4330, 4472, 4528, 4548, 4735) are all marked, and each falls back safely when core changes.

**Owed before public release:** none for these rows. The owner already holds the real-phone pass of loupe, hold and drag (round-2 FIX-BRIEF). Add two checks to that pass: the tutorial card's "Tonight's garden" tap, and where a new board opens on the screen.

**How I tested.** The scripts and their outputs are in /tmp/claude-0/s/745098434361/scratchpad/critic-lantern-beds-r3-playtester/. The date in every run was Friday 2026-12-11.
- `cold.mjs`: a cold first session at 390×844. Taps are real CDP touches, the moves come from the page's own solver trace, and two think-time models set the pace (see below).
- `steps-cold.js`: an emulator run, signed-out, at 390×640 (a 551 px frame). It covers the five tutorial cards, where each next board opens, tonight's garden and a week-strip jump. Output: emu-cold.json.
- `cards.mjs`: the card after a solve and after Show the answer, at 360×551, 390×551, 390×592, 390×796 and 1240×752.
- `toast.mjs` and `tight-check.mjs`: the 90 s offer followed by Hint, and the loupe tip followed by a clash.
- `misc.mjs`, `touch.mjs`, `reload.mjs`, `lanes.mjs`, `demo.mjs`, `trace.mjs` and `uniq.mjs`:
  - hint ladders, Dot against Hint, Restart and Copy;
  - tap, hold and drag at 360;
  - reload mid-puzzle, after the solve and on the next day;
  - the four practice lanes and the idle demo;
  - the solver trace of every board;
  - the uniqueness proof of the proposed tutorial-1 givens.
- `patched/index.html` and `patched2/index.html`: scratch copies with fixes 1–5 applied, checked by `patched-check.mjs` and `tight-check.mjs`. The page file was not changed.

## Previous fixes (round 2, PLAYTESTER)

| # | Fix | Status | Evidence |
|---|---|---|---|
| 1 | Help on an untouched board (row 50) | HELD | After 90.5 s on an untouched Friday at 390×592, the "Stuck?" toast shows and Hint is in view (Hint bottom at 464 of 592). H on a fresh board shows "Look at bed E." (misc.out keyH). Side effect: the toast now hides the hint's words (fix 1). |
| 2 | Hint reasons cut off | HELD | Ladders at 320×568, 360×592 and 390×592: the longest rung is 78 characters, nothing is clamped, at most 2 lines, and the board moves 0 px (misc.out ladders). |
| 3 | Dot under Hint at 360 | HELD | `elementFromPoint` across the whole Dot option never hits Hint at 360, 375 or 390, and the overlap is 0. At 320 the row wraps to two lines (102 px). |
| 4 | Card over the board after Reveal (C16) | HELD | 0 px overlap after the solve and after Show the answer at 360×551, 390×551, 390×592 and 390×796 (cards2.out). In the signed-out emulator (551 frame), all five tutorial cards show 0 px (emu-cold.json). At 1240×752 the card sits beside the board (card-fri-1240x752.png). |
| 5 | Desktop offer above the fold | HELD | At 1240 and 1180 the offer tops the left column, at 301–465 px in a 752 px frame. On phones it sits at 293–401 px in the 551 frame. |
| 6 | Payoff line on short phones | HELD | On Friday at 360×551 and 390×551, the merged paragraph and note b show without scrolling the card (cards2.out: line true, noteB true). |
| 7 | Copy gives a tick | HELD | At 360 and 1240 the SVG hides and a 7 px tick shows. At 360 the action row stays one row (pt-copy-tick-360.png). The CORE-WORKAROUND is marked (index.html:157). |
| 8 | Restart says what it did | HELD | The status reads "Board cleared. Undo brings every mark back.", and one Undo restores all 3 moves (misc.out restart). In my fast run the once-per-device loupe tip was still up and hid this line; fix 1 covers that. After the Undo, the caption says only "Undo" (nit). |
| nit | Offer chain lost on reload | HELD | Reload in the middle of Night 2, then solve: the card offers "Try a warm night" (reload.mjs). |
| nit | "Stay with tonight" wraps at 360 | HELD | The button now says "Play this one" and fits on one line. |
| nit | Tutorial card's "Tonight's garden" link sits inside the card scroll | NOT HELD | On tutorials 1–4 it is out of sight at the 551 and 592 frames and visible from 796 up (cards2.out link false; emu-cold.json link false four times). This is now fix 3. |
| nit | Card title break at 1240 | HELD | The title breaks only after the colon: "Morning:" / "41 moths, 14 kinds" (card-fri-1240x752.png). |
| nit | Week-strip legend | Accepted | The kicker names the night once it opens. |

**Declined items.** None of my round-2 fixes was declined. The owner accepted one decline from another lens: the side card covers Mon–Thu at 1180–1240. That still stands. The card is modal, and the board stays clear (card-fri-1240x752.png).

**Regressions.**
1. **"Stuck?" toast:** the toast added in round 3 now hides the hint it invites. The once-per-device loupe tip (4 s) hides the first clash sentence and the hint words in the same way. Fix 1 covers both.
2. **Tutorial 1's dark bed:** the new 5×5 tutorial 1 leaves one bed dark, and that bed has the same tint and pattern as the lit island bed. So no bed on the poster reads as dark by colour (fix 4).
3. **New boards open scrolled (newly found, possibly older):** on a short phone, every board opened after a card opens scrolled down (fix 2).

**The owner's Reveal ruling: confirmed, with one change.**
- **Now:** Show the answer draws every lantern hollow: the givens, the player's right lanterns and the rest. The player's wrong lanterns disappear without a word (engine reveal, index.html:3684–3690; `view`, index.html:4331).
- **The ruling, tried:** I applied it in a scratch copy and placed two right lanterns before Show the answer. Those two keep the placed look and the other six are hollow. The card is unchanged and covers 0 px of the board (playtester-reveal-ruling-390x592.png; patched.out reveal).
- **Why I confirm it:** this is kinder and still honest. The game is over, the card says "Every lantern shown", and the player can see the part they found.
- **The change:** givens keep the given look too. They were never in question, and drawing them hollow makes them look like part of what was shown. Fix 5 has the code.
- **Optional, for the art director:** outline the squares of the player's removed wrong lanterns in the Check style (about 70 B), so the reveal also shows where they went wrong.

## Cold first session, re-timed

The moves come from the page's own solver trace, and the taps were real touches at 390×844.

Think time per solver step:

| Step type | Model A (quick) | Model B (careful) |
|---|---|---|
| single | 4 s | 6 s |
| confine | 9 s | 15 s |
| attack | 15 s | 25 s |
| pigeonhole | 35 s | 70 s |

Reading time: 6 s (A) or 9 s (B) for the first frame, and 6.8 s or 9.8 s for each card. Model B presses Hint twice after 45 s stuck.

| Board | Size, givens | Steps (concepts) | A solved at | B solved at |
|---|---|---|---|---|
| T1 First light | 5×5, 4 givens | 1 (single) | 0:11 | 0:16 |
| T2 Lone bed | 5×5 | 5 (single) | 0:42 | 1:02 |
| T3 Long bed | 6×6 | 8 (confine, single) | 1:35 | 2:25 |
| T4 Corner light | 6×6 | 10 (single, confine) | 2:47 | 4:18 |
| T5 First garden | 6×6 | 10 (single, confine) | 3:58 | 6:11 |
| A only: "Try a still night", Night 2, Still | 6×6 | 10 (single, confine) | 5:16 | — |
| A only: "Try a warm night", Night 3, Warm | 7×7 | 25 (confine, attack, single) | 10:11 | — |
| Tonight: Night 5, Thundery (Friday) | 8×8 | 20 (attack, confine, single, pigeonhole) | 14:04 | 13:34 (2 hints) |

What the timings show:
- **Tutorial 1:** it takes 11–16 s, under the 60 s of ★47 and the 30 s of C18.
- **All five tutorials:** together they take 4–6 minutes, a good length for a first visit. Each card adds one line of Gran's story, ending with "Tonight the trap goes out on the lawn again."
- **The offer path:** it adds one new technique a night. Still adds nothing new, Warm adds attack and Thundery adds pigeonhole. Warm is the slowest board of the session (4:49 in model A) because attack first appears there.
- **"Play this one":** this takes a newcomer from the T2 tutorials straight to attack and pigeonhole together on an 8×8. Model B needed 7:09 and two hints there: "Look at beds A and E.", then "Beds A and E fit only in columns 1 and 2, so dot the rest of those columns." The hint ladder carried it.
- **Days with no offer:** the offer shows only on T4 nights (index.html:4617). So on Wednesday, Thursday and Sunday (T3 nights), a newcomer meets attack with no warm-up (fix 6).
- **Errors:** neither run had a page error.

## Top fixes (by player impact)

1. **[3 · 45, 50, 24, C19] A toast hides the words the player needs: the hint that the "Stuck?" offer invites, and the first clash sentence.**
   - **Evidence, the offer:** Friday at 390×592, after the 90 s offer. Hint outlines bed E, but the caption keeps "Stuck? Hint shows where to look." for up to 6 s. "Look at bed E." sits in the hidden status (tight-check.mjs on the shipped page: afterHint shows the toast up and the status hidden; playtester-toast-over-hint-390x592.png, left panel).
   - **Evidence, the gather:** it caught the same collision on tutorial 1. In critic-owner-step-greyscale.png, row 2 is outlined while the caption says "Stuck?". gather.log rows 24 and 45 also read "Stuck? Hint shows where to look. | Look at row 2."
   - **Evidence, the loupe tip:** the first touch on an 8×8 at 390 or narrower shows the loupe tip for 4 s. A clash in that time stays hidden behind it ("Two lanterns share row 1. Move one of them.", tight-check tip.afterClash). Hint rungs 1–3 pressed in that window show 0 lines (misc.out ladder360x592-day4). A full but wrong board showed the tip instead of its clash sentence (pt-fullwrong-rules-390.png in the scratch folder).
   - **Cause:** core `toast()` hides the status for `ms`, and `setStatus()` writes into the hidden status (index.html:2693, 2727–2728).
   - **Fix:** replace index.html:4276 with:
     ```js
     const say = (t) => { shell.setStatus(t); const s = shell.els.status, c = s.nextElementSibling; if (t && !c.hidden) c.hidden = !(s.hidden = false); }; // CORE-WORKAROUND: new words end a toast
     ```
     - A plain move writes an empty line, which leaves the toast up. A clash, a hint, Restart or the win line ends it.
     - The "Stuck?" toast still shows over an older clash line, as the comment at index.html:4473 intends.
     - Add to BUILD-NOTES "Core issues": a toast should give way to a newer status line.
   - **Bytes:** +153 B, paid from the comment cuts under "Bytes" below.
   - **Verify:** run `LB_PAGE=/tmp/claude-0/s/745098434361/scratchpad/critic-lantern-beds-r3-playtester/patched2/index.html node tight-check.mjs` in the scratch folder. After Hint, the toast is gone and "Look at bed E." shows. After the tip and a clash, the clash sentence shows. Both pass on my scratch copy, with 0 errors and 0 warnings.

2. **[3 · 47, 51, brief §3.9] On short phones, every board opened after a card opens scrolled down. The garden's name and the title are off the top, and a week-strip jump also hides the top row.**
   - **Evidence:** the real viewer at 390×640, signed-out (551 frame), from emu-cold.json:
     - "Next garden" opens tutorials 2–5 at scrollY 164–165. The kicker ("Lone bed · 2 of 5") sits at −118 px and the title at −100 px.
     - Tonight's garden, opened from tutorial 5, opens the same way.
     - A week-strip tap to Wednesday opens at scrollY 260. The board's top is at −79 px, so row 1 is off the screen.
     - Screenshot: playtester-new-board-opens-scrolled-390.png, left and middle panels.
   - **Cause:** for the card, core's `shell.win` scrolls the stage into view (index.html:2896). `open()` never scrolls back.
   - **Fix:** replace index.html:4784 with:
     ```js
     function go(k, then) { Promise.resolve(open(k, null, then)).then(() => { if (!app.querySelector('.lb-offer')) scrollTo({ top: 0, behavior: 'instant' }); save(); shell.announce(meta.kicker); }); }
     ```
     - When the Friday offer shows, the page keeps its current position, which already shows the offer at 388–496 px.
     - The week strip (index.html:4638), "Try a still night" (index.html:4620) and the card buttons all go through `go()`, so they all get the fix.
   - **Bytes:** +80 B, from the comment cuts.
   - **Verify:**
     - In patched.out (the chain at 360×551 and 390×551), tutorials 2–5 open at scrollY 0. The kicker is at 42–56 px (360) or 46–60 px (390), and the board at 152–480 px or 181–539 px (playtester-new-board-opens-scrolled-390.png, right panel).
     - The offer case is unchanged.
     - In the emulator, re-run steps-cold.js: the `wed` row needs a grid top of 0 px or more.

3. **[3 · 47, brief §3.9, round-2 nit] On phones, tutorial cards 1–4 hide the way to tonight's garden.**
   - **Evidence:**
     - The brief's tutorial card has two buttons: [Tonight's garden] [Next garden].
     - The page instead puts "Tonight's garden" as a text link under the stats, inside the card's scroll box. On tutorials 1–4 it is out of sight at the 551 and 592 frames (emu-cold.json link false four times; cards2.out).
     - The action row also cuts through the stat labels (emu-cold-card-t1.png in the scratch folder; the left panel of playtester-tutorial-card-551.png shows the same cut on tutorial 5).
     - A newcomer who wants the real night after one tutorial sees no way there except the week strip below the board.
   - **Fix:** replace index.html:4576 with:
     ```js
         if (meta.kind === 't' && next.label !== U.tonight) { const x = d.querySelector('[data-pz-action=close]'); x.textContent = U.tonight; x.addEventListener('click', () => go(tonight())); }
     ```
     - Close becomes "Tonight's garden". Escape still just closes the card.
     - Copy stays, because ★4 needs tutorial 1 to be shareable.
     - Tutorial 5 already has "Tonight's garden" as its primary button, so it does not change.
   - **Bytes:** +59 B net (the link line goes), from the comment cuts.
   - **Verify:** in patched.out (the chain):
     - At 390×551 the buttons are "Tonight's garden", Copy and "Next garden", in one row.
     - At 360×551 they take two rows, and the title and the line still show (playtester-tutorial-card-551.png, right panel).
     - Nothing overflows sideways.
     - The tap from tutorial 1 opens Friday with the offer, 0 moves and 0 errors (patched.out tonightFromTut1).

4. **[5 · 47, C18, brief §3.11] On the first frame, the one dark bed has the same colour as a lit bed, so "one bed dark" does not read at a glance.**
   - **Evidence:**
     - The bed tints are a=2, b=0, c=3, d=2 and e=1 (uniq.mjs; `bedColouring`, index.html:3660).
     - The open bed is the green L, bed A (6 squares). It has the same tint and pattern as the island bed D, which holds a lit given.
     - So every colour on the poster has a lantern. The empty bed shows only if the player follows the gravel paths (playtester-first-frame-tints-390.png, left panel).
     - The idle demo makes it clear at 4.6 s (middle panel), but the 1200×630 poster and the first 4 seconds have no demo.
   - **Fix (0 B):**
     - Set CONFIG.puzzles[0].givens (index.html:465) to `"....*/.*.../...*./*..../....."`. The open square becomes row 5, column 3, in the rose bed E (4 squares), the only bed with tint 1.
     - To keep the provenance true, change the rule in tools/make-first-light.js:34–35.
       - From: "the first lantern off the edge".
       - To: "the lantern of the smallest bed whose tint no other bed shares (`Engine.bedColouring(n, regions, { corners: true })`, as the page draws it; reading order on ties)".
     - Re-run the tool and paste the line it prints.
     - Update the golden in test/run.js.
     - Reshoot page/index.png and the poster.
   - **Verify:**
     - uniq.mjs gives 1 solution, graded two-sided. The solution columns are 4,1,3,0,2, and `__qa.answer()` is [[4,2]].
     - The new first frame shows one rose bed with no light (playtester-first-frame-tints-390.png, right panel).
     - The idle demo leaves only that square dark (ff-patched-demo-390x844.png in the scratch folder).
     - One tap solves it.

5. **[6 · 42, C29, owner Reveal ruling] Apply the ruling: after Show the answer, the player's own right lanterns and the givens keep their look, and only the lanterns that were shown are hollow.**
   - **Evidence:** see "The owner's Reveal ruling" above (playtester-reveal-ruling-390x592.png).
   - **Fix:**
     - index.html:4244 becomes `let lens = null, mine = null; // the loupe's refresh; the player's lanterns after Show the answer`.
     - index.html:4331: replace `(v.revealed ? ' is-rev' : '')` with `(v.revealed && !v.given && !(mine && mine.has(r * n + c)) ? ' is-rev' : '')`.
     - After index.html:4521, add `const own = () => { const m = hist.log().slice(0, -1).reduce(run, puz.start).m; mine = new Set(); for (let i = 0; i < n * n; i++) if (m[i] === '*') mine.add(i); };`.
     - index.html:4523 becomes `  done = true; own();`.
     - In `open()`, after index.html:4753, add `  mine = null; if (done && S().revealed) own();`. With this, a reload after Reveal draws the same board.
   - **Bytes:** +323 B, from the comment cuts. If the cuts fall short, this is the fix to defer, because it is not a gate row.
   - **Verify:**
     - In patched.out (reveal), after two right lanterns: "1:kept 15:kept", and the other six are hollow.
     - The card overlap is 0 and its primary is "Practice garden". There are 0 halos and 0 moths.
     - Reload: the same two lanterns are still kept.
     - On a tutorial, the givens keep their ring.

6. **[6 · 47, 49] The tutorials never show attack ("a lantern here would leave that bed no free square"), yet 3 of 7 nights need it and get no offer.**
   - **Evidence:**
     - trace.out: tutorials 3–5 are all T2 (single and confine).
     - Wednesday, Thursday and Sunday are T3 nights (22–25 steps, mostly attack). Friday and Saturday are T4.
     - The offer shows only on T4 nights (index.html:4617).
     - In the cold run, Warm (T3) was the slowest board (4:49).
   - **Fix (about 0 B; the owner's call, because it touches a proven tutorial):**
     - Replace tutorial 5, "First garden" (index.html:469), with a 6×6 whose trace is T3 with exactly one attack step.
     - Find it with the same search that made the tutorials, filtered for "max tier 3, one attack step, two-sided".
     - Keep its name and its notebook line, and record the seed for provenance.
   - **Verify:**
     - trace.mjs shows t5 with single, confine and one attack step.
     - `lintProgression` still allows at most one new concept per level.
     - The hint's "why" for that step reads as an attack sentence.

**Bytes.** Fixes 1–5 add about 615 B. The game part is 136.4 KiB now, which leaves about 0.6 KiB to the 137 KiB target and 1.6 KiB to the hard limit of 138 KiB. Take about 214 B from three comments, keeping what each one says:
- index.html:4228–4229 becomes `// Night garden in both modes: the board, example and Lantern swatch wear core's dark tokens; high contrast stays light.` (−111 B)
- index.html:4455 becomes `// help offers (bar 50): 90 s still, 3 clashes in 60 s or 6 undos in 30 s; 1 per 2 min, 3 a board` (−26 B)
- index.html:4582–4583 becomes `// -- the light (JUDGE §3.8): halos in reading order, moths from the nearest edge, two more to the band` (−77 B)

The net is about +400 B. That puts the game part at about 136.8 KiB and the page at about 296.7 KiB, within both the target and the cap.

**Blind-test levers, from the player's side.**
- **The moth tally as the headline:** dailies already title the card "Morning: 41 moths, 14 kinds", and the time sits in the stats row. Leading the share line with the tally costs 0 B and is neutral for play.
- **No Lantern/Dot switch:** tap, a 700 ms hold and a drag already set lanterns and dots without the switch (touch.mjs). But the switch is the Mark mode that ★28 asks for, and it is the only one-finger route for tap-only and switch users. Remove it only together with a Settings row such as "Tap sets dots". I would not do that in the final round.
- **The Mon–Sun strip:** keep it. It is the archive and the reason to come back (row 51). Its only problem is fix 2.

## What a player feels (PLAYTESTER)

The first ten seconds work. I see a small night garden with one bed unlit, the demo's light points at the square, and one tap brings the moths at 11 s. The tutorials teach by doing while Gran's story grows a line a card up to "Tonight the trap goes out on the lawn again." My first real night ends on "Morning: 41 moths, 14 kinds". That is the moment of delight, and it makes me want tomorrow's weather. What spoils it is small and fixable:
- On a phone, each new garden opens scrolled past its name.
- The help I asked for waits behind the note that offered it.
- After tutorial 1, I cannot see the way to tonight's garden.
- Show the answer is quiet and kind, but it takes my own lanterns along with the rest.

There is no streak to guard and nothing to lose, and the week strip and Gran's book are reason enough to come back.

## Quality bar (PLAYTESTER rows)

| # | ★ | Lens | Status | Evidence |
|---|---|---|---|---|
| 4 | ★ | P | PASS | gather win run, owner and signed-out, to the card and Copy, 0 errors; my cold runs solved 5 tutorials and 1–3 nights, 0 page errors |
| 21 | | P | PASS | the win comes from `E.isSolved(s)`, a rule check (index.html:4451); restore re-checks it (index.html:4753) |
| 22 | | P | PASS | reload mid-puzzle: same moves and board; after the solve: lit board, 8 moths at rest, 0 animations; next day: Friday marked done (reload.mjs) |
| 24 | | P | PASS | selfTest: a rung-4 follower solves Relaxed and Tricky, and a wrong mark routes to Check; rungs ≤78 chars, 0 px board movement (fix 1: a toast hides the words) |
| 26 | ★ | P | PASS | gather keyboard: role gridcell, 1 tab stop, "empty, bed A, row 2, column 2" |
| 28 | ★ | P | PASS | Lantern/Dot switch (Mark mode); a 700 ms hold sets a dot at 486 ms; right-click; Shift+Enter; a drag paints dots (touch.mjs) |
| 34 | | P | PASS | timer hidden by default (CONFIG rules.timer "hidden", index.html:405); a "timer" row in Settings; no countdown or streak |
| 38 | ★ | P | PASS | CDP touch drag across 4 squares at 360: 4 dots, 1 move, one Undo clears all 4, the loupe follows (touch.mjs) |
| 40 | | P | PASS | gather burst: 20 taps → 20 moves (993 ms) |
| 41 | ★ | P | PASS | a tap marks on lift with no loupe; a 300 ms hold shows the loupe at 188 ms and sets on lift; press shown on pointerdown (core `.is-down`) |
| 42 | | P | PASS | card at 800 ms (`F.solve(compose, { cardAt: 800 })`, index.html:4550); Reveal: 0 halos, 0 moths, a quiet "Every lantern shown" card |
| 43 | ★ | P | PASS | gather: 22 undos back to 0, redo true; Restart then one Undo brings back 3 moves (misc.out); a 4-square drag is one step |
| 44 | | P | PASS | the game has no audio, so there is nothing to mute; haptics off by default (core PREFS), with a Haptics row where vibrate exists |
| 45 | | P | PASS | rule highlighting on (index.html:404); "Check my marks" is opt-in (index.html:4685); a full wrong board names its clash in a sentence (lanes.mjs; a toast can delay it: fix 1) |
| 47 | ★ | P | PASS | tutorial 1 solved at 11–16 s; tutorials T1, T1, T2, T2, T2, ≤1 new concept each; the offer path adds one technique a night (trace.out, cold runs) |
| 48 | | P | PASS | selfTest: the rule text is 48 words and its example is proved (gather row 48) |
| 49 | | P | PASS | lanes Still T1–2, Warm T3, Thundery T4, New moon T5 (index.html:394–399); all four open and play from Practice gardens (lanes.mjs) |
| 50 | | P | PASS | offers at 90 s, 3 clashes in 60 s or 6 undos in 30 s; 1 per 2 min, 3 a board (index.html:4456–4474); "offers" in Settings; 90 s offer with Hint in view (toast.mjs) |
| 51 | | P | PASS | reload lands on the saved board; after the solve, "Every bed is lit. Tomorrow: Thundery night." shows (reload.mjs; playtester-reload-solved-390x844.png in the scratch folder) |
| 66 | ★ | P | PASS | gather: after Copy, url false; the share builder (index.html:4566–4567) gives title · kicker, curve and time, hints · tally · @puzzle, no grid |

## Premium craft (PLAYTESTER rows)

| # | Level | Status | Evidence |
|---|---|---|---|
| C02 | must | PASS | ready in 318–565 ms (gather emu matrix); a tap during the idle demo cancels it and marks (cold model A tapped with 20 demo squares lit) |
| C03 | must | PASS | the first frame has about 20 words above the fold; the goal line "One lantern to every row, column and bed." is 41 characters |
| C11 | must | PASS | core `.is-down` on pointerdown; the game sets no transform on cells; a tap shows the press before the lift (touch.mjs) |
| C13 | must | PASS | halos step 30 ms in reading order; moths are staggered by min(30, 240/(N−1)) ms (index.html:4584–4602) |
| C14 | must | PASS | the stats count up in core; tabular figures; the time is hidden by default |
| C15 | must | PASS | the card comes at 800 ms (index.html:4550); focus lands on the primary ("Next garden", gather row 42) |
| C16 | must | PASS | 0 px card overlap after the solve and Reveal from 360×551 to 390×796, and on all 5 tutorial cards in the 551 frame; the last moth lands at about 730 ms by code |
| C17 | must | PASS | Undo is unlimited and labelled; Restart is one step with a status line, and one Undo brings everything back (misc.out); Undo stays on screen |
| C18 | must | PASS | tutorial 1 is one tap (11–16 s); the demo starts at 4.6 s, holds to 6.9 s, runs again at 18.9–21.1 s, then stops (demo.mjs) |
| C19 | stretch | PASS | rung 1 names a bed ("Look at bed E."), then the reason, the squares, the move; rungs can be skipped; a toast can delay the words (fix 1) |
| C29 | must | PASS | no streaks, energy or countdowns; the offer has two equal buttons ("Try a still night", "Play this one"); the Reveal question informs |
| C31 | stretch | PASS | the result line is spoiler-free; a board code decodes to the same garden (gather row 65 selfTest) |

## Nits

- **Undo after Restart:** the caption says only "Undo", from core's label. "Every mark is back." would close the loop. It needs the existing 60 ms CORE-WORKAROUND pattern (index.html:4472) and costs about 120 B.
- **Focus ring on a fresh board:** after a card, the board's current square shows a focus ring under mouse input (left panel of playtester-new-board-opens-scrolled-390.png). This is core-side; confirm it on a phone.
- **Check my marks:** its count goes through `shell.announce` (index.html:4500), so a toast can hide it too. With fix 1 in place, also write it through `say`.
- **Tutorial card stat labels:** at 551 the action row cuts through them (emu-cold-card-t1.png). This is the art director's call: a fade, or hide the stats below 600 px.
- **Card after a hinted Friday:** at 390×844 the card's content is 395 px in a 330 px box, so the stats scroll (cold-B run). That is acceptable.
- **Error checking:** there is no switch for it in Settings, only in CONFIG. That is fine, because "Check my marks" is in Contents.
- **Week strip:** its icons have no legend. This was accepted in round 2.

LENS VERDICT: GO
