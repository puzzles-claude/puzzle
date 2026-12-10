# Marrowby Lost Property: story editor's notes

This file covers the house story in `story.js` and the sealed endings, whose plain text is in `authoring/endings.js` (not shipped). The story was checked against `.claude/skills/puzzle-critic/reference/story-quality.md` (S01 to S22, read 2026-12-10).

Two passes were made:
1. A line-by-line critique of every string. It was harsh, and it led to the revisions listed below.
2. A cold read of player-visible text only, in play order, as a first-time player. The text came from a scripted run: one deliberate wrong mark, then "Do it for me" to the end. Sealed endings were opened from the solved board.

Counts come from `test/run.js` ("Words per screen"), which splits on whitespace as story-quality.md does.

**Updated 2026-12-10 for the jury's brief** (`design/JUDGE.md`: D1 "Last Lamp" with D3 grafts). The brief's strings were applied word for word: `text.ui`, the hint wording, `sceneAlt.dawn` and `sceneAlt.keep`, and the `sign` fields on `dawn-1`, `dawn-3` and `helped-3`. The story is now checked and run by core's `PZ.story` (engine 2.0.0, E1) rather than the engine's own `storyCheck`. No beat, logbook line or ending text changed, so every word count below still holds. See "Changes for the jury's brief" below.

## Verdict

**Musts: 19 of 19 pass on the story and engine side.**

Seven of those musts also depend on the page the jury will build: S03, S09, S15, S16, S17, S18 and S20. For each one, the data and the engine already supply what is needed. README.md, "Screen by screen", says what the page must do; the jury's critic pass has to verify it.

**Stretch: 2 of 3.** S11 and S22 pass. S06 is partial.

No must fails. Two of the brief's strings sit at the edge of S01/S04 and are ruled, not chosen: "Not yet" is not verb first, and "Practise on three hooks" (23c) and "Back to the shift" are labels for links, not buttons (see S01 and S04). The weakest points are listed under "Left open" at the end.

## Check by check

| # | Level | Verdict | Evidence |
|---|---|---|---|
| S01 voice | must | PASS | Beats are present tense and address the player in the second person ("You put the kettle on."). Buttons start with a verb: "Start the shift", "Show me where", "Tell me why", "Show which", "Do it for me", "Check my marks", "Reveal all", "Skip story", "Go on", and from the brief's `text.ui` "Turn the page", "Sign for it", "Close the logbook", "Turn back on", "Keep going", "Reveal". One ruled exception: "Not yet" (brief 5a, ACCEPT) is the reply to "Sign for it" and keeps the brief's words; it is a choice, not a command. "Practise on three hooks" and "Back to the shift" are link labels (navigation), not buttons. A scan of all 695 strings in story.js and endings.js (re-run 2026-12-10, `text.ui` and the sign lines included) finds no "!", no emoji, and none of "AI", "brain", "genius" or "fail". It also finds no US spellings ("practise" is used as the verb and "practice" as the noun). Help is always labelled "with help": in `hints.what.step` ("Done, with help: …"), `helpedLine`, and all three `helped-N` endings ("With help, …"). Journal lines were in the past tense; they are now present tense. Logbook lines are past tense on purpose: they are the clerk's record, quoted. |
| S02 solve = story event | must | PASS | Every beat has `on` set to one of start, unit (hook-1 to hook-5), progress (0.5), mistake, hint, solved or revealed. There are no timers and no bare Next. Core's `PZ.story.check` (with `Engine.storyOpts`) rejects any other trigger, and any unit key other than `hook-1`…`hook-N`, and names the valid ones ("Did you mean"). |
| S03 nothing before the puzzle | must | PASS (page wires) | The hook lines are 12, 10 and 11 words. The start beats are 32, 38 and 39 words, under the 40-word intro cap. README asks for the board, logbook and hook on the first frame, with the intro shown over a visible board and "Skip story" available. |
| S04 caps | must | PASS | The title "Marrowby Lost Property" is 3 words, and shift titles are 2 to 3 words. Hooks are at most 12 words and 70 characters (the suitcase hook is exactly 70). Intros are at most 39 words and 211 characters. Owner beats are 22 to 42 words, within the brief's 50, with cards at most 200 characters. Inline notes are at most 79 characters. Logbook lines are at most 85 characters. Endings are 42 to 60 words, within the brief's 60, on 2 cards. Recaps are at most 18 words. Buttons are at most 17 characters ("Close the logbook"); `SPEC` caps every `text.ui` button at 18. "Practise on three hooks" (23c) is a link label, capped at 30, and the page must render it as a link. The signed journal line in `dawn-1` is 77c (≤ 90, checked by seal.js). Episodes have 334, 366 and 366 story words, within 450 with lines excluded. Before this pass, the shift 1 `short` line was 92 characters; it is now 79. Core's `PZ.story.check` enforces the caps, and `authoring/seal.js` the ending caps (60 words, 2 cards, logs ≤ 90). |
| S05 hook | must | PASS | "Five lost things hang at Marrowby Halt tonight. One has no name." "Marsh has retired from Marrowby Halt. Her logbook has not." "A packed suitcase hangs at Marrowby Halt. Somebody is going somewhere." Each names a place or object and has one oddity. None asks the player a question, none uses a superlative, and none states the twist. The shift 2 hook used to be "Marsh has retired. Her logbook has not." It now names the place. |
| S06 pacing | stretch | PARTIAL | Each shift has 5 owner beats, 1 progress note and 1 ending, building towards the reveal. Three points fall short. (1) The first beat earned by solving usually comes after the first minute: hook 1 needs about 12 steps in shift 1. Only the intro and the first margin note come earlier. (2) The Ticket E beat, which deepens the open question, lands whenever hook 5 is completed. That is not reliably two-thirds of the way through. (3) On the winning move, the last owner's card is followed by the ending. README puts the dawn scene change and "Go on" between them. |
| S07 reveal planted twice | must | PASS | See "Plants" below. Each twist has at least three plants. |
| S08 show, then tell | must | PASS | When the board is solved, the lamps go out first, in the order the owners came (`sceneAlt.dawn`: "Morning. The lamps go out in the order the owners came."), with Ticket E's kept lamp left on (`sceneAlt.keep`: "One stays on."), then the ending of at most 2 cards. In shift 3 the kept lamp goes out only through the sealed `sign` ("O. Marsh"), so the show still comes from the solved board. Mid-puzzle Ticket E beats never name an owner ("Nobody comes to the window. Not yet."). Marsh, who is revealed in shift 3, has been present since the practice page. There is one caveat: the last owner card comes before the dawn scene (see S06). |
| S09 no spoilers outside | must | PASS (page wires) | Shift titles name items that are already on the board. The share line is "Marrowby Lost Property · Shift 1 · 9:42 · no hints · all five home" and carries no story. The leak test checks every 5-word run of every ending, its journal line and its signed journal line (`sign.log`) against engine.js and story.js. "O. Marsh" signs dawn-3 and helped-3 inside the seal only. The page's carry-over (the player's own line and "Noted.") never goes into the share text. The only overlaps are two deliberate quotes in dawn-3 of logbook lines the player has already read. They are allow-listed, and the test checks that each one is a real line from the same shift. The "short" lines were reworded earlier so they share nothing with the endings. The page must not list a shift's hook before the previous shift is done (README). |
| S10 ending | must | PASS | **Shift 1:** the loop "one has no name" closes as "For whoever comes next. That's you." It returns to the seed tray on the sill. The feeling is being trusted. The soft door is the next-shift date. The one thing to do is "Water them on Thursdays. Leave something for the next one.", which links to `after.prompt` "Leave a line for the next clerk". The last page then offers "Sign for it" or "Not yet": signing writes "you" on the fifth tag and adds the sealed journal line "You signed for the seed tray. It stays on the sill, which is where it lives." A line the player leaves comes back on shifts 2 and 3 above line 1, with Marsh's pencilled "Noted." **Shift 2:** the loop "her logbook has not [retired]" closes with Marsh's hand on the back of Ticket E. It returns to the cottage from the intro. The feeling is hope. **Shift 3:** the loop "somebody is going somewhere" closes as Marsh takes the suitcase. It returns to the suitcase on the hook. The feeling is release. The sealed ending signs the fifth tag "O. Marsh" (`sign.name`, the cast name verbatim), and only then does the kept lamp go out. The soft door is "The logbook has blank pages." After Reveal, the `helped-N` endings are quieter "With help, …" versions with no celebration. No text describes a loss. |
| S11 one register | stretch | PASS | The register is warm and wry, as the brief asks. Mood lines (the goods train, the blackbird) carry no jokes, and no joke carries dread. Hints, Check and errors are plain and contain no humour. There are no puns that would break in translation: "Some are overdue" also reads literally. There are no in-jokes about other games. |
| S12 people | must | PASS | Owners are Mr Abara, Tomasz, June, Priya, Mrs Lindqvist, Kofi, Wen, Noor, Ben, Mrs Osei and Luis. Casebook names come from many cultures. No one is defined by ethnicity, and nobody speaks in a phonetic accent. Age is never a clue, the twist or a villain. "Wen is six" is the clue's narrator, not its content. The plant "I'm not as quick as I…" leaned on Marsh's age, so it was cut and replaced with "I nearly missed the…", which plants the train instead. Mr Abara's late wife is mentioned once, gently, and is not a clue. |
| S13 family-safe, fictional | must | PASS | Nothing in the story is lost except property. Marrowby Halt, "the city" and the 06:12 are fictional. "Thermos" (a brand) became "flask" in the practice shift and in the casebook pool. "Mr Achebe" (the name of a real, famous author) became "Mr Adeyemi" in the casebook pool. There are no quotes. |
| S14 marks | must | PASS | name-lint (strict) passes on every player-visible string, endings and `text.ui` included. (The engine's own `markHits` went with E1; name-lint covers the same marks.) Clue, Cluedo and Murdle are not used. The deduction UI is a logbook and numbered hooks, not a slotted scroll, fate book or clip archive. |
| S15 skip and off | must | PASS (page wires) | CONFIG supplies `text.skipStory` "Skip story", `storyModes` full/short/off, `journal` "Story so far", `ui.skipToast` "Story skipped. It stays in Story so far." and `ui.turnBackOn` "Turn back on". Core's `PZ.story.mode` lets the viewer only lower the mode; `PZ.story.run` handles short mode (hook plus one closing line) and off mode (nothing); `tale.journal()` keeps every beat seen, plus endings once opened. "Not yet" leaves the sign line waiting in the journal (`ui.lastPageKept`). |
| S16 dialogs | must | PASS (page wires) | Beats come typed as card, inline or ending. The data has no timers, auto-advance or typewriter effect. README specifies dialog focus, Esc and "Go on", and a polite live region for inline notes. |
| S17 alternatives | must | PASS (page wires) | `text.sceneAlt` covers each story-bearing scene change: the dawn douse, the kept lamp ("One stays on."), "{name} comes to the window." and an empty window. The carry-over has its own accessible name (`ui.carried`: "{yourLine}: {line}. Underneath, in pencil, in Marsh's hand: {noted}"). README limits scene changes to a 150 ms crossfade or a snap. |
| S18 safe rendering | must | PASS (page wires) | `PZ.story.markup()` (and every beat from `PZ.story.run`, as `parts`) returns text parts with a `struck` flag. The engine never builds HTML. The player's carried-over line is set with `textContent` too. README asks for `textContent` and `<s>` with a hidden "crossed out:". |
| S19 separation | must | PASS | selfTest finds identical puzzles in full, short and off modes. The purity tests show that the solver, generator and grader never read `story` or `beats`. Episodes are proved from `sets` and `lines` only. |
| S20 validation | must | PASS (page wires `__qa.errors`) | 23 negative story fixtures (now run through core's `PZ.story.check`, in core's wording), 3 logbook lint fixtures (`Engine.lint`), 9 content fixtures and 8 SPEC fixtures (`text.ui`, `sceneAlt.keep`, theme, and hint text that names a hook) each produce a message naming the CONFIG path. Any story error sets the story mode to off. `PZ.config.load(CONFIG, Engine.SPEC, {story: Engine.storyOpts})` sends them into `__qa`. |
| S21 copy voice everywhere | must | PASS | `windowEmpty` used to be "Something on that hook isn't right yet." It now says what to do next: "Nobody comes to the window yet. Look at that hook again." Check messages are "1 of your marks disagrees with the logbook." and "Everything you've marked agrees with the logbook." The mistake hint is "Something on the board disagrees with the logbook." followed by "Fix that first: every hint after it would be built on it." `winLine` used to claim "Every item is back with its owner.", which is false for Ticket E. It now reads "Every hook is right. The logbook agrees." |
| S22 worth reading | stretch | PASS | Each beat has a specific detail: an umbrella opened indoors on a dry night, a violin case hugged "like a dog that found its way home", a slice of cake with the candle still in it, sand in the sun hat's brim, a heron drawn as "mostly a smudge, but a proud one", a W "as big as the form", page 212 marked with a bus ticket, a suitcase "strapped twice". Characters have habits: Marsh crosses words out and leaves sentences about herself unfinished, Mr Abara keeps bringing the umbrella on dry nights, Tomasz keeps his promises, and June lets her tea go cold. In one word, the endings land as *trusted*, *hopeful* and *free*. |

## Plants (S07)

**Shift 1.** The twist is that Ticket E is for whoever comes next: you.
- Line 1: "First find of my ~~last~~ shift".
- Line 6: "Ticket E goes on the last hook. Don't let anyone talk you out of it."
- Intro: "The clerk before you has gone home."
- The Ticket E beat: "The seed tray stays on the sill."

> I should have realised: it was her last shift, and the one thing with no name was waiting on the sill for whoever came next.

**Shifts 2 and 3.** The twist is that Ticket E is Marsh's, and she finally catches the 06:12.
- Shift 2, line 2: "Sun hat on the cottage gate. In February. Somebody is ~~leaving~~ hoping." Marsh lives in the cottage, as the shift 2 intro says.
- Shift 2, line 8: "I nearly missed the…"
- The Ticket E beat in shift 2: sand in the brim, "watching the door".
- The shift 2 ending: "Spring, perhaps. Or the one after. Or…", with the cottage light on.
- Shift 3 intro: finds "written faster than usual"; "The sun hat has gone from its hook"; curtains open at midnight.
- Shift 3, line 8: "Packed suitcase, cottage gate. Forty years I've watched the 06:12 leave and never…"
- The Ticket E beat in shift 3: "Summer things, by the feel… Not yet."
- Shift 3, line 9 repeats shift 1's "Don't let anyone talk you out of it." The ending turns that line round: "That was for me."

> I should have realised: both Ticket E things came from the cottage gate, and Marsh lives in the cottage.

## Changes made in the editor's pass

| Where | Before | After | Why |
|---|---|---|---|
| `text.rungs` | "Where?", "Why?", "Which?", "Check", "Reveal" | "Show me where", "Tell me why", "Show which", "Check my marks", "Reveal all" | S04: buttons start with a verb. |
| `text.rule` | "Tap once to rule a hook out; tap again to choose it. When a hook is right, its owner comes to the window." | It now also mentions the third tap ("three times to clear it") and adds "if it has one". | The rule was false for Ticket E, and it did not say how to clear a mark. |
| `text.winLine` | "Every item is back with its owner." | "Every hook is right. The logbook agrees." | It was false for Ticket E, a minute after its beat (S21). |
| `text.windowEmpty` | "…Something on that hook isn't right yet." | "Nobody comes to the window yet. Look at that hook again." | S21: say what to do next. |
| practice set and casebook pool | thermos | flask | S13: brand name. |
| casebook pool | Mr Achebe | Mr Adeyemi | S13: the name of a real, famous person. |
| shift 1 `short` | 92 characters | "Dawn. Four owners have been to the window, and the seed tray stays on the sill." (79) | S04: the inline cap is 90. |
| shift 1 line 1 (earlier pass) | "06:05, waiting room…" | "22:05, waiting room…" | The first find of a night shift cannot be at dawn. |
| tomasz-1 | "holds the case" | "hugs the case like a dog that found its way home" | The simile needs the verb. |
| shift 2 hook | "Marsh has retired. Her logbook has not." | "…retired from Marrowby Halt…" | S05: name a concrete place. |
| open-2 | "Marsh retired a fortnight ago…" | "Marsh lives in the cottage at the end of the platform now." | It repeated the hook, and it plants the cottage. |
| nobody-2 | "…In February." | "…a little sand in the brim." | It repeated line 2, and the new detail plants summer. |
| shift 2 line 8 | "I'm not as quick as I…" | "I nearly missed the…" | S12: age as a plant. The new text plants the train. |
| kofi-2, june-3 | "…before he says hello", "…before she says thank you" | removed | The same construction appeared three times. Mrs Lindqvist keeps it. |
| open-3 | "one of them took two hands to hang up" | "written faster than usual. The sun hat has gone from its hook." | The old line contradicted "lighter than it looks". The new one fixes the hat's continuity (Marsh wears it in dawn-3) and adds a plant. |
| shift 3 line 3 and noor-3 | "finishes nights at six"; "comes straight from the ward… Now I sleep until Thursday." | "is on nights at the hospital this week"; "comes over on her break… Then I sleep until Sunday." | The timeline was impossible (hook 1 is solved mid-night), and "Thursday" was already used twice. |
| priya-3 | "I'll ring her tonight" | "in the morning" | It is already past midnight. |
| june-3 | "…where her tea is waiting, cold." | "…to her tea, cold as usual." | Tighter, and it pays off line 6. |
| shift 3 `next` | "The logbook is yours now. …" | "The seedlings want water on Thursdays. The logbook has blank pages." | The old line pre-empted the ending; the new one is a soft door that calls back to shift 1. |
| helped-1, -2, -3 | "Every item is home, with help. …" | "With help, …" | It shared 5 words with `helpedLine` (leak test), and "with help" now leads. |
| dawn-3 | "Below it: O. Marsh, passenger, first train." | "She signs below: — O. Marsh, passenger, first train." | It now mirrors shift 1's "— O. Marsh, night clerk, last shift." Kept at 60 words. |
| all journal `log` lines | past tense ("took home", "came for it") | present tense | S01. |
| hint wording (engine pass) | "Ticket E's was found fifth" | "the item on Ticket E came fifth" (`text.np.labels`) | A ticket does not own anything. |

## Changes for the jury's brief (2026-12-10)

Every string below is the brief's, word for word (`design/JUDGE.md` C1–C3).

| Where | Before | After | Why |
|---|---|---|---|
| `sceneAlt.dawn` | "Dawn comes up over the platform." | "Morning. The lamps go out in the order the owners came." | The D1 douse is the show (S08, S17). |
| `sceneAlt.keep` | (none) | "One stays on." | The kept lamp needs its own alternative (S17). |
| `text.ui` | (none) | C1's 30 keys: "Logbook", "Hooks", "Received by", "Sign for it", "Not yet", "Your line from last shift", "Noted.", "Opens after shift {n}" and the rest | Words for the D1/D3 page. Added beyond C1: `ui.carried`, the carry-over's accessible name, copied from §3.11. |
| `hints.where` | "Look at hook {hook}." and "Try {X} on hook {hook}, just to see." | "Look along the {row} rows.", "Look at {X}.", "Try {X} on each hook it could still take." | E2: Where and Why never name a hook; Show which does. |
| `hints.why` and `then` | "Line {line} says {fact}, so {then}." with `then` naming hooks | "Line {line} says {fact}. {rel}" with `rel` (what the relation means) and `known` (what the marks already settle); `then` deleted | E2, the same reason. |
| `dates` | (none) | `daysShort` "Sun"…"Sat", `monthsShort` "Jan"…"Dec" | Added beyond C1 for the Shifts page's "Wed 10 Feb" (acceptance 10). |
| `dawn-1` (sealed) | no sign | `sign: {player: true, log: "You signed for the seed tray. It stays on the sill, which is where it lives."}` | C3: "Sign for it" pays off "That's you." The line is sealed, so it does not spoil the ending. |
| `dawn-3`, `helped-3` (sealed) | no sign | `sign: {name: "O. Marsh"}` | C3: Marsh signs for her own suitcase. |
| owner cards | signed by `who` | signed with each cast `name` exactly as written; `test/run.js` checks that each card's owner is the owner on that hook | Brief 5d. |

## Words per screen

Words are counted by whitespace; characters are shown as "c". "One path" is what a full-story player actually reads, with one ending.

| Screen | Practice | Shift 1 "The seed tray" | Shift 2 "The sun hat" | Shift 3 "The suitcase" |
|---|---|---|---|---|
| Hook (first frame) | (none) | 12 / 64c | 10 / 58c | 11 / 70c |
| Intro card (`start`) | 21 | 32 / 178c | 38 / 196c | 39 / 211c |
| Logbook (all lines) | 4 lines, 22 | 8 lines, 104; 55–79c each | 8 lines, 111; 66–85c | 9 lines, 115; 52–82c |
| Owner cards (hook 1…5) | (none) | 30 · 34 · 30 · 31 · 22 | 36 · 37 · 37 · 39 · 34 | 36 · 30 · 42 · 31 · 30 |
| Inline notes (mistake · hint · progress) | (none) | 6 · 10 · 13 | 10 · 12 · 11 | 9 · 11 · 8 |
| Ending (cards) | 7 | 52 (20 + 32) | 42 (18 + 24) | 60 (29 + 31) |
| "With help" ending | (none) | 19 | 23 | 22 |
| Short-mode closing line | (none) | 16 / 79c | 14 / 70c | 12 / 59c |
| Recap · next | (none) | 18 · 9 | 15 · 8 | 14 · 11 |
| Story words, all text / one path | 28 / 28 | 334 / 281 | 366 / 314 | 366 / 318 |

Chrome:
- The rule (help) text is 78 words / 374c.
- Rung labels are 10–14c.
- `windowEmpty` is 56c, `winLine` 40c and the share line 66c.

## Second pass: a first-time player, in play order

This pass reads only what a player sees: hook, intro, logbook, hint rungs, cards, inline notes, ending, next line, share line and "Story so far". It follows the scripted run described at the top of this file.

**Practice ("Three hooks")**
- The margin page reads as Marsh's ("three hooks to practise on. Every line is true."). It teaches the rule without saying "tutorial".
- Hint 2 is "Line 2 says the kite is Luis's", against the logbook line "Luis came for the kite". The paraphrase is clear.
- "There. You'll be fine on your own." is the right size for a practice win.
- Flagged: the share line would say "Shift 0". README: never offer Share on the practice page.

**Shift 1**
- The hook and the intro make me want the logbook. The struck "~~last~~" in line 1 is the first thing I notice, and I don't know why yet. That is the intended effect.
- The hints read as a person explaining, for example: "Line 2 says the red glove turned up straight after the violin case. So the red glove always hangs one hook on from the violin case." Since the brief's pass, Where and Why never name a hook; "Show which" does ("Look at Ticket E, hook 5.").
- The wrong mark is caught kindly: "Fix that first: every hint after it would be built on it."
- Mr Abara's dry umbrella and Priya's slice with the candle are the beats I would quote to a friend.
- The Ticket E card ("Nobody comes to the window. The seed tray stays on the sill.") lands as a small, sad open question.
- The ending answers it in two cards. "That's you." is the line that lands.
- Flagged: June's card arrives on the winning move, straight before the ending. Without the dawn scene between them, that is three cards in a row. Kept, with README wiring (S06).
- Flagged: the "mistake" beat only fires when a whole hook is complete and wrong. My single wrong mark did not trigger it, so most players will never see "Crossings-out are allowed. Mine has plenty." Accepted, because it is the right trigger for "nobody comes to the window". The line is in the journal only if seen.

**Shift 2**
- The hook is a good joke with a sting.
- "Somebody is ~~leaving~~ hoping" reads as Marsh talking about a stranger. Only in shift 3 does it turn out to be about herself.
- Kofi's heron count goes from forty-one in the logbook to forty-two at the window. Small, and it rewards reading.
- Tomasz's "Dawn. I promised." followed by the dawn ending works best when he is last. When he comes earlier, it still reads as a promise.
- "Spring, perhaps. Or the one after. Or…" is the deepening the arc needed.
- "Next shift: Wednesday 24 February. The nights are getting shorter." The date reads naturally.

**Shift 3**
- The intro now notices that the sun hat is gone. Without that line, Marsh wearing it at dawn came from nowhere.
- Line 8 is the heaviest plant in the story. A careful player will guess Marsh before dawn, and that is acceptable: the payoff is not who she is but that she gets on the train, and that the last line turns round ("That was for me.").
- Mr Abara's "I may be doing it on purpose" gives the shift its laugh before the goodbye.
- The ending is 60 words and does not waste one. Shift 1's signature "night clerk, last shift" comes back as "passenger, first train".
- "The seedlings want water on Thursdays. The logbook has blank pages." hands the story to the player, and the page's "Leave a line for the next clerk" makes that real.

**"Story so far"**
- The present-tense journal reads like a station diary.
- Margin notes appear in it ("Read it twice. Nobody minds."). That is fine: it is still Marsh's voice.

## Left open

- **S06 pacing.** The first earned beat is usually later than 1:00. An earlier trigger, for example the first line fully used, would need a new engine event. That was not added, to keep the trigger set the core knows.
- **Winning move.** The final owner card and the ending (2 cards) arrive together. Mitigation is in the page (README): owner card, then the dawn scene, then the ending.
- **Catch-up order.** With `serial.catchUp`, a player could open shift 3 first. Its ending names the sun hat from shift 2. `Engine.shifts` now opens a shift only after the one before is done; the page must use it (README).
- **Short and Off modes and `sign`.** `PZ.story.run` shows only `ep.short` at the solve in Short mode, and its journal drops `sign`. The page opens the sealed beat itself in every mode to read `sign`, and keeps the sign log in its journal (README, Ending).
- **Casebook text.** Generated casebook lines are plain (no clerk's voice, no story), by design (story off).
