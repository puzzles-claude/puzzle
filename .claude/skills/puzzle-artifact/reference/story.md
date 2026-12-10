# Story: when and how a puzzle page tells one

Source: `research/craft/narrative-puzzles.md` (§1 TL;DR, §3 taxonomy, §4 writing rules, §5 architecture, §7 concepts).
Quality bar checks 11, 16, 47, 57, 62, 64, 66 apply to story text. **Status:** core 0.2.0 ships `PZ.story` (C12:
`check`, `run`, `journal`, `seal`, `open`) as the optional `pz-story` block that only story pages carry (§6), with the
house story look of "Light as material" (§6a). The CONFIG
shape in §4 is unchanged, so a page with a local runner upgrades by deleting the runner, not by rewriting CONFIG.
Sections marked **TO FILL** wait for house story content.

## 1. The one rule

**The solve is the story event.** Every beat is keyed to a puzzle state (a unit done, a mistake, the solve), never to a
timer or a bare Next button. Text is a reward served in small portions; nothing to read before the first puzzle.
Story never touches the logic: solvers, generators and graders never read it, and `story.mode: "off"` gives the identical
puzzle (narrative-puzzles §1.1-1.5).

## 2. Pick one type (plus at most one support type)

| Type | Use when | Cost | Remix risk |
|---|---|---|---|
| **T1 Frame**: hook line + solve line around an unchanged puzzle | calm templates (the default: `mode: "short"`) | ~0.3 KB | low |
| **T2 Micro-fiction reward**: one note per puzzle at the solve | dailies; a reason to return | 60-90 B/note | low |
| **T3 Environmental**: the board or scene changes as you solve | the board can become something (a lit garden) | 5-20 KB SVG | low for text |
| **T6 Deduction-as-story**: the clue lines are the prose | story-rich 5-15 min (mystery, book club) | 2-4 KB text/case + solver | low if facts structured |
| **T7 Meta reveal**: feeder answers combine, last reframes | ≥3 feeders, groups, 10-45 min | DAG + locks ~6 KB | medium |
| **T8 Serial daily**: date-keyed beats across days | a weekly arc over short dailies | date keys, DST tests | medium |
| **T9 Personal / gift**: the viewer is the author | Make & Give (team jokes, gifts) | maker UI + sanitising | visitor-content rules (#57) |
| T4 metaphor, T5 knowledge gate, T10 companion | small doses only | — | — |
| **T11 Branching** | **avoid in v1** | doubles verification | high |

Best fits for a 2-15 minute single file: **T1, T6, T7** (and T2/T9). A "mystery for my book club" is T6 primary, T7 support
at most. A "crossword from my team's jokes" is T9: the giver writes the clues; the page writes nothing about real people.

## 3. Writing rules (§4)

**Voice.** Plain present tense, second person, verb first then consequence, British spelling, no exclamation marks, no
emoji. Never "AI", brain or health claims, or words that score the player ("genius", "fail"). Never claim a generated
puzzle was hand-made; after help, say "with help". Characters speak in first person, each with one verbal habit, use
specific nouns ("a cake tin"), never wink at or scold the player.

**Length caps** (phone 360×640; enforced by the check, an over-long line is an editor error, never a silent cut):

| Element | Cap |
|---|---|
| Title | 2-4 words |
| Hook line | ≤12 words, ≤70 chars |
| Intro card | ≤40 words, ≤240 chars |
| Inline note under the board | ≤90 chars |
| Clue or logbook line | ≤92 chars |
| Beat card | ≤60 words, ≤320 chars |
| Ending | ≤80 words over ≤2 cards |
| Recap ("Previously") | ≤25 words |
| Button label | ≤18 chars, verb first |
| Story per 10-minute episode | ≤450 words (clue lines excluded) |
| Story per 3-minute daily | ≤40 words |

**Hooks.** A concrete place or object plus one oddity, present tense: "Five lost things hang at Marrowby Halt tonight. One
has no name." No question at the player ("Can you…?"), no superlatives, never the twist.

**Pacing.** 10/80/10. Daily: hook, play, one-line payoff. 10-minute episode: set-up ≤1 min with the first solve-earned
beat by 1:00; 3-5 escalating beats each earned by a solve; deepen the open question at about two-thirds; twist at the
solve; payoff ≤1 min. Never two cards in a row without play between them, except the ending.

**Reveals.** Plant at least twice (write the player's "I should have realised" sentence first); show (the board changes),
then tell in ≤2 cards; at the solve, never mid-puzzle (a mid-puzzle beat may deepen a question, never answer it); reframe,
don't add (no new characters at the reveal); keep it out of the title, `claude:search`, thumbnail and share text
(#64, #66).

**Endings.** Close the loop the hook opened, return to the opening image, land one feeling, leave one soft door (never a
countdown or cliffhanger), give one thing to do (share, play next, "leave a line"). After Reveal: a quieter ending marked
"with help", no celebration. No "game over", no lost progress, no loss copy.

**Register.** One per template: calm templates use mood; story-rich ones may use warm humour from character detail (the
joke is an object or habit, never the player). No humour in hints or errors. No puns that break in translation. No in-jokes
about other games.

**Inclusive and IP-safe.** Cast names from many cultures, never with ethnicity as the trait; no phonetic accents;
disability, illness, age and body shape are never the twist, clue or villain. House content is family-safe: lost things,
missing cakes, surprise parties, not murder. Fictional places only; no real people, brands, institutions or towns.
Quotations only if public domain (published ≤1930 and author died ≤1955; one year later from 1 Jan 2027). Run every story
string through `name-lint.mjs --text`. Never "Clue", "Cluedo" or "Murdle" as a name; never "Golden Idol-style" or "like
Obra Dinn" ("logic grid", "deduction", "hunt", "escape" are generic). The deduction UI is a hook board and a logbook, not
a slotted scroll, a fate book or a clip archive.

**Accessibility.** "Skip story" on every card (text stays in the journal); a Story setting full/short/off; a "Story so
far" journal (also the screen-reader transcript); cards are inline sections under the board, never modals, and take no
focus (the viewer forbids focus before the first tap); Continue removes a card; inline notes
go to the polite live region once; no auto-advance and no typewriter effect; reduced motion = ≤150 ms crossfade or snap;
each story-bearing scene change has a one-sentence alternative in `CONFIG.text`; `~~word~~` becomes `<s>` with a visually
hidden "crossed out:" prefix; render with `textContent`, never HTML strings.

## 4. CONFIG shape (§5.2; keep it identical so pages upgrade to core's PZ.story)

```js
story: {                                  // optional; absent = "off"
  mode: "full",                           // "full" | "short" | "off"; the viewer's Story setting can only lower it
  cast: [ { id: "marsh", name: "O. Marsh", role: "the clerk before you" } ],
  setting: { place: "Marrowby Halt", time: "night shift" },
  serial: { id: "marrowby", start: "2027-01-27", every: 14, catchUp: true },   // optional (T8)
  after: { prompt: "Leave a line for the next clerk", keep: "device", max: 90 }  // optional
},
/*PUZZLES*/ episodes: [                    // or levels/puzzles in non-story templates
  { id: "seed-tray", title: "The seed tray", hook: "…",
    /* engine fields */
    beats: [
      { id: "open",  on: "start", text: "…" },
      { id: "abara", on: "unit", key: "hook-1", who: "abara", text: "…" },
      { id: "slip",  on: "mistake", once: true, who: "marsh", text: "…" },
      { id: "dawn",  on: "solved", text: "…", alt: "Dawn comes up over the platform." },
      { id: "helped", on: "revealed", text: "…" } ],
    recap: "…", next: "…" }
] /*PUZZLES*/
```

Triggers (`on`): `start`; `unit` (key = an engine unit id the engine declares: bed `a`, entry `4a`, `hook-1`…);
`progress` (`0.25`/`0.5`/`0.75`); `node` (DAG node id); `mistake` (once); `hint` (first hint); `idle` (≥90 s without
progress, once); `solved` (without Reveal); `revealed`; `return` (first open on a new local day, serials). Each engine
declares which triggers and key forms it supports.

Principles: **separation** (a story fault plays story-off for viewers, shows editors the error box, lands in
`__qa.errors`, never blocks play); **keyed by id**, never position or time; **facts structured, prose free** (in T6 each
clue line carries machine-checkable `facts`; lint warns when the text omits a value its facts name); **absent means off**
(the engine's selfTest must pass in full, short and off).

## 5. Validation messages (core phrase style)

The check must report, as "CONFIG.path problem. Fix: …":
- shape: unknown keys with "did you mean"; ids `^[a-z0-9-]{1,30}$`, unique; `CONFIG.story.mode is "on". Fix: use "full", "short" or "off".`
- triggers: `on` declared by the engine, `key` exists: `CONFIG.episodes[0].beats[3].key "hook-6" is not a unit of this puzzle. Fix: use hook-1 to hook-5.`
- cast: `who` in `story.cast` (with "did you mean").
- lengths: `CONFIG.episodes[0].beats[1].text is 74 words; the limit is 60. Fix: cut 14 words or split it into two beats.`
- spoiler lint (warning): a `unit`/`node` beat may mention only values from its own unit or ancestors.
- no URLs in story text; mark-lint warnings; missing `solved` beat is a warning; `serial.start` a valid date and the
  runway long enough; an episode mentions only cast from `story.cast` or earlier episodes.

Sealed endings (house content only): `sealed: "v1:<salt>:<iv>:<ciphertext>"` keyed by PBKDF2 (100k iterations) over the
normalised solution (~13.6 ms). Deterrence only: never call it "secure". Remixers may use plain `text`.

Modes: **short** = hook + one-sentence solve line, inline, no cast, no cards (calm templates ship this). **off** = no
story; clue lines stay (in deduction they are the puzzle). Serial: episode *i* on local date `start + (i−1) × every`;
earlier episodes stay playable; `recap` once after a skipped episode; `return` once per local day; never "you missed";
seen beats and journal in `PZ.state.store` under `serial.id`.

REMIX GUIDE lines (add both when a page has a story):
- "Story lives in `story` and in each puzzle's `beats`. The puzzle never reads them, so rewrite freely; `check()` reports lengths, keys and spoilers."
- "To turn the story off, set `story.mode` to "off"; the puzzles stay the same."

**Where core's `PZ.story.check` differs from the Marrowby runner** (core 0.2; Marrowby keeps its own `storyCheck`):
- A unit key lists the keys: `CONFIG.episodes[0].beats[1].key "hook-6" is not a unit of this puzzle. Fix: use one of
  hook-1, hook-2, hook-3, hook-4, hook-5. Did you mean "hook-1"?` (Marrowby: `Fix: use hook-1 to hook-5.`). A message
  carries at most one "Fix:"; a did-you-mean after "Fix: use one of …" reads "Did you mean …?", elsewhere "Fix: did you
  mean …?".
- A missing `hook` is a **warning** (`CONFIG.episodes[0].hook is missing, so this puzzle opens with no story line. Fix:
  add a hook of at most 12 words.`), not an error; so are a missing `short` in short mode and a missing `solved` beat
  in full mode.
- Two cards on one trigger and key draw a warning (`… is a second start card after beats[0], so two cards would show
  back to back. Fix: join the two beats into one.`).
- The later-cast check (an episode names only cast from `story.cast` or earlier episodes) and the mark (name) lint stay
  in `scripts/name-lint.mjs`, not in core.
- Any error turns the story off (`mode: 'off'`) and play goes on; errors go to `__qa.errors`, warnings to
  `__qa.warnings`, never to the page.

## 6. Core's `PZ.story` (core 0.2, C12; contract `core/API.md` §3.8)

**The block.** `PZ.story` is the optional second block, `<script id="pz-story">` right after `<script id="pz-core">`
(`core/dist/pz-story.inline.js`, banner `== STORY pz-story <version> inline sha256:<hash> ==`, 23.2 KiB). **Pages
without a story don't carry it** and pay nothing: no `PZ.story`, no Story settings row, and a stray `CONFIG.story` is
neither checked nor run. `build-page.mjs <page>` adds the block when CONFIG has a top-level `story:` and takes it out
when it does not; `check-page.mjs` FAILs a story CONFIG without the block and counts the block in the game part (its
own line: warn > 20 KiB, fail > 24 KiB). Never edit the block; replace it whole. It keeps the full validator, warnings
included, so owners who remix story text see warnings in the page's QA. Reference page: `core/demo/story.html`.

**Check.** Through CONFIG (the usual path): `PZ.config.load(CONFIG, Engine.SPEC, { app, story: { content, triggers,
keys, labels, reveals } })` runs `PZ.story.check` after a clean check; story errors go to `__qa.errors` and turn the
story off, never the puzzle. Give the SPEC room for the keys (`story: {}` at the top; `hook, short, recap, next, beats`
as `{}` on the item) and let `PZ.story` check them. Directly: `PZ.story.check(cfg, opts)` -> `{errors, warnings, mode}`.
`content` names the content array (found from `episodes`, `puzzles` or `levels` if not given); `triggers` are the ones
your engine fires; `keys(item, on)` lists valid unit/node keys; `labels(item)` and `reveals(item, key)` drive the spoiler
warnings.

**Run** one puzzle's beats from the `game` script (never the engine):
```js
const ok = !!PZ.story && PZ.story.check(cfg).errors.length === 0;          // story faults: no story, play goes on
const tale = PZ.story && cfg.story ? PZ.story.run({ story: cfg.story, item: puzzle, app: APP, prefs, ok, shell,
  kicker: () => 'Plate ' + PZ.story.roman(n) + ' of ' + PZ.story.roman(count) }) : null;
const tell = (on, key) => (tale ? tale.fire(on, key).catch(() => []) : Promise.resolve([]));
tell('start');                                    // on open; 'unit'/'node' with a key; 'progress' with "0.25"|"0.5"|"0.75"
const chapter = (beats) => { const t = beats.filter((b) => b.kind === 'ending').map((b) => b.text).join('\n\n');
  return t ? PZ.story.chapter(t) : undefined; };              // the ending, as a chapter with a drop cap
PZ.feel.win({ …, compose }).then(() => tell('solved')).then(chapter)
  .then((end) => shell.win({ …, line: end ? '' : T.winLine, body: end }));  // is the result card's own text
```
- `fire(on, key, { unlock })` -> `Promise<beats shown>`; unseen beats only, one display at a time; an unknown trigger
  is a RangeError. Seen beats and the return day live under `pz.<serial.id or app>.story`.
- `mode()` is the lower of `CONFIG.story.mode` and the viewer's Story setting, read on every fire. Short: the hook
  at start and `short` at solved, as inline notes. Off: nothing.
- The default look is the house look (§6a); inline notes go to `shell.announce`. `run({ show(beat) })` draws every beat yourself (`beat = {id, on, kind: 'card'|'inline'|'ending',
  text, parts: [{text, struck}], who, alt, log}`); `~~word~~` comes as `{struck: true}`.
- `journal()` -> `[{id, text, log}]` in reading order (`textContent` only); `journalItem()` -> the Contents item
  "Story so far" with its count ("1 of 2"); `showJournal()` opens it; `reset()`.
- Settings: add `'story'` to `PZ.shell.init({ settings: [..., 'story'] })`. The row shows only when the block is on
  the page, so one game can list it with or without a story.
- Also: `mode(cfgMode, pref, ok)`, `beats(item, {on, key}, seen, mode)`, `markup(text)`, `TRIGGERS`, `CAPS`, `TEXT`.

### 6a. The story look (C2 §10; grafts 1 and 2)

The story speaks in the serif voice (Newsreader) and reads like a book; the puzzle keeps the house's sans.
- **The hook** is the line under the title in the band, 12 words at most: the page's `CONFIG.text.hook`
  (`shell.init({hook})`, or `shell.setHook` to change it). It is the poster's only story text. A level's own `hook` is
  its line in short mode, shown inline at its start.
- **The opening beat is inline, in the first frame.** A `start` card is a `section.pz-card` under the board (in the
  shell's lede), never a modal and never over the grid: the viewer forbids focus before the first tap, so a modal opened
  on load can neither take focus nor be read in order. The card has a kicker ("Plate I of III"), the speaker's name as
  its heading, the text in serif paragraphs, and **Skip story** and **Continue**. One card at a time: a newer card
  replaces the one on show (it is already in the journal). Skip story lowers the Story setting to short and says so in
  a toast.
- **Owner cards** (`who:` a cast id) are headed by the cast member's name ("Ada, the lamp keeper"); a card with no `who`
  is labelled "Story".
- **Logbook:** `PZ.story.logbook(lines, {fresh})` gives a ruled list with lower-roman numerals in mono, the line a hint
  just settled highlighted in the mark colour. Use it for clue lists and ledgers (the Marrowby ledger).
- **Chapter end:** the `solved` beat is the result card's own text: `PZ.story.chapter(text)` as `shell.win`'s `body`,
  in the serif with a **drop cap**, then the light curve and the figures (C2's chapter-end card). `run()` announces the
  ending and draws nothing for it, so on a phone it sits in the bottom sheet beside the board, never under it.
- **"Story so far" lives in the Contents** (the band's menu), as an item with a page-number-style note ("1 of 2"), next to
  the plates named like a book ("Plate I", "Plate II") and above Settings; the Contents ends with the colophon.
  `PZ.story.prose`, `chapter` and `roman` are there for a game that draws its own surfaces.
- **Skip story** is on every card; the text stays in the journal. Short mode shows the hook and the `short` line as inline
  notes; off shows nothing.

**Seal this ending** (house content only; deterrence, not security). In the editor, from the solved board:
`PZ.story.seal({ text, log }, PZ.story.norm(solutionWords))` -> `"v1:<salt>:<iv>:<ciphertext>"`; put it in the
`solved` beat as `sealed:` instead of `text:`. In play, `fire('solved', null, { unlock: PZ.story.norm(solutionWords) })`
opens it; a wrong key is a QA error and the beat is skipped. `norm('Waiting room')` -> `"WAITINGROOM"`. A
Marrowby-sealed ending opens with core's `open`.

`engine-test.mjs`: run `selfTest` once per mode if it accepts `{storyMode}`; otherwise say in the guide that story
never reaches the engine.

## 7. House concepts (from research; titles pass the mark lint)

- **Marrowby Lost Property** — deduction-as-story in one night shift (flagship; E6 logic grid; 5×3 case, 8 lines,
  9 constraints, one solution, grade T2). Full brief: narrative-puzzles §7.5.
- **Ostley Row Mending** — mechanic-as-metaphor weekly serial (§7.2).
- **Tamsmere Night Market** — a ten-minute puzzle hunt (§7.3).
Do not reuse these names for new pages; they are reserved house titles.

**TO FILL:** house story bible (approved cast, places, register per template) once the slate's story treatments
(narrative-puzzles §6) are signed off.
