# Puzzle game market and sub-genres, 2023–2026: size, growth, audiences, and what it means for short web artifacts

_Scope: mobile puzzle market (IAP revenue, downloads, sub-genre split), web and newspaper daily puzzles (adds data to `content-strategy-calendar.md`), demographics and play times, the Steam "Puzzle" tag and thinky indies, and the notable hits of 2024–2026. The report ends with a ranked sub-genre table and what it means for @puzzle's short web artifacts · Researched 2026-12-10 · Confidence legend: **H** = primary source read in full, or our own reproducible measurement; **M** = a reputable secondary source read in full, a primary-source chart read by eye, or a vendor's claim about itself; **L** = a single weak source, or a figure seen only in a search snippet. **[snippet]** = seen only in a search-result snippet, page not opened. **[I]** = our own inference or arithmetic from cited numbers._

> **Read with:** `content-strategy-calendar.md` covers NYT Games 2024 figures, the history of NYT and Puzzmo testing, LinkedIn's release mechanics, Waffle and Wordle growth, the WORDLE and "sudoku" trademarks, and the 2027 calendar. `ai-galleries-landscape.md` covers AI game galleries, the mechanics of Claude Explore, and itch.io counts. Those facts are not repeated here. This file adds the **market numbers** behind those choices [S49][S50].

## TL;DR

1. **For @puzzle, the evidence favours one-rule, instant-retry puzzles on one screen:** logic grids, sort, arrow/unblock, tile pairing and single-case deduction. Avoid **match-3 and merge**, which earn through long metagames and live-ops that one artifact cannot carry. Treat every product name in this report (Block Blast, Pixel Flow, Royal Match…) as off-limits; Tetris® and WORDLE are registered marks [S5][S49] (§7–8).
2. **Puzzle is mobile's #2 genre by revenue and #1 by downloads, and revenue is still growing.**
   - Sensor Tower (ST) puts 2025 puzzle IAP at **+14%** [S1] (H), about **$14.4B gross** per a summary of the same report [S3] (M).
   - In Q3 2026 puzzle made **$4.14B (+13%)**, effectively tied with strategy at $4.15B (−20%), and was the most-downloaded genre at **2.59B (+8%)** [S10] (M).
3. **The growth is not in match-3.** Match-swap is about half of puzzle IAP but flat: about $4.8–5.3B in 2025, roughly ±1% [S5][S7] (M). The new money came from [S5][S7][S8] (M):
   - **Merge-2:** +80–95% in 2025, and +74% again in H1 2026.
   - **Sort, screw and block together:** about $0.7B, +222%.
4. **Install-led waves now turn over in months:**
   - block placement: #1 worldwide by downloads in 2025 [S1]
   - colour sort: #20 by US IAP in January 2026 [S1]
   - arrow/unblock: three June 2026 top-10 titles, about 25M installs a month for the leader, mostly from India [S15][S16][S17]. **By November 2026 none of the three was in AppMagic's top 20** [S59] (corrected in verification).
   - cat-themed logic grid: 10.1M installs in about its first month [S15]. Its rule is **region placement** (one cat per coloured region, row and column, no two touching), not number placement [S58]. It still made about 12M installs in November 2026 (#7) [S59] (corrected in verification).

   The block leader's monthly installs fell from over 26M in March 2026 to under 14M in June. These are AppMagic estimates [S15]. Sensor Tower still had it in the worldwide top 5 for June [S17] and at #3 for Q3 [S10]. By November it was back to **23.2M (#2)** [S59] (M; corrected in verification). Block placement is durable; the arrow wave was the short one.
5. **The daily puzzles platforms add are mostly logic, not word.**
   - **NYT:** Pips launched Aug 18 2025 [S49] and reached **612M plays** by year end [S21] (M).
   - **LinkedIn:** 6 of its 9 games are logic or maths grids. LinkedIn claims **84–86%** of players of LinkedIn Games as a whole return the next day; the figures are not for single games [S23][S24][S25] (H as claims).
6. **Word is huge on the web but small and shrinking as mobile apps.**
   - **Web:** NYT counted **4.2B Wordle plays** in 2025, down from 5.3B in 2024 [S21][S22] (M). NYT's total held at about 11.2B, so its other games grew roughly **+21%** [I].
   - **Mobile:** word apps made **$270M in 2025, and declining** [S6] (H as AppMagic's claim).
7. **Puzzle is the most "regular" genre for US women and older players.**
   - **ESA** [S31] (H): played regularly by **59%** of US players aged 8+, **71% of females vs 49% of males**, and **74% of Boomers/Silent**.
   - **ST** [S1] (H): **NYT Games is the #1 app among US Android users aged 55+**.
8. **Session length depends on the surface.** Mobile median is **5–6 min** [S33] (H). Web gamers most often play **11–20 min across 2–3 games** [S37] (M). CrazyGames' US browser average is **30 min**, peaking at 1 pm ET [S35] (M). Its genre split (hypercasual ~79%, puzzle ~21%) is reported in two incompatible ways, and the primary is paywalled (§4; L).
9. **Steam (our own measurement) [S39] (H, ±50 per year):**
   - Puzzle-tagged releases rose from about **650 (2016)** to **3,950 (2025)** and about **5,700 (2026)**.
   - Their share fell to **18.4%** as all releases jumped **+65%** in 2026.
   - The best-reviewed recent puzzle games are deduction and "thinky" games, such as The Roottrees are Dead (96% of 5,315 reviews) [S40]. The breakout is Blue Prince, with 2M+ players [S43].
10. **In decline:** hidden object (**$300M**) [S6], match-2 blast (**downloads −32%**) [S7], and mobile word games. **Trivia and jigsaw have no public market figures** anywhere we could read; treat their size as unknown.
11. **Estimates of the 2025 puzzle market differ by about 75% depending on the tracker:** $14.4B (ST, gross) [S3], about $10B (Naavik on ST data) [S5], **$8.2–8.7B** (AppMagic, *net*, casual only) [S6][S7]. Never mix trackers in one comparison.
12. **Paywalled and only seen through public summaries:** ST Game IQ sub-genre tables, AppMagic premium, Newzoo, data.ai and full GameRefinery reports. Each number taken from them is marked.

## Findings

### 1. How to read the numbers: trackers, gross vs net, taxonomies

Puzzle-market figures in the trade press come from a handful of app-intelligence vendors. They disagree because they measure different things.

| Source (year measured) | Puzzle IAP 2025 | Gross or net | Scope | Ref | Conf. |
|---|---|---|---|---|---|
| Sensor Tower, *State of Gaming 2026* (as summarised) | $14.4B | gross (ST's convention: "inclusive of any percent taken by the app stores") | ST Game IQ "Puzzle" genre, iOS + Google Play | [S3], convention per [S2] | M |
| Naavik analysis of ST data | ~$10B, +14% | gross (ST basis) | puzzle sub-genres Naavik tracks | [S5] | M |
| AppMagic blog "Puzzles in 2026" | $8.7B; 7.3B downloads | net (the blog does not say so; net is AppMagic's documented default: platform fees excluded, taxes included [S53]) | "casual" puzzles | [S6] | H (as AppMagic's claim) |
| AppMagic Casual Games Report 2025 (summary) | $8.2B, +7.6%; downloads +9.9% | net | casual puzzle | [S7] | M |

Notes:

- **Converting net to gross.** Stores take a commission, so dividing a net figure by about 0.7 gives a rough gross figure. $8.7B net ÷ 0.7 ≈ $12.4B gross [I]. That is still below ST's $14.4B, so taxonomy accounts for the rest of the gap: "casual" puzzle versus ST's broader "Puzzle", which includes, for example, riddle and physics games.
- **The same vendor can disagree with itself across reports.** AppMagic puts block-puzzle IAP at $213M in one report [S7]. Naavik, using ST data, puts it at about $183M [S5].
- **Rule for this project:** quote a growth rate together with its tracker, and compare only within one tracker [I].
- **The trackers are no longer independent companies** (added in verification). Sensor Tower bought data.ai in 2024 and its "chief rival" AppMagic in May 2026. It says AppMagic will continue as its product for smaller businesses [S54] (M). So "data.ai" figures after 2024 are Sensor Tower figures. AppMagic and ST still use separate models and still disagree (§2).
- **AppMagic appears both net and gross in the press.** Its default is net [S53]. PocketGamer.biz's H1 2026 genre analysis quotes AppMagic **gross** player spending [S9]. Check which one each article uses.
- **Newzoo and data.ai:** we found no public 2024–2026 puzzle revenue figures from either. The only Newzoo figures we could read are second-hand: in 2024, 72% of online women and 81% of online men played, and women were 45% of players [S51] (M).
- **GameRefinery (Liftoff):** paywalled. Only Liftoff's public highlights are used [S19].

### 2. Mobile puzzle market: size and trend, 2024 → 2026

**2024 (ST, full PDF read) [S2] (H)**

- **Revenue and downloads:**
  - Puzzle was the #3 genre by consumer spend at **$12.2B gross**, behind strategy ($17.5B) and RPG ($16.8B).
  - ST describes puzzle as "showcasing robust monetization despite declining downloads".
  - Puzzle and simulation each took **20% of all mobile game downloads**; puzzle downloads fell **3%**.
- **Leading sub-genres** (ST's own taxonomy):
  - **Match Swap** was **8.67% of all mobile-game IAP** (#1 title: Royal Match).
  - **Match Merge 2** was 1.50% (Travel Town).
  - By share of *all* game downloads: **Riddle 3.43%** (Brain Test), **Physics 1.77%** (a nuts-and-bolts screw game), Match Swap 1.61%.
  - By share of time spent: Match Swap **3.96%**, Match Pair **1.52%** (a tile-matching game).
  - ST named **Puzzle | Sort** and **Puzzle | Physics** as 2024's breakout sub-genres for download growth.
- **Concentration and age of games:**
  - The top 3 puzzle games took only **9.7% of puzzle downloads**, and **85.7%** went to games outside the top 20. The long tail is huge.
  - **59.2%** of puzzle downloads went to games more than two years old.
  - Revenue is far more concentrated. The top 3 took **34.6%** of IAP, ranks 4–20 took **33.5%**, and the rest **31.9%**.
  - **91.5%** of puzzle IAP came from games more than two years old.

**2025 [S1] (H unless noted)**

- **Overall:**
  - Puzzle IAP grew **14%**. Only strategy grew faster (+20%).
  - In dollars, puzzle's IAP grew by **+$706M in Europe, +$604M in North America and +$321M in Asia**. ST writes: "Puzzle posted strong gains, especially in Europe, with Royal Match reaching the top spot and Gossip Harbor delivering the largest uplift."
- **Downloads:** "Strategy was the only genre to grow downloads across Asia, North America, and Europe… All other genres saw downloads declines across major regions, especially Lifestyle, Simulation, and Puzzle."
- **Merge events inside match-3 games:** ST tracked **11 games and 180 events**. **75%** of them lifted revenue, with an average impact of **+15%** over an average **14 days**. This is merge growth leaking into match-3 live-ops.
- **Where the ad impressions went:**
  - Puzzle games' share of ad-network impressions grew about 40% year on year, to roughly **30% of global ad exposure**.
  - Match Pair, Sandbox and Match Merge 2 each received **3x+** their average share.
  - Puzzle is now one of the heaviest advertisers, which raises acquisition costs for anyone chasing the same players [I].
- **Market total for context:** total mobile-game IAP was **$81.75B (+1.3%)** and downloads were **50.41B (−7.2%)** [S3] (M). Puzzle grew roughly ten times faster than the market as a whole [I].
- **Retention benchmark** (M): Game World Observer reports **D7 retention of 14.9%** for the top-25 casual games in December 2025 [S4].

**2025 sub-genre split.** The most detailed public breakdowns come from Naavik (ST data) [S5] and AppMagic (via Mobidictum) [S7]. Both are M: the analysts' figures were read in full, but the underlying data is paywalled.

| Sub-genre (generic) | Naavik / ST basis, 2025 | AppMagic net, 2025 | Notes |
|---|---|---|---|
| Match-swap (match-3) | ~$5.3B, +1%, **54%** of puzzle IAP | $4.8B; 811M downloads (−8%) | AppMagic H1 2026: **1 of 120** new match-3 games reached $100K in a month (0.8%) [S8]; in 2025, 4 of 367 [S7] |
| Merge-2 | ~$1.7B, **+95%**, 17% share; ~60% of puzzle's YoY increase | $1.4B (+80%); 507M downloads (+9%) | Gossip Harbor holds 33% of merge-2 revenue and tripled in 2025 [S7] |
| Match-2 "blast" | — | $466M (+0.8%); downloads **−32%** | DoF: the last blast game to pass $40M lifetime was released in 2020 [S12] |
| Sort | ~$280M (+176.4%), **5th-largest** puzzle sub-genre; ~1B downloads, second only to match pair | $279M (doubled) | The top sort title had an **Android** CPI of about **$0.50** in early 2025, from a case study Naavik cites; the earlier "US CPI" wording was wrong [S5] (corrected in verification) |
| Screw / pin (physics) | >$206M (revenue doubled); downloads ~399M (−12%) | $177M (doubled) | Leading title's US D30 retention ≈ **17%** [S5] |
| Block | ~$183M, IAP **+2,900%**, downloads +39.4%; one title ≈ 75% of it | $213M (**10x**) | Block Blast had **no IAP** through 2025, earning from ads only [S11], so this line under-counts block's popularity. By December 2026 its store listings show IAP: US App Store subscriptions at $4.99 a week, $9.99 a month and $49.99 a year, and "In-app purchases" on Google Play [S56][S57] (corrected in verification) |
| Sort + screw + block | ~$0.7B, **+222%**, 7% share | — | — |
| Match pair / tile / mahjong | ~1.1B downloads, the largest sub-genre by downloads | — | No IAP figure found |
| Word | declined (revenue and installs) | **$270M**, declining [S6] | — |
| Hidden object | declined (revenue and installs) | **$300M**, declining [S6] | — |
| Merge-3 ("Match Merge 3") | declined | — | — |

Two more AppMagic data points [S6] (H as AppMagic's claim):

- Monthly match-3 downloads fell from about **90M to about 70M**.
- **Sort has overtaken blast for third place** among casual puzzle sub-genres.

**2026 so far**

- **H1 2026, AppMagic net** [S8] (M):
  - Puzzle made **$4.9B**, **44% of casual-game earnings**.
  - Match-3 made $2.5B, down less than 1%, but its downloads rose **+10%**.
  - Merge made **$1.3B (+74%)**, with downloads +24%.
  - Gossip Harbor passed **$100M net in a single month** for the first time in March 2026 and made more than $0.5B in H1. Tasty Travels made $127M net in H1, and AppMagic attributes much of its rise to user acquisition.
  - Royal Kingdom was the fastest-growing top-10 match-3 game, at **+188%**.
- **H1 2026, AppMagic gross** [S9] (M):
  - Puzzle made **$7.6B (+20%)**, the #2 genre behind strategy at $9.1B (−4%).
  - **The US is 48% of puzzle revenue.**
  - Gossip Harbor overtook Candy Crush Saga to rank #2 in the genre.
- **H1 2026, Sensor Tower gross** (*Gaming Digital Market Index*, via PocketGamer.biz) [S55] (M; added in verification):
  - Strategy made **$9.3B** (about −5%) and puzzle **$8.1B** (nearly +20%). The gap narrowed from about $3B to $1.2B.
  - **Downloads fell in every genre**, about −12% overall, to 24B.
  - **Puzzle led worldwide game ad spend with a 33% share**, ahead of strategy at 21%.
  - Lifestyle and puzzle together supplied 74% of installs and 53% of playtime, but only 34% of spend.
- **June 2026** [S16] (M): puzzle had its **fifth-best month in mobile history, +18% YoY**. Royal Match grossed **$146.2M**.
- **Q3 2026, ST via WN Hub** [S10] (M):
  - Puzzle IAP was **$4.14B (+13%)** against strategy's $4.15B (−20%). ST credits mainly merge: Gossip Harbor +69%, Tasty Travels +300%.
  - Puzzle downloads were **2.59B (+8%)**. Puzzle and sports were the only top-10 genres to grow downloads.
  - Q3 download chart: Block Blast #3, **Arrow Puzzle #5 (↑9)**, **Brain Puzzle 2: Logic Twist #10 (↑26)**.

**Reading the trend** [I]:

- Puzzle revenue has grown about **8–20% a year** through 2025–2026, depending on the tracker: ST +14% (2025) and +13% to +20% (2026 periods); AppMagic casual puzzle only **+7.6%** net in 2025 [S7] (corrected in verification; the earlier text said "13–20% on every tracker").
- Downloads were falling in 2024–2025. In 2026 the trackers disagree:
  - Sensor Tower's H1 2026 index says downloads fell in **every** genre [S55].
  - AppMagic has match-3 downloads +10% and merge +24% in H1 [S8].
  - ST has puzzle downloads **+8% in Q3** [S10].

  A 2026 upturn is therefore only shown for Q3 on ST (corrected in verification). Arrow and logic games, cheap to install and earning mostly from ads, led it.
- Revenue keeps concentrating in old match-3 and merge-2 franchises. New install waves come and go; the arrow wave had left AppMagic's top 20 by November 2026 [S59].

### 3. Web and newspaper daily puzzles: new numbers (2025–2026)

The 2024 NYT figures, the history of how NYT and Puzzmo test games, and LinkedIn's release mechanics are in `content-strategy-calendar.md` [S49]. New data:

- **NYT Games, 2025 year in games** [S21] (M):
  - "More than **11.2 billion** puzzles solved on New York Times Games this year".
  - Breakdown: Wordle **4.2B**, Connections **1.6B**, Strands **1.5B**, the Mini **1.4B**, Spelling Bee **667M**, Pips **612M**.
  - NYT now publishes a personalised and community "Year in Games" recap in its apps and on the mobile web [S52] (H).
- **Wordle's yearly plays** [S22] (M): **4.8B in 2023, 5.3B in 2024, 4.2B in 2025** (about 11.5M a day).
  - Arithmetic [I], using the 2024 total of 11.1B from [S49]: non-Wordle plays went from about 5.8B (2024) to about 7.0B (2025), roughly **+21%**.
  - Wordle's share of NYT plays fell from about 48% to about 37%.
  - The portfolio of newer games is absorbing Wordle's decline.
- **NYT subscription context** [S20] (H, SEC filing):
  - Q3 2026 ended with **13.22M digital-only subscribers** (13.76M total), **+420K** in the quarter, and digital-only ARPU of **$9.93** per 28-day billing cycle. Press Gazette and TheWrap confirm these figures independently [S67][S68].
  - Quarterly digital-only counts: Q3'25 11.76M → Q4'25 12.21M → Q1'26 12.52M → Q2'26 12.80M → Q3'26 13.22M.
  - **NYT does not report Games subscribers separately.** Games sits inside "bundled and standalone subscriptions… to our Audio, Cooking, Games and Wirecutter products". The often-quoted "1M+ standalone Games subscribers" figure dates from 2022–23 and was seen only in a snippet [S46] (L).
  - NYT's first two-player game, Crossplay, launched in January 2026 and reportedly passed 1M downloads [S47] (L, [snippet]).
- **LinkedIn Games:**
  - Zip launched on Mar 18 2025. The announcement claimed that "**84%** of people who play today will play again tomorrow, and **80%** will still be playing a week from now" [S23] (H as LinkedIn's claim). The figure is for **LinkedIn Games as a whole**, "nearly a year since the launch of LinkedIn Games", not for Zip (clarified in verification).
  - Patches launched on Apr 29 2026, with "millions of members playing every day" and **86%** "returning to play again the next day". This too is stated for LinkedIn Games as a whole [S24] (H as claim).
  - As of October 2026 the line-up was Pinpoint, Crossclimb, Queens, Tango, Zip, Mini Sudoku, Patches, Wend and Sumbreak [S25] (M). Pinpoint, Queens and Crossclimb launched in May 2024.
  - **Six are logic or maths puzzles:** Queens, Tango, Zip, Mini Sudoku, Patches and Sumbreak, a "daily math and logic puzzle".
  - **Three are word games:** Pinpoint, Crossclimb and Wend, a word search.
  - Beebom ran a headline saying LinkedIn "has more logic puzzles than word games", with the puzzlemaster's reasons; only the headline was read [S25] (M).
- **Apple News+** [S26][S27] (H):
  - A crossword and a mini crossword arrived with iOS 17 (US and Canada).
  - **Quartiles** (a word-tile game) launched in May 2024.
  - **Emoji Game** launched in July 2025 (English; US and Canada).
  - Sudoku and a Puzzles scoreboard are also offered. **Apple publishes no usage numbers.**
- **Washington Post** [S28] (M; 2023 data):
  - Its **Game Break** newsletter carries two in-house games and goes out at **9 am PT / 12 pm ET**, "just in time for a coffee break or lunch time".
  - **Two-thirds** of Keyword players return.
  - We found no newer WaPo figures.
- **The Guardian** [S29] (M; 2020 data): a paid Puzzles app at £3.49 a month, 15 crosswords a week, and 15,000+ archived puzzles. We found nothing newer.
- **Puzzmo** (Hearst) [S30] (M; 2023): launched with a gated intake of new players and a subscription for extras. **It publishes no subscriber or player counts.**
- **The Atlantic** launched a daily games suite in June 2025 [S48] (L, [snippet]; the page was blocked to us).

**What the web numbers say** [I]:

- The big daily-puzzle platforms keep adding **small games with one daily instance, most of them logic**: NYT Pips; LinkedIn Zip, Patches and Sumbreak; one word search, Wend.
- They report **retention**, not revenue, as the success metric: 80–86% at LinkedIn, two-thirds at WaPo.
- Word games remain the largest by volume because of Wordle and Connections, but the net additions are logic games.

### 4. Demographics and play patterns by sub-genre

**Overall US audience (ESA Essential Facts 2026, YouGov survey Feb 11–25 2026, n = 13,545)** [S31] (H for the table; M for numbers read from charts)

| Group | Plays puzzle games regularly |
|---|---|
| All US players aged 8+ | **59%** |
| Gen Alpha | 54% |
| Gen Z | 51% |
| Millennials | 58% |
| Gen X | 67% |
| Boomers / Silent | **74%** |
| Male | 49% |
| Female | **71%** |

ESA adds that "older generations also play to keep their minds sharp" [S31]. Read from the chart (M), this motive is cited by about 32% of players overall, rising from about 15% for Gen Z to about 60% for Boomers/Silent. A further "puzzle 66% on mobile / 60% on PC" split was seen only in a search snippet. We could not find it in the PDF text, so it is not used.

**Sensor Tower, US Android audiences** [S1] (H):

- **Skew:** "Lifestyle, Puzzle, and Tabletop games skew female in the US on average"; "Tabletop, Puzzle, and Casino skew older". Casual and hypercasual audiences skew female and are "nearly 60% … age 35 and above".
- **Top apps by age band:**
  - **NYT Games** is #1 for ages 55+ and #2 for 25–34, 35–44 and 45–54.
  - **Block Blast** is #2 for 18–24 and #3 in every band from 25–34 to 55+. That is the widest age spread of any puzzle app in the table [I].
  - For 55+ the list also includes a mahjong tile game (#4), Candy Crush (#5), Royal Match (#7), a social word game (#9) and a crossword-anagram game (#10).
- **Top apps in the "Hypercasual" audience segment:** Block Blast #1, a solitaire-associations game #2, NYT Games #4, Pixel Flow #5, a colour-shooter sort clone #6, a jigsaw-solitaire hybrid #7.

**Older players (AARP, gamers aged 50+, 2023)** [S32] (H):

- 45% of people aged 50+ play games.
- **Favourite genres:**

  | Genre | Share of 50+ gamers |
  |---|---|
  | Puzzle/logic | **73%** |
  | Card/tile | 69% |
  | Word | 58% |
  | Brain games | 37% |
  | Trivia and traditional board games | 32% |

- **Types of puzzle/logic game played:** **matching 48%**, number placement 32%, hidden objects 25%.
- **36%** name word games as their favourite.
- Among these gamers, **52% of women play daily vs 37% of men**, with an average of **12 hours a week**.

**Wordle players** (CivicScience, 2022) [S38] (M): adults aged 35–54 were the most likely to play.

**Time of day and session length**

| Measure | Value | Surface | Ref | Conf. |
|---|---|---|---|---|
| Median session length | **5–6 min** (top 25% of games: 8–9 min); casual and hypercasual typically 5–6 min | mobile, 2024 | [S33] | H |
| Median daily playtime per user | ~22 min | mobile, 2024 | [S33] | H |
| D1 retention, top-quartile games | 26.48–27.69% (2024, down from ~28–29% in 2023) | mobile | [S33] | H |
| D7 retention, median games | 3.42–3.94% (top quartile 7–8%) | mobile | [S33] | H |
| Genres with the best retention | "Board, Card, Puzzle, and Casino games show consistently strong retention rates across D1, D7, and D28" | mobile | [S33] | H |
| Peak hour | global **20:00 local**, lowest 04:00; North America peaks 19:00–21:00 | mobile | [S34] | M |
| Peak hour | **1 pm ET** ("National Lunch Break"); 4 am ET sessions run about 40 min | US browser, CrazyGames | [S35] | M |
| Average session | **30 min**; weekdays +22% over weekends | US browser, CrazyGames | [S35] | M |
| Genre split (contested) | PocketGamer.biz: hypercasual #1 for 79% of the year, **puzzle #1 for 21%, concentrated in the morning windows**. WN Hub and Outlook Respawn: hypercasual 78.8%, puzzle 20.6% and others 0.5% **of tracked playtime** | US browser | [S35][S36][S60] | L (downgraded in verification) |
| Most common web-gamer pattern | several plays a day, **11–20 min per session, 2–3 games per session**; 37% play several times a day | US/UK web, survey | [S37] | M |
| Friction | **46%** have quit a mobile game because it took too long to open or load | US/UK web gamers | [S37] | M |
| Daily-newsletter slot | **12 pm ET** | WaPo | [S28] | M |

> **Data-quality flag (corrected in verification).** The press disagrees on what the CrazyGames genre numbers measure:
>
> - **PocketGamer.biz** says hypercasual "held the number one spot for **79% of the year**" and puzzle ranked #1 "for 21% of the year", "dominat[ing] the morning windows" [S35]. That is the share of time windows in which a category ranked first.
> - **Outlook Respawn** [S36] and, separately, **WN Hub** [S60] say hypercasual had **78.8%** and puzzle **20.6%** of tracked *playtime*, with all other genres at **0.5%**.
>
> Both readings fit the same underlying numbers (78.8 + 20.6 ≈ 79 + 21). The original release on Games Press needs a login, and CrazyGames' own text was not found [S61]. The earlier version of this report called Outlook Respawn's reading a misreading. That was not established, because a second, independent outlet reads it the same way. **Treat the genre split as unverified (L).** Do not quote "99% of playtime" or "puzzle #1 in the mornings" as fact without the primary.

**Per-sub-genre summary.** This combines the sources above and marks where evidence is missing. The table is an inference [I] built from the cited sources.

| Sub-genre | Who (best evidence) | When / how long | Evidence strength |
|---|---|---|---|
| Daily word (crossword, anagram, guess-the-word) | 35–54 (Wordle) [S38]; 50+: 58% play word games, 36% name it their favourite [S32]; NYT Games #1 for 55+ [S1] | morning/lunch daily slot [S28]; one puzzle a day | M–H |
| Match-3 / tile / mahjong | 50+: "matching" is the #1 puzzle type at 48% [S32]; for 55+ the top apps include a mahjong game, Candy Crush and Royal Match [S1] | long-running, level-based | H |
| Block placement | all ages: #2–#3 from 18–24 up to 55+ [S1] | endless, one-more-go | H for the rank data |
| Number/logic grids (sudoku-like, queens-like, minesweeper-like) | 50+: number placement 32% [S32]; LinkedIn's professional audience [S25] | short daily instance | M |
| Sort / screw / arrow | casual-hypercasual segment, female-skewed per ST's persona note [S1]; arrow installs mostly from India [S15]. India was 18.5% of all worldwide game downloads in June 2026 (ST) [S17] | very short levels, rapid retry [S17] | M |
| Hidden object | 50+: 25% [S32] | longer scenes | M |
| Trivia | 50+: trivia and board games 32% [S32] | — | L (no market data) |
| Thinky PC puzzle (deduction, Sokoban-like) | **no demographic data found** | multi-hour premium games | — |

### 5. Steam: the "Puzzle" tag and indie thinky games (our own measurement, 2026-12-10)

**Method** [S39] (H; reproducible with `research/product/market-and-genres.steam-measure.py`):

- **Endpoint.** We queried Steam's public store search endpoint (`store.steampowered.com/search/results/?…&infinite=1`). It returns a `total_count`. `category1=998` restricts results to games, and tag IDs come from Steam's `populartags` list.
- **Yearly counts.** We sorted results newest-first (`sort_by=Released_DESC`) and binary-searched over the result offset for each year boundary. The endpoint pages in blocks of 25, so each boundary is accurate to ±25 and each yearly count to ±50.
- **Released vs upcoming.** The default sort counts upcoming ("coming soon") titles. The released-only total comes from the release-date sort.
- **Caveats:**
  - Logged-out search hides adult-only and delisted titles.
  - Tags are applied by users and change over time.
  - Counts drift every day.
- **A deprecated endpoint (corrected in verification).** Steam's `store.steampowered.com/appreviews/<appid>?json=1` redirected (HTTP 302) to the store home page for us. We re-tested on 2026-12-10, including for Portal 2. This is not a session glitch: Valve's Steamworks documentation marks the endpoint **deprecated**. Its replacement is `api.steampowered.com/IUserReviewsService/GetAppReviews/v1/`, which needs no key and works [S62] (H). The script now has a `reviews` mode that uses it.
  - Review counts below still come from the search-result tooltip. The tooltip says it is "calculated from reviews written in your language", so the counts are **English-language reviews**.
  - The API agrees to within 0.3%. Blue Prince has 15,261 English reviews from Steam purchasers against 15,303 in the tooltip. The Roottrees are Dead has 5,307 against 5,316.
  - **All-language totals can be much higher.** Blue Prince has **18,306** (86% positive) and The Roottrees are Dead **10,270** (96%) [S62] (H, measured).
- **Cross-check (corrected in verification).** SteamDB, as reported in the press, counts **18,424–18,478** releases in 2024 and **21,204–21,404** in 2025 [S63][S64] (M). Our logged-out search counts 16,025 and 18,725, about **87–88% of SteamDB's**. Shares inside our counts are internally consistent, but the absolute totals are an undercount. 80.lv's "more than 19,000" for 2025 [S42] is the low end.
- **Re-run.** Our verification re-ran the script on 2026-12-10 and reproduced the Puzzle tag exactly: 26,445 released, with 3,550, 3,950 and 5,700 for 2024–2026. All games came out at 133,680 released, with 16,025, 18,725 and 31,000, all within ±50 of the figures below.

**Size of the tag:**

- All games: 194,762 including upcoming titles, **133,669 released**.
- Puzzle-tagged: **35,884 including upcoming (18.4%)**, **26,445 released (19.8%)**.

**Puzzle-tagged releases per year**

| Year | Puzzle-tagged | All games | Puzzle share |
|---|---|---|---|
| 2016 | 650 | 3,900 | 16.7% |
| 2017 | 825 | 5,550 | 14.9% |
| 2018 | 1,000 | 6,900 | 14.5% |
| 2019 | 950 | 6,575 | 14.4% |
| 2020 | 1,625 | 7,975 | 20.4% |
| 2021 | 2,250 | 9,375 | 24.0% |
| 2022 | 2,275 | 10,100 | 22.5% |
| 2023 | 2,525 | 11,850 | 21.3% |
| 2024 | 3,550 | 16,025 | 22.2% |
| 2025 | 3,950 | 18,750 | 21.1% |
| 2026 (to Dec 9) | 5,700 | 30,975 | 18.4% |

Growth [I]:

- Puzzle-tagged releases grew **+11.3% in 2025** and **+44.3% in 2026**. All releases grew **+65.2%** in 2026.
- Puzzle's share jumped during 2020–21 and has drifted down since.
- The jump is not an artefact of December, but it is **back-loaded** (corrected in verification; the earlier text said releases were "spread through the whole year"). SteamDB-based reports put 2026 releases at:
  - 16,115 by Aug 20 [S63]
  - 21,388 by Oct 16 [S64]
  - 24,513 by Nov 5 [S65]

  Weekly records rose from 670 in early August to 1,656 in a late-October week [S65] (M). Roughly half of 2026's releases arrived after August 20 [I].
- We did not measure *why* total releases jumped in 2026. AI-assisted production is a plausible but **unverified** explanation [I]. Kotaku attributes the surge to "vibe coding", but that is commentary, not data [S64] (L).

**Tag counts, including upcoming titles**

| Tag | Games |
|---|---|
| Point & Click | 12,382 |
| Logic | 10,512 |
| Hidden Object | 9,382 |
| Puzzle Platformer | 8,707 |
| Detective | 5,506 |
| Word Game | 2,522 |
| Match 3 | 1,763 |
| Solitaire | 1,522 |
| Sokoban | 1,351 |
| Escape Room | 1,103 |
| Programming | 1,059 |
| Trivia | 803 |
| Mahjong | 235 |

Co-tags on Puzzle games: Indie 22,125 (**61.7%**), Casual 20,759 (57.9%), **Relaxing 8,955 (25.0%)**, Minimalist 5,392 (15.0%).

**The tag is noisy.** SteamSpy's top "Puzzle"-tagged titles by owners include Portal 2, Hogwarts Legacy, It Takes Two and Resident Evil 2 [S41] (H). Ranking "puzzle games" by owners therefore measures blockbusters with puzzle sections, not puzzle games.

**Most releases get almost no attention** (80.lv citing SteamDB [S42], M):

- **2025:** nearly half of releases got fewer than 10 reviews, and only about 1,200 (6.2%) passed 500 reviews.
- **2024:** 43.56% got fewer than 10 reviews, and 7.2% passed 500.

**Review scores of notable thinky and puzzle games** (Steam search tooltip, English reviews, read 2026-12-10) [S40] (H as a reading). All-language totals can be up to about 2x higher; see the method notes above.

| Game | Release | % positive | Reviews | Type |
|---|---|---|---|---|
| Blue Prince | Apr 2025 | 85% | 15,303 | room-drafting mystery; 2M+ players [S43] |
| The Roottrees are Dead | Jan 2025 | 96% | 5,315 | genealogy deduction |
| Strange Antiquities | Sep 2025 | 95% | 2,444 | item-identification deduction |
| Is This Seat Taken? | Aug 2025 | 97% | 6,139 | cosy seating logic |
| shapez 2 | Apr 2026 (1.0) | 97% | 9,493 | factory/logistics |
| The Rise of the Golden Idol | Nov 2024 | 94% | 2,584 | deduction (fill-in-the-blanks) |
| Duck Detective: The Secret Salami | May 2024 | 94% | 4,884 | light deduction |
| ANIMAL WELL | May 2024 | 95% | 13,223 | puzzle-exploration |
| Isles of Sea and Sky | May 2024 | 91% | 1,585 | Sokoban-like |
| Islands of Insight | Feb 2024 | 75% | 1,616 | open-world logic grids |
| LOK Digital | Dec 2024 | 99% | 528 | word-grid logic |
| Chants of Sennaar | Sep 2023 | 98% | 13,674 | language deduction |
| The Case of the Golden Idol | Oct 2022 | 98% | 6,662 | deduction |
| A Little to the Left | Nov 2022 | 92% | 10,450 | tidy/sort |
| Patrick's Parabox | Mar 2022 | 99% | 2,297 | recursive Sokoban |
| Strange Horticulture | Jan 2022 | 95% | 10,158 | identification deduction |
| Unpacking | 2021 | 93% | 23,232 | tidy/sort |
| Cats Organized Neatly | 2020 | 97% | 2,292 | polyomino packing |
| Baba Is You | 2019 | 97% | 12,790 | rule-rewriting |
| Return of the Obra Dinn | 2018 | 96% | 19,053 | deduction |
| Hexcells Infinite | 2014 | 97% | 2,581 | minesweeper-like logic |

**Reading** [I]:

- **What reviews best.** The best-reviewed puzzle games of 2022–2026 cluster in three families:
  - **deduction** (Golden Idol, Roottrees, Obra Dinn, Strange Antiquities, Chants of Sennaar)
  - **tidy/sort/pack** (Unpacking, A Little to the Left, Cats Organized Neatly, Is This Seat Taken?)
  - **rule-bending Sokoban-likes** (Baba Is You, Patrick's Parabox)
- **Audience size.** Even the hits have only thousands to tens of thousands of English reviews: passionate, but small next to mobile.
- **Exception.** **Blue Prince** is the breakout. KitGuru reports it passed **2M players** [S43] (M), with day-one subscription-service availability seen only in a snippet.
- **Thinky Direct.** The community "Thinky Direct" showcase ran for the first time on May 29 2025 with 40+ games, and again on May 28 2026 [S45] (L, [snippet]; thinkygames.com returned 403).

### 6. Notable hits of 2024–2026 and why they grew

Each row says what the sources say drove growth. The "why" is the analyst's or vendor's explanation unless marked [I]. Names are listed for **analysis only**: no name, art, levels or look may be reused.

| Hit (owner) | Sub-genre | Numbers | Why it grew, per sources | Ref |
|---|---|---|---|---|
| Block Blast (Hungry Studio) | block placement | #1 worldwide by downloads in 2025 [S1]; 30M+ installs a month in early 2025 [S11]; company claims **70M DAU / 300M MAU** and 10,000+ A/B tests [S13]; installs fell from >26M (Mar 2026) to <14M (Jun 2026) on AppMagic [S15], yet stayed in ST's June top 5 [S17] and was #3 in Q3 [S10]. It **rebounded to 23.2M, #2, in November 2026** [S59] (corrected in verification) | ad-only with **no IAP** through 2025, so no paywall friction [S11]; IAP subscriptions appear in its store listings by December 2026 [S56][S57]; three pieces per turn; both levels and endless play; heavy A/B testing [S11][S13] | S1, S10, S11, S13, S15, S17, S56, S57, S59 |
| Royal Kingdom / Royal Match (Dream Games) | match-3 | Royal Kingdom made **>$300M in 2025** and $30M+ a month in 2026 [S12]; +188% in H1 2026 [S8]; Royal Match #3 worldwide by IAP in 2025 [S1] and $146.2M in June 2026 [S16] | a sequel to a proven formula; enormous ad and search presence: Royal Kingdom holds **80%+ share of voice** on the search terms "games" and "free games", and Royal Match is #1 for "puzzle games" [S1]; US revenue per download is **$45 for Royal Match vs $12 for Royal Kingdom** [S12] | S1, S8, S12, S16 |
| Gossip Harbor (Microfun) | merge-2 + story | 33% of merge-2 revenue, tripled in 2025 [S7]; >$100M net in March 2026 [S8]; +69% in Q3 2026, #2 grossing puzzle game [S10] | merge meta with narrative; ST names it the source of 2025's largest puzzle uplift [S1] | S1, S7, S8, S10 |
| Tasty Travels (Century Games) | merge-2 | $127M net in H1 2026 [S8]; +300% in Q3 2026 [S10] | AppMagic attributes the rise mainly to user acquisition [S8] | S8, S10 |
| Pixel Flow (acquired by Scopely 2/19/26) | colour sort | #20 by US IAP in January 2026 [S1]; launched in August 2025 after about 3 months of development; **$500K+ a day** four months after launch [S14] | ads sell "relaxation, satisfaction, ASMR" and **open on gameplay** [S14]; after the acquisition a look-alike was pulled [S12] | S1, S12, S14 |
| Color Block Jam | block (IAP side) | about 75% of block-sub-genre IAP in 2025 [S5] | carried the block sub-genre's +2,900% IAP growth almost alone [S5] | S5 |
| Screwdom | screw/pin | about 45% of screw-sub-genre revenue; **US D30 ≈ 17%**, against ≈4% (Color Block Jam) and ≈8% (Magic Sort) [S5] | long-term retention [S5] | S5 |
| Magic Sort | sort | $50M (18% of sort); **Android CPI ≈ $0.50** in early 2025, from a case study [S5] | cheap installs [S5] | S5 |
| Arrows: Puzzle Escape (Miniclip/Easybrain), Amaze Go (Learnings), Arrow Puzzle (Easybrain) | arrow / directional unblock | June 2026: **25.1–25.3M**, 23.1–23.2M and **16.4M** installs [S15][S16][S18]; Easybrain, a logic-puzzle publisher, finalised its move into Miniclip in 2025 [S44]; Arrow Puzzle #5 by Q3 2026 downloads [S10]; "mostly out of India" [S15]. **By November 2026 all three were out of AppMagic's top 20**; Amaze Go had fallen to 35th [S59] (added in verification) | "simple rules, rapid retry loops, and short-form video creatives that convert well across paid channels, allowing multiple competing titles to scale simultaneously" [S17] | S10, S15–S18, S59 |
| Meowdoku (Oakever Games; Mobilegamer.biz lists "Learnings/Oakever") | cat-themed **region-placement logic grid**, the same rule family as LinkedIn Queens | **10.1M** installs in about its first month (June 2026), #1 on ST's download-growth chart [S15][S17]; released on iOS 2026-05-19; >17M in October and **12M (#7) in November 2026** [S58][S59] | a new art skin on a classic logic grid; "designed for hypercasual appeal" [S17]; a big marketing push [S15]. **Mechanic resolved in verification.** The App Store listing reads: "place exactly one cat in each section… cannot share the same row, column, or touch each other—not even diagonally" [S58]. Neither ST's "sudoku-style number placement" nor PocketGamer.biz's "Minesweeper-esque" is precise. Other developers sell animal-skinned versions of the same rule: a dog version listed in April 2026, before it, and a zoo version in July 2026 [S58]. The rule is generic; the skin is the differentiator | S15, S16, S17, S58, S59 |
| NYT Pips | domino-placement logic | **612M plays** in 2025, launched Aug 18 [S21][S49] | daily-habit portfolio; see [S49] | S21 |
| LinkedIn Zip / Patches | path / region logic | LinkedIn quoted 84% and 86% next-day return rates when it launched these games. The rates are for **LinkedIn Games overall**, not for Zip or Patches [S23][S24] (corrected in verification) | one daily instance on an existing social graph [S49] | S23, S24 |
| Blue Prince (Dogubomb / Raw Fury) | room-drafting puzzle-mystery | 2M+ players [S43]; 85% of 15,303 reviews [S40] | — (no primary source read on why) | S40, S43 |

**What the growth stories have in common** [I, from the rows above]:

1. **The rule is visible in the first second.** This is how arrow, sort, block and screw games are marketed ([S14] "open on gameplay"; [S17]).
2. **A satisfying, tactile resolution:** sorting, clearing, untangling, unscrewing.
3. **A fresh art skin on an old rule.** Cats on a one-per-region placement grid [S58]; colour flow on sorting.
4. **They live or die by acquisition economics.** Cheap installs (sort leader's Android CPI ≈ $0.50) or strong retention (screw D30 ≈ 17%) decide who scales, not originality alone [S5].

Web platforms (NYT, LinkedIn) grow by a different engine: **one daily instance plus a habit**. They measure success by return rate, not CPI.

### 7. Ranked table of puzzle sub-genres: popularity and growth

Popularity combines mobile IAP, mobile downloads and web daily-play evidence. Growth is the 2025 → 2026 direction. Both rankings are our synthesis [I] of the cited numbers. Where evidence is thin, the rank is marked "?". "Web-artifact fit" is our assessment, explained in §8.

| Pop. rank | Sub-genre (generic name) | Popularity evidence | Growth direction | Growth rank | Conf. | Web-artifact fit |
|---|---|---|---|---|---|---|
| 1 | **Match-3 / match-swap** | ~54% of puzzle IAP (~$5B) [S5]; 811M downloads [S7]; 3.96% of all game time spent (2024) [S2] | **flat** revenue (±1%); downloads −8% in 2025, +10% in H1 2026 [S7][S8]; 0.8% new-game success rate [S8] | 9 | H/M | **Low**: value lives in metagame and live-ops |
| 2 | **Daily word** (guess, connections, anagram, crossword) | Wordle 4.2B, Connections 1.6B, Strands 1.5B, Mini 1.4B NYT plays in 2025 [S21]; 58% of 50+ gamers [S32] | web: Wordle −21% YoY, portfolio flat [S21][S22]; mobile apps **declining**, $270M [S6] | 10 | H/M | **Medium**: huge demand, but crowded and trademark-heavy [S49] |
| 3 | **Block placement** | #1 downloaded game worldwide in 2025 [S1]; broadest age spread [S1] | IAP +2,900% / 10x (small base) [S5][S7]; leader's installs **halved** in Mar–Jun 2026 on AppMagic [S15] but **recovered to 23.2M (#2) by November 2026** [S59]; #3 in ST's Q3 [S10] | 5 (durable; corrected in verification) | M | **Medium-high**: endless one-more-go; avoid Tetris® and Block Blast look |
| 4 | **Logic / number grids** (sudoku-like, nonogram, queens-like, minesweeper-like, path/region) | 6 of 9 LinkedIn games [S25]; Pips 612M plays in about 4.5 months [S21]; Meowdoku, a one-per-region placement grid, made 10.1M installs in its first month and still 12M (#7) in November 2026 [S15][S58][S59]; number placement 32% of 50+ [S32]; Steam "Logic" 10,512 [S39] | **rising** on web and in 2026 mobile installs, and **sustained** through November [S10][S15][S21][S24][S59] | 3 | M | **High**: tiny rules, daily instance, verifiable unique solution |
| 5 | **Merge-2** | ~$1.4–1.7B, #2 puzzle sub-genre by IAP [S5][S7] | **+80–95%** in 2025, +74% in H1 2026 [S5][S7][S8] | 2 | M | **Low**: needs long economy and meta |
| 6 | **Match pair / tile / mahjong** | ~1.1B downloads, the largest sub-genre by downloads [S5]; mahjong game #8 worldwide downloads 2025 [S1]; 48% "matching" among 50+ [S32] | no growth figure found | ? | M | **High**: one-screen board, relaxing, older-skewing |
| 7 | **Sort** (colour, ball, hex, conveyor) | ~1B downloads; ~$280M, 5th by IAP [S5] | **+100–176%** in 2025 [S5][S7]; overtook blast [S6] | 4 | M | **High**: one rule, satisfying, works with a mouse |
| 8 | **Screw / pin / physics untangle** | 1.77% of all downloads (2024) [S2]; >$206M [S5] | revenue ~2x, downloads −12% [S5] | 6 | M | **Medium**: physics adds build risk |
| 9 | **Arrow / directional unblock** | three top-10 titles in June 2026; ~25M a month for the leader [S15][S16] | **new wave in 2026**, from near zero to the top 5 [S10][S16], but **fading by November**: all three were out of AppMagic's top 20 [S59] | 1 for H1–Q3 2026; now falling (corrected in verification) | M | **High**: rules fit one sentence; India-heavy audience |
| 10 | **Riddle / brain teaser** | 3.43% of all game downloads (2024) [S2]; Brain Puzzle 2 #10 in Q3 2026 [S10] | steady or rising downloads [S10] | 7 | M | **Medium**: each level is hand-made content |
| 11 | **Match-2 "blast"** | $466M [S7] | flat revenue, downloads **−32%** [S7] | 11 | M | Low |
| 12 | **Hidden object** | $300M [S6]; 25% of 50+ [S32]; Steam 9,382 tagged [S39] | **declining** [S5][S6] | 12 | M/H | Medium: needs bespoke art |
| 13 | **Deduction / thinky** (PC) | Steam's best-reviewed set [S40]; Blue Prince 2M+ players [S43] | releases +44% in 2026 (whole Puzzle tag) [S39] | 8 | M | **High** for a single short "case" |
| ? | **Trivia** | no market data; Steam 803 tagged [S39]; 50+: trivia and board games 32% [S32] | unknown | ? | L | Medium: needs fact-checked content |
| ? | **Jigsaw** | no market data found; a jigsaw-solitaire hybrid is #7 in ST's hypercasual segment [S1] | unknown | ? | L | Medium: image rights and assets needed |

### 8. What this means for short web artifacts

These conclusions [I] map market evidence onto @puzzle's format: a single-file artifact, played in a browser from a link or the Explore grid, with no install, no account, no IAP and no ad network.

1. **Use the mechanics that win installs, not the ones that win revenue.** Match-3 and merge-2 earn from years-old franchises with deep metagames: 91.5% of puzzle IAP comes from games more than two years old [S2], and US match-3 "user acquisition costs [reach] above **$30** per user" [S12]. An artifact cannot carry that economy. The mechanics that win **attention** have a rule you can see at a glance (sort, arrow, block placement, logic grids), which a first frame can sell [S14][S17].
2. **The first frame is the advert.** Mobile hits "open on gameplay" in their ads [S14], and 46% of web gamers have quit a game over load friction [S37]. Show a solvable board at once: no splash screen, no tutorial wall, the rule shown by a one-move demo [I].
3. **Budget 2–6 minutes per puzzle.** Mobile sessions run a median 5–6 minutes [S33]. Web gamers play 2–3 titles in an 11–20 minute session [S37]. Daily puzzles fill a coffee or lunch break [S28][S35] [I].
4. **Design for the real audience: female, 35+ and often 55+, playing to "keep sharp"** [S1][S31][S32]. That means no reflex timers by default, readable type and contrast, undo, and "sharp" framing rather than "hardcore". Matching and number placement are the puzzle types older players report most [S32] [I].
5. **Daily logic grids are where the platforms grow.** Pips (612M plays) is a logic game, and so are most of LinkedIn's 2025–2026 additions: Zip, Patches and Sumbreak, against one word search [S21][S24][S25]. The project's rules allow generic mechanics but not names or looks, so each grid needs an original rule twist and an original name (see [S49] for trademark notes) [I].
6. **Deduction is the PC audience's favourite, and it fits in one artifact.** The best-reviewed recent Steam puzzles are deduction games [S40]. A 5–10 minute "one case" board (fill the blanks from clues) suits the format. We saw no mobile hit of this form in the charts we read, but we have no market data for "short-form deduction" [I].
7. **"Relaxing" and "satisfying" sell.** On Steam, 25% of Puzzle games also carry the Relaxing tag [S39]. Tidy, sort and pack games review in the 92–97% range [S40]. Mobile sort and screw ads sell ASMR-like satisfaction [S14]. Animation and sound on the "solve" moment are part of the product, not polish [I].
8. **Avoid sub-genres in decline or without evidence.** Hidden object (declining, art-heavy), match-2 blast (downloads −32%), and mobile-style word apps (declining) are poor bets. Trivia and jigsaw have no market data to justify them. If built, treat them as experiments [S6][S7].
9. **Waves turn over in months, but not every wave does.** Block → sort → arrow → cat-logic happened within about 18 months [S1][S15][S16]. The arrow titles peaked between June and Q3 2026 and were out of AppMagic's top 20 by November. By then the block leader had **recovered** to #2, and the cat-themed region-placement grid was holding at about 10–12M installs a month [S59] (corrected in verification). Any "trend" artifact should ship within weeks of the wave and stay generic. The durable signal is the **rule families** (block placement, one-per-region logic grids), not the skins [I].
10. **India-led install waves hint at a non-US audience for arrow and logic games** [S15]. Text-free rules (icons, arrows, colours) carry across languages, even though @puzzle publishes in English [I].

## Implications for @puzzle

**Do**

- **Build first from these families:** logic grids with a unique solution (region, path, placement, minesweeper-like), sort and arrow/unblock boards, block-placement endless play, tile pairing, and single-case deduction. These are ranks 3, 4, 6, 7, 9 and 13 in §7.
- **Show the board in the first frame** and teach the rule with one auto-played move. Keep each level to 2–6 minutes and offer 2–3 levels in a set [S14][S33][S37].
- **Default to calm play:** no timer unless opted in, plus undo, reset and readable type [S1][S31][S32].
- **Make the solve moment satisfying,** with motion and sound on clears and sorts [S14][S39].
- **Add a daily seed and a shareable result line** to logic and word templates. Daily return is the metric platforms report [S23][S24][S28]; share mechanics are covered in [S49].
- **Name the tracker, and say net or gross,** whenever a market number is cited (§1).

**Don't**

- **Don't build match-3 or merge-2 "sagas".** Their value is metagame plus installs that cost more than $30 each [S12]. A matching *mechanic* inside a short puzzle is fine.
- **Don't use, imitate or allude to any product name or look in this report.** That includes Block Blast, Royal Match, Royal Kingdom, Candy Crush, Gossip Harbor, Pixel Flow, Magic Sort, Screwdom, Color Block Jam, Meowdoku, Arrows, Amaze Go, Brain Test, Wordscapes, Connections, Strands, Spelling Bee, Pips, Queens, Tango, Zip, Patches and Quartiles. Specific marks:
  - **Tetris®** is registered [S5]. Avoid "-tris" names and the classic piece look [I].
  - **WORDLE** is a registered US mark, and "sudoku" is a Nikoli mark in Japan [S49].
  - The status of "Sokoban" and "Mahjong" is **unchecked**, so prefer "box-pushing" and "tile pairing".
- **Don't quote four things:**
  - the CrazyGames genre split, in either reading ("99% of playtime" or "puzzle #1 in the mornings"), until the primary is read [S35][S36][S60]
  - "1M+ NYT Games subscribers" as a current figure [S46]
  - any growth figure for trivia or jigsaw
  - "Block Blast has no IAP" as a current fact [S56][S57]
- **Don't copy a wave's art direction,** such as cats on a logic grid or wood-and-screw boards. Only the mechanic category is generic.

**Patterns for the puzzle-artifact skill** [I]

- **Rule in one sentence, shown in one move.**
- **Seeded daily board, then endless generated practice.**
- **Generator plus validator.** Check every logic or sort board for a unique solution or for solvability.
- **Calm by default.** No timer, plus undo and one-step hints.
- **Satisfying resolution.** A clear animation, a short sound and a result line.

## Open questions

1. **Sub-genre sizes for trivia, jigsaw, logic/number and match-pair IAP** sit only in paywalled ST Game IQ or AppMagic tables. Could the project get one month of ST or AppMagic access to fill §7's "?" rows?
2. **NYT Games subscriber count**: the Q3 2026 filing does not break it out. Is there a 2026 disclosure in investor material or interviews? Axios and Nieman Lab blocked us.
3. **Demographics for Steam thinky games**: no public source found. A survey of the Thinky Games community or a developer post-mortem could fill this.
4. **Why 2026 Steam releases jumped 65%**: the AI-assisted share is unknown. SteamDB (Cloudflare-blocked for us) or Valve's AI-disclosure data might answer it.
5. ~~**Meowdoku's mechanic and publisher are reported inconsistently**~~ **Resolved in verification.** The App Store listing shows a one-per-region, row and column placement rule with no touching cells. The seller is Oakever Games, and Mobilegamer.biz now writes "Learnings/Oakever" [S58][S59].
5b. **What the CrazyGames genre numbers measure**, share of playtime or share of time windows (§4), needs CrazyGames' own release, which sits behind a Games Press login [S61].
6. **Arrow games' audience is "mostly India"** [S15]. Does that hold on the web, and does an English artifact reach it?
7. **Session-length conflict**: the CrazyGames browser average of 30 minutes [S35] vs Poki's survey answer of 11–20 minutes [S37]. These are different methods (telemetry vs self-report) and different populations. Which should the skill's time budget follow? This report proposes 2–6 minutes per puzzle within either.
8. **Thinky Direct 2025/2026 line-ups and data** (thinkygames.com 403) were seen only in snippets.

## Sources

- [S1] Sensor Tower, *State of Gaming 2026* (PDF, Feb 2026) — https://investgame.net/wp-content/uploads/2026/02/2026-02-26-sensor_tower__state_of_gaming_2026__en_wp.pdf — puzzle IAP +14% in 2025 and regional deltas; downloads declining "especially … Puzzle"; merge-event stats; Pixel Flow US #20 and Scopely acquisition; ad-impression share; gender/age skews and top apps by age band and persona; search share of voice; 2025 top downloads/IAP ranks — read: full
- [S2] Sensor Tower, *State of Mobile Gaming 2025* (PDF, 2024 data) — https://investgame.net/wp-content/uploads/2025/11/sensor_tower__state_of_mobile_gaming_2025__en.pdf — puzzle $12.2B gross in 2024 (#3); 20% of downloads, −3%; sub-genre shares (Match Swap 8.67% of IAP, Riddle 3.43% of downloads…); breakout sub-genres; concentration and game-age shares; ST gross-revenue convention — read: full
- [S3] GameDev Reports, "Sensor Tower: State of Gaming 2026" summary — https://gamedevreports.substack.com/p/sensor-tower-state-of-gaming-2026 — puzzle $14.4B in 2025; total mobile IAP $81.75B and downloads 50.41B — read: full
- [S4] Game World Observer, "In 2025 the revenue of the mobile gaming market grew, but only slightly" (Jan 21 2026) — https://gameworldobserver.com/2026/01/21/in-2025-the-revenue-of-the-mobile-gaming-market-grew-but-only-slightly-analysis — top-25 casual D7 retention of 14.9% in Dec 2025 — read: full
- [S5] Naavik, "How niche subgenres are reshaping the mobile puzzle market" (Feb 2026) — https://naavik.co/digest/how-niche-subgenres-are-reshaping-the-mobile-puzzle-market/ — sub-genre IAP and growth for match-swap, merge-2, sort, screw and block; CPI and D30 figures; Tetris® usage — read: full
- [S6] AppMagic blog, "Puzzles in 2026" (May 2026) — https://appmagic.rocks/blog/puzzles-in-2026/?hl=en — casual puzzle $8.7B net and 7.3B downloads in 2025; word $270M and hidden object $300M, both declining; match-3 downloads from ~90M to ~70M a month; sort overtook blast — read: full
- [S7] Mobidictum, "AppMagic Casual Games Report 2025 summary" — https://mobidictum.com/appmagic-casual-games-report-2025-summary/ — puzzle $8.2B net; match-3, merge, blast, sort, screw and block figures; 4 of 367 new match-3 games reached $100K a month — read: full
- [S8] PocketGamer.biz, "Puzzle accounts for 44% of casual mobile earnings in H1 2026" — https://www.pocketgamer.biz/puzzle-accounts-for-44-of-casual-mobile-earnings-in-h1-2026/ — H1 2026 AppMagic net figures; 1 of 120 new match-3 games succeeded; Royal Kingdom +188%; Gossip Harbor and Tasty Travels — read: full
- [S9] PocketGamer.biz, "H1 2026 genre analysis: strategy stumbles, RPGs fall and puzzle revenue ramps up" — https://www.pocketgamer.biz/h1-2026-genre-analysis-strategy-stumbles-rpgs-fall-and-puzzle-revenue-ramps-up/ — puzzle $7.6B gross (+20%); the US is 48% of puzzle revenue; Gossip Harbor #2 — read: full
- [S10] WN Hub, Sensor Tower Q3 2026 genre report (Nov 12 2026) — https://wnhub.io/news/analytics/item-52684 — puzzle $4.14B (+13%) vs strategy $4.15B (−20%); 2.59B downloads (+8%); Q3 download chart — read: full
- [S11] Deconstructor of Fun, "From Tetris to Block Blast: why block puzzles never stop printing" (Jan 2026) — https://www.deconstructoroffun.com/blog/2026/1/19/from-tetris-to-block-blast-why-block-puzzles-never-stop-printing — Block Blast 30M+ installs a month, ad-only with no IAP, 3 pieces, levels and endless play — read: full
- [S12] Deconstructor of Fun, "Supercell's puzzling gamble, Scopely's war on clones and the Royal Kingdom problem" (Apr 2026) — https://www.deconstructoroffun.com/blog/supercells-puzzling-gamble-scopelys-war-on-clones-and-the-royal-kingdom-problem — Royal Kingdom >$300M in 2025; US revenue per download $45 vs $12; look-alike pulled; US match-3 CPI >$30; blast lifetime-revenue note — read: full
- [S13] PocketGamer.biz, "Block Blast reaches 70m daily active users and 300m monthly active users" (Jan 2026) — https://www.pocketgamer.biz/block-blast-reaches-70m-daily-active-users-and-300m-monthly-active-users-worldwide/ — company claims of DAU/MAU, 10,000+ A/B tests, #1 Puzzle in 40+ markets — read: full
- [S14] Mobidictum, "Pixel Flow: deconstructing creatives of sort puzzles" (HookRadar, Sep 2026) — https://mobidictum.com/pixel-flow-deconstructing-creatives-sort-puzzles/ — August 2025 launch, ~3-month build, $500K+ a day, relaxation/ASMR creatives that open on gameplay — read: full
- [S15] Mobilegamer.biz, "June's top mobile game downloads: Arrows, Amaze Go, Free Fire Max, Roblox, more" — https://mobilegamer.biz/junes-top-mobile-game-downloads-arrows-amaze-go-free-fire-max-roblox-more/ — arrow games mostly from India; Block Blast >26M → <14M; Meowdoku 10.1M (Learnings) — read: full
- [S16] PocketGamer.biz, "June 2026 mobile game charts" — https://www.pocketgamer.biz/june-2026-mobile-game-charts/ — Arrows 25.1M; Amaze Go 23.1M; Meowdoku (Oakever, Minesweeper-esque); Royal Match $146.2M; puzzle's fifth-best month, +18% YoY — read: full
- [S17] Sensor Tower blog, "Top 10 worldwide mobile games by revenue and downloads in June 2026" — https://sensortower.com/blog/top-10-worldwide-mobile-games-by-revenue-and-downloads-in-june-2026 — why arrow games scale; Meowdoku #1 download growth, sudoku-style — read: full
- [S18] ixbt.games, "Arrows take over the market: June's most popular mobile games" (Jul 12 2026) — https://ixbt.games/en/news/2026/07/12/strely-zaxvatyvaiut-rynok-analitiki-nazvali-samye-populiarnye-mobilnye-igry-iiunia.html — Arrows 25.3M, Amaze Go 23.2M — read: full
- [S19] Liftoff, "Highlights: 2025 Casual Gaming Apps Report" — https://liftoff.ai/zh-hans/blog/highlights-2025-casual-gaming-apps-report/ — about half of casual installs come from ads in hypercasual and puzzle games; casual D30 ROAS 47% iOS vs 15% Android (2024 data) — read: full
- [S20] The New York Times Company, Q3 2026 results press release (SEC 8-K exhibit) — https://www.sec.gov/Archives/edgar/data/71691/000007169126000039/pressrelease9302026.htm — 13.22M digital-only subscribers; +420K; ARPU $9.93; quarterly series; Games not broken out — read: full
- [S21] TODAY (NBC), "Hardest Wordle, Connections puzzles of 2025 – New York Times Games" (Dec 2025) — https://www.today.com/popculture/hardest-wordle-connections-puzzle-2025-new-york-times-games-rcna251022 — 11.2B solves in 2025 and per-game breakdown including Pips 612M — read: full
- [S22] A Media Operator, interview with Jonathan Knight on NYT Games and a Wordle TV show (Aug 2026) — https://www.amediaoperator.com/analysis/wordle-tv-show-new-york-times-games-jonathan-knight/ — Wordle plays of 4.8B, 5.3B and 4.2B (2023–2025) — read: full
- [S23] LinkedIn Newsroom, "LinkedIn announces Zip" (Mar 2025) — https://news.linkedin.com/2025/linkedin-announces-zip- — 84% next-day and 80% one-week return claim — read: full
- [S24] LinkedIn Newsroom, "LinkedIn announces Patches, a new thinking-oriented game inspired by Zip" (Apr 2026) — https://news.linkedin.com/2026/LinkedIn-Announces-Patches-A-New-Thinking-Oriented-Game-Inspired-by-Zip/LinkedIn-Announces-Patches-A-New-Thinking-Oriented-Game-Inspired-by-Zip — "millions of members playing every day", 86% returning — read: full
- [S25] Beebom, "All LinkedIn games explained" (Oct 2026) — https://beebom.com/puzzle/all-linkedin-games-explained/ — the 9-game line-up and launch dates — read: full
- [S26] Apple Newsroom, "Apple News+ introduces Quartiles…" (May 2024) — https://www.apple.com/newsroom/2024/05/apple-news-plus-introduces-quartiles-a-new-game-and-offline-mode-for-subscribers/ — Quartiles launch; crossword and mini crossword since iOS 17 — read: full
- [S27] Apple Newsroom, "Apple News+ introduces Emoji Game" (Jul 2025) — https://www.apple.com/newsroom/2025/07/apple-news-plus-introduces-emoji-game/ — Emoji Game; English; US and Canada; puzzle line-up — read: full
- [S28] journalism.co.uk, "The Washington Post discovers an engaged gaming audience" (2023) — https://www.journalism.co.uk/the-washington-post-discovers-an-engaged-gaming-audience/ — Game Break sent at 9 am PT / 12 pm ET; two-thirds of Keyword players return — read: full
- [S29] Digiday, "To drive daily habits and customer retention, publishers turn to puzzles" (2020) — https://digiday.com/media/drive-daily-habits-customer-retention-publishers-turn-puzzles/ — Guardian Puzzles app price and archive size — read: full
- [S30] Game Developer, "Puzzmo co-creator Zach Gage on building newspaper games that can last forever" (2023) — https://www.gamedeveloper.com/design/puzzmo-co-creator-zach-gage-on-building-newspaper-games-that-can-last-forever — Puzzmo launch model; Hearst — read: full
- [S31] ESA, *Essential Facts About the US Video Game Industry 2026* (PDF) — https://www.theesa.com/wp-content/uploads/2026/06/2026-Essential-Facts-Booklet-05-27-26.pdf — puzzle played regularly by 59%; by generation and gender; the "keep minds sharp" motive — read: full (chart values read by eye)
- [S32] AARP Research, "2023 Gaming Trends of the 50+" — https://www.aarp.org/pri/topics/social-leisure/activities-interests/2023-gamers-50-plus/ — 50+ genre shares, puzzle types, daily play by gender, 12 hours a week — read: full
- [S33] GameAnalytics, *2025 Mobile Gaming Benchmarks* (PDF, 2024 data) — https://investgame.net/wp-content/uploads/2025/02/2025-GameAnalytics-Mobile-Gaming-Benchmarks.pdf — session length 5–6 min median; 22-minute daily playtime; D1 and D7 benchmarks; puzzle among the best-retaining genres — read: full (per-genre charts are images; only the text was used)
- [S34] ByteBrew, "When do gamers play mobile games?" — https://bytebrew.io/blog/bytebrew-insights-playerplay-times — peak hour 20 globally, lowest 4; North America 19–21 — read: full
- [S35] PocketGamer.biz, "Report: hypercasual and puzzle games dominate the browser gaming space" (May 21 2026) — https://www.pocketgamer.biz/report-hypercasual-and-puzzle-games-dominate-the-browser-gaming-space/ — CrazyGames study: 1.74B sessions, 30-minute average, 1 pm ET peak, 79%/21% of the year at #1 — read: full
- [S36] Outlook Respawn, "Hypercasual and puzzle titles dominate 99% of web browser gaming" (May 23 2026) — https://respawn.outlookindia.com/gaming/gaming-news/hypercasual-and-puzzle-titles-dominate-99-of-web-browser-gaming — cited only to flag its misreading of [S35] — read: full
- [S37] Poki, *State of Web Gaming Report 2026* — https://poki.com/blog/state-of-web-gaming-report-2026 — 11–20 min sessions, 2–3 games per session; 46% load-friction quits; 37% play several times a day; 100M+ MAU; 62% bought a game after first playing it on the web — read: full
- [S38] CivicScience, "The Wordle trend is still going strong" (2022) — https://civicscience.com/the-wordle-trend-is-still-going-strong/ — players aged 35–54 most likely to play Wordle — read: full
- [S39] Steam Store search endpoint and popular-tags list (our measurement, 2026-12-10) — https://store.steampowered.com/search/results/?query&count=1&category1=998&infinite=1&cc=us&l=english&sort_by=Released_DESC&tags=1664 and https://store.steampowered.com/tagdata/populartags/english — tag counts, releases per year, co-tag shares; script at `research/product/market-and-genres.steam-measure.py` — read: full (measured)
- [S40] Steam Store search results, review-summary tooltips (our reading, 2026-12-10) — https://store.steampowered.com/search/results/?infinite=1&term=<title> — positive % and review counts for the listed games — read: full (measured)
- [S41] SteamSpy tag API, "Puzzle" — https://steamspy.com/api.php?request=tag&tag=Puzzle — blockbusters (Portal 2, Hogwarts Legacy, It Takes Two, Resident Evil 2) top the tag by owners — read: full
- [S42] 80.lv, "Steam earned $16B in 2025 but nearly half of 19,000 games got under 10 reviews" — https://80.lv/articles/steam-earned-usd16b-in-2025-but-nearly-half-of-19-000-games-got-under-10-reviews — the SteamDB-based distribution of reviews per release (2024, 2025) — read: full
- [S43] KitGuru, "Indie puzzler Blue Prince surpasses 2 million total players" (Sep 2025) — https://www.kitguru.net/tech-news/mustafa-mahmoud/indie-puzzler-blue-prince-surpasses-2-million-total-players/ — 2M+ players — read: full
- [S44] Easybrain, "Easybrain 2025: the year in retrospect" — https://easybrain.com/news/easybrain-2025-the-year-in-retrospect — a logic-puzzle publisher joining Miniclip; new number-matching and competitive-sort launches in 2025 — read: full
- [S45] Thinky Games, Thinky Direct pages — https://thinkygames.com/direct/ — showcase dates (May 29 2025, May 28 2026) and 40+ games — read: snippet (403)
- [S46] Axios, "Puzzle games and publishers" (Aug 27 2024) — https://www.axios.com/2024/08/27/puzzle-games-publishers — the older figure of 1M+ standalone NYT Games subscribers — read: snippet (403)
- [S47] PocketGamer.biz, "NYT Games' multiplayer word game Crossplay surpasses one million downloads" — https://www.pocketgamer.biz/nyt-games-multiplayer-word-game-crossplay-surpasses-one-million-downloads — Crossplay launch and 1M downloads — read: snippet
- [S48] Nieman Lab, "Wordle who? The Atlantic launches a suite of new daily puzzles and games" (Jun 2025) — https://www.niemanlab.org/2025/06/wordle-who-the-atlantic-launches-a-suite-of-new-daily-puzzles-and-games/ — The Atlantic's games launch — read: snippet (Cloudflare block)
- [S49] @puzzle internal research, `research/product/content-strategy-calendar.md` — local file — NYT Games 2024 (11.1B plays), testing processes, LinkedIn mechanics, the WORDLE registration and "sudoku" trademark notes, share-grid mechanics — read: full
- [S50] @puzzle internal research, `research/product/ai-galleries-landscape.md` — local file — Claude Explore mechanics, AI galleries, itch.io counts (not repeated here) — read: full
- [S51] GameDev Reports, "Bryter: Women Gamers in 2026" (Oct 2026) — https://gamedevreports.substack.com/p/bryter-women-gamers-in-2026-powered — Newzoo 2024 figures (72% of online women play games; women are 45% of players), second-hand — read: full
- [S52] Engadget, "NYT Games has a year-in-review thing now too" (Dec 16 2025) — https://www.engadget.com/gaming/nyt-games-has-a-year-in-review-thing-now-too-203000878.html — NYT "Year in Games" recap on its apps and mobile web — read: full

_Sources added in verification (2026-12-10):_

- [S53] AppMagic, "The Essentials of Using AppMagic for Mobile Market Analysis" — https://appmagic.rocks/tool-descriptions/essentials-new — "The app revenue we display is the net revenue from IAP… exclude platform fees and include taxes. We do not track ad revenue." — read: full
- [S54] PocketGamer.biz, "Why Sensor Tower acquired rival AppMagic" (May 20 2026) — https://www.pocketgamer.biz/why-sensor-tower-acquired-rival-appmagic/ — Sensor Tower acquired AppMagic (May 2026) after its data.ai acquisition; AppMagic kept as the SMB product — read: full
- [S55] PocketGamer.biz, "Mobile gaming IAP dipped 2% as ad spend climbed in H1 2026" — https://www.pocketgamer.biz/mobile-gaming-iap-dipped-2-as-ad-spend-climbed-in-h1-2026/ — Sensor Tower H1 2026 Gaming Digital Market Index: strategy $9.3B, puzzle $8.1B (+~20%), downloads fell in every genre (−12% overall), puzzle 33% of game ad spend — read: full
- [S56] Apple App Store, Block Blast (US listing) — https://apps.apple.com/us/app/block-blast/id1617391485 — "Free · In-App Purchases"; subscriptions at $4.99 a week, $9.99 a month and $49.99 a year (read 2026-12-10) — read: full
- [S57] Google Play, Block Blast! (US listing) — https://play.google.com/store/apps/details?id=com.block.juggle&hl=en_US&gl=US — "Contains ads · In-app purchases" (read 2026-12-10) — read: full
- [S58] Apple iTunes Search API, query "meowdoku" (US) — https://itunes.apple.com/search?term=meowdoku&entity=software&country=us — Meowdoku! (seller Oakever Games, released 2026-05-19) and its rule text; two other animal-themed one-per-region grids, listed 2026-04-22 and 2026-07-26 — read: full
- [S59] Mobilegamer.biz, "November's mobile game download chart: Free Fire, Block Blast, Roblox, PUBG Mobile Flash, more" (Dec 8 2026) — https://mobilegamer.biz/novembers-mobile-game-download-chart-free-fire-block-blast-roblox-pubg-mobile-flash-more/ — AppMagic, Nov 2026: Block Blast 23.2M (#2), Meowdoku 12M (#7, >17M in October), Arrow Puzzle out of the top 20, Amaze Go 35th — read: full
- [S60] WN Hub, CrazyGames US browser study (item 50915) — https://wnhub.io/news/analytics/item-50915 — hypercasual 78.8%, puzzle 20.6%, other genres 0.5% "of the company's tracked playtime" — read: full
- [S61] Games Press, CrazyGames media alert (May 15 2026) — https://www.gamespress.com/Browser-game-platform-CrazyGames-releases-extensive-analysis-of-US-bro — the original release; the full text needs a login — read: snippet (first paragraph only)
- [S62] Valve, Steamworks documentation: "User Reviews - Get List" and "IUserReviewsService" — https://partner.steamgames.com/doc/store/getreviews and https://partner.steamgames.com/doc/webapi/IUserReviewsService — `/appreviews` deprecated; `GetAppReviews` replacement needs no key; plus our API readings for Blue Prince (1569580) and The Roottrees are Dead (2754380) on 2026-12-10 — read: full (measured)
- [S63] Notebookcheck, "Steam averages almost 70 new games a day in 2026" (Aug 20 2026) — https://www.notebookcheck.net/Steam-averages-almost-70-new-games-a-day-in-2026.1374113.0.html — SteamDB: 16,115 releases by Aug 20 2026; 21,344 in 2025; 18,478 in 2024 — read: full
- [S64] Kotaku, "2026 Has Already Seen More Games Added To Steam Than All Of 2025…" (Oct 16 2026) — https://kotaku.com/steam-valve-slop-ai-genai-vibe-coding-pc-game-releases-2000746749 — SteamDB: 21,248 in 2025, 21,388 by Oct 16 2026; vibe-coding commentary — read: full
- [S65] Inven Global, "Weekly Steam releases surpass 1,656, more than doubling previous record" (Nov 4 2026) — https://www.invenglobal.com/articles/28193/weekly-steam-releases-surpass-1656-more-than-doubling-previous-record — ICO Partners weekly records (670 → 720 → 757 → 1,656); SteamDB 24,513 by Nov 5 2026; 18,424 (2024) and 21,204 (2025) — read: full
- [S66] NBC New York, "Hardest Wordle, Connections games of 2025" (Dec 2025) — https://www.nbcnewyork.com/entertainment/entertainment-news/hardest-wordle-connections-games-2025/6436464/ — independent copy of the 2025 NYT Games totals (11.2B; Wordle 4.2B … Pips 612M) — read: full
- [S67] Press Gazette, "New York Times boosts digital subscribers by 420,000 in three months" (Nov 2026) — https://pressgazette.co.uk/media_business/new-york-times-boosts-digital-subscribers-by-420000-in-three-months/ — 13.2M digital-only (+12.4% YoY), 13.8M total, ARPU $9.93 — read: full
- [S68] TheWrap, "New York Times Adds 420,000 Subscribers as Q3 Digital Revenue Rises" (Nov 2026) — https://www.thewrap.com/industry-news/business/new-york-times-adds-420000-subscribers-as-q3-digital-revenue-rises/ — +420K; ARPU $9.93 vs $9.79 a year earlier, per 28-day billing cycle — read: full

## Gaps

These were found during verification on 2026-12-10. The brief asks for each of them, but the report does not answer them.

- **Ad revenue is missing from every revenue ranking.** AppMagic "do[es] not track ad revenue" [S53], and the ST and Naavik figures are IAP only. The sub-genres that earn mainly from ads (block placement, arrow, sort, logic grids such as the cat-themed grid) are therefore under-ranked by revenue. No public ad-revenue estimate by puzzle sub-genre was found.
- **2023 baseline.** The brief covers 2023–2026, but the market figures here start in 2024. The only 2023 data points are Wordle's 4.8B plays, AARP and WaPo. A 2023 puzzle IAP total and sub-genre split, for example from ST's *State of Mobile Gaming 2024*, were not added.
- **data.ai, Newzoo and GameRefinery.** data.ai no longer exists as an independent source because it is part of Sensor Tower [S54]. Newzoo and GameRefinery puzzle figures remain paywalled.
- **Logic/number, trivia, jigsaw and match-pair IAP** are still unknown (see the Open questions).
- **Guardian, Washington Post and Puzzmo:** the newest figures are from 2020–2023. No 2025–2026 numbers were found.

## Verification log

An adversarial check on 2026-12-10. We tried to refute each claim against an independent or primary source rather than re-reading the author's source. "Confirmed" means a second reading or source agrees. "Corrected" means the text above was changed; each change is marked "(corrected in verification)".

| # | Claim | Verdict | Evidence |
|---|---|---|---|
| 1 | ST 2025: puzzle IAP +14%, strategy +20%; strategy the only genre to grow downloads across Asia, North America and Europe | **confirmed** | ST PDF re-read: "strategy IAP revenue up 20% and puzzle up 14%"; "Strategy was the only genre to grow downloads across Asia, North America, and Europe" [S1] |
| 2 | ST Q3 2026: puzzle $4.14B (+13%) vs strategy $4.15B (−20%); puzzle downloads 2.59B (+8%) | **confirmed** (secondary only) | WN Hub re-read verbatim [S10]. No ST primary was found. ST's H1 2026 index (strategy $9.3B vs puzzle $8.1B, gap narrowing) is consistent with it [S55]. Stays M |
| 3 | Naavik 2025: match-swap ~$5.3B (+1%, 54%); merge-2 ~$1.7B (+95%); sort ~$280M (+176.4%); screw >$206M, ~399M downloads (−12%); block ~$183M (+2,900%) | **confirmed** | Naavik re-read verbatim [S5]. A side claim was corrected: see #20 |
| 4 | AppMagic: word $270M and hidden object $300M in 2025, both declining; casual puzzle $8.7B net; H1 2026 1 of 120 new match-3 games reached $100K a month | **confirmed** | AppMagic blog [S6] and PocketGamer.biz [S8] re-read. The blog does not say "net", but net is AppMagic's documented default [S53] |
| 5 | NYT Games 2025: 11.2B solves; Wordle 4.2B, Connections 1.6B, Strands 1.5B, Mini 1.4B, Spelling Bee 667M, Pips 612M; Wordle 5.3B in 2024 | **confirmed** | NBC New York carries the identical breakdown [S66]. A Media Operator gives 4.8B, 5.3B and 4.2B [S22]. 2024 TODAY and CBS coverage of 5.3B and 11.1B [snippet] |
| 6 | NYT Q3 2026: 13.22M digital-only (13.76M total), +420K, ARPU $9.93; Games not reported separately | **confirmed** | Press Gazette and TheWrap [S67][S68]. The SEC URL returned 403 to us. Neither account gives a Games count |
| 7 | ESA 2026: puzzle played regularly by 59% of players 8+; 71% of females vs 49% of males; Boomers/Silent 74%; Gen Z 51% | **confirmed** | ESA PDF table "Genres Played Regularly in Past Year, Among total players age 8+" [S31] |
| 8 | Steam: 3,950 Puzzle releases in 2025 (21.1% of 18,750); 5,700 in 2026 (18.4% of 30,975); 26,445 released in total | **confirmed** (re-measured) | Our re-run reproduced the Puzzle figures exactly and all games within ±50 (18,725; 31,000) [S39]. Side corrections: see #19 |
| 9 | Steam `appreviews` returned 302, so tooltips were used | **corrected** | The 302 reproduces even for Portal 2, but it is not a session glitch: Valve marks the endpoint deprecated and `GetAppReviews` works [S62]. The tooltip counts are English-only, confirmed against the API to within 0.3% |
| 10 | Block Blast has no IAP; installs fell from >26M (Mar 2026) to <14M (Jun 2026) | **corrected** | It was ad-only through 2025 [S11], but its Dec 2026 store listings show IAP subscriptions [S56][S57]. The install fall is AppMagic's estimate [S15][S18], yet ST kept it in the June top 5 [S17] and AppMagic had it back at 23.2M (#2) in Nov 2026 [S59] |
| 11 | June 2026: Arrows 25.1–25.3M, Amaze Go 23.1–23.2M, Arrow Puzzle 16.4M; mostly from India | **confirmed** (AppMagic) | PocketGamer.biz 25.1M and 23.1M [S16]; ixbt 25.3M, 23.2M and 16.4M [S18]; Mobilegamer.biz "mostly out of India" [S15]; ST lists all three in its June top 10 [S17]. Added: all three were out of the top 20 by November [S59] |
| 12 | CrazyGames: 79% and 21% are "#1 share of the year", and Outlook Respawn's 99% playtime is a misreading | **corrected** (downgraded to unverifiable) | WN Hub independently reads 78.8%, 20.6% and 0.5% as playtime shares [S60]. The primary needs a Games Press login [S61]. Neither reading can be confirmed |
| 13 | Puzzle is mobile's #2 genre by revenue | **confirmed** | ST 2025 chart read by eye: puzzle ≈ $14.4B vs RPG ≈ $13.7B, strategy ≈ $20B [S1][S3]. H1 2026 #2 on both AppMagic [S9] and ST [S55] |
| 14 | Puzzle revenue +13–20% a year "on every tracker" | **corrected** | AppMagic casual puzzle 2025 was +7.6% [S7] |
| 15 | Puzzle downloads "turned up in 2026" | **corrected** | ST H1 2026: downloads fell in every genre (−12%) [S55]. The upturn shows only in ST Q3 (+8%) [S10] |
| 16 | LinkedIn 84% and 86% return rates belong to Zip and Patches | **corrected** | Both newsroom posts give them for LinkedIn Games overall [S23][S24] |
| 17 | Meowdoku is a sudoku-like or Minesweeper-like number grid; publisher unclear | **corrected** | App Store rule text: one cat per region, row and column, no touching (the Queens/"star battle" family); seller Oakever; Mobilegamer.biz "Learnings/Oakever" [S58][S59] |
| 18 | The block leader is in decline, and arrow is the top-growth sub-genre (§7, §8) | **corrected** | November 2026 AppMagic chart: Block Blast back to #2; arrow titles out of the top 20; Meowdoku #7 [S59] |
| 19 | 2026 Steam releases "spread through the whole year"; 18,750 consistent with SteamDB | **corrected** | SteamDB-based reports show strong back-loading (16,115 by Aug 20 → 24,513 by Nov 5) [S63][S65]. SteamDB counts 21,204–21,404 for 2025, so our search sees ~87–88% [S63][S64][S65] |
| 20 | The top sort title's "US CPI ≈ $0.50" | **corrected** | Naavik: "$0.50 CPI on Android in early 2025, according to this case study" [S5] |
| 21 | Pips launched Aug 18 2025 | **confirmed** [snippet] | TODAY, NBC and Tom's Guide results agree, seen in search results only |
| 22 | AARP 50+: puzzle/logic 73%, matching 48%, number placement 32%, hidden object 25%, 52% vs 37% daily, 12 h a week, 36% word favourite | **confirmed** | AARP page re-read [S32] |
| 23 | GameAnalytics: median session 5–6 min, top quartile 8–9 min, ~22 min daily | **confirmed** | PDF re-read [S33] |
| 24 | US match-3 UA cost above $30 | **confirmed** (reworded) | DoF: "user acquisition costs reaching above $30 per user in the US" [S12] |
| 25 | Blue Prince 2M+ players | **confirmed** | KitGuru [S43]. The count includes day-one Game Pass and PS Plus Extra players. No 2026 update was found [snippet] |
| 26 | June 2026: puzzle's fifth-best month (+18% YoY); Royal Match $146.2M | **confirmed** | PocketGamer.biz re-read [S16] |

**Code.** `market-and-genres.steam-measure.py` is Python, not JS. It was run on 2026-12-10 with `years 1664 2024 2026` and `years all 2024 2026`, and the results matched the report. We found no bugs. We added a `reviews` mode that uses Valve's documented `GetAppReviews` replacement and tested it on two app IDs.
