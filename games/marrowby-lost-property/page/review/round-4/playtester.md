# Critic report: Marrowby Lost Property (New) — GO (PLAYTESTER lens only; the verdict is partial)

**Page:** /home/user/puzzle/games/marrowby-lost-property/page/index.html (core 0.2.1, game 1.2.0) · **Evidence:** /home/user/puzzle/games/marrowby-lost-property/page/review/round-4/evidence/ (evidence.json, gather.log, matrix-report.json, shots/), plus my own emulator runs on ports 6131,6132 and file:// probes in a scratch browser. Step files, outputs and raw shots are in /tmp/claude-0/s/745098434361/scratchpad/critic-marrowby-lost-property-r4-playtester/:
- **timed stranger:** t1 (cold, story read in full, straight into shift 1, 390×844); t2 (cold, Practise first, cards glanced at, 360×640);
- **round-3 fixes re-run:** n1 and n1b (reloads at the final card, page 1 and page 2); n8b (closing a card at the page end, 360×640); n7b (Hint as the first act); n3 (full but wrong board); k (keyboard and rings, 1240);
- **new this round:** r1 (result sheet on the Skip story path at seven phone sizes); R2 (tap skip, Reveal, result sheet without the note); S (Short mode ending and its sign); L (idle demo, Restart, mid-shift reload, a wrong ring, the light moment); h1 (hint when the next step is on no logbook line);
- **file:// probes (page file never touched):** probe-feel (cells, reflow, undo-burst offer), probe-mig (landmarks, sizes, `.is-bad`), probe-lines (which rows each line opens), probe-count (C14), probe-scroll (does the sheet scroll), probe-fix1b (fix 1 measured on a patched DOM).

**Lenses:** PLAYTESTER (§3.1) · **Date:** 2026-12-11
**Scores (this lens's rows only):** ★ 8/8 · non-★ 10/10 applicable (100%; 44 and 49 N/A) · craft musts 10/10, stretch 1/2 · story: not this lens
**Verdict:** GO (partial). Every ★ row, every non-★ row and every craft must in this lens passes, and all five round-3 fixes HELD. There is **no remaining gate-row failure in this lens**.
- One binding owner check fails: ruling (a)'s "the figures clear of the actions". It fails on the note path (Skip story, Not yet, Escape on a last page) at 320, 360×565, 390×551, 390×592 and 412×600. On that path the figures sit under the sticky action row while the sheet is at scroll 0.
- This is a regression. Round 3's move of Leave a line under the lamp row, plus core 0.2.1's sheet fit, put it back.
- It maps to no row of this lens: the figures still count up and can be reached by scrolling the sheet. So by the owner's definition the lens verdict is GO.
- It is still the one thing I would hold publishing for. Fix 1 is two small edits that STORY EDITOR and COMPLIANCE also propose.

**Core-side (not counted):** none on my path. The forced-colours "cursor ring = hint ring" item is in core's 0.2.2 backlog and is not a row of this lens. No `CORE-WORKAROUND` is left. The old `cardAt` +60 ms is now one `F.solve({cardAt: 860})`: the last page comes at 882 ms (run L) and a tap skip brings it 3 ms after the tap (R2).

**Owed before public release:**
- One real first-time player, timed. The times below come from a modelled stranger (see the method); ★47 and C18 pass on that model and on the owner's round-1 ruling 4.
- One real 320 px phone, as part of row 59's real-phone run. Cells are 47.2 px at 320 in my probe and 44.2 px in the builder's harness with a classic scrollbar.

## Previous fixes (round 3 → round 4)

| R3 fix | What it was | Status | Evidence now |
|---|---|---|---|
| 1 | Reload while the final counterfoil waits: no morning, ever (21) | HELD | n1, 390×844 anon: final card up → reload → the last page opens within 825 ms. The lamps are 0 0 0 0 1 and the douse follows arrival order (playtester-reload-final-card-390.png). n1 reload on page 1 and n1b reload on page 2: the finished shift is shown, with "Next shift: Wednesday 10 February…", the "Casebook, week 50" chip, Undo and Hint off, Contents "Story so far 7 of 7", and the journal holding the last page and Sign for it. No "Stuck?" offer comes. Ruling (c) (no reopened last page) is accepted and not re-raised |
| 2 | Closing a card at the page end drops the board under the thumb (§3.16 risk 1) | HELD | n8b, 360×640: counterfoil up, scrolled to the end, padding 244 px. Tap 1 on footbridge 4 strikes it and closes the card. The board top stays at 184 before and after, and the padding stays until it is off screen. Tap 2, 220 ms later at the same point, rings footbridge 4. A 700 ms gap gives the same result |
| 3 | Hint as the first act loses the hint to the start card (ruling 3) | HELD | n7b, 390×844 fresh: Hint → "The seed tray" start card, sheet shut. Go on → "Read line 1 again." plus the margin note. Tell me why → "Line 1 says the waiting room find came first." A mark → no card at 200 ms or 1.5 s, and the sheet stays |
| 4 | Full but wrong board talks about the station clock; Check offer gone after 10 s (45) | HELD | n3, story skipped, Priya and June swapped: at +1 s and at +12 s the caption reads "Not quite. Every hook is full, but not every item is home." with a kept "Check my marks" chip. The rail reads "three of five home" (playtester-full-wrong-board-12s-390.png) |
| 5 | Keyboard focus stays on a locked board after the final mark (C09 polish) | HELD | k, 1240: after the 15th O, focus is "Go on <card>". Enter brings the last page with focus on its h2 |
| nit | Blank fifth tag after Skip story or Reveal (now owner ruling (b)) | HELD | R2, Reveal: the mini tag and tag 5 read "Ticket E" (playtester-reveal-result-ticket-e-390.png). t2, Not yet: the tags read "5 seed tray Ticket E" (playtester-t2-result-360x640.png). r1, Skip: the same |
| nit | Hint sheet's next rung sits third in the 2×2 | Declined by the builder: accept | Keeping DOM order means focus order matches visual order. That is a better reason than mine for moving it, and the sheet reads fine in h1 and n7b |
| nit | Skip story inline notes hide a full-board error | HELD | covered by fix 4 (n3) |

**The builder's round-4 declines:** (c) and (d) were accepted by the owner, so I do not re-raise them. (d) checks out: after Reveal, Contents reads "Story so far 2 of 7" (R2).

**0.2.1 migration items, seen from this lens:**

| Item | Seen | Call |
|---|---|---|
| Result sheet | Signed and Reveal paths, no note (R2, sheet at scroll 0, figures to actions): 390×551 +18, 390×592 −1 (touching; the builder's tour P agrees), 360×640 +35, 320×568 +35. T1 at 390×844 is clear (playtester-t1-result-390x844.png). **Note path (r1, Skip story): 320×554 −14, 360×565 −3, 360×640 0, 390×551 −17, 390×592 −36, 412×600 −30, 390×844 +40** (playtester-figures-under-actions-390x592.png, -390x551.png). t2, Not yet at 360×640: figures 492–514, actions from 514 | **regression, fix 1** |
| Landmarks | `.pz-play` region "Progress and tools" (`display:contents`) holds Undo, Redo, Practise first and Hint (probe-mig). The k Tab walk is unchanged: Contents → Logbook tab → Line 1 → one cell → Lines 2–7 → Undo → Redo → Hint → card buttons. One stop per visible grid | no regression in play; the a11y tree is COMPLIANCE's |
| Solid tap ring | No ring at load. After a tap there is one 3 px solid ring, 1 px out (playtester-tap-ring-zoom-1240.png) | PASS |
| `.is-bad` at top right | A 2 px dashed red outline, cleared by the next edit. The 11.6 px top-right triangle is pale and cannot be seen on pale cells (playtester-is-bad-zoom-390.png). The outline and Check's sentence carry the error | play fine; triangle → ART DIRECTOR |
| Kicker 12 px, How to play h3 1em | 12 px and 16 px (probe-mig) | as stated |
| Dark primary, forced-colours primary edge | My steps run in light only | ART DIRECTOR |
| Story so far count | 7 of 7 after a full read and sign (n1), 1 of 7 in Short mode (S), 2 of 7 after Reveal (R2) | PASS |
| Short-mode ending and `sign` | S: no cards. The last page reads "Dawn. Four owners came to the window. The seed tray waits on the sill for a name." with Not yet and Sign for it (playtester-short-last-page-390.png). Sign → "Received by you" and tag 5 "seed tray / you". The result has no Leave a line, and the figures clear the actions by 155 px | PASS |
| Light moment after M.8 | L: breath, then lamps go out 4 → 2 → 1 → 3 in 110 ms steps while lamp 5 burns (playtester-douse-400ms-390.png). Card at 882 ms, 0 animations after, focus on "The last page". R2: a tap at 200 ms → page 3 ms later, lamps final at 60 ms | PASS |

**Gather auto rows of this lens:** ★26's auto FAIL ("tab stops 4") counts the hidden Hooks grids, and real walks give one stop per visible grid (k), so I overturn it to PASS. ★5's FAIL is COMPLIANCE's: the slow run was the viewer.

## A cold first session, timed (the owner's ask)

**Method:** real viewer (anon frame) on ports 6131/6132, fresh storage, real clicks.
- **The modelled stranger:**
  - reads at 230 wpm: the first frame, each line before acting on it and, in T1, every card in full;
  - double-taps 220 ms apart and takes 600 ms to reach the next cell;
  - pauses 8–11 s to think before each cross-line deduction;
  - makes no wrong marks;
  - finds the Hooks tab unprompted about 6 s after the lines run out.
- Times are seconds from the frame's data-ready. Viewer-to-page-ready was 524 ms (T1).
- **This is not a human.** A real first-time player is still owed.

| Moment | T1: 390×844, story read in full, straight into shift 1 | T2: 360×640, Practise first, cards glanced at (about 1.5 s), Not yet |
|---|---|---|
| First frame read (50 words) | 16.1 | 16.0 → Practise first 16.1 |
| Practice | not taken | first ring 22.1 · O. Marsh card 22.8–29.0 · **last mark 48.7 (32.6 s after the tap)** · result 52.4, Time 0:31 (playtester-t2-practice-result-360.png) · Back to the shift 57.4 |
| First ring on shift 1 | 16.6 | 65.7 |
| Start card "The seed tray" | 18.3 → Go on 27.7 | 67.5 → 69.0 |
| Lines 2–7 read, the five rings they settle | 28.2 – 75.8 | 69.5 – 117.4 |
| Priya + cake tin (deduced) → counterfoil No. 4 | 88.0 → Go on 99.8 | 129.6 → 131.7 |
| Violin case → No. 2 · red glove → No. 3 | 108.6 → 121.9 · 122.7 → 133.9 | 140.4 → 142.5 · 143.4 → 145.5 |
| Lines run out; Hooks tab | 140.3 | 151.8 |
| Mr Abara → No. 1 | 143.8 → 155.3 | 155.4 → 157.5 |
| **Seed tray, the last mark: shift 1 solved** | **156.1 (2:36 from open)** | **158.2 (2:38 from open; 1:41 after Back to the shift)** |
| Final counterfoil No. 5 closed | 166.1 | 161.3 |
| Last page 1 (22 words) → 2 (35 words) | 167.2 → 173.9 | 162.4 → 164.9 |
| Signed / Not yet → result | signed 186.4 → result 188.0 (3:08) | Not yet 169.2 → result 169.7 (2:50) |
| Result Time · taps · hints | **2:46** · 46 · 0 | **1:43** · 64 · 0 |

- **T1 breakdown to the solved board (156 s):**
  - about 16 s on the first frame;
  - 56 s reading the five cards that came during play (10.4 + 11.2 + 12.7 + 10.6 + 10.9);
  - **about 84 s of solving**.
- **Ruling 4 is met on play time:**
  - the practice is done in 33 s;
  - shift 1 takes 1:41 for a player who took the practice and glanced at cards;
  - a story reader spends about a minute more reading than playing.
- The result's Time counts that reading (2:46 against 1:43 for the same play): fix 3.
- **After the result, T1 reloads:**
  - the shift is solved;
  - the caption reads "Next shift: Wednesday 10 February. Tomasz has promised to play something." with the "Casebook, week 50" chip;
  - the lamps read 0 0 0 0 1 and tag 5 reads "seed tray / you".
- Screenshots: playtester-t1-first-frame-390.png, playtester-t1-result-390x844.png, playtester-t2-result-360x640.png.

## Top fixes (by player impact)

1. **[3 · owner ruling (a); C14 context; regression from round-3 S2 and core 0.2.1] On the note path, the result's figures open under the action row on every short phone, including both gallery viewer frames.** After Skip story, Not yet, or Escape on a last page, `result()` adds "The last page is in Story so far." (35 px) between Leave a line and the figures (src/game.js:383, index.html:3701). The builder's tour P measured only the signed path.
   - Evidence: run r1 (anon, Skip story, emulator, real fonts). Here is the clearance from the figures' bottom to the actions' top, with the sheet at scroll 0:

     | Frame | 320×554 | 360×565 | 360×640 | 390×551 | 390×592 | 412×600 | 390×844 |
     |---|---|---|---|---|---|---|---|
     | Clearance | −14 | −3 | 0 | −17 | −36 | −30 | +40 |

     - At 390×592 (owner frame), Time, Hints and Crossings-out are hidden behind Close, Copy result and Story so far (playtester-figures-under-actions-390x592.png). At 390×551 the labels peek out and the values are covered (-390x551.png).
     - The T2 stranger's own result at 360×640 has the figures touching the actions (playtester-t2-result-360x640.png).
     - probe-scroll: the sheet scrolls (714 px of content in a 444 px box at 390×592) and the actions are `position: sticky`. So the figures are there, but only after the player scrolls the sheet, which nothing invites.
     - At 390×592 the owner frame gets a *shorter* sheet than 390×551: the tall rule stops at 580 px, so 592 falls back to min(75svh, 520px) = 444 px instead of calc(100svh − 88px).
   - Fix, two parts:
     - (i) The note takes the line's place, as STORY EDITOR fix 1 and COMPLIANCE fix 1 both propose, so the builder makes one change. src/game.js:381–383 (index.html:3699–3701). Before `shell.win({` add:
       ```js
       const kp = tale && m != 'off' && !ep.practice && (S.sk || cut || (sg && sg.player && B.sg != 1)), hp = B.hp || B.rv;
       ```
       Then set `line: hp ? T.helpedLine : kp ? U.lastPageKept : T.winLine,` and `body: h('div', '', lr, hp && kp && h('p', 'pz-note', U.lastPageKept)),`.
     - (ii) src/game.css:85 (index.html:199): change `max-height:580px` to `max-height:600px`. The owner frame 390×592 and 412×600 then get the taller short-phone sheet. This also clears the signed path's accepted −1 px touch at 390×592.
   - Measured on a patched DOM (probe-fix1b, file://, page untouched; clearance at scroll 0):

     | Frame | as shipped | (i) only | (i) + (ii) |
     |---|---|---|---|
     | 360×551 | −19 | +16 | +16 |
     | 390×551 | −19 | +16 | +16 |
     | 390×592 | −38 | −3 | **+57** |
     | 412×600 | −32 | +3 | **+65** |
     | 360×640 | −2 | +33 | +33 |
     | 390×844 | +38 | +73 | +73 |

     - Leave a line stays in view at every size (playtester-PATCHED-fix1-390x592.png, -390x551.png; fallback fonts).
     - file:// at 320 wraps the actions onto 3 rows with fallback fonts, so I take 320 from the emulator: −14 + 35 ≈ +21.
     - The rare case of Reveal or "Do it for me" plus Skip keeps the note in the body. Under (i) + (ii) it fits at 390×592 (57 > 35) but not at 551.
   - Verify:
     - Re-run r1 (Skip story) and t2's Not yet path in the emulator at 320×568, 360×551, 360×640, 390×551, 390×592, 412×600 and 390×844. The figures must end above the actions at scroll 0 at every size, with Leave a line in view.
     - Re-run R2 (Reveal, no note). 390×592 must now be ≥ +40.

2. **[5 · 24, C19 (stretch), ★47 context] When the next step is about a row no logbook line names, the hint stays on the Logbook and highlights a cell on the hidden Hooks page.**
   - Why this happens: in shift 1, Mr Abara and the seed tray are on no line (probe-lines: 1 umbrella/waiting room · 2 red glove/violin case · 3 Tomasz/carriage 2 · 4 June/footbridge · 5 cake tin/Priya · 6 Ticket E · 7 platform bench/windowsill). They exist only on the Hooks tab.
   - The rule text (index.html:239) never mentions the Hooks tab. Every stranger who plays the Logbook reaches this point at the end of shift 1.
   - Evidence, run h1 (anon 390×844, player on the Logbook, seed tray next):
     - rung 1 "Look at the seed tray.": tab Logbook, nothing opened;
     - rung 2 "Every other hook is ruled out for the seed tray.";
     - rung 3 "Look at the seed tray, hook 5.": 1 hint cell, **0 visible** (playtester-hint-rung3-cell-on-hidden-tab-390.png). The Logbook has no seed tray row anywhere.
     - Rung 4 "Do it for me" still makes the move, so a hint-following player finishes and row 24 holds. But the three teaching rungs teach nothing here.
     - My modelled strangers found the Hooks tab by themselves (T1 at 140 s, T2 at 152 s); a real one may not.
   - Fix, src/game.js:308 (index.html:3672). Before `if (r == 'where' && q.line)`, add:
     ```js
     const cs = (q.which && q.which.cells) || [], seen = (c) => [...opened.keys()].some((i) => En.lineValues(puz, i).includes(c.a * N + c.v));
     if (((r == 'where' && !q.line) || r == 'which') && pl.classList.contains('on') && cs.length && !cs.some(seen)) { tab(1); ph.querySelector('#g' + cs[0].a).scrollIntoView({ block: 'nearest' }); } // a row no open line shows: go to Hooks
     ```
     - Optional, STORY EDITOR's wording: add one sentence to CONFIG `text.rule` (index.html:239), e.g. " Rows that no line names are on the Hooks tab." This adds 46 B of the 160 B CONFIG room and brings the rule to 100 words, under the 120-word cap.
   - Verify:
     - Re-run h1: rung 1 switches to Hooks with the Item block in view, and rung 3 shows 1 visible hint cell.
     - Re-run n7b: a line-1 hint still opens line 1 on the Logbook and stays there.

3. **[6 · 66, C14 context; found this round; the owner's call] The result's Time and the shared line count the story.**
   - The core timer runs from page open, keeps running while a card is up, and completes in `finale` after the final card's Go on (src/game.js:338).
   - Evidence:
     - T1, story read in full: Time **2:46**, of which the six cards were up 66.7 s. The same play glancing at cards (T2) reads **1:43**.
     - The practice's 0:31 includes its 6.2 s card (T2).
     - The share line ("Shift 1 · 2:46 · no hints") tells friends that the player who read the story was a minute slower.
   - Fix, in three places:
     - src/game.js:288 (index.html:3666): before `E.toolbar.append(d)`, add `timer.pause();`. Reading is not play; any mark made under the card restarts the clock through `onChange`.
     - src/game.js:286 (index.html:3663): make the first statement of `d.end = (v) => {` read `timer.input();`.
     - src/game.js:245 (index.html:3650): after `won = 1;`, add `timer.complete();`. The clock stops at the solving mark, and `finale`'s own `timer.complete()` returns the same ms. The time also survives a reload, through snapshot `t`.
     - Cost about 45 B.
   - Verify:
     - Re-run t1: Time about 1:40. Re-run t2: shift 1 about 1:34 and the practice about 0:25.
     - A Skip story run reads the same as before.
     - A reload mid-shift keeps the time.

**Nits (the owner decides which to fund):**
- **Teach line.** In the practice at 360 the teach line wraps with a one-word last line ("…Two taps ring / it."; t2 first frame). `text-wrap: balance` on `.tch`, or a non-breaking space before "it", fixes it.
- **Caption.** The inline progress note "The station clock says three. Somewhere down the line, a goods train sighs." stays in the caption until the shift ends, including beside the hint sheet. It is harmless, but it reads as stale after a while.
- **`.is-bad`.** Its top-right triangle (0.2.1) is too pale to see on pale cells. Play does not need it, but it is ART DIRECTOR's call.
- **Timer start.** The timer also counts the first-frame reading, about 16 s in T1. If fix 3 is taken, starting the clock at the first mark would finish the job.
- **Not re-raised:** shift 2 opens on Wednesday 10 February (the serial-date ruling); "violin ca…" at 360 (declined in round 1 and accepted).

## What a player feels (PLAYTESTER)

**The first frame works:**
- the goal line;
- line 1 open with its ten cells;
- "One tap strikes a hook out. Two taps ring it.";
- a "Practise first" chip.

The practice takes my stranger 33 s. The ghost ring appears at 5 s and leaves the frame after a press. Lines open under a finger with 0 px movement.

**The card model, sore in round 3, is now calm:**
- one card at a time;
- the board stays live underneath;
- my mark closes a card without the board moving, even at the page end;
- Hint before any mark tells the opening first;
- a full but wrong board says "Not quite" and keeps Check.

The hints teach line → fact → cells → move. Undo, Redo and Restart (with "Undo restart") forgive everything. Coming back always lands me where I left: mid-shift marks, a finished shift with "Next shift…", or a page-1 reload with the last page waiting in Story so far.

**The delight is still the Last Lamp.**
- My last ring turns the sky.
- The lamps go out in the order the owners came (4, 2, 1, 3) while Ticket E's burns on.
- The last page arrives at 882 ms; a tap brings it 3 ms later.
- Sign for it inks "you" on the line and on tag 5 together.
- The Short mode ending ("The seed tray waits on the sill for a name.") keeps the same beat in one page.

**What frays is the very end:**
- if I skipped the story or chose Not yet, the result opens with my figures under the buttons on a short phone;
- the time it shows charges me for reading the story I was invited to read.

**One gap sits mid-shift.** When the logbook runs dry, the hint says "Look at the seed tray" on a page that has no seed tray. Nothing yet tells me the Hooks tab exists for this.

## Quality bar (rows for this lens)
| # | ★ | Lens | Status | Evidence |
|---|---|---|---|---|
| 4 | ★ | P | PASS | gather win run owner + anon PASS; t1 anon real clicks through 6 cards, 2 last pages, Sign, result, Copy; R2 Reveal path; 0 page errors |
| 21 | | P | PASS | restore re-checks a solved board (n1, n1b: the last page within 825 ms; the finished shift after a page-1 or page-2 reload); `finale` re-checks `En.isSolved` |
| 22 | | P | PASS | L: mid-shift reload → identical marks, moves 5 → 5, no card replayed; t1 reload after the result → solved, tag 5 "seed tray / you" |
| 24 | | P | PASS | rungs from the solver trace: "Read line 1 again." → "Line 1 says the waiting room find came first." → cells → Do it for me (n7b). A wrong ring → "Something on the board disagrees with the logbook." → Check (L). The off-line case still finishes via Do it for me (h1; fix 2) |
| 26 | ★ | P | PASS | auto FAIL overturned: "tab stops 4" counts the hidden Hooks grids. The k walk gives 1 stop per visible grid; cards do not trap |
| 28 | ★ | P | PASS | tap cycles strike → ring → clear; X/O/Backspace keys; no drags; no context menu |
| 34 | | P | PASS | `timerShown: false`; no clock in play; Time and Crossings-out only on the result |
| 38 | ★ | P | PASS | core 0.2.1 `PZ.input` grid; burst 20 → 20 |
| 40 | | P | PASS | critic burst: 20 taps → 20 moves (1024 ms) |
| 41 | ★ | P | PASS | board live under cards; line opens 0 px (probe-feel); page-end close 0 px (n8b); rAF idle 0; the last page 882 ms |
| 42 | | P | PASS | breath → douse 4 → 2 → 1 → 3 at 110 ms → the last page at 882 ms (L). Reveal is quiet: lamps final at 100 ms, "Every item is home, with help.", share "revealed" (R2) |
| 43 | ★ | P | PASS | 22 undos → 0 and redo (critic); Restart → "Shift restarted." + "Undo restart" restores every mark (L) |
| 44 | | P | N/A | no sound ships; core PREFS `haptics: false` (index.html:1247) |
| 45 | | P | PASS | Check is opt-in: "2 of your marks disagree with the logbook." with a dashed outline (L); "Not quite…" on a full but wrong board (n3) |
| 47 | ★ | P | PASS | the practice is offered in the first frame and the modelled stranger finishes it in 32.6 s (T2). Shift 1 takes 1:41 of play (T2) and about 84 s of solving plus 72 s of reading (T1), inside ruling 4's 2 minutes of play. Real player owed |
| 48 | | P | PASS | `text.rule` is 90 words (index.html:239); the worked example is the selfTest-proved practice |
| 49 | | P | N/A | no difficulty lanes: story shifts, practice, weekly casebook |
| 50 | | P | PASS | 6 undos → "Stuck? A hint shows which line to read next." + Hint chip (probe-feel); 90 s stall, at most once per 2 min and 3 per shift, never over a card or the sheet, hidden with Hint off (read in src/game.js:255–262) |
| 51 | | P | PASS | the saved shift comes first; a solved shift → "Next shift: Wednesday 10 February…" + "Casebook, week 50" (t1, n1) |
| 66 | ★ | P | PASS | opt-in Copy: "Marrowby Lost Property · Shift 1 · 2:46 · no hints · all five home" + bars; no URL; no names (t1). The time counts reading (fix 3) |

## Premium craft (rows for this lens)
| # | Level | Status | Evidence |
|---|---|---|---|
| C02 | must | PASS | page ready 30–80 ms after the viewer in every matrix run (the 1911 ms run was the viewer's 1870 ms); the first tap is honoured (matrix after-tap) |
| C03 | must | PASS | goal line 45 chars; about 50 words above the fold at 390×844, each phrase set by the brief or the owner's rulings (as in rounds 2–3) |
| C11 | must | PASS | core `.is-down` press; visible in the matrix after-tap shot |
| C13 | must where applies | PASS | douse lamp to lamp 4 → 2 → 1 → 3 at 110 ms steps (L, playtester-douse-400ms-390.png) |
| C14 | must | PASS | figures count 0:00 → 0:31 in 308 ms over 18 steps in `tabular-nums` (probe-count). On the note path at short phones the count runs under the actions (fix 1) |
| C15 | must | PASS | 120 ms breath; the last page at 882 ms with focus on it; the result's focus is "Copy result" (L, k) |
| C16 | must | PASS | no particles; a tap at 200 ms → the page 3 ms later, lamps final at 60 ms, 0 running animations (R2) |
| C17 | must | PASS | unlimited labelled Undo and Redo; Restart → 10 s "Undo restart" chip (L) |
| C18 | must | PASS | level 1 is the first-frame practice: 26.6 s from first mark to last for the stranger, bot 0:06; idle ghost at 5.0 s, `times: 2`, gone after a press (L) |
| C19 | stretch | PASS | line → fact → cells → move, Close always there; the off-line case is fix 2 |
| C29 | must | PASS | no streaks, energy or countdowns; the next shift is a date; failure copy informs ("Not quite…") |
| C31 | stretch | FAIL | spoiler-free share line, but no deterministic replay `#hash` |

LENS VERDICT: GO
