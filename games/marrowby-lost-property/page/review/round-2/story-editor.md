# Critic report: Marrowby Lost Property (New) — NO-GO (partial verdict: STORY EDITOR lens only)

**Page:** /home/user/puzzle/games/marrowby-lost-property/page/index.html · **Evidence:** /home/user/puzzle/games/marrowby-lost-property/page/review/round-2/evidence/evidence.json, plus my own file:// Playwright runs (scripts and logs in /tmp/claude-0/s/745098434361/scratchpad/critic-marrowby-lost-property-r2-story-editor/: flows.mjs with the flows full3, skip1, short1, short3, off1, off3, reveal1, practice, notyet1, journal1 and fast1; kbd.mjs; undo.mjs; unsolve.mjs; reorder.js; hints.js; verify-order.js) · **Lenses:** STORY EDITOR (§3.3) only · **Date:** 2026-12-11
**Scores:** story musts 18/19, stretch 2/3 · quality-bar rows on story strings (11, 16, 57, 62, 63, 64, 66): 7/7 PASS · ★, non-★ and craft totals belong to the other lenses
**Verdict:** NO-GO, partial: this covers this lens's gate only. All twelve round-1 fixes held, and the writing is still the best in the house. One must row fails (S16). Because counterfoil cards are now non-modal, they queue: a player who plays past a card meets a stack of cards at the solve. An Undo or a tap during that stack loses shift 1's ending for good, while the result says "Every hook is right".
**Core-side (not counted):** none. The page's CORE-WORKAROUND for the Story so far count holds ("7 of 7").
**Owed before public release:** none from this lens.

Seals hold (JUDGE risk 4):
- `node authoring/seal.js --check`: 6 ok, 0 problems.
- `test/run.js --quick --no-browser`: 228/228.
- index.html has 0 hits for 14 ending phrases, including "whoever comes next", "That's you", "passenger", "Spring, perhaps", "pigeons", "That was for me", "first train", "Water them on Thursdays" and "Ticket E is Marsh".
- Before the solve, the live region carries only the beats and `sceneAlt`. `__qa.answer` returns selectors and tap counts only. The share line names no one.

## Previous fixes

| R1 fix | Status | Evidence on the round-2 page |
|---|---|---|
| 1 "Sign for it" keeps the page open; sign-offs on their own line | HELD | full3 log: 1.2 s after Sign, the page still reads "…Leave something for the next one. — O. Marsh, night clerk, last shift. RECEIVED BY you [Close the logbook]" (`story-editor-sign-stays.png`). Tag 5 and the lamp row read "you" after Close. |
| 2 Skip story keeps the last page and the sign line | HELD | skip1: Story so far holds both last-page paragraphs and "RECEIVED BY [Sign for it]". Signing there turns tag 5 into "seed tray you" (`story-editor-skip-journal.png`). |
| 3 "Casebook, week {n}" | HELD | The result button reads "Casebook, week 50" (week 10 on a fake date). |
| 4 Kicker "Morning · {label}" | HELD | "MORNING · SHIFT 1" and "MORNING · THREE HOOKS" (practice log). |
| 5 Counterfoil scene line is screen-reader only | HELD | `game.js:221` has class `sc pz-sr`. `page/shots/story-counterfoil.png` shows no italic scene line, and the spoken text keeps it. |
| 6 "Write it in" | HELD | full3: after [Write it in], the result shows "Left on the next shift's first page.". |
| 7 Story so far cleanup | HELD | One name per entry ("Priya's birthday cake survives the night."). The open log "The clerk before you has gone home." no longer repeats the recap. The player's line is in the italic hand (journal1 log: `italic Newsreader`). Contents reads "Story so far 7 of 7". |
| 8 Tomasz's promise | HELD | tomasz-1 ends "…and promises you a tune." `next` and tomasz-2 pay it off. |
| 9 "Practise first" | HELD | 14 characters; on the first frame, in How to play and in the Contents. |
| 10 Shift 3 on stage | HELD | full3 and short3: the last card shows "RECEIVED BY O. Marsh". After Close, tag 5 reads "suitcase O. Marsh [out]" and the polite region says "The last lamp goes out." (`page/shots/story-shift3-page2.png`, `result-shift3.png`). |
| 11 Short mode sets up the sign line | HELD | short1: "Dawn. Four owners came to the window. The seed tray waits on the sill for a name." over "RECEIVED BY [Not yet] [Sign for it]". |
| 12 Provenance moved into How to play | HELD | The help text reads "A solver checks every shift and makes the weekly casebook, so there is one answer and you never need to guess." The credits read "Credits: words and drawings by the @puzzle house. Fonts: …" (92 characters). |
| Nit: "none of five home" | HELD | The rail reads "none of five home" and then "one of five home". |
| Nit: Marsh named in the recap | HELD | "Your first shift: five lost things, O. Marsh's careful logbook, and one ticket with no name." |
| Nit: no seal band on the practice page | HELD | `sl.hidden` unless a beat is sealed (`game.js:160`). |
| Nit: the Short journal keeps the signature | HELD | short1 journal: the last page whole, then "You signed for the seed tray…". |

**Declined items.** I accept all three:
- No "Leave a line" on shift 3: no next shift exists to read it, and "The logbook has blank pages." is the soft door.
- The teach verbs (strike and ring): they name the look.
- The serial start date: the owner's call.

**Regressions the fixes introduced:**
- **R1, from the non-modal cards (P4/P10):** cards queue behind an open card, and finale does not recheck the board. This causes fix 1 and fix 2, and S16 fails.
- **R2, from the row reorder:** under shift 3 line 3, the rows now read Priya above Noor, against both the sentence and the time order (fix 4).
- **R3, made worse by non-modal cards:** the start card can play after the counterfoils, or under the last page (fix 3).

## The reorder check (owner's question)

Every logbook line still reads naturally. The reorder changed only `sets` and no line text. Round 1 also rewrote shift 1's l3 and l4 and cut l8.
- The new l3 and l4 ("His was my second find, in carriage 2, under the seat.", "Hers fell there: my third find.") continue Marsh's "First find of my ~~last~~ shift" count in her own voice. They are good clue writing.
- `reorder.js` maps every unit beat to the owner the solver puts on that hook. All 15 counterfoils are correct (Abara 1, Tomasz 2, June 3, Priya 4, Ticket E 5; Lindqvist 1, Ticket E 2, Kofi 3, Wen 4, Tomasz 5; Noor 1, Abara 2, Priya 3, June 4, Ticket E 5).
- Every counterfoil pays off its line:
  - "in one piece" leads to "Still in one piece";
  - 41 herons become 42;
  - "still blinking" becomes "blinks at you twice";
  - "Somebody's mum keeps bees" becomes "My mum's bees";
  - "tea goes cold" becomes "cold as usual";
  - "still not raining" becomes "That's twice";
  - the booking-hall echo becomes the dawn tune.
- The sealed keys depend on hook, not row, so all 6 endings still open.
- One line got worse. The rows a line opens come in board order (`Engine.lineValues`, engine.js:358). Under shift 3 line 3 ("Noor is on nights… Hers turned up before Priya's.") they now read **Priya / Noor**. That contradicts both the sentence and the order of the finds (`story-editor-shift3-line3-rows.png`). In round 1 they read Noor before Priya.
- Every other two-row line keeps either the sentence order or the time order, and shift 2 line 8 improved. Fix 4 restores line 3.

## Top fixes (by player impact)

1. **[1 · S16, S10; cross-lens 21, 42] Solving while a counterfoil is still up stacks every later card in front of the morning. An Undo or a tap during that stack loses the shift-1 ending for good, while the result says "Every hook is right."**
   - What happens:
     - Cards are now non-modal, so a player can keep marking past one. The later cards wait their turn (`game.js:213`). In my kbd.mjs run, 5 cards were still queued when the board was solved, and `__qa.state` stayed "playing".
     - `finale` is chained to `Promise.all(ps)` (`game.js:199`) and never rechecks the board (`game.js:282`).
   - Evidence: undo.mjs solved the board with cards pending, pressed Undo, then closed the 5 cards. The result:
     - The result reads "MORNING · SHIFT 1 / All home / Every hook is right. The logbook agrees." while the rail says "four of five home" and tag 3 has no tick (`story-editor-undo-after-solve.png`).
     - No last page and no Sign for it appear.
     - The save holds `{"d":1,"k":null}`, so Story so far can never open dawn-1. The journal ends at "June's red glove goes home…".
     - unsolve.mjs gives the same result with an extra Enter instead of Undo.
     - A reload brings the board back as "playing", so the shift can be solved again, but no player would know that.
   - Fix (page/src/game.js, then `assemble.mjs`):
     - (a) Add `won` to the `let` list at :24. Reset it in `openEp` at :151 (`… En.isSolved(puz, prev); won = 0; hint = null; …`).
     - (b) At :199, replace `if (En.isSolved(puz, s)) Promise.all(ps).then(() => finale(rv));` with `if (En.isSolved(puz, s)) { won = 1; shell.bindHistory(null); hs.hidden = true; Promise.all(ps).then(() => finale(rv)); }`.
     - (c) Change `done ||` to `done || won ||` in the undo and redo handlers at :34, `onAction` at :80, `commands` at :81, `hintStep` at :248 and `askReveal` at :264.
     - (d) At :282, use `if (done || !En.isSolved(puz, hist.state)) return;`.
     - (e) Let only one card wait at a time. At :193, use `const evs = En.events(puz, was, s); if (cardCur && evs.some((e) => e.on == 'unit' || e.on == 'solved')) cardCur.end('g');` and loop over `evs`. A card the player has played past closes as "Go on", and its text stays in Story so far.
   - Verify:
     - Rerun /tmp/claude-0/s/745098434361/scratchpad/critic-marrowby-lost-property-r2-story-editor/undo.mjs and kbd.mjs.
     - Expect: Undo is disabled once the board is solved; "cards still queued after the solve: 1"; then the last page and Sign for it; the journal holds dawn-1.

2. **[3 · S16] A keyboard or screen-reader player cannot close a counterfoil from the board, and newer counterfoils are neither shown nor read while one waits.**
   - Evidence (kbd.mjs):
     - "after Escape with focus on the board: card The seed tray".
     - It takes "Tabs from the board to the card: 6".
     - Once the first counterfoil (No. 4) was left open, the polite region only read cell names ("footbridge, hook 3, chosen…"). Cards 2–5 were silent until each was cleared.
     - Cause: `d.onkeydown` sits on the card (`game.js:235`), and focus never enters it.
   - Fix:
     - At `game.js:204`, add `D.addEventListener('keydown', (e) => e.key == 'Escape' && cardCur && !D.querySelector('dialog[open]') && cardCur.end('g'));`.
     - Delete the `d.onkeydown` line at :235.
     - With fix 1(e), each new counterfoil replaces the old one and is announced when it arrives.
   - Verify: kbd.mjs prints "card null" after the board-side Escape, and every counterfoil's text reaches the polite region in turn.

3. **[7 · S06, S02] The start card can arrive after the counterfoils, or under the last page.**
   - It waits for 700 ms with no pointer down (`game.js:203`). A player who never pauses that long gets No. 4, 2, 5, 1 and 3 first. "Your first night at Marrowby Halt…" then opens beneath "The last page", and its announcement is lost to "Morning…".
   - Evidence: fast1 log; `story-editor-start-card-under-last-page.png`. After the result, the card is still in the DOM: `at result: card {"text":"THE SEED TRAY …"}`.
   - Fix: at `game.js:193`, right after fix 1(e), add `if (evs.length && !begun) { clearTimeout(st); armed = 0; begun = 1; ps.push(tell('start')); }`. The opening then always comes before the first counterfoil, and never after the solve.
   - Verify: `node flows.mjs fast1 out` logs THE SEED TRAY as its first CARD and "card null" at the result.

4. **[7 · reorder] Shift 3 line 3 opens its rows as Priya above Noor. The line says Noor's came first.**
   - Evidence: `story-editor-shift3-line3-rows.png`; reorder.js prints "line 3 … opens: Priya / Noor".
   - Fix: in story.js:196 (index.html:398), set `owner: ["June", "Noor", "Priya", "Ticket E", "Mr Abara"],`. verify-order.js confirms:
     - `Engine.lint` returns `[]` and `rowFault` returns null;
     - no owner shares a row index with the item or place on its hook;
     - line 3 opens "Noor / Priya";
     - the solution key is unchanged ("1:BIKELAMP:NOOR:SIGNALBOX|…"), so the seals still open.
   - Verify:
     - `node authoring/seal.js --check` gives 0 problems.
     - Run `test/run.js`. If the diff is row order only, run `--update-goldens`.

5. **[7 · S21] The Contents says "Signed for" on shifts nobody signed.**
   - It shows on shift 1 after "Not yet" or Reveal, and on shift 2, which has no signature at all. Meanwhile Story so far still offers "Received by ____ [Sign for it]".
   - Evidence: notyet1 log ("Night shift 1 · The seed tray Signed for", with "RECEIVED BY Sign for it" in the journal); reveal1 log; full3 log ("Night shift 2 · The sun hat Signed for"). Cause: `engine.js:545` shows `ui.shiftSigned` for every finished shift.
   - Fix: in story.js:34 (index.html:236), set `shiftSigned: "All home"`. It is 8 characters, true on every path, and echoes the win title.
   - Verify: after Not yet, after Reveal, and for shift 2, the Shifts rows read "All home".

6. **[7 · S22] At the signature, the canopy tag still reads "Ticket E" while the page reads "Received by you".** It changes only after Close the logbook (`story-editor-sign-stays.png`: tag 5 "seed tray Ticket E" under "RECEIVED BY you").
   - Fix: in `game.js:307`, after `signed = 1;`, add `B.sg = 1; draw();`. The "you" then inks on the line and appears on the lit tag above it at the same moment. This is the game's best beat, echoed in the lamp.
   - Verify: a screenshot 300 ms after Sign shows tag 5 as "seed tray / you" while the page is open.

**Further nits:**
- Each counterfoil's spoken text has a double full stop ("Priya comes to the window.. Priya lifts…"). Strip the trailing "." from `scene` before the join at `game.js:227`.
- After "Not yet", the result does not say where the sign line waits. Show `U.lastPageKept` when `ep` has a player sign and `B.sg != 1` (`game.js:329`).
- In Story so far, the player's own line ("The kettle sticks. Thump it twice.") sits in the same hand as "You signed for the seed tray…" with no label (`story-editor-journal-end.png`). A `pz-sr` "Your line:" and a small gap would make clear who wrote it.
- The Contents row stays "Practise first · New" after all three shifts. Once a night shift is done, label it with the practice's title, "Three hooks".
- Each shift's title names its Ticket E item ("The seed tray", "The sun hat", "The suitcase"). From shift 2 on, the start card all but gives away that pairing. It is thematic, and the owner's call.
- "A solver checks every shift" could be read as a person. "A computer solver…" (+1 word) removes the doubt.
- The practice's ending sits under the kicker "The last page", but it is a torn practice page. It is harmless.

## Story (STORY EDITOR)

**Logbook lines and counterfoils.** The round-1 fixes all held, and the story now reaches the player the way it was written. The logbook lines are still fair clues and character writing at once. The reorder did not cost a single pay-off: all 15 counterfoils land on the owner their hook holds, and each answers its line.
- Priya's "in one piece" comes back as a slice with the candle in it.
- Kofi's 41 herons become 42.
- Noor's "still blinking" lamp winks.
- Mr Abara's dry rain joke runs through two shifts.

**Shift 1's new lines.** They now count "first find… my second find… my third find" in Marsh's voice. That makes shift 1 quicker without going flat. The ~~last~~ in line 1 still carries the double meaning.

**"Sign for it".** Fixed, this is now the moment the game is built around. The page holds. Marsh's "— O. Marsh, night clerk, last shift." sits on its own line, and "you" inks underneath it in the same hand. Tag 5 and the lamp row then read "you" beside four owners, under the one lamp that stays lit. It lands as a welcome, not a gimmick, and fix 6 would make the canopy answer at the same instant.

**Shift 3.** It closes on "Received by O. Marsh", the last lamp going out and "The last lamp goes out." in the live region, in Full and in Short. "'Forty years I've watched the 06:12 leave… and never once got on it.'" is still the line players will quote.

**Skip story, Short and Off.** All three now keep the last page and the signature in Story so far.

**Where it breaks.** The non-modal cards, the owner's ruling against blocking play, were built as a queue. A player who does what non-modal invites, and keeps solving, meets five counterfoils back to back before the morning. If they touch the board during that stack (Undo is the natural "did it register?" reflex), they lose the ending and the signature entirely, under a result card that says every hook is right. Fixes 1–3 keep the ruling (play is never blocked) and make the story land anyway.

## Quality bar (story strings only)
| # | ★ | Lens | Status | Evidence |
|---|---|---|---|---|
| 11 | ★ | S | PASS | name-lint: no third-party names on 15 surfaces. I read every CONFIG string and all 6 sealed endings: none. |
| 16 | | S | PASS | name-lint: no health or brain claims, scarcity or email field; none in the story text either. |
| 57 | ★ | S | PASS | The player's line: `textContent`, maxlength 90 and slice(0, 90) (game.js:337-338), kept on the device, never shared. Compliance owns the rest of the row. |
| 62 | ★ | S | PASS | `<title>` "Marrowby Lost Property": 3 words, the coined name only. |
| 63 | ★ | S | PASS | claude:search: 3 sentences, 490 characters. It names the counterfoils and the lamps-out moment, never the twist. |
| 64 | ★ | S | PASS | matrix-anon-light-360.png and first-390x844-light.png show the hook, goal and teach only; no card, no ending text. |
| 66 | ★ | S | PASS | Share: "Marrowby Lost Property · Shift 1 · 0:05 · no hints · all five home" plus bars. No hook, person, item or signature (full3, reveal1 and practice logs). |

## Story (S01-S22)
| # | Level | Status | Evidence |
|---|---|---|---|
| S01 | must | PASS | Present tense, second person, British spelling, no "!"; "with help" on the helped line, the hint moves and Reveal. The provenance is now a plain How to play sentence. |
| S02 | must | PASS | Beats are keyed to start, unit, progress 0.5, mistake, hint, solved and revealed. No timer beats. The order slip at speed is fix 3. |
| S03 | must | PASS | The first frame shows the board, the hook (12 words), the goal and the teach line, with no card (matrix shots). |
| S04 | must | PASS | count.js: hooks 12/10/11 words; cards ≤ 42 words and ≤ 211 characters; endings 52/42/60 words on 2 cards; recaps ≤ 16 words; lines ≤ 85 characters; story words per shift 300/329/332; every button ≤ 18 characters. |
| S05 | must | PASS | "Five lost things hang at Marrowby Halt tonight. One has no name.": a concrete place, one oddity, no question, no twist. |
| S06 | stretch | FAIL | Played past a card, the counterfoils stack five in a row before the morning (kbd.mjs). The start card can trail the ending (fast1). Fixes 1 and 3. |
| S07 | must | PASS | Shift 1 plants "~~last~~", "if you read it carefully" and "Don't let anyone talk you out of it". Shift 3 plants the cottage gate, "Spring, perhaps", "never…" and line 9. |
| S08 | must | PASS | The lamps douse first, then at most 2 last-page cards. No answer mid-puzzle. Marsh is known from shift 1. |
| S09 | must | PASS | Title, claude:search, first frame and share are twist-free. 0 ending phrases in index.html (grep). |
| S10 | must | PASS | Each ending closes its hook and returns to the hooks and the sill, with a soft door ("Next shift…", "The logbook has blank pages."). After Reveal, a quiet one-card ending with no sign line. The broken path is under S16. |
| S11 | stretch | PASS | One wistful, dry register. Hints and errors are plain ("Something on the board disagrees with the logbook."). |
| S12 | must | PASS | Names from many cultures, no phonetic accents. Age, widowhood and the hospital job are colour, never clue or twist. |
| S13 | must | PASS | All-ages, a fictional halt, no real brands or places. |
| S14 | must | PASS | name-lint is clean. The deduction UI is a logbook and hooks. |
| S15 | must | PASS | Skip story on the start card and every counterfoil. Full/Short/Off in Settings and Story so far. Skip, Short and Off keep the last page and the sign line (skip1, short1, off1 logs). |
| S16 | must | FAIL | Escape from the board does not close a card (6 Tabs to reach one). Newer counterfoils wait unannounced. Solving with cards pending, then Undo, gives "Every hook is right" with no ending (`story-editor-undo-after-solve.png`). Fixes 1 and 2. |
| S17 | must | PASS | sceneAlt dawn, keep, window, empty and the new out ("The last lamp goes out.", full3 and short3 logs). Reduced motion uses still(). |
| S18 | must | PASS | `textContent` throughout. `~~x~~` renders as `<s>` with "crossed out:" (first-frame text "my crossed out: last shift"). The spoken card text strips the tildes. |
| S19 | must | PASS | engine-test: "story never reaches the solver: identical puzzles in full, short and off". |
| S20 | must | PASS | test/run.js `--quick --no-browser`: Story validation 38/38 and Sealed endings, opened 25/25 (228/228 overall). Story faults go to the error box with Copy for Claude (`game.js:22`). |
| S21 | must | PASS | "Morning · Shift 1", "Casebook, week 50", "Write it in". Errors say what to do next ("Look at that hook again."). Empty states read "Nothing yet." The "Signed for" mislabel is fix 5. |
| S22 | stretch | PASS | A specific detail per beat (the candle in the slice, page 212, the W as big as the form). Marsh's crossings-out and trailing "…". The endings land "welcome" and "release". |

LENS VERDICT: NO-GO
