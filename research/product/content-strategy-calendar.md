# Content strategy and publishing calendar: how puzzle publishers keep output going, and an operating playbook for @puzzle

_Scope: cadences and production processes at NYT Games, Puzzmo, LinkedIn Games, daily puzzle sites, newsletter creators, puzzle-magazine publishers and indie daily games; quality gates; hybrid procedural and curated pipelines; series architecture; a 12-month calendar for 2027 with verified dates; weekly rhythms; a backlog system; a playbook for publishing 1–5 mini-games a week with Claude · Researched 2026-12-10_

**Evidence labels.** [S#] points to the Sources list. Confidence: **H** means a primary or first-party page that I read in full. **M** means a reputable secondary source, or a first-party claim that I could not check further. **L** means a single snippet or an indirect source. **[snippet]** means I saw the claim only in a search-result summary and could not open the page. **[I]** marks my own inference or recommendation; no source states it. **[assumption]** marks a planning number to calibrate in practice, not a measured fact. Weekdays for 2027 dates are computed [S51].

**Companion files.** This report assumes the platform facts in `research/platform/` [S45], the daily-rotation code in `research/algorithms/word-puzzles.md` §3, and the seasonal-event ethics in `research/atlas/narrative-meta-progression.md` [S46]. It extends the template "Definition of Done" in `YOL-HARITASI.md` §7 [S56] and does not repeat it.

---

## TL;DR

1. **Publishers that keep going build ahead and keep a finished buffer.**
   - Wordle's editor works in week-long batches about a month ahead, roughly two hours a week [S2] (H).
   - Connections boards are made a week at a time, about three weeks ahead [S1] (H).
   - Puzzmo builds its computer-generated dailies 3 weeks ahead and schedules curated puzzles 1–2 months ahead [S11] (H).
   - Puzzled Pint schedules each monthly set at least 3 months out [S38] (H).
   - **@puzzle:** keep at least 3 weeks of finished, tested releases in a Ready queue. Start seasonal items at least 8 weeks before their date [I].
2. **Each quality gate has a different reviewer.**
   - NYT Games: an editor, then about 35 external testers for all its games, who get puzzles 3–4 weeks ahead. Player feedback is reviewed weekly, alongside solve-rate data [S2] (H).
   - Puzzmo's crossword: a roughly 12-step process with fact checkers and test solvers, using comments in the style of GitHub [S11] (H).
   - Puzzled Pint has numeric playtest targets (difficulty and fun on a 5-point scale), a QC review 3 weeks out and a final check 2 weeks out [S38] (H).
3. **Most daily games mix generation and curation.**
   - In 2024 every Puzzmo game except the crossword was computer-generated, drawn from a pool of text files [S11] (H).
   - Waffle's creator calls his game "curated": an algorithm generates and a human plays and checks [S26] (H).
   - Wordle answers come from a curated list, picked partly at random and then put in order by an editor [S2] (H).
   - LLMs can draft puzzles, but they model human difficulty poorly. Pipelines that worked used one model to generate, another to edit, and a human to pick [S9][S10] (H).
4. **Difficulty rhythms make good scheduling tools.**
   - The NYT crossword runs from easiest on Monday to hardest on Saturday [S4] (H). GMPuzzles ramps the same way [S27] (H).
   - LinkedIn keeps Monday easy for newcomers and makes weekends harder [S24] (M).
   - Matt Gaffney's weekly contest ramps within each month instead [S30] (H).
5. **New games launch as time-boxed experiments.**
   - Killed by NYT Games: Digits (beta Apr 10 to Aug 8, 2023), Zorse and Capture. Graduated: Strands and Pips. The World Cup edition of Connections stayed after its planned run [S3][S8] (H/M). Capture's and Zorse's end dates rest only on Wikipedia, where they are uncited; Capture's NYT URL now redirects to the crossword page [S64] (M).
   - Puzzmo ran Missing Link as an "experimental limited run" with a fixed end date [S16] (H).
6. **A growing catalogue creates a discovery problem.**
   - Puzzmo went from 5 games to 17. It added a Daily Challenge (2, 4 or 6 puzzles) and a personal "playlist" so players could cope [S22][S23] (H).
   - @puzzle has a hard ceiling: a Claude profile holds **at most 100 artifacts** and 20 collections, with at most 100 artifacts across those collections [S42] (H).
   - At 3 new artifacts a week that ceiling arrives in about 33 weeks; at 5 a week, in 20 weeks [I]. "Issue" and "hub" artifacts that each hold many puzzles are the way around it.
7. **The platform favours monthly "runway" republishes over daily ones.**
   - Each change to a profile-listed artifact needs "Update to latest version" and passes the safety check again. Visitors see the earlier version until it passes [S42] (H).
   - Public Explore viewers can't ask Claude, save changes or use live features [S41] (H).
   - So daily content must ship inside the files and be unlocked by the viewer's **local** date [S45] (H).
8. **Keep holiday theming out of "neutral" dailies.**
   - Wordle's Thanksgiving answer FEAST split players, and NYT stopped theming Wordle [S2] (H).
   - The NYT crossword routinely marks only two dates a year: Christmas and April Fools' Day [S4] (H).
   - **@puzzle:** put holidays in clearly themed series [I].
9. **Date-locked content is expensive.** One Puzzmo crossword waited about two years in the queue for its one possible date [S14] (H). Keep most of the backlog evergreen [I].
10. **What keeps creators going:** batching; fixed submission windows instead of an open inbox [S12] (H); cutting scope (Advent of Code went from 25 days to 12 in 2025) [S29] (H); and removing stressful features (it also dropped its global leaderboard) [S29] (H). With Claude, building is cheap and **checking becomes the bottleneck** [S21] (H).
11. **Recommended model** [I]:
    - Three series tiers: Flagship, Seasonal and Lab.
    - Three release units: a New game, a Variant of an existing engine, and a content Drop into an existing artifact.
    - Default rhythm is a "three-beat week" (Mon Drop, Wed New, Fri Weekend or Lab). Scale from 1 to 5 releases a week only while the Ready buffer stays at 3 weeks or more.
12. **2027 anchor dates are verified** [S47–S51]. Examples: Lunar New Year Sat Feb 6; Easter Sun Mar 28; Eid al-Fitr about Mar 9–11; Passover from sunset Apr 21; total solar eclipse Mon Aug 2; Diwali Fri Oct 29; US Thanksgiving Thu Nov 25; Hanukkah from sunset Dec 24.
13. **Keep a single file-based backlog** using the statuses of Puzzlord, a hunt-editing tool [S40] (H). Add spoiler-safe codenames, limits on work in progress, a scoring rule, and explicit Deferred and Dead states [I].
14. **Use generic names only.**
    - **(corrected in verification)** "WORDLE" is now a **registered** US trademark of The New York Times Company (Reg. No. 8,007,319, registered Nov 4, 2025; filed Feb 1, 2022; class 41, online word games) [S58] (H). NYT also sent DMCA notices to clones and took action against "Worldle" [S5][S2] (H).
    - Puzzled Pint never prints a franchise's name or logo, even for themed sets [S39] (H).
    - Puzzler sells its Wordle-type game under its own name, "Wordy" [S34] (H).

---

## Findings

### 1. NYT Games: editors per game, tester panels, betas with end dates

**Crossword (freelance supply, central editing).**
- Freelance constructors write the puzzles and submit against a published spec sheet. Will Shortz edited from 1993 [S4] (H).
- Difficulty is designed to rise through the week: Monday is easiest and Saturday hardest. Sunday is larger (21×21) and pitched at a "Wednesday or Thursday" level [S4] (H).
- Monday–Thursday and most Sunday puzzles are themed. Fridays and Saturdays are almost always themeless [S4] (H).
- Holidays and anniversaries are "often" marked, but only Christmas and April Fools' Day are routinely commemorated every year [S4] (H).
- The Mini is 5×5 from Sunday to Friday and 7×7 on Saturday [S4] (H).
- Reported pay [S53] (M; both articles read in full in verification, and they agree five years apart):
  - Dailies: $500 for each of a constructor's first two, then $750.
  - Sundays: $1,500 for each of the first two, then $2,250.
  - Supply pressure: the Times got "more than 200 puzzle submissions each week" (Sam Ezersky, 2021) [S53] (M).
- **Lesson:** a big venue keeps a steady supply by publishing a spec, letting a pool of freelancers compete, and keeping editing and scheduling in-house.

**Wordle (curated list, editor sequencing, testers).** A 2024 CNN report describes the process in detail [S2] (H):
- **Batching.** Tracy Bennett "works in week-long batches, about a month in advance" and spends "around two hours a week setting up the seven words".
- **Selection.** She picks words from the database at random by "a variety of methods". She then checks each word's current and historical meanings and looks for "lucky guess" words that defy strategy.
- **Sequencing.** She checks the week's order so that hard or similar words do not cluster. The editorial director puts the test as "As a solver playing every single day for a week period, how does that feel?"
- **Feedback.** Forums, social media and email are reviewed "roughly every week" for recurring complaints.
- **Testers.** "Around 35 testers for all NYT Games" get puzzles "about three to four weeks in advance". This calibrates difficulty, for example avoiding too many hard words in a row.
- **Data plus freedom.** "Data is very important… But I really want them [the editors] to have a lot of creative freedom."
- **Theming backfired.** The Thanksgiving answer FEAST led some players to feel it "broke the rules of Wordle because it added an element of guessing what the editor might pick". **(corrected in verification)** CNN reports only that the Times did not theme the 1,000th puzzle after that reaction; it states no formal policy against theming. Wikipedia also lists BEGIN (Bennett's first day) and MEDAL (Veterans Day) as themed picks from her first weeks [S2][S5] (H).
- **Testers, dated.** The 35-tester panel was described in March 2024 and had been set up "last Spring" (2023) [S2] (H). Treat the number as a 2024 snapshot.

**Wordle's runway logic.**
- Josh Wardle's partner cut about 13,000 five-letter words to about 2,000 familiar ones, "enough to last roughly five years at one puzzle per day" [S5] (H).
- The original list held 2,315 answers. By July 2022 the Times had removed seven, including "fetus" after a news event, and the list now stands at 2,309 [S5] (H for 2,315 and the seven removals; **M for 2,309**). *Verification note:* 2,315 − 7 = 2,308, so the two figures don't reconcile exactly. Wikipedia sources 2,309 to a December 2023 NYT analysis. The Times doesn't publish its list and has swapped words since (CNN: the 1,000th answer was replaced) [S2][S5]. Treat 2,309 as a late-2023 figure, not a current count.
- Wardle linked the one-puzzle-a-day format to scarcity and to a three-minute daily session [S5] (H).
- Players grew from 90 on Nov 1, 2021 to over 300,000 by Jan 2, 2022, after the emoji share grid was added [S5] (H).
- **For @puzzle:** a curated list sized to cover N years of dailies is a known pattern. Keep a channel to pull items quickly when the news changes what a word means [I].

**Connections (one author-editor, weekly batches, testing).**
- Wyna Liu "creates a week's worth of Connections boards at a time". She currently works "three weeks ahead of their release" [S1] (H).
- Bennett gives feedback first. The boards then go to testers, who often disagree: "there's not always a consensus" [S1] (H). *Verification note:* the article says Liu gets Bennett's feedback "before they appear on the website" and that testers then give "even more feedback". The order is implied by "even more"; the article never states it outright (M for the order).
- Joel Fagliano "tests and edits" Liu's boards. His rule of thumb is "More overlap makes a harder puzzle" [S9] (H).
- The four colour tiers run yellow (easiest), green, blue, purple. Yellow and green are broad categories, blue is mostly trivia and purple mostly wordplay [S1] (H).
- Liu's method is "looking at lists… trial and error" more than inspiration [S1] (H).
- Daily boards became a book of "100+ puzzles" [S1] (H).

**Spelling Bee milestones.**
- The editor's standing rule is never to include the letter S, because plurals would make the game too easy [S7] (H).
- The rule was broken on purpose to mark the 2,500th edition (Mar 12, 2025) [S7] (H).
- **(corrected in verification)** S has appeared again since, on Sep 2, 2025 and May 29, 2026 [S7] (M). The milestone was the first planned exception, not the only one.
- **Lesson:** a milestone edition is a cheap, high-signal content event [I]. Repeated exceptions weaken the rule's novelty, so keep milestone rule-breaks rare.

**Portfolio lifecycle: game jam, then committee, then beta, then graduate or kill** [S3][S6][S8] (H unless marked).

| Game | Path | Outcome |
|---|---|---|
| Strands | Pitched at the annual game jam; prototype approved by a concept committee weeks later; beta Mar 4, 2024 [S6] | Full game late June 2024 [S3] |
| Digits | Beta Apr 10 → Aug 8, 2023; "always approached… as a limited time beta test" [S8] | Killed |
| Vertex | Launched June 2019 (corrected in verification: the same Wikipedia article's history section gives June 2019; its Vertex entry says "since at least 2020") | Retired Aug 2024 (last game Aug 29) |
| Zorse | Beta in Canada Oct 8, 2024 | Discontinued Jan 13, 2025 (M; Wikipedia marks this "citation needed") |
| Pips | Beta in Canada Apr 18, 2025 | Launched Aug 18, 2025 |
| Capture | Beta in Canada Dec 15, 2025 (M; Wikipedia cites only the game page) | Discontinued Feb 27, 2026 (M; date uncited on Wikipedia. The NYT game URL now redirects to /crosswords, and the NYT Games menu no longer lists it, which confirms the end but not the date [S64]) |
| Connections, soccer edition | Limited run for the 2026 World Cup | Kept as a daily from July 20, 2026 "because of its popularity" |
| Midi crossword | Weekly puzzle in the gameplay newsletter from July 2025 | Daily from Feb 2026 |

- The pattern is a public beta with a stated or implied time box, often in a smaller market, followed by a clear decision.
- The newsletter served as a low-cost test bed for the Midi.
- Scale for context: 11.1 billion plays in 2024 and more than 10 million daily players [S3] (H).

### 2. Puzzmo: a generated pool, curated games and scheduling apart from making

- **Lead times.** "We build dailies 3 weeks in advance for games we can code generate, and curated games try to schedule a month or two in advance" [S11] (H).
- **Generation.** At v1, "aside from the Crossword, all our games are generated by computers, which at least makes scheduling much easier" [S11] (H). Puzzles sit in a "puzzle pool": folders of text files on the CDN. A morning cron job pulls each day's puzzles from the pool, 3 weeks ahead. Keeping the pool as plain files allows "a lot of scripting around puzzles as a giant pile" [S11] (H).
- **Curated work, by contrast:**
  - The Circuits designer has "designed about 800 Circuits puzzles". Even with a good internal database there was no way to search for "my best puzzles", so he made his favourites list from memory [S19] (H).
  - **Implication:** tag quality at creation time.
- **Crossword pipeline:**
  - Submissions go through "a ~12 step process", with "review phases with the original authors, fact checkers and test solvers" in a commenting system "effectively the same as GitHub's" [S11] (H).
  - Puzzles are "scheduled separately from puzzles to give [the editor] the ability to figure out her plans without impacting the dailies" [S11] (H). In other words, scheduling is kept apart from production.
  - Constructors get a proof before their puzzle runs [S13] (H).
  - Test-solver feedback changes clues. One example: a lyric clue was swapped for a definition because it was "too difficult if they didn't know the song" [S13] (H).
- **Open submissions run as windows.** Puzzmo's first Open Submission Week (Jan 2–9, 2024) produced these results [S12] (H):

  | Outcome | Count |
  |---|---|
  | Submissions | 95 |
  | Accepted as-is | 3 |
  | Revision requested | 16 |
  | Declined but invited to send a new puzzle | 6 |
  | Declined | 70 |

  - At best, about a quarter of submissions would end up publishable.
  - About a quarter of submissions broke the spec. The editor blamed an unclear sentence in her own style guide.
  - She concluded: "it is not sustainable for me to have submissions open at Puzzmo regularly or indefinitely". She planned the next window for 6–12 months later.
  - A later window, Dec 29 to Jan 5, has been reported [S54] (L, [snippet]).
- **Constructor terms.** Puzzmo pays on acceptance and holds exclusivity for 2 years. Its contract includes rerun royalties [S14] (H).
  - One date-specific crossword "has been in the Puzzmo queue for something like two years, because it had to run on October 30" [S14] (H).
- **Volume.** "More than 800 midi crosswords… representing the work of about 200 different crossword creators" were planned to have run before 2026 [S18] (H). By October 2025 there were "more than 700 Puzzmo Cross|words" [S17] (H).
- **Series inside a game:**
  - "A series of 30 mini crosswords" ran Oct 1–30, 2025 as a free "course". Each puzzle teaches one rule, and no technique appears before its lesson [S17] (H).
  - The Puzzmo book combines 30 reruns with 10 exclusives. It credits 46 constructors, 12 clue editors, 6 hinters and 13 test solvers and fact checkers [S14] (H).
- **Experiments:**
  - Missing Link shipped as "a very experimental limited run… only running until the end of August. We'll decide what to do with it after that". This let the designer ship without "burdening other people… with more work" [S16] (H).
  - Circuits Royale was a launch-week companion game. It went from first commit on Jul 23 to launch on Aug 25, 2025 (33 days), partly "vibe-coded… with Claude". Its LLM judge prompt went through "more than a dozen" revisions driven by playtests [S20] (H).
- **Managing a growing catalogue:**
  - Puzzmo started with 5 games and had 17 by October 2026, "not counting remixes". Along the way, in January 2025 (11 public games), the front page began ranking games by how recently each player had played them, and avoided showing similar items in a row [S15] (H).
  - It replaced the all-games front page with a personal playlist and a separate "All Games" page [S23] (H).
  - It added a Daily Challenge: "a series of 2, 4, or 6 puzzles", with one site-wide streak. A lost streak can be recovered by "playing 3 days in a row" [S22] (H). *Verification note:* the post calls it "one prominent streak for the whole site". The streak counts once a player finishes the first 2 puzzles, and Puzzmo keeps other "less prominent" streaks with the same 3-day recovery. Group competition is now limited to the 6 challenge games [S22] (H). The stated reason: "every time we add another game its meaner and meaner to the people who care about these [combined] leaderboards" [S22] (H).
  - On repeated exposure to unplayed games: "Now we have the data and we know it works" [S23] (H).
- **Claude in the workflow.**
  - Orta Therox (co-founder) on what changes with Claude: "In a world where the implementation is cheap: the activation energy for fixing bugs, doing systemic refactors, software updates is mostly the verification phase" [S21] (H).
  - On team output: "more-or-less in the 1.x range of before"; people shipping "a chunky feature a month" still ship about one a month [S21] (H).
  - **For @puzzle:** plan capacity around checking, not around generating [I].

### 3. LinkedIn Games: human authors, an editor, and a weekly difficulty shape

- Thomas Snyder (Principal Puzzle Master) says he "made the first many" puzzles. Now "other authors write puzzles while he edits", alongside engineers, communications and product staff [S24] (M).
- **Weekly shape:** Mondays are easy so new users "experience the puzzles themselves and give them sort of an easy start". Weekends "pose a challenge that requires more time from the solver" [S24] (M).
- He described "our thousandth edition" of several games as coming up "in a few months" [S24] (M).
- One newer game reportedly "spent another year and a half being tested and perfected" before launch [S24] (L; from a teaser on the interview page).
- **On AI as a puzzle author:** he uses AI "as a tool" but says "the answer is still a very talented set of humans" for LinkedIn's games [S24] (M).
- LinkedIn says 80% of users who play a game return the next day [S25] (M; a company figure reported via Business Insider).
- New puzzles release daily at midnight Pacific Time [S57] (L, [snippet]).

### 4. Daily puzzle sites and indie daily games

**Waffle (indie, algorithm plus a human eye)** [S26] (H; undated interview):
- The creator's word for it: "curated. Yes, I created the original algorithm for the puzzle generation, but… you need a human eye over it. You need to check them, play them".
- Heuristics are moved into code over time ("choosing words that aren't too obscure… You could have one obscure word").
- The word list must be "cross-Atlantic" for British and American players. Words like "dilly" are removed as they come up.
- About 450,000 daily players, later "half a million players in one day".
- Growth came in steps after press mentions, not from paid ads.
- Crossovers with other daily games (a Waffle-shaped puzzle on another site matched to that day's Waffle) worked well.
- AI-made content "wasn't quite human enough for us".

**GMPuzzles (hand-made logic puzzles)** [S27][S28] (H):
- "Puzzles will get progressively harder throughout the week": easy on Monday and Tuesday, much harder by Friday and Saturday. Posts go up "at 9:00 AM Pacific Time".
- Every puzzle shows a time standard set by expert testers: a "Master" time, an "Expert" time (3×) and a "Novice" time (10×). This is a cheap, honest difficulty label.
- A weekly "Schedule for Next Week" post, a PDF of each finished week, and early access plus bonus puzzles for subscribers.
- Within a year of starting, the business had a regular feature in Penny Dell's magazines [S25] (M).

**Advent of Code (seasonal, single author)** [S29] (H):
- After "keeping a consistent schedule for ten years", the 2025 event dropped to **12 daily puzzles**, still starting Dec 1, because "building the puzzles accounts for the majority of" the author's time.
- It removed the global leaderboard, which had become "one of the largest sources of stress" and even drew DDoS attacks.
- Puzzles unlock "at midnight EST/UTC-5" because "that's when I can consistently be available to make sure everything is working".
- **Lessons:** shrink scope before you burn out, and release when you can watch the release [I].
- The name is a trademark; see [S46] for that analysis.

**Murdle (daily web puzzles that became books).** The author posted free mystery logic puzzles daily on his site, then moved to 100-puzzle books from a major publisher [S55] (L, [snippet]). The same daily-to-anthology move shows up in Connections (100+ puzzles) [S1], Puzzmo's book [S14] and GMPuzzles' weekly PDFs [S28].

### 5. Newsletter puzzle creators

- **Matt Gaffney's Weekly Crossword Contest** [S30] (H):
  - Weekly since June 6, 2008, posted "every Friday afternoon"; entries are due "the next Tuesday at noon".
  - Difficulty "increases as the month progresses", from about a Monday NYT level in week 1 to a Saturday NYT level or harder by the last Friday.
  - Gaffney has said it will run "for exactly 1,000 weeks" [S30] (H). **(corrected in verification)** Wikipedia's end date of Fri Aug 6, 2027 doesn't match the issue count. The contest site shows MGWCC #966 dated Dec 5, 2026, "Week 1 of 4 in December" [S59] (H). At one issue a week, #1,000 falls on about **Fri Jul 30, 2027**. Aug 6, 2027 is exactly 1,000 weeks after the first puzzle's date, so it would be issue #1,001. Confirm the final date on the contest site in mid-2027 (M).
  - **Lessons:** a monthly difficulty arc, a weekly deadline that drives return visits, and an announced end that turns the series into a finite collection [I].
- **Puzzle Weekly (Puzzle Genius)** delivers "28 brand new puzzles… every week" as a digital magazine through Substack [S31] (H):
  - one puzzle a day for children, a weekly colouring page and a print-friendly section;
  - it deliberately mixes familiar and "lesser-known" logic genres.
  - It started because "One puzzle a day… just felt a little, well, little".
- **Quite Vexing**, a crossword-culture newsletter, publishes "bi-monthly" roundups [S32] (H). Its author writes "several hundred puzzles a year" and is "one of maybe two dozen Americans working as a full-time crossword editor". She cites roughly 500 crosswords a week published online (a figure from Daily Crossword Links) [S32] (H for the quote; M for the number).
- **NYT** used its gameplay newsletter as a weekly outlet to test the Midi format before a daily launch [S3] (H).

### 6. Puzzle-magazine publishers (Penny Press, Dell and Kappa style)

- **Penny Publications** combines Penny Press (founded 1973) and Dell Magazines (puzzles since 1931; *Dell Pocket Crossword Puzzles* since 1941). They merged in 1996 [S33] (H).
  - Its puzzles are "by the top constructors and… rigorously edited" in-house [S33] (H).
  - The model: many titles, each a bundle of recurring formats, made by freelancers and edited by staff.
- **Kappa** describes itself as releasing more than 60 puzzle-magazine titles a month [S35] (L, [snippet]; self-reported).
- **Puzzler Media** (UK) [S34] (H):
  - "publish[es] over 90 titles" and supplies newspapers, apps and voice platforms;
  - offers "over 120 puzzle formats" to business clients;
  - sells a Wordle-type game under its own name, "Wordy (our brand of Wordle)". *Verification note:* the business site still lists "Wordy" among its formats and offers "over 120 puzzle formats" [S62] (H). The quoted phrase and the "90 titles" figure could not be rechecked: puzzler.com served a bot challenge on 2026-12-10 (M);
  - invites outside ideas: "if you have an original idea, get in touch!"
- **Nikoli** publishes a quarterly magazine. It is known for "culture independent" puzzles that are "often purely logical, and often numerical" [S36] (H).
- **Lessons for @puzzle** [I]:
  - A big library of *formats* is the engine; each "issue" is fresh content poured into known formats.
  - Issues bundle many puzzles into one unit.
  - Culture-independent logic genres travel best across a global English audience.

### 7. Puzzled Pint: a monthly operation with numeric quality gates

Puzzled Pint is a free, volunteer-run puzzle event held in bars on the **second Tuesday of every month**. It once drew over 3,653 people at 79 locations in 15 countries, on July 9, 2019 [S37] (H). Its authoring pipeline [S38][S39] (H):

1. **Draft approval** with an assigned editor. Several rewrites are normal, and playtesting opens only after approval.
2. **Scheduling.** "Puzzle sets are scheduled at least 3 months in the future."
3. **HQ playtest** by an experienced team that meets weekly.
4. **International playtest** (1–2 weeks). It checks for "reliance on pronunciation, idioms, regional spelling, rhymes, and regional knowledge". Fixes are expected even if only one or two testers report a problem.
5. **Two general playtest rounds** (2 weeks to 1 month each), "often… 10-15 playtests":
   - Length: no more than 90 minutes for intermediate solvers and 60 for experts.
   - Difficulty on a 5-point scale: easy 1.5–2.5, medium 2.5–3.5, hard 3.5–4. Anything below 1.5 or above 4 must change.
   - Fun must score above 2.5.
6. **Production of final art**, then **QC by HQ at 3 weeks out**, a **final check at 2 weeks out**, and **release to cities at 1 week out**.
7. **Archive.** After the event, puzzles, hints and solutions are posted publicly under CC BY-NC-SA 4.0. *Verification note:* the license applies from the moment of submission ("all submissions will immediately fall under the CC BY-NC-SA 4.0 Intl. license") [S38] (H). NonCommercial and ShareAlike terms mean @puzzle shouldn't adapt Puzzled Pint puzzles into its own artifacts without legal review. Copy the process, not the content.

Content rules worth copying [S39] (H):
- The meta puzzle should be the easiest of the set, because players are tired by then.
- No red herrings for beginners.
- Hints are "graduated from gentle nudges to full solutions".
- Avoid trademarks: even for themed sets "we never use the official name of the property or its logo".

### 8. Quality gates compared

| Gate | NYT Games | Puzzmo | Puzzled Pint | Waffle |
|---|---|---|---|---|
| Spec or style guide | Published spec sheet [S4] | Spec sheet and style guide [S12] | Authoring requirements [S39] | Heuristics coded into the generator [S26] |
| Editor pass | Editor for each game [S2][S1] | Clue editors; proofs back to the author [S13][S14] | Assigned editor [S38] | Creator [S26] |
| Fact or sensitivity check | Meanings researched; words removed after news events [S2][S5] | Fact checkers [S11] | Copyright and trademark rules [S39] | Word list pruned [S26] |
| Test solving | ~35 testers, 3–4 weeks ahead [S2] | Test solvers [S11][S13] | HQ, international, then 10–15 team tests [S38] | "check them, play them" [S26] |
| Sequencing | Week checked for clusters of hard words [S2] | Schedule kept apart from production [S11] | One easy, at most one hard per set [S38] | n/a |
| Post-release feedback | Weekly review plus solve rates [S2] | Discord; editor notes [S13] | Feedback forms [S38] | Player messages [S26] |

### 9. Hybrid procedural and curated pipelines

From the evidence there are four levels of human involvement [I, built from cited cases]:

1. **Fully hand-made, then edited.** NYT crossword, Connections and LinkedIn's games [S4][S1][S24]. Highest quality, but output is limited by author hours.
2. **Curated list, picked by machine, ordered by an editor.** Wordle: a random draw from a vetted list, then an editor checks meanings and sequence [S2].
3. **Machine-generated, checked by a human.** Waffle [S26]. Puzzmo's generated games, built 3 weeks ahead from a pool [S11].
4. **LLM-drafted, then edited, then human-selected.** In NYU's Connections study, long rule lists made GPT ignore rules ("The more rules we added, the more GPT seemed to ignore them"). What worked was splitting the job: a generator, a separate "editor" LLM, and a human who "picks the highest-quality sets" [S9] (H). The paper frames this as procedural content generation that needs "metacognition… to accurately model the downstream reasoning of potential solvers" [S10] (H). LLMs were "bad at estimating how tricky a puzzle is for the human brain" [S9] (H).

The @puzzle roadmap already takes this position: logic grids come from algorithms, and Claude writes themes, text and hint explanations [S56] (H; internal). The evidence above supports it [I].

### 10. Platform facts that shape cadence (Claude artifacts and Explore)

- **Profile shelf:**
  - At most 100 artifacts, each shared as "Anyone with the link" and passed through "a safety and policy check".
  - Up to 20 collections, with up to 100 artifacts across them [S42] (H).
  - "If you change what's in an artifact after you add it, click 'Update to latest version'… Until an update passes, people keep seeing the earlier version" [S42] (H).
- **Public gallery.** "Everyone" is "a small collection that Anthropic picked". Adding to a profile "doesn't put it here, but we may feature it" [S41][S43] (H).
- **What public viewers can't do.** On Everyone, "you can't ask Claude, use connected apps, download files, use live features, save changes, or comment" [S41][S43] (H). **(corrected in verification)** The help article doesn't contain the sentence previously quoted here ("Copies from the public page don't include saved data"). The current wording: "Saved data is copied only from your organization's artifacts, and only what you can see". The profile article adds: "If someone makes their own copy, it starts with no saved data" [S41][S42] (H). So in practice, copies made from Everyone or from a profile start empty.
- **Plan and surface limits (added in verification)** [S41][S42] (H):
  - Creating a profile and adding artifacts to it requires an **Ultra** plan.
  - On Pro or Max you can remove profile artifacts but can't add or **update** them. The weekly "Update to latest version" session in §C therefore depends on keeping Ultra.
  - Profiles and Explore aren't available in Claude Mobile. Explore is a beta on the web and Claude Desktop.
  - Anthropic asks search engines not to index profiles or the artifacts shown on Explore and profiles. Don't plan on search traffic.
  - If Anthropic features an artifact on Everyone, people who select it "may also see other artifacts from your public profile". A tidy profile shelf therefore pays off when a feature happens.
  - So daily puzzles for public viewers must be **embedded in the artifact's files** and chosen on the device [I, from S41].
  - Progress can live only in `localStorage`, wrapped in try/catch [S45] (H).
- **Republishing.** Open viewers move to a new version "at their next quiet moment". A game must register `window.claude?.hot?.snapshot(...)` so a republish does not wipe a game in progress [S45] (H).
- **Dates.** "Today is the local date, never toISOString" [S45] (H). Daily rotation code is in [S46].
  - The local day changes at different moments around the world.
  - Daylight-saving shifts in 2027 [S51] (computed):
    - US: Mar 14 and Nov 7.
    - UK and EU: Mar 28 and Oct 31.
    - Sydney: Apr 4 and Oct 3.
    - Auckland: Apr 4 and Sep 26.
- **Storage.** By default an artifact's db can store up to 100 MB or 25,000 documents [S44] (H). This matters for "Make your own" copies owned by people who can use db [I].
- **Spoilers are unavoidable.** Wordle was entirely client-side, and players saved the page to keep playing [S5] (H). Embedded future puzzles can always be read by a determined viewer or a copier. Light encoding stops casual spoilers but is not security [I].

---

## Implications for @puzzle: the operating playbook

### A. Series architecture

Three tiers, plus two ways of packaging [I, based on the patterns in §1–§7]:

| Tier | What it is | Cadence | Precedent |
|---|---|---|---|
| **Flagship** (3–5 series) | Long-lived engines with built-in runway, e.g. "Daily Logic", "Daily Words", "Weekend Challenge" (the roadmap's series names "Daily/Logic/Words/Team" [S56]) | Content Drops weekly; republish runway monthly or quarterly | Wordle, Puzzmo pool [S5][S11] |
| **Seasonal** | Themed, time-boxed runs with real end dates: holidays, events, 12-door December | 1–2 a month | Puzzmo's 30-day course; soccer Connections; NYT's monthly bonus crossword themed to the month; Advent of Code [S17][S3][S29] |
| **Lab** | New mechanics shipped as labelled experiments with a review date | 1–4 a month | Digits, Missing Link, Pips beta [S8][S16][S3] |
| *Issue* (packaging) | A monthly or quarterly "Almanac": 20–30 puzzles across formats in one artifact | Monthly | Puzzle Weekly's 28 a week; magazine issues [S31][S33] |
| *Anthology* (packaging) | A "Best of" made of reruns plus a few exclusives | Twice a year | Puzzmo book; Connections book [S14][S1] |

Rules [I]:

1. **One mechanic per artifact, many puzzles per artifact.** Profile slots are scarce (100) [S42], so each slot should carry runway: a seeded or curated pool.
2. **Flagships stay neutral; Seasonal items are openly themed.** This follows the Wordle FEAST lesson [S2].
3. **Every Lab item ships with an end or review date on the page** ("Experimental, running until 31 March"). Promote it, convert it into a Flagship variant, or retire it. A real end date also avoids the "false limited-time" dark pattern [S46].
4. **Hold milestones in reserve.** At edition #100, #365 and #1,000 of a Flagship, break a minor rule as a treat (the Spelling Bee "S" precedent [S7]).
5. **Make every release a template.** Each one needs an obvious CONFIG and a "Make your own" prompt list (the roadmap leans towards remixable "Adapt" templates [S56]). For seasonal items, include ready-made prompts such as "swap in your team's names" or "change the theme to your family's holiday".

**The profile shelf.** With 100 slots and 20 collections [S42] [I]:
- Keep at most 80 artifacts on the profile. Reserve 10 slots for the current Seasonal run and 10 for Lab.
- Every quarter, take the weakest items off the profile. They stay shareable by link.
- Removing an item from the profile may drop the "Based on" link on copies (Open question 3).
- Capacity: one new artifact a week fills 100 slots in about 23 months; three a week in about 8 months; five a week in 20 weeks. **Most weekly output should therefore be Drops into existing artifacts, not new artifacts.**

### B. Release units and capacity planning

| Unit | Definition | Planning effort [assumption] | Gates (see §D) |
|---|---|---|---|
| **New** | New mechanic or new engine, as a new artifact | 6–12 h | All gates G0–G9 |
| **Variant** | Existing engine, new theme, art or ruleset; new artifact | 2–4 h | G0, G2–G6, G8 (short form) |
| **Drop** | New puzzles, levels or an extended runway added to an existing artifact, then republished | 1–2 h | G2–G5, G6 (smoke test only) |
| **Issue** | A bundle (Almanac) built from existing engines | 3–5 h | G2–G6 |

Hours are starting guesses. Record real times for the first 4 weeks and replace them. Orta's experience suggests the checking work, not generation, will dominate [S21].

### C. Weekly rhythm options

Difficulty shape: Monday gentle, rising to a harder weekend item. NYT, GMPuzzles and LinkedIn all use this shape [S4][S27][S24]. Group all profile "Update to latest version" clicks into **one session a week**, since each update is re-checked [S42] [I].

| Rhythm | Releases a week | Mon | Tue | Wed | Thu | Fri | When to use |
|---|---|---|---|---|---|---|---|
| **R1 Steady** | 1–2 | Plan and log metrics | **New or Variant** | Make | Test | Optional Drop | Weeks 1–6 while building a buffer; holiday periods |
| **R2 Three-beat** (default) | 3 | **Drop** (gentle) | Make | **New or Variant** | Test and revise | **Weekend or Lab** (harder or longer) | Ready buffer ≥ 3 weeks |
| **R3 Weekday** | 5 | **Drop** | **Variant** | **New** | **Drop** | **Weekend or Lab** | Ready buffer ≥ 4 weeks and gates G2–G5 automated |

**Scale-up rule** [I]:
- Move up one rhythm only after **4 consecutive weeks** in which the Ready buffer stayed at its target and no release needed a hotfix.
- Move down at once if the buffer falls below 2 weeks. Advent of Code's cut from 25 to 12 days shows that cutting scope is the sustainable move [S29].
- Publish at a time you can watch for the next few hours [S29]. A fixed local time helps returning visitors (GMPuzzles posts at 9:00 AM PT [S27]).

**Planning horizons** [I]:
- **Weekly:** triage, make, test, schedule; the update session; record metrics.
- **Monthly:**
  - plan seasonal items for month +2 (Puzzmo schedules curated work 1–2 months ahead [S11]);
  - ship the monthly Almanac;
  - hold a retro.
- **Quarterly:**
  - extend Flagship runway, so embedded dailies always cover at least 90 days ahead;
  - rotate the profile shelf;
  - refresh the 12-month calendar.
- **Twice a year:** an Anthology, and optionally a community submission window if the program accepts outside puzzles. A window, not an open inbox, following Puzzmo [S12].

### D. Production pipeline with Claude, and quality gates

Stages map to the backlog statuses in §E. Use **separate Claude sessions for different roles** (maker, editor, tester). This mirrors NYU's generator, editor and human-selector split [S9] and the different reviewers at NYT, Puzzmo and Puzzled Pint [S2][S11][S38] [I]. The roadmap's §7 template "Definition of Done" stays the release bar [S56]. The gates below add content and calendar checks:

| Gate | Check | How | Evidence |
|---|---|---|---|
| **G0 Originality and naming** | Generic mechanic, original name, art and levels; no brand names | Name search; a fresh Claude session asked "what existing game does this resemble?"; rename if it is too close | [S5][S34][S39] |
| **G1 Spec** | One-paragraph pitch, rules, CONFIG schema, content spec (sizes, word-list rules) | Written before building; unclear specs waste effort (a quarter of Puzzmo submissions broke the spec) | [S12] |
| **G2 Solvability** | Every puzzle in the pool is solvable, and unique where the genre needs it | Algorithmic solver over the whole pool, not samples | [S11][S56] |
| **G3 Difficulty and sequence** | A difficulty grade per puzzle; the weekday shape; no runs of hard puzzles; time standards shown | Solver metrics plus human playtests; LLM guesses are not enough | [S2][S9][S27] |
| **G4 Sensitivity and currency** | No slurs or bad secondary meanings; a quick news check for date-specific items; a channel to pull an item fast | Word-list filters [S46]; editor reads meanings | [S2][S5] |
| **G5 International English** | No reliance on pronunciation, idioms, regional spelling or US-only trivia; British and American spellings both accepted | A checklist pass; a non-US tester for word games | [S38][S26] |
| **G6 Platform** | Local-date rotation; DST edge cases; `hot.snapshot`; offline from the first frame; thumbnail; `claude:search` tag; review-safe files | Smoke test at 360 px and 1,240 px, light and dark, with reduced motion | [S45] |
| **G7 Playtest** | New: at least 3 humans plus 1 fresh-context Claude pass. Variant: at least 1 human. Lab: the public run is the playtest | Short form: time, difficulty 1–5, fun 1–5, confusion points. Targets borrowed from Puzzled Pint: fun > 2.5; difficulty inside the band chosen for the slot | [S38] |
| **G8 Remixability** | A fresh Claude session can apply 5 typical "Make your own" requests | The roadmap requires at least 4 of 5 to pass | [S56] |
| **G9 Post-release** | Day-1 watch; day-7 and day-28 metrics review | Views, reuses and hearts from the profile, logged by hand (the MCP server can't read view counts) | [S42][S45] |

**Tester panel** [I]: aim for 5–10 trusted solvers (NYT used about 35 across all its games in 2024 [S2]; Puzzled Pint "often" gets 10–15 team playtests per monthly set, which is a description, not a stated target (corrected in verification) [S38]). Rotate them so no one tests more than about 2 items a week. Include at least one non-US English speaker.

### E. Backlog management system

**One file, one board.** Keep a single backlog file in the repo (Markdown table or YAML; path to be decided). Each card [I]:

```yaml
- id: P-0142
  codename: "amber-heron"        # spoiler-safe name shown in lists (Puzzlord idea) [S40]
  title: "Eclipse Path"           # working public title, generic
  series: seasonal                # flagship | seasonal | lab | issue | anthology
  unit: variant                   # new | variant | drop | issue
  mechanic: shading/region        # link to research/atlas family
  status: TEST                    # see pipeline below
  date_lock: 2027-08-02           # null for evergreen
  window: [2027-07-26, 2027-08-08]
  effort: M                       # S | M | L  (calibrated sizes)
  scores: {delight: 4, originality: 4, remix: 5, seasonal: 5, confidence: 3}
  risks: [ip-name-check, solar-safety-wording]
  gates: {G0: pass, G2: pass, G3: pending}
  tests: {humans: 2, claude: 1, fun_avg: 3.8, diff_avg: 2.9}
  links: {spec: "", artifact: "", notes: ""}
  decided: {review_on: 2027-09-01, outcome: null}   # graduate | variant | retire
```

**Statuses.** Simplified from Puzzlord's hunt workflow. Puzzlord has more than 20 states (25 named in `status.py` when checked in verification [S63]), including "Testsolving", "Revising", "Needs Factcheck", "Deferred" and "Dead" [S40] (H). @puzzle uses:

`IDEA → SHAPED → PROTOTYPE → CONTENT → TEST → REVISE → POLISH → READY → PUBLISHED → REVIEW → (KEEP | RETIRED)` plus `DEFERRED` and `DEAD`.

- **SHAPED:** spec done (gate G1).
- **CONTENT:** pool generated or curated.
- **POLISH:** thumbnail, meta tags and CONFIG.
- **READY:** scheduled, with a date.
- **REVIEW:** the day-28 decision.

**Limits on work in progress** [I]: at most 3 cards in PROTOTYPE, at most 2 in TEST plus REVISE, and at most 1 Lab item in PUBLISHED without a review date. A full lane means finishing before starting.

**Buffers** [I]:
- READY holds at least 3 weeks of releases at the current rhythm (NYT and Puzzmo work 3–4 weeks ahead [S1][S2][S11]).
- Date-locked items reach PROTOTYPE at least 8 weeks before their date (Puzzled Pint's 3-month scheduling is the conservative bound [S38]).

**Score for picking the next card** [I]:
- Formula: `(delight + originality + remix + seasonal) × confidence ÷ effort_points`, with S = 1, M = 2, L = 4.
- Break ties in favour of evergreen items.
- Keep **at least 70% evergreen** in READY: date-locked items can strand for years [S14], and gallery features come at unknown times [S41].

**Kill and graduate rules for Lab** [I]:
- Review at day 28.
- *Graduate* if reuses per view or hearts are above the median of current Flagships.
- *Convert to Variant* if the play is strong but the mechanic overlaps an existing engine.
- *Retire* otherwise, with a visible "this experiment has ended" note and the puzzles left playable. This follows NYT's betas and Puzzmo's limited runs [S3][S8][S16].

**Idea intake** [I]:
- Every idea gets a card on the day it appears.
- Weekly triage moves at most 5 cards from IDEA to SHAPED.
- Keep a "parking lot" section for seasonal ideas by month, so the calendar below fills from the backlog rather than from a blank page.

### F. 12-month seasonal calendar (Dec 2026 – Dec 2027)

How to read it [I]:
- The dates come from [S47]–[S51]; weekdays are computed [S51].
- Theme ideas use generic mechanics from the atlas files.
- **Ramadan and Eid dates depend on moon sighting** (M).
- Southern-hemisphere players have the opposite season. Name things after astronomy ("solstice") rather than weather ("summer") where possible.
- Rows marked **observe, don't gamify** should get no puzzle tie-in, or at most a quiet acknowledgement.

**Monthly anchors** [I]:
- Week 1: the monthly Almanac issue.
- Mid-month: a Lab slot.
- Last week: a "best of the month" Drop into a Flagship.

| Month | Verified 2027 dates | Seasonal and themed ideas (generic mechanics) | Notes |
|---|---|---|---|
| **Dec 2026 (remainder)** | Crossword's 113th anniversary: Mon Dec 21 (first published Dec 21, 1913) [S49]; December solstice Dec 21, 20:50 UTC [S47]; Christmas Fri Dec 25; New Year's Eve Thu Dec 31 | "Grid Day" mini-crossword chain; "Longest Night" light-and-shadow logic (solstice); gift-wrap packing puzzle (polyomino fit); target-number countdown for New Year's Eve | Explore launched Dec 9 [S45]. Ship a small, polished holiday Variant rather than a rushed New game |
| **Jan** | Fri Jan 1; World Logic Day Thu Jan 14 [S49]; US MLK Day Mon Jan 18 [S51]; National Puzzle Day (US) Fri Jan 29 [S49] | "31 tiny puzzles" January runway (one engine, a gentle ramp, no streak pressure); deduction-grid special for Logic Day; a "Puzzle Sampler" hub with one puzzle from each Flagship for Puzzle Day | Good month to launch Flagships: start-of-year routines [I] |
| **Feb** | Lunar New Year Sat Feb 6 (Year of the Goat) [S47]; Ramadan begins about Mon Feb 8 [S47]; Pancake Tuesday Feb 9 [S51]; Women and Girls in Science Thu Feb 11 [S50]; Valentine's Sun Feb 14; Mother Language Day Sun Feb 21 [S50] | Dissection or tangram-style shape puzzles and lantern riddles (Lunar New Year); pancake-stack sorting (Feb 9); "pairs" matching or two-word connection puzzles (Feb 14); loanwords-in-English word puzzle (Feb 21) | Keep Ramadan content calm (e.g. night-sky logic); no food-challenge framing [I] |
| **Mar** | World Book Day UK and Ireland Thu Mar 4 (assumes its usual first-Thursday-of-March rule; confirm) [S51]; Mothering Sunday UK Mar 7 [S51]; Eid al-Fitr about Mar 9–11 [S47]; Pi Day / International Day of Mathematics Sun Mar 14 [S49]; US daylight saving starts Mar 14; St Patrick's Wed Mar 17; March equinox Sat Mar 20, 20:25 UTC [S47]; Nowruz Sun Mar 21 (corrected in verification: the equinox falls at 23:55 Tehran time, after noon, so 1 Farvardin is the next day under the Tehran-noon rule; some communities may still mark Mar 20) [S47][S51] (M); World Poetry Day Sun Mar 21 [S50]; Easter Sun Mar 28 [S51]; UK and EU clocks change Mar 28 | Digit-placement puzzles and circle geometry (Pi Day); "Equal Day" balance-scale logic (equinox); rhyme and metre word puzzles (Poetry Day); egg-hunt hidden-logic Variant (Easter); clock and time puzzles (DST weeks) | Two clock changes in March: test date rollover (G6) [S45] |
| **Apr** | April Fools Thu Apr 1; Passover from sunset Wed Apr 21 to nightfall Thu Apr 29 [S47]; Earth Day Thu Apr 22 [S50]; World Book and Copyright Day and English Language Day Fri Apr 23 [S50]; ANZAC Day Sun Apr 25 | Rule-twist puzzles for April Fools (one of only two dates the NYT crossword marks every year [S4]); sorting and recycling logic (Earth Day); public-domain literature word puzzles (Apr 23) | ANZAC Day: **observe, don't gamify** |
| **May** | UK early May bank holiday Mon May 3; US Mother's Day Sun May 9 [S51]; International Day of Light Sun May 16 [S50]; World Bee Day Thu May 20 [S50]; US Memorial Day and UK spring bank holiday Mon May 31 [S51] | Mirror and laser-beam puzzles (Day of Light); hexagon-grid puzzles (Bee Day); "card for someone" make-your-own template (Mother's Day) | Memorial Day: **observe, don't gamify** |
| **Jun** | World Environment Day Sat Jun 5; International Day of Play Fri Jun 11 [S50]; Juneteenth Sat Jun 19; Father's Day Sun Jun 20 [S51]; June solstice Mon Jun 21, 14:11 UTC [S47]; FIFA Women's World Cup Jun 24 – Jul 25 [S48]; Asteroid Day Wed Jun 30 [S50] | Sandbox "play" toy (Day of Play); sun-path and shadow puzzles (solstice); a generic "summer football" logic pack with no tournament name or marks; orbit and trajectory puzzle (Asteroid Day) | Juneteenth: **observe, don't gamify**. Tournament names are brands: use generic sport themes [I] |
| **Jul** | Canada Day Thu Jul 1; US Independence Day Sun Jul 4; World Emoji Day Sat Jul 17 [S49]; World Chess Day and International Moon Day Tue Jul 20 [S50]; International Day of Friendship Fri Jul 30 [S50] | Emoji rebus (system emoji, no vendor art) (Jul 17); chess-problem mini-puzzles and moon-phase logic (Jul 20); co-op two-player puzzle (Friendship Day); offline-friendly "travel pack" Issue for holidays | Northern summer: a good time for R1 and building the buffer [I] |
| **Aug** | **Total solar eclipse Mon Aug 2** (totality over North Africa, the Middle East and southern Spain) [S47]; MGWCC's planned 1,000th and final week, about Fri Jul 30 by issue count (Wikipedia says Fri Aug 6; corrected in verification, confirm nearer the time) [S30][S59]; Perseids peak about Aug 12–13 [S47]; UK summer bank holiday Mon Aug 30 [S51] | Occlusion and shadow logic plus "path of totality" connect puzzles (eclipse; never encourage looking at the Sun); connect-the-stars constellation puzzles (Perseids); back-to-school starter pack (late Aug) | The eclipse is the year's biggest global science hook: plan it in May [I] |
| **Sep** | Australian Father's Day Sun Sep 5 (first-Sunday rule) [S51]; US Labor Day Mon Sep 6 [S51]; International Literacy Day Wed Sep 8 [S50]; Day of the Programmer Mon Sep 13 [S49]; Mid-Autumn Festival Wed Sep 15 [S47]; Talk Like a Pirate Day Sun Sep 19 [S49]; September equinox Thu Sep 23 [S47]; International Translation Day Thu Sep 30 [S50] | Word ladders for new readers (Literacy Day); robot-path programming puzzle (Sep 13); moon and lantern riddles (Mid-Autumn); treasure-map deduction (Sep 19); "Equal Day" rerun (equinox) | Talk Like a Pirate Day is a parody holiday [S49]: keep it light |
| **Oct** | Rosh Hashanah from sunset Oct 1 to 3 [S47]; Rugby World Cup Oct 1 – Nov 13 [S48]; Cricket World Cup Oct 2 – Nov 21 [S48]; World Teachers' Day Tue Oct 5 [S50]; Sydney DST starts Oct 3; Yom Kippur from sunset Oct 10 to 11 [S47]; Canadian Thanksgiving Mon Oct 11 [S51]; Ada Lovelace Day Tue Oct 12 [S49]; Diwali Fri Oct 29 [S47]; Halloween Sun Oct 31; UK and EU clocks change Oct 31 [S51] | Symmetry and rangoli-style pattern logic and lamp-lighting toggle grid (Diwali; call it "toggle grid", not a brand name); algorithm and sequence puzzles (Ada Lovelace Day); a "spooky month" Seasonal run with a real end date (Oct 1–31); generic cricket and rugby number puzzles | Yom Kippur: **observe, don't gamify**. Halloween run: 2–3 releases, not 31 [I] |
| **Nov** | Guy Fawkes Night Fri Nov 5; US DST ends Nov 7 [S51]; Remembrance and Veterans Day Thu Nov 11; Tolerance Day Tue Nov 16 [S50]; US Thanksgiving Thu Nov 25 [S51] | Fireworks timing or sequence puzzle (Nov 5); "seat the guests" table-seating deduction (Thanksgiving); harvest word pack | Nov 11: **observe, don't gamify** (a themed Wordle answer on Veterans Day drew mixed reactions [S5]). Avoid Black Friday commercial tie-ins [I] |
| **Dec** | 12-door calendar Wed Dec 1 – Sun Dec 12 [I]; Crossword's 114th anniversary Tue Dec 21 [S49]; December solstice Wed Dec 22, 02:43 UTC [S47]; Hanukkah from sunset Fri Dec 24 to nightfall Jan 1, 2028 [S47]; Christmas Sat Dec 25; New Year's Eve Fri Dec 31 | **12-door December calendar** (one engine, 12 puzzles, gentle ramp; real end date); light-and-candle logic (Hanukkah); year-end Anthology ("Best of 2027": reruns plus 2–3 exclusives) | 12 doors, not 24–25: the Advent of Code precedent [S29]. Never call it by that event's name [S46] |

**Year-round reserve** [I]: keep 4 evergreen "generic holiday" Variants (Winter, Spring, Harvest, Celebration) in READY. A surprise event or gallery feature can then get a matching item within a day without breaking the buffer.

### G. How Claude fits the weekly loop

| Step | Claude role (a separate session each) | Human role | Output |
|---|---|---|---|
| Shape | Maker drafts the spec from an atlas family and a backlog card | Approves or kills it | Spec (G1) |
| Build | Maker builds engine, CONFIG and generator | Plays 10 minutes | Prototype |
| Content | Generator code makes 3–10× the puzzles needed; Claude writes themes, titles and hint text, never the logic | Spot-checks 10% | Pool with grades |
| Edit | Editor session (fresh context, no maker history) checks naming, sensitivity, international English, sequence | Rules on disputes | Gate report |
| Test | Tester session solves cold, reports confusion, rates difficulty and fun; solver checks the whole pool | 3 human testers (New) | Playtest sheet |
| Polish | Maker adds thumbnail, `claude:search` tag, remix guide; runs the G8 remix trial with a fresh session | Final look on phone and desktop | READY card |
| Release | n/a | Publish; profile update session; watch on day 1 | PUBLISHED |
| Review | Claude summarises the metrics log and comments | Day-28 decision | KEEP, Variant or RETIRED |

Why separate sessions: a model that wrote the puzzle shares its blind spots. NYU found that long, combined rule prompts got ignored and that splitting roles helped [S9] [I]. The human stays the final judge of difficulty and fun [S9][S24][S26].

### H. Metrics and review

- Track **views, reuses and hearts** per artifact from the public profile. Logged-out visitors don't see heart counts [S42] (H). The artifacts MCP server can't read view counts, so log them by hand once a week [S45] (H).
- Treat **reuses per view** as the main template-health signal, since "Make your own" is the platform's remix path [I].
- No public benchmarks exist for Explore. Judge items against your own medians and act only on 28-day windows [I].
- Read comments and feedback weekly, as NYT does [S2], and tag recurring complaints in the backlog.

### I. Risks and mitigations

| Risk | Mitigation [I] |
|---|---|
| Burnout or an empty buffer | Rhythm downgrade rule (§C); cut scope (12 doors, not 25); fixed submission windows only |
| Profile cap reached | Most output as Drops, Issues and Hubs; shelf rotation; the 80/10/10 split |
| A stale public version after an update | One weekly update session; launch date-locked items 1 week early with a "starts on…" state so the safety check never blocks the date |
| Holiday content misfires | Themes only in Seasonal tier; the "observe, don't gamify" list; G4 news check |
| IP or name collision | G0 search; generic names; no franchise names or logos (Puzzled Pint rule [S39]); NYT enforcement history [S5] |
| Players spoil embedded future puzzles | Accept it (Wordle precedent [S5]); light encoding; prefer seeded generation for Flagships |
| Time-zone or DST bugs | Local-date day key; tests for the 2027 DST dates in G6 [S45][S51] |

---

## Open questions

1. **How Explore "Everyone" is curated** (cadence, criteria, whether newer items are favoured). This is not documented [S41][S45]. It decides whether a steady cadence or a few standout flagships matter more.
2. **How long the safety check takes for updates in practice.** "Most checks take a few minutes, but some take longer" [S42]. This needs measuring before date-locked releases depend on it.
3. **Whether removing an artifact from the profile drops the "Based on" link on existing copies.** The help text says copies "may say 'Based on'… while the original artifact is on Explore or a Claude profile" [S45]. Not tested.
4. **Whether `localStorage` persists in the Explore preview and for logged-out link visitors** [S45] (not tested). It decides whether streaks or progress are even possible there.
5. **When Explore's audience plays** (time of day, weekday versus weekend). No data is available. The Monday-gentle shape is borrowed from other venues [S4][S24].
6. **Mass-market magazine workflows (Penny Press, Dell, Kappa):** lead times, constructor specs, editing steps. They are not public. Kappa's 60+ titles a month is a snippet-only self-claim [S35].
7. **A tester panel for a solo program:** how to recruit and reward 5–10 testers ethically and with no budget. Not researched.
8. **Exact dates still to confirm closer to the time:** Ramadan and Eid (moon sighting); Holi 2027 (not verified here); Vesak (the UN list's date did not match a 2027 date).
9. **Trademark status of other game names** (beyond Wordle, a registered US mark since Nov 2025 [S58]; "sudoku", which Nikoli's own site calls its registered trademark in Japan [S60][S52]; and Advent of Code, a registered US trademark by its own site's statement [S29][S46]). This belongs in the legal research track, not here.

---

## Sources

- [S1] The Harvard Crimson, "Boston Plays 'Connections' Live With New York Times Editor Wyna Liu at Book Tour Stop" (2026-11-24) — https://www.thecrimson.com/article/2026/11/24/nyt-connections-night-boston/ — weekly batches, 3 weeks ahead, tester feedback, colour tiers, list-based method, book — read: full
- [S2] CNN (Saira Mueller), syndicated by ABC17 News, "'It has to be a little bit challenging': Inside the world of Wordle at The New York Times" (2024-03-14) — https://abc17news.com/news/national-world/cnn-national/2024/03/14/it-has-to-be-a-little-bit-challenging-inside-the-world-of-wordle-at-the-new-york-times/ — Wordle batching, ~2 h a week, ~35 testers 3–4 weeks ahead, weekly feedback review, FEAST lesson, data plus creative freedom, DMCA notices — read: full
- [S3] Wikipedia, "The New York Times Games" (oldid 1377587066) — https://en.wikipedia.org/wiki/The_New_York_Times_Games — beta and kill timeline (Digits, Strands, Vertex, Zorse, Pips, Capture, soccer Connections, Midi via newsletter), 11.1B plays in 2024, monthly themed bonus crossword — read: full
- [S4] Wikipedia, "The New York Times crossword" — https://en.wikipedia.org/wiki/The_New_York_Times_crossword — Mon→Sat difficulty, Sunday level, only Christmas and April Fools routinely marked, Mini sizes, spec sheet — read: full
- [S5] Wikipedia, "Wordle" — https://en.wikipedia.org/wiki/Wordle — ~13,000→~2,000 list (~5 years), 2,315→2,309 answers, removals, growth figures, client-side code, trademark application, DMCA, action against Worldle, Veterans Day answer reaction — read: full
- [S6] Wikipedia, "The New York Times Strands" — https://en.wikipedia.org/wiki/The_New_York_Times_Strands — game jam pitch, concept committee, beta on Mar 4, 2024 — read: full
- [S7] Wikipedia, "The New York Times Spelling Bee" — https://en.wikipedia.org/wiki/The_New_York_Times_Spelling_Bee — no-S rule broken for the 2,500th edition (citing NYT Company, Mar 12, 2025); S again on Sep 2, 2025 and May 29, 2026; daily go-live at 3 AM ET — read: full (re-read in verification)
- [S8] TechCrunch, "RIP Digits, The New York Times' math game" (2023-07-26) — https://techcrunch.com/2023/07/26/rip-digits-the-new-york-times-math-game/ — "limited time beta test" quote; end on Aug 8 — read: full
- [S9] IEEE Spectrum, "This AI Model Can Make Creative Connections Puzzles" (2024-09-05) — https://spectrum.ieee.org/connections-puzzle — Fagliano tests and edits; "more overlap makes a harder puzzle"; LLM pipeline split; LLMs weak on difficulty — read: full
- [S10] Merino et al., "Making New Connections: LLMs as Puzzle Generators for The New York Times' Connections Word Game", arXiv:2407.11240 (2024) — https://arxiv.org/abs/2407.11240 — puzzle generation as PCG requiring a model of the solver; Tree-of-Thoughts method; user study — read: abstract page (full abstract)
- [S11] Puzzmo Blog (Orta Therox), "Puzzmo v1 launch" (2024-04-16) — https://blog.puzzmo.com/posts/2024/04/17/v1-launch/ — dailies 3 weeks ahead, curated 1–2 months; generated games; pool of text files; ~12-step crossword process; scheduling kept apart; archive for subscribers — read: full
- [S12] Puzzmo Blog (Brooke Husic), "Open submissions" (2024-02-05) — https://blog.puzzmo.com/posts/2024/02/05/open-submissions/ — 95/3/16/6/70 outcome table; spec problems; windows every 6–12 months — read: full
- [S13] Puzzmo Blog, "What is it like to construct Puzzmo Cross|words?" (2024-07-31) — https://blog.puzzmo.com/posts/2024/07/31/puzzmo-constructors/ — proofs to constructors; test-solver-driven clue edits; Discord feedback — read: full
- [S14] Puzzmo Blog (Brooke Husic), "Book announcement" (2024-10-25) — https://blog.puzzmo.com/posts/2024/10/25/book-announcement/ — 30 reruns plus 10 exclusives; credit counts; pay on acceptance; 2-year exclusivity; date-locked puzzle queued ~2 years — read: full
- [S15] Puzzmo Blog (Orta Therox), "Today grid, version two" (2025-01-06) — https://blog.puzzmo.com/posts/2025/01/06/today-grid-two/ — 11 public games then; ordering by recency; avoiding similar items in a row — read: full
- [S16] Puzzmo Blog (Zach Gage), "Missing Link" (2025-07-03) — https://blog.puzzmo.com/posts/2025/07/04/missing-link/ — experimental limited run with an end date; generator ensures no dead ends; hint philosophy — read: full
- [S17] Puzzmo Blog (Brooke Husic), "Minis" (2025-10-01) — https://blog.puzzmo.com/posts/2025/10/01/minis/ — 30-day mini-crossword "course"; 700+ Cross|words — read: full
- [S18] Puzzmo Blog (Brooke Husic), "Midis of 2025" (2025-12-19) — https://blog.puzzmo.com/posts/2025/12/19/xwords-2025/ — 800+ midis from ~200 creators; best-of list with free replays — read: full
- [S19] Puzzmo Blog, "Jacob's Favorite Circuits" (2026-03-26) — https://blog.puzzmo.com/posts/2026/03/26/jacobsfavoritecircuits/ — ~800 hand-designed Circuits; no way to search for "best" — read: full
- [S20] Puzzmo Blog, "The Making of Circuits Royale" (2025-09-08) — https://blog.puzzmo.com/posts/2025/09/08/the-making-of-circuits-royale/ — 33-day launch companion; Claude-assisted; LLM-judge prompt iterated 12+ times — read: full
- [S21] Puzzmo Blog (Orta Therox), "12 Months of Claude" (2026-07-03) — https://blog.puzzmo.com/posts/2026/07/03/twelve-months-of-claude/ — verification as the activation energy; "1.x" team productivity — read: full
- [S22] Puzzmo Blog, "Daily Challenge Release" (2026-10-19) — https://blog.puzzmo.com/posts/2026/10/19/daily-challenge-release/ — 2/4/6-puzzle challenge; one streak with recovery; scaling problems with more games — read: full
- [S23] Puzzmo Blog, "All Games Release" (2026-10-26) — https://blog.puzzmo.com/posts/2026/10/26/all-games-release/ — 5→17 games; playlist; repeated exposure "works" — read: full
- [S24] Beebom, interview with Thomas Snyder, Principal Puzzle Master at LinkedIn Games (2026) — https://beebom.com/puzzle/linkedin-games-thomas-snyder-interview/ — human authors plus editor; easy Mondays, harder weekends; upcoming thousandth editions; view on AI — read: full
- [S25] Entrepreneur, "He's LinkedIn's First Puzzlemaster…" (2026) — https://www.entrepreneur.com/business-news/heres-how-hes-shaping-linkedins-puzzle-game — 80% next-day return (LinkedIn figure); GMPuzzles feature in Penny Dell — read: full
- [S26] hey.gg, "How James Robinson built Waffle into an unexpected success" (undated) — https://www.hey.gg/blog/wafflegame — "curated" algorithm plus human check; cross-Atlantic word list; ~450–500k daily players; crossovers; AI content "not quite human enough" — read: full
- [S27] Grandmaster Puzzles, "Welcome to Grandmaster Puzzles!" (2012-12-29) — https://www.gmpuzzles.com/blog/2012/12/welcome-to-gm-puzzles/ — weekly difficulty ramp; 9:00 AM PT posting; Master, Expert (3×) and Novice (10×) time standards — read: full
- [S28] Grandmaster Puzzles, "Schedule for Next Week" (2018-09-02) — https://www.gmpuzzles.com/blog/2018/09/schedule-for-next-week-60/ — weekly schedule posts; weekly PDFs; subscriber early access and bonuses — read: full
- [S29] Advent of Code 2025, "About" and the 2025 calendar page — https://adventofcode.com/2025/about — 12 days after ten years of 25; global leaderboard removed; release time chosen for availability; no outside puzzle ideas — read: full
- [S30] Wikipedia, "Matt Gaffney" — https://en.wikipedia.org/wiki/Matt_Gaffney — MGWCC since 2008, Friday posting, Tuesday deadline, monthly difficulty ramp, planned 1,000 weeks ending Aug 6, 2027 — read: full
- [S31] Puzzle Genius, "Introducing Puzzle Weekly" — https://puzzlegenius.org/introducing-puzzle-weekly/ — 28 puzzles a week through Substack; junior and print sections — read: full
- [S32] Quite Vexing (Quiara Vasquez), "Introducing Quite Vexing" and "About" — https://quitevexing.substack.com/p/introducing-quite-vexing and https://quitevexing.substack.com/about — bi-monthly roundups; ~500 crosswords a week (cited figure); full-time editor workload — read: full
- [S33] Penny Publications, home page — https://pennypublications.com — Penny Press and Dell history; puzzles "rigorously edited" in-house — read: full
- [S34] Puzzler Media, "About us" — https://puzzler.com/the-company/about-us — and business page — https://business.puzzler.com/?p=3086 — 90+ titles; 120+ formats; "Wordy (our brand of Wordle)"; open to new puzzle ideas — read: full
- [S35] Kappa Puzzles (kappapuzzles.com), self-description via search result — https://kappapuzzles.com/?p=545 — 60+ titles a month (self-reported) — read: snippet
- [S36] Wikipedia, "Nikoli (publisher)" — https://en.wikipedia.org/wiki/Nikoli_(publisher) — quarterly magazine; "culture independent" logic puzzles — read: full
- [S37] Puzzled Pint, "About" — https://puzzledpint.org/about/ — monthly second Tuesday; 3,653 people, 79 locations, 15 countries (2019) — read: full
- [S38] Puzzled Pint, "Editing and Testing Process" — https://puzzledpint.org/volunteering/write-puzzles/editing-and-testing-process/ — scheduling ≥3 months ahead; HQ, international and team playtests; numeric targets; QC at 3 weeks, final check at 2 weeks, release at 1 week — read: full
- [S39] Puzzled Pint, "Introduction to Puzzled Pint Authoring" and "Puzzle Authoring Requirements" — https://puzzledpint.org/volunteering/write-puzzles/ and https://puzzledpint.org/volunteering/write-puzzles/puzzle-authoring-requirements/ — international-friendly rules; no red herrings; graduated hints; no property names or logos; CC BY-NC-SA — read: full
- [S40] Puzzlord (Galactic Puzzle Hunt), README and `puzzle_editing/status.py` — https://github.com/galacticpuzzlehunt/puzzlord — puzzle status pipeline including Testsolving, Factcheck, Deferred, Dead; spoiler-safe codenames — read: full
- [S41] Claude Help Center, "Use Explore to find and make your own artifacts" — https://support.claude.com/en/articles/18944521 — Everyone is Anthropic-picked; what public viewers can't do; copies lack saved data — read: full
- [S42] Claude Help Center, "Create a Claude profile and choose a username" — https://support.claude.com/en/articles/18519800 — up to 100 profile artifacts; 20 collections / 100 artifacts; safety check; "Update to latest version"; earlier version shown until passed; counts on profile — read: full
- [S43] Claude, "Explore artifacts" announcement — https://claude.com/resources/articles/explore-artifacts — "small exhibition", invited creators, beta, EU and UK limits — read: full
- [S44] Claude Help Center, "What are artifacts and how do I use them?" — https://support.claude.com/en/articles/17153992 — db storage limit 100 MB / 25,000 documents — read: full
- [S45] Internal: `research/platform/types-and-explore.md` and `research/platform/capabilities-and-rules.md` (2026-12-10) — local date rule; `hot.snapshot`; `localStorage` for public viewers; no MCP view counts; "Based on" behaviour; open tests — read: full
- [S46] Internal: `research/algorithms/word-puzzles.md` §3 (daily rotation) and `research/atlas/narrative-meta-progression.md` (seasonal events, FTC dark patterns, Advent of Code trademark) — read: full
- [S47] Wikipedia date tables: "Chinese New Year", "Ramadan", "Eid al-Fitr", "Passover", "Rosh Hashanah", "Yom Kippur", "Diwali", "Hanukkah", "Mid-Autumn Festival", "Nowruz", "Solstice" (UTC table), "Solar eclipse of August 2, 2027", "Perseids" — https://en.wikipedia.org/wiki/Chinese_New_Year (and the matching article URLs) — all 2027 dates and times used in §F — read: full (date rows)
- [S48] Wikipedia: "2027 FIFA Women's World Cup", "2027 Rugby World Cup", "2027 Cricket World Cup" — https://en.wikipedia.org/wiki/2027_FIFA_Women%27s_World_Cup (and matching URLs) — event windows — read: full
- [S49] Wikipedia observance pages: "World Logic Day", "Pi Day", "National Puzzle Day", "Crossword", "Talk Like a Pirate Day", "Day of the Programmer", "World Emoji Day", "Ada Lovelace Day" — https://en.wikipedia.org/wiki/World_Logic_Day (and matching URLs) — fixed or rule-based observance dates; crossword first published Dec 21, 1913 — read: full
- [S50] United Nations, "List of International Days and Weeks" — https://www.un.org/en/observances/list-days-weeks — UN and UNESCO day dates used in §F — read: full
- [S51] Computed in this session: Python 3 `zoneinfo` (IANA tzdata) for 2027 DST changes; the Anonymous Gregorian computus for Easter; nth-weekday rules for Mother's and Father's Day, Thanksgiving and bank holidays; weekday lookups. The rules themselves (e.g. US Thanksgiving is the fourth Thursday of November; Mothering Sunday is three Sundays before Easter) are standard conventions that I applied; no web page was checked for them — reproducible — read: n/a (computed). Verification re-ran all of these in Python 3 `zoneinfo` and added the Dershowitz–Reingold arithmetic Hebrew calendar. That gave 15 Nisan 5787 = Thu Apr 22, 2027; 1 Tishri 5788 = Sat Oct 2; 10 Tishri = Mon Oct 11; 25 Kislev 5788 = Sat Dec 25, 2027, with the 8th day on Jan 1, 2028. It also converted the 2027 March equinox (20:25 UTC) to Tehran time (23:55, Mar 20) to apply the Nowruz noon rule
- [S52] Wikipedia, "Sudoku" — https://en.wikipedia.org/wiki/Sudoku — Nikoli claims trademark rights to "sudoku" in Japan — read: full
- [S53] Search-result summaries of Daily Hampshire Gazette (2026-08-25) and Berkeleyside (2021-07-11) on NYT constructor pay — https://gazettenet.com/2026/08/25/a-rare-feat-florence-crossword-fan-cracks-the-new-york-times-with-first-published-puzzle/ and https://www.berkeleyside.org/2021/07/11/meet-the-bay-area-word-nerds-that-make-new-york-times-crosswords — $500/$750 daily; $1,500/$2,250 Sunday; 200+ submissions a week (Berkeleyside, 2021) — read: full (both pages opened with curl during verification on 2026-12-10)
- [S54] Search-result summary, puzzculture.com — https://puzzculture.com/tag/brooke-husic/ — later Puzzmo Open Submission Week, Dec 29 – Jan 5 — read: snippet
- [S55] Search-result summaries on Murdle (Arkansas Business; Macmillan and Profile Books listings) — https://www.arkansasbusiness.com/article/gt-karber-murdle-success/ — free daily puzzles on murdle.com, then 100-puzzle books — read: snippet
- [S56] Internal: `YOL-HARITASI.md` (roadmap v2.1, 2026-12-10) — §7 template Definition of Done; §8 post-research cadence; hypothesis 5 (algorithmic generation, Claude for text); series names — read: full
- [S57] LinkedIn Help, Games FAQ — https://www.linkedin.com/help/linkedin/answer/a6284860 — games overview (read in full); the "midnight PT" release time comes from a search summary of https://www.linkedin.com/help/linkedin/answer/a6863543 — read: full / snippet
- [S58] USPTO Trademark Status & Document Retrieval (TSDR), WORDLE, serial no. 97248806 — https://tsdr.uspto.gov/statusview/sn97248806 — owner The New York Times Company; filed Feb 1, 2022; registered Nov 4, 2025, Reg. No. 8007319; status "LIVE/REGISTRATION/Issued and Active"; class 41 (website and online word games) — read: full (page generated 2026-12-10; added in verification)
- [S59] Matt Gaffney's Weekly Crossword Contest, home page — https://xwordcontest.com/ — MGWCC #966 dated Saturday Dec 5, 2026, "Week 1 of 4 in December"; "posted every Friday afternoon" — read: full (added in verification)
- [S60] Nikoli, "Sudoku" pages (Japanese and English) — https://www.nikoli.co.jp/ja/puzzles/sudoku/ and https://www.nikoli.co.jp/en/puzzles/sudoku/ — 「数独(SUDOKU)」はニコリの登録商標です ("Sudoku is a registered trademark of Nikoli"); "'Sudoku' is a Nikoli registered trademark in Japan, so the other companies call it 'Number Place'" — read: full (added in verification)
- [S61] Wikipedia, "Nowruz" and "Solstice" (equinox and solstice UTC table) — https://en.wikipedia.org/wiki/Nowruz and https://en.wikipedia.org/wiki/Solstice — 2027 equinox 20:24:18 UTC Mar 20; Tehran-noon rule for 1 Farvardin; 2027 solstices Jun 21 14:11 and Dec 22 02:43 UTC; Dec 21, 2026 20:50 UTC — read: full (date rows; added in verification)
- [S62] Puzzler Business, home and "About us" — https://business.puzzler.com/ and https://business.puzzler.com/about-us/ — "over 120 puzzle formats"; "Wordy" listed as a format; "50 years of expertise" — read: full (added in verification; puzzler.com itself returned a bot challenge)
- [S63] Puzzlord source, `puzzle_editing/status.py` (raw) — https://raw.githubusercontent.com/galacticpuzzlehunt/puzzlord/master/puzzle_editing/status.py — 25 named statuses from INITIAL_IDEA to DEAD, including TESTSOLVING, NEEDS_FACTCHECK, DEFERRED — read: full (added in verification)
- [S64] The New York Times, Capture URL check — https://www.nytimes.com/ca/games/capture → 301 to /games/capture → 302 to https://www.nytimes.com/crosswords; the NYT Games menu (Dec 10, 2026) lists no Capture — read: full (HTTP check; added in verification)

---

## Verification log

_Adversarial fact-check, 2026-12-10. Every source below was re-opened with curl and read in full unless marked otherwise. WebSearch was unavailable during verification (budget exhausted), so no new search-only leads were added. Date arithmetic was re-run in Python 3._

| # | Claim | Verdict | Evidence |
|---|---|---|---|
| 1 | NYT: about 35 external testers for all games, who get puzzles 3–4 weeks ahead; Wordle editor works in week-long batches about a month ahead, about 2 h a week for 7 words | **Confirmed** (dated: a March 2024 snapshot; the panel started spring 2023) | [S2] CNN text verbatim: "around 35 testers for all NYT Games… about three to four weeks in advance"; "week-long batches, about a month in advance… around two hours a week setting up the seven words" |
| 2 | Liu makes a week of Connections boards at a time, three weeks ahead; Bennett's feedback first, then testers | **Confirmed with nuance**: the batch and lead time are verbatim; the order is only implied ("even more feedback") | [S1] |
| 3 | Puzzmo builds code-generated dailies 3 weeks ahead and schedules curated games 1–2 months ahead; as of Apr 2024, everything but the crossword was generated from a pool of text files | **Confirmed** | [S11] verbatim ("We build dailies 3 weeks in advance…"; "Aside from the Crossword, all our games are generated by computers"; "piles of text files") |
| 4 | Open Submission Week Jan 2–9, 2024: 95 submissions; 3 accepted / 16 revise / 6 decline + invite / 70 declined; max 26.3% (25 puzzles) | **Confirmed** (89 solo + 6 collab; open only to never-paid constructors) | [S12] |
| 5 | Puzzmo pays on acceptance, holds 2-year exclusivity; a date-locked crossword waited about 2 years for Oct 30 | **Confirmed** (exclusivity runs "two years from acceptance"; reprint royalties) | [S14] |
| 6 | Profile: up to 100 artifacts; 20 collections / 100 artifacts across them; updates need "Update to latest version" and re-check; visitors see the old version until it passes | **Confirmed**. Added: profiles and adding/updating artifacts need **Ultra**; templated types (decks, designs) leave the profile until updated | [S42] (article "Updated today") |
| 7 | Explore Everyone: viewers can't ask Claude, use connected apps, download, use live features, save or comment; public copies lack saved data | **Confirmed in substance; quote corrected**. The "Copies from the public page…" sentence isn't in the current article; the current wording is quoted in §10 | [S41][S42] |
| 8 | Digits beta Apr 10 – Aug 8, 2023; Pips beta Apr 18 → launch Aug 18, 2025; Capture beta Dec 15, 2025 → discontinued Feb 27, 2026; Strands beta Mar 4, 2024 → full game late June 2024 | **Confirmed** for Digits (TechCrunch: "last… August 8"), Pips, Strands. **Capture: downgraded to M.** Wikipedia cites only the game page for the beta and nothing for the end date; the NYT URL now redirects to /crosswords | [S3][S6][S8][S64] |
| 9 | AoC 2025: 12 puzzles instead of 25 after ten years; global leaderboard removed over stress and abuse incl. DDoS | **Confirmed** (12-day calendar; puzzles end mid-December; "registered trademark in the United States") | [S29] |
| 10 | Puzzled Pint: scheduled ≥3 months ahead; 10–15 playtests over two rounds; difficulty bands 1.5–2.5 / 2.5–3.5 / 3.5–4; fun > 2.5; QC 3 weeks, final check 2 weeks, cities 1 week | **Confirmed; one wording fix**: "often have 10–15 playtests" describes what happens, not a target, so §D now says so | [S38] |
| 11 | Wordle list 2,315 → 2,309; Shah filtered ~13,000 → ~2,000 (~5 years); NYT trademark application, DMCA, action against Worldle | **Partly corrected.** 2,315, the seven removals and the Shah figures are confirmed. 2,309 downgraded to M: 2,315 − 7 = 2,308, and the figure dates from a Dec 2023 NYT analysis. **The trademark is now registered** (US Reg. 8,007,319, Nov 4, 2025), not just applied for | [S5][S2][S58] |
| 12 | 2027 dates: LNY Sat Feb 6; Easter Sun Mar 28; Eid al-Fitr ~Mar 9–11; Passover sunset Apr 21 – nightfall Apr 29; eclipse Mon Aug 2; Diwali Fri Oct 29; US Thanksgiving Thu Nov 25; Hanukkah sunset Dec 24 – nightfall Jan 1, 2028; US DST Mar 14 / Nov 7; UK and EU Mar 28 / Oct 31 | **Confirmed.** Wikipedia tables plus independent computation (computus, nth-weekday, `zoneinfo`, Hebrew calendar). Passover's Apr 29 end is the 8-day diaspora observance; in Israel it ends at nightfall Apr 28 | [S47][S51] |
| 13 | MGWCC weekly every Friday since Jun 6, 2008; difficulty rises through each month; ends after exactly 1,000 weeks on Aug 6, 2027 | **Partly corrected.** Start date, Friday posting, monthly ramp and the "exactly 1,000 weeks" plan are confirmed. Aug 6, 2027 conflicts with the issue count: #966 is dated Dec 5, 2026, so #1,000 lands about Jul 30, 2027 | [S30][S59] |
| 14 | Puzzmo: 5 games at launch, 17 by Oct 2026; Daily Challenge (Oct 19, 2026) of 2/4/6 puzzles with a site-wide streak recoverable by 3 days in a row | **Confirmed with nuance**: "one prominent streak for the whole site"; other, less prominent streaks also exist | [S22][S23] |
| A | NYT constructor pay $500/$750 daily, $1,500/$2,250 Sunday | **Confirmed**; both pages now read in full (were snippet-only). Still M: secondary press, not an NYT page | [S53] |
| B | Puzzled Pint content license CC BY-NC-SA 4.0 | **Confirmed**; it applies from submission, not only after the event | [S38] |
| C | Nikoli holds "sudoku" trademark rights in Japan | **Confirmed and strengthened**: Nikoli's own site calls it a registered trademark in Japan | [S52][S60] |
| D | Puzzler: 90+ titles, 120+ formats, "Wordy (our brand of Wordle)" | **Partly confirmed**: 120+ formats and "Wordy" are on the business site; "90 titles" and the quoted phrase are unverifiable today (bot challenge) | [S34][S62] |
| E | Artifact db limit 100 MB / 25,000 documents | **Confirmed** ("whichever it reaches first") | [S44] |
| F | Spelling Bee: no-S rule broken for the 2,500th edition (Mar 12, 2025) | **Confirmed, with a correction**: S also appeared on Sep 2, 2025 and May 29, 2026 | [S7] |
| G | 2027 March equinox and Nowruz Sat Mar 20 | **Corrected**: equinox Sat Mar 20 20:25 UTC is 23:55 in Tehran, after noon, so Nowruz (1 Farvardin) is **Sun Mar 21** in Iran | [S61][S51] |
| H | Vertex "ran since at least 2020" | **Corrected**: launched June 2019 per the same article's history section | [S3] |
| I | Other spot checks | **Confirmed**: Puzzled Pint second Tuesday and 3,653 / 79 / 15 (Jul 9, 2019) [S37]; NYT crossword Mon→Sat ramp, Sunday "Wednesday or Thursday", only Christmas and April Fools' routinely marked, Mini 5×5 / 7×7 Sat [S4]; Waffle ~450k → 500k daily, "curated", "dilly", AI "not quite human enough" [S26]; GMPuzzles 9:00 AM PT and 3× / 10× time standards [S27]; LinkedIn "80%… return the following day" (company figure) [S25]; Puzzmo 11 public games (Jan 2025) [S15], 700+ Cross\|words and 30-mini course [S17], 800+ midis / ~200 creators [S18], Circuits Royale Jul 23 → Aug 25 (33 days) [S20], "verification phase" and "1.x" quotes [S21]; Puzzlord 25 statuses [S63]; the 2027 FIFA Women's World Cup (Jun 24 – Jul 25), Rugby World Cup (Oct 1 – Nov 13) and Cricket World Cup (Oct 2 – Nov 21) windows [S48]; 2027 solstice times [S61] | various |

**Code check.** The report has no executable code. The YAML backlog card in §E parses with PyYAML (its `date_lock` loads as a date). The pick-next score formula gives 27.0 for the example card ((4+4+5+5) × 3 ÷ 2). No bugs found.

**Unverifiable in this pass:** Kappa's "60+ titles a month" [S35] (site behind a bot challenge); LinkedIn's midnight-PT release time [S57]; the exact Capture and Zorse end dates; the Puzzler quote "our brand of Wordle"; the later Puzzmo submission window [S54] (snippet).

## Gaps

- **Plan dependency not addressed in the playbook.** The cadence in §C–§E assumes the account can keep adding and updating profile artifacts. That needs an **Ultra** plan, and on Pro or Max updates are blocked [S42]. The playbook needs a contingency: what happens to the Drop model if updates are blocked?
- **No discovery or traffic model.** Profiles and Explore artifacts are kept out of search-engine indexes, and Explore and profiles aren't on Claude Mobile [S41][S42]. The brief's cadence choices (steady drops versus standout flagships) can't be grounded without a traffic-source assumption. See Open question 1.
- **Puzzle-magazine production (Penny Press, Dell, Kappa) is still thin.** Lead times, constructor specs and editing steps rest on home pages and one snippet [S33][S35]. Open question 6 stands.
- **Newsletter creators:** two examples ([S31], [S32]) and no cadence or subscriber-retention data. Consider adding Substack-based puzzle newsletters with published schedules.
- **Daily-site cadence data beyond Waffle, GMPuzzles and LinkedIn** (e.g., release-time conventions and archive policies across indie dailies) is not covered.
- **Tester recruitment for a solo program** (Open question 7) has no researched source.
