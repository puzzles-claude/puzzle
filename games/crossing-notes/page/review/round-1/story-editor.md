# Critic report: Crossing Notes (New) — NO-GO (partial: STORY EDITOR lens only)

**Page:** /home/user/puzzle/games/crossing-notes/page/index.html · **Evidence:** /home/user/puzzle/games/crossing-notes/page/review/round-1/evidence/evidence.json, plus this lens's runs (local Chromium over file://, node:vm): scripts and raw output in /tmp/claude-0/s/745098434361/scratchpad/critic-crossing-notes-r1-story-editor/ (story-pw.js, story-pw2.js, story-pw3.js, story-node.mjs, story-pw.json) · **Lenses:** STORY EDITOR (§3.3) only, so this verdict is partial · **Date:** 2026-12-11
**Scores (this lens):** story musts 13/19, stretch 2/3 · quality-bar rows applied to story strings: ★ 4/6, non-★ 1/1
**Verdict:** NO-GO (partial) — the six-week letter arc only works for a player who starts in week 1 and comes back every Monday. Anyone who arrives later gets the week-6 reveal with no setup and no way to go back. From 25 January 2027 the weeks return shuffled as "Week 7, 8, 12…", while Help and `claude:search` still promise a new crossing every Monday. Gift text also carries no visitor label (★57).
**Core-side (not counted):** none for this lens.
**Owed before public release:** a real screen-reader pass of the result card once fix 1 lands (VoiceOver or NVDA, by a person). A same-day real-place check of "Merrin Reach", done alongside the trademark search (check 10, by a person).
**Previous rounds:** none.

## Top fixes (STORY EDITOR, by player impact)

1. **[3 · S16] Screen-reader players never hear the ending.** The live region says "Solved. Turned over: a note from Teodor." Focus then lands on Share. The win dialog has no description, and Teodor's note sits outside a modal dialog, so it is unreachable until the card closes.
   - Evidence: story-pw2 at 390 and 1240 gives `labelledby "The Morning Boat"`, `describedby null`, `active "BUTTON Share"`, `:modal true`.
   - Fix:
     - index.html:3526: give the note paragraph an id: `h('p', { id: 'cn-bn' }, p.note)`.
     - index.html:3578, after `const d = …`, add: `const ln = d.querySelector('.pz-line'); if (ln) ln.id = 'cn-ln'; d.setAttribute('aria-describedby', [back && back.querySelector('#cn-bn') && 'cn-bn', ln && 'cn-ln'].filter(Boolean).join(' '));`
     - Focus stays on the primary, as the brief asks. The description carries the note, then the line, in the order a sighted player reads them.
   - Verify: after the win, `aria-describedby` resolves to the note text plus the solved line. `page.accessibility.snapshot()` shows the dialog description. One real screen-reader pass is owed.

2. **[4 · ★57] Gift text is shown with no "Made by a visitor, not by @puzzle" label.** This covers the envelope, the band title, the back and the card.
   - Evidence:
     - A grep for `visitor` in index.html finds 0 hits.
     - story-pw G: the envelope reads "To Rosa | Our year in nine words · 9 words · from Kit". The back reads "FROM KIT / Dear Rosa, … / Kit". `visitorLabel: false` at every step.
     - Rendering is otherwise safe: `textContent` via `h()`, the blocklist (`sanitizeGift` `blocked`) and the length caps (`CAPS`).
   - Fix:
     - Add `CONFIG.text.ui.visitor: "Made by a visitor, not by @puzzle"`.
     - index.html:3635: append `h('p', { class: 'cn-vis' }, U.visitor)` to the envelope.
     - index.html:3383: make `hookLine()` call `shell.setHook(puz.house ? (storyOn() ? puz.hook : '') : U.visitor)`.
     - index.html:3526: for `!p.house`, append the same `cn-vis` line after the signature.
     - Skip all three when the code is the built-in example (`demoCode()`), which the page made itself.
   - Verify: paste a code made in the maker. The label shows on the envelope, under the band title and on the back, and a DOM grep finds it.

3. **[4 · S01, 67] Help claims the clues were "written by hand".** Nothing in the build supports a person writing them. The readable source says only "written for each crossing" (content.js:19); the page added "by hand" (index.html:231).
   - Fix: replace index.html:231 with: "How these are made: the words and clues are written for each crossing; your browser lays out the grid and checks it. Credits: game and code by @puzzle (MIT); fonts Archivo, IBM Plex Mono and Newsreader from Google Fonts (SIL Open Font License). No outside images, sounds or word lists." (50 words, 285 characters; cap 400.)
   - Verify: run name-lint and check-page, then open How to play.

4. **[5 · S21, S08] The house poster's only explanation is the gift pitch.** Under Teodor's crossing, a stranger reads "Your words go on the front. Your note goes on the back. They hold it to the light when the grid is done." There, "your words" and "they" refer to nobody. The line written for the house week, `text.page.inline`, is never used (0 uses in GAME). So nothing on the first frame says there is a note on the back, or who Teodor is, before his name turns up at the week-6 payoff.
   - Evidence: story-pw A shows the 390×755 first frame text, and story-editor-first-390x755.png.
   - Fix:
     - index.html:3287: keep a reference to the How-it-works paragraph (`const howP = h('p', {}, P.howItWorks)`).
     - In `open()` (index.html:3336), set `howP.textContent = p.house && storyOn() ? P.inline : P.howItWorks;`.
     - Rewrite `CONFIG.text.page.inline` (index.html:318) to "Finish the grid and the sheet turns over. Teodor, the ferry keeper, writes on the back." (16 words, 87 characters; cap 90.)
   - Verify: the house poster at 390 and 1240 shows the new line. The gift band, the maker and the story-off house week still show `howItWorks`.

5. **[7 · S07, ★63, 65] The arc reaches only week-1 starters; after week 6 it comes back shuffled with false week numbers.** `houseKey()` (index.html:3300) uses the calendar alone, Contents offers no earlier week, and `w.repeat` and `text.repeat` are ignored.
   - Evidence (story-pw E, fresh storage):

     | Date | Puzzle served | Card or kicker |
     |---|---|---|
     | 2027-01-18 | `h:6:high-water` | The card ends "Teodor has the letter from the shelf in his coat, the one nobody claimed…" (story-editor-card-week6-newcomer-390.png). Contents is only How to play / Open a gift / Make a gift / Your gifts / The backs so far 1 of 6 / Settings / Start again. |
     | 2027-01-25 | tea-hatch | "Merrin Reach · Week 7" |
     | 2027-02-01 | morning-boat | "Week 8" |
     | 2027-03-01 | night-crossing | "Week 12" |

     Meanwhile `claude:search` (index.html:7) and help[5] (index.html:230) promise "a new house crossing … every Monday".
   - Fix: play the story in order for every player, with the calendar only deciding how many weeks are up.
     - index.html:3300:
       ```js
       function houseKey() {
        const n = cfg.puzzles.length, up = Math.min(n, E.weekly(R, n, R.daily.key(), RU.firstWeek).week);
        const solved = new Set(Object.keys(all).filter((k) => k[0] === 'h' && all[k].d).map((k) => k.split(':')[2]));
        let i = cfg.puzzles.slice(0, up).findIndex((p) => !solved.has(p.id));
        if (i < 0) i = up - 1;
        return 'h:' + (i + 1) + ':' + cfg.puzzles[i].id;
       }
       ```
       The kicker then always shows the story's own week. Saves stay compatible: weeks 1-6 already used `index + 1`.
     - index.html:3342: the status becomes `houseKey() !== key ? say(U.goWeek, { n: houseKey().split(':')[1] }) : p.week < cfg.puzzles.length ? U.nextWeek : U.allDone`.
     - index.html:3295: the Contents entry uses the same `goWeek` label.
     - Add `ui.goWeek: "Go to week {n}"` and `ui.allDone: "That’s every crossing so far."`.
     - `claude:search` sentence 2 becomes "Six house crossings from a ferry hut in Merrin Reach go up one a week, each with a note from the keeper." (the meta becomes 404 characters).
     - help[5] becomes "Six house crossings go up at the ferry hut in Merrin Reach, one each Monday, each with a note from the keeper. Play them in order; once they are up, play at your own pace."
   - Verify: rerun story-pw.js scenario E.
     - On 2027-01-18 and 2027-03-01 with fresh storage, the page shows "Merrin Reach · Week 1" with the bell hook. After the solve, "Go to week 2" appears in the status and Contents.
     - With all six solved, the page shows the week-6 back and "That’s every crossing so far."
     - No kicker ever passes Week 6. engine-test row 20 still passes.

6. **[7 · S21] Opener and hint copy stops without a next step, and one line is ungrammatical on screen.** Each change keeps its placeholders:
   - `gift.tooLong` (index.html:298): "That code is too long to be a gift. Paste only the message you were sent."
   - `gift.newer` (301): "That code needs a newer copy of this page. Ask the sender which page they used."
   - `gift.invalid` (302; also the fallback for any unknown reason): "That code can’t be opened. Ask the sender to copy it again."
   - `gift.blocked` (303): "That code has words this page doesn’t show, so it can’t be opened. Ask the sender for a new one."
   - `gift.layout` (304): "The grid in that code can’t be built. Ask the sender to make the gift again."
   - `hints.fix` (245): "Fix the marked letters first: {n} still wrong." Today one wrong letter reads "1 marked letters are still wrong.", because `giveHint` passes `n: x.cells.length` (index.html:3495).
   - `page.held` (312): "Solved. The sheet turns over." Today it tells the player to "Hold it to the light", which the page does itself, and the line stays visible after the turn.
   - `page.copyFailed` (311): use a curly apostrophe, "didn’t", like every other string.
   - Verify: the copy lint shows every error naming an action. Paste a truncated, a corrupted and a two-codes message, and read the line each one gives.

7. **[7 · S21] The maker greets a giver with a grammar slip and an early red error.** The first maker screen shows the kicker "WORDS ONLY THEM WOULD GET", and in red, before anything is typed, "Write a message for the end."
   - Evidence: story-editor-maker-fresh-390.png, and story-pw H (`cn-lint` "Write a message for the end." on open).
   - Fix:
     - `ui.wordsFor` (index.html:399): "Words you share with {name}". This reads correctly with a name and with the fallback "them".
     - `maker.messageEmpty` (282): "Write your note on the Back tab." Show it only once the Back tab has been opened or Fold and copy pressed: in `lint()` (index.html:3719) skip `code === 'messageEmpty'` until `setTab('back')` has run.
     - `maker.messageLong` (283): "Keep the note to {max} characters."
     - `maker.lines` (287): "Use {max} lines or fewer in the note."
     - `maker.missing` (261): "Word {n} is empty. Add a word or remove the row."
     - `maker.repeat` (267): "{word} is in the list twice. Remove one."
     - `maker.giveaway`, `maker.root` and `maker.other` (278-280): append " Reword it."
     - `maker.blocked` (288): "Something here uses a word this page doesn’t allow. Change it to send the gift."
     - `maker.budget` (271): "That’s {letters} letters; the grid holds about {max}. Cut {over} letters."
   - Verify: opening Make a gift shows no red text. The first heading reads "Words you share with them", then "…with Rosa" once a name is typed.

8. **[7 · S04] Two button labels break the 18-character, verb-first cap.**
   - `ui.example` (index.html:391) "No code? Try the example from {name}" is 33 characters with Kit. Use "Try the example" (15).
   - `ui.copyNote` (380) "Copy a note to {name}" is 18 characters with Kit, but 19 or more with any longer name (Rosa replying gives "Copy a note to Rosa"). Use "Copy a reply" (12).
   - Verify: all button labels are 18 characters or fewer with a 20-character name.

9. **[7 · S07/S06, stretch] The letter disappears between week 3 and week 6.** Week 3 promises "I will post it on Friday if nobody does". Weeks 4-5 never mention it, and week 6 has it in Teodor's coat, which an attentive reader will take for a continuity slip rather than a clue.
   - Fix: replace `CONFIG.puzzles[4].note` (index.html:538) with: "TURNIP got in on merit. The stall by the slipway sells them with the leaves on, and one went home with a passenger who swore she would never cook one. She was back for two more. The letter is still on the shelf. Friday came and went. Tide: full." (49 words; note plus solved line = 63, within the 80-word ending cap; engine cap 60.)
   - Verify: `PZ.config.check` reports 0 errors, then re-count the words with the story-quality snippet.

10. **[7 · S22/S06, stretch] The journal tells each week out of order and drops the hook and the signature.**
    - Evidence: story-pw B journal reads "MERRIN REACH · WEEK 1 | The Morning Boat | I nearly left TIDE out… | Yuki rings the bell twice… | Also that week: Yuki has the bell. She is polishing it in the hut." So the bell is found after it has been rung, the missing-bell hook is gone, and the note is unsigned.
    - Fix (index.html:3604): order the entries as kicker, title, `p.hook` (italic), note, `h('p', { class: 'cn-sig' }, puz.from)`, the "Also that week" line, and the solved line last.
    - Verify: open The backs so far after week 1. It reads hook, then note and signature, then the bell found, then the boat pushes off.

11. **[8 · S20] A story typo in a remix stops the whole puzzle.** The core only routes story errors to `__qa.errors` when `PZ.story` is present; this page runs its own story runner.
    - Evidence: story-pw I. In a copy with `who: "yukiko"`, `data-state` is "error", the overlay reads "Crossing Notes couldn't start", and there are 0 cells (story-editor-story-fault-390.png).
    - Fix (index.html:3242):
      - First run `const pre = PZ.config.check(CONFIG, E.SPEC), sb = pre.errors.filter((m) => /^CONFIG\.(story|puzzles\[\d+\]\.(beats|note|hook))/.test(m));`.
      - If `sb.length && sb.length === pre.errors.length`, load a clone of CONFIG with `story: { mode: 'off', cast: [], setting: {} }` and every puzzle's `beats: [], note: '', hook: ''`.
      - Then `PZ.config.qa().errors.push(...sb)` and `console.error(sb.join('\n'))`.
    - Verify: the same fault copy reaches `data-state="playing"` with a full grid and no hook, and the who message sits in `__qa.errors`.

12. **[8 · S02, 53] CONFIG describes behaviour the page does not have.**
    - The comment at index.html:217-218 says a `unit` beat "goes to the journal once Check, Hint or Reveal confirms that word". The journal actually shows it for every solved week (index.html:3604-3605).
    - `text.weekly`, `text.status`, `text.repeat` and (until fix 4) `text.page.inline` are never used by GAME. A translator would edit strings no one sees.
    - Fix: change the comment to "a `unit` beat (key = an answer) is kept for the journal's ‘Also that week’ line once the week is solved". Either wire the unused keys or note "kept for the engine's checks, not shown" beside each one.
    - Verify: read CONFIG against GAME; every `text.*` key is shown somewhere or marked as unused.

## Story (STORY EDITOR)

**What works.** The writing is the strongest thing on the page.
- **Hooks.** All six name a concrete place or object plus one oddity, at 12 words or fewer (8-11 words, 50-58 characters). Five of them also hand the player a gimme answer (BELL, SPOON, UMBRELLA, LAMP, GOOSE), so the story is the way into the grid.
- **Notes.** Every weekly note pays off a clue the player has just solved: TIDE's "kindest clue", the SCONE argument, LETTER, OWL against NIGHTJAR, TURNIP "on merit", DRIZZLE.
- **Character habits.**
  - Teodor signs off with the tide, and it rises across the arc from "half and rising" to "full" to "higher than I would like" as week 6 floods.
  - Hamid says "It will hold".
  - Nkem counts everything twice.
- **The quotable line:** "From the far bank the green lamp looks like a star somebody kept."
- **The ending.** The week-6 lines match JUDGE C3 word for word (index.html:475, 520, 562-563). The reveal is planted in three places: Nkem's two flashes, "three flashes would mean come across", and a letter "waiting for someone to admit it is theirs". For someone who read weeks 2-4 it lands as tenderness, with a soft door.

**Delivery mostly honours acceptance test 9.**
- Between the first tap and the last letter, no note or beat text is visible at 390 (story-pw B; the hook folds away with the band).
- The note exists only after the solve.
- Reveal gives a quieter "Solved with help." line with no halo (story-editor-card-reveal-390.png).
- Story off gives a clean "Solved" card, a back showing only "Merrin Reach · Week 1", and a journal of titles only (story-pw D).
- The journal lists only solved weeks.
- `selfTest` is 21/21 with identical layout digests in short, full, off and stripped modes (story-node).
- Reduced motion snaps the turn: 0 animations, card at 559 ms, back `transform: none`.
- At 1240 the hook stays in the band during play (premise only, no beat). That is acceptable; hide it if the brief is read literally.

**What fails is everything around the story.**
1. **Delivery order (fix 5).** Newcomers after week 2 never see the plants, a week-6 newcomer is told about "the letter from the shelf" with no shelf, and for most of the page's gallery life the weeks arrive shuffled under made-up week numbers.
2. **Framing copy (fixes 3, 4, 6, 7).** The poster explains gifts, not Teodor's crossing. Help claims hand-written clues. Two on-screen lines are ungrammatical, and gift errors stop without telling the reader what to do.
3. **Access to the ending (fix 1).** A screen-reader player hears "a note from Teodor" but never the note.

**Clues.** The voice is consistent, concrete and warm, with no crossword-ese. A few lean British (TORCH, SCONE's jam-or-cream argument, TEAPOT's knitted coat, "posted"), but all are crossed; only TORCH is worth a tweak (nits).

**Gift.** The demo gift is warm and specific ("Thank you for the kite, the leaky tent and every wrong train. Here is to the next nine.") and its clues model what a giver should write.

**Meta-check flags.** "Monday" is the schedule's weekday. "Merrin" and "Reach" are the coined setting (`CONFIG.story.setting.place`). They are intended, not leaks or typos.

**Emulator.** My checks ran in local Chromium over file://, where real clicks and keys reached the win in every run (9 solves). The gather's emulator win run lost its taps (rows 4/26/40/43); that is for Playtester and Compliance.

## Quality bar (rows applied to story strings)
| # | ★ | Lens | Status | Evidence |
|---|---|---|---|---|
| 11 | ★ | S | PASS | name-lint PASS on 15 surfaces; every story, clue and gift string read in CONFIG (index.html:215-597): no third-party names |
| 16 | | S | PASS | name-lint clean; no health, brain, scarcity or lead wording in any story string |
| 57 | ★ | S | FAIL | no "Made by a visitor, not by @puzzle" label (grep 0); envelope, band, back and card unlabelled (story-pw G); textContent, blocklist and caps are fine |
| 62 | ★ | S | PASS | `<title>` "Crossing Notes" (2 words); week titles 2-4 words |
| 63 | ★ | S | FAIL | `claude:search` "A new house crossing comes every Monday" is false from 2027-01-25: 6 crossings, then shuffled repeats (story-pw E) |
| 64 | ★ | S | PASS | first frame shows kicker plus hook (10 words), no twist, no dialog (story-editor-first-390x755.png); the 56-word count against AT6's 25 is for Art Director |
| 66 | ★ | S | PASS | house share "Crossing Notes · Merrin Reach · Week 1 / ▁▁▂▃▄▄▅▆▇█ 0:02 / no hints · @puzzle"; gift share "Solved your crossing in 0:01, no hints."; no note, twist or answers |

## Story (S01-S22)
| # | Level | Status | Evidence |
|---|---|---|---|
| S01 | must | FAIL | help[6] "written by hand" (index.html:231; source content.js:19 says "written for each crossing"); otherwise British spelling, no "!", no emoji, no "AI" |
| S02 | must | PASS | beats keyed to unit, solved and revealed only (index.html:3572, 3604); no timer or Next |
| S03 | must | PASS | first screen is the board plus a 10-word hook; How it works sits below the button, not a wall (story-pw A) |
| S04 | must | FAIL | buttons: `ui.example` 33 chars, `ui.copyNote` over 18 with names longer than 3 letters; all other caps met (hooks 8-11 words; notes 38-44 words; endings 52-76 of 80) |
| S05 | must | PASS | six hooks: place or object plus one oddity, present tense, no question, superlative or twist |
| S06 | stretch | FAIL | nothing before the solve, by design (JUDGE §4); series-level escalation is good (W2 → W3 → W4 deepens → W6) |
| S07 | must | FAIL | plants in W2, W3 and W4 exist in the text, but delivery breaks them: newcomers and the post-week-6 shuffled cycle get the reveal without them (story-pw E) |
| S08 | must | PASS | the sheet turns, then the back plus one card; Teodor signs every back, so he is not new at the reveal |
| S09 | must | PASS | twist absent from title, `claude:search`, first frame and share text (story-pw A, B, E) |
| S10 | must | PASS | W6 "The boat goes anyway" closes its hook; Reveal ending quiet, no halo (story-pw C); no loss copy |
| S11 | stretch | PASS | one wry, warm register; hints and errors plain; the OWL "who" pun is clue-bound (a translation replaces answers anyway) |
| S12 | must | PASS | Teodor, Nkem, Yuki, Mariana, Hamid, Kit, Rosa; no trait by ethnicity, no accents |
| S13 | must | PASS | all-ages; fictional Merrin Reach; no real people or brands in story |
| S14 | must | PASS | name-lint clean on all surfaces; no marks in story strings |
| S15 | must | PASS | Story On/Off setting (index.html:3266); journal "The backs so far"; no story card gates play, so there is nothing to skip |
| S16 | must | FAIL | win dialog: focus on Share, no aria-describedby, note behind the modal (story-pw2) |
| S17 | must | PASS | reduced motion: 0 animations, card at 559 ms, back `transform: none` (story-pw3); alternative `ui.live` "Solved. Turned over: a note from {name}." |
| S18 | must | PASS | every story string reaches the DOM as text nodes via `h()` and core `win()` (index.html:3001); no innerHTML in the page |
| S19 | must | PASS | `selfTest` 21/21 and identical layout digests in short, full, off and story-stripped (story-node) |
| S20 | must | FAIL | messages are good ("who "yukiko" is not in story.cast; fix: use one of …"), but the page stops with 0 cells instead of playing story-off (story-pw I) |
| S21 | must | FAIL | gift.tooLong, newer, invalid, blocked and layout give no next step; "1 marked letters are still wrong"; "Words only them would get"; an early red "Write a message for the end." |
| S22 | stretch | PASS | specific details (spoons in the bread bin, the goose's ticket, a boy who thanks the bench); verbal habits; the ending's feeling is tenderness |

## Further nits (other lenses or low impact)
- **Hook layout (Art Director).** The hook leaves "missing." alone on its own line at 390 and 1240 (story-editor-first-390x755.png, story-editor-play-1240.png). Add `text-wrap: balance` on the hook.
- **Show-through (Art Director).** It reads forwards, not mirrored: `.cn-thru` computes `transform: none` at about 430 ms because the expose animation's end state overrides `scaleX(-1)` (story-editor-solve-430ms-390.png). Mirror an inner span instead.
- **Words above the fold (Art Director, acceptance test 6).** There are 56 words above the fold at 390×844 and 390×755, against a cap of 25; How it works plus the save line make up most of them.
- **TORCH clue.** "Its beam finds the landing step" is British for flashlight. Use "Hand lamp whose beam finds the landing step".
- **Envelope meta.** "Our year in nine words · 9 words · from Kit" repeats the count; use `envMeta` "{title} · from {from}".
- **Gift card title.** It reads "Solved". The gift's own title, via `textContent`, would carry the moment.
- **Reveal in Help.** help[2] does not say Reveal sits under Check.
- **Undo shortcut.** `ui.keys` names only Ctrl+Z; add "(Cmd+Z on a Mac)".
- **Short check message.** `hints.check` says "Some letters…" even when one letter is wrong.
- **Contact-details warning.** The `pii` warning could end "Take them out unless you mean to share them."
- **Story budget.** Story words per week (hook, note and solved line) run 60-87, against the ≤40 budget for a 3-minute daily. The brief's 80-word ending allows this; keep it in mind when adding weeks.
- **Card button.** "The backs so far 1 of 6" on the card is not verb-first (the brief's wording).

LENS VERDICT: NO-GO
