# Digest: product research (who plays, what wins, retention, use cases, cadence, growth, analytics)

_Nine reports in `research/product/` · 2026-12-10 · H/M/L confidence labels are the sources' own · **[inference]** marks reasoning added here; all else is from a source report_

**File keys.** GAL = `ai-galleries-landscape.md` · AIN = `ai-native-games-2026.md` · ANA = `analytics-feedback.md` · BIC = `best-in-class-web-puzzles.md` · CAL = `content-strategy-calendar.md` · GRO = `creator-growth.md` · MKT = `market-and-genres.md` · PSY = `player-psychology-retention.md` · USE = `use-cases-workplace-education-gifts.md`. "Impl" = "Implications for @puzzle"; "OQ" = Open questions.

---

## 1. TL;DR

1. **Explore "Everyone" is a hand-picked, noindexed exhibition with no documented way to apply.** Visitors can't ask Claude, save, comment or use live features. It is not on mobile and not in the EU/UK. Games must be complete client-side; the AI moment is "Make your own" (GAL §2.2; GRO §7.1; H).
2. **Players skew older and female.** Puzzles are played regularly by 71% of US females vs 49% of males, and by 74% of Boomers/Silent (MKT §4, H). Competition is the motive that falls most with age (PSY §1.2). Calm, untimed play is the default.
3. **What wins: one rule visible in one frame.** Platforms keep adding daily *logic* games (Pips: 612M plays in 2025; 6 of 9 LinkedIn games). Mobile installs go to block, sort, arrow and one-per-region grids. Match-3 and merge need metagames an artifact can't carry. On Steam, deduction and tidy/sort games review best (MKT §3, §5–8).
4. **2026 is a glut, so craft is the moat.** Puzzle sites rose about 10× (KrazyDad's estimate). In 2026 about 1% of puzzle Show HNs reached 100 points, and none with AI in the title did. HN flags the stock "Claude look" and trivial content. The release bar is BIC's QB1–QB28 (BIC §9, §11; GRO §3).
5. **Retention without accounts:**
   - one local-date daily puzzle, then "done for today";
   - "days played in the last 30" as the headline number;
   - autosave, with "Continue" first;
   - visible difficulty lanes starting at Relaxed, with sawtooth pacing;
   - hints offered when the player is stuck, never forced;
   - an optional, spoiler-free share string;
   - no streak notifications, no fake scarcity, no brain-health claims (PSY Impl A).
6. **Players accept AI as the premise and punish it as a cost cut.** Steam reviews recommend 68.4% of gen-AI-disclosed games vs 86.3% of procedural ones (H). Code decides, Claude describes. In-page `sample` only works for copy owners and organisations. Generate at authoring time and verify with a solver (AIN).
7. **The core demand is "my list in, puzzle out".** Free users can't share copies by link, so templates need an in-page builder that packs content into a `#g1-…` hash. Classrooms are teacher-device-first, workplaces go through org copies, and gifts sell the reveal plus a keepsake. No lead-gen. Top concepts: Word-List Puzzle Studio, Escape Kit, Personal Crossword Gift (USE §11).
8. **Cadence:** keep at least 3 weeks of finished releases ready. A profile holds at most 100 artifacts, so most output should be Drops into existing ones. Adding or updating profile items needs Ultra (CAL §10).
9. **Growth comes from stories, owned channels and remixes.** Bare artifact links score a median 2 points on HN. HN text must be hand-written. Spam rules everywhere punish volume (GAL §2.3; GRO §10).
10. **Public measurement is limited to views, reuses and hearts, logged by hand.** Behavioural data comes only from lab twins played in an org or by trusted Editors. Keep it aggregate-only, suppress counts under 11, and store no ids (ANA).

---

## 2. Hard rules (MUST / NEVER)

| # | Rule | Source |
|---|---|---|
| **Platform** |||
| R1 | MUST be fully playable with zero capabilities. `sample`, `db` writes, `room` and comments are enhancements for copies and orgs only. | GAL Impl 2; AIN §9.2; ANA §1.1 |
| R2 | MUST boot from content in the artifact's own files, never `db`. Copies start empty. | USE §2.1; GAL §2.2 |
| R3 | MUST keep all customizable content in one commented top-of-file block, separate from the solver and validator. A fresh Claude must remix by editing only that block, with every gate still passing. | GAL Impl 1; BIC QB28; USE §10; CAL G8 |
| R4 | NEVER ship keys, test data or private notes in files or the hash. | GAL Impl 12; USE §2.3 |
| R5 | Hashes MUST be plain `#name` (ASCII letters, digits, hyphens). Avoid `settings`, `sidebar`, `customize`, `upgrade`, `downloads` and `comment-*`. Write with `location.replace` and ignore the self-fired `hashchange`, so moves add no history entries. | BIC §10, QB17; GRO §6.2 |
| R6 | MUST publish from files with `<link rel="artifact-thumbnail" href="thumb.png">` in the first 8 KB (PNG/JPEG ~1200×630, ≤1 MB). Pages that use `db`, single-document publishes and pages made from a type get no custom picture. | GRO §6.2; ANA §1.2 |
| R7 | "Copy result" MUST call `clipboard.writeText` from a click, catch a refusal, and also show the text selectably. Web Share is blocked. | GRO §6.2 |
| R8 | MUST compute the daily from the local date, never `toISOString`. Register `window.claude?.hot?.snapshot`. Wrap `localStorage` in try/catch. | CAL §10 |
| **Quality** |||
| R9 | MUST adopt Tatham's rule: a player "can only fail to complete through demonstrable lack of skill". Solver-check the *whole* pool for solvability, and for uniqueness where the genre needs it. | BIC §2; CAL G2 |
| R10 | Release bar: QB groups A, B, D and E all pass; at most 2 fails across C, F and G, each justified. | BIC §11 |
| R11 | Board-first: at 360×640 and 390×844 the board is visible and the first move takes ≤1 tap. No account, email, consent wall, upsell or loading screen before the first solve. | BIC QB1; GAL Impl 3 |
| R12 | NEVER show a par that exhaustive search hasn't proven; call it "target" instead. | BIC QB10 |
| R13 | Timers, move counters and mistake counters are opt-in and hideable. Deduction genres have no fail-out by default, and leaderboards are never on by default. | BIC QB11; PSY P14, P22 |
| R14 | Mouse, touch and keyboard all work. Positional keys use `event.code`. Suppress `contextmenu`; the secondary action also works by toggle, Shift+click, long-press and Mac Ctrl+click. Input is burst-safe, and a drag commits once on release. | BIC QB12–15 |
| R15 | NEVER block pinch-zoom. Light, dark and unset themes work in every state, including modals. | BIC QB19–20 |
| R16 | Self-contained and offline after load; no live outside data. | BIC QB21 |
| R17 | MUST run a contact-sheet audit of 20 random instances before shipping: nothing trivial, pre-solved or near-duplicate. | BIC QB25; GAL Impl 7 |
| R18 | MUST show a byline, one honest sentence on how puzzles are made and checked, and what Claude did. | BIC QB23; AIN §9.2; GAL Impl 11 |
| R19 | NEVER use the stock AI-site look (newspaper, glassmorphism, purple gradient). Each template has a one-sentence visual concept and one signature element. | BIC QB24; GRO Impl A |
| **Psychology** |||
| R20 | The first puzzle is trivially easy and the default lane is Relaxed. Lanes are visible. Adaptation stays within the chosen lane, happens between puzzles, and is disclosed. | PSY P1–P3 |
| R21 | NEVER show streak-loss copy. The headline is "days played in last 30", and a toggle hides streaks. Kids' templates show progress only. | PSY P10, §5.3; ANA §8 |
| R22 | NEVER notify or badge about streaks. A `desktop` install may send at most one opt-in, click-requested daily reminder with neutral text; kids' templates send none. | PSY P11, §5.2 |
| R23 | NEVER manufacture near-misses or fake scarcity. | PSY P8, P19 |
| R24 | NEVER claim cognitive or health benefits ("train your brain", "sharpen your mind", "Brain age") in copy, labels or CONFIG text. | PSY §11, P20 |
| R25 | MUST autosave every move and show "Continue" first. End sessions on the solve; a give-up screen teaches rather than fails. | PSY P16–17 |
| R26 | Share only from the result screen, non-modal, spoiler-free, with honest help counts and the puzzle number, and no ranks. | PSY P13; GRO §6.1 |
| R27 | Ask for feedback once, after a solve, in one tap. NEVER during play, and never as a "Do you like it?" gate. | ANA §7.1 |
| **AI** |||
| R28 | NEVER let a single LLM verdict gate progress, points or shared data. Always offer a deterministic path: show answer, solver hint or skip. | AIN §9.2 P1, P8 |
| R29 | NEVER write LLM output to `db`, `room` or comments. JSON-encode and cap player text (≤200 characters for questions, ≤80 for answers). Accept enum outputs only, word-filter what is shown, and offer "Report a bad response". | AIN §8.4 |
| R30 | Call `sample` only on a viewer action, or once at load. Never from a loop, timer or auto-retry. Use the `quick` tier unless generating. Cap calls, memoize results, and hide the feature on the platform's hide-feature error codes. | AIN §9.1, Impl |
| R31 | NEVER show an unverified AI-proposed puzzle. Propose, then verify; after 2–3 failed attempts, use bundled content. | AIN §7.1 |
| R32 | Don't build jailbreak games, open-ended companion chat, LLM opponents that hold hidden state, LLM-scored leaderboards, AI art or voice clones. | AIN §9.4 |
| **Data** |||
| R33 | NEVER collect names, emails, ids in shared paths, free text, exact timestamps, device or locale data, or guesses. Kids' and education templates keep local stats (T0) only. Shared telemetry is opt-in, asked with equal-weight buttons. Suppress counts of 1–10, including ones derivable from other cells. | ANA §5.5, §8 |
| R34 | Lock the telemetry `db` root to `admin`, because default reads are `view`. NEVER keep sign-up lists in `db`; link out instead. | ANA §5.2; GRO §8 |
| **IP and spam** |||
| R35 | NEVER use product names or looks: no Wordle or "-le" names, no Tetris or "-tris" names or piece look, no NYT or LinkedIn game names. Use generic names: "nonogram", "mine-deduction", "box-pushing", "tile pairing", "rest day". | BIC header; MKT Don't; CAL TL;DR 14; ANA §8 |
| R36 | NEVER mass-produce reskins. Release new mechanics, not palette swaps. | GAL Impl 7; GRO §10 |
| R37 | HN text is hand-written, with no LLM editing, and posted from a personal account. No upvote asks or booster comments. Disclose material connections, including early access. | GRO §3.1, §9–10 |
| **Use cases and calendar** |||
| R38 | Gift and class links MUST warn "Anyone with this link can read it" and call answer hiding "spoiler protection", never "secure". Label visitor content "Made by a visitor, not by @puzzle", render it with `textContent`, filter it against a blocklist, allow no links, and cap it at 30 entries of 140 characters. | USE §2.3 |
| R39 | NEVER bundle share-alike or non-commercial word lists (Spread the Word(list)) or GPL code (Qxw), and never adapt Puzzled Pint content. | USE §8; CAL §7 |
| R40 | NEVER build lead-capture, prize or sweepstakes mechanics. | USE §7 |
| R41 | Gifts: neutral thumbnail; the reveal never appears in the title or `claude:search`; no fail state. Classrooms: teacher-device-first (projector, PNG print, completion codes); no student names in links. | USE §4.3, §5.3 |
| R42 | Holidays appear only in themed Seasonal series. "Observe, don't gamify" ANZAC Day, Memorial Day, Juneteenth, Yom Kippur and Nov 11. Lab items show an end or review date. | CAL §A, §F |

---

## 3. Key numbers and facts

- **Audience** (MKT §4):
  - ESA 2026 (n = 13,545): 59% of US players aged 8+ play puzzles regularly; female 71%, male 49%; Boomers/Silent 74%, Gen Z 51% (H).
  - AARP, ages 50+: puzzle/logic is the favourite for 73%; the top types are matching 48% and number placement 32% (H).
  - NYT Games is the #1 app among US Android users aged 55+ (H).
  - Quantic Foundry: Competition correlates with age at r = −.30 for men and −.19 for women (H). The sample is skewed toward core gamers (18.5% women).
- **Market** (MKT §2–3):
  - Puzzle is mobile's #2 genre by in-app purchase (IAP) revenue, #1 by downloads. 2025 IAP: +14% per Sensor Tower (~$14.4B gross, M); AppMagic casual puzzle +7.6% ($8.2–8.7B net). Never mix trackers.
  - Match-swap ~54% of IAP, flat; 1 of 120 new match-3 games hit $100K/month (H1 2026). Merge-2 +80–95%; sort/screw/block +222% (~$0.7B, M). Word ($270M) and hidden object ($300M) declining.
  - The arrow wave (~25M installs/month, June 2026) left AppMagic's top 20 by November; the block leader recovered to #2; the one-per-region grid held #7 (M).
- **Web dailies:** NYT 2025: 11.2B solves (Wordle 4.2B, down from 5.3B; Connections 1.6B; Pips 612M) (M). LinkedIn claims 84–86% next-day return (H as claim). Steam Puzzle-tagged releases ~3,950 (2025) → 5,700 (2026), measured; 25% also tagged Relaxing.
- **Behaviour:**
  - Mobile: median session 5–6 min; top-quartile D1 26.5–27.7%; median D7 3.4–3.9% (H; not comparable to artifacts). 46% of web gamers have quit over slow loading (M).
  - Refraction (~50,000 students): every hint design slightly lowered wins (89.45% without vs 88.06–88.50% with) (H); a help button cut completion 12% (M).
  - Easier targets: success 29%→63%, +18% play time (H). Blindly assigned players did best on the easiest levels, choosers on moderate ones (n = 10,472).
  - Sawtooth beat constant balance (N = 93, H); EA's invisible DDA: +4.4–9.0% play time, neutral revenue (H). Imposed slower pace: enjoyment 3.53→5.02 of 9 (H). Missing one day does not hurt habit formation (H).
  - Grade a puzzle from data only after ~30 first attempts [assumption] (ANA §4.3). A/B: ~384 per arm detects +10 points on 60% completion (ANA §6).
- **Gallery and growth:**
  - 144 HN stories linked to Claude artifacts; median 2 points. The best game (73 points, made by Anthropic staff) was called "a tech demo" (H).
  - Profiles hold at most 100 artifacts in 20 collections, and link previews show two. A lapse to Free can break public links (H).
  - Puzzle Show HNs reaching ≥100 points: 6.4–7.2% in 2024, 0.7–1.2% in 2026; 0 of 75–89 posts with AI in the title (H, re-run). Titles framed "I made" lift the rate about 2.5–3×.
  - itch.io: 467,183 games tagged No AI vs 5,732 tagged AI Assisted.
- **Use-case prices** (USE §3–5):
  - Weekly Slack quiz: about $1 per participant a month. Hosted escape room: from $850. Printable kit: $29.
  - Kahoot: logo from $12 a month, full branding from $55.
  - Crossword prints: £22.50–£45. Proposal jigsaws: $125–$1,125, usually solved in "about 1 hour".
  - Teachers spend $895 a year out of pocket, and 33% use AI monthly for worksheets.
  - A 12-entry gift crossword in the hash makes an ~810-character URL, which needs a version 20–23 QR code (measured).
- **AI** (AIN §3): reviews mentioning AI recommend at 49.5%; free-to-play gen-AI games 50.1% (H). Players can't tell generated levels from human ones (53%, chance), yet rate levels they *believe* are AI-made as less fun (H). GPT-2 Sokoban levels: 54% playable. `sample` latency: `quick` 1–2 s, `default` 5–60 s.

---

## 4. Decisions already made, and recommended defaults

- **Positioning.** "Human-designed, machine-verified puzzles; Claude helps where words are open-ended" (AIN Impl). "AI-native puzzles, human-curated" (GRO Impl A). One person behind the brand, a house style, and new or niche-crossed mechanics.
- **Genres** (MKT Impl): *build first* unique-solution logic grids (region, path, placement, mine-deduction), sort, arrow/unblock, endless block placement, tile pairing, single-case deduction; *avoid* match-3/merge sagas, blast, hidden object, mobile-style word apps; *experiments only* trivia, jigsaw. Pattern: one-sentence rule shown in one auto-played move; seeded daily, then practice; 2–6 min per puzzle.
- **Use cases** (USE §11):
  - *Scores (D×L×E, max 125):* 100 for Word-List Puzzle Studio (build it first; four other concepts reuse it), Escape Kit and Personal Crossword Gift; 48 for Team Quiz Week, Onboarding Mini-Hunt, Party & Wedding Pack, Constructor Bench and Projector Quiz Show.
  - *Three creation routes:* R1, an in-page builder that writes a hash link; R2, "Make your own" plus Claude; R3, an organisation copy with `db`/`room`.
  - *Contract:* `puzzle-template/1`, with fields `meta`, `brand`, `content`, `difficulty`, `rules`, `reveal`, `share` and `privacy`. Every template has a brand kit, a "Make it yours" panel with 3–5 prompts, and a "Make one for someone" button.
- **Psychology** (PSY §B `PSYCH`):
  - Start in the Relaxed lane, with lanes visible and adaptation only within a lane. Every 4th puzzle is a sawtooth breather.
  - One daily puzzle, with an opt-in archive, a short opening ritual and a "done" screen.
  - Streak shown as days played in the last 30; the run appears from 2 days, with a toggle.
  - Sharing is non-modal and carries no ranks; the link is opt-in. Competition is opt-in and the timer is hidden.
  - Hints are offered after 90 s without progress, 3 errors in 60 s, or 6 undos in 30 s. At most one offer per 2 minutes and three per puzzle; a purist toggle turns offers off.
  - Lane targets [assumption]: 0.92, 0.80 and 0.60; breather +0.08; rescue +0.10, offered.
  - The pool spans ≥400 rating points below its median, and `coverage()` passes for every lane. Daily median: 3–8 minutes.
- **Measurement** (ANA Impl): two twins per game (gallery twin, no capabilities; lab twin with `db` + `user`). Telemetry T0 local `pz.tm.v1` → T1 `data/users/{self}` → T2 opt-in shards `tm_agg/<YYYY-MM>.s<k>` → T3 owner's-Claude roll-ups; a copy-owner feature (`CONFIG.telemetry`). Difficulty: solver grade as prior, static `d` in `puzzles.json`, on-device skill, offline re-rating. Reuse/view is the health signal (GRO Impl E; CAL §H).
- **Input and IDs** (BIC Impl): arrows/WASD, Enter/Space, Z undo, Y redo, R restart (undoable), Esc menu. Every instance shows an ID: `PZLink` for curated boards, a versioned seed (`#nono-10x10-g3-s8f3k2q`) for generated ones. Daily frame: number, date, credit, three tiers with an Easy "toehold".
- **AI roles** (AIN §9.3): calls/session: judge 0–15, parser ≤20, hint rewriter 0–10, theme generator 1–3 (`default` tier), persona voice 10–30, commentator 1. Each role has a contract, validator, memo and fallback. Flagship AI feature: "Make your own" `CONFIG` + `VERIFY`. Evaluate ~200 near-miss answers before publishing.
- **Operations** (CAL Impl): tiers Flagship/Seasonal/Lab, packaged as a monthly Issue and a twice-yearly Anthology. Units New 6–12 h, Variant 2–4 h, Drop 1–2 h, Issue 3–5 h [assumption]. Rhythms R1 1–2/week, R2 3/week (default), R3 5; scale up after 4 clean weeks, down when the buffer is under 2 weeks. Gates G0–G9; a New gets ≥3 human playtesters plus a fresh Claude session; maker, editor and tester are separate sessions. One backlog file, IDEA→…→KEEP/RETIRED; ≥70% evergreen in READY; date-locked work starts ≥8 weeks ahead. Shelf: ≤80 profile artifacts + 10 Seasonal + 10 Lab; one weekly update session.
- **Growth** (GRO Impl): owned channels first (newsletter, Discord) and a private soft launch. Show HN only for a new mechanic, Sunday or early Monday UTC, author online 6–8 h. First 90 days: 4–6 polished templates, then one a week plus a flagship daily.

---

## 5. Reusable assets inventory

| Asset | Contents | Status |
|---|---|---|
| `research/product/best-in-class-web-puzzles.link.js` | `PZLink` `encode`/`decode`/`isSafeHashName`; checksummed IDs, 19–365 characters | Self-test passes (re-run here 2026-12-10) |
| `research/product/best-in-class-web-puzzles.audit.js` | Playwright first-contact audit (QB1/QB4/QB19), works on `file://` pages | Fixed in verification; needs `NODE_PATH`; not re-run here |
| `research/product/player-psychology-retention.code.js` | `PZPsych`: `createDifficultyPicker` (`next`, `record`, `setLane`, `coverage(pool, playedIds)`, `toJSON`), `createStuckDetector`, `dailyGreeting`, `pSolve`, `difficultyFor`, `LANES` | Self-test passes (re-run here); 2 bugs fixed |
| `research/product/use-cases-workplace-education-gifts.code.js` | `encodeGift`, `decodeGift`, `sanitizeGift`, `checkWordPack`, `parseLine`, `normAnswer`, `b32encode`/`b32decode`, `check4` | `--test` passes (re-run here); 4 bugs fixed |
| `research/product/market-and-genres.steam-measure.py` | Steam tag counts, release years and review totals | Reproduced in verification |
| ANA "Compact JS sketch" (`TM`) | `boot`, `ev.*`, `arm`, `flush`, `report`, `shown`, `setOptIn`; `db` rules in §5.2; simpler `tm_in/<fid>` alternative | Tested against a mock only, not on the platform |
| AIN §9.3 judge skeleton | `norm`, `judge`; needs `HIDE_FEATURE_CODES` from the `algorithms/deduction-and-ai-native` companion | Node-tested with mocks (19 assertions) |
| Specs | BIC §10 hash snippet; USE §10 schema; PSY §B `PSYCH`; CAL §E YAML card; GRO §6.3 share formats; PSY §11 copy table; PSY §C 20-item critic checklist | Written |
| Proposed, not built | `seedLink`, `InputMap`, `GoalLine`, `RulesCard`, `ProvenanceLine`, `ArchiveGrid` (BIC); `qr`, `brandkit`, `hostmode` (USE); `VERIFY` (AIN) | Not built |
| External data | Lichess export (CC0, analysis only); LDNOOBW blocklist (CC BY 4.0); GloVe (PDDL); `qrcode-generator` 2.0.4 (MIT; keep the DENSO WAVE notice; vendor it) | Referenced, not shipped |

---

## 6. Conflicts and corrections

1. **Notifications.**
   - ANA §8 (and `game-feel-and-ux.md`): artifacts can't notify.
   - PSY §5.2 (verified): installed `desktop` apps can notify, and set a badge, but only while the app is running.
   - PSY is right.
2. **Link in the share string.**
   - GRO §6.3: end with a URL line "which the player can toggle off", so on by default.
   - PSY P13: `link:'optIn'`. Wardle omitted the URL.
   - Undecided.
3. **Target solve rate.**
   - ANA §4.4: 0.7–0.8 [assumption].
   - PSY §2.2: 0.92, 0.80 and 0.60 by lane, with 0.92 as the default.
4. **Skill model.**
   - ANA §4.4: logistic Elo with U(n) = a/(1+bn), a = 1, b = 0.05.
   - PSY §3.3: a base-10/400 MAP fit. PSY's first version, a plain Elo update, misjudged a 2,000-rated player by a median of 524 points in the Relaxed lane.
   - Pick one [inference: PSY's is simulation-tested].
5. **Hints.**
   - ANA: hints and help lowered performance, so test them.
   - PSY P18: offer hints when the player is stuck.
   - BIC §8: players demand an answer button.
   - Compatible if hints are offered rather than forced, tiered, and labelled "nudge" [inference].
6. **"Make the first level as easy as possible."** ANA's verification calls it untested (Lomas 2013). PSY P1 also cites Lomas 2017's blind-assignment result. Cite the 2017 study.
7. **Time budget.**
   - MKT: 2–6 minutes per puzzle.
   - PSY: a 3–8-minute daily.
   - USE: gifts 10–15 minutes, at most about 1 hour.
   - The source data also disagree: CrazyGames' 30-minute browser average vs Poki's survey answer of 11–20 minutes.
8. **Remix test.** BIC QB28: 3 standard remixes. CAL G8 and the roadmap (§7): at least 4 of 5 requests.
9. **Playtest bar.** CAL G7: fun > 2.5 of 5 (Puzzled Pint). The roadmap's §7 Definition of Done: average ≥ 4/5, and CAL says the DoD stays the release bar.
10. **Editable block.** GAL uses `CONFIG`/`CONTENT` with `CUSTOMIZE:` comments; USE `content.json` (`puzzle-template/1`); AIN `CONFIG` plus `VERIFY`; PSY `PSYCH`. Unify them.
11. **"Diamond" nonograms.** GRO §3.3 presents them as AI content that HN spotted. BIC's verification found they were hand-drawn. The lesson is triviality, not provenance.
12. **Volume.** CAL R3 allows 5 releases a week and treats theme Variants as new artifacts. GAL says "One great template beats ten variants", and GRO and itch.io call reskins spam [inference: only variants with a different ruleset should become new artifacts].
13. **Market corrections** (MKT verification): the arrow wave faded rather than led; the block leader is back at #2, not declining; +13–20% growth does not hold on every tracker (AppMagic +7.6%); the 2026 download rise is only in ST's Q3 data; the CrazyGames genre split is unverified.
14. **HN numbers.** The "I made" lift was cut from 3.2× to 2.5–3×. Best time: the Daniel King Show HN dataset (GRO [S9]) says Monday 00:00 UTC; GRO's puzzle subset says Sunday.
15. **Wordle trademark.** GRO: an "application". CAL's verification: registered (US Reg. 8,007,319, 2025).
16. **Smaller verification corrections:** local storage is "storage" under ePrivacy Art. 5(3) (ANA); JSON-escaping is weak "delimiting", the <2% attack figure came from datamarking/encoding (AIN); Tatham's collection does save preferences (BIC); Nov 2026 GDC survey 2,600+ (PC Gamer) vs 2,300+ (Eurogamer); MGWCC #1,000 ≈ Jul 30, 2027, not Aug 6; Nowruz 2027 is Mar 21, not Mar 20.

---

## 7. Open questions and gaps

1. **Explore curation.** What is on Everyone now, how picks are made, and whether `claude:search` matters. GAL calls the contents of Everyone the single most decision-relevant missing fact (GAL OQ1–2; CAL OQ1; GRO OQ2).
2. **Plan continuity.** Adding or updating profile items needs Ultra, but its price and launch date are unknown, and the Drop model has no fallback if updates are blocked (CAL Gaps; GAL Impl 8).
3. **Frame behaviour, needs probes** (ANA OQ5; BIC OQ3–4; USE OQ1; PSY OQ5): does `localStorage` persist in Explore previews, mobile and signed-out views; does `visibilitychange` fire; does `location.replace` update the address bar and "Copy link"; how long can a hash be (gift links reach 1,800 characters) and does it survive Explore, mobile and copies?
4. **CDN scripts.** Does a cdnjs script count as "connect to other websites", which blocks "Anyone with the link"? Untested (USE §5.4). If yes, every template must inline its libraries [inference: high impact].
5. **Copies.** Do copies keep capability declarations, thumbnail and `claude:search`? Is the copier `isOwner()`? Does `sample` work in Free/Pro copies? (ANA OQ4; GRO OQ3; AIN OQ1; USE OQ4).
6. **Reach.** Can EU/UK visitors open direct links? Do links unfurl in Slack/Teams? Do school filters block artifacts as AI tools? (GRO OQ1; USE OQ3, OQ5).
7. **Counters and db** (ANA OQ1–3): are views unique; do auto-played previews count; does the lease merge hold under load; what does `can("data.write")` return per audience?
8. **Calibration by playtest:** lane targets, stuck thresholds, opening ritual, days-played vs run length, whether an "AI-assisted" label triggers the belief penalty (PSY OQ1–5; AIN OQ6). No public completion/hint/share benchmarks exist for web puzzles (ANA §2.1).
9. **Operations:** safety-check duration on updates; do "Based on" links survive profile removal; tester recruiting (CAL OQ2–3, OQ7).
10. **Legal:** ePrivacy for T0/T2 telemetry; prize law; trademark checks ("Sokoban", "Mahjong", Atari titles, the mine-deduction name); licences for embedding-derived rank tables; visitor-made content on a featured artifact (USE OQ2, OQ8; AIN OQ5).
11. **Market blind spots:** IAP for logic grids, trivia, jigsaw, match-pair; ad revenue per sub-genre; Reddit's live rules; short-video evidence; teacher demand for maths puzzles (MKT, GRO, USE Gaps).

---

## 8. Where to read more

| Need | Go to |
|---|---|
| Explore/profile mechanics, timeline, HN data | GAL §2.1–2.3, §12–13 |
| AI role contracts, judge code, safety, concept cards | AIN §7.4–7.6, §8.4, §9.1–9.4 |
| Data access, metrics, telemetry + JS, A/B, feedback, never-collect | ANA §1–8, "Compact JS sketch" |
| Exemplars, HN complaints → fixes, QB1–QB28 | BIC §1–8, §11 |
| Series, units, rhythms, gates, backlog, 2027 calendar | CAL §1–9, §A–§I |
| Channels, Show HN, share formats, launch checklist, spam | GRO §1, §3, §6, §10, Impl C–F |
| Trackers, sub-genres, demographics, Steam | MKT §1–2, §4–5, §7 |
| Lanes, daily ritual, streaks, hints, claims, P1–P22, critic checklist | PSY §1–11, Impl A–C |
| Share matrix, gift link, prices, template contract, ranked concepts | USE §2–8, §10–11 |
