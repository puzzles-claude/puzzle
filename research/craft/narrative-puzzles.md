# Narrative puzzles: craft study for @puzzle

Studied 2026-12-10. Scope: how the best games join story and puzzle, and what @puzzle templates should do about it. The templates are single-file Claude artifacts played in 2–15 minute sessions, mostly signed out and often on phones.

**Method.** Designer talks, interviews and postmortems (mostly Game Developer write-ups of GDC talks) and designers' blogs, read in full as text. WebFetch could not resolve hosts here (DNS `ENOTFOUND`), so pages were fetched with `curl` through the session proxy. Six pages were unreadable (thinkygames.com ×2 403, Wikipedia "Her Story" 429, Unity blog 404, TechCrunch 404, buffalo.edu 403); claims resting on search summaries say so. Internal inputs: SYNTHESIS §1, §3–§6; atlas NM; digest B; PDT; NF; REMIX; LEG. Measurements ran in scratch with Node 22 against `research/algorithms/deduction-and-ai-native.code.js` only (scripts in `/tmp/claude-0/s/745098434361/scratchpad/narr-scripts/`). No USPTO/TMview (G0) searches were run: every new name is a **working title, G0 search not run**. Labels: **[S]** source read this session, **[R]** internal research, **[M]** measured here, **[J]** judgement, **[D]** recommendation needing the owner's sign-off.

---

## 1. TL;DR

1. **The solve must be the story event.** Gilbert: "Each puzzle solved should bring the player closer to understanding the story" [R: NM]; Fernandez-Vara asks "does the solution constitute an event?" [S]. Every @puzzle beat is keyed to a puzzle state, never to a timer or a bare Next button.
2. **Text is a reward served in small portions** (Failbetter, inkle, Warr [S]). Caps: hook ≤12 words, beat card ≤60 words, ≤450 story words per 10-minute episode, nothing to read before the first puzzle.
3. **Three types fit a 2–15 minute single file:** a light frame, deduction-as-story (the clue lines are the prose) and a meta reveal (the last answer reframes the rest). Metaphor, knowledge gates and environmental story work only in small doses.
4. **Range:** nine slate templates are calm and light-framed; three are story-rich: Crossing Notes (the giver's story), Casebook Grid, Lockbox Trail (§6).
5. **Story never touches the logic.** It lives in CONFIG (`story` plus per-puzzle `beats`); solvers never read it; `story.mode: "off"` gives the identical puzzle, with goldens checked in all modes.
6. **Remix-safe by construction:** `PZ.story.check` validates ids, triggers, cast, lengths, URLs and spoilers (Weinberg's ancestor sets [R: NM]) with "CONFIG.path: problem. Fix: …" messages. A broken story falls back to story-off for viewers.
7. **Twists are planted twice, shown by the board, told in ≤2 cards at the solve,** and never appear in the thumbnail or share text (★64, ★66).
8. **Soft hooks, not cliffhangers:** cliffhangers raised the wish for the next episode without raising enjoyment (Hahn et al. 2023, search summary). Past episodes stay playable; no loss copy (C5).
9. **Accessibility:** Skip story on every card, a Story setting (full/short/off), a "Story so far" journal, no auto-advance or typewriter, reduced-motion scene changes and text alternatives.
10. **Three new concepts** (titles pass the mark lint [M]): **Marrowby Lost Property** (deduction-as-story), **Ostley Row Mending** (metaphor as a weekly serial), **Tamsmere Night Market** (ten-minute mini-hunt).
11. **[D] Prototype Marrowby Lost Property as the narrative flagship,** built on E6 and published in slot 5 (Wed Jan 27) as the launch face of the logic-grid template; Casebook Grid's generated case survives as its story-off mode. Lockbox Trail (a kit, heaviest build, four engines) should not be the flagship; Tamsmere becomes its house episode.
12. **The house shift is verified [M]:** 8 lines (9 constraints), one solution, grade T2, every line needed; tutorial unique at T2; split seats leave 648 and ≥1,000 solutions alone; generated 5×3 skeletons take 0.73/1.40 ms (p50/p95), so T2 shift drafting is cheap and checkable.

---

## 2. Exemplar teardowns

Each entry: the technique, why it works, and **Take** (what @puzzle should do).

**1. Gorogoa (Jason Roberts, 2017).** A wordless parable told by aligning four illustrated panels. Roberts allowed no interaction inside one tile, so every solution joins two scenes: "The source of all your power is where you choose to look" [S]. The solve *is* the plot event, two worlds meeting, with no language. **Take:** when a solve visibly joins things (halves, a route, a lit bed), narrate that join. (Game Developer 2018; GDC 2018 "The Design of a Cosmic Acrostic".)

**2. Return of the Obra Dinn (Lucas Pope, 2018).** Deduction-as-story on a rigid matrix: Pope moved late from "how they died" to "who they are", "filling out a matrix of features for your list of identities" [S]. Fates confirm only in sets of three, blocking guesses without a fail state [S]. Close reading builds the story in the player's head. **Take:** confirm in chunks; keep the matrix simple and the story in the evidence. Avoid the name and fate-book framing (NM A6).

**3. Her Story (Sam Barlow, 2015).** Archive search over clips, first five results only; the detective's questions are omitted. "When a player's imagination adds the detail, the story becomes a lot more powerful … The art is in not showing things"; twists "reboot the simulation" [S]. **Take:** omission is free in a single file; write twists that send players back over what they read. Avoid archive framing (NM A7).

**4. The Case of the Golden Idol (Color Gray Games, 2022).** Frozen scenes; fill an account of events with words from the scene. The aim: feel "like a detective through gameplay and not just through narrative flavor". Whole-scroll right/wrong frustrated players, so the team added sub-puzzles and "two or fewer slots are incorrect"; scenes hold only needed facts plus interesting misdirection; a group of four or five tested each scenario [S]. Players feel smart "not because their character is wearing a deerstalker hat" [S]. **Take:** chunked confirmation, minimal scenes, silent playtests. Avoid the slotted-scroll look (NM A5).

**5. Florence (Mountains, 2018).** Mechanic-as-metaphor: speech-bubble jigsaws need fewer pieces as the couple grows close and turn jagged in arguments. Ken Wong: "The feeling or story has to come from the interactions, not from the images" [S]; more than half the level ideas failed [S]. **Take:** difficulty and piece shape can carry feeling (Ostley Row, §7); budget to discard half.

**6. Unpacking (Witch Beam, 2021).** About 1,000 items across seven homes; in the boyfriend's flat there is no place for her diploma, "the villain you never meet". "Empathy through detective work": handling forces you to consider each object [S]. No branching; subtractive design. **Take:** objects carry character more cheaply than prose (Marrowby's items, Parcel Pack's labels); never branch a calm game.

**7. A Monster's Expedition (Draknek, 2020).** Museum placards from a confused curator between puzzles. Philippa Warr: "I really wanted the text to feel like a reward system. When the player solves a puzzle they get a story or a joke as a reward, or as an opportunity to take a breather" [S]; standalone pieces held together by tone ("Is granite funny?"). **Take:** the model for every calm daily note: ≤90 characters, standalone, one voice.

**8. Monument Valley 2 (ustwo, 2017).** Mother and daughter move as one, separate, then the child follows at a distance; players "still instinctively knew that the mother and daughter must be reunited" (Lea Schonfelder) [S]. Text interludes came late and reluctantly. **Take:** show a relationship in movement and colour before words. "Monument Valley" is a ustwo mark.

**9. Cocoon (Geometric Interactive, 2023).** Wordless; where players stalled, Jeppe Carlsen would "inject an extra step", a "mental staircase" [S]; music confirms the right track. **Take:** the hint ladder is our staircase; confirm progress with sound or light, not text.

**10. The Witness (Thekla, 2016).** Puzzles teach their rules without text; story is optional (audio logs, environmental puzzles), and an ending hides in an early area [S: Wikipedia]. **Take:** teach with the level (PDT); story is collectable, never required.

**11. Outer Wilds (Mobius, 2019).** "Knowledge being the only real thing of value"; upgrades were removed. Curiosity needed familiarity first (an early intro failed), and show-don't-tell set pieces beat found text [S]. **Take:** a ten-minute twist lands only in a familiar world, so spend the first minute on the setting. Avoid loop framing (NM A10).

**12. Heaven's Vault (inkle, 2019).** Every translation, even a wrong one, feeds the story; no fail state. Jon Ingold: "procedural content always smells like procedural content. But then it follows up with this really specific, really unique beat … and that feels like magic" [S]. **Take:** pair a generated puzzle with one hand-written beat at the solve.

**13. 80 Days and inkle on reading.** "If you give people at least half an excuse not to read something then they won't"; snippets of "100 words or less" mean "the player almost reads the text by accident"; Failbetter meters text "in very small portions"; story should "flesh out the game elements, rather than the gameplay existing to spread the story out"; "people definitely see text before they read it" [S]. **Take:** hard caps, with text arriving as a reply to a player action.

**14. Professor Layton (Level-5, 2007–).** A story frame around puzzle-book puzzles; Hino later made every puzzle relevant to the story (Nintendo Life 2014) [S]. Fernandez-Vara: unrelated puzzles "become interruptions rather than facilitators" [S]. **Take:** a light frame suits calm templates; once there is a story, the puzzle must be the event.

**15. Hitman GO (Square Enix Montréal, 2014).** Nodes and lines first, dressing later; nothing moves until you do; "waiting" was cut because it broke puzzles [S]. **Take:** design the puzzle, then dress it; dressing never adds a move or a rule.

**16. Inscryption (Daniel Mullins, 2021).** Cabin escape-room puzzles persist across runs; "much of what continues to draw the player into Inscryption exists outside of the rules of the game" [S]. **Take:** a meta layer outside the core puzzle (Tamsmere's map) can carry story while the core stays pure.

**17. Lorelei and the Laser Eyes (Simogo, 2024).** Puzzles as communication, tested as sketches: "A puzzle should be structured like a good joke, with a good buildup that culminates in a surprising punchline" [S]. **Take:** every episode is set-up, escalation, punchline.

**18. Chants of Sennaar (Rundisc, 2023).** Languages learned by observation; a journal validates guesses in batches. Difficulty tracks the number of unknown words (3 early, 12 later); "every puzzle, every NPC, every object has a very good reason for being there" [S]. **Take:** tune by unknowns; give every element an in-world reason.

**19. Strange Horticulture (Bad Viking, 2022).** Identify plants from an incomplete reference book through a tactile, board-game-like desk (drag the map out of a drawer) [S]. **Take:** a tactile logbook and shelf make deduction feel like a job, not a form.

**20. Puzzle hunts (MIT Mystery Hunt and descendants).** David Wilson: "minimize the flavortext"; the 2014 Hunt rule: "flavortext should not be necessary to solve any puzzle"; when the theme ran through everything, "each puzzle that used the theme became a little anecdote" [S]. Evan Chen: a puzzle as a choreographed "mystery movie" with guard rails [S]. Metas solvable at 70–80% of feeders [R: NM]. **Take:** Tamsmere's design; never "Mystery Hunt" as a name.

**21. Escape rooms.** In Nicholson's survey (175 facilities), 39% of rooms tell their story through the puzzles, and narrative "can get in the way" for some [R: NM]. "The UI isn't a puzzle" (Elumir); Lacuna has many inputs and one output channel, with wrong answers leading to worse continuations, not game over [S]. **Take:** one output channel (return, accuse, open) and a skippable story.

**22. Wordle (Josh Wardle, 2021).** One a day "enforced a sense of scarcity"; the shared grid has no link because one would look "trashy" [S]. The story is social: everyone had the same morning. **Take:** a daily's story is the shared puzzle; spoiler-free, URL-free shares. "Wordle" is a NYT mark.

**23. Puzzmo (Hon and Orta, 2023).** Notes before play and constructor notes after, a response to people assuming computers made the puzzles [R: BIC]; daily puzzles "generate conversations from a common context, like weather in the UK" (Adrian Hon) [S]. **Take:** a named person on the first screen and a human after-note answer AI suspicion best.

**24. Episodic hooks (TV research).** Hahn et al. 2023: cliffhangers raised the wish to see the next episode without changing enjoyment; Wirz 2022: more arousal, no gain in intent to continue (both from search summaries); the Zeigarnik effect is contested. **Take:** end on a soft door ("Next shift: Wednesday. Tomasz has promised to play something."), never a countdown or threat.

---

## 3. A taxonomy of story–puzzle integration

A template picks **one primary type and at most one support type** [J]. Costs assume one `index.html` with code-drawn SVG and a game part of ≤140 KiB (SYNTHESIS check 58).

| Type | Exemplars | Use when | Cost in a single file | Remix risk |
|---|---|---|---|---|
| **T1 Frame / wrapper**: a hook line and a solve line around an unchanged puzzle | Layton, Hitman GO | Calm templates; a light setting with no plot | ~0.3 KB; about an hour of writing; length lint only | Low |
| **T2 Micro-fiction reward**: one standalone note per puzzle, shown at the solve | A Monster's Expedition, Puzzmo notes | Dailies; a reason to come back without a plot | 60–90 B per note; a 150-day runway ≈ 12 KB; ~150 notes ≈ 2 writing days; length and blocklist lint | Low |
| **T3 Environmental**: the board or scene changes as you solve | The Witness, Unpacking, Monument Valley | The board can visibly become something (a lit garden, a full van) | 5–20 KB of SVG states, plus reduced-motion variants; art time dominates | Low for colour and text; remixers cannot redraw |
| **T4 Mechanic-as-metaphor**: a rule or a piece shape carries the feeling | Florence, MV2, Unpacking | A short arc where difficulty itself means something | Bespoke variants per beat, about half of which fail (Florence); one verifier per variant | High: editing text cannot change the metaphor, so it ships as house content |
| **T5 Knowledge-gated**: something learned earlier opens something later | Outer Wilds, Heaven's Vault, Sennaar | Only in miniature: one answer reused as a later key | PBKDF2→AES-GCM locks (~2 KB of code); needs familiarity first, which is hard under 10 minutes | Medium |
| **T6 Deduction-as-story**: the clues are the prose; solving reconstructs events | Obra Dinn, Golden Idol, Her Story, Strange Horticulture, logic-grid mysteries | Story-rich 5–15 minute play | Solver exists (zebra subset 18.0 KB raw [M]); 2–4 KB of text per case; verifier proves one solution and the grade | Low if facts are structured and text is free |
| **T7 Meta-puzzle reveal**: feeder answers combine; the last answer reframes | Hunts, escape rooms, the Inscryption cabin | ≥3 feeders; group play; a 10–45 minute arc | DAG plus locks ≈ 6 KB; feeders from several engines; Monte Carlo timing (NM) | Medium: dangling references, unsolvable metas |
| **T8 Serialised daily story**: date-keyed beats across days | Wordle (social), Puzzmo, NM D6 | A weekly arc over short dailies | Date keys, catch-up rules, local-date and DST tests; runway authoring | Medium: remixers reorder episodes |
| **T9 Personal / gift story**: the viewer is the author | Crossing Notes, Snapshot Shuffle | Make & Give | Maker UI plus `sanitizeGift`; quality depends on the giver | Visitor-content rules (★57) |
| **T10 Companion voice**: one guide reacts to states | Layton's cast, NM G1/G3 | Onboarding; first mistake, first hint | ~20 lines, each once per session (G3) | Nagging; the persona must never mislead |
| **T11 Branching choice** | 80 Days | **Avoid in v1** | Doubles verification; choice judgement fights puzzle calm (Unpacking chose not to branch) | High |

**What fits 2–15 minutes.** T1, T2, T6 and T9 complete an arc in one sitting; T7 needs ≥10 minutes and suits groups; T8 spreads an arc across days, so each day must stand alone; T3 and T4 make the payoff felt but carry little plot alone [J].

---

## 4. Writing rules for @puzzle

### 4.1 Voice

- **House narration** follows the @puzzle copy tone (craft study `deep-time.md`): plain declarative sentences, present tense, second person for the player, verb first then consequence, British spelling as in SYNTHESIS, no exclamation marks, no emoji.
- **Never in story text:** "AI", brain or health claims (check 16), words that score the player ("genius", "fail"). Never claim a generated puzzle was hand-made; after help, say "with help".
- **Characters** speak in the first person with one verbal habit each (Marsh writes times as "06:05" and never finishes a sentence about herself), use specific nouns ("a cake tin", not "a container"), and never wink at or scold the player.

### 4.2 Length limits per screen (phone, 360×640)

At 360 px a 16 px line holds roughly 40 characters [J]; the Crossing Notes clue bar shows about 46 characters across its two lines (SYNTHESIS §6.2, GF3 R6). The caps follow from that.

| Element | Cap | Why |
|---|---|---|
| Title | 2–4 words (★62) | Gallery card |
| Hook line (start card) | ≤12 words, ≤70 characters | One line under the title |
| Intro card | ≤40 words, ≤240 characters | About 10 s to read |
| Inline note under the board | ≤90 characters | 2–3 lines; the board does not move |
| Clue or logbook line | ≤92 characters | ≤3 lines in a clue panel (a 46-character clue bar ellipsises longer lines) |
| Beat card | ≤60 words, ≤320 characters | About 8 lines, no scrolling |
| Ending | ≤80 words over ≤2 cards | Gilbert's 10/80/10 shape |
| Recap ("Previously") | ≤25 words | One card |
| Button label | ≤18 characters, verb first | Thumb reach |
| Story per 10-minute episode | ≤450 words, clue lines excluded | ~2 min at ~240 wpm |
| Story per 3-minute daily | ≤40 words | Note plus solve line |

The ~240 wpm silent-reading rate is from memory (Brysbaert 2019), not re-checked here. `PZ.story.check` enforces the caps; over-long text is an editor error, never a silent cut.

### 4.3 Hook lines and pacing

A concrete place or object plus one oddity, in the present tense: "Five lost things hang at Marrowby Halt tonight. One has no name." No question at the player ("Can you…?" reads like an advert), no superlatives or difficulty boasts, never the twist. Test: it could open a short story, and it implies something to do.

**Pacing.** Structure every episode like a joke (Simogo [S]) inside Gilbert's 10/80/10. *3-minute daily:* hook line, play, one-line payoff. *10-minute episode:* set-up ≤1 minute with the first solve-earned beat by 1:00 (★47); escalation in 3–5 beats, each earned by a solve; the open question deepened at about two-thirds (Marrowby's nameless Ticket E); twist at the solve; payoff ≤1 minute. Never two cards in a row without play between them, except the ending.

### 4.4 How to reveal

1. **Plant at least twice.** Two or more earlier lines must read differently afterwards. Write the player's "I should have realised" sentence first (Fernandez-Vara [S]).
2. **Show, then tell.** The board or scene changes first (dawn comes up), then at most two cards.
3. **At the solve, never mid-puzzle.** A mid-puzzle beat may deepen a question, never answer it.
4. **Reframe, don't add.** No new characters at the reveal; the answer was in the clues ("reboot the simulation" [S]).
5. **Keep it hidden.** House endings are sealed (§5.4) and never appear in the thumbnail, `claude:search` text or share card (★64, ★66).

### 4.5 Endings

Close the loop the hook opened, returning to the opening image (the dark office at dawn). Land one feeling, not three. Leave one soft door, never a countdown (§2, entry 24), and give one thing to do: share, play next, or "leave a line". After a Reveal, show a quieter ending with no celebration, marked "with help" (as Lantern Beds' rung 6). Never punish: no "game over", no lost progress, no loss copy (C5).

### 4.6 Humour versus mood

One register per template. Calm templates use mood; story-rich ones may use warm humour from character detail ("Is granite funny?" [S]): the joke is an object or a habit, never the player. No humour in hint or error text, where clarity comes first. No puns that fail in translation (Fernandez-Vara [S]): a Spanish remix must still work. No in-jokes about other games (LEG).

### 4.7 Inclusive and IP-safe writing

- **People.** Cast names from many cultures, never with ethnicity as the trait; no phonetic accents; disability, illness, age and body shape are never the twist, the clue or the villain.
- **Family-safe house content.** The gallery is all-ages: lost things, missing cakes and surprise parties, not murder. Remixers may go darker in their own copies.
- **Fictional places.** No real people, brands, institutions or towns as settings. Quotations only under LEG's public-domain date rule (published ≤1930 and author died ≤1955; one year later from 1 Jan 2027).
- **Marks.** Every story string runs through `markHits` (LEG §6 plus the check-11 extension) as editor warnings. Never "Clue", "Cluedo" or "Murdle" as a name; never "Golden Idol-style" or "like Obra Dinn". "Logic grid", "deduction", "hunt" and "escape" are generic.
- **Look-trap.** Our deduction UI is a hook board and a logbook, not a slotted scroll, a fate book or a clip archive (NM A5–A7).

### 4.8 Accessibility of story text

- **Skip and turn off.** "Skip story" on every card closes it and keeps the text in the journal. A Story setting (full/short/off) in prefs serves players for whom narrative "gets in the way" (Nicholson [R]).
- **Journal ("Story so far").** An ordered list of every beat seen, from the menu: both the replay and the screen-reader transcript (NM G4).
- **Cards are dialogs** (`role="dialog"`, focus to the heading, Esc or Continue closes). Inline notes go to a polite live region; nothing is announced twice.
- **No auto-advance** (WCAG 2.2.1) and **no typewriter effect**, which also makes screen readers stutter.
- **Reduced motion.** Scene changes crossfade in ≤150 ms or snap; "dawn" becomes a palette swap. Scenes are `aria-hidden` SVG, and each story-bearing change has a one-sentence alternative in `CONFIG.text` ("The waiting-room light comes on.").
- **One markup.** A crossed-out word is written `~~word~~` and built as an `<s>` element with a visually hidden "crossed out:" prefix. No HTML strings; render with `textContent` (★57).
- **Real text.** Story text scales with zoom, passes the theme contrast audit and carries `lang`.

---

## 5. Story architecture for templates

### 5.1 Principles

1. **Separation.** Solvers, generators and graders never read `story` or `beats`. A story fault plays story-off for viewers, shows editors the standard error box, and lands in `__qa.errors` so the critic fails the build. It never blocks play.
2. **Keyed to puzzle states, by id.** Beats reference unit ids the engine declares (bed `c`, entry `4a`, hook `hook-3`, node `meta`), never positions or times.
3. **Facts are structured; prose is free.** Where the story *is* the puzzle (deduction), each line carries machine-checkable `facts` and the text is a skin; a lint warns when the text omits a value its facts name.
4. **Absent means off.** A CONFIG with no `story` key is valid and plays plain. Every engine passes its goldens in the full, short and off modes.

### 5.2 Schema

**Core change request [D] (C12).** Allow one optional top-level `story` key in the REMIX F3 shape for shared story data; per-puzzle beats live in the existing content array. `PZ.story` (`check`, `run`, `journal`, `seal`, `open`) goes into core (~6 KB [J]). If C12 is refused, cast and setting move into each content item.

```js
var CONFIG = {
  lang: "en",
  text: { /* chrome strings, including skipStory, storyMenu, journal, replay, continue, sealedWait, sceneAlt{...} */ },
  theme: { /* REMIX F3 */ },
  rules: { /* engine rules */ },
  story: {                                  // optional; absent = "off"
    mode: "full",                           // "full" | "short" | "off"; the viewer's Story setting can only lower it
    cast: [ { id: "marsh", name: "O. Marsh", role: "the clerk before you" } ],
    setting: { place: "Marrowby Halt", time: "night shift" },
    serial: { id: "marrowby", start: "2027-01-27", every: 14, catchUp: true },   // optional (T8)
    after: { prompt: "Leave a line for the next clerk", keep: "device", max: 90 },  // optional
  },
  /*PUZZLES*/ episodes: [                    // or puzzles: [...] in non-story templates
    { id: "seed-tray", title: "The seed tray", hook: "Five lost things hang at Marrowby Halt tonight. One has no name.",
      /* engine-specific puzzle fields here */
      beats: [
        { id: "open",   on: "start", text: "…" },
        { id: "abara",  on: "unit", key: "hook-1", who: "abara", text: "…" },
        { id: "slip",   on: "mistake", once: true, who: "marsh", text: "…" },
        { id: "dawn",   on: "solved", sealed: "v1:…", alt: "Dawn comes up over the platform." },
        { id: "helped", on: "revealed", text: "…" },
      ],
      recap: "…", next: "…" },
  ] /*PUZZLES*/
};
```

**Triggers (`on`).** Each engine declares which triggers and which `key` forms it supports, and `check()` rejects any others.

| `on` | Fires when | `key` | Engines |
|---|---|---|---|
| `start` | the puzzle opens (once) | — | all |
| `unit` | a unit is completed (and correct where the engine confirms units, as E6 does; E1 fires on rule-complete only, because answer checking there is opt-in) | engine unit id: bed `a`–`j`, entry `4a`, word id, waymark `12`, pair id, parcel id, `hook-1`–`hook-n` | E1, E2, E4, E5, E6 |
| `progress` | a fraction of units is done | `0.25`, `0.5`, `0.75` | all with units |
| `node` | a DAG node is solved (E6 campaign) | node id | E6 |
| `mistake` | the first rule conflict, or a wrong complete unit | — (`once: true` implied) | all |
| `hint` | the first hint is used | — | all |
| `idle` | ≥90 s without progress (once) | — | all |
| `solved` | solved without Reveal | — | all |
| `revealed` | finished with Reveal | — | all |
| `return` | first open on a new local day | — | serial templates |

### 5.3 Validation (`PZ.story.check`) and its messages

All messages use the core phrase style (C1).
- **Shape:** unknown keys get "did you mean"; ids match `^[a-z0-9-]{1,30}$` and are unique. `CONFIG.story.mode is "on". Fix: use "full", "short" or "off".`
- **Triggers:** `on` must be declared by the engine and `key` must exist. `CONFIG.episodes[0].beats[3].key "hook-6" is not a unit of this puzzle. Fix: use hook-1 to hook-5.`
- **Cast:** `who` must be in `story.cast`. `CONFIG.episodes[0].beats[1].who "abarra" is not in story.cast. Fix: did you mean "abara"?`
- **Lengths** (§4.2): `CONFIG.episodes[0].beats[1].text is 74 words; the limit is 60. Fix: cut 14 words or split it into two beats.`
- **Spoiler lint (warning):** a `unit` or `node` beat may mention only values or answers from its own unit or its ancestors (Weinberg [R: NM]). `CONFIG.episodes[0].beats[1].text mentions "violin case", which hook-1 does not reveal. Fix: move the line to that hook's beat or remove the word.`
- **Also:** no URLs in story text; `markHits` warnings for editors; a missing `solved` beat is a warning (the default win line shows); `serial.start` must be a valid date and episodes × `every` must fit the runway; an episode may mention only cast from `story.cast` or earlier episodes.

### 5.4 Sealed endings

House content stores `sealed: "v1:<salt>:<iv>:<ciphertext>"` instead of `text`, keyed by PBKDF2 (100k iterations) over the normalised solution string: about 13.6 ms per derivation [R: NM], invisible at the solve. It is **deterrence only**: it hides the ending from a glance at the source, not from anyone who runs the solver (a 5×3 case has only (5!)³ = 1,728,000 assignments [M], and the clues solve in milliseconds). Never call it "secure". Plain `text` endings are valid for remixers; editors get a "Seal this ending" button that prints the replacement CONFIG line.

### 5.5 Short and off modes

**Short:** hook line and a one-sentence solve line, inline, no cast, no cards. **Off:** no story; clue lines stay, because in deduction they are the puzzle; the win line comes from `text`. The viewer's Story setting can lower the mode, never raise it. Calm templates ship `"short"`.

**Daily continuity.** `serial` maps episode *i* to the local date `start + (i−1) × every`. Every earlier episode stays playable (catch-up); `recap` shows once when the previous episode was skipped; the `return` beat plays once per local day; never a countdown or a "you missed" line. Seen beats and the journal live in `PZ.state.store` under `serial.id`, so a remix with a new id starts fresh.

### 5.6 REMIX GUIDE additions (two lines)

- "Story lives in `story` and in each puzzle's `beats`. The puzzle never reads them, so rewrite freely; `check()` reports lengths, keys and spoilers."
- "To turn the story off, set `story.mode` to "off"; the puzzles stay the same."

---

## 6. Story treatments for the launch slate

Mode key: **calm and light-framed** = `story.mode: "short"` (T1/T2/T3); **story-rich** = `"full"`. Flagships stay calendar-neutral (CAL rule 2): a story is not a seasonal theme. Each entry: premise · told through play · beat at the solve · tone.

**1. Lantern Beds — a star-placement grid.** *Calm and light-framed.* A walled night garden needs one lantern in every row, column and bed before the night-walkers come through; nobody is named, the garden is the character. · The halo shows the no-touch rule and a finished bed warms its border (T3); a ≤90-character gardener's note sits under the board (T2): "The moonflowers opened early. Someone left the gate on the latch." · The ripple lights the garden, the note's second half appears ("…and the watering can is back by the pond."), then "Every bed is lit. The garden settles." · Quiet, nocturnal.

**2. Crossing Notes — a crossword from your own words.** *Story-rich (personal, T9).* You build a crossword from words that belong to you and someone else, and they solve their way to your message; the weekly house crossing has only a light frame. · Clues are memories ("Where we got lost in the rain, 5"), so recognition tells the story. · The grid settles, then the reveal card shows the giver's message; the house crossing ends with a short human-written editor's note on one choice in the grid (Puzzmo-style). · Warm, private.

**3. Loom Logic — a picture-logic grid.** *Calm and light-framed.* A weaver's pattern book has lost its pictures; each grid is a pattern card and its clues are thread counts. · The picture emerges (T3); weekend sets come in threes with a shared theme ("Things on a windowsill"). · Colour fills in and a caption appears: "Heron. Woven for the mill door." Draw-your-own adds a ≤40-character caption (fit beside the ~26-character picture in the 120-character hash still to be measured). · Crafty, calm.

**4. Word Orchard — a word search from your list.** *Calm and light-framed.* Words ripen in rows; today's list is today's harvest. · Found words drop into a basket. · The leftover letters lift out in reading order and spell the keeper's saying ("PICK SLOWLY"), the classic hidden message. Needs `makeWordSearch` to fill leftovers with message letters (untested) and a lint that leftover count equals message length. · Gentle, a little wry.

**5. Casebook Grid — a logic-grid case.** *Story-rich.* Small everyday cases told by the people in them; the house face is **Marrowby Lost Property** (§7), and the generated weekly case remains as story-off. · Clue lines carry voice; each correct row brings that person to the window with a ≤50-word beat. · A sealed ending turns the last line around. · Warm, wry, never gory.

**6. Kindred Cards — match pairs with a true par.** *Calm and light-framed.* A card table of things that belong together: cup and saucer, key and lock, kite and string. · Matched pairs settle side by side until the table is a still life (T3); classroom term sets ship story-off. · "Everything has its other half tonight." then "14 turns. The best possible is 12." · Cosy.

**7. Snapshot Shuffle — your photo as tiles.** *Calm and light-framed (personal).* Your photo, cut up; you put it back, and the story is yours. · An optional caption before play ("Where was this?") stays on the device. · The seams fade and the caption appears under the photo like a print in an album. · Personal, quiet.

**8. Trailmark — a number trail.** *Calm and light-framed.* Numbered waymarks along a hill path; connect them in order to walk it. · The path draws as a walked line over a contour map; the daily note names one landmark on the way. · A walker dot reaches the end: "Trail complete. The view from the signal box is worth the climb." · Outdoorsy, calm.

**9. Lockbox Trail — an escape-room kit.** *Story-rich (T7).* A kit for trails of answer-locked boxes with story between them; its house episode should be **Tamsmere Night Market** (§7). · Each opened lock plays a beat that mentions only its ancestors in the DAG. · The final box opens its sealed ending. · House episode warm; makers choose their own tone under `check()`, and at T2 Claude drafts beats around fixed locks.

**10. Beam Garden — mirrors and light.** *Calm and light-framed.* A glasshouse at dawn; mirrors route the first light to every seedling. · Wordless: each seedling unfurls when light reaches it (T3, with light as care). · The glasshouse fills with colour: "Every seedling has its light." · Bright, almost wordless.

**11. Courtyard Shuffle — a sliding-block escape.** *Calm and light-framed.* After market day, carts block the courtyard; slide them until the baker's cart can roll out. · Carts are named by their goods (apples, rugs, flowers), so moves read as a scene; par is "the porter's count"; carts and cobbles, no red car or grey lot (LEG §7.4). · "Out by the gate in 18 moves. The porter manages 16." · Bustling, lightly funny.

**12. Parcel Pack — polyomino packing.** *Calm and light-framed, with micro-fiction.* The last post van of the day; every parcel must fit. · Each parcel carries a 3–6 word label ("For Nan. Mind the jam."), shown on tap (T2). · The doors close and the van pulls away: "Six o'clock. Nan's jam is in the middle, where it's safe." · Cosy, gently funny.

---

## 7. Three new story-first concepts

**Name check [M].** `namecheck.js` tested every title and subtitle against LEG §6 `MARKS`, the check-11 extension, the other marks NM and LEG name, every exemplar title above and the `-rdle`/`-ldle` pattern: zero hits. Each title is three words, a coined place name plus generic words. **Working titles, G0 search not run**; G0 must also check whether a coined place name is real.

### 7.1 Marrowby Lost Property — "a deduction story in one night shift"

- **Premise.** Your first night at the lost-property window of Marrowby Halt, a small country station. The clerk before you has gone home, leaving five things on the hooks and a logbook that says, if you read it carefully, whose they are.
- **Mechanics (E6 + DED zebra kit).** Hooks are positions (the order items were found), each with item, owner and place found; logbook lines are the clues, each carrying checked `facts`. Row confirmation, hint ladder, sealed ending, split seats.
- **10-minute episode.** 0:00 hook line · 0:05 cold open · 0:15 tutorial, first owner at the window by ~0:40 · 1:00 main shelf, each correct row brings its owner and a vignette · ~9:00 dawn, the logbook's last page opens · 9:40 "leave a line", share, soft door.
- **Wow.** Ticket E has no name all night. At the solve it is "for whoever comes next": the seed tray on the sill is yours, and three planted lines read differently.
- **Tiers.** T0/T1 get everything; T2 extras in §7.5.

### 7.2 Ostley Row Mending — "a week of mending, one piece at a time"

- **Premise.** You keep the bench at a repair shop on Ostley Row. Each day someone brings something broken; you fill the break with offcuts from the scrap tin and it goes home with a note.
- **Mechanics (E4, Parcel Pack's DLX packing with drag and rotate).** Weekdays: fill the gap using **4 of today's 5 offcuts**; the spare drops into the tin. Sunday: the shop's own cracked sign, filled exactly by the week's six spares. Verifier: a DLX count with an optional-piece column must find one choice-and-placement per day, and Sunday's exact cover must be unique; days are self-contained, so catch-up and any play order keep Sunday valid.
- **Episodes.** Weekday ~3 min: a ≤20-word request, packing, the seams glow, a ≤40-word owner's note. Sunday ~10 min: recap, the six spares on the bench, the sign, then the week's notes pinned around it, showing who has kept the shop going: "Nothing that came through the door this week was wasted."
- **Wow.** The pieces that "didn't fit" all week fit each other (T4 + T7 + T8).
- **Tiers.** T0 everything (the tin lives in `state.store`; if it is lost, Sunday hands out the six pieces anyway). T2: Claude writes owner notes for a remixer's objects, never shapes. **Cost:** E4 drag and rotate lands in week 12; each week needs 7 verified shapes and 7 SVG outlines.

### 7.3 Tamsmere Night Market — "a ten-minute puzzle hunt"

- **Premise.** The night market at Tamsmere opens once a month. Someone has been leaving a lit lantern at every stallholder's door, and tonight four stalls each hold a puzzle that points to who.
- **Mechanics (E6 DAG + locks; feeders from four engines).** A 5×5 Lantern Beds board whose lit squares read letters off the price board (E1); a 5×5 mini crossing with a shaded diagonal (E5); a short letter trail (E2); a 3×3 logic mini-grid (E6). The meta places the four answers on the market map, tracing the route of the bell-ringer who closes the market and walks everyone home. Solvable with any 3 of 4 (0.75, inside NM's 70–80%; `analyzePuzzleGraph` reports the slack).
- **Episode.** 0:00 map and intro · 0:40–8:00 four stalls in any order · 8:00 meta · 9:30 lanterns light along the route, sealed ending.
- **Wow.** Answers earned separately become one walk across the map.
- **Tiers.** T0 everything; T1 plus seat codes so each phone takes stalls; T2 beats drafted around fixed answers, team progress via `room` later. **Cost:** needs E1, E2, E5 and E6, so week 9 at the earliest: Lockbox Trail's house episode.

### 7.4 Comparison and recommendation

| | Marrowby Lost Property | Ostley Row Mending | Tamsmere Night Market |
|---|---|---|---|
| Primary type | T6 deduction (+T3) | T4 metaphor + T8 serial (+T7) | T7 meta reveal |
| Engines | E6 only (DED kit verified) | E4 drag/rotate (week 12) | E1, E2, E5, E6 (week 9+) |
| Content per episode | ~300 story words, 8–12 lines | 7 shapes, 7 outlines, ~200 words/week | 4 feeders + meta, ~350 words |
| Main risk | Grade tuning; row guessing | Shape design; drag on phones | Size; four engines |

**[D] Prototype Marrowby Lost Property now, as slot 5's build.**
1. It needs only kits that exist and were measured: the zebra solver (0.73/1.40 ms per 5×3 case [M]) and NM locks (13.6 ms). Nothing waits on E2–E4.
2. Deduction is where story and puzzle are one object: the logbook lines are the prose, the most story per byte. Deduction reviews best on Steam (SYNTHESIS slot 5).
3. It keeps "No AI-native flagship": the full experience is T0; Claude is an owner extra.
4. Its remixes are the top use cases: a team mystery, a birthday reveal, a classroom case.
5. It costs no extra slot: it is the E6 proof Casebook Grid was going to be, plus a story layer.

**Not the alternatives.** Casebook Grid as specified has generated cases with no authored beat (Ingold's "smells like procedural content"); it survives as story-off mode and maker. Lockbox Trail is a kit, the heaviest build, with stories that belong to its makers. Ostley Row waits for E4 (Lab or Seasonal after Parcel Pack).

### 7.5 Full brief: **Marrowby Lost Property — a deduction story in one night shift**

**Pitch.** A short, warm detective story with no crime. Five lost things hang on five hooks at a country station, and the previous clerk's logbook says whose they are. Each correct hook brings its owner to your window; at dawn, the one thing nobody claims turns out to be meant for you. A shift takes 8–12 minutes; a new one arrives every 14 days with recurring regulars (Weekend Challenge). Every shift has exactly one solution reachable by reasoning alone, and the maker turns it into "a mystery about us".

**Rules (shown text, 74 words, QB3).** "Five things were left at the station today. Each hangs on a hook, in the order it was found. Work out what is on each hook, whose it is, and where it was found. Every line in the logbook is true. Tap a picture to rule it out; tap again to choose it. When a hook is right, its owner comes to the window. There is one answer, and you never need to guess."

**CONFIG fields (REMIX F3 + C12).**
```js
var CONFIG = {
  lang: "en",
  text: { title: "Marrowby Lost Property", subtitle: "a deduction story in one night shift", rule: "…",
          rows: { item: "Item", owner: "Owner", place: "Found" }, skipStory: "Skip story", journal: "Story so far",
          sceneAlt: { dawn: "Dawn comes up over the platform.", window: "{name} comes to the window." } /* … */ },
  theme: { light: { bg: "#f3eee4", ink: "#1f2a30", board: "#e4dac8", accent: "#2f6f6a", line: "#8a7a63" }, dark: { /* … */ }, radius: 8, font: "system" },
  rules: { confirm: "row", hints: true, checking: "opt-in", splitSeats: [2, 3], timer: "hidden", maker: true },
  story: { mode: "full",
    cast: [ { id: "marsh", name: "O. Marsh", role: "the clerk before you" }, { id: "abara", name: "Mr Abara" } /* tomasz, june, priya */ ],
    setting: { place: "Marrowby Halt", time: "night shift" },
    serial: { id: "marrowby", start: "2027-01-27", every: 14, catchUp: true },
    after: { prompt: "Leave a line for the next clerk", keep: "device", max: 90 } },
  /*PUZZLES*/ episodes: [
    { id: "seed-tray", title: "The seed tray", hook: "Five lost things hang at Marrowby Halt tonight. One has no name.",
      sets: { item:  ["umbrella", "violin case", "red glove", "cake tin", "seed tray"],
              owner: ["Mr Abara", "Tomasz", "June", "Priya", "Ticket E"],
              place: ["waiting room", "carriage 2", "footbridge", "platform bench", "windowsill"] },
      lines: [
        { id: "l1", says: "06:05, waiting room: one umbrella. First find of my ~~last~~ shift, so hook 1.",
          facts: [["same", "umbrella", "waiting room"], ["hook", "waiting room", 1]] },
        /* l2–l8 below */ ],
      beats: [ /* below */ ], next: "Next shift: Wednesday 10 February. Tomasz has promised to play something." },
  ] /*PUZZLES*/
};
```

**Content format.** `sets` holds 3 attributes × N values (N = 3–6); facts name values by label, resolved by `check()` with "did you mean". Fact verbs map one-to-one to DED clue types, with 1-based hooks: `hook`→`at`, `notHook`→`notAt`, `same`, `notSame`, `before`→`leftOf`, `rightBefore`→`directLeft`, `nextTo`, `oneBetween`. A line holds 1–2 facts and ≤92 characters; a text lint warns when `says` omits a value its facts name. No solution is stored: `check()` derives it on load (≤2 ms), so answer and lines cannot drift apart.

**The house shift (verified [M]).** One solution, grade T2, 26 deduction steps (14 tier 1, 12 tier 2, none tier 3); dropping any line leaves 2–3 solutions.
- l1 as above (2 facts).
- l2 "The red glove turned up straight after the violin case." `rightBefore violin case, red glove`
- l3 "Tomasz rang from the city. He left his in carriage 2, under the seat." `same Tomasz, carriage 2`
- l4 "June crosses the footbridge every evening for the view. That's where hers fell." `same June, footbridge`
- l5 "Priya rang about a tin. Birthday tomorrow, so it had better be in one piece." `same Priya, cake tin`
- l6 "Ticket E goes on the last hook. Don't let anyone talk you out of it." `hook Ticket E, 5`
- l7 "The windowsill find came straight after the one from the platform bench." `rightBefore platform bench, windowsill`
- l8 "Whatever came out of carriage 2, I found it before June's." `before carriage 2, June`

Solution by hook: 1 umbrella, Mr Abara, waiting room; 2 violin case, Tomasz, carriage 2; 3 red glove, June, footbridge; 4 cake tin, Priya, platform bench; 5 seed tray, Ticket E, windowsill. Two drafts were rejected: one graded T3 (two contradiction steps), too hard for shift 1; the 10-line version had a redundant line.

**Solver and guarantee.** Source: `research/algorithms/deduction-and-ai-native.code.js` (`countSolutions`, `gradePuzzle`, `nextDeduction`, `hintFor`, `clueText`, `generateZebra`; subset 18.0 KB raw [M]). Adaptations: (1) pass `PZ.rng` instead of `mulberry32` and regenerate goldens (§4.1 golden trap); (2) a Marrowby theme for `hintFor` ("found third", "hook 3", not "the third house"); (3) map constraint indices to lines, because `hintFor` counts constraints and l1 holds two, so its "clue 2" is l1's second fact [M]. Every shift (house, generated or remixed) must give `countSolutions(…, 2).count === 1`, `gradePuzzle(…).maxTier` in band (T2 for shifts 1–3, ≤T3 after), and never tier 4. Generated skeletons for story-off mode and T2 drafting: 200/200 seeds at N5 M3 `maxTier: 2`, 10/11/12 clues (p10/p50/p90), 0.73/1.40 ms [M]; N4 M3 gives 7–9 clues; N6 M3 at `maxTier: 3` gives 12–14 clues, 83% T3. Editor messages:
- `CONFIG.episodes[0] has 2 solutions. Fix: add a line such as "The cake tin was on hook 4."` (a true `hook` fact where the two solutions differ);
- `… has no solution: lines l5 and l8 cannot both be true.`;
- `… is graded T3; shift 1 allows T2. Fix: add a line or replace l7.`

**Onboarding.** Tutorial "Three hooks" (N3 M2): unique, T2, every line needed [M]; first puzzle of a first visit, under 60 s (★47). Lines: "Hook 1: a scarf." · "Luis came for the kite." · "The thermos turned up before the kite." · "Ben's was found before Mrs Osei's." Solution: scarf/Ben, thermos/Mrs Osei, kite/Luis. Tapping a line highlights the chips it names; each correct row brings its owner to the window; then Marsh: "There. You'll be fine on your own."

**Hint ladder** (Lantern Beds ladder fed by `nextDeduction`): 1 Where "Read l5 again." · 2 Why "l5 says Priya's is the cake tin, and you know the cake tin is on hook 4." · 3 Which: pulses the chips · 4 What: applies the step ("with help") · 5 Check (opt-in): "2 of your choices disagree with the logbook." · 6 Reveal, then the `revealed` ending. Offers follow PSY limits; at T2 Claude may reword rungs 1–2 only, with the leak check.

**Story beats** (≤300 words, lines excluded).
- **open** (`start`): "Your first night at Marrowby Halt. The clerk before you has gone home. Five things hang on the lost-property hooks, and her logbook says whose they are, if you read it carefully."
- **hook-1** (Mr Abara): "Mr Abara opens the umbrella indoors to check the spokes. 'It was my wife's,' he says. 'She never trusted the sky here.' He closes it again. It is not raining."
- **hook-2** (Tomasz): "Tomasz runs the length of the platform. He played his audition on a borrowed violin, he says, and they took him anyway. He holds the case like a dog that found its way home."
- **hook-3** (June): "June takes the glove and pulls its partner from her coat pocket. 'Nine winters, these two.' She doesn't put them on. She goes back up the footbridge for the view."
- **hook-4** (Priya): "Priya lifts the lid an inch and lets it fall shut. 'Still in one piece.' She leaves you a slice on a paper napkin. It still has a candle in it."
- **hook-5**: "Ticket E has no name on it, only the letter. Nobody comes to the window. The seed tray stays on the sill." (Deepens the question; does not answer it.)
- **slip** (`mistake`, once, Marsh): "Crossings-out are allowed. Mine has plenty."
- **dawn** (`solved`, sealed, 2 cards): "The last page of the logbook opens. Ticket E is filled in, in the same hand: For whoever comes next." / "That's you. The seedlings have lived on that sill through forty years of night clerks. Water them on Thursdays. Leave something for the next one. — O. Marsh, night clerk, last shift."
- **helped** (`revealed`): "Every item is back on its hook. Ticket E is for whoever comes next. Tonight, that's you." No dawn animation.

Each hook beat names only its own row (spoiler lint clean); the twist is planted three times (l1's crossed-out "last", l6, the tutorial note).

**Feel, share, serial, groups.**
- Rule-out 60 ms; choose 140 ms. A correct row: the owner's silhouette slides to the window (240 ms) with a soft bell. A complete but wrong row: the window stays empty, the tags tilt once, no buzzer. Dawn: night-to-morning palette over 1.2 s as the first train passes. Reduced motion swaps or crossfades each.
- Share (opt-in, no URL, no spoilers): `Marrowby Lost Property · Shift 1 · 9:42 · no hints · all five home`.
- Serial (§5.5): a new shift every 14 days; first arc six shifts (12 weeks) with the regulars recurring; seasonal shifts only as Seasonal Variants.
- Split seats: seed codes deal lines to 2–3 phones; no seat may solve alone. House shift: seat A (l1, l3, l5, l7) leaves 648 solutions, seat B (l2, l4, l6, l8) ≥1,000 [M].

**Viewer tiers.** **T0/T1:** tutorial, every shift, split seats, journal, sealed endings, and "leave a line" kept on the device and shown back next shift. **T2:** (1) *At the window*: Claude voices an owner from a fact sheet (their row and vignette) on NF F3's `personaPrompt`/`acceptPersona` pattern; replies must cite fact ids, cites outside that row are rejected; `quick` tier, Stop button, one question per click; it never decides the logic. (2) *Draft a shift*: `generateZebra` skeleton → Claude writes lines over the given facts → `check()` proves unique and in band. (3) In an owner's copy, their Claude writes the "line for the next clerk" into CONFIG (owner content, not visitor content).

**Remix hooks.** `text`, `theme`, `story`, `episodes` (sets, lines with facts, beats). Examples: (1) "Our office kitchen: five things nobody washes up": new sets and lines, `check()` proves uniqueness. (2) "A birthday mystery for my sister; the last item is her present": Ticket E becomes her name; the ending stays plain in the private copy or is sealed with the editor button. (3) "Spanish, for my class, no story": `lang: "es"`, translated `text` and lines, `story.mode: "off"`; facts untouched, so the puzzle is identical. The in-page maker shows a live verdict ("one solution ✓ · T2" / "2 solutions: add a line"), plays via a text code (the labels alone exceed the 120-character hash) and offers "Copy for Claude".

**Accessibility.** Chips are buttons named state-first ("umbrella, hook 3, ruled out"), ≥28 px at 360 px; rows are announced on confirmation; the logbook is a list; the crossed-out word reads "crossed out: last"; contrast mode adds letter tags to icons; beats follow §4.8.

**Size.** Game part ~70 KB: zebra subset 18 KB and case code 2.3 KB [M], plus estimates for the hook board (~20 KB), SVG scene and icons (~15 KB) and house text (~6 KB) [J]; the story runner (~6 KB) sits in core. With the ~155 KiB core, the page is ≈225 KiB, under 300 KiB.

**Definition of done.**
1. Every house shift unique, in band, no tier 4, every line needed (or flagged as colour); tutorial unique; each split seat leaves >1 solution.
2. `check()` fault fixtures (unknown label; 2 solutions with the add-a-line fix; no solution naming the conflicting lines; over-band grade; over-long beat; bad trigger key; unknown `who`; missing ending) each show the error box to editors and a story-off game to viewers.
3. Goldens identical in full, short and off modes.
4. The sealed ending opens only from the solved board; its text is absent from the page source (grep).
5. 360×640 `compact`: hook board plus three logbook lines without scrolling; 320×568 with pinch zoom.
6. axe 0 violations at start, mid-shift, a beat card and the ending; keyboard-only solve.
7. Anonymous emulator run: tutorial → shift → ending → share text.
8. Reading playtest (≥5 people): median story-reading time ≤2 min in a ≤12-min session; ≥4/5 call the ending fair; watch for row brute-forcing (fallback: confirm two rows at a time, after Obra Dinn).
9. Fresh-Claude remix test ≥8/10 (REMIX).
10. G0 logged; `markHits` clean on every string; look-trap review (no word-slot scroll, no fate book).
11. Passes check 58.

**Open questions.** Is row-by-row confirmation too generous? Does "Ticket E" read as a mystery or as a glitch? Should the generated weekly case keep the "Casebook Grid" name inside this artifact or ship later as a Variant?

---

## Sources

Read in full this session (fetched with `curl` via the proxy):
- Gorogoa: gamedeveloper.com/design/how-rigid-design-limitations-improved-i-gorogoa-i-s-puzzles; …/video-how-i-gorogoa-i-blends-storytelling-with-puzzle-design
- Obra Dinn: gamedeveloper.com/design/for-lucas-pope-i-return-of-the-obra-dinn-i-was-a-bunch-of-appealing-design-problems; filmstories.co.uk/features/exploring-return-of-the-obra-dinns-rule-of-three
- Her Story: gamedeveloper.com/design/-powerful-stories-require-ambiguity-a-story-about-i-her-story-i-
- Golden Idol: gamedeveloper.com/design/case-of-the-golden-idol; …/road-to-igf-2023/-the-case-of-the-golden-idol-i-used-frequent-testing-to-improve-its-mystery-solving
- Florence: gamedeveloper.com/audio/designing-i-florence-i-to-convey-the-ineffable-feeling-of-being-in-love; 80.lv/articles/gdc-a-florence-postmortem
- Unpacking: gamedeveloper.com/gdc2022/gdc-2022-unpacking-a-narrative-through-1-000-household-items; …/design/unpacking-the-design-pillars-of-a-chill-puzzle-game
- Outer Wilds: gamedeveloper.com/design/live-die-repeat-how-i-outer-wilds-i-piques-curiosity-in-an-ambivalent-solar-system; …/business/explaining-the-value-of-show-don-t-tell-storytelling-in-i-outer-wilds-i-
- Heaven's Vault: gamedeveloper.com/design/how-inkle-developed-its-own-ancient-language-for-i-heaven-s-vault-i-; blog.zarfhome.com/2019/05/heavens-vault-design-ruminations
- inkle and reading: gamedeveloper.com/design/how-to-remove-the-frustration-of-reading-in-games; …/business/-i-80-days-i-building-the-perfect-text-adventure-for-mobile; …/design/threats-luggage-and-mild-peril-designing-i-80-days-i-; if50.substack.com/p/2014-80-days; emshort.blog/2019/01/20/conversation-as-gameplay-talk
- A Monster's Expedition: gamedeveloper.com/game-platforms/the-relaxing-open-world-puzzle-design-of-i-a-monster-s-expedition-i-
- Monument Valley: gamedeveloper.com/design/telling-an-emotional-tale-through-mechanics-in-i-monument-valley-2-i-; invisionapp.com/inside-design/secrets-behind-the-success-of-monument-valley
- Cocoon: gamedeveloper.com/design/mental-staircases-and-paradoxical-suitcases-crafting-the-world-hopping-puzzles-of-cocoon; remapradio.com/articles/a-house-of-cards-built-on-trust-puzzle-design-in-cocoon-2
- Puzzles and writing (Fernandez-Vara): gamedeveloper.com/design/gdc-online-making-puzzles-and-writing-work-together; …/design/merging-puzzles-and-story-in-simon-the-sorcerer
- Inscryption: gamedeveloper.com/design/how-game-jam-sacrifices-became-inscryption
- Hitman GO: gamedeveloper.com/design/being-smart-being-stupid-with-i-hitman-go-i-s-design; …/design/for-square-enix-designing-i-hitman-i-as-a-board-game-just-made-sense
- Professor Layton: nintendolife.com/news/2014/03/level_5s_president_discusses_professor_laytons_origins_and_plans_for_more_unique_games_in_the_series
- Lorelei: nintendolife.com/features/a-puzzle-should-be-structured-like-a-good-joke-the-influences-and-craft-behind-lorelei-and-the-laser-eyes
- Chants of Sennaar: gamedeveloper.com/design/immersing-players-in-the-culture-of-a-people-with-language-puzzler-chants-of-sennaar
- Strange Horticulture: gamedeveloper.com/design/deep-dive-strange-horticulture
- The Witness: en.wikipedia.org/wiki/The_Witness_(2016_video_game)
- Hunts: mit.edu/~dwilson/puzzles/puzzlewriting.html; blog.evanchen.cc/puzzles; darocaro.github.io/wrapup
- Escape rooms: elumir.itch.io/present-quest/devlog/207738; gamedeveloper.com/design/detective-game-design-puzzles-vs-story-lacuna-devlog-
- Wordle: boston.com/news/national-news/2022/01/04/he-made-wordle-for-his-partner-now-its-an-online-hit
- Puzzmo: adrianhon.substack.com/p/puzzmo; also.kottke.org/23/11/0043361-the-puzzmo-manifesto-work
- G. T. Karber: en.wikipedia.org/wiki/G._T._Karber (genre context only; "Murdle" is a registered mark and must not appear on surfaces)

Not readable (403/429/404); search summaries used where cited:
- thinkygames.com (Golden Idol, Blue Prince);
- en.wikipedia.org/wiki/Her_Story_(video_game);
- blog.unity.com (Inscryption);
- techcrunch.com (Wordle);
- buffalo.edu (Hahn cliffhangers).
