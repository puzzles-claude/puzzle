# Use cases beyond solo play: workplace, classroom, gifts, events, marketing and constructors

_Scope: who customizes puzzle templates and why. Covers demand evidence, what incumbents charge, what people customize, must-have features, pain points with today's tools, and how puzzles get shared. Segments: workplace teams, teachers, personal gifts, events, brand marketing and puzzle constructors. Each is mapped onto what the Claude artifact platform lets a Free, Pro or Team user create and share, and the report ends with a ranked list of template concepts and the customization surface each must expose. It extends `research/atlas/kids-education.md` (children, classroom privacy, learning science) and `research/atlas/social-multiplayer.md` (live play, hunts, quiz nights) and does not repeat them · Researched 2026-12-10 · Confidence legend: **H** high, **M** medium, **L** low_

Conventions: `[S#]` = source (list at end). `[snippet]` = seen only in a search-result summary. "Vendor claim" = a number a company states about itself. "Computed" = our own arithmetic. "Measured" = we ran it (Node v22.23.5, 2026-12-10). Scores and rankings are editorial. Prices are list prices seen on 2026-12-10 and change often. Companion code: `research/product/use-cases-workplace-education-gifts.code.js`, a gift-link codec plus a word-list checker, self-tested with `node … --test`.

Brand names below are **evidence only**. They must never name, skin or describe a @puzzle template (see `research/legal/ip-trademarks-licensing.md`).

---

## TL;DR

1. **Free users can make their own copy but can't share it by link.** The share matrix gives "Share with anyone who has the link" to Pro, Max, Ultra, Team and Enterprise, not Free [S1] (H). "Make your own" works on any plan [S3] (H). So a Free-plan teacher, couple or gift-giver can customize a copy but has no link to send. **Every "make it for someone" template therefore needs a second route that needs no copy:** an in-page builder on @puzzle's *public* original that packs the content into a `#name` hash link (§2.3, code tested).
2. **The core demand is "my list in, puzzle out".** Crossword Labs, a free, no-login maker, reports "over one million crossword puzzles made" [S24] (vendor claim, M). In Gallup's 2025 survey, 33% of US public-school teachers used AI at least monthly to make worksheets or activities [S20] (H). RAND finds teachers regularly use about five supplemental materials, and nearly half use curriculum material they made themselves [S17] (H). The template that turns a pasted list into several puzzle types is the backbone of the education, party and gift segments.
3. **School student devices increasingly block AI sites; teachers' devices don't.** LAUSD now blocks generative AI, including AI features inside Google Workspace, on school-issued student devices at every grade, using its firewall and Lightspeed category filtering. The block took effect at the start of the 2026–27 school year, was reported on Sept 4, 2026, and is described as temporary (corrected in verification: the report first said it was imposed "in September 2026"). It came shortly after New York City schools announced a ban on student-facing AI. Teachers keep access [S21] (H). Filter vendors offer one-click "Artificial Intelligence Tools" categories [S22] (H). **Classroom templates must work from the teacher's device:** projector view, printing and spoken or written completion codes. Student links are a bonus where the network allows them.
4. **Workplace demand comes in two shapes with clear prices.**
   - (a) **A weekly async quiz in the chat tool.** About **$1 per participant per month**, 10 free-response questions a week, results posts that include "the funniest answers", and leaderboards [S8, S9] (H; vendor pricing).
   - (b) **A live 45–60-minute team event.** A printable kit costs **$29** plus printing [S12]. A hosted virtual escape room starts at **$850** [S11]. In-person escape rooms cost **$40.95–$61.95 per person** [S13] (all H as listed).
   - Remote and hybrid work is structural: 54% of remote-capable US employees are hybrid and 25% fully remote (Aug 2026) [S6] (H).
5. **Branding is a paid gate elsewhere, and @puzzle can include it free.** Kahoot! 360's feature matrix ticks "Add your logo" on every paid Pro plan from Pro Start ($12/month billed annually). Custom theme colours start at Pro Plus ($35/month billed annually), and full "immersive" branding (logo, backgrounds, colours, 120 fonts) starts at Pro Max ($55/month billed annually, list $79) [S10] (corrected in verification: the report first said logo and colours first appear on Pro Max). PuzzleMe charges $99/month for commercial use and lead generation [S37]. Teacher's Corner charges to remove ads and raise its line limit [S27] (all H). A "brand kit" block (name, logo, palette, font) belongs in every template.
6. **Gifts are bought for the reveal and the keepsake.** Prices for comparison:
   - personalised crossword prints: **£22.50–£45** [S30];
   - custom photo jigsaws: **$15.45–$64.39** on sale [S31];
   - hand-cut wooden proposal puzzles: **$125–$1,125**, with the most popular sizes at $160–$375. Most proposers want to solve them in "about 1 hour" [S32] (H as listed; corrected in verification from $125–$525).
   Digital photo-jigsaw makers are free and share by link [S35] (H). The template must deliver a **surprise-safe** preview, a reveal moment and a downloadable keepsake. Vistaprint warns that its box shows the finished picture, which spoils proposals and announcements [S33] (H).
7. **Event crosswords are a mass behaviour.** Crossword Labs' title-slug counters reached `wedding-11335`, `christmas-24751`, `vocabulary-22593` and `happy-birthday-7650` (measured; roughly half of sampled numbers still resolve) [S26] (M). That points to thousands of user-made wedding crosswords on one free site.
8. **Long gift links make dense QR codes.** A realistic 12-clue wedding crossword packed into a hash gives an 810-character URL and a **version 20–23 QR code (97–109 modules)**. A short seed route needs only version 5 (measured [S48]). For table cards and printed programmes, use a copy's short link (paid plan) or a short seed. Keep long gift links for messaging apps.
9. **Marketing is a weak fit for public artifacts.** Signed-in outsiders can read saved data but not change it, and signed-out visitors see none of it [S1] (H). Lead capture from the public is therefore impossible. Advergames also carry child-targeting baggage: a 2006 report found 73% of 96 food companies had child-targeted advergames on their sites [S39] (M). Serve brands through **internal training and brand-quiz copies inside Team/Enterprise organisations**, plus a brand kit. Don't build a lead-gen template.
10. **Constructors already have cheap tools.** Crosshare is free and reports 400,000+ solves last month [S40]. Qxw is free under the GPL [S43], and CrossFire costs $50 with lifetime updates [S41] (H). What @puzzle can add is **verification** (a uniqueness solver and grid-fill checks), **instant share links**, and **Claude doing the tedious parts** (theme lists, first-draft clues). Respect word-list licences: Spread the Word(list) is CC BY-NC-SA 4.0 [S44] (H).
11. **Paid pains @puzzle can remove for free:**
    - ad-supported makers that break under ad blockers, plus print-layout trouble [S27];
    - no way to collect students' work, so they "take a screenshot and email it" [S25];
    - hidden and private puzzles behind membership [S24];
    - branding paywalls [S10];
    - opaque data practices (vendors advertise FERPA/COPPA compliance as a feature [S29]).
    Collect-nothing templates with completion codes answer most of these (kids atlas §6–7 [S4]).
12. **Ranked concepts** (§11):
    1. Word-List Puzzle Studio;
    2. Escape Kit (locks fed by any generator);
    3. Personal Crossword Gift;
    4. Team Quiz Week;
    5. Onboarding Mini-Hunt;
    6. Party and Wedding Game Pack;
    7. Constructor Bench;
    8. Projector Quiz Show;
    9. Treasure-Hunt Clue Cards;
    10. Photo Reveal Puzzle;
    11. Countdown Calendar;
    12. Brand Quiz Kit.
13. **One customization contract for all templates.** Expose a single `content.json` (or top-of-file block) with `meta`, `brand`, `content`, `difficulty`, `rules`, `reveal`, `share` and `privacy`. Validate it in the page with the tested `checkWordPack` and `sanitizeGift` helpers (§10).

---

## Findings

### 1. Method

- **Vendor pages** were read in full with `curl` through the session proxy and grepped for prices, limits and feature gates. Search snippets were used only to find pages, except where marked `[snippet]`.
- **Survey data** comes from the publishers themselves: RAND, Gallup, AdoptAClassroom and Education Next.
- **Platform rules** come from the live Claude Help Center article on sharing [S1] and from our compiled platform references [S2, S3].
- **Two measurements of our own:**
  - Crossword Labs title-slug counters, used as a demand proxy [S26];
  - gift-link and QR sizes for hash-encoded puzzles, from the companion code [S48].
- **Unreachable hosts.** theescapegame.com, etsy.com, wordwall.net, blooket.com and theknot.com returned HTTP 403 to `curl`. WebFetch could not resolve theescapegame.com or slack.com (curl reached slack.com). The GitHub API is not enabled for this session. Those vendors are cited only where another page covered them, or not at all.

### 2. Platform realities that decide every use case

#### 2.1 Who can create, share and play (plan × audience)

| Step | Free | Pro / Max / Ultra | Team / Enterprise |
|---|---|---|---|
| "Make your own" copy of a public template | ✓ ("Anyone with a Claude account, on any plan") [S3, S54] | ✓ | ✓, if allowed to create artifacts [S3, S54] |
| Share the copy with "Anyone with the link" | **✗** (new artifacts) [S1] | ✓ [S1] | ✓ only if External sharing is on (off by default unless the Team was upgraded from a personal plan) [S1] |
| Invite named people by email (beta) | ✗ | ✓; up to 50 outside people per artifact [S1, S5] | ✓ within org policy (on by default on Team, off on Enterprise) [S1] |
| Share with the whole organisation / "Your org" Explore | n/a | n/a | ✓ [S1, S3] |
| Recipient needs an account? | Most link-shared artifacts open signed out [S1] | same | Org shares need org sign-in [S1] |
| What a link recipient from outside gets | Page runs; Claude and connector parts don't; no comments; saved data readable only when signed in, never writable [S1] | same | same |

Three consequences (H for the rules, M for the inference):

- **Gifts and classroom sets from Free users** must travel inside @puzzle's public original, as a hash link built in the page (§2.3). They can't travel as a copy.
- **Live office features** (leaderboards in `db`, `room` play) belong to **Team/Enterprise organisation copies**. Org members are Contributors who can write, and outsiders can't [S2, S5]. On personal plans, invitees cap at 50, and whether `room` admits them is unverified [S5].
- **A copy of a public artifact starts with no saved data** [S3]. Templates must boot with sample content from their own files, never from `db`.

#### 2.2 Three creation routes every template should support

| Route | Who | How | Output | Notes |
|---|---|---|---|---|
| **R1: In-page builder** | Anyone, signed out included | Type or paste entries on @puzzle's public page. The page validates them, generates the puzzle and writes `#g1-…` into the hash | A link to the original carrying the content; print via screenshot | Zero capabilities. The content is public to anyone holding the link (§2.3) |
| **R2: Make your own + Claude** | Any account. Sharing needs Pro+ | The user tells Claude "use my 12 spelling words, our school colours, easy mode", and Claude edits `content.json` | A private copy, shareable by short link on paid plans | The richest customization: photos, logo files, long lists, AI-drafted clues |
| **R3: Organisation copy** | Team/Enterprise members | R2 inside the organisation, shared to "Anyone at [org]" or Your org Explore | `db` leaderboards, `room` live play, `user` ids | Explore's launch examples were workplace social artifacts ("A card your whole team can sign", "Kudos Garden") [S3] (H). Klaviyo reports "more than 7,000 artifacts this year" [S3] (vendor claim, M) |

#### 2.3 The gift link: content in a `#name` hash (tested)

**Rule.** The platform passes only a plain `#name` made of ASCII letters, digits and hyphens. The address bar on the artifact's own page, and Share's Copy link, follow the page's hash. "Keep … keys, tokens or private values out of the hash: it shows in history and copied links" [S2] (H).

**Design.** The companion `encodeGift` does the following:

1. Serialise the payload as JSON.
2. Compress it with `CompressionStream('deflate-raw')`. This is Baseline "widely available" since May 2023 [S46] (H). Without it, the codec falls back to uncompressed `g0`.
3. Encode it as **lowercase Crockford base32**, giving letters and digits only.
4. Append a 4-character checksum: `g1-<data>-<chk>`.

`decodeGift` rejects bad characters, wrong checksums, truncation and corrupt streams. `sanitizeGift` clips every string, strips control, zero-width and bidi-override characters, and replaces web addresses (http/https, www. and bare domains on common top-level domains; the last two were added in verification). All three were measured in Node 22 [S48].

**Measured sizes** [S48]. The URL assumes a placeholder base of 70 characters, because the real artifact URL format was not checked.

| Payload | JSON | Hash route | Full URL | QR version (L / M) | Modules (L / M) |
|---|---|---|---|---|---|
| 6-entry birthday crossword, short clues | 223 chars | 295 | 367 | 12 / 15 | 65 / 77 |
| 12-entry wedding crossword, realistic clues | 691 bytes | 738 | 810 | **20 / 23** | 97 / 109 |
| Seed only (`#class-k7m2p`) | — | 11 | 83 | 5 / 5 | 37 / 37 |

(Seed row corrected in verification: at level L an 83-character URL also needs version 5, because version 4 holds only 78 bytes.)

**Independent check (verification, 2026-12-10).** A different 12-entry wedding payload (734 bytes of JSON) gave a 791-character route and an 862-character URL, which needs QR version 21 (L) or 24 (M) by the ISO/IEC 18004 byte-mode capacity table. So the route is about 1.07 × the JSON size, and every ~50–70 extra characters costs about one QR version at this size. The author's 691 → 738 figure fits that ratio (H for the arithmetic).

Computed: a version-23 code printed 3 cm wide, with its 4-module quiet zone on each side, gives modules of about 0.26 mm. Test real phones before printing at that size (editorial).

**Possible saving (added in verification; computed, not tested on the platform).** Lowercase letters force QR byte mode (8 bits per character). If the hash used uppercase base32 (letters, digits and `-` are all in the QR alphanumeric set) and the QR library encoded it as a separate alphanumeric segment (5.5 bits per character), the 810-character URL would need about version 16 (L) or 19 (M) instead of 20/23. This only works if the platform keeps uppercase in `#name` routes and the page lowercases the route before decoding. Probe it before relying on it.

**Rules for gift links** (editorial, from [S2], [S5]):

- Say in the builder: "Anyone with this link can read it. Don't include addresses, phone numbers or anything private."
- **Answers travel in the link.** Call this "spoiler protection", never "secure". The page can XOR-obfuscate answers so a casual glance at the URL reveals nothing, but it is not secret.
- **Visitor-made content shows on @puzzle's page.** Label it "Made by a visitor, not by @puzzle". Render it with `textContent` only. Run the LDNOOBW blocklist (CC BY 4.0 [S5]) over titles, messages and clues. Allow no links. Cap entries at 30 and strings at 140 characters (as coded).
- Open questions: whether long hashes survive on the Explore page and in the mobile apps ("beside a chat, in a project or in an app the bar may not" follow the hash [S2]), and whether Anthropic accepts visitor content routed this way on a featured artifact.

### 3. Workplace

#### 3.1 Demand evidence

- **Remote and hybrid work is stable.** As of August 2026, 54% of remote-capable US employees work hybrid, 25% exclusively remote and 21% on-site. Preferences (Nov 2025) are 61% hybrid, 33% remote and 6% on-site [S6] (H).
- **Microsoft built and then retired games inside Teams.** "Games for Work" (Nov 2022) put Solitaire, Minesweeper, Wordament and IceBreakers into Teams meetings for "2 to 250 players", for Enterprise and Education customers only. Microsoft justified it with a Work Trend Index finding that "over 40 percent of leaders consider building relationships to be the greatest challenge in hybrid or remote environments". A note dated May 24, 2024 says the pilot app "is no longer available", with no reason given [S7] (H for the facts; why it ended is unknown).
- **Weekly chat quizzes sell per participant.** Water Cooler Trivia runs "One trivia contest per week, with 10 free-response questions", posts results in Slack "not just the winner, but the funniest answers too", and tracks leaderboards and "category champs". It claims "More than 50% of participants have gotten to know a coworker" [S8] (vendor claim, M). Prices are in §3.2 [S9] (H).
- **Social pairing in chat tools is a big category.** Donut says "20,000+ companies" use it in Slack and Teams [S16] (vendor claim, L–M).
- **Big companies run puzzle hunts in-house.** The Microsoft Puzzlehunt is "a quasi-annual Microsoft tradition started in 1999". It lasts about 31 hours, with teams of no more than 12 that include at least 4 current employees. Microsoft also runs an Intern Puzzleday and other puzzle events [S14] (M: Wikipedia, tagged for more citations).
- **Escape rooms are a mainstream team format.** Wikipedia cites an estimate of over 50,000 escape rooms worldwide as of November 2019, and notes they are marketed "as corporate team-building activities" [S15] (M).

#### 3.2 Formats and price points

| Format | Example price (list, 2026-12-10) | Unit | Group size | Duration | Source |
|---|---|---|---|---|---|
| Weekly async quiz in Slack/Teams | $10/mo (≤10 people), $25 (11–25), $50 (26–50), $100 (51–100), $250 (101–250); annual 25% off; schools and non-profits 50% off | per participant tier | ≤250, then enterprise | 10 questions a week | [S9] (H) |
| Live quiz platform for meetings and training | $12–$79/mo billed annually per presenter (list $12–$99); participant caps 50 / 200 / 1,000 / 2,000 / 5,000; logo on every Pro plan, custom theme colours from Pro Plus, "immersive" branding with custom fonts from Pro Max (corrected in verification) | per presenter licence | 50–5,000 | live or self-paced | [S10] (H) |
| Hosted virtual escape room | "starting at $850"; custom rooms "using your organization's content and branding" | per event | any | 60 min (example game) | [S11] (H) |
| Printable escape kit | "$29 + printing"; printing about $8 per team of 4 | per kit, unlimited copies | "1 copy of the game for every 4 players"; a 200-person conference used 50 printouts | about 45–60 min | [S12] (vendor claim, H for price) |
| In-person escape room | $61.95 (2 players), $50.95 (3–4), $40.95 (5+) per person, fees included | per person | 2+ | ~1 h | [S13] (H) |
| Virtual escape rooms in aggregators | $15–$69 per person, or $399 for up to 15 people | mixed | — | — | [snippet] [S53] (L) |

**Takeaways** (editorial):

- A company already pays **$100–$250 a month** for a weekly quiz for 51–250 people, or **$850+** for one hosted hour.
- @puzzle's free template competes on three things: zero procurement, a company-specific question bank, and Claude doing the setup.
- It can't compete with a live host's energy. So the template must make the **organiser** look good: a ready-made host script, a results post and a "funniest answers" reveal.

#### 3.3 What workplaces customize

| Surface | Examples | Evidence |
|---|---|---|
| Content about the company | Product facts, history, values, team trivia, onboarding facts ("which office opened first?") | Custom rooms built from "your organization's content" [S11]; DEI quizzes sold as a product line [S9] |
| Branding | Logo, colours, team names | A paid gate in [S10]; offered in [S11] |
| Cadence and length | Weekly, 10 questions; one 60-minute event | [S8], [S11] |
| Answer format | Free response with lenient matching, plus "funniest answers" | [S8] |
| Teams and scoring | Departments, average-score team competitions (Kahoot "team competitions across up to 50 teams" on Pro Max) | [S10] |
| Information split | "Players will get different versions of the game, ensuring they must all work together" | [S11] |
| Learning objectives | Custom escape rooms that "apply their learning objectives" | [S11] |

#### 3.4 Must-haves and pain points

- **Lives where work happens.** Every vendor ships Slack and Teams apps or runs inside meetings [S7, S8, S16]. An artifact can only be a **link** in those tools. Whether claude.ai artifact links unfurl with the template thumbnail in Slack or Teams is untested. A page published from files *can* set "its gallery and link-preview image" [S2] (H for the platform side).
- **Low organiser effort.** "Low-maintenance" is the pitch [S8]. The organiser's job should be: paste questions, or ask Claude for 10 about our product, then press Start.
- **Respectful data practices.** The weekly-quiz vendor documents keeping names, emails and answers, and deleting them within 7 days of a request [S8] (H). In an org copy, store `user` ids and never names (the platform's own rule [S2]). Delete raw answers after each round's reveal.
- **Psychological safety** (editorial): leaderboards opt-in, "category champs" rather than a single loser, no public wrong answers without consent.
- **Mid-event changes break live rooms.** "A new version reloads every view and empties the room", so new questions go in through `db` writes [S5] (H).

#### 3.5 Sharing patterns

| Pattern | Platform route |
|---|---|
| Post a link in a channel weekly | R3 org copy; this week's set stored in `db` by the owner's Claude, no republish [S5] |
| Screen-share in a meeting (host mode) | T0 host view of the public template or a copy; answers by voice; works for everyone [S5] |
| Phones as answer pads | Org copy with `room` + `db`; outsiders by link cannot join `room` [S5] |
| Printed kit for an offsite | `downloads` of PDF or PNG in the owner's copy; pdf sits on the platform's switchable extension list [S2] |

### 4. Education

#### 4.1 Demand evidence

- **Teachers mix and modify materials constantly.** RAND's survey covers K–12 English language arts, maths and science teachers (scope added in verification). Between 2019 and 2024, 40–50% of them used a new instructional material each year. Teachers regularly used on average "two curriculum materials and five supplemental materials". "Nearly one-half of teachers reported using a curriculum material that they created themselves", and "nearly all teachers reported modifying" their materials [S17] (H).
- **Search and marketplaces are where they look.** In American Teacher Panel data (2018), more than 90% of teachers used Google, and more than 70% used Teachers Pay Teachers and Pinterest, to find lessons [S18] (H for the statement; older data).
- **Teachers pay out of pocket.** The average was **$895** in 2024–25 (from $600 in 2015). The median school supply budget is $200, and 97% say it is not enough (n = 3,700) [S19] (H as survey results).
- **AI is already part of worksheet-making.** In 2024–25, 60% of teachers used an AI tool for work. Among the tasks, 37% used AI at least monthly to prepare to teach, **33% to make worksheets or activities** and 28% to modify materials. Weekly users estimate they save 5.9 hours a week (n = 2,232, RAND panel, ±2.5 points) [S20] (H).
- **The supply of paid puzzle worksheets is huge.** A Teachers Pay Teachers search for "crossword puzzle" returns "100,000+ results". The first page's items were priced **$1.25–$7.99** (snapshot) [S28] (M).
- **Free makers are heavily used.**
  - Crossword Labs has "over 1 million puzzles made" since 2011 [S24, S25] (vendor claim, M).
  - Its slug counters for classroom titles reached `vocabulary-22593` (measured) [S26] (M).
  - Discovery Education's Puzzlemaker offers ten free generators for "teachers, students and parents": word search, criss-cross, double puzzles, fallen phrases, math squares, mazes, letter tiles, cryptograms, number blocks and hidden message [S23] (H).
- **Escape formats have a school market.** Breakout EDU sells "1,000+ games and activities", standards-aligned, with "Build custom games" and "Daily bell ringers". Prices start at **$99/year** for one classroom (one educator, from 60 students) and at **$1,499/year** for a school [S29] (H; "starting at" added in verification).

#### 4.2 Tools teachers use today and their pain points

| Tool | What teachers like | Pain points documented on the vendor's own pages | Source |
|---|---|---|---|
| Crossword Labs | Free; "No ads, no watermarks, and no registration required"; shareable URL; embed; PDF/Word/PNG/SVG export; passcode-protected answer key; focus mode for students | No grading: students should "Take a screenshot and email it", print to PDF, or photograph a printout. Hidden and private puzzles are members-only (membership $9.95) | [S24, S25] (H) |
| Teacher's Corner makers | Free printable and now "PLAYABLE and SHAREABLE" puzzles; republishing allowed with a citation | Tiers by line count: ad-blocker users get 10 lines; ad-viewers 30; premium 50 lines ad-free. Long FAQ on printing ("the LEFT side gets cut off") and ad blockers breaking the site | [S27] (H) |
| Discovery Education Puzzlemaker | Ten generators, "using your own word lists", print | Print-first; no interactive play shown on the page (M: page read, not used) | [S23] (H/M) |
| Teachers Pay Teachers | Ready-made, curriculum-themed | Pay per item ($1.25–$7.99 sampled); not editable to one class's list unless the seller offers it | [S28] (M) |
| Live quiz platforms | Participants join with a PIN and need no account | Per-presenter licences; feature gates (e.g., typed answers not on the cheapest plan) | [S10] (H) |
| Breakout EDU | Standards alignment, LMS integration, "FERPA & COPPA Compliant", no prep | From $99/year (classroom) and from $1,499/year (school) | [S29] (H) |
| Crossword Compiler (Windows) | Vocabulary crosswords and word searches "from your own words"; a teacher testimonial says "at least a couple of times a week" | Windows-only desktop software | [S42] (H) |

#### 4.3 Classroom constraints (in addition to kids atlas §6–7 [S4])

1. **No student logins.** Claude accounts are 18+ (kids atlas [S4]). Link-shared artifacts open signed out [S1], so students *can* play a public template, but nothing they do can be stored server-side for them [S1, S2].
2. **School networks may block claude.ai for students.**
   - LAUSD's filter blocks "categories of online content on student devices, including AI", and officials note sites "can be miscategorized or contain embedded content" [S21] (H). The district also blocks AI features embedded in Google Workspace for students [S21] (added in verification).
   - GoGuardian's "Artificial Intelligence Tools" category is a single toggle [S22] (H).
   - Whether claude.ai artifact pages fall into these categories is untested. Assume they often do.
   - **Design for the teacher's machine first:** projector view, printables and verbal completion codes.
3. **Grading without accounts.** The incumbent answer is screenshots [S25]. Ours is the completion-code pattern: a short checksum of seed, set and score band that the teacher's `#teacher` view recomputes (kids atlas §6.2 [S4]).
4. **Answer keys.** Teachers expect protected keys (Crossword Labs uses a passcode [S24]). Every viewer of an artifact receives identical HTML [S2], so offer "spoiler protection" (hashed answers), a printable key for the teacher's copy and an honest label.
5. **Printing is mandatory.** Every incumbent leads with print [S23, S24, S27]. `window.print` is blocked, and printing goes through `downloads` in the owner's copy. pdf is on the second extension list that "the platform may switch off". png and json are always allowed [S2] (H). Always offer a PNG fallback.
6. **Budget sensitivity.** With $895 out of pocket and a $200 median budget [S19], free with no ads is a real advantage. Vendors also discount 50% for schools [S9].
7. **Privacy is a buying criterion.** Vendors put "FERPA & COPPA Compliant" in their headline [S29]. A collect-nothing template should say so in one line (kids atlas §7 [S4]).

#### 4.4 What teachers customize

| Surface | Examples | Notes |
|---|---|---|
| Word or term list | Weekly spelling list, unit vocabulary with definitions | Paste TSV or "word - clue". Validate with `checkWordPack` (§10) |
| Puzzle types from one list | Crossword, word search, scramble, match-up, fill-the-blank | As Puzzlemaker shows, one list feeding many outputs is the expectation [S23] |
| Difficulty | Grid size, word directions (incl. backwards and diagonal), word bank shown or hidden, first letters given | Teacher's Corner gates the number of lines [S27] |
| Locale | en-GB vs en-US spellings | Data, not code (kids atlas §6.1 [S4]) |
| Title and class branding | Class name, school colours | Keep student names out |
| Output | Projector, printable student sheet + answer key, link | §4.3 |
| Timing | Bell-ringer length (5–10 min) | "Daily bell ringers" are a product line [S29] |
| Standards tag | A code such as "CCSS 2.OA.B.2", never the standard's text | Kids atlas implication 8 [S4] |

### 5. Personal gifts: crosswords, jigsaws, proposals, birthdays

#### 5.1 Demand and prices

| Product | Price seen | What is personalised | Source |
|---|---|---|---|
| Personalised family crossword print | £22.50; £24 traditional; £25 modern names; **£45** with clues | Family names and facts as answers | [S30] (H) |
| Teacher thank-you crossword print | £27.50 | Class or teacher facts | [S30] (H) |
| Personalised word-search cushion | £35.96 (was £39.95) | Names in a word search | [S30] (H) |
| Custom photo jigsaw | $15.45–$64.39 on sale (from $20.60–$85.85); 1,014-piece 11-photo collage $64.39; collages up to 42 photos | Photos, names, text | [S31] (H) |
| Photo puzzle (print shop) | 48 / 500 / 1,000 pieces | Photo | [S33] (H) |
| Hand-cut wooden proposal puzzle | **$125–$1,125** by piece count (50–500 offered) and image size (8"×10" up to 20"×30"). The starred "most popular" options are 75–150 pieces at $160–$375, and the maker's average solve times for those piece counts run from 30–45 minutes (75 pieces) to 75–120 minutes (150 pieces) (corrected in verification: the report first gave $125–$525, which is the small-image column only up to 300 pieces) | Photo, plus "dates and words", custom-shaped pieces | [S32] (H) |
| Free online photo jigsaw | $0, ad-supported; "turns any photo into a playable jigsaw in under a minute … no signup, sharable with a link"; 9–50 pieces | Photo | [S35] (H) |
| Printable party escape kit | $29 + printing; "Over 82,496 kits sold"; kids' birthday and 16th-birthday uses | Editable kit option | [S12] (vendor claims, M) |

**Behavioural evidence.**

- Etsy's own 2019 Valentine's report says "personalized" was "one of the most effective [terms] at converting search into sales" from January 1 to mid-February 2018. It also lists "interactive scratch-off messages and puzzle pieces" as a trend [S34] (H as stated; dated).
- A widely repeated claim that about a third of Etsy sales involve personalised items could not be traced to Etsy [S52] [snippet] (L).
- The wooden-puzzle maker says most proposers "wanted to be able to solve their puzzle in about 1 hour, and in some cases even faster" [S32] (H). That is a concrete **solve-time target** for gift puzzles.
- The print shop warns that pieces ship "in a box that reveals the complete design". Buyers planning to "propose, ask friends to be part of your wedding party or announce a pregnancy" should have the puzzle delivered to themselves first [S33] (H). **Reveal puzzles are a named use case, and spoilers are the named failure.**

#### 5.2 What gift-makers customize

| Surface | Detail |
|---|---|
| Entries | Names, places, dates, inside jokes as answers, with personal clues ("Where we met") |
| Reveal | A final message, a hidden word in shaded squares, a photo unveiled, a question ("Will you…?") |
| Look | Occasion theme (birthday, anniversary, Valentine's, wedding, new baby), palette, fonts |
| Difficulty | Target solve time (5, 15 or 60 minutes); hint ladder for non-puzzlers |
| Keepsake | A PNG of the solved grid with names and date (`downloads` png is always allowed [S2]) |
| Photo | Optional; see §5.4 for limits |

#### 5.3 Must-haves (editorial, from the evidence above)

1. **Surprise-safe previews.** Ship a neutral `thumb.png`, because pages without one get an automatic screenshot [S2]. Never put the reveal in the title or `claude:search` text, and keep the reveal hidden until the solve. The link preview must not spoil the gift.
2. **The reveal moment is the product.** Use an animated unveil, honour `prefers-reduced-motion`, and play sound only after a tap.
3. **Non-puzzlers must finish.** Offer a three-step hint ladder (letter → word → reveal), a check button and no fail state. Calibrate to the "about 1 hour" ceiling [S32], with 10–15 minutes as the default (editorial).
4. **Recipients need no account.** Link-shared artifacts open signed out [S1]. A gift link (R1) works the same way.
5. **The keepsake travels.** Offer a solved-grid PNG and, in the giver's copy, a print-ready PDF.

#### 5.4 Sharing mechanics and the photo problem

| Need | Free giver | Paid giver (Pro+) |
|---|---|---|
| Text-only puzzle (crossword, word search, cryptogram message) | **R1 gift link** to the public original (§2.3) | R2 copy + short link, or R1 |
| Photo puzzle (jigsaw, slide, reveal) | Not shareable. A photo can't fit in a link, and Free can't share copies [S1]. Local-only play (the recipient picks a file) is not a gift | R2 copy with the photo as one of the artifact's own files, or an `assets` upload. Outsiders "may be refused an asset" (probe) [S2]. An uploaded file "still being checked or [that] didn't pass the check" blocks "Anyone with the link" [S1] |
| Printed card with QR code | QR of a long gift link is dense (v20–23) [S48]; print it at least 4–5 cm (editorial) | QR of the copy's short link |

QR generation in the page: `qrcode-generator` 2.0.4 is MIT and served by cdnjs. Its notice says "The word 'QR Code' is registered trademark of DENSO WAVE INCORPORATED" [S47] (H). Keep that notice in the credits panel. Prefer inlining (vendoring) it over a cdnjs `<script>` tag in templates meant to be shared by link: the Help Center says "artifacts that connect to other websites" can't use "Anyone with the link", and whether a CDN script counts is untested [S1, S3] (added in verification).

### 6. Events: weddings, showers, parties

- **Weddings and showers.** Puzzle vendors publish wedding crossword guides that call the format "an icebreaker, conversation starter … a keepsake", with clues about "significant moments and shared interests" [S36] (H). Crossword Labs' public wedding category is deep, and its slug counters run to `wedding-11335`, `baby-shower-637` and `bridal-shower-315` [S26] (measured, M). One limit on this proxy: the category listing stops at page 100, and only about half the slugs sampled in the 9,000s still resolve.
- **Parties and youth groups.** Printable escape kits are used for "daughters 16th 1920 themed birthday", a church youth group of 12–16-year-olds in "3 groups of 4-5 kids", and a 5th–9th grade summer camp. Buyers praise the **editable** version for "personalising the adventure" [S12] (customer quotes on the vendor site, M).
- **Formats that fit artifacts** (editorial):
  - couple or host trivia on a TV (T0 host mode, social atlas G1 [S5]);
  - a printable crossword or word search insert for programmes;
  - table cards with a QR code to a short link;
  - a team escape kit for parties (Escape Kit concept).
- **Privacy.** Guest-name word searches put many people's names in a public link (§2.3 warning). Default to first names only and show a notice (editorial).

### 7. Marketing and brand puzzles

- **Definition and history.** An advergame is "a game specifically designed around [the] product or service being advertised" (IAB, as quoted). The first known release was Tapper (1984), and "advergames" was coined in 1999 [S39] (M).
- **Child-targeting risk.** "A Kaiser Family Foundation report in 2006 found that 73% of 96 food product companies had established dedicated sections of their websites with advergames that were targeted at children", and parents and advocates have raised concerns [S39] (M: Wikipedia citing the report).
- **Incumbent pricing.**
  - PuzzleMe's free tier is "Personal Use Only".
  - Commercial use, "Lead Generation" and staff users start at $99/month ($90 billed annually).
  - Analytics, streaks and custom fonts are $249/month; enterprise starts at $500/month [S37] (H).
  - Its marketing pitch is "Increase conversions with playable ads. Generate high-quality leads" [S38] (vendor, H for the claim).
- **Why it doesn't fit public artifacts** (H for rules, M for inference):
  - Public visitors can't write saved data, and signed-out visitors can't read it [S1], so there is no lead capture or score collection.
  - Analytics stop at the view, reuse and heart counts the platform shows owners [S3].
  - A brand's own copy may use its own marks, but @puzzle templates must not ship brand names.
- **What does fit:**
  - **internal** brand and product-knowledge quizzes in Team/Enterprise copies, using spaced retrieval (kids atlas §4 learning science applies to adults too [S4]);
  - partner and customer-event puzzles shared by link with a call-to-action button;
  - a brand kit in every template.
- **Don't:** prize promotions. Prize and sweepstakes law was not researched here (Open question 8).

### 8. Puzzle constructors

| Tool | Price / licence | Strength | Gap @puzzle can fill | Source |
|---|---|---|---|---|
| Crosshare | Free, ad-free, open-source; donation-funded | "over 400,000 solves" last month (+23% YoY); `.puz`/`.ipuz` upload; share links; daily minis | Donations down ~10% vs 2025 (sustainability) | [S40] (vendor claim, M) |
| CrossFire | $50 with "a lifetime of free updates"; Windows, Mac, Linux | Interactive fill; explains "where and why unfillable grids fail" | Desktop install; no instant web share | [S41] (H) |
| Crossword Compiler 11 | Paid (price not on the pages fetched); Windows | Professional fill; AI clue and theme generators; teacher vocabulary mode | Windows-only | [S42] (H) |
| Qxw | Free (GPL); Linux and Windows | Answer treatments (ciphers), exports HTML/SVG/PNG, Compiler XML | GPL code can't be inlined into permissive templates (legal ref [S50]) | [S43] (H) |
| Spread the Word(list) | CC BY-NC-SA 4.0; 302,841 answers | Scored list; free products with attribution and selling constructed puzzles both allowed | Share-alike and non-commercial: don't ship it inside remixable artifacts [S50] | [S44] (H) |
| puzz.link (pzprjs) / Penpa+ | MIT / MIT | Logic-puzzle authoring and URL sharing; 245 genres on puzz.link [S49] | An import path: our templates can read their URL formats (format study needed) | [S45] (H) |

**What constructors want** (editorial synthesis):

- fast **validity and uniqueness checks**, which CrossFire sells as a headline feature [S41];
- licensed word lists;
- easy publishing with a solver-friendly page;
- **testsolving** (hunts rely on it; social atlas [S5]).

**Our angle:** a "Constructor Bench" template whose page runs the solvers from `research/algorithms/*`. It reports uniqueness and difficulty, and publishes via R1 links or R2 copies. Claude helps with themes and first-draft clues that the constructor edits. Professional economics exist, which suggests a serious hobbyist segment: NYT pays $500–$750 per daily crossword [S51] (M).

### 9. What customers pay for elsewhere, and what @puzzle can give free

| Paid feature elsewhere | Price signal | @puzzle equivalent | Can we match it? |
|---|---|---|---|
| No ads, reliable printing, bigger lists | Teacher's Corner premium tier [S27] | Ad-free by construction; PNG/PDF via `downloads` in copies | Yes; pdf may be disabled [S2] |
| Hidden or private puzzles, protected answer key | Crossword Labs membership $9.95 [S25] | Private copies; "spoiler protection" hashing | Partly: HTML is readable by every viewer [S2] |
| Custom branding | Kahoot logo from Pro Start $12/mo; full branding with custom fonts on Pro Max $55/mo (both billed annually) [S10] (corrected in verification) | `brand` block in `content.json` | Yes |
| Commercial use, lead generation | PuzzleMe $99/mo [S37] | — | **No** (public visitors can't write data [S1]) |
| Participant scale | Kahoot 50 → 5,000; quiz tiers to 250 [S9, S10] | T0/T1 unlimited (no server); T2 `room` ~256 peers per room [S5] | Mostly |
| Vendor-made custom content | Custom escape rooms, from $850 standard [S11] | Claude in the copy drafts content; validators check it | Yes, with a quality risk |
| Standards alignment, LMS, privacy compliance | Breakout EDU $99–$1,499/yr [S29] | Standard *codes* as tags; collect-nothing privacy (kids atlas [S4]) | Partly (no LMS) |
| Physical keepsake | £22.50–£45 prints, $15–$1,125 jigsaws [S30–S32] (range corrected in verification) | PNG/PDF keepsake | No physical product |
| Editable kits | LPS editable escape kit [S12] | Every template is editable by asking Claude | Yes, our core advantage |

### 10. The customization contract

Every template exposes **one** content block, either a `content.json` file in multi-file artifacts or a commented `<script type="application/json" id="content">` in single-file pages. The remixer's Claude edits it, and the page validates it on load. Field names are editorial and stable across templates, so a skill can teach them once:

```json
{
  "schema": "puzzle-template/1",
  "meta":   { "title": "Spelling Week 12", "byline": "Ms Rivera's class", "audience": "classroom",
              "locale": "en-US", "ageBand": "6-8" },
  "brand":  { "accent": "#2f6fde", "logo": "logo.svg", "font": "Atkinson Hyperlegible", "tone": "friendly" },
  "content":{ "entries": [ { "answer": "OCEAN", "clue": "A very large body of salt water" } ],
              "questions": [], "facts": [] },
  "difficulty": { "preset": "easy", "grid": 11, "directions": ["E", "S"], "wordBank": true, "hints": 3 },
  "rules":  { "timer": "off", "attempts": null, "teams": false },
  "reveal": { "message": "Great work, Room 12!", "hiddenWord": null, "image": null },
  "share":  { "giftLink": true, "print": true, "projector": true, "completionCode": true },
  "privacy":{ "stores": "nothing", "notice": "This puzzle saves progress only on this device." }
}
```

Validation the page must run (the first three are implemented and tested in the companion file [S48]):

1. **`checkWordPack(text, opts)`** parses "ANSWER⇥clue", "ANSWER - clue", "ANSWER: clue" (also without the space, "SUN:a star") or "ANSWER clue". It normalises to A–Z (accents stripped) and reports:
   - errors: duplicates, too short or too long for the grid, missing clues, blocklisted entries, list too short or too long;
   - warnings: a clue that gives away its answer (as a whole word, a simple inflection such as "cats", or a run of words such as "ice cream" for ICECREAM), a short answer hidden inside a longer one, an answer that appears backwards in another (both are word-search ambiguities), very long clues.
   - (Corrected in verification: the first version matched the answer anywhere in the space-stripped clue, so it falsely warned on "ART" in "a starting point" and "TEN" in "written". It also read "SUN:a star" as the answer "SUNA" and missed backwards overlaps such as RAT/TAR. All three are fixed and covered by regression tests in the companion file.)
2. **`encodeGift` / `decodeGift`** handle the hash link of §2.3, with a checksum and a fallback when `CompressionStream` is unavailable.
3. **`sanitizeGift`** handles visitor-made content: caps, no control characters, URLs replaced. (Verification added stripping of zero-width and bidi-override characters, and replacement of bare domains such as `evil.com/x`. The URL filter is a heuristic and still misses unusual top-level domains.)
4. Per-generator checks (not in the companion file): the grid fits; a crossword fill exists; the answer is unique (from the algorithm reports); Flesch–Kincaid grade for kids (kids atlas §5 [S4]).

Remix prompts to put in the page's "Make it yours" panel and in `claude:search`:

- "Use my 12 spelling words."
- "Make it about our product launch, with our logo and colours."
- "Make it a 10-minute easy puzzle for my mum's 70th."
- "Split the clues so four phones are needed."

### 11. Prioritised template concepts

**Scoring (editorial):** Score = **D × L × E**, each scored 1–5, maximum 125.

- **D** (demand evidence) ranges from 5 (large counts plus an existing paid market) to 1 (anecdote only).
- **L** (loop completeness) asks whether the likely maker can create, share and have the audience play on the plans they probably hold, without a probe-dependent feature. 5 = works for Free and signed-out users via R1. 3 = needs a paid plan or an organisation. 1 = blocked.
- **E** (edge over incumbents) is how much paid or annoying pain we remove (§9), plus what Claude adds.
- Ties are broken by engine reuse across other concepts.

| # | Concept | Segments | D | L | E | Score | Core engine (other reports) |
|---|---|---|---|---|---|---|---|
| 1 | **Word-List Puzzle Studio** (crossword, word search, scramble, match-up from one list) | Teachers, parties, gifts, offices | 5 | 5 | 4 | 100 | word-puzzles generators; wordpack checker |
| 2 | **Escape Kit** (3–6 locks fed by any generator, story skin, final reveal, split-clue team mode) | Classrooms, offices, birthdays | 5 | 4 | 5 | 100 | kids atlas G6; social atlas A10/A11; answer-gated unlocks |
| 3 | **Personal Crossword Gift** (puzzle postcard with reveal and keepsake) | Gifts, weddings, anniversaries | 4 | 5 | 5 | 100 | Studio crossword + gift link + reveal shell |
| 4 | **Team Quiz Week** (weekly set, free-response matching, funniest-answer reveal, opt-in league) | Offices | 4 | 3 | 4 | 48 | social atlas G1/P11; org `db` |
| 5 | **Onboarding Mini-Hunt** (6–10 puzzles about the company, meta answer, hint ladder) | Offices, clubs | 3 | 4 | 4 | 48 | social atlas D1/D2 |
| 6 | **Party and Wedding Game Pack** (couple trivia host mode, programme crossword insert, table QR) | Events | 4 | 4 | 3 | 48 | Studio + projector quiz |
| 7 | **Constructor Bench** (build, verify uniqueness, publish link) | Hobby constructors | 3 | 4 | 4 | 48 | algorithms/* solvers |
| 8 | **Projector Quiz Show** (hands-up or teams; T0, no devices) | Classrooms, meetings | 4 | 4 | 3 | 48 | social atlas G1; kids atlas §6.3 |
| 9 | **Treasure-Hunt Clue Cards** (printable riddles pointing to hiding places; age bands) | Birthdays, families, camps | 3 | 5 | 3 | 45 | riddle templates + print |
| 10 | **Photo Reveal Puzzle** (jigsaw or slide that unveils a photo and message) | Proposals, announcements | 4 | 2 | 4 | 32 | spatial atlas jigsaw/slide |
| 11 | **Countdown Calendar** (one small puzzle per day; local-date unlock, honour-based) | Families, teams (December) | 2 | 4 | 3 | 24 | any generator + date seed |
| 12 | **Brand Quiz Kit** (internal product and brand knowledge with spaced review) | Organisations | 3 | 2 | 3 | 18 | Adaptive Quiz Climb (kids atlas G2) |

Customization surface per concept (what each **must** expose):

| # | Content | Look / brand | Difficulty | Rules | Reveal / outputs | Privacy default |
|---|---|---|---|---|---|---|
| 1 | Word list with clues; title; locale | Accent, font, logo (copies) | Grid size, directions, word bank, first letters | Timer off by default; check on or off | Projector, PNG/PDF sheets + key, gift or class link, completion code | Nothing stored |
| 2 | Story intro, 3–6 lock puzzles (from any generator or typed), final message | Theme skin (lab, museum, office, space) | Lock count, hint tokens | Timer optional; team split across 2–6 devices (T1) | Printable clue cards, open-the-box finale | Nothing stored |
| 3 | 5–15 personal answers + clues, message, hidden word | Occasion theme, palette | Target time (5 / 15 / 60 min), hint ladder | No fail state | Animated reveal, solved-grid PNG, gift link | Builder warns about personal data |
| 4 | 10 questions a week; answer variants; categories | Company brand kit | Question difficulty mix | Free-response with lenient matching; opt-in leaderboard | Results post with "funniest answers"; host script | `user` ids only; delete answers after reveal |
| 5 | Puzzles about the company, meta answer, hints | Brand kit | Puzzle count, unlock pacing | Answer-gated unlocks; guess throttle | Team progress (org copy), certificate PNG | No colleague personal data without consent |
| 6 | Couple facts, guest-friendly trivia, insert crossword | Wedding palette, monogram | Easy by default | Host mode | Printable insert, table-card QR (short link) | First names only |
| 7 | Grid and clues (crossword) or genre givens (logic) | Minimal | Reports difficulty; doesn't set it | Solver-verified uniqueness | Share link, ipuz/JSON export | — |
| 8 | Question bank | Brand or class theme | Question tiers | Teacher-paced reveal; no devices | Score tally on screen | Nothing stored |
| 9 | Hiding places (room names), number of clues, age band | Party theme | Riddle complexity | Order fixed or shuffled | Printable cards (PNG/PDF) | Nothing stored |
| 10 | Photo, message, piece count | Frame theme | Pieces 9–100 | No timer | Reveal message; keepsake PNG | Photo only in the copy; consent of people pictured |
| 11 | 24 small puzzles or a generator + theme | Seasonal theme | Ramp | Date unlock (honour-based) | Daily share card | Nothing stored |
| 12 | Product facts with sources; review intervals | Brand kit | Elo target ~0.8 | Spaced review | Org leaderboard optional | Org only |

---

## Implications for @puzzle

**Do**

1. **Build the Word-List Puzzle Studio first and reuse it.** Its shared parts: one `content.json`, the `checkWordPack` validator, crossword and word-search generators, projector view, print sheets plus answer key, completion codes, and the gift/class link. Concepts 3, 6, 9 and 11 are Studio variants with different shells.
2. **Ship R1 builders on every public template.** Free users can't share copies [S1]. The in-page builder → `#g1-…` link is the only zero-cost "make one for someone" path. Put "Make one for someone" next to "Make your own" in the page's own UI.
3. **Make teacher-device-first the default for classroom templates.** Projector view, print, verbal completion codes. Treat student-device links as optional, because AI-category filters may block them [S21, S22].
4. **Put a brand kit in every template** (accent, logo, font, tone) and say so in `claude:search` ("add your logo and colours"). Incumbents charge for this [S10, S37].
5. **Design gifts around reveal and keepsake.** Neutral thumbnail, no spoilers in titles or previews [S2, S33], a hint ladder, a 10–15-minute default solve and a PNG keepsake.
6. **Serve workplaces through organisation copies.** Write a one-page host script and a results-post format into Team Quiz Week. Store this week's set in `db` without republishing [S5]. Keep leaderboards opt-in.
7. **Label honestly:**
   - "Anyone with this link can read it";
   - "spoiler protection, not security";
   - "Made by a visitor, not by @puzzle" on decoded gift content;
   - "This puzzle collects nothing".
8. **Put remix prompts in the page** ("Use my 12 spelling words") and keep all editable content in one block, so the copier's Claude makes one-block edits [S3, S4].

**Don't**

1. Don't promise "online multiplayer" or "grading" in gallery copy. Public visitors can't write data [S1].
2. Don't build lead-capture, prize or sweepstakes mechanics for brands (§7; Open question 8).
3. Don't ship share-alike or non-commercial word lists inside remixable templates (Spread the Word(list), Qxw code) [S44, S50].
4. Don't put addresses, phone numbers, children's names or students' full names into gift or class links (§2.3; kids atlas §7 [S4]).
5. Don't use brand names (Kahoot!, Breakout EDU, Water Cooler Trivia, Crossword Labs, Wordle, etc.) in titles, descriptions or `claude:search`.
6. Don't republish an org copy during a live event; "A new version reloads every view and empties the room" [S5].

**Patterns to add to the shared library**

- `giftlink` (encode, decode, sanitize) and `wordpack` (parse and check): already written and tested [S48].
- `qr`: a wrapper around qrcode-generator (MIT, cdnjs) with a size advisor that warns when the version exceeds about 10 for print (editorial threshold).
- `brandkit`: maps `brand.accent` to a light/dark-safe palette (see `research/design/procedural-theming.md`).
- `hostmode`: a T0 projector controller shared by the Projector Quiz Show, the Party Pack and Team Quiz Week.

---

## Open questions

1. **Hash length and survival.** What is the longest `#name` the claude.ai artifact page accepts and keeps in the address bar and Copy link? Does it survive on Explore, in the iOS/Android apps and in "Make your own"? **Probe** with 300-, 800- and 1,800-character routes [S2].
2. **Visitor content on a featured artifact.** Would Anthropic accept a public @puzzle artifact that renders visitor-made content from the hash (moderated as in §2.3)? **Ask Anthropic** before shipping R1 on a featured template.
3. **Link unfurls.** Do claude.ai artifact links unfurl in Slack and Teams with the template's `thumb.png`, and does the preview ever show page content (spoilers)? **Probe.**
4. **Free-plan sharing.** The share matrix leaves Free blank for "Anyone with the link" but ticks "Publish a legacy artifact (made in a chat)" [S1]. Can a Free user's "Make your own" copy be shared any other way? **Probe with a Free account.**
5. **Classroom filtering.** Are claude.ai artifact pages classified as "AI tools" by Lightspeed, GoGuardian and Securly? A shared test with one district IT contact would settle it [S21, S22].
6. **Photo gifts.** Are owner-uploaded `assets` or the artifact's own image files served to signed-out link recipients? How long does the uploaded-file check take before "Anyone with the link" is allowed [S1, S2]? **Probe.**
7. **Downloads in copies.** Is `pdf` enabled in practice for Pro and Free owners, and does a small PNG skip confirmation [S2]? **Probe** (shared with the kids atlas).
8. **Prize promotions.** Brands and offices may want prizes for winners. US state contest and sweepstakes rules and EU rules were not researched. Until then, no prize mechanics in templates.
9. **Personalised-gift market size.** The "one third of Etsy sales are personalised" figure stays unverified [S52]. Etsy's 10-K or investor materials could settle it, but etsy.com returned 403 in this session.
10. **Constructor import formats.** Check the `.ipuz` spec (ipuz.org timed out) and the puzz.link URL grammar (pzprjs, MIT) before promising import. The GitHub API was unavailable here, but the raw LICENSE files were readable [S45].
11. **Workplace vendors not read.** theescapegame.com (403), TeamBuilding.com (403) and the official Kahoot help pages could not be read, so remote escape-room prices beyond [S11–S13] rest on snippets [S53] (L).
12. **Org admin switches.** Team/Enterprise owners control external sharing and Explore visibility [S1, S3]. How often are these off in practice? This decides whether office templates can be spread between companies by link.

---

## Sources

- [S1] Claude Help Center, "Share artifacts" (updated 2026-12-10) — https://support.claude.com/en/articles/9547008-share-artifacts — plan matrix (Free lacks "Share with anyone who has the link"; email invites on Pro+), outsiders' view (no Claude parts, read-only saved data when signed in), External sharing defaults, uploaded-file check blocks link sharing, signed-out access — read: full
- [S2] @puzzle internal, `research/platform/capabilities-and-rules.md` — /home/user/puzzle/research/platform/capabilities-and-rules.md — hash routing rule and reserved names, thumbnails and link-preview image, `downloads` extension lists, `assets` outsider display, identical HTML, storage rules, ids-only rule — read: full (relevant sections)
- [S3] @puzzle internal, `research/platform/types-and-explore.md` — /home/user/puzzle/research/platform/types-and-explore.md — Make your own on any plan, copies get no saved data, Your org Explore, launch examples, Klaviyo 7,000 artifacts, profiles — read: full (relevant sections)
- [S4] @puzzle internal, `research/atlas/kids-education.md` — /home/user/puzzle/research/atlas/kids-education.md — classroom constraints, completion codes, projector mode, COPPA/GDPR collect-nothing design, content block, learning science — read: full (relevant sections)
- [S5] @puzzle internal, `research/atlas/social-multiplayer.md` — /home/user/puzzle/research/atlas/social-multiplayer.md — tiers T0–T2, room limits, "empties the room", 50 invitees, hunts and answer-gated unlocks, LDNOOBW CC BY 4.0 — read: full (TL;DR, §1, §5D, §6, implications)
- [S6] Gallup, "Hybrid Work" indicator — https://www.gallup.com/401384/indicator-hybrid-work.aspx — Aug 2026: 54% hybrid, 25% exclusively remote, 21% on-site; preferences 61/33/6 (Nov 2025) — read: full
- [S7] Microsoft 365 Blog, "Build connections with Games for Work, a new Microsoft Teams app" (2022-11-16; update 2024-05-24) — https://www.microsoft.com/en-us/microsoft-365/blog/2022/11/16/build-connections-with-games-for-work-a-new-microsoft-teams-app/ — four games, 2–250 players, Enterprise/Education only, Work Trend Index 40% statistic, pilot no longer available — read: full (via WebFetch)
- [S8] Slack Marketplace, "Water Cooler Trivia" — https://slack.com/marketplace/AQ2T399BN-water-cooler-trivia — weekly 10 free-response questions, funniest answers, leaderboards, ~$1 per participant per month, 4-week trial, data retention — read: full (curl)
- [S9] Water Cooler Trivia, Pricing — https://www.watercoolertrivia.com/pricing — tier prices $10–$250/month, annual 25% off, 50% off for schools/non-profits, participant definition — read: full
- [S10] Kahoot!, "Kahoot! 360 plans and pricing" — https://kahoot.com/pricing/ — Pro Start–Ultra prices, participant caps, branding by plan (feature matrix: "Add your logo" on all five Pro plans, "Custom theming" from Pro Plus, "Immersive branding" from Pro Max; Pro Max plan card: "Custom branding, present with your own logo and colors"), typed answers not on Pro Start, participants need no account, per-presenter licences — read: full (re-read in verification, 2026-12-10)
- [S11] Wildly Different, Virtual Escape Room page — https://www.wildlydifferent.com/virtual-escape-room — app on own devices plus video call, 60-minute game, per-player versions, custom rooms with org content and branding, "starting at $850" — read: full
- [S12] Lock Paper Scissors, home page — https://lockpaperscissors.co/ — "Over 82,496 kits sold", $29 + printing, ~$8 per team of 4, 1 copy per 4 players, 200-person conference, editable kits, customer uses — read: full
- [S13] Puzzle Break Seattle (powered by PanIQ), home page — https://puzzlebreak.us/ — per-person prices $61.95/$50.95/$40.95 by group size — read: full
- [S14] Wikipedia, "Microsoft Puzzle Hunt" — https://en.wikipedia.org/wiki/Microsoft_Puzzle_Hunt — since 1999, ~31 hours, teams ≤12, Intern Puzzleday — read: full
- [S15] Wikipedia, "Escape room" — https://en.wikipedia.org/wiki/Escape_room — >50,000 rooms (Nov 2019 estimate), corporate team building, Puzzle Break as first US company, printable/digital versions — read: full
- [S16] Donut, home page — https://www.donut.com/ — "Join 20,000+ companies", Slack and Teams apps — read: full
- [S17] Doan et al., "Teachers' Use of Instructional Materials from 2019–2024" (RAND RR-A134-30, 2025) — https://www.rand.org/pubs/research_reports/RRA134-30.html — 40–50% new materials yearly; 2 curriculum + 5 supplemental; nearly half self-created; nearly all modify — read: full (summary page; report PDF not read)
- [S18] Education Next, "EdStat: … More than 90 Percent of Teachers Reported Using Google to Find Lessons" (2018) — https://www.educationnext.org/edstat-according-american-teacher-panel-data-90-percent-teachers-reported-using-google-find-lessons/ — >90% Google, >70% TpT and Pinterest — read: full
- [S19] AdoptAClassroom.org, "2025 Teacher Spending Survey" — https://www.adoptaclassroom.org/2025/06/09/2025-teacher-survey-spending-stats-classroom-needs/ — $895 average, $200 median budget, 97% insufficient, 3,700 respondents — read: full
- [S20] Gallup, "Three in 10 Teachers Use AI Weekly, Saving Six Weeks a Year" (2025) — https://news.gallup.com/poll/691967/three-teachers-weekly-saving-six-weeks-year.aspx — 60% used AI; 33% monthly for worksheets/activities; 5.9 h/week; n = 2,232 — read: full
- [S21] GovTech (TNS), "LAUSD Temporarily Bans Generative AI on School-Issued Devices" (Sept 4, 2026) — https://govtech.com/education/k-12/lausd-temporarily-bans-generative-ai-on-school-issued-devices — block across grades via firewall and Lightspeed category filtering, in effect since the start of the school year and described as temporary; also blocks AI features in Google Workspace; NYC ban on student-facing AI; teachers keep access — read: full
- [S22] GoGuardian, "New AI Filtering Category" (Aug 2, 2023) — https://www.goguardian.com/product-update/new-ai-filtering-category — "Artificial Intelligence Tools" category toggle — read: full
- [S23] Discovery Education, Puzzlemaker — https://puzzlemaker.discoveryeducation.com/ — ten generator types, "using your own word lists", free, for teachers, students and parents — read: full
- [S24] Crossword Labs, home page — https://crosswordlabs.com/ — "Over one million crossword puzzles made", no ads/watermarks/registration, share URL, embed, exports, passcode answer key, public/hidden/private — read: full
- [S25] Crossword Labs, About/FAQ — https://crosswordlabs.com/about — built 2011; no grading workflow (screenshots, PDF, photos); $9.95 membership; focus mode — read: full
- [S26] @puzzle measurement, Crossword Labs category pages and `/view/<slug>` checks (2026-12-10) — https://crosswordlabs.com/category/wedding (also christmas, vocabulary, birthday, baby-shower, bridal-shower) — highest slug suffixes seen: wedding-11335, christmas-24751, vocabulary-22593, happy-birthday-7650, baby-shower-637, bridal-shower-315; category listing caps at page 100; ~50% of sampled wedding-9000…9009 resolve — read: full (own measurement)
- [S27] TheTeachersCorner.net, "Crossword Puzzle Maker" — https://worksheets.theteacherscorner.net/make-your-own/crossword/ — three tiers (10/30/50 lines), ad-supported, print FAQ, playable/shareable puzzles, republish with citation — read: full
- [S28] Teachers Pay Teachers, search "crossword puzzle" (snapshot 2026-12-10) — https://www.teacherspayteachers.com/browse?search=crossword%20puzzle — "100,000+ results"; first-page prices $1.25–$7.99 — read: full (first results page)
- [S29] Breakout EDU, Pricing — https://www.breakoutedu.com/pricing — $99/yr single classroom, $1,499/yr school, 1,000+ games, standards-aligned, FERPA & COPPA claim, LMS integrations, custom games — read: full
- [S30] notonthehighstreet.com, search "personalised crossword" (snapshot) — https://www.notonthehighstreet.com/search?term=personalised+crossword — crossword prints £22.50–£45, teacher print £27.50, word-search cushion £35.96 — read: full
- [S31] Zazzle, Puzzles category (snapshot) — https://www.zazzle.com/c/puzzles — custom photo jigsaw sale prices $15.45–$64.39 — read: full
- [S32] MGC Puzzles, "Wedding Proposal Pricing" — https://mgcpuzzles.com/mgcpuzzles/occasions/wedding_proposal_pricing.htm — $125–$1,125 by pieces (50–500) and three image-size ranges; "most popular" 75–150 pieces at $160–$375; average solve times by piece count; most want to solve "in about 1 hour" — read: full (price range corrected in verification)
- [S33] Vistaprint, Custom puzzles — https://www.vistaprint.com/photo-gifts/puzzles — 48/500/1,000 pieces; box reveals the design; propose, wedding-party ask, pregnancy announcement — read: full
- [S34] Etsy, "2019 Valentine's Day Trends" (PDF) — https://extfiles.etsy.com/MarketplaceInsights/2019ValentineTrends.pdf — "personalized" among the most effective converting search terms (Jan 1–mid-Feb 2018); rising searches; "interactive scratch-off messages and puzzle pieces" — read: full
- [S35] PuzzleSnap (formerly I'm a Puzzle), home page — https://im-a-puzzle.com/ — free photo-to-jigsaw "in under a minute", no signup, share by link, 9–50 pieces, ad-supported — read: full
- [S36] Amuse Labs, "5 Free Wedding Crossword Templates To Wow Your Guests" — https://amuselabs.com/resources/guides/5-unique-wedding-crossword-themes/ — icebreaker/keepsake framing; couple-history clues — read: full
- [S37] Amuse Labs, "PuzzleMe Pricing & Plans" — https://amuselabs.com/pricing/ — Personal free (personal use), Plus $99/mo (commercial use, lead generation), Professional $249/mo, Enterprise from $500/mo — read: full
- [S38] Amuse Labs, home page — https://amuselabs.com/ — "For Marketers … playable ads … generate high-quality leads"; educators; 40+ languages — read: full
- [S39] Wikipedia, "Advergame" — https://en.wikipedia.org/wiki/Advergame — IAB definition, Tapper 1984, term coined 1999, Kaiser 2006 (73% of 96 food companies) — read: full
- [S40] Crosshare, home page — https://crosshare.org/ — free, ad-free, open-source; >400,000 solves last month (+23% YoY); donations down ~10%; .puz/.ipuz upload — read: full
- [S41] Beekeeper Labs, CrossFire — https://beekeeperlabs.com/crossfire/ — $50 with lifetime free updates; Windows/Mac/Linux; fill diagnostics — read: full
- [S42] Crossword Compiler home page — https://www.crossword-compiler.com/ (also /order.html) — "for Windows", version 11, AI clue/theme generators, teacher vocabulary use, NYT-use claim — read: full
- [S43] Quinapalus, Qxw — https://www.quinapalus.com/qxw.html — "free (GPL) crossword construction program"; exports — read: full
- [S44] Spread the Word(list) — https://www.spreadthewordlist.com/ — CC BY-NC-SA 4.0; 302,841 answers; free products with attribution and selling constructed puzzles allowed — read: full
- [S45] Raw LICENSE files: robx/pzprjs `LICENSE.txt` (MIT, © Kobayashi 2011, 2014) and swaroopg92/penpa-edit `LICENSE` (MIT) — https://raw.githubusercontent.com/robx/pzprjs/master/LICENSE.txt ; https://raw.githubusercontent.com/swaroopg92/penpa-edit/master/LICENSE — read: full
- [S46] MDN, "CompressionStream() constructor" — https://developer.mozilla.org/en-US/docs/Web/API/CompressionStream/CompressionStream — Baseline widely available since May 2023; "deflate-raw" format — read: full
- [S47] qrcode-generator: cdnjs API (2.0.4, MIT), raw LICENSE and README — https://api.cdnjs.com/libraries/qrcode-generator ; https://raw.githubusercontent.com/kazuhikoarase/qrcode-generator/master/LICENSE — MIT; "QR Code" trademark notice (DENSO WAVE) — read: full
- [S48] @puzzle measurement, companion code `use-cases-workplace-education-gifts.code.js` and a QR sizing script (Node v22.23.5, 2026-12-10) — /home/user/puzzle/research/product/use-cases-workplace-education-gifts.code.js — base32 round-trips (0–199 bytes), gift route sizes 295/738 characters, QR versions 12/15 and 20/23 (L/M), seed route v5, corruption and sanitization tests, wordpack tests — read: full (own data). Verification re-ran the self-test (pass), replicated the size ratio with an independent 734-byte wedding payload (791-character route), checked QR versions against the ISO/IEC 18004 byte-mode capacity table, and fixed three `checkWordPack`/`parseLine` bugs and two `sanitizeGift` gaps with regression tests
- [S49] @puzzle internal, `research/atlas/logic-math.md` — /home/user/puzzle/research/atlas/logic-math.md — puzz.link 245 genres; Logic Masters Deutschland 38,104 user puzzles — read: relevant sections
- [S50] @puzzle internal, `research/legal/ip-trademarks-licensing.md` and `research/algorithms/word-puzzles.md` — /home/user/puzzle/research/legal/ip-trademarks-licensing.md — permissive-only code rule; Spread the Word(list) "Avoid" inside artifacts; GPL implications — read: relevant sections
- [S51] @puzzle internal, `research/product/content-strategy-calendar.md` — /home/user/puzzle/research/product/content-strategy-calendar.md — NYT constructor pay $500/$750 daily (M, secondary press) — read: relevant section
- [S52] Printful and Printify blog posts on Etsy statistics (search results) — https://printful.com/blog/etsy-statistics ; https://printify.com/blog/etsy-personalization — "around 33%" of Etsy sales personalised (not traced to Etsy) — read: snippet
- [S53] Search-result summaries of BizBash, CourseHorse and TeamBuilding.com virtual escape room listings — https://www.bizbash.com/production-strategy/programming-entertainment/article/21248143/8-virtual-escape-rooms-for-your-next-teambuilding-session ; https://coursehorse.com/groups/events/remote-team-building-games — $15–$69 per person, $399 for up to 15 — read: snippet (BizBash redirected to an index page; TeamBuilding.com returned 403)
- [S54] Claude Help Center, "Use Explore to find and make your own artifacts" (read 2026-12-10, added in verification) — https://support.claude.com/en/articles/18944521-use-explore-to-find-and-make-your-own-artifacts — "Anyone with a Claude account, on any plan, can make their own version"; Everyone collection is "a small collection that Anthropic picked"; on Everyone visitors can't ask Claude, download files, save changes or comment; signed-out visitors can't see saved information; a copy "starts with no tasks"; "Some uploaded files may not be copied"; Explore not available in Claude Mobile — read: full
- [S55] Verification re-reads, 2026-12-10 (curl through the session proxy, full pages): Gallup hybrid-work indicator [S6], Microsoft Games for Work post [S7], Water Cooler Trivia pricing and Slack listing [S8, S9], Kahoot pricing [S10], Wildly Different [S11], Lock Paper Scissors [S12], Puzzle Break Seattle [S13], RAND RR-A134-30 summary [S17], AdoptAClassroom [S19], Gallup teacher-AI article [S20], GovTech [S21], GoGuardian [S22], Puzzlemaker [S23], Crossword Labs home and about [S24, S25] plus `/view/` slug probes [S26], Teacher's Corner [S27], TpT search [S28], Breakout EDU [S29], notonthehighstreet [S30], Zazzle [S31], MGC [S32], Vistaprint [S33], PuzzleSnap [S35], Amuse Labs pricing [S37], Crosshare [S40], CrossFire [S41], Spread the Word(list) [S44], MDN CompressionStream [S46]; nytimes.com returned 403 — read: full


## Gaps

Found in verification (2026-12-10). None of these overturns the ranking, but each is part of the brief and is thin here:

1. **Maths puzzles for teachers.** The brief names "vocabulary/maths puzzles". Maths evidence is limited to Puzzlemaker's "Math Squares" and "Number Blocks" [S23], Breakout EDU [S29] and maths kits on the Lock Paper Scissors menu [S12]. No usage data for maths-worksheet or maths-puzzle generators was gathered, and no maths-specific template concept is ranked (Escape Kit and Projector Quiz Show can carry maths locks and questions).
2. **Birthday treasure hunts.** Demand rests on printable escape-kit customer quotes [S12]. The only other price seen was an £11.99 (was £15.99) Easter-egg-hunt set of scratch-off clue cards with optional personalisation on notonthehighstreet (seen in the [S30] search results, not analysed). Concept 9's D = 3 is therefore generous.
3. **Onboarding and training games.** No vendor, price or survey specific to onboarding games was read. Evidence is indirect: Kahoot's "Bite-size training, courses, certificates" on Pro Plus [S10], Wildly Different's custom rooms with "learning objectives" [S11] and Microsoft's in-house puzzle events [S14].
4. **Teams-specific weekly puzzles.** Slack is covered [S8], but no Microsoft Teams app-store listing for a weekly quiz was read. The Teams evidence is the retired Games for Work pilot [S7].
5. **Brand-marketing demand data.** The only numbers are PuzzleMe's prices [S37, S38] and a 2006 report quoted on Wikipedia [S39]. There is no current advergame market data.

## Verification log

Adversarial check, 2026-12-10. Every primary page below was re-fetched in full with `curl` and read as text, with tables parsed from the HTML where cell positions mattered. Code was run with Node v22.23.5.

| # | Claim (as first written) | Verdict | Evidence and sources |
|---|---|---|---|
| 1 | Help Center share matrix ticks "Share with anyone who has the link" for Pro, Max, Ultra, Team and Enterprise but not Free. Email invitations (beta) are not on Free. "Make your own" works on any plan | **Confirmed** | Table cells parsed from the HTML: Free cell empty for both rows. "Invite people by email: Available in beta on Pro, Max, Ultra, Team, and Enterprise plans." Explore article: "Anyone with a Claude account, on any plan, can make their own version" [S1, S54] |
| 2 | Outsiders on "Anyone with the link" read saved information only when signed in and can't change it. Signed-out visitors can't see it. Uploaded files still being checked or failed block link sharing | **Confirmed** | Verbatim in [S1] ("People who only have the link see less", "Artifacts that can't be shared outside your organization"). [S1] also bars "artifacts that connect to other websites" from link sharing; a note about vendoring the QR library was added to §5.4 |
| 3 | Water Cooler Trivia: $10 / $25 / $50 / $100 / $250 tiers; annual 25% off; 50% off for schools and non-profits; Slack listing says ~$1 per participant per month, one weekly contest of 10 free-response questions | **Confirmed** | Pricing page table (annual $90–$2,250) and Slack listing text [S8, S9] |
| 4 | Kahoot! 360: custom branding (logo and colours) first appears on Pro Max at $55/month billed annually ($660/yr; list $79), up to 2,000 participants; PIN participants need no account or licence | **Corrected** | Prices, the 2,000 cap and the no-account rule are right. But the feature matrix ticks "Add your logo" on all five Pro plans (checkmark SVG in every `data-plan-index` 0–4 cell), "Custom theming" (custom colours) from Pro Plus, and "Immersive branding" (custom fonts) from Pro Max. The summary row reads "Logo & colors" for Start, Standard and Plus and "Custom" for Max and Ultra. Fixed in TL;DR 5, §3.2, §9 and [S10] |
| 5 | Wildly Different "starting at $850"; Lock Paper Scissors "$29 + printing" (~$8 per team of 4), "Over 82,496 kits sold"; Puzzle Break Seattle $61.95 / $50.95 / $40.95 for 2 / 3–4 / 5+ | **Confirmed** | Verbatim on all three pages; Puzzle Break prices include $2 / $1 / $1 fees [S11, S12, S13] |
| 6 | Gallup–Walton 2025, n = 2,232, March 18–April 11, 2025: 60% used AI; 33% monthly for worksheets or activities; weekly users save 5.9 h/week | **Confirmed** | Verbatim, including ±2.5 points and RAND American Teacher Panel recruitment [S20] |
| 7 | GovTech/TNS, Sept 4, 2026: LAUSD blocks generative AI on district-issued student devices at all grade levels via firewall and Lightspeed; teachers keep access; shortly after NYC's ban | **Confirmed, wording corrected** | All facts are in [S21]. The block "took effect this school year, but was little publicized until this week", is called temporary, and also covers AI features in Google Workspace. TL;DR 3 said "In September 2026 LAUSD blocked…", which is now fixed |
| 8 | Crossword Labs "over one million" puzzles; no registration; no grading workflow (screenshot or photo); $9.95 membership; slugs wedding-11335, christmas-24751, vocabulary-22593 | **Confirmed** | Home and about pages verbatim [S24, S25]. All three slugs returned HTTP 200, and the next numbers probed (+1, +9 and higher) returned 404 [S26]. That the suffix counts puzzles with the same title remains an inference (M) |
| 9 | Breakout EDU $99/year single classroom (1 educator, 60 students); from $1,499/year per school; 1,000+ games; FERPA/COPPA | **Confirmed, nuance added** | Both prices are "Starting at", and the classroom plan is "Access starting at 60 Students". Wording fixed in §4.1 and §4.2 [S29] |
| 10 | notonthehighstreet crossword prints £22.50–£45; MGC proposal puzzles $125–$525, "about 1 hour"; Zazzle photo jigsaws $15.45–$64.39 on sale | **Partly corrected** | NOTHS confirmed; all five crossword prints are from one seller [S30]. Zazzle confirmed: 60 listings, sale $15.45–$64.39, originals $20.60–$85.85 [S31]. **MGC corrected**: the price table runs $125–$1,125 across three image-size columns, and $525 is only the small-size 300-piece price. "About 1 hour" is verbatim [S32] |
| 11 | Node 22: 12-entry wedding crossword (691 bytes) → 738-character route, ~810-character URL, QR v20 (L) / v23 (M); seed route v5; CompressionStream Baseline since May 2023 | **Confirmed; minor table fix** | Self-test passes. An independent 734-byte payload gave a 791-character route (same ~1.07 ratio). The byte-mode capacity table gives 810 → v20 (L, 858) / v23 (M, 857) and 367 → v12 / v15. The 83-character seed URL is v5 at **both** L and M, and the table's L cell was blank (fixed). MDN: "available across browsers since May 2023" [S46, S48] |
| 12 | PuzzleMe free tier "Personal Use Only"; commercial use and lead generation from $99/month ($90 annual); Enterprise from $500/month; Spread the Word(list) CC BY-NC-SA 4.0, 302,841 answers; CrossFire $50 with lifetime updates | **Confirmed** | Verbatim [S37, S44, S41]. PuzzleMe's free tier also caps monthly game loads at 1,000 (not used in the report) |
| 13 | Gallup: Aug 2026, 54% hybrid, 25% remote, 21% on-site; Nov 2025 preferences 61 / 33 / 6 | **Confirmed** | Verbatim [S6] |
| 14 | Microsoft Games for Work: 2–250 players, Enterprise and Education only, 40% Work Trend Index statistic; "no longer available" note dated May 24, 2024 | **Confirmed** | Verbatim [S7] |
| 15 | AdoptAClassroom: $895 average out of pocket, $200 median budget, 97% insufficient, n = 3,700 | **Confirmed** | Verbatim. Respondents include public, private and charter teachers, so this is not a public-school-only sample [S19] |
| 16 | RAND: 40–50% new material yearly; 2 curriculum + 5 supplemental; nearly half self-created; nearly all modify | **Confirmed, scope added** | Verbatim. Scope is K–12 ELA, maths and science teachers, now stated in §4.1 [S17] |
| 17 | Crosshare: over 400,000 solves last month (+23% YoY); donations down ~10% | **Confirmed** | Verbatim banner [S40] |
| 18 | Teacher's Corner: 10 lines with an ad blocker, 30 with ads, 50 premium; print and ad-blocker FAQ | **Confirmed** | Verbatim [S27] |
| 19 | Vistaprint: the box reveals the complete design; deliver to yourself first if proposing, asking the wedding party or announcing a pregnancy | **Confirmed** | Verbatim FAQ [S33] |
| 20 | TpT "100,000+ results", first-page prices $1.25–$7.99; PuzzleSnap free, no signup, link sharing, 9–50 pieces | **Confirmed** | [S28, S35] |
| 21 | Companion code is correct | **Corrected** | (a) The "clue contains the answer" check stripped spaces, so it falsely flagged ART in "a starting point" and TEN in "written". (b) `parseLine` read "SUN:a star" as the answer SUNA. (c) Backwards overlaps (RAT/TAR, PAN in SNAP) went unflagged although backwards words are an offered difficulty. (d) `sanitizeGift` kept bidi-override and zero-width characters and missed bare domains. All are fixed with regression tests, and `node … --test` passes [S48] |
| 22 | NYT pays $500–$750 per daily crossword [S51] | **Unverifiable here** | nytimes.com returned HTTP 403. It stays M, from a secondary source |
