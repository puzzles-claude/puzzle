# Critic report: Crossing Notes (New) — NO-GO (PLAYTESTER lens only; the verdict is partial)

**Page:** /home/user/puzzle/games/crossing-notes/page/index.html · **Evidence:** /home/user/puzzle/games/crossing-notes/page/review/round-1/evidence/evidence.json, plus my own runs (emulator ports 6151,6152; local Playwright touch at 320–1240 px) · **Lenses:** PLAYTESTER (§3.1) only · **Date:** 2026-12-11
**Scores (this lens's rows only):** ★ 4/8 · non-★ 8/12 (67%) · craft musts 6/10, stretch 1/2 · story: not this lens
**Verdict:** NO-GO. Two ★ rows owned by the page fail: ★43 (touch players have no way to redo) and ★47 (the first puzzle is not a 60-second on-ramp). Worse for players, the phone keyboard drops rollover taps and slides, and a first tap on the grid's bottom row types a letter the player never chose (★38; the root cause is in core, but the page can work around it).
**Core-side (not counted):** ★38's root cause: pz-words commits a key on `click` (index.html:3140). ★41: pz-words animates each key press over 0.42 s (index.html:3108). The page can and should work around both (fixes 1 and 13).
**Owed before public release:** none from this lens. After fix 1, someone should also try two-thumb typing on a real phone (check 59).

### The automatic FAILs, re-tested by real play

| Row | Harness said | True result | Evidence |
|---|---|---|---|
| ★4 | FAIL: win run timed out | **PASS** | Emulator, owner and anon, 390 px: typed 33 letters with real cell and key clicks, then: solved, card opens, Share → "Copied", no URL, `__qa.errors` 0, axe 0 on the solved page (my `emu-win.js`, run look-jvIdzz). The generic steps only tapped cells: `__qa.answer()` returns `[r, c, letter]` and the letter was never typed. Returning `{sel, key}` (index.html:3346) makes the updated `qa-steps-win.js` PASS as owner and anon (run look-c45jVM). |
| ★26 | FAIL: a tap left `__qa.moves` unchanged | **PASS** | A tap selects a square; typing a letter is the move (tap: moves 0; key B: moves 1, "Undo B in 1 Down"). One Tab stop, arrows move, names lead with the value ("K, 1 Down, row 1, column 1"). Keyboard-only solve at 1240: 3 Tabs into the grid, then letters and Enter. |
| 40 | FAIL: 20 taps → 0 moves | **PASS** | The harness tapped one cell 20 times, and each tap only switches direction (21 taps → 21 switches, verified). Keys: 20 taps in 332 ms → 20 letters (local touch); 20 clicks → 20 moves in the real viewer (run look-PISupY). |
| ★43 | FAIL: 0 undos | **FAIL, for a different reason** | Undo works: 20 letters → 20 undos → 0 in the emulator, with labels ("Undo Z in 8 Down"), and Start again gives a 10 s Undo chip that restores the board. But touch has **no redo**: there is no button and no menu item. On desktop, Ctrl+Shift+Z does nothing once focus is on the Undo button (index.html:3418). |
| ★33 (axe) | label-content-name-mismatch on `.cn-r` | **Real, and wider than `.cn-r`** | It hits **every filled square that carries a clue number**: the visible text "K"+"1" reads as "K1", which is not in the name "K, 1 Down, …". The emulator mid-solve scan found 2 nodes, `div[aria-label="K, 1 Down, row 1, column 1"]` among them (fix 3). |

## Top fixes (by player impact)

1. **[3 · ★38, ★41, C11] Phone keys commit on `click`, so letters are lost or misplaced.** Evidence: CDP touch at 390×592 and 390×551. A two-thumb rollover (2nd thumb down before the 1st lifts) typed **0/20** letters. A 20 px slide on one key typed **0/1** (pointercancel). Paced and burst taps gave 20/20. Ghost letters: the first tap on the poster folds the band and raises the keyboard, and the click that follows lands on the key now under the finger. A first tap on the grid's bottom row then types a stray letter in **5 of 6 weeks**. At 360×640: week 2, 3 cells; week 4, 1; week 6, 5. At 390×592: weeks 1, 2, 4, 5 and 6 all have such cells. In week 6 the first tap on 9 Across typed "R", and the bar shows "1 of 42 letters, Undo R in 9 Across" (`playtester-ghost-letter-week6-360.png`). The emulator's mouse clicks do not reproduce this; touch does. Fix: after index.html:3285 add
   ```js
   // CORE-WORKAROUND: pz-words commits keys on click; commit on press and drop the pointer click that follows
   kb.addEventListener('pointerdown', (e) => { const k = e.target.closest('.pz-key'); if (!k) return; const l = k.getAttribute('aria-label'); step(l === U.keysText.del ? { type: 'backspace' } : E.softKey(l)); }, true);
   kb.addEventListener('click', (e) => { if (e.detail && e.target.closest('.pz-key')) e.stopPropagation(); }, true);
   ```
   Clicks from Enter or Space on a focused key have `detail` 0, so they still work. Verify (done on a scratch copy): two-thumb 20/20, slide 1/1 and burst 20/20 at 390×592. 0 stray first taps in week 1 at 360×640 and 360×551, and in weeks 2 and 6 at 360×640 and 390×592. Then re-run the bottom-row scan for every week.
2. **[3 · ★43, C17] There is no redo on touch, and keyboard redo stops working once the toolbar has focus.** Evidence: no `[data-pz-action=redo]` exists; Contents has no Redo. Desktop: Ctrl+Shift+Z after clicking Undo does nothing, because the keydown guard at index.html:3418 needs focus on the body or the grid. Fix: at index.html:3265 use `toolbar: ['undo', 'redo', 'hint', 'check'],`. At index.html:3418, add `|| X.toolbar.contains(a)` to the focus test, and below it return unless `it.type` is `undo` or `redo` when `X.toolbar.contains(a)`, so Enter and Space still press the button. Verify (done on a scratch copy): at 320, 360 and 390 px, three Undos then two Redos take the board from 3 to 5 letters, and `__qa` stays clean. Desktop redo works with focus on Undo, and Enter on Undo still undoes. Cost: in the play bar the title shortens to "CROSSING NOT…" at 360 (`playtester-redo-fixed-360.png`); `.cn-bar h1{letter-spacing:0}` would win some of it back.
3. **[3 · ★33, ★26, cross-lens] axe reports a serious violation on every filled numbered square.** Evidence: axe 4.14.1 on `<div role=gridcell aria-label="K, 1 Down, row 1, column 1"><span>K</span><i class="cn-n">1</i>` says "Text inside the element is not included in the accessible name". The emulator mid-solve scan had 2 nodes. Fix: at index.html:3332 replace `h('i', { class: 'cn-n', 'aria-hidden': 'true' }, String(m.num[i]))` with `h('i', { class: 'cn-n', 'aria-hidden': 'true', 'data-n': m.num[i] })`, and at index.html:92 add `.cn-n::before{content:attr(data-n)}`. Verify (done): axe finds 0 violations mid-solve, and the numbers still render.
4. **[3 · C15, JUDGE §3.10] On the most common phone heights the result card hides its own result.** Evidence: at 360×640 the card is 292 px tall with 398 px of content. The 126 px sticky button block (y 514–640) covers the stat values (y 515) and the share text (552–609). The player sees "Time Help" with no values, and Share copies text they never saw (`playtester-card-360x640.png`). In the real viewer's anon frame (390×551) the stats and share text are fully hidden (`playtester-card-anon-390-emu.png`). The status line "Solved. Hold it to the light." also shows, half-cut, between the sheet and the card. Fix: after the rule at index.html:167, add `@media (max-height:699px){.pz-dlg[data-pz-dialog=win] .pz-share{display:none}}` and `body:has(.pz-dlg[data-pz-dialog=win][open]) .cn-dock .pz-cap{visibility:hidden}`. At index.html:3581, change `cp.after(extra);` to `if (g || innerHeight >= 700) cp.after(extra);`; the journal is still in Contents. Verify (done): at 360×640 the card has no inner scroll (274/274), stats end at 558 and the buttons start at 570. At 390×551 the stats end at 481 and the buttons start at 481 (`playtester-card-fixed-360x640.png`, `-390x551.png`).
5. **[3 · 45, JUDGE §3.18 test 1] On a full grid with one wrong letter, the key sentence is cut off at 360.** Evidence: the status reads "Every square has a letter. Check can show which need..." (clamped to 1 line, `playtester-fullwrong-360.png`). The rest of the test passes: "33 of 33 letters", meter at 0.92, no glow (`.cn-lit` and `.cn-halo` opacity 0), and Check is offered. Fix: in CONFIG `text.page.full` (index.html:313), use `"Every square is filled. Check shows what to fix."` Verify (done): it fits on one line at 360 (265 px).
6. **[5 · ★47] There is no 60-second first puzzle.** Evidence: a stranger lands on whichever week is live. Week 1 has 9 clues and 33 letters; weeks 2–6 have 34–45 letters with the same shape, so the difficulty never ramps (no learn → develop → twist). Reading 9 clues and typing 33 letters on a phone takes a person about 1.5–3 minutes (my robot's 4 s with no thinking is a floor, not a time). Fix (the owner's call): either log a genre waiver for ★47 in BUILD-NOTES ("weekly crossword: the first puzzle is that week's"), or give first-time visitors `assist: 'relaxed'` (first letters given; index.html:3321 `E.start(m, { assist: … })`) and note it on the card.
7. **[5 · C03; also #64 for Art Director] The first frame never says what to do.** Evidence: the 360 poster's only line is the story hook. No clues show before the first tap. The only button is "Make a gift", and "How it works" (below the fold) describes making gifts. The gift receiver's poster after "Unfold it" is the same (`playtester-poster-360.png`). `text.page.inline` exists but nothing uses it. Fix: set `text.page.inline` (index.html:318) to `"Fill the grid, then hold it to the light."` (41 characters). At index.html:3464 use `cross.textContent = mode === 'poster' ? P.inline : o >= 0 ? …`. At index.html:3379 make it `cross.hidden = !(mode === 'poster' && !done || mode === 'play' && !done && (…))`. Add `.cn-poster .cn-x2{margin-top:6px}.cn-poster .cn-pb{margin-top:8px}`. Verify (done): the line shows at 360×640 and 390×844, `__qa` stays clean, and "Make a gift" ends at y 605 at 360×640 (`playtester-goal-line-fixed-360.png`). Trade-off: the 360 poster goes from 25 to about 33 words. To get back to ≤25, hide the postmark's "WK 1" on phones (it repeats the kicker) and ask Story to trim the hook.
8. **[6 · C32, JUDGE §3.9] The show-through, the signature beat, reads left to right during the moment.** Evidence: 380 ms after the last letter, `.cn-thru` computes `transform: none`, because the `expose` keyframes set `transform: none` over `scaleX(-1)`. The note is plainly readable over the grid (`playtester-showthrough-380ms-390.png`) and only mirrors after the animation ends. That defeats "mirrored, texture, never a second read". Fix: at index.html:3536 use `thru = h('div', { class: 'cn-thru', 'aria-hidden': 'true' }, h('div', { class: 'cn-thru-m' }, puz.note));`, and at index.html:83 move `transform:scaleX(-1)` into `.cn-thru-m{transform:scaleX(-1)}`. Verify (done): the inner element computes `matrix(-1,0,0,1,0,0)` during the animation.
9. **[6 · C15] The card arrives at 916–917 ms; C15 allows 600–900.** Evidence: measured from the last key's pointerdown (local, 390×844). The rest passes: breath 120 ms, a tap at 313 ms brings the card 16 ms later, reduced motion opens it at 557 ms, 0 animations at 1.5 s, the back ends at `transform: none`, no `preserve-3d`. Fix: at index.html:3548 use `cardAt: 880`, and at 3556 `(red ? 540 : 880)`. The ~16 ms of input overhead then lands near 896 ms, inside both C15 and the brief's 880–920.
10. **[7 · 24, 45, maker copy] Three lines a player hits read wrong.** Evidence: every fresh maker is headed "WORDS ONLY THEM WOULD GET" (`playtester-maker-fresh-360.png`). Pressing Hint with one marked letter says "1 marked letters are still wrong." The first Hint with one wrong letter says "Some letters in 1 Down are wrong." Fix in CONFIG: `text.ui.wordsFor` (index.html:399) → `"Words for {name} alone"` ("Words for them alone", "Words for Rosa alone"). `text.hints.fix` (index.html:245) → `"Fix the marked squares first: {n} to go."` `text.hints.check` (index.html:244) → `"Marked what’s wrong in {clue}."`
11. **[6 · 50, 49] Help is never offered, and players cannot pick an easier lane.** Evidence: GAME has no idle, error or undo trigger for an offer (no "offer" or idle use between lines 3237 and 3770). `rules.assist` is set in CONFIG only; Settings has motion, colours, story and timer. Fix: (a) after 90 s with no new letter while playing, set the status line once to `text.ui.offer` "Stuck? Hint gives one letter." (at most 1 per 2 minutes and 3 per puzzle, none in expert). (b) Add a Settings row "Help": Gentle (first letters given) / Standard / No hints, applied from the next puzzle.
12. **[6] After the solve, Undo, Hint and Check stay live but do nothing.** Evidence: after closing the card all three are enabled and visible; a Hint tap changes nothing (`playtester-after-close-360.png`). Fix: add `.cn-done .pz-tools` to the `display:none` list at index.html:112.

**Further nits:**
- On desktop the first key fades the whole band from opacity 0.43 back to 1 over 200 ms, although the band does not fold at ≥1180 px. Guard `L.expose(X.header…)` at index.html:3390 with `if (innerWidth < 1180)`.
- The Start again Undo chip (`.cn-chip`, index.html:118, `top:-54px`) covers the sheet's bottom-right square for 10 s at 360×640.
- The cursor stays navy on the last square through the light moment and on the "Show the answers" side.
- The card's stat values show the final number for one frame, then roll up from 0:00 (908 ms "0:03", 925 ms "0:00"; core `shell.win`).
- ★41, core-side: add `.pz-key{transition-duration:.12s}`.
- C13: Reveal word and Check grid change every square in one frame. A 40 ms per-square stagger along the word would show cause and effect; brief §3.7 keeps hints still, so this is the owner's call.
- 48: Help has no worked example. Add one to `text.help[0]` that is not an answer in any week, for example "A clue like ‘Sleek swimmer under the jetty’ (5) is OTTER."
- 44: there is no sound at all (BUILD-NOTES deviation 4).
- C18: there is no idle cue. One 1 s pulse on the first empty square after 5 s, shown at most twice, would teach "tap here".
- C31: there is no `#hash` replay (stretch; gifts are codes by design).
- QA: the house card's copy button is labelled "Share", so the generic step's `/copy/i` finds nothing. That is a harness note, not a page bug.

## What a player feels (PLAYTESTER)

It is easy to get going. On a phone it takes two taps to place the first letter: a square, then a key. The current word is obvious, and the direction model behaves:
- a second tap or a tap on the clue bar switches direction;
- typing skips filled squares and jumps to the next unfinished word;
- Backspace steps back before it clears, and nothing ever typed into a word I did not choose, except through the ghost tap in fix 1;
- Check, Hint and Reveal are honest and quiet, and a full but wrong grid says so without any glow;
- reloading returns to the saved board, and next Monday brings week 2.

The gift loop is the best part of the page. The maker writes a code into a message. A cut code, a typo and junk each get a plain, specific error. An email-quoted code wrapped at 60 characters opens to an envelope reading "To Sam · Small things · 6 words · from Jo". The receiver's solve ends on "Dear Sam, … Jo" with "Write one back" as the primary button.

**The moment of delight is the turn.** The sheet lights up, the setter's note shows through, and the paper turns to Teodor's handwritten note about TIDE, a word you have just typed (`playtester-back-700ms-360.png`). It is worth the wait.

What spoils it:
- **Lost and stray letters on the phone keyboard** (fix 1).
- **No redo on touch** (fix 2).
- **A result card that hides its numbers on 640 px phones** (fix 4).
- **A first frame that never says "fill the grid"** (fix 7).
- **A show-through that is readable before the turn**, which gives away the signature beat (fix 8).

There are no streaks, countdowns or guilt anywhere.

## Quality bar (this lens's rows)

| # | ★ | Lens | Status | Evidence |
|---|---|---|---|---|
| 4 | ★ | P | PASS | Emulator anon and owner: typed 33 letters → solved, card, Share → "Copied", no URL, 0 errors, axe 0 (run look-jvIdzz) |
| 21 | | P | PASS | Win is `fill === sol` (engine `settle`); a solved save reloads as solved ("Next crossing Monday", emulator step 14) |
| 22 | | P | PASS | Reload mid-puzzle keeps 5 moves and the wrong mark; the save holds the timer, the puzzle key and core's gen stamp `"gen":"1d0tffm.2"` |
| 24 | | P | PASS | A wrong letter makes Hint run Check on that word; otherwise one letter (a crossing square first), then the word; copy nits in fix 10 |
| 26 | ★ | P | PASS | One Tab stop, arrows move, value-first names; keyboard-only solve at 1240; the smoke FAIL was a select, not a move |
| 28 | ★ | P | PASS | No drags; tap-only solves at 360 and 390 (local touch and emulator) |
| 34 | | P | PASS | Timer pref off by default; no countdown; time appears only on the card |
| 38 | ★ | P | FAIL | Core-side root (index.html:3140, click commit): two-thumb 0/20, 20 px slide 0/1, ghost letters in 5 of 6 weeks; page workaround verified (fix 1) |
| 40 | | P | PASS | 20 key taps → 20 letters (332 ms, local touch); 20 clicks → 20 moves in the real viewer |
| 41 | ★ | P | FAIL | Core-side: pz-words key transform transition 0.42 s on every press (index.html:3108); state, feedback and blocking are otherwise fine |
| 42 | | P | PASS | Breath 120, card 916 ms, 0 animations after; Reveal path has no halo and says "Solved with help" |
| 43 | ★ | P | FAIL | Undo unlimited and labelled, Start again has a 10 s chip; no redo on touch; keyboard redo dies on toolbar focus |
| 44 | | P | FAIL | No sound at all (BUILD-NOTES deviation 4) |
| 45 | | P | PASS | Checking is opt-in; "1 letter needs another look." plus a dashed mark; the full-grid line is truncated at 360 (fix 5) |
| 47 | ★ | P | FAIL | Every week is 9 clues and 33–45 letters with flat difficulty; a stranger needs well over 60 s |
| 48 | | P | FAIL | Rules are 71 words (fine) but Help has no worked example |
| 49 | | P | FAIL | `assist` is set in CONFIG only; the player has no lanes |
| 50 | | P | FAIL | No help offer of any kind in GAME |
| 51 | | P | PASS | Reload lands on the saved board; a solved week shows the back and "Next crossing Monday"; the next Monday brings week 2 |
| 66 | ★ | P | PASS | Opt-in Share: "Crossing Notes · Merrin Reach · Week 1 / ▁▂▂▃▄▅▅▆▇█ 0:03 / no hints · @puzzle"; no URL or letters; the gift share has no title |

## Premium craft (this lens's rows)

| # | Level | Status | Evidence |
|---|---|---|---|
| C02 | must | PASS | Ready 342–637 ms (emulator); the first tap enters play on the tapped square |
| C03 | must | FAIL | 25 words above the fold at 360, but no goal line (the hook is story only) |
| C11 | must | PASS | `.is-down` lands on pointerdown within one frame (16 ms) and the 2 px key ledge drops at once; the cursor fill is instant |
| C13 | must where it applies | FAIL | Reveal word and Check grid change many squares in one frame |
| C14 | must | PASS | `tabular-nums` on the read-out and stats; the stats roll in about 200 ms (one-frame flash first, nit) |
| C15 | must | FAIL | Breath 120 ms and focus to Share / "Write one back" pass; the card at 916–917 ms is over 900 |
| C16 | must | PASS | No particles; 0 animations at 1.5 s; a tap at 313 ms brings the card 16 ms later |
| C17 | must | PASS | Unlimited labelled undo ("Undo B in 1 Down"); the Start again chip restores the board within 10 s |
| C18 | must | FAIL | No idle cue; a crossword cannot be solved in 30 s without reading |
| C19 | stretch | PASS | Hint names the word, gives a crossing letter first and the whole word last; Reveal skips ahead |
| C29 | must | PASS | No energy, streak or countdown; "The backs so far 1 of 6" is a collection, not a threat |
| C31 | stretch | FAIL | A spoiler-free share line, but no `#hash` replay |

LENS VERDICT: NO-GO
