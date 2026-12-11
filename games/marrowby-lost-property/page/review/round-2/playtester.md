# Critic report: Marrowby Lost Property (New) — NO-GO (PLAYTESTER lens only; the verdict is partial)

**Page:** /home/user/puzzle/games/marrowby-lost-property/page/index.html · **Evidence:** /home/user/puzzle/games/marrowby-lost-property/page/review/round-2/evidence/evidence.json, plus my own emulator runs on ports 6161,6162. The step files and outputs are in /tmp/claude-0/s/745098434361/scratchpad/critic-marrowby-lost-property-r2-playtester/:
- k, k2, k3: keyboard at 1240×800 (owner);
- a: anon 390×844 play;
- a2: anon 390×844 ending;
- b: anon 360×640 ending with a tap skip;
- c and c2: card fit at 360×640 and 390×844;
- d: Skip story, practice and casebook;
- e and e3: real-finger reflow and the idle demo at 390 and 360;
- f: the stall offer on a fake clock, and the purist setting.

**Lenses:** PLAYTESTER (§3.1) · **Date:** 2026-12-11
**Scores (this lens's rows only):** ★ 7/8 · non-★ 9/10 applicable (90%; 44 and 49 N/A) · craft musts 10/10, stretch 1/2 · story: not this lens
**Verdict:** NO-GO (partial). The round-1 keyboard trap on the tabs is gone, but a new one came with the non-modal story cards: inside a card, Tab, Shift+Tab, Enter and Space all do nothing (★26). Every other gate row in this lens now passes.
**Core-side (not counted):** none in this lens.
**Owed before public release:** nothing owed by this lens. ★47 and C18 below rest on a play-count estimate; timing one real first-time player on the practice and on shift 1 is still worth doing.

**The automatic ★26 FAIL, settled by real keyboard play (run k, 1240×800):**
- **The automatic count is wrong.** "tab stops 4" counts the three Hooks grids, which sit in a `display:none` panel while Logbook shows, so they never take focus. The real walks are below. Each grid is one Tab stop, Shift+Tab gives exactly the reverse order, and nothing hidden is ever focused.
  - Logbook: Contents → Logbook tab → Line 1 → `[grid Line 1]` → Lines 2–7 → Undo → Redo → Practise first → Hint → out of the frame.
  - Hooks: Hooks tab → `[grid Item]` → `[grid Owner]` → `[grid Place]` → Undo → Redo → Practise first → Hint.
- **The round-1 tab trap is gone.** On the tab:
  - Tab goes to Line 1;
  - Shift+Tab goes to Contents;
  - ArrowRight selects Hooks and focuses it (`Logbook=false/ti-1 Hooks=true/ti0`).
- **★26 still FAILS, for a new reason: the story cards trap the keyboard** (fix 1).

## Previous fixes (round 1 → round 2)

| R1 fix | What it was | Status | Evidence now |
|---|---|---|---|
| 1 | Every hand-made answer on the diagonal | HELD | seed-tray rows now sit on hooks 3,1,5,2,4 · 2,4,1,5,3 · 4,2,5,1,3 (index.html:336–338). `Engine.rowFault` (index.html:3635) rejects hook order, reverse order and shifted diagonals. engine-test: "the row order gives nothing away". The solved board is no staircase (playtester-result-390.png) |
| 2 | Keyboard trap on the tabs (★26) | HELD, but see fix 1 | game.js:45 now calls `preventDefault` on the arrows only. The run k walks are above. The same kind of handler returns `false` again at game.js:235, on the cards |
| 3 | Reflow under the finger | HELD | real-finger clicks (runs e and e3): lines 2, 3 and 7 moved 0 px at 390×844 and at 360×640. Run a: line 2 at scroll 0 moved 0 px. Lines open on their own (playtester-lines-open-390.png) |
| 4 | First puzzle too long | HELD | "Practise first" is in the first frame (playtester-first-390x844.png). In shift 1, four of seven lines name a hook. The bot solved the practice in 0:06 (playtester-practice-result.png). Cards are non-modal, but that change brought fixes 2, 4 and 5 |
| 5 | No goal line; the first tap misleads | HELD | Caption "Find each lost thing's hook, owner and place." (45 chars). "One tap strikes a hook out. Two taps ring it." sits under line 1's cells from load. The first tap still strikes, but the rule is printed right under the cell |
| 6 | No redo (★43) | HELD | run a `undoRedo`: Control+Z 15→14, Control+Y →15, Control+Shift+Z →15, Redo button →15 |
| 7 | Coming back gives nothing to do | PARTLY | A solved shift reloads with "Next shift: Wednesday 10 February…" and a "Casebook, week 50" chip (run a2 `after.back`). A solved casebook reloads blank (fix 6). I accept the decline on serial dates: JUDGE.md §3.17 test 10 sets "Wed 10 Feb" |
| 8 | A wrong full hook gives no Check offer, and its text goes stale | HELD, with a regression | Chip "Check my marks" (run a `wrongHook`). After the hand fix the caption clears (`cap: ""`, `bad: 0`). But the sheet this chip opens has an empty, unnamed primary button (fix 3) |
| 9 | No hint offers, no purist switch | HELD | run f: with the stall timer faked from 90 s to 1.5 s, "Stuck? A hint shows which line to read next." plus a Hint chip appear. With "Show the Hint button" off, the button hides and no offer comes. Caps at game.js:207–209 |
| 10 | Counterfoils are modal sheets | CHANGED, PARTLY | Changed to non-modal cards. The board stays live under a card: run a moves 2→4 while the start card was up. It brought four regressions: the keyboard trap (fix 1), Go on hidden at 360 (fix 2), the board's end covered (fix 4) and cards that stack up (fix 5) |
| 11 | Skip story loses "Sign for it" | HELD | run d: after Skip story and a solve, Story so far shows both last-page paragraphs and "Received by" with "Sign for it". Tapping it shows the sign log, and tag 5 reads "you" (playtester-journal-skip-signed.png) |
| 12 | (a) ISO week, (b) Restart caption, (c) card and share times differ | HELD | (a) "Casebook, week 50"; (b) "Shift restarted." plus an Undo chip, which restores every mark (run a `restart`); (c) `shareLine` floors (index.html:3629), and the card and share both read 0:22 (run a2) |
| nits | focus ring, radios, line 8, practice note, Enter guard, Crossings-out | HELD / accepted | The ring on a ringed cell is solid (shots/focus-ring-filled.png). With the story skipped, the radios read `[false,false,false]`. The practice result has no "last page" note. I accept the 800 ms Enter guard decline (core-side; Enter on "Turn the page" worked in run k3). I accept the Crossings-out decline: it appears only on the result, never in play |

**Regressions introduced by the round-1 fixes:**
- R1, from P10: the story cards trap the keyboard (fix 1).
- R2, from P10: Go on sits under the card's own scroll at 360×640 (fix 2).
- R3, from P8's new chip path: an empty, unnamed primary button (fix 3).
- R4, from P10: cards and the hint sheet cover the end of the board with no scroll room (fix 4).
- R5, from P10: cards nobody closed pile up after the last mark, ahead of the morning (fix 5).

## Top fixes (by player impact)

1. **[3 · ★26, WCAG 2.1.1/2.1.2, regression R1] Inside a story card, Tab, Shift+Tab, Enter and Space do nothing. Only Escape gets out, and focus then falls to the page body.** The morning waits for every card to close (game.js:199, `Promise.all(ps).then(finale)`). So a keyboard player who does not guess Escape can fill the board and never finish it. "Skip story" cannot be pressed by keyboard at all.
   - Evidence:
     - run k3 `trap`: after 6 Tabs focus is on `Skip story <card>`. Two Shift+Tabs leave it there. Escape closes the card and focus goes to `body`; the next Tab gives `body` again.
     - run k2 `enterOnCard`: Enter and Space on "Go on" log `defaultPrevented: true` and the card stays. Enter on Undo works (`defaultPrevented: false`, moves 1→0).
     - run k `kbSolve`: 15 keyboard rings later the board reads "all five home", the state is "playing", all five lamps read 1.00, and the start card is still waiting (playtester-kb-board-full-card-waiting-1240.png, playtester-kb-card-trap-1240.png).
   - The cause is the bug class from round 1: game.js:235 `d.onkeydown = (e) => e.key == 'Escape' && d.end('g');`, shipped as index.html:3906 `o.onkeydown=e=>"Escape"==e.key&&o.end("g")`. It returns `false` for every other key, and an `on*` handler that returns false cancels the event.
   - Fix, in game.js `card()`:
     - `const from = D.activeElement;`
     - `d.onkeydown = (e) => { if (e.key == 'Escape') { e.preventDefault(); d.end('g'); } };`
     - `d.end = (v) => { const had = d.contains(D.activeElement); d.remove(); if (cardCur == d) cardCur = null; if (had && from && from.isConnected) from.focus(); res(v); };`
   - Verify:
     - From the last Place cell, Tab walks Undo → Redo → Hint → Skip story → Go on → Contents.
     - Enter on Go on closes the card, and focus is back on the cell.
     - A keyboard-only solve that presses Enter on each card reaches the last page.
     - Re-run k2 and k3: `defaultPrevented` is false for Tab, Enter and Space.
2. **[3 · phone fit, brief §3.7 "≤ 40% of the screen", regression R2] At 360×640, every counterfoil hides its own Go on below the card's internal scroll.** A player sees a card with no way on, while the finished board waits behind it. Card plus footer cover 54–57% of the screen.
   - Evidence, run c at 360×640:

     | Card | Scroll height / client height | Go on top–bottom | Card bottom |
     |---|---|---|---|
     | No. 4 | 309 / 280 | 544–592 | 573 |
     | No. 2 | 355 / 280 | 590–638 (fully hidden) | 573 |
     | No. 1 | 332 / 280 | 549–597 | 555 |

     See playtester-counterfoil-360x640.png and playtester-last-counterfoil-360x640.png. In the second shot only the top edges of the buttons show, under "Received by June". At 390×844 every card fits (run c2).
   - Fix, in game.css:56:
     - Keep the actions in view: `.cd .pz-acts{position:sticky;bottom:-10px;margin:0 -16px -10px;padding:8px 16px 10px;background:var(--pz-surface)}`.
     - Win back height at ≤ 370 px: `@media (max-width:370px){.cd .k{font-size:11px;letter-spacing:.06em}.cd dl{display:flex;gap:12px}}`. This puts the counterfoil header on one line and Item and Found on one row.
   - Verify: re-run c at 360×640. For every card `goOnVisible` is true, and card plus footer is ≤ 50% of the height.
3. **[3 · ★33, 45, regression R3] The sheet opened by the new "Check my marks" chip has an empty primary button.** It has no name, so a screen reader announces only "button". Tapping it silently takes a hint and counts it.
   - Evidence: in run a `wrongHook`, the sheet's buttons are `["Check my marks","Reveal all","" *,"Close"]`. Pressing the blank one gives "Something on the board disagrees with the logbook." The blank dark square is visible in playtester-check-sheet-empty-button.png.
   - Cause: game.js:51 creates `nx = btn('', 'is-primary', …)`, shipped as index.html:3904 `Pe=y("","is-primary",…)`. Only `hintStep()` ever labels it.
   - Fix:
     - game.js:51 `nx = btn(T.rungs.where, 'is-primary', () => hintStep())`;
     - in `checkMarks()`, add `hint || (nx.textContent = T.rungs.where);`.
   - Verify: on a wrong full hook, tap the chip. The sheet shows "Show me where", and axe in the open sheet reports no `button-name` violation.
4. **[3 · brief risk 1, §3.7, ★41 note, regression R4] While a card or the hint sheet is up, the bottom of the page cannot be scrolled into view.** The page ends where the card begins, so a "non-modal" card still hides the rows a player needs.
   - Evidence, run a at 390×844, page at its end:
     - start card top 507, while line 7 ends at 628 and the sealed band at 683 (playtester-start-card-covers-line7-390.png);
     - counterfoil No. 1 top 429, while the last Place cell ends at 680, so the whole Place block is unreachable (playtester-counterfoil-covers-place-390.png);
     - the Check outline on "windowsill, hook 4" is half under the sheet (playtester-check-sheet-empty-button.png).
   - Fix: reserve room after the board while a sheet is up. In game.js, `const ro = new ResizeObserver(() => { const s = E.toolbar.querySelector('.cd, .hs:not([hidden])'); mb.style.paddingBottom = s && getComputedStyle(s).position == 'absolute' ? s.offsetHeight + 'px' : ''; }); ro.observe(E.toolbar);` Call it again from `card()`, from `d.end` and wherever `hs.hidden` changes. Padding at the end never moves anything above the finger.
   - Verify: at 360×640 and 390×844, with a counterfoil or the Check sheet open, scrolling to the end brings the footbridge row and line 7 fully above the card. The reflow probe still reads 0 px.
5. **[6 · story in the way, C15, regression R5] Cards nobody closed pile up, and all of them replay after the last mark, before the morning.** Cards are now easy to ignore: they sit in the side column at 1240, and the board stays live. But the story chain shows them one at a time, and `finale` waits for all of them (game.js:199). A player who leaves the start card up fills a correct board, sees "all five home", and then must press Go on six times before the lamps go out. That dilutes the signature moment.
   - Evidence: run k `end` gives `{cards:["The seed tray"], state:"playing", rail:"all five home", lamps:"1.00 1.00 1.00 1.00 1.00"}`. In run k3 every Escape brought the next card: No. 4, 2, 5, 1, then 3.
   - Fix:
     - In `card()`, add `d.at = Date.now();`.
     - At the top of `onChange`, inside `why == 'do'`, add `if (cardCur && Date.now() - cardCur.at > 1500) cardCur.end('g');`. A card that has been read closes on the next mark, and core still logs its beat to Story so far.
     - Only the final hook's card then stands between the last mark and the morning, as §3.8 intends.
   - Verify: ring all 15 without pressing Go on. After the last mark exactly one card shows, and Go on brings the last page at about 860 ms.
6. **[6 · 51] Coming back to a finished casebook gives nothing to do, and closing any result card leaves no next step until a reload.**
   - Evidence: run d `casebook.back` shows a reload of the solved week-50 casebook with `cap: ""` and `chips: []`, and Hint disabled (playtester-casebook-reload-empty.png). Right after a solve, Escape on the result leaves `cap: "Received by you"` with no chip (run a2 `after.after`); only a reload shows "Next shift…" with the chip.
   - Fix:
     - Add `ui.weekDone: "Casebook done. A new one opens {date}."` to CONFIG `text.ui`, and to Engine.SPEC `'90 date'`.
     - In `openEp`'s `done` branch (game.js:176–177), when `nextLine(e)` is empty and `nextEp()` is null, set the caption to `fmt(U.weekDone, { date: En.formatDate(<the Monday after today()>, T) })`.
     - In `result()`, after `const d = …`, add `d.addEventListener('close', () => { unchip(); shell.setStatus(nl || ''); nxt && chip(null, nextName(nxt), () => go(nxt), 1); }, { once: true });`.
   - Verify: solve the casebook, close the result, then reload. Both times the caption names next Monday. Closing a shift's result shows "Next shift…" and the chip at once.
7. **[7 · brief §3.17 test 8] "Sign for it" writes "you" on the line, but tag 5 in the canopy above still reads "Ticket E" until "Close the logbook".** The brief promises the line, the tag and the journal together, and the tag is the one the player can see behind the page.
   - Evidence: run a2 `ending.signed` reads `line: "Received byyou"` while `tag5: "5seed trayTicket E"` (playtester-signed-tag-lags.png). The tag reads "you" only on the result.
   - Fix (game.js:307): inside the sign click handler, after the line is inked, add `B.sg = 1; draw();`.
   - Verify: tag 5 reads "seed tray / you" in the same frame the line inks.
8. **[7 · copy] The practice's goal line asks for places, but the practice has none.** The caption reads "Find each lost thing's hook, owner and place." on "Three hooks" (run d `practice.v.cap`; shots/first-practice.png).
   - Fix:
     - Add `ui.goalTwo: "Find each lost thing's hook and owner."` (39 characters), with a SPEC entry `goalTwo: 45`.
     - game.js:176: `… : hist.moves ? '' : (M < 3 && U.goalTwo) || U.goal`.
   - Verify: open the practice from "Practise first" and read the caption.

**Further nits (not ranked):**
- Hint text shows twice, in the sheet and in the caption under it (shots/hint-rung1.png), because the announcement also writes the caption. Leave the caption empty while the sheet is open.
- After Restart, the caption chip says "Undo" next to the toolbar's Undo. "Undo restart" says which undo it is.
- ★50 names an undo-burst trigger (6 undos in 30 s). Only the 90 s stall and the wrong-full-hook Check chip exist.
- After Go on, a keyboard user's focus falls to `body` (run a `goOn`). Fix 1's focus return covers this.
- The practice's start card is skipped once Story is skipped. That is correct, but the practice then has no voice at all. It is fine as is.

## What a player feels (PLAYTESTER)

**The first frame.** The first frame now tells a stranger what to do:
- the goal line;
- line 1, "so hook 1", with its two rows open;
- "One tap strikes a hook out. Two taps ring it." under the cells;
- a "Practise first" chip.

A first useful ring is about 5 s away. The idle ghost ring arrives on its own at about 5 s and vanishes in the frame after a press (runs e and e3).

**Play.** Lines now open on their own, and nothing moves under the thumb: 0 px at both phone sizes. The puzzle is honest now, with no staircase to spot. Shift 1 is a pleasant warm-up: four lines hand you a hook, and the rest is a short chain.
- The hints teach: "Read line 3 again." → "Line 3 says the carriage 2 find came second." → "Look at carriage 2, hook 2." → "Done, with help…".
- Undo, Redo, Restart and the stall offer all behave.

**The cards.** The cards are where it frays:
- at 360×640 the "Go on" I need is tucked under the card's own scroll;
- with a card up I cannot reach the Place rows;
- if I ignore the cards, six of them wait for me after my last ring;
- with a keyboard, a card is a dead end unless I happen to press Escape.

**The light moment.** It is the delight, and it lands:
- the sky turns, and the lamps go out in my arrival order (4, 2, 1, 3);
- Ticket E's lamp burns on;
- the last page arrives at 882 ms, and a tap at 225 ms brings it 3 ms later;
- the canopy stays in view above the page.

Then "That's you…" and "Sign for it" ink "you" on the line. That is a real moment, and it would land harder if the tag above inked in the same breath.

**Coming back.** A reload returns the exact marks. A finished shift greets you with "Next shift…" and a casebook chip. A finished casebook greets you with silence.

**320 px.** The cells measure 41 px only because of the emulator's 15 px scrollbar. With an overlay scrollbar they are about 44 px, which is tappable.

## Quality bar (rows for this lens)
| # | ★ | Lens | Status | Evidence |
|---|---|---|---|---|
| 4 | ★ | P | PASS | win run as owner and anon PASS; run a2 anon real clicks through 6 cards, last page, Sign and result → Copy "Copied"; 0 errors |
| 21 | | P | PASS | isSolved checks against the proved-unique solution; restore re-checks `B.d && isSolved` (game.js:151); undo/redo off after solve (game.js:182) |
| 22 | | P | PASS | run a `reloadMid`: 75-mark string identical, moves 15 → 15, no card replayed |
| 24 | | P | PASS | wrong mark → "Something on the board disagrees with the logbook." (run f); clean hint rungs from the solver trace name no hook (run a `hint`); selfTest hint-only solve |
| 26 | ★ | P | FAIL | grids and tabs pass (1 stop per visible grid; tab trap gone), but cards trap Tab and Shift+Tab and kill Enter and Space (k2, k3; game.js:235) |
| 28 | ★ | P | PASS | no drags; tap cycles; X/O keys; right-click or long press strikes; no context menu needed |
| 34 | | P | PASS | `rules.timer: "hidden"`, `timerShown: false`; time and Crossings-out only on the result card |
| 38 | ★ | P | PASS | core PZ.input grid (core block unchanged, sha eb149a16); burst 20 → 20; no drags |
| 40 | | P | PASS | critic burst: 20 taps → 20 moves (992 ms) |
| 41 | ★ | P | PASS | board live under cards (run a moves 2 → 4); card 882 ms after Go on; 0 rAF idle; cover issue is fix 4 |
| 42 | | P | PASS | 120 ms breath, last page at 882 ms, tap skip → 3 ms, 0 animations after (runs a2 and b); Reveal uses `still()` (game.js:293) |
| 43 | ★ | P | PASS | 22 undos → 0; Control+Y, Control+Shift+Z and the Redo button redo; Restart → Undo chip restores every mark (run a) |
| 44 | | P | N/A | no sound ships; haptics off by default (PREFS index.html:1210) |
| 45 | | P | PASS | checking opt-in; "1 of your marks disagrees with the logbook."; the caption clears after the fix (blank button: fix 3) |
| 47 | ★ | P | PASS | practice offered in the first frame (6 rings, 25 words; bot 0:06); shift 1 graded 36 against 64; about 95 s of play estimated (owner ruling 4) |
| 48 | | P | PASS | `text.rule` is 89 words; worked example = practice, selfTest-proved |
| 49 | | P | N/A | no difficulty lanes: story shifts, practice, weekly casebook |
| 50 | | P | PASS | 90 s stall offer, ≤ 1 per 2 min, ≤ 3 per shift (run f, game.js:207–209); "Show the Hint button" purist switch |
| 51 | | P | FAIL | continue-first and solved-shift reload work; a solved casebook reloads with an empty caption and no next step (run d) |
| 66 | ★ | P | PASS | opt-in Copy; "Marrowby Lost Property · Shift 1 · 0:22 · no hints · all five home" plus bars; no URL or names |

## Premium craft (rows for this lens)
| # | Level | Status | Evidence |
|---|---|---|---|
| C02 | must | PASS | ready 316–562 ms (matrix, critic, k/a runs); first tap honoured at once |
| C03 | must | PASS | 45-char goal line from load; ~49 words above the fold, every phrase set by the brief or owner rulings 4, 5 and 7 (see note) |
| C11 | must | PASS | `.is-down` press on pointerdown (core input unchanged since R1's 0 ms measurement); press visible in matrix after-tap shot |
| C13 | must where applies | PASS | douse travels lamp to lamp in arrival order 4 → 2 → 1 → 3 at 110 ms steps (run a2 frames 300/500/700 ms) |
| C14 | must | PASS | result figures count up in tabular figures; card and share time agree (0:22 and 0:22) |
| C15 | must | PASS | 120 ms breath; last page at 882 ms; result focus on "Copy result" (fix 5 keeps the sequence clean) |
| C16 | must | PASS | no particles; tap at 225 ms → page 3 ms later, lamps final, 0 running animations |
| C17 | must | PASS | unlimited labelled Undo and Redo; Restart → "Shift restarted." plus a 10 s Undo chip that restores the board |
| C18 | must | PASS | level 1 = the first-frame practice (4 lines, 6 rings, ≈ 30 s estimated); idle ghost ≈ 5 s, `times: 2`, gone the frame after a press |
| C19 | stretch | PASS | line (region) → fact and relation (why) → cells (which) → move; Close always there |
| C29 | must | PASS | no streaks, energy or countdowns; "Next shift: Wednesday 10 February" is a date |
| C31 | stretch | FAIL | spoiler-free share line, but no deterministic replay `#hash` |

Note on C03: my count of words above the fold at 390×844, outside the lines, is about 49 against a 25 cap.

| Source | Words |
|---|---|
| Owner rulings: goal (ruling 5), subtitle (ruling 5), "Practise first" (ruling 4) and Redo (ruling 7) | 14 |
| My round-1 fix 5: the teach line | 10 |
| The brief: hook, rail, tabs, Undo and Hint | the rest |

The first frame passes the 10-second clarity test (playtester-first-390x844.png), so I don't hold the row against the page. If the owner wants the cap met to the letter, the one optional cut is the 12-word hook line on phones.

LENS VERDICT: NO-GO
