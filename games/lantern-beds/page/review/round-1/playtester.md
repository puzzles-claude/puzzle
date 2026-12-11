# Critic report: Lantern Beds (New) — NO-GO (PLAYTESTER lens only; verdict is partial)

**Page:** /home/user/puzzle/games/lantern-beds/page/index.html · **Evidence:** /home/user/puzzle/games/lantern-beds/page/review/round-1/evidence/evidence.json, plus my own emulator runs on ports 6141/6142 · **Lenses:** PLAYTESTER (§3.1) · **Date:** 2026-12-11
**Scores (this lens's rows only):** ★ 7/8 · non-★ 10/11 applicable (91%; 44 N/A) · craft musts 9/10, stretch 2/2 · story: not this lens
**Verdict:** NO-GO (partial) — ★47 fails because a Friday or Saturday newcomer goes straight from the tutorials to a board that needs two techniques nobody taught, and craft must C16 fails because on short phone frames the result card covers the bottom row of the board, including the lantern the player has just set.
**Core-side (not counted):** none in this lens.
**Owed before public release:** none for these rows. Recommended: one real-phone pass (SE-class, about 375×667) of the loupe, hold and drag, because my touch was CDP-synthesised.

How I tested (steps files in /tmp/claude-0/s/745098434361/scratchpad/critic-lantern-beds-r1-playtester/):
- `steps-flow.js`, anon, 390×640: fresh device, then tutorial 1, Tonight's garden, the Friday offer, a still night, back to tonight, a hint ladder, a reload mid-puzzle, a solve, Copy, Gran's list, and a reload after the solve.
- `steps-sizes.js`: card placement at 10 sizes, 360×640 to 1366×768.
- `steps-touch.js`: CDP touch on an 8×8 at 360.
- `steps-desk.js`: 1240/1200 daily card and notes off.
- `steps-reveal.js`: Contents, a wrong lantern then Hint, Check, Reveal.
- `steps-fold.js`: what sits above the fold after the first move.
- `node/grade-week.mjs`: the page's own engine grades the tutorials and this week's nights.

## Top fixes (by player impact)

1. **[2 · ★47] On Friday and Saturday the tutorials lead into a board that needs two untaught techniques.**
   - Evidence:
     - The page engine (`grade-week.mjs`) shows the tutorials top out at T2 (single and confine only: lone-bed 5/0, long-bed 6/2, corner-light 6/1, first-garden 6/2).
     - Fri #5 and Sat #6 are 8×8 with 8 single, 3 confine, **2 attack and 1 pigeonhole**.
     - The offer's easy path (steps-flow steps 17-23) goes Night 2 (T2), then the card's primary "Tonight's garden", then Night 5. That is two new concepts in one level.
   - Fix: chain one Warm night between them.
     - In `nextOf()` (index.html:4258-4261), before the `fromOffer===key` branch:
       ```js
       if(fromOffer===key&&!warmed){const w=[0,1,2,3,4,5,6].map(i=>'d:'+dkey(monday()+i)).find(k=>k!==key&&valid(k)&&!snap.book[k.slice(2)]&&E.daily(R,k.slice(2),rules).lane==='standard');if(w)return{label:U.warmNext,run:()=>{warmed=1;go(fromOffer=w)}}}
       ```
     - Add `warmed=0` to the `let` on index.html:4092.
     - Add `warmNext: "A warm night next",` after `offerToday` (index.html:225), with its line in `Engine.TEXT.ui`.
   - Verify: on a Friday, the Night 2 card's primary reads "A warm night next" and opens Night 3 (T3). Night 3's card primary is "Tonight's garden". Each step adds one technique.

2. **[3 · C16, 42, brief §3.9 and risk 6] On short phone frames the result card covers the bottom row of the board.**
   - What it hides: the lantern the player just set, its moth, and part of the light moment.
   - Evidence: `steps-sizes.js` card-over-board, by frame:

     | Viewport | Frame | Overlap |
     |---|---|---|
     | 390×640, anon | 551 | 49 px |
     | 360×640, anon | 551 | 19 px |
     | 390×640, banner closed | 592 | 27 px |
     | 390×844 and every larger size | — | 0 px |

     - Screenshots: playtester-card-390x640-anon.png (row 4's lantern half under the card), playtester-card-360x640-anon.png, playtester-still-card-390x640.png (the stats figures sit under the button row), and the evidence shot reduced-owner-step-win.png ("Tonight's garden" link clipped behind the buttons).
   - Cause:
     - Core's sheet is `max-height:min(46svh,330px)` (index.html:2424), and its scroll stops at the board's top − 4 (index.html:2774).
     - A 343 px board plus a 253 px card does not fit a 551 px frame.
     - The builder measured "clears 360–1440" without the viewer's header and banner.
   - Fix:
     - In `win()`, just before `shell.win({` (index.html:4279), add: `app.style.setProperty('--lb-room',Math.max(176,innerHeight-grid.el.getBoundingClientRect().height-20)+'px');`
     - In the game CSS, after index.html:117, add: `@media (max-width:1179px){.pz-dlg[data-pz-dialog=win]{max-height:min(46svh,330px,var(--lb-room,100svh))}}`
     - The card then scrolls inside itself (the buttons stay visible), and core's scroll lifts the whole board above it.
     - Optional: under `(max-height:700px)` hide `.pz-curve` so the stats fit.
   - Verify: rerun `steps-sizes.js`. cardOverBoard should be 0 at 360×640 and 390×640 as owner and as anon, with the primary button and the Time figure visible.

3. **[3 · 45, 43, brief risk 7] On short phones, Undo, the Lantern/Dot switch, Hint and the conflict sentence are below the fold.**
   - Evidence: `steps-fold.js` at scroll 0 after the first move:
     - 390×640 anon (frame 551): the meter is cut (538-561); the caption (567-609) and the tools (615-665) are below the fold.
     - 360×640: the tools (554-604) are below the fold as anon and cut as owner.
     - 375×667 anon: the tools are cut.
     - 390×844 and larger: everything is in view.
     - playtester-fold-390x640-anon.png and playtester-conflict-390x640-anon.png show "Two lanterns share column 1." off-screen; only the dashes show.
   - Fix: one capped scroll that keeps the whole board in view.
     - Add the helper `const lift=()=>{const t=tools.getBoundingClientRect(),g=grid.el.getBoundingClientRect(),dy=Math.min(t.bottom+8-innerHeight,g.top-4);if(dy>0)scrollBy({top:dy,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'})};`
     - Call `setTimeout(lift,250)` right after `retire()` in `onChange` (index.html:4230).
     - Call `if(hist.moves&&!done)lift()` at the end of `open()` (index.html:4433), for a restored mid-puzzle board.
   - Verify: `steps-fold.js` shows tools and caption "in" at 360×640, 390×640 and 375×667, as owner and anon, with board top ≥ 4.

4. **[3 · 37, 41, brief risk 8] The loupe and the hold collide: following the tip always marks the board.**
   - Evidence: `steps-touch.js`, CDP touch on an 8×8 at 360 (cells 37.9 px in the viewer):

     | Gesture | Result |
     |---|---|
     | 100 ms tap | Lantern set, no loupe (correct) |
     | Drag across 4 squares | 4 dots, the loupe follows, one Undo clears all 4 (correct) |
     | 300 ms hold | Loupe at +153 ms, then **a lantern is set on release** |
     | 700 ms hold | Loupe at +152 ms, then **a dot is set at +454 ms** |

     - In the 700 ms hold the loupe still shows the square without the dot, because its clone is taken at 150 ms (playtester-loupe-hold700-360.png).
     - The tip toast on the first touch says "Small squares: hold one to see it up close."
   - Fix:
     - (a) Change `CONFIG.text.ui.loupeTip` (index.html:234) to: `"Small squares: press one to see it up close. Lift to mark it; hold on for the other mark."`
     - (b) Keep the loupe true: in `loupe()`, store the last point in `show()` (`lx=x;ly=y`) and set `g.lbRefresh=()=>{if(lo){at='';show(lx,ly)}}`. Make `redraw` (index.html:4215) `()=>{grid.refresh();drawOver();if(grid.el.lbRefresh)grid.el.lbRefresh()}`.
   - Verify: in `steps-touch.js` the 700 ms hold shows the dot inside the loupe after +454 ms, and the tip matches what happens.

5. **[3 · screen reader, 26] A rule clash is announced as "wrong", including for the correct partner.**
   - Evidence:
     - Focus label after the clash in steps-flow step 5: "lantern, bed C, wrong, row 4, column 1".
     - `view()` flags every lantern in a clash (index.html:3639, 4155), so the given at row 2, column 1 is also called "wrong". This misleads, and it hints at correctness.
   - Fix: at index.html:262, `input: { wrong: "flagged" },`. "Flagged" stays true for both clashes and Check results.
   - Verify: the focus label reads "lantern, bed C, flagged, row 4, column 1".

6. **[5 · brief §3.11 step 4] On desktop the Friday offer is below the fold, and the first board tap retires it unseen.**
   - Evidence:
     - playtester-offer-1240.png: at 1240×800 (frame 752) the offer box starts at the fold and its buttons are off-screen.
     - `retire()` runs on the first move (index.html:4230, 4316).
   - Fix:
     - In `offer()` (index.html:4317-4324), after building the box: `new IntersectionObserver(([e],o)=>{if(e.isIntersecting){box.dataset.seen=1;o.disconnect()}},{threshold:.6}).observe(box);`
     - In `onChange`, call `retire()` only if `shell.els.lede.querySelector('[data-seen]')`. Either button still retires it.
   - Verify: at 1240×800, tap the board, scroll down; the offer is still there and both buttons work.

7. **[5 · C18] The idle demo shows its lesson for only about 50 ms.**
   - The lesson is the one square that no given lantern's light reaches.
   - Evidence:
     - steps-flow step 2: the lit squares appear at 5106 ms (4.6 s after ready) and are all gone at 6304 ms.
     - `expose` lights squares at 70 ms steps for 380 ms each, and core's demo stops everything 50 ms after the last animation ends (index.html:2213). The finished picture therefore exists for about 50 ms.
     - There is one pass only (`times:1`, index.html:4408). playtester-demo-390.png shows the demo half-built.
   - Fix:
     - After `L.expose(...)` (index.html:4406), add `const h=el('i');f.layer.append(h);L.ignite(h,{from:'none',dur:1300,delay:900});`. This holds the full picture for about 1.2 s.
     - Set the demo options (index.html:4408) to `{after:5000,again:12000,times:2}`, as briefed.
   - Verify: the demo timeline shows the full lit set held ≥ 1 s, a second pass about 12 s later, and any tap still clears it within a frame.

8. **[5 · 45] A dashed cursor square appears on untouched boards and on the last lantern during the light moment.**
   - Dashed squares are this game's conflict language, so the cursor reads as an error mark.
   - Evidence:
     - playtester-cursor-ring-390.png: a dashed square on row 4, column 2 of a fresh Thundery board, carried over from the tutorial tap.
     - The builder's shots/solve-0300ms-390.png and solve-0500ms-390.png show it during the solve.
     - Core CSS index.html:1672 shows `.is-current` whenever the grid has focus.
   - Fix: add `.pz-grid .pz-cell.is-current:not(:focus-visible){outline:none}` to the game CSS after index.html:84. Keyboard players keep the ring.
   - Verify: solve tutorial 1 with clicks, then open Tonight's garden: no dashed square. ArrowRight shows the ring.

9. **[6 · 43, C17] There is no Restart.**
   - Contents lists How to play, Gran's list, This week, Practice gardens, Check my marks, Show the answer and Settings (steps-reveal).
   - Clearing a messy 8×8 means one Undo per move. Core's `hist.restart()` is already recorded as one undoable step (index.html:909), and `run` replays it (index.html:4263).
   - Fix: add `{label:ACT.restart,off:done||!hist.moves,run:()=>{hist.restart()}},` before the Check entry in `contents()` (index.html:4368).
   - Verify: 10 marks, then Restart gives an empty board, and one Undo brings back all 10.

10. **[6 · 50] Help is never offered, and there is no purist switch.**
    - No code offers help after 90 s without progress, 3 errors in 60 s or 6 undos in 30 s (grep finds none). Hint is always on screen.
    - Fix:
      - In `onChange`, on progress, run `clearTimeout(stT);stT=setTimeout(nudge,90000)`.
      - `nudge` calls `say(U.stuck)` when the board is not done, `pf('offers')` is on, fewer than 3 offers were made on this board, and the last offer was ≥ 120 s ago.
      - Add a settings row `offers` (default on) labelled `U.setOffers`.
      - New `text.ui` keys: `stuck: "Stuck? Hint shows where to look."` and `setOffers: "Offer a hint when I'm stuck"`.
    - Verify: with a fake clock, 90 s idle gives one offer, at most 3 per board, none with the setting off.

11. **[6 · 24, C19] Hint rung 2 says "only one free square left" but never says what "free" means.**
    - Evidence:
      - The hint ladder reads "Bed C has only one free square left, at row 2, column 8, so its lantern goes there.", yet the player still sees other empty squares in bed C.
      - Warm and Thundery boards have no autoDots, and the reach square shows only the 3×3, not the row and column.
      - See playtester-hint-ladder-390.png and the builder's hint-rung3-390.png (bed E).
    - Fix (index.html:175-176), using the "light" word that How to play uses:
      - `single: "{Unit} has one square left that no lantern's light reaches, at {spot}, so its lantern goes there.",`
      - `singleCorner: "{Unit} has one square left out of every lantern's light, at {spot}: lanterns can't touch, even at a corner.",`
    - Verify: rung 2 shows the new line, each under 140 characters (engine check).

12. **[7 · 51] Coming back: an unfinished past night is dropped on reload, and a finished day gives no word about tomorrow.**
    - Evidence:
      - Line 4448 sends any saved past-night key to tonight, even on the same day. A Friday newcomer half-way through the offered Tuesday reloads onto the Thundery board.
      - playtester-reload-solved-390.png: a solved day restores still (8 moths, "Every bed has its lantern."). Undo, Redo and Hint are greyed, and nothing mentions tomorrow.
    - Fix:
      - (a) Store `snap.day=today()` in `snapshot()` (index.html:4437). In `start()` (index.html:4448), keep `s` when `snap.boards[s]&&!snap.boards[s].d&&snap.day===today()`.
      - (b) In `open()` when `lit&&meta.kind==='d'` (index.html:4429), run `say(fill(U.doneToday,{lane:T.lanes[E.daily(R,dkey(dnum(today())+1),rules).lane].toLowerCase()}))`, with `doneToday: "Every bed is lit. Tomorrow is a {lane}."` in `text.ui` and `Engine.TEXT.ui`.
    - Verify: a reload after the solve reads "Every bed is lit. Tomorrow is a thundery night." A reload mid-Tuesday on Friday reopens Night 2.

**Further nits:**
- After a hint, the daily card shows notes a and b, not `notebook.helped` (builder's gap; confirmed, "Hints 3" card). For a player the moth note is the better reward. Keep it, or append "with a little help" to the kicker.
- At 1180-1240 the side card covers Mon-Thu of the week strip (confirmed at 1240×800 and 1200×800). The card is modal, so nothing can be reached there anyway. It is low impact, but Fri-Sun peeks out under the card and sits partly below a 752 px frame.
- At exactly 1180 the viewer scrollbar makes the container 1165 px. The media query (side card) and the container query (layout) then disagree: a phone layout with a floating side card, and How to play at the page foot (size-1180x800).
- The week strip rings today, not the night you are playing ("current" stays on Fri while Thursday is open). The lane icons have no visible legend.
- Focus falls to `<body>` after either offer button (step 19). Focus "Contents" after a practice pick is fine.
- The card title "Morning: 41 moths, 14 kinds" wraps at 1240.
- In the viewer, 8×8 cells are 37.9 px at 360 (scrollbar), not the 41.6 the build notes say.
- With `rules.checking:"off"` (remix-only), a full, wrong board stays silent. Say "Not quite: Check my marks" when lit = n and the board is not solved.
- On short frames the tutorial card's "Tonight's garden" link is only reachable by scrolling inside the card.

## What a player feels (PLAYTESTER)

**First open.** A fresh device opens "First light": three glowing lanterns, one empty bed. One tap solves it, and the card comes at 815 ms after a held breath (the brief asks for 760-820). Taps answer in the same frame (the mark lands 2 ms after release, and the press shows on pointerdown). A 20-tap burst gives 20 moves. Undo is unlimited, labelled, and takes back a whole drag in one step. A wrong-but-legal lantern looks identical to a right one, and the meter stops at 92% until the solve.

**Clashes, hints and Reveal.** A clash is drawn kindly: dashed squares, a dotted chain and a sentence. The hint ladder is the best teaching in the game: bed outline, then the reason, then the square, then the move, with 0 px board movement and ±2 px on the Hint button. A wrong mark routes Hint to "One mark is wrong. It is outlined." Reveal is properly quiet: hollow plates, no halos, no moths.

**The moment of delight.** The moments are real:
- halos rise in reading order;
- moths fly in from the nearest edge and settle on each lantern (4 for "4 moths, 3 kinds"; 8 plus two in the band for "41 moths, 14 kinds");
- the card reads "Morning: 41 moths, 14 kinds / Forty-one moths. I stop counting Rustics.";
- in Gran's list my pencil ticks join her ink.

A tap skips the sequence (card at +231 ms).

**Where it breaks.** On an SE-class phone in the viewer:
- that payoff is half-hidden under the card;
- Undo, Dot and Hint sit below the fold until you find them;
- the loupe's tip ("hold one to see it up close") marks a square every time.

**Fairness.** The game is fair puzzle by puzzle. Its onboarding is not: tutorials teach two techniques, and a Friday or Saturday newcomer then meets an 8×8 that needs two more. On desktop that newcomer probably never sees the "start on a still night" offer, because it sits below the fold and the first tap retires it.

**Coming back.** Reload mid-puzzle restores the board exactly (5 moves back to 5). Reload after the solve restores the lit garden still, but says nothing about tomorrow. I would come back for Gran's next line.

## Quality bar (PLAYTESTER rows)

| # | ★ | Lens | Status | Evidence |
|---|---|---|---|---|
| 4 | ★ | P | PASS | gather win run (owner and anon) to the card and Copy; my anon flow solved 3 boards and copied a share line, 0 page errors |
| 21 | | P | PASS | `isSolved` checks rules, not the stored answer (index.html:3596-3602); restore re-checks `isSolved` (index.html:4419) |
| 22 | | P | PASS | reload mid-puzzle: d:2026-12-11, 5 moves → 5 moves, same board (steps-flow step 27); save keeps beds+givens as a guard (index.html:4416). GEN is not stored, but the beds check covers it |
| 24 | | P | PASS | engine-test: hint-follower solves Relaxed and Tricky; ladder: bed C outline → reason → square → move (step 25); a wrong lantern gives "One mark is wrong. It is outlined." (steps-reveal) |
| 26 | ★ | P | PASS | evidence critic steps: role gridcell, 1 tab stop, arrows move, "empty, bed A, row 2, column 2" |
| 28 | ★ | P | PASS | the Lantern/Dot switch is Mark mode; X key dots; hold or right-click does the other mark; every drag (dots) has a tap or key path (index.html:4161, 4169) |
| 34 | | P | PASS | timer hidden by default (`rules.timer:"hidden"`, evidence timerShown false), Settings "Show timer"; no countdown or streak |
| 38 | ★ | P | PASS | CDP touch drag across 4 squares painted 4 dots, 0 pointercancel (steps-touch); core pointer with capture and pinch-zoom; the loupe listeners are passive and don't consume input |
| 40 | | P | PASS | evidence burst: 20 taps → 20 moves |
| 41 | ★ | P | PASS | mark 2 ms after pointerup; `.is-down` on pointerdown (index.html:1675, 1692); input is locked only during the solve; frequent motion ≤ 320 ms |
| 42 | | P | PASS | card at 815 ms after the last move (tut 1), 120 ms breath → halos 30 ms/step → moths; Reveal gives "Solution shown" with 0 halos, 0 moths, 0 animations (steps-reveal) |
| 43 | ★ | P | PASS | 22 undos back to 0 with redo (evidence); one drag = one Undo (4 dots cleared, steps-touch); no Restart exists to test (fix 9) |
| 44 | | P | N/A | the page ships no audio by design (brief §4, sound off in v1); haptics are off by default (builder shots/story-skip-settings-390.png) |
| 45 | | P | PASS | rule clashes outlined and named ("Two lanterns share column 1."); Check is opt-in in Contents. The sentence is below the fold at 390×640 (fix 3) |
| 47 | ★ | P | FAIL | first puzzle: 1 tap ✓ and tutorials T1,T1,T2,T2,T2 ✓; but for Fri/Sat arrivals the next levels go T2 → T4 (attack ×2 plus pigeonhole ×1, both new; grade-week.mjs), and the offer path returns there after one T2 night |
| 48 | | P | PASS | engine-test: rule text 48 words, its example proved |
| 49 | | P | PASS | four lanes ranked by solver tier (T1-2 / T3 / T4 / T5), Still night first in Practice gardens |
| 50 | | P | FAIL | no stuck or error-triggered hint offer and no purist toggle anywhere in the game script (fix 10) |
| 51 | | P | PASS | the reload lands on the saved board (5 moves); a solved daily restores still with "Every bed has its lantern." Two caveats: no tomorrow line, and a same-day archive night is dropped (fix 12) |
| 66 | ★ | P | PASS | Copy is opt-in; "Lantern Beds · Night 5 · Thundery night / ▂▃▂▃▃▅▅▆▇█ 0:10 / 3 hints · 41 moths, 14 kinds · @puzzle": no grid, no URL; with notes off the tally drops |

## Premium craft (PLAYTESTER rows)

| # | Level | Status | Evidence |
|---|---|---|---|
| C02 | must | PASS | ready 300-535 ms (evidence); no entrance animation to block; a tap during the demo cancels it (core `demo` capture listeners, index.html:2215) |
| C03 | must | PASS | about 20 words above the fold at 390 (kicker, title, hook, @puzzle); the goal sentence "One lantern to every row, column and bed." is 41 characters |
| C11 | must | PASS | cells `translateY(1.5px) scale(.965)` (about 3 px top-edge travel at 83 px), buttons 2 px, applied in the pointerdown handler (index.html:1675, 1692) |
| C13 | must | PASS | the solve's consequence travels: halos 30 ms per lantern in reading order, moths staggered `min(30, 240/(N−1))` ms; autoDots appear inside the drawn reach square |
| C14 | must | PASS | stats count up (core countUp, 420 ms); `font-variant-numeric:tabular-nums` on body (index.html:56) |
| C15 | must | PASS | 120 ms hold, card at 815 ms, focus on the primary "Next garden" / "Tonight's garden" (steps-flow 15, 21) |
| C16 | must | FAIL | total 880 ms ✓ and a tap skips (card at +231 ms) ✓, but the card lies over the board's bottom row and its moth: 49 px at 390×640 anon, 19 px at 360×640, 27 px at 592 px frames (fix 2) |
| C17 | must | PASS | unlimited Undo, labelled "Undo: lantern at row 1, column 1" (index.html:4225-4227); no reset exists, so there is nothing irreversible |
| C18 | must | PASS | tutorial 1 is one tap; the demo appears 4.6 s after ready, once, and cancels on input. It holds its lesson only about 50 ms (fix 7) |
| C19 | stretch | PASS | rung 1 names the bed, rung 2 the reason, rung 3 the squares, rung 4 the move; skipping to Check and Show the answer is allowed |
| C29 | must | PASS | no streaks, energy or countdowns; the offer has two equal buttons; Reveal copy informs ("This garden will not count as solved.") |
| C31 | stretch | PASS | spoiler-free result line; `#play-<code>` rebuilds any garden (selfTest) and joins the share when `CONFIG.shareUrl` is set |

LENS VERDICT: NO-GO
