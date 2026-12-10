# Measuring and improving puzzle games: metrics, private telemetry, difficulty rating, experiments and feedback in Claude artifacts

_Scope: which numbers to track for puzzle mini-games, and which public benchmarks exist for them; what the artifact platform lets a creator measure, for which audience; a private, aggregate-only telemetry design on the `db` capability (schema, rules, JS sketch); difficulty tuning from solve-time distributions and Elo/Glicko-style puzzle ratings (with a fresh analysis of the 6.2-million-puzzle Lichess dataset); A/B testing inside an artifact; qualitative feedback (rating prompts, the `comments` capability); and what must never be collected · Researched 2026-12-10 · Fact-checked 2026-12-10 (see Verification log)_

**Evidence labels.** [S#] points to the Sources list. Confidence: **H** means a primary or first-party source that I read, or a number I computed myself from a primary dataset. **M** means a reputable secondary source, or a first-party claim that I could not check further. **L** means one snippet or an indirect source. **[snippet]** means I saw the claim only in a search-result summary. **[I]** marks my own inference or recommendation; no source states it. **[assumption]** marks a planning number to calibrate in practice.

**Companion files.** Platform facts come from `research/platform/capabilities-and-rules.md` [S3] and `research/platform/types-and-explore.md` [S4]. I re-read the `db` and `comments` capability docs myself for this report [S1][S2]. Release-review cadence lives in `research/product/content-strategy-calendar.md` [S43]. Per-family difficulty graders live in `research/algorithms/*.md`. This file covers measurement and feedback only.

---

## TL;DR

1. **Public gallery players cannot send data.**
   - On Explore's "Everyone" page, viewers "can't ask Claude, use connected apps, download files, use live features, save changes, or comment" [S5] (H).
   - Signed-in outsiders hold `view` and never write to `db`. Signed-out visitors get `db = null` [S1] (H). Public play stays on the device [I].
2. **From the public, @puzzle sees three counters per artifact:** views, reuses and hearts on the profile [S6] (H). The MCP server "cannot … read view counts", so log them by hand [S4] (H). "You can't see who's visiting" [S6] (H).
3. **In-page telemetry works only in playtest twins, Team/Enterprise organizations (where Contributors write), and "Make your own" copies.** Copies start with no saved data [S5] (H) and belong to the copier [I]. Build analytics as a feature for the copy owner (for example a teacher's class stats), not as phone-home surveillance [I].
4. **`db` has no atomic counters.**
   - Writes are "last-writer-wins; there are no transactions", and the docs say "Do NOT build monotonic counters from read-modify-update". Limits: 25,000 documents, 256 KiB each [S1] (H).
   - The design folds events into counters on the device and merges them into a few shard documents under a short `acquire()` lease. A flush id stops a retried write from counting twice [I].
5. **Shared data is readable by default, and write times leak.**
   - The root default is `read: "view"`. On a profile-listed artifact "anyone signed in to Claude can see its shared data" [S1][S6] (H), and anyone who can read a document "can see when it was last written" [S1] (H).
   - Lock telemetry paths to `interact` or higher, flush on a later action, and suppress counts below 11 [S38] (H rule; applying it here is [I]).
6. **Track a per-puzzle funnel:** opened → first input → solved first try → solved → shared. Add restarts, reveals, hints (0/1/2+), abandons by progress quartile, a log2 solve-time histogram and a one-tap difficulty vote [I].
   - Studios define difficulty as average attempts per pass, or its inverse, the pass rate (Angry Birds, Lily's Garden, Candy Crush) [S13] (H). Rovio's study counted churn as 7 days without play [S12] (H).
7. **Public benchmarks cover mostly retention.** GameAnalytics, 11,600 mobile games in 2024: top-quartile D1 26.48–27.69%, median D7 3.42–3.94%, 75% of games at or below 3% on D28, median session 5–6 minutes; puzzle is among the best-retaining genres [S7] (H). I found no public completion, hint or share-rate benchmark for web puzzle games [I].
8. **Hints and help can hurt.**
   - All four hint systems tested on 50,000 students lowered performance compared with no hints [S11] (H). The gap is small: the no-hint baseline won 89.45% of levels, against 88.06–88.50% across the hint-content conditions [S11] (H; magnitude added in verification).
   - A help button in Refraction cut levels completed by 12% (Andersen et al., quoted in [S11]) (M). Tutorials raised play time by up to 29% only in a complex game [S10] (H).
   - Test hint UX; do not assume it helps [I].
9. **Easier often means longer play.** In a 10,478-session experiment in an online math game, easier targets raised success from 29% to 63%, with 34% more estimates and 18% longer play, on a linear curve rather than an inverted U [S9] (H). "Make the first level of the game as easy as possible" is a design implication the authors draw from their untested "Expertise Hypothesis", not a measured result [S9] (H for the wording; corrected in verification).
10. **Solve times are roughly log-normal.** Summarize with the median, geometric mean and log2 bins [S16] (H). Treat unfinished attempts as censored data and use survival methods [S14] (H). Mean, median and normalized times are highly correlated (all r > 0.93) [S15] (H).
11. **Lichess rates puzzles with Glicko-2, treating each attempt as a game between player and puzzle** [S17] (H).
    - Code safeguards [S18][S19] (H): first attempt only; theme-weighted updates; a 700-point cap per update; "dubious" players and anyone past 300 updates a day are ignored.
    - In the 2026-12-02 export (6,217,718 puzzles), median rating deviation (RD) is 205 under 10 plays and 119 at 10–29, and levels off near 76–84 from about 30–100 plays [S20] (H; recomputed in verification, identical). The floor near 76 is the Glicko-2 equilibrium when every attempt counts as its own rating period, not a data shortage (corrected in verification; section 4.3) [S46] (H for the code; my simulation). Plan on 30 or more first attempts before trusting a data-driven grade [I].
12. **Online Glicko updates in `db` would race** [S1]. Ship static ratings in `puzzles.json`, keep the player's skill on the device (Elo with U(n) = a/(1+bn) [S16]), and let the owner's Claude re-rate puzzles offline from aggregates [I].
13. **A/B tests are feasible only where data can be written, and only for big effects.**
    - n = 16σ²/Δ² per arm [S22] (H). A 10-point lift on 60% completion needs about 384 players per arm [I, arithmetic].
    - Fix n in advance: with ten peeks, each look needs a 1% threshold to keep the real false-positive rate at 5% [S24] (H).
    - Test the sample ratio. About 6% of Microsoft experiments had a sample ratio mismatch (SRM) [S23] (H).
14. **Ask for feedback once, after a solve, in one tap.**
    - Apple: ask "after people have demonstrated engagement", never during play, with "a week or two between requests"; the system prompt shows at most 3 times per app per 365 days [S29] (H). Google: no "Do you like the app?" gate [S30] (H).
    - Votes skew positive (median Lichess Popularity 90 of 100 [S20]; YouTube's five stars "dominate" [S31]) (H). Rank by the Wilson lower bound [S25] and read the bottom tail.
15. **Do not collect** names, emails, raw user ids in shared paths, free text, exact timestamps, device fingerprints, or anything from children's templates.
    - Pseudonymised data is still personal data [S34], and persistent identifiers are personal information under COPPA [S36] (H).
    - Reading local storage on the device is not "gaining of access" under ePrivacy Art. 5(3), but Art. 5(3) applies once the information "or any derivation of this information" is accessed [S35] (H). Storing information through browser protocols "such as browser cookie storage" is itself "storage" under Art. 5(3) (EDPB paras 35–36), and page-written local storage works the same way [I], so local-only stats are not automatically outside it; they need the strictly-necessary exemption or consent (corrected in verification) [S35] (H for the text; applying the exemption is [I]). Default to opt-in for anything that leaves the device [I].

---

## Findings

### 1. The measurement reality on this platform

#### 1.1 Who can send data, by audience

The `db` capability is "a persistent, realtime document store for this artifact, shared by its viewers". The page gets it with `await claude.use("db")`, which resolves `null` if the viewer is signed out [S1] (H). Who may write, quoted from the type docs [S1] (H):

> "Only the owner can write, plus anyone invited by email as an editor …, plus, on a plan with other members (such as Team or Enterprise), the members who can open the artifact, unless their sharing level is view-only (`view`). … Anyone else is an outside viewer: they never write, and read shared data only when signed in, through a public link or an email invitation."

The Explore help page confirms this for the gallery [S5] (H):
- "On Everyone, you can't ask Claude, use connected apps, download files, use live features, save changes, or comment."
- Signed-in viewers "can see saved information in most artifacts but can't change it".
- A copy made with "Make your own" "starts with no tasks and saves the ones you add".

| Audience | `db` write | `comments` | `sample` | What @puzzle can learn |
|---|---|---|---|---|
| Public gallery or profile visitor, signed in | ✗ (`view`) [S1] | ✗ ("can't … comment") [S5] | ✗ on Everyone [S5] | Only the platform counters: views, reuses, hearts [S6] |
| Public visitor, signed out | `db` is `null` [S1] | ✗ | ✗ [S5] | Same counters |
| Copy owner ("Make your own") | ✓ in their own copy's `db` [I] | ✓ owner [S2] | depends on plan [S5] | Nothing. The data belongs to the copier [I] |
| Organization member at Contributor or above | ✓ [S1] | ✓ full form under consent [S2] | ✓ with consent [S3] | Everything the page aggregates (in that org's artifact) |
| Outside tester invited as Editor | ✓ (`admin`) [S1] | ✗ full form for email invitees [S2] | ? | Aggregates. The tester can also publish versions, and on a profile-listed artifact "they can invite other Editors", so invite only trusted people [S1][S6] |

Consequences [I]:
1. Analytics for the public gallery is **outcome-only**. Log views, reuses and hearts by hand, because "This server cannot … read view counts" [S4] (H). Compute the reuse rate (reuses/views) and the heart rate (hearts/views) per artifact. Neither the definition of these counters (unique or total views; whether an auto-played preview counts) nor any benchmark is published [S4][S6] (H for "not stated").
2. Behavioural data has to come from **playtests**, run in an instrumented twin artifact inside an organization or with trusted Editors. "Make your own" copies generate data only for their owners.
3. "In the EU and UK, the public page and public profiles aren't available", and Explore is not in Claude Mobile [S44][S5][S4] (H; primary source added in verification). Signed-out visitors to a public profile do not see heart counts [S6] (H). Gallery traffic therefore skews toward non-EU desktop and web users. This matters for reading benchmarks, and for which privacy regime dominates [I].

#### 1.2 Platform facts that shape any telemetry design

All from the `db` docs [S1] (H) unless noted:
- **Capacity.** "An artifact's database holds at most 25,000 documents in total. Don't map an unbounded, growing stream (events, log lines, messages) to one document per item — aggregate many items into one document or prune old ones." A document body is a JSON object of at most 256 KiB, nested at most 32 levels deep.
- **Concurrency.**
  - "Writes are last-writer-wins; there are no transactions."
  - `update` "Do NOT build monotonic counters from read-modify-update — writes are last-writer-wins and a retried write can apply twice."
  - `acquire()` is a "cooperative short lease … set-if-not-busy". Its `ttlMs` is clamped to [1000, 600000], and it is "NOT a security boundary".
- **Write etiquette.**
  - "ONE WRITE AT A TIME per document, only when its data changed … write on a user action or a real state change, never from render code, a snapshot callback, or a timer that rewrites unchanged or clock-derived values."
  - Never save over data you have not confirmed: "a timeout, an error, or nothing found with `metadata.fromCache` true does not mean that nothing is stored."
- **Visibility.**
  - "By default everyone admitted reads shared documents". Rules raise this per path (`view` < `interact` < `admin` < `owner`). "A document this viewer cannot see behaves exactly like one that does not exist."
  - `data/users/<id>/` is "private even from the owner".
  - `self` "is a rule, not encryption": the owner or any Editor can later publish looser rules and read what was stored, "and nobody is told".
- **Timing leak.** "Anyone who can read a db document can see when it was last written, so on a page with few visitors an answer saved without a name can be matched to a person by timing, and nothing tells visitors this unless the page does."
- **Queries** scan without indexes ("keep queried collections modest — hundreds to low thousands of documents"). They take at most 10 filters, one `orderBy` and `limit` 1–1000.
- **Claude-side access.** The owner's Claude can read and write the store with the MCP tools `db_get`, `db_list`, `db_query`, `db_write` and `db_usage`. These work only after the published page declares `db`. `db_write` takes 1–50 operations, and every operation on an existing document needs `ifVersion` [S3][S45] (H).
  - Unlike the page API, "A call with several ops commits all or none", a stale `ifVersion` refuses the whole call, and an optional `idempotencyKey` makes a retry return the first result instead of writing again [S45] (H; added in verification). So the owner's Claude has compare-and-set; the page does not.
  - `asLevel` (`view`, `interact`, `admin`) runs a call as a lower role, which tests the declared rules [S45] (H).
- **Thumbnails.** A page that uses the database gets no automatic picture: "a screenshot is used, except for a page that uses the database or has very large or very many files, which gets no picture" [S47] (H). Only a page published from files can set one: a PNG or JPEG (about 1200×630, at most 1 MB) named in the first 8 KB of `index.html` with `<link rel="artifact-thumbnail" href="thumb.png">` [S47] (H; detail added in verification).

### 2. A metric catalogue for puzzle games

The table defines each metric so it can be computed from aggregate counters (section 5), without per-person logs. "Engaged start" means first input, not page load. Explore previews can auto-play ("Some artifacts may play before you select them") [S4] (H), so page opens overstate intent [I].

| Metric | Definition (per puzzle or per period) | Why it matters | Public benchmark? |
|---|---|---|---|
| Open | Puzzle rendered | Denominator for start rate | No |
| **Start rate** | engaged starts / opens | Is the first screen inviting? | None found |
| **Completion (pass) rate** | solves / engaged starts | Core difficulty signal. Pass rate = 1/attempts per player in Rovio's study [S12] | Construct only. Lomas: success 29–63% across conditions [S9] |
| **First-try solve rate** | solves with no restart, reveal or hint / engaged starts | Cleanest skill-versus-puzzle signal. Lichess rates only first attempts [S18] | No |
| **Attempts per solve** | (restarts + solves) / solves | "Average number of attempts" is the standard puzzle-game difficulty measure [S13] | No public numbers |
| **Time to solve** | Active seconds to solve, as a log2 histogram | Difficulty and pacing. Log-normal [S16] | Sudoku portals: mean 8 versus 23 min on expert versus general sites [S15] |
| **Hint usage** | Share of solves with 0, 1, or 2+ hints; hints per engaged start | Dependence on help. Help can cut engagement [S11] | 31% clicked help in Refraction (Andersen, quoted in [S11]) |
| **Reveal or give-up rate** | reveals / engaged starts | Frustration ceiling | No |
| **Retry rate** | restarts / engaged starts | Near-miss or confusion | No |
| **Abandon points** | engaged, not solved, session ended; by progress quartile | Where puzzles lose people. Unfinished attempts are censored [S14] | Rovio defines level churn as no play for 7 days after trying the level [S12] |
| **Daily return (D1/D7/D28)** | Share of installs active exactly 1, 7 or 28 days after their first day | Habit | GameAnalytics 2024 (below) [S7] |
| **Streak length** | Distribution of streak lengths when a streak breaks | Habit, and pressure | Duolingo (below) [S26][S27] |
| **Share rate** | Copy-result clicks / solves | Word of mouth | None. Wordle anecdote below [S28] |
| **Difficulty vote** | Too easy / just right / too hard, after a solve | Perceived difficulty differs from objective difficulty [S9] | No |
| **Like rate** | thumbs up / (up + down), ranked by Wilson lower bound [S25] | Quality ranking | Lichess Popularity median 90 [S20] |
| **Gallery outcome** | views, reuses, hearts (by hand) [S6] | Reach and remix | None |

#### 2.1 What the public benchmarks say, and their limits

**Retention and sessions (mobile apps, 2024 data, 11,600 games, 1.48 billion average MAU)** [S7] (H):
- **D1 retention**
  - Top 25% of games: 26.48–27.69%. Bottom 25%: 10–11.5%.
  - "In 2023, Day 1 retention rates across mobile games hovered around 28-29%". The report does not say which quantile this is.
  - Top-quartile iOS games reached 31–33%; top-quartile Android games 25–27%.
- **D7 retention.** Median 3.42–3.94%; top 25% 7–8%; bottom 25% "barely reached 1.5%".
- **D28 retention.** "75% of games failing to exceed a 3% D28 retention rate."
- **Time.** Median daily playtime about 22 minutes. Session length 5–6 minutes at the median and 8–9 minutes for the top 25%.
- **Genre.** "Board, Card, Puzzle, and Casino games show consistently strong retention rates across D1, D7, and D28". The genre charts are images, so I could not extract puzzle-only numbers.
- A secondary summary of GameAnalytics' Q1 2024 data (10,000+ projects, each in at least 3 regions) gives a median D1 of 22.91%, D7 of 4.2% and D28 of 0.85% across all markets [S8] (M; read in full in verification, previously snippet-only).

Caveat [I]: these are installed mobile apps with paid user acquisition. An artifact is opened from a link or a gallery card with no install, so its "D1" is not comparable. Use these numbers only as an order-of-magnitude sanity check for playtest cohorts.

**Streaks (Duolingo, first-party)**
- Learners who reach a 7-day streak are "2.4 times more likely to continue using Duolingo the next day". This is correlational [S26] (H).
- An A/B test let one lesson extend the streak, separate from the daily goal [S26] (H):
  - +3.3% day-14 retention (relative);
  - +1% daily active learners;
  - +10.5% share of daily learners on a streak, within 20 days; +19% for new learners.
  - The same post notes a cost: "fewer learners were actually reaching their daily goals without the motivation of the streak" [S26] (H; added in verification).
- A year later "just over half of our daily learners have a streak at least 7 days long, compared to about a third" [S26] (H).
- Allowing two equipped Streak Freezes raised daily active learners by 0.38% [S27] (H).
- A milestone animation raised the share of new learners still active 7 days later by 1.7% [S27] (H).
- Duolingo states that it taps "loss aversion" [S27] (H). Section 8 covers why that is a risk for us.

**Hints, help and tutorials (randomized, large-N, educational puzzle games)**
- **Hints.** In Refraction on BrainPOP, with about 50,000 students, "all four hint designs negatively impact performance compared to a baseline condition with no hints" [S11] (H).
  - The effect is small in absolute terms: the baseline won 89.45% of levels; players with concrete hints won 88.50% and with abstract hints 88.06% [S11] (H; added in verification).
  - Earned hints slightly raised persistence: a median of 192 s of active play, against 178 s for hints embedded in the level [S11] (H). Both earned-hint conditions played longer than the no-hint baseline, but the authors note that "the combined alpha for our three significant comparisons is 0.0516, slightly above the 0.05 threshold", so treat that comparison as marginal [S11] (H; downgraded in verification).
- **Help button.** Quoted from Andersen et al. in [S11] (M):
  - A help button cut levels completed by 12% and play time by 15%, although only 31% of players clicked it.
  - Big Fish found players avoided hints "because they saw hints as punishment", and fixed this by renaming "hint" to "advice".
- **Tutorials** [S10] (H), measured on 45,000+ players:
  - Tutorials raised play time by up to 29% and progress by up to 75% only in the complex game, Foldit. They had a negligible effect in two simpler games.
  - On-demand help had "even negative effects in Refraction".

**Difficulty and engagement** [S9] (H):
- **Target size.** Larger targets raised the success rate from 29% to 63%. They were "significantly more engaging, resulting in 34% more estimates and 18% more time spent".
- **Shape of the curve.** "Our results show a linear relationship between difficulty and engagement (the quadratic fit was not significant, p=0.8)."
- **Other factors.**
  - "The shortest time limits were the most disengaging of any design factor."
  - More unique items raised engagement.
  - "The most engaging design conditions produced the slowest rates of learning."
- **Design implications** (proposed from hypotheses the study did not test; corrected in verification).
  - Give "feedforward" about the coming challenge (the "Feedforward Hypothesis").
  - "Make the first level of the game as easy as possible, and introducing greater challenges only after some degree of expertise has been attained" (an implication of the "Expertise Hypothesis").

**Ratings skew positive**
- In the Lichess puzzle export, Popularity, a weighted 100×(up−down)/(up+down), has a median of 90, a 25th percentile of 83 and a 5th percentile of 59 [S20] (H, my computation).
- YouTube in 2009 found "the overwhelming majority of videos on YouTube have a stellar five-star rating". Ratings worked "as a seal of approval, not as an editorial indicator" [S31] (H).
- The information is in the low tail [I].

**Sharing.** Wordle's emoji share format began with players: "a group of friends in New Zealand had developed an emoji-style display". The player base then grew "from 90 players on November 1, 2021, to over 300,000 by January 2, 2022", per Wikipedia citing the NYT [S28] (M; not re-checked in verification: Wikipedia answered HTTP 429 and the NYT article HTTP 403). This is an anecdote, not a rate. "Wordle" is a New York Times product name: cite it as a case, never use it as a template name [I].

**What I could not find** [I]: no public completion-rate, hint-rate, share-rate or start-rate benchmark for web or daily puzzle games. NYT reviews player feedback weekly alongside solve-rate data [S43], but I found no published figures. @puzzle's own playtest history will be the baseline.

### 3. Solve-time distributions and data-driven difficulty

#### 3.1 Shape and robust summaries

- **Log-normal.** Problem-solving times are log-normally distributed, which is why Elo variants for timed problems work on log time (Jarušek and Pelánek 2012, cited in [S16]) (H).
  - Store time as a **log2-bucket histogram**, for example 12–13 bins from under 4 s up to 2 h or more.
  - Report the median and interquartile range, not the mean [I].
- **Robustness.** Pelánek's Sudoku data came from 3 portals [S15] (H):
  - fed-sudoku.eu: 1,089 puzzles, a mean of 131 solvers each;
  - sudoku.org.uk: 731 usable puzzles, a mean of 1,307 solvers each.

  Mean time, median time, median time of active solvers (those with more than 900 solved puzzles) and the mean of per-user-normalized times were "highly correlated (in all cases r > 0.93)". The median gave "slightly better results" on fed-sudoku.eu [S15] (H; re-read in verification).
- **Learning drift.** Solvers improve over time. Times correlated with days since start at r = −0.10 on one site and −0.30 on the other, so the authors discarded the first 600 days of the second dataset [S15] (H). Compare puzzles within the same period or cohort, not against all-time pools [I].
- **Difficulty from structure.** A computational model of the logic steps involved reached r = 0.88 against human times, and 0.95 when combined with Sudoku-specific metrics [S15] (H). This is why solver-based grading (the `algorithms/` files) is a good prior before any data exists [I].
- **Censoring.** Completion rate "does not describe the behaviour of the player within the area". Unfinished attempts are censored, so survival analysis is the right tool [S14] (H).
  - In practice: treat each abandon as "survived to time t without solving".
  - Estimate the solve-time curve with a Kaplan–Meier estimator over solves and abandons, not from solvers alone [I].
- **Industry operationalisations.**
  - Pass rate is 1/attempts per player, and 0 if never passed. Churn is "stopped playing for at least seven days after trying the level at least once". Source: 95,266 players over the first 168 levels of Angry Birds Dream Blast [S12] (H).
  - The "average number of attempts" to complete a level is "linked to player churn" [S13] (H).
- **AI playtesting** predicts both before launch.
  - An agent's best runs "can yield stronger correlations with human data than the agent's average performance" [S12] (H).
  - Models trained on cohort statistics plus simulated data estimate difficulty best [S13] (H).
  - For @puzzle, Claude-run solvers give the prior, and playtests calibrate it [I].

#### 3.2 Measuring "active" time in a frame

Count only active time [I]:
- Pause the timer on `visibilitychange` to hidden.
- Stop accruing after about 30 s without input.
- Resume on the next input.

Andersen et al. also handled idling ("players occasionally idle for long periods") [S10] (H). O'Rourke et al. counted active time "excluding menu navigation and idle periods with more than thirty seconds between actions" [S11] (H), which is the precedent for the 30 s rule. Whether the frame receives `visibilitychange` when the Claude panel hides is an open probe question [S3] (H).

### 4. Elo and Glicko puzzle ratings: what Lichess actually does

#### 4.1 The documented model

- **Data.** The Lichess database page lists "6,217,718 chess puzzles, rated, and tagged" (file updated 2026-12-02). The CSV fields are `PuzzleId, FEN, Moves, Rating, RatingDeviation, Popularity, NbPlays, Themes, GameUrl, OpeningTags, DailyDate` [S17] (H).
- **Method.** "To determine the rating, each attempt to solve is considered as a Glicko2 rated game between the player and the puzzle. Finally, player votes refine the tags and define popularity."
- **Popularity.** "100 * (upvotes - downvotes)/(upvotes + downvotes), although votes are weighted by various factors such as whether the puzzle was solved successfully or the solver's puzzle rating in comparison to the puzzle's" [S17] (H).
- **Licence.** "Database exports are released under the Creative Commons CC0 license" [S17] (H).

#### 4.2 The safeguards in the code (lila, `PuzzleFinisher.scala` and `Glicko.scala`)

Read from source on 2026-12-10 [S18][S19] (H):
1. **First attempt only.** A rating update runs only when the player has no previous round on that puzzle. Later attempts just record the win or loss. Casual and unrated rounds do not touch ratings.
2. **Hint-aware weighting.** The update is blended (`average`) between the old and new Glicko values with a weight that depends on how the player reached the puzzle. The weight follows the training "angle" (the theme the player chose to practise), not the puzzle's own tags (clarified in verification) [S18] (H):

   | Training angle | Win weight | Loss weight |
   |---|---|---|
   | Mixed feed | 1 | 1 |
   | "Obvious" theme (mates, `mateIn1`, en passant, castling, double check, `attackingF2F7`) | 0.1 | 0.4 |
   | Theme that hints at the solution | 0.2 | 0.7 |
   | Non-hinting theme | 0.7 | 0.8 |

   The source comment reads "themes that make the solution very obvious". **Lesson:** if the UI gave a hint or a revealing context, down-weight the evidence [I].
3. **Per-update cap.** A puzzle's rating may move at most `maxRatingDelta = 700` per game. The result is clamped to rating ≥ 400 and RD in [45, 500], and must pass a sanity check (rating 0–4000, RD 0–1000, volatility below 0.2).
   - In the export, 6,115 puzzles (0.1%) show a rating of exactly 399 and none lower, which fits the 400 floor plus integer truncation of a floating-point average [S20] (H for the count, my computation; the explanation is [I]).
4. **Untrusted players.** A "dubious" puzzle player, or a player flagged `clueless`, does not move the puzzle's rating. A per-user rate limit of 300 puzzle-rating updates per day applies; past it, the player's own rating still updates but the puzzle's does not [S18] (H).
   - "Dubious" means a puzzle rating above 2500–3000 without an established standard (chess game) rating above 1800–2100 to back it (`UserPerfs.dubiousPuzzle`) [S48] (H; added in verification).
   - `clueless` means the player's own RD is at least 230 (`cluelessDeviation`) [S46] (H; added in verification). A new player (RD 500) does not move puzzle ratings until their own RD falls below 230.
5. **Defaults.** Rating 1500, RD 500 (`maxDeviation`), volatility 0.09 (max 0.1). Rating periods are tuned so that "a typical player's RD goes from 60 -> 110 in 1 year". The Glicko-2 system constant is τ = 0.75 (`Tau.default`) [S46] (H; added in verification).
6. **Each attempt is its own rating period.** The puzzle calculator is `GlickoCalculator()` with default settings, and `computeGame` runs `updateRatings` with one elapsed rating period unless told to skip it. So before every attempt the puzzle's RD grows by its volatility: φ*² = φ² + σ² [S46] (H; added in verification). Section 4.3 shows that this sets the RD floor.

Glicko background [S21] (M): a rating is reported with a rating deviation. The 95% interval is about r ± 1.96·RD (lila's own `interval` helper uses ±2·RD [S19]). Glicko-2 adds a volatility σ and a system constant τ, "for instance between 0.3 and 1.2"; Lichess uses 0.75 [S46]. I could not reach Glickman's own PDF (glicko.net did not resolve from this session, again in verification).

#### 4.3 What the 6.2 million ratings show (my computation, 2026-12-10)

I streamed the official export once (`lichess_db_puzzle.csv.zst`, 6,217,718 rows) [S20] (H):

| Statistic | p1 | p5 | p25 | p50 | p75 | p95 | p99 |
|---|---|---|---|---|---|---|---|
| Rating | 458 | 642 | 1035 | 1411 | 1870 | 2436 | 2731 |
| RatingDeviation | 74 | 75 | 76 | 79 | 88 | 115 | 187 |
| NbPlays | 10 | 29 | 128 | 414 | 1378 | 8564 | 22426 |
| Popularity | 27 | 59 | 83 | 90 | 94 | 100 | 100 |

Mean rating 1467, SD 549. RD ranges 45–500 (RD p1 and p5 filled in during verification). 5.2% of puzzles have fewer than 30 plays; 20.6% have fewer than 100. Rating range 399–3313; median plays 414, maximum 312,673 [S20] (H, recomputed in verification).

**How RD shrinks with plays:**

| NbPlays | Puzzles | Median RD | p90 RD |
|---|---|---|---|
| 0–9 | 55,855 | 205 | 306 |
| 10–29 | 269,214 | 119 | 180 |
| 30–99 | 957,564 | 84 | 106 |
| 100–299 | 1,365,760 | 78 | 96 |
| 300–999 | 1,637,516 | 79 | 103 |
| 1,000–2,999 | 1,103,568 | 78 | 96 |
| 3,000–9,999 | 565,913 | 77 | 82 |
| 10,000+ | 262,328 | 76 | 80 |

Reading [I]:
- With fewer than 10 plays, a puzzle's 95% interval spans about ±400 rating points.
- By 30–99 plays it narrows to about ±165 points.
- Past about 100 plays RD stops improving, at around 76–80, rather than reaching the 45 floor. **(Corrected in verification.)** The cause is the per-attempt rating period in item 6 of section 4.2, not the blending:
  - Each attempt first inflates φ² by σ², then shrinks it by the information in one game. The two balance where x² + σ²x − σ²v = 0, with x = φ² and v the one-game variance on the Glicko-2 scale [I, algebra from S46].
  - Simulating lila's update in Node (`step` = inflate, one-game update, blend with weight w) gives a fixed point of RD ≈ 74 for σ = 0.09 and ≈ 78 for σ = 0.10 against players with RD 60–120, and 60–63 for σ = 0.06 [my computation, S46].
  - The blend weight w (0.2–1) changes only how fast RD falls (after 30 plays: 80 at w = 1, 159 at w = 0.2), not where it stops [my computation].
  - The observed plateau (76–80) matches σ ≈ 0.09–0.10, the default and maximum volatility [S19][S20]. An RD near 76 means a 95% interval of about ±150 points however many plays a puzzle has.
  - Lesson for @puzzle [I]: a rating system that adds uncertainty at every attempt never becomes "settled"; it tracks drift. If puzzles do not change, a static estimate (section 4.4) needs no such floor.
- **Rule of thumb for @puzzle:** grade a puzzle from data only after about 30 counted first attempts, and treat it as settled after about 100 [assumption].
- Small playtests (5–15 testers) cannot rate individual puzzles. They can rate packs and validate the solver-based prior [I].

#### 4.4 A design that fits `db` (no transactions)

Online per-attempt Glicko updates to a shared puzzle-rating document would mean concurrent read-modify-write. The docs warn against this [S1] (H). Split the problem instead [I]:

1. **Static puzzle difficulty in the files.** Each puzzle in `puzzles.json` carries `d`, a difficulty on the logit scale, seeded from the solver grade and re-estimated offline.
2. **Player skill on the device.** Use Pelánek's logistic Elo [S16] (H).
   - Expected success: P(correct) = 1/(1+e^−(θ−d)).
   - Update after each first attempt: θ := θ + U(n)·(y − P), with the uncertainty function U(n) = a/(1+b·n).
   - The values a = 1 and b = 0.05 were fitted by grid search for an adaptive geography practice system (Papoušek et al. 2014; Nižnan et al. 2015, as reported in [S16]); the same paper also uses a = 4, b = 0.5 elsewhere and notes that "many different choices of a, b provide very similar results". Earlier work used a constant K = 0.4. Treat both as starting points to tune [S16] (H for the values, re-read in verification; [assumption] for using them here).
3. **Time variant for no-fail puzzles** (everyone eventually solves) [S16] (H):
   - The expected log time is E(t|s,p) = d_p − θ_s.
   - The skill update is θ_s := θ_s + K(E − t), where t is the observed log time.
   - The manuscript prints the difficulty update with a typo ("d_p := θ_p + …"). The intended update is d_p := d_p + K(t − E).
4. **Adaptive selection.** Pick the next puzzle whose predicted success is near a target, for example 0.7–0.8 [assumption]. Lomas found that easier conditions kept novices playing longer [S9] (H). Let players choose "harder or easier", and show the difficulty in advance ("feedforward") [S9].
5. **Offline re-rating by the owner's Claude.**
   - For each puzzle, take the first-try counts (`c1` out of engaged starts `s`).
   - Shrink them toward the pack mean with a Beta prior: p̂ = (c1 + α)/(s + α + β) [I].
   - Convert to an Elo-like rating for a reference player rated 1500: R = 1500 + 400·log10((1−p̂)/p̂) [I, from the Elo expectation formula].
   - Adjust with the median log time.
   - Republish `puzzles.json` and keep the old value in a changelog.
   - Apply the Lichess lessons: count only first attempts, weight hinted solves at about 0.2–0.4, cap each re-rating step, and ignore batches that fail the sanity clamps [I, adapted from S18].

### 5. Telemetry schema and storage design

#### 5.1 Tiers (each lights up only when its capability resolves)

| Tier | Where | Who sees it | When |
|---|---|---|---|
| T0 local stats | `localStorage` key `pz.tm.v1` | Only the player, in a "Your stats" panel | Always (wrapped in try/catch; it "may be missing or throw" [S3]) |
| T1 personal cloud stats | `data/users/<id>/stats` | Only that player ("private even from the owner") [S1] | `db` and `user.id()` resolve, and the player is at `interact` or above |
| T2 aggregate contribution | `tm_agg/<YYYY-MM>.s<k>` shard documents | Writers of the artifact (read at `interact` or above) and the owner's Claude | The player opted in, the install is sampled, and a write is permitted |
| T3 roll-ups | `tm_roll/<YYYY-MM>` | The owner (written by the owner's Claude) | Monthly maintenance |

On ePrivacy Art. 5(3) and T0 [I]: the EDPB says that when a browser processes information inside the device ("cookies, local storage, WebSQL …"), its use "would not constitute a 'gaining of access' … as long as the information does not leave the device, but when this information or any derivation of this information is accessed, Article 5(3) ePD would apply" [S35] (H). **(Corrected in verification.)** Para. 44 covers only the access prong. Art. 5(3) also covers "the storing of information", which "is only allowed on the basis of consent or necessity for specific purposes set out in that Article" (para. 1). Storage done by "instructing software on the terminal equipment" counts as initiated by the other party and "includes making use of established protocols such as browser cookie storage" (para. 36) [S35] (H); `localStorage` written by the page's script works the same way [I]. So T0 is not outside Art. 5(3) merely because it stays local: it needs consent or the Article's necessity exemption for a service the player explicitly asked for. A "Your stats" panel the player opens is a plausible fit, but the guidelines explicitly do not analyse the exemptions (para. 40) [S35] (H for the text; the fit is [I], for legal review). T2 sends a derivation off the device, so make it **opt-in** [I].

#### 5.2 Declared rules

```js
// declare_capabilities for the INSTRUMENTED twin (the public gallery twin declares none)
capabilities: {
  user: {},
  db: { rules: [
    { path: "",                  read: "admin",    write: "admin" },    // lock everything by default
    { path: "tm_agg",            read: "interact", write: "interact" }, // aggregate shards: no ids inside
    { path: "tm_roll",           read: "admin",    write: "owner" },    // monthly roll-ups by owner's Claude
    { path: "cfg",               read: "view",     write: "owner" },    // experiment and sampling config
    { path: "data/users/{self}", read: "interact", write: "interact" }  // personal stats (T1)
  ] }
}
```

Why these levels, from [S1] (H):
- Writing implies reading ("a rule's write level is never below its read level"), so aggregate writers can read the shards. The shards therefore hold nothing personal.
- Raising root reads to `admin` hides everything else from `view`-level visitors. This matters because profile visitors would otherwise see "data the page doesn't show" [S6].
- Locking the root also locks each viewer's own subtree, which is why the `data/users/{self}` rule restores it.

#### 5.3 Document layout (one shard, abridged)

```json
{
  "v": 1, "m": "2026-12",
  "fx": ["k3j9...", "a0q2..."],
  "p": {
    "pk-0412": { "o": 41, "s": 37, "c": 29, "c1": 18, "h": [21, 6, 2], "r": 14, "rv": 3,
                 "a": 5, "aq": [1, 2, 1, 1],
                 "t": [0, 0, 1, 3, 7, 9, 6, 2, 1, 0, 0, 0, 0],
                 "v": [4, 11, 3], "u": 9, "d": 1, "sh": 6 },
    "pk-0412~B": { "o": 0 }
  },
  "g": { "sess": 52,
         "ret": { "2026-11-30": { "n": 12, "d1": 4, "d7": 1, "d28": 0 } },
         "stk": [5, 3, 2, 1, 0, 0],
         "x": { "hintLabel:A": 20, "hintLabel:B": 19 } }
}
```

Fields:
- `o` opens. `s` engaged starts. `c` solves. `c1` first-try solves, with no restart, reveal or hint.
- `h` solves by hints used: 0, 1, 2+. `r` restarts. `rv` reveals.
- `a` abandons. `aq` the progress quartile reached at abandon.
- `t` the active solve time in log2 bins: bin 0 is under 4 s, bin k covers [2^(k+1), 2^(k+2)) s, and bin 12 is 8,192 s or more.
- `v` difficulty votes: easy, right, hard. `u`/`d` thumbs up and down. `sh` copy-result clicks.
- `fx` a ring of the last 64 flush ids, which makes merges idempotent.
- `ret` retention counts per cohort, keyed by the Monday of the first-play week.
- `stk` the streak-break histogram, in buckets 1, 2, 3–6, 7–13, 14–29, 30+.
- `x` experiment exposures by arm.
- A key `pid~ARM` holds counters for an experiment arm.

**Size.** One puzzle entry is roughly 200 bytes of JSON [I, estimate]. A 256 KiB shard therefore fits a pack of several hundred puzzles. Four shards a month plus one roll-up is about 60 documents a year against the 25,000 cap [S1] [I, arithmetic].

**What is not in it** [I]:
- no user id, install id, name, email or free text;
- no timestamp finer than the month (and the cohort week);
- no device, UA, timezone or locale;
- no per-move logs.

#### 5.4 Write protocol

1. **Fold events locally.** Events become counters in `localStorage`, with no network call during play [I].
2. **Batch into an outbox.** When a flush starts, move the pending counters to an outbox entry with a random `fid`. Later events go to a fresh pending batch, so a retried flush resends exactly the same delta [I].
3. **Flush on a later user action.** Flush when the player presses Next or New game, at least 30 s after load. Flushing on a user action follows the docs' rule ("write on a user action") [S1]. Flushing later, not at the solve, weakens the timing link to the person [I].
4. **Merge under a lease:**
   - Each outbox batch picks one random shard `k` when it is created, and keeps it.
   - `acquire({holder: fid, ttlMs: 8000})` on that shard. If the shard is busy, retry the same shard on a later action.
   - `get()`, and abort if `metadata.fromCache` is true [S1].
   - If `fid` is not already in `fx`, add the clamped delta, then `set()`. If `fid` is already there, the batch was applied before, so drop it.
   - Move to the next shard only when the shard is full and this batch has not been applied.

   The lease coordinates only cooperating clients [S1]. Keeping a batch on one shard lets the `fx` ring catch the case where "a retried write can apply twice" [S1] [I]. The holder string is a one-time token, never a stable id [I].

   Two limits found in verification [I, from running the sketch]:
   - The ring only remembers the last N flush ids. If more than N other batches reach the same shard between a lost acknowledgement and the retry, the retry counts twice. The sketch now keeps 256 ids (about 3 KB) instead of 64.
   - The lease lasts 8 s. A `get` + `set` slower than that can overlap another writer and lose an update. Keep the work inside the lease short, and treat the probe in Implications item 10 as a gate.

   **Simpler alternative (added in verification) [I].** Skip the read-modify-write: each outbox batch writes its own document, `tm_in/<fid>`, with `set`. A retry rewrites the same document with the same body, so it cannot double-count, and no lease is needed. The owner's Claude then folds `tm_in` into `tm_roll` with one `db_write` per batch of up to 50 operations: a `set` of the roll-up plus `delete` of the folded inputs, each with `ifVersion`, which "commits all or none" [S45] (H for the tool semantics). This trades documents for simplicity: at playtest scale (hundreds of batches a month) it stays far below the 25,000-document cap and the "hundreds to low thousands" query guidance, but it needs at least weekly roll-ups [S1].
5. **Clamp every increment** (for example at most 500 per field per flush). Validate shapes on read. Contributors can write anything, and "shared data is untrusted" [S1] (H).
6. **Handle failures.**
   - On `invalid_argument` (below the write level), `quota_exceeded`, or the terminal `revoked` / `not_granted`, stop contributing for this install [S1][S3].
   - On `unavailable` or `resource_exhausted`, keep the outbox for the next visit [S1].
7. **Sampling.** Each install decides once whether it contributes: `sampled = random < rate`. The rate can be read from `cfg/tm`. Sampling saves writes and adds deniability [I]. At playtest scale, use rate = 1.
8. **Monthly roll-up by the owner's Claude:**
   - `db_query` the `tm_agg` shards where `m == month`;
   - sum them;
   - in **one** `db_write`, `set` `tm_roll/<m>` and `delete` each shard with its `ifVersion`. The call "commits all or none", and a shard that changed since the read refuses the whole call, so re-read and retry; pass an `idempotencyKey` so a retried call cannot apply twice [S45] (H; atomicity and idempotency added in verification);
   - send one `db_write` at a time and wait 2 s after a large one [S3][S45] (H).

   Check `db_usage` each month [S3].

#### 5.5 Small-cell suppression and display

- Show "<11" for any count from 1 to 10. Hide derived percentages whose cell is below 11.
- This follows the CMS rule. "No cell … containing a value of 1 to 10 can be reported directly", and this includes values "derived from other reported cells" [S38] (H).
- Apply it in the owner dashboard and in any player-facing "how others did" panel [I].
- Suppress complements too. CMS forbids any cell "that allows a value of 1 to 10 to be derived from other reported cells" [S38] (H). If a panel shows opens 40 and engaged starts 33, it reveals 7 non-starters even when that cell is hidden. Hide one more cell in the row (complementary suppression), or show a rate only when every count behind it, and every difference between those counts, is 11 or more [I; added in verification]. The sketch's `shown()` handles single cells only.
- On very small playtests, show only pack-level totals [I].

### 6. A/B testing inside an artifact

**Mechanics** [I]:
- Assign the arm on the device: arm = hash(installId + expId) mod k.
- The `installId` is a random token that never leaves `localStorage`.
- Log one exposure per install when the variant actually renders (`g.x[exp:arm]`).
- Key outcome counters by `pid~ARM`.
- The owner's Claude can start and stop an experiment by writing `cfg/exp`, which every viewer can read and only the owner can write, without republishing the page [S1] (rule semantics H; pattern I).

**Statistics:**
- **Sample size.** n = 16σ²/Δ² per arm gives 95% confidence and 80% power. Replace 16 with 21 for 90% power. "Even a rough estimate of standard deviation … can be helpful" [S22] (H). Worked examples [I, arithmetic]:

  | Baseline | Lift to detect | σ² ≈ p(1−p) | n per arm |
  |---|---|---|---|
  | Completion 60% | +10 points | 0.24 | ≈ 384 |
  | Completion 60% | +5 points | 0.24 | ≈ 1,536 |
  | Completion 60% | +20 points | 0.24 | ≈ 96 |
  | Geometric-mean solve time | ±20% | σ_log ≈ 0.8 [assumption] | ≈ 300 |

- **No peeking.**
  - Stopping as soon as a result is significant, checked after every observation up to 150, gives "26.1%" false positives at a nominal 5%.
  - With 10 peeks you need 1.0% reported significance to get a real 5%.
  - "Decide on a sample size in advance" [S24] (H).
- **Sample ratio mismatch.** An observed split different from the configured one "in most cases completely invalidates experiment results". A chi-square test detects it, and about 6% of Microsoft experiments showed one [S23] (H). The same paper cites about 10% of triggered analyses at LinkedIn [S23] (H; added in verification).
  - In an artifact, missing `localStorage`, opt-out rates that differ by arm, or a variant that crashes before logging exposure would each cause an SRM [I].
- **A/A first.** An A/A test checks the variance estimate and the pipeline. The null "should be rejected about 5% of the time" [S22] (H).

**Where it is realistic** [I]:
- **Public gallery: no outcome data**, so randomized tests are impossible there. A before/after comparison of platform counters is confounded by featuring, seasonality and novelty, so treat it as weak evidence only.
- **Playtests: n is small.** Use within-subject designs (each tester plays both arms in counterbalanced order). Test only big, cheap-to-reverse changes: the hint label ("hint" versus "advice" [S11]), a first-level difficulty step-down [S9], or tutorial versus no tutorial [S10].
- **A Team org that adopts a template** can reach hundreds of plays. That is where a pre-registered A/B test becomes feasible.
- **Copy owners** can run their own experiments. The template can expose them as a config knob.

### 7. Qualitative feedback

#### 7.1 The in-game rating prompt

Design rules, adapted from platform-store norms:
- **When.** After a solve ("when they complete a game level"). Never "on first launch or during onboarding". Never "while they're performing a task or playing a game" [S29] (H).
- **How often.** "Avoid pestering people … at least a week or two between requests." Apple's system prompt is capped at "three occurrences per app within a 365-day period" [S29] (H).
- **No gating.** Ask no questions "before or while presenting the rating button or card, including questions about their opinion (such as 'Do you like the app?')" [S30] (H). For @puzzle this rules out routing only happy players toward the Explore heart [I].
- **Format.** One tap: Too easy / Just right / Too hard. Then optional thumbs.
  - Feelings of challenge diverge from objective success: "perceived challenge is a greater predictor of enjoyment … than objective challenge" [S9] (H).
  - MeasuringU's Single Ease Question (7 points, asked right after a task) has a typical mean around 5.3–5.6 [S42] [snippet] (L). A 3-option item is enough here [I].
- **Ranking.** Use the Wilson lower bound on thumbs. This is "CORRECT SOLUTION: Score = Lower bound of Wilson score confidence interval for a Bernoulli parameter" [S25] (H). Votes skew positive [S20][S31], so alert on low outliers.

#### 7.2 The `comments` capability (organization and owner contexts only)

- `{comments: {composer_only: true}}` grants `openComposer({element}|{range})` and `anchorFor`, and "no consent asked". The full form `{comments: {}}` "adds write verbs acting as the viewer under consent; public-link visitors and email invitees get `null`" [S2] (H).
- It is "WRITE-ONLY: the shell renders every thread — never build the page's own list" [S2] (H).
- Limits:
  - text ≤ 4 KiB;
  - there is an artifact-wide thread limit: "do not write one thread per element" [S3] (H).
- On Everyone "you can't … comment". Comments are not copied by Make your own [S4][S5] (H).

Use [I]:
- Add a "Report a problem with this level" button on the level card that calls `openComposer({element: card})`.
- Playtesters pin feedback to a level, or to a cell through `customAnchors`. **(Corrected in verification.)** `"customAnchors": true` works with either form; only "invented anchor names (canvas, WebGL, video) need the full form", while `composer_only` accepts DOM-element anchors (`domAnchor`) [S2] (H). A DOM grid can stay on `composer_only` with no consent prompt; a canvas board needs the full form.
- The owner's Claude reads threads with the MCP tools `read_comments` / `read_all_comments`.
- A weekly triage matches NYT's "roughly every week" feedback review [S43].

#### 7.3 Public players

Artifact comments are unavailable on the public page [S5]. Offer [I]:
- a plain `<a href>` "Feedback" link to the creator's own channel (profile links: X, Threads, GitHub, website [S4]);
- a spoiler-free "Copy result" text that carries the puzzle id and a short tag, so @puzzle can measure sharing by searching public posts;
- nothing personal pre-filled in any link. Viewers "may see its full address" before a link opens [S5].

**Idea for orgs [I]:** a `sample` call can turn an optional free-text note into one category (bug / unclear rules / too hard / too easy / praise). Only the category counter is stored and the text is dropped. `sample` needs viewer consent, spends the viewer's usage, and is unavailable on Everyone [S3][S5]. Treat it as a playtest-only feature.

### 8. Privacy and ethics: what not to collect

**Legal anchors** (all H):
- **GDPR.**
  - Personal data covers anyone identifiable "by reference to an identifier such as a name, an identification number, location data, an online identifier" [S32].
  - Pseudonymised data that "could be attributed to a natural person by the use of additional information" is still personal data. Anonymous data is out of scope [S34].
  - Data must be "adequate, relevant and limited to what is necessary" (minimisation) [S33].
  - Applied here [I]: a `user.id()` stored as a document key is an "opaque token issued within one SCOPE". In an organization, the owner can resolve it to a profile [S3]. It is pseudonymous, hence personal.
- **ePrivacy.** Using locally stored data inside the device is not "gaining of access"; sending it or anything derived from it off the device is. Storing it locally is still "storage" under Art. 5(3), so local-only features rely on the strictly-necessary exemption or consent (corrected in verification) [S35].
- **COPPA.** Personal information includes "a persistent identifier that can be used to recognize a user over time and across different websites or online services" [S36].
- **ICO Children's Code, standard 13.**
  - "Do not use nudge techniques to lead or encourage children to provide unnecessary personal data or turn off privacy protections."
  - It encourages "pause and save" features and nudges "towards wellbeing enhancing behaviours (such as taking breaks)" [S37].
- **Practice models.**
  - Plausible keeps no persistent identifiers. Its daily hash uses a salt that is "rotated and deleted every 24 hours" [S40].
  - Mozilla's Lean Data principles are "Stay Lean, Build Security, Engage Your Users" [S41].
  - Randomized response (RAPPOR) gives each respondent deniability. The two-coin version, where both "Yes" and "No" can be denied and the truth is told 75% of the time, gives ε = ln 3 differential privacy for a one-time collection; "this privacy guarantee degrades if the survey is repeated" [S39] (H; corrected in verification). Repeated flushes from one install are repeated collection.

**Never collect** (into `db` or anywhere off the device) [I]:
1. Names, emails or avatars. The `user` docs: "STORE ONLY IDS … never a name, avatar, email or Profile object" [S3]. For telemetry, store not even ids.
2. A per-person event log (who solved what, when), including one under `{self}` paths readable by the owner. `self` "is a rule, not encryption" [S1].
3. Free-text answers or feedback, which can contain anything. Use comments (attributed, consented) or categorize the text locally.
4. Exact timestamps, time zone, locale, user agent, screen size or any fingerprinting input.
5. The player's guesses or moves in word games. Wrong guesses can reveal mood or worse [I].
6. Any telemetry from a children's or education template by default. Keep T0 only.
7. Anything that lets a "how others did" panel single out one person. Apply the n ≥ 11 suppression [S38].

**Disclose.** The platform notes "nothing tells visitors this unless the page does" [S1]. A one-line "What's shared" panel should list the counters and offer an off switch [I].

**Streak ethics** [I]:
- Duolingo openly uses loss aversion [S27]. Its own data shows that making the streak easier to keep, and adding freezes, helped retention [S26][S27].
- @puzzle streaks should be forgiving: grace days or freezes, no guilt copy, no countdown timers. Use generic names ("rest day", "streak shield"), not Duolingo's feature name "Streak Freeze" [I; trademark status not checked].
- Artifacts cannot send push notifications anyway [S3].
- Kids' templates should show progress ("puzzles solved"), not streak pressure [S37].

---

## Implications for @puzzle

1. **Adopt the tiers T0–T3 as a template standard.**
   - Every template ships T0 ("Your stats" on this device: solves, best times, streak, difficulty votes). It works with zero capabilities.
   - The same code runs in an instrumented twin with `db` and `user` declared.
2. **Publish two twins of each game.**
   - **Gallery twin:** no capabilities and a custom thumbnail. A `db` page gets no auto-screenshot [S3].
   - **Lab twin:** the same files plus the T1–T2 declaration, used for playtests in an organization or with trusted Editor testers.
   - The telemetry module no-ops when `claude.use("db")` is `null` [S1].
3. **Ship telemetry as a remix feature.** Expose `CONFIG.telemetry = {enabled, askConsent, sampleRate, showClassStats}`.
   - A copy owner such as a teacher or team lead can ask their Claude to "turn on class stats". Their Claude declares the capabilities and enables the owner dashboard (`isOwner()` → Stats tab with suppression).
   - This makes the analytics a benefit to the copier, not a data flow to @puzzle [I].
4. **Log gallery outcomes by hand each week.** Record views, reuses and hearts per artifact from the profile, then compute reuse/view and heart/view. Keep the log beside the G9 review in [S43]. The MCP server cannot read the counts [S4].
5. **Difficulty pipeline:**
   - Use the solver grade as the prior [S15][S12].
   - In playtests, estimate first-try rate and median log time per pack.
   - Re-rate individual puzzles only after 30 or more first attempts [S20 → assumption].
   - Republish `puzzles.json` with `d` values.
   - Use local Elo for adaptive "next puzzle" [S16].
   - Show difficulty in advance ("feedforward") [S9].
6. **Make the first puzzle of every template very easy.** Test hint UX rather than assuming it helps: label hints "nudge" or "advice", tier them, and track hint-free solves [S9][S10][S11].
7. **Feedback:**
   - a one-tap difficulty vote after a solve, at most once per puzzle;
   - thumbs, ranked by Wilson lower bound;
   - a "Report a problem" composer button in lab and org twins;
   - for the public, a feedback link to the creator's channel and a share text carrying the puzzle id [S2][S25][S29].
8. **A/B tests only where n allows.** Pre-register n with 16σ²/Δ², check SRM, never stop early. In small playtests, prefer within-subject comparisons and big changes [S22][S23][S24].
9. **Privacy defaults:**
   - T2 opt-in, with a visible "What's shared" note;
   - no ids, names, free text or fine timestamps in `db`;
   - counts suppressed below 11;
   - no telemetry in kids' templates;
   - forgiving streaks [S32]–[S38].
10. **Extend the persistence probe** (`probes/persistence`). Test:
    - the lease-plus-`fx` merge under 2–4 concurrent tabs;
    - `user.can("data.write")` for each audience, and whether it ignores path rules such as `tm_agg` (the docs say it reports the root rule [S1]);
    - write-rate ceilings;
    - whether `visibilitychange` fires in the frame.

    These are the empirical gaps that this design rests on [S3].

### Compact JS sketch (written from the docs; re-run in verification on 2026-12-10 in Node 22 against an in-memory mock of the documented db and user APIs: 6 concurrent Contributors × 5 rounds with injected lost acknowledgements gave exact totals in 11 of 11 runs of the final code; four bugs fixed, see the verification log; not yet run on the platform)

```js
// pz-telemetry v1: local-first, aggregate-only, opt-in. Works with zero capabilities (T0).
const TM = (() => {
  const KEY = "pz.tm.v1", SHARDS = 4, CLAMP = 500, RING = 256, BINS = 13;   // RING was 64 (changed in verification)
  const rnd = () => crypto.getRandomValues(new Uint32Array(1))[0] / 2 ** 32;
  const tok = () => Array.from(crypto.getRandomValues(new Uint8Array(10)), b => (b % 36).toString(36)).join("");
  const day = (d = new Date()) => d.toLocaleDateString("en-CA");         // local YYYY-MM-DD
  const month = () => day().slice(0, 7);
  const load = () => { try { return JSON.parse(localStorage.getItem(KEY)); } catch { return null; } };
  let S = load() || { v: 1, optIn: null, sampled: null, install: tok(), first: day(), days: [],
                      streak: { cur: 0, best: 0, last: null }, sent: {}, pend: {}, out: [], open: null };
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch {} };

  const P0 = () => ({ o:0, s:0, c:0, c1:0, h:[0,0,0], r:0, rv:0, a:0, aq:[0,0,0,0],
                      t:Array(BINS).fill(0), v:[0,0,0], u:0, d:0, sh:0 });
  const M = () => (S.pend[month()] ??= { p: {}, g: { sess:0, ret:{}, stk:[0,0,0,0,0,0], x:{} } });
  const G = () => M().g;
  const P = (pid, arm) => (M().p[arm ? pid + "~" + arm : pid] ??= P0());
  const tbin = sec => Math.min(BINS - 1, Math.max(0, Math.floor(Math.log2(Math.max(1, sec))) - 1));
  const stkBin = n => n >= 30 ? 5 : n >= 14 ? 4 : n >= 7 ? 3 : n >= 3 ? 2 : n === 2 ? 1 : 0;

  function markDay() {                                  // local streak + retention bits (no ids leave)
    const t = day(); if (S.days.includes(t)) return;
    const y = day(new Date(Date.now() - 864e5));
    if (S.streak.last === y) S.streak.cur++; else { if (S.streak.cur > 0) G().stk[stkBin(S.streak.cur)]++; S.streak.cur = 1; }
    S.streak.last = t; S.streak.best = Math.max(S.streak.best, S.streak.cur);
    S.days = [...S.days, t].slice(-40); G().sess++;
    const f = new Date(S.first + "T12:00"), wk = new Date(f - ((f.getDay() + 6) % 7) * 864e5); // noon: DST-safe (fixed in verification)
    const R = (G().ret[day(wk)] ??= { n:0, d1:0, d7:0, d28:0 });
    const dn = Math.round((new Date(t + "T12:00") - f) / 864e5);
    if (dn === 0 && !S.sent.n) { R.n++; S.sent.n = 1; }          // count cohort only if seen on day 0
    for (const k of [1, 7, 28]) if (dn === k && S.sent.n && !S.sent["d" + k]) { R["d" + k]++; S.sent["d" + k] = 1; }
  }

  const ev = {                                           // call these from the game
    open(pid, arm) { ev._abandon(); P(pid, arm).o++; S.open = { pid, arm, eng: false, h: 0, r: 0, q: 0 }; save(); },
    input()        { const o = S.open; if (o && !o.eng) { o.eng = true; P(o.pid, o.arm).s++; save(); } },
    progress(q)    { if (S.open) S.open.q = Math.max(S.open.q, Math.min(3, q | 0)); },   // 0..3 quartile
    hint()         { if (S.open) S.open.h++; },
    restart()      { const o = S.open; if (o) { o.r++; P(o.pid, o.arm).r++; save(); } },
    reveal()       { const o = S.open; if (o) { P(o.pid, o.arm).rv++; S.open = null; save(); } },
    solved(activeSec) { const o = S.open; if (!o) return; const b = P(o.pid, o.arm);
      b.c++; if (!o.r && !o.h) b.c1++; b.h[Math.min(2, o.h)]++; b.t[tbin(activeSec)]++; S.open = null; save(); },
    vote(pid, k)   { P(pid).v[k]++; save(); },          // 0 easy, 1 right, 2 hard; UI allows once per puzzle
    thumb(pid, up) { P(pid)[up ? "u" : "d"]++; save(); },
    shared(pid)    { P(pid).sh++; save(); },
    _abandon()     { const o = S.open; if (o && o.eng) { const b = P(o.pid, o.arm); b.a++; b.aq[o.q]++; } S.open = null; }
  };

  function arm(expId, arms) {                            // deterministic per install; install id stays local
    let h = 2166136261; for (const ch of S.install + "|" + expId) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619); }
    const a = arms[(h >>> 0) % arms.length];
    if (!S.sent["x:" + expId]) { G().x[expId + ":" + a] = (G().x[expId + ":" + a] || 0) + 1; S.sent["x:" + expId] = 1; save(); }
    return a;
  }

  // clean(x, cap): keep only non-negative integers (strings, NaN and negatives become 0), capped per field.
  const clean = (x, cap = CLAMP) => Array.isArray(x) ? x.map(v => clean(v, cap)) : x && typeof x === "object"
    ? Object.fromEntries(Object.entries(x).map(([k, v]) => [k, clean(v, cap)])) : Math.min(cap, Math.max(0, Math.floor(Number(x)) || 0));
  function add(a, b) { for (const [k, v] of Object.entries(b)) {
    if (typeof v === "number") a[k] = (typeof a[k] === "number" ? a[k] : 0) + v;
    else if (Array.isArray(v)) { a[k] = Array.isArray(a[k]) ? a[k] : []; v.forEach((n, i) => a[k][i] = (a[k][i] | 0) + (n | 0)); }
    else if (v && typeof v === "object") add((a[k] && typeof a[k] === "object") ? a[k] : (a[k] = {}), v); } return a; }

  let db = null, bootAt = Date.now(), busy = false;
  async function flush() {                               // call from a user action (Next / New game)
    if (busy || !db || S.optIn !== true || !S.sampled || Date.now() - bootAt < 30e3) return;
    busy = true;
    // Each batch gets its shard (k) once, so a retry hits the same shard and its fx ring catches a double apply.
    for (const m of Object.keys(S.pend)) { S.out.push({ m, fid: tok(), k: Math.floor(rnd() * SHARDS), d: clean(S.pend[m]) }); delete S.pend[m]; }
    save();
    try {
      for (const item of [...S.out]) {
        const ref = db.doc(`tm_agg/${item.m}.s${item.k}`);
        const lease = await ref.acquire({ holder: item.fid, ttlMs: 8000 });
        if (!lease.acquired) continue;                   // busy: same shard again on a later action
        const snap = await ref.get();
        if (snap.metadata.fromCache) continue;           // never overwrite from a stale copy
        // Shared data is untrusted: rebuild a clean copy (fixed in verification; a non-object "p" used to throw on every flush).
        const x = snap.exists ? snap.data() : {}, obj = o => o && typeof o === "object" && !Array.isArray(o);
        const body = { v: 1, m: item.m, p: obj(x.p) ? clean(x.p, 1e9) : {}, g: obj(x.g) ? clean(x.g, 1e9) : {},
                       fx: Array.isArray(x.fx) ? x.fx.filter(f => typeof f === "string") : [] };
        if (!body.fx.includes(item.fid)) {               // not applied yet
          add(body.p, item.d.p); add(body.g, item.d.g); body.fx = [...body.fx, item.fid].slice(-RING);
          if (JSON.stringify(body).length > 200_000) { item.k = (item.k + 1) % SHARDS; save(); continue; } // full: next shard
          await ref.set(body);
        }
        S.out = S.out.filter(x => x !== item); save();
      }
    } catch (e) {
      if (["invalid_argument", "quota_exceeded", "revoked", "not_granted"].includes(e?.code)) { S.sampled = false; save(); }
      // unavailable / resource_exhausted: keep the outbox for a later visit
    } finally { busy = false; }
  }

  async function boot({ sampleRate = 1 } = {}) {
    if (S.sampled === null) S.sampled = rnd() < sampleRate;
    ev._abandon(); markDay(); save();                    // T0 works now, with no capability
    const use = n => window.claude?.use ? window.claude.use(n).catch(() => null) : Promise.resolve(null);
    const [d, user] = await Promise.all([use("db"), use("user")]);
    // Fixed in verification: can("data.write") reports the ROOT rule, which these rules lock to admin while tm_agg
    // allows interact, so gating on it switched off every Contributor. Try instead; a refused write
    // (invalid_argument) sets sampled = false for this install, so a view-level visitor costs one rejected call.
    db = d;
    return { canTry: !!db, isOwner: (await user?.isOwner?.()) ?? false };
  }

  async function report(m) {                             // owner dashboard; data is untrusted, render with textContent
    const q = await db.collection("tm_agg").where("m", "==", m).get();
    const sum = { p: {}, g: {} }; q.docs.forEach(s => { const x = s.data(); add(sum.p, clean(x.p || {}, 1e6)); add(sum.g, clean(x.g || {}, 1e6)); });
    return sum;
  }
  const shown = n => (n > 0 && n < 11 ? "<11" : String(n)); // CMS-style small-cell suppression

  return { boot, ev, arm, flush, report, shown, setOptIn(v) { S.optIn = !!v; save(); }, local: () => S };
})();
```

Notes on the sketch [I]:
- `clean()` caps each field at 500 per flush on the write side. On the read side it only sanitizes types, with a loose cap of 1e6 per shard field, so that one tampered shard cannot dominate. Shard data is untrusted [S1].
- `optIn` stays `null` until the player answers a one-time, after-solve prompt with equal-weight Yes/No buttons. Unequal buttons would be a nudge [S37].
- Owner-side derived metrics (start rate, completion, first-try rate, median time, D1/D7/D28 and the rest) are computed by the owner's Claude from `tm_roll`, using the formulas in section 2.
- No telemetry call is ever placed in render code or snapshot callbacks [S1].
- Fixed in verification [I, from the Node run]:
  - `boot()` used to switch telemetry off whenever `user.can("data.write")` was `false`. That call reports the **root** rule ("may write shared documents under the root rule" [S1]), and section 5.2 locks the root to `admin`, so every Contributor was switched off and only Editors and the owner could contribute. The page now tries, and the first `invalid_argument` ends contribution for that install.
  - A shard whose `p` or `g` was not an object (tampered or corrupt) made every flush throw a `TypeError` that the `catch` swallowed, so that install's outbox never drained. The merge now rebuilds a clean body from the snapshot.
  - The idempotency ring grew from 64 to 256 flush ids (section 5.4).
  - `markDay()` built the cohort's Monday by subtracting whole days from local midnight. Where a clock change falls mid-week, that landed on the Sunday before: run with `TZ=Asia/Jerusalem`, first plays on 2026-03-28 and 2026-03-29 were filed under 2026-03-22 (0 errors for New York, Berlin, Santiago and Sydney). Anchoring both dates at noon fixes it (0 errors in all five zones).
- Not fixed, by design: the lease is cooperative and lasts 8 s (section 5.4).

---

## Open questions

1. **Explore counters.** How are views counted: unique or total? Do auto-played previews and repeat opens count? Is there any creator analytics beyond view, reuse and heart counts (for example the Team "Explore usage" CSV, which "Excludes the owner and the public" [S4])? The definitions are not published.
2. **Lease merge under load.** Does `acquire` + `get` + `set` keep counts exact with 2–8 concurrent writers? What are the per-viewer write-rate and concurrent-write ceilings behind `resource_exhausted` [S1]? These need a probe.
3. **`user.can("data.write")` per audience.** Is it `false`, or `null`, for signed-in public visitors and for Commenters? The answer decides whether the page attempts a refused write [S3].
4. **Do "Make your own" copies keep capability declarations?** Is the copier `isOwner()`? This decides whether "turn on class stats" needs a declaration step [S4].
5. **`localStorage` in the Explore preview and mobile apps.** Does it persist? T0 depends on it [S3].
6. **Legal.**
   - Are month-level aggregates with a last-written time "anonymous" in a small Team org, where the owner can see who opened the artifact and when [S1]?
   - Does opt-in satisfy the ePrivacy Art. 5(3) consent requirement for T2 in EU organizations?
   - Needs a privacy professional's review. Not researched here.
7. **Benchmarks.** No public completion, hint, start or share-rate baselines for web puzzle games were found. The GameAnalytics genre values exist only as chart images [S7]. The verification pass could not check whether GameAnalytics has since published a 2026 edition with 2025 data (its web-search budget was exhausted); look before quoting S7 as "latest".
8. **Unreached sources.** Glickman's Glicko-2 paper (glicko.net did not resolve) and the MeasuringU SEQ page (HTTP 403) could not be read first-hand from this session. The WebFetch tool could not resolve several hosts; plain `curl` through the session proxy reached most of them.
9. **RD plateau (resolved in verification).** The plateau near 76–80 follows from scalachess treating each puzzle attempt as one Glicko-2 rating period (RD inflated by σ before every update), with σ near its 0.09 default; the blend weight sets only the speed (section 4.3) [S46]. Per-puzzle volatilities are not in the export, so the σ ≈ 0.09–0.10 match is inferred, not observed.

---

## Sources

"read: full" means the full text was retrieved and the cited passages were read in context. "partial" means only the cited sections were read. "snippet" means search-result text only.

- [S1] Claude artifacts MCP, `describe_capabilities("db", types: true)`, runtime contract 0.2.109 (2026-12-10) — (MCP tool output, no URL) — db access rules, levels, `{self}`, quotas (25,000 docs, 256 KiB), last-writer-wins, no monotonic counters, `acquire` lease, `fromCache`, timing-linkability warning, outside viewers never write, `null` when signed out — read: full
- [S2] Claude artifacts MCP, `describe_capabilities("comments")` (2026-12-10) — (MCP tool output) — composer_only vs full form, consent, `null` for public-link visitors and email invitees, write-only — read: full
- [S3] @puzzle internal, `research/platform/capabilities-and-rules.md` (2026-12-10) — /home/user/puzzle/research/platform/capabilities-and-rules.md — audience matrix, `user` id rules, comments limits, `sample` consent and limits, `db_write` tool limits, storage caveats, open probe questions — read: full (relevant sections)
- [S4] @puzzle internal, `research/platform/types-and-explore.md` (2026-12-10) — /home/user/puzzle/research/platform/types-and-explore.md — Explore metrics (views, reuses, hearts), MCP cannot read view counts, EU/UK unavailability, auto-play previews, comments not copied, profile links — read: full (relevant sections)
- [S5] Claude Help Center, "Use Explore to find and make your own artifacts" — https://support.claude.com/en/articles/18944521-use-explore-to-find-and-make-your-own-artifacts — what does not work on Everyone; signed-in viewers can see but not change data; copies start empty; external link address shown — read: full
- [S6] Claude Help Center, "Create a Claude profile and choose a username" — https://support.claude.com/en/articles/18519800-create-a-claude-profile-and-choose-a-username — view, reuse and heart counts on profiles; signed-in visitors can see shared data the page doesn't show; "you can't see who's visiting" — read: full
- [S7] GameAnalytics, "2025 Mobile Gaming Benchmarks" (2024 data; PDF mirror) — https://investgame.net/wp-content/uploads/2025/02/2025-GameAnalytics-Mobile-Gaming-Benchmarks.pdf — D1/D7/D28 quartiles, playtime, session length, 11,600 games, puzzle among the best-retaining genres — read: full (genre charts are images)
- [S8] GameDev Reports (Dmitriy Byshonkov, 2024-05-27), "GameAnalytics: Benchmarks in Mobile Games for Q1'24" — https://gamedevreports.substack.com/p/gameanalytics-benchmarks-in-mobile — median D1 22.91%, D7 4.2%, D28 0.85%; 10,000+ projects, 2.7 billion MAU — read: full (in verification; previously snippet)
- [S9] Lomas, Patel, Forlizzi, Koedinger, "Optimizing Challenge in an Educational Game Using Large-Scale Design Experiments", CHI 2013 (DOI 10.1145/2470654.2470668) — https://www.stat.cmu.edu/~brian/463-663/project-part-one/Optimizing%20Challenge.pdf — easier → more engagement (29% vs 63% success; +34% trials, +18% time; linear), time limits, novelty, feedforward and expertise hypotheses — read: full
- [S10] Andersen et al., "The Impact of Tutorials on Games of Varying Complexity", CHI 2012 — https://grail.cs.washington.edu/projects/game-abtesting/chi2012/chi2012.pdf — 45,000+ players; tutorials +29% play time only in a complex game; on-demand help negative in Refraction; idle handling — read: full (abstract, introduction, method)
- [S11] O'Rourke, Ballweber, Popović, "Hint Systems May Negatively Impact Performance in Educational Games", L@S 2014 — https://grail.cs.washington.edu/wp-content/uploads/2015/08/orourke2014hsm.pdf — 50,000 students; all four hint designs worse than none; earned hints 192 vs 178 s; quotes Andersen (help button −12% levels, −15% time, 31% clicked) and Big Fish "advice" — read: full
- [S12] Roohi et al., "Predicting Game Difficulty and Engagement Using AI Players", CHI PLAY 2021 — https://arxiv.org/abs/2107.12061 — pass rate = 1/attempts; churn = 7 days; 95,266 players, 168 levels; best-run features — read: partial (sections 1–4)
- [S13] Kristensen, Burelli, "Difficulty Modelling in Mobile Puzzle Games: An Empirical Study on Different Methods to Combine Player Analytics and Simulated Data" (2024) — https://arxiv.org/abs/2401.17436 — average attempts and pass rate as standard (Angry Birds, Lily's Garden, Candy Crush); cohort + simulated data best — read: partial (abstract, introduction, related work)
- [S14] Kristensen, Valdivia, Burelli, "Statistical Modelling of Level Difficulty in Puzzle Games" (2021) — https://arxiv.org/abs/2107.03305 — completion rate's limits; censored data; survival analysis — read: partial
- [S15] Pelánek, "Difficulty Rating of Sudoku Puzzles: An Overview and Evaluation" (2014) — https://arxiv.org/abs/1403.7373 — portal datasets; mean/median/normalized time r > 0.93; drift r = −0.10/−0.30; r = 0.88/0.95 metrics — read: partial (sections 1–3)
- [S16] Pelánek, "Applications of the Elo Rating System in Adaptive Educational Systems", Computers & Education 2016 (accepted manuscript) — https://www.fi.muni.cz/~xpelanek/publications/CAE-elo.pdf — logistic Elo; uncertainty function a/(1+bn), a = 1, b = 0.05; K = 0.4; log-time Elo; log-normal times — read: partial (sections 1–2)
- [S17] lichess.org open database, Puzzles section — https://database.lichess.org/ — 6,217,718 puzzles; CSV fields; Glicko-2 rating method; Popularity formula; CC0 licence — read: full
- [S18] lichess-org/lila, `modules/puzzle/src/main/PuzzleFinisher.scala` (master, 2026-12-10) — https://github.com/lichess-org/lila/blob/master/modules/puzzle/src/main/PuzzleFinisher.scala — first-attempt-only rating, theme weights, dubious and clueless exclusion, 300/day rate limit — read: full
- [S19] lichess-org/lila, `modules/rating/src/main/Glicko.scala` (master, 2026-12-10) — https://github.com/lichess-org/lila/blob/master/modules/rating/src/main/Glicko.scala — defaults 1500/500/0.09, min RD 45, maxRatingDelta 700, sanity bounds, RD 60→110 per year — read: full
- [S20] Own computation over `lichess_db_puzzle.csv.zst` (export updated 2026-12-02), streamed in Python on 2026-12-10 — source file from https://database.lichess.org/ (CC0) — rating, RD, NbPlays and Popularity quantiles; RD by play bucket — read: full (all 6,217,718 rows; independently recomputed in verification with numpy, every figure identical; adds 6,115 puzzles at rating 399)
- [S21] Wikipedia, "Glicko rating system" — https://en.wikipedia.org/wiki/Glicko_rating_system — RD and 95% interval, volatility, τ 0.3–1.2 — read: partial
- [S22] Kohavi, Longbotham, Sommerfield, Henne, "Controlled experiments on the web: survey and practical guide", Data Mining and Knowledge Discovery (2009) — https://ai.stanford.edu/~ronnyk/2009controlledExperimentsOnTheWebSurvey.pdf — n = 16σ²/Δ² (21 for 90% power); A/A tests; OEC — read: partial (sections 2–3)
- [S23] Fabijan et al., "Diagnosing Sample Ratio Mismatch in Online Controlled Experiments", KDD 2019 — https://exp-platform.com/Documents/2019_KDDFabijanGupchupFuptaOmhoverVermeerDmitriev.pdf — SRM definition, chi-square detection, about 6% of Microsoft experiments — read: partial
- [S24] Evan Miller, "How Not To Run an A/B Test" (2010) — https://www.evanmiller.org/how-not-to-run-an-ab-test.html — peeking inflates false positives (26.1%; 10 peeks → 1.0%); fix n in advance — read: full
- [S25] Evan Miller, "How Not To Sort By Average Rating" — https://www.evanmiller.org/how-not-to-sort-by-average-rating.html — Wilson score lower bound for up/down ratings — read: full
- [S26] Duolingo Blog (Anton Yu), "Improving the streak: Forming habits one lesson at a time" (2020-11-19) — https://blog.duolingo.com/improving-the-streak/ — 2.4× next-day; A/B +3.3% D14, +1% DAU, +10.5%/+19% on-streak; half of daily learners at 7+ — read: full
- [S27] Duolingo Blog (Osman Mansur), "The habit-building research behind your Duolingo streak" (2022-01-31) — https://blog.duolingo.com/how-duolingo-streak-builds-habit/ — +1.7% D7 from animation; two freezes +0.38% DAU; loss aversion; 3.6× course completion — read: full
- [S28] Wikipedia, "Wordle" (oldid 1390209056), citing D. Victor, NYT, 2022-01-03 — https://en.wikipedia.org/wiki/Wordle — player-invented emoji share; 90 → 300,000+ players — read: partial (secondary; not re-checkable in verification: HTTP 429 from Wikipedia, HTTP 403 from the NYT)
- [S29] Apple Human Interface Guidelines, "Ratings and reviews" — https://developer.apple.com/design/human-interface-guidelines/ratings-and-reviews — ask after engagement; not during play; a week or two between asks; 3 prompts per 365 days — read: full
- [S30] Android Developers, "Google Play In-App Reviews API" — https://developer.android.com/guide/playcore/in-app-review — when to ask; time-bound quota; no opinion questions before the prompt — read: full
- [S31] YouTube Official Blog (Shiva Rajaraman), "Five Stars Dominate Ratings" (2009-09-22) — https://blog.youtube/news-and-events/five-stars-dominate-ratings/ — positive skew; ratings as a "seal of approval" — read: full
- [S32] GDPR Article 4 (text via gdpr-info.eu) — https://gdpr-info.eu/art-4-gdpr/ — "online identifier" in the personal data definition — read: full
- [S33] GDPR Article 5 (text via gdpr-info.eu) — https://gdpr-info.eu/art-5-gdpr/ — data minimisation — read: full
- [S34] GDPR Recital 26 (text via gdpr-info.eu) — https://gdpr-info.eu/recitals/no-26/ — pseudonymised = personal; anonymous out of scope — read: full
- [S35] EDPB, Guidelines 2/2023 on Technical Scope of Art. 5(3) of ePrivacy Directive, v2.0 (adopted 2024-10-07) — https://www.edpb.europa.eu/system/files/2024-10/edpb_guidelines_202302_technical_scope_art_53_eprivacydirective_v2_en_0.pdf — para. 44: local storage use is not "gaining access" while it stays on the device; a derivation that leaves it is; paras 1, 35–36: storing via browser storage is "storage"; para. 40: exemptions not analysed — read: partial (paras 1–44 in verification)
- [S36] 16 CFR § 312.2 (COPPA Rule definitions), eCFR — https://www.ecfr.gov/current/title-16/chapter-I/subchapter-C/part-312/section-312.2 — persistent identifier is personal information — read: full
- [S37] UK ICO, Age appropriate design code, Standard 13 "Nudge techniques" — https://ico.org.uk/for-organisations/uk-gdpr-guidance-and-resources/childrens-information/childrens-code-guidance-and-resources/age-appropriate-design-a-code-of-practice-for-online-services/13-nudge-techniques/ — no nudging to give data; pause/save; breaks — read: full
- [S38] ResDAC, "CMS Cell Size Suppression Policy" — https://resdac.org/articles/cms-cell-size-suppression-policy — suppress values 1–10, including derived ones — read: full
- [S39] Erlingsson, Pihur, Korolova, "RAPPOR: Randomized Aggregatable Privacy-Preserving Ordinal Response" (CCS 2014) — https://arxiv.org/abs/1407.6981 — randomized response; ε = ln 3 example — read: partial
- [S40] Plausible Analytics, "Data policy" — https://plausible.io/data-policy — no persistent identifiers; daily salt rotated and deleted every 24 h — read: full
- [S41] Mozilla, "Lean Data Practices" — https://www.mozilla.org/en-US/about/policy/lean-data/ — Stay Lean, Build Security, Engage Your Users — read: full
- [S42] MeasuringU, "10 Things to Know about the Single Ease Question (SEQ)" — https://measuringu.com/seq10/ — SEQ mean about 5.3–5.6 on 7 points — read: snippet (HTTP 403 from this session)
- [S43] @puzzle internal, `research/product/content-strategy-calendar.md` (2026-12-10) — /home/user/puzzle/research/product/content-strategy-calendar.md — NYT weekly feedback review plus solve-rate data, ~35 testers (from CNN 2024); G9 post-release metrics review — read: full (relevant sections)
- [S44] Claude blog, "Explore artifacts" (2026-12-09), and Claude changelog entry "Explore is now in beta" (2026-12-09) — https://claude.com/resources/articles/explore-artifacts and https://claude.com/changelog/explore-is-now-in-beta — "In the EU and UK, the public page and public profiles aren't available"; copies from the public page don't include saved data — read: full (added in verification)
- [S45] Claude artifacts MCP, `db_write` and `db_usage` tool definitions (2026-12-10) — (MCP tool schema, no URL) — 1–50 ops; "commits all or none"; `ifVersion` on every existing document; `idempotencyKey`; `asLevel`; one call at a time, wait 2 s after many ops — read: full (added in verification)
- [S46] lichess-org/scalachess, rating module: `rating/src/main/scala/glicko/model.scala`, `GlickoCalculator.scala`, `impl/RatingCalculator.scala` (master, 2026-12-10) — https://github.com/lichess-org/scalachess/tree/master/rating/src/main/scala/glicko — `cluelessDeviation = 230`, `provisionalDeviation = 110`, τ default 0.75, `average(other, weight)`, one elapsed rating period per `computeGame`, φ*² = φ² + σ² — read: full (added in verification)
- [S47] Claude artifacts MCP, `guide(topic: "pages")` (2026-12-10) — (MCP tool output) — no automatic picture for a page that uses the database; thumbnail only for pages published from files, `<link rel="artifact-thumbnail">` in the first 8 KB, about 1200×630, at most 1 MB — read: full (added in verification)
- [S48] lichess-org/lila, `modules/rating/src/main/UserPerfs.scala` (master, 2026-12-10) — https://github.com/lichess-org/lila/blob/master/modules/rating/src/main/UserPerfs.scala — `dubiousPuzzle`: puzzle rating above 2500/2700/2900/3000 without an established standard rating above 1800/1900/2000/2100 — read: the relevant function (added in verification)

---

## Verification log

Adversarial fact-check, 2026-12-10. Method: every flagged claim was re-read in its primary source (pages and PDFs fetched with `curl` and read as text; platform docs re-read through the artifacts MCP at runtime contract 0.2.109); the Lichess statistics were recomputed from a fresh download of the export; the Glicko plateau was simulated; and the JS sketch was re-run in Node 22 against a mock of the documented `db` and `user` APIs. "Confirmed" means the source says what the report says. "Corrected" means the report text was changed and marked "(corrected in verification)".

| # | Claim | Verdict | Sources and notes |
|---|---|---|---|
| 1 | Lichess export: 6,217,718 puzzles, file updated 2026-12-02, CC0, CSV fields, each attempt a Glicko-2 game, Popularity = 100·(up−down)/(up+down) with weighted votes | Confirmed | [S17], page fetched 2026-12-10; the CSV header in the download matches the listed fields |
| 2 | `Glicko.scala`: 1500 / RD 500 / σ 0.09 (max 0.1) / min RD 45 / `maxRatingDelta` 700 / floor 400 / sanity 0–4000. `PuzzleFinisher.scala`: first rated attempt only; weights 0.1/0.4, 0.2/0.7, 0.7/0.8; dubious and clueless players excluded; 300 updates a day | Confirmed, with precision added | [S18][S19]. Added: weights follow the training angle, not the puzzle's tags; "dubious" and "clueless" thresholds [S46][S48]; past the limit only the puzzle's update stops; τ = 0.75 [S46] |
| 3 | Own statistics over 6,217,718 rows (rating, RD, plays, Popularity quantiles; mean 1467, SD 549; RD by play bucket; 5.2% < 30 plays, 20.6% < 100) | Confirmed exactly | Independent numpy recomputation from a fresh download: every figure in the two tables and the text is identical. New: 6,115 puzzles at rating 399, none lower [S20] |
| 4 | `db` (0.2.109): last-writer-wins, no transactions; "Do NOT build monotonic counters from read-modify-update"; 25,000 documents; 256 KiB; `ttlMs` clamped to [1000, 600000]; lease "NOT a security boundary"; `null` when signed out; outside viewers never write; write times visible to readers | Confirmed | [S1], re-read with `types: true` |
| 5 | Everyone: no Claude, connected apps, downloads, live features, saving or comments; copies start with no saved data; profile view/reuse/heart counts; MCP cannot read view counts; no public page or public profiles in the EU and UK | Confirmed | [S5][S6]; the MCP server's own instructions ("cannot … read view counts"); EU/UK now cited to the primary blog and changelog [S44]. Added: signed-out visitors don't see heart counts; invited Editors "can invite other Editors" [S6] |
| 6 | `comments`: `composer_only` needs no consent; full form acts as the viewer under consent and is `null` for public-link visitors and email invitees; page cannot read comments | Confirmed; one sub-claim corrected | [S2]. Corrected: `customAnchors` works in either form; only invented (non-DOM) anchor names need the full form (section 7.2) |
| 7 | GameAnalytics 2025 report: 11,600 games; top-25% D1 26.48–27.69%; median D7 3.42–3.94%; 75% of games ≤ 3% D28; median session 5–6 min; puzzle among strong-retention genres | Confirmed | [S7], PDF text pp. 6–7 and genre chapter |
| 8 | O'Rourke et al.: ~50,000 students, "all four hint designs negatively impact performance compared to a baseline condition with no hints"; Andersen et al.: 45,000+ players, tutorials up to +29% play time only in Foldit | Confirmed; one sub-claim downgraded | [S11][S10]. Added the small absolute gap (89.45% vs 88.06–88.50% wins). Downgraded: "earned hints played longer than baseline" has a combined alpha of 0.0516, which the authors flag as above 0.05 |
| 9 | Lomas et al.: 10,478 sessions; success 29% → 63%; +34% estimates, +18% time; linear (quadratic p = 0.8) | Numbers confirmed; framing corrected | [S9]. Corrected: "make the first level … as easy as possible" is an implication of the untested Expertise Hypothesis, not a result |
| 10 | Pelánek: U(n) = a/(1+bn), a = 1, b = 0.05; K = 0.4 earlier; log-normal times. Sudoku: mean/median correlate r > 0.93 | Confirmed, context added | [S16][S15]. a and b were fitted for a geography system; the paper says many choices work similarly. "Rank almost identically" reworded to "correlated", as the paper reports correlations |
| 11 | Kohavi n = 16σ²/Δ² (21 for 90% power); Miller 26.1% at up to 150 peeks, 1.0% threshold for 10 peeks; Fabijan ~6% SRM at Microsoft | Confirmed | [S22] Formula 2; [S24]; [S23] §4.1 (also ~10% of LinkedIn triggered analyses) |
| 12 | Apple: ≤ 3 system prompts per app per 365 days, ask after engagement, not during a game; Google: no "Do you like the app?" before the prompt | Confirmed | [S29] (HIG JSON), [S30] |
| 13 | Duolingo: 7-day streak → 2.4× next-day return; streak test +3.3% D14, +1% DAU; two Streak Freezes +0.38% DAU | Confirmed | [S26][S27]; all relative changes. Added the reported cost (fewer learners reaching daily goals) |
| 14 | GDPR Art. 4 "online identifier"; Recital 26; EDPB para. 44; COPPA persistent identifier; CMS 1–10 suppression incl. derived values | Quotes confirmed; inference corrected | [S32][S34][S35][S36][S38]. Corrected: the report's step from para. 44 to "local storage is outside Art. 5(3)" / "T0 needs no consent". Para. 44 covers only "gaining of access"; storing via browser storage is "storage" (paras 35–36); exemptions are not analysed (para. 40). Added complementary-suppression guidance (CMS "derived") |
| 15 | RAPPOR: "basic coin-flip version gives ε = ln 3" (own pick) | Corrected | [S39]: ε = ln 3 is for the two-coin variant (both answers deniable), for one-time collection, and it "degrades if the survey is repeated" |
| 16 | Roohi et al.: 95,266 players, 168 levels; pass rate = 1/attempts; churn = 7 days without play (own pick) | Confirmed | [S12] §4.2 |
| 17 | Kristensen & Burelli: average attempts or pass rate as the common difficulty measure (Angry Birds, Lily's Garden, Candy Crush); completion rate as censored data (own pick) | Confirmed | [S13] §1–2; [S14] |
| 18 | `db_write` 1–50 ops, `ifVersion` on existing documents, one call at a time, 2 s wait (own pick) | Confirmed, extended | [S45]: also "commits all or none", `idempotencyKey`, `asLevel`. The roll-up recipe in 5.4 now uses one atomic call |
| 19 | A page that uses the database gets no automatic gallery picture (own pick) | Confirmed, detail added | [S47]: thumbnail only for pages published from files; tag, size and placement rules added |
| 20 | Plausible: no persistent identifiers; daily salt "rotated and deleted every 24 hours" (own pick) | Confirmed | [S40] |
| 21 | RD plateau near 76–80 "probably from blended updates and rating-period inflation" (author's guess, Open question 9) | Corrected | Code: each `computeGame` is one Glicko-2 rating period [S46]. Node simulation: fixed point ≈ 74 (σ 0.09) to ≈ 78 (σ 0.10); the blend weight sets only the speed. Section 4.3 rewritten |
| 22 | JS sketch "exercised in Node 22 … against an in-memory mock" | Corrected (4 bugs fixed) | (a) gating on `can("data.write")` disabled all Contributors under the declared rules, since it reports the root rule [S1]; (b) a corrupt shard made every flush throw a swallowed `TypeError`; (c) fx ring 64 → 256; (d) cohort Monday off by one day under mid-week DST changes (reproduced with `TZ=Asia/Jerusalem`). After fixes: exact totals with 6 concurrent writers and injected lost acknowledgements (11 of 11 runs), a view-level visitor stops after one refused write, a tampered shard is repaired, time bins match the documented edges, D1/D7/D28 and streak-break counters correct across days |
| 23 | GameDev Reports: median D1 22.91% for Q1 2024 | Confirmed; upgraded L → M | [S8] read in full: also D7 4.2%, D28 0.85%, 10,000+ projects |
| 24 | Glicko: 95% interval r ± 1.96·RD; τ "between 0.3 and 1.2" | Confirmed | [S21]; lila uses ±2·RD [S19] and τ = 0.75 [S46] |
| 25 | Quotes from YouTube (five stars, "seal of approval"), ICO standard 13, Mozilla Lean Data, Evan Miller's Wilson "CORRECT SOLUTION", `user` "store only ids" | Confirmed | [S31][S37][S41][S25]; `describe_capabilities("user")`, contract 0.2.109 |
| 26 | Sample-size table (384, 1,536, 96, ≈ 300) | Confirmed (arithmetic) | 16·0.24/0.1² = 384; /0.05² = 1,536; /0.2² = 96; 16·0.8²/ln(1.2)² ≈ 308 |
| 27 | Lomas: "shortest time limits were the most disengaging"; O'Rourke 30 s idle rule; Sudoku dataset sizes, drift r = −0.10/−0.30, 8 vs 23 min | Confirmed | [S9][S11][S15] |
| 28 | Wordle: player-invented emoji grid; 90 → 300,000+ players | Unverifiable this session | [S28]: Wikipedia returned HTTP 429, the NYT original HTTP 403. Kept at M |
| 29 | MeasuringU SEQ mean about 5.3–5.6 | Unverifiable this session | [S42] HTTP 403 again. Kept at L |

**Names and trademarks.** The report names Wordle (New York Times), Angry Birds Dream Blast, Candy Crush, Lily's Garden, Refraction, Foldit and Duolingo's "Streak Freeze" only as research cases. Nothing proposes recreating them. Registration status was not checked; use generic names in any template (notes added for Wordle and Streak Freeze).

### Residual gaps

- Whether GameAnalytics has published a newer edition (2025 data) was not checked: the web-search budget for this run was exhausted.
- Glickman's own Glicko-2 paper (glicko.net does not resolve here), the MeasuringU SEQ page and the Wordle sources remain unread first-hand.
- Per-puzzle volatility is not in the Lichess export, so the σ ≈ 0.09–0.10 explanation of the RD plateau is inferred from code and simulation, not observed.
- The JS sketch is verified only against a mock written from the documentation; lease timing, `resource_exhausted` ceilings and `can("data.write")` behaviour still need the on-platform probe (Implications item 10).
- No legal review: the ePrivacy storage-exemption question for T0 and the anonymity of month-level aggregates in small organizations remain open (Open question 6).
