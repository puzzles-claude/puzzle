# Critic report: Marrowby Lost Property (New) — GO (partial verdict: STORY EDITOR lens only)

**Page:** /home/user/puzzle/games/marrowby-lost-property/page/index.html · **Evidence:** /home/user/puzzle/games/marrowby-lost-property/page/review/round-3/evidence/evidence.json, plus my own runs. Scripts and logs are in /tmp/claude-0/s/745098434361/scratchpad/critic-marrowby-lost-property-r3-story-editor/:
- `flows.mjs` flows: full3, skip1, short1, short3, off1, off3, reveal1, practice, notyet1, journal1 and fast1.
- `cards.mjs` (keyboard, one-card model), `carry.mjs`, `escpage.mjs`, `escpage-ax.mjs`, `ax.mjs`, `leak.mjs`, `help.mjs`, `mistake.mjs`, `wide.mjs`, `lvfold.mjs`, `reorder.js`, `verify-order.js` and `count.js`.
- `steps-story.js` in the real viewer on ports 6165/6166 (`emu-story.log`, PASS).

**Lenses:** STORY EDITOR (§3.3) only · **Date:** 2026-12-11
**Scores:** story musts 19/19 · stretch 3/3 · quality-bar rows on story strings (11, 16, 57, 62, 63, 64, 66): 7/7 PASS. The ★, non-★ and craft totals belong to the other lenses.
**Verdict:** GO, partial: this verdict covers only this lens's gate.
- Every round-2 fix held, and S16 and S06 now pass.
- No story row fails.
- The three remaining fixes are real but are not gate failures:
  - a screen reader reads shift 3's finale as "Atap on the glass" (core-side cause, page-side fix);
  - Escape on a first last page hides the series climax without saying where it went;
  - the "Leave a line" field sits below the result sheet's fold on phones.

**Core-side (not counted):**
- pz-story's chapter drop cap (`.pz-chap p:first-of-type::first-letter{float:left…}`, index.html:3109) joins a one-letter first word to the next word in Chrome's accessibility tree. Fix 1 works around it in the page's words.
- pz-story's `journalItem` count reads "Story so far 0 of 7" in Short and Off modes, although the page's journal holds every recap, last page and sign line. This belongs to core 0.2.1's story-count item.
- The story CORE-WORKAROUNDs are marked in the GAME banner and safe on 0.2.1:
  - the sign on a plain-text ending (SG);
  - Short opening the sealed beat;
  - the journal sign line;
  - `Y.chapter` words;
  - the count fix, guarded by `Y.version == '0.2.0'`.

**Owed before public release:** none from this lens.

Seals hold (JUDGE risk 4):
- `node authoring/seal.js --check`: 6 ok, 0 problems.
- `test/run.js --quick --no-browser`: 230/230, including Story validation 38/38 and Sealed endings, opened 25/25.
- index.html has 0 hits for 15 ending phrases ("whoever comes next", "That's you", "passenger", "Spring, perhaps", "pigeons", "That was for me", "first train", "Water them on Thursdays", "Ticket E is Marsh", "never once got on it", "Marsh aboard", "cottage light is on", and others).
- `leak.mjs` scanned the DOM (scripts excluded), the live regions, `__qa` (with `answer()` called) and both storages, at load and one move before the solve: 0 hits.
- The share line names nobody.

## Previous fixes

| R2 fix | Status | Evidence on the round-3 page |
|---|---|---|
| 1 Solving while cards wait; Undo loses the ending | HELD | cards.mjs, keyboard only, never closing a card: "max cards on screen at once: 1". At the solve, 1 card (No. 3) shows, "Undo button disabled: true", and Ctrl+Z plus Enter on the last cell leave it unchanged. Escape opens the last page, then Sign for it; the save reads `{"d":1,"sg":1,"o":[3,1,4,0,2],"hasKey":true}`. `finale` rechecks the board (index.html:3641). See `story-editor-final-card-input-off.png`. |
| 2 Escape from the board; newer counterfoils unread | HELD | "Escape with focus on the board closes it: true", and focus stays on "platform bench, hook 4, chosen…". "Tabs from the cell to the card: 4" (6 in round 2). Each counterfoil reaches the polite region when it arrives (moves 22, 24, 26, 28 and 30 in the log). |
| 3 Start card trails the counterfoils | HELD | The first card is "The seed tray" in cards.mjs, fast1 and the real-viewer run. fast1 logs "at result: card null". On a next-day shift 2, the start card carries the recap first (`story-editor-start-recap-carry-shift2.png`). |
| 4 Shift 3 line 3 opens Priya above Noor | HELD | off3 logs "Noor is on nights… => Noor / Priya" (`story-editor-shift3-line3-rows.png`). The key is unchanged and seal --check reports 6 ok. |
| 5 "Signed for" on unsigned shifts | HELD | The Shifts rows read "All home" after Sign (full3), after Not yet (notyet1), after Reveal (reveal1) and for shift 2. |
| 6 Tag 5 lags the signature | HELD | "after Enter on Sign: … tag 5 '5 seed tray you'" while the page is still open (cards.mjs). In the real viewer, step 11 reads `{"line":"RECEIVED BY you","tag5":"5 seed tray you"}` (`story-editor-signed-tag-you.png`, `story-editor-viewer-signed.png`). |
| Nit: double full stop in spoken counterfoils | HELD | The polite region reads "…No. 4. Priya comes to the window. Priya lifts…" |
| Nit: after Not yet, say where the sign line waits | HELD | The notyet1 result reads "…Priya The last page is in Story so far. Time…" |
| Nit: the player's line has no label in Story so far | HELD | It has a hidden "Your line for the next clerk:" label and a visible gap (journal1). |
| Nit: the Contents practice row | HELD | It reads "Three hooks · New" once a night shift is done (full3). |
| Nit: "A computer solver" | HELD | How to play reads "A computer solver checks every shift and makes the weekly casebook, so there is one answer and you never need to guess." |

**Declined items in this lens:**
- **The practice ending's "The last page" kicker:** I accept the decline. It is a torn practice page and does no harm.
- **The Ticket E titles (owner's question): KEEP.** The titles name the night's object, never its owner and never the twist.
  - In order they read seed tray, sun hat, suitcase: a life packed for leaving. That is the series' spine.
  - Shift 3's own hook already names the suitcase.
  - A player who guesses "the title is Ticket E's" still needs the lines to place it: selfTest proves every line is needed in all three shifts.
  - If the owner wants no meta-hint at all, change only the start card's heading and keep the titles in the Contents. At src/game.js:257 (index.html:3621), replace `nm || ep.title` with `nm || (no(ep) ? fmt(U.night, { n: no(ep) }) : ep.title)`.

**Regressions the round-2 fixes introduced:** none found. The two defects in fixes 1 and 3 below predate round 2:
- "Atap" is already in round 2's own full3.log.
- The last-page Escape path has not changed.

## Top fixes (by player impact)

1. **[3 · S16, S18 (screen reader); core-side cause] The finale's first words reach screen readers as "Atap on the glass".**
   - Evidence:
     - `escpage-ax.mjs` read Chrome's accessibility tree on shift 3's real last page: `StaticText: Atap on the glass: Marsh, in the sun hat`.
     - `ax.mjs` gives the same sentence without the drop cap as "A tap on the glass…".
     - `initial-letter` merges the words too (ax2.mjs).
     - The page looks right (`story-editor-dropcap-a-tap.png`); only the spoken text is broken.
     - No other last page starts with a one-letter word.
   - Fix (page words, no core edit): in authoring/endings.js, `suitcase.dawn-3.text`, replace "A tap on the glass: Marsh, in the sun hat." with **"Two taps on the glass: Marsh, in the sun hat."**
     - It is the same 10 words, so card 1 stays at 29 and the ending at 60.
     - It echoes the teach line, "Two taps ring it."
     - Then run `node authoring/seal.js`, then `node authoring/seal.js --check`, rebuild (story.js changes the `dawn-3` sealed text at index.html:450), and run `test/run.js`.
     - File against pz-story 0.2.1: the chapter drop cap must not join a one-letter word to the next word for assistive technology.
   - Verify: `node escpage-ax.mjs out` prints "StaticText: Two taps on the glass…".

2. **[7 · S10, S22; JUDGE §3.9, §3.11 carry-over] On phones, "Leave a line for the next clerk" sits under the result sheet's action rows.**
   - Why it matters:
     - The field answers the ending's last instruction, "Leave something for the next one."
     - A player who doesn't scroll the sheet never leaves a line, so shift 2 never shows Marsh's pencilled "Noted.". That note plants shift 2's mystery.
   - Evidence: lvfold.mjs measured the field against the action rows on the shipped page:

     | Frame | Field bottom | Actions top | Field |
     |---|---|---|---|
     | 360×640 | 545 | 514 | hidden |
     | 390×592 (owner viewer) | 533 | 466 | hidden |
     | 390×551 (anon) | 523 | 425 | hidden |
     | 390×844 | 709 | 718 | in view |

     In the real viewer the field is fully hidden (`story-editor-viewer-result-leave-line-hidden.png`).
   - Fix: at src/game.js:372 (index.html:3668), replace `pre.before(f)` with `d.querySelector('.lr').after(f)`. The field then sits right under the lamp row that reads "you".
     - A scratch copy was in view in all four frames (422<514, 410<466, 400<425).
     - Trade-off: the figures move under the field and show as a sliver at 390×551 (`story-editor-PATCHED-leave-line-under-lamps-390x551.png`). Art director to confirm.
     - Fallback if they object: `d.querySelector('.pz-stats').after(f)`. That is in view only at 360×640 and 390×844 (`story-editor-PATCHED-leave-line-after-stats-viewer.png`).
   - Verify: `node lvfold.mjs` prints IN VIEW for every frame.

3. **[7 · S10, S15; round-2 ruling 3 "the ending never lost after … Escape"] Escape (or a back gesture) on a first last page skips page 2, and the result never says where it went.**
   - Evidence (escpage.mjs):
     - On shift 3, Escape on "A tap on the glass…" goes straight to a result that has no "The last page is in Story so far." (`story-editor-esc-skips-page2-s3.png`).
     - The climax, "'That was for me.' She signs below: — O. Marsh, passenger, first train.", is never shown. It survives only in Story so far, and nothing points there.
     - Shift 1 gets the note only because its sign line is still unsigned.
   - Cause: `if(v==null)break` (index.html:3655, src :344) skips the remaining pages. The note's condition (index.html:3662, src :362) knows only Skip story and an unsigned player sign.
   - Fix in src/game.js `finale` and `result`:

     | Where | Change |
     |---|---|
     | :329, after `if (sg && sg.name) B.sn = sg.name;` | add `let cut = 0;` |
     | :344 | `if (v == null) { cut = i < pages.length - 1; break; }` |
     | :347 | `result(m, sg, cut)` |
     | :356 | `function result(m, sg, cut)` |
     | :362 | `(S.sk \|\| cut \|\| (sg && sg.player && B.sg != 1))` |

     The index.html lines are 3649, 3655, 3657 and 3662. On a scratch copy, the shift 3 result then reads "…June O. Marsh The last page is in Story so far."
   - Verify: `node escpage.mjs out` shows the note on shift 3 after Escape.

**Further nits:**
- **Credits:** "CSS art" is builder's jargon. Set CONFIG.text.ui.credits to "Credits: words and drawings by the @puzzle house (MIT). Fonts (SIL OFL): Newsreader, Archivo, IBM Plex Mono." (108 of 120 characters).
- **Shift 1 recap:** it retells the set-up, not what happened. `episodes[1].recap` could read "Your first shift: five lost things, O. Marsh's careful logbook, and a seed tray left on the sill for you." (20 words, 105 characters; a 5-word check against every sealed text, log and sign log finds no overlap). It shows only once shift 1 is done.
- **After Reveal, the five counterfoils are never logged** (`if (rv) continue`, src :221), so Story so far stays at "2 of 7" for good. Logging them silently would keep the owners' stories without a celebration. Owner's call.
- **Short and Off count:** "Story so far 0 of 7" over a full journal is core-side (see above).

## Story (STORY EDITOR)

**The writing.** It is still the best in the house, and nothing in it regressed.
- Every logbook line is a fair clue and a character note at once: Marsh's struck "~~last~~", "~~leaving~~ hoping", "I counted twice", and the "and never…" that trails off.
- All 15 counterfoils land on the owner their hook holds (reorder.js: 15 of 15 OK). Each one pays off its line: the candle in the slice, 41 herons becoming 42, the lamp that "blinks at you twice", "My mum's bees", "cold as usual", "That's twice".
- Caps hold throughout (count.js):
  - hooks 12/10/11 words (64/58/70 characters);
  - start cards up to 39 words;
  - counterfoils up to 42 words and 200 characters;
  - endings 52/42/60 words on 2 cards;
  - recaps up to 16 words;
  - story words per shift 300/329/332.

**The new card model.** It is how the story was meant to arrive:
- The opening card always comes first.
- One card shows at a time, and each is read out when it arrives.
- The board goes quiet at the solve.
- The final counterfoil stands alone before the morning, then the lamps go out in the order the owners came, and the last page follows.
- The real-viewer run confirms the sealed ending opens inside the artifact frame.

**"Sign for it".** It now lands completely. "you" inks on the line under "— O. Marsh, night clerk, last shift." and, in the same instant, the lit tag above changes from "Ticket E" to "seed tray / you". It reads as a welcome, not a gimmick. On a next-day shift 2 the player's own line waits above line 1 with "Noted." in Marsh's pencil.

**Shift 3.** It closes the series: "Received by O. Marsh", the last lamp out, and "The last lamp goes out." spoken, in Full and in Short. "'Forty years I've watched the 06:12 leave… and never once got on it.'" is still the line people will quote.

**What is left.** Three things stand between this and flawless:
- a screen-reader user hears that line's set-up as "Atap" (fix 1);
- a player who presses Escape on its first page never sees "That was for me." (fix 3);
- most phone players never see the field that answers "Leave something for the next one." (fix 2).

## Quality bar (story strings only)
| # | ★ | Lens | Status | Evidence |
|---|---|---|---|---|
| 11 | ★ | S | PASS | name-lint: no third-party names on 15 surfaces; I read every CONFIG string and all 6 sealed endings: none |
| 16 | | S | PASS | name-lint: no health/brain claims, scarcity or email field; none in story text |
| 57 | ★ | S | PASS | Player's line: `textContent`, `maxlength` and `slice(0, mx)` with mx ≤ 90 (index.html:3666-3668), device-only, never shared; the carry-over is textContent (:3595) |
| 62 | ★ | S | PASS | `<title>` "Marrowby Lost Property": 3 words, the coined name only |
| 63 | ★ | S | PASS | claude:search: 3 sentences, 490 chars; names counterfoils and lamps-out, never the twist |
| 64 | ★ | S | PASS | matrix-anon-light-360, matrix-owner-dark-390 and matrix-anon-light-1240 show hook, goal and teach only; no card or ending |
| 66 | ★ | S | PASS | Share: "Marrowby Lost Property · Shift 1 · 0:05 · no hints · all five home" + bars; reveal shows "revealed"; no hook, person or item |

## Story (S01-S22)
| # | Level | Status | Evidence |
|---|---|---|---|
| S01 | must | PASS | Present tense, second person, British spelling, no "!"; "with help" on helped line, hint moves and Reveal; honest "A computer solver…" |
| S02 | must | PASS | Beats on start (first mark), unit, progress 0.5, mistake, hint, solved, revealed; no timer beat; start now always first |
| S03 | must | PASS | First frame: board, 12-word hook, goal, teach; no card (matrix shots) |
| S04 | must | PASS | count.js: hooks ≤12 w/≤70 c; cards ≤42 w; endings ≤60 w on 2 cards; recaps ≤16 w; lines ≤85 c; ≤332 story words/shift; buttons ≤18 c |
| S05 | must | PASS | "Five lost things hang at Marrowby Halt tonight. One has no name.": place, oddity, no question, no twist |
| S06 | stretch | PASS | cards.mjs: max 1 card, start first, cards separated by play; only final card → last page back to back (the ending) |
| S07 | must | PASS | Shift 1 plants "~~last~~", "Don't let anyone talk you out of it"; shift 3 line 8 "never…" and line 9 pay off in dawn-3 |
| S08 | must | PASS | Lamps douse first, then ≤2 last pages; no answer mid-puzzle; Marsh known from shift 1 |
| S09 | must | PASS | Title, claude:search, first frame, share twist-free; 0 ending phrases in index.html; leak.mjs 0 hits |
| S10 | must | PASS | Each ending closes its hook, returns to hooks/sill, one soft door; Reveal gives a quiet one-card ending, no sign; fix 3 adds the signpost |
| S11 | stretch | PASS | One wistful, dry register; hints and errors plain ("Something on the board disagrees with the logbook.") |
| S12 | must | PASS | Many cultures, no phonetic accents; age, widowhood, hospital job are colour, never clue or twist |
| S13 | must | PASS | All-ages, fictional halt, no real brands or places |
| S14 | must | PASS | name-lint clean; deduction UI is a logbook and hooks |
| S15 | must | PASS | Skip story on every card; Full/Short/Off; Skip, Short, Off, Not yet keep last page and sign line (skip1, short1, off1, notyet1) |
| S16 | must | PASS | Per ruling 3: Escape from anywhere, 4 Tabs to a card, one card, each announced once, focus returns; "Atap" is core-side (fix 1) |
| S17 | must | PASS | sceneAlt dawn, keep, window, empty, out in the logs; reduced-motion win run PASS (reduced-owner-step-win.png) |
| S18 | must | PASS | `textContent` throughout; `~~x~~` → `<s>` with "crossed out:" (first-frame text "my crossed out: last shift") |
| S19 | must | PASS | engine-test: "story never reaches the solver: identical puzzles in full, short and off" |
| S20 | must | PASS | test/run.js Story validation 38/38; story faults go to the error box with Copy for Claude |
| S21 | must | PASS | "Morning · Shift 1", "All home", "Casebook done. A new one opens {date}.", "Nothing yet."; errors say what to do next |
| S22 | stretch | PASS | A specific detail per beat (candle in the slice, page 212, a W as big as the form); Marsh's crossings-out; endings land "welcome" and "release" |

LENS VERDICT: GO
