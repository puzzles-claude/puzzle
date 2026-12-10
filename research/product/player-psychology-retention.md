# Player psychology and retention for puzzle artifacts: motivation, flow, difficulty, the daily ritual, streaks, sharing, frustration, hints, replay and brain-health claims

_Scope: why and how people play puzzle games, and the design rules that follow for @puzzle templates. Covers motivation (self-determination theory beyond the basics, Quantic Foundry data on puzzle-type players), flow and the challenge–skill balance, dynamic difficulty, the one-a-day ritual and scarcity, streaks (new evidence on benefits and harms), why spoiler-free share grids spread, session shape, relaxing versus competitive players, cognitive-benefit claims, older adults, frustration and churn points, hint use and replay. This file extends, and does not repeat, the reward and streak research in `research/atlas/narrative-meta-progression.md` and `research/product/analytics-feedback.md`. Companion code: `player-psychology-retention.code.js` (node-tested) · Researched 2026-12-10 · Confidence legend H/M/L_

**Evidence labels.** [S#] points to the Sources list. **H**: a primary source I read (in full, or its full abstract where marked), or a number I computed. **M**: a reputable secondary source, or a first-party claim I could not check further. **L**: one weak or indirect source. **[snippet]**: seen only in a search summary. **[I]**: my inference or recommendation; no source states it. **[assumption]**: a planning number to calibrate in playtests. Many academic sources here were read at the level of the full published abstract (marked "read: abstract" in Sources); where a claim depends on detail beyond the abstract, I read the full text and say so.

**Access notes.** `quanticfoundry.com`, `ftc.gov`, `medium.com`, `hal.science`, `hopkinsmedicine.org`, `nih.gov` and Wiley's PDF server refused or blocked automated requests from this session (HTTP 403, a Cloudflare block or a bot wall). Quantic Foundry findings therefore come from Nick Yee's own reposts of the Quantic Foundry blog on Game Developer [S8]–[S12]; FTC findings come from Ars Technica's report and Wikipedia [S53][S54]; abstracts of blocked papers come from the OpenAlex index of the publisher record.

---

## TL;DR

1. **Start easy, and let players choose harder; do not assign it.** In three experiments with over 20,000 sessions, "moderately difficult levels were most motivating when self-selected; yet, when difficulty was blindly assigned, the easiest games were most motivating" (n = 10,472 in that experiment) [S23] (H, abstract). Chess players most enjoyed games against somewhat stronger opponents that they had picked themselves [S20][S21] (H/M). **Ship visible difficulty lanes, starting in the easiest.**
2. **Constant balance is not the optimum; pace in waves.** In a 3-condition experiment (N = 93), a constant skill–demand balance was *not* best: a sawtooth with short breaks gave the most enjoyment, and a sawtooth with slight overload gave the most flow [S22] (H). **Every pack and daily week alternates harder puzzles with breathers.**
3. **Hidden dynamic difficulty works commercially, but it costs autonomy and honesty.** EA chose board seeds invisibly in a match-three game (seed win rates ranged from 0.15 to 0.75 on one level) and gained 4.4–7.9% rounds played and 4.4–9.0% play time with neutral revenue [S24] (H). DDA also produced "high level of overconfidence" [S25] (H, abstract), and most players preferred manual difficulty choices [S26] (H, abstract). **@puzzle adapts only inside the lane the player chose, and says so.**
4. **Two puzzle audiences, one shared motive.** Quantic Foundry's clustering of ~500,000 gamers found a "Gardener" segment seeking "quiet, relaxing task completion" (popular titles include Candy Crush) and an "Acrobat" segment seeking challenge and practice (Tetris) [S12] (H). Completion "is always in the top 3" motives across age and gender groups [S10] (M). **Completion goals are universal; challenge and competition are optional lanes.**
5. **Competition fades with age; age matters more than gender.** Competition is the motive that declines most with age (r = −.30 for men, −.19 for women), and "age actually explains more than double the variance in Competition than gender" [S8] (H). Puzzle audiences skew older [S4]. **No leaderboard is ever the default.**
6. **One-a-day is supported by satiation research, not only by Wordle folklore.** People played an enjoyable video game too fast; a slower, imposed pace raised retrospective enjoyment from 3.53 to 5.02 on a 9-point scale [S29] (H). Perceived limited availability slows satiation [S30], and breaks intensify enjoyment [S31] (H, abstracts). **One daily puzzle, a "done for today" state, and an opt-in archive.**
7. **Streaks: new causal evidence for, and correlational evidence of strain.** In an RCT with 60,000 Peruvian pupils, messages highlighting streaks raised platform use against a control group, and raised math achievement in the 1,500 pupils who took the endline test [S35][S63] (H, full text). The effects are small in absolute terms (only 5.3% of control pupils used the platform at all; streak messages added 2.8 points to that), the streak messages were twice-weekly app notifications, and the authors call the learning effect "suggestive": only 2.3% took the endline test, and take-up differed by arm (corrected in verification). Among 2,483 Belgian early adolescents, Snapchat streak engagement correlated with fear of missing out and problematic smartphone use, though weakly [S37] (H, abstract). Missing one day "did not materially affect the habit formation process" [S33] (H, abstract). **Keep the forgiving streak [S3]; make "days played" the headline number.**
8. **Installed desktop artifacts *can* notify, but only while the app is running.** The `desktop` capability exposes `notification.show({body})` behind a "notifications" permission, and `app.dock.setBadge(text)`, which needs no permission at all [S7][S67] (H; corrected in verification: the badge is not behind "notifications"). There is no scheduling or background API: calls work only while the installed app's page is loaded [S67]. This corrects "artifacts cannot send notifications" in [S2][S3]. Reminders supported repetition but *hindered* habit automaticity in a 4-week study [S34] (H, abstract). **Never notify or badge about streaks; at most one opt-in daily reminder with neutral copy.**
9. **Sharing spreads because talking about yourself is rewarding.** People gave up 17% of potential earnings to answer questions about themselves rather than about facts or others [S38] (H). Word of mouth mostly serves the sharer (impression management, emotion regulation, bonding) [S39], and high-arousal positive content spreads more [S40] (H, abstracts). **A share string tells the story of a struggle, spoiler-free, and is always optional.**
10. **Make no cognitive-benefit claims.** A second-order meta-analysis found far-transfer effects equal to zero once placebo effects and publication bias were controlled [S48] (H, abstract). Brain training improves trained tasks, with "little evidence" for everyday cognition [S47] (H, abstract). The FTC settled with Lumosity for $2 million (from a $50 million judgment) and barred unsubstantiated claims about school, work, athletics and age-related decline [S53][S54] (M). The best positive results (ACTIVE speed training: HR 0.71 at 10 years; HR 0.75 for diagnosed dementia at 20 years with boosters) come from a specific speeded, adaptive attention task, not from puzzle games [S49][S50] (H). The 20-year result rests on a booster subgroup, and one author has a declared stake in the company that sells the training [S50] (added in verification). Even the action-video-game meta-analysis that does find transfer compared action games against *other* commercial games as controls, so it offers no support for puzzle games [S62] (H, abstract; the reading is [I]).
11. **Older players want challenge, self-pacing and familiar forms.** Challenge was the most popular motive among 124 players aged 45–85, while social interaction best predicted time played [S57] (H, abstract). In an MCI trial (n = 107), self-paced crosswords beat adaptive "brain games" on the primary outcome over 78 weeks, but there was no no-training control [S51] (H). **No timers by default, generous targets, familiar formats, and no health promises.**
12. **Never manufacture near-misses.** In 60 avid Candy Crush players, near-misses were the most frustrating outcome and triggered "the most substantial urge to continue play" [S42] (H, abstract). Honest close calls are different: players who *barely won* were the most motivated to keep playing [S23] (H, abstract). **Show true closeness only; never rig boards or say "so close!" when it was not.**
13. **Offer help when the player is stuck, do not wait to be asked.** Learners in interactive environments "are not using help facilities effectively" [S46] (H, abstract), and many escape-room players "suffer in frustration" rather than ask [S1]. **A stuck detector (no progress for ~90 s of active time, error bursts, undo loops) *offers* the next hint rung; it never reveals by itself.**
14. **Always save and show "Continue": people resume, they do not remember.** A 2025 meta-analysis found no memory advantage for unfinished tasks (Zeigarnik effect: interrupted tasks made up 49.16% of recalled tasks, excluding Zeigarnik's original study) but a reliable tendency to resume them (Ovsiankina effect: 67% resumption over 21 publications) [S43] (H).
15. **End sessions on a peak.** Retrospective judgements are "dominated by the discomfort at the worst and at the final moments" [S45] (H, abstract). **Finish with the solve moment and a clean stopping point, never with an upsell, a timer or a failure screen.**

---

## Findings

### 0. What the companion files already cover

This report adds to existing research. Rules already sourced elsewhere are only referenced here.

| Topic | Already covered in | Key content there |
|---|---|---|
| Rewards and intrinsic motivation | `atlas/narrative-meta-progression.md` §3 [S1] | Deci, Koestner and Ryan 1999 (expected tangible rewards undermine; positive feedback +0.33); Ryan, Rigby and Przybylski 2006 (autonomy, competence); goal gradient and head start; badges; FTC dark patterns; loot boxes |
| Streak evidence (2020–2023) | [S1] §3, [S2] §2.1 | Silverman and Barasch 2023 (broken streaks demotivate; repair helps); Duolingo (+3.3% D14 retention; freezes +0.38% DAU; 7-day streak 2.4× next-day return, correlational) |
| Streak and daily UX policy | `design/game-feel-and-ux.md` §13–14 [S3] | Show from 2 days; neutral copy; 3-day repair; rest tokens; local-midnight day index; `PZUx.updateStreak` |
| Hint ladder and hint evidence | [S3] §9, [S2] §2.1 | Puzzmo hint economy; Refraction hint experiments (hints slightly lowered performance); "hint" → "advice" |
| Difficulty and engagement (2013) | [S2] §2.1, `design/puzzle-design-theory.md` §7 [S6] | Lomas 2013 (easier → longer play); difficulty axes; ordering; Rovio churn definition |
| Audience and sessions | `product/market-and-genres.md` §4 [S4] | ESA 2026 (59% of US players play puzzles; 74% of Boomers); AARP 50+ (puzzle/logic 73%); median mobile session 5–6 min |
| Share mechanics | [S3] §12, `product/creator-growth.md` §6 [S5] | Wordle grid origin; spoiler-free rules; clipboard fallback; share formats by family |

### 1. Why people play puzzles: motivation

#### 1.1 Self-determination theory, past the headline

The basic finding (autonomy and competence predict enjoyment) is in [S1]. Four further results change design decisions.

- **The causal direction holds in experiments.** Peng et al. built one game and switched autonomy-supportive features and competence-supportive features on or off in a 2 × 2 design. "The manipulated game features led to the corresponding need satisfaction", both kinds of features had main effects on "most motivation and engagement outcomes", and need satisfaction mediated the effect [S15] (H, abstract). So choice (autonomy) and clear, graded feedback (competence) are levers we can build, not just traits players bring.
- **Need frustration predicts compulsive play.** In Przybylski et al.'s study, "low levels of basic need satisfaction were associated with more obsessive passion, higher amounts of play, greater tension following play, and low game enjoyment". High need satisfaction "did not predict hours of play" but went with harmonious passion, enjoyment and "energy following play" [S14] (H, abstract). For @puzzle the target is the second profile: players who leave refreshed, not players who play the most [I].
- **The model treats well-being as an outcome.** Przybylski, Rigby and Ryan's model holds that "both the appeal and well-being effects of video games are based in their potential to satisfy basic psychological needs for competence, autonomy, and relatedness" [S13] (H, abstract).
- **Use SDT precisely.** A review of 110 CHI and CHI PLAY papers found SDT "widely applied", but "prominent core concepts and mini-theories are rarely considered explicitly" [S16] (H, abstract). One concept matters most for us: controlling rewards undermine intrinsic motivation, while informational feedback supports it [S1]. I extend the same logic to deadlines and loss-framed copy [I]. A streak counter can work either way. Its copy decides which [I].

**Relatedness in a solo puzzle.** Players get relatedness from a shared daily object (everyone solves the same puzzle), from sharing, and from a guide character [S1][S3] (H). The `room` and `db` capabilities can add co-presence only in copies and organizations, never for gallery visitors [S2] (H).

#### 1.2 Quantic Foundry: what the data says about puzzle-type players

Quantic Foundry's Gamer Motivation Profile is a 5-minute survey measuring 12 motivations. By 2020 over 500,000 gamers had taken it [S12] (H). **Limitations first:** the sample self-selects and is "biased towards core gamers": only 18.5% were women in a 270,000 sample, against the ESA's 41% [S9] (H). It therefore under-represents the casual and older players who dominate puzzle audiences [S4]. Treat the numbers as directions, not as market shares.

| Finding | Number | Ref |
|---|---|---|
| Competition declines the most with age of all 12 motivations | r = −.30 (men), −.19 (women); the decline is steepest from age 13 to 35; women reach the trough about 15 years before men; "age actually explains more than double the variance in Competition than gender" | [S8] (H; 239,000 gamers, 2016) |
| Completion is the universal motive | "Whether we're comparing gender or age segments, Completion is always in the top 3 … a very low-risk, high-reward motivation" | [S10] (M: a Game Developer news story quoting the QF blog, 250,000+ respondents) |
| Completion and Fantasy vary least between casual and hardcore players | Casual players want "calm, non-adversarial games that are easy to learn and play"; hardcore players differ most in Competition, Challenge and Excitement | [S11] (H; 350,000 gamers, 2018) |
| Yee's coexistence recipe | "a common area based on task-completion in a moderately-immersive world, and then … separate optional lanes for fast-paced, competitive content and calm, solo content" | [S11] (H) |
| Match-3 audiences are the most female | 69% of gamers who listed a match-3 title (Candy Crush Saga, Bejeweled, Farm Heroes Saga) were women. Match 3 and Family/Farm Sim are "head and shoulders above" the rest; the next genre is "a full 27 percentage points lower". Casual Puzzle (Angry Birds, 2048, Cut the Rope) appears only in a chart | [S9] (H for QF's data; the sample skew above applies) |

**The nine segments** from clustering ~500,000 profiles [S12] (H). Three map onto puzzle audiences [I]:

| Segment | Yee's description (quoted) | Popular titles listed | @puzzle mapping [I] |
|---|---|---|---|
| **Gardener** | "quiet, relaxing task completion"; "rules are presented upfront, as directly as possible"; "There isn't any stress or anxiety about having to plan things out 10 steps in advance"; "task completion for its own sake—whether this is completing a level, collecting stars/trophies, or collecting collectibles" | Candy Crush, Animal Crossing | Relaxed lane, daily ritual, collections, no timers |
| **Acrobat** | "challenging gameplay … practice over and over again until they can take on the most difficult"; "moderately paced, that require some thinking and figuring out the game mechanics on your own"; don't care about "world-building and window-dressing" | Super Metroid, Tetris, The Binding of Isaac | Spicy lane, par and no-hint mastery marks, minimal wrapper |
| **Architect** | "planning and decision-making that leads to progression and task completion"; "strongly prefer solo gameplay"; "slow-paced, relaxing, and serene" | Europa Universalis, Civilization | Long-form logic, campaigns with dependency maps [S1] |

Yee warns that whole-population segments "read like caricatures of genres" and get coarse inside one genre [S12] (H). Use them to check coverage ("does this template serve a Gardener *and* an Acrobat?"), not to target ads.

#### 1.3 Relaxing versus competitive players

- **Casual play can help mood, with weak evidence.** A systematic review of casual video games (simple, short-session games) found 13 eligible studies on anxiety, depression, stress and low mood. "Promising effects were identified" [S55] (H, abstract).
- **Context decides.** A 2023 synthesis found evidence for social and emotional benefits of casual games "when they are sought for these purposes, played mindfully, and within robust social contexts", while "the same games, when played in different contexts can have negative consequences" [S56] (H, abstract).
- **Pressure belongs to the opt-in path.** Competition is the motive that falls most with age [S8], casual players want "non-adversarial" play [S11], and Puzzmo found combined leaderboards had become "meaner and meaner" [S3] (H).

**Rule [I]:** calm is the default; pressure (timers, rankings, countdowns) is opt-in and labelled.

### 2. Flow and the challenge–skill balance

#### 2.1 What flow is, as designers use it

Chen lists Csikszentmihalyi's eight components of flow: "a challenging activity requiring skill; a merging of action and awareness; clear goals; direct, immediate feedback; concentration on the task at hand; a sense of control; a loss of self-consciousness; and an altered sense of time". He adds: "Not all of them are needed" [S17] (H). He makes two design points [S17] (H):

- Players' flow zones differ, so "the experience cannot be the same for all players".
- Piling on choices backfires ("Too many choices overwhelm the user"). The better approach is to "embed the player's choices into the core activities of the interactive experience".

GameFlow turns flow into eight evaluation elements: concentration, challenge, skills, control, clear goals, feedback, immersion and social interaction [S18] (H, abstract).

#### 2.2 Experiments on balance

| Study | Design | Result | Ref |
|---|---|---|---|
| Keller and Bless 2008 | A Tetris game in which demands adapted to skill, against boredom and overload conditions (Tetris confirmed by [S22]'s footnote) | Experimental evidence that skills–demands compatibility causes flow; people with a strong action orientation were "most sensitive" to the manipulation | [S19] (H, abstract); [S22] (H) |
| Abuhamdeh and Csikszentmihalyi 2012 | Internet chess, players' own games, survey after each game | "games against superior opponents were more enjoyable than games against inferior opponents, and close games were more enjoyable than blowouts". Lomas et al. relay that enjoyment peaked at about a 20% chance of winning (opponents rated 262 points higher) | [S20] (H, abstract); [S21] (M, relayed) |
| Baumann, Lürig and Engeser 2016 | N = 93; a 12-minute runner game; constant balance against "dynamic medium" (low → high → short break, ×3) and "dynamic high" (high end with three breaks) | Constant balance was not optimal. Enjoyment was highest under dynamic medium, which "was not more difficult than constant balance"; flow was highest under dynamic high. They cite Schneider (1973): tabletop-soccer players who said they wanted a 50% chance chose a goal width with about 29% objective success, in a game "that do[es] not have important consequences" (detail corrected in verification) | [S22] (H) |
| Lomas et al. 2013 | 2 online experiments (10K and 70K players) in a math game | Easier versions were played longer "in almost all cases"; the most engaging conditions gave the slowest learning | [S21] (H; also [S2]) |
| Lomas et al. 2017 | 3 experiments, >20,000 sessions | Choice: easiest best when assigned blind; moderate best when chosen (n = 10,472). Novelty: "Moderate novelty was optimal" (n = 5,065). Suspense: "close games" beneficial (n = 6,511); "players who barely won were the most motivated to continue" | [S23] (H, abstract and CMU summary) |

**The results look contradictory but fit together [I].**

1. Chess players and Lomas's self-selectors *chose* their challenge and saw the odds in advance ("feedforward" [S21]). Blindly assigned players did best on easy content.
2. Challenge feels good when the player opted into it. Assigned difficulty mostly costs players.
3. Rhythm matters as much as level: breaks and swings beat a flat line [S22].

**Target solve rates for logic puzzles [assumption].** In a logic puzzle, "failure" usually means giving up or revealing, not losing a match. Hours spent stuck cost more than a lost chess game. Proposed lane targets, as probability of solving without a reveal:

| Lane | Target | Rationale |
|---|---|---|
| Relaxed (default) | 0.92 | Blind-assigned players prefer easy [S23]; Gardener-type players want no anxiety [S12] |
| Standard | 0.80 | A typical chosen challenge |
| Spicy | 0.60 | Self-selected challenge; chess-style seekers [S20] |
| Breather (every 4th puzzle) | lane + 0.08 | Sawtooth pacing [S22] |
| Rescue (after a give-up) | lane + 0.10, offered, not forced | Lowers churn after failure [S24] |

Calibrate these from playtest first-try solve rates, as [S2] §3 describes.

#### 2.3 How to present difficulty choices

- **Choice type affects autonomy.** Smeddinck et al. compared menu-based, embedded and automatic difficulty adjustment in two studies (40 participants in the first). "The type of difficulty adjustment has an impact on perceived autonomy"; "most players express a preference for manual difficulty choices"; overall experience "was not notably impacted by automated difficulty adjustments" [S26] (H, abstract).
- **Embed the choice in the game.** Following Chen [S17], show each lane as a door, a path or a board size, not a settings menu. Show the expected time with it ("~4 min") as feedforward [S21] [I].

### 3. Dynamic difficulty adjustment: what works and what it costs

#### 3.1 The EA match-three case study

Xue et al. describe the most detailed public DDA deployment I found [S24] (H, full text):

- **Model.** Player progression is a graph of (level, attempt) states with an absorbing churn state. DDA picks each state's win rate to maximize total rounds played, solved by dynamic programming.
- **Lever.** Each board comes from one of 100 random seeds. On one level the easiest seed won 0.75 of trials and the hardest 0.15, so "the player who plays the hardest seeds will take 5x more trials". Clustered colours make easy boards.
- **Invisibility as a requirement.** The lever "should be invisible to players". Changing the goal would be seen on retries and would "undermine the players' sense of accomplishment".
- **Difficulty spikes cost players.** "At level 21, there is a slight increase in difficulty, and the number of players drops significantly". Late levels lose players slowly "despite that these high levels are very difficult". DDA "has higher impacts on early stage players".
- **Result.** In A/B phases with 10%, 40% and 70% treatment, daily rounds rose 4.4–7.9% and daily play time 4.4–9.0% across iOS and Android. There was "No statistically significant difference on in-game transaction revenues", which the authors explain as DDA "saves" high-churn-risk players "who are less likely to spend".

**What transfers to @puzzle [I]:**

- Generated puzzles of the same nominal grade vary a lot in true difficulty. Grade each instance with the solver (the family atlases).
- The *first* step up in difficulty is where players leave (level 21).
- Seed choice is a gentle lever when the player has asked for it, as in "Relaxed picks gentler boards".

#### 3.2 The costs

- **Overconfidence.** Constant and Levieux measured confidence with in-game bets in three games (logical, motor, sensory). Compared with random difficulty, DDA "can lead players to high level of overconfidence" [S25] (H, abstract). The authors also suggest that this "boost of confidence may be a part of the positive impact of DDA systems" on game experience, so it is a trade-off, not a pure cost (added in verification). In a puzzle game, inflated confidence that collapses on the first non-adapted puzzle is a churn risk [I].
- **Autonomy.** Players prefer manual choices [S26], and autonomy predicts enjoyment [S15][S1].
- **Attribution.** Allart et al. linked difficulty over time to retention in two Ubisoft games. "Results confirm flow and self-efficacy theory". The early-hours difference between the two games follows attribution: in one, failure "can be mainly attributed to the player skills", in the other avatar strength "can always be relatively quickly improved" [S28] (H, abstract). In logic puzzles, failure is always self-attributed: no gear to blame. That makes graded help and honest difficulty labels more important [I].
- **Engineering guidance from the DDA literature** [S27] (H, partial): adjust at natural seams (between levels, after a death or scene change), cap each change, and limit how often changes happen. Playable tutorials give early skill data "without having to make him go through any real challenge".

#### 3.3 The @puzzle design: transparent, lane-bounded adaptation

`PZPsych.createDifficultyPicker()` in the companion file implements this [I]:

- **Visible lanes.** Relaxed, Standard and Spicy, starting in Relaxed. The player can switch at any time. Selection happens only *between* puzzles, never during one.
- **Skill estimate on the device.** A one-parameter logistic (Elo/Rasch) model, P(solve) = 1 / (1 + 10^((d − s)/400)). The estimate is a MAP fit over the player's *first attempts* (as Lichess counts only first attempts [S2]), with a normal prior (μ = 1200, σ = 350) and the last 200 attempts kept.
  - A plain Elo update with a small K barely moves in an easy lane, where almost every puzzle is solved. My first version underestimated a 2,000-rated simulated player by a median of 524 points in the Relaxed lane.
- **Sawtooth.** Every 4th pick is a breather (target + 0.08).
- **Rescue.** After a give-up, the next pick is easier (target + 0.10), shown as "an easier one?", not forced.
- **Coverage check.** `coverage(pool, playedIds)` reports when no *unplayed* puzzle sits near the target, so the generator can fill the gap. (Fixed in verification: the original `coverage(pool)` ignored played puzzles and so could not detect the exhaustion described below. The fit's prior is now saved with the state, so a restored picker keeps a custom starting skill.)

**Simulation** (node 22; 200 seeds × 150 first attempts per cell; a pool of 400 puzzles rated 600–2196; local, 2026-12-10) [S60] (H):

| True skill | Lane | Median abs. error | Solve rate after 50 puzzles |
|---|---|---|---|
| 1650 | Relaxed / Standard / Spicy | 41 / 31 / 21 | 0.915 / 0.783 / 0.618 |
| 2000 | Relaxed / Standard / Spicy | 53 / 31 / 25 | 0.942 / 0.802 / 0.628 |
| 900 | Relaxed | 23 | 0.371 (the pool has nothing easy enough) |

- **Lane targets hold** whenever the pool covers them.
- **Coverage fails** when the pool does not reach low enough. For the 900 player, `coverage().ok` is `false`. The fix is more easy puzzles, not a different algorithm.
- **Coverage also runs out over time.** A 1200-rated player in Relaxed wants puzzles near d ≈ 776. The pool has only 44 puzzles between 600 and 776; once they were used, picks drifted harder, and the solve rate after puzzle 50 fell to 0.758. Call `coverage(pool, playedIds)` at runtime to catch this; the self-test now checks it.
- **Rule [I]:** every template's pool must span at least 400 rating points below its median puzzle.

Excerpt (the full file has the self-test):

```js
const picker = PZPsych.createDifficultyPicker({ lane: 'relaxed', state: load('pz.skill.v1') }); // load() wraps localStorage in try/catch; null is fine
const next = picker.next(puzzles /* [{id, d}] */, playedIds);           // {id, d, expected, reason: 'lane'|'breather'|'rescue', lane}
// ... after the puzzle ends:
picker.record(puzzle, solvedWithoutReveal ? 'solved' : 'gaveUp', /* firstAttempt */ true);
save('pz.skill.v1', picker.toJSON());                                   // device only; no ids, no timestamps
```

### 4. The daily ritual and scarcity

#### 4.1 Evidence beyond Wordle

Wardle's own account (one puzzle a day "very subtly introduced a social element") is in [S3]. Consumer psychology gives the mechanism.

- **People play enjoyable games too fast.** Galak, Kruger and Loewenstein ran four experiments, two with "an enjoyable video game" in 45-second rounds. People "consume too rapidly" because they fail "to appreciate that longer breaks between consumption episodes slow satiation" [S29] (H, full text).
  - In experiment 3 (84 online participants, six 45-second rounds), retrospective enjoyment was 5.02 under an imposed slower rate (90-second breaks) against 3.53 self-paced (9-point scale; F(1, 81) = 7.40, p < .01). A third group given the self-pacers' fast rate without choosing it scored 3.50, so the rate, not the act of choosing, lowered enjoyment.
  - In experiment 4 (a snack, not a game), participants who chose their rate *within a constraint that forced slow consumption* enjoyed the whole experience more than free choosers (6.37 vs 4.76, p < .01). Against participants given a fixed slow rate (5.55) the advantage was only directional (p = .12) (corrected in verification).
  - The paradox in their words: "Participants who choose their own rate of consumption experience less pleasure than those who have a slower rate of consumption chosen for them".
- **Limited availability slows satiation.** "Perceived limited availability made a product more enjoyable, and yet this effect largely emerged only after repeated consumption" [S30] (H, abstract).
- **Breaks intensify experiences.** "Interrupting a consumption experience can make pleasant experiences more enjoyable"; consumers avoid such breaks even though they help [S31] (H, abstract).
- **Rituals raise enjoyment.** Ritualized behaviour before consuming made chocolate taste more flavourful. "A delay between a ritual and the opportunity to consume heightens enjoyment"; performing the ritual oneself beats watching it; the mechanism is "greater involvement" [S32] (H, abstract).

**Caveats.** These are lab studies of minutes (games) or snacks, not of daily puzzle cadence. Extending them to "one a day" is my inference [I].

#### 4.2 Design consequences [I]

1. **One daily puzzle, then a real stopping point.** The "done for today" screen is part of the design, not a dead end (Galak's constrained choice [S29]).
2. **Archive and "practice" stay available but opt-in.** They sit behind a quiet link and are labelled as not affecting daily stats ([S3] already keeps archive plays out of the streak).
3. **Scarcity must be real.** No fake countdowns or "only today!" banners. The daily puzzle *is* only today's, which makes the scarcity honest ("Baseless Countdown Timer" and "False Limited Time Message" are FTC dark patterns [S1]).
4. **A small opening ritual.** Before the board shows: a date card, the puzzle number and the expected time. The player taps to "open" the day. This fits the ritual findings [S32] and costs one tap. Use it only for the daily puzzle, not for archive play.
5. **A daily *set* is fine if it ends.** Puzzmo's 2/4/6-puzzle sets [S3] and the satiation evidence agree: a bounded bundle, then stop.

#### 4.3 Habit formation

- **Habits take long and tolerate misses.** 96 volunteers repeated a behaviour daily for 12 weeks (82 gave enough data; the curve fitted 62, 39 well); reaching 95% of the automaticity plateau took 18–254 days; "Missing one opportunity to perform the behaviour did not materially affect the habit formation process" [S33] (H, abstract). A single missed day is irrelevant to habit formation. A streak that resets to zero on one miss punishes something that does not matter [I].
- **Cues beat reminders.** In a 4-week study, "relying on reminders supported repetition but hindered habit development, while the use of event-based cues led to increased automaticity; positive reinforcement was ineffective". Of 115 habit apps reviewed, most "focus on self-tracking and reminders" [S34] (H, abstract).
- **Pattern: an optional anchor prompt [I].** After the third daily solve, offer once: "Some people play with their morning coffee. Want a reminder of that here?" Store only the chosen anchor label. Show it on the "done" screen ("See you with tomorrow's coffee"). No clock-based nagging.

### 5. Streaks: benefits, harms and the @puzzle policy

#### 5.1 New evidence

| Study | Design | Finding | Ref |
|---|---|---|---|
| Aulagnon, Cristia, Cueto and Malamud (NBER 2025) | RCT, 60,000 Peruvian 4th–6th graders on an online math platform; arms: streak highlighting, personalised reminders with positive reinforcement, generic reminders, control | Streak highlighting and personalised reminders "significantly increased platform use" against generic reminders and control. Streaks worked more "on the intensive margin", reminders on the extensive margin. Streak highlighting improved math achievement against control among the 1,500 who took the endline test (not significantly against the other arms). From the full text [S63]: messages were app notifications to households, twice a week for 6 weeks; only 5.3% of control pupils used the platform at all; streaks added 2.8 points on the extensive margin and 9.4 points of weeks connected on the intensive margin; learning +0.13 to 0.17 SD, which the authors call "suggestive" because only 2.3% took the endline and take-up differed by arm; "We do not observe a discouragement effect from highlighting streaks" (details added in verification) | [S35][S63] (H, full text) |
| van Essen and Van Ouytsel 2023 | Survey, 2,483 Belgian early adolescents (mean age 13.46) | Girls more often kept Snapchat streaks, and for longer. FOMO was associated with streak engagement. FOMO, problematic smartphone use and social-media self-control correlated with the number of streak partners and days, "albeit it being a weak relationship" | [S37] (H, abstract) |
| Hristova et al. 2022 | 25 interviews, ages 14–18 | Teens "metacommunicate" around streaks, partly "to mitigate potential adverse effects of gamification on their relationships" | [S36] (H, abstract) |
| Przybylski et al. 2009 | Survey | Obsessive passion goes with tension after play and low enjoyment; harmonious passion with energy after play | [S14] (H, abstract) |
| Lally et al. 2010 | 96 volunteers, 12 weeks | Missing one day did not materially affect habit formation | [S33] (H, abstract) |
| Silverman and Barasch 2023; Duolingo 2020–2023 | — | Already summarized in [S1][S2] | — |

**Reading [I]:**

- Streak *highlighting* is a real, causal engagement lever, with suggestive (not firm) learning effects [S35][S63] (corrected in verification). Note that the tested lever was a push notification. Our "no streak notifications" rule (§5.2) knowingly gives up part of that effect.
- The harms cluster where streaks become social obligations (Snapchat) or loss threats.
- For a solo puzzle with no notifications, the risk is lower. It grows if we add cross-device sync, `db` team streaks, or desktop notifications.

#### 5.2 Platform correction: notifications exist for installed desktop apps

[S2] and [S3] say artifacts cannot send notifications. That holds for the browser and mobile, but not for an artifact installed through the `desktop` capability:

- Its manifest may request `"notifications"` (and `"menu-bar"`).
- Inside the app window it may call `notification.show({body})` (≤ 300 characters; needs `"notifications"`) and `app.dock.setBadge(text)` (≤ 24 characters; needs *no* permission, and resolves `true` only while the app runs from its Dock tile; Windows has no Dock tile) [S67] (H; corrected in verification: the badge is not gated by "notifications").
- **No background delivery.** The API has no scheduler. Notifications can fire only while the installed app's page is loaded: its window is open, or on macOS hidden behind a menu-bar item. Wake locks and idle detection are refused. A "daily reminder at a chosen time" therefore works only if the app happens to be running then [S67] (H; added in verification).
- **Consent.** The permission dialog opens on the first call that needs it. An Allow lasts until a newer published version of the artifact loads, then asks again; a "Don't allow" is kept for every version. `desktop.permissions.manage()` opens the app's own permission settings [S67] (H).
- `desktop` resolves `null` for signed-out visitors and for organizations or people with desktop apps turned off [S7][S67] (H).

**Rules [I]:**

- No streak counts in badges, ever.
- At most one notification a day, opt-in, at a time the player picked, with neutral text ("Today's puzzle is ready"). Never send "Your streak ends in 2 hours".
- Ask for the permission only from the player's click on "Remind me", never on load (the platform also rejects a permission call while the window is hidden). Tell the player the reminder arrives only while the app is open or in the menu bar [S67] [I].
- One switch turns reminders off for good.
- No reminders at all in kids' templates. This is our policy, in the spirit of the ICO Children's Code's standard on nudge techniques [S2].

#### 5.3 Additions to the streak policy in [S3] §14

1. **The headline number is "days played in the last 30"**, not the run. It cannot be "lost" and still rewards return visits [I], and it follows [S1]'s advice to show "total days".
2. **A setting turns streak display off.** Some players experience runs as pressure [S37][S14]. The "days played" number remains.
3. **After a gap, welcome the player back without loss framing.** Show "Welcome back. You have played 12 of the last 30 days." Never show "Streak lost" or a crossed-out flame [S1][I]. `PZPsych.dailyGreeting()` produces this copy, and its self-test checks that the absence copy contains no loss words.
4. **No streak mechanics in kids' templates** [S3]; show progress only.

### 6. Social sharing loops: why spoiler-free grids spread

The Wordle grid's history and the share-string rules are in [S3] §12 and [S5] §6. The psychology:

| Mechanism | Evidence | What the share string should carry [I] |
|---|---|---|
| Self-disclosure is intrinsically rewarding | Participants forwent money to talk about themselves: equal payoffs → self questions chosen 66–69% of the time; overall "an average loss of 17% of potential earnings"; self-disclosure activated the mesolimbic dopamine system [S38] (H) | The player's own journey (tries, time, hints), not a generic "I played" |
| Word of mouth is mostly self-serving | Five functions: "impression management, emotion regulation, information acquisition, social bonding, and persuasion"; motives "predominantly self‐ (rather than other) serving" [S39] (H, abstract) | Something worth showing (a hard puzzle beaten, a clean no-hint solve), and an honest record when it went badly ("4/6 · 2 hints") |
| High-arousal positive content travels | NYT articles: awe-evoking (high-arousal positive) content was more viral; low-arousal content (sadness) less [S40] (H, abstract) | The emotional arc (struggle → breakthrough) shown in the grid |
| A common object gives a social reference | Same puzzle for everyone, numbered ("#212") [S3][S5] | The puzzle number and date |
| Curiosity gap for non-players | Curiosity is "a form of cognitively induced deprivation that arises from the perception of a gap in knowledge" [S44] (H, abstract) | Enough shape to intrigue, never the answer |

- **Wordle's shares faded.** One analysis of tweeted Wordle results through 2022 found a peak on 3 February 2022, "followed by a gradual decline and eventual stabilization" [S41] (L: a low-tier venue; abstract only). Share-driven growth is a launch effect, not a steady state [I].
- **Selection bias** (people post good days more often) was raised only in hobbyist analyses [snippet]. Never treat shared results as a measure of difficulty [I].

**Rules [I]:**

1. The share button appears on the result screen only, as a quiet secondary button, never as a modal [S5].
2. The string encodes the journey and honest help counts, in plain Unicode squares with a text alternative [S3].
3. Show no global ranks or percentiles. Outsiders cannot write data, and ranks would invite the competition that older and casual players avoid [S2][S8].
4. Include the puzzle number. Include the link only if the player opts in [S3].

### 7. Session length and the shape of a session

- **Benchmarks** (from [S4]; H/M):
  - median mobile session 5–6 minutes (top quartile 8–9);
  - median daily playtime about 22 minutes;
  - a common web-gamer pattern of "11–20 min per session, 2–3 games per session";
  - 46% of web gamers have quit a mobile game because it took too long to open.
- **Design unit [assumption].** A daily puzzle should take a median player 3–8 minutes in the Relaxed lane. Long-form puzzles (15–60 min) sit behind a clear label and autosave.
- **Resume is a core feature.** Interrupted tasks are resumed about 67% of the time (21 publications), while the old claim that unfinished tasks are *remembered* better fails: recall ratio 0.99 and interrupted tasks made up 49.16% of recalled tasks, both computed without Zeigarnik's own 1927 study [S43] (H).
  - The meta-analysis describes one study (McGraw and Fiala 1982) in which a monetary incentive "noticeably lowered the resumption rate of interrupted tasks" [S43] (H). This is a single study it summarizes, not a pooled result (corrected in verification), but it matches the reward-undermining evidence in [S1].
  - So: autosave every move and put "Continue" first on load. Pay with nothing; badges stay informational.
- **End on a peak.** In the cold-water study, most people chose to repeat the *longer* painful trial because it ended less badly; evaluations are dominated by "the worst and … the final moments" [S45] (H, abstract).
  - So the last screen of a session is the solve moment (see the win sequence in [S3]), then a calm stopping point.
  - Never end a session on a failure screen, a timer, a nag or an upsell. If a player gives up, the reveal screen shows the elegant final deduction (something learned), not a red "Failed" [I].

### 8. Frustration and churn points

#### 8.1 Evidence

- **The first difficulty step.** EA's match-three game lost "significantly" more players at level 21, after only "a slight increase in difficulty" [S24] (H).
- **Churn definitions and the link between attempts and churn** are in [S2] §3 (Rovio, Lily's Garden).
- **Near-misses.** In 60 avid Candy Crush players, near-misses were "more arousing than losses", "the most frustrating of all outcomes", and triggered "the most substantial urge to continue play", which "may contribute to players playing longer than intended" [S42] (H, abstract). The authors frame this with gambling near-miss research.
- **Honest close games.** Close games were enjoyed more than blowouts [S20], and players who barely won were the most motivated to continue [S23] (H, abstracts).
- **Frustration can be put to use.** Gilleade and Dix argue that adaptive games can detect frustration and respond to it [S59] (H, abstract).

**The line @puzzle draws [I]:**

- *Honest* closeness is fine to show. It is information ("2 cells were wrong").
- *Manufactured* closeness is a dark pattern: rigging a board to fail by one move, or saying "so close!" regardless of the state.
- Logic puzzles rarely have near-miss *outcomes*, but "N cells wrong" checks and move-limited modes do. Report the real number or nothing.

#### 8.2 Where puzzle artifacts lose players [I, built on the cited evidence]

| Churn point | Signal (on the device) | Response |
|---|---|---|
| Slow first screen | Time to first interactive board | Inline everything; skeleton board in under 1 s ([S4]: 46% quit slow games) |
| First puzzle too hard | No first input within 20 s, or give-up on puzzle 1 | Puzzle 1 is trivially easy, in the Relaxed lane [S21][S23] |
| First difficulty step | Give-ups cluster at the first new-mechanic or grade step | Insert a bridge puzzle; the solver grades each instance [S24][S6] |
| Stuck mid-puzzle | ~90 s of active time without progress; error bursts; undo loops | Offer the next hint rung (§9) |
| After a give-up | Give-up event | Show the reveal as learning; offer an easier next puzzle [S24] |
| After a missed day | Gap ≥ 2 days | Welcome back, no loss copy (§5.3) |
| Satiation | Several archive puzzles in a row in one session | Suggest a stop on a high ("Nice run, done for now?") [S29] |

### 9. Hint use

The hint ladder (where → why → which → what), Puzzmo's hint cache and the Refraction results are in [S3] §9 and [S2] §2.1. Two additions:

- **People misuse help in both directions.** Aleven et al.'s review: "although effective help-seeking behavior in ILEs is related to better learning outcomes, learners are not using help facilities effectively". Both learner factors (metacognition) and system design matter [S46] (H, abstract). Escape-room data shows the avoidance side: players who may ask for hints often "suffer in frustration" instead [S1].
- **Hints should build competence, not replace it.** Success that players can "attribute to their own competence" is predicted to raise engagement more than success the game hands out, so Lomas et al. suggest improving success through "more informative feedback" or instruction [S21] (H; their hypothesis, not a result). The "why" rung (name the technique) is therefore the most valuable one [I].

**Stuck detector** (`PZPsych.createStuckDetector()`, node-tested):

- **Inputs.** Events (`progress`, `error`, `undo`, `move`, `hintTaken`) with *active* milliseconds since the last event. The caller pauses on hide and after 30 s idle, as in [S2] §3.2.
- **Fires on**, all thresholds [assumption]:
  - 90 s of active time without progress;
  - 3 errors within 60 s;
  - 6 undos within 30 s.
- **Limits.** At most one offer per 2 minutes and three per puzzle. Purist mode disables it.
- **Output.** `{action: 'offer', why}`. The UI pulses the hint button once and shows a one-line "Want a nudge?"; it never opens a hint unasked.

### 10. What drives replay

| Driver | Evidence | Template pattern [I] |
|---|---|---|
| Completion | Always top-3 motive [S10]; Gardeners enjoy "collecting stars/trophies" [S12] | Archive grid that fills in; per-pack completion; hidden badges as surprises [S1] |
| Mastery | Acrobats "practice over and over" [S12] | Par / optimal-move marks; "no-hint" marks; Spicy lane |
| Resumption | Interrupted tasks resumed ~67% [S43] | Autosave; "Continue" first |
| Moderate novelty | "Moderate novelty was optimal, while too much or too little novelty reduced intrinsic motivation" [S23] | Change one thing every few puzzles (a new rule twist, a theme); not every puzzle |
| Suspense of close games | Barely-won players most motivated [S23] | Honest "close finish" signals in timed or move-limited modes |
| Curiosity | Information-gap theory [S44] | Tease *what kind* of puzzle tomorrow is ("Tomorrow: a loop with one-way gates"); never spoil |
| Spacing | Satiation slows with breaks and limited availability [S29][S30][S31] | One daily puzzle; archive opt-in |
| Peak endings | Final moments dominate memory [S45] | Win sequence, then stop |

### 11. Cognitive-benefit claims: what the evidence supports

| Evidence | What it found | Ref |
|---|---|---|
| Simons et al. 2016 (PSPI review of the studies cited by brain-training companies) | "extensive evidence that brain-training interventions improve performance on the trained tasks, less evidence that such interventions improve performance on closely related tasks, and little evidence that training enhances performance on distantly related tasks or that training improves everyday cognitive performance"; "none of the cited studies conformed to all of the best practices" | [S47] (H, abstract) |
| Sala et al. 2019 (second-order meta-analysis; k = 99/119/233) | Working-memory training gives near transfer. Far transfer is "small or null", and "when placebo effects and publication bias were controlled for, the overall effect size and true variance equaled zero", across video games, music, chess and exergames | [S48] (H, abstract) |
| ACTIVE trial, 10 years (N = 2,802) | Speed-of-processing training: dementia HR 0.71 (95% CI 0.50–0.998, P = .049); memory and reasoning training not significant | [S49] (H, abstract) |
| ACTIVE linked to Medicare claims, 20 years (n = 2,021) | Speed training with ≥1 booster: HR 0.75 (0.59–0.95) for *diagnosed* dementia; no boosters: HR 1.01; memory and reasoning: no main effect. The task was "speeded, dual attention, adaptive". Boosters were randomized only among those who finished ≥ 8 of 10 initial sessions (n = 1,370). Against speed training without boosters the adjusted HR was 0.81 (0.66–1.0). The authors note "the potential for post‐randomization selection bias". The paper's own conflict-of-interest statement: co-author Karlene Ball "serves as a consultant and owns stock in Posit Science Inc", which markets the speed training (verified in the full text; replaces a [snippet]) | [S50] (H, full text) |
| Devanand et al. 2022, MCI, 78 weeks (n = 107; 51 games, 56 crosswords) | Web crosswords beat Lumosity games on ADAS-Cog (LS mean difference −1.44, 95% CI −2.83 to −0.06, P = 0.04; crosswords 9.59 → 8.61, games 9.53 → 9.93). Limitations include "absence of a control condition without cognitive training". Crosswords "allowed participants to set their own pace". Blinding: the abstract calls the trial "single-blinded", and the registry lists masking of participants and care providers, so "participants were unblinded" could not be confirmed (full text blocked in verification). Crosswords were registered as the *placebo comparator*: the trial expected games to win. A follow-up trial (COGIT-2) compares high-dose crosswords, low-dose crosswords and a health-education control over 18 months [S66] | [S51] (H, abstract; full text read by the author) [S66] |
| Bediou et al. 2018 (meta-analysis of action video games) | Intervention studies: g = 0.34 on perception, attention and cognition, against *other commercial games* as controls, so "not all games equally impact cognition". Published effects are estimated to be about 30% larger than in the full literature (publication bias). This is evidence for action games, not for puzzle games: the control conditions were other commercial games, and I did not check which ones [I] (added in verification) | [S62] (H, abstract) |
| PROTECT cohort (n = 19,078, aged 50–93) | People who did word puzzles more often scored better on all 14 measures. Cross-sectional: "Future work needs to determine whether engaging in such puzzles can favourably influence cognitive trajectory" | [S52] (H, abstract) |
| Casual-games synthesis 2023 | "little support for the cognitive benefits of playing casual games, with exception of the elderly or those with dementia" | [S56] (H, abstract) |
| FTC v. Lumos Labs, January 2016 | $2 million ($50 million judgment, suspended on financial verification). Barred claims that the product "improves performance in school, at work, or in athletics" or "delays or protects against age-related decline in memory or other cognitive function", unless backed by "competent and reliable scientific evidence". FTC: Lumosity "preyed on consumers' fears about age-related cognitive decline". Two law-firm summaries agree on the $50 million judgment suspended after $2 million, the "competent and reliable scientific evidence" standard for future cognitive-benefit claims, and the subscriber-notice and cancellation terms; one adds that the evidence must take the form of human clinical data (verified in verification; the FTC site and order stayed blocked) | [S53] (M: Ars Technica quoting the FTC); [S54] (M); [S64][S65] (M) |

**The honest summary [I]:**

- Puzzles make you better at puzzles.
- Regular puzzlers are sharper on average, but the direction of cause is unknown.
- One specific speeded attention training has the best long-run dementia signal, and our games are not that training.
- So @puzzle sells enjoyment, challenge and a daily moment, never brain health.

**Copy rules:**

| Never write (implies a cognitive or health benefit) | Fine to write |
|---|---|
| "Train your brain", "brain training", "boost your memory / IQ", "keep dementia away", "sharpen your mind", "clinically proven", "improve focus at work/school" | "A 5-minute logic puzzle", "a fresh puzzle every day", "a satisfying challenge", "for people who like to think things through", "made to be relaxing" |
| Scores labelled "Brain age", "Memory score", "Cognitive index" | "Solved in 4:12", "No hints", "Par 14" |

The ESA finds older players often play "to keep their minds sharp" [S4]. Respect that motive by making a good game, not by promising an outcome [I]. Remixers' own claims are their responsibility, but our templates' default copy and `CONFIG` text must pass this table [I].

### 12. Older adults

**Evidence:**

- **Who plays** [S4]:
  - 74% of US Boomers/Silent play puzzle games regularly (ESA);
  - puzzle/logic is the favourite genre of 73% of 50+ gamers (AARP), with matching (48%) and number placement (32%) the leading types;
  - 52% of women 50+ who game play daily.
- **Why they play.** Among 124 players aged 45–85, most were "solitary players with a particular fondness for casual PC games". Challenge was the most popular motive, and social interaction "the most important predictor for the time" played [S57] (H, abstract). Focus groups found most games target the young and "contain content that generally does not resonate well with seniors" [S58] (H, abstract).
- **Gamification for older adults.** Of 12 studies, 10 reported positive results, but these are "mostly weak indications of positive effects" [S61] (H, abstract).
- **Familiarity and pace.** In the MCI trial, "most older adults are familiar with crossword puzzles, which were of medium difficulty in the trial and allowed participants to set their own pace"; people with late MCI "may have found the games too difficult to comprehend" [S51] (H).
- **Competition is low** at older ages [S8].

**Rules [I]:**

1. Rules are shown upfront in one screen, with a worked example; this is the Gardener preference [S12].
2. Familiar formats first: crossword-like, number placement, matching [S4].
3. No timer by default; self-paced everything [S51].
4. Large targets and text, with high contrast and reduced motion respected (see `engineering/accessibility.md`; 44 px minimum targets, per the platform constraints).
5. Social hooks are optional and gentle (share with family), since social interaction predicts time played [S57].
6. No health claims (§11).

---

## Implications for @puzzle

### A. Design rules (each with its basis)

| # | Rule | Basis |
|---|---|---|
| P1 | The first puzzle of every template is trivially easy; the default lane is Relaxed | [S21][S23] |
| P2 | Difficulty lanes are visible and embedded in the world (doors, paths, board sizes) with time feedforward; the player can switch any time | [S17][S23][S26][S21] |
| P3 | Adaptation happens only inside the chosen lane, between puzzles, and is disclosed ("Relaxed picks gentler boards") | [S24][S25][S26] |
| P4 | Sequences follow a sawtooth: a breather after every 3 harder puzzles; no flat difficulty | [S22] |
| P5 | Grade every generated instance with the solver; insert a bridge puzzle before each new mechanic or grade step | [S24][S6] |
| P6 | The pool spans ≥ 400 rating points below the median; `coverage()` must pass for all three lanes before release | [S60] |
| P7 | One daily puzzle (or one bounded set), then a "done for today" screen; the archive is opt-in and labelled | [S29][S30][S31][S3] |
| P8 | Scarcity is always real: no fake timers, no "last chance" | [S1] |
| P9 | A short opening ritual for the daily puzzle (date card → tap to open) | [S32] |
| P10 | The headline stat is "days played in the last 30"; the run shows from 2 days with neutral copy; a streak display toggle exists; no loss copy anywhere | [S33][S35][S37][S1][S3] |
| P11 | No notifications or badges about streaks. In `desktop` installs: at most one opt-in daily reminder at a chosen time, neutral text; none in kids' templates | [S7][S34][S2] |
| P12 | Offer an optional habit anchor ("with your morning coffee") instead of clock reminders | [S34] |
| P13 | Share strings tell the journey with honest help counts, are spoiler-free and optional, carry the puzzle number, and show no ranks | [S38][S39][S40][S3][S5] |
| P14 | Completion surfaces (archive grid, pack completion, surprise badges) ship in every template; competition (leaderboards, races) is opt-in only | [S10][S11][S8][S1] |
| P15 | Mastery marks (par, no-hint, optimal) for Acrobat-type players, without penalizing hint users | [S12][S3] |
| P16 | Autosave every move; "Continue" is the first thing on load | [S43] |
| P17 | Sessions end on the solve moment, then a calm stopping point; give-up screens teach | [S45] |
| P18 | The stuck detector *offers* hints (90 s no progress / error burst / undo loop); hints teach the technique; a purist toggle exists | [S46][S21][S1][S3] |
| P19 | Never manufacture near-misses; show true "N wrong" counts only | [S42][S23] |
| P20 | No cognitive or health claims in any default copy, title, score label or `CONFIG` text | [S47][S48][S53] |
| P21 | Older-adult friendly by default: rules upfront, familiar formats, untimed, large targets | [S57][S51][S12][S4] |
| P22 | Calm is the default mode; timers and rankings are labelled opt-ins | [S8][S11][S56] |

### B. Template defaults (a `CONFIG` block for the shared library) [I]

```js
// psychology defaults; each key maps to a rule above
const PSYCH = {
  lane: 'relaxed',                  // P1, P2
  lanesVisible: true,               // P2
  adapt: 'withinLane',              // P3: 'off' | 'withinLane'
  sawtoothEvery: 4,                 // P4
  daily: { limit: 1, archive: 'optIn', ritual: true, doneScreen: true },   // P7, P9
  streak: { headline: 'daysLast30', showRunFrom: 2, toggle: true, lossCopy: false }, // P10
  reminders: { desktopNotification: 'optIn', maxPerDay: 1, badge: false, kids: false }, // P11
  share: { modal: false, ranks: false, link: 'optIn', helpCounts: true },  // P13
  competition: 'optIn',             // P14, P22
  timer: { visible: false, limit: false },                                  // P21, P22
  hints: { offerOnStuck: true, noProgressMs: 90000, purist: false },       // P18
  claims: 'none'                    // P20 (lint the copy against the table in §11)
};
```

### C. Psychology checklist for the puzzle-critic skill (yes = pass)

1. Can a first-time player solve puzzle 1 in under a minute without help?
2. Is the default lane the easiest, and are the other lanes one tap away?
3. Is any adaptation disclosed, and confined to the chosen lane?
4. Does the sequence have breathers (no 5 hard puzzles in a row)?
5. Does `coverage()` pass for every lane with the shipped pool?
6. Is there a real end to today's play ("done for today")?
7. Is every timer, deadline and "limited" message real?
8. Does any text mention losing, breaking or missing a streak? (Must be no.)
9. Is "days played" (not the run) the headline number?
10. Are notifications and badges absent, or opt-in, once a day and neutral?
11. Is the share button non-modal, the string spoiler-free, the help count honest?
12. Are leaderboards and timers off by default?
13. Is there a completion surface (archive grid or collection)?
14. Does the game autosave and offer "Continue" first?
15. Does the stuck detector offer, not force, hints, and is there a purist toggle?
16. Is every "close!" message backed by the true board state?
17. Does a give-up end on learning, not a failure screen?
18. Is all copy free of brain, memory, IQ and health claims?
19. Are rules shown upfront with an example; is the game playable untimed with large targets?
20. Is nothing about the player sent off the device without opt-in ([S2] §8)?

### D. What to measure in playtests (pointing to [S2]'s telemetry design) [I]

- Lane choice and lane switching.
- Solve rate per lane against targets.
- Give-ups at the first grade step.
- Stuck-offer acceptance rate.
- Return after "done for today".
- "Days played in 30".
- Share clicks per solve.

Compare against the lane targets in §2.2 and adjust the [assumption] thresholds.

---

## Open questions

1. **Lane targets for logic puzzles.** The 0.92/0.80/0.60 targets are planning numbers. No study measures enjoyment against solve probability for deduction puzzles where failure means giving up. Calibrate in organization playtests [S2].
2. **Does an opening ritual help or annoy repeat players?** The ritual evidence is about food [S32]. A/B it in a lab twin, and keep it skippable after the first week.
3. **Is "days played in 30" as motivating as a run?** The streak-highlighting RCT [S35] tested runs, not counts. We trade some engagement for less pressure; the size of the trade is unknown.
4. **Can users revoke the `desktop` notification permission in the OS, and how often do installed puzzle apps actually run at reminder time?** Partly answered in verification: per the platform docs, the dialog opens on the first `notification.show` call, an Allow lasts until a newer published version loads, a refusal is kept, and `permissions.manage()` reopens the settings [S67]. Whether the OS's own notification settings also apply, and whether a reminder fires while only the menu-bar item is running, still need a platform-lab check.
5. **Stuck thresholds.** 90 s, 3 errors in 60 s and 6 undos in 30 s are guesses. They also depend on whether `visibilitychange` fires inside the frame, an open probe question in [S2].
6. **Quantic Foundry primary pages and the 2026 "Evolution of Play" report** were unreachable (blocked host; the report is proprietary [snippet]). Puzzle-specific motivation profiles beyond Match 3 and Casual Puzzle remain unverified.
7. **Older-adult evidence is thin and old** (n = 124 survey from 2010, focus groups from 2009). AARP's 2023 data [S4] gives preferences but not design responses. A small playtest with 60+ players would add more than more reading.
8. **Near-miss ethics in move-limited modes.** Where does an honest "1 move short" become a commercial hook? Our rule shows only true counts, but we do not know whether showing them raises compulsive retries.

---

## Sources

Internal @puzzle files (read for this report):
- [S1] @puzzle atlas, "Narrative Wrappers, Meta-Progression and Themed Experiences" — /home/user/puzzle/research/atlas/narrative-meta-progression.md — Deci/Koestner/Ryan 1999; Ryan/Rigby/Przybylski 2006; goal gradient; Silverman and Barasch 2023; Duolingo; FTC dark patterns; Nicholson hint data ("suffer in frustration") — read: full (TL;DR, §2.5, §3, D1–D3, G1–G4)
- [S2] @puzzle, "Measuring and improving puzzle games" — /home/user/puzzle/research/product/analytics-feedback.md — telemetry tiers; Lichess first-attempt ratings; Refraction hints; Lomas 2013; GameAnalytics; streak ethics; "Artifacts cannot send push notifications" (corrected here); ICO Children's Code — read: full (TL;DR, §1–3, §8, Implications)
- [S3] @puzzle, "Game feel and UX" — /home/user/puzzle/research/design/game-feel-and-ux.md — hint ladder and Puzzmo hint economy; daily-puzzle UX; streak policy; Wardle quotes; share strings — read: partial (§9–14)
- [S4] @puzzle, "Market and genres" — /home/user/puzzle/research/product/market-and-genres.md — ESA 2026 and AARP 2023 demographics; session lengths; 46% quit slow-loading games — read: partial (§4)
- [S5] @puzzle, "Creator growth" — /home/user/puzzle/research/product/creator-growth.md — shareable-result principles and formats — read: partial (§6)
- [S6] @puzzle, "Puzzle design theory" — /home/user/puzzle/research/design/puzzle-design-theory.md — difficulty axes, ordering, solver grading — read: partial (§7)
- [S7] @puzzle, "Artifact platform: capabilities and rules" — /home/user/puzzle/research/platform/capabilities-and-rules.md — §2.14 `desktop`: "notifications" permission, `notification.show({body})`, `app.dock.setBadge(text)`, `null` for signed-out visitors — read: partial (§2.14)

Motivation and audiences:
- [S8] Nick Yee (Quantic Foundry), "5 Things We Learned About The Appeal of Competition From Over 239,000 Gamers" (Game Developer repost, 12 Aug 2016) — https://www.gamedeveloper.com/business/5-things-we-learned-about-the-appeal-of-competition-from-over-239-000-gamers — r = −.30/−.19; decline 13–35; age > 2× gender variance — read: full
- [S9] Nick Yee, "Beyond 50/50: Breaking Down The Percentage of Female Gamers by Genre" (Game Developer repost, 20 Jan 2017) — https://www.gamedeveloper.com/business/beyond-50-50-breaking-down-the-percentage-of-female-gamers-by-genre — Match 3 69% female; genre exemplars; 18.5% female sample; core-gamer bias — read: full
- [S10] Alex Wawro, "Survey: Men play games to compete, women play to complete" (Game Developer, 16 Dec 2016) — https://www.gamedeveloper.com/game-platforms/survey-men-play-games-to-compete-women-play-to-complete — quotes QF: "Completion is always in the top 3" — read: full
- [S11] Nick Yee, "What Men and Women Consider Hardcore Gaming Are Not The Same" (Game Developer repost, 2 Aug 2018) — https://www.gamedeveloper.com/business/what-men-and-women-consider-hardcore-gaming-are-not-the-same — casual want calm, non-adversarial; Completion and Fantasy most consistent; coexistence recipe — read: full
- [S12] Nick Yee, "Player Segments Based on Gaming Motivations" (Game Developer repost, 18 Aug 2020) — https://www.gamedeveloper.com/business/player-segments-based-on-gaming-motivations — 9 segments from ~500,000 gamers; Gardener, Acrobat, Architect; caveats — read: full
- [S13] Przybylski, Rigby and Ryan, "A Motivational Model of Video Game Engagement", Review of General Psychology (2010), doi:10.1037/a0019440 — SDT model incl. well-being — read: abstract
- [S14] Przybylski, Weinstein, Ryan and Rigby, "Having to versus Wanting to Play: Background and Consequences of Harmonious versus Obsessive Engagement in Video Games", CyberPsychology & Behavior (2009), doi:10.1089/cpb.2009.0083 — need satisfaction → harmonious vs obsessive passion — read: abstract (author list from the publisher record; the OpenAlex entry omitted authors)
- [S15] Peng, Lin, Pfeiffer and Winn, "Need Satisfaction Supportive Game Features as Motivational Determinants", Media Psychology (2012), doi:10.1080/15213269.2012.673850 — 2×2 manipulation of autonomy and competence features — read: abstract
- [S16] Tyack and Mekler, "Self-Determination Theory in HCI Games Research: Current Uses and Open Questions", CHI 2020, doi:10.1145/3313831.3376723 — 110 papers; shallow use of SDT — read: abstract

Flow and difficulty:
- [S17] Jenova Chen, "Flow in Games (and Everything Else)", Communications of the ACM 50(4) (2007) — https://www.jenovachen.com/flowingames/p31-chen.pdf — eight flow components; flow zones differ; embed choices — read: full
- [S18] Sweetser and Wyeth, "GameFlow: a model for evaluating player enjoyment in games", Computers in Entertainment (2005), doi:10.1145/1077246.1077253 — eight GameFlow elements — read: abstract
- [S19] Keller and Bless, "Flow and Regulatory Compatibility: An Experimental Approach to the Flow Model of Intrinsic Motivation", PSPB 34(2) (2008), doi:10.1177/0146167207310026 — causal skills–demands compatibility; action orientation — read: abstract (Tetris paradigm confirmed in [S22])
- [S20] Abuhamdeh and Csikszentmihalyi, "The Importance of Challenge for the Enjoyment of Intrinsically Motivated, Goal-Directed Activities", PSPB (2012), doi:10.1177/0146167211427147 — chess: superior opponents and close games more enjoyable — read: abstract
- [S21] Lomas, Patel, Forlizzi and Koedinger, "Optimizing Challenge in an Educational Game Using Large-Scale Design Experiments", CHI 2013 — https://www.stat.cmu.edu/~brian/463-663/project-part-one/Optimizing%20Challenge.pdf — easier → longer play; relays Abuhamdeh's ~20% / 262-point finding; effectance and feedforward hypotheses — read: full
- [S22] Baumann, Lürig and Engeser, "Flow and enjoyment beyond skill-demand balance: The role of game pacing curves and personality", Motivation and Emotion 40 (2016) 507–519 — https://www.uni-trier.de/fileadmin/fb1/prof/PSY/PGA/unterlagen/BaumannL%C3%BCrigEngeser_Flow_MOEM_2016.pdf — N = 93; dynamic medium best enjoyment, dynamic high best flow — read: partial (abstract, introduction, method, results)
- [S23] Lomas, Koedinger, Patel, Shodhan, Poonwala and Forlizzi, "Is Difficulty Overrated? The Effects of Choice, Novelty and Suspense on Intrinsic Motivation in Educational Games", CHI 2017, doi:10.1145/3025453.3025638 — https://repository.tudelft.nl/record/uuid:c8957097-737e-4587-9ec8-c42984c48957 and CMU HCII summary https://hcii.cmu.edu/news/chi-preview-researchers-hcii-believe-difficulty-can-be-overrated-games — choice, novelty and suspense experiments — read: abstract + institutional summary (full paper not reachable)
- [S24] Xue, Wu, Kolen, Aghdaie and Zaman (Electronic Arts), "Dynamic Difficulty Adjustment for Maximized Engagement in Digital Games", WWW 2017 Companion (CC BY 4.0) — https://archives.iw3c2.org/www2017/proceedings/companion/p465.pdf — progression graph; seed lever 0.15–0.75; level-21 drop; +4.4–7.9% rounds, +4.4–9.0% time; neutral monetization — read: full
- [S25] Constant and Levieux, "Dynamic Difficulty Adjustment Impact on Players' Confidence", CHI 2019, doi:10.1145/3290605.3300693 — DDA → overconfidence — read: abstract (HAL copy behind a bot wall)
- [S26] Smeddinck, Mandryk, Birk, Gerling, Barsilowski and Malaka, "How to Present Game Difficulty Choices? Exploring the Impact on Player Experience", CHI 2016, doi:10.1145/2858036.2858574 — adjustment type affects autonomy; preference for manual choice — read: abstract
- [S27] Sepulveda, Besoain and Barriga, "Exploring Dynamic Difficulty Adjustment in Videogames" (arXiv:2007.07220, 2020) — https://arxiv.org/pdf/2007.07220 — implementation guidance: adjust at seams, cap changes, tutorials as skill probes — read: partial
- [S28] Allart, Levieux, Pierfitte, Guilloux and Natkin, "Difficulty influence on motivation over time in video games using survival analysis", FDG 2017, doi:10.1145/3102071.3102085 — Rayman Legends, The Division; attribution — read: abstract

Daily ritual, satiation and habits:
- [S29] Galak, Kruger and Loewenstein, "Slow Down! Insensitivity to Rate of Consumption Leads to Avoidable Satiation", Journal of Consumer Research 39(5) (2013), doi:10.1086/666597 — https://web-docs.stern.nyu.edu/pa/slowdown_kruger.pdf — video-game experiments; 5.02 vs 3.53; constrained choice — read: full (author manuscript)
- [S30] Sevilla and Redden, "Limited Availability Reduces the Rate of Satiation", Journal of Marketing Research (2014), doi:10.1509/jmr.12.0090 — read: abstract
- [S31] Nelson and Meyvis, "Interrupted Consumption: Disrupting Adaptation to Hedonic Experiences", Journal of Marketing Research 45(6) (2008), doi:10.1509/jmkr.45.6.654 — read: abstract
- [S32] Vohs, Wang, Gino and Norton, "Rituals Enhance Consumption", Psychological Science (2013), doi:10.1177/0956797613478949 — read: abstract
- [S33] Lally, van Jaarsveld, Potts and Wardle, "How are habits formed: Modelling habit formation in the real world", European Journal of Social Psychology 40 (2010), doi:10.1002/ejsp.674 — 18–254 days; one missed day immaterial — read: abstract
- [S34] Stawarz, Cox and Blandford, "Beyond Self-Tracking and Reminders: Designing Smartphone Apps That Support Habit Formation", CHI 2015, doi:10.1145/2702123.2702230 — https://discovery.ucl.ac.uk/id/eprint/1468224/ — reminders hinder automaticity; event cues help; 115 apps — read: abstract + partial (PDF text partly font-encoded)

Streaks:
- [S35] Aulagnon, Cristia, Cueto and Malamud, "Streaks to Success? The Effects of Highlighting Streaks on Student Effort and Learning", NBER Working Paper w34173 (2025), doi:10.3386/w34173 — RCT, 60,000 students — read: abstract (via OpenAlex; nber.org was down during verification; full text read as [S63])
- [S36] Hristova, Jovicic, Göbl, de Freitas and Slunecko, "'Why did we lose our snapchat streak?' Social media gamification and metacommunication", Computers in Human Behavior Reports (2022), doi:10.1016/j.chbr.2022.100172 — read: abstract
- [S37] van Essen and Van Ouytsel, "Snapchat streaks—How are these forms of gamified interactions associated with problematic smartphone use and fear of missing out among early adolescents?", Telematics and Informatics Reports (2023), doi:10.1016/j.teler.2023.100087 — n = 2,483 — read: abstract

Sharing:
- [S38] Tamir and Mitchell, "Disclosing information about the self is intrinsically rewarding", PNAS 109(21) (2012) — https://pmc.ncbi.nlm.nih.gov/articles/PMC3361411/ — 66–69% choice of self questions; 17% earnings forgone; mesolimbic activation — read: full
- [S39] Berger, "Word of mouth and interpersonal communication: A review and directions for future research", Journal of Consumer Psychology (2014), doi:10.1016/j.jcps.2014.05.002 — five functions, self-serving — read: abstract
- [S40] Berger and Milkman, "What Makes Online Content Viral?", Journal of Marketing Research (2012), doi:10.1509/jmr.10.0353 — high-arousal positive content more viral — read: abstract
- [S41] "Data Analysis of the Wordle Game: Insights and Predictive Models Based on Twitter Data", Highlights in Science, Engineering and Technology 68 (2023), doi:10.54097/hset.v68i.11969 — reported-result counts peaked 3 Feb 2022 then declined — read: abstract (low-tier venue)

Frustration, resumption, curiosity, endings, help:
- [S42] Larche, Musielak and Dixon, "The Candy Crush Sweet Tooth: How 'Near-misses' in Candy Crush Increase Frustration, and the Urge to Continue Gameplay", Journal of Gambling Studies (2017; online 2016), doi:10.1007/s10899-016-9633-7 — n = 60 — read: abstract
- [S43] Ghibellini and Meier, "Interruption, recall and resumption: a meta-analysis of the Zeigarnik and Ovsiankina effects", Humanities and Social Sciences Communications 12:962 (2025) — https://www.nature.com/articles/s41599-025-05000-w.pdf — recall ratio 0.99; 49.16%; resumption 67.00% (21 publications) / 66.79% (20); incentive lowered resumption — read: full
- [S44] Loewenstein, "The psychology of curiosity: A review and reinterpretation", Psychological Bulletin 116(1) (1994), doi:10.1037/0033-2909.116.1.75 — information-gap account — read: abstract
- [S45] Kahneman, Fredrickson, Schreiber and Redelmeier, "When More Pain Is Preferred to Less: Adding a Better End", Psychological Science 4(6) (1993), doi:10.1111/j.1467-9280.1993.tb00589.x — read: abstract
- [S46] Aleven, Stahl, Schworm, Fischer and Wallace, "Help Seeking and Help Design in Interactive Learning Environments", Review of Educational Research 73(3) (2003), doi:10.3102/00346543073003277 — read: abstract

Cognitive claims:
- [S47] Simons, Boot, Charness, Gathercole, Chabris, Hambrick and Stine-Morrow, "Do 'Brain-Training' Programs Work?", Psychological Science in the Public Interest 17(3) (2016), doi:10.1177/1529100616661983 — read: abstract (APS page blocked)
- [S48] Sala, Aksayli, Tatlidil, Tatsumi, Gondo and Gobet, "Near and Far Transfer in Cognitive Training: A Second-Order Meta-Analysis", Collabra: Psychology 5(1) (2019), doi:10.1525/collabra.203 — read: abstract
- [S49] Edwards, Xu, Clark, Guey, Ross and Unverzagt, "Speed of processing training results in lower risk of dementia", Alzheimer's & Dementia: TRCI 3(4) (2017), doi:10.1016/j.trci.2017.09.002 — read: abstract
- [S50] Coe, Miller, Sun, Taggert, Gross, Jones, Felix, Albert et al., "Impact of cognitive training on claims-based diagnosed dementia over 20 years: evidence from the ACTIVE study", Alzheimer's & Dementia: TRCI (2026), doi:10.1002/trc2.70197 — https://pmc.ncbi.nlm.nih.gov/articles/PMC12884427/ — HR 0.75 / 1.01; booster randomization among completers; HR 0.81 vs no booster; limitations; conflict-of-interest statement — read: full (in verification)
- [S51] Devanand et al., "Computerized Games versus Crosswords Training in Mild Cognitive Impairment", NEJM Evidence 1(12) (2022), doi:10.1056/EVIDoa2200121 — https://pmc.ncbi.nlm.nih.gov/articles/PMC10457124/ — read: full by the author; in verification only the abstract (via OpenAlex) and the trial registry were reachable (PMC showed a reCAPTCHA)
- [S52] Brooker, Wesnes, Ballard, Hampshire, Aarsland, Khan, Stenton, McCambridge et al., "An online investigation of the relationship between the frequency of word puzzle use and cognitive function in a large sample of older adults", International Journal of Geriatric Psychiatry (2019), doi:10.1002/gps.5033 — read: abstract
- [S53] Ars Technica, "Lumosity pays $2 million to FTC to settle bogus 'Brain Training' claims" (5 Jan 2016) — https://arstechnica.com/science/2016/01/lumosity-pays-2-million-to-ftc-to-settle-bogus-brain-training-claims/ — FTC statement and order wording — read: full
- [S54] Wikipedia, "Lumosity" — https://en.wikipedia.org/wiki/Lumosity — $50M reduced to $2M; barred claims — read: partial (FTC section)
- [S55] Pine, Fleming, McCallum and Sutcliffe, "The Effects of Casual Videogames on Anxiety, Depression, Stress, and Low Mood: A Systematic Review", Games for Health Journal (2020), doi:10.1089/g4h.2019.0132 — 13 studies — read: abstract
- [S56] Squire, Wells, Anderson-Coto and Steinkuehler, "Casual Games, Cognition, and Play across the Lifespan: A Critical Synthesis", ACM Games: Research and Practice (2023), doi:10.1145/3594534 — read: abstract

Older adults:
- [S57] De Schutter, "Never Too Old to Play: The Appeal of Digital Games to an Older Audience", Games and Culture (2010/2011), doi:10.1177/1555412010364978 — n = 124, ages 45–85 — read: abstract
- [S58] Nap, de Kort and IJsselsteijn, "Senior gamers: Preferences, motivations and needs", Gerontechnology 8(4) (2009), doi:10.4017/gt.2009.08.04.003.00 — read: abstract
- [S59] Gilleade and Dix, "Using frustration in the design of adaptive videogames", ACE 2004, doi:10.1145/1067343.1067372 — read: abstract
- [S60] Local simulation for this report — /home/user/puzzle/research/product/player-psychology-retention.code.js (self-test) plus a 200-seed sweep run in the session scratchpad (node 22.23.5, 2026-12-10) — MAP skill error and per-lane solve rates in §3.3 — read: computed
- [S61] Koivisto and Malik, "Gamification for Older Adults: A Systematic Literature Review", The Gerontologist 61(7) (2021; online 2020), doi:10.1093/geront/gnaa047 — 12 studies; mostly weak positive indications — read: abstract

Added in verification:
- [S62] Bediou, Adams, Mayer, Tipton, Green and Bavelier, "Meta-analysis of action video game impact on perceptual, attentional, and cognitive skills", Psychological Bulletin 144(1) (2018), doi:10.1037/bul0000130 — intervention g = 0.34 against other commercial games; publication bias ~30% — read: abstract (OpenAlex)
- [S63] Aulagnon, Cristia, Cueto and Malamud, "Streaks to Success?" IPR Working Paper WP-26-05 (Northwestern, version of 19 Feb 2026) — https://www.ipr.northwestern.edu/documents/working-papers/2026/wp-26-05.pdf — design (app notifications, 6 weeks), 5.3% control usage, margins 2.8 / 9.4 points, learning 0.13–0.17 SD "suggestive", 2.3% endline take-up — read: full (introduction and results)
- [S64] ZwillGen, "Lumos Labs settles with the FTC for allegedly deceptive advertising of its brain training program" — https://www.zwillgen.com/ftc-state-ag/lumos-labs-settles-with-the-ftc-for-allegedly-deceptive-advertising-of-its-brain-training-program/ — $50M suspended after $2M; "competent and reliable scientific evidence"; Jessica Rich quote — read: full
- [S65] ArentFox Schiff, "Lumos Labs Settles With FTC Over Brain Training Program Claims" (11 Jan 2016) — https://www.afslaw.com/perspectives/the-fine-print/lumos-labs-settles-ftc-over-brain-training-program-claims — school, work and athletic claims; human clinical data required for future claims; individual defendants — read: full
- [S66] COG-IT trial registry record NCT03205709 (ClinicalTrials.gov API: 107 enrolled, masking of participant and care provider, crosswords as "PLACEBO_COMPARATOR") — https://clinicaltrials.gov/study/NCT03205709 — and Columbia's COGIT-2 study page — https://recruit.cumc.columbia.edu/studyinfopage/2936 — high vs low dose crosswords vs health education, 18 months — read: full (registry JSON; study page)
- [S67] claude.ai artifact platform, `describe_capabilities("desktop", types: true)`, runtime contract 0.2.109 (queried 2026-12-10) — `notification.show` needs "notifications"; `app.dock.setBadge` needs no permission and resolves `true` only while running from the Dock tile; no scheduling or background API; per-version Allow; `null` for signed-out viewers — read: full

---

## Verification log

Adversarial check, 2026-12-10. I tried to refute each claim from primary sources, re-reading the author's sources where they were primary and adding independent ones where I could. Verdicts: **confirmed** (the source says it), **corrected** (the report was edited; look for "(corrected in verification)"), **unverifiable** (no reachable source could settle it).

| # | Claim | Verdict | What I checked |
|---|---|---|---|
| 1 | Lomas et al. CHI 2017: easiest best when blindly assigned, moderate best when self-chosen (n = 10,472); moderate novelty optimal (n = 5,065); barely-won players most motivated | Confirmed | Full abstract on the TU Delft record (n = 10,472 / 5,065 / 6,511 verbatim); the CMU HCII news story says "players who barely won were the most motivated to continue to play" [S23] |
| 2 | Baumann, Lürig and Engeser 2016: N = 93, 12-minute game; constant balance not optimal; dynamic medium best for enjoyment, dynamic high best for flow | Confirmed, one detail corrected | Full paper PDF: 93 participants, "720 s (12 min)", F(2,88) = 4.15 interaction; enjoyment medium > balance (t(60) = −2.07), flow high > balance (t(60) = −2.01). The "below 50% when stakes are low" gloss was made specific (Schneider 1973, ~29% objective success) [S22] |
| 3 | EA match-three DDA: seeds 0.15–0.75 win rate, 5x trials; +4.4–7.9% rounds, +4.4–9.0% play time; no significant revenue difference | Confirmed | Full paper: Fig. 5 text, Tables 1–2 (gains 4.4–7.9% and 4.4–9.0%), "No statistically significant difference on in-game transaction revenues"; phases 10% / 40% / 70% [S24] |
| 4 | Quantic Foundry: Competition r = −.30 / −.19; age explains more than twice gender's variance; Match 3 69% female; sample 18.5% female | Confirmed | Both Game Developer reposts read in full. Note: 18.5% comes from the 270,000-gamer genre sample, not the 239,000 Competition sample; the report body already says so [S8][S9] |
| 5 | Galak et al. experiment 3: 5.02 vs 3.53, F(1,81) = 7.40, p < .01 | Confirmed; experiment 4 corrected | Author manuscript: exact numbers; added the yoked-rate group (3.50) and n = 84. In experiment 4, constrained choice beat the fixed slow rate only directionally (p = .12), so "more than … participants given a fixed rate" was corrected [S29] |
| 6 | NBER w34173: streak messages raised platform use against generic reminders and control; improved math against control among ~1,500 endline takers | Confirmed, with caveats added | Abstract via OpenAlex (nber.org down); full IPR 2026 version [S63]: base usage 5.3%, +2.8 / +9.4 points, learning 0.13–0.17 SD called "suggestive", 2.3% endline take-up that differed by arm, messages were app notifications. The "even for learning outcomes" reading was corrected |
| 7 | `desktop`: `notification.show({body})` ≤ 300 chars and `app.dock.setBadge(text)` ≤ 24 chars behind a "notifications" permission; `null` for signed-out visitors; contradicts two companion files | Corrected | Platform docs [S67]: only `notification.show` needs "notifications"; `setBadge` needs no permission and resolves `true` only while running from the Dock tile. Added: no scheduler or background API, per-version Allow, `permissions.manage()`. The contradiction with `game-feel-and-ux.md` §14 and `analytics-feedback.md` was confirmed in those files |
| 8 | Tamir and Mitchell 2012: self questions chosen 66–69% at equal payoffs; 17% of potential earnings given up | Confirmed | PMC full text (Study 3): "69 and 66% of the time"; "an average loss of 17% of potential earnings". Study 4 also found sharing with a friend added value on its own [S38] |
| 9 | Ghibellini and Meier 2025: 67.00% resumption (21 publications; 66.79% without Ovsiankina 1928); recall ratio 0.99; 49.16%; incentive lowered resumption | Confirmed; two attributions corrected | Full PDF: all numbers verbatim. 0.99 and 49.16% exclude Zeigarnik's 1927 study. The incentive finding is one study (McGraw and Fiala 1982) that the review summarizes, not a meta-analytic result [S43] |
| 10 | Sala et al. 2019: far transfer zero after placebo and publication-bias controls (k up to 233); ACTIVE 20-year HR 0.75 (0.59–0.95) with boosters, 1.01 without (n = 2,021) | Confirmed, context added | Sala abstract verbatim (k = 99/119/233). ACTIVE full text: booster randomized only among completers of ≥ 8 sessions; HR 0.81 (0.66–1.0) against no booster; selection-bias caveat; the paper's own conflict-of-interest statement (replaces a [snippet]). Counter-evidence checked: Bediou et al. 2018 [S62] finds g = 0.34 for action games against other-game controls, which does not help puzzle games |
| 11 | Devanand 2022: crosswords beat Lumosity on ADAS-Cog (−1.44; 9.59 → 8.61 vs 9.53 → 9.93), unblinded, no no-training control | Numbers confirmed; blinding unverifiable | Abstract (OpenAlex): numbers, n = 51 / 56, CI −2.83 to −0.06. The abstract says "single-blinded" and the registry lists masking of participants and care providers, so "participants were unblinded" could not be confirmed (PMC full text behind reCAPTCHA). Registry shows crosswords were the "placebo comparator"; the COGIT-2 follow-up has a health-education control [S66]. "Lumosity" is confirmed only by a search summary in this pass |
| 12 | FTC v. Lumos Labs (Jan 2016): $50M suspended to $2M; bars school / work / athletics and age-related-decline claims without "competent and reliable scientific evidence" | Confirmed (M) | ftc.gov and the Wayback Machine were unreachable. Two independent law-firm summaries [S64][S65] agree on every element; one adds "human clinical data". Confidence stays M because the order text was not read |
| 13 | Larche et al.: 60 avid Candy Crush players; near-misses most frustrating and gave the strongest urge to continue | Confirmed | Abstract via OpenAlex, verbatim [S42] |
| 14 | Lally et al. 2010: 18–254 days to 95% automaticity; one missed day immaterial | Confirmed, scope added | Abstract: the range comes from 62 fitted participants (39 with good fit) out of 96 [S33] |
| 15 | Stawarz et al. 2015: reminders supported repetition but hindered habit development; 115 apps | Confirmed | Abstract verbatim [S34] |
| 16 | Smeddinck et al. 2016: adjustment type affects autonomy; most players prefer manual choices | Confirmed | Abstract verbatim (40 participants in study 1) [S26] |
| 17 | Constant and Levieux 2019: DDA leads to "high level of overconfidence" | Confirmed, balance added | Abstract: the authors also suggest the confidence boost may be part of DDA's *positive* effect, so the report now frames it as a trade-off [S25] |
| 18 | Abuhamdeh and Csikszentmihalyi via Lomas 2013: enjoyment peaked at ~20% win chance (262 rating points higher); Lomas 2013 had 10K and 70K players | Confirmed (relayed, M) | Lomas 2013 PDF, verbatim. Check: an Elo gap of 262 gives an expected score of 0.18, consistent with "approximately 20%" [S21] |
| 19 | Kahneman et al. 1993; De Schutter 2010 (n = 124; challenge most popular; social interaction best predictor) | Confirmed | Abstracts verbatim [S45][S57] |
| 20 | Companion code and §3.3 simulation table | Confirmed; 2 bugs fixed | `node player-psychology-retention.code.js` passes. An independent 200-seed sweep (different seeds) reproduced the table within noise (for example 1650 / Standard: error 28, solve rate 0.780 vs reported 31 / 0.783; 900 / Relaxed: 0.380 vs 0.371; 1200 / Relaxed: 0.757 vs 0.758). Fixed: `coverage()` ignored already-played puzzles, so it could not detect pool exhaustion (now `coverage(pool, playedIds)`), and the fit's prior was not saved with the state. New self-tests cover both |

**Not re-checked in this pass** (left at the author's confidence): Quantic Foundry segment quotes [S12] and the "Completion is always in the top 3" quote [S10], session-length benchmarks taken from the internal market file [S4], Pine et al. [S55], Squire et al. [S56], and the Wordle tweet analysis [S41] (already L).

**Access during verification.** Reachable by curl: TU Delft, CMU HCII, uni-trier.de, iw3c2 archives, gamedeveloper.com, NYU Stern, nature.com, OpenAlex, Northwestern IPR, ClinicalTrials.gov, Columbia, law-firm sites. Blocked or down: nber.org (outage page), PMC for the Devanand paper (reCAPTCHA), ftc.gov, web.archive.org, bmjopen.bmj.com, europepmc.org.
