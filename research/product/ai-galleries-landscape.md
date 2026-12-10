# AI-built app and game galleries: landscape, how mini-games and puzzles fare, and lessons for Claude Explore

_Scope: market intelligence, not a template to copy. Covers the history and changelog of Claude artifacts from 2024 to 2026 (sharing, remix, AI-powered apps, storage, templates, Explore, profiles); the OpenAI GPT Store, ChatGPT canvas and apps; Google Gemini Canvas, AI Studio Build and Opal; Websim; Poe Apps; Vercel v0 templates; Replit; Lovable and Bolt showcases; AI-made game trends on itch.io and in AI game jams; Hugging Face Spaces games; and AI-native game feeds (Astrocade, Remix). For each: discovery mechanics, which games get traction, creator stories, remix and fork culture, and lessons for Explore. Ends with Anthropic's trajectory and likely next steps. Complements `research/platform/types-and-explore.md` (Explore mechanics in depth) and `research/product/creator-growth.md` (channels and launch playbooks) · Researched 2026-12-10_

**Confidence legend.** **H**: primary source read in full, or our own measurement from a public API or page, with the method given. **M**: reputable secondary source read in full, a primary source read only in part, or a company's own claim about its metrics. **L**: search snippet only, a single anecdote, or a source with known errors. **[I]** marks our own inference. **[snippet]** marks a claim we saw only in a search-result summary.

**Method note.** WebFetch could not resolve most hosts in this session, so pages were downloaded with `curl` through the session proxy and converted to text. The search budget ran out near the end of the session, so a few late questions (the current state of the GPT Store builder revenue program, game apps in the ChatGPT app directory) stay open. The Hacker News, itch.io and Hugging Face numbers are our own measurements, taken on 2026-12-10. They drift.

**Verification note (2026-12-10).** A second, adversarial pass re-read the primary sources for 22 claims with `curl` and re-ran the HN, itch.io, Hugging Face and npm measurements. Most claims held. Corrections are marked "(corrected in verification)" in place, and the full record is in the "Verification log" at the end. Web search was exhausted during that pass, so trademark registries were checked only through rights holders' own pages.

---

## TL;DR

- **Claude has run a public share-and-remix loop since 9 July 2024. Explore (9 Dec 2026) is its first public gallery.** The in-app sidebar "artifacts space" with curated inspiration (25 Jun 2025) came before it. The 2024 one-click "Remix this Artifact" is now "Make your own" (on Explore) or "Duplicate" (on an artifact's page). It gives a private copy of the files with no saved data, and it is open to any plan [S2][S3][S6][S12] (H).
- **Scale and positioning.** By June 2025 "millions of users" had made "over half a billion artifacts", described as running "from productivity tools to educational games" [S6] (H). No newer official count was found. Explore launched with two work-flavoured picks: a team sign-able card and a gamified "Kudos Garden". It launched with no puzzle [S11] (H).
- **Explore "Everyone" is a curated exhibition, not a market.** It has no search on Everyone, no application process, and no search-engine indexing. Visitors cannot ask Claude, save, comment or use live or multiplayer features. Profiles and adding artifacts to a profile need an **Ultra** plan [S11][S12][S13] (H). A puzzle must be complete client-side, and its AI-native moment is "Make your own".
- **Every vendor showcase built on upvotes or browsing has shrunk or closed.**
  - Lovable Launched is "no longer available" [S44].
  - `bolt.new/gallery` returned 404 on 2026-12-10 [S41].
  - `replit.com/gallery` now redirects to Replit's business homepage [S45].
  - Lovable made every public project private after a data-exposure incident (Feb–Apr 2026) [S42].
  - These vendors fell back to curated **templates** (H for the observations; the reading is [I]). Explore's curated, template-like design follows the same pattern.
- **Where AI-made games actually grow, the surface is a feed, not a gallery.**
  - Astrocade reports 10M monthly players, 220M sessions a month across more than 100,000 "playables", and creators paid by plays [S54] (M, company claims).
  - Websim runs a personalized feed with likes, comments, remixes, credit tips, multiplayer, and payouts for making videos [S33][S34] (H).
- **Remix culture is most advanced on Websim.**
  - "Suggest to original" turns a remix into a playable comment that the original's creator can **Merge**.
  - "Group build" lets visitors post ideas and vote, and the agent builds the winners. Websim City 2.0 has 30+ contributors this way [S34] (H).
  - Claude has only the one-way "Based on" backlink [S12] (H).
- **Clone pressure is the norm in AI galleries, and the curators push back.**
  - ~90% of GPT system prompts could be extracted, and 705+ GPTs had near-identical names and descriptions [S20] (H).
  - v0 reviews templates daily for "original work and not duplicated" [S39] (H).
  - itch.io asks creators to avoid "excessive amounts of automatically generated or AI-generated content" [S48] (H).
- **Attention is extremely concentrated.** In the GPT Store, the top 1% of apps drove 90% of daily conversations, and over 80% of apps had fewer than 100 conversations [S20] (H). Creator interest plateaued within five months of launch [S20] (H).
- **Bare artifact links don't travel on Hacker News; stories do.**
  - We found 144 HN stories linking straight to a Claude artifact since July 2024. Their median score is 2 points, and only 4 reached 50. Of those 4, one is a game: an AI-built shooter with 73 points, where the comments called it "a tech demo" and said mobile controls failed [S17] (H, own analysis, re-run in verification). The thread attributes that game to an Anthropic staff member, so even the best case is not an outside creator's success.
  - A write-up *about* building with artifacts scored 637 points [S17] (H).
- **Players reward disclosure and "No AI".** On 2026-12-10, itch.io listed 467,183 games tagged "No AI" (corrected in verification: the first pass recorded 458,282, which a re-read the same day could not reproduce) against 5,732 tagged "AI Assisted". Among HTML5 games the split was about 234,000 to 3,554. Only 699 games were puzzle games tagged AI Assisted [S49] (H, own count). Game pages are not strictly required to disclose, so AI use is under-reported [S48] (H) [I]. itch.io also treats "content that is randomly generated with no or minimal curated design" as spam [S48] (H). That is a direct warning for uncurated puzzle generators.
- **AI game jams show the bar rising.**
  - Vibe Jam 2026 drew 945 entries, each with 90%+ AI-written code, no login, no loading screens, and multiplayer preferred [S50][S51] (H).
  - Colyseus counted 48 entries on its framework, about 15% of online multiplayer entries. That implies about 320 multiplayer games [S51] (H) [I computation].
- **Who pays for in-app AI decides what spreads.**
  - Claude: each user's own plan pays [S7][S8].
  - Google AI Studio: shared apps spend the *sharer's* quota [S30].
  - Poe: the user's points pay [S37].
  - Websim: credits pay [S33] (all H).
  - Claude's model is the most share-friendly. Explore's public page, though, blocks in-page Claude entirely [S12] (H).
- **Education is the strongest game channel in the big assistants.** Google added "Share to Classroom" for Canvas "interactive games, quizzes" (29 Jun 2026) [S29] (H). Anthropic's 2025 copy used a flashcard app as its example [S6] (H).
- **Anthropic's trajectory runs from output, to app, to platform, to gallery.**
  - The steps: share and remix (2024), AI-powered artifacts (Jun 2025), MCP and storage (Oct 2025), Claude Design (Apr 2026), template types (Sep–Nov 2026), install as an app (Nov 2026), Explore and profiles (Dec 2026) [S6][S10][S14][S16] (H).
  - Likely next steps [I, L–M]:
    - wider profiles and regions;
    - mobile Explore;
    - more vertical galleries, following the Legal gallery;
    - richer remix lineage;
    - eventually some creator economics.

---

## Findings

### 1. The landscape at a glance

| Platform | Unit that gets shared | How people discover it (Dec 2026) | Copy and remix | Who pays for in-app AI | Creator rewards | Game and puzzle signal | Status |
|---|---|---|---|---|---|---|---|
| **Claude artifacts and Explore** | HTML artifact (or a template type) | Everyone: hand-picked by Anthropic, hearts, autoplaying previews. Your org: search, labels, Featured (≤15; Enterprise 15 for everyone, 15 per group, 45 across groups), Trending, Most viewed, Newest, Claude's picks. Ultra profiles [S12][S13][S58][S61] | "Make your own" on any plan. Copies get files but no saved data. "Based on" backlink [S12] | Each user's own plan [S7][S8] | None announced. Public view, reuse and heart counts [S13] | "Educational games" and "AI-powered games with NPCs" named by Anthropic [S6][S7]. Launch picks are work-social [S11] | Explore beta since 9 Dec 2026 |
| **OpenAI GPT Store** | GPT (prompt + tools) | Weekly featured, trending leaderboard, categories [S19] | No copy feature, but prompts leak, so clones appear [S20] | OpenAI subscription | US revenue program promised for Q1 2024 [S19] | "Just for fun" spotlight category promised [S18] | App directory added Dec 2025 [S26] |
| **ChatGPT apps** | MCP app with a UI | Directory with featured apps and search, plus in-chat suggestions [S26] | None | Developer's backend | Link-out for physical goods; digital goods "exploring" [S26] | None found specific to games | Submissions since 17 Dec 2025 |
| **Gemini Canvas** | Canvas app | Share link (g.co/gemini/share), social, Google Classroom [S28][S29] | "Copy Canvas", not for under-18s [S28] | Not stated | None | Google pitches "games" and Classroom "interactive games, quizzes" [S27][S29] | Active |
| **Google AI Studio Build** | Full-stack app | App Gallery [S30] | "Copy App". Shared apps show code that others can fork [S30] | **Sharer's** quota [S30] | None | Multiplayer runtime offered [S30] | Active |
| **Websim** | Web project | Personalized feed; likes, comments [S33] | Remix, "Suggest to original" and Merge, Group build [S34] | Credits [S33] | Credit tips; credits for videos [S33][S34] | Games-first, multiplayer [S33][S34] | Active |
| **Poe Apps** | AI app | Inside Poe, web only at launch [S37] | Code exposed and editable [S37] | User's points [S37] | Bot monetization exists; app earnings "on the roadmap" [S37][S38] | None found | Active |
| **v0 (Vercel)** | Template (published chat) | Templates gallery by category, including "Apps & Games"; featured by forks and likes [S39][S40] | Fork | n/a | Featuring; @v0 reshares on X [S39] | Category exists | Active |
| **Bolt / Lovable / Replit** | Project | Galleries and upvote showcases (2025) | Lovable public remix (opt-in) [S43] | n/a | Credit prizes, shout-outs [S44] | Bolt listed "interactive games" [snippet] | Showcases retired or closed [S41][S44][S45] |
| **itch.io** | Game page | Browse, tags, AI disclosure filter [S47][S49] | n/a | n/a | Sales | 5,732 AI Assisted vs 458,282 No AI [S49] | Active |
| **Hugging Face Spaces** | Space | Likes and trending | Not verified here | Owner's hardware | None | Most-liked "game" Space has 331 likes; DeepSite generator has 16,554 [S53] | Active |
| **Astrocade** | "Playable" | Endless feed with a recommender [S54] | Not described | Not described | Paid by plays [S54] | 10M MAU, more than 100k playables [S54] | Fast growth |

### 2. Claude artifacts, 2024–2026: history and changelog

#### 2.1 Timeline

| Date | Change | What it meant for games | Source |
|---|---|---|---|
| 20–21 Jun 2024 | Artifacts launch as a preview with Claude 3.5 Sonnet: "a dedicated window alongside their conversation" | Games appear immediately. An HN post of a prompt-made space-rock shooter scored 22 on 11 Jul 2024 | [S1][S17] (H) |
| 9 Jul 2024 | Users can **publish** artifacts and **remix** others' ("Remix this Artifact" opens a new chat with the original loaded). Each version is published or unpublished separately. (Corrected in verification: the earlier "Free and Pro users" wording is not in [S2][S3][S4]. The Free-and-Pro split is documented only from 27 Aug 2024 [S5].) | First public share-and-remix loop. Remix "will… offer three ways it could be improved" (Tom's Guide). Viewing needs no account | [S2][S3][S4] (H/M) |
| 27 Aug 2024 | Generally available to all users, plus iOS and Android. "Tens of millions" made since June. Free and Pro publish publicly; Team shares only inside Projects | Mobile viewing arrives | [S5] (H, quoting Anthropic) |
| 4 Jun 2025 | Rick Rubin's *The Way of Code*: 81 meditations, each paired with an artifact "anyone can reshape with Claude" | The flagship creator story is a remixable art book, not a game | [S6] (H); launch date [S60] [snippet] |
| 25 Jun 2025 | Sidebar **artifacts space** ("Browse curated artifacts for inspiration", customize, organize) and **AI-powered artifacts** (beta): the artifact calls Claude, and each user's own plan pays. "Over half a billion artifacts" | First Anthropic-curated gallery. "AI-powered games with NPCs that remember conversations" named as an early use | [S6][S7] (H) |
| 17 / 21 / 31 Jul 2025 | Uploads into artifacts; AI artifacts on iOS and Android; Team and Enterprise | — | [S6][S7] (H) |
| 21 Oct 2025 | "Artifacts now support MCP and persistent storage" (personal and shared storage) | Leaderboards become possible. Anthropic's help uses "a game leaderboard" as the shared-storage example | [S6][S8] (H) |
| 17 Apr 2026 | **Claude Design** (Anthropic Labs research preview, Opus 4.7; Pro, Max, Team, Enterprise) | Visual quality bar rises. Later folded into Claude | [S16] (H, partial read) |
| 12 Jun 2026 | Highlight part of a draft, and Claude edits that spot | — | [S10] (H) |
| 18 Jun 2026 | **Claude Code** publishes live artifacts (org-private, versioned, with its own gallery) | — | [S15] (H) |
| 19 Aug 2026 | Cowork makes standard artifacts | — | [S10] (H) |
| 16 Sep 2026 | Designs, decks and docs "in any conversation". Chat artifacts made **before** this date are now "legacy" | The new artifact system. Legacy artifacts keep "Publish", and building on one now means "Copy" the code and paste it | [S8][S10] (H) |
| 8 Oct 2026 | Docs, Slides and Design GA on every plan, including Free. Dashboards and Motion in beta | Template types become mainstream | [S10] (H) |
| 28 Oct 2026 | "Claude for Legal gets a gallery of artifacts… each opening with an example you can adapt" | **First vertical gallery**: example-first templates | [S10] (H) |
| 10 Nov 2026 | Data GA; Sheets and Whiteboards in beta; ZDR orgs | — | [S10] (H) |
| 24 Nov 2026 | **Install as app** on Mac and Windows (beta). Three permission tiers. "Anthropic doesn't review apps" | Artifacts become distributable desktop apps | [S14] (H) |
| 1 Dec 2026 | Claude Design moved into Claude | — | [S10] (H) |
| 9 Dec 2026 | **Explore** (beta, web and desktop). Public "Everyone" hand-picked, plus org pages. "Make your own". Public profiles on Ultra | The current gallery | [S10][S11][S12] (H) |

Two details to note. First, the page "Build and share AI-powered apps with Claude" now shows a date of 25 July 2025, yet it carries an update dated 17 July 2025. The companion blog post is dated 25 June 2025, and press coverage dated 30 June 2025 exists, so the June date is the reliable one [S6][S7] (H) [I]. Second, current help pages list an **Ultra** plan beside Free, Pro, Max, Team and Enterprise [S8][S9] (H). We did not find its launch date. The June 2025 blog post now says its artifacts space is "available to Free, Pro, Max, and Ultra users" [S6] (H). We could not confirm that Ultra existed in June 2025, so that plan list may have been edited later [I]. Do not treat plan lists in old Anthropic posts as historical evidence. Several help URLs have also moved: article 9487310 now redirects to 17153992 [S8] (H).

#### 2.2 Current platform facts that shape games

- **Storage.** New artifacts store up to 100 MB and 25,000 documents. Uploaded files can be up to 20 MB each, with 5,000 files and 1 GB in total. Legacy storage is 20 MB of text only, and unpublishing a legacy artifact deletes it [S8] (H). Persistent storage needs Pro or a higher plan [S8] (H).
- **Trust notice.** "Some public artifacts, like apps and games, show a notice because they run code controlled by their creator, not Anthropic… Anthropic is not responsible for it" [S8] (H). Every public game will carry this notice.
- **Asking Claude from inside an artifact** (beta) is only for artifacts you can edit, and not for public artifacts [S8] (H).
- **Sharing.** Sharing options are "Only you", "Anyone with the link", or invitations by email (beta; invitations expire after 30 days, with up to 50 people per artifact for invites from outside an organization) [S9] (H).
- **Explore mechanics** [S11][S12] (H):
  - Hand-picked "Everyone" page: "a small exhibition".
  - Previews "may play before you select them", with a Pause control. Hearts.
  - "Make your own" works on any plan. A copy of a public artifact gets no saved data and no comments, and "some uploaded files may not be copied". The copy may say "Based on" with a link back.
  - Search, labels, Trending, Most viewed, Newest and Claude's picks exist only in **Your org**.
  - Search engines are asked not to index Explore or profiles.
  - If Anthropic features one artifact, visitors "may also see other artifacts from your public profile".
- **A nuance for org reach.** A signed-in person can copy a public artifact into their organization, and coworkers can then show that copy on their org's Explore. Org admins, however, cannot *feature* an artifact "edited or copied from outside your organization" [S12] (H). So @puzzle copies can circulate inside companies, but never at the top of an org's page.
- **Profiles** [S13] (H):
  - Usernames and profiles are in beta on Ultra, and adding artifacts requires Ultra. You can create a profile only on Ultra. Making an existing profile public needs Pro, Max or Ultra.
  - Plan changes matter. After a move to Pro or Max you can remove profile artifacts but not add or update them. On Free, added artifacts disappear from the profile "and their public links may stop working" [S13] (H).
  - Up to 100 artifacts. Each addition passes a safety and policy check, and "Update to latest version" re-runs it.
  - A shared profile link's preview shows up to two artifacts.
  - GitHub and X links can be verified; the check mark lasts 90 days.
- **Desktop apps.** Installed apps get the default (browser), "App permissions" or "Full computer access" tier. Full access is allowed only for apps you made (or your org made) [S14] (H).

#### 2.3 How Claude-hosted games have performed in public

**Own analysis [S17], method.** HN Algolia `search?tags=story&restrictSearchableAttributes=url`, filtered to stories whose URL contains `claude.site` (2024–25 publish links), `claude.ai/public/artifacts` (2025–26), or `claude.ai/artifact` (from about Sep 2026). Scores read on 2026-12-10.

| URL family | Stories | Median points | ≥10 points | ≥50 points | Best game |
|---|---|---|---|---|---|
| `claude.site` | 13 | 2 | 1 | 0 | Space-rock shooter prompt demo, 22 (Jul 2024) |
| `claude.ai/public/artifacts` | 70 | 2 | 5 | 0 | Raycast mine-deduction game, 18. EGA-style adventure, 22 |
| `claude.ai/artifact` | 61 | 2 | 5 | 4 | AI-built FPS "Saltline", 73 points, 90 comments (10 Nov 2026) |

- **Reception of the best-scoring game** [S17] (H).
  - The first comment links to a post by Anthropic's Felix Rieseberg. Later comments quote his post ("Everything in this game is from scratch… ~$550 at API pricing") and refer to the author as an Anthropic manager. So the top Claude-hosted game on HN is staff work. Felix Rieseberg also made one of the two Explore launch picks [S11].
  - Commenters raised several complaints:
    - "the D-pad doesn't work on iOS";
    - "It's not a game - its a tech demo";
    - "Like all these 'games' it's using three.js";
    - "doesn't work on Firefox" (others said it did);
    - a long argument about a quoted "$550 in 8 hours" token cost.
- **Stories beat links.** For comparison, Simon Willison's write-up "Everything I built with Claude Artifacts this week" scored 637 points [S17] (H).
- **The only puzzle in the set.** "Show HN: Claude created an 'unsolvable' puzzle, but you can solve it" (claude.site, Nov 2024) scored 2 points with 5 comments [S17] (H, found in verification). It is the one direct puzzle link among the 144, and it did no better than the median.
- **What else crossed 50.** The other three stories at 50 or more are not games: a Lean-formalization progress map (264), a cochlear-implant psychophysics write-up (189) and "The Last Boring Slide" (78, posted 9 Dec 2026 and still rising). All three are *substantive personal or technical content* that happens to be an artifact [S17] (H) [I]. The method excludes 11 further stories that link to Claude Code artifact URLs (`claude.ai/code/artifact/…`). None of those reached 50.
- **A family story.** An Oct 2026 post, "Making Games with my 4 year old son and Claude", scored 3 points with 4 comments [S17] (H). A secondary site later presented it as a discussion that "generated interest from other parents" and claimed artifacts "officially launched on March 20, 2026". That date is wrong (Artifacts launched in June 2024 [S1]), and the framing is inflated. AI-gallery success stories get retold loosely, so check the primary thread [S17] (H) [I].

**What this means [I].** Claude-hosted games have so far been *demos of model capability*. Nothing shows that a Claude-hosted *game* has built a lasting audience. Explore is the first surface that could change this, and its launch picks favour useful, social, work-flavoured artifacts over spectacle.

### 3. OpenAI: GPT Store, canvas, apps in ChatGPT

**GPTs and the GPT Store.**
- GPTs launched on 6 Nov 2023. OpenAI promised to "spotlight the most useful and delightful GPTs… in categories like productivity, education, and 'just for fun'". Builders would be able to "earn money based on how many people are using your GPT" [S18] (H).
- The Store opened on 10 Jan 2024. (Corrected in verification.) OpenAI's "over 3 million custom versions of ChatGPT" counts the GPTs *users had created* in the two months since GPTs were announced. It is not the number listed in the Store: "Many builders have shared their GPTs for others to use" [S19] (H). The Store rolled out to Plus, Team and Enterprise users first [S19] (H). The Nov 2023 post had promised it for "later this month", so it arrived about seven weeks late [S18][S19] (H). It offered:
  - a community leaderboard and categories (DALL·E, writing, research, programming, education, lifestyle);
  - new featured GPTs every week;
  - a verified Builder Profile;
  - "human and automated review";
  - a Q1 2024 builder revenue program, in which "US builders will be paid based on user engagement".

**What the measurement studies found** [S20][S21]:
- In a 10-month longitudinal study of three GPT stores, user enthusiasm kept rising but **creator interest plateaued within five months** [S20] (H).
- The top 1% of apps drove 90% of daily interactions, and over 80% of apps had fewer than 100 conversations [S20] (H).
- System prompts could be extracted from ~90% of apps, and 705+ apps had nearly identical names and descriptions, which raises plagiarism concerns [S20] (H). Verification nuance: in the body of the paper, only 135 apps have a counterpart with an *identical* name and description. The "over 700" figure uses identical names plus *semantically similar* descriptions [S20] (H).
- Version caveat: the arXiv abstract page still shows the v1 wording ("5-month", two stores, creator interest plateauing "within three months"). The v3 full text cited here says 10 months, three stores and five months [S20] (H). Cite v3 explicitly.
- Featuring kept already-popular apps on top, which "restricts visibility for other apps within the same category" [S20] (H).
- A second study reports people using RPA (robotic process automation) bots to inflate conversation counts and "mutual aid groups" to boost visits [S21] (M).
- Neither study isolated games as a category, and the official taxonomy had no games category [S19][S21] (H). We could not verify the revenue program's later fate (search budget exhausted).

**Canvas.**
- Canvas launched on 3 Oct 2024 as a side-by-side editor [S22] (H).
- On about 24–25 Jan 2025 it gained HTML and React rendering. Willison called this "a direct competitor to Claude Artifacts", but found it error-prone and "almost entirely undocumented" [S23] (H).
- OpenAI's help center says a rendered canvas can be shared "similar to how you share a conversation" and that rendering can make external network requests [S24] [snippet]. No gallery was found.

**Apps in ChatGPT (6 Oct 2025) and the app directory (17 Dec 2025).**
- Apps are built on MCP with custom UIs, pitched to "reach over 800 million ChatGPT users". At launch they were not available in the EEA, Switzerland or the UK [S25] (H). Submissions opened on 17 Dec 2025, but "the first set of approved apps will begin rolling out gradually in the new year" [S26] (H). The directory therefore filled in 2026, not on launch day.
- The directory offers featured apps and search, deep links from other platforms, and conversational suggestions based on "conversational context, app usage patterns, and user preferences" [S26] (H).
- OpenAI says the strongest apps either complete real workflows or enable "fully AI-native experiences". Monetization starts with link-out for physical goods; digital goods are being explored [S26] (H).
- **Lesson [I]:** OpenAI moved from a store of prompts, which was cloneable, concentrated and hard to monetize, to tool apps that sit inside conversations. Neither surface became a home for small games.

### 4. Google: Gemini Canvas, AI Studio Build, Opal

- **Gemini Canvas** launched on 18 Mar 2025 as a space for "web apps, Python scripts, games, simulations and other interactive apps", with "share your creations with others" [S27] (H).
- **Current sharing** [S28] (H):
  - A g.co/gemini/share link or a social post shares the app.
  - Sharing an app shows an "app info" review. If the app shares data between users, "anyone with that public link can view and edit data associated with the app".
  - Recipients open links only on the web, and can "Copy Canvas" to keep editing. Copying is not available to users under 18.
  - Adding Gemini-powered AI to an app also requires being 18 or over.
- **Classroom channel.** Since 29 Jun 2026, "educators and students of all ages" can attach Canvas "websites, quizzes, interactive games, infographics" to Google Classroom. The feature is on by default and controlled by admins [S29] (H). This is the clearest institutional distribution channel for AI-made mini-games we found. The consumer help still bars under-18s from copying shared Canvas content [S28] (H). So Classroom, not the public share link, is Google's route to young players [I].
- **Inline previews.** The Canvas help now says Gemini "can now create inline previews directly in your chats that you can edit, export, and share", alongside Canvas [S28] (H, seen in verification). This is the same move Claude made with artifacts in any conversation.
- **AI Studio Build mode** [S30] (H):
  - An App Gallery where you "preview applications instantly, and remix them" with **Copy App**.
  - Shared apps' API calls "count toward your usage limits", so the sharer pays. "If you use paid models, costs may apply." Apps are private by default. People you share with "can see its code and fork it" [S30] (H, re-read in verification at the doc's new address).
  - Deploy to Cloud Run.
  - A server-side **Multiplayer** runtime and Firebase persistence.
- **Opal** (24 Jul 2025, US-only beta) builds workflow mini-apps with a demo gallery whose templates can be remixed [S31] (H). It came into the Gemini web app as experimental Gems on 17 Dec 2025 [S32] (H).
- **Lesson [I]:** Google's surfaces are all *copy-to-own*, and none is a public, curated games showcase. Its real distribution edge is institutional (Classroom). Its age gates (18+ to copy or add AI) matter for kids' puzzle content.

### 5. Websim: the remix-native games feed

- **Origin.** Websim began in 2024 as a one-day hackathon project. Claude 3 generated *imagined* web pages from invented URLs, and shareable links let others "open and remix a particular creation" [S35] (M).
- **Early press.** A July 2024 review praised it, then used it to recreate a famous 1980 arcade game (flagged below), which shows how quickly AI galleries fill with remakes [S36] (M).
- **How it works now** [S33] (H):
  - You describe an idea and "AI writes all of the code". "Post" sends the project to a feed.
  - Others can "like, comment, remix, or even gift you credits".
  - The homepage algorithm "shows you people who build the way you like".
  - "Anything can be made multiplayer and remixed".
- **August 2026 updates** [S34] (H):
  - smoother multiplayer that no longer kicks players when the creator publishes;
  - database roles and permissions ("an arcade game where the game itself keeps the high scores");
  - **Suggest to original** and **Merge**;
  - **Group build** (visitors post and vote on ideas; Websim City 2.0 has 30+ contributors);
  - credits for videos about projects ("one short recently earned 11,000 credits");
  - a project agent that reads comments and fixes reported bugs, with an AI badge on its replies.
- **Demand signals.** AIGamer cites OpenSEO data of about 49,500 US monthly searches for Websim, the most of 21 AI game makers it compared [S56] (M). PitchBook lists an $11M seed round (Jan 2025) [snippet] (L).
- **What gets traction [I from S33–S35]:** social and multiplayer toys, community-built "worlds", and games people can remix. Polish is not the selling point; participation is.
- **Lessons for Explore [I]:**
  - Remix-*back* and visible lineage turn copies into community.
  - Video is a discovery channel in its own right, and the platform pays for it.
  - Bug reports flow through comments. Explore's public page has no comments, so @puzzle needs an off-platform equivalent.

### 6. Poe Apps

- Poe Apps launched on 25 Feb 2025 [S37] (H). They extend a "web apps feature Poe launched last July".
  - The App Creator, powered by Claude 3.7 Sonnet, turns a description into a web app with JavaScript logic. Code is "exposed for manual adjusting".
  - Apps are shared with other Poe users, on the web only at launch.
  - "Each time an app uses an AI model, it'll draw from a user's point balance."
  - Quora wrote that it has "a long roadmap ahead… including the ability to earn money directly from their apps".
- Poe already pays *bot* creators [S38] (H).
- **Lesson [I]:** in a multi-model chat hub, apps are utilities first. We found no evidence of a games scene on Poe.

### 7. Vercel v0 templates

- A template is "a v0 chat published for others to fork". It needs a 1920×1080 preview image, a name, a description, a category and up to 10 tags [S39] (H).
- "Popular templates are featured based on forks and likes." The team "reviews templates daily" for malicious code, originality ("not duplicated from other templates") and "genuine value" [S39] (H).
- Templates also show on the publisher's profile [S39] (H).
- v0's own advice: "Most users choose templates based on how they look", add a README "with… suggestions for customization", "Build modular code", and post on X tagging the v0 account [S39] (H).
- The category list includes **Apps & Games** [S40] (H).
- **Lesson [I]:** v0's checklist is close to what a Claude template needs to survive "Make your own": a look that sells in a thumbnail, plus customization notes inside the code.

### 8. Replit, Lovable, Bolt: showcases that came and went

- **Replit.**
  - Replit Agent launched in September 2024, and Replit's first showcase was a community-curated list of Agent apps [S45] (H).
  - Replit's game library **Kaboom.js** lost its maintainer when the creator was laid off. Replit "decided to no longer pursue Kaboom's development" and kept the repository and the trademark, so the community forked it as **KAPLAY** (May 2024) [S46] (M). The trademark point comes from one community post ("Replit registered the 'Kaboom' name as a trademark in the past"). We did not check it against a registry, so keep it at M.
  - The npm `kaboom` package is now deprecated with the message "Kaboom is no longer maintained. Please use KAPLAY, the new game library built as its successor, by its developers" [S62] (H).
  - KAPLAY is maintained, but read the dates carefully. (Corrected in verification.) npm `kaplay` `latest` is 3001.0.19 under the MIT license, and that stable release was published on **15 Jun 2025**. The "last modified 2026-12-08" date comes from a pre-release, `next` = 4000.0.0-alpha.28, published that day [S46] (H). Active work is on the v4000 alpha line. Pin `kaplay@3001.0.19` on a CDN, not `@next`.
  - `replit.com/gallery` now redirects to Replit's "Self-Driving Company" homepage [S45] (H, observed).
- **Lovable.**
  - Early Lovable showcased "every project being built on the platform", including prompts and chats. Free-tier projects were public by default [S42] (H).
  - In steps it removed chat history from remixes (Mar 2025) and made projects private by default (Nov 2025).
  - A regression then exposed public projects' code and chats between 3 Feb and 20 Apr 2026. Lovable made "all current public projects private, with the exception of Lovable's official remixable templates" [S42] (H).
  - Public remixing is now off by default, and a copy "never includes your project chat history or the files in your Files tab" [S43] (H).
  - Its Product-Hunt-style **Lovable Launched** (weekly shout-outs to top-voted projects) "is no longer available" [S44] (H).
- **Bolt.**
  - A curated Bolt Gallery with "Staff Picks" and an entertainment category for "interactive games" launched around July 2025 [snippet] (L).
  - On 2026-12-10, `bolt.new/gallery` returned a 404 page. The page itself was a small game ("Catch the Bolt") pointing to **Bolt Templates** [S41] (H, observed).
  - Bolt was a Gold sponsor of Vibe Jam 2026 [S50] (H).
- **Lesson [I]:**
  - Open, upvote-driven showcases attracted launch spam, invited vote-farming (Lovable's own guide told users to "Encourage your network… to upvote" [S44]), and created privacy confusion.
  - The survivors are **curated templates**, which is what Explore is.

### 9. itch.io and AI game jams

- **The disclosure regime.**
  - On 20 Nov 2024 itch.io added a "Generative AI disclosure" field covering Graphics, Sound, Text & Dialog and Code. Answering "no" adds a **No AI** tag [S47] (H).
  - Disclosure is required for asset creators. Undisclosed AI assets lose browse indexing [S47] (H).
  - The quality guidelines now say projects that disclose AI "appear on the AI Assisted browse page". Disclosure is strictly enforced for "game asset, soundtrack, physical game, comic, and book pages" (not digital games). Traditional game AI and procedural generation are exempt [S48] (H).
  - The guidelines also ask creators to "Avoid uploading excessive amounts of automatically generated or AI-generated content" and "reskins" [S48] (H). The spam examples include "Games or projects that are predominantly created by algorithms or AI with minimal human intervention", "Content that is randomly generated with no or minimal curated design" and "Multiple iterations of essentially the same content". Pages can be removed from browse and search. Undisclosed asset, soundtrack, physical-game, comic and book pages "may result in delisting" [S48] (H, re-read in verification).
- **Our counts on 2026-12-10** [S49] (H). Read the AI Assisted counts as a floor, because games need not disclose [I].

| Filter (first pass → re-read in verification, same day) | Results |
|---|---|
| All games tagged **No AI** | 458,282 → **467,183** on re-read (corrected in verification) |
| All games tagged **AI Assisted** | 5,732 (unchanged) |
| HTML5 games (all) | 925,285 → 925,421 |
| HTML5, No AI | 234,255 → 234,276 |
| HTML5, AI Assisted | 3,554 (unchanged) |
| HTML5 puzzle games | 111,967 → 111,979 |
| Puzzle games tagged AI Assisted | 699 (unchanged) |
| All puzzle games (added in verification) | 219,632 |

The other rows moved by 0–136, which is normal drift. The No AI total differed by about 8,900 and stayed at 467,183 across three URL variants, so we treat the first figure as a transcription or filter error. Derived ratios: AI Assisted is about 1.2% of tagged games (5,732 of 472,915 with either tag). About 0.3% of all puzzle games disclose AI (699 of 219,632) [I computation].

- **Vibe Jam** (organized by Pieter Levels).
  - The 2025 edition drew "over 1,000 submissions" and was judged with Andrej Karpathy. Prizes totalled $17,500 [S50] (M, organizer claims).
  - The 2026 edition was sponsored by Cursor, Bolt.new, Glif and Tripo AI, with $40,000 in prizes [S50] (H).
  - Its rules [S50] (H):
    - at least 90% AI-written code;
    - a new game, one entry per person;
    - "playable on the web with no login, no signup, and free-to-play";
    - "No loading screens… Players should be in the game almost instantly";
    - multiplayer preferred;
    - a mandatory tracking widget and optional "portals" forming a webring.
  - The site lists 2026 entries sorted by "Most played 24h / all time", "Most portal transfers" and "Longest playtime", and filters them by tool, including Claude, Codex, Gemini, Lovable and v0 [S50] (H, observed).
  - Colyseus counted **945** final entries and reported that "the bar is much higher than 2025": entries were more polished and shipped with progression, persistence and full game loops [S51] (H). The organizer's press release (updated 10 Dec 2026) gives the same 945 as a live count from the jam database [S50] (H, re-read in verification). The prize split is $25,000 / $10,000 / $5,000, more than double 2025's $10,000 / $5,000 / $2,500. The jam ran 1 Apr – 1 May 2026, and Three.js was "recommended" [S50] (H). The jam site has moved from vibej.am to vibejam.com (redirect observed).
- **Lesson [I].** On open game marketplaces, "AI-made" is a discount, and "No AI" is a feature buyers can filter for (see also `ai-native-games-2026.md`, where disclosing games are recommended 68.4% of the time vs 86.3% for procedural-generation games [S59]). Inside AI-native venues, AI-made is the premise and the competition is speed and spectacle. Puzzles fit neither venue well by default. They win on *design*, which gives @puzzle room to stand out.

### 10. Hugging Face Spaces

- **Open Source AI Game Jam** (7–11 Jul 2023): "over 1300 signups", **88 games**. The theme was "Expanding", and entries had to use at least one open-source AI tool. The winner was *Snip It*, a game about snipping objects in paintings to uncover their secrets [S52] (H).
- **Own measurement** [S53] (H), from the Hub API (`/api/spaces?search=game&sort=likes`, 2026-12-10):
  - The most-liked Spaces with "game" in the ID top out at 331 likes (a Mistral AI Game Jam entry, Jan 2025). Next come a 3D game maker (258), two more jam entries (246, 119), and, among others in the ≈78–112 band, remakes of a math game (112), a falling-block game (85), a mine-deduction game (81) and a hangman-style word guess (78). That band also holds a 3D game (95), a survival game (89) and another jam entry (85) [S53] (H, re-run in verification).
  - The generator **DeepSite v4** has **16,554** likes (created 2025-03-26, MIT, built on open models such as DeepSeek and Qwen Coder).
- **Lesson [I].** On a model-demo platform, the *tool that makes games* collects the attention, not the games. Single games are portfolio pieces. For @puzzle, Hugging Face is a place to mirror a solver or generator, not to find players.

### 11. AI-native game feeds (context for Explore's ceiling)

- **Astrocade** [S54][S55] (M, company claims as reported):
  - Monthly players grew from 5M to **10M in four months**, with **220M sessions a month** across **more than 100,000 "playable" casual games**.
  - It has "hundreds of thousands of creators" in 191 countries, and an audience split 50/50 by gender, aged 18 to 45+.
  - Creators are "paid based on how much their games are played". Some reportedly earn thousands of dollars a month without coding experience.
  - It raised $56M across a Series A led by Sea and a Series B led by Sequoia, announced 7 May 2026 [S55] (M, re-read in verification).
  - Verification caveat: the company's own numbers do not line up. The same GamesBeat piece says both "more than 100,000 'playable' casual games" and "hundreds of thousand of playables published monthly". PocketGamer.biz reports the claim of "more than 20m users within eight months of launch", a different metric from the 10M MAU [S54][S55]. Quote these as company claims (M), never as audited figures.
  - The CEO says players "don't really care how the content was created as long as it is fun". He calls Astrocade "a new kind of YouTube" and plans to prioritize revenue next year.
- **Remix** (formerly Farcade, built on the Base blockchain) is a "TikTok for games" feed of instant mini-games, with a $5M seed round. Reported traction: about 570k players, 800 games and 17M plays [S57] [snippet] (L).
- **Lesson [I].** Large audiences for AI-made games exist where there is (a) a swipe feed, (b) a recommender, and (c) creator payouts. Explore has none of the three on its public page. @puzzle should treat Explore as a *prestige and remix* surface and build its audience through links, write-ups and communities.

### 12. Cross-platform patterns

**Which games and puzzles get traction (strength of evidence in brackets):**
1. **Social and multiplayer toys**, where friends play together or a community builds a world (Websim, AI Studio's multiplayer runtime, Vibe Jam's preference) [S33][S34][S30][S50] (H). On Explore's public page, live and multiplayer features do not run for visitors [S12] (H).
2. **Instant, no-login casual "playables"** in feeds (Astrocade, Remix) [S54] (M).
3. **Educational games and quizzes**, through Classroom and in Anthropic's own examples [S29][S6] (H).
4. **Spectacle demos**: shooters and 3D. They get clicks and harsh reviews ("tech demo"), and break on mobile [S17][S51] (H).
5. **Puzzles specifically.** No gallery we studied publishes puzzle-specific numbers. On itch.io, puzzles are a large and crowded HTML5 category (111,967), and only 699 puzzle games disclose AI [S49] (H). Hugging Face's top game Spaces include remakes of famous puzzle classics [S53] (H). [I] Puzzles' advantages here are small code, no network, determinism and verifiable solutions. Their risk is that auto-generated puzzle *content* gets spotted and dismissed (see `creator-growth.md`) [S59].

**Discovery mechanics, ranked by how much they help a small creator [I]:**
- personalized feed with a recommender (Websim, Astrocade);
- curated featuring with spill-over to a profile (Explore, v0, the GPT Store's weekly picks);
- category browse plus sort (v0, itch.io);
- leaderboards by usage, which concentrate fast (the GPT Store's top 1% held 90% [S20]);
- open upvote showcases, which got farmed and then closed (Lovable, Bolt).

**Remix cultures differ in what passes to the copy:**

| Platform | Code | Data | Chat or prompts | Back-link | Contribute back |
|---|---|---|---|---|---|
| Claude Explore | Yes (files) | No (public copies) | No | "Based on" | No |
| Lovable | Yes, if the owner enables it | No | No (since 2025) | No | No |
| Websim | Yes | Not stated | Not stated | Remix tree implied | **Suggest + Merge**, Group build |
| AI Studio | Yes (Copy App) | Not stated | Not stated | Not stated | No |
| Gemini Canvas | Yes (Copy Canvas) | Data visible to link holders if shared | No | No | No |
| v0 | Yes (fork) | n/a | The template is a chat | Profile showcase | No |

Sources: [S12][S43][S34][S30][S28][S39] (H). "Not stated" means we did not find it documented.

**Failure modes seen repeatedly:**
- clones and prompt leakage [S20];
- rank manipulation [S21];
- showcase spam and closure [S41][S44];
- public-by-default privacy failures [S42];
- AI-slop backlash and disclosure regimes [S47][S48];
- AI economics breaking at scale: AI Studio sharers pay for every visitor's calls [S30] (all H).

### 13. Anthropic's trajectory and likely next steps

**What the record shows (H):**
- **2024**: a better *output* — preview, publish, remix, GA [S1][S2][S5].
- **2025**: artifacts as *apps* — Claude inside the artifact with the user paying, then MCP and storage [S6][S7].
- **2026**:
  - *work formats*: Design, Docs, Slides, Data, Sheets, Whiteboards, Motion;
  - *more producers*: Claude Code, Cowork;
  - *distribution*: install as app, the Legal gallery, Explore, profiles [S10][S14][S15][S16].
- **Explore design choices** [S11][S12]:
  - curation first ("small exhibition");
  - copy-to-own as the main verb;
  - visible creator stats (views, reuses, hearts);
  - safety checks on profile additions;
  - org Explore richer than the public one.
- **Limits stated as beta**: no mobile, no EU/UK public page, Ultra-only profiles, "During the beta, we choose which artifacts appear on Everyone" [S11][S12][S13] (H).

**Likely next steps [I], with confidence:**
1. **Wider access**: profiles beyond Ultra, a public page in more regions, Explore on mobile (M). All are described as beta limits, and mobile already views artifacts [S8].
2. **More example-first vertical galleries**, following the Legal gallery ("each opening with an example you can adapt") [S10]. Education is the obvious next domain, given competitors' Classroom channel [S29] (L–M).
3. **Some algorithmic surfacing on Everyone.** Your org already has Trending, Most viewed and Claude's picks, and profiles already show counts [S12][S13] (M).
4. **Richer remix lineage.** "Based on" exists. A Websim-style contribute-back flow does not, and Explore's org docs already track reuse counts [S12][S34] (L).
5. **Creator economics.** No evidence at all. Competitors pay per play (Astrocade), tip (Websim) or promise to (GPT Store, Poe) [S54][S33][S19][S37] (L). Treat as unknown.
6. **Live and AI features for public visitors.** Today visitors cannot ask Claude or use live features. Anthropic's "user pays" model [S7] suggests a sign-in-and-consent path could open later (L).

---

## Implications for @puzzle

1. **Build for "Make your own" first.**
   - The copy carries files, not data [S12].
   - Put every customizable thing in one clearly commented `CONFIG`/`CONTENT` block near the top of `index.html`, with `CUSTOMIZE:` comments that tell the copier's Claude what is safe to change (theme, word list, puzzle set, rules toggles). Keep the solver and validator separate and marked "do not edit unless rules change".
   - v0 asks templates to include a README "with suggestions for customization" and to "Build modular code". Copy that norm [S39].
2. **Ship complete and offline-true for Explore visitors.**
   - There is no in-page Claude, no saves, no comments and no live features [S12].
   - Keep progress in `localStorage` with graceful failure (see `capabilities-and-rules.md`).
   - Treat `sample`, `room` and `db` as progressive enhancements that light up only after copying, or for org and link shares.
3. **Instant play, no gate.** Follow the Vibe Jam rules as a minimum standard: no login, no loading screen, in the game almost instantly [S50]. The first screen *is* the game.
4. **Design an attract mode.** Explore previews "may play before you select them" [S12].
   - Show a 3–5 s silent demo loop of a solve that still reads at thumbnail size, and stops under `prefers-reduced-motion`.
   - Audio starts only after a click (platform rule).
5. **Make the thumbnail and title carry it.** The Everyone page is curated and Your-org search reads titles, descriptions and categories [S12]. v0 says "Most users choose templates based on how they look" [S39].
   - Set `<link rel="artifact-thumbnail">` (about 1200×630).
   - Add a `claude:search` meta tag that names the genre generically (`capabilities-and-rules.md`).
6. **Avoid the "tech demo" verdict** [S17].
   - A puzzle drop needs a hand-checked set with a difficulty curve, a solver-verified uniqueness guarantee, undo, hints and a win state. A single generated board is not enough.
   - Test touch controls on iOS Safari and Android Chrome before sharing. Our best-scoring HN analogue failed on its iOS D-pad.
7. **One great template beats ten variants.** Platforms police duplicates and reskins [S39][S48], and GPT-Store-style clone floods dilute everyone [S20]. Release cadence should favour new *mechanics* over palette swaps. itch.io names "randomly generated [content] with no or minimal curated design" as spam [S48]. Generated puzzle packs need visible human curation: a hand-ordered difficulty curve, a named theme, and solver-checked uniqueness.
8. **Profile strategy.**
   - Public profiles and adding artifacts need Ultra during the beta [S13]. Decide the @puzzle account's plan before launch.
   - Keep the plan continuous. If it lapses to Free, profile artifacts come off the profile and "their public links may stop working". On Pro or Max you can no longer add or update them [S13] (H). A billing lapse could break every shared game link.
   - Order the profile so the first two artifacts, which the link preview may show, are the strongest [S13].
   - Use collections to group mechanics. Run "Update to latest version" after each fix, because it re-runs the safety check [S13].
   - Verify the GitHub and X links for the check mark (renew every 90 days) [S13].
9. **Build the community off-platform.** Explore has no comments for visitors [S12]. Websim shows that bug reports and remix-back drive quality [S34].
   - Link a GitHub Discussions page or a Discord from the in-game "About" panel.
   - Feature community remixes in a profile collection: the closest thing to "Merge" available.
10. **Pair every release with a story or a video.** Direct artifact links median 2 points on HN, and write-ups do far better [S17]. Websim pays for videos because video drives discovery [S34]. Each drop gets a short solve-along clip and a "how it was made" note, written by a human (HN rules, see `creator-growth.md`).
11. **Be transparent about AI.** "No AI" is a filter players use on itch.io [S49], and Explore shows a "user-generated, unverified" notice on public games [S8]. In the About panel, say what Claude did ("code assisted by Claude; every puzzle checked by our solver") and what the page does *not* access.
12. **Never put anything private in artifact files.** Copies take the files [S12], and Lovable's incident shows how "public" gets misread [S42]. Keep no keys, no test data and no personal notes in shipped files.
13. **Two secondary channels are worth testing [I]:**
    - **Organizations.** Public copies can live on a company's Explore, though they can't be Featured there [S12]. Team-building puzzles (in the spirit of the "Kudos Garden" pick) fit this route.
    - **Education.** Classroom-style use is where competitors put games [S29]. Kid-safe word and logic packs are a natural fit. Check age policies first.
14. **Engine choice.** If a template needs a 2D game micro-engine, KAPLAY (MIT, on npm and therefore reachable through unpkg or jsDelivr) is the maintained successor of Replit's abandoned Kaboom.js [S46][S62]. Pin the stable `3001.0.19`; `next` is a v4000 alpha (see section 8). Prefer plain DOM/Canvas for puzzles unless the engine pays for itself (see `engineering/libraries-and-cdn.md`).

**Naming and trademark flags (no clones).** As market evidence only, this report refers to remakes of brand-name games seen in the galleries: a 1980 arcade missile-defence game and a 1979 space-rock shooter (Atari marks), a falling-block line-clear game (Tetris marks), and a grid mine-deduction game associated with Microsoft. The sources name these games directly; we have deliberately described them generically. @puzzle should never use these names, characters, art or level designs. Safe generic names: "city-defence intercept", "space-rock shooter", "line-clear blocks", "mine-deduction grid". Treat even common-sounding classic names as marks until `research/legal/` clears them.

Trademark status after verification:
- **Falling-block game: confirmed and broader than the name.** The rights holder's site states that the name is a registered mark of Tetris Holding, that "Tetris logos, Tetris theme song and Tetriminos are trademarks of Tetris Holding", and that "The Tetris trade dress is owned by Tetris Holding" [S63] (H). The *look* is claimed as well as the name, so a "line-clear blocks" template should not copy the classic game's overall presentation: its piece colour scheme, board proportions, logo-like lettering or theme music. The piece name "Tetrimino" should not appear in copy [I; confirm the details with `research/legal/`].
- **1979 space-rock shooter and 1980 missile-defence game ("Atari marks"): not verified.** atari.com returned HTTP 403 to our fetch and web search was exhausted, so we did not confirm the registrations (L). Keep avoiding the names anyway.
- **Mine-deduction game: association confirmed, mark status not.** Microsoft sells it as "Microsoft Minesweeper" on its store [S64] (H). We did not confirm whether the bare game name is a registered mark (unverified). The conservative rule stands: use only the generic name.

---

## Open questions

1. **What is actually on Explore "Everyone" today?** `claude.ai/explore` is a JavaScript shell, and we could not list the featured artifacts, so we can't say how many are games or puzzles. Check by hand in a browser and log it weekly.
2. **Is there any nomination path to "Everyone"?** None is documented. Profile additions "may" be featured [S12]. Do views, reuses and hearts feed Anthropic's choices?
3. **Will profiles stay Ultra-only?** And do copies made by Free users count as "reuses" on the original's profile?
4. **Does the Explore preview frame allow `localStorage`, Web Audio after a click, and pointer and keyboard input exactly like the artifact page?** This needs a probe in `probes/`.
5. **Is there any creator monetization or analytics export** for public profiles (beyond the org-only CSV for owners)?
6. **What happened to the GPT Store builder revenue program, and are there game apps in the ChatGPT app directory?** These are unverified. The search budget ran out, and it ran out again during verification.
7. **How big is AI use in itch.io games really?** Games need not disclose, so 5,732 is a floor.
8. **Remix (ex-Farcade) metrics** are snippet-only, and its blockchain ties make it a weak comparison.
9. **Are there newer artifact usage totals** than "over half a billion" (June 2025)?
10. **Will Anthropic add a contribute-back path** ("suggest to original") or remix trees to Explore?

---

## Sources

- [S1] Anthropic, "Introducing Claude 3.5 Sonnet" (page dated 21 Jun 2024) — https://www.anthropic.com/news/claude-3-5-sonnet — Artifacts introduced as a preview in "a dedicated window alongside their conversation" — read: full
- [S2] Simon Willison, "Claude: You can now publish, share, and remix artifacts" (9 Jul 2024) — https://simonwillison.net/2024/Jul/9/claude-share-artifacts/ — date of the publish and remix launch; artifacts load libraries from cdnjs — read: full
- [S3] TechRadar (Eric Hal Schwartz), "You and your friends can now share and remix your favorite conversations with the Claude AI chatbot" (10 Jul 2024) — https://www.techradar.com/computing/artificial-intelligence/you-and-your-friends-can-now-share-and-remix-your-favorite-conversations-with-the-claude-ai-chatbot — "Remix this Artifact" flow, per-version unpublish, sign-up prompt — read: full
- [S4] Tom's Guide, "Claude Artifacts can now be shared — 7 ideas to try" (11 Jul 2024) — https://www.tomsguide.com/ai/claude-artifacts-can-now-be-shared-7-ideas-to-try — remix adds "three ways it could be improved"; viewing needs no account — read: full
- [S5] Digital Trends, "Anthropic's Artifacts now available to all Claude users" (27 Aug 2024) — https://www.digitaltrends.com/computing/anthropic-artifacts-now-available-all-claude-users/ — GA, iOS and Android, "tens of millions" created, Free/Pro publish vs Teams walled garden (quotes Anthropic's post, now offline) — read: full
- [S6] Claude blog, "Turn ideas into interactive AI-powered apps" (25 Jun 2025, with updates of 21 Jul, 31 Jul and 21 Oct 2025) — https://claude.com/blog/build-artifacts — artifacts space with curated inspiration, "over half a billion artifacts… educational games", flashcard example, The Way of Code, MCP and storage update — read: full
- [S7] Claude, "Build and share AI-powered apps with Claude" (page shows 25 Jul 2025, with updates of 17 and 31 Jul 2025) — https://www.anthropic.com/news/claude-powered-artifacts (redirects to claude.com) — users authenticate and their usage counts against their own plan; "AI-powered games with NPCs"; initial limitations — read: full
- [S8] Claude Help Center, "What are artifacts and how do I use them?" — https://support.claude.com/en/articles/9487310 (now redirects to https://support.claude.com/en/articles/17153992-what-are-artifacts-and-how-do-i-use-them; re-read in verification) — plans including Ultra, legacy cutoff of 16 Sep 2026, notice on public apps and games, storage limits, uploads, "Copy" to build on legacy artifacts, Ask-Claude-in-artifact beta — read: full
- [S9] Claude Help Center, "Share an artifact" (article 9547008) — https://support.claude.com/en/articles/9547008 — sharing options per plan, email invitations, access levels — read: full
- [S10] Claude changelog, filtered to Artifacts, plus individual entries (explore-is-now-in-beta, install-claude-artifacts-as-apps, designs-decks-docs-in-any-conversation, docs-slides-design-out-of-beta, claude-code-artifacts-beta, artifacts-for-legal, claude-design-has-moved-into-claude) — https://claude.com/changelog?feature=artifacts — dated feature timeline, Jun–Dec 2026 — read: full
- [S11] Claude, "Find and build on artifacts your coworkers share" (9 Dec 2026) — https://claude.com/resources/articles/explore-artifacts — "small exhibition", invited creators, launch picks (team card, Kudos Garden), Ultra usernames, EU/UK limits, Klaviyo's 7,000 artifacts — read: full
- [S12] Claude Help Center, "Use Explore to find and make your own artifacts" — https://support.claude.com/en/articles/18944521 — Everyone vs Your org, autoplay previews and Pause, hearts, visitor limits, Make your own on any plan, what copies include, Based on, featuring rules for outside copies, noindex, Claude's picks inputs — read: full
- [S13] Claude Help Center, "Create a Claude profile and choose a username" (title as of 2026-12-10) — https://support.claude.com/en/articles/18519800 — plan-change consequences (verification), Ultra beta, public visibility, 100-artifact cap, safety check, Update to latest version, two-artifact link preview, 90-day link verification — read: full
- [S14] Claude, "Turn artifacts into Mac and Windows apps" (24 Nov 2026; changelog entry titled "Install Claude artifacts as apps") — https://claude.com/resources/articles/install-as-app — permission tiers, no review by Anthropic, availability — read: full
- [S15] Claude blog, "Claude Code now supports artifacts" (18 Jun 2026) — https://claude.com/blog/artifacts-in-claude-code — live, versioned, org-private artifacts and their gallery — read: full
- [S16] Anthropic, "Introducing Claude Design by Anthropic Labs" (17 Apr 2026) — https://www.anthropic.com/news/claude-design-anthropic-labs — research preview, Opus 4.7, plans, export to Canva, PPTX and HTML — read: partial
- [S17] Hacker News via the Algolia Search API and the HN Firebase API, our own analysis of 144 stories linking directly to Claude artifact URLs (claude.site, claude.ai/public/artifacts, claude.ai/artifact), plus threads 50444850 (Saltline), 47422022, 49050803, 48811494, 50122838, 40941115 and 41929174 (Willison write-up) — https://hn.algolia.com/api — score distribution, reception of the top game, write-up vs link — read: full (API data, 2026-12-10)
- [S18] OpenAI, "Introducing GPTs" (6 Nov 2023) — https://openai.com/index/introducing-gpts/ — "just for fun" spotlight category, earnings promise, verified builders — read: full
- [S19] OpenAI, "Introducing the GPT Store" (10 Jan 2024) — https://openai.com/index/introducing-the-gpt-store/ — 3M+ GPTs, categories, weekly featured, leaderboard, builder profile, review, Q1 US revenue program — read: full
- [S20] Zejun Zhang et al., "A First Look at GPT Apps: Landscape and Vulnerability", arXiv 2402.15105v3 — https://arxiv.org/html/2402.15105v3 — creator plateau within five months, top 1% drives 90% of interactions, more than 80% of apps under 100 conversations, ~90% prompt extraction, 705+ near-duplicates, featuring concentration — read: partial (abstract, findings and relevant sections)
- [S21] Dongxun Su et al., "GPT Store Mining and Analysis", arXiv 2405.10210 — https://arxiv.org/html/2405.10210v1 — featured-GPT factors, ranking manipulation via RPA bots and mutual-aid groups — read: partial
- [S22] OpenAI, "Introducing canvas" (3 Oct 2024) — https://openai.com/index/introducing-canvas/ — canvas launch and plans — read: full
- [S23] Simon Willison, "OpenAI Canvas gets a huge upgrade" (25 Jan 2025) — https://simonwillison.net/2025/Jan/25/openai-canvas-gets-a-huge-upgrade/ — HTML and React rendering, competition with Artifacts, errors — read: full
- [S24] OpenAI Help Center, "What is the canvas feature in ChatGPT and how do I use it?" — https://help.openai.com/en/articles/9930697 — sharing a rendered canvas, npm packages, external network requests — read: snippet
- [S25] OpenAI, "Introducing apps in ChatGPT and the new Apps SDK" (6 Oct 2025) — https://openai.com/index/introducing-apps-in-chatgpt/ — MCP-based apps, 800M users, regional exclusions, directory plans — read: full
- [S26] OpenAI, "Developers can now submit apps to ChatGPT" (17 Dec 2025) — https://openai.com/index/developers-can-now-submit-apps-to-chatgpt/ — app directory, featuring, deep links, conversational surfacing signals, monetization stance — read: full
- [S27] Google, "New Gemini features: Canvas and Audio Overview" (18 Mar 2025) — https://blog.google/products/gemini/gemini-collaboration-features/ — Canvas for "games, simulations and other interactive apps", sharing — read: full
- [S28] Gemini Apps Help, "Create docs, apps & more with Canvas" — https://support.google.com/gemini/answer/16047321?hl=en — share links, app info review, shared data editable by link holders, Copy Canvas, under-18 and 18+ gates — read: full
- [S29] Google Workspace Updates, "Educators and students can now share Gemini Canvas creations directly to Google Classroom" (29 Jun 2026) — https://workspaceupdates.googleblog.com/2026/06/educators-and-students-can-now-share-Gemini-Canvas-creations-directly-to-Google-Classroom.html — Classroom distribution of "interactive games", on by default — read: full
- [S30] Google AI Studio docs, "Build apps in Google AI Studio" (Markdown version) — https://ai.google.dev/gemini-api/docs/aistudio-build-mode.md (now redirects to https://aistudio.google.com/docs/aistudio-build-mode.md; re-read there in verification) — App Gallery, Copy App, sharer's quota, multiplayer runtime, Firebase, Cloud Run — read: full
- [S31] Google Developers Blog, "Introducing Opal" (24 Jul 2025) — https://developers.googleblog.com/en/introducing-opal/ — US-only beta, demo gallery, remix — read: full
- [S32] Google, "Build mini apps with Opal in the Gemini web app" (17 Dec 2025) — https://blog.google/technology/google-labs/mini-apps-opal-gemini-app-experiment/ — Opal as experimental Gems — read: full
- [S33] Websim blog, "What Is Websim?" (13 Nov 2025) — https://websim.com/blog/what-is-websim — feed, likes, comments, remix, credit tips, personalized homepage, multiplayer, AI ability — read: full
- [S34] Websim blog, "Websim Updates" (21 Aug 2026) — https://websim.com/blog/websim-updates — multiplayer, roles, Suggest to original and Merge, Group build (Websim City 2.0, 30+ contributors), credits for videos (11,000), comment-reading agent — read: full
- [S35] Latent Space wiki, "WebSim.ai" — https://latent.space/wiki/websim-ai-0309f8a4/ — hackathon origin, Claude 3 imagined pages, shareable remix links, founders — read: full (secondary)
- [S36] Tom's Guide (Nigel Powell), "Meet Websim" (6 Jul 2024) — https://www.tomsguide.com/ai/meet-websim-the-ai-playground-that-lets-you-make-anything-you-can-imagine-in-seconds — early reception, catalogue homepage, arcade remake example — read: full
- [S37] TechCrunch (Kyle Wiggers), "Quora's Poe now lets users create and share custom AI-powered apps" (25 Feb 2025) — https://techcrunch.com/2025/02/25/quoras-poe-now-lets-users-create-and-share-custom-ai-powered-apps/ — App Creator on Claude 3.7 Sonnet, sharing, point-based costs, monetization roadmap, July 2024 web apps — read: full
- [S38] Poe Creator Platform, "Creator Monetization" — https://creator.poe.com/docs/creator-monetization — bot creator payment program — read: full (short page)
- [S39] v0 Docs, "Templates" — https://v0.app/docs/templates — publishing, 1920×1080 preview, tags, featured by forks and likes, daily review for originality, best practices — read: full
- [S40] v0, "Template Categories" — https://v0.app/community/categories — "Apps & Games" category — read: full
- [S41] Bolt — https://bolt.new/gallery — returned a 404 page ("Catch the Bolt" game, pointer to Templates) on 2026-12-10; the July 2025 gallery launch and its categories seen only in a search summary (alternativeto.net) — read: full (404 observed) / snippet
- [S42] Lovable, "Our response to the April 2026 incident" (22 Apr 2026) — https://lovable.dev/blog/our-response-to-the-april-2026-incident — public-by-default history, timeline, all public projects made private except official templates — read: full
- [S43] Lovable Docs, "Remix a project" — https://docs.lovable.dev/features/projects/remix.md — public remixing off by default, what copies exclude — read: full
- [S44] Lovable blog, "Announcing Lovable Launched" (30 Jan 2025, now annotated) — https://lovable.dev/blog/2025-01-30-how-to-launch-and-get-traffic-to-an-app-built-with-lovable — upvote showcase, weekly shout-outs, "no longer available" — read: full
- [S45] Replit, "Introducing Replit Agent" (Sep 2024) — https://replit.com/blog/introducing-replit-agent — Agent launch and community-curated showcase; `replit.com/gallery` redirect to the homepage observed 2026-12-10 — read: full
- [S46] JSLegendDev, "Kaboom.js is now Kaplay" (28 May 2024) — https://jslegenddev.substack.com/p/kaboomjs-is-now-kaplay — creator laid off, Replit kept repository and trademark, community fork; plus npm registry metadata — https://registry.npmjs.org/kaplay/latest and https://registry.npmjs.org/kaplay — kaplay 3001.0.19 (published 15 Jun 2025), MIT, `next` 4000.0.0-alpha.28 (8 Dec 2026) — read: full
- [S47] itch.io Developer Updates (leafo), "Generative AI Disclosure tagging" (20 Nov 2024) — https://itch.io/t/4309690/generative-ai-disclosure-tagging — disclosure field, AI and No AI tags, asset enforcement, indexing penalty — read: full (opening post)
- [S48] itch.io, "Content creator quality guidelines" — https://itch.io/docs/creators/quality-guidelines — AI Assisted browse page, strict enforcement scope, exemption for traditional game AI, reskin and bulk-AI guidance — read: full
- [S49] itch.io browse pages (tag-no-ai, tag-ai-generated now titled "AI Assisted", html5 variants, puzzle intersections), result counts read 2026-12-10 — https://itch.io/games/tag-no-ai , https://itch.io/games/tag-ai-generated , https://itch.io/games/html5 , https://itch.io/games/tag-ai-generated/tag-puzzle — our own counts — read: full
- [S50] Vibe Jam, "Cursor Vibe Jam 2026 — Press Release" (updated 10 Dec 2026) and homepage — https://vibej.am/2026/press , https://vibej.am/ (both now redirect to vibejam.com) — rules, sponsors, prizes, 2025 recap claims, sort and filter options — read: full
- [S51] Colyseus blog (Endel Dreyer), "Vibe Jam 2026: 1 in 7 multiplayer games shipped with Colyseus" (8 May 2026) — https://colyseus.io/blog/vibe-jam-2026/ — 945 entries, 48 Colyseus games (~5% of entries, ~15% of multiplayer), "bar is much higher than 2025" — read: full
- [S52] Hugging Face blog, "Results of the Open Source AI Game Jam" (21 Jul 2023) — https://huggingface.co/blog/game-jam-first-edition-results — 1,300+ signups, 88 games, theme, winner — read: full
- [S53] Hugging Face Hub API — https://huggingface.co/api/spaces?search=game&sort=likes&direction=-1 and https://huggingface.co/api/spaces/enzostvs/deepsite — like counts of game Spaces vs DeepSite (our own measurement, 2026-12-10) — read: full (API)
- [S54] GamesBeat (Dean Takahashi), "Astrocade hits 10M monthly players for its AI-assisted UGC casual games platform" (7 Oct 2026) — https://gamesbeat.com/astrocade-hits-10m-monthly-players-for-its-ai-assisted-ugc-casual-games-platform/ — MAU, sessions, playables, creator pay, audience, strategy — read: full
- [S55] PocketGamer.biz (Isa Muhammad), "Astrocade raises $56m…" (7 May 2026) — https://www.pocketgamer.biz/astrocade-raises-56m-to-expand-ai-powered-games-creation-platform/ — funding, creator-earnings claims — read: full
- [S56] AIGamer, "Best AI game makers in 2026: 21 tools compared" (rechecked 5 Dec 2026) — https://www.aigamer.gg/guides/best-ai-game-makers — landscape of prompt-to-game tools, Websim search volume (via OpenSEO), Astrocade MCP — read: full (secondary)
- [S57] Remix (formerly Farcade) coverage: Blockworks "Remix raises $5M in seed funding to become 'TikTok for games'" and PlayToEarn "Farcade rebrands to Remix" — https://blockworks.co/news/remix-5m-seed-funding , https://playtoearn.com/news/farcade-rebrands-to-remix-and-launches-snap-apps — seed round, players, plays (both pages blocked our fetch) — read: snippet
- [S58] @puzzle internal: `research/platform/types-and-explore.md` and `research/platform/capabilities-and-rules.md` (2026-12-10) — /home/user/puzzle/research/platform/ — Explore details, thumbnail and `claude:search` rules, storage and visitor behaviour — read: full (internal)
- [S59] @puzzle internal: `research/product/creator-growth.md` and `research/product/ai-native-games-2026.md` (2026-12-10) — /home/user/puzzle/research/product/ — HN norms, AI-content backlash, Steam AI-disclosure statistics — read: full (internal)
- [S60] Product Hunt, "The Way of Code" launches page — https://www.producthunt.com/products/the-way-of-code/launches — launch date 4 Jun 2025 — read: snippet
- [S61] Claude Help Center, "Manage Explore on Team and Enterprise plans" (article 18944548) — https://support.claude.com/en/articles/18944548-manage-explore-on-team-and-enterprise-plans — Featured cap of 15 (Enterprise: 15 for everyone, 15 per group, 45 across groups), Feature on Explore — read: full (added in verification)
- [S62] npm registry, `kaboom` package metadata — https://registry.npmjs.org/kaboom — latest 3000.1.17 (Nov 2023), MIT, deprecation notice naming KAPLAY as successor — read: full (added in verification)
- [S63] Tetris, official site footer — https://tetris.com/ — "Tetris ® & © 1985~2026 Tetris Holding. Tetris logos, Tetris theme song and Tetriminos are trademarks of Tetris Holding. The Tetris trade dress is owned by Tetris Holding." — read: full (added in verification)
- [S64] Xbox / Microsoft Store, "Microsoft Minesweeper" — https://www.xbox.com/en-us/games/store/microsoft-minesweeper/9wzdncrfhwcn (redirected from microsoft.com/en-us/p/…) — product branding of the mine-deduction game by Microsoft — read: full (added in verification)

---

## Verification log

Adversarial pass, 2026-12-10. Each claim was re-read at the primary source with `curl`, or re-measured. Status: **confirmed**, **corrected** (the text above was changed and marked "(corrected in verification)"), or **unverifiable**.

| # | Claim (short) | Status | Evidence and notes |
|---|---|---|---|
| 1 | Publish and remix launched 9 Jul 2024; GA incl. iOS/Android 27 Aug 2024, "tens of millions" since June | **Confirmed, one detail corrected** | Willison's post dated 9 Jul 2024 [S2]. TechRadar 10 Jul 2024 describes "Remix this Artifact" and per-version unpublish [S3]. Digital Trends (27 Aug 2024) quotes Anthropic: "available for all Claude users… iOS and Android… tens of millions of Artifacts" [S5]. *Corrected:* "Free and Pro users" on 9 Jul is not in S2–S4. Free/Pro publishing versus a Teams walled garden is documented from 27 Aug [S5]. |
| 2 | 25 Jun 2025 post: "millions of users… over half a billion artifacts", artifacts space, AI-powered artifacts; update 21 Oct 2025 "MCP and persistent storage" | **Confirmed** | Exact wording on the page, which now lives at claude.com/resources/articles/build-artifacts. It is dated 25 Jun 2025 with updates of 21 Jul, 31 Jul and 21 Oct 2025 [S6]. Note: the page's plan list now includes Ultra, so it was probably edited later [I]. |
| 3 | Legacy = chat artifacts before 16 Sep 2026; 100 MB / 25,000 docs; uploads 20 MB, 5,000 files, 1 GB; legacy 20 MB text only | **Confirmed** | Help article (now 17153992) [S8]. Extra detail: 100 MB / 25,000 is "by default", "whichever it reaches first". SVG uploads are capped at 2 MB. Only the owner and org editors can upload. Storage requires Pro or higher. |
| 4 | Everyone page: no Ask Claude, connected apps, downloads, live features, saving or comments; public copies get no saved data or comments; noindex | **Confirmed** | Explore help, verbatim: "On Everyone, you can't ask Claude, use connected apps, download files, use live features, save changes, or comment." Saved data is copied "only from your organization's artifacts"; "Comments aren't copied". Search engines are asked not to list profiles or artifacts shown on Explore and profiles [S12]. Signed-in visitors can *see* saved data in most artifacts but cannot change it. |
| 5 | Profiles beta on Ultra; adding artifacts needs Ultra; ≤100; safety and policy check | **Confirmed, expanded** | [S13]. Added: profile creation is Ultra-only, making a profile public needs Pro/Max/Ultra, and a lapse to Free can break public links. Up to 20 collections. |
| 6 | Org admins can't feature artifacts "edited or copied from outside your organization" | **Confirmed** | Verbatim in [S12]. Cap of 15 featured confirmed in [S61]. |
| 7 | Install as app (24 Nov 2026): Default / App permissions / Full computer access; "Anthropic doesn't review apps before you install them" | **Confirmed** | Verbatim in [S14] (page now titled "Turn artifacts into Mac and Windows apps"). Full access only for apps you or your org made. Permission is re-asked after every update. |
| 8 | GPT Store 10 Jan 2024 "with over 3 million GPTs", Q1 2024 US revenue program; arXiv 2402.15105: top 1% → 90%, ~90% prompts extractable, 705+ near-identical | **Confirmed, framing corrected** | [S19]: 3M+ is GPTs *created* in two months, not Store listings, and the Store rolled out to Plus, Team and Enterprise first. Q1 revenue program quote confirmed. [S20] v3 full text confirms all three numbers. Only 135 apps are *strictly* identical in name and description. The abstract page still shows v1 wording. |
| 9 | ChatGPT app submissions and directory 17 Dec 2025; apps (6 Oct 2025) not in EEA, Switzerland, UK at launch | **Confirmed** | [S25] "outside of the European Economic Area, Switzerland, and the United Kingdom". [S26] dated 17 Dec 2025; approved apps rolled out "in the new year". |
| 10 | AI Studio: shared apps' "API calls count toward your usage limits"; Gemini "Copy Canvas" not for under-18s | **Confirmed** | [S30] (docs moved to aistudio.google.com). [S28]: "For now, this feature isn't available to users under 18." Adding AI to an app needs 18+. |
| 11 | Lovable exposure 3 Feb – 20 Apr 2026; all public projects made private except official templates; public remixing off by default | **Confirmed** | [S42] verbatim dates and remedy. Lovable notes that some earlier dates were "incorrectly stated in original communications". [S43]: "It is disabled by default". |
| 12 | itch.io counts; strict disclosure only for asset/soundtrack/physical game/comic/book pages | **Partly corrected** | Re-counted on 2026-12-10: No AI **467,183** (not 458,282). AI Assisted 5,732, HTML5 AI 3,554 and puzzle-AI 699 match exactly; other rows drifted by ≤136 [S49]. Enforcement scope verbatim in [S48]. |
| 13 | Vibe Jam 2026: ≥90% AI code; no login/signup; no loading screens; $40,000; 945 entries | **Confirmed** | Press release updated 10 Dec 2026 [S50]; Colyseus 945 submissions, 48 on Colyseus [S51]. Site moved to vibejam.com. |
| 14 | Astrocade 10M MAU, 220M sessions/month, 100,000+ playables, paid by plays (GamesBeat 7 Oct 2026); $56M (PocketGamer.biz 7 May 2026) | **Confirmed as company claims** | Verbatim in [S54][S55]. The same article also says "hundreds of thousand of playables published monthly", so the claims are internally inconsistent. Kept at M. |
| 15 | HN: 144 stories, median 2, 4 at ≥50; Saltline 73 pts / 90 comments | **Confirmed** | Algolia re-run: 13 + 70 + 61 = 144, overall median 2, four at ≥50 (264, 189, 78, 73). Saltline item 50444850: score 73, 90 descendants. Quoted comments found verbatim [S17]. 11 `claude.ai/code/artifact` stories are outside the method. |
| 16 | npm kaplay 3001.0.19, MIT, last modified 2026-12-08 | **Corrected (nuance)** | All three facts are true, but 3001.0.19 was published 15 Jun 2025. The 8 Dec 2026 modification is the `next` pre-release 4000.0.0-alpha.28 [S46]. `kaboom` is deprecated on npm in favour of KAPLAY [S62]. |
| 17 | (Own pick) Explore Your org Featured cap "≤15" | **Confirmed** | [S61]: "You can feature up to 15 artifacts. On Enterprise plans, the limit is 15 for everyone, 15 per group, and 45 across groups." |
| 18 | (Own pick) Email invitations: 30-day expiry, 50 outside people per artifact | **Confirmed** | [S9] (now titled "Share artifacts"): "Pending invitations expire after 30 days"; "up to 50 people from outside your organization per artifact". |
| 19 | (Own pick) Hugging Face: top game Space 331 likes; DeepSite v4 16,554 likes, created 2025-03-26, MIT | **Confirmed** | Hub API re-run: NeuralJam 331; enzostvs/deepsite 16,554 likes, createdAt 2025-03-26, cardData license "mit", title "DeepSite v4" [S53]. Listing wording tightened. |
| 20 | (Own pick) Websim Aug 2026: 30+ Group-build contributors, one short earned 11,000 credits | **Confirmed** | Verbatim in [S34] ("with over 30 contributors"; "one short recently earned 11,000 credits"). |
| 21 | (Own pick) Trademark flags: falling-block (Tetris marks), space-rock shooter and missile-defence (Atari marks), mine-deduction (Microsoft) | **Partly confirmed** | Tetris: name, logos, theme song, "Tetriminos" and trade dress are claimed by Tetris Holding [S63] (H). Atari: **unverifiable** this pass (atari.com 403, search exhausted). Mine-deduction: Microsoft brands it "Microsoft Minesweeper" [S64]. Registration of the bare name is **unverifiable**. |
| 22 | (Own pick) KAPLAY / Kaboom license and succession; Replit kept the "Kaboom" trademark | **Partly confirmed** | MIT licence for both packages and the successor status confirmed on npm [S46][S62]. The trademark claim rests on one secondary post [S46]: **unverifiable** against a registry, kept at M. |
| 23 | (Spot checks) Classroom 29 Jun 2026 on by default; Claude Design 17 Apr 2026 Opus 4.7, Pro/Max/Team/Enterprise; HF jam 1,300+ signups / 88 games; itch.io disclosure 20 Nov 2024; Poe Apps on Claude 3.7 Sonnet with points; Bolt 404, Replit redirect, Lovable Launched retired; S7 date oddity | **Confirmed** | Re-read [S29][S16][S52][S47][S37][S41][S45][S44][S7]. |

Code check: the report has no runnable code (only tag and attribute names), so nothing was executed.

## Gaps

Parts of the brief that this report still covers thinly or not at all, after verification:

- **Creator stories with numbers** for Gemini Canvas, v0, Poe, Replit and Bolt. The report has platform mechanics for each but no named creator with measured traction for a *game or puzzle*. Websim and Astrocade are the only platforms with any creator-economics evidence, and Astrocade's is company-reported.
- **Live contents of Claude Explore "Everyone".** Explore is a JavaScript shell, so the number of games or puzzles among the featured artifacts is unknown (Open question 1). This is the single most decision-relevant missing fact.
- **The GPT Store revenue program's fate, and games in the ChatGPT app directory.** Unresearched; the search budget was exhausted twice.
- **Puzzle-specific performance data** on any AI gallery. The only puzzle data points are itch.io tag counts, Hugging Face remakes of classic puzzles, and one 2-point HN puzzle link.
- **Trademark registry checks** (USPTO/EUIPO) for the Atari titles and the bare mine-deduction name. Only rights-holder pages were checked.
- **Ultra plan launch date and price.** These matter for the profile decision (Implication 8), and neither was found.
- **Remix (ex-Farcade) and Websim funding numbers** remain snippet-only (L).
- **Hugging Face Spaces remix and fork mechanics** ("Not verified here" in the overview table).
