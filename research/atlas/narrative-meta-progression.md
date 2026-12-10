# Atlas: Narrative Wrappers, Meta-Progression and Themed Experiences

_Scope: 65 mechanics that turn single puzzles into memorable games for the @puzzle program on Claude artifacts. Families: story wrappers, digital escape rooms and puzzle boxes, hunts and metapuzzles, ARGs and hidden layers, puzzle calendars and seasonal events, collections and achievements, hub worlds and level maps, character guides and hints, AI-narrated campaigns (`sample`), and social meta-goals. Also covered: design patterns (puzzle dependency charts, structures, pacing, gating), what research says about meta-progression and motivation, the ethics and law of retention mechanics, a platform mapping and a ranked top-15 · Researched 2026-12-10_

---

## TL;DR

- **A wrapper earns its place only if solving moves the story.**
  - Gilbert's 1989 rule is "Each puzzle solved should bring the player closer to understanding the story" [S4] (H).
  - Nicholson's 2015 survey of 175 escape-room facilities found four levels of theme integration: no theme, theme only, story only in backstory and goal, and "storytelling through puzzles" [S6] (H).
  - The top level was the *most common* one: 39% of the 224 rooms described, against 27% theme only, 21% backstory only and 13% no theme (corrected in verification: the earlier text said "about a quarter (27%)", a misreading of the garbled chart labels; the rendered Figure 7 settles it) [S6] (H).
  - Nicholson says no level is "right". Some players want only puzzles, and narrative "can get in the way" [S6] (H). **Ship a skippable story.**
- **Design every campaign as a puzzle dependency DAG before writing any prose.**
  - Gilbert works backwards from the end of each chain [S3] (H). He wants each solve to open "2 or 3 new" puzzles before the branches collapse into an act bottleneck [S3] (H).
  - Weinberg adds two tools [S5] (H):
    - Write narrative that refers only to puzzles in a node's *ancestor* set.
    - Watch the factorial blow-up: a layer of 13 parallel puzzles allows more than 6.2 billion solve orders.
- **Path-based structures are the escape-room default.** Nicholson's survey gives these shares of the 224 rooms that 124 of the 175 facilities described (the denominator is rooms, not facilities) [S6] (H):
  - path-based (parallel chains feeding a meta-lock): 45%;
  - sequential: 37%;
  - open: 13%.
  - Our default template should follow the hybrid that Nicholson describes [S6] (H). It runs a short linear tutorial, then 3–4 parallel paths, then one meta-lock.
- **Metapuzzles are the cheapest way to add meaning.**
  - *Pure* metas use only the answers. *Shell* metas add a structure to put the answers into [S9] (H).
  - Solvers usually crack a meta with 70–80% of the feeder answers and can *backsolve* the rest [S9] (M: one experienced solver's rule of thumb, "I'd say it's typically enough", not a measurement). This tolerance for partial answers is useful on a phone.
  - Normalize answers to the letters A–Z, the convention puzzle hunts use [S9] (H).
- **Motivation research favours *informational* rewards over *controlling* ones.**
  - In a meta-analysis of 128 studies [S16] (H):
    - expected engagement-, completion- and performance-contingent rewards lowered free-choice intrinsic motivation (d = −0.40, −0.36 and −0.28);
    - positive feedback raised it (d = +0.33);
    - unexpected tangible rewards had no undermining effect.
  - **Design rules:**
    - make badges surprises and feedback, not wages;
    - use no tangible or monetary prizes;
    - keep play optional and free.
- **Progress bars work, and so does a head start.**
  - Café customers bought coffee faster as they neared a free one [S21] (H).
  - A 12-stamp card with 2 "bonus" stamps was completed in 12.7 days, against 15.6 days for a plain 10-stamp card, about 20% faster [S21] (H).
  - Effort *resets* after a reward is earned [S21] (H). **Chain the next goal right away.**
- **Streaks are powerful and fragile.**
  - Highlighting a *broken* streak lowers later engagement. Letting people "repair" a streak weakens that effect [S24] (H).
  - Duolingo separated the streak from the daily goal. Day-14 retention rose by 3.3% (relative) in the A/B test, and a year later the number of learners on a 7+ day streak was up by over 40% [S23] (H for Duolingo's own report; the 40% is a before/after figure, not the A/B result).
  - **Ship forgiving streaks with repair. Never shame the player.**
- **Gamification depends on context and wears off.**
  - A review of 24 empirical studies found mostly positive results, but they depended on the context and the users, and there were novelty effects [S17] (H).
  - In a randomized experiment, badges, leaderboards and performance graphs raised competence. A meaningful story, avatars and teammates raised *relatedness* [S20] (H).
- **The public gallery strips every live feature.**
  - Explore viewers cannot ask Claude, download, use live features, save changes or comment. Signed-in viewers can see saved data "in most artifacts" but not change it; signed-out visitors cannot see saved data at all [S2][S67] (H).
  - **Every wrapper therefore needs a zero-capability floor:**
    - `localStorage` in try/catch with versioned keys;
    - plain `#name` routes;
    - `hot.snapshot` to survive republishes [S1] (H).
  - `sample` narration, `db` community goals and `downloads` certificates are boosts that work only in copies and organizations.
- **Page source is public, so lock lore cryptographically.**
  - Every viewer receives identical HTML [S1] (H).
  - Encrypt each chapter with AES-GCM under a key derived from the normalized answer. We measured PBKDF2 (100,000 iterations) plus decryption at **13.6 ms** (13.4–16.7 ms over re-runs in verification), and a wrong answer is rejected by the GCM tag (Node 22, 2.3 GHz Xeon) [S57][S68] (H for that machine).
  - Dictionary attacks stay possible for short answers: at 100k iterations one CPU core tries a 172,823-word list in roughly 40–45 minutes [S58][S68] (H).
- **An AI narrator may decorate the story but must never own the truth.**
  - LLM agents reached only 15% average progress on escape-room benchmarks without hints [S46] (H for the models tested in 2024–25; newer models may score higher, but the design rule rests on determinism as much as on this number).
  - Dungeon masters valued LLM text as "low-fidelity ideas" that kept their creative agency [S45] (H).
  - So the page owns the answers, the state and the dependency graph. `sample` writes flavour text and hints from that state. It costs the viewer's usage and asks for consent; the `default` tier takes 5–60 s to first text [S1] (H).
- **Use no dark patterns and no random paid rewards.**
  - The FTC lists these as dark patterns: baseless countdown timers, false limited-time messages, intermediate virtual currency and nagging [S27] (H).
  - Paid loot-box spending is linked to problem gambling (n = 7,422; η² = 0.054) [S28] (H).
  - In April 2018 Belgium ruled three games' loot boxes to be games of chance [S29] (H).
  - Advent of Code removed its global leaderboard after ten years because of stress, abuse and DDoS attacks [S11] (H).
- **IP: mechanics are free; names, rule text and art are not.**
  - Game ideas, names and methods of play are not protected by copyright [S52] (H).
  - "Advent of Code" says it is a US registered trademark and claims its "concept"; it also asks look-alike sites not to "make it look like Advent of Code or name it something similar" [S11] (H that the site says so; M for the registration itself, which was not checked in the USPTO record).
  - The New York Times filed to register "Wordle" in 2022 and has pursued clones and the look-alike name "Worldle" [S55] (M).
  - Avoid these names and specific games' trade dress:
    - Konami Code, Metroidvania, Real Escape Game, Mystery Hunt, Puzzled Pint, Wordle, Streak Freeze, Gamerscore;
    - Obra Dinn, Golden Idol, Her Story, Outer Wilds.
- **Tooling is mostly permissively licensed** (two graph renderers carry weak-copyleft parts).
  - inkjs is MIT; its runtime is 128,278 B on jsDelivr [S47] (H).
  - Twine output is "completely free to use any way you like" [S48] (H).
  - SugarCube is BSD-2 [S49] (H).
  - mermaid, @viz-js/viz and dagre declare MIT on npm [S56] (H), but two of them bundle other licences (corrected in verification):
    - @viz-js/viz is a WebAssembly build of Graphviz, and its `dist/viz.js` ships Graphviz object code (EPL-2.0) plus Expat [S62][S63] (H);
    - `mermaid.min.js` 12.4.1 bundles the ELK layout engine (elkjs: EPL-2.0 or GPL-3.0) and DOMPurify (MPL-2.0 or Apache-2.0) [S64] (H);
    - dagre 0.8.5 has not been published since 2019; the maintained fork `@dagrejs/dagre` (3.1.4) is MIT [S64] (H).
  - Loading these from a CDN is fine. For remixable templates prefer `@dagrejs/dagre` or our own SVG layout; if a template vendors viz or mermaid into its own files, keep their licence notices.
- **Top picks** (ranked list at the end):
  1. mini-hunt with a pure meta and answer-locked lore;
  2. door calendar;
  3. chapter-unlock story;
  4. path-based escape room;
  5. case-file dossier;
  6. picture-reveal meta;
  7. path map;
  8. hint ladder with a guide character.

---

## Findings

### 1. What the wrapper layer is

Four definitions frame this catalogue.

- **Narrative wrapper:** the fiction and presentation around a puzzle. Jenkins gives four ways environmental storytelling prepares a story [S14] (H):
  - "spatial stories can evoke pre-existing narrative associations";
  - "they can provide a staging ground where narrative events are enacted";
  - "they may embed narrative information within their mise-en-scene";
  - "they provide resources for emergent narratives".
  His conclusion is that designers are better seen "less as storytellers than as narrative architects".
- **Embedded narrative** is the mode closest to puzzles. "The game world becomes a kind of information space, a memory palace" that the player decodes to reconstruct past events. Jenkins notes that most embedded narratives are "detective or conspiracy stories" because those genres motivate examining clues [S14] (H).
- **Meta-game:** an achievement is "an optional challenge provided by a meta-game that is independent of a single game session and yields possible reward(s)". From the system side, it is "a signifying element, rewards and completion logics" [S19] (H). Wikipedia describes achievements as "a meta-goal defined outside a game's parameters" [S40] (M).
- **Meta-progression:** state that survives a single puzzle or run and changes what comes next. Rogue-lites use a metagame where "achieving certain goals will unlock persistent features", or where runs collect resources spent in the metagame [S41] (M).

Nicholson's four levels of escape-room theme integration make a useful dial for every @puzzle template [S6] (H):

1. a collection of puzzles with no theme;
2. a theme (decor, audio, props) but no story;
3. a story only in the backstory and goal;
4. a story told through the puzzles themselves, where "the puzzles cannot be separated from the narrative".

His survey's shares of the 224 described rooms were 13%, 27%, 21% and **39%**, so level 4 was the most common (corrected in verification: the earlier text gave 13/39/21/27 from the garbled PDF text; the rendered Figure 7 labels "Theme but no narrative 27%" and "Storytelling through Puzzles 39%") [S6] (H). Rooms from North and South America were more likely to have a theme but no narrative; 52% of the rooms from Asia had puzzles integrated into the story [S6] (H).

### 2. Design patterns: dependency charts, structures, pacing, gating

#### 2.1 Puzzle dependency charts (PDCs)

Primary source: Ron Gilbert, 2014 [S3] (H). These are verbatim or close paraphrases.

- A PDC is "a list of all the puzzles and steps for solving a puzzle ... presented in the form of a Graph with each node connecting to the puzzle or puzzle steps that are need to get there". It is not a flowchart. "Flowcharts are great if you're trying to solve a game, dependency charts are great if you're trying to design a game."
- Work backwards from the end of puzzle chains ("The player needs to get into the basement"), not from where to hide a key.
- The healthy shape is a run of diamonds. "Solving one puzzle should open up 2 or 3 new ones, and then those collapses down ... to a single solution that then opens up more non-linear puzzles."
- Gilbert calls linear designs the worst ("There is nothing (NOTHING!) worse than linear adventure games"). Being "too unwieldy with choice" is "also bad".
- Design in **acts**, each ending in a bottleneck. This "gives players a sense of completion", and they "can also file a bunch of knowledge away".
- Tooling: use software that lays out the graph automatically. Gilbert used Graphviz for DeathSpank.

Weinberg's GDC 2016 primer formalizes this [S5] (H):

- A PDC is a **DAG**. A cycle is "a key to unlock a box actually locked inside the box itself".
- **In-degree versus out-degree.** A node whose out-degree exceeds its in-degree opens branching. A node with high in-degree often resolves a plot line.
- **Layered layout.** Place each node in the highest layer its dependencies allow. A layer's size is the degree of non-linear branching at that point.
- **Solve orders grow factorially.** A layer of k open puzzles allows k! orders. Day of the Tentacle has a layer of 13, which gives "over 6.2 billion possible orders" (13! = 6,227,020,800).
  - Verification note: k! counts orders *within* one set of simultaneously open puzzles. Across a whole graph, chains interleave, so the true number of valid solve orders (the DAG's linear extensions) can be larger. Our 11-step default blueprint (Implications 2) has 90 orders, not 3! × 3! = 36 [S68] (H, computed).
- **Narrative safety rule.** Text attached to a puzzle may mention only events from its **ancestor graph**. Those are the only puzzles guaranteed solved.
- **Monte Carlo playtesting.** Assign each node a time range and simulate random playthroughs to get a completion-time histogram. Weinberg shows 1,000 runs.

**Template implication.** Store each campaign as `campaign.json` with `nodes[{id, kind, requires[], gives[], text, lockedLore}]`. Ship a 40-line engine that does five things:

1. topologically sorts the graph and rejects cycles at load;
2. computes the open set as the nodes whose `requires` are all satisfied;
3. computes each node's ancestor set, so an authoring lint can flag text that mentions non-ancestor facts;
4. renders the graph in an owner-only "map" view with `@dagrejs/dagre` (MIT) plus our own SVG, or with mermaid or @viz-js/viz (MIT wrappers that bundle EPL-2.0 code; see §4.5) [S56][S62][S64] (H);
5. runs a Monte Carlo estimate of total play time from per-node minute ranges.

Steps 1–3 run in Claude's verifier when it builds a remix, as well as in the page. A runnable reference version of steps 1–3 and 5 (with a dangling-reference check, which the abridged JSON sketch in Implications 3 trips) is in the verification script [S68].

#### 2.2 Macro-structures

| Structure | Definition | Evidence | Use when |
|---|---|---|---|
| Sequential (linear) | each answer unlocks the next | 37% of the 224 described rooms; 62% of rooms described from Asia; suits "smaller rooms" or whole-team tasks [S6] (H) | tutorials, short daily chains, story-heavy chapters |
| Path-based | several chains run in parallel, and each result feeds a meta-lock | 45% of rooms, the most common; lets designers "start with simpler puzzles and then move into more difficult puzzles" [S6] (H) | the default campaign |
| Open | many puzzles available at once; each solve yields a piece of the final answer | 13%; "more difficult to use when creating a scaffolded, flow-based experience" [S6] (H) | puzzle-hunt rounds and expert packs |
| Hybrid / pyramid | sequential into paths, or paths → meta → sequence → paths → meta-meta | Nicholson Fig. 9 [S6] (H) | long campaigns, seasonal events |
| Rounds plus metas | puzzles released in rounds, each round solved by a meta; puzzles released in rounds since 1998; rounds open at set times or after N solves [S8] (M: that Wikipedia sentence is tagged "citation needed") | MIT Mystery Hunt: up to ~250 puzzles; 2014 had 115 puzzles and 10 metas [S8] (M-H; the official 2014 team overview links 124 puzzle pages, close to but not exactly 115 + 10 [S65]) | multi-week series, hubs |
| Hidden grouping | solvers are not told which puzzles feed which meta | 1999 and 2008 Mystery Hunts [S8] (H) | expert "secret" layers only |

#### 2.3 Pacing rules

Pacing rules from Gilbert's "Rules of Thumb", 1989 [S4] (H):

- The end objective must be clear, and sub-goals must be obvious. Gilbert's example: have a character tell the player the first step.
- **Avoid backwards puzzles.** The problem should come before the solution: show the crevice before the rope.
- **Give incremental reward.** New areas and story beats keep players going.
- **Reward intent.** In our case, accept answer variants and normalize them.
- **Avoid "unconnected events".** A gate must be causally linked to what opens it.
- **Avoid caging.** Put the player "outside the cages" with several puzzles to choose from.
- **"Real time is bad drama."** Use "Hollywood time": aim for 10% of players to finish early, 10% to fail, and 80% to make it "in the nick of time".
- Keep games short and intense. Gilbert would make "games that were meant to be played in four to five hours".

Pacing benchmarks:

- Puzzled Pint sets take most teams "between 30 minutes and 2 hours" [S10] (H).
- In Advent of Code "the puzzles get more difficult over time" across an event [S11] (H).
- Players pick rooms by escape rate: "Some players want the challenge of ... a room that only 10% of others escaped from" [S6] (H).
- Average completion fell as reported mental challenge rose: 61.7% for low, 48.5% for medium, 36.3% for high [S6] (H).

#### 2.4 Gating taxonomy

| Gate | Opens when | Platform implementation | Risk |
|---|---|---|---|
| Hard (answer) gate | a correct answer is entered | normalize → derive key → decrypt next content (§4.3) | a player stuck at one gate stalls; always pair it with a hint ladder (G2) |
| Soft (count) gate | N of M puzzles in a set are solved | count in `localStorage`; the meta tolerates gaps | low; this is what lets solvers skip one hated puzzle [S9] |
| Time gate | the calendar reaches day d | read the client clock (honour system) or have the owner republish | clock changes bypass it; anything in the source can be read |
| Knowledge gate | the player knows something | nothing is stored; the "lock" is information the player must learn | the hardest to clue; this is the "Metroidbrainia" pattern of progression gated "entirely (or at least significantly) by player knowledge" [S39] (M) |
| Batch-verification gate | k claims are all correct together | confirm in sets of k | stops brute force; *Return of the Obra Dinn* validates fates "only in sets of three" [S35] (M) |
| Capability gate | `sample`, `db` or `tts` resolves | `claude.use()` → non-null | invisible to gallery viewers, so never gate core progress on it [S1][S2] |
| Social gate | a community or team goal is met | `db` aggregation in org copies | absent on Explore [S2] |

The binding rule comes from Gilbert's "unconnected events" [S4] (H). If six objects open a door, there must be a reason those six objects affect the door.

#### 2.5 Hints

Nicholson's facilities used these hint policies [S6] (H):

- 42% let players request hints whenever they need them;
- 23% do not let players request hints (usually a gamemaster watches and offers them);
- 23% allow a set number, typically 2 or 3;
- 3% give no help at all.

Two of his warnings matter for us:

- A poorly timed hint takes away "a breakthrough".
- Many players who *may* ask for hints "do not and instead suffer in frustration".

Puzzled Pint states that "hints are always free" [S10] (H).

**Template rule:** use a three-rung ladder (nudge → method → answer), always available, with no penalty in casual mode. An optional "purist" toggle hides it. The social atlas records a published hunt rule of three hint tokens per puzzle, so three rungs is a familiar size [S58] (M: secondary).

### 3. What research says about meta-progression and motivation

| Finding | Evidence | Design rule for @puzzle |
|---|---|---|
| Autonomy and competence predict enjoyment and well-being in games. In multiplayer, relatedness also predicts enjoyment and future play | Ryan, Rigby and Przybylski 2006: four studies; perceived in-game autonomy and competence tied to enjoyment and pre/post well-being; intuitive controls and presence related [S15] (H) | Offer parallel choices (autonomy), clear success feedback (competence), and a character or community (relatedness). Make controls obvious |
| Expected tangible rewards undermine intrinsic motivation; positive feedback enhances it; unexpected rewards do not undermine | 128 studies. Free-choice d = −0.40 (engagement-contingent), −0.36 (completion-contingent), −0.28 (performance-contingent); positive feedback d = +0.33 (behaviour), +0.31 (interest); "unexpected tangible rewards and task-noncontingent tangible rewards do not affect intrinsic motivation"; tangible rewards hurt children more [S16] (H) | Badges as surprise recognition ("You found a secret"), not announced quotas. Feedback text should be informational ("You used the X-wing technique"). Caveat: the "unexpected" result is for *tangible* rewards; applying it to badges is our inference, and a hidden badge stops being unexpected once players know hidden badges exist |
| Gamification works on average but depends on context and user; novelty effects | Review of 24 empirical studies; "only two studies found all of the tests positive"; short timeframes risk novelty bias; leaderboard users split between "top" seekers and those happy just to appear [S17] (H) | Treat meta layers as optional. Rotate seasonal content to renew novelty. Offer "appear on the board" rather than rank-only views |
| Badges raised activity in a field experiment | P2P trading service: a pre-badge group (N = 1,410) tracked one year, then a badge group (N = 1,579) another year; the badge group was "significantly more likely to post trade proposals, carry out transactions, comment on proposals" [S18] (H for the abstract, read in verification; the design compares consecutive years, not randomized concurrent groups) | Badges are worth shipping, but measure on our own audience; caveats as above |
| Specific elements map to specific needs | Randomized experiment: badges, leaderboards and performance graphs → competence and task meaningfulness; avatars, meaningful story and teammates → social relatedness; decision freedom unaffected [S20] (H) | Story is a *relatedness* lever, not a competence lever. Pair it with clear feedback |
| Goal gradient and illusory head start | Purchases sped up near the reward; 12-stamp card with 2 bonus stamps completed in 12.7 days vs 15.6 days for a 10-stamp card (medians 10 vs 15); effort resets after a reward [S21] (H) | Show a progress track that starts partly filled from tutorial solves, which count honestly. Offer the next goal at once after a meta solve. Note: Kivetz's head start was *bogus* bonus credit; whether honest early credit gives the same lift is untested (inference) |
| Endowed progress | 300 car-wash customers; an 8-stamp card vs a 10-stamp card with 2 pre-stamped; the pre-stamped card brought more completions [S22] (M, snippet) | Same as above. Never fake progress the player did not earn; count real tutorial steps |
| Logged streaks motivate, and broken ones demotivate | 7 studies; a streak is 3+ consecutive acts; highlighting intact rather than broken streaks raises engagement; stronger when the break is self-attributed, weaker when the streak can be "repaired" [S24] (H) | Allow repair (earned shields or a catch-up puzzle). Show "best run" and "total days", not "you broke it" |
| Lowering the bar to keep a streak raises retention | Duolingo A/B test separating daily goal from streak: Day-14 retention +3.3%, DAU +1%, share of daily learners on a streak +10.5% in 20 days (relative); learners who reach a 7-day streak are 2.4× more likely to use the app the next day than learners without a streak [S23] (H as reported by Duolingo; the 2.4× is observational, so committed learners self-select into long streaks) | One solved puzzle keeps the streak. Harder goals are separate and optional |
| A lifelike guide improves perception even when muted | 100 middle-school students; "the presence of a lifelike character ... even one that is not expressive — can have a strong positive effect on student's perception" [S25] (H) | A small guide character with static poses is enough. Animation is optional |
| Narrative is not a motivation guarantee | Serious-games meta-analysis: learning d = 0.29 but motivation d = 0.26, *not significant*, vs conventional instruction [S26] (M, snippet) | Keep the story short, skippable and tied to solving (Gilbert). Do not assume story alone retains players |
| Player motives differ | Bartle (1996): Achievers, Explorers, Socializers, Killers [S54] (M) | Badges serve achievers; secrets and lore serve explorers; guestbooks and co-op serve socializers. Avoid griefing hooks |

**Ethics and law of retention mechanics**

- **FTC dark patterns** [S27] (H). Never ship these:
  - "Baseless Countdown Timer" (a clock that "just goes away or resets when it times out");
  - "False Limited Time Message";
  - "Intermediate Currency" ("coins" or "acorns" in kids' apps);
  - "Nagging";
  - a "Next level" button that becomes "Buy" (a workshop panelist's example quoted in the report, not one of its named patterns).
  Our seasonal events must have real end dates, or none. "Intermediate Currency" is defined as "Hiding the real cost by requiring consumers to buy things with virtual currency", so free, unpurchasable in-game points are not that pattern [S27] (H).
- **Loot boxes.**
  - Zendle and Cairns found a link between loot-box spending and problem-gambling severity: η² = 0.054, against 0.004 for other in-game spending (n = 7,422) [S28] (H).
  - In April 2018 the Belgian Gaming Commission studied four games and ruled that loot boxes in *FIFA 18*, *Overwatch* and *CS:GO* were games of chance (*Star Wars Battlefront II* was not). The Dutch authority found 4 of 10 studied games in violation where items could be transferred, but the Dutch Council of State overturned its FIFA fine against EA in March 2022 [S29] (M: secondary source).
  - South Korea now requires games to publish loot-box odds (law passed February 2023, enforced from March 2024) [S29] (M).
  - **@puzzle "mystery boxes" are free, cosmetic and deterministic or disclosed (E11).**
- **Competitive stress.** Advent of Code's author removed the global leaderboard: "People took things too seriously ... some people even resorted to things like DDoS attacks. Many people incorrectly concluded that they were somehow worse programmers" [S11] (H). Prefer private or personal comparisons (I3).
- **Physical-world hunts cause harm.** *Masquerade* (1979) sold over a million copies, "Searchers often dug up public and private property", and the 1982 "winner" turned out to have inside knowledge [S32] (H). **Every @puzzle hunt stays inside the artifact**, with no real-world locations.
- **Age.** Claude account holders must be "at least 18 years old or the minimum age required to consent ... whichever is higher" [S66] (H). But public artifacts can be opened without a Claude account [S67] (H), so the gallery audience is not guaranteed adult (corrected in verification). Keep gallery content all-ages and avoid kid-targeted monetization tropes, per the FTC.

### 4. Platform mapping

#### 4.1 Audience reality

- Explore "Everyone" viewers "can't ask Claude, use connected apps, download files, use live features, save changes, or comment". A signed-in viewer "can see saved information in most artifacts but can't change it". Visitors who are not signed in "can't see saved information, use Claude or connected apps, or use live features" [S2][S67] (H; re-read in verification on the live help article).
- "Make your own" gives a private copy of the files. "Saved data is copied only from your organization's artifacts", so a copy of a public artifact gets **no saved data**; comments are not copied, and "some uploaded files may not be copied" [S2][S67] (H).
- **So:**
  - the gallery build must run the whole campaign client-side;
  - the copy owner's build lights up `sample`, `tts`, `db`, `assets`, `downloads` and `comments`.
  - Note: tts is `null` in Safari, Firefox and the mobile apps, and for viewers outside the organization [S1] (H).

| Wrapper feature | Floor (every viewer, zero capabilities) | Boost (copy owner / organization) | Capability |
|---|---|---|---|
| Progress, badges, streaks | `localStorage` in try/catch, versioned keys such as `puzzle.v1.progress`, keyed by stable puzzle id [S1] | per-person docs under `data/users/<id>/` | `db` + `user` |
| Surviving a republish | `window.claude?.hot?.snapshot(() => state)` [S1] | — | none |
| Deep links to chapters and secrets | plain `#chapter-3`, `#vault`; never `#/path` or `?q=` and never reserved names [S1] | — | none |
| Locked lore and next chapters | AES-GCM with an answer-derived key (§4.3) | — | none |
| Narrator voice | authored text | `sample` variations and recaps; tts voices `buttery/airy/glassy/rounded` [S1] | `sample`, `tts` |
| Certificate or share card | on-screen card plus Copy text (clipboard write from a click) [S1] | PNG via `downloads.save` [S1] | `downloads` |
| Community goal or guestbook | static "community" text | shared `db` docs; per-user `{self}` rules [S1] | `db` |
| Custom art (picture reveal) | inline SVG or the artifact's own files | owner uploads a photo, displayed from `/_blob/<id>` [S1] | `assets` |
| Playtest notes | — | `comments.openComposer` on a level card [S1] | `comments` |
| Header with title, chapter and score | the page's own header | `ui` claims plus `<claude-header>` [S1] | `ui` |
| Release cadence (calendar or serial) | client clock (honour system) | owner republishes new chapters (publish tools, or `artifact.publish` from the page; the files form is refused on publicly shared artifacts) [S1] | `artifact` (owner) |

#### 4.2 Content in the source is public

"Every viewer receives IDENTICAL HTML: these reads change what you RENDER, never what a viewer can extract from source" [S1] (H).

Consequences for wrappers:

- **Time gates are honour-system** unless the owner republishes on schedule.
- **Answers and lore need cryptographic locking.** Plain SHA-256 answer hashes fall to dictionary attack in seconds. The social atlas measured the 172,823-word ENABLE list falling in about 6–7 s (corrected in verification: it said 172,820 words and about 7 s; the social atlas's own verification corrected both) [S58] (H).
- **"Secrets" must be designed knowing that source readers exist.** Make the hidden layer a puzzle in its own right, so view-source is just another route in (C6).

#### 4.3 Answer-locked lore (measured)

Pattern: `key = PBKDF2-SHA-256(normalize(answer), salt, N)`, then `AES-GCM-decrypt(chapterCipher, key, iv)`.

- `normalize` uppercases and strips everything except A–Z, following hunt convention [S9] (H).
  - **Bug fixed in verification:** the measured script used `s.toUpperCase().replace(/[^A-Z]/g, "")`, which silently drops accented letters ("Café au lait" became `CAFAULAIT`, so a player typing "Cafe" would be told "wrong"). Decompose first: `s.normalize("NFD").replace(/[̀-ͯ]/g, "").toUpperCase().replace(/[^A-Z]/g, "")` gives `CAFEAULAIT` [S68] (H, tested).
- A wrong answer fails the GCM tag check, so the page learns "wrong" without storing the answer in clear.

Measured with Node 22.23.5 WebCrypto on a 2.3 GHz Xeon core, deriving the key and decrypting a 36-byte chapter [S57] (H for that machine):

| PBKDF2 iterations | Right answer: derive + decrypt | Wrong answer | Ciphertext |
|---|---|---|---|
| 1,000 | 1.0 ms | rejected | 52 B (plaintext + 16 B tag) |
| 100,000 | 13.6 ms | rejected | 52 B |
| 600,000 | 78.8 ms | rejected | 52 B |

Verification re-ran the original script three times and the new verify script twice on the same machine: 0.4–1.1 ms, 13.4–17.1 ms and 74.6–90.9 ms. The wrong answer was rejected and the ciphertext was 52 B every time, so the table holds in magnitude; treat each figure as ±20% [S68] (H).

Guidance:

- Use about 100k iterations for responsive checking on phones. The phone figure is not measured; it is an open question.
- Make meta answers long (multi-word phrases), so an attacker's dictionary of candidates explodes.
- Chain keys: chapter *n+1*'s key can mix in all prior answers, so skipping ahead requires them all. This doubles as a soft anti-spoiler measure.
- Accept that a determined source reader with a word list can brute-force a short feeder answer [S58] (H). At 100k iterations a single dictionary word falls to one CPU core in under an hour (about 40–45 min for 172,823 words) [S68] (H, computed from the measured per-guess time). For a free puzzle game this is acceptable: the honest player is the audience.

#### 4.4 AI narration with `sample` (copy owners and organizations only)

Limits [S1] (H):

- Each call is "independent and memory-less", has no system prompt the page controls, and spends the **viewer's** usage after a consent prompt.
- Latency: `quick` answers "in a second or two"; `default` takes 5–60 s to first text.
- Input is capped at 256 KiB.
- Replies are cached for 5 minutes by default.
- `sample.json` parses tolerantly but validates nothing.
- Never call it from a loop.

Evidence on what LLMs are good for:

- **Weak at solving.** EscapeBench reports 15% average progress for LM agents without hints [S46] (H). LLM output must never be the source of truth for whether a puzzle is solvable.
- **Good as an assistant.** CALYPSO's dungeon masters found LLM text "suitable for direct presentation" and valued "low-fidelity ideas that the DM could develop further while maintaining their creative agency" [S45] (H).
- **Moderation is a product risk.** AI Dungeon's 2021 moderation rollout caused false positives and a backlash [S44] (M). Keep generated text on rails: short, in-world, from a fixed fact sheet.

Pattern:

1. The page passes `{story_bible, solved_nodes, open_nodes, player_last_action}`.
2. It asks for ≤ 80 words of narration, or one hint at a given rung, as JSON.
3. It validates the reply:
   - no answer strings, checked by a local regex against the normalized answers;
   - length limits;
   - an in-world tone.
4. It falls back to authored text on any error code.

#### 4.5 Story tooling that fits the CSP

| Tool | Licence | Fit |
|---|---|---|
| **ink / inkjs** (inkle's narrative scripting language, JS port) | MIT [S47] (H) | `inkjs@2.4.0` on jsDelivr. `dist/ink.js` is 128,278 B (runtime); `dist/ink-full.js` is 248,826 B and does bundle the compiler: it defines `Compiler`, `CompilerOptions` and `InkParser` (confirmed in verification) [S47] (H). Compile `.ink` to JSON at build time; ship the runtime plus JSON. Ideal for dialogue trees (A9) and branching chapters (A3) |
| **Twine** | Output "completely free to use any way you like, including for commercial purposes"; publishes to HTML; v2.12.1 released 6 Oct 2026 [S48] (H) | Authoring prototype; export the passages into our own JSON. Do not ship Twine's UI as-is (look-alike risk) |
| **SugarCube 2** (Twine story format) | Simplified BSD [S49] (H) | Possible runtime, but heavier and opinionated. Prefer our own small engine |
| `@dagrejs/dagre` (maintained fork of dagre) | MIT, v3.1.4 [S64] (H) | Preferred: layout only, we draw the SVG. The original `dagre` 0.8.5 (MIT) was last published in December 2019 [S64] |
| @viz-js/viz | npm field MIT, but `dist/viz.js` "contains other software in object code form: Graphviz ... Expat"; Graphviz is EPL-2.0 [S62][S63] (H; corrected in verification) | Real Graphviz `dot` layout in about 1.2 MB of JS. Fine from the CDN; keep notices if vendored |
| mermaid 12.4.1 | npm field MIT, but `dist/mermaid.min.js` (5.76 MB) bundles ELK (elkjs: EPL-2.0 or GPL-3.0) and DOMPurify (MPL-2.0 or Apache-2.0) [S64] (H; corrected in verification) | Heavy for one map view. Use only in an owner-side editor |

### 5. Content generation pipeline for wrappers

1. **Story bible (hand-made or LLM-drafted, then human-edited).** Setting, 3–5 characters, a secret, act beats and a final reveal. Keep a one-page "fact sheet" of canonical truths. `sample` narration may cite only this sheet.
2. **Dependency DAG.**
   - Hand-authored, or generated procedurally by **backward chaining**, as Gilbert designs [S3]. Start from the goal node and expand each node into 1–3 prerequisites with branching factor b. Insert an act bottleneck every L layers. Stop at the leaf budget.
   - Verify:
     - acyclicity (topological sort);
     - reachability of the goal;
     - layer widths within [2, 4] after the tutorial (Gilbert's "2 or 3 new ones");
     - the Monte Carlo time estimate within the target.
3. **Feeder puzzles.** Generated by the family generators in the other atlas files (logic, word, spatial). Each feeder's *answer* is chosen first, to serve the meta.
4. **Meta construction (procedural).** Pick a meta answer M of length k. Then:
   - Choose k feeder answers from a licensed word list so that answer *i* contains M[i] at a stated index (indexing extraction [S9]).
   - Order the feeders by a visible property (for example, map position).
   - Verify that M is the unique phrase produced, and that partial sets (70–80%) plus theme allow a backsolve [S9].
5. **Spoiler lint.** Scan every narrative string against the ancestor sets (Weinberg's rule [S5]) and against normalized answers.
6. **Encryption pass.** Encrypt each chapter and lore item under its gate key (§4.3). Embed only ciphertext, salt and IV.
7. **Playtest.** Use `comments` in an organization copy, and the Monte Carlo time histogram [S5].

### 6. How to read an entry

- **Names:** the generic name we use, then common names and trademarked or specific-game names to avoid.
- **Fit (1–5):**
  - 5: works one-handed at 360 px with 44 px targets, in a single file, with zero capabilities;
  - 3: needs a larger screen or keyboard, or works poorly when touch-only;
  - 1: depends on blocked APIs.
- **Boost:** the capability that makes it better (`sample`, `room`, `db`, `tts`, `assets`, `downloads`, `comments`, `ui`, `artifact`).
- **Content:**
  - *Procedural* (with the algorithm named);
  - *Hand-made*;
  - *LLM + verifier* (Claude drafts at build time, and a script or the page verifies);
  - *Public dataset* (licence given).
- **IP risk:**
  - *Low*: generic mechanic, no protected names;
  - *Med*: closely tied to one well-known product's signature;
  - *High*: hard to do without copying a specific work.
- Every entry assumes the §4 floor: `localStorage` progress, `hot.snapshot`, `#name` routes and answer-locked content.

### 7. Catalogue

#### Family A: story wrappers

##### A1 · Chapter-unlock story
- **Names:** story mode, campaign, chapter book. Nothing to avoid.
- **Rule:** Each solved puzzle, or each act bottleneck, decrypts and shows the next story beat: a paragraph, an illustration or a letter. The story ends when the final meta is solved.
- **Why fun:** Story is the "incremental reward" Gilbert asks for: "revealing new plot elements and twists" [S4]. The beat arrives at the moment of competence, so it reinforces it.
- **Fit 5.** Text and SVG work at any width, in a single file.
- **Boost:** `tts` reads beats aloud (organization, Chromium). `sample` writes a recap ("previously…") from the fact sheet.
- **Content:** hand-made story bible, or LLM + verifier (spoiler lint against ancestor sets [S5]). Feeder puzzles come from other generators.
- **Sources & licences:** our own writing. Public-domain literature needs checking per work (open question).
- **Difficulty levers:** feeder difficulty, beats per act, and whether the story is required reading or skippable.
- **Remix:** setting, characters, tone, beat text, illustrations, and which puzzle family feeds each beat.
- **IP risk: low.** Original stories only. Do not reuse a franchise's characters.
- **Refs:** [S4][S5][S14][S20]

##### A2 · Letters from a character
- **Names:** epistolary puzzle, "puzzle mail".
- **Rule:** Puzzles arrive as letters, postcards or messages from one character, who reacts to the player's last answer. The letter itself is the puzzle (cipher, acrostic, map). The reply field takes the answer.
- **Why fun:** A single voice builds a parasocial thread, which is a relatedness lever [S20]. Jenkins notes that melodrama such as "letters and diaries" is an underused model for embedded stories [S14].
- **Fit 5.** A vertical stack of cards suits phones.
- **Boost:** `tts` gives the letter writer a voice. `sample` writes reply notes from a fixed persona sheet.
- **Content:** hand-made letters, or LLM drafts verified by an extraction checker (C4).
- **Sources & licences:** our own text. Period postcard art should be self-drawn SVG.
- **Difficulty levers:** cipher strength, how much the flavour text hints [S9], and letter length.
- **Remix:** a personalized gift ("letters from Grandma"), with names, in-jokes and photos (`assets`).
- **IP risk: low.**
- **Refs:** [S9][S14][S20]

##### A3 · Branching story by outcome
- **Names:** choose-your-path, branching narrative.
- **Rule:** Story branches depend on choices, and optionally on performance (time, hints used). Branches reconverge at act bottlenecks so that content stays affordable.
- **Why fun:** Autonomy [S15]. Replay to see other branches.
- **Fit 5.**
- **Boost:** inkjs runtime (MIT) handles the branching state [S47]. `sample` can flavour bridges between branches.
- **Content:** hand-made in ink or Twine, compiled to JSON [S47][S48].
- **Sources & licences:** ink is MIT; Twine output is free to use [S47][S48].
- **Difficulty levers:** whether branches change the puzzle difficulty, and whether a "hard path" exists.
- **Remix:** endings, branch prompts, characters.
- **IP risk: low.** Avoid recreating Twine's default UI look.
- **Refs:** [S5][S15][S47][S48]

##### A4 · Case file dossier
- **Names:** detective dossier, "murder mystery box" (generic retail category).
- **Rule:** The player gets a folder of documents: statements, receipts, maps, a timetable. A final form asks who, how and why. Internal checks (the timetable puzzle, a cipher note) yield the facts.
- **Why fun:** This is Jenkins' embedded narrative at its purest, "a memory palace whose contents must be deciphered" [S14]. Jenkins also notes that detective genres "motivate the player's active examination of clues".
- **Fit 4.** Document reading on a phone needs zoomable cards and a notes panel.
- **Boost:** `downloads` makes a printable PDF of the dossier (copy owner). `sample` adds an "interview" (H4).
- **Content:** hand-made, or a procedural logic-grid core (zebra-style constraint generator with a uniqueness solver) dressed as documents.
- **Sources & licences:** own documents. Do not use real people.
- **Difficulty levers:** number of suspects, red herrings (Nicholson found designers split about half and half on them [S6]), and how many deductions are needed.
- **Remix:** cast, setting, culprit. Offices like "who took the stapler" mysteries.
- **IP risk: low.** Avoid board-game names such as Clue/Cluedo, which are trademarks.
- **Refs:** [S6][S14]

##### A5 · Scene reconstruction (fill the blanks)
- **Names:** "reconstruct what happened". Avoid *The Case of the Golden Idol* and its art style and naming.
- **Rule:** Explore a frozen scene and collect keywords (names, verbs, objects). Then fill blanks in an incomplete account of events. A set of blanks is checked together.
- **Why fun:** Deduction with typed, constrained answers. The word bank turns free text into a verifiable choice. This mirrors the two-mode "Exploring/Thinking" structure Wikipedia describes for that game [S36].
- **Fit 4.** Drag or tap words into slots. On small screens, use a bottom sheet for the word bank.
- **Boost:** `assets` for the owner's own scene art. `sample` drafts scenes from which the page's checker extracts blanks.
- **Content:** hand-made scenes; LLM proposes the account text, and the page verifies that every blank's word is obtainable in the scene.
- **Sources & licences:** own art (SVG).
- **Difficulty levers:** blanks per check, decoy words, and how many scenes are chained.
- **Remix:** scene theme (office party, fantasy tavern), word bank, art.
- **IP risk: med.** The two-mode loop and pixel-art murder tableaux are strongly identified with one game. Use a different look (paper diorama, isometric flat), our own UI and terms.
- **Refs:** [S36]

##### A6 · Fate ledger (batch-verified deduction)
- **Names:** "ledger", "manifest", "who-was-who". Avoid *Return of the Obra Dinn*, its ship, the "Memento Mortem" and its 1-bit look.
- **Rule:** A roster of N people, each with unknown attributes (name, role, fate). Clues come from vignettes. The game confirms only complete batches of k correct rows.
- **Why fun:** Batch verification stops guess-and-check while still rewarding partial progress. The validation "only in sets of three" exists "to deter guesswork" [S35].
- **Fit 4.** A table on a phone needs a card-per-person layout.
- **Boost:** `tts` vignettes; `db` for a team ledger in organizations.
- **Content:** procedural. Generate a roster and attribute assignment, then the clue set. Run a CSP solver to confirm that a unique solution exists and that each batch can be deduced without the later ones.
- **Sources & licences:** own.
- **Difficulty levers:** k (batch size), N, and clue directness.
- **Remix:** cast and setting (a heist crew, a wedding party, a space station).
- **IP risk: med.** The mechanic is generic, but the "identify the dead on a ghost ship" framing is iconic. Keep settings far from it.
- **Refs:** [S35]

##### A7 · Archive search
- **Names:** "search the archive", database detective. Avoid *Her Story* and its "L.O.G.I.C. Database" and video-interview format.
- **Rule:** The player searches a corpus of short fragments by keyword. Each query returns the first few matches. The story is reconstructed by finding the right terms. Optional: user tags become searchable.
- **Why fun:** The player's own vocabulary is the key. Each hit suggests new search terms, a self-propelling loop. That game used 271 clips found "by searching in the database for words from the transcriptions", with user tags [S37].
- **Fit 5.** A text field plus a results list.
- **Boost:** `sample` cannot be the corpus, because the truth must be fixed. It can suggest search terms as a hint rung.
- **Content:** hand-made corpus; an LLM drafts fragments, and the verifier checks each key fact is reachable by at least two queries and that nothing hits more than M results.
- **Sources & licences:** own.
- **Difficulty levers:** results cap per query, corpus size, synonyms.
- **Remix:** corpus topic (a family history, a company's founding story).
- **IP risk: med.** The video interrogation format is iconic. Use text logs, letters and voicemails as text.
- **Refs:** [S37]

##### A8 · Found desktop (diegetic interface)
- **Names:** fake OS, "found computer".
- **Rule:** The page simulates a desktop belonging to a character, with mail, notes, a locked folder and a password hint file. Puzzles are passwords and file relationships.
- **Why fun:** Snooping fantasy and environmental storytelling. Discovery feels transgressive but is safe.
- **Fit 3.** Window metaphors are cramped at 360 px. A phone-style "found phone" variant suits small screens.
- **Boost:** `ui` claims (full-frame chrome). `assets` for the owner's own icons.
- **Content:** hand-made; LLM drafts mail threads against the fact sheet.
- **Sources & licences:** own icons. Do not imitate real OS chrome or logos.
- **Difficulty levers:** password obscurity, number of apps.
- **Remix:** whose device (detective, wizard, astronaut).
- **IP risk: med.** Look-alike OS trade dress (Windows, macOS, iOS) is a trademark risk. Use a fictional OS.
- **Refs:** [S14]

##### A9 · Dialogue tree interrogation
- **Names:** interrogation, conversation puzzle.
- **Rule:** The player chooses questions. Presenting a learned fact or item unlocks new branches. Contradictions must be pointed out to progress.
- **Why fun:** Knowledge as an inventory. Catching a lie is a strong "aha".
- **Fit 5.** A chat-style UI.
- **Boost:** inkjs for state [S47]; `tts` voices per character [S1]; H4 for a free-text version.
- **Content:** hand-made in ink.
- **Sources & licences:** ink MIT [S47].
- **Difficulty levers:** how many contradictions, and whether wrong presentations cost anything (default: no cost).
- **Remix:** suspects, alibis, setting.
- **IP risk: low.** Avoid courtroom-game names and "Objection!" trade dress.
- **Refs:** [S47][S1]

##### A10 · Loop run (knowledge carried across resets)
- **Names:** time loop, groundhog run. Avoid *Outer Wilds* (the 22-minute supernova, Nomai) and "Metroidbrainia" (it contains a trademark).
- **Rule:** A short scenario resets after T moves or minutes. Nothing is kept except what the *player* learned, plus an optional journal. A code or sequence learned in loop *n* opens a path in loop *n+1*.
- **Why fun:** Pure knowledge gating. Wikipedia describes the sub-genre as worlds that are open from the start but "locked simply because the player themself does not know how to reach or use them" [S39]. One well-known example resets after 22 minutes [S38].
- **Fit 4.** Short loops (2–5 min) suit phones.
- **Boost:** auto-journal (G4); `sample` recaps the journal.
- **Content:** hand-made; procedural variants randomize codes per seed so the knowledge is not purely "memorize the walkthrough".
- **Sources & licences:** own.
- **Difficulty levers:** loop length, number of facts to chain, journal on or off.
- **Remix:** setting (stuck in a museum overnight), loop length.
- **IP risk: low** for the mechanic; med if the space and supernova framing is copied.
- **Refs:** [S38][S39]

##### A11 · Examine-the-scene (embedded narrative)
- **Names:** hidden-object-lite, "look closer".
- **Rule:** A single illustrated scene. Tapping objects reveals text fragments. Three or four fragments combine into an answer. No inventory.
- **Why fun:** Jenkins' "embed narrative information within their mise-en-scene" in its smallest unit [S14]. Low skill floor.
- **Fit 5.** Tap targets of at least 44 px.
- **Boost:** `assets` (the owner's own photo as the scene); `tts` reading.
- **Content:** hand-made art (SVG), or the owner's photo with hand-placed hotspots.
- **Sources & licences:** own art; CC0 art only if verified per file.
- **Difficulty levers:** hotspot size, decoys, fragment obscurity.
- **Remix:** the owner's photo becomes the scene ("our team offsite").
- **IP risk: low.**
- **Refs:** [S14][S1]

#### Family B: digital escape rooms and puzzle boxes

##### B1 · Single-room point-and-click escape
- **Names:** "escape the room", room escape (generic since the 2000s web games). Avoid "Real Escape Game" (SCRAP's brand, 2007 [S43]) and named franchise rooms.
- **Rule:** One room with 2–4 views. Find items, combine or use them, and open locks. The door is the final lock.
- **Why fun:** Tactile discovery and backwards-puzzle satisfaction done right ("Ideally, the crevice should be found before the rope" [S4]).
- **Fit 4.** Views should be swipe-able. Inventory sits in a bottom tray. Avoid pixel-hunting.
- **Boost:** `assets` for the owner's room photo; `tts` ambience narration.
- **Content:** hand-made, with the PDC engine (§2.1) checking solvability and dead ends [S3][S5].
- **Sources & licences:** own SVG art; sound from our own files or Web Audio synthesis [S1].
- **Difficulty levers:** number of items, combination depth, red herrings [S6].
- **Remix:** room theme and props. Classroom teachers rebrand it for a lesson.
- **IP risk: low.** "Escape room" is a generic term (Nicholson's survey uses it throughout [S6]). Keep franchise room names out.
- **Refs:** [S3][S4][S6][S43]

##### B2 · Lock bank (combination-lock interfaces)
- **Names:** padlock puzzle, "lockbox".
- **Rule:** A panel of lock types, each opened by a different answer format: 3–4 digit, directional (↑↓←→), word (5 letters), colour, or shape order. Answers come from other puzzles.
- **Why fun:** Answer *format* is itself a clue ("this needs four directions"), as in physical escape rooms. Opening a lock is physically satisfying (shackle animation, a click sound after the first user gesture [S1]).
- **Fit 5.** Wheels and buttons work well by touch.
- **Boost:** none needed. `downloads` for print-and-play (B6).
- **Content:** procedural lock answers derived from feeder answers.
- **Sources & licences:** own.
- **Difficulty levers:** lock count and format ambiguity. Optional wrong-try feedback (none, count only, or "N digits right").
- **Remix:** lock skins, answer formats; a teacher's "unlock the quiz" kit.
- **IP risk: low.** Do not copy branded padlock designs.
- **Refs:** [S6][S1]

##### B3 · Nested puzzle box
- **Names:** puzzle box, "box within a box". Avoid *The Room* (Fireproof) and its look.
- **Rule:** A 3D-ish box (CSS 3D or canvas). Each face or drawer is a puzzle. Solving one reveals a smaller box inside. The final box holds a message.
- **Why fun:** A literal mystery box. Abrams: "mystery is the catalyst for imagination" [S51]. Each opening is a reveal.
- **Fit 4.** Rotation gestures need care. Provide face-select buttons for accessibility and reduced motion.
- **Boost:** `assets` (the owner's photo inside the last box, as a gift); `downloads` for a keepsake card.
- **Content:** hand-made layers; feeder puzzles are procedural.
- **Sources & licences:** own models (CSS or SVG).
- **Difficulty levers:** number of layers, puzzles per face.
- **Remix:** the gift-message box is a strong "Make your own" case (birthday, proposal, team thanks).
- **IP risk: low** if the visual style is original.
- **Refs:** [S51]

##### B4 · Path-based escape with meta-lock
- **Names:** "parallel tracks", "three keys".
- **Rule:** After a short linear intro, 3–4 independent puzzle chains open. Each yields one element (a digit or word). The elements together open the final meta-lock.
- **Why fun:** Autonomy and no single blocking puzzle. The structure Nicholson found most common (45%), letting difficulty ramp as "players grow in confidence" [S6].
- **Fit 5.**
- **Boost:** `room` co-op (each player takes a path; social atlas); `db` team progress in organizations.
- **Content:** procedural layout via backward chaining (§5), with generated feeders.
- **Sources & licences:** own.
- **Difficulty levers:** chain length, meta extraction difficulty, and whether the element order is given.
- **Remix:** theme, number of paths, the final message.
- **IP risk: low.**
- **Refs:** [S6][S3][S58]

##### B5 · Soft-timer escape ("Hollywood time")
- **Names:** countdown escape.
- **Rule:** A visible timer adds tension, but the game watches intent. The final step never fails while the player is mid-solution, and the timer stretches when the player is close. Running out shows "you made it out… barely" or an alternative ending, never a hard loss in casual mode.
- **Why fun:** Drama without frustration. Gilbert's target is 10% early, 80% "in the nick of time", 10% fail [S4].
- **Fit 5.**
- **Boost:** none.
- **Content:** a tuning table from playtest or Monte Carlo [S5].
- **Sources & licences:** own.
- **Difficulty levers:** base time, stretch factor, a hard-mode true timer.
- **Remix:** timer length, ending text.
- **IP risk: low.**
- **Ethics:** the timer must be honest, not "baseless" [S27]. Disclose "Story timer: you can't lose in Casual".
- **Refs:** [S4][S5][S27]

##### B6 · Print-and-play escape kit
- **Names:** PnP escape, "printable escape room".
- **Rule:** The page generates a printable PDF or PNG set (puzzle sheets, a lock sheet). The online page checks answers and reveals the story.
- **Why fun:** Tabletop social play, which suits classrooms and parties.
- **Fit 3.** Printing is blocked except through `downloads` [S1], and `window.print` is refused [S1]. The public gallery cannot download [S2].
- **Boost:** `downloads` (copy owner).
- **Content:** the same campaign JSON rendered to print layout (canvas to PNG, or a generated PDF).
- **Sources & licences:** own.
- **Difficulty levers:** as B4.
- **Remix:** a teacher's class kit, with names on the certificate.
- **IP risk: low.**
- **Refs:** [S1][S2]

#### Family C: hunts, metapuzzles, ARGs and hidden layers

##### C1 · Mini-hunt with a pure meta
- **Names:** mini-hunt, "N puzzles + meta". Avoid the names "MIT Mystery Hunt" and "Puzzled Pint" as product names.
- **Rule:** 4–8 feeder puzzles, each with a one-word answer. Solving opens a meta that uses only the answers (for example, sort them by a shared property and index), giving a final phrase. Puzzled Pint's monthly format is 4 event puzzles, sometimes plus a meta [S10].
- **Why fun:** The meta is a second "aha" built from your own earlier wins, so it rewards completion without forcing 100%. Metas are typically solvable with 70–80% of answers (one experienced solver's estimate), and backsolving rescues stuck feeders [S9].
- **Fit 5.**
- **Boost:** `room` and `db` for team hunts (social atlas P-series); `sample` hint rungs.
- **Content:** procedural meta construction (§5 step 4). Feeders come from other generators, and answers are chosen first.
- **Sources & licences:** word lists per the word-trivia atlas licences.
- **Difficulty levers:** meta type (sorted index is easier than hidden grouping), how much flavour text hints [S9], and the number of feeders.
- **Remix:** theme, answer set (inside jokes), the final reveal message ("YOU ARE PROMOTED").
- **IP risk: low.** The structure is generic [S7][S9][S52].
- **Refs:** [S7][S9][S10][S52]

##### C2 · Shell meta
- **Names:** shell metapuzzle.
- **Rule:** The meta provides a structure (a grid, a crossword shape, a map) into which feeder answers are placed. A highlighted path then spells the final answer.
- **Why fun:** Fitting answers into a shape gives *confirmation* and lets partial answers constrain the rest.
- **Fit 4.** Grid entry on a phone needs tap-to-place answers from a list, not typing.
- **Boost:** none.
- **Content:** procedural. Generate a fill from the feeder answers with a crossword-fill algorithm (backtracking over slots), then mark the extraction path; verify uniqueness.
- **Sources & licences:** own and licensed word lists.
- **Difficulty levers:** whether slot lengths are shown, and whether answers are pre-ordered.
- **Remix:** shell shape (heart, logo-like silhouette; own shapes only).
- **IP risk: low.**
- **Refs:** [S9]

##### C3 · Meta pyramid (rounds → metas → final)
- **Names:** hunt structure, meta-meta.
- **Rule:** Two or three rounds, each with its own meta. The meta answers feed a final meta-meta, then a short "runaround" finale (C11).
- **Why fun:** Nested closure and a sense of scale. Nicholson describes the pyramid (paths → meta → sequence → paths → meta-meta) [S6]. The Mystery Hunt releases rounds after N solves or at set times [S8].
- **Fit 4.** Navigation needs a hub (F2).
- **Boost:** `artifact` (the owner republishes new rounds); `db` (team state in organizations).
- **Content:** procedural plus hand-made theming.
- **Sources & licences:** own.
- **Difficulty levers:** round size, unlock thresholds, meta difficulty.
- **Remix:** round themes, the final reveal.
- **IP risk: low.**
- **Refs:** [S6][S8]

##### C4 · Extraction toolkit
- **Names:** answer extraction (first letters, indexing, diagonalization, encodings).
- **Rule:** Each puzzle yields data, and a standard *extraction* turns it into the answer. Examples: first letters in order; the Nth letter by a given number; Morse, Braille or semaphore when hinted by flavour [S9].
- **Why fun:** Players learn a craft that transfers across puzzles. This doubles as meta-progression (E6).
- **Fit 5.**
- **Boost:** none.
- **Content:** procedural. The extraction checker runs at build time to prove the answer emerges uniquely.
- **Sources & licences:** none needed.
- **Difficulty levers:** whether the extraction is stated or hinted.
- **Remix:** which encodings are allowed.
- **IP risk: low.**
- **Refs:** [S9]

##### C5 · Hidden round (secret unlock)
- **Names:** secret level, antepuzzle.
- **Rule:** A round that is not on the map. It is discovered by noticing a pattern across visible content, such as title colours or a repeated symbol, and typing the derived word into any answer box or a `#route`. In 2006, "antepuzzles" were formed from incidental features "such as the colors in which the puzzle titles were printed" [S8].
- **Why fun:** Explorers' reward (Bartle [S54]). It is an *unexpected* reward; unexpected tangible rewards do not undermine intrinsic motivation [S16], and we assume the same holds for a secret round (inference).
- **Fit 5.**
- **Boost:** `db` "found by N people" counter in organizations.
- **Content:** hand-made.
- **Sources & licences:** own.
- **Difficulty levers:** signal subtlety.
- **Remix:** secret content (an owner's surprise message).
- **IP risk: low.**
- **Refs:** [S8][S16][S54]

##### C6 · Source and route secrets
- **Names:** view-source riddle, URL riddle (the Notpron lineage). Avoid copying Notpron levels.
- **Rule:** Clues hide in places a curious player looks: HTML comments, `alt` text, CSS, the console, or a plain `#name` route (`#vault`). The only URL channel that passes through is a plain hash [S1]. Notpron's levels required "modifying the URL, editing images, and viewing the page source" [S34].
- **Why fun:** Breaking the fourth wall of the medium. Since source is public anyway [S1], this turns a weakness into content.
- **Fit 3.** View-source is hard on mobile. Always provide an in-world path too.
- **Boost:** none.
- **Content:** hand-made.
- **Sources & licences:** own.
- **Difficulty levers:** where clues hide.
- **Remix:** secret routes and messages.
- **IP risk: low.** Avoid reserved hash names (`settings`, `sidebar`, `customize`, `upgrade`, `downloads`, `comment-*`) [S1].
- **Refs:** [S1][S34]

##### C7 · Self-contained ARG layer
- **Names:** ARG-lite, "in-world artifact".
- **Rule:** The artifact presents itself as an in-world object, such as a museum's lost-and-found page or a ship's log viewer. It is clearly labelled as a game in the gallery listing and title. Hidden layers, coded messages and "glitches" lead to a story. No external channels (no fetch to other hosts [S1]), no real people, and no contact requests.
- **Why fun:** ARGs give "intense player involvement" and puzzles across media [S13]. *The Beast* (2001) drew "over three million active participants" in three months [S13].
- **Fit 4.**
- **Boost:** `db` collective clue wall in organizations; `artifact` (the owner releases new "transmissions").
- **Content:** hand-made.
- **Sources & licences:** own.
- **Difficulty levers:** layer count, cipher strength.
- **Remix:** in-world premise.
- **IP risk: low.** Never impersonate a real organization or person. The artifact publishing tools refuse pages that impersonate real people or organizations [S61].
- **Ethics:** no "This Is Not A Game" deception about reality.
- **Refs:** [S13][S1]

##### C8 · Illustrated riddle book (armchair treasure hunt, digital)
- **Names:** armchair treasure hunt. Avoid *Masquerade* (Kit Williams) and its art.
- **Rule:** A short illustrated story (8–16 pages) whose pictures and text hide a single final answer through a consistent hidden system, such as letters pointed to by characters' eyes. The answer opens the last page.
- **Why fun:** Every page is decoration *and* data. *Masquerade* (1979) sold over a million copies and started a genre [S32].
- **Fit 4.** Pages need pinch-zoom (CSS transforms) at 360 px.
- **Boost:** `downloads` (a printable book); `assets` (the owner's illustrations).
- **Content:** hand-made art; the hidden system is verified by a script.
- **Sources & licences:** own art.
- **Difficulty levers:** system subtlety, page count.
- **Remix:** a gift book where the hidden answer is a personal message.
- **IP risk: low** if original. No physical treasure [S32].
- **Refs:** [S32]

##### C9 · Steganographic layer
- **Names:** hidden message, stego.
- **Rule:** Text hidden in pixel colour values, zero-width characters, letter spacing, or SVG paths. A tool unlocked in-game (a "lens") reveals it.
- **Why fun:** The "it was there all along" reveal. Cicada 3301 popularized stego and crypto chains [S33].
- **Fit 4.**
- **Boost:** `sample` with images can describe "what's odd in this picture" as a hint (copy owners).
- **Content:** procedural encoders (LSB, zero-width).
- **Sources & licences:** own images.
- **Difficulty levers:** channel obscurity.
- **Remix:** the hidden message.
- **IP risk: low.** Do not imitate Cicada's branding or imply recruitment [S33].
- **Refs:** [S33]

##### C10 · Cipher codex
- **Names:** decoder ring, glyph alphabet, codex.
- **Rule:** An invented script appears everywhere. Each solve reveals one or two glyph mappings, recorded in a codex. Later texts become readable. Final texts need the full codex.
- **Why fun:** Knowledge as meta-progression. The world literally becomes more legible.
- **Fit 5.**
- **Boost:** `tts` reads decoded text.
- **Content:** procedural glyphs (combinations of SVG strokes) and a substitution map per seed. Plaintexts are hand-made.
- **Sources & licences:** own glyphs. Do not reuse the Aurebesh or Sheikah scripts (franchise IP).
- **Difficulty levers:** how many glyphs each solve gives, and frequency-analysis viability.
- **Remix:** script style and lore.
- **IP risk: low** with our own scripts.
- **Refs:** [S9]

##### C11 · Runaround finale
- **Names:** runaround, victory lap.
- **Rule:** After the final meta, a short sequence sends the player back through earlier scenes, now changed, each with a one-step micro-puzzle. It ends in the reveal. The Mystery Hunt ends with "a puzzle-guided journey (a 'runaround') to find a 'coin'" [S8].
- **Why fun:** Callbacks and closure. It shows how far you came.
- **Fit 5.**
- **Boost:** `downloads` keepsake (E9).
- **Content:** hand-made.
- **Sources & licences:** own.
- **Difficulty levers:** keep it easy, since it is a celebration.
- **Remix:** final reveal content.
- **IP risk: low.** Avoid calling the prize "the coin" with the Mystery Hunt's lore.
- **Refs:** [S8]

##### C12 · Easter egg (secret input or hidden credit)
- **Names:** Easter egg, secret, cheat sequence. **Avoid "Konami Code"** and its exact ↑↑↓↓←→←→BA sequence as a named feature. That sequence was first used in *Gradius* (1986) and is tied to Konami's name [S31]. Use our own sequences.
- **Rule:** A hidden input unlocks a harmless surprise. Examples:
  - a key or tap sequence;
  - tapping the logo seven times;
  - typing a word in an answer box.
  Surprises include a credits room, a joke palette, a bonus puzzle, or a lore page.
- **Why fun:** Discovery for its own sake. The term was coined around 1980 for Warren Robinett's hidden credit in Atari's *Adventure*. The earliest known video-game egg is in *Moonlander* (1973) [S30].
- **Fit 5.** Tap sequences work on touch. Keyboard sequences also need a touch path.
- **Boost:**
  - `db` "you are the Nth finder" in organizations;
  - `comments` hidden for eggs.
- **Content:** hand-made.
- **Sources & licences:** own.
- **Difficulty levers:** obscurity. Hint at it in a later chapter, so explorers have a trail.
- **Remix:** the owner's own credits room ("Made by Sam for the team") is a natural personal touch.
- **IP risk: low** with original sequences.
- **Refs:** [S30][S31]

#### Family D: calendars, dailies and seasonal events

##### D1 · Door calendar (advent-style)
- **Names:** puzzle calendar, "winter doors", countdown calendar. **Avoid "Advent of Code".** Its site says it is a registered US trademark and claims its "design elements, language, styles, and concept"; it also asks other sites not to "make it look like Advent of Code or name it something similar" [S11] (registration not checked in the USPTO record). Also avoid its look: ASCII-art tree, gold and silver stars, two-part daily puzzles in "--- Day N ---" style, and "Advent of …" names.
- **Rule:** A grid of 12, 24 or 25 doors. Door *d* opens on day *d* (client clock), or once the previous door is solved (sequential mode). Each door holds a small puzzle and a story or gift fragment. A final door holds a meta built from the earlier answers.
- **Why fun:** A daily ritual with a built-in end. Anticipation from the closed doors. The Advent calendar tradition dates to 19th–20th-century German Lutherans [S59]. Advent of Code 2025 shortened to 12 days, "ending mid-December", with Day 1 = Dec 1 [S11][S12]. **12 doors is now a proven, lighter format.**
- **Fit 5.** A grid of 44 px doors fits at 360 px.
- **Boost:**
  - `artifact` or the owner's own republish releases doors on schedule.
  - `db` holds an organization's shared door-opening wall.
  - `downloads` produces a printable calendar.
- **Content:**
  - Procedural feeders seeded by door number (seedrandom, MIT [S56], or an inline PRNG).
  - The meta is hand-made.
  - Content is pre-generated and embedded, then answer-locked.
- **Sources & licences:** own.
- **Difficulty levers:**
  - the ramp across days ("very generally, the puzzles get more difficult over time" [S11]);
  - door count;
  - sequential versus dated gating.
- **Remix:** the best gift template.
  - door messages, photos (`assets`), the final reveal ("Will you…?");
  - any season: Ramadan nights, Lunar New Year, exam countdown, wedding countdown, team sprint.
- **IP risk: low** with our own name and look; **high** if the Advent of Code trade dress is echoed.
- **Ethics:** date gates are honour-system. Say so ("No peeking!"). Never fake scarcity [S27].
- **Refs:** [S11][S12][S27][S59]

##### D2 · Daily seed with archive
- **Names:** daily puzzle. Avoid naming or styling after Wordle (NYT-owned since January 2022; the NYT filed a trademark application for the name, sent DMCA notices to clone repositories and pursued "Worldle" for trademark infringement [S55]). Avoid "-rdle" and "-dle" names that echo it.
- **Rule:**
  - Today's puzzle is derived from the date: seed = YYYY-MM-DD, local time.
  - Past days remain playable in an archive.
  - Results share as spoiler-free text.
- **Why fun:**
  - Synchronous shared experience without a server: everyone with the same date gets the same seed.
  - The archive gives late joiners a backlog.
- **Fit 5.**
- **Boost:**
  - `db` stores organization results and averages.
  - The `ui` share control.
- **Content:** procedural generator + solver verifier, from the family atlases. Use a curated pre-generated pool where quality varies.
- **Sources & licences:** per family.
- **Difficulty levers:** a weekday ramp (Mon easy → Sat hard) and the size of the hint ladder.
- **Remix:** puzzle family, theme words, the share-text emoji set.
- **IP risk: low** with an original name and share glyphs.
- **Refs:** [S55][S1]

##### D3 · Forgiving streak
- **Names:** streak, chain, run. **Avoid "Streak Freeze"**, Duolingo's term; use "shield" or "patch".
- **Rule:**
  - Consecutive days with at least one solved puzzle form a streak.
  - Players earn a "patch" that can repair one missed day, by solving a catch-up puzzle or from a weekly allowance.
  - The display emphasizes "best streak" and "days played" over "streak lost".
- **Why fun:** Streaks are a goal in themselves. Show intact streaks; repair weakens the drop in engagement after a break [S24]. A one-solve threshold raised retention at Duolingo [S23].
- **Fit 5.**
- **Boost:** `db` + `user` for cross-device streaks in copies. Otherwise `localStorage` keeps them "on this device".
- **Content:** none (pure meta).
- **Sources & licences:** —
- **Difficulty levers:** threshold (1 solve), patch economy.
- **Remix:** streak icon and names.
- **IP risk: low.**
- **Ethics:**
  - no nagging [S27];
  - no loss-framing banners;
  - streak timers count from the player's own local midnight.
- **Refs:** [S23][S24][S27]

##### D4 · Monthly themed set (four plus a meta)
- **Names:** monthly puzzle set.
- **Rule:**
  - Each month brings a themed mini-hunt: 4 puzzles plus a meta, with an optional bonus.
  - Puzzles are beginner-friendly, and hints are always free.
  - This mirrors the format Puzzled Pint has run since July 2010: "4 event puzzles (sometimes +1 meta puzzle)", sets taking "30 minutes and 2 hours", at no cost and with no prizes [S10].
- **Why fun:** A predictable cadence. Themes refresh novelty, which matters because gamification effects can fade [S17].
- **Fit 5.**
- **Boost:**
  - `artifact` for the owner's monthly republish;
  - `db` for an organization's team leaderboard (opt-in);
  - `comments` for playtest notes.
- **Content:** procedural feeders + hand-made meta and theme.
- **Sources & licences:** own. Puzzled Pint's own puzzle licence is unverified, so do not reuse its puzzles.
- **Difficulty levers:** meta difficulty, bonus puzzle.
- **Remix:** theme picker (a company anniversary, a book club).
- **IP risk: low.**
  - Puzzled Pint themes often reference franchises (January 2027: "Hollow Knight" [S10]).
  - @puzzle themes must be original or generic ("Lighthouse", "Deep Sea").
- **Refs:** [S10][S17]

##### D5 · Seasonal reskin event
- **Names:** seasonal event, holiday edition.
- **Rule:**
  - For a real, fixed window, an existing template gets:
    - a seasonal palette, art and sounds;
    - a short themed puzzle set;
    - one seasonal badge.
  - After the window the event stays playable (archived) and the badge stays earnable.
- **Why fun:** Novelty and ritual.
  - Seasonal themes are rare in escape rooms: about 1% of rooms in Nicholson's survey [S6], so the space is open.
  - The 2015 GCHQ Christmas-card nonogram drew a huge public following (about 600,000 submitted attempts per press reports [S60]; citation corrected in verification from [S50], which gives no count).
- **Fit 5.**
- **Boost:** `artifact` (the owner flips the season flag).
- **Content:** procedural plus hand-made art.
- **Sources & licences:** own art; public holidays are free to reference.
- **Difficulty levers:** event set size.
- **Remix:** the owner's own holiday (birthdays, company founding day).
- **IP risk: low.** Avoid licensed characters (Santa is fine; branded mascots are not).
- **Ethics:** no "only 2 hours left!" unless true. The FTC flags fake urgency [S27].
- **Refs:** [S6][S27][S50]

##### D6 · Serial release (episodic chapters)
- **Names:** episodic puzzle story, serial.
- **Rule:**
  - Chapters release weekly; the owner republishes, or the content is date-gated.
  - Each chapter ends with a cliffhanger puzzle whose answer is checked at the start of the next chapter.
  - A recap screen catches up new players.
- **Why fun:** Anticipation, and appointment play among colleagues.
- **Fit 5.**
- **Boost:**
  - `artifact` republish (viewers keep their place via `hot` [S1]);
  - `sample` writes recaps from the fact sheet;
  - `comments` for theories in organizations.
- **Content:** hand-made.
- **Sources & licences:** own.
- **Difficulty levers:** per-episode difficulty.
- **Remix:** episodes as a course (onboarding a new hire over 6 weeks).
- **IP risk: low.**
- **Refs:** [S1]

##### D7 · Stage card (each stage's answer opens the next)
- **Names:** stage puzzle, "challenge card".
- **Rule:**
  - A single opening puzzle (for example a nonogram whose picture is a code) leads to stage 2.
  - The chain continues with escalating difficulty through 3–5 stages.
  - The final answer opens a reveal.
- **Precedent:** the 2015 GCHQ card began with a grid-shading puzzle whose solution "will create an image that leads to a series of increasingly complex challenges" [S50]. Per press reports, GCHQ received "over half a million attempts"; none of the 600,000 people who submitted got through all five stages, and "some 30,000 people got as far as the final stage" [S60] (M: press report, read in full in verification; GCHQ's own figures were not found).
- **Why fun:** Escalation and surprise at each stage's format change.
- **Fit 5.**
- **Boost:** `downloads` (printable card).
- **Content:** procedural stage puzzles. Each stage's answer is the key to the next (§4.3 chaining).
- **Sources & licences:** own.
- **Difficulty levers:** steepness. GCHQ's near-zero completion is the cautionary tale: keep the final stage reachable for a casual audience.
- **Remix:** a holiday or greeting card ("send your own puzzle card").
- **IP risk: low.** Do not imitate GCHQ branding.
- **Refs:** [S50][S60]

#### Family E: collections, achievements and mastery

##### E1 · Badge case with hidden badges
- **Names:** badges, achievements, seals. Avoid "Gamerscore", "Trophies" (platform terms) and "Achievement Unlocked" pop-up clichés tied to platforms.
- **Rule:**
  - A case of 12–30 badges:
    - one third visible milestones (first solve, first meta);
    - one third skill badges (no hints, under par);
    - one third hidden "secrets" shown as "???" until earned.
  - A badge pops as a short in-page toast.
- **Why fun:**
  - Recognition and an optional meta-game "independent of a single game session" [S19].
  - Badges raise competence need satisfaction [S20], and a field experiment found more activity [S18].
  - Hidden badges behave like *unexpected* rewards, which did not undermine motivation in the tangible-reward studies [S16] (M: an inference from tangible rewards to symbolic badges; the surprise also wears off once players learn that hidden badges exist).
  - Cross-game achievements date back to the Xbox 360 in 2005 [S40].
- **Fit 5.**
- **Boost:** `db` + `user` (an organization's "who has the rare badge" wall, opt-in).
- **Content:** a rule table JSON (`{id, when: predicate over events, hidden}`).
- **Sources & licences:** own icons (SVG).
- **Difficulty levers:** badge rarity mix.
- **Remix:** badge names and icons as in-jokes for a team.
- **IP risk: low.**
- **Design:**
  - badge text is informational ("Solved without hints");
  - no "you missed out" messaging;
  - no expected-reward framing for core play [S16].
- **Refs:** [S16][S18][S19][S20][S40]

##### E2 · Star and par mastery
- **Names:** 3-star rating, par.
- **Rule:**
  - Each level grades the solve against par (moves, time or hints) with 1–3 marks.
  - Totals unlock optional content: a soft gate (F4), never the main path.
- **Why fun:** Clear competence feedback. Replay for mastery serves "achievers" [S54].
- **Fit 5.**
- **Boost:** `db` for an organization's per-level best scores.
- **Content:** par is computed by the family solver (optimal move count).
- **Sources & licences:** —
- **Difficulty levers:** par tightness.
- **Remix:** star icon, par slack.
- **IP risk: low.** Avoid other games' branded three-star art.
- **Refs:** [S54][S20]

##### E3 · Sticker album
- **Names:** collection book, sticker book.
- **Rule:**
  - Each solve or secret adds a sticker to an album page with themed slots.
  - Completing a page reveals a page illustration or a lore paragraph.
- **Why fun:** Completionism and the goal gradient: effort accelerates near the end [S21]. A visible gap is a pull.
- **Fit 5.**
- **Boost:** `assets` (owner-made stickers).
- **Content:** own SVG stickers, or procedural (generative shapes and palettes).
- **Sources & licences:** own.
- **Difficulty levers:** page size (smaller pages complete sooner).
- **Remix:** sticker theme (pets of the team).
- **IP risk: low.** Avoid trading-card brand looks.
- **Refs:** [S21]

##### E4 · Picture-reveal meta
- **Names:** mosaic reveal, jigsaw meta.
- **Rule:**
  - A hidden picture is split into N tiles. Each solved puzzle reveals one tile.
  - The picture itself contains the meta clue (for example a sign with a word), or simply the reward.
- **Why fun:** Visible goal-gradient progress plus curiosity about the hidden image (a "mystery box" [S51]). Partial reveals allow guessing early, like backsolving [S9].
- **Fit 5.**
- **Boost:** `assets`: the copy owner uploads their own photo (gift, team photo), served from `/_blob/<id>` [S1].
- **Content:** own SVG art, or the owner's photo.
- **Sources & licences:** own, or the owner's.
- **Difficulty levers:** tile count, reveal order.
- **Remix:** the strongest "Make your own" hook: "solve 12 puzzles to see the surprise".
- **IP risk: low.**
- **Platform:** gallery copies do not carry uploaded data, and "some uploaded files may not be copied" [S2]. Ship default art in the artifact's own files.
- **Refs:** [S1][S2][S9][S21][S51]

##### E5 · Head-start progress track
- **Names:** progress bar, journey meter.
- **Rule:**
  - One campaign-wide bar.
  - It starts partly filled by honestly counted onboarding steps (tutorial puzzles count).
  - It accelerates visually near milestones.
  - When one goal completes, the next is offered immediately.
- **Why fun:**
  - Goal gradient: a 2-bonus-stamp card finished about 20% faster [S21]. Those bonus stamps were free "bogus" credit; our honest version is untested (inference).
  - Endowed progress [S22].
  - The "post-reward resetting" slowdown means the next goal must follow at once [S21].
- **Fit 5.**
- **Boost:** none.
- **Content:** pure meta.
- **Sources & licences:** —
- **Difficulty levers:** milestone spacing.
- **Remix:** bar skin (a road, a rocket, a candle).
- **IP risk: low.**
- **Ethics:** never fabricate progress. Count real steps.
- **Refs:** [S21][S22]

##### E6 · Technique codex
- **Names:** technique book, skill journal.
- **Rule:**
  - When the player first uses a named technique (detected by the solver, e.g., "X-wing" in sudoku, "indexing" in hunts), a codex card unlocks with a short explanation and a practice puzzle.
- **Why fun:**
  - Informational positive feedback, which raises intrinsic motivation [S16].
  - Turns implicit learning into visible mastery.
  - Project Euler calls its arc "inductive chain learning", where one problem exposes a concept that opens the next [S53].
- **Fit 5.**
- **Boost:** `sample` explains the technique on the current board (quick tier) [S1].
- **Content:** procedural detection via the family solvers' technique logs; codex text is hand-made.
- **Sources & licences:**
  - Project Euler problems are CC BY-NC-SA 4.0 [S53].
  - Do not embed them: NC and SA conflict with remix freedom.
- **Difficulty levers:** which techniques the generator requires.
- **Remix:** codex voice and illustrations.
- **IP risk: low.**
- **Refs:** [S16][S53][S1]

##### E7 · Cosmetic unlocks
- **Names:** themes, skins, palettes.
- **Rule:**
  - Milestones unlock cosmetic options: board themes, sound packs, a guide character outfit.
  - No gameplay advantage.
- **Why fun:** Self-expression (autonomy [S15]) and visible status without pay-to-win.
- **Fit 5.**
- **Boost:** none.
- **Content:** procedural palettes (validated for contrast in light and dark), plus hand-made skins.
- **Sources & licences:** own.
- **Difficulty levers:** —
- **Remix:** the owner adds their brand palette (their own brand only).
- **IP risk: low.**
- **Ethics:** never purchasable, never randomized for money [S27][S28].
- **Refs:** [S15][S27][S28]

##### E8 · New Game+ and remix modes
- **Names:** NG+, mirror mode, expert remix.
- **Rule:**
  - After completion, the campaign offers variants with the same story and new content:
    - harder seeds;
    - "no hints";
    - mirrored maps;
    - a hidden-ending branch.
- **Why fun:** The completion high is extended with new mastery goals, which countered the post-reward reset [S21].
- **Fit 5.**
- **Boost:** `sample` writes an alternative ending variant from the fact sheet (copy owners).
- **Content:** procedural reseeding.
- **Sources & licences:** —
- **Difficulty levers:** seed difficulty band.
- **Remix:** which modes exist.
- **IP risk: low.**
- **Refs:** [S21]

##### E9 · Completion certificate and share card
- **Names:** certificate, share card, results card.
- **Rule:**
  - On completion, show a stylized card: name typed by the player, date, stats, badge row, and a spoiler-free text summary to copy.
- **Why fun:** A keepsake and social proof. Relatedness through sharing [S20].
- **Fit 5.**
- **Boost:**
  - `downloads` (PNG or PDF; the gallery cannot download [S2]);
  - clipboard write from a click works widely [S1].
- **Content:** procedural rendering (canvas → PNG).
- **Sources & licences:** own templates.
- **Difficulty levers:** —
- **Remix:** certificate wording (classrooms, team events).
- **IP risk: low.**
- **Privacy:** typed names stay local; no automatic posting.
- **Refs:** [S1][S2][S20]

##### E10 · Run-based meta-progression (rogue-lite)
- **Names:** rogue-lite meta, permanent unlocks.
- **Rule:**
  - Short procedurally generated puzzle runs (e.g., 5 puzzles, 3 lives as mistake tokens).
  - Between runs, earned "ink" unlocks new puzzle types, modifiers or story fragments.
  - Many rogue-lites have a metagame that will "unlock persistent features" between runs [S41].
- **Why fun:** Every run counts, even a failed one. Variety comes from procedural content.
- **Fit 5.**
- **Boost:** `db` (an organization's weekly seeded run).
- **Content:** procedural (all family generators).
- **Sources & licences:** —
- **Difficulty levers:** modifiers (timer, fewer hints), run length.
- **Remix:** run themes, modifier names.
- **IP risk: low.** Avoid "Roguelike" branding confusion with specific titles. Avoid Hades/Slay the Spire art and map styles.
- **Ethics:** in-game currency only, never purchasable. FTC flags "Intermediate Currency" when it hides real cost [S27].
- **Refs:** [S27][S41]

##### E11 · Mystery box (free, cosmetic, transparent)
- **Names:** surprise box, gift box. **Avoid "loot box" and "gacha"** mechanics.
- **Rule:**
  - Milestones award a box whose opening animation reveals one cosmetic item or one bonus puzzle.
  - Odds are shown.
  - Duplicates convert to a guaranteed pick (pity).
  - No currency, no purchase, no trading.
- **Why fun:** Anticipation of the unseen ("mystery is the catalyst for imagination" [S51]) without gambling structure.
- **Fit 5.**
- **Boost:** none.
- **Content:** procedural selection from a declared table.
- **Sources & licences:** —
- **Difficulty levers:** —
- **Remix:** box contents (a teacher's reward cards).
- **IP risk: low.**
- **Ethics and law:**
  - loot-box spending correlates with problem gambling [S28];
  - Belgium (2018) treated paid loot boxes as games of chance [S29];
  - South Korea requires published odds [S29].
  - Keeping ours unpaid and disclosed avoids this whole category.
- **Refs:** [S28][S29][S51]

#### Family F: hub worlds, level maps and gating

##### F1 · Path map (overworld)
- **Names:** level map, world map. Avoid "overworld" art styles of specific franchises.
- **Rule:**
  - An illustrated path of level nodes; solved nodes light up.
  - Forks offer optional branches; gates (stars or keys) sit at act boundaries.
  - An overworld "interconnects all its levels or locations" [S42].
- **Why fun:** Visible journey and choice. Act bottlenecks give "a sense of completion" [S3].
- **Fit 5.** Use a vertical scrolling path on phones and a wider map on desktop.
- **Boost:** `ui` header with progress [S1].
- **Content:** procedural layout (a Poisson-disc or spline path through the DAG layers [S5]), plus hand-made art.
- **Sources & licences:** own.
- **Difficulty levers:** branch count and optional-path difficulty.
- **Remix:** map theme (island, metro line, garden), node art.
- **IP risk: low** with original art.
- **Refs:** [S3][S5][S42]

##### F2 · Hub room with doors
- **Names:** hub world, lobby.
- **Rule:**
  - A single illustrated room (lighthouse, library, observatory).
  - Each door, drawer or painting opens a puzzle set.
  - The hub changes as sets complete: lights come on, objects appear.
- **Why fun:**
  - Environmental storytelling at the hub. The space itself records progress (Jenkins' "memory palace" [S14]).
  - Players stay "outside the cages" with several doors to choose from [S4].
- **Fit 4.** Hotspots need 44 px targets and a list fallback.
- **Boost:** `assets` (owner's hub picture).
- **Content:** hand-made hub; procedural sets.
- **Sources & licences:** own.
- **Difficulty levers:** doors open at start, and the gate thresholds.
- **Remix:** hub theme and door labels.
- **IP risk: low.**
- **Refs:** [S4][S14][S42]

##### F3 · Branching route map
- **Names:** route choice, "choose your next node".
- **Rule:**
  - After each puzzle, choose one of 2–3 next nodes with visible trade-offs:
    - hard puzzle with a bigger story reveal;
    - easy puzzle plus a hint token;
    - a mystery node.
  - The route ends at a boss meta.
- **Why fun:** Autonomy [S15] and risk/reward planning. Replayable.
- **Fit 5.**
- **Boost:** `db` (an organization's weekly route seed).
- **Content:** procedural graph (layered DAG with random edges), verified so every route is completable.
- **Sources & licences:** —
- **Difficulty levers:** node mix.
- **Remix:** node types and names.
- **IP risk: low.** Avoid specific rogue-lite map art.
- **Refs:** [S15][S5]

##### F4 · Soft gate (N of M)
- **Names:** star gate, key count.
- **Rule:**
  - The next area opens when any N of the M puzzles in the current area are solved (e.g., 4 of 6).
  - Remaining puzzles stay available for completionists.
- **Why fun:**
  - No single puzzle blocks progress (anti-cage [S4]).
  - The Mystery Hunt releases rounds "based upon completing a requisite number of puzzles in a previous round" [S8].
- **Fit 5.**
- **Boost:** none.
- **Content:** pure structure.
- **Sources & licences:** —
- **Difficulty levers:** N/M ratio.
- **Remix:** thresholds.
- **IP risk: low.**
- **Refs:** [S4][S8]

##### F5 · Knowledge gate
- **Names:** knowledge-gated exploration. Avoid "Metroidbrainia" and "Metroidvania", which contain trademarks.
- **Rule:**
  - Every area is reachable from the start, but the inputs needed are learned elsewhere.
  - Examples: a door that opens to a melody heard in another room; a code shown on a sundial at a time of day.
- **Why fun:** The purest "aha". Nothing to grind, and progress is all insight [S39].
- **Fit 4.**
- **Boost:** auto-journal (G4); `tts` for melody or voice clues (organization).
- **Content:** hand-made.
- **Sources & licences:** own.
- **Difficulty levers:** distance between where a fact is learned and where it is used. Follow Gilbert's "backwards puzzles" warning [S4]: show the lock first.
- **Remix:** clue items and locks.
- **IP risk: low** with our own names.
- **Refs:** [S4][S39]

##### F6 · Fog-of-war map reveal
- **Names:** fog reveal, cartography meta.
- **Rule:**
  - A map is hidden under fog. Each solve clears the region around its node.
  - The completed map shows a route or word, which is the meta answer.
- **Why fun:** Curiosity plus goal gradient. The meta clue emerges from accumulated progress.
- **Fit 5.**
- **Boost:** `assets` (owner's own map).
- **Content:** own SVG maps; the meta is embedded in the art and verified by eye.
- **Sources & licences:** own. Real-world maps need a licence check (OSM is ODbL; not verified here).
- **Difficulty levers:** how much each solve reveals.
- **Remix:** map of a city, campus or fantasy island.
- **IP risk: low.**
- **Refs:** [S21][S9]

#### Family G: character guides, hints and framing

##### G1 · Guide character
- **Names:** mascot, companion, narrator.
- **Rule:**
  - A small character introduces the goal and first sub-goal, reacts to milestones, and hosts the hint ladder.
  - Static poses (3–5 SVG expressions) are enough.
- **Why fun:**
  - The persona effect: a lifelike character, "even one that is not expressive", improved students' perception of the experience [S25].
  - Gilbert: "have another character in the story tell them the first step" [S4].
- **Fit 5.**
- **Boost:**
  - `tts` voice (organization, Chromium [S1]);
  - `sample` persona lines from a fixed sheet (H1).
- **Content:** hand-made art and lines.
- **Sources & licences:** own.
- **Difficulty levers:** chattiness (off, low, normal).
- **Remix:** the character is the most remixed element: a pet, a teacher, a company mascot (the owner's own).
- **IP risk: low.** Never Clippy-like Microsoft assets or famous mascots.
- **Refs:** [S4][S25][S1]

##### G2 · Hint ladder
- **Names:** progressive hints, nudges.
- **Rule:**
  - Three rungs per puzzle: a nudge about where to look, a method naming the technique, then the answer or next step.
  - Rungs are free in casual mode.
  - Hard mode shows hints used on the certificate, never as a penalty to progress.
- **Why fun:** Prevents the frustration Nicholson saw when players "suffer in frustration" rather than ask [S6]. Keeps flow. Puzzled Pint: "hints are always free" [S10].
- **Fit 5.**
- **Boost:**
  - `sample` generates a context-aware nudge from the board state (copy owners). The page vets that the reply contains no answer strings.
- **Content:** hand-made or solver-derived ("next logical deduction" from the family solver).
- **Sources & licences:** —
- **Difficulty levers:** rung delay (e.g., unlocks after 60 s on the puzzle), rung count.
- **Remix:** hint voice.
- **IP risk: low.**
- **Refs:** [S6][S10][S1]

##### G3 · Reactive companion lines
- **Names:** barks, reactions.
- **Rule:**
  - Short lines triggered by events: first wrong answer ("close!" when the edit distance is ≤ 2), long idle, near-miss, secret found.
  - Each line plays at most once per session.
- **Why fun:** The game seems to notice the player, a form of reward-intent feedback [S4].
- **Fit 5.**
- **Boost:** `tts`.
- **Content:** a hand-made line table.
- **Sources & licences:** own.
- **Difficulty levers:** —
- **Remix:** personality presets (wry, warm, spooky).
- **IP risk: low.**
- **Refs:** [S4]

##### G4 · Auto-journal
- **Names:** notebook, case log, objective log.
- **Rule:**
  - The game records discovered facts, open goals and the "what can I do now" list, which is the DAG's open set.
  - The player can add notes.
- **Why fun:** Keeps "sub-goals ... obvious" [S4]. Essential for knowledge gates (F5) and loop runs (A10), and for returning after days away.
- **Fit 5.**
- **Boost:** `sample` summarizes the journal as a "story so far" recap (copy owners).
- **Content:** generated from DAG state.
- **Sources & licences:** —
- **Difficulty levers:** whether the journal auto-records clues (easy) or only player notes (hard).
- **Remix:** journal skin.
- **IP risk: low.**
- **Refs:** [S4][S5]

#### Family H: AI-narrated campaigns (`sample`, copy owners and organizations)

All H entries degrade to authored text when `claude.use("sample")` resolves `null`. Explore viewers "can't ask Claude" [S2].

##### H1 · AI narrator over a fixed chain
- **Names:** dynamic narrator.
- **Rule:**
  - The page owns the DAG, answers and fact sheet.
  - After each solve, `sample.json` gets `{fact_sheet, solved, open, last_action, style}` and returns `{narration ≤ 80 words}`.
  - The page validates the reply (length, no answer leak) and falls back to authored text.
- **Why fun:** Fresh-feeling reactions and personalized tone, within guardrails.
- **Fit 5.**
- **Boost:** `sample` (`quick` tier for snappy beats: "a second or two"); `tts` voice.
- **Content:** LLM + verifier (in-page).
- **Sources & licences:** —
- **Difficulty levers:** none, since narration never changes the puzzles.
- **Remix:** narrator persona and style prompt; this is the in-page equivalent of "ask your Claude".
- **IP risk: low.** The prompt forbids franchise characters.
- **Constraints:**
  - consent per view;
  - uses the viewer's quota;
  - `cache` gives replay within 5 min;
  - never call from loops [S1].
- **Refs:** [S1][S2][S45]

##### H2 · AI game master with page tools
- **Names:** AI GM, AI dungeon master. Avoid "AI Dungeon", Latitude's product name [S44].
- **Rule:**
  - `sample` gets tools such as `getState()`, `listOpenPuzzles()`, `giveHint(id, rung)` and `revealLore(id)`.
  - The tools only expose content the player has earned.
  - The model chats in character, but state changes happen only through tools the page controls.
- **Why fun:** Conversational play with a GM who adapts pacing and tone.
- **Fit 4.** Chat UI; latency 5–60 s on the default tier [S1].
- **Boost:** `sample` with `tools` (≤ "a handful of rounds"; results ≤ 32 KB) [S1].
- **Content:** fixed campaign + LLM conversation.
- **Sources & licences:** —
- **Difficulty levers:** the GM may only give hint rungs the page allows.
- **Remix:** GM persona, campaign.
- **IP risk: low.**
- **Risks:**
  - LLMs are weak solvers (EscapeBench 15% [S46]), so the GM must not judge solvability;
  - text in tool results can steer tool calls, so make actions undoable [S1];
  - moderation lessons from AI Dungeon [S44].
- **Refs:** [S1][S44][S45][S46]

##### H3 · Generate-and-verify themed hunt
- **Names:** "make me a hunt about…".
- **Rule:**
  - The copy owner types a theme.
  - `sample.json` proposes feeder answers, clue text and a meta phrase.
  - The page's verifier checks:
    - extraction uniqueness;
    - answer validity against a word list;
    - grid fill feasibility.
  - Rejects are re-asked, at most twice. Only verified content enters the campaign JSON.
- **Why fun:** Unlimited personal hunts (birthday, team trivia).
- **Fit 4.**
- **Boost:** `sample`; `artifact` (owner saves the generated pack by republishing files).
- **Content:** LLM + verifier.
- **Sources & licences:** word lists per the word atlas.
- **Difficulty levers:** requested difficulty plus verifier thresholds.
- **Remix:** this *is* the remix engine.
- **IP risk: low.** The prompt forbids trademarked names in answers.
- **Refs:** [S1][S9][S46]

##### H4 · Suspect interview (bounded character chat)
- **Names:** AI interrogation.
- **Rule:**
  - The player questions a character in free text.
  - The model sees a fact sheet listing what this character knows, what they hide and their tells, plus the player's earned evidence.
  - Contradictions are found by the player and then *submitted to the page's form*, which checks them against the fixed solution.
- **Why fun:** Natural-language detective play with a fixed truth.
- **Fit 4.**
- **Boost:** `sample`; `dictation` or `tts` for voice (organization, Chromium) [S1].
- **Content:** a hand-made fact sheet; the LLM improvises surface text.
- **Sources & licences:** —
- **Difficulty levers:** how evasive the character is (prompted), and the evidence needed.
- **Remix:** suspects, case.
- **IP risk: low.**
- **Risks:**
  - hallucinated "facts" must not count;
  - the solution check is page-side only;
  - write the prompt to refuse out-of-world requests.
- **Refs:** [S1][S45]

##### H5 · Narrated audio drama
- **Names:** radio play puzzle.
- **Rule:**
  - Story beats are performed as `tts` lines with up to four voices (`buttery`, `airy`, `glassy`, `rounded`).
  - Puzzles are announced aloud and shown as text.
  - Each line is limited to ≤ 2,000 characters, with ≤ 100 lines per call [S1].
- **Why fun:** Atmosphere and accessibility (text always on screen).
- **Fit 4.**
- **Boost:** `tts` only (organization, Chromium; `null` on Safari, Firefox, mobile apps, outsiders) [S1].
- **Content:** hand-made scripts.
- **Sources & licences:** own.
- **Difficulty levers:** —
- **Remix:** cast and voices.
- **IP risk: low.**
- **Refs:** [S1]

#### Family I: social meta-goals (organization copies)

##### I1 · Community unlock
- **Names:** global goal, community meter.
- **Rule:**
  - Each person's solves are written to their own `db` doc (`{self}` rule).
  - The page sums them to fill a shared meter, avoiding read-modify-write counters [S58].
  - Thresholds unlock an epilogue chapter for everyone.
- **Why fun:** Relatedness [S15][S20]; collective achievement for team events.
- **Fit 5.**
- **Boost:** `db` + `user` (absent on Explore [S2]).
- **Content:** —
- **Sources & licences:** —
- **Difficulty levers:** threshold size.
- **Remix:** goal and epilogue.
- **IP risk: low.**
- **Refs:** [S2][S15][S20][S58]

##### I2 · Solver guestbook and time capsule
- **Names:** wall of solvers, guestbook.
- **Rule:**
  - After finishing, a player can leave a short note (no spoilers, moderated by the owner) that later solvers see.
  - Notes are rendered as text, never as HTML [S58].
- **Why fun:** Social presence without real-time play. Also the reward of reading others' reactions.
- **Fit 5.**
- **Boost:** `db` (`read:"view", write:"self"` pattern [S1]).
- **Content:** user-generated.
- **Sources & licences:** —
- **Difficulty levers:** —
- **Remix:** prompt question ("What was your aha?").
- **IP risk: low.**
- **Privacy:** few visitors can be identified by timing [S1].
- **Refs:** [S1][S58]

##### I3 · Private leagues (opt-in comparison)
- **Names:** private leaderboard, league.
- **Rule:**
  - An opt-in table among colleagues showing solves, streaks and badges.
  - Defaults to "appears on board" rather than rank.
  - There is no global board.
- **Why fun:** Friendly competition.
  - Hamari's review found some users only want "to appear on the leaderboard" [S17].
  - Advent of Code removed its global leaderboard but kept private ones [S11].
- **Fit 5.**
- **Boost:** `db` + `user`.
- **Content:** —
- **Sources & licences:** —
- **Difficulty levers:** —
- **Remix:** league names and columns.
- **IP risk: low.**
- **Refs:** [S11][S17]

### 8. Ranked top-15 for @puzzle

How the score works:

- **Score = Fun × Fit × Remix × IP factor**, where low IP risk = 3, med = 2 and high = 1. Each 1–5 score is our judgement after this review.
- **Fit means fit on the public gallery** (zero capabilities). Capability-only ideas therefore drop.

| # | Mechanic | Fun | Fit | Remix | IP | Score | Why |
|---|---|---|---|---|---|---|---|
| 1 | **C1 Mini-hunt with a pure meta** (plus A1 beats and §4.3 locks) | 5 | 5 | 5 | low | 375 | Two "aha" layers in about 30 minutes. Built from any feeder family. Meta tolerates 20–30% missing answers [S9]. The best container for everything else |
| 2 | **B4 Path-based escape with a lock bank (B2)** | 5 | 5 | 4 | low | 300 | The most common real-room structure (45%) [S6]. Lock formats are tactile on touch. Escape framing is universally understood |
| 3 | **D1 Door calendar** (12 doors, sequential or dated) | 4 | 5 | 5 | low | 300 | A gift template for any season. The 12-door length is now proven by Advent of Code 2025 [S12]. Ship under our own name and look [S11] |
| 4 | **E4 Picture-reveal meta** | 4 | 5 | 5 | low | 300 | Goal gradient made visible [S21]. "Replace the picture with my photo" is the most natural "Make your own" request, using `assets` in copies [S1] |
| 5 | **A1 Chapter-unlock story** | 4 | 5 | 5 | low | 300 | Turns any puzzle pack into a campaign. Story is the relatedness lever [S20]. Keep beats short and skippable [S6] |
| 6 | **A4 Case-file dossier** | 5 | 4 | 4 | low | 240 | Embedded narrative at its best [S14]. A procedural logic-grid core makes it endlessly generatable |
| 7 | **B3 Nested puzzle box** | 4 | 4 | 5 | low | 240 | A literal mystery box [S51]. The final compartment holds a personal message, which makes it a perfect gift remix |
| 8 | **D7 Stage card** | 4 | 5 | 4 | low | 240 | A greeting-card puzzle with format changes at each stage. A precedent with a huge public reach (GCHQ 2015 [S50][S60]). Keep the last stage reachable |
| 9 | **C10 Cipher codex** | 4 | 5 | 4 | low | 240 | Knowledge as visible meta-progression. Original scripts are cheap to generate and theme |
| 10 | **F1 Path map** | 4 | 5 | 4 | low | 240 | A reusable shell for any level pack. Act gates give closure [S3] |
| 11 | **D2 + D3 Daily seed with a forgiving streak** | 4 | 5 | 4 | low | 240 | A daily ritual with no server needed. Streak repair is evidence-based [S23][S24] |
| 12 | **G1 + G2 Guide character with hint ladder** | 3 | 5 | 5 | low | 225 | A cross-cutting layer that raises completion. Persona effect [S25]; frustration data [S6]. Owners love replacing the mascot |
| 13 | **A11 Examine-the-scene** | 3 | 5 | 5 | low | 225 | The smallest embedded-narrative unit. The owner's photo becomes the scene |
| 14 | **C5 + C6 Hidden round and route secrets** | 4 | 4 | 4 | low | 192 | Rewards explorers with *unexpected* rewards [S16][S54]. Turns public source into content [S1] |
| 15 | **E1 Badge case with hidden badges** | 3 | 5 | 4 | low | 180 | Cheap and proven (field experiment [S18]; competence [S20]). Hidden badges avoid the undermining effect [S16] |

Near misses:

- **A6 Fate ledger** (160): great mechanic, but med IP proximity.
- **A10 Loop run** (180): strong, but harder to author.
- **H1 AI narrator** (4 × 3 × 4 × 3 = 144): the top boost for copy owners, but absent on the gallery [S2].
- **E10 Rogue-lite meta** (5 × 5 × 3 × 3 = 225 on paper): a series-length commitment. Schedule it after the shell exists.

---

## Implications for @puzzle

1. **Build one reusable "campaign shell" and wrap every puzzle family with it.** The shell is inline JavaScript of roughly 20–30 KB (estimate) with these modules:
   - `dag`: topological sort, open set and ancestor sets [S5];
   - `store`: versioned `localStorage` in try/catch, plus `hot.snapshot` [S1];
   - `lock`: PBKDF2 → AES-GCM, about 100k iterations [S57];
   - `hints`: a three-rung ladder;
   - `badges`: a rule table;
   - `map`: an SVG path map or hub;
   - `router`: plain `#name` routes [S1];
   - `certificate`: canvas card, plus `downloads` when present;
   - `narrator`: authored text, with `sample` and `tts` when present.

   Every template then differs only in its feeder generators and `campaign.json`.

2. **The default blueprint** (for the first 10 releases):
   - Shape: 2 linear tutorial puzzles → 3 parallel paths of 2 puzzles each → pure meta → 2-step runaround → reveal.
   - Size and time: 11 solve steps (8 feeders, 1 meta, 2 runaround steps; corrected in verification from "10 solves"), 30–45 minutes. With assumed per-step ranges (feeders 2–5 min, meta 5–12, runaround 1–3) a 1,000-run Monte Carlo gives p10/p50/p90 of about 36/41/45 min, and the graph allows 90 solve orders [S68].
   - Story: ≤ 60 words per beat, with a "Skip story" toggle.
   - Hints: a three-rung ladder, free in Casual.
   - Badges: one hidden secret, one share card.

   This mirrors Nicholson's hybrid and pyramid structures [S6] and Gilbert's diamonds and act bottleneck [S3].

3. **Content schema for remixing.** Everything a remixer touches lives in one JSON file, so "Make your own" chats edit data, not code. Sketch:
   ```json
   {"v":1,"title":"The Lighthouse Keeper","skin":{"palette":"sea","guide":"gull"},
    "story":{"intro":"…","beats":{"p3":"…"},"ending":"…","fact_sheet":["…"]},
    "nodes":[{"id":"p1","family":"nonogram","seed":"lk-1","requires":[],"answer_len":5},
             {"id":"meta","kind":"meta","requires":["p3","p5","p7"],"extract":"index"}],
    "locks":{"salt":"…","iter":100000},"badges":[{"id":"no-hints","hidden":false}]}
   ```
   Answers never appear in the JSON in clear. A build script (Claude-side) encrypts each beat and node payload under its gate key (§4.3, §5 step 6). The sketch parses as JSON but is abridged: `meta` requires `p3`, `p5` and `p7`, which are not listed, so the engine must reject dangling references at load (the verify script does) [S68].

4. **Release program.**
   - **A monthly themed set** (D4): 4 puzzles plus a meta, original themes only.
   - **A seasonal calendar** (D1) in December. It is 2026-12-10 today: a **sequential-mode 12-door calendar** can still ship this month, because it needs no fixed start date.
   - **Serial chapters** (D6) for a flagship story.
   - **Evergreen gift templates:** B3, E4, D7.
   - Explore profiles show view, reuse and heart counts [S2]. Track **reuse count** as the remix KPI.

5. **Retention ethics policy** (skill-enforced):
   - No baseless countdowns, false urgency, nagging or intermediate currency [S27].
   - No randomized rewards tied to anything purchasable [S28][S29].
   - Streaks are forgiving and repairable, and never shame the player [S23][S24].
   - Badges are informational and surprise-forward [S16].
   - No global leaderboards. Private leagues are opt-in [S11][S17].
   - No real-world treasure or locations [S32].
   - ARG layers never impersonate real organizations or people [S61].

6. **Naming policy.** Use generic names:
   - puzzle calendar or door calendar, not "Advent of Code";
   - secret sequence, not "Konami Code";
   - knowledge-gated, not "Metroid*";
   - escape room, not "Real Escape Game";
   - mini-hunt, not "Mystery Hunt" or "Puzzled Pint";
   - daily puzzle, not "Wordle";
   - streak shield, not "Streak Freeze";
   - badges, not "Gamerscore" or "Trophies".

   Keep the trade dress of the specific games flagged in Family A away from our designs [S11][S31][S35][S36][S37][S38][S39][S43][S55].

7. **Capability plan.**
   - Gallery builds are fully playable with zero capabilities [S2].
   - Copy owners get boosts:
     - `assets` for photo reveals and scenes;
     - `sample` for narrator, hint and hunt generation, always verified page-side [S45][S46];
     - `tts` for voices;
     - `downloads` for kits and certificates;
     - `db` for organization leagues, guestbooks and community unlocks;
     - `comments` for playtests;
     - `artifact` for scheduled releases.
   - Every boost is hidden when `claude.use()` resolves `null` [S1].

8. **Verifier gates before any publish.** A campaign must pass all of these:
   - every `requires` entry names an existing node, the DAG is acyclic and the goal is reachable;
   - answer normalization decomposes accents before stripping to A–Z (§4.3);
   - every open-set width after the tutorial is in [2, 4];
   - a spoiler lint shows no beat mentions a non-ancestor fact and no plain-text answer appears;
   - meta extraction is unique and backsolvable at 75% of answers;
   - an encrypt/decrypt round-trip works for every gate;
   - a play-through survives with `localStorage` throwing;
   - the layout works at 360 px with 44 px targets, and reduced motion is respected.

9. **Authoring workflow for Claude (skill reference).**
   1. Fact sheet.
   2. Backward-chained DAG (Gilbert).
   3. Choose meta and feeder answers.
   4. Generate feeders with the family generators.
   5. Write beats against ancestor sets.
   6. Encrypt.
   7. Monte Carlo time estimate [S5].
   8. Playtest via organization `comments`.

   Use ink (MIT) for dialogue-heavy entries (A3, A9) [S47].

---

## Open questions

1. **Phone cost of the lore lock.** PBKDF2 at 100k iterations took 13.6 ms on a server Xeon [S57]. Mid-range Android and iOS WebViews inside the Claude apps are unmeasured, so a probe is needed.
2. **Does `localStorage` persist per artifact, across republishes in the apps, and into "Make your own" copies?** The docs do not say [S1].
3. **Can `sample` be used by signed-in outsiders viewing a *copy*,** as opposed to the gallery original? The docs say only that outside pages get "only a released model" [S1]. The `sample` rows in the audience matrix are still "?".
4. **Date gates without a server.** Client clocks are trivially changed. Is an owner-scheduled republish (a scheduled task calling the publish tools) acceptable operationally for a daily calendar, and does `hot` keep viewers' state through it [S1]?
5. **Hash routes in Explore.** "beside a chat, in a project or in an app the bar may not" follow the hash [S1]. Do secret `#routes` (C6) work for gallery viewers on mobile?
6. **Narrative and retention in puzzle games specifically.** We found no controlled study. The closest is serious-games evidence that games are not reliably more motivating (d = 0.26, ns) [S26], which is snippet-only. A/B evidence would need our own telemetry, and Explore exposes only view, reuse and heart counts [S2].
7. **Exact effect sizes for badges** [S18] **and endowed progress** [S22] are still missing. Verification read the badge study's full abstract (direction confirmed, no effect sizes); the endowed-progress paper is still snippet-only.
8. **Puzzled Pint's puzzle licence** was not verified. Treat its puzzles as all-rights-reserved until checked.
9. **Advent of Code's "concept" claim.** How far could it reach generic code-puzzle calendars? Ideas are not copyrightable [S52], but trademark and trade-dress claims differ. This needs legal review before any *programming*-themed calendar.
10. **Public-domain story sources** (folk tales, pre-1931 US publications) are a good source of narrative skins. We did not verify cut-off dates or per-work status in this run.
11. **GCHQ 2015 participation figures** (about 600,000 attempts, about 30,000 reaching the final stage) come from a press report, now read in full [S60], not from GCHQ. The primary solutions PDF has moved.
12. ~~The ink-full.js contents~~ Resolved in verification: `ink-full.js` bundles the compiler (`Compiler`, `InkParser`) [S47].
13. **Network note.** WebFetch failed with DNS errors for every host in this session (grumpygamer.com and en.wikipedia.org first). All pages were read with `curl` through the session proxy instead. web.mit.edu failed TLS verification, so Jenkins was read from the electronic book review copy [S14]. In verification, scottnicholson.com and web.archive.org reset the connection and ftc.gov refused automated requests, so [S6] and [S27] were checked against the PDFs downloaded earlier in this session (Figure 7 was rendered from the PDF and read as an image).
14. **Trademark registrations.** No trademark claim in this file ("Advent of Code", "Wordle", "Streak Freeze", "Gamerscore", "Konami Code", "Real Escape Game") was checked against the USPTO or another registry; the statuses come from the owners' own notices or Wikipedia. Check the registry before using any near-miss name.
15. **MIT Mystery Hunt size.** Wikipedia says "over 200 teams and 5,000 contestants"; the hunt's own site says it "attracts more than 2,000 people every year" [S8][S65]. Use "thousands of solvers" until a primary count is found.

---

## Sources

- [S1] @puzzle internal reference, "Artifact platform: capabilities and rules" (compiled 2026-12-10 from the claude-artifacts MCP docs, contract 0.2.109) — /home/user/puzzle/research/platform/capabilities-and-rules.md — CSP, storage, hash routing, `hot`, `sample`, `tts`, `downloads`, `assets`, `db`, `artifact`, `comments` and `ui` behaviours and limits; identical HTML for all viewers — read: full (sections used)
- [S2] @puzzle internal reference, "Artifact types and Claude Explore" — /home/user/puzzle/research/platform/types-and-explore.md — Explore viewers' restrictions; "Make your own" copies carry no saved data; profile view, reuse and heart counts — read: full (sections used)
- [S3] Ron Gilbert, "Puzzle Dependency Charts" (Grumpy Gamer, 10 Aug 2014) — https://grumpygamer.com/puzzle_dependency_charts/ — PDC definition; work backwards; diamonds ("2 or 3 new ones"); acts with bottlenecks; Graphviz — read: full
- [S4] Ron Gilbert, "Why Adventure Games Suck And What We Can Do About It" (1989; posted 2004) — https://grumpygamer.com/why_adventure_games_suck/ — rules of thumb: clear objectives, backwards puzzles, incremental reward, reward intent, unconnected events, cages, Hollywood time 10/80/10 — read: full
- [S5] Joshua Weinberg, "Puzzle Dependency Graph Primer" (Game Developer, 2 May 2016; GDC 2016) — https://www.gamedeveloper.com/design/puzzle-dependency-graph-primer — DAG formalism, in/out degree, layers, 13-puzzle layer gives over 6.2 billion orders, ancestor-graph narrative rule, Monte Carlo playthroughs — read: full
- [S6] Scott Nicholson, "Peeking Behind the Locked Door: A Survey of Escape Room Facilities" (white paper, 2015) — https://scottnicholson.com/pubs/erfacwhite.pdf — 175 facilities; structures 45/37/13%; theme integration levels; hint policies 42/23/23/3%; success rates; red herrings; themes. Structure and theme shares are of 224 rooms described by 124 facilities; Figure 7 shares (13/27/21/39%) read from the rendered page in verification — read: full (verification used the PDF downloaded earlier in this session; the host reset re-fetches)
- [S7] Wikipedia, "Puzzle hunt" — https://en.wikipedia.org/wiki/Puzzle_hunt — metapuzzle definition, shell vs pure metas, runarounds, history — read: full
- [S8] Wikipedia, "MIT Mystery Hunt" — https://en.wikipedia.org/wiki/MIT_Mystery_Hunt — "over 200 teams and 5,000 contestants" (conflicts with [S65]); up to ~250 puzzles; rounds since 1998 (tagged "citation needed"); 2014 structure; antepuzzles (2006); hidden groupings (1999, 2008); runaround and coin — read: full
- [S9] Brian Chen, "Introduction to Puzzlehunts" — https://blog.vero.site/post/puzzlehunts — answer normalization to letters; flavour text; pure and shell metas; 70–80% of answers usually enough; backsolving; extraction (first letters, indexing, encodings) — read: full (relevant sections)
- [S10] Puzzled Pint, "About Puzzled Pint" and home page — https://puzzledpint.org/about/ — monthly format (1 location puzzle, 4 event puzzles, sometimes a meta and a bonus); 30 min–2 h; free hints; no prizes; history and attendance (July 9, 2019: "over 3,653 people" at 79 locations in 15 countries); events "FREE to attend"; January 2027 theme — read: full (re-read in verification)
- [S11] Advent of Code 2025, "About" — https://adventofcode.com/2025/about — fewer days per event; global leaderboard removed (stress, DDoS); "free to use, not free to copy"; registered trademark and concept claim; difficulty rises over time — read: full
- [S12] Advent of Code 2025 calendar page — https://adventofcode.com/2025 — the 2025 calendar shows days 1–12 — read: full
- [S13] Wikipedia, "Alternate reality game" — https://en.wikipedia.org/wiki/Alternate_reality_game — definition; *The Beast* (2001): over 3 million participants, 3 months, 666-file asset list; no fixed rules — read: partial (definition and history)
- [S14] Henry Jenkins, "Game Design as Narrative Architecture" (electronic book review copy) — https://electronicbookreview.com/essay/game-design-as-narrative-architecture/ — four modes (evoked, enacted, embedded, emergent); memory palace; micronarratives; designers as narrative architects — read: full
- [S15] Ryan, Rigby and Przybylski, "The Motivational Pull of Video Games: A Self-Determination Theory Approach", *Motivation and Emotion* (2006) — https://selfdeterminationtheory.org/SDT/documents/2006_RyanRigbyPrzybylski_MandE.pdf — autonomy, competence and relatedness predict enjoyment and future play — read: full (abstract and framework)
- [S16] Deci, Koestner and Ryan, "A Meta-Analytic Review of Experiments Examining the Effects of Extrinsic Rewards on Intrinsic Motivation", *Psychological Bulletin* 125(6) (1999) — https://leeds-faculty.colorado.edu/dahe7472/deci%201999.pdf — 128 studies; d values; unexpected and task-noncontingent tangible rewards do not undermine; positive feedback enhances — read: full (abstract and relevant results)
- [S17] Hamari, Koivisto and Sarsa, "Does Gamification Work? A Literature Review of Empirical Studies on Gamification", HICSS 2014 — https://www.lescahiersdelinnovation.com/wp-content/uploads/2019/06/2014-hamari_et_al-does_gamification_work.pdf (mirror) — 24 studies; mostly positive but context-dependent; novelty; leaderboard behaviour — read: full
- [S18] Juho Hamari, "Do badges increase user activity? A field experiment on the effects of gamification", *Computers in Human Behavior* 71 (2017) — https://research.utu.fi/converis/portal/detail/Publication/27336812 — badge field experiment; N = 1,410 pre and 1,579 gamified, consecutive years; increased activity — read: full (abstract, in verification)
- [S19] Hamari and Eranti, "Framework for Designing and Evaluating Game Achievements", DiGRA 2011 — https://dl.digra.org/index.php/dl/article/view/545 — achievement definitions (optional meta-game challenge; signifying element, rewards, completion logics) — read: full (abstract page)
- [S20] Sailer, Hense, Mayr and Mandl, "How gamification motivates", *Computers in Human Behavior* 69 (2017), CC BY 4.0 copy — https://opus.bibliothek.uni-augsburg.de/opus4/files/109059/109059.pdf — badges, leaderboards and performance graphs → competence; story, avatars and teammates → relatedness; decision freedom unaffected — read: full
- [S21] Kivetz, Urminsky and Zheng, "The Goal-Gradient Hypothesis Resurrected", *Journal of Marketing Research* 43 (2006) — https://business.columbia.edu/sites/default/files-efs/pubfiles/1200/goalgradient.pdf — purchase acceleration near reward; 12.7 vs 15.6 days with an illusory head start; post-reward resetting — read: full
- [S22] Nunes and Drèze, "The Endowed Progress Effect", *Journal of Consumer Research* 32 (2006) — https://www.coglode.com/nuggets/endowed-progress-effect (and search abstracts) — 300 car-wash customers; 8-stamp vs 10-stamp card with 2 pre-stamped — read: snippet
- [S23] Duolingo Blog, Anton Yu, "Improving the streak: Forming habits one lesson at a time" (19 Nov 2020) — https://blog.duolingo.com/improving-the-streak — 7-day streak 2.4× next-day return; separating goal and streak: +3.3% D14 retention, +1% daily active learners, +10.5% on-streak (all relative, A/B); over 40% more learners on a 7+ day streak a year later — read: full (re-read in verification)
- [S24] Silverman and Barasch, "On or Off Track: How (Broken) Streaks Affect Consumer Decisions", *JCR* 49(6) (2023), abstract — https://www.colorado.edu/business/faculty-research/2023/04/19/or-track-how-broken-streaks-affect-consumer-decisions — 7 studies; intact vs broken streak highlighting; repair attenuates; self-attribution amplifies — read: full (abstract)
- [S25] Lester et al., "The Persona Effect: Affective Impact of Animated Pedagogical Agents", CHI 97 — https://chi1997.acm.org/proceedings/paper/jl.html — 100 middle-school students; positive perception even for non-expressive agents — read: full (abstract and method)
- [S26] Wouters, van Nimwegen, van Oostendorp and van der Spek, "A meta-analysis of the cognitive and motivational effects of serious games", *J. Educational Psychology* 105(2) (2013) — https://research-portal.uu.nl/en/publications/a-meta-analysis-of-the-cognitive-and-motivational-effects-of-seri/ — learning d = 0.29; motivation d = 0.26, ns — read: snippet
- [S27] US FTC staff report, "Bringing Dark Patterns to Light" (Sept 2022) — https://www.ftc.gov/system/files/ftc_gov/pdf/P214800%20Dark%20Patterns%20Report%209.14.2022%20-%20FINAL.pdf — baseless countdown timer, false limited-time message, intermediate currency, nagging; kids' "Buy" button example — read: full (relevant sections and appendix)
- [S28] Zendle and Cairns, "Video game loot boxes are linked to problem gambling", *PLOS ONE* (2018) — https://journals.plos.org/plosone/article?id=10.1371/journal.pone.0206767 — n = 7,422; η² = 0.054 vs 0.004 — read: full (abstract and metadata)
- [S29] Wikipedia, "Loot box" — https://en.wikipedia.org/wiki/Loot_box — Belgian Gaming Commission April 2018 ruling; Dutch authority 2018; South Korea odds law 2023/2024 — read: partial (regulation sections)
- [S30] Wikipedia, "Easter egg (media)" — https://en.wikipedia.org/wiki/Easter_egg_(media) — term coined around 1980 for Robinett's credit in *Adventure*; *Moonlander* (1973) earliest known video-game egg — read: partial
- [S31] Wikipedia, "Konami Code" — https://en.wikipedia.org/wiki/Konami_Code — the sequence; first used in *Gradius* (1986) — read: partial
- [S32] Wikipedia, "Masquerade (book)" — https://en.wikipedia.org/wiki/Masquerade_(book) — 1979 armchair treasure hunt; over a million copies; property damage by searchers; 1982 winner scandal; genre origin — read: partial
- [S33] Wikipedia, "Cicada 3301" — https://en.wikipedia.org/wiki/Cicada_3301 — 2012–2014 puzzles; cryptography and steganography; recruitment claims — read: partial
- [S34] Wikipedia, "Notpron" — https://en.wikipedia.org/wiki/Notpron — 2004 online riddle; URL modification, image editing, page source — read: full
- [S35] Wikipedia, "Return of the Obra Dinn" — https://en.wikipedia.org/wiki/Return_of_the_Obra_Dinn — fates validated in sets of three to deter guesswork — read: partial (gameplay)
- [S36] Wikipedia, "The Case of the Golden Idol" — https://en.wikipedia.org/wiki/The_Case_of_the_Golden_Idol — Exploring and Thinking modes; keyword fill-in — read: partial (gameplay)
- [S37] Wikipedia, "Her Story (video game)" — https://en.wikipedia.org/wiki/Her_Story_(video_game) — 271 clips; transcript search; user tags — read: partial (gameplay)
- [S38] Wikipedia, "Outer Wilds" — https://en.wikipedia.org/wiki/Outer_Wilds — 22-minute loop; knowledge-driven exploration — read: partial (gameplay)
- [S39] Wikipedia, "Metroidvania" (Metroidbrainia section) — https://en.wikipedia.org/wiki/Metroidvania — knowledge-gated progression; term coined Sept 2015 — read: partial
- [S40] Wikipedia, "Achievement (video games)" — https://en.wikipedia.org/wiki/Achievement_(video_games) — meta-goal definition; Xbox 360 Gamerscore (2005) as the first cross-game system — read: partial
- [S41] Wikipedia, "Roguelike" — https://en.wikipedia.org/wiki/Roguelike — rogue-lite metagames unlock persistent features — read: partial
- [S42] Wikipedia, "Overworld" — https://en.wikipedia.org/wiki/Overworld — hub or overworld definition — read: partial
- [S43] Wikipedia, "Escape room" — https://en.wikipedia.org/wiki/Escape_room — Real Escape Game, SCRAP, Kyoto, 2007 — read: partial
- [S44] Wikipedia, "AI Dungeon" — https://en.wikipedia.org/wiki/AI_Dungeon — 2019 AI text adventure; April 2021 moderation controversy — read: partial
- [S45] Zhu et al., "CALYPSO: LLMs as Dungeon Masters' Assistants", AIIDE 2023 (arXiv:2308.07540) — https://arxiv.org/abs/2308.07540 — LLM text for direct presentation plus low-fidelity ideas; creative agency — read: full (abstract)
- [S46] Qian et al., "EscapeBench" (arXiv:2412.13549; ACL 2025) — https://arxiv.org/abs/2412.13549 — LM agents reach 15% average progress without hints — read: full (abstract)
- [S47] npm registry and jsDelivr metadata for `inkjs` — https://registry.npmjs.org/inkjs/latest and https://data.jsdelivr.com/v1/packages/npm/inkjs@2.4.0 — MIT licence; v2.4.0; `dist/ink.js` 128,278 B; `dist/ink-full.js` 248,826 B (both HTTP 200 on cdn.jsdelivr.net); ink-full.js defines `Compiler` and `InkParser` — read: full (metadata and file, re-checked in verification)
- [S48] Twine home page — https://twinery.org/ — output "completely free to use any way you like, including for commercial purposes"; publishes to HTML; v2.12.1 (6 Oct 2026) — read: full
- [S49] SugarCube v2 documentation home — https://www.motoslave.net/sugarcube/2/ — Simplified BSD licence; v2.37.3 — read: partial
- [S50] GCHQ, "A Christmas card with a cryptographic twist for charity" (7 Dec 2015) — https://www.gchq.gov.uk/news/christmas-card-cryptographic-twist-charity — grid-shading first stage leading to increasingly complex challenges; 31 Jan 2016 deadline; NSPCC — read: full
- [S51] Boing Boing, "J.J. Abrams TED talk: Mystery in a Box" (Jan 2008) — https://boingboing.net/2008/01/10/jj-abrams-ted-talk-m.html — the unopened mystery box; "mystery is the catalyst for imagination" — read: full
- [S52] US Copyright Office, "Games" — https://www.copyright.gov/register/tx-games.html — game ideas, names and methods not protected; rule text and art may be — read: full
- [S53] Project Euler, "About" and "Copyright Information" — https://projecteuler.net/about ; https://projecteuler.net/copyright — "inductive chain learning"; 151,569 members with 25+ solves; problems CC BY-NC-SA 4.0 — read: full
- [S54] Wikipedia, "Bartle taxonomy of player types" — https://en.wikipedia.org/wiki/Bartle_taxonomy_of_player_types — 1996 paper; four player types — read: partial
- [S55] Wikipedia, "Wordle" — https://en.wikipedia.org/wiki/Wordle — NYT acquisition January 2022 for a "low seven-figure sum"; trademark application for the name; DMCA notices to clones; legal action against "Worldle" — read: partial (re-read in verification)
- [S56] npm registry licence metadata — https://registry.npmjs.org/{mermaid,@viz-js/viz,dagre,seedrandom}/latest — mermaid 12.4.1 MIT; @viz-js/viz 3.32.0 MIT; dagre 0.8.5 MIT; seedrandom 3.0.5 MIT (the licence *fields* only; see [S62]–[S64] for bundled code) — read: full (metadata, re-checked in verification)
- [S57] Local measurement for this report: Node 22.23.5 WebCrypto, 2.3 GHz Xeon, PBKDF2-SHA-256 + AES-GCM answer lock (script in the session scratchpad, nm_exp/lock.mjs; reproduced in [S68]) — 1k / 100k / 600k iterations = 1.0 / 13.6 / 78.8 ms; wrong answer rejected; ciphertext = plaintext + 16 B — read: full (own measurement; re-run in verification: 0.4–1.1 / 13.4–17.1 / 74.6–90.9 ms)
- [S58] @puzzle internal atlas, "Social, Multiplayer and Party Puzzles" — /home/user/puzzle/research/atlas/social-multiplayer.md — answer-hash dictionary timing; `db` patterns (no read-modify-write counters, `{self}` rules); hint-token hunt rules; 18+ users; render others' text as text — read: full (TL;DR and protocols)
- [S59] Wikipedia, "Advent calendar" — https://en.wikipedia.org/wiki/Advent_calendar — origin with German Lutherans in the 19th–20th centuries — read: partial
- [S60] TheNextWeb, "GCHQ reveals solution to its Christmas crypto puzzle that nobody could solve" (8 Feb 2016) — https://thenextweb.com/news/gchq-reveals-solution-to-its-christmas-crypto-puzzle-that-nobody-could-solve — "over half a million attempts"; none of 600,000 submitters got through all five stages; "some 30,000 people got as far as the final stage" — read: full (in verification)
- [S61] claude-artifacts MCP tool descriptions (`publish_files`, `publish_version`), read in this session — the publishing tools refuse pages that impersonate a real person or organization, fabricated records, or credential-collecting flows — read: full
- [S62] Graphviz, "License" — https://graphviz.org/license/ — current Graphviz versions are licensed only under the Eclipse Public License (the page reproduces EPL v2.0) — read: full (licence text, in verification)
- [S63] jsDelivr, `@viz-js/viz@3.32.0` (`package.json`, `lib/metadata.js`, `dist/viz.js` header) — https://cdn.jsdelivr.net/npm/@viz-js/viz@3.32.0/dist/viz.js — "WebAssembly build of Graphviz"; Graphviz 16.1.3; "This distribution contains other software in object code form: Graphviz ... Expat"; licence field MIT — read: full (in verification)
- [S64] npm registry and jsDelivr for mermaid 12.4.1 and its dependencies — https://cdn.jsdelivr.net/npm/mermaid@12.4.1/dist/mermaid.min.js ; https://registry.npmjs.org/{elkjs,dompurify,@dagrejs/dagre,dagre} — `mermaid.min.js` is 5,757,583 B and contains `org.eclipse.elk` code and "@license DOMPurify ... Apache license"; elkjs 0.12.2 "EPL-2.0 OR GPL-3.0-or-later"; dompurify 3.5.1 "(MPL-2.0 OR Apache-2.0)"; @dagrejs/dagre 3.1.4 MIT; dagre 0.8.5 published 2019-12-03 — read: full (in verification)
- [S65] MIT Mystery Hunt / Puzzle Club, official site and 2014 archive — https://puzzles.mit.edu/ ; https://puzzles.mit.edu/2014/overview.html — "It attracts more than 2,000 people every year"; the 2014 team overview links 124 puzzle pages — read: full (in verification)
- [S66] Anthropic, Consumer Terms of Service (effective 8 Oct 2025) — https://www.anthropic.com/legal/consumer-terms — "You must be at least 18 years old or the minimum age required to consent to use the Services in your location, whichever is higher" — read: full (relevant section, in verification)
- [S67] Claude Help Center, "Use Explore to find and make your own artifacts" — https://support.claude.com/en/articles/18944521-use-explore-to-find-and-make-your-own-artifacts — what does not work on Everyone; signed-in viewers see saved information "in most artifacts"; signed-out browsing; what "Make your own" copies — read: full (relevant sections, in verification; the page said "Updated today")
- [S68] Verification script for this file — /home/user/puzzle/research/atlas/narrative-meta-progression.verify.js — re-runs the answer lock at 1k/100k/600k iterations, tests the accent-safe `normalize`, chained keys, the DAG engine (dangling refs, cycle rejection, open set, ancestors), 13!, linear-extension counts and a Monte Carlo time estimate; all checks pass on Node 22.23.5 — read: full (own code)

---

## Verification log

Adversarial fact-check run on 2026-12-10. Each claim was re-read in a primary source where one could be reached, or in a copy of that source downloaded earlier in this session when the host refused a fresh request (marked "cached"). Code was re-run with Node 22.23.5. "Confirmed" means the source says what the report says; caveats and confidence changes are noted.

| # | Claim | Verdict | Evidence and notes |
|---|---|---|---|
| 1 | Nicholson 2015: 175 facilities; path-based 45%, sequential 37% (62% in Asia), open 13%; hints 42/23/23/3% (2–3 hints typical); escape rate 41% (Americas 26%, Asia 33%, Europe 52%) | **Confirmed**, with a denominator fix | Every figure is verbatim in [S6] (cached PDF; the host reset fresh requests). The structure shares are of **224 rooms described by 124 facilities**, not of the 175 facilities; the TL;DR and §2.2 now say so. The 41% is the average of facility-reported success rates |
| 2 | Weinberg: a Day of the Tentacle layer of 13 gives over 6.2 billion orders; text should mention only ancestor-graph events | **Confirmed**, nuance added | Verbatim in [S5], re-fetched. 13! = 6,227,020,800 computed. Added: k! counts one fully open set; whole-graph orders are linear extensions and can be larger (the 11-step blueprint has 90, not 36) [S68] |
| 3 | Gilbert: "Solving one puzzle should open up 2 or 3 new ones"; acts end in bottlenecks; timed puzzles 10% early, 80% in the nick of time, 10% fail | **Confirmed** | Verbatim in [S3] and [S4], re-fetched |
| 4 | Deci, Koestner and Ryan 1999: 128 studies; d = −0.40/−0.36/−0.28; positive feedback +0.33 (behaviour), +0.31 (interest); unexpected and task-noncontingent tangible rewards do not affect intrinsic motivation | **Confirmed** | Abstract and p. 631 of [S16], re-fetched. Caveat added: applying "unexpected" to badges is an inference from *tangible* rewards (C5, E1, §3 table) |
| 5 | Kivetz, Urminsky and Zheng 2006: 12-stamp card with 2 bonus stamps done in 12.7 vs 15.6 days (medians 10 vs 15); post-reward resetting | **Confirmed** | Verbatim in [S21], re-fetched ("nearly three days or 20% faster"; "medians = 15 versus 10 days"). Caveat added: the head start was bogus credit, so honest early credit is untested |
| 6 | Duolingo 2020: +3.3% D14 retention, +1% DAU, +10.5% on-streak in 20 days (relative); 7-day streak 2.4× next-day return | **Confirmed**; TL;DR wording corrected | Verbatim in [S23], re-fetched. The "+40%" is learners on a **7+ day** streak a year after the change, not an A/B result; the TL;DR now says so. The 2.4× is observational (vs learners without a streak) |
| 7 | Silverman and Barasch, JCR 2023, 7 studies: intact vs broken streak highlighting; weaker with repair, stronger with self-attribution | **Confirmed** | Abstract on [S24], re-fetched (JCR 49(6): 1095–1117) |
| 8 | Advent of Code 2025: 12 days, Day 1 = Dec 1; global leaderboard removed; US registered trademark; claims "design elements, language, styles, and concept" | **Confirmed** as the site's statements; registration **unverifiable** here | [S11][S12] re-fetched; the calendar links days 1–12. Added the site's request that sites not "look like Advent of Code or name it something similar". The USPTO record was not checked (search budget exhausted; no registration number found) |
| 9 | Puzzled Pint: second Tuesday since July 2010; 1 location + 4 event puzzles (+ meta, + bonus); 30 min–2 h; free hints; no prizes; July 9, 2019: 3,653 people, 79 locations, 15 countries | **Confirmed** | [S10] re-fetched. The page says "**over** 3,653 people"; also "All Puzzled Pint events are FREE to attend" |
| 10 | MIT Mystery Hunt: 200+ teams and 5,000+ contestants; up to ~250 puzzles; rounds since 1998; 2014: 115 puzzles and 10 metas | **Partly corrected** (confidence lowered) | [S8] says all of this, but the hunt's own site says it "attracts more than 2,000 people every year" [S65], and the "since 1998" sentence is tagged "citation needed". The official 2014 overview links 124 puzzle pages, close to 115 + 10. Open question 15 added |
| 11 | Node 22.23.5, 2.3 GHz Xeon: PBKDF2 + AES-GCM 1.0 / 13.6 / 78.8 ms at 1k / 100k / 600k; wrong answer rejected by the tag; ciphertext = plaintext + 16 B | **Confirmed** (reproduced) | Original script re-run 3× and new script 2×: 0.4–1.1 / 13.4–17.1 / 74.6–90.9 ms; wrong answer always rejected; 36 B plaintext → 52 B. Ranges added in §4.3 [S68] |
| 12 | inkjs 2.4.0 MIT; ink.js 128,278 B and ink-full.js 248,826 B (HTTP 200); Twine output free incl. commercial; SugarCube 2 Simplified BSD; mermaid, @viz-js/viz, dagre, seedrandom MIT | **Partly corrected** | inkjs, sizes, Twine (v2.12.1, 6 Oct 2026), SugarCube (v2.37.3) and seedrandom confirmed by fresh fetches [S47][S48][S49][S56]. ink-full.js does contain the compiler (open question 12 resolved). **Corrected:** @viz-js/viz ships Graphviz object code (EPL-2.0) [S62][S63]; mermaid.min.js bundles ELK (EPL-2.0 or GPL-3.0) and DOMPurify (MPL-2.0 or Apache-2.0) [S64]; dagre 0.8.5 is unmaintained since 2019, so the maintained `@dagrejs/dagre` (MIT) is now preferred |
| 13 | Explore "Everyone": no asking Claude, downloads, live features, saving or comments; signed-out visitors see no saved data; public copies get no saved data | **Confirmed** | Live help article [S67] matches [S2] verbatim. Added: signed-in viewers see saved data "in most artifacts"; signed-out visitors also cannot use Claude or live features |
| 14 | Zendle and Cairns 2018 (n = 7,422): η² = 0.054 vs 0.004; Belgium April 2018 ruled FIFA 18, Overwatch and CS:GO loot boxes games of chance | **Confirmed** | Abstract of [S28] re-fetched (PLOS ONE 13(11): e0206767). Belgium per [S29] (secondary; the Commission's own report was not fetched): four games studied, three ruled games of chance. Added: the Dutch FIFA fine was overturned in March 2022 |
| 15 | EscapeBench: LM agents reach 15% average progress without hints | **Confirmed**, caveat added | arXiv abstract [S46] re-fetched (v2 May 2025; ACL 2025). The figure is for the models tested then; the "page owns the truth" rule also rests on determinism |
| 16 | FTC 2022: Baseless Countdown Timer, False Limited Time Message, Intermediate Currency, Nagging | **Confirmed** | Appendix of [S27] (cached PDF; ftc.gov refused automated re-fetch). Clarified that the "Next level → Buy" example is a workshop panelist's quote, and that Intermediate Currency means currency that hides a *real* cost |
| 17 | US Copyright Office: a game's idea, name and methods of play are not protected; rule text and artwork may be | **Confirmed** | [S52] re-fetched verbatim |
| 18 | Project Euler main problem content is CC BY-NC-SA 4.0, so unsuitable for remixable templates | **Confirmed** | [S53] re-fetched. Also: bonus problems are under "standard copyright laws and may not be published". The member counter is live (151,571 on re-fetch vs 151,569) |
| 19 | (own pick) Nicholson theme integration: top level "about 27%", theme-only 39% | **Corrected** | Figure 7 rendered from the PDF: no theme 13%, theme but no narrative **27%**, backstory only 21%, storytelling through puzzles **39%** (the largest group). TL;DR and §1 fixed |
| 20 | (own pick) Mermaid, @viz-js/viz and dagre "are MIT" | **Corrected** | See row 12 [S62][S63][S64] |
| 21 | (own pick) Claude users must be 18+ | **Confirmed**; implication corrected | [S66] re-fetched. Public artifacts can be opened without an account [S67], so the gallery audience is not guaranteed adult; §3 now says to keep gallery content all-ages |
| 22 | (own pick) Social atlas: a 172,820-word list falls to SHA-256 in about 7 s | **Corrected** | The social atlas's own verified text says 172,823 words (ENABLE) and about 6–7 s [S58]. Fixed in §4.2 |
| 23 | (own pick) Answer normalization code `toUpperCase().replace(/[^A-Z]/g,"")` | **Bug fixed** | Drops accented letters ("CAFÉ" → "CAF"). Fixed with NFD decomposition and tested [S68]; verifier gate added (Implications 8) |
| 24 | (own pick) Default blueprint "10 solves" | **Corrected** | 2 + 3×2 + 1 + 2 = 11 solve steps; Monte Carlo and order count added [S68] |
| 25 | (own pick) Metas solvable with 70–80% of answers (H) | **Confirmed; downgraded to M** | [S9] re-fetched: "I'd say it's typically enough to have 70%–80% of the answers", one expert's estimate. Answer normalization convention also confirmed verbatim |
| 26 | (own pick) GCHQ 2015: ~600,000 attempts, ~30,000 reached the final stage; D5 cited [S50] | **Numbers confirmed (press); citation corrected** | [S60] read in full: "over half a million attempts", none of 600,000 got through all five stages, "some 30,000" reached the last stage. [S50] (GCHQ) gives no counts, so D5 now cites [S60] |
| 27 | (own pick) Hamari 2017 badges field experiment (snippet) | **Confirmed; upgraded** | Full abstract read [S18]; caveat added that the groups are consecutive years, not randomized |
| 28 | (own pick) Wordle: NYT-owned since January 2022, "low seven-figure sum" | **Confirmed**; IP detail added | [S55] re-fetched: also a trademark application for the name, DMCA notices to clones, and action against "Worldle" (D2 updated) |
| 29 | (own pick) Game-history facts: Konami Code first in *Gradius* (1986); Real Escape Game by SCRAP, Kyoto, 2007; *Masquerade* sold over a million and searchers dug up property; *The Beast* had over three million participants and ran three months; Obra Dinn validates fates in sets of three; *Her Story* has 271 clips; *Outer Wilds* loops every 22 minutes; *Moonlander* (1973) has the earliest known video-game egg; Xbox 360 Gamerscore (2005) was the first multi-game system; "Metroidbrainia" coined September 2015 | **Confirmed** | All re-read on the cited Wikipedia pages [S13][S30][S31][S32][S35]–[S40][S43] (secondary; M where the report says M) |
| 30 | (own pick) Research quotes: Hamari 2014 (24 studies; "Only two studies found all of the tests positive"); Sailer 2017 element-to-need mapping; Lester 1997 (100 middle-school students; "even one that is not expressive"); Jenkins (four modes, "memory palace", "narrative architects") | **Confirmed** | [S17] (cached PDF; mirror returned 403), [S20] re-fetched, [S25] re-fetched, [S14] re-fetched |

Also checked and left as written: the top-15 score arithmetic (every row equals Fun × Fit × Remix × IP factor); the catalogue count (65 entries, A1–I3); the JSON sketch in Implications 3 parses. One ranking note: E10 scores 225 on the formula, above #14 and #15, and is listed as a near miss by stated judgement, not by score.

**Not verifiable in this run:** the USPTO status of "Advent of Code", "Wordle", "Streak Freeze", "Gamerscore", "Konami Code" and "Real Escape Game"; Puzzled Pint's puzzle licence; the endowed-progress paper [S22] (snippet only); the serious-games meta-analysis [S26] (publisher page returned 403); the Belgian Gaming Commission's own 2018 report.

## Gaps

No major part of the brief is missing: the file has 65 catalogue entries in the requested format, design patterns, the motivation research and a ranked top-15. Residual gaps, all minor:

- **No registry checks for trademarks.** Every trademark status is the owner's own notice or Wikipedia. The naming policy is cautious enough to tolerate this, but check the USPTO before using any near-miss name.
- **No phone or in-app measurements.** Lock timing, hash routes in Explore on mobile, and `localStorage` persistence in copies are unmeasured (open questions 1, 2 and 5).
- **No verified public-domain story corpus.** A narrative-wrapper program would benefit from a vetted list of public-domain tales with their status (open question 10).
- **No puzzle-specific retention evidence.** The motivation rules come from general gamification, education and consumer research, not from puzzle games (open question 6).
