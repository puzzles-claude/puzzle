# Critic report: Lantern Beds (New) — NO-GO (PLAYTESTER lens only; verdict is partial)

**Page:** /home/user/puzzle/games/lantern-beds/page/index.html · **Evidence:** /home/user/puzzle/games/lantern-beds/page/review/round-2/evidence/evidence.json, plus my own emulator runs on ports 6141/6142 · **Lenses:** PLAYTESTER (§3.1) · **Date:** 2026-12-11
**Scores (this lens's rows only):** ★ 8/8 · non-★ 11/12 (92%) · craft musts 9/10, stretch 1/2 · story: not this lens
**Verdict:** NO-GO (partial). One gate row fails: C16, under owner ruling 4 ("the result card never covers the board, at any size"). After Show the answer, the card covers the board by 7 px at 390×640 signed-out. Fix 4 closes it with about six lines. Fixes 1–3 are not gate rows, but they hurt more players.
**Core-side (not counted):** Copy's "Copied" state is invisible. Core writes it into a hidden label (`.pz-lbl{display:none}`, index.html:2503; `copy()`, index.html:2894) and into the live region. Fix 7 is a page workaround. List it under "Core issues" for 0.2.1.
**Owed before public release:** none for these rows. Recommended: one real-phone pass (SE class, about 375×667) of the loupe, hold and drag, because my touch input was synthesised through CDP.

How I tested. Steps files and outputs are in /tmp/claude-0/s/745098434361/scratchpad/critic-lantern-beds-r2-playtester/. The emulator date was Friday 2026-12-11.
- `steps-flow.js` (signed-out, 390×640): fresh device, idle demo, a clash, tutorial 1 solve, the Friday offer, "Try a still night", "Try a warm night", tonight's garden, a 16-press hint ladder, reload mid-puzzle, the solve, Copy, Gran's list, reload after the solve.
- `steps-idle.js`: 95 s on an untouched board.
- `steps-hints.js`: hint ladders run to the end on a Thundery and a Warm garden. Every rung text is measured in the real caption at 360, 375, 390 and 412.
- `node/hint-texts.mjs`: every hint the engine gives this week plus 30 practice gardens.
- `steps-misc.js`: three clashes, Restart and Undo, the Settings rows, Reveal, and candidate hint lines.
- `steps-touch.js`: CDP touch at 360 (tap, 300 ms hold, 700 ms hold, drag).
- `steps-sizes.js`: the card at 9 frames, owner and signed-out.
- `steps-desk.js`: 1240 and 1180.
- `steps-reveal.js`: Reveal at 4 frames, owner and signed-out.
- `steps-tools.js`: the tool row at 320–412.
- `steps-skip.js`: tap-skip timing.
- `steps-fixcheck*.js` and `steps-tools-fixed.js`: the proposed CSS and DOM fixes tried live. The page file was not changed.

## Previous fixes (round 1, PLAYTESTER)

| # | Round-1 fix | Status | Evidence now |
|---|---|---|---|
| 1 | ★47: Friday tutorials lead to an untaught 8×8 | HELD | Offer → Night 2 (Still) card primary "Try a warm night" → Night 3 (Warm) card primary "Tonight's garden" → Night 5 (steps-flow 16–22; playtester-still-card-390x640.png). Each step adds one technique. Nit: the chain is kept only in memory (index.html:4210), so a reload on Night 2 loses it |
| 2 | Card covers the board on short frames | PARTLY | Win card: 0 px at 9 frames × owner and signed-out (steps-sizes). **Not held on Reveal:** 7 px at 390×640 signed-out (fix 4). **Regression:** the capped card hides note b and the stats on short frames (fix 6) |
| 3 | Undo, switch, Hint and caption below the fold | HELD | After the first move: tools 493–543 in a 551 frame (390×640 signed-out); 543 ≤ 551 at 360×640 (touch run); after a reload mid-puzzle, tools 453–503 of 555. Board top stays ≥ 4 |
| 4 | Loupe and hold collide | HELD | New tip: "press one to see it up close. Lift to mark it; hold on for the other mark." 300 ms hold: loupe at +153 ms, lantern on lift. 700 ms hold: dot at +456 ms, and the loupe clone shows the dot (`loupeCell m-d`) |
| 5 | A clash is spoken as "wrong" | HELD | "lantern, bed C, flagged, row 4, column 1". The given reads "…given, flagged…" (steps-flow clash) |
| 6 | Desktop offer retired unseen | PARTLY | A board tap no longer retires it (`seen` null after the tap, steps-desk). It still sits below the fold at 1240×800: box at 721–829 in a 752 frame (fix 5) |
| 7 | Idle demo holds its lesson ~50 ms | HELD | Lit squares from 5078 to 7361 ms (2.3 s), second pass at 19333 ms. Two passes only (steps-flow demo) |
| 8 | Dashed cursor square on untouched boards | HELD | The untouched 8×8 after mouse play shows no cursor square (playtester-idle-95s-390x640.png) |
| 9 | No Restart | HELD | Contents → Restart: 10 moves → empty board; one Undo brings back 10 moves, 1 lantern and 14 dots (steps-misc). It is silent (fix 8) |
| 10 | No help offers, no purist switch | PARTLY | 3 clashes in 60 s → "…Move one of them. Stuck? Hint shows where to look." on screen. Settings row "Offer a hint when I'm stuck" works. **Broken case:** on an untouched board the 90 s offer is written into a hidden caption (fix 1) |
| 11 | Rung 2 never defines "free" | NOT HELD (regression) | Now defined, but 110–117 characters. Core clamps the caption to two lines, so the reason is cut at every phone width (fix 2) |
| 12 | Coming back | HELD | Reload after the solve: lit board, "Every bed is lit. Tomorrow: Thundery night." on screen (playtester-reload-solved-390.png). Same-day past nights reopen by code (index.html:4737), not re-run |

Round-1 nits:
- Done:
  - the helped line (card lines a, b and "…with a little help…");
  - focus after an offer button goes to the board;
  - the strip marks the open night (`is-on` follows Tue, then Wed, then Fri);
  - `notQuite` when checking is off (index.html:4413).
- Still open: the tutorial card's "Tonight's garden" link sits inside the in-card scroll at 390×640.

### Declined items, judged for this lens

| Item | Judgement |
|---|---|
| 181 ms task at 4× CPU when opening Friday | **Accept.** It happens on navigation, not on a move. Every mark still lands about 2 ms after the lift (touch run: pointerup at 4911 ms, mark at 4913 ms). Compliance owns row 60 |
| Side card covers Mon–Thu at 1180–1240 | **Accept.** The card is modal, so nothing reachable is lost. At 1240 Mon–Thu are under it; at 1180 the whole strip is below the fold (steps-desk). Close gives the strip back |
| `--lb-globe:#fff` hard-coded | **Accept for play.** No playtester effect: the glyph is legible on dark plates (page/shots/tutorial-card-390-dark.png). It is the art director's call |

### Regressions from the fixes

1. **Hint copy:** fix 11's longer sentences overflow core's two-line caption (index.html:2502). See fix 2.
2. **The capped card:** fix 2 traded overlap for content. On short frames the night's payoff line, the stats and the Gran's list link are inside a 183–226 px scroll box (fix 6). The Reveal path never got the cap (fix 4).
3. **Help offers:** the main trigger of fix 10 (90 s quiet) cannot be seen on a board with no moves (fix 1).
4. **Not a regression, newly found:** at 360 the Lantern/Dot switch runs under Hint (fix 3).

## Top fixes (by player impact)

1. **[3 · 50, brief §3.11, FIX-BRIEF 6] On an untouched board, help cannot be seen: no Hint button, and the 90 s offer goes into a hidden caption.**
   - Evidence (steps-idle.js, signed-out, 390×640, Friday):
     - Path: tutorial 1 → Tonight's garden → "Stay with tonight" → 95 s with no input.
     - The status text is "Stuck? Hint shows where to look.", but `.pz-cap` is `hidden/0` and the tools are `hidden/0`.
     - playtester-idle-95s-390x640.png shows only the board.
     - Keyboard H then writes "Look at bed E." into the same hidden caption.
     - Cause: `.lb-quiet` hides the caption and the tools until the first move (index.html:139). `nudge()` (index.html:4434–4437) and `giveHint()` (index.html:4439–4455) never lift it.
     - Who this hits: the Friday newcomer who chose "Stay with tonight" and faces an 8×8 with no idea where to start.
   - Fix:
     - After `lift()` (index.html:4396), add:
       ```js
       function unquiet() { if (app.classList.contains('lb-quiet')) { app.classList.remove('lb-quiet'); setTimeout(lift, 250); } }
       ```
     - index.html:4400: replace the line with `if (hist.moves) unquiet();`.
     - index.html:4436: inside `if (!done) {`, call `unquiet();` first.
     - index.html:4440: after `if (done) return '';`, add `unquiet();`.
     - This also works with the story editor's fix 2, which shows the offer as a toast in the same caption.
   - Verify: rerun steps-idle.js.
     - After 95 s, `.pz-cap` is visible and "Stuck? Hint shows where to look." is on screen.
     - The Hint button's bottom is ≤ innerHeight, and the board top is ≥ 4.
     - H on a fresh board shows "Look at bed …" on screen.

2. **[3 · C19, 24, brief §3.7] On every phone width, the hint's reason is cut mid-sentence.**
   - Evidence:
     - steps-hints.js, measured in the real caption:
       - Every `single` line (110–117 characters) needs 3 lines at 360, 375, 390 and 412 and is cut to 2.
       - `confineBed` (95–101) and `attackTouch` (95–98) are cut at 360 and 375.
     - The engine sweep (node/hint-texts.mjs: this week plus 30 practice gardens) puts these over 84 characters:
       - `single`: 259 of 259;
       - `attack` and `attackTouch`: 180 of 180;
       - `pigeonhole`: 22 of 22, up to 138 characters.
     - playtester-hint-cut-390x640.png ends "…at row 2, column 8, so its…". playtester-hint-cut-360x640.png ends "…at row 2,…", so the square's column is lost.
     - These are exactly the techniques the Friday newcomer was never taught. Ruling 5 says the hints must name them plainly.
     - My round-1 wording plus "and every dot" caused this.
   - Fix: apply the story editor's fix 1 block (round-2/story-editor.md) verbatim over the `hint` block at index.html:269–281, and lower the test limit from 140 to 88. In my caption measurements, two lines hold up to 86 filled characters at 360 (313 px). Its changed lines, which replace index.html:272–280:

     ```
     single: "{Unit}: only {spot} is free of light and dots. Its lantern goes there.",
     singleCorner: "{Unit}: with corners lit too, only {spot} is free. Its lantern goes there.",
     confine: "{Unit} can only take its lantern in {target}. Dot the rest of {target}.",
     confineBed: "{Unit} can only take its lantern in {target}. Dot the rest of {target}.",
     attack: "A lantern at {cell} would leave {unit} no free square. Dot it.",
     attackTouch: "A lantern at {cell} would touch every free square of {unit}. Dot it.",
     pigeonhole: "{Units} fit only in {targets}, so dot the rest of those {kind}.",
     pigeonholeShort: "{Units} fit only in {targets}, so dot the rest of those {kind}.",
     trial: "A lantern at {cell} forces moves that leave {unit} no free square. Dot it.",
     ```
   - Verify: rerun steps-hints.js. Every row shows `cut:false` at 360, 375, 390 and 412, and each caption ends in a full stop.

3. **[3 · 37, 28, brief risk 7] At 360 the Dot option runs 12 px under the Hint button, so a tap on the end of "Dot" spends a hint.**
   - Evidence (steps-tools.js, owner and signed-out, 360×640, container 345):
     - The switch is squeezed to 154 px for 171 px of content. The Dot label spans 228–294 and Hint spans 282–329.
     - `elementFromPoint` at the Dot label's right edge returns Hint, and rung 1 counts as help.
     - At 375×667 the overlap is 1 px. playtester-tools-360x640.png shows "Do" and then the Hint button.
   - Fix: after index.html:147, add
     ```css
     @container pz (max-width:379px){.pz-tools{gap:4px}.lb-seg label{padding:0 6px;gap:4px}}
     ```
     Tried live (steps-tools-fixed.js): 0 px overlap at 360, 375, 390 and 412, still one row, and `tapDotRight` hits Dot. At 320 the row wraps to two lines, as it does now.
   - Verify: rerun steps-tools.js. `dotUnderHint` is 0 and `tapDotRight` is "label:Dot" at 360, 375 and 390, with one tool row at 340 px and wider.

4. **[3 · C16, owner ruling 4, brief §3.9 — closes the gate] After Show the answer, the card covers the board's bottom row.**
   - Evidence (steps-reveal.js, Thundery practice):
     - At 390×640 signed-out, the board bottom is at 347 and the card top at 340: a 7 px overlap with a 211 px card.
     - The other 7 frame and viewer combinations are at 0 px.
     - playtester-reveal-390x640.png: the row-8 plates touch the card edge, and the board frame is hidden.
     - Cause: the room cap runs only in `win()` (index.html:4524–4527), never in `shown()` (index.html:4484–4488).
   - Fix: move the cap into a helper and call it from both paths.
     ```js
     const fitCard = () => { // CORE-WORKAROUND: core's sheet height ignores the board; take only the room under it
       const d = D.querySelector('.pz-dlg[data-pz-dialog=win]');
       if (!d || innerWidth >= 1180) return d;
       const room = Math.floor(innerHeight - grid.el.getBoundingClientRect().height - 24);
       if (room >= 150) d.style.maxHeight = 'min(46svh, 330px, ' + room + 'px)';
       return d;
     };
     ```
     - In `shown()`, call `fitCard();` right after `shell.win({...})`.
     - In `win()`, replace index.html:4524–4527 with `fitCard();`.
     - Applied live, this cap gave 0 px (card 184 px) at 390×640 signed-out.
   - Verify: rerun steps-reveal.js. `overlap` is 0 at all 8 combinations.

5. **[5 · brief §3.11 step 4] On desktop, the Friday offer is still below the fold, so a desktop newcomer plays the 8×8 without seeing it.**
   - Evidence: steps-desk.js at 1240×800, owner, frame 752. The offer box spans 721–829: 31 px are visible and both buttons are off-screen (playtester-offer-1240.png). After a board tap it is still there and unseen (the round-1 fix held), but nobody scrolls to it.
   - Fix: at ≥1180, mount the offer at the top of the left column `.pz-l` (index.html:2625). Until the first move, the How-to-play card in that column is hidden by `.lb-quiet`, but the offer would not be.
     - In `offer()` (index.html:4567–4574):
       - replace `shell.els.lede.replaceChildren();` with `for (const b of app.querySelectorAll('.lb-offer')) b.remove();`;
       - replace `shell.els.lede.append(box);` with `(innerWidth >= 1180 ? shell.els.side.parentElement : shell.els.lede).prepend(box);`.
     - In `retire()` (index.html:4564–4566), use `const b = app.querySelector('.lb-offer'); if (!snap.offer && b) { snap.offer = 1; b.remove(); save(); }`.
     - In `onChange` (index.html:4401), use `app.querySelector('.lb-offer[data-seen]')`.
     - Add the CSS `.pz-l .lb-offer{margin:0 0 16px}.pz-l .lb-offer div{flex-direction:column}`.
   - Verify (not run): at 1240×800 and 1180×800, before any tap, the offer is fully on screen, both buttons work, and the board does not move. Phones are unchanged.

6. **[6 · C15, brief §3.9; regression of round-1 fix 2] On short phones the card hides the night's payoff line and the stats.**
   - Evidence (steps-sizes.js):
     - Note b cannot be seen without scrolling inside the card at 360×640 signed-out and at 390×640 owner and signed-out.
     - The stats are hidden at 360×640, 375×667 and 390×640 for both viewers, and so is the Gran's list link.
     - At 390×844 and taller, the whole card shows.
     - playtester-card-390x640-anon.png shows the kicker, "Morning: 41 moths, 14 kinds", note a and the buttons. "Forty-one moths. I stop counting Rustics." is below them.
   - Fix (tried live in steps-fixcheck.js): put notes a and b in one paragraph with b in ink, and drop the card kicker only when the capped card still overflows.
     - index.html:4508 becomes:
       ```js
       const p = el('p', 'pz-line lb-a', nt.a + ' ');
       p.append(el('span', 'lb-n', nt.b, { id: 'lb-b' }));
       body.append(p);
       ```
     - Add the CSS `.lb-n{color:var(--pz-ink)}`.
     - In `fitCard()` (fix 4), after setting maxHeight, add `if (d.scrollHeight > d.clientHeight) { const k = d.querySelector('.pz-kick'); if (k) k.style.display = 'none'; }`. The band and the share line still carry the kicker.
     - Result: the paragraph ends 15 px above the buttons at 390×640 and 46 px above them at 360×640, signed-out (playtester-proposed-card-360x640.png).
     - The order of a and b stays as the story editor set it.
   - Verify: rerun steps-sizes.js. `noteB` is true at all 9 frames for owner and signed-out.

7. **[6 · 41, 66] Copy shows nothing on screen, at any size.**
   - Evidence:
     - steps-sizes.js `afterCopy`: the share text is never on screen (core `.pz-share{display:none}`, index.html:2516).
     - "Copied" goes only to the button's hidden label and to the screen reader. At 1240 the hidden label's `display` is `none` (steps-desk `copy1240`).
     - playtester-after-copy-1240.png: the icon is unchanged.
   - Fix: after index.html:209, add
     ```css
     .pz-dlg [data-pz-action=copy][data-pz-text] svg{display:none}
     .pz-dlg [data-pz-action=copy][data-pz-text]::after{content:"";width:7px;height:13px;margin-top:-4px;border:solid currentColor;border-width:0 2.5px 2.5px 0;rotate:40deg}
     ```
     This shows a tick for the 2 s that core keeps `data-pz-text` on the button (index.html:2894–2896). Tried live: the tick sits in the same 44 px button with no wrap at 360 (playtester-proposed-card-360x640.png). Showing the word "Copied" instead widened the button, and at 360 the row wrapped over the notes, so use the tick.
   - Verify: Copy at 360×640 and 1240×800 shows a tick for about 2 s, and the buttons stay on one row.

8. **[6 · C17] Restart clears the board without a word.**
   - Evidence: steps-misc `restart`. After Restart from Contents:
     - the board is empty;
     - the status is "", and there is no toast;
     - the Undo button's label is just "Undo".
     One Undo restores everything.
   - Fix:
     - In `onChange`, after the `say(...)` line (index.html:4405), add `if (why === 'restart') say(U.restarted);`.
     - Add `restarted: "Board cleared. Undo brings every mark back.",` to `text.ui` after index.html:361.
     - Add `restarted:''` to `Engine.TEXT.ui`, next to `setOffers:''` (index.html:3904).
   - Verify: Restart shows the line, and Undo restores the board and clears it.

**Further nits**
- The offer-to-warm chain (`fromOffer`, `warmed`, index.html:4210) is not saved. After a reload on Night 2, its card offers "Practice garden" instead of "Try a warm night". Keep both values in `snap`.
- "Stay with tonight" wraps to two lines at 360 (playtester-hint-cut-360x640.png). The story editor proposes shorter wording.
- On short frames the tutorial card's "Tonight's garden" link stays inside the card's scroll.
- Week-strip icons have no on-screen legend, and touch gets no tooltip. The lane name appears in the kicker once a night is open, which is enough for play.
- At 1240 the card title breaks as "Morning: 41 / moths, 14 kinds" (playtester-after-copy-1240.png). This is the art director's call.

## What a player feels (PLAYTESTER)

**First open.** A fresh phone opens "First light": three glowing lanterns and one dark bed.
- One tap solves it. The card comes about 800 ms after the last move (in range), or at +315 ms if I tap to skip.
- Taps mark about 2 ms after the lift, and 20 taps make 20 moves.
- The new demo is a real lesson: the givens' light holds for 2.3 s, twice.

**Fairness.** Fairness now holds where round 1 broke: on a Friday, "Try a still night" leads to Night 2, then "Try a warm night" to Night 3, then tonight. Each step adds one technique. Rule clashes are drawn kindly and named, "flagged" for screen readers, and a wrong lantern still looks like a right one.

**The moment of delight.** Halos rise in reading order and moths fly in from the nearest edge. A 41-moth night puts two more in the band, the card reads "Morning: 41 moths, 14 kinds", and Gran's list gains my pencil tick beside her ink. Coming back the next morning, the lit garden says "Tomorrow: Thundery night."

**Where it breaks.** The phone is where it still breaks, and the new help code breaks first:
- A newcomer who stays with tonight's 8×8 and has not moved yet cannot see Hint, and the 90 s "Stuck?" offer appears in a hidden caption.
- Once hints show, their reasons are cut at "…so its…" or even "…at row 2,…".
- At 360 the end of "Dot" spends a hint.
- On short frames the card shows the count but hides Gran's punchline.
- Copy gives no sign that it worked.

## Quality bar (PLAYTESTER rows)

| # | ★ | Lens | Status | Evidence |
|---|---|---|---|---|
| 4 | ★ | P | PASS | gather win run, owner and signed-out, to the card and Copy, 0 errors; my signed-out flow solved tutorial 1 and Nights 2, 3 and 5, and copied |
| 21 | | P | PASS | the win comes from `E.isSolved(s)`, a rule check, not the stored answer (index.html:4412); restore re-checks it (index.html:4703) |
| 22 | | P | PASS | reload mid-puzzle: d:2026-12-11 with 5 moves comes back with 5 moves, the same board and the tools in view (steps-flow reloadMid) |
| 24 | | P | PASS | engine-test: the hint follower solves Relaxed and Tricky; a wrong mark routes to Check (selfTest); the ladder goes bed → reason → squares → move with 0 px board movement. Text is cut on phones (fix 2, C19) |
| 26 | ★ | P | PASS | evidence keyboard: role gridcell, 1 tab stop, "empty, bed A, row 2, column 2"; a clash reads "flagged" |
| 28 | ★ | P | PASS | Lantern/Dot switch; a hold sets a dot at +456 ms; right-click; X; Shift+arrows; drag paints dots (index.html:4311–4316). At 360 Dot runs under Hint (fix 3) |
| 34 | | P | PASS | the timer is hidden by default (evidence timerShown false); "Show timer" in Settings; no countdown or streak |
| 38 | ★ | P | PASS | CDP touch drag across 4 squares makes 4 dots, the loupe follows, and one Undo clears all 4 (steps-touch) |
| 40 | | P | PASS | evidence burst: 20 taps → 20 moves (994 ms) |
| 41 | ★ | P | PASS | mark 2 ms after pointerup (4911 → 4913 ms); press shown on pointerdown (core); a 300 ms hold sets on lift, as the tip says |
| 42 | | P | PASS | card about 800 ms after the last move (steps-skip natural); a tap skip brings it at +315 ms; 0 animations after; Reveal has 0 halos, 0 moths and 0 animations, with hollow plates |
| 43 | ★ | P | PASS | evidence: 22 undos back to 0, redo available; Restart, then one Undo, brings back 10 moves, 1 lantern and 14 dots (steps-misc); one drag is one step |
| 44 | | P | PASS | no audio; haptics off by default (core PREFS, index.html:1233); a "Haptics" row appears where vibrate exists (steps-misc settings) |
| 45 | | P | PASS | clashes are outlined and named ("Two lanterns share column 1. Move one of them.", 2 lines at 360); Check is opt-in in Contents |
| 47 | ★ | P | PASS | tutorial 1 is one tap; tutorials grade T1, T1, T2, T2, T2; the Friday path goes Still → Warm → Thundery, one new technique a step (steps-flow 16–22) |
| 48 | | P | PASS | engine-test: rule text is 48 words and its example is proved |
| 49 | | P | PASS | lanes Still T1–2, Warm T3, Thundery T4, New moon T5 (index.html:383–386); Still night is first in Practice gardens |
| 50 | | P | FAIL | the clash offer works and the Settings toggle exists, but on an untouched board the 90 s offer and Hint are hidden (steps-idle; playtester-idle-95s-390x640.png; fix 1) |
| 51 | | P | PASS | reload after the solve: lit board and "Every bed is lit. Tomorrow: Thundery night." on screen (playtester-reload-solved-390.png) |
| 66 | ★ | P | PASS | "Lantern Beds · Night 5 · Thundery night / ▂▃▃▃▃▅▅▆▇█ 0:13 / 4 hints · 41 moths, 14 kinds · @puzzle": no grid, no URL; Copy is opt-in |

## Premium craft (PLAYTESTER rows)

| # | Level | Status | Evidence |
|---|---|---|---|
| C02 | must | PASS | ready in 297–647 ms (evidence matrix); any input cancels the demo (core capture listeners) |
| C03 | must | PASS | 20 words above the fold on first open; the goal line "One lantern to every row, column and bed." is 41 characters |
| C11 | must | PASS | core `.is-down` on pointerdown; game CSS sets no transform on cells (index.html:89) |
| C13 | must | PASS | halos 30 ms a step in reading order; moths staggered by min(30, 240/(N−1)) ms (index.html:4542–4554) |
| C14 | must | PASS | core count-up on the stats; tabular figures (index.html:61) |
| C15 | must | PASS | 120 ms hold; card at about 800 ms; focus on the primary ("Next garden", "Try a warm night", "Tonight's garden") |
| C16 | must | FAIL | win path: 0 px at 9 frames × 2 viewers, tap skip at +315 ms, 0 animations after. But the Reveal card covers the board by 7 px at 390×640 signed-out (owner ruling 4; fix 4) |
| C17 | must | PASS | unlimited, labelled Undo; Restart is one step that one Undo reverses, and the toolbar Undo stays on screen (silent: fix 8) |
| C18 | must | PASS | tutorial 1 is one tap; the demo starts about 4.5 s after ready, runs twice and holds its lesson 2.3 s |
| C19 | stretch | FAIL | rungs climb region → reason → squares → move, but the reason is cut to 2 lines on every phone width (fix 2) |
| C29 | must | PASS | no streaks, energy or countdowns; the offer has two equal buttons; the Reveal ask informs ("will not count as solved") |
| C31 | stretch | PASS | the result line is spoiler-free; `#play-<code>` rebuilds a garden (engine-test round-trip) |

LENS VERDICT: NO-GO
