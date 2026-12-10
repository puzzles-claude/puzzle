# Growing an audience for @puzzle: a creator growth playbook

_Scope: how puzzle creators and small studios built web audiences (Show HN, Reddit, short video, newsletters, Discord, viral daily games), shareable-result mechanics, launch playbooks and timing, titles and thumbnails, community management, collaboration, and how curated galleries pick work, applied to Claude Explore · Researched 2026-12-10_

Confidence labels: **H** means a primary source read in full. **M** means a reputable secondary source read in full, or a primary source with a known gap. **L** means search snippets, mechanical third-party summaries, or a single anecdote. **[I]** marks my own inference. **[own analysis]** marks numbers I computed from raw data (method given).

---

## TL;DR

- **Explore's "Everyone" page is hand-picked, there is no documented way to apply, and it can't send search traffic.** Anthropic picks each artifact ("a small exhibition") and asks search engines not to index Explore, profiles or the artifacts on them. Explore and profiles are also not in the Claude mobile apps, and the public page and public profiles are unavailable in the EU and UK (corrected in verification: "no way to apply" is an inference from the docs, which describe no application route) [S22, S23, S24, H]. Growth has to come from links you share, from remixes, and from maybe being featured. If Anthropic features one artifact, "people who select it may also see other artifacts from your public profile", so a coherent profile multiplies every feature. [S22, S24, H]
- **Remixing works like a backlink.** A "Make your own" copy may say "Based on" and link back to the original. Remixers can add their copies to their own profiles. Profiles show view, reuse and heart counts publicly. Build every template so it is easy to remix. [S22, S23, H]
- **A Show HN is a one-day pulse, and the bar went up in 2026.** Across all Show HN posts the median scores 2 points and 50 points is the top 6%. For the top 500 GitHub-linked posts, the star bump has a half-life of about 24 hours [S9, M]. In my sample of ~1,300 puzzle-game Show HNs, posts in 2026 rose to 491 while the share reaching 100 points fell to 1.2% (6.4% in 2024). None of the 82 titles that mention AI reached 100 [own analysis of S4]. An independent re-run with two different keyword filters reproduced the pattern: 1,241–1,325 posts, 3.5% at ≥100 points overall, 0.7–0.8% in 2026 vs 6.9–7.2% in 2024, and 0 of 75–89 AI titles at ≥100 [S53].
- **HN now explicitly rejects low-effort AI work.** The Show HN rules say "Don't post quickly-generated one-offs; anybody can do that now". The moderator's tips (edited 2026-03-28) say not to use an LLM to write or edit any of the post text. Post as a person, not as a brand account. [S1, S2, S3, H]
- **What hit HN in puzzles:** a genuinely new mechanic ("I may have created a new type of puzzle", 1,859 points), a personal first-person frame, honest technical detail about the generator and curation, no signup, and an author who fixes bugs in the thread within hours. [S5, S8, H]
- **Wordle's curve came from its share text.** It went from 90 players (1 Nov 2021) to more than 300,000 (2 Jan 2022) to more than 2 million a week later (Wikipedia, citing The Guardian of 11 Jan 2022) [S13, M]. The emoji grid was invented by players in New Zealand, and Wardle then built it into the game [S10, S11, H/M]. 1.2 million tweets with the squares were sent between 1 and 13 Jan 2022 [S11, M].
- **The share text should tell the player's story without spoiling the answer.** Wardle deliberately left the URL out of the grid for looks and to avoid "an agenda to get you to share" [S10, H]. @puzzle depends on links far more than Wordle did, so put a short link on its own line and let the player turn it off [I].
- **On this platform**, the share button must call `clipboard.writeText` from a click, Web Share is blocked, and the text must also show on screen. Challenge links can only use a plain `#name` hash such as `#p-8f3k2q`, which Share's Copy link keeps. The page's `thumb.png` (about 1200×630) is also its link-preview image, but only a page published from files (not a single-document publish, and not one made from a type) can set one (corrected in verification) [S25, S46, H].
- **Reddit is subreddit by subreddit.** Reddit Rule 2 asks you to "participate authentically" and bans spam and content manipulation [S35, H]. Puzzle subreddits tend to route promotion into designated threads or ask you to check with mods first [S36, L]. r/WebGames wants direct links to browser-playable games and a three-month wait before reposting [S38, L]. Verify the sidebar every time.
- **Mass production is spam everywhere.** YouTube names "automated or synthetic mass-production" and "malicious clickbait" [S32, H]. TikTok keeps "unoriginal or reused material" out of the For You feed [S33, H]. itch.io delists reskins and "excessive amounts of automatically generated or AI-generated content" [S28, H]. Explore says "Spam and abusive content aren't allowed" [S22, H]. One good template beats ten variants.
- **Curated stores publish their criteria.** For games, Apple lists gameplay design, art, controls, replayability, sound, technical performance, value, accessibility and "a fresh approach to a familiar category" [S27, H]. Treat that list as the best public proxy for what a hand-picked gallery rewards [I].
- **Grow slowly.** In late 2023 Puzzmo let in 500 new players a day, and it reached more than 600,000 monthly players by June 2024, with subscriber early access before wide release [S19, S20, M]. Note for creator collaborations: under the FTC Endorsement Guides, even "early access to a product" can be a material connection that a promoter must disclose [S51, H]. neal.fun announced a new page every one to four weeks on one channel for months [S15, M].
- **Visitors can't reply inside the artifact.** On Explore they can't comment, save data or ask Claude [S22, H]. Feedback, email sign-up and community have to live off-artifact: a Discord, a newsletter, or a GitHub Discussions page linked with a plain `<a href>`.
- **In 2026, the "Claude look" is a liability.** HN commenters now spot "Claude-style" default themes and AI-generated puzzle content and call them out [S6, H]. Distinctive art direction and hand-curated puzzle sets are part of the growth strategy, not polish.

---

## Findings

### 1. Channel map

| Channel | What reliably works (evidence) | Spam line | Fit for @puzzle |
|---|---|---|---|
| Claude Explore and profile | Hand-picked by Anthropic, no application. Featuring a piece shows people your other profile artifacts. Public counts of views, reuses and hearts. Not indexed by search engines [S22–S24, H] | Usage Policy, and "Spam and abusive content aren't allowed". Every profile addition goes through a safety and policy check [S22, S23, H] | Core home. Treat the profile as a curated portfolio, capped at 100 artifacts [S23, H] |
| Hacker News (Show HN) | New mechanics, personal story, technical detail, no signup, author present. One-day pulse [S1, S3, S5, S9] | No asking for upvotes, no booster comments, no LLM text, no brand usernames, no quick generated one-offs [S1–S3, H] | Occasional big launches (1–2 a year per project) for genuinely new puzzle types |
| Reddit | First-person "I made X" with a GIF and a specific ask, in subreddits that allow it [S36, L] | Rule 2: authentic participation, no spam or manipulation [S35, H]. Per-subreddit promo threads, mod permission, repost waits [S36, S38, L] | Targeted genre communities, with value-first posts |
| Short video (TikTok, Shorts) | Little hard evidence for web puzzles. Dedicated Wordle TikTok accounts appeared in Jan 2022, after it took off on Twitter [S11, M] | YouTube: mass production, malicious clickbait. TikTok: unoriginal content not eligible for the For You feed, fake engagement [S32, S33, H] | Experimental. "Solve-along" clips cut from real play [I] |
| Long-form YouTube | Expert real-time solving (Cracking the Cryptic: 216K followers in May 2020, 708K subscribers in Oct 2026) [S16, S17, M] | Same as above | Collaborate with solvers rather than build a channel first [I] |
| Newsletter | Completion-gated sign-up (Bracket City) [S7, H]. Weekly puzzle column (Fiddler on the Proof) [S42, L] | CAN-SPAM: honest headers and subject, opt-out, postal address [S44, L] | Weekly "new puzzle drop" digest hosted off-platform |
| Discord | The puzzle-design community ("thinky") grew from a 2018 Discord [S41, L] | No unsolicited bulk messages, no artificial member growth [S34, H] | Feedback hub and early-access ring |
| Twitter/X, Threads | Wordle's spread [S11]. neal.fun's "New post!" cadence [S15]. The Password Game: 11,000+ retweets on day one [S14, M] | Platform manipulation rules (not researched in depth) | Release announcements with a GIF and link |

### 2. Case studies

#### 2.1 Wordle: from 90 players to an acquisition in three months

- **Curve.** It went from 90 players on 1 Nov 2021 to more than 300,000 on 2 Jan 2022 and more than 2 million a week later (Wikipedia, citing The Guardian of 11 Jan 2022; corrected in verification, as this said "citing NYT"; the Guardian page itself could not be fetched here) [S13, M]. BuzzFeed gives "from 90 users to 2 million" since November [S11, M]. Twitter data via BuzzFeed: 1.2 million tweets containing the green-and-yellow squares between 1 and 13 Jan 2022, and 228 articles in under a month [S11, M]. The NYT bought it on 31 Jan 2022 for a sum in the "low seven figures" [S10, S13, H/M]. Its player count peaked in March 2022 and a year later held at about half that peak (NYT talk at GDC 2023, via Wikipedia) [S13, M].
- **How it spread.** Family group chats came first. Wardle's sister-in-law's dormant family chat was "reinvigorated" [S10, H]. Then a New Zealand Twitter thread (24 Nov 2021) became the hashtag #DailyWordleClub [S11, M]. A player started typing her result as an emoji grid; others copied her; Wardle "implemented it into the game" [S10, H]. BuzzFeed credits "Elizabeth S.", a NZ government adviser [S11, M]. Coverage then moved from Australia to the UK and Canada and on to the NYT's 3 Jan 2022 profile [S11, M].
- **Design decisions Wardle credits** (his GDC 2022 list of "things you're not meant to do"): a word game, one puzzle a day, a website not an app, a terrible URL, no self-promotion, no games business, no monetization [S10, H]. He wanted "three minutes of your time a day". The daily limit "very subtly introduced a social element", which he "wasn't intentional about" [S10, H].
- **The share text.** "When you play Wordle by yourself you go on a journey… this emoji grid becomes a way in which you can share that story" [S10, H]. He left the URL out because a link "kind of looks crappy", and because "if the game has an agenda to get you to share… Am I encouraging them because they want to do it? Or… because it's good for the game." The cryptic grid "became a club that you're either part of or not part of" [S10, H]. The early group's norm of "never tweeting the answer" meant "no feeling of exclusion or being too late" [S11, M].
- **Backlash is part of the curve.** "Games that market themselves by encouraging users to spam Twitter annoy the piss out of me" (a quoted user) [S12, M]. Twitter suspended a bot that replied to result grids with the next day's answer [S13, M].
- **Clones and trademarks.** Ad-supported App Store clones appeared and were removed within the month. After the purchase the NYT filed a trademark application, sent DMCA takedowns to GitHub clone repositories, and took action against "Worldle" [S13, M]. **For @puzzle:** never use "Wordle", "-le" names or NYT game names in titles. Use generic names such as "five-letter deduction" or "four-group sorting" [I; see research/legal].

#### 2.2 Daily-game successors: what the outcomes looked like

| Game | Path | Outcome | Source |
|---|---|---|---|
| Termo (Portuguese five-letter game) | Launched 5 Jan 2022 | 100,000 daily players within ten days. Server crash, then moved to 4× capacity | [S13, M] |
| Connections (NYT) | Web-only beta from 12 Jun 2023, "only being findable via search or in the menu of other games" | NYT's second most-played game by 28 Aug 2023, "despite minimal promotion". "Millions of people playing it weekly". "About nine out of 10" players finish (TechCrunch only; not re-read in verification). The head of games credited the "human-made component" of an editor trying to outwit players | [S21, M; S47, S48, H/M] |
| Quordle; Heardle | Independent daily games | Bought by Merriam-Webster (Jan 2023) and Spotify (Jul 2022) | [S13, M] |
| Bracket City | Show HN 24 Feb 2025 (109 points), one author writing every puzzle, a new one "at midnight ET every day" | Moved to The Atlantic, announced 8 Apr 2025, with the creator continuing alongside The Atlantic's director of games | [S7, S18, H] |

Pattern [I]: a daily cadence, one canonical puzzle per day, a puzzle number, and spoiler-free sharing are the shared core. Publishers buy games with a proven daily habit, and finish rate (Connections' "nine out of 10") is a signal they quote.

#### 2.3 neal.fun and The Password Game: cadence on one channel

- Neal Agarwal launched neal.fun on 26 Oct 2017 with a tweet. He then announced new pages on 5 Nov, 20 Nov, 9 Dec, 22 Dec and 30 Dec 2017, and on 15 Jan, 24 Jan, 3 Feb and 4 Mar 2018 (the first seven tweets start "New post!"; the 3 Feb and 4 Mar ones are worded differently). That is ten releases in about four months. After that the gaps grew to months (1 Jun, 15 Jun, 13 Dec 2018) [S15 citations, M]. After graduating he "was able to make a full-time living from ad revenue on neal.fun" [S15, M].
- The Password Game (27 Jun 2023, two months of development): its announcement tweet passed 11,000 retweets in the first day, the developer reported more than one million visits that day, and it passed 10 million visits by Oct 2023. Some rules were "suggested to him on Twitter" [S14, M].
- Lesson [I]: a steady release rhythm on one channel the creator owns builds a following that each hit then grows. Inviting the audience to suggest mechanics turns them into co-authors.

#### 2.4 dogbunny: from Show HN prototype to product

- On 18 Sep 2022 Conrad Barski ("the 'Land of Lisp' guy") posted "Show HN: I may have created a new type of puzzle": **1,859 points, 464 comments**, the top puzzle Show HN in the dataset [S5, S4, H]. It was "whipped up kinda fast". He "didn't really expect anyone to care enough to solve the puzzle" and promised to "build out the website and post regular puzzles" [S5, H].
- On 17 Nov 2022 he posted "I finished my site for daily dogbunny puzzles, as I promised on HN" (244 points). It reached the top "after 5 minutes", the server buckled under the "hug of death", and he described the generator (Zig, graphviz layout, then manual refinement and curation) [S5, H].
- Lessons [I]: (1) a novel mechanic is the strongest Show HN hook; (2) a prototype is acceptable on HN and keeping your promise earns a second launch; (3) on claude.ai, hosting load is the platform's problem, but anything that depends on `db` or `room` won't work for Explore visitors anyway [S22].

#### 2.5 Puzzmo: deliberate slow growth plus subscriber early access

- Launched under Hearst. In Nov 2023 it ran a "slow growth strategy" that let "500 new players… access the platform each day (if they can prove their puzzling prowess)". Hearst and its funder "aren't targeting 'exponential growth'" [S19, M].
- By June 2024: **more than 600,000 monthly active players**, two-thirds of revenue from subscribers, and average games played per day "growing by 20 percent month-over-month". New games usually get a "three-month subscriber-only early access period", but Pile-Up Poker "tested well enough… to warrant a fast-track wide-release" and became the most-played title [S20, M].
- On onboarding: "with instruction pop-ups, people just close them", so Puzzmo moved to "a little goal at the top of the page that's very vague" and sandbox learning [S20, M].
- Collaboration rescued a cancelled game. Gage had cancelled Pile-Up Poker. Then the team's crossword editor asked "what if it was three cards? And what if you could play them anywhere?", and the game "very quickly fell into this zone which is basically the game you see today" [S20, M].
- Lesson [I]: gating and early access build a core that gives feedback before the wide launch. For @puzzle: share a private link with a small ring (Discord or newsletter) before adding to the profile.

#### 2.6 Cracking the Cryptic: an expert format and diverse revenue

- The channel started in 2017 with two English puzzle experts (a former UK sudoku and puzzle team member, and a 14-time Times Crossword champion) solving in real time with commentary [S16, M]. The 26-minute "Miracle Sudoku" video (10 May 2020) had about 787,800 views when the channel had about 216,000 followers [S17, M]. As of 9 Oct 2026: **708,000 subscribers, 322 million views** [S16, M].
- Revenue includes twelve variant-sudoku apps, sold as paid apps rather than ad-supported ones [S16, S45, M], and a Kickstarter book in Oct 2020 that "reached its initial target within 24 hours", with a second volume in Oct 2022 [S16, M].
- Lesson [I]: the hook was watching a human think, not the puzzle file. @puzzle should court such solvers (send hand-crafted puzzles they can solve on camera) rather than compete with them.

#### 2.7 Newsletters and community hubs

- **Bracket City**: "The only way to sign up for the email list is to finish a puzzle!" Subscribers get a "Word of the Day" email written by James Somers, a guest collaborator [S7, H]. That double hook (sign up only after a success, then get content from a guest) is directly reusable.
- **Fiddler on the Proof**: Zach Wissner-Gross's Substack calls itself the "spiritual successor" to FiveThirtyEight's The Riddler. It promises puzzles every Friday, launched in July 2023, and has a paid tier. Subscriber counts on the page read "over 4,000" and "4.8K+" [S42, L].
- **Thinky Games**: the "thinky" puzzle-design community traces to a 2018 Discord started by Alan Hazelden (Draknek & Friends). It now runs a Discord, a newsletter, ThinkyCon, awards and an annual Thinky Direct showcase; the 2026 edition (its second) on 28 May had more than 40 titles (the date, "second annual" and 40+ count were confirmed from the Games Press release preview in verification; the 2018 Discord origin was not, because thinkygames.com sits behind a bot wall) [S41, L].

### 3. Show HN: what makes a puzzle game reach the front page

#### 3.1 Rules that apply to an artifact launch

- Show HN is "for something you've made that other people can play with". It needs to be easy to try, "ideally without barriers such as signups or emails". New Show HNs appear on /shownew and reach /show after "a small points threshold" [S1, H].
- **2026 additions:** "The project should be non-trivial. Don't post quickly-generated one-offs; anybody can do that now. Share something that is deeply personal and interesting to you. Explain how and why." The project "must be something you've worked on personally and which you're around to discuss". Newsletters and sign-up pages are off topic for Show HN, so a newsletter launch is not a Show HN [S1, H]. The site guidelines say "Please don't put generated text in HN posts… please don't automate posting", and in comments, "Don't post generated text or AI-edited text" [S2, H].
- The moderator's tips (edited 2026-03-28) [S3, H]:
  - "Write your text by hand. Don't use an LLM to generate any of it (not even a tiny bit, including to edit or spruce it up)… This is a big dividing line at present!"
  - Include the backstory and "what's different". Drop "language that sounds like marketing". Personal stories and technical details "are great".
  - "Don't have your username be that of your company or project."
  - "Make sure your friends and users do not add booster comments."
  - Re-post as a Show HN only if "significantly different", with a link to the previous thread, and "probably only… once or twice a year".
  - Put an email address in your profile "so we can contact you if we notice anything, and also so we can send you a repost invite. We do that sometimes."
- **Platform check:** "You can open public artifacts without a Claude account" [S22, H], which meets the no-signup expectation. Whether a public artifact link opens for EU/UK visitors is not documented (see Open questions).

#### 3.2 Base rates (own analysis)

Method: the HN Algolia `search_by_date` API with `tags=show_hn`. Queries: puzzle, game daily, wordle, sudoku, crossword, word game, logic, riddle, nonogram. Window: 2021-01-01 to 2026-12-10. Kept titles matching puzzle/word/logic keywords **and** game keywords. Final scores only [S4].

| Year | Puzzle-game Show HNs | Median points | ≥50 points | ≥100 points |
|---|---|---|---|---|
| 2021 | 40 | 2.5 | 5.0% | 5.0% |
| 2022 | 255 | 2 | 9.8% | 6.3% |
| 2023 | 96 | 2.5 | 7.3% | 4.2% |
| 2024 | 140 | 2.5 | 10.0% | 6.4% |
| 2025 | 282 | 2 | 6.4% | 2.8% |
| 2026 (to 10 Dec) | 491 | 2 | 2.4% | 1.2% |
| All | 1,304 | 2 | 6.0% | 3.5% |

This matches the all-categories baseline (median 2, top 6% at 50) [S9, M]. The 2026 surge in volume with a collapsing hit rate fits the new "quickly-generated one-offs" rule [I]. Competition context: all Show HN volume reached 28,302 posts in 2025, about 200 a day [S9, M].

**Re-run in verification [S53]:** the same Algolia queries and window, filtered with two keyword sets of my own (the original filter is not fully specified), gave 1,325 and 1,241 posts. Both gave median 2, 6.3% at ≥50 and 3.5% at ≥100 overall. By year at ≥100: 2024 6.9–7.2% (n=139–144), 2025 3.0% (n=268–296), 2026 0.7–0.8% (n=436–476). The direction and size of the 2026 drop hold, but exact per-year figures move by about ±0.5 points depending on the filter. Treat the table as ±1 point. The dogbunny post (1,859) is the highest-scoring puzzle Show HN in both re-run sets; next are a math-mysteries puzzle game (1,054, 2024) and "Can you lose at Wordle if you tried?" (676).

Title patterns (same dataset; correlations, not causes, and some groups are small):

| Title feature | n | ≥100 points with | ≥100 points without |
|---|---|---|---|
| "I/We made/built/wrote/created…" | 117 | 9.4% | 2.9% |
| A question ("Can you lose at Wordle if you tried?") | 17 | 17.6% | 3.3% |
| "My mom/grandma…" personal frame | 8 | 12.5% | 3.4% |
| "New type/kind of puzzle" | 9 | 11.1% (the 1,859-point post) | 3.4% |
| Mentions AI/LLM/GPT/Claude | 82 | **0.0%** | 3.7% |
| "Daily" | 395 | 3.0% | 3.6% |
| Wordle or "-le" reference | 339 | 2.9% | 3.6% |

Re-run check [S53]: "I/We made…" gave 7.4–7.8% with vs 2.8–2.9% without (n=153–163), so the lift is about 2.5–3× rather than the 3.2× above. Questions gave 20–21% (n=14–15). AI titles gave 0% (n=75–89; the best scored 94). "Daily" and "-le" titles were again at or slightly below the base rate (corrected in verification: treat the "I made" lift as about 2.5–3×).

Top 2026 puzzle Show HNs were mostly a daily puzzle crossed with a niche domain: mini golf (320), an ad-free logic site (251), electoral districting (244), crowd-guessing (124), CPU-from-gates (102), watchmaking (90), history ordering (74), day-trading charts (70) [S4, own analysis]. Pattern [I]: in 2026 a plain "daily word game" no longer stands out, while "puzzle × a specific identity or domain" does.

#### 3.3 What the winning threads had in common (13 threads read in full)

From the OP texts and replies in [S5–S8], H:

1. **Backstory plus what's new.** Hexapipes: "I wanted to share this puzzle game I made during my vacation… the solver could generate new puzzle instances". Figure: "Bejeweled meets Wordle", with an honest account of brute-force generation and hand curation. Kuboble: "two years and hundreds of hours", listing "no ads, no tracking, fully offline".
2. **Generator plus human curation, told honestly.** Almost every top thread drew "how are puzzles generated?" Good answers named the method and the curation step: Figure's "brute force solver" then "play through puzzles"; dogbunny's Zig generator, graphviz, then manual refinement; Kuboble's exhaustive board generation then curation.
3. **The author answers and ships fixes in the thread.** Eight Colors' author owned the back-button hijacking (pushing a history entry per level), named the right API (`replaceState`) and promised a fix. Kuboble shipped a colourblind palette to /beta during the thread. Figure fixed keyboard clearing ("Keyboard navigation is fixed now"). Rotaboxes fixed a bug "that happens only in different timezones".
4. **Feedback is predictable.** Crude keyword counts over non-author comments in the 13 threads: mobile/phone 135, difficulty 70, sharing 62, unclear rules/tutorial 55, signup/ads/tracking 46, AI 38, keyboard 28, hints 24, undo 17, back button/history 11, colourblind 9 [own analysis]. These are your pre-launch checklist.
5. **2026-specific.** In the Puzzle Lair thread (251 points, Jun 2026), commenters flagged a "perfectly symmetrical 'diamond'" nonogram as AI-made, said "the front page is full of LLM smells", and that "the fonts and text style… scream of Claude Opus/Fable". One said "Claude has… maybe 20-30 different strongly themed websites it knows how to make… all the sites it does this way look exactly the same". About a forced sign-up wall, one commenter asked "Is this the new spam?" (corrected in verification: it was a question, not a statement) [S6, H].

#### 3.4 Timing

- All Show HNs, from a 188,085-post dataset (2012–Apr 2026); the timing heatmap uses only posts from 2021 on (corrected in verification). Best slot Monday 00:00 UTC, with 10.8% reaching 50+, then Sunday 02:00 (9.8%) and Saturday 19:00 (9.2%). Worst is Thursday 06:00 UTC at 2.6%. Mean scores peak around 12:00–15:00 UTC [S9, M].
- Puzzle subset [own analysis, n=1,304]: Sunday UTC posts reached 100+ 7.4% of the time (11/149), against 2.0–3.7% on other days. By 4-hour UTC block, 12:00–16:00 was 4.3% (18/421) and 00:00–04:00 was 0/117. The re-run reproduced this: Sunday 7.5–8.0% (12/150–160), Friday lowest at 1.0–1.1%, 12:00–16:00 4.3–4.6%, and 00:00–04:00 0/111–118 [S53]. The small samples conflict with S9's Monday 00:00 finding. **Practical rule [I]:** post Sunday or early Monday UTC (US Sunday afternoon or evening), and be free for the next 6–8 hours.
- Expect a pulse. For GitHub-linked projects scoring 258+, the median star gain was 509 on day 1, 40 on day 2, about 9 a day on days 3–7, and zero after that. This is the basis of the "24-hour half-life", and it measures stars, not visits. "A Show HN launch is not a growth strategy. It's a pulse." [S9, M]. Convert the pulse into followers who stay: a profile link, newsletter and Discord.

### 4. Reddit norms and self-promotion rules

- **Site-wide:** Rule 2: "Abide by community rules. Participate authentically in communities where you have a personal interest, and do not spam or engage in disruptive behaviors (including content manipulation)". Rule 5: "Be authentic… do not intentionally mislead others or impersonate" [S35, H].
- **The old 9:1 ratio** is described by a marketing agency as "retired… replaced with a qualitative spam policy", with moderators still thinking in ratios. The agency says marketing-relevant subreddits often expect "closer to 19 (5%) than 9 (10%)" [S37, L]. I could not read Reddit's help centre (blocked). Treat as unverified.
- **Per-subreddit** (Reddit and its mirrors were blocked from this environment, so all of the below is L and must be checked against the live sidebar):

| Subreddit | What third-party summaries or snippets say | Source |
|---|---|---|
| r/puzzles | Promotion only with mod permission or in recurring AutoModerator "Promote your project in this thread" posts. Upvoted: "clear, well-formatted original puzzles" | [S36, L] |
| r/WebGames | Links "must be games playable in a web browser", no download, "direct links to single WebGames", "Wait Three Months to Repost a Game". Mods can blacklist spammy or ad-heavy sites | [S38, L] (wiki mirror snippet) |
| r/incremental_games | "Feedback Fridays" plus your own topic. One developer reported traffic "about 30 times higher" after a beta soft launch there (2019) | [S39, L] |
| r/InternetIsBeautiful | Own projects allowed. Upvoted: "interactive, novel, polished web projects". "I made X" titles | [S36, L] |
| r/IndieGaming | Own projects allowed with disclosure. First-person dev update, screenshot or video, specific ask | [S36, L] |
| r/sudoku, r/crossword, r/wordle | No clear rule; "not permission". Crossword spoilers only in designated threads | [S36, L] |

- **Format that survives** [S36, L; consistent with HN evidence]: first person, what you made and why, one GIF or screenshot of play, a direct link, disclosure that it's yours, and a specific question ("is level 3 too hard?").
- **Indie-marketing practitioner view** [S40, M]: "test your gifs on Twitter and TikTok first. If they take off, start posting the same content to the platforms that are harder to create for". Reddit is "difficult… get the tone just right otherwise people call you out for self-promo". His ranking of wishlist sources across 100+ Steam games: festivals, TikTok "if you have the right type of game", streamers, Reddit, press, Twitter. That data is Steam-specific, so it is only a directional signal for web puzzles.

### 5. Short video and YouTube

- **Evidence gap.** I found no reliable, primary-sourced growth case study of a TikTok or Shorts creator of web puzzle games. Search results were anonymous anecdotes [L]. Documented cases are long-form (Cracking the Cryptic) or spillover (Wordle-dedicated TikTok accounts appeared in Jan 2022, once it was already big on Twitter) [S11, S16, M].
- **YouTube A/B testing** [S31, H]: up to 3 titles and/or thumbnails. The winner is chosen by "watch time share", not CTR, because "great titles and thumbnails… help a viewer understand what the video is about". Shorts can't be A/B tested (nor Scheduled Lives, Premieres before they end, or made-for-kids, mature or private videos). The feature is desktop-only in YouTube Studio and needs "advanced features" enabled. Tests take "a few days or up to 2 weeks". Thumbnails below 1280×720 are downscaled to 480p. Options that are too similar run longer and often end "Performed Same".
- **YouTube spam policy** [S32, H] bans "automated or synthetic mass-production… to churn out high volumes of similar content with minimal changes" (example: same music and "repetitive AI generated imagery across many videos"). It also bans "malicious clickbait", "sub-for-sub" schemes and repetitive "check out my channel" comments, while noting "It's okay to ask viewers to like, comment, or subscribe". "Creators should disclose when content is generated or meaningfully altered with AI." Three strikes in 90 days can end a channel.
- **TikTok** [S33, H]: "Content is also ineligible for the FYF if it includes unoriginal or reused material without anything new." TikTok "strictly prohibit[s] automation tools, scripts, or other tricks designed to bypass our systems" (corrected in verification: the ban covers automation aimed at bypassing its systems, not all tools). Content that tries to manipulate people into "inflating likes or follows isn't eligible for the FYF". Realistic AI-generated scenes must be labelled.
- **Formats that fit puzzles** [I, untested]: (a) a 20–40 s "pause and solve" clip: the board, one rule, a countdown, then the reveal and the link; (b) a "watch the deduction" clip of the one aha step; (c) creator commentary solving a player-submitted remix. Each clip must be cut from real play with distinct content, because templated batch output is exactly what the spam policies name.

### 6. Shareable-result mechanics

#### 6.1 Principles from the evidence

1. **One shared puzzle per period, numbered.** "Wordle 196 4/6" gives a common reference and a sense of a club [S10, S13].
2. **Spoiler-free journey, not just the outcome.** The grid shows the path (near misses, the breakthrough) without letters [S10, S12].
3. **Compact, platform-native text.** Emoji or Unicode blocks survive every chat app. Images don't paste as reliably [I].
4. **Player-invented forms are the best signal.** Watch what players type by hand, then build it in, as Wardle did [S10].
5. **Spoiler leaks are real.** The grid alone let a Show HN "Wordle decoder" guess players' guesses (90 points) [S4], and a bot posted answers until Twitter suspended it [S13]. Avoid share text that pins down the answer, especially in small-state puzzles [I].
6. **Social pressure cuts both ways.** Feeds filled with grids drew complaints and requests for mute buttons [S12]. Make sharing optional and quiet: a button on the result screen, not a pop-up [I].

#### 6.2 Platform implementation (from @puzzle platform research and the server guide)

- `navigator.clipboard.writeText` works "only from a click handler", and the page "must catch a refusal". Web Share and page-started downloads are refused. Offer a "Copy result" button **and** show the text in a selectable box as a fallback [S25, S46, H].
- Challenge links: "Only a plain #name passes between the artifact's URL and location.hash… Share's Copy link follow[s] the page's hash". Use `#daily`, `#p-8f3k2q` (a seed in letters and digits) or `#level-12`, read on load and on `hashchange`. Never use reserved names (`settings`, `sidebar`, `customize`, `upgrade`, `downloads`, `comment-*`) [S25, H].
- Link previews: `<link rel="artifact-thumbnail" href="thumb.png">` in the first 8 KB of `index.html` sets "its gallery and link-preview image" (PNG or JPEG, about 1200×630, max 2048 px a side and 1 MB). A second tag with `media="(prefers-color-scheme: dark)"` sets the dark image. **Only "a page published from files, and not made from a type" can set one**; otherwise a screenshot is used. Pages that use the database, or that have very large or very many files, get no picture at all (corrected in verification) [S25, H]. So any `db`-backed @puzzle page must be published from files with its own `thumb.png`, or it will have a blank card.
- Profile links unfurl too: "the preview can show your name, username, view and artifact counts, and up to two of your artifacts" [S23, H].
- No global leaderboards from Explore visitors: on Everyone "you can't… save changes", and signed-in visitors "can't change" saved data [S22, H]. Competition must run through share text and seeded challenge links, or through leaderboards inside a remixer's own organization [I].

#### 6.3 Share formats by puzzle family (proposed) [I]

| Family | Share text pattern (example) | Spoiler risk |
|---|---|---|
| Word deduction | `@puzzle Wordsmith #212 · 4/6` plus a coloured-block grid | Low–medium (decodable on easy days) |
| Grouping or sorting | Rows of four coloured squares in the order solved, plus mistakes | Low |
| Logic grid (nonogram, star placement) | `#88 · 6:41 · 0 hints · 2 undos` and a 3×3 "heat" of where time went | Very low |
| Path or loop | `#44 · solved in 23 moves (par 21)` plus ▲▼ move-sparkline | Low |
| Sliding or blocks | `optimal 14 · me 16` | Low |
| Deduction with Claude (owner copies) | `asked 7 questions · 1 wrong guess` | Low |

Each share should end with a line holding the artifact URL plus `#seed`, which the player can toggle off.

### 7. Gallery and marketplace dynamics

#### 7.1 Claude Explore facts that shape growth

| Fact | Source |
|---|---|
| "Everyone: A small collection that Anthropic picked." "Adding an artifact to your Claude profile doesn't put it here, but we may feature it. If we do, people who select it may also see other artifacts from your public profile." | [S22, H] |
| Launched with "work from people at Anthropic and a few creators we invited". The public page isn't available in the EU or UK | [S24, H] |
| Viewers of Everyone can't ask Claude, use connected apps, download files, use live features, save changes or comment. Logged-out visitors can open public artifacts but can't see saved info. "Make your own" needs an account | [S22, S24, H] |
| "We ask search engines not to list Claude profiles, or the artifacts shown on Explore and on profiles." Anyone with a public link can still open and share it | [S22, H] |
| Profiles: creating one and adding artifacts need Ultra. Making a profile public needs Pro, Max or Ultra, in supported regions. Usernames are permanent. Bio up to 280 characters. One link each for X, Threads, GitHub and a website, with a 90-day verify check mark for GitHub and X. Up to 20 collections with up to 100 artifacts across them, and a 100-artifact cap | [S23, H] |
| Adding an artifact goes through "a safety and policy check". Later edits require "Update to latest version", which re-runs the check, and until then people see the earlier version | [S23, H] |
| Public profile shows "view, reuse, and heart counts" (logged-out visitors don't see heart counts) | [S23, H] |
| "Make your own" copies "may say 'Based on' and link to it". Copies of public artifacts start with no saved data. Others can add their copies to their own profiles | [S22, S23, H] |
| Reporting: "Report" in the preview. Copyright goes through Anthropic's Content Reporting Form | [S26, H] |
| Org-side ranking (not the public page): Featured first, then Claude's picks, trending, most viewed. Picks use "titles, descriptions, Claude's short summaries, types, and view counts" | [S22, H] |
| Explore "isn't available in Claude Mobile", and "Profiles aren't available in Claude Mobile". The EU/UK exclusion covers both the public page and public profiles, though EU/UK users can still claim a username on Ultra (added in verification) | [S22, S23, S24, H] |
| "Adding an artifact makes it public, even if your profile is private." Copies others made "may remain after you remove it". Removing it from the profile doesn't break its link "unless you make it private" (added in verification) | [S23, H] |
| Plan risk: on Pro or Max you can only remove profile artifacts, not add or update them. On Free, they leave the profile and "their public links may stop working" (added in verification) | [S23, H] |

#### 7.2 How comparable curated platforms choose

| Platform | Curation | Criteria and signals (verbatim where possible) | Anti-spam | Source |
|---|---|---|---|---|
| Apple App Store | Editors, "handpicked, refreshed every day". Nominations 2 weeks to 3 months ahead | User experience, UI design, innovation, **"Uniqueness. A fresh approach to a familiar category that stands out from the crowd or defines a new genre"**, accessibility, localization, product page. For games: gameplay design, art and animation, controls, replayability, sound, technical performance, overall value | Review guidelines (not covered) | [S27, H] |
| itch.io | Algorithmic browse plus moderators | Cover image is "the first element someone sees"; GIFs allowed. Getting real visitors "can help your page rise up on our browse pages". Publish only when ready, because a page reaches the top of Most Recent once and "can not be put on the top… again" | Delists reskins, "excessive amounts of automatically generated or AI-generated content", re-created pages for a "boost", irrelevant tags, faked comments or views; self-promotion only "in the designated area" | [S28, S29, H] |
| GPT Store (OpenAI, Jan 2024) | "New featured GPTs every week" plus a "community leaderboard" of trending | Verified builder profile required. "human and automated review" | Usage policies, brand guidelines, user reports | [S30, H] |
| Claude Explore (Everyone) | Anthropic picks each item during the beta | Not published | Usage Policy, spam ban, profile safety check | [S22–S24, H] |

Inference for Explore [I]: the documented criteria from the closest analogue (Apple editorial) reward a fresh take on a familiar category, polish, accessibility and a strong product page. The written spam rules of every comparable gallery punish volume and near-duplicates. Expect Explore curators to prefer pieces that (a) show off what an artifact can do (instant play, remix by asking Claude), (b) are distinct and finished, and (c) come from a profile that looks like a body of work. The official launch post illustrated a featured creator with a quote on *why* they built it [S24, H], so a one-line "why this exists" is cheap to include.

### 8. Community management and responding to feedback

- **Turn emergent behaviour into features.** Wordle's grid came from players [S10]. Two of The Password Game's rules came from Twitter suggestions [S14]. Show HN authors shipped fixes while their threads were still live (colourblind palette, keyboard support, a time-zone bug) and said so in replies [S8, H].
- **Tone that works on HN** [S1–S3, S8, H]: thank, acknowledge, give a concrete next step ("I'll add that option (on the weekend most likely)"), explain design trade-offs without being defensive ("I have deliberately decided against hints. If you can't solve a level there is no penalty."), and admit uncertainty about solution uniqueness ("At least my solver thinks so").
- **Be ready for the predictable complaints** listed in §3.3. Solving them before launch beats answering 135 mobile comments.
- **Editorial ownership of content.** The NYT appointed a Wordle editor who removes words with offensive secondary meanings and handles player complaints about obscure answers [S13, M]. For @puzzle's word games: a human review pass on every word list and themed set [I].
- **Feedback channels for artifacts.** Explore visitors can't comment, and Make-your-own copies don't carry comments over [S22, S46]. Provide a plain `<a href>` to a feedback place (GitHub Discussions, a Discord invite, or a form on your own site) and show any email address as text, because `mailto:` "fail[s] for many viewers" [S25, H].
- **Collecting emails inside an artifact is a privacy trap.** On a public artifact "anyone who has the link and is signed in can read db's shared data" unless a rule's read level is set above view [S46, H]. By default "signed-in people read shared docs", while `data/users/<id>/` is "private even from the owner" [S52, H]. So neither layout gives a safe, owner-readable sign-up list, and Explore visitors can't write anyway [S22]. Never put sign-ups in `db`. Link out to the newsletter host [I].

### 9. Collaborating with other creators

- **Puzzmo**: launch titles were all by Gage, but the rescue of Pile-Up Poker came from the team's crossword editor and another designer [S19, S20, M]. Its model of hosting many designers' daily games is a portfolio others join [I].
- **Bracket City**: a guest writer (James Somers) supplies the newsletter's word of the day [S7, H].
- **Thinky Direct**: an annual showcase of 40+ puzzle titles from many studios. The 2026 edition opened a week-long Steam puzzle event (Cerebral Puzzle Showcase) organised by Draknek & Friends [S41, L]. Showcases and jams pool audiences.
- **Rules for collaboration** [S28, H]: don't add your game to unrelated jams for promotion, don't create a jam to advertise your project, and don't advertise in other projects' comments. **Paid or gifted relationships**: under the FTC Endorsement Guides (16 CFR 255.5), a material connection "not reasonably expected by the audience" must be "disclosed clearly and conspicuously". Such connections "can include a business, family, or personal relationship", "monetary payment or the provision of free or discounted products", and "other benefits to the endorser, such as early access to a product" [S51, H; upgraded in verification]. So a creator in @puzzle's early-access ring who promotes a game should say so. The FTC guidance on wording (use "ad" or "sponsored"; vague "sp" or "thanks" isn't enough) is still snippet-only [S43, L].
- **Collaboration formats for @puzzle** [I]:
  1. *Guest puzzle packs*: an outside setter writes 10 hand-made puzzles for an @puzzle template, credited in the artifact and on both profiles.
  2. *Solver collaborations*: send a hand-made set to a solving channel and let them premiere it.
  3. *Remix showcases*: a monthly profile collection of the best "Based on @puzzle" remixes, credited by username.
  4. *Cross-links between daily-puzzle makers*: a "more daily puzzles" footer exchange with 3–5 peers, curated, not reciprocal spam.
  5. *Jams*: run or join themed jams only where the theme fits.

### 10. Spam rules: the consolidated "never" list

| Behaviour | Where it is banned | Source |
|---|---|---|
| Asking for upvotes, voting rings, booster comments by friends | HN, Reddit (content manipulation) | [S1, S3, S35, H] |
| LLM-generated or LLM-edited post text | HN | [S2, S3, H] |
| Brand-named posting account | HN (tip) | [S3, H] |
| Reposting the same game repeatedly | HN (once or twice a year, only if significantly different), r/WebGames (three-month wait) | [S3, H; S38, L] |
| Mass-produced near-duplicates, reskins, AI-generated bulk pages | YouTube, TikTok (not eligible for the For You feed), itch.io (delisting; it also asks that AI or automatic generation be "clearly stated in your project description" and tagged in its AI Disclosure section), Explore (spam ban) | [S32, S33, S28, S22, H] |
| Misleading titles or thumbnails ("malicious clickbait"), misleading imagery | YouTube, itch.io | [S32, S28, H] |
| Sub-for-sub, follow-for-follow, rewards for engagement | YouTube, TikTok | [S32, S33, H] |
| Unsolicited bulk DMs, inflated server membership | Discord | [S34, H] |
| Adding a project to unrelated jams, ads in others' comments or communities | itch.io | [S28, H] |
| Undisclosed paid or gifted promotion, including early access | FTC Endorsement Guides (US) | [S51, H; S43, L] |
| Emails without an opt-out (honoured within 10 business days), a valid physical postal address, honest headers and subject lines | CAN-SPAM (US). Penalties up to $53,088 per violation (16 CFR 1.98, current as of 1 Dec 2026) | [S49, S50, H; S44, L] |
| Trademark-infringing names or usernames | Claude profiles rules, itch.io impersonation rule | [S23, S28, H] |

---

## Implications for @puzzle

### A. Positioning

1. **One person behind the brand.** HN wants a human, not a brand [S3]. Explore's launch featured a named creator with a reason [S24]. Use the @puzzle profile for the work, a personal HN/Reddit account to talk, and a short human backstory on the profile (280-character bio) [S23].
2. **"AI-native puzzles, human-curated."** Be explicit that Claude builds the artifacts and that a human designs the mechanics, curates and test-solves the sets. Never let AI write the post text for HN [S3]. Disclose AI where a platform asks (YouTube, TikTok) [S32, S33].
3. **A distinctive visual identity, not a default theme.** The 2026 HN evidence says default "Claude look" pages are recognised and docked [S6]. Commit to a house style: palette, type pair and a puzzle-board motif repeated across thumbnails. That also makes a profile look like a body of work [I].
4. **Lead with mechanics that are new or crossed with a niche.** Data: "new type of puzzle" posts and "puzzle × domain" daily games led HN in 2022 and 2026. Plain "-le" clones underperform [S4, own analysis].

### B. Release cadence (proposal) [I]

- **Flagship daily**: one daily-seeded puzzle artifact (with `#YYYY-MM-DD` or `#daily`) as a long-running home. This gives share text, streaks in localStorage (with try/catch) and a reason to return.
- **Template drops**: one new template every 1–2 weeks, the neal.fun-style rhythm [S15], announced on one owned channel first (newsletter or Discord), then elsewhere.
- **Profile curation**: the 100-artifact cap [S23] means about 2 years at one a week, so prune. Retire weak pieces, keep collections themed (Word, Logic grids, Spatial, Daily, Remix showcase), and pin the best per collection.
- **Updates**: after any edit, press "Update to latest version" (re-checked) [S23]. Batch updates rather than trickle them.

### C. Launch checklist for each new template

**Before (one week):**
- [ ] Mechanic passes the "what's new in one sentence" test.
- [ ] Puzzles are hand-tested; uniqueness is solver-verified; no "symmetrical diamond" filler [S6].
- [ ] Fixes for the feedback set from §3.3: mobile at 360 px, a tutorial-free first move (Puzzmo-style vague goal [S20]), undo, keyboard play, colourblind-safe palette, no back-button hijack (hash only, no pushState [S25]), time-zone-correct daily rollover, no signup.
- [ ] `thumb.png` 1200×630 (light and dark) that shows the board mid-solve, readable at small size, no text beyond the name [S25, S28]. Publish from files: a single-document publish can't carry a thumbnail, and a `db` page gets no screenshot [S25].
- [ ] `<meta name="claude:search">`: 2–4 sentences, genre names, no trademarks [S25].
- [ ] Share text plus "Copy result" button plus visible fallback; seeded `#hash` challenge link [S25].
- [ ] A "Make it yours" panel in the page that lists 3–5 concrete remix prompts ("swap the word list for your class's vocabulary") and keeps content in one clean JSON file the remixer's Claude can edit [I].
- [ ] Private soft launch: send the link to the Discord or early-access ring; fix the top 5 issues (Puzzmo-style early access [S20]).

**Launch day:**
- [ ] Add to profile (safety check takes "a few minutes", sometimes longer) [S23]; put it in the right collection.
- [ ] Owned channels first: newsletter, Discord, X/Threads post with GIF and link.
- [ ] One or two targeted subreddits whose rules allow it, posted in their format (first person, GIF, specific ask). At most one subreddit per day; never the same text everywhere [S36].
- [ ] Show HN only for a genuinely new mechanic or a major project. Hand-written, posted from a personal account, Sunday or early Monday UTC, author online 6–8 h [S1, S3, S9].

**48 hours:** answer every substantive comment; ship fixes and say so in-thread; post nothing else promotional. **Two weeks:** read the profile's view, reuse and heart counts; feature the best remixes; write a short devlog for the newsletter.

### D. Titles, descriptions and thumbnails

- **Titles**: name plus plain mechanic ("Lanterns — light every room with the fewest lamps"). On HN, add the first-person frame ("I made a…"), which correlated with about 2.5–3× the 100-point rate (corrected in verification from "3×") [S4, S53, own analysis]. Avoid capitals, exclamation points, numbers used as hype, and site names in the title (HN guidelines) [S2].
- **Questions work when honest.** "Can you lose at Wordle if you tried?" (676 points) asked a real design question. Hype questions ("90% fail this!") run into malicious-clickbait rules [S32].
- **Thumbnails**: the board itself is the picture, with one bold colour field and the house frame, and no faces or arrows. YouTube optimises for watch time, not clicks, so misleading thumbnails lose even before policy enforcement [S31].
- **Profile bio** (280 characters): who you are, the promise ("new puzzle templates every other week, all remixable"), and one link to the newsletter [S23].

### E. Metrics (what you can actually measure) [I]

The CSP blocks third-party analytics (no fetch to other hosts). Public counts are the views, reuses and hearts on the profile [S23]. Track weekly per artifact: views, **reuse ratio** (reuses ÷ views, the Explore-native growth signal), hearts, newsletter sign-ups (on the external host) and HN or Reddit scores. A rising reuse ratio means the template design works. A high view count with low reuse means the page plays well but doesn't invite remixing.

### F. First 90 days (proposal) [I]

| Weeks | Focus |
|---|---|
| 1–2 | Profile live with 4–6 polished, distinct templates in 2–3 collections. Newsletter and Discord set up. House style locked |
| 3–6 | One template a week. Flagship daily launched with share grid. First solver collaboration. First Reddit posts in 2 communities |
| 7–10 | First Show HN, for the most novel mechanic only. First remix showcase collection |
| 11–13 | Prune weak artifacts. Guest puzzle pack. Write up lessons for the skill |

---

## Open questions

1. **Can EU/UK visitors open a public artifact link?** The public Explore page and profiles are unavailable there [S24], but the docs don't say whether a direct "Anyone with the link" artifact works. This matters for HN and Reddit audiences. Test from an EU IP. [NT]
2. **What does Anthropic use to pick "Everyone" items?** It isn't published. Does `claude:search` text feed Explore search or picks? [S22, S25]
3. **Do "Make your own" copies keep the original's `artifact-thumbnail` and `claude:search` tag, and does every copy show "Based on"?** ("may say") [S22]
4. **Do public view counts include logged-out visitors and the owner?** Not documented.
5. **Animated thumbnails (GIF)?** The server guide specifies PNG or JPEG only [S25]. Untested whether a GIF would be accepted.
6. **Current live rules** of r/puzzles, r/WebGames, r/incremental_games, r/InternetIsBeautiful and r/IndieGaming. Reddit and its mirrors were unreachable from this environment, so §4 is snippet-grade (L) and must be re-verified before any post.
7. **Short-form video**: no reliable primary data on web-puzzle growth via TikTok or Shorts. Run a small, honest experiment (8–10 distinct clips) and measure profile views.
8. **FTC and CAN-SPAM pages** could not be fetched from this environment (blocked). In verification, the core rules were confirmed from primary law instead: 15 U.S.C. 7704 [S49], 16 CFR 1.98 [S50] and 16 CFR 255.5 [S51]. The FTC's plain-language disclosure-wording advice ("sp", "thanks") is still snippet-grade.
9. **Plan dependency.** Profile additions and updates need Ultra, and a Free downgrade can break public links [S23]. Decide who holds the @puzzle account and how its plan continuity is ensured.

---

## Sources

- [S1] Hacker News, "Show HN Guidelines" — https://news.ycombinator.com/showhn.html — Show HN scope, no signups, "Don't post quickly-generated one-offs", no asking for upvotes, /shownew → /show threshold — read: full (fetched 2026-12-10)
- [S2] Hacker News, "Hacker News Guidelines" — https://news.ycombinator.com/newsguidelines.html — title rules, no promotion-first use, no generated or AI-edited text, no automated posting, no soliciting votes — read: full
- [S3] dang (HN moderator), Show HN tips comment, item 22336638 (edited 2026-03-28) — https://news.ycombinator.com/item?id=22336638 — hand-written text only, backstory, no marketing language, human username, no booster comments, repost rules, repost invites — read: full (via HN Firebase API)
- [S4] HN Algolia Search API — https://hn.algolia.com/api — raw data for my analysis of 1,304 puzzle-game Show HNs (2021-01-01 to 2026-12-10), score distributions, title patterns, timing; also the "Wordle decoder" (item 30570029) and "Can you lose at Wordle" (31572258) scores — read: full (API data)
- [S5] Conrad Barski, "Show HN: I may have created a new type of puzzle" (item 32884467, 2022-09-18) and "Show HN: I finished my site for daily dogbunny puzzles…" (item 33642567, 2022-11-17) — https://news.ycombinator.com/item?id=32884467 , https://news.ycombinator.com/item?id=33642567 — prototype → product case, generator and curation, hug of death — read: full (API)
- [S6] "Show HN: Got sick of ads, so I made my own logic puzzle site" (item 48629213, 2026-06-22) — https://news.ycombinator.com/item?id=48629213 — 2026 reactions to AI-generated content, Claude-default design and sign-up walls — read: full (API)
- [S7] Ben Gross, "Show HN: Bracket City – A daily, exploded (?) crossword puzzle" (item 43160542, 2025-02-24) — https://news.ycombinator.com/item?id=43160542 — one author, daily midnight ET, completion-gated email list, guest "Word of the Day" — read: full (API)
- [S8] Other Show HN puzzle threads: 30956775 (Eight Colors), 31572258 (Don't Wordle), 32216436 (hexapipes), 32376154 (Figure), 33718124 (Rotaboxes), 34706098 (Kuboble), 40740021 (map-colouring math game), 41217109 (grandma's word game), 43593789 (Whatsit), 48585739 (Gerrymandle) — https://news.ycombinator.com/item?id=<id> — OP behaviour, fixes during threads, recurring feedback themes (my keyword counts) — read: full (API)
- [S9] Daniel King, "Show HN by the Numbers: 188,000 Posts, 14 Years of Data…" (2026-04-23) — https://danfking.github.io/blog/2026/04/23/show-hn-by-the-numbers/ — median 2, top-6% at 50, best slot Monday 00:00 UTC (10.8%), 24 h half-life — read: full
- [S10] Game Developer, "Josh Wardle reflects on the unconventional road to Wordle's success" (GDC 2022 talk report) — https://www.gamedeveloper.com/marketing/josh-wardle-reflects-on-the-the-unconventional-road-to-wordle-s-success — emoji grid origin in Wardle's words, no-URL decision, once-a-day rationale, "things you're not meant to do" — read: full
- [S11] BuzzFeed News (Steffi Cao, Ikran Dahir), "How Wordle Went Viral" (Jan 2022) — https://www.buzzfeednews.com/article/stefficao/how-wordle-went-viral-strategy — NZ #DailyWordleClub, Elizabeth S., 1.2 M tweets (Jan 1–13), 228 articles, TikTok spillover, no-spoiler norm — read: full
- [S12] The Spinoff, "Those coloured boxes on Twitter are New Zealand's fault" (13 Jan 2022) — https://thespinoff.co.nz/business/13-01-2022/those-coloured-boxes-on-twitter-are-new-zealands-fault — Wardle's "without ruining the game" quote (via RNZ), share-fatigue backlash — read: full
- [S13] Wikipedia, "Wordle" — https://en.wikipedia.org/wiki/Wordle — growth numbers (cited to The Guardian, 11 Jan 2022; corrected in verification), NYT acquisition on 31 Jan 2022 (cited to the NYT), trademark and DMCA actions, Termo, Heardle and Quordle acquisitions, answer-bot suspension, 4.8 bn plays in 2023, peak March 2022 — read: full (secondary)
- [S14] Wikipedia, "The Password Game" — https://en.wikipedia.org/wiki/The_Password_Game — release date, 11,000+ retweets, 1 M+ visits on day one, 10 M+ by Oct 2023, rules suggested on Twitter — read: full (secondary)
- [S15] Wikipedia, "Neal Agarwal" — https://en.wikipedia.org/wiki/Neal_Agarwal — neal.fun launch and early release cadence (cited tweets), ad-revenue living — read: full (secondary)
- [S16] Wikipedia, "Cracking the Cryptic" — https://en.wikipedia.org/wiki/Cracking_the_Cryptic — 708K subscribers and 322M views (9 Oct 2026), apps, Kickstarter funded within 24 h — read: full (secondary)
- [S17] The National, "Puzzlingly compelling: watch a man solve 'miracle' Sudoku…" (May 2020) — https://www.thenationalnews.com/lifestyle/puzzlingly-compelling-watch-a-man-solve-miracle-sudoku-with-only-two-numbers-filled-in-1.1024674 — 10 May 2020 video, 26 min, about 787,800 views, 216,000 followers — read: full
- [S18] Engadget, "Bracket City could be your latest word game obsession" (2025-04-08) — https://www.engadget.com/gaming/bracket-city-could-be-your-latest-word-game-obsession-151405964.html — move to The Atlantic, creator stays on — read: full
- [S19] Game Developer, "Puzzmo co-creator Zach Gage on building newspaper games that can last forever" (2023-11-09) — https://www.gamedeveloper.com/design/puzzmo-co-creator-zach-gage-on-building-newspaper-games-that-can-last-forever — Hearst ownership, "slow growth strategy", 500 new players a day — read: full
- [S20] Game Developer, "How Pile-up Poker survived cancellation to become a Puzzmo hit" (2024-06-10) — https://www.gamedeveloper.com/design/how-pile-up-poker-survived-cancellation-to-become-a-puzzmo-hit — 600,000+ MAU, revenue split, +20% MoM, 3-month subscriber early access, vague-goal onboarding, collaboration rescue — read: full
- [S21] TechCrunch, "Connections is The New York Times' most played game after Wordle" (2023-08-28) — https://techcrunch.com/2023/08/28/connections-is-the-new-york-times-most-played-game-after-wordle/ — beta from 12 June, "nine out of 10" finish, "millions" of players — read: full by the author. It was unreachable during verification, so the "nine out of 10" figure rests on this source alone; the date and second-place claims are also confirmed by S47 and S48
- [S22] Claude Help Center, "Use Explore to find and make your own artifacts" — https://support.claude.com/en/articles/18944521 — Everyone is hand-picked, feature spillover to profile, viewer limits, noindex, "Based on", spam ban, ranking inputs — read: full
- [S23] Claude Help Center, "Create a Claude profile and choose a username" — https://support.claude.com/en/articles/18519800 — plans, permanent usernames, bio and links, 100-artifact and 20-collection limits, safety check, "Update to latest version", public counts, link previews — read: full
- [S24] Claude (claude.com), "Find and build on artifacts your coworkers share" (Explore announcement, 2026-12-09) — https://claude.com/resources/articles/explore-artifacts — "small exhibition", invited creators, EU/UK unavailability, featured creator example — read: full
- [S25] claude-artifacts MCP server, `guide` topic "pages" (2026-12-10) — (tool output, no URL) — clipboard from click only, Web Share refused, hash-only deep links, `artifact-thumbnail` as gallery and link-preview image, `claude:search` meta, `mailto:` caveat — read: full
- [S26] Claude Help Center, "Report, block, and remove content from Claude" — https://support.claude.com/en/articles/10684638 — reporting on Explore, copyright form — read: full
- [S27] Apple Developer, "Getting featured on the App Store" — https://developer.apple.com/app-store/getting-featured/ — editorial featuring criteria (uniqueness, accessibility, game-specific factors), nomination lead times — read: full
- [S28] itch.io, "Content creator quality guidelines" — https://itch.io/docs/creators/quality-guidelines — reskins, AI-generated bulk content, cover images, publish-when-ready, jam and community self-promotion rules — read: full
- [S29] itch.io, "Getting indexed / Search & Browse" — https://itch.io/docs/creators/getting-indexed — indexing requirements, real visitors raise browse rank, direct-title search — read: full
- [S30] OpenAI, "Introducing the GPT Store" (2024-01-10) — https://openai.com/index/introducing-the-gpt-store/ — weekly featured, trending leaderboard, verified builder profile, human and automated review — read: full
- [S31] YouTube Help, "A/B test titles & thumbnails" — https://support.google.com/youtube/answer/13861714 — up to 3 variants, watch-time winner, Shorts excluded, 2-week tests, resolution rules — read: full
- [S32] YouTube Help, "Spam policy" — https://support.google.com/youtube/answer/2801973 — mass production, malicious clickbait, sub-for-sub, comment spam, AI disclosure, strikes — read: full
- [S33] TikTok Community Guidelines, "Integrity and Authenticity" — https://www.tiktok.com/community-guidelines/en/integrity-authenticity — unoriginal content not eligible for the For You feed, fake engagement, automation ban, AIGC labels — read: full
- [S34] Discord, "Community Guidelines" — https://discord.com/guidelines — rules 13–16 on spam, self-bots, inauthentic engagement — read: full
- [S35] Reddit, "Reddit Rules" — https://redditinc.com/policies/reddit-rules — Rule 2 (authentic participation, no spam or manipulation), Rule 5 (authenticity) — read: full
- [S36] Thread Otter, subreddit rule summaries for r/puzzles, r/IndieGaming, r/InternetIsBeautiful, r/sudoku, r/crossword, r/wordle (checked Sep–Oct 2026, mechanically classified) — https://www.threadotter.com/subreddit-rules/puzzles (and /IndieGaming, /InternetIsBeautiful, /sudoku, /crossword, /wordle) — promo-thread and mod-permission norms, post formats — read: full (third-party, low confidence)
- [S37] Soar (agency), "Reddit self-promotion rules by subreddit" (updated 2026-11-19) — https://www.soar.sh/blog/self-promotion-rules-by-subreddit-database — 9:1 retirement claim, per-subreddit ratio norms — read: full (third-party marketing source)
- [S38] r/WebGames wiki via a Redlib mirror (axebps-redlib.hf.space/r/WebGames/wiki/index), surfaced by web search — browser-playable, direct links, three-month repost wait, ad-heavy site blacklisting — read: snippet
- [S39] Habr, "How to promote an incremental game? Free of charge, fast and effective" (2019-03-04) — https://habr.com/en/articles/436712/ — r/incremental_games Feedback Fridays, about 30× traffic after soft launch — read: full
- [S40] Chris Zukowski, howtomarketagame.com, "Frequently asked question about marketing your game" (2023-03-14) — https://howtomarketagame.com/2023/03/14/frequently-asked-question-about-marketing-your-game/ — wishlist-source ranking, test GIFs on fast platforms, itch.io as testing ground — read: full
- [S41] Thinky Games / Thinky Direct coverage (Gamespress 2026 release; thinkygames.com/about; Vice) — https://www.gamespress.com/Thinky-Direct-2026-Spotlights-More-Than-40-Upcoming-Puzzle-Games-World , https://thinkygames.com/about/ — 2018 Discord origin, Direct with 40+ titles, newsletter and ThinkyCon — read: snippet (in verification, the Games Press preview confirmed 28 May 2026, "second annual" and "more than 40" titles; thinkygames.com was behind a bot wall)
- [S42] Fiddler on the Proof (Substack) — https://thefiddler.substack.com/about — Riddler successor, weekly puzzles, paid tier, subscriber counts — read: snippet
- [S43] FTC, "Disclosures 101 for Social Media Influencers" — https://www.ftc.gov/business-guidance/resources/disclosures-101-social-media-influencers — material connection includes free products and family or employment; clear disclosure wording — read: snippet (site unreachable here)
- [S44] FTC, "CAN-SPAM Act: A Compliance Guide for Business" — https://www.ftc.gov/business-guidance/resources/can-spam-act-compliance-guide-business — opt-out, postal address, honest headers; per-email penalty (snippet says up to $53,088) — read: snippet (site unreachable here)
- [S45] Buried Treasure, review of Cracking the Cryptic's Miracle Sudoku app (Aug 2020) — https://buried-treasure.org/2020/08/miracle-sudoku/ — paid apps, hand-crafted puzzles with ordered hints — read: full (blog)
- [S46] @puzzle internal research: `research/platform/capabilities-and-rules.md` and `research/platform/types-and-explore.md` (2026-12-10) — /home/user/puzzle/research/platform/ — hash-only deep links, click-gated clipboard, `db` read visibility on public artifacts, comments and Explore limits — read: full (internal, built from first-party tool output)
- [S47] CNN Business (Jordan Valinsky), "Move over Wordle, the New York Times might have found its next hit game" (2023-08-28) — https://www.cnn.com/2023/08/28/business/connections-nyt-new-game-launch/index.html — Connections beta in June, findable only via search or menus, second most-played "despite minimal promotion", "millions… weekly", "human-made component" — read: full (added in verification)
- [S48] Wikipedia, "The New York Times Games" — https://en.wikipedia.org/wiki/The_New_York_Times_Games — Connections released in beta on 12 June 2023 and second most-played behind Wordle as of 2023 (cites CNN, 9to5Mac and TechCrunch) — read: full (secondary; added in verification)
- [S49] 15 U.S.C. § 7704 (CAN-SPAM requirements), via Cornell LII — https://www.law.cornell.edu/uscode/text/15/7704 — no materially false headers or deceptive subject lines, working opt-out mechanism, 10-business-day honouring, ad identification and a "valid physical postal address" — read: full (primary law; added in verification)
- [S50] 16 CFR § 1.98, via eCFR (version as of 2026-12-01) — https://www.ecfr.gov/current/title-16/chapter-I/subchapter-A/part-1/subpart-L/section-1.98 — FTC Act 5(m)(1)(A) maximum civil penalty $53,088 (penalties assessed after 17 Jan 2025) — read: full (primary regulation; added in verification)
- [S51] 16 CFR § 255.5 (FTC Endorsement Guides, "Disclosure of material connections"), via eCFR — https://www.ecfr.gov/current/title-16/chapter-I/subchapter-B/part-255/section-255.5 — material connections include business, family or personal relationships, payment, free products and early access, and must be disclosed clearly and conspicuously — read: full (primary regulation; added in verification)
- [S52] claude-artifacts MCP server, `describe_capabilities` for `db` (runtime contract 0.2.109, 2026-12-10) — (tool output, no URL) — signed-in people read shared docs by default; `data/users/<id>/` is private even from the owner — read: full (added in verification)
- [S53] Verification re-run of the HN Algolia analysis (2026-12-10) — https://hn.algolia.com/api/v1/search_by_date (same 9 queries, `tags=show_hn`, monthly windows, 2021-01-01 to 2026-12-10, 6,506 raw hits, two independent title filters giving 1,325 and 1,241 posts) — reproduces the S4 base rates, the year trend, the AI-title result and the Sunday/00:00 UTC timing pattern within about ±1 point — read: full (API data; added in verification)

---

## Verification log

_Adversarial fact-check, 2026-12-10. Each claim was re-read from a primary source where one could be reached (HN pages and Firebase/Algolia APIs, Claude Help Center, claude.com, the claude-artifacts server, YouTube Help, TikTok, itch.io, Apple, OpenAI, Reddit Inc., Discord, eCFR/US Code). Reddit subreddit pages, TechCrunch, the Guardian, ftc.gov and thinkygames.com were unreachable from this environment. The report contains no runnable code beyond HTML/attribute snippets, so there was nothing to execute with node._

| # | Claim (short) | Verdict | Sources / note |
|---|---|---|---|
| 1 | Show HN: "non-trivial… Don't post quickly-generated one-offs; anybody can do that now"; HN: "Don't post generated text or AI-edited text" | Confirmed (verbatim) | S1, S2 fetched 2026-12-10. Also found: newsletters and sign-up pages are off topic for Show HN (added to §3.1) |
| 2 | dang tips (item 22336638, edit 2026-03-28): hand-written text, no LLM "not even a tiny bit"; no company or project username | Confirmed (verbatim) | S3 via HN Firebase API |
| 3 | Own Algolia analysis: 1,304 posts, median 2, 3.5% ≥100; 2026 491 posts and 1.2% vs 2024 140 posts and 6.4%; 0/82 AI titles ≥100 | Confirmed in direction; exact figures depend on the filter | S53 re-run: 1,241–1,325 posts, median 2, 3.5% ≥100; 2026 0.7–0.8% (n=436–476); 2024 6.9–7.2% (n=139–144); AI 0/75–89. The "I made" lift is about 2.5–3×, not 3× (corrected in §3.2 and §D) |
| 4 | Daniel King: 188,085 posts, median 2, 50 = top 6%, Monday 00:00 UTC 10.8%, 24 h half-life | Confirmed with scope corrections | S9 read in full. The timing heatmap uses 2021+ posts only, and the half-life is GitHub stars for 491 of the top-500 repos (scores 258+), not visits (corrected in §3.4 and TL;DR) |
| 5 | dogbunny Show HN 32884467, 2022-09-18, 1,859 points, 464 comments, top puzzle Show HN | Confirmed | HN Firebase API (score 1859, descendants 464, by drcode, 2022-09-18 04:37 UTC); highest in both S53 re-run sets |
| 6 | Wordle 90 → 300,000+ → 2M+; 1.2M tweets 1–13 Jan 2022; NYT bought it 31 Jan 2022 for "low seven figures" | Confirmed, with an attribution corrected | S13 (Wikipedia) cites The Guardian (11 Jan 2022) for the curve, not the NYT (corrected). BuzzFeed S11 read: "1.2 million tweets containing the green-and-yellow square emojis", "228 articles". Acquisition date and price are cited by Wikipedia to the NYT, 31 Jan 2022 |
| 7 | Wardle at GDC 2022: a player typed the grid by hand; URL deliberately left out | Confirmed (verbatim) | S10: "goes to the emoji keyboard and types out the grid… So I Implemented it into the game"; URL omitted for aesthetics and to avoid "an agenda to get you to share" |
| 8 | Explore Everyone is a small Anthropic-picked collection; profile adds don't put work there; feature can show other profile artifacts; noindex | Confirmed (verbatim) | S22. "No way to apply" softened to "no documented way" (inference) |
| 9 | Everyone viewers can't ask Claude, use connected apps, download, use live features, save or comment; no account needed to open; Make your own needs one | Confirmed (verbatim) | S22, S24 |
| 10 | Profiles: 100 artifacts, 20 collections, 280-char bio, permanent username, Ultra to add, safety check, "Update to latest version", view/reuse/heart counts | Confirmed (verbatim) | S23. Added: profiles not on mobile; adding makes an artifact public even on a private profile; plan-downgrade effects |
| 11 | `artifact-thumbnail` (PNG/JPEG, ~1200×630, ≤2048 px, ≤1 MB, first 8 KB) sets gallery and link preview; `db` pages get no screenshot | Confirmed, with a missing condition added | S25 re-read: only "a page published from files, and not made from a type" can set one; very large or very many files also get no picture (corrected in TL;DR, §6.2 and §C) |
| 12 | clipboard.writeText only from a click; Web Share refused; only plain `#name` passes; Copy link follows the hash | Confirmed (verbatim) | S25. Note: "beside a chat, in a project or in an app the bar may not" follow the hash |
| 13 | YouTube A/B: up to 3 titles/thumbnails, winner by watch-time share, no Shorts, up to ~2 weeks | Confirmed | S31. Added: desktop-only, advanced features required, other excluded formats |
| 14 | YouTube "automated or synthetic mass-production", "malicious clickbait"; TikTok "unoriginal or reused material without anything new" ineligible for FYF | Confirmed (verbatim) | S32, S33. The TikTok automation-ban wording was narrowed (it targets tools "designed to bypass our systems") |
| 15 | itch.io: avoid reskins and "excessive amounts of automatically generated or AI-generated content"; removal from browse and search | Confirmed (verbatim) | S28. Added: AI use must be stated in the description and tagged |
| 16 | Puzzmo 600,000+ MAU by Jun 2024; two-thirds subscriber revenue; usual 3-month early access; 500 new players/day in Nov 2023 | Confirmed (verbatim) | S20 (10 Jun 2024), S19 (9 Nov 2023) |
| 17 | NYT Connections web beta 12 Jun 2023; second most-played by 28 Aug 2023; ~9 in 10 finish | Partly confirmed; one figure unverifiable here | Beta date confirmed by S48. Second most-played "despite minimal promotion" and "millions… weekly" confirmed by S47. "Nine out of 10" rests on S21 (TechCrunch), which was unreachable, so downgraded to M |
| 18 | Bracket City Show HN 43160542, 2025-02-24, 109 points; email list only after finishing; Atlantic hosting announced 2025-04-08 | Confirmed | HN API (score 109, 2025-02-24 15:20 UTC; OP text quoted); Engadget S18 (8 Apr 2025, "Starting Tuesday", with Caleb Madison) |
| 19 | Reddit Rule 2 wording | Confirmed (verbatim; the full sentence ends "…that interfere with Reddit communities") | S35 |
| 20 | Discord rule 13 (unsolicited bulk messages) and rule 15 (inflating membership or engagement) | Confirmed (verbatim) | S34 (effective 29 Sep 2025) |
| A | Puzzle Lair thread (48629213) quotes on AI nonograms, "LLM smells", "Claude Opus/Fable", 20-30 themed sites | Confirmed; one paraphrase corrected | HN Algolia items API. "The new spam" was a question ("Is this the new spam?"), now corrected in §3.3 |
| B | Explore launch post: "small exhibition", invited creators, EU/UK exclusion | Confirmed | S24 also says public profiles are unavailable in the EU/UK |
| C | Apple featuring criteria incl. "Uniqueness. A fresh approach to a familiar category…"; nominations 2 weeks to 3 months ahead | Confirmed (verbatim) | S27 (the games list also includes "Story and characters (if applicable)") |
| D | Password Game: 27 Jun 2023, 11,000+ retweets day 1, 1M+ visits, 10M+ by Oct 2023; neal.fun cadence; CtC 708K subs and 322M views (9 Oct 2026), Kickstarter funded within 24 h, twelve apps | Confirmed | S14, S15, S16 (Wikipedia raw wikitext). The neal.fun tweet-wording nuance was added |
| E | Show HN thread behaviours: Eight Colors history API fix, Kuboble /beta colourblind fix and "two years and hundreds of hours", Figure brute-force plus play-through curation and keyboard fix, Rotaboxes time-zone bug, Hexapipes "vacation" | Confirmed | HN Algolia items API for 30956775, 34706098, 32376154, 33718124, 32216436 (the Eight Colors OP linked MDN History.replaceState) |
| F | CAN-SPAM requirements and per-email penalty "$53,088" (was snippet-only) | Confirmed, upgraded L → H | S49 (15 U.S.C. 7704), S50 (16 CFR 1.98: $53,088, current as of 1 Dec 2026) |
| G | FTC material-connection disclosure (was snippet-only) | Confirmed, upgraded L → H, and extended | S51 (16 CFR 255.5): early access counts as a material connection, which affects the early-access-ring tactic |
| H | GPT Store: weekly featured GPTs, community leaderboard, verified builder profile, human plus automated review | Confirmed | S30 |
| I | Quordle → Merriam-Webster (Jan 2023); Heardle → Spotify (Jul 2022); Termo 100,000 daily players in 10 days; answer-bot suspension; Wordle editor | Confirmed | S13 |
| J | `db` privacy: shared data readable by signed-in viewers | Confirmed | S52 (describe_capabilities `db`), S23 |
| — | r/puzzles, r/WebGames, r/incremental_games, r/InternetIsBeautiful, r/IndieGaming rules | Unverifiable here (Reddit returned 403) | Keep at L; re-check each live sidebar before posting |
| — | Fiddler subscriber counts; "Elizabeth S."; Cracking the Cryptic apps being paid | Not re-checked (low decision weight) | S42, S45 unchanged |

**Net:** 30 claims checked (20 flagged by the author and 10 picked in verification). 23 were confirmed as stated. 6 were corrected in place: claim 3 ("I made" lift size and re-run ranges), claim 4 (timing-data and half-life scope), claim 6 (Wordle growth attribution), claim 11 (thumbnail only for pages published from files), claim 14 (TikTok automation wording) and A ("new spam" paraphrase). 1 is partly unverifiable (claim 17's "nine out of 10"). Separately, the Reddit per-subreddit rules are still unverifiable, and three low-weight items were not re-checked.

## Gaps

- **Reddit primary rules.** No subreddit sidebar or wiki could be read (403 from this environment). §4 is still built on third-party summaries [L]. Re-verify before any post.
- **Short-form video case studies.** There is still no primary-sourced growth case for a TikTok or Shorts creator of web puzzle games. Plan the 8–10 clip experiment in Open question 7 as the evidence source.
- **X/Twitter, Threads and Bluesky rules.** Platform manipulation and automation policies for the release-announcement channel were not researched, though the channel map relies on it.
- **Claude Explore itself.** It launched on 2026-12-09, so there is no data yet on what gets featured, how "Based on" links convert, or whether `claude:search` text affects public discovery. Record observations from the first months as primary data.
- **Trademark status of "Wordle" and other NYT game names.** The report relies on the NYT's filing and enforcement history [S13] and defers to research/legal. USPTO registration status was not checked here.
- **Newsletter benchmarks.** There are no open-rate or growth benchmarks for puzzle newsletters beyond two case anecdotes (Bracket City, Fiddler).
