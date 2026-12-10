# SYNTHESIS: the @puzzle publishing plan

_Decision document · 2026-12-10 · Built from the eight digests in `research/synthesis/`, the original reports where cited, `core/API.md` and `YOL-HARITASI.md`, then **finalized with the four gap-fills** (`research/synthesis/gap-1.md` … `gap-4.md`, each with its own code and logs). It makes decisions. Where sources disagree, it picks one answer and says why (§10 for contradictions the gap-fills raised, Appendix A for the earlier ones). What is still open is in §11._

**Confidence labels.** **H** = measured, re-run or read from a primary source. **M** = interpreted, strong secondary source, or an editorial score. **L** = inference or a snippet. **[D]** marks a decision this document makes. Every matrix score is an editorial judgement (M) built on the evidence in its "Basis" cell.

**Source keys** (each points to a section of a report, or to the digest that summarises it):

| Key | File | Key | File |
|---|---|---|---|
| CAP | platform/capabilities-and-rules.md | PDT | design/puzzle-design-theory.md |
| PER, RT, ROOM, AI, EQA | platform/probe-persistence, probe-runtime, probe-room, probe-ai, emulator-qa | GFX | design/game-feel-and-ux.md (+ .sfx.js, .ux.js) |
| REMIX | platform/remix-architecture.md | PTH, VAD | design/procedural-theming.md, visual-art-direction.md |
| NF | platform/native-features.md | HPE | engineering/html5-puzzle-engineering.md |
| TYP | platform/types-and-explore.md | A11Y, QA, LIB | engineering/accessibility.md, qa-automation.md, libraries-and-cdn.md |
| LEG | legal/ip-trademarks-licensing.md | MKT | product/market-and-genres.md |
| NLS, SRL, PLC, STP, WP, DED | algorithms/ reports + code folders | PSY | product/player-psychology-retention.md |
| ALG | synthesis/digest-algorithms.md | BIC (QB1–QB28) | product/best-in-class-web-puzzles.md §11 |
| LM, WT, SV, BC | atlas: logic-math, word-trivia, spatial-visual-memory, board-card-classics | CAL | product/content-strategy-calendar.md |
| PM, SM, NM, KE | atlas: physics…, social-multiplayer, narrative-meta-progression, kids-education | USE | product/use-cases-workplace-education-gifts.md |
| API | core/API.md | GRO, GAL, AIN, ANA | product/creator-growth, ai-galleries-landscape, ai-native-games-2026, analytics-feedback |
| YOL | YOL-HARITASI.md (roadmap) | GF1–GF4 (gap-fills; not the CAL gates G0–G9) | synthesis/gap-1.md (crossword layout builder), gap-2.md (Lantern Beds solver kit), gap-3.md (in-page keyboard and phone layout budget), gap-4.md (page and core size budget) |

---

## 1. Executive summary

**The bet [D].** @puzzle publishes **single-file puzzle templates** with two properties. A signed-out stranger can play them completely. A stranger's Claude can remake them by editing one `CONFIG` block. We win on craft, not volume: one rule in one frame, every puzzle machine-verified, calm defaults, and original names and looks. AI stays behind the scenes: **code decides, Claude describes**.

**Why.** The public audience gets no platform capabilities (no `sample`, `db` writes, `room` or `tts`), and only a single `index.html` started for signed-out viewers in the emulator. So the game itself is the product, and "Make your own" is the AI moment (Findings 1–2, 5). Demand sits in tiny daily logic grids and "my list in, puzzle out" makers (Findings 6, 14). The 2026 glut punishes reskins and AI branding (Findings 9–10).

**What we build first [D].** Two pipeline proofs:
- **Lantern Beds — a star-placement grid** (LOGIC; matrix #1, 92.0). It proves the grid engine, the stored daily, the solver-driven hint ladder and the phone layout. Its solver kit now exists and is tested: step trace, hint sentences, repair messages, givens and five verified tutorial boards (GF2).
- **Crossing Notes — a crossword from your own words** (WORD; matrix #5, 84.0, and the top workplace/classroom/gift use case). It proves the on-screen keyboard, list-to-layout generation, word-pack validation and paste-able puzzle codes. Its layout builder now exists: 0 validator failures in 22,400 builds (GF1). The keyboard and phone layout were measured in the frame emulator (GF3).

Both are built Dec 14–27 2026, soft-launched privately Dec 28–Jan 3, and published from **Mon Jan 4 2027**.

**Launch slate, in order (12 weeks, 6 engines):**
1. Lantern Beds
2. Crossing Notes
3. Loom Logic (picture logic)
4. Word Orchard (word search)
5. Casebook Grid (logic-grid case)
6. Kindred Cards (match pairs)
7. Snapshot Shuffle (photo tiles, Lab)
8. Trailmark (number trail)
9. Lockbox Trail (escape kit)
10. Beam Garden (mirrors)
11. Courtyard Shuffle (sliding block)
12. Parcel Pack (packing)

Cadence is R1 (1–2 releases a week) for weeks 1–6. From week 7 it becomes R2 (Mon Drop / Wed New / Fri Weekend) if the Ready buffer holds ≥3 weeks (§5).

**Six engines** carry 53 of the 57 scored concepts: E1 Grid Logic, E2 Path & Line, E3 Move & Slide, E4 Pieces/Cards/Images, E5 Word, E6 Case/Campaign/Deck. All six are proven in the first 12 releases, so later work is mostly 2–4 h Variants and 1–2 h Drops (§4).

**Release bar.** 68 testable checks in 10 groups (§7). This becomes the `puzzle-critic` rubric. The gap-fills changed 15 of the checks (9, 17–19, 23, 24, 30, 35, 37–40, 47, 58, 65) but added none.

**Top risks.**
- Discovery is curated and needs an Ultra profile.
- Production-frame behaviour is known only from the emulator: multi-file, hash, copies, `ui` claims.
- Page size. `core/src` was 180,458 bytes raw at 13:14Z (it was 164,384 that morning). No build reaches the old 66 KB / 150 KB limits. The budget is now set by what a remixer's Claude has to read: page ≤300 KiB, core inline build ≤160 KiB (GF4). Whether remixes still pass on a ~250 KiB page has not been tested.
- No trademark search has been run on our coined names.
- Nothing has been timed on a real phone. Every phone figure is CDP CPU throttling, and that throttling does not reach Workers (GF2) (§8).
- Crossing Notes capacity is a letter budget: about 55 letters on a phone (11×11), 72 with zoom (13×13). Some lists cannot be laid out in any box up to 15×15 (GF1, GF3).

**Next 10 working days [D].**
1. Fix core gaps C1–C11 (§4.3), including the inline build and its banner (C3, C10) and shell density modes (C8).
2. Run G0 name searches for all 12 working titles and log them.
3. Port the GF2 kit and the GF1 builder into the two prototypes. Regenerate every golden with `PZ.rng.create`, not the research `makeRng` (GF1 E11). Build Lantern Beds, then Crossing Notes, against §6 and §7.
4. Run the fresh-Claude remix test on both. Include the base-versus-full-page A/B from GF4 §7 Q1.
5. Decide the Ultra account and username by Dec 21.
6. Start the Valentine's Seasonal Variant spec by Dec 20, the CAL 8-week rule for date-locked work.

---

## 2. What we learned: the 15 most consequential findings

| # | Finding | What we do about it [D] | Source | Conf. |
|---|---|---|---|---|
| 1 | **Public viewers get zero capabilities.** In the emulator, signed-out (`anon`) viewers got `null` from every `claude.use()`. View-only viewers got `null` for `sample`, `room`, `downloads`, `assets` and `tts`, and every `db` write was refused. Docs: Explore viewers "can't ask Claude … download files, use live features, save changes, or comment". | Every template is complete offline with no capabilities. Capabilities are T2 extras behind null-checks. Render first, light up later (`use()` "can take 60+ s"). | digest-platform TL;DR 1, 4; TYP B10; PER A1; CAP 2.0.1 | H |
| 2 | **Only a single self-contained `index.html` started for signed-out viewers.** Multi-file variants (`content.json`, `thumb.png`, `core.js`) failed 3 of 3. The start position is the poster and the gallery thumbnail. | One file, core inlined, no `thumb.png`. The first frame is designed as the thumbnail. | PER A30; REMIX F4; PTH/VAD (digest-design §poster) | H (emulator; production unverified) |
| 3 | **The hash is the only URL channel.** A plain `#name` of `[A-Za-z0-9-_.~:]`, ≤128 chars, reaches the frame. Anything else arrives empty. The frame cannot read its own address. Measured USE gift links ran 295–810 chars, and the encoder allows up to 1,800, so they do not fit. | Hash only for payloads ≤120 chars (seeds, `PZ-…` challenge codes, 10×10 pictures, painted 8×8 boards). Everything longer travels as a paste-able text code. | ROOM H2–H3, H6; USE `encodeGift` (maxLen 1800) | H (emulator) |
| 4 | **Discovery is curated and gated.** Explore "Everyone" is hand-picked, has no application process, is noindexed, and is web/desktop beta only (no mobile, no EU/UK). A profile needs Ultra and holds ≤100 artifacts in 20 collections, with a safety check on every update. | Growth starts from owned channels and a private soft launch. Most output is Drops into long-lived artifacts. Ultra is a named dependency (§8). | TYP B3–B4, B10; GAL §2.2; GRO §7.1; CAL §10 | H |
| 5 | **A remix convention exists and partly works.** The page runs `<title>` → `claude:search` → REMIX GUIDE → `var CONFIG` → ENGINE, with `check()` and "Copy for Claude". In the author-run v1.0 test, 2 of 3 remixes passed first time. The error box turned a broken publish into a one-line diagnosis. The v1.1 fixes were not re-tested with a fresh Claude. | Adopt the REMIX F3 shape in core and every template. The fresh-Claude 10-request test is a release gate (§7 check 55). | REMIX TL;DR, F2–F10 | H (upper bound: the author ran the test) |
| 6 | **Demand sits in tiny daily logic.** NYT Pips had 612M plays in 2025, and 6 of 9 LinkedIn games are logic games. Mobile installs go to block, sort, arrow and one-per-region grids. Match-3 and merge need metagames an artifact can't carry. | Lead with unique-solution logic grids. Skip match-3 and merge sagas. | MKT §3, §5–8; digest-product TL;DR 3 | M–H |
| 7 | **The audience skews older and female.** 71% of US females play puzzles regularly vs 49% of males, as do 74% of Boomers/Silent. Competition is the motive that falls most with age. | Calm, untimed defaults. Results lead with personal history. Pressure is opt-in. | MKT §4; PSY §1.2 | H |
| 8 | **Retention without accounts has a known recipe.** A local-date daily, then "done for today". "Days played in the last 30" as the headline. Autosave with Continue first. Lanes that start at Relaxed. Hints offered, never forced. An opt-in spoiler-free share. No streak-loss copy, no brain claims. | Build it into core (`state`, `shell`) and the quality bar (§7 OB, MD). | PSY Impl A; NM §3; KE TL;DR | M–H |
| 9 | **Craft is the moat.** About 1% of 2026 puzzle Show HNs reached 100 points, and 0 of 75–89 with AI in the title did. 144 HN stories linking Claude artifacts had a median of 2 points; the best (73 points) was called "a tech demo". | No volume play. Apply the QB1–QB28 release bar. Launch posts are hand-written. Show HN only for a new mechanic. | GRO §3, §10; GAL §2.3; BIC §11; digest-product TL;DR 4, 9 | H |
| 10 | **Players punish AI they believe in.** Steam recommends gen-AI-disclosed games at 68.4% vs 86.3% for procedural ones. Players can't spot AI levels (53%, chance level), yet rate levels they *believe* are AI-made as less fun. | "Code decides, Claude describes." Never market "AI-generated puzzles". AI only rewords hints and drafts text, and code verifies it. | AIN §3; NF F1; DED TL;DR | H |
| 11 | **Verified generators exist for about 20 families.** One pipeline: seed → plant → clues → uniqueness (counter capped at 2) → thin → two-sided tier check. 24 test runs passed. Generation takes ≤ ~50 ms on desktop for the sudoku family, nonogram, no-guess mines, one-star placement, pair paths, loops, toggles, mazes, packing, beams, merge, block-fit, logic grids, the code-breaker and seven word mechanics. | The matrix weights generator readiness at 15. The first nine slate items all have tested generators or validators. Rare tier bands cost more than "~50 ms" suggests: Lantern Beds Expert (8×8, T5) needs about 100 attempts, with p95 98.7 ms on desktop and 454 ms at 4× throttle (GF2 §8). So rare bands run off-thread with a stored fallback. | ALG TL;DR 1–3, §5; GF2 §8 | H (Node, desktop) |
| 12 | **Naive generation and clue-count grading fail.** 16–28% of random nonograms are ambiguous, and ~1% are unique but beyond line logic. Sudoku givens correlate with solve time at r ≈ 0.25–0.27; the hardest technique needed reaches 0.70–0.86. Minimum moves predicts traffic-jam time (0.90) but not box pushing (0.41). No tier has been calibrated on players. | Check uniqueness and no-guess separately. Grade by technique. Calibrate tiers with playtests (§6 DoD). | PDT §4, §9.2; NLS §5.2; PLC §1.2 | H |
| 13 | **Names and looks carry the legal risk, not rules.** *Tetris v. Xio* (2012) found a same-rules, same-look clone infringing. NYT holds marks and won its WORLDLE opposition on 4 Nov 2026. A Dutch court held "net als in Memory" infringing. Tatham's puzzle names are other parties' marks. There are six look traps. | Coined name plus a generic subtitle, searched the same day. No third-party names on any surface. For trade-dress genres, change the presentation **and** add a rule. | LEG §1–§4, §7 | H/M |
| 14 | **Outside the gallery, the core demand is "my list in, puzzle out".** Classrooms work teacher-device-first, workplaces through org copies, and gifts sell the reveal plus a keepsake. The top scored concepts are the Word-List Puzzle Studio, the Escape Kit and the Personal Crossword Gift (100 each). | Every content template ships an in-page builder. Crossing Notes is a prototype. Lockbox Trail is in the slate. | USE §2, §11 | M |
| 15 | **Phones decide the board, and nothing has been timed on a phone.** 328 px is usable at 360 px wide: 44 px cells fit 7 columns, 24 px cells fit 13. Per-cell `pointerenter` painted 1 of 10 cells under touch. The artifact frame is shorter than the window, and it changes after load: at 360×640 it is 592 px, and on an anon first visit it shrinks to 551 px about 0.35 s after ready, when a 41 px banner appears (GF3). With a 144 px in-page keyboard, height limits the cell size, not width. Every timing is Node or headless desktop Chrome. | Phone lanes use ≤8 columns for tap boards. Letter-entry boards use 11×11 at 29 px. One capture listener per board. Layout re-fits on every `resize`. One real-device timing pass before public launch (§9 U5). | HPE §2.2, §3; A11Y §7; ALG TL;DR 9; digest-engineering TL;DR 10; GF3 TL;DR 1–7 | H (geometry, emulator); gap (phones) |

---

## 3. Opportunity matrix

### 3.1 Criteria, weights and why

`Total = Σ(weight × score) / 5`, so the range runs from 20 to 100. Scores are 1–5 (5 is always the good end).

| Criterion | Key | Weight | Why this weight | 1 means … / 5 means … |
|---|---|---|---|---|
| Player demand & familiarity | Dem | **15** | No demand means no players. Demand evidence is strong for some families (Finding 6) and weak for many. | niche, rule unknown / proven mass daily or install demand |
| Gallery wow & thumbnail appeal | Wow | **10** | Explore is hand-picked by unknown criteria and auto-plays previews. Our only thumbnail is the start position (Finding 2). Matters, but it can't be measured, so it gets less weight than demand. | text-only or blank start / striking, readable start position at card size |
| Remixability | Rmx | **15** | "Make your own" is the platform's template mechanic, and "my list in" is the core outside demand (Findings 5, 14). YOL gives remix 20%; we use 15 because remix success is still unproven (REMIX F10). | content entangled with code / new skin and new content by editing CONFIG only, validated |
| Generator/solver readiness | Gen | **15** | Verified generation is the binding constraint (ALG, LM TL;DR 1). Without it, a template ships broken puzzles (Finding 12). | none / tested code in `research/algorithms/` with uniqueness and tiers |
| Legal risk (5 = safest) | Leg | **10** | Also a **gate**: Leg ≤ 2 never enters the slate unless the concept adds a new rule and a new presentation (LEG §7 item 4). | live mark or trade-dress trap / generic genre with clear names |
| Build effort (5 = cheapest) | Eff | **10** | Capacity is one weekly New at most (CAL). Reuse matters. | new engine plus heavy UI / reuses an engine, small UI |
| Native-feature leverage | Nat | **5** | Most native features reach only T2 (owners, orgs, copy owners). Features that reach T0 (file input, seeds, daily) score higher. | none / several, including ones that reach T0 |
| Tier reach | Tier | **10** | Public viewers get nothing (Finding 1). Most concepts score 5, so this works as a floor that penalises capability-dependent concepts. | needs capabilities / fully works signed out |
| Replay depth | Rep | **10** | A 100-artifact profile cap means each artifact must live long and be fed by Drops (Finding 4). | one-shot / endless dailies with lanes |

**Not weighted.**
- YOL's "competition gap" is not a task criterion. It is used only as a slate tiebreaker in §5, and it is why Nine Rooms is not in the slate.
- Concepts that need live `room`/`db` (co-op, leaderboards) were scored only in their T0/T1 forms.

**Engine column.** E1 Grid Logic · E2 Path & Line · E3 Move & Slide · E4 Pieces, Cards & Images · E5 Word · E6 Case, Campaign & Deck · `board` = board/card classics (deferred engine) · `other` = programming/physics (Lab only). Rows with the same engine share one engine (§4).

### 3.2 The matrix (57 concepts, sorted by weighted total)

All names are **working titles**. Each is an own coinage plus a generic subtitle, and none has been searched yet (G0, §7 check 10). No row uses a trademarked name. The "Basis" cell cites the evidence; third-party names appear there only as trap warnings.

| # | Concept (working title — generic subtitle) | Mechanic family | Closest generic genre | Engine | Dem | Wow | Rmx | Gen | Leg | Eff | Nat | Tier | Rep | **Total** | Basis |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 | **Lantern Beds** — star-placement grid | placement under row/column/region + no-touch constraints | star placement (one per row, column, region) | E1 | 5 | 4 | 4 | 5 | 4 | 5 | 4 | 5 | 5 | **92.0** | starbattle.js unique+T1-T5; gap-2 lantern-kit: trace, hint rungs, suggestRepair/autoRepair, givens, 5 verified tutorials; MKT §6-7 one-per-region grid #7 Nov 2026 |
| 2 | **Loom Logic** — picture-logic grid with draw-your-own | line clues -> shaded picture | nonogram | E1 | 4 | 4 | 4 | 5 | 5 | 4 | 4 | 5 | 5 | **89.0** | nonogram.js line-solvable, minimalGivens, adaptPicture; 10x10 picture fits a 128-char hash |
| 3 | **Snapshot Shuffle** — your photo as a tile puzzle | swap or slide tiles to rebuild an image | photo jigsaw / sliding tiles | E4 | 3 | 5 | 4 | 5 | 5 | 4 | 5 | 5 | 3 | **85.0** | NF F9 rank #1 (240), file input works signed out; tiles.js parity; jigsaw.js |
| 4 | **Word Orchard** — a word search from your list | find listed words in a letter grid | word search | E5 | 4 | 2 | 5 | 5 | 5 | 5 | 3 | 5 | 3 | **85.0** | makeWordSearch fixed in WP VL; remix-mini word hunt: 2/3 author-run remixes passed first time (REMIX F10) |
| 5 | **Crossing Notes** — a crossword from your own words | answer entry with crossing letters | freeform (criss-cross) crossword | E5 | 5 | 4 | 5 | 4 | 5 | 3 | 4 | 4 | 3 | **84.0** | USE §11 #3=100; gap-1 cn:g1 builder: 0 validator failures in 22,400 builds, letter-budget lanes; gap-3 keyboard measured; clue uniqueness not provable |
| 6 | **Trailmark** — a number-trail path | one path through every cell, numbers in order | number trail (Hamiltonian path) | E2 | 5 | 3 | 3 | 5 | 4 | 4 | 3 | 5 | 5 | **84.0** | numberpath.js unique (capped DFS), 6x6 ~2 ms; ZIP is a LinkedIn mark (legal §3) |
| 7 | **Casebook Grid** — a logic-grid case | attribute matching from clues | logic grid (zebra) | E6 | 4 | 3 | 4 | 5 | 4 | 3 | 4 | 5 | 5 | **83.0** | generateZebra 1.7 ms unique+irreducible, gradePuzzle, hintFor (DED §1) |
| 8 | **Nine Rooms** — a number-place grid | Latin square with boxes | sudoku-style number place | E1 | 5 | 2 | 3 | 5 | 4 | 4 | 4 | 5 | 5 | **83.0** | sudoku.js technique tiers; crowded; "Number Place" for Japan-facing text |
| 9 | **Beam Garden** — a mirrors-and-light puzzle | place or rotate mirrors to route beams | laser/mirror puzzle | E1 | 3 | 5 | 3 | 5 | 5 | 4 | 3 | 5 | 4 | **82.0** | beam.js rotate <1 ms, place 8x8 6 ms, unique |
| 10 | **Hedge Maze** — a seeded shape maze | find the path | maze | E2 | 3 | 3 | 4 | 5 | 5 | 5 | 3 | 5 | 3 | **81.0** | maze.js 8 algorithms, perfect by construction |
| 11 | **Kindred Cards** — a match-pairs game with a true par | flip two, keep pairs | match pairs (face-down pairs) | E4 | 4 | 3 | 5 | 4 | 4 | 5 | 2 | 5 | 3 | **81.0** | exact perfect-memory par DP (SV H1, verify.js memory); "matching" 48% of 50+ is a broad category incl. tile games (MKT §4); KE G3 Match-Up fit 5 |
| 12 | **Parcel Pack** — a polyomino packing puzzle | fit every piece into a region | polyomino packing | E4 | 3 | 4 | 4 | 5 | 5 | 3 | 3 | 5 | 4 | **81.0** | polyomino.js unique packing <=8 pieces, region painter verdicts (STP §3) |
| 13 | **Ribbon Pairs** — a pair-paths puzzle | connect matching ends without crossing | pair paths | E2 | 4 | 4 | 3 | 5 | 3 | 4 | 3 | 5 | 5 | **81.0** | pairs.js frontier-DP unique; avoid neon pipes on black, not "Color Link" |
| 14 | **Means and Motive** — a mystery case file | pick the culprit with means, motive and opportunity | single-case mystery | E6 | 4 | 4 | 4 | 4 | 4 | 3 | 4 | 5 | 4 | **80.0** | generateCaseFile, checkAccusation (DED §3.5); Murdle is a mark |
| 15 | **Rooftop Lines** — a towers puzzle | Latin square + sightline clues | skyscrapers / towers | E1 | 3 | 3 | 3 | 5 | 5 | 4 | 3 | 5 | 5 | **80.0** | variants.js generateSkyscraper <=5x5 live |
| 16 | **Sum Cellar** — a cage-math grid | Latin square + arithmetic cages | cage arithmetic (Mathdoku) | E1 | 4 | 3 | 3 | 5 | 3 | 4 | 4 | 5 | 5 | **80.0** | cages.js tested; Tatham-provenance notice unresolved (legal conflict 9) |
| 17 | **Lockbox Trail** — an escape-room kit | answer-gated locks feeding a final meta | escape room / puzzle hunt | E6 | 5 | 4 | 5 | 3 | 5 | 2 | 4 | 5 | 2 | **79.0** | USE §11 #2=100; NM verify.js DAG engine; PBKDF2 locks; template not built |
| 18 | **Sounding Field** — a no-guess mine grid | number clues locate hidden mines | mine deduction | E1 | 4 | 3 | 3 | 5 | 3 | 4 | 3 | 5 | 5 | **79.0** | minesweeper.js no-guess verified; avoid grey bevel and smiley (legal §3.3) |
| 19 | **Twelve Doors** — a countdown puzzle calendar | one small puzzle per day, date-unlocked | puzzle calendar | E6 | 3 | 4 | 5 | 4 | 5 | 4 | 3 | 5 | 2 | **79.0** | any generator + local date; 12 not 25 (CAL §F) |
| 20 | **Code Hunch** — a bulls-and-cows deduction game | deduce a code from hit/near counts | bulls and cows | E6 | 3 | 2 | 3 | 5 | 4 | 5 | 3 | 5 | 5 | **78.0** | knuthTree, consistentCodes (DED §2); not "Codebreaker" or Mastermind |
| 21 | **Lamplighter Toggle** — a lights-off grid | toggle a cell and its neighbours | lights out | E1 | 3 | 3 | 3 | 5 | 4 | 5 | 3 | 5 | 4 | **78.0** | toggle.js exact minimum presses |
| 22 | **Lesser Rows** — an inequality grid | Latin square + < > signs | inequality grid | E1 | 3 | 2 | 3 | 5 | 5 | 4 | 3 | 5 | 5 | **78.0** | variants.js generateInequality <=6x6 1.4 ms |
| 23 | **Step Words** — a word ladder | change one letter per step | word ladder (doublets) | E5 | 3 | 2 | 3 | 5 | 5 | 4 | 3 | 5 | 5 | **78.0** | ladderBFS + path counts (WP §2.6); Carroll 1879 public domain |
| 24 | **Courtyard Shuffle** — a sliding-block escape | slide blocks to free a target | sliding-block unblock | E3 | 4 | 3 | 3 | 5 | 3 | 4 | 3 | 5 | 4 | **77.0** | slide.js BFS par, makeCodec; avoid red car on grey 6x6 (legal §7.4) |
| 25 | **Pixel Decoder** — a colour-by-code picture | decode cells to reveal a picture | colour by number | E1 | 3 | 4 | 4 | 4 | 5 | 4 | 2 | 5 | 3 | **77.0** | KE F5; trivial verification; kids positioning rule (KE R36) |
| 26 | **Jar Sort** — a colour-sorting puzzle | pour to sort colours | colour/ball sort | E3 | 5 | 4 | 3 | 2 | 4 | 4 | 2 | 5 | 5 | **76.0** | not built (BFS easy); sort +100-176% (MKT §7); needs glyphs |
| 27 | **Letter Grid Hunt** — an adjacent-letter word hunt | trace words through neighbours | letter grid | E5 | 3 | 3 | 3 | 5 | 3 | 4 | 3 | 5 | 5 | **76.0** | trie+DFS <0.3 ms; Boggle dice-tray trap |
| 28 | **Letter Lock** — positional letter deduction | guess a hidden word from letter feedback | hidden-word guessing | E5 | 5 | 2 | 3 | 5 | 2 | 3 | 3 | 5 | 5 | **76.0** | scoreGuess two-pass; WORDLE registered, 4 look elements must change |
| 29 | **Pocket Crossing** — a daily mini crossword | fill a 5x5 from clues | mini crossword | E5 | 4 | 3 | 3 | 4 | 5 | 3 | 3 | 5 | 4 | **76.0** | fillCrossword 27 ms blocked 5x5; clues need authoring + blind solve |
| 30 | **Hands Up Quiz** — a projector quiz show | host reveals questions; room answers | quiz show | E6 | 4 | 2 | 5 | 3 | 4 | 4 | 3 | 5 | 3 | **75.0** | USE §11 #8; deck engine; no device needed (T0) |
| 31 | **Split Clues** — a pass-the-phone logic case | each seat holds clues the others need | co-op deduction | E6 | 3 | 3 | 4 | 4 | 5 | 3 | 4 | 4 | 4 | **75.0** | generateZebra + split check (SM A2, R17); T1 via seed codes |
| 32 | **Line Clear** — an endless block-placement game | place blocks to clear lines | block placement | E4 | 5 | 3 | 3 | 4 | 2 | 3 | 2 | 5 | 5 | **74.0** | blockfit.js fair dealer; Tetris/Block Blast traps (legal §7.4) |
| 33 | **Single Stroke** — a one-line drawing puzzle | trace every edge once | one-stroke (Euler path) | E2 | 3 | 3 | 4 | 3 | 5 | 4 | 2 | 5 | 4 | **74.0** | Euler check trivial; atlas only (LM D2) |
| 34 | **Sort Four** — a category sort with a new rule | split 16 items into 4 groups | category grouping | E5 | 5 | 3 | 5 | 3 | 2 | 3 | 3 | 5 | 3 | **74.0** | validators only; Connections trap needs a new rule (legal rule 11) |
| 35 | **Spoke Words** — a letter wheel | make words from 7 letters, one required | letter wheel | E5 | 4 | 3 | 3 | 4 | 3 | 3 | 3 | 5 | 5 | **74.0** | hivePuzzles offline; honeycomb trap; "Letter Wheel" clear* |
| 36 | **Mate Finder** — a daily chess problem | find the forced mate | chess tactics | board | 4 | 3 | 2 | 4 | 4 | 3 | 3 | 5 | 5 | **73.0** | Lichess CC0 bank, chess.js BSD-2; any final mate accepted (BC A1) |
| 37 | **Free Cells** — open-card solitaire | move cards to foundations | patience | board | 4 | 3 | 2 | 4 | 4 | 3 | 2 | 5 | 5 | **72.0** | dealCols matches FreeCell Solver 1-32,000 (BC C1) |
| 38 | **Old Words Cipher** — a quote cryptogram | crack a letter substitution | cryptogram | E5 | 3 | 2 | 4 | 4 | 4 | 4 | 3 | 5 | 3 | **72.0** | derangedKey ready; PD quote corpus missing (WT gaps) |
| 39 | **Tile Pairing** — stacked tile-matching solitaire | remove free matching tiles | tile-matching solitaire | E4 | 5 | 4 | 3 | 2 | 3 | 3 | 2 | 5 | 5 | **72.0** | not built (BC C14); "Mahjong" name unchecked |
| 40 | **Two-Tone Rows** — a binary puzzle | two symbols, balance and no-three rules | binary puzzle | E1 | 4 | 3 | 3 | 2 | 4 | 4 | 3 | 5 | 5 | **72.0** | not built (SRL gaps); Tango styling to avoid |
| 41 | **Crate Shift** — a box-pushing puzzle | push crates onto targets | box pushing | E3 | 3 | 3 | 3 | 4 | 3 | 4 | 3 | 5 | 4 | **71.0** | boxes.js <=3 boxes live, exact pushes; Sokoban is a mark |
| 42 | **Fence Line** — an edge-loop puzzle | draw one loop around number clues | edge loop | E2 | 3 | 3 | 3 | 4 | 3 | 3 | 3 | 5 | 5 | **71.0** | loop.js tier 1 live; counter checked <=7x7; Tatham pipeline notice |
| 43 | **Gallery Lamps** — a lamp-grid puzzle | lights cover the floor, numbered walls | lamp grid | E1 | 3 | 3 | 3 | 2 | 5 | 4 | 3 | 5 | 5 | **71.0** | not built; "Lamp Grid" clear* (legal §3) |
| 44 | **Sum Slide** — a merge-tiles puzzle | slide to merge equal tiles to a target | merge tiles | E3 | 4 | 3 | 3 | 4 | 2 | 4 | 2 | 5 | 4 | **71.0** | merge.js BFS par; 2048 trap needs a new rule + look |
| 45 | **Domino Ledger** — a domino-placement grid | place dominoes to meet region conditions | domino placement | E1 | 4 | 4 | 3 | 2 | 3 | 3 | 3 | 5 | 5 | **70.0** | not built; Pips 612M plays 2025 (MKT §3); NYT common-law name |
| 46 | **Peg Board Designer** — peg solitaire with a board designer | jump to remove pegs | peg solitaire | E3 | 3 | 3 | 4 | 3 | 4 | 4 | 2 | 5 | 3 | **70.0** | atlas facts only (LM F5, BC F1) |
| 47 | **Arrow Exit** — an arrow-unblock board | tap arrows to slide them off | arrow unblock | E3 | 4 | 3 | 3 | 2 | 3 | 4 | 2 | 5 | 5 | **69.0** | not built; wave faded by Nov 2026 (MKT §7) |
| 48 | **Near Enough** — an estimation quiz | guess numbers; closest wins | estimation quiz | E6 | 3 | 2 | 5 | 2 | 4 | 4 | 3 | 5 | 3 | **69.0** | needs facts with asOf/source (WT R14) |
| 49 | **Meta Hunt Kit** — a mini puzzle hunt | solve feeders, then a meta | puzzle hunt | E6 | 3 | 3 | 5 | 3 | 5 | 2 | 3 | 4 | 2 | **68.0** | NM DAG engine verified; same shell as Lockbox Trail |
| 50 | **Pipe Turn** — a rotate-the-tiles network | rotate tiles to join every pipe | pipe rotation | E2 | 3 | 4 | 3 | 2 | 3 | 4 | 2 | 5 | 5 | **68.0** | not built; Infinity Loop / Pipe Mania traps |
| 51 | **Ferry Lines** — an island-links puzzle | bridge counts between islands | island links | E2 | 3 | 3 | 3 | 2 | 4 | 3 | 3 | 5 | 5 | **67.0** | not built; BRIDGES is a Big Duck mark |
| 52 | **Liar's Row** — a truth-tellers puzzle | who lies, from their statements | knights and knaves | E6 | 3 | 2 | 3 | 2 | 5 | 4 | 3 | 5 | 4 | **67.0** | not built (SAT/brute force small) |
| 53 | **Tide Islands** — an islands-and-walls puzzle | shade water around numbered islands | islands and walls | E1 | 2 | 3 | 3 | 2 | 4 | 4 | 3 | 5 | 5 | **66.0** | not built |
| 54 | **Seven Shards** — a seven-piece dissection | fill a silhouette with seven pieces | seven-piece dissection | E4 | 3 | 4 | 4 | 2 | 4 | 2 | 2 | 5 | 3 | **65.0** | not built; polygon clipping needed |
| 55 | **Second Look** — spot the differences | find edits between two scenes | spot the difference | E4 | 3 | 4 | 3 | 2 | 5 | 2 | 2 | 5 | 3 | **64.0** | SG-EDIT not built; salience floors are guesses (SV OQ) |
| 56 | **Robot Recipe** — an instruction-slot robot puzzle | program moves to reach a goal | programming puzzle | other | 2 | 3 | 3 | 2 | 4 | 2 | 2 | 5 | 4 | **59.0** | PM F1 not built; Lightbot is a mark |
| 57 | **Cup Chute** — a gravity marble run | place parts so a marble reaches the cup | physics contraption | other | 3 | 5 | 2 | 2 | 4 | 1 | 2 | 4 | 3 | **57.0** | physics_sweep partial; 26.5% knife-edge failures (PM experiment) |

_The scorer is `/tmp/claude-0/s/745098434361/scratchpad/synth-final/matrix.js` (the final copy; the first version is `…/synthesis-doc/matrix.js`). It checks that the weights sum to 100 and that every score is 1–5. Scratch paths do not survive a reboot, so the table above is the record._

**Score changes after the gap-fills [D]** (all other scores unchanged):
- **Crossing Notes, Gen 3 → 4** (81.0 → 84.0, #9 → #5). The layout builder `cn:g1` now exists with an independent validator: 0 validator failures and 0 malformed errors in 22,400 builds, and 39/39 tests re-run green here (GF1 E3, E5). It is not 5, for three reasons. It is not yet ported into a page. Its goldens must be regenerated with the shipped rng. And a clue-based puzzle can't be proved unique by code.
- **Lantern Beds, Rmx 3 → 4** (89.0 → 92.0). Hand-made content is now validated *and* repairable. `suggestRepair` fixes every one-slip board with a one-square move (300/300). `autoRepair` fixes 79% of free-hand 8×8 paintings. A `givens` field exists, and the corrected CONFIG sample is unique (GF2 §5–6; re-checked here with `starbattle.countSolutions`). It is not 5, because a free-hand painting is rarely one move from unique: `autoRepair` changes a median of 13 squares at 8×8.
- **Renamed after the name check (§3.5):** Daily Mini Crossing → **Pocket Crossing**, Marble Drop → **Cup Chute**. Code Hunch's subtitle changed from "code-breaker" to "deduction game".

**Engines shared across rows:**

| Engine | Concepts |
|---|---|
| **E1** (14) | Lantern Beds, Loom Logic, Nine Rooms, Beam Garden, Rooftop Lines, Sum Cellar, Sounding Field, Lamplighter Toggle, Lesser Rows, Pixel Decoder, Two-Tone Rows, Gallery Lamps, Domino Ledger, Tide Islands |
| **E2** (7) | Trailmark, Hedge Maze, Ribbon Pairs, Single Stroke, Fence Line, Pipe Turn, Ferry Lines |
| **E3** (6) | Courtyard Shuffle, Jar Sort, Crate Shift, Sum Slide, Peg Board Designer, Arrow Exit |
| **E4** (7) | Snapshot Shuffle, Kindred Cards, Parcel Pack, Line Clear, Tile Pairing, Seven Shards, Second Look |
| **E5** (9) | Word Orchard, Crossing Notes, Step Words, Pocket Crossing, Letter Grid Hunt, Letter Lock, Sort Four, Spoke Words, Old Words Cipher |
| **E6** (10) | Casebook Grid, Means and Motive, Lockbox Trail, Twelve Doors, Code Hunch, Hands Up Quiz, Split Clues, Near Enough, Meta Hunt Kit, Liar's Row |
| **board** (deferred) | Mate Finder, Free Cells |
| **other** (Lab only) | Robot Recipe, Cup Chute |

### 3.3 Sensitivity check (re-weighted with the same scores; H, computed)

| Weighting | Top 5 | Slate items ranked outside the top 15 |
|---|---|---|
| **Chosen** (above) | Lantern Beds, Loom Logic, Snapshot Shuffle, Word Orchard, Crossing Notes | Lockbox Trail 17, Courtyard Shuffle 24 |
| Equal weights | Lantern Beds, Loom Logic, Snapshot Shuffle, then a six-way tie at 82.2 (Beam Garden, Casebook Grid, Crossing Notes, Nine Rooms, Trailmark, Word Orchard) | Kindred Cards 17, Lockbox Trail 20, Courtyard Shuffle 24 |
| YOL-like (Dem 20, Rmx 20, Nat 15, Eff 10, Leg 10, Rep 10) | Lantern Beds, Crossing Notes, Loom Logic, Word Orchard, Lockbox Trail | Parcel Pack 25, Beam Garden 33, Courtyard Shuffle 34 |
| Demand-heavy (Dem 30) | Lantern Beds, Loom Logic, Crossing Notes, Trailmark, Nine Rooms | Courtyard Shuffle 20, Parcel Pack 22 |

_Re-run after the score changes in §3.2 (`synth-final/sens.js`). Ties are broken alphabetically, as in the scorer._

**How to read it.**
- Seven of the first eight slate items rank in the top 12 under every weighting. They are robust. Kindred Cards falls to 17 under equal weights; it holds slot 6 because it introduces E4, serves the classroom match-up use (KE G3) and lands before Valentine's.
- Lockbox Trail is in the slate for the use-case evidence (USE §11 #2).
- Beam Garden and Parcel Pack depend on how much weight wow and generator readiness get.
- **Courtyard Shuffle is the weakest pick.** It is in the slate only to prove engine E3, which unlocks the sort, arrow and merge mechanics, among the highest-demand mobile mechanics (MKT §7). Its named fallback is Nine Rooms (§5.1).

### 3.4 Why some high scorers are not in the first 12 [D]

- **Nine Rooms** (#8) sits in the most crowded genre on the web and gives the weakest thumbnail (Wow 2). It adds no new engine. It is the slot 11 fallback and the first E1 Variant after week 12.
- **Hedge Maze** (#10) has shallow depth and looks kid-only. It becomes an E2 Variant later.
- **Ribbon Pairs** (#13) carries trade-dress risk (Leg 3). It becomes the second E2 template after Trailmark proves the path layer.
- **Means and Motive** (#14) overlaps Casebook Grid. It is a later E6 Variant.
- **Rooftop Lines** (#15) is a crowded Latin-square genre. It is an E1 Variant.
- **Sum Cellar** (#16) is blocked until the Tatham-provenance notice for `cages.js` is resolved (LEG conflict 9). It gets the Pi Day slot in 2028 if needed.

### 3.5 Name check against LEG (final pass)

**Method.** LEG §6's `markHits` lint was copied verbatim from the report (lines 391–427) and run with `timeout 60 node` over four things:
- all 57 titles with their subtitles;
- the mechanic and genre columns;
- §5;
- the two briefs.

Each title was then read by hand against the LEG §3 tables.

**Result.**
- **Titles and subtitles: 0 lint hits.**
- **Genre column: 2 hits, now fixed.** "takuzu" and "slitherlink" were in the closest-genre column. That column now uses only LEG's safe generic names. The same edit removed other names with live marks in some register: numberlink, akari, futoshiki, hashiwokakero, nurikabe and tangram became pair paths, lamp grid, inequality grid, island links, islands and walls, and seven-piece dissection.
- **§5: 1 hit, reviewed and kept.** It is "Memory" inside "perfect-memory par", a technical term in an internal table and not a surface. It is a false positive that LEG flags on purpose.
- **Briefs §6.1 and §6.2: 0 hits.**

**Manual review, three changes [D]:**

| Was | Now | Why |
|---|---|---|
| Daily Mini Crossing | **Pocket Crossing** — a daily mini crossword | LEG §3.1 lists NYT's "The Mini" as a medium risk (common law) and gives "Mini Crossword" as the safe generic. "Daily Mini" in the *coined* part sat too close. The generic subtitle keeps "mini crossword". |
| Marble Drop | **Cup Chute** — a gravity marble run | "Marble Drop" is, to our recollection, the title of a 1997 Maxis puzzle game. That is from memory and was not searched (**L**), but a coined name costs nothing. |
| Code Hunch — a bulls-and-cows code-breaker | Code Hunch — a bulls-and-cows **deduction game** | LEG §3.5 says to avoid "Codebreaker", a Minnesota Public Radio mark. Check 11 adds it to the lint, and "code-breaker" is a hyphen variant the lint would miss. |

The Basis cells still name third-party marks, but only as trap warnings ("ZIP is a LinkedIn mark", "avoid red car on grey 6×6"). They are internal and must never be copied to a surface (check 11). **No title has been searched yet** (G0, check 10, U13). The table above is a screen, not a clearance.

---

## 4. Template families (engines)

### 4.1 Shared skeleton for every engine [D]

- **Page.** One `index.html` in this order: `<title>` → `claude:search` → REMIX GUIDE → `var CONFIG` (REMIX F3) → inlined `pz-core` → ENGINE (pure core with `apply(state, action)`, HPE §1.1) → engine kit → content data.
  - The core block is the release's **inline build**: module headers kept, in-body comments stripped. It sits in `<script id="pz-core">` between GF4 R-6's `== CORE pz-core <ver> inline sha256:<12 hex> ==` and `== END CORE ==` banners.
  - Keeping CONFIG before the core keeps CONFIG error line numbers exact. GF4 E6 found the error box byte-identical between the bare page and the full page.
  - Every REMIX GUIDE gains two lines: "skip the core when reading, never edit it", and "use a whole CONFIG line as `old_text`, because bare keys such as `title:` also occur inside the core" (GF4 §3.2, R-6).
- **Core.** Every game uses `PZ.config.check/guard/ready/qa`, `PZ.rng.seed/daily/code/route`, `PZ.state.history/store/prefs/boot`, `PZ.theme.init/tokens/audit`, `PZ.input.announce`, `PZ.feel.win/ripple/play` and `PZ.shell.init/win/shareText` (API §3). GF4 §1 found both prototypes need all seven modules, so **every template ships one identical core build**.
- **Out of core** (API §6): generators, solvers, uniqueness checks, hint caches, zoom beyond 13×13, AI, fonts and textures. These live in the six **engine kits** below.
  - The skill vendors each kit from `research/` once, adapted to take `rng` as a parameter.
  - **Golden trap (GF1 E11).** `PZ.rng.create` discards 15 warm-up draws, but the research `makeRng` discards 12. The same seed string therefore gives a different stream: only 4 of 19 crossword goldens matched. Every kit's goldens must be regenerated with `PZ.rng.create` before its `GEN` is frozen.
- **Content and capabilities (REMIX F6, NF TL;DR 12) [D].**
  - Content ships in CONFIG, never in `db`. Progress lives in `PZ.state.store`. A fresh copy, a view-only visitor and a signed-out visitor all get the full game.
  - The gallery edition declares no capabilities (check 8). Team features stay behind a documented `rules.teamFeatures: false` switch (NF's `TEAM_FEATURES`): `db` leaderboards, `room` co-op and `assets`. A copier's Claude turns it on and declares the capabilities in that copy.
  - No custom artifact type (REMIX F8): types lose `claude:search`, thumbnails, desktop install and copying from outside the org.

### 4.2 The six engines

| Engine | Covers (matrix ranks) | Game-side kit to build (from research code) | Needs from core | First proven by |
|---|---|---|---|---|
| **E1 Grid Logic.** Square-cell state grids with regions, clues and cycles (empty → mark → fill) | Lantern Beds 1, Loom Logic 2, Nine Rooms 8, Beam Garden 9, Rooftop Lines 15, Sum Cellar 16, Sounding Field 18, Lamplighter 21, Lesser Rows 22, Pixel Decoder 25, Two-Tone Rows 40, Gallery Lamps 43, Domino Ledger 45, Tide Islands 53 | Region-border renderer (thick borders where regions meet). Cell-state cycle with a Mark-mode toggle. Per-unit rule checker with a conflict notch plus one sentence. Hint adapter that turns a solver step trace into the Where/Why/Which/What rungs. The model is GF2's `synthesis/gap-2/lantern-kit.js` (`traceSolve`, `hintText`, `nextHint`, `suggestRepair`/`autoRepair`, `givens`, `bedColouring`); other E1 games copy its step schema. Generators: `shading-region/starbattle.js`, `nonogram.js`, `minesweeper.js`; `number-latin-square/sudoku.js`, `variants.js`, `cages.js`; `spatial-tile-physics/beam.js`; `path-loop-connection-sliding/toggle.js` | `input.grid` (APG grid, `cellLabel`, `keyIntent`, `moveCursor`, `lineSummary`, `cellsOnLine`); `input.pointer` (drag-paint, long-press, right-click); `state.history` with strokes; `state.cells` encodings; `theme` `region-1..8` and `piece-1..6` tokens; `rng.offThread` for >50 ms generation | Lantern Beds (week 1) |
| **E2 Path & Line.** Paths through cells or along edges, drawn by drag or tap | Trailmark 6, Hedge Maze 10, Ribbon Pairs 13, Single Stroke 33, Fence Line 42, Pipe Turn 50, Ferry Lines 51 | Edge/vertex geometry, an SVG path overlay above a DOM grid (HPE §2.1), backtrack-on-drag, and path announcements ("path 12 cells, ends at row 3 column 4"). `numberpath.js`, `pairs.js`, `maze.js`, `loop.js` (notice unresolved) | `input.extendPath`, `input.pointer` with capture and coalesced events, `input.announce`, `state.history` strokes (a whole drag is one undo step) | Trailmark (week 8) |
| **E3 Move & Slide.** Discrete moves with verified par | Courtyard Shuffle 24, Jar Sort 26, Crate Shift 41, Sum Slide 44, Peg Board 46, Arrow Exit 47 | BFS/IDA* par solver run off-thread or precomputed (PLC §12), move animation ≤150 ms, level codec (`slide.js makeCodec`), "moves / par" readout with par proven (QB10). `slide.js`, `boxes.js`, `merge.js`, `tiles.js` | `input.pointer` (drag with axis lock, tap-to-select then tap-to-move), `input.keyIntent`, `state.history`, `rng.offThread`, `feel.pop` | Courtyard Shuffle (week 11) |
| **E4 Pieces, Cards & Images.** Pieces that move, flip, rotate or are sliced from an image | Snapshot Shuffle 3, Kindred Cards 11, Parcel Pack 12, Line Clear 32, Tile Pairing 39, Seven Shards 54, Second Look 55 | Piece model with rotations and snapping. Tap-tap alternative to every drag. Rotate key (R) and button. Image slicing from a local file input (never uploaded). DLX packing (`spatial-tile-physics/dlx.js`, `polyomino.js`); `tiles.js` parity; `jigsaw.js`; perfect-memory par (SV H1); `blockfit.js` | `input.pointer`, `shell` dialogs, `theme` piece tokens, `feel.flip/pop`, `state.store` (images are never stored, only their settings) | Kindred Cards (week 5) |
| **E5 Word.** Letter grids, entries and lists | Word Orchard 4, Crossing Notes 5, Step Words 23, Letter Grid Hunt 27, Letter Lock 28, Pocket Crossing 29, Sort Four 34, Spoke Words 35, Old Words Cipher 38 | **On-screen keyboard** (not in core). Word-data loader (ENABLE as gzip+base64, only when acceptance needs it). Under check 58, inline a per-length list (a 5-letter list is 15.2 KB), never all of ENABLE (296.7 KB front-coded): see §10 row 19. Blocklist scan and re-roll (WP TL;DR 7). `normAnswer`, `checkWordPack`, `sanitizeGift`, `encodeGift`/`decodeGift` (USE code). `makeWordSearch` (fixed `findOccurrences`), `fillCrossword`, `clueRuleViolations`, `dailyPick` (WP code). The crossword layout builder `synthesis/gap-1/crossing-layout.js` (`cn:g1`: `layoutCrossword`, `buildCrossword` lanes, `validateLayout`, `friendliness`, `checkEntries`). `sanitizeGift` must first be fixed: it drops the layout, turns Café into CAF, keeps 2-letter answers and silently truncates at 15 (GF1 E12). Keyboard input rules from GF3 R5: one capture `pointerdown`, commit on press, no `isPrimary` filter, one click consumed per press | `input.grid` (crossword cells, word-search selection), `input.announce`, `rng.daily` (local date), `rng.offThread` (the builder: up to 338 ms at 6× throttle), `state.store`, `shell.copy`, `shell.dialog` ("Open a code"), shell density modes `full`/`compact`/`min` re-fitted on every resize (C8) | Crossing Notes (week 1) |
| **E6 Case, Campaign & Deck.** Multi-part content with gates, clues or presenter decks | Casebook Grid 7, Means and Motive 14, Lockbox Trail 17, Twelve Doors 19, Code Hunch 20, Hands Up Quiz 30, Split Clues 31, Near Enough 48, Meta Hunt Kit 49, Liar's Row 52 | DAG campaign engine (`narrative-meta-progression.verify.js`). PBKDF2→AES-GCM answer locks (deterrence, not security; NM §4.3). NFD answer normaliser. Hint tokens. Story-beat slots. Split-clue seat check (SM A2). Presenter/projector mode. Logic-grid UI with a per-pair tab view on phones. `generateZebra`, `gradePuzzle`, `hintFor`, `generateCaseFile`, `knuthTree` (DED code) | `shell.dialog`, `state.store` (per-lock progress), `rng.code` (seat and team codes), `input.grid` for grid-of-grids, `feel.win` | Casebook Grid (week 4) |

**Deferred engines.**
- **Board & Card classics** (Mate Finder, Free Cells): needs a card/board renderer and BSD-2 chess.js. Wait for the six engines.
- **Physics/CSIM** (Cup Chute, Robot Recipe): Lab only, after a perturbation sweep (PM TL;DR 4).

### 4.3 Core change requests from this synthesis [D]

| # | Request | Why | Source |
|---|---|---|---|
| C1 | Resolve API §8 Q6: `PZ.config.check` validates the **REMIX F3** shape, `{lang, text, theme{light,dark,radius,font}, rules, <one content array between /*PUZZLES*/ markers>}`. Every message starts with the CONFIG path, states the problem and ends with the fix. Core's custom-rule style counts: core prefixes the path to the phrase a rule returns, as in "CONFIG.puzzles[0].beds has 2 solutions. Fix: move row 1, column 2 from bed a to bed b." (§10 row 11). | The two specs diverged, and REMIX now exists. | API §8 Q6, §3.1; REMIX F3, F5; GF2 §5 |
| C2 | `PZ.theme.init` accepts `CONFIG.theme` (5 hex per mode: bg, ink, board, accent, line) as a token override, runs `audit()` on it, and nudges lightness until it passes. Warnings go to owners only. Failing contrast never ships. | Reskinning is the most common remix. PTH requires judging the shipped hex. | PTH TL;DR 8; REMIX F3 |
| C3 | **Size (rewritten after GF4).** Inline one identical core build in every page: module headers kept, in-body comments stripped. That build was 154.7 KiB at 12:40Z against 175.5 KiB of source; `core/src` was 180,458 B at 13:14Z. It passes all 256 core tests that the source passes. Land API.md §3's "cut first" items (about 9.5 KB) to get under the 150 KiB warning. **Do not build per game**: function-level subsets save only 3.5–7.7%, per-module `--only` saves nothing (both prototypes need all seven modules), and per-game cores would break the banner hash as a release id. **Do not minify**: it saves 44% of bytes but only 26–35% of tokens, and it puts the core on one 100,671-character line. Budget: inline build warns above 150 KiB and fails above 160 KiB; each module fails above 60 KiB; the page fails above 300 KiB (check 58). | No build reaches the old 66 KB / 150 KB figures. The smallest, a terser-minified subset, is 94.2 KiB. What binds is the tokens a remixer's Claude reads, not a platform cap. | GF4 TL;DR 1–5, 11, §5, R-1–R-3, R-8 |
| C4 | `PZ.rng.route/link` refuse payloads >120 chars and return `null`. The caller falls back to a text code. | Hash limit (Finding 3). | ROOM H2–H3 |
| C5 | `PZ.state.streak` makes "days played in the last 30" the headline. No loss copy anywhere. | Retention recipe (Finding 8). | PSY Impl A |
| C6 | A Mark-mode toggle as a standard `shell` toolbar control, wired to the input's secondary action. | Secondary action without a context menu. | BIC QB13; A11Y |
| C7 | `shell.shareGrid` defaults to the `contrast` glyph set. `shareText` defaults to no URL. | Spoiler-free, colour-blind-safe, opt-in sharing. | GFX calm bundle; PSY |
| C8 | `shell` density modes `full` / `compact` / `min`, chosen by a fit function on **every `resize`**. Stage height comes from the fit, not from `.pz-stage{min-height:18rem}`. The toolbar can move into a Menu sheet, and the status line into a hidden live region. In `min`, the h1 is visually hidden, not `display:none`. Fallback: a scrolling, pinch-zoomable stage. | The anon first-visit frame shrinks 592 → 551 px about 0.35 s after ready. With a 144 px keyboard and a 46 px clue bar, full chrome leaves a 196–237 px board at 360×640. | GF3 TL;DR 1, 3, 8; R3 |
| C9 | `theme.audit` compares **all** `region-*` pairs a game uses, not only N with N+1. A graph colouring can put tints 1 and 3 side by side. | Lantern Beds tints come from a 4-colouring of the bed graph. With `regions: 4`, all six pairs measured ΔE_OK ≥ 0.038 against a 0.03 floor. | GF2 §7 |
| C10 | `core/build.js` (it does not exist yet) does five things. It writes `dist/pz-core.js` and `dist/pz-core.inline.js`. It computes the banner sha256. It refuses `</script` and `<!--`. It runs the C3 size gates. It checks that both outputs export identical key sets. `--only` stays for engine test pages only. | One release id per core; the critic recomputes the hash (check 58). | GF4 R-6, R-8 |
| C11 | API.md §4 and core/README.md: replace "60 KB target / 66 KB hard limit" and the per-module 4–14 KB budgets with the C3 budget. Replace "Minification is not used … than 25 KB" with the measured price: 77 KiB of bytes, 26–35% of tokens. | Today's budgets are 2.1–3.9× exceeded, so they guide nothing. | GF4 R-8 |

---

## 5. Launch slate and 12-week calendar

### 5.1 The first 12 templates, in order [D]

**Series** follow the CAL tiers: Flagship = a long-lived engine with built-in runway, Seasonal = a themed run with an end date, Lab = an experiment with a review date. Collections on the profile: **Daily Logic**, **Daily Words**, **Weekend Challenge**, **Make & Give** (gifts, classroom, team), and **Lab**.

| # | Template | Engine | Publish | Series / collection | Why this slot |
|---|---|---|---|---|---|
| 1 | **Lantern Beds** — a star-placement grid | E1 | Mon Jan 4 | Flagship · Daily Logic | Matrix #1 (92.0). Its solver kit, tutorials and repair messages are built and verified (GF2). Strongest 2026 demand signal (one-per-region grids, Finding 6). 8×8 fits a 360 px phone. Proves E1, the stored daily and the hint ladder. January is the month for start-of-year routines (CAL §F). |
| 2 | **Crossing Notes** — a crossword from your own words | E5 | Wed Jan 6 | Flagship · Make & Give | Matrix #5 (84.0). WORD pipeline proof (§6.2); the builder (GF1) and the keyboard layout (GF3) are measured. Top use case (Finding 14). Must be live well before its Valentine's Seasonal Variant (Feb 1). |
| 3 | **Loom Logic** — a picture-logic grid with draw-your-own | E1 | Wed Jan 13 | Flagship · Weekend Challenge | Matrix #2 (89.0; tied for #1 before the gap-fill rescoring). Reuses E1, so it's cheap. A drawn 10×10 picture fits a ~26-char hash, so "draw one for a friend" works for signed-out viewers. |
| 4 | **Word Orchard** — a word search from your list | E5 | Wed Jan 20 | Flagship · Daily Words | Reuses the word kit from slot 2. Cheapest high scorer. Hosts the first visible AI moment: T2 themed packs (NF F2), with every word checked by code. |
| 5 | **Casebook Grid** — a logic-grid case | E6 | Wed Jan 27 | Flagship · Weekend Challenge | Deduction reviews best on Steam (MKT). `generateZebra` is ready. Introduces E6, which Lockbox Trail needs. A pass-the-phone split-clue mode serves groups for signed-out viewers (SM T0/T1). Lands before National Puzzle Day (Fri Jan 29). |
| 6 | **Kindred Cards** — a match-pairs game with a true par | E4 | Wed Feb 3 | Make & Give | Matrix #11 (81.0). Exact perfect-memory par (SV H1). Term↔definition remix for classrooms (KE G3 Match-Up, fit 5). "Matching" is the top puzzle type among over-50s at 48%, though that category also covers tile games (MKT §4). Live 11 days before Valentine's. Introduces E4 with flip and tap interactions before the drag-heavy E4 items. |
| 7 | **Snapshot Shuffle** — your photo as a tile puzzle | E4 | Wed Feb 17 | **Lab** (review date Mon May 31 2027) | NF's #1 native feature (240): file input works signed out. Reuses E4 image tiles. Lab because a photo can't travel by hash or code, and T2 sharing via `assets` in copies is unverified (§9 U3). |
| 8 | **Trailmark** — a number-trail path | E2 | Wed Feb 24 | Flagship · Daily Logic | Demand 5 (number-trail dailies). `numberpath.js` is ready. Proves E2 path drawing, which unlocks pair paths, loops and mazes. |
| 9 | **Lockbox Trail** — an escape-room kit | E6 | Wed Mar 3 | Make & Give (team, classroom) | Top use case (Escape Kit, 100). Comes after slots 1, 3, 5 and 8 because its locks are built from their generators. Heaviest build (Eff 2). |
| 10 | **Beam Garden** — a mirrors-and-light puzzle | E1 | Wed Mar 10 | Weekend Challenge | Wow 5 with Leg 5. `beam.js` is ready. Cheap on E1. Adds a visual change of pace in the gallery. |
| 11 | **Courtyard Shuffle** — a sliding-block escape | E3 | Wed Mar 17 | Weekend Challenge | Proves E3 with a verified par (QB10), unlocking sort, merge, arrow and box games. Look: no red car, no grey 6×6 lot (LEG §7.4). **Fallback [D]:** if E3 is not READY by Mar 3, Nine Rooms takes this slot. |
| 12 | **Parcel Pack** — a polyomino packing puzzle | E4 | Wed Mar 24 | Weekend Challenge · Make & Give | Region painter with a live uniqueness verdict (STP §3). Completes E4's drag-and-rotate. |

**Roadmap mix check (YOL "first 10" = 4 daily/logic, 3 word, 2 workplace/team, 1 AI-native flagship):**
- Daily/logic: 1, 3, 5, 8.
- Word: 2, 4, plus 6 as a term/definition maker.
- Workplace/team: 9 and 5's split-clue mode; 2 also serves classrooms.
- **No AI-native flagship [D].** Public viewers get no `sample` (Finding 1) and players punish believed-AI (Finding 10). The AI moment is "Make your own" plus T2 features in slots 2, 4 and 9. Revisit after the copy behaviour in §9 U3 is measured.

### 5.2 Calendar (CAL rhythms R1 → R2; 2027 dates from CAL §F)

**Pre-launch (private).**
- **Dec 14–20.** Core fixes C1–C11 (C3, C8 and C10 first). Build Lantern Beds on the GF2 kit, with goldens regenerated on `PZ.rng.create`. G0 searches and log for all 12 titles. Valentine's Variant spec starts (date-locked work must start ≥8 weeks ahead).
- **Dec 21–27.** Build Crossing Notes on the GF1 builder and the GF3 keyboard rules, after fixing `sanitizeGift`. Lantern Beds through G2–G6 and the remix test, plus GF4's base-versus-full-page remix A/B. Decide on the Ultra account and username.
- **Dec 28–Jan 3.** **Private soft launch** of both to the early-access ring (GRO checklist); fix the top 5 issues. Loom Logic and Word Orchard reach READY. Run the real-phone timing pass (§9 U5).

**Public weeks.** Dailies launch with 150 days of stored puzzles. A Drop in the last full week of each month adds 30 days, so the runway never falls below 90 days (CAL).

| Wk | Dates | Mon | Wed | Fri / weekend | Date notes | Rhythm |
|---|---|---|---|---|---|---|
| 1 | Jan 4–10 | **NEW 1 Lantern Beds** (daily #1) | **NEW 2 Crossing Notes** | — | New-year routines | R1 (2) |
| 2 | Jan 11–17 | — | **NEW 3 Loom Logic** | Thu Jan 14 DROP Lantern Beds: neutral "Logic Day" bonus boards | World Logic Day Thu Jan 14 | R1 (2) |
| 3 | Jan 18–24 | — | **NEW 4 Word Orchard** | — | MLK Day Mon Jan 18: no themed content | R1 (1) |
| 4 | Jan 25–31 | DROP: runway +30 days (Lantern Beds, Word Orchard) | **NEW 5 Casebook Grid** | Fri Jan 29 DROP Loom Logic: Puzzle Day bonus pictures | National Puzzle Day Fri Jan 29 | R1 (2) |
| 5 | Feb 1–7 | **SEASONAL VARIANT** Crossing Notes "a crossword for someone you love" (gift wrap, message reveal; ends Feb 15) | **NEW 6 Kindred Cards** | — | Lunar New Year Sat Feb 6: no themed content (misfire risk) | R1 (2) |
| 6 | Feb 8–14 | DROP Kindred Cards: 3 pair sets (classroom terms) | — (buffer week) | — | Valentine's Sun Feb 14; Ramadan begins about Feb 8: keep content calm. **R2 decision:** Ready buffer ≥3 weeks? | R1 (1) |
| 7 | Feb 15–21 | DROP Lantern Beds: Expert bonus set | **NEW 7 Snapshot Shuffle** (Lab) | WEEKEND Loom Logic: large pictures (15×15, zoom on phones) | — | R2 (3) |
| 8 | Feb 22–28 | DROP: runway +30 days | **NEW 8 Trailmark** | WEEKEND Casebook Grid: hard case | — | R2 |
| 9 | Mar 1–7 | DROP Crossing Notes: book-themed weekly crossing | **NEW 9 Lockbox Trail** | WEEKEND Trailmark: large boards | World Book Day UK/IE Thu Mar 4 (CAL: confirm) | R2 |
| 10 | Mar 8–14 | DROP Kindred Cards: classroom sets | **NEW 10 Beam Garden** | WEEKEND Lantern Beds: Expert | **US DST Sun Mar 14**: G6 DST test by Fri. Pi Day: newsletter only | R2 |
| 11 | Mar 15–21 | DROP Casebook Grid | **NEW 11 Courtyard Shuffle** | WEEKEND Beam Garden | Equinox Sat Mar 20 | R2 |
| 12 | Mar 22–28 | DROP: runway +30 days | **NEW 12 Parcel Pack** | WEEKEND Courtyard Shuffle | **UK/EU clocks and Easter Sun Mar 28**: DST test; prune review; day-28 metrics (G9) | R2 |

**Calendar rules [D].**
- **Flagships stay neutral** (CAL rule 2). Themed content goes only into Seasonal Variants (≤10 slots) or non-flagship makers.
- **Rhythm.** If the Ready buffer is under 3 weeks at the week-6 review, stay on R1 (Wednesday New only) and slide the slate one week per missed buffer week. **Never skip a gate to hold a date.**
- **Variants.** After week 12, only different-ruleset Variants become new artifacts. Everything else is a Drop. The 100-slot cap allows about 80 profile items plus 10 Seasonal and 10 Lab (CAL §10).
- **Show HN** only for a new mechanic, earliest week 7 (GRO §F). Candidates: Lantern Beds, once the hint ladder is polished, or Lockbox Trail.

### 5.3 Native features per viewer tier

NF ranks nine native features by wow × reliability × reach × ease:

| Rank | Feature | Score |
|---|---|---|
| 1 | Photo-to-jigsaw | 240 |
| 2 | Hint ladder | 192 |
| 3 | Seed-code challenges | 180 |
| 4 | Daily with streaks | 180 |
| 5 | Live co-op | 60 |
| 6 | AI themed puzzles | 45 |
| 7 | Printable sheet | 32 |
| 8 | Spoken riddles | 32 |
| 9 | AI game master | 30 |

The top four give every tier the core experience, so they carry the T0 column. The rest are T2 extras behind `rules.teamFeatures` or a null-checked `use()` (NF TL;DR 2, 12).

| # | T0 signed out | T1 signed-in outsider / Explore | T2 owner · org · "Make your own" copy owner |
|---|---|---|---|
| 1 Lantern Beds | Daily (local date), practice seeds, `PZ-…` challenge codes in the hash, device save, days-played-in-30, painted boards via hash | Same as T0 (no `db` write, no `sample`) | Claude rewords hint rungs 1–2 (`createHintClient`, `quick`), with `nextHint`'s `{where, why}` as the fact base; account save if `db` rules are declared; team leaderboard `scores/<uid>` with `{self}` rules in org copies (NF F4); printable sheet via `downloads` |
| 2 Crossing Notes | House weekly crossing; builder → play locally → text "puzzle code" carrying entries and solved layout; open a code | Same | Claude drafts clues for your words (checked by `clueRuleViolations` and the leak check); "Save into this page"; printable PNG/PDF keepsake via `downloads` |
| 3 Loom Logic | Daily and weekend pictures; draw a 10×10 → hash link | Same | Claude proposes a picture for a word → `adaptPicture` + line-solvable check; print |
| 4 Word Orchard | Daily themed list; own list → grid (hash if short, else code) | Same | AI themed packs (NF F2): `sample` list → `checkWordPack` + blocklist → generator; printable worksheet |
| 5 Casebook Grid | Weekly case; split-clue seats via seed codes (T1-style, no network) | Same | Claude writes flavour text around a generated case; it never decides the logic |
| 6 Kindred Cards | House sets; own term↔definition pairs → code | Same | Claude drafts pairs from a topic (checked); `tts` reads cards aloud (owner only) |
| 7 Snapshot Shuffle | Photo from file input → tiles, local only (never uploaded) | Same | Save the photo into a copy via `assets` (NF F9; unverified in copies) |
| 8 Trailmark | Daily + seeds + challenge codes | Same | Reworded hints |
| 9 Lockbox Trail | House kit; facilitator mode; answer locks offline | Same | Claude drafts story beats around fixed locks; team progress via `room`/`db` in orgs (later) |
| 10 Beam Garden | Daily + seeds | Same | Reworded hints |
| 11 Courtyard Shuffle | Daily + par; level designer with live par | Same | Hint = next optimal move (code) with Claude's wording |
| 12 Parcel Pack | House set; region painter with a live verdict | Same | — |

---

## 6. Prototype briefs

### 6.1 LOGIC prototype: **Lantern Beds — a star-placement grid**

**Pitch.** A night garden is divided into irregular flower beds. Light exactly one lantern in every row, every column and every bed, and no two lanterns may touch, not even at the corners. A three-lane daily (Relaxed, Standard, Tricky) takes 2–10 minutes, with unlimited practice and a painter for making your own garden. Every board has exactly one solution, reachable by reasoning alone, and the hint button explains the next step in plain words. It is built for the 2026 taste for one-per-region grids, with an original night-garden look and none of the crown, pastel or cat styling of the brands in that space (LEG §7).

**Rules (shown text, ≤120 words, QB3).** "Place one lantern in every row, every column and every garden bed. Lanterns never touch each other, not even diagonally. Tap a square once to mark it 'no lantern' (a dot), twice for a lantern. Every garden has exactly one solution, and you never need to guess." A validated 4×4 worked example sits beside the text: tutorial 1 below, unique and graded T1 with its givens.

**CONFIG fields (REMIX F3 shape).**
```js
var CONFIG = {
  lang: "en",
  text: { title: "Lantern Beds", subtitle: "a star-placement grid", rule: "…", lantern: "lantern", dot: "no lantern", bed: "bed",
          /* every visible and aria string, incl. hint rungs and win copy */ },
  theme: { light: { bg, ink, board, accent, line }, dark: { … }, radius: 10, font: "system" },
  rules: {
    symbol: "lantern",            // built-in SVG set: lantern | star | bauble | flower | shell | moon (no emoji)
    lanes: [ { id: "relaxed",  size: 6, tiers: [1, 2] },
             { id: "standard", size: 7, tiers: [3, 3] },
             { id: "tricky",   size: 8, tiers: [4, 4] },
             { id: "expert",   size: 8, tiers: [5, 5], practiceOnly: true } ],
    autoDots: "relaxed",          // lanes where placing a lantern auto-dots its neighbours
    checking: "rules",            // rules | off  (answer checking is always opt-in)
    daily: true, hints: true, timer: "hidden", bedLetters: false, maker: true
  },
  /*PUZZLES*/ puzzles: [
    { id: "first-light", name: "First light", beds: "abbb/aabb/ccdd/ccdd", givens: "..*./*.../...*/....", note: "tutorial 1" },
  ] /*PUZZLES*/
};
```
_The first draft of this sample, `aabb/aabb/ccdd/ccdd`, had **two** solutions, so it failed its own checks 17 and 18. A 4×4 board has only two no-touch permutations, and the symmetric 2×2-block map keeps both. The sample above moves one square (row 1, column 2, from bed a to bed b). It is unique with and without givens: T1 with givens, T3 without (GF2 E3, re-checked here with `starbattle.countSolutions` and `humanSolve`)._

**Content format.**
- `beds` is one string per board. Rows are separated by `/`, and each cell holds the bed letter `a`–`j`. It is human-paintable and readable by a remixer.
- The board is n×n with n beds; `check()` rejects anything else. `validateBeds` supplies six one-sentence messages: wrong size, ragged row, unknown letter, too few beds, split bed, not a string.
- `givens` (optional) has the same shape as `beds`: `*` is a lantern lit at the start, `x` a dot, `.` open. `check()` rejects:
  - a bad shape or unknown characters;
  - a lantern on a dot;
  - two lanterns in one row, column or bed;
  - touching lanterns.

  Uniqueness and grade are computed with the givens. House boards must also be unique from `beds` alone, so a remix that deletes the givens stays valid (GF2 §6).
- The stored daily runway lives below CONFIG in `var DAILY = "…"`: one string per day per lane, base-36 bed indices without separators, and `GEN = "lb:g1"`. At 36 + 49 + 64 chars a day, 150 days come to about 22 KB raw. The REMIX GUIDE says: leave `DAILY` alone, or set `rules.daily = false`.
- `var POOL = "…"` holds **24 stored Expert boards** (64 chars each, about 1.6 KB). They serve as the first Expert board of a visit and as the fallback when generation aborts (check 19's "never a blank board"; GF2 §8).

**Generator / solver source and uniqueness guarantee.**
- Source: `research/algorithms/shading-region/starbattle.js`, using `generate(n, rng, {minTier, maxTier, maxTries})`, `countSolutions(n, regions, 2)` and `humanSolve(n, regions)` (tiers: T1 single candidate, T2 confinement, T3 attack, T4 pigeonhole k = 2–3, T5 trial under T1–T2).
- Adaptations:
  1. Pass `PZ.rng` (sfc32) instead of the mulberry32 default, and pin `GEN` in every seed (ALG §6 seams). Regenerate goldens with `PZ.rng.create` (§4.1 golden trap).
  2. **Step trace: built.** Use `research/synthesis/gap-2/lantern-kit.js` `traceSolve(n, regions, {givens, maxTier, stopAfter})`. It is a recording re-run of `humanSolve`, and `starbattle.js` is unchanged.
     - It agrees with `humanSolve` (solved, maxTier, tierCounts, final lanterns) on 500 generated, 500 unrepaired and 300 random maps.
     - All 10,094 atomic steps replay soundly.
     - Each step is `{tier, technique, unit, cells, placements, eliminations, target, …, decidedBy}`.
     - CI keeps `test-kit.js`'s equality test (GF2 §2).
  3. **Expert: `maxTries: 2000`.** With the default 200, 23 of 200 Expert seeds aborted (GF2 §8).
- **Guarantee.** Every board, whether stored, generated or hand-painted, must pass **both** checks, counted with its givens:
  - `countSolutions(…, 2).count === 1` (capped counter);
  - `traceSolve(…).solved === true`, with `maxTier` inside the lane's band, and two-sided: `traceSolve(…, {maxTier: T−1}).solved === false` (`grade().twoSided`).

  A deduction-only completion also proves uniqueness, so the two checks are independent confirmations.
- **Editor message** (`suggestRepair`, core phrase style): `CONFIG.puzzles[2].beds has 2 solutions. Fix: move row 4, column 5 from bed c to bed d.` In the page: `2 solutions: move row 4 col 5 to bed d`. Other statuses:
  - "has no solution";
  - "has 1 solution, but reasoning alone (T1–T5) cannot reach it";
  - "is graded T4, outside T1–T2".

  One move fixed 300/300 one-slip boards. Free-hand 8×8 paintings are almost never one move from unique (median >100 solutions). For those, `autoRepair` returns a repaired `beds` string: 79% success, with a median of 13 squares changed (GF2 §5).

**Difficulty tiers and grading.**
- Grade = the hardest technique `humanSolve` needs (two-sided: tier T solves, T−1 does not). Within a lane, the runway is ordered by the count of top-tier steps, so Monday is the gentlest and Saturday the hardest (CAL G3 weekday shape).
- Tier availability was re-measured for this document (`starbattle.js`, N = 150 per size, 60 for 9×9; Node, desktop; **M** because the sample is small):

| Size | T1 | T2 | T3 | T4 | T5 | ms/board |
|---|---|---|---|---|---|---|
| 6×6 | 5% | 12% | 65% | 9% | 8% | 0.3 |
| 7×7 | 1% | 16% | 54% | 25% | 5% | 0.7 |
| 8×8 | 2% | 13% | 38% | 38% | 9% | 2.2 |
| 9×9 | 2% | 17% | 30% | 42% | 10% | 7.0 |

  These are shares of **successful** boards. Per generator **attempt** (GF2 E5, 4,000 attempts per size; most attempts fail the uniqueness repair):

| Size | T1 | T2 | T3 | T4 | T5 | Repair failed | ms/attempt | Attempts for the lane band |
|---|---|---|---|---|---|---|---|---|
| 6×6 | 2.3% | 6.8% | 27.7% | 5.5% | 2.4% | 55.3% | 0.12 | T1–T2: about 11 |
| 7×7 | 0.9% | 3.1% | 13.0% | 5.9% | 1.8% | 75.3% | 0.17 | T3: about 8 |
| 8×8 | 0.3% | 1.7% | 5.3% | 4.7% | **1.0%** | **87.0%** | 0.33 | T4: about 21; T5: **about 100** |

  The earlier estimate, "Expert ≈ 11 attempts × 2.2 ms", was wrong. It multiplied the T5 share of successes by the cost of a whole successful call. The practice table below uses the measured times.
- **Lanes:** Relaxed 6×6 T1–T2, Standard 7×7 T3, Tricky 8×8 T4, Expert 8×8 T5 (practice only; 9×9 T4–T5 with pinch zoom; 10×10 is desktop-only "big garden").
- Target solve rates per lane: 0.92 / 0.80 / 0.60 (PSY lanes), checked in playtests. SRL's own 8×8 mix differs (T3 52%, T4 27%), so tier clamps are measured per size, never assumed.

**Onboarding / tutorial (wordless first five, linted with `lintProgression`, PDT §7). Built and verified (GF2 §6; re-run here).** Each board is unique from its beds alone and with its givens, sits in its tier, and is two-sided:

| # | id | Size, grade | `beds` | `givens` | What it teaches |
|---|---|---|---|---|---|
| 1 | first-light | 4×4, T1 | `abbb/aabb/ccdd/ccdd` | `..*./*.../...*/....` | The goal. Three lanterns are lit, and under the halo the only open square is row 4, column 2. |
| 2 | lone-bed | 5×5, T1 | `aaaaa/aabbb/acccc/ccccd/ccedd` | — | A one-square bed (bed e) starts a chain of singles. No step needs the diagonal rule. |
| 3 | long-bed | 6×6, T2 | `baadcc/badddc/dddddc/eeedff/eeffff/efffff` | — | Confinement. Bed b lies in column 1, so the rest of column 1 is cleared. |
| 4 | corner-light | 6×6, T2 | `aaaaaa/bbaaaa/eecdda/eeefda/eeefdd/eeffdd` | — | The diagonal twist. Bed c's lantern closes bed b's diagonal square, so bed b's lantern must go at row 2, column 1. |
| 5 | first-garden | 6×6, T2 | `aaaccc/aaecbb/aaecff/deecff/eeeeef/eeeeff` | — | A normal Relaxed board: practice seed `lantern:g1:practice:19:relaxed`, rebuilt byte for byte |

Tutorials run with `autoDots` off and the halo on, so the diagonal in tutorial 4 is seen, not auto-marked.

`lintProgression` uses concepts read from each trace. On the five alone it gives one structural warning: a concept first used in level 4 can be reused only once. With the next three Relaxed boards included it is clean. Each level reuses its concept at least twice later (PDT §7). The first puzzle must be solvable in under 60 s (§7 check 47).

Bed tints are 0123, 12031, 122031, 230312 and 210013, from `bedColouring` with corners.

**Hint ladder** (from the solver trace; GFX §8–10; one Hint button; a 3-hint cache refilling one per 30 s; no time penalty). Rungs 1–4 come from `nextHint(n, regions, {lit, dots}, solution)` (GF2 §4), which works like this:
- Wrong marks return `{kind: 'mistake'}` and route to rung 5 (Check), never to a hint built on a false premise.
- Otherwise the player's correct marks become givens, and the first traced step gives:
  - rung 1 = `text.where`;
  - rung 2 = `text.why`;
  - rung 3 pulses `step.cells`;
  - rung 4 applies `step.placements` and `step.eliminations`.
- It takes ≤1.8 ms p95 at 4× throttle.
- 200 boards were solved from empty by following rung 4 alone.
- Rung sentences exist for every technique T1–T5: ≤28 and ≤114 characters, with bed letters.

The ladder:
1. **Where:** "Look at bed C."
2. **Why:** "Bed C fits only in column 4, so no other square in column 4 can hold a lantern."
3. **Which:** pulses the affected squares.
4. **What:** places those dots for you; the result shows "with help".
5. **Check:** "2 of your marks conflict with the solution" (opt-in).
6. **Reveal:** shows the solution, with no celebration afterwards.

Offers appear after 90 s without progress, 3 errors in 60 s, or 6 undos in 30 s: at most one offer per 2 minutes and three per puzzle, and a purist toggle turns them off (PSY). At T2, Claude rewords rungs 1–2 only, through `createHintClient` with the leak check; if anything fails, the code text is shown (NF F1; AI 4.4).

**Juice / feel moments** (GFX budget: same-frame state, ≤100 ms feedback, nothing frequent >400 ms):
- A lantern blooms in 140 ms (easeOutBack) and casts a soft halo over its 8 neighbours. This is the signature element (QB24): the halo **visualises the no-touch rule** without auto-marking.
- A dot ticks in at 60 ms.
- Completing a bed plays a low chime and the bed border warms.
- Rule conflict: a notch on both lanterns plus one sentence, within 100 ms.
- Win (~2 s): settle → lanterns ripple outward at 45 ms per ring → arpeggio → dialog at about 700 ms. With reduced motion it takes 302 ms.

**Share card.**
- Text, opt-in, spoiler-free, no URL by default, contrast glyph set: `Lantern Beds #39 · Thu 11 Feb · Standard 4:12 · no hints · ◆◆◇`. The diamonds show which of the three daily lanes are done, never the grid (GFX; PSY; QB27).
- At T2, a PNG card via `downloads`.

**Daily / seed mode.**
- **Daily:** stored runway, keyed by the viewer's local date (`PZ.rng.daily`), numbered from #1 on Mon Jan 4 2027, with a 30-day archive showing unplayed / in progress / solved (QB8). Then "done for today", plus practice.
- **Practice:** seeds `lantern:g1:practice:<n>:<lane>` via `PZ.rng`. Measured on 200 sfc32 seeds per lane, p50 / p95 in ms (GF2 §8; Node and headless Chromium built byte-identical boards):

| Lane | Node | Chromium 4× throttle | Decision [D] |
|---|---|---|---|
| Relaxed 6×6 T1–T2 | 0.74 / 3.7 | 3.4 / 19.6 | **live** on the main thread |
| Standard 7×7 T3 | 0.89 / 3.3 | 3.9 / 14.9 | **live** |
| Tricky 8×8 T4 | 4.9 / 19.2 | 21.5 / 91.9 (46 of 200 seeds over 50 ms) | **`offThread`**, prefetching board k+1 when board k opens |
| Expert 8×8 T5 (`maxTries: 2000`) | 25.2 / 98.7 | 107.8 / 453.8 (max 860) | **`offThread` + prefetch, plus the 24-board `POOL`** for the first board and for aborts |

  CDP CPU throttling did not reach Workers (calibrated: 40.6 ms in a Worker against 189.6 ms on the throttled main thread). So off-thread latency on a phone is estimated from the throttled main-thread figures, plus 10–26 ms Worker start-up. Other per-action timings (p95 at 4×):
  - painter verdict ≤23 ms: run **live after every stroke**;
  - `suggestRepair` 42.6 ms (Tricky) and 123 ms (Expert): run debounced or off-thread;
  - `autoRepair` 136 ms in Node: off-thread only, behind an "Auto-fix" button.
- **Challenge:** `#PZ-…` codes (≤19 chars) rebuild the same board in a fresh session (QB5, QB6).

**Remix hooks.**
- `text`, `theme`, `rules.symbol`, `rules.lanes` (sizes and tier bands), `rules.autoDots`, `rules.daily`, and `puzzles` (hand-painted beds).
- The in-page **Paint a garden** maker shows a live verdict ("one solution ✓ · Standard" or "2 solutions: move row 4 col 5 to bed d"). It plays via a ≤120-char hash (an 8×8 board is 64 chars), offers "Copy for Claude", and "Save into this page" for owners only.
- **[D] The maker starts from a valid generated garden at the chosen lane**, and the painter reshapes it. Every one-slip board is fixable by one move.
- "Start blank" stays available, but its fix is **Auto-fix** (`autoRepair`, off-thread). That can change about 13 squares at 8×8, so it says so.
- How to put givens into the hash (≤120 chars) is not yet built (§11).

**Three example remixes.**
1. "Make it a Christmas tree: baubles hanging in branches." Changes `text` (bed→branch), `theme` (deep green/gold), `symbol: "bauble"`.
2. "A Spanish version for my class, easy boards only." Changes `lang: "es"`, translates `text`, keeps only the Relaxed lane, sets `autoDots` on.
3. "Our team's ten hand-painted gardens as the office puzzle of the week." Changes `puzzles` to 10 painted boards and `daily: false`. `check()` proves each one unique. Any board that is not unique gets a one-move fix or an `autoRepair` string that Claude pastes back.

**Accessibility notes.**
- APG grid with one Tab stop. Cell names lead with the value: "lantern, row 3, column 5, bed C" (A11Y).
- Bed borders are ≥3 px with 3:1 contrast against both tints.
- Bed tints come from `bedColouring(n, regions, {corners: true}).colour[bed]`, mapped to `region-(k+1)` with `PZ.theme` `regions: 4`, so neighbouring beds never share a tint.
  - 2,000/2,000 maps were 4-coloured, and 99.8% also with corner contacts.
  - All six pairs of tints measured ΔE_OK ≥ 0.038 (GF2 §7).
  - Core C9 makes `audit` check all the pairs.
- A **bed letters** toggle gives a non-colour cue, and is on by default in contrast mode.
- Keys: arrows, Space = lantern, X = dot, Shift/long-press/right-click = dot, plus a Mark-mode toggle (QB13).
- A drag paints dots as one undo step.
- Cells are about 41 px at 360 px for 8×8: below the 44 px default, above the 24 px minimum. Pinch zoom stays on (`touch-action: pinch-zoom`).
- Reduced-motion toggle, no flashes, the timer is hidden by default, and forced-colours CSS is supported.

**Definition of done (all must pass).**
1. 1,000 seeds per lane: `count === 1`, `maxTier` inside the band and two-sided, zero aborts (Expert at `maxTries: 2000`). Generation p95 ≤50 ms on desktop for the live lanes (Relaxed, Standard). Tricky and Expert run off-thread with prefetch, and Expert has the stored `POOL`. Every CONFIG sample in SYNTHESIS, API.md and the REMIX GUIDE passes `check()`. `test-kit.js` (trace equals `humanSolve`) and `verify-tutorials.js` stay green.
2. Stored runway (150 days × 3 lanes): unique, in band, with no duplicate boards under the 8 symmetries; the 2027 local-date sweep includes Mar 14, Mar 28, Oct 31 and Nov 7.
3. Goldens per `GEN` (same seed → same board) in Node and Chromium.
4. `lintProgression` is clean for the first five; a 20-instance contact sheet per lane is reviewed (QB25).
5. Input: 20 taps in 1 s give exactly 20 changes; a CDP touch drag across 8 cells paints 8, with zero `pointercancel`; a keyboard-only solve works.
6. `node pipeline.js`: 12-context matrix (360/720/1240 × light/dark/unset), reduced motion, 320×568 with pinch zoom; axe 0 violations at start, mid-solve, solved and in dialogs.
7. Zero-capability run (anon emulator): play the daily to the win and copy the share text.
8. `check()` fault fixtures each show the error box and never a blank page. The fixtures:
   - an ambiguous board, with its fix message;
   - a board with no solution;
   - the six `validateBeds` faults;
   - bad givens;
   - a missing text key.
9. Fresh-Claude remix test: ≥8 of 10 requests pass (≥6 first time) (REMIX).
10. G7 playtest: ≥3 humans plus a fresh Claude; first puzzle under 60 s; fun ≥4/5; Relaxed solve rate near 0.92. Ask whether the T3–T5 rung-2 sentences are understood (GF2 open question 2).
11. The page passes check 58. GF4 estimates the page at about 252 KiB: a 96.6 KiB game part, including `lantern-kit.js` (34.4 KB) and `starbattle.js` (12.3 KB), plus the 155 KiB core block. G0 name search logged.

---

### 6.2 WORD prototype: **Crossing Notes — a crossword from your own words**

**Pitch.**
- Type a list of words and clues (a class's spelling list, the names in a birthday card, a team's jargon) and get a tidy criss-cross crossword in seconds. It is playable on a phone with an on-screen keyboard, and ends on a message you wrote.
- The house edition ships a weekly crossing with a theme, so a stranger always has something to play.
- The builder checks every entry and clue and never produces a broken grid: an independent validator passed every one of 11,934 layouts (GF1). If a list cannot be laid out, it names the word to change and says how. The finished puzzle travels as a short code anyone can paste.
- It answers the top workplace, classroom and gift demand ("my list in, puzzle out", USE §11 #3) and avoids the square premium-board and newspaper-grid looks (LEG §7).

**Rules (shown text).** "Fill every white square so each across and down answer matches its clue. Tap a square to pick a word; tap again to switch direction. Letters shared by two words must fit both." The example is a 3-word mini.

**CONFIG fields.**
```js
var CONFIG = {
  lang: "en",
  text: { title: "Crossing Notes", subtitle: "a crossword from your own words", openCode: "Open a code", visitorMade: "Made by a visitor, not by @puzzle", … },
  theme: { light: { bg, ink, board, accent, line }, dark: { … }, radius: 6, font: "system" },
  rules: {
    maxLane: "zoom",               // phone 11×11 ≤55 letters (29 px cells at 360×640) → zoom 13×13 ≤72 (24–25 px, pinch zoom)
                                    // | "large" adds 15×15 ≤95 (zoom-and-pan board; desktop/tablet remixes only)
    showLengths: true, checking: "off",   // off | entry | live (lanes below)
    keyboard: "qwerty", weekly: true, maker: true, hints: true, layoutSeed: 1,
    homeUrl: ""                     // this artifact's public link, filled after first publish
  },
  /*PUZZLES*/ puzzles: [
    { id: "kitchen-garden", name: "Kitchen garden", week: "2027-01-04",
      reveal: { title: "Well grown!", message: "…" },
      entries: [ { answer: "BASIL", clue: "Pesto herb" }, { answer: "THYME", clue: "Herb that sounds like a clock word" } ] },
  ] /*PUZZLES*/
};
```

**Content format.**
- Entries are an `answer` plus a `clue` (≤120 chars).
  - Answers are letters only after `normAnswer`. Accents fold, so Café → CAFE and Straße → STRASSE.
  - Letters that `normAnswer` would silently **drop** are a named `check()` error, with a "fix it for me" fold table (Æ→AE, Œ→OE, Ø→O, Ł→L, Þ→TH, Đ→D). Examples: Ørsted → RSTED, Æsir → SIR. Non-Latin scripts are also an error (GF1 R5).
- **There are 5–20 entries [D]** (was 5–30). Each is 3 letters up to the top lane's side: 13 with the default `maxLane: "zoom"`, 15 with `"large"`.
- **Capacity is a letter budget, not an entry count (GF1 §2.3, GF3 §5):**

| Lane | Box | Letter budget | Built in the sweeps | Typical list | Cell at 360×640 |
|---|---|---|---|---|---|
| phone | 11×11 | ≤55 | 98.4% at 51–55 letters | about 8 answers of 6–7 letters, or 11 of 5 letters | 29 px |
| zoom | 13×13 | 56–72 | 100% at 71–72 letters | about 10 of 7 letters, or 12 of 5–6 letters | 24–25 px |
| large (opt-in) | 15×15 | 73–95 | 100% at 91–95 letters | 12–15 of 6 letters | ≤23 px from width alone, under the 24 px floor, so zoom-and-pan only |

  - Rule [D]: a list over the active lane's budget gets a named error before any search.
  - A failed build moves on to the next lane automatically.
  - **30 entries never fit in any box** (0 of 1,200 lists).
  - The builder shows a live counter: "54 of 55 letters fit a phone grid; 72 with zoom".
  - With three or more 3-letter answers it adds: "short words cross poorly, so add a few longer words".
- Some lists cannot be laid out in any box up to 15×15:
  - 12.5% of random 5-word lists of 3–8-letter words fail. In 5% no letters are shared; in 7.5% the crossings jam.
  - Two hand-written lists fail: eight family names, and fifteen 3-letter words. Two independent searches proved both impossible.

  The message therefore says "add a word that shares letters with it", never "use a bigger grid".
- The clue bar shows about **46 characters** at 360 px (two lines). Longer clues end in an ellipsis and open in full in the clue sheet. The builder warns gently above 46 (GF3 R6).
- Puzzle codes are text: `g1-<base32 deflate-raw>-<check4>` (USE `encodeGift`). Each code carries the normalised answers **and the solved layout** `l: [[row, col, dirBit], …]`, so old codes survive generator changes (QB6). On decode the steps are:
  1. `sanitizeGift`;
  2. `validateLayout`;
  3. if the layout is invalid, rebuild with `cn:g1`, and say so only if the rebuild also fails (GF1 R4).
- Visitor content is run through `sanitizeGift` and the blocklist. `sanitizeGift` caps at ≤20 entries and ≤140 chars and strips zero-width, bidi and links. It is rendered with `textContent` only and labelled "Made by a visitor, not by @puzzle".
- **`sanitizeGift` must first be fixed** (GF1 E12). Today it:
  - drops the layout field;
  - turns Café into CAF (it strips before folding);
  - keeps 2-letter answers;
  - silently truncates answers to 15 letters.

  It should keep `l`, fold with `normAnswer` before stripping, and reject answers under 3 or over 15 letters.
- The hash carries only house puzzle permalinks (`#wk-12`) and short layout seeds; it never carries visitor content.

**Generator / solver source and guarantee.**
- Ready code:
  - `checkWordPack`, `parseLine`, `clueGivesAway`, `encodeGift`, `decodeGift`, `sanitizeGift` (USE code, verification-fixed).
  - `clueRuleViolations`, `dailyPick` (WP code).
  - LDNOOBW-style blocklist scan (WP TL;DR 7).
- **Built and stress-tested: `research/synthesis/gap-1/crossing-layout.js`, `GEN = "cn:g1"` (GF1).** It exports `layoutCrossword`, `buildCrossword` (lane policy), `validateLayout`, `friendliness`, `checkEntries`, `numberGrid` and `render`. `test.js` has 39 checks and re-ran green here.
  1. Seed: `cn:g1:<xmur3 hex of answers>:<layoutSeed>` (the `PZ.rng.seed` format). The rng is injected; `Math.random` is never called.
  2. K = 40 permutations, longest first with seeded tie-breaks.
  3. For each word, enumerate every legal perpendicular placement through a placed letter. The letters must agree; the crossed cell must not be used in that direction; the end cells must be empty; new cells must have empty side neighbours; and the box must stay within the lane.
  4. Choose the placement with the most crossings, then the smallest bounding box, then the seed. Retry deferred words until a pass places nothing.
  5. Rank the distinct complete layouts by crossings, then area. `layoutSeed` s takes the s-th, so **Shuffle** visibly changes the grid; with one layout the button says "This is the only layout at this size".
  6. **New: if no permutation completes, run a complete depth-first search.**
     - Branching: the word with the fewest options first, plus a "defer" branch.
     - Dead-word pruning and a Zobrist transposition table.
     - Luby restarts (base 256).
     - Capped at 1,000,000 placement tests and 100,000 nodes, never in clock time, so output stays deterministic.

     §6.2's greedy alone placed every word for only 68.5% of 8-word lists in 10×12, and it failed this brief's own herbs example. With the search it reaches 100% at 8 words.
- **Where it runs.** Through `PZ.rng.offThread`. "Building…" shows only after about 150 ms. Node p95 is ≤57 ms; under the lane policy p95 is ≤17 ms, because over-budget lists are refused at once. The slowest lists took 245 ms at 4× and 338 ms at 6× CPU throttle (QB60).
- **Goldens.** 20 goldens are identical in Node 22 and Chromium 158. They are pinned to the research `makeRng` and must be **regenerated with `PZ.rng.create`** before `cn:g1` is frozen: only 4/19 layouts coincide (§4.1).
- **`minCrossings` is fixed at 1 and is not a remix knob.** At 2, only 0–21% of random 5–12-word lists built in any box.
- **Known limit.** The generator never builds a 2×2 block of letters. The validator accepts one, so a decoded code containing one still plays.
- **Independent validator** (`validateLayout`, separate code path; the guarantee). It checks:
  - the GEN;
  - the box is tight and within limits;
  - every entry is placed exactly once with its own text;
  - crossing letters agree;
  - no two placements overlap in the same direction;
  - every maximal run of ≥2 letters is exactly one entry;
  - the grid is one 4-connected component;
  - every entry has ≥1 crossing;
  - standard numbering, derived again.

  13 negative controls are each caught. Over 22,400 builds there were **0 validator failures**.
- **Uniqueness:** a clue-based puzzle can't be proved unique by code. The guarantee is structural validity plus "the author's answers are the solution". House puzzles add a blind solve by an independent Claude call and a human sign-off (CAL G2–G4).
- Failures are named, for example:
  - "CONFIG.puzzles[0].entries[0].answer: QUIZ shares no letters with the other answers; fix: add a word that crosses it or remove it."
  - "… entries[5].answer: LUCY could not cross the other answers in any grid up to 15x15 (best layout placed 7 of 8); fix: add a word that shares letters with it, change it, or remove it."
  - "CONFIG.puzzles[0].entries: 20 answers with 105 letters in total; a 13x13 grid reliably holds about 72; fix: …"

  The same checks also catch duplicates (including after accent folding) and letter-disjoint groups. When routed through a `PZ.config.check` custom rule, the builder returns only the phrase, and core adds the path (C1).

**Difficulty tiers and grading.**
- House puzzles are graded **Gentle / Standard / Tough** on three things:
  - checked-letter ratio (share of letters in two entries);
  - clue style (Gentle: plain definitions; Standard: light misdirection; Tough: fewer crossings);
  - blind-solve time.
  Humans sign off, because no code grades clue difficulty (G3).
- Solver lanes are **assist levels**, not content levels:
  - **Relaxed:** first letters shown, live letter check.
  - **Standard:** lengths shown, check on request.
  - **Expert:** no check or reveal until "I'm done".
- The builder shows a **friendliness meter** for user puzzles: crossings per entry, % checked letters, longest unchecked run. Typical layouts measure 1.6–2.1 crossings per entry, 14–22% checked letters and a longest unchecked run of 4.2–5.7. Bands [D] (GF1 R6):
  - **Friendly:** ≥2.0 crossings per entry and no unchecked run over 4.
  - **Typical:** 1.6–2.0 crossings per entry, or a run of 5.
  - **Tough:** any run of 6 or more, with "add a word that crosses X".

**Layout on phones (GF3) [D].**
- Fit is re-run on every `resize`, because the anon first-visit frame shrinks from 592 to 551 px after ready.
- Collapse order:
  1. **full** (title, subtitle, toolbar, status);
  2. **compact** (one 44 px row with title, Help and Menu);
  3. **min** (h1 visually hidden; Menu takes the clue bar's previous-clue slot);
  4. a scrolling, pinch-zoomable stage as the last resort (core C8).
- Cell size is min(width-limited, height-limited, 44). The preferred floor is 28 px; the hard floor is 24 px.
- Measured for 11×11:

| Frame | Chrome chosen | Cell |
|---|---|---|
| 360×640 | compact (592) or min (551) | 29 px |
| 390×844 | full | 32 px |
| Desktop | two-column | 44 px |
| 320×568 | min | 24–25 px |

  On an anon first visit at 320×568 the stage scrolls.
- On phones the clue list never takes board height. It is a sheet, and it shows beside the board only at ≥900 px.

**Onboarding / tutorial.**
- First visit opens the current weekly crossing with a 3-word warm-up overlay: tap a square, type, watch the shared letter fill both words.
- The builder opens with a pre-filled 6-word example, so pressing "Make it" works immediately.
- Rules ≤120 words (QB3). The first puzzle is solvable in under 60 s (warm-up).

**Hint ladder** (one Hint button; GFX):
1. **Start here:** highlights the entry with the most crossed letters filled.
2. **Reveal a letter**, preferring a crossing letter.
3. **Check this word.**
4. **Reveal this word.**
5. **Reveal all**, with no celebration.

At T2, Claude writes a clue nudge ("think of the kitchen, not the garden"), which must pass `clueGivesAway` and the leak check, or the ladder falls back to the code rungs.

**Juice / feel.**
- A letter pops in at 80 ms. The cursor moves to the next empty square in the entry.
- A completed entry gets an underline sweep (200 ms), and its crossing letters glint.
- A wrong full grid shows "Not quite: 3 letters are wrong" with no red flood.
- Win: grid ripple (45 ms per ring) + arpeggio + a **reveal card** with the author's message at about 700 ms (the gift moment). Keepsake: T0 "Copy message"; T2 a PNG/PDF via `downloads`.

**Share card.**
- `Crossing Notes · Kitchen garden · solved 6:40 · 1 hint`: opt-in, spoiler-free, no answers, no URL by default.
- The builder's **Send** composes a two-step message (ROOM H6 means the frame can't put long content in a link): "I made you a crossword: open {homeUrl}, tap 'Open a code', paste: g1-…". The "Copy" fallback can be selected by hand.

**Daily / seed mode [D].** **Weekly, not daily.** One house crossing per local-date week (Monday rotation), with a 13-week runway at launch (~130 clues) and monthly Drops. A daily mini is a separate concept (Pocket Crossing, matrix #29) and waits until this authoring pipeline is proven. Seed mode: "Shuffle layout" increments `layoutSeed`. Seed s shows the s-th distinct layout of the same list, wrapping around (GF1 R7).

**Remix hooks.**
- `text`, `theme`, `puzzles` (entries, reveal message), `rules.maxLane` (`"zoom"` default, `"phone"` to stay at 11×11, `"large"` for desktop or tablet), `rules.checking`, `rules.keyboard` (`qwerty` | `abc` for young learners), `rules.weekly`. `minCrossings` is deliberately not a knob.
- In-page builder: paste a list → validate → play → **Copy code** / **Copy for Claude** / **Save into this page** (owners only; refused on public views with a clear message, REMIX F7–F9).

**Three example remixes.**
1. **Classroom:** "Make this week's 12 spelling words a crossword, with clues a 9-year-old understands, ABC keyboard." Changes `puzzles[0].entries`, `rules.keyboard: "abc"`, `checking: "live"`. GF1's 12-word spelling list had 64 letters, so it builds in the 13×13 zoom lane.
2. **Gift:** "A crossword for mum's 70th with family names, ending on a birthday message, in her favourite green." Changes entries, `reveal`, `theme`, and a neutral title and `claude:search` that don't spoil the reveal (USE R41). Names often share few letters. GF1's eight-family-names list was proved impossible in every box up to 15×15. Expect the builder to name a word and ask for a linking word, such as a pet's name or the town. The REMIX GUIDE tells Claude to add one, not to shrink the list.
3. **Workplace:** "An onboarding crossword of our team's jargon, in brand colours." Changes entries, `theme`, `weekly: false`. Org copies keep the content inside the org.

**Accessibility notes.**
- Cell names: "row 2, column 4, B, in 3 Across 'Pesto herb', 5 letters, and 2 Down".
- Clues are a real list of buttons. Enter moves to the next clue, Shift+Enter to the previous; Tab leaves the grid (one Tab stop).
- The in-page keyboard is the primary input. It never relies on the platform's virtual keyboard inside the frame: there are no `input`, `textarea`, `contenteditable` or `inputmode` elements. A physical keyboard works the same way, and only while focus is on the grid.
- **Keys (GF3 R4) [D].**
  - Size: 29×44 px visible on a 33×48 px hit pitch at 360 px, inside the required 16 px gutters (25/29 at 320, 32/36 at 390). Every point of the keyboard maps to its nearest key. Ten 32 px keys plus gaps cannot fit 328 px, so the old "≥32×48 px" holds only as a hit area.
  - Rows: three at a 48 px pitch, 144 px in total.
  - QWERTY layout: `Q–P / A–L + Next / ⇄ + Z–M + ⌫`. ABC layout: `A–J / K–S + Next / ⇄ + T–Z + ⌫`.
  - ⇄ and ⌫ are 1.5 units wide.
  - No green or yellow key states. The clue bar always sits between the board and the keyboard (look trap, check 12).
- **Key input (GF3 R5) [D].**
  - One capture `pointerdown` listener. Commit on press: WCAG 2.5.2 treats keypad emulation as essential. **No `isPrimary` filter**: it lost 10 of 20 two-thumb taps.
  - `preventDefault()` on press, and one `click` consumed per handled press with a 1 s expiry. That keeps the screen-reader and switch-access `element.click()` path working.
  - Keys are `<button type=button tabindex=-1>`, and the on-screen and physical paths share one `act()` dispatcher.
  - `touch-action: pinch-zoom` on the keyboard strip: a 20–40 px slide otherwise cancels the pointer.
- **Landmarks (GF3 §11).** The clue number is drawn with `::before`, so the visible text stays inside the label. The layout is a `<main>`, with the clue list as a `<nav>`. axe reported 0 violations in every context.
- Two live regions announce the entry and completion.
- No colour-only cues: the selected entry gets an outline plus a tint.
- Supports reduced motion and forced colours. Checking is off by default.

**Definition of done.**
1. **Layout validity.** Run 200 lists × n ∈ {5, 8, 10, 12, 15, 20, 30} × {11×11, 13×13, 15×15} × two length profiles, plus the adversarial file: nested CAT/CATS, reversals STAR/RATS, duplicates including after folding, no shared letters, letter-disjoint groups, words over the lane side, and Æ/Ø/non-Latin input. Requirements:
   - 0 validator failures and 0 malformed errors;
   - ≥99% success for n ≥ 8 lists within the letter budget, under the lane policy;
   - over-budget lists get the named letter-budget error;
   - impossible lists get the words-not-size message.

   GF1 met all of this on 10×12, 13×13 and 15×15. Re-run it once the phone box is 11×11.
2. Determinism: 20 goldens (same list + seed + `GEN` → same layout) in Node and Chromium, **generated with `PZ.rng.create`**. 0 `Math.random` calls.
3. `checkWordPack` / `clueGivesAway` fixtures pass, including the fixed "a sTARTing point" false positive.
4. Codes:
   - encode→decode round-trip on 500 random packs;
   - **a code carrying a layout round-trips and validates**;
   - a one-character corruption gives "This code has a typo";
   - the sanitizer fixtures pass: bidi, zero-width, bare domains, `<script>` text, Café → CAFE, a 2-letter answer rejected, a 16-letter answer rejected;
   - no hash longer than 120 chars is ever produced.
5. Weekly rotation: 2027 local-date sweep with the DST dates.
6. Input. In-page and physical keyboards produce identical states, with the board focused and with nothing focused. Physical letters are ignored when focus is off the grid. 20 paced taps in 1 s, 20 burst taps and 20 two-thumb taps each give 20 letters with zero `pointercancel`. A 20 px slide types exactly one letter. An AT-style `element.click()` types once. A keyboard-only solve and a screen-reader label snapshot pass (GF3 R7).
7. 12-context matrix + 320×568; axe 0 violations (grid, builder, dialogs, reveal card). QB1 must hold at 360×640 in **both** the 592 and the 551 px frames, and at 390×844 in the 796 and 755 frames. It is measured ≥1 s after ready, with `__qa.resizes` recorded: board, clue bar and keyboard fit with no scroll. At 320×568 the stage may scroll at 24 px. Touch tests use page-level CDP `Input.dispatchTouchEvent`.
8. Zero-capability run: build → play → copy code → open the code in a fresh anon session → solve.
9. Fresh-Claude remix test ≥8/10.
10. G7: ≥3 humans plus a fresh Claude; fun ≥4/5. One builder-made puzzle is sent to a non-technical recipient who opens and solves it unaided. Ask whether 29 px cells (11×11, 55 letters) are preferred over 26–27 px (10×12, 60 letters) (GF3 open question 6).
11. The page passes check 58. GF4 estimates it at about 248 KiB: a 92.9 KiB game part, including `crossing-layout.js` (39 KB), plus the 155 KiB core block. G0 search logged.

---

## 7. The @puzzle quality bar (the `puzzle-critic` rubric)

**Use.** 68 checks. A **New** release must pass every check marked ★ and at least 90% of the rest. A **Variant** must pass every ★ check. A **Drop** reruns checks 17–20, 58 and 62–64. Each line says how to test it.

**A. Platform compliance**
1. ★ A single self-contained `index.html` that starts with `<!DOCTYPE html>`, no other files, no `thumb.png`, ≤16 MiB. *Test:* file listing plus a doctype regex. (CAP 1.1, 1.6; PER A30; REMIX F4)
2. ★ No network beyond the page itself: no `fetch`/XHR/WebSocket and no CDN scripts. The only allowed exception is a pinned Google Fonts stylesheet. *Test:* static lint plus the emulator network log. (RT TL;DR 5; LIB; EQA 8)
3. ★ No `alert`/`confirm`/`prompt`/`window.open`. Audio, clipboard and fullscreen start only inside click, keydown or pointerup handlers. *Test:* forbidden-pattern lint; emulator console clean. (RT 2 #35; HPE §5.4; API §4)
4. ★ Fully playable with zero capabilities: with every `use()` returning null, the first puzzle can be finished, won and shared as text. *Test:* anon emulator run to the win. (TYP B10; PER A1)
5. ★ Render first: with `use()` stubbed never to resolve, `data-ready="1"` appears and the board accepts input within 1 s. *Test:* QA fixture. (CAP 2.0.1; SM R1)
6. Every storage access goes through `PZ.state.store` with try/catch, and a status line says where progress lives (account, device or this tab only). *Test:* run with storage throwing; no page error. (CAP 1.4; PER)
7. ★ Hash payloads are ≤120 chars of `[A-Za-z0-9-_.~:]`, and longer content becomes a text code. *Test:* fuzz every builder at its maximum content; assert hash length. (ROOM H2–H3)
8. The gallery edition declares no capabilities (at most `sample` and `downloads`, with fallbacks). `ui` claims only after the private test in §9 U8. *Test:* read the declaration. (NF TL;DR; CAP §2.10)
9. ★ Deterministic: no `Math.random`, `GEN` appears in every seed, and goldens match in Node and Chromium. Goldens are generated with the shipped `PZ.rng.create`, never a research `makeRng`: their warm-ups differ, 15 draws against 12. *Test:* lint plus a golden test. (HPE §1.4; QA §4; ALG A-rules; GF1 E11)

**B. Legal**
10. ★ The title is an own coinage plus a plain genre subtitle. A same-day USPTO + TMview search (classes 9/16/28/41/42) is logged with no live exact-string mark. Not a single dictionary word, no `-dle`. *Test:* log entry with date and links. (LEG §2.4, §7)
11. ★ No third-party game or brand name on any surface: title, `claude:search`, UI text, REMIX GUIDE, comments, share text. No "like X" or "X-style". *Test:* `markHits` lint extended with Bridges, Loopy, Keen, Unruly, Pips, Calcudoku, Word Wheel, Color Link, Codebreaker and one-letter variants. (LEG §2.3, conflict list)
12. ★ Look-trap review: none of the six traps (10×20 tetromino well; 5×6 grey/yellow/green grid with keyboard; 4×4 four-band grid; beige merge tiles; 3×3 six-colour cube; 15×15 premium board), nor the mine-grid bevel and smiley, honeycomb letters, dice tray, or yellow→purple tier board. Trade-dress genres change the look **and** add a rule. *Test:* reviewer plus a fresh Claude asked "what existing game does this resemble?" (CAL G0). (LEG §7 item 4)
13. ★ Inlined code is only MIT/BSD/ISC/Apache-2.0/CC0/Unlicense, each in a `/*! … */` notice. Tatham-derived code carries the full notice. Nothing with unresolved provenance ships. *Test:* licence scan of the inlined blocks. (LEG §5.1)
14. Data provenance: word lists are ENABLE, 12dicts or SCOWL (with its notice). Quotes were published ≤1930 by authors who died ≤1955 (1931/1956 from 1 Jan 2027). An inlined font carries the OFL notice. *Test:* a provenance manifest per content array. (LEG §5.2–5.4)
15. A Credits panel inside the file lists every notice, font and data source, so it survives "Make your own". *Test:* DOM check. (LEG §5.6)
16. No health, brain-training or IQ claims; no fake scarcity; no lead generation. *Test:* copy lint for a banned-word list. (atlas TL;DR 10; PSY Impl A; USE)

**C. Correctness**
17. ★ Every shipped or stored puzzle is proved unique (counter capped at 2, or a completing deduction solver), counted with its givens if it has any; `aborted` counts as a failure. This includes **every CONFIG example in the docs**: SYNTHESIS's own first Lantern Beds sample had 2 solutions (GF2 E3). *Test:* the whole pool, not samples, plus every sample in SYNTHESIS, API.md and the REMIX GUIDE. (ALG A1–A2; CAL G2; GF2)
18. ★ Every puzzle is solvable without guessing at its stated tier, and two-sided (tier T solves, T−1 doesn't), graded with its givens (e.g. `traceSolve(…, {maxTier: T−1}).solved === false`). *Test:* a grade report per puzzle. (PDT TL;DR 2; ALG TL;DR 1; GF2 §6)
19. ★ Live generation is node-capped, p95 ≤50 ms on desktop (else `offThread` or precompute), and falls back to a stored puzzle, never a blank board. Throttled phone proxies are judged on main-thread runs, because CDP CPU throttling does not reach Workers. A lane that misses the bar on desktop (Lantern Beds Expert: 98.7 ms) goes off-thread with prefetch and a stored pool. *Test:* 1,000 seeds per lane, in Node and in Chromium at 4×. (ALG A2; NLS §6; GF2 §8)
20. ★ Dailies key on the viewer's local date. A one-year sweep shows no gaps or repeats and handles 2027 DST dates (Mar 14, Mar 28, Oct 31, Nov 7). *Test:* sweep script. (CAL G6; PSY)
21. Win detection accepts every valid solution the genre allows and re-checks after undo, redo, import and restore. *Test:* property test. (BC A1; HPE §1.1)
22. Save → reload → identical state; saves include `GEN` and the puzzle description. *Test:* round-trip test. (HPE §1.4)
23. ★ `check()` runs on load. A CONFIG error shows the error box with "Copy for Claude" and sets `data-ready`, never a blank page. Content errors name a concrete fix: a square to move, a word to add, or letters to cut. *Test:* ≥8 fault fixtures, including the content kit's own, such as `validateBeds`' six and `checkEntries`' named errors. With the core inlined, the box text and the CONFIG line numbers stay identical (GF4 E6). (REMIX F5–F6; API §3.1; GF1 R5; GF2 §5)
24. Each hint rung is derived from the solver trace. A board with a wrong mark routes to Check, never to a hint built on it. AI-worded text passes the leak check and never decides. *Test:* hint fixture with a stubbed `sample`; a hint-following player solves from empty. (NF F1; AI 4.4; GF2 §4)
25. Any shown par or optimum comes from exhaustive search, or is labelled "target". *Test:* BFS/IDA* per shipped level. (BIC QB10; PLC)

**D. Accessibility**
26. ★ The board is an APG grid with one Tab stop, arrow-key navigation and value-first names. *Test:* keyboard-only solve plus a label snapshot. (A11Y Impl 1–3)
27. Two live regions exist before first use. Moves and wins are announced once, with no spam. *Test:* announcer log. (A11Y; API input)
28. ★ Every drag has a tap or key alternative, and the secondary action works without a context menu (Mark mode). *Test:* scripted tap-only solve. (A11Y; QB13)
29. ★ No colour-only cue: every state has a shape, glyph or pattern, and a contrast mode (Okabe–Ito) exists. *Test:* grayscale screenshot still separates the states. (PTH; A11Y; API theme)
30. ★ `theme.audit()` passes on the shipped hex with a +0.02 margin: ink 7:1, text 4.5:1, marks and UI 3:1, in light and dark, including remixed `CONFIG.theme`. Region tints that a graph colouring may put side by side are compared in **all** pairs (ΔE_OK ≥ 0.03), not only N with N+1. *Test:* audit in CI. (PTH TL;DR 8; GF2 §7; core C9)
31. Reduced motion is respected, with an in-page toggle; ≤3 flashes per second. *Test:* emulated reduced motion; flash count. (GFX; A11Y; WCAG 2.3.1)
32. Forced-colours mode keeps the board and marks visible. *Test:* forced-colors screenshot. (A11Y)
33. ★ axe-core (WCAG 2.2 A/AA) reports 0 violations at start, mid-solve, solved and in every dialog. *Test:* pipeline. (QA)
34. No default timers or time pressure; timer, move counter and mistake count can be hidden. *Test:* default-settings snapshot. (BIC QB11; KE)

**E. Mobile**
35. ★ Board first at 360×640 and 390×844: the board and the live goal line are visible without scrolling. The layout re-fits on every `resize`, because the anon first-visit frame shrinks after ready: 592 → 551 px at 360×640, 796 → 755 px at 390×844. *Test:* screenshot geometry in both frames, ≥1 s after ready, with `__qa.resizes` recorded. (BIC QB1–QB2; GF3 TL;DR 1, R7)
36. Works at 320×568 with pinch zoom and no horizontal scroll. *Test:* matrix context. (BIC QB19)
37. ★ Targets are ≥44 px by default and never below 24 px. **Dense letter controls are an exception:** crossword cells may be ≥28 px where the frame allows and never below 24 px, and on-screen keys ≥29 px visible on a ≥33 px pitch at 360 px (≥25/29 at 320). Boards wider than 7 columns at 360 px keep pinch zoom on. *Test:* computed cell and key sizes; axe `target-size`; elements tagged `data-pz-dense` are exempt from the 44 px harness check. (A11Y §7; HPE §2.2; GF3 R2)
38. ★ One pointer listener with capture. A drag paints every cell crossed. Zero `pointercancel`. `touch-action: pinch-zoom` on drag boards and on keyboard strips. **On-screen keyboards:** one capture `pointerdown` listener, commit on press, no `isPrimary` filter, one click consumed per press. *Test:* CDP touch drag across 8 cells. For keyboards: 20 paced, 20 burst and 20 two-thumb taps give 20 letters each, and a 20 px slide types exactly one. (HPE §3; API §5.2; GF3 R5)
39. Letter-entry templates use the in-page keyboard and never rely on the native virtual keyboard. *Test:* touch-only solve with page-level CDP `Input.dispatchTouchEvent`. The editable-element count (`input`, `textarea`, `contenteditable`, `inputmode`) must be 0. (this doc §6.2; GF3 §10)
40. Burst-safe: 20 taps in 1 s produce exactly 20 state changes. *Test:* input fixture. Letter-entry templates also run the paced, burst and two-thumb runs in both the 592 and 551 px frames. (BIC QB14; GF3 R5)

**F. Game feel**
41. ★ State changes in the same frame, feedback in ≤100 ms, nothing frequent takes >400 ms, and input is never blocked except by the win flash. *Test:* performance marks. (GFX §2)
42. The win runs ≈2 s (settle → ripple at 45 ms/ring → arpeggio → dialog at ~700 ms). Nothing is celebrated after Reveal or Solve. *Test:* timeline capture. (GFX §4)
43. ★ Unlimited undo and redo; Restart is undoable; one drag is one undo step. *Test:* history fixture. (GFX §8–10; API state)
44. Synthesized sound is on at 70% and mute persists; haptics are off by default. *Test:* prefs snapshot. (GFX calm bundle)
45. Rule highlighting is on and answer checking is opt-in. Errors are explained in a sentence, not only by colour. *Test:* error fixture. (GFX §8)
46. Zero `requestAnimationFrame` calls while idle. *Test:* rAF counter over 5 s idle = 0. (BIC QB18)

**G. Onboarding**
47. ★ A new player finishes the first puzzle in under 60 s. The first five levels follow learn → develop → twist → mastery, with ≤1 new concept each. *Test:* `lintProgression` with concepts read from the solver trace, not declared, run over the first five levels plus the next three. A concept first used in level 4 can only be reused once within five levels. (PDT §7; GFX §7; GF2 §6)
48. Rules text is ≤120 words with a validated worked example. *Test:* word count; the example passes `check()`. (BIC QB3)
49. Visible lanes start at Relaxed, with ≥3 honest presets ranked by solver effort or playtest. *Test:* grade report per lane. (BIC QB9; PSY)
50. Hints are offered, never forced: after 90 s without progress, 3 errors in 60 s or 6 undos in 30 s; ≤1 offer per 2 min and ≤3 per puzzle; a purist toggle. *Test:* fake-clock fixture. (PSY Impl)
51. Continue comes first: a returning player lands on their saved puzzle, and finishing the daily shows "done for today". *Test:* reload fixture. (PSY Impl A)

**H. Remixability**
52. ★ Page order: `<title>` → `claude:search` → REMIX GUIDE (≤40 lines, ≤3,000 chars, 9 sections, ending with "Before you finish") → `var CONFIG` → ENGINE. *Test:* static check. (REMIX F2–F3)
53. ★ Every user-facing and aria string lives in `CONFIG.text`, the theme in `CONFIG.theme` (5 hex per mode plus radius and font), and the content in one array between `/*PUZZLES*/` markers, with ids matching `^[a-z0-9-]{1,30}$`. *Test:* static scan finds no user-facing literal in ENGINE. (REMIX F3; BIC QB28)
54. ★ `check()` covers every CONFIG path with "CONFIG.path: problem; fix" messages; `window.__qa.errors` and `.warnings` are empty on the shipped page. *Test:* QA read. (REMIX F5–F6)
55. ★ Fresh-Claude remix test: 10 standard requests; ≥8/10 pass with still-works = 2 after ≤1 repair, ≥6 first time. Variants run the smoke set (requests 1, 3, 4, 5, 10) and need ≥4/5. *Test:* logged run. (REMIX test protocol; CAL G8)
56. Content templates ship an in-page maker: play via a ≤120-char hash or a text code, "Copy for Claude", and "Save into this page" for owners only. *Test:* maker fixture per tier. (REMIX F7–F9; USE)
57. ★ Visitor-made content is labelled "Made by a visitor, not by @puzzle", rendered with `textContent`, blocklist-scanned and length-capped. *Test:* XSS and sanitizer fixtures. (USE `sanitizeGift`; REMIX)

**I. Performance**
58. ★ **Size budget (replaced after GF4).**
    - **Page:** ≤300 KiB raw (fail); warn above 256 KiB.
    - **Core block:** the `pz-core` block is byte-identical to the release's inline build, and the sha256 in its banner matches a recomputation. It is ≤160 KiB (warn above 150 KiB), and no module in it exceeds 60 KiB.
    - **Game part:** the page minus the core block, inlined `data:` assets included, is ≤140 KiB; warn above 100 KiB.
    - Gzip is recorded, not gated. QB4's wire ≤350 KB then holds automatically.

    *Test:* size step in the pipeline; the critic recomputes the banner hash. (GF4 R-1, §5; REMIX F4; QA §12; BIC QB4)
59. `data-ready="1"` within 1 s on desktop headless, plus one measured run on a real mid-range phone before the first public release. *Test:* QA timing plus a device log. (QA; §9 U5)
60. No long task >50 ms in response to input. Generation above 50 ms runs `offThread` or is precomputed. *Test:* long-task observer. (NLS §6; HPE)
61. Works offline after load: no request after the first frame. *Test:* emulator offline toggle. (BIC QB21)

**J. Metadata (title, `claude:search`, thumbnail, description)**
62. ★ `<title>` is 2–4 words in sentence case: the coined name only (a coined name counts as a proper noun, so "Lantern Beds" is fine). The generic subtitle appears in the page header and in `claude:search`. *Test:* static check. (CAP 1.9; LEG §2.4)
63. ★ `claude:search` comes right after `<title>`: 2–4 plain sentences, <600 chars, saying what it is, what you do and how it looks, with generic genre names. No third-party names, no private facts, updated on every edit. *Test:* static length check and name lint. (CAP 1.9; TYP B6; LEG §2.3)
64. ★ The start position is the thumbnail. The first frame, before any interaction and in both light and dark, shows the board, the title and a readable goal line, with no spinner, dialog, empty state or cookie-style overlay. Gift templates show a neutral poster, never the reveal. *Test:* screenshot at load in both themes, reviewed at 400 px wide. (digest-design poster rule; USE R41; Finding 2)
65. Visible puzzle ID or number plus date plus credit, and links and codes rebuild the same board after a release. Codes for generated layouts carry the solved layout itself, not only a seed, and the decoder validates it. *Test:* old-code fixture. (BIC QB5–QB7; GF1 R4)
66. ★ Share text is opt-in, spoiler-free, URL-free by default and uses the contrast glyph set. It includes title, number, lane, time and hints. *Test:* share fixture. (GFX; PSY; BIC QB26–QB27)
67. Provenance line: one honest sentence on how instances are made ("generated and solver-checked; daily boards reviewed by a person"). Lab items show their review date. *Test:* DOM check. (BIC QB23; CAL tier rule 3)
68. The profile/collection description is 1–2 sentences, consistent with `claude:search`, generic genre only, no AI-first framing. *Test:* review at publish; no length limit is known (§9 U12). (GRO; AIN; LEG)

---

## 8. Risks and mitigations

| # | Risk | Likelihood / impact | Mitigation [D] | Trigger to act |
|---|---|---|---|---|
| R1 | **Explore curation is opaque**, so we may never be featured. | High / High | Owned channels first: newsletter, Discord, the early-access ring. A private soft launch. Show HN only for new mechanics. Hand-written launch stories. Treat Explore as a bonus. | No feature by week 8 → shift effort to communities (GRO §F) |
| R2 | **Ultra dependency**: profile creation and updates need Ultra, its price is unknown, and a lapse can break public links. | Medium / High | Decide the account by Dec 21. Keep every artifact usable as "Anyone with the link" without a profile. Log every link outside the platform. | Ultra unavailable → publish links only; pause the Drop model |
| R3 | **Production frame differs from the emulator** (multi-file start, hash survival, CDN, `ui`, copies). | Medium / High | Single file, no CDN, hash ≤120. One private production smoke test per prototype before public launch (§9 U1–U4). | Any smoke failure → hold the release |
| R4 | **Core size.** The inline build is 154.7 KiB, about 54k tokens per remix read. Source: 180,458 B at 13:14Z, +9.8% in one day. A prototype page is about 250 KiB, about 87k proxy tokens per full read, which is 45% of the smallest current context window. | High (measured) / Medium | C3 (one inline build, cut-first items), C10 (`build.js` with gates), check 58 (page ≤300 KiB, core ≤160 KiB, game part ≤140 KiB). No per-game builds, no minifying without evidence (GF4). | Inline build >150 KiB → land the cut-first items. Remix A/B on the full page <8/10, or more than 1 below base → switch to the minified inline build (GF4 R-7) and re-test |
| R5 | **Trademark collision** on a coined name (none searched yet). | Medium / High | G0 search per title, logged same day, before any public text. Keep a spare name per slot. | A live exact-string mark in the classes → rename |
| R6 | **Tatham-provenance code** (`cages.js`, `loop.js`). | Known / Medium | Not in the first 12. Resolve the notice before Sum Cellar or Fence Line. | — |
| R7 | **Phones are slower than measured.** All timings are desktop Node or headless Chromium. The 4×/6× CDP throttle is host-relative and does not reach Workers (GF2 E4). | Medium / Medium | Stored dailies; `offThread` generation with prefetch (Lantern Tricky and Expert, the crossword builder); stored Expert `POOL`; 50 ms long-task check; a real-device pass before launch. | p95 >50 ms on the phone → precompute practice packs |
| R8 | **AI belief penalty / "tech demo" perception.** | Medium / High | Never lead with AI. Provenance line says "solver-checked". House art direction with a signature element (QB24). Hand-made first five levels. | Negative comments citing AI → audit the copy |
| R9 | **Remix success below the bar** (v1.0 was 2/3 even author-run). | Medium / High | REMIX F3 shape enforced by core C1. The `check()` error box. The fresh-Claude test as a ★ gate. Simplify CONFIG before adding features. | <8/10 → fix the guide or schema, not the test |
| R10 | **Visitor-content abuse** (slurs, links, spoofing in codes). | Medium / Medium | `sanitizeGift`, blocklist, `textContent`, "Made by a visitor" label, codes never auto-publish anything. | Report received → add the term to the blocklist, Drop |
| R11 | **Mobile keyboard and focus inside the iframe.** The in-page keyboard passed every test in headless Chromium in the frame emulator: taps, bursts, two thumbs, slides, AT clicks and axe (GF3). It is untested in WebKit, iOS and screen readers. | Medium / Medium | In-page keyboard as primary input, with no editable elements; physical keyboard secondary; GF3 R5 input rules; WebKit test in §9 U6. | iOS focus failure → keyboard-only mode is the default |
| R12 | **Spoilers are client-side** (answers live in the page). | Certain / Low | Accept for puzzles; PBKDF2→AES-GCM locks for escape answers (deterrence only, NM §4.3); gifts never put the reveal in the title or meta. | — |
| R13 | **Schedule slip** (one-person pipeline, holidays). | High / Medium | R1 until the buffer is ≥3 weeks; slide the slate rather than skip gates; the Courtyard Shuffle → Nine Rooms fallback. | Buffer <2 weeks → step down a rhythm (CAL) |
| R14 | **Kids and education audiences** (COPPA-style expectations). | Low / High | Templates are positioned for teachers and parents; collect nothing; no student names in links (USE §5.3; KE TL;DR 8). | — |
| R15 | **Platform beta changes** (runtime contract 0.2.109, Explore rules). | Medium / Medium | Pin the contract; a re-run checklist per platform change; the weekly update session checks release notes. | Contract bump → rerun PC checks on all live items |
| R16 | **"My list in" disappoints.** Crossing Notes holds about 55 letters on a phone grid and never 30 entries. Some lists, often of names, cannot be laid out in any box up to 15×15 (GF1). | High / Medium | Live letter counter. Automatic lane fallback. Named words-not-size errors that ask for a linking word. A 20-entry cap. The REMIX GUIDE tells Claude to add a linking word. | Playtest or comments show builder failures → revisit the 2×2-block rule and the guided 2-crossing search (GF1 open questions 4–5) |
| R17 | **A ~250 KiB page lowers remix success.** The core is 85% of a full page, and the effect on a fresh Claude is untested (GF4 §7 Q1). | Medium / High | The REMIX GUIDE lines "skip the core; anchor on whole CONFIG lines". Base-versus-full-page A/B before the first public release. | A/B fails → GF4 R-7 (API-index plus minified core block) and re-test |

---

## 9. What we still do not know

| # | Unknown | Why it matters | How we find out (owner: release lead) | Blocks |
|---|---|---|---|---|
| U1 | Does a single-file artifact start for signed-out viewers **in production**, and does a multi-file one fail there too? | The whole vehicle decision | Publish a private test artifact; open it signed out and in the mobile app | Public launch |
| U2 | Does a ≤120-char hash survive Share → Copy link, the Explore preview and the mobile apps? | Challenge codes and picture links | Same private artifact; test each path | Hash features |
| U3 | What does "Make your own" copy (declaration, contract, `db` rules, `assets`, `claude:search`, `localStorage`), and is the copier `isOwner()`? | Every T2 feature and Snapshot Shuffle sharing | Copy the test artifact with a second account | T2 features; slot 7 scope |
| U4 | Does loading from a CDN count as "connecting to other websites" in production? | Library choices | Private test | Nothing (we inline) |
| U5 | Real phone timings: generation, first frame, input latency. Today there are only 4×/6× CDP proxies (GF1 §2.5, GF2 §8, GF4 §3.1), which do not throttle Workers. | Live generation and the 50 ms rule; whether Tricky must be off-thread | One mid-range Android and one iPhone before Jan 4. Rerun `gap-2/bench-lanes.js`-style and `gap-1/chromium-goldens.js`-style timing on the device. | Practice-mode design |
| U6 | WebKit and screen-reader behaviour (VoiceOver, TalkBack) of the APG grid and the in-page keyboard. | Accessibility claims | Device run with both readers | The "accessible" claim in copy |
| U7 | Do the human solve rates match the tier bands (0.92 / 0.80 / 0.60)? | Honest lanes (QB9) | G7 playtests plus aggregate counts from lab twins (ANA) | Lane labels after week 4 |
| U8 | Does declaring `ui: {claims: "all"}` change anything for "Anyone with the link" viewers? | YOL DoD item; docs recommend it for games | Private A/B artifact | Adopting `ui` |
| U9 | How does Explore pick "Everyone" items, and does `claude:search` feed search or picks? | Metadata effort | Watch the featured items; ask through official channels if one exists | — |
| U10 | Is `sample` available to signed-in outsiders on a public link (NF H5)? | Wider AI hint reach | Private test with a second account | — |
| U11 | Does `localStorage` persist in the apps and inside Explore previews? | Streaks and Continue | Device test | Copy wording about saving |
| U12 | Profile and description limits; view-counter semantics (unique? previews counted?). | Metrics (G9) | Read the profile UI at setup; compare logs | Week-12 review |
| U13 | Trademark status of all 12 coined names. | Names | G0 searches Dec 14–20 | Each release |
| U14 | Ultra price and launch date. | R2 | Account decision | Profile |
| U15 | Real `sample` latency and quality for hint rewording on live puzzles. | T2 hint value | Owner-mode test on Lantern Beds | T2 hint polish only |
| U16 | Licence for templates as copied by strangers: what licence do *our* pages carry for remixers? | Remixers' rights; our Credits panel | Decide a licence line (owner decision; LEG open question) | Public launch copy |
| U17 | Does a fresh Claude remix a ~250 KiB page (core inlined) as well as the 28 KiB template? | Check 55 on every real template; R17 | GF4 §7 Q1: 10-request protocol on `pages/base` vs `pages/fat-headers-kept`, fresh sessions, tokens read per request | First public release |
| U18 | Real Claude token counts per page (only proxies so far: legacy tokenizer and o200k) | Calibrates the 300/256 KiB lines | One `count_tokens` call per page variant (needs an API key) | Check 58 thresholds (soft) |
| U19 | At what page size does the gallery lose its screenshot? Does `artifact.publish` (Save into this page) accept a 250 KiB page (`too_large` has no stated size)? | Thumbnails; the owner Save path | Private test copies at about 200 KB and about 1 MB; Save on the owner's copy of a full page | Maker "Save into this page" |
| U20 | Production chrome on phones: which banner wording and height, whether view-only stays bannerless, the 18 px gap at 320×568, landscape phones (about 312 px tall) | The phone layout budget (C8) | Device run on the private test artifact | Crossing Notes phone layout sign-off |
| U21 | Do players prefer 11×11 at 29 px (55 letters) or 10×12 at 26–27 px (60 letters)? Are the T3–T5 hint sentences understood? | Lane defaults; hint wording | G7 playtests (GF2 OQ 2, GF3 OQ 6) | Lane labels after week 4 |

---

## 10. Contradictions resolved

These are contradictions the four gap-fills found between this document, the knowledge base and each other. Each row picks one answer. The earlier conflicts are in Appendix A. Rows marked "→ owner" change a file this synthesis does not own; the fix is recorded here and handed to that file's owner.

| # | Contradiction | Resolution [D] | Evidence |
|---|---|---|---|
| 1 | §6.1's CONFIG sample `aabb/aabb/ccdd/ccdd` vs §6.1's own guarantee and checks 17–18 | The sample had **2 solutions**: every 4×4 map that keeps both no-touch permutations is ambiguous. It is replaced by `abbb/aabb/ccdd/ccdd` with givens. Check 17 now covers doc samples. | GF2 E3; re-run here with `starbattle.js` (H) |
| 2 | §6.1 "Expert practice ≈25 ms (11 attempts × 2.2 ms)" vs measurement | **About 100 attempts.** The estimate read "T5 ≈ 9%" as a per-attempt rate, but it is a share of *successful* boards; per attempt it is 1.0% at 8×8. p95 is 98.7 ms on desktop and 454 ms at 4×, and `maxTries: 200` aborts 11.5% of seeds. Expert is off-thread with `maxTries: 2000` and a stored pool. | GF2 E4–E5 (H) |
| 3 | §6.1 "zero aborts; p95 ≤50 ms" (DoD 1) vs Expert | Kept for the live lanes. Tricky and Expert are off-thread with prefetch, and Expert has a stored fallback. | GF2 §8 |
| 4 | §6.2 "5–30 entries in 10×12, ≥32 px cells" vs measured capacity and frame | **5–20 entries under a letter budget.** Phone 11×11 holds ≤55 letters at 29 px, zoom 13×13 ≤72 letters at 24–25 px, and 15×15 is opt-in. 30 entries never fit (0/1,200), and 10×12 with the keyboard gives 26–27 px cells. | GF1 §2.2–2.3; GF3 TL;DR 4–6 (H) |
| 5 | GF1's phone lane (10×12, ≤60 letters, "≈34 px") vs GF3's (11×11, ≤55, 29 px) | **GF3 wins.** GF1's 34 px figure considered width alone, and with the keyboard shown height is the limit. 11×11 gives larger cells than 10×12 at nearly the same capacity: 98.4% at 51–55 letters and 99.0% pooled over 41–55. The 60-letter budget on 11×11 (97% at 56–60) stays a playtest option (U21). | GF3 §5–6 |
| 6 | GF1's 13×13 cell estimate "≈26.5 px" and "~620 px needed" vs measurement | **24–25 px.** It fits 592 px (compact chrome) and 551 px (min chrome), because the measured keyboard is 144 px, not 165. | GF3 §6 |
| 7 | §6.2 "Keys ≥32×48 px at 360 px" vs geometry | 29×44 visible on a **33×48 hit pitch**. Ten 32 px keys cannot fit inside 328 px with gaps and the required 16 px gutters. | GF3 §7 |
| 8 | Check 37★ "≥44 px targets" vs crossword cells and letter keys | Dense letter controls are exempt: cells ≥28 px where the frame allows (never <24), keys ≥29 px visible on a ≥33 px pitch. 127 of 133 targets on a crossword phone screen are under 44 px; axe `target-size` (24 px) passes. | GF3 §11 |
| 9 | §6.2's greedy builder "never produces a broken grid" vs measurement | Validity holds, but the greedy alone places all words for only 68.5% of 8-word lists and fails the brief's own herbs list. A complete search (step 6) is added. | GF1 §2.2, E8 |
| 10 | Check 58 / DoD 11 "page ≤150 KB raw", C3 "trim core to 66 KB, `--only` builds", REMIX F4 "core <48 KiB so a core swap fits one edit" vs measured sizes | **The budget is set by reading, not by those figures.** Page ≤300 KiB; core inline build ≤160 KiB; module ≤60 KiB; game part ≤140 KiB. No per-game builds, because subsets save 3.5–7.7%; no minifying. A whole-core swap is not a remix: @puzzle rebuilds its own pages from the repo. REMIX F4 build checks #6–#7 → owner (GF4 R-9). API.md §4 → owner (C11). QA §12's gzip tiers become raw tiers → owner (GF4 R-10). | GF4 TL;DR 1–11 (H sizes; M budget) |
| 11 | Error format "CONFIG.path: problem; fix" (C1, GF1) vs core's phrase style "CONFIG.path has 2 solutions. Fix: …" (API §3.1, GF2) | **Both pass** if the path comes first, then the problem, then a concrete fix. Custom rules return only the phrase, and core adds the path. | API §3.1; GF1 §1; GF2 §5 |
| 12 | Research generators' `makeRng` (12 warm-up draws) vs `PZ.rng.create` (15) | Goldens are always generated with the rng that ships. Appendix A row 5 ("pass `PZ.rng`; bump `GEN`") is extended. | GF1 E11 (H) |
| 13 | USE `sanitizeGift` vs §6.2's "codes carry the solved layout" | `sanitizeGift` dropped the layout, turned Café into CAF, kept 2-letter answers and truncated at 15. It is fixed before use, and DoD 4 now has fixtures for each fault. | GF1 E12 (H) |
| 14 | USE `normAnswer` "accents fold" vs non-decomposing letters | Æ Œ Ø Ł Þ Đ Ĳ are silently dropped (Ørsted → RSTED). This is now a named error with a fold table. | GF1 E1 (H) |
| 15 | `theme.audit` compares region N with N+1 only vs graph-coloured tints | Audit compares all pairs a game uses (C9, check 30). | GF2 §7 |
| 16 | emulator-qa §6.2/§11.6 "only touch emulation works; clicks stay mouse" vs measurement | Page-level CDP `Input.dispatchTouchEvent` reaches the cross-origin frame as trusted touch, followed by `click`. Touch tests use it. → owner of emulator-qa.md. | GF3 §13, E5 (H) |
| 17 | probe-runtime "anon frame difference only on the first load of a serve" vs measurement | The difference is per artifact and per browser profile, until the banner has been visible for about 1 s (key `frame:creator-terms`). → owner of probe-runtime.md. | GF3 E2 (H behaviour; M mechanism) |
| 18 | §6.1 tutorial list (planned) vs what the solver could verify | Tutorial 2 needed a 200k-seed search: only 2 of 6,000 5×5 T1 boards avoid the diagonal rule. The verified boards replace the plan. | GF2 §6 |
| 19 | WP "a whole-English accept list fits in one page" (front-coded ENABLE is 296.7 KB as inline gzip+base64) vs the new check 58 | The page fails above 300 KiB, and the game part above 140 KiB. Base64 also costs 173–182% more tokens than chars/4. Templates inline a per-length or trimmed accept list (a 5-letter list is 15.2 KB) and measure it. Neither prototype needs ENABLE inline. A full dictionary waits for a measured exception. | WP TL;DR 3; GF4 §4–5 |

## 11. Remaining gaps

**Critic gaps and their status.** The critic's list as relayed to this step carried two gaps in full. The relayed text was cut off after the second, so any further critic items are not visible here. Check them against the critic's original output before closing the synthesis. GF3 and GF4 answer two more gaps.

| Gap | Status | What is still open |
|---|---|---|
| Crossing Notes layout builder (critic #1) | **Filled** (GF1): built, validated, capacity measured, defaults named | Port to the page with `PZ.rng.create` goldens. Re-run the DoD 1 sweep with the 11×11 phone box. The 2×2-block rule and a guided `minCrossings: 2` search are unexplored (GF1 OQ 4–5). Real-phone timing (U5). |
| Lantern Beds solver kit (critic #2) | **Filled** (GF2): trace, hints, repair, givens, tutorials, colouring, lane timings | Hash encoding of givens within 120 chars (not built). A hill-climbing generator for faster Expert boards. A repair that minimises visual change for free-hand paintings. Wording for rows↔columns pigeonhole hints. Human calibration of hints and tiers (U7, U21). |
| In-page keyboard and phone layout | **Filled** (GF3), Chromium only | WebKit and iOS focus, double-tap zoom on repeated letters, VoiceOver and TalkBack activation of `tabindex=-1` keys, production banner wording and height, landscape phones, real font metrics (U6, U20) |
| Page and core size budget | **Filled** (GF4) | The remix A/B on a full page (U17), real token counts (U18), screenshot and `too_large` thresholds (U19), live core drift (re-run `gap-4/measure.js` after each core review) |

**Not filled, and not a gap-fill topic:**
- **Production behaviour** of single-file start, hash survival, what copies keep, `ui` claims and CDN loading (U1–U4, U8). It needs a private published test artifact, which this unattended run may not create.
- **G0 trademark searches** for the 12 titles (U13). §3.5 is a screen, not a clearance.
- **Fresh-Claude remix runs** (REMIX H3) on any real template. Only the author-run v1.0 test exists.
- **Human playtests (G7)** for every lane and tier label (U7, U21).
- **Owner decisions:** the Ultra account (U14) and the licence line for remixers (U16).
- **The NF human test tasks H1–H14** and **REMIX H1–H8**, all owner tasks on private copies. Most map to U1–U3, U5–U6, U10–U11 and U15.
- **Files outside this synthesis** that need the §10 corrections: API.md §4 and core/README (C11), remix-architecture F4 #6–#7, qa-automation §12, emulator-qa §6.2/§11.6 and the probe-runtime correction table.

**Platform reports.** `platform/remix-architecture.md` and `platform/native-features.md` both exist and are reflected here:
- REMIX F2–F10 in §4.1, §6 and checks 52–57.
- NF F1, F2, F4, F6, F8 and F9 and the tier model in §4.1, §5.3 and §6.
- NF's ranking and the `TEAM_FEATURES` switch were added in this pass (§4.1, §5.3).

---

## Appendix A. Conflicts between sources, resolved [D]

| # | Conflict | Resolution | Why |
|---|---|---|---|
| 1 | TYP, CAP 1.8 and GRO R6 say "ship `thumb.png` / multi-file / light+dark thumbnail" (also YOL §7 DoD). PER A30 and REMIX F4 say multi-file did not start for anon. | **Single file, no `thumb.png`.** YOL's thumbnail DoD item becomes §7 check 64 (the start position, in light and dark). | Emulator evidence beats docs advice; playability for T0 comes first. |
| 2 | USE and digest-product: gift links in `#g1-…` (295–810 chars measured, encoder allows 1,800). ROOM: hash ≤128. | Hash ≤120; `g1-…` codes travel as **text** with "Open a code". | Measured limit. |
| 3 | CAP §2.10 and YOL DoD: `ui: {claims: "all"}`. NF: the gallery edition declares nothing. | Undeclared until the private test (U8). | Unknown effect on public viewers. |
| 4 | API §8 Q6 CONFIG+CONTENT vs REMIX F3 `var CONFIG` with `/*PUZZLES*/`. | **REMIX F3** (core C1). | Tested with remixes; the newer spec. |
| 5 | Research generators default to mulberry32; core uses sfc32. | Pass `PZ.rng` into every generator; bump `GEN`; regenerate goldens with `PZ.rng.create` (§10 row 12). | One determinism contract (HPE §1.4). |
| 6 | WP `dailySeed` defaults to UTC; PSY and CAL use the local date. | **Local date** via `PZ.rng.daily`. | Retention and "done for today". |
| 7 | Live daily generation vs stored givens (ALG R12). | Dailies are **stored** (150-day runway, monthly +30); practice is live. | Reproducible, reviewable dailies. |
| 8 | HPE: `touch-action: none` on boards. Core: `pinch-zoom` on drag boards. | Core's `pinch-zoom` stands. It also blocks one-finger panning, so drags don't cancel, and keeps zoom (QB19). Verified by the API §5.2 touch-drag test. It also applies to on-screen keyboard strips, where a 20–40 px slide otherwise cancels the pointer (GF3 E8). | Satisfies both needs. |
| 9 | 44 px default targets vs 24 px legal minimum. | 44 px by default. Phone lanes may go to ~32–41 px (8–10 columns) with pinch zoom on; never <24 px. Letter-entry cells and keys are dense controls (§10 row 8): cells ≥28 px where possible, keys 29 px on a 33 px pitch. | 8×8 at 360 px is 41 px. |
| 10 | PSY: share is opt-in. GRO: share links on by default. | Share is opt-in, and text carries no URL by default. | Calm defaults; spoiler safety. |
| 11 | CAL G7 (Puzzled Pint fun >2.5) vs YOL DoD (avg ≥4/5). | **≥4/5** for New, ≥1 human for Variants. | Craft is the moat. |
| 12 | REMIX (10 requests, ≥8/10) vs CAL G8 (≥4/5). | New: the full 10. Variant: smoke set ≥4/5. | The superset for new engines. |
| 13 | CAP example "like Rush Hour" in `claude:search` vs LEG (no third-party names). | **LEG wins:** no third-party names anywhere. | Legal risk. |
| 14 | GRO: 4–6 templates at go-live. CAL: R1 while building the buffer. | 2 at go-live (Jan 4–6), 4 by Jan 20, 12 by Mar 24. | Finish fewer, better; keep the buffer. |
| 15 | YOL: 1 AI-native flagship in the first 10. | None in the first 12; the AI moment is "Make your own" plus T2 features. | Findings 1 and 10. |
| 16 | REMIX F4: core <48 KiB. API §4: 60/66 KB. Measured: 164 KB (morning) and 180 KB (afternoon). | **Superseded by §10 row 10.** One inline build ≤160 KiB, module ≤60 KiB, page ≤300 KiB, game part ≤140 KiB. The first resolution (66 KB per game build, page ≤150 KB) was unreachable by any measured build (GF4). | Core C3; GF4. |
