# Atlas: Classic Board, Card and Tabletop Puzzles

_Scope: a catalogue of 61 classic board, card, dice, domino and mechanical puzzle mechanics whose rules are public domain or whose content is openly licensed, for the @puzzle program on Claude artifacts. It covers chess puzzles (with a measured profile of the CC0 Lichess puzzle database), go/tsumego, draughts, shogi and other abstract-game problems, patience/solitaire games (with published winnability figures and solvable-deal generation), bridge double-dummy problems, dice and domino puzzles, and digitized mechanical puzzles. Every content set has a licence, a size, an embedding plan and legal notes. The atlas ends with a ranked top-15 · Researched 2026-12-10_

---

## TL;DR

- **Lichess is the best open content source in this domain.** The Lichess puzzle export is **CC0** ("research, commercial purpose, publication, anything you like"). It holds **6,217,718 puzzles** (file updated 2026-12-02) with 11 CSV fields: PuzzleId, FEN, Moves, Rating, RatingDeviation, Popularity, NbPlays, Themes, GameUrl, OpeningTags, DailyDate [S1] (H).
- **Measured profile of that export.** We downloaded the 311,006,374-byte `.csv.zst` and counted every row [S2] (H):
  - Mate tags: mateIn1 917,785; mateIn2 822,998; mateIn3 200,354; mateIn4 29,342; mateIn5 6,295. "mateIn5" means "5 or more" [S3].
  - Rows with Popularity ≥ 90 and NbPlays ≥ 1,000: **1,762,294**.
  - Median rating 1411. 10th percentile 797, 90th percentile 2240 (corrected in verification: full-scan values; the earlier 1415/797/2241 came from a 1-in-50 sample) [S88] (H).
  - 73 distinct theme tags.
  - A compact "FEN|moves|rating" row takes a median **81 bytes** (middle half 74–88 B, 95th percentile 100 B), so 10,000 puzzles fit in under 1 MB of the artifact's own files [S88] (H).
- **Two presentation gotchas.** The FEN is the position *before* the opponent's move: apply `Moves[0]` first, and the player's solution starts at `Moves[1]` [S1] (H).
  - Lichess makes one exception to "only moves": for "mates in one", "any move that checkmates should win the puzzle" [S1] (H).
  - (corrected in verification) This covers the *final* mating move of longer puzzles too, not only mate-in-1 puzzles. In a 400-puzzle re-check, the final position had more than one mate in 26 mate-in-2 and 44 mate-in-3 puzzles [S88] (H). So accept any checkmate on any last move.
  - Mate-in-1 puzzles with more than one mate: 5 of 200 in our first sample [S9], and 180 of 5,000 (3.6%) in an independent re-check [S88] (H).
- **Verify in the page only for user-made puzzles.** A naive chess.js search confirmed all 200 sampled mate-in-2 keys, and every one was a unique key. It took a **median 315 ms (p90 700 ms, max 2.1 s)** per puzzle on a 2.3 GHz Xeon. The same search did not finish 60 mate-in-3 checks in about 9 minutes [S9] (H). An independent re-run on a different random sample of 400 confirmed 400/400 unique keys, with a median 289 ms, p90 694 ms and max 2.7 s; the maximum depends on the sample [S88] (H). So ship pre-verified banks, and verify live only mate-in-1 and mate-in-2 that users submit.
- **Library licences decide what we can embed.**
  - Safe: chess.js (BSD-2-Clause, v1.4.0) [S5], cm-chessboard and chessboard.js (MIT) [S7], besogo and @sabaki/go-board (MIT) [S25], Freecell Solver (MIT/Expat for most code, with two `kaz_tree` files under BSD-3-Clause, and an Emscripten build) [S39], DDS bridge solver (Apache-2.0, with WebAssembly targets) [S53].
  - Avoid inside remixable artifacts: chessground and stockfish.js (GPL-3.0) [S6][S8] and Solvitaire (GPL-2.0) [S87]. GPL tools can still run *offline*, because "the output of a program is not, in general, covered by the copyright on the code" [S84] (H).
- **Rules are free. Composed problems are a grey zone.**
  - Game ideas, names of games and methods of play are not protected by US copyright [S14] (H).
  - A 2016 New York federal ruling treated chess moves as unprotectable facts, but the Swiss IP Institute says the question "cannot be answered conclusively" [S13] (H).
  - Composed problems and studies are treated as an art form [S11] (H), so treat them as possibly copyrighted.
  - Safe policy: use CC0 data (Lichess), works published 1930 or earlier (public domain in the US since 1 Jan 2026 [S15], H), or our own generated content.
- **Go has no large, cleanly licensed tsumego set.**
  - Classical collections are centuries old: Xuanxuan Qijing (1349) [S19] and Igo Hatsuyōron (1713, 183 problems, solutions added only in 1914 and later editions) [S22] (H). Tasuki's transcriptions list 347, 520, 183 and 1,107 problems across the main classics [S20] (H).
  - The Cho Chikun encyclopedia "is copyrighted and is not freely distributable" [S21] (H). Go Game Guru's set is **CC BY-NC-SA 4.0** [S23] (H).
  - Plan: classic *positions* plus our own solution trees, checked offline with KataGo (MIT) [S25].
- **Solitaire winnability is now well measured.** Solvitaire (JAIR, Feb 2026) gives 95% confidence intervals for 73 variants of 35 games [S42] (H). Examples:
  - FreeCell 99.998881%. With 2 cells 79.544%, 1 cell 19.348%, 0 cells 0.2137%.
  - Thoughtful Klondike 81.945% ± 0.084%. Golf 45.109%, Black Hole 86.944%, Baker's Game 75.053%, Gaps (basic) 24.902%.
  - (corrected in verification) "Thoughtful" means the player knows every card, but face-down cards still cannot be moved until uncovered. The paper says this "is subtly different from a variant in which all cards start face-up" [S42] (H). The 81.945% figure therefore holds only if hidden cards are shown but stay locked.
  - The number of free cells is therefore a difficulty knob with known odds.
- **FreeCell numbered deals use a documented formula.** The generator is the Microsoft C LCG (×214013 + 2531011, then `>>16 & 0x7FFF`) [S39][S40] (H). All of the original 32,000 deals except **#11982** are solvable [S38] (H). Among 8.6 billion FreeCell Pro deals, 102,075 are impossible [S37] (H). Our JS port of Freecell Solver's MIT generator reproduces the published layout of deal #1 [S41]. It also matched a compiled build of Freecell Solver's C generator for all deals 1–32,000 [S88] (H, upgraded in verification).
- **Mechanical puzzles have exact, citable constants.** These make good difficulty anchors and "fun fact" copy:
  - English peg solitaire: shortest solution 18 moves (Bergholt 1912, proved minimal 1964) [S54]. Here a "move" chains consecutive jumps by one peg. Every solution still has 31 jumps [S54] (H). Count moves and jumps separately in the UI.
  - Tower of Hanoi: 2ⁿ−1 moves [S55]. 15-puzzle: hardest positions need 80 single-tile moves (17 positions), and half of all start positions are unsolvable [S56].
  - Huarong Pass: 81 moves, where one piece slid any distance counts as one move [S57]. Our BFS reproduces 81, and gives 116 if each one-cell step counts [S88] (H).
  - Pentominoes: 2,339 tilings of the 6×10 box [S63]. Soma cube: 240 solutions [S65] (all H). Both were reproduced by exact-cover search [S88].
  - Fogleman's open Rush-Hour-style database lists 2,577,412 6×6 puzzles with up to two walls. Without walls there are 476,118. The hardest needs 51 moves [S59] (H).
- **Trademarks to keep out of titles and metadata:**
  - Rubik's (word marks; 2D/3D marks are claimed, but the EU shape mark fell in 2016) [S69]
  - Sokoban (Falcon's Japanese registration of the Latin-script name, 2003; status elsewhere not checked) [S60] and Rush Hour (ThinkFun product) [S58]
  - Connect Four [S29], Othello (MegaHouse) [S28], Instant Insanity [S66] and Lights Out [S85]
  - Microsoft Solitaire Collection [S52]
  - Shanghai, Taipei and Mahjong Titans (product names) [S51]
  - Klotski (a 1991 software title) [S57]
  - Chess-site feature names: Puzzle Rush, Puzzle Storm and similar [S86]
- **Free art exists, but keep it inline and light.** CC0 options: a full English-pattern card deck (2,563,226-byte SVG, shown as "2.44 MB" on Commons; too heavy to embed whole) [S80], riichi mahjong tiles [S81], and Lichess's "rhosgfx" chess pieces [S4]. Cburnett's chess pieces can be used under BSD when taken from Commons [S79]; Lichess redistributes them as GPLv2+ [S4].
- **Avoid emoji glyphs.** Unicode ♟ (U+265F) and ♠♣♥♦ have the Emoji property, so they may render as colour emoji [S83] (H). None of them has Emoji_Presentation, so text style is the default, but rendering still varies. Among the chess symbols, only the black pawn has the Emoji property, so a mixed piece set renders inconsistently [S83] (H). Draw pieces and suits as inline SVG.
- **Top picks:** Mate-in-N daily (Lichess CC0), free-cell solitaire with a cell slider, open (thoughtful) Klondike on verified deals, a peg-solitaire board designer, tangram silhouettes, a traffic-jam slider, a tactic-theme trainer, three-peaks/golf streak solitaire, and tsumego corners.

---

## Findings

### How to read an entry

Each entry has these fields:
- **Generic name** (names to avoid)
- **Rule**
- **Fun:** the core satisfaction.
- **Fit 1–5:** touch, 360–1240 px, single file.
- **Boost:** the platform capability that helps most.
- **Content:** the generation method.
- **Sources/licences**
- **Levers / Remix:** difficulty knobs, and what a "Make your own" user changes.
- **IP:** risk.
- **Refs**

**Fit scale:**
- 5: plays well at 360 px with 44 px targets, works in a single file, content is procedural or a small embedded bank.
- 4: needs an 8–10-column board, or overlapping cards.
- 3: needs zoom, a large curated bank or a heavy solver.
- 2: awkward on touch or 3D.

**Generation shorthand:**
- **BANK**: offline selection or verification, shipped as JSON in the artifact's own files. External fetch is blocked, so content must be embedded.
- **REVERSE**: build from the solved state with legal reverse moves. The result is guaranteed solvable.
- **RANDOM+SOLVE**: random instance, then keep it only if a solver proves it solvable or unique.
- **LLM+V**: Claude, via `sample`, proposes themes or candidate instances, and deterministic code verifies them.

Statements marked "(M, judgement)" are engineering estimates, not sourced facts.

### Content-source ledger

| Content set | Licence / status | Size | How to embed | Legal notes |
|---|---|---|---|---|
| Lichess puzzle DB `lichess_db_puzzle.csv.zst` | **CC0** [S1] | 6,217,718 rows; 311,006,374 B compressed [S1][S2] | Stream-decompress, filter, keep `FEN,Moves,Rating,Themes`, ship 1–20k rows as JSON (median 81 B/row for FEN, moves and rating) [S88] | No attribution required; credit as a courtesy. Lichess logo is "only use to refer to lichess.org" [S4]. Not every Lichess export is CC0: the broadcast-games export is CC BY-SA 4.0 [S1] |
| Lichess theme names `puzzleTheme.xml` | **CC0** [S4] | 151 strings [S3] | Copy names and descriptions for filters | — |
| Lichess eval DB | CC0 [S1] | 418,731,891 positions [S1] | Too big. Use only offline | — |
| Endgame tablebases | Free download [S10][S89] | Syzygy (WDL + DTZ) 3-piece 25.8 KB, 4-piece 4.3 MB, 5-piece 979.6 MB, all in decimal units. Summed from the file server: 25,824 B; 4,320,256 B; 979,611,840 B [S10][S89] (H) | 3–4-piece fits, but probing binary Syzygy files needs a JS prober (none was vetted here). Or compute tiny endings in the page by retrograde analysis | Factual computed data (M). No licence statement was found on the file server (L) |
| Classical tsumego (Xuanxuan Qijing, Gokyo Shumyo, Igo Hatsuyōron, Guanzi Pu, …) | Originals centuries old. Transcriptions carry no licence; the publisher says "I hope so (I am not publishing solutions, only board positions)" [S20] | 347 / 520 / 183 / 1,107 problems, among others [S20] | Positions only, with our own solution trees | Later-edition solutions (1914 onward) are modern works [S22]. Tasuki's site also hosts three Cho Chikun encyclopedia volumes (900 / 861 / 792 problems), whose source the author "can't tell". Take only the classical sets. Tasuki says those came from Uli Görtz's site [S20][S21] |
| Cho Chikun *Encyclopedia of Life and Death* | **Copyrighted**, "not freely distributable" [S21] | about 3,000 problems [S21] | Do not use | — |
| Go Game Guru weekly problems | **CC BY-NC-SA 4.0** [S23] | — | Avoid (non-commercial clause) | — |
| *Ten Thousand Tsumego* repo | MIT notice covers "Code" [S24] | over 10,000 problems [S24] | Do not assume the problems are licensed | Provenance unclear |
| MS FreeCell numbered deals | Algorithm (an LCG) [S38][S39] | 32,000 classic deals; the algorithm deals "over 2 billion" [S38] | Generate in the page (snippet in C1) | Use neutral naming, not "Microsoft" |
| Solvitaire results | Paper CC BY 4.0; code GPL-2.0 [S42][S87] | 73 variants | Cite the odds. Run the solver offline only | — |
| Fogleman Rush-Hour-style DB | Code MIT [S59]; DB licence not stated (the page says only that the database "is available for download") | 2,577,412 puzzles with up to two walls (476,118 with no walls); rush.txt.gz 33 MB [S59] | Prefer our own generator. Subset only with permission | Don't use the "Rush Hour" name |
| Dudeney, *Amusements in Mathematics*; *The Canterbury Puzzles* | Public domain in the USA [S77] | 2 books | Re-draw and re-word | Strip the Project Gutenberg licence and trademark [S78] |
| 19th-century tangram problem books | Pre-1931, public domain in the US [S15][S62] | "Over 6500" problems from 19th-century texts [S62] | Re-draw silhouettes as polygons | — |
| Playing-card art (Fomin English pattern) | **CC0** [S80] | 2,563,226 B SVG (2.44 MiB) | Too heavy. Draw cards procedurally or subset | — |
| Mahjong tiles (FluffyStuff) | **CC0** [S81] | Riichi tile set, regular and black variants [S81] | Inline SVG | Riichi sets traditionally have no flower or season tiles. Probes for `Flower1.svg`/`Season1.svg` found none, so a 144-tile solitaire layout needs 8 home-made bonus tiles or a 136-tile layout (M) [S81] |
| Chess pieces | Cburnett: BSD option on Commons [S79] (Lichess's copy is GPLv2+ [S4]). Lichess sets: rhosgfx CC0; fantasy, spatial, celtic (Monge) MIT; chessnut Apache-2.0 [S4] | — | Inline SVG | Avoid the many CC BY-NC-SA sets and the "non-free" alpha set [S4]. (corrected in verification) The MIT licence of James Clarke's `public/images/staunton` folder does **not** cover the 3D piece renders in `public/images/staunton/piece/Staunton`. Lichess lists those as a non-free exception of unclear origin, and the `CubesAndPi` renders are AGPLv3+ [S4] (H) |

### Legal ground rules for this domain

1. **Rules and methods are free.** Rule *text* and game art can be copyrighted, so write our own rules prose and draw our own art [S14] (H).
2. **Game records are probably facts; compositions may not be.**
   - A 2016 SDNY decision held individual moves unprotectable. The 1994 German Chess Federation opinion said a game "does not belong to literature, science or art". Scholarship remains split [S13] (H).
   - Composed problems and endgame studies are deliberate artistic works [S11]. Treat them as copyrighted unless public domain or licensed (M).
3. **Age-based public domain.** US works published in 1930 or earlier are public domain as of 2026 [S15] (H). Under the same 95-year rule, 1931 works should follow on 1 January 2027, three weeks after this research date (M, inference from [S15]). Outside the US, check the author's death date (life + 70 in the EU). For example, Dudeney died in 1930 [S77].
4. **Compilations.** Avoid copying any curated selection or order, such as a numbered book or a famous problem set, even when single positions are old (M, judgement).
5. **Trademarks.** Use generic names, and never imitate a product's trade dress. For example, avoid a 3×3 six-colour cube render [S69] or a red-car-on-grey 6×6 "jam" board [S58].

---

### A. Chess

**A1. Mate-in-N (1–5+)** (avoid: "Puzzle Rush", "Puzzle Storm/Racer/Streak", and "Lichess" in a title [S4][S86])
- **Rule:** Find the forced checkmate. Every player move is an "only move", except a mating move, where any checkmate counts [S1]. (corrected in verification) This applies to the last move of mate-in-2+ puzzles too: 6.5% of sampled mate-in-2 and 11% of sampled mate-in-3 final positions had more than one mate [S88].
- **Fun:** The click of a forced line. Pattern names such as smothered, Anastasia's and back-rank mate give a collector's goal.
- **Fit 5/5:** An 8×8 board at 344 px gives 43 px squares, just under the 44 px target. A 352 px board (4 px margins) gives 44 px (M, judgement). Use tap-tap moves and auto-play the reply.
- **Boost:** db (daily puzzle and streaks), room (race on the same puzzle), tts and dictation (blindfold mode), sample (explanations grounded in the verified line).
- **Content:** BANK from the Lichess CC0 DB. Measured counts [S2] (H):
  - High-quality subset (popularity ≥ 90, plays ≥ 1,000): m1 107,661; m2 212,896; m3 78,831; m4 16,294; m5+ 3,969.
  - Bucket by Rating for difficulty.
  - `DailyDate` is already set on 1,839 puzzles.
- **Sources/licences:** CC0 [S1]. The chess.js engine is BSD-2 [S5].
- **Levers/Remix:** N, rating band, time limit, hint tiers. Users pick a theme pack, a board skin from the CC0/MIT sets, a club "puzzle of the day", or paste their own FEN and solution, which the page verifies for m1/m2 (about 0.3 s each) [S9].
- **IP:** Low (CC0 data, generic name). **Refs:** [S1][S2][S3][S5][S9]

**A2. Tactic-theme trainer** (fork, pin, skewer, deflection…)
- **Rule:** Win material or mate using a named motif.
- **Fun:** Learning to *see* motifs, with visible mastery per theme.
- **Fit 5/5:** Same board as A1.
- **Boost:** db (per-theme mastery), sample (Claude explains *why* the motif works, given the line and tags, never computing chess itself; M, judgement).
- **Content:** BANK filtered by the Themes field. Measured tag counts [S2] (H):

  | Theme | Count |
  |---|---|
  | fork | 798,143 |
  | pin | 373,102 |
  | discoveredAttack | 314,211 |
  | deflection | 269,335 |
  | skewer | 137,650 |
  | zugzwang | 65,246 |
  | enPassant | 8,756 |
  | underPromotion | 1,150 |

  The descriptions come from the CC0 theme file [S3][S4].
- **Levers/Remix:** Theme mix, rating, length tags. The "short/long/veryLong" tags mean 2, 3 and 4+ moves to win [S3]. Users build a "my weak motifs" playlist.
- **IP:** Low. **Refs:** [S2][S3][S4]

**A3. Endgame drills against perfect defence** (KQ v K, KR v K, K+P v K)
- **Rule:** Convert a won ending, or hold a draw, against an opponent that plays perfectly.
- **Fun:** "Technique" mastery: you beat a flawless defender.
- **Fit 5/5.**
- **Boost:** db (best move counts), room (co-op).
- **Content:** Procedural. Compute a distance-to-mate table for 3-piece endings in the page by **retrograde analysis**, the method that built all tablebases [S10] (H). Or embed Syzygy 3-piece (25.8 KB) or 4-piece (4.3 MB) files [S10] (H).
- **Levers/Remix:** Ending type, start distance-to-mate, move cap.
- **IP:** Low. **Refs:** [S10]

**A4. Endgame studies (win or draw)** (do not reuse modern composers' studies)
- **Rule:** White to play and win, or draw, in a composed, artistic position, for example Réti's 1921 king march [S12].
- **Fun:** Paradoxical only-moves.
- **Fit 4/5:** Long lines need a variation tree UI.
- **Boost:** sample (narrated story of the idea).
- **Content:** Hand-curate public-domain studies (pre-1931 US publications [S15]) and verify them with a tablebase for ≤7 pieces [S10]. Generation is hard.
- **Levers/Remix:** Number of studies, hint depth.
- **IP:** **Medium.** Compositions may be copyrighted, so restrict to public-domain studies [S11][S13]. **Refs:** [S10][S11][S12][S15]

**A5. Composed directmates**
- **Rule:** Classic "mate in n against any defence" with a unique key. A second key is a "cook" and makes the problem unsound [S11].
- **Fun:** Elegant, non-obvious keys, such as a quiet move instead of a check.
- **Fit 5/5.**
- **Boost:** comments (solver feedback).
- **Content:** RANDOM+SOLVE. Generate sparse positions, keep those where the mate search finds exactly one key, and reject checking or capturing keys, which make bad keys [S11]. Or use public-domain problems.
- **Levers/Remix:** n, piece count ("economy").
- **IP:** Low when generated, medium when curated. **Refs:** [S11]

**A6. Helpmates and selfmates**
- **Rule:**
  - Helpmate: Black moves first and cooperates to get its own king mated in n.
  - Selfmate: White forces Black to deliver mate [S11].
- **Fun:** Inverted thinking.
- **Fit 5/5.**
- **Boost:** room (two people play the cooperating sides).
- **Content:** RANDOM+SOLVE. Cooperative search is cheap for small n (M, judgement).
- **Levers/Remix:** n, stipulation.
- **IP:** Low. **Refs:** [S11]

**A7. Retro and proof-game puzzles**
- **Rule:** Deduce the history. Example questions: "What was the last move?" "Can White castle?" Or construct a legal game that reaches the diagram [S18][S11].
- **Fun:** Sherlock-style deduction.
- **Fit 4/5:** Text-heavy.
- **Boost:** sample (Socratic hints).
- **Content:** Proof games are RANDOM+SOLVE: play random short games, then search for the shortest unique proof. Legality checks come from chess.js [S5].
- **Levers/Remix:** Number of half-moves.
- **IP:** Low when generated. **Refs:** [S5][S11][S18]

**A8. N-queens placement**
- **Rule:** Place N queens with no two attacking each other. On 8×8 there are 92 solutions, or 12 fundamental ones; Bezzel posed the puzzle in 1848 [S16] (H).
- **Fun:** A constraint-satisfaction aha. "Collect all 12" is a natural goal.
- **Fit 5/5.**
- **Boost:** db (shared discovery wall).
- **Content:** Backtracking. Variants: obstacles, other pieces, partial givens with a unique completion.
- **Levers/Remix:** N, piece type, blocked squares.
- **IP:** Low. **Refs:** [S16]

**A9. Knight's tour and piece paths**
- **Rule:** Visit every square once with a knight. There are 26,534,728,821,064 directed closed tours on 8×8 [S17] (H).
- **Fun:** Path planning. Draw-as-you-go suits touch.
- **Fit 5/5:** Use 5×5 to 8×8 boards.
- **Boost:** downloads (printable tour art).
- **Content:** Warnsdorff's rule (1823) gives hints and generated partial tours. Puzzles show numbered checkpoints with a unique completion [S17].
- **Levers/Remix:** Board size, piece (knight, king, or a custom leaper), holes.
- **IP:** Low. **Refs:** [S17]

**A10. Chessboard brain-teasers (Dudeney/Loyd style)**
- **Rule:** Puzzles such as swapping knights, guarding squares and minimum-move tasks.
- **Fun:** Varied "one-off" insights.
- **Fit 4/5.**
- **Boost:** sample (re-themed text).
- **Content:** Hand-adapted from public-domain books (Dudeney, public domain in the USA [S77]). Verify each with BFS.
- **Levers/Remix:** Board, pieces.
- **IP:** Low if re-drawn and re-worded [S78]. **Refs:** [S77][S78]

**A11. Blindfold visualisation**
- **Rule:** Solve A1 puzzles with pieces hidden after N seconds, or with moves read aloud.
- **Fun:** A memory challenge.
- **Fit 5/5.**
- **Boost:** **tts plus dictation**, which is unique to this platform (audio only after a click).
- **Content:** A1 bank, short lines.
- **Levers/Remix:** Reveal time, number of pieces.
- **IP:** Low. **Refs:** [S1]

### B. Go, draughts, shogi and other abstract-game problems

**B1. Tsumego (life and death)** (avoid product names such as "Tsumego Hero" and "Ten Thousand Tsumego")
- **Rule:** Kill or save a group. Problems show part of the board, the rest is assumed empty, and the solution length is not stated [S19].
- **Fun:** Reading depth. One correct first move "lives".
- **Fit 4/5:** 19×19 at 360 px gives about 18 px points. Crop to a 9×9 to 11×11 corner, about 31–38 px (M, judgement).
- **Boost:** db (level ladder), sample (explain the vital point from a verified tree).
- **Content:** BANK of classic positions [S20][S22], or RANDOM+SOLVE corner shapes.
  - Solve offline with KataGo (MIT) [S25], or with a local search limited to the region (M, judgement).
  - The Igo Hatsuyōron is "considered the most difficult" collection. Its problem 120 was "not yet completely solved in 2015" [S22] (H). Exclude extreme problems.
- **Sources/licences:** Use classic positions only. Avoid the Cho Chikun encyclopedia [S21] and Go Game Guru's set (NC licence) [S23]. Board libraries: besogo and @sabaki/go-board (MIT) [S25].
- **Levers/Remix:** Kyu/dan band, region size, kill or live, ko allowed. Users can draw a corner and the solver checks it.
- **IP:** Medium for curated classics (transcription status), low for generated content. **Refs:** [S19][S20][S21][S22][S23][S24][S25]

**B2. Capture race, ladders and first-capture go**
- **Rule:** Mini-go where the first capture wins, or "does the ladder work?" reading drills.
- **Fun:** Fast, beginner-friendly tactics.
- **Fit 5/5:** 5×5 to 9×9 boards.
- **Boost:** room (two players), sample (coach).
- **Content:** Procedural. Ladder outcome is deterministic; small-board capture puzzles come from minimax.
- **Levers/Remix:** Board size, stones, ladder breakers.
- **IP:** Low. Don't title it with the "Atari" brand (M, judgement). **Refs:** [S19]

**B3. Draughts and checkers "shots"** (English 8×8 or international 10×10)
- **Rule:** Find the forcing sacrifice and multi-jump that wins. 8×8 draughts was weakly solved as a draw in 2007 (Chinook) [S26] (H).
- **Fun:** Spectacular multi-captures.
- **Fit 5/5:** 8×8.
- **Boost:** db daily.
- **Content:** RANDOM+SOLVE. Self-play positions, then search for forced lines with a material gain and a unique key (M, judgement). No open draughts puzzle DB was verified (L).
- **Levers/Remix:** Depth, men or kings, board size.
- **IP:** Low ("checkers" and "draughts" are generic). **Refs:** [S26]

**B4. Tsume shogi (shogi mating problems)**
- **Rule:**
  - Every attacking move must be a check.
  - The defender delays mate as long as possible and holds all spare pieces in hand.
  - Futile interpositions are not allowed [S27] (H).
- **Fun:** Drops make mating nets surprising.
- **Fit 4/5:** 9×9 at 38 px. Kanji pieces need a legend.
- **Boost:** sample (rule tutor).
- **Content:** RANDOM+SOLVE with a mating solver (proof-number search is the usual method; M). Itō Kanju's *Shogi Zukō* (1755) is public domain [S27] (H).
- **Levers/Remix:** Number of moves (1, 3, 5…), pieces in hand.
- **IP:** Low. **Refs:** [S27]

**B5. Xiangqi endgame problems**
- **Rule:** Win or draw composed Chinese-chess endings.
- **Fun:** Palace and cannon geometry.
- **Fit 4/5:** 9×10 points.
- **Boost:** sample (rules tutor for novices).
- **Content:** RANDOM+SOLVE with a small engine. Classic manuals exist, but their editions and licences were not verified here (L).
- **Levers/Remix:** Material, depth.
- **IP:** Low. **Refs:** —

**B6. Reversi move puzzles** (use "Reversi", never "Othello")
- **Rule:** Find the move that wins the end-game, or that maximises discs.
- **Fun:** Big swings from corner play.
- **Fit 5/5:** 8×8.
- **Boost:** room (play it out).
- **Content:** RANDOM+SOLVE. An exact end-game solver over the last 10–14 empties is fast (M, judgement). Othello trademark owners are Kabushiki Kaisha Othello (Japan) and MegaHouse (elsewhere). Reversi dates from 1883. Perfect 8×8 play is reported as a draw (2023) [S28] (H/M).
- **Levers/Remix:** Number of empties, goal.
- **IP:** Low with the "Reversi" name and a non-green, non-Othello look. **Refs:** [S28]

**B7. Four-in-a-row "win in N"** (avoid "Connect Four", a Milton Bradley/Hasbro trademark from 1974 [S29])
- **Rule:** Drop discs into columns; find the forced win.
- **Fun:** Threat stacking.
- **Fit 5/5:** 7×6.
- **Boost:** room (play out), db.
- **Content:** The game was solved in 1988 (Allen; Allis) and has 4,531,985,219,092 positions [S29] (H). Use RANDOM+SOLVE with alpha-beta and a transposition table.
- **Levers/Remix:** N, board size, gravity on or off.
- **IP:** Low with a generic name and our own look. **Refs:** [S29]

**B8. Five-in-a-row threat puzzles** (gomoku/renju "win by continuous fours")
- **Rule:** Win with an unbroken sequence of fours or threes.
- **Fun:** Combinational fireworks.
- **Fit 4/5:** 15×15 crops.
- **Boost:** db.
- **Content:** RANDOM+SOLVE with threat-space search (M).
- **Levers/Remix:** Threat type, length.
- **IP:** Low. **Refs:** —

**B9. Mill (nine men's morris) puzzles**
- **Rule:** Win from a position, or form a mill in n.
- **Fun:** "Running mill" shuttles.
- **Fit 5/5:** 24 points.
- **Boost:** room.
- **Content:** Computer analysis shows many positions are drawn with perfect play [S30] (H). Use retrograde DB or minimax for "win in n".
- **Levers/Remix:** Phase, n.
- **IP:** Low (ancient game). **Refs:** [S30]

**B10. Hex connection puzzles**
- **Rule:** Connect your two sides. Piet Hein invented Hex in 1942. The first player wins in theory, and Hex is PSPACE-complete [S31] (H).
- **Fun:** Virtual connections ("bridges").
- **Fit 4/5:** Use 7×7 to 9×9 rhombi.
- **Boost:** room (pie-rule duels).
- **Content:** RANDOM+SOLVE on small boards.
- **Levers/Remix:** Size, given stones.
- **IP:** Low. **Refs:** [S31]

**B11. Dots-and-boxes end-games**
- **Rule:** Take the chain end-game. Know when to "double-cross". Lucas published the game in the 19th century, and it is PSPACE-complete [S32] (H).
- **Fun:** The counter-intuitive sacrifice.
- **Fit 5/5.**
- **Boost:** room.
- **Content:** Procedural chain and loop positions, solved by exact search.
- **Levers/Remix:** Chain lengths, loops.
- **IP:** Low. **Refs:** [S32]

**B12. Nim and take-away puzzles**
- **Rule:** Make the move that leaves a nim-sum (XOR) of 0. Bouton's complete theory dates from 1901 [S33] (H).
- **Fun:** Discovering the binary secret.
- **Fit 5/5.**
- **Boost:** room, sample ("teach me the trick").
- **Content:** Procedural.
- **Levers/Remix:** Heaps, misère play, subtraction sets.
- **IP:** Low. **Refs:** [S33]

**B13. Mancala sowing puzzles** (use "mancala", the generic family name; treat the commercial "Kalah" as a brand [S36])
- **Rule:** In Tchoukaillon, sow a bin so its last seed lands exactly in the store (Ruma). Clear the board.
- **Fun:** It is a rule-discovery puzzle. The game tree is a path: each stone count has one unique winning board [S34] (H), and the minimal stone counts form OEIS A002491 [S35]. *Tchuka Ruma* (Delannoy, 1895) adds relay laps and real choices [S34] (H).
- **Fit 5/5.**
- **Boost:** db (records).
- **Content:** Tchoukaillon boards come from the "unplay" rule [S34]. Relay-sowing puzzles come from BFS.
- **Levers/Remix:** Number of bins, stones, sowing rule.
- **IP:** Low. **Refs:** [S34][S35][S36]

### C. Patience / solitaire card games (rules are traditional; winnability from [S42])

**C1. Free-cell solitaire** (generic "FreeCell"-style play is widespread. Microsoft's Nov 2026 trademark list names "Microsoft Solitaire Collection", not "FreeCell" [S52]. The list is "non-exhaustive", and Microsoft says absence "does not constitute a waiver" of rights [S52]. Still prefer an own title such as "Free Cells", and never say "Microsoft deal #N")
- **Rule:**
  - All 52 cards are dealt face-up into 8 cascades.
  - There are 4 free cells and 4 foundations.
  - Build down in alternating colours.
  - The longest run you can move at once (a "supermove") is 2^M × (N+1) cards, where M is the number of empty cascades and N the number of empty cells. Half that can go into an empty cascade [S37] (H).
- **Fun:** Perfect information, so every deal is a pure puzzle.
- **Fit 4/5:** 8 columns at 360 px gives about 43 px cards. Use corner-index faces and tap-to-auto-move (M, judgement).
- **Boost:** db (deal of the day, streaks), room (race the same deal).
- **Content:** Procedural (seeded deals).
  - Winnability: 4 cells 99.998881%; 3 cells 99.3583%; 2 cells 79.544%; 1 cell 19.348%; 0 cells 0.2137% [S42] (H).
  - Solvers: Freecell Solver (MIT, with an Emscripten build) [S39], or a small A* in the page.
  - Classic numbering uses the MS LCG. All 32,000 original deals except #11982 are solvable [S38] (H). Our JS port reproduces deal #1 [S41]:

```js
// Port of Freecell Solver's MIT-licensed MS deal generator (shlomif/fc-solve)
function dealCols(n){ let s=BigInt(n); const rnd=()=>{s=(s*214013n+2531011n)&0xFFFFFFFFn;return Number((s>>16n)&0x7FFFn);};
  const d=[...Array(52).keys()], cols=[[],[],[],[],[],[],[],[]]; let left=52;
  for(let i=0;i<52;i++){ let r=rnd(); if(n>=0x80000000) r|=0x8000; const j=r%left;
    cols[i%8].push("A23456789TJQK"[d[j]>>2]+"CDHS"[d[j]&3]); d[j]=d[--left]; }
  return cols; } // valid for 1 ≤ n < 2^32; deal 1 → first row "JD 2D 9H JC 5D 7H 7C 5H"
```
  - Verification: we ran this snippet unchanged with Node 22. It matched a compiled build of Freecell Solver's own C generator for every deal from 1 to 32,000, and around 2³¹ and 2³²−1 [S88] (H).
  - It diverges from 2³² upward, as its comment says. Freecell Pro's range runs to 8,589,934,591 [S38], and Freecell Solver uses a different formula above 2³² [S39].
- **Levers/Remix:** Cells (0–4, with the odds above), cascades (the "4–7 piles" variants range from 0.00866% to 98.857% winnable [S42]), and undo limits. Users choose card-back art, a seed to share, or a daily mode.
- **IP:** Low–medium (name). **Refs:** [S37][S38][S39][S40][S41][S42][S52]

**C2. Baker's Game, Eight Off and Seahaven Towers** (the free-cell family)
- **Rule:** Like FreeCell, with variations:
  - Baker's Game builds by suit.
  - Eight Off has 8 cells.
  - Seahaven Towers has 10 columns.
- **Fun:** Same as C1, with a different "feel".
- **Fit 4/5.**
- **Content:** Procedural deals. Winnability: Baker's Game 75.053%, Eight Off 99.8805%, Seahaven Towers 89.332% [S42] (H). Gardner described Baker's Game in 1968 [S37].
- **Levers/Remix:** Ship as variant toggles in the C1 engine.
- **IP:** Low. **Refs:** [S37][S42]

**C3. Open Klondike** (the "thoughtful" variant: all cards known, face-down cards still locked) (avoid "Microsoft Solitaire" [S52])
- **Rule:** Klondike rules, with the hidden cards shown but not movable until uncovered [S42][S43]. (corrected in verification) The published odds assume exactly this. Blake & Gent note that it "is subtly different from a variant in which all cards start face-up" [S42].
- **Fun:** The world's most familiar solitaire, turned into a real puzzle.
- **Fit 4/5:** 7 columns at about 49 px.
- **Boost:** db daily, room.
- **Content:**
  - Winnability: thoughtful 81.945% ± 0.084%; draw-1 90.480%; draw-3 ("Klondike [Th.]") 81.945%; draw-7 23.779% [S42] (H).
  - Build a **BANK of seeds proven winnable** offline with Solvitaire. It is GPL-2.0, but its output is not GPL-covered [S84][S87].
  - Normal (hidden-card) Klondike has unknown odds. Diaconis called this "one of the embarrassments of applied probability", and a human won 43% (189/442) [S43] (H).
- **Levers/Remix:** Draw size (1–7), redeals, "peek" budget.
- **IP:** Low. **Refs:** [S42][S43][S84][S87]

**C4. Spider and Spiderette**
- **Rule:** Build same-suit K→A runs, which leave the table. Spider uses two decks and 10 piles and dates from 1949 [S44].
- **Fun:** Long-horizon untangling.
- **Fit 3/5:** 10 columns are tight on phones. Use Spiderette (one deck, 7 piles) for mobile.
- **Content:** Thoughtful Spider is 98.487% ± 1.513% winnable, and Spiderette 99.620% [S42] (H). Use a seeded BANK.
- **Levers/Remix:** 1, 2 or 4 suits [S44].
- **IP:** Low (the generic "Spider"). **Refs:** [S42][S44]

**C5. Golf** (one-foundation streak)
- **Rule:** Play cards one rank up or down onto the waste from a 35-card tableau [S45].
- **Fun:** Streak chaining.
- **Fit 5/5:** 7 columns of 5 cards.
- **Content:** Thoughtful Golf is 45.109% winnable [S42] (H). Use RANDOM+SOLVE (DFS is small). The figure is for Solvitaire's Golf rules (see the paper's Appendix A). Check its wrap and stock settings before quoting the odds for a variant (M).
- **Levers/Remix:** Wrap K–A, deals per "round of 9 holes" [S45].
- **IP:** Low. **Refs:** [S42][S45]

**C6. Three Peaks** (TriPeaks was created by Robert Hogue in 1989. Prefer the listed alternative names Three Peaks, Tri Towers and Triple Peaks [S46])
- **Rule:** Golf-style play on three overlapping pyramids.
- **Fun:** Combo streaks.
- **Fit 4/5:** Overlapping cards fit at 360 px.
- **Content:** Hogue reports that "over 90% of all the games dealt are completely solvable" (an inventor's claim) [S46] (M). Use RANDOM+SOLVE.
- **Levers/Remix:** Layouts. Hogue intended other layouts to be made [S46], so this is a great remix hook.
- **IP:** Low–medium (name). **Refs:** [S46]

**C7. Pyramid 13** (avoid "Tut's Tomb" [S47])
- **Rule:** Remove pairs that sum to 13 (J=11, Q=12, K=13) from a 28-card pyramid. Under strict rules the odds are about 1 in 50 [S47] (M).
- **Fun:** Mental arithmetic plus planning.
- **Fit 5/5:** The bottom row is 7 cards.
- **Content:** Sell "solvable deals only" from a RANDOM+SOLVE BANK.
- **Levers/Remix:** Target sum (10, 13, 15…), number of redeals.
- **IP:** Low. **Refs:** [S47]

**C8. Black Hole and Worm Hole**
- **Rule:** Golf-like play into a single central foundation.
- **Fun:** Deep foresight with all cards open.
- **Fit 5/5.**
- **Content:** Black Hole is 86.944% winnable and Worm Hole 99.8886% [S42] (H). Use RANDOM+SOLVE.
- **Levers/Remix:** Fan size, free cell.
- **IP:** Low. **Refs:** [S42]

**C9. Accordion**
- **Rule:** Pile a card onto the card 1 or 3 to its left when suit or rank matches.
- **Fun:** A deceptively deep chain.
- **Fit 5/5:** A single row that wraps.
- **Content:** Normal play is about 1 in 100 [S48]. The open (thoughtful) variant is 99.99948% winnable [S42] (H), so it is an ideal open puzzle. Use RANDOM+SOLVE to grade by search effort.
- **Levers/Remix:** Partial visibility, move cap.
- **IP:** Low. **Refs:** [S42][S48]

**C10. Gaps (Montana)**
- **Rule:** Fill gaps with the successor of the card to the left, aiming for 4 sorted rows.
- **Fun:** Sliding-puzzle logic with cards.
- **Fit 4/5:** 13 columns, so landscape on phones.
- **Content:** Basic variant 24.902% winnable; one-deal variant 85.815% ± 3.717% [S42] (H).
- **Levers/Remix:** Redeals, row length.
- **IP:** Low. **Refs:** [S42]

**C11. Beleaguered Castle and Streets and Alleys**
- **Rule:** Open tableau, no cells, build down regardless of suit.
- **Fun:** A tight logistics puzzle.
- **Fit 4/5.**
- **Content:** Beleaguered Castle is 68.170% winnable and Streets and Alleys 51.187% [S42] (H).
- **Levers/Remix:** Number of columns.
- **IP:** Low. **Refs:** [S42]

**C12. Calculation** (Broken Intervals)
- **Rule:** Four foundations build by +1, +2, +3 and +4, wrapping. Choose which of 4 waste piles to place each card on [S50].
- **Fun:** Arithmetic planning. Skill dominates: "a very skilled player will still be able to win at least two games out of three" even with harder variations [S50] (M).
- **Fit 5/5.**
- **Content:** Procedural deals.
- **Levers/Remix:** Number of waste piles, preset foundations.
- **IP:** Low. **Refs:** [S50]

**C13. Poker Squares**
- **Rule:** Place 25 cards into a 5×5 grid to score 10 poker hands [S49].
- **Fun:** Risk management.
- **Fit 5/5.**
- **Boost:** db (same-deck leaderboards), room (everyone gets the same card sequence).
- **Content:** Seeded decks. Morehead & Mott-Smith set a 200-point "win" bar under American scoring [S49] (M).
- **Levers/Remix:** Scoring system, the open "Poker Shuffle" variant [S49].
- **IP:** Low. **Refs:** [S49]

**C14. Mahjong-tile solitaire** (avoid "Shanghai", "Taipei", "Mahjong Titans" and "Kyodai" [S51])
- **Rule:** Remove free matching pairs from a stacked layout. Brodie Lockard created the computer game in 1981 on PLATO [S51].
- **Fun:** Calm visual search plus planning.
- **Fit 3/5:** The 144-tile "turtle" layout is tiny at 360 px. Use smaller layouts or zoom.
- **Boost:** assets (CC0 tiles [S81]), db.
- **Content:** About 3% of random turtles are unsolvable even when peeking under tiles [S51] (H). Use REVERSE construction (place pairs in reverse removal order), which guarantees solvable deals (M, standard technique).
- **Levers/Remix:** Layout editor (high remix), tile theme (emoji or icons), peeks.
- **IP:** Medium (crowded genre, product names). **Refs:** [S51][S81]

### D. Bridge and trick-taking

**D1. Double-dummy "make the contract"**
- **Rule:** All 52 cards are visible. As declarer, take the stated number of tricks against perfect defence.
- **Fun:** Squeezes, endplays and finesses.
- **Fit 4/5:** Four hands plus a trick area. Portrait needs compact card rows.
- **Boost:** sample (Claude writes the bidding "story"), db.
- **Content:** RANDOM+SOLVE. There are 53,644,737,765,488,792,839,237,440,000 deals (52!/(13!)⁴, computed).
  - DDS3 (Apache-2.0) solves boards and builds double-dummy tables, and has WebAssembly targets (`solve_board`, `calc_dd_table_pbn`) [S53] (H). Its README headings say "Version 3.0", while `MODULE.bazel` declares 3.1.1. The repo also ships a browser demo that calls `CalcDDtablePBN` through WASM [S53] (H).
  - Pick deals where the contract makes double-dummy but the "obvious" line fails. This needs a naive-line simulator (M, judgement).
- **Levers/Remix:** Number of tricks needed, strain, which hands are visible.
- **IP:** Low. Newspaper columns' problems are copyrighted, so generate our own. **Refs:** [S53]

**D2. Trick-taking end-position problems** (whist/hearts-style "take k of the last n tricks")
- **Rule:** A small n-card ending; find the line.
- **Fun:** Bite-size bridge logic for non-bridge players.
- **Fit 5/5:** 3–5 cards per hand.
- **Content:** Exhaustive search in the page (tiny state space).
- **Levers/Remix:** n, trumps, visibility.
- **IP:** Low. **Refs:** [S53]

### E. Dice and dominoes

**E1. Rolling-cube paths**
- **Rule:** Roll a die or cube across a grid to collect or paint squares. Tatham's "Cube" ("Pick up all the blue squares by rolling the cube over them") is MIT-licensed [S76].
- **Fun:** Mental rotation.
- **Fit 5/5.**
- **Boost:** downloads.
- **Content:** BFS over (position, orientation).
- **Levers/Remix:** Grid size, face rules, target pips.
- **IP:** Low. **Refs:** [S76]

**E2. Shut the box (optimal-play trainer)**
- **Rule:** Roll two dice and flip down tiles that sum to the roll.
- **Fun:** Push-your-luck with a computable best move.
- **Fit 5/5.**
- **Boost:** db, room.
- **Content:** Exact expectimax over 2⁹ tile states, computed in the page (judgement, trivial). The 12th-century Normandy origin story is unconfirmed [S73].
- **Levers/Remix:** Number of tiles, scoring.
- **IP:** Low. **Refs:** [S73]

**E3. Yacht scorecard solitaire** (use "Yacht", which is public domain since at least 1938. "Yahtzee" is a later commercial game; treat it as a brand [S71])
- **Rule:** Five dice, up to 3 rolls per turn, 12 categories each used once [S71].
- **Fun:** Category planning.
- **Fit 5/5.**
- **Boost:** db (seeded-dice leaderboards), room.
- **Content:** Seeded rolls. Optimal play is computable offline (M).
- **Levers/Remix:** Categories, number of dice.
- **IP:** Low with the Yacht rules and our own look. **Refs:** [S71]

**E4. Nontransitive dice duel**
- **Rule:** Pick a die after your opponent picks theirs. A three-die cycle beats the next die with probability 5/9. Efron's dice use four dice [S72] (H).
- **Fun:** The "rock-paper-scissors dice" reveal.
- **Fit 5/5.**
- **Boost:** **room** (two-player), sample (explain).
- **Content:** Hand-made plus a verifier that computes the win matrix.
- **Levers/Remix:** Users design their own dice and the page checks for a cycle.
- **IP:** Low. **Refs:** [S72]

**E5. Domino tiling logic** (Tatham's "Dominosa": "Tile the rectangle with a full set of dominoes" [S76]; avoid NYT "Pips")
- **Rule:** Pair adjacent numbers so that every domino in a full set appears once.
- **Fun:** Elimination.
- **Fit 5/5.**
- **Boost:** db daily.
- **Content:** RANDOM+SOLVE (Tatham MIT reference) [S76].
- **Levers/Remix:** Set size (double-6 to double-9).
- **IP:** Low. **Refs:** [S76]

**E6. Domino train**
- **Rule:** Lay all dominoes from a given set in one matching line or loop.
- **Fun:** Euler's insight, since a degree-parity check tells you whether a line or loop is possible.
- **Fit 5/5.**
- **Content:** Procedural (Hierholzer's algorithm).
- **Levers/Remix:** Subset of the set, required start.
- **IP:** Low. **Refs:** —

**E7. Tiling-parity riddles**
- **Rule:** Can 31 dominoes cover a chessboard with two opposite corners removed? Max Black posed this in 1946 [S75]. The 8×8 board has 12,988,816 domino tilings [S74] (H).
- **Fun:** A colouring proof as the aha.
- **Fit 5/5.**
- **Content:** Procedural boards plus a matching-based checker (bipartite matching).
- **Levers/Remix:** Holes, piece shapes.
- **IP:** Low. **Refs:** [S74][S75]

### F. Mechanical puzzles, digitized

**F1. Peg solitaire** (avoid the historical product name "Hi-Q", whose mark status was not checked, and any Cracker Barrel association, since that chain puts a triangular board on its tables [S54])
- **Rule:** Jump a peg over an orthogonally adjacent peg into a hole and remove the jumped peg. End with one peg [S54].
- **Fun:** Long-range planning, with "purge" techniques.
- **Fit 5/5:** The 33-hole board is 7×7.
- **Boost:** db, downloads.
- **Content:** REVERSE ("unjump" from one peg) gives guaranteed-solvable custom boards.
  - English board facts: 23,475,688 positions are reachable from the centre-vacant start, counting rotations and reflections once. The shortest solution is 18 moves (Bergholt 1912; proved minimal by Beasley 1964). A "move" here may chain several jumps by the same peg. Every solution takes 31 jumps [S54] (H).
  - The European board with a central start is impossible (a parity argument by Zantema).
  - The generalised problem is NP-complete [S54] (H).
  - Tatham's MIT "Pegs" is a reference implementation [S76].
- **Levers/Remix:** Board shape (English, European, triangular 15-hole, or user-drawn), start and end holes. **This is the strongest remix hook.**
- **IP:** Low. **Refs:** [S54][S76]

**F2. Tower of Hanoi and variants**
- **Rule:** Move the stack one disk at a time, never placing a larger disk on a smaller one. The minimum is 2ⁿ−1 moves. Lucas presented it in 1883 [S55] (H).
- **Fun:** A recursion "aha".
- **Fit 5/5.**
- **Boost:** sample (teacher mode).
- **Content:** Procedural variants:
  - Cyclic Hanoi.
  - Four pegs (Reve's puzzle): its optimum was verified only in 2014, and Frame–Stewart has been known since 1941.
  - Magnetic and bicolor versions [S55] (H).
  - Arbitrary start-to-goal configurations [S55].
- **Levers/Remix:** Disks, pegs, rules. Skins such as pancakes or books.
- **IP:** Low. **Refs:** [S55]

**F3. 15-puzzle / n-puzzle** (with your own picture)
- **Rule:** Slide tiles into order.
  - Half of all start positions are unsolvable (parity; Johnson & Story 1879).
  - On 4×4, optimal solutions range up to 80 moves, and 17 positions need all 80.
  - Noyes Chapman showed a precursor by 1874 [S56] (H).
- **Fun:** Tactile, with a visible goal.
- **Fit 5/5:** 3×3 to 5×5.
- **Boost:** assets (user image added by the remixer's Claude; images must be the artifact's own files or data/blob URLs).
- **Content:** Random even permutations. Grade optimal length with IDA* and a Manhattan heuristic [S56].
- **Levers/Remix:** Size, picture, move cap. Tatham's "Fifteen" and "Sixteen" are references [S76].
- **IP:** Low. **Refs:** [S56][S76]

**F4. Sliding blocks (Huarong Pass)** (avoid the title "Klotski", which comes from a 1991 Windows game. Older products used Psychoteaze, Square Root, Intreeg and Ego Buster [S57])
- **Rule:** Slide blocks in a 4×5 box to free the 2×2 block. The classic layout needs 81 moves, counting one piece slid any distance as one move [S57] (H). Our BFS confirms 81 by that count, and 116 if each one-cell step counts [S88] (H).
- **Fun:** Deep but readable.
- **Fit 5/5.**
- **Boost:** db.
- **Content:** BFS. Generate by searching reverse from the goal for the farthest states.
- **Levers/Remix:** Box size, pieces, theme art.
- **IP:** Low with the traditional name or our own name. **Refs:** [S57]

**F5. Traffic-jam slider** (avoid "Rush Hour", a ThinkFun product invented by Nob Yoshigahara [S58])
- **Rule:** On a 6×6 lot, slide cars and trucks along their own axis to let the target car exit.
- **Fun:** Minimal rules, huge difficulty range. Generalised versions are PSPACE-complete [S58] (H).
- **Fit 5/5.**
- **Boost:** db daily, room races.
- **Content:** Fogleman enumerated every "interesting" 6×6 position with up to two walls: **2,577,412 puzzles** covering 9,698,093,879 states. Without walls there are 476,118 [S59] (H). The hardest needs 51 moves with no walls, 60 with one wall and 58 with two walls. Rows are a "moves, 36-char board, cluster size" text format [S59] (H). His code is MIT [S59], but no database licence is stated. Generate our own with the same cluster-farthest-state method, or ask him.
- **Levers/Remix:** Moves, walls, board size (4×4 to 7×7), vehicle skins.
- **IP:** Medium. Avoid the red-car trade-dress look. **Refs:** [S58][S59]

**F6. Box-pushing** (avoid "Sokoban": Falcon acquired the rights in 2001 and trademarked the Latin-script name in 2003 [S60]. The cited registration is Japanese (JP 2003-012201, per [S60]), and Falcon also registered the kanji name in 1988. US and EU status was not checked)
- **Rule:** Push, never pull, crates onto targets.
- **Fun:** Deadlock avoidance.
- **Fit 5/5:** Swipe input.
- **Boost:** db (move-count records), comments (level reviews).
- **Content:** Taylor & Parberry's generator "builds a random instance of the puzzle that is guaranteed to be solvable", fast enough for offline use [S61] (H). Use a BANK plus an in-page BFS for small levels.
- **Levers/Remix:** A level editor with a live solvability check gives high remix value.
- **IP:** Medium (crowded genre; community levels are copyrighted). Never import level packs. **Refs:** [S60][S61]

**F7. Tangram silhouettes**
- **Rule:** Fill a silhouette with the 7 tans. The parallelogram is the only piece that may need flipping [S62].
- **Fun:** Spatial insight.
- **Fit 4/5:** Drag, rotate in 45° steps, double-tap to flip.
- **Boost:** sample (Claude proposes themes, LLM+V), downloads.
- **Content:** Three routes:
  - Construct-then-hide: randomly assemble pieces on a snapping grid, then show only the outline. This guarantees a solution (M, judgement).
  - The 13 convex shapes, proved complete in 1942 [S62].
  - Public-domain 19th-century and Loyd (1903) silhouettes, re-drawn. There are "over 6500" problems from 19th-century texts [S62] (H).
- **Levers/Remix:** Users compose silhouettes and share them (very high remix).
- **IP:** Low (the old Loyd history is a known hoax; don't repeat it [S62]). **Refs:** [S15][S62]

**F8. Polyomino packing (pentominoes)**
- **Rule:** Tile a box with the 12 pentominoes. There are 2,339 tilings of 6×10, 1,010 of 5×12 and 368 of 4×15 [S63] (H).
- **Fun:** Search with satisfying fits.
- **Fit 4/5:** Rotate and flip on touch.
- **Boost:** db (found-solutions wall).
- **Content:** Exact cover with Knuth's Dancing Links (DLX).
- **Levers/Remix:** Box shape, holes, piece set (tetrominoes, hexominoes).
- **IP:** Low–medium. "Pentomino" is used generically. A 1982 US mark "PENTOMINO CHALLENGE" disclaimed the word and was cancelled in 1988 [S64] (L, snippet). **Refs:** [S63][S64]

**F9. 3D cube packing** (avoid "Soma"; its status was not verified)
- **Rule:** Assemble 7 polycubes into a 3×3×3 cube. There are 240 solutions; Piet Hein invented it in 1933 [S65] (H).
- **Fun:** 3D insight.
- **Fit 2/5:** Touch 3D is awkward. Offer a layer view.
- **Content:** 3D DLX.
- **Levers/Remix:** Target figures.
- **IP:** Medium. **Refs:** [S65]

**F10. Four coloured cubes** (avoid "Instant Insanity", Parker Brothers' 1967 name [S66])
- **Rule:** Stack 4 cubes so each side of the stack shows 4 different colours. There are 41,472 configurations, and the n-cube generalisation is NP-complete [S66] (H).
- **Fun:** A graph-theory aha.
- **Fit 3/5:** Needs cube-rotation UI.
- **Content:** Brute force or the graph method. Generate colourings with a unique solution.
- **Levers/Remix:** Colours, number of cubes.
- **IP:** Low with our own name. **Refs:** [S66]

**F11. Chinese rings (baguenaudier)**
- **Rule:** Free the loop from n rings. The solution follows a Gray code [S67].
- **Fun:** Recursion like Hanoi.
- **Fit 4/5:** An abstracted 2D UI.
- **Content:** Procedural.
- **Levers/Remix:** Number of rings.
- **IP:** Low. **Refs:** [S67]

**F12. Matchstick equations**
- **Rule:** Move k matches to fix a seven-segment or Roman-numeral equation [S68].
- **Fun:** Lateral flips, such as + turning into −.
- **Fit 5/5.**
- **Boost:** db daily, sample (themed variants).
- **Content:** Procedural. Enumerate segment moves over a digit and operator transition table, then keep equations with a unique fix.
- **Levers/Remix:** k, digits, Roman mode, symbols.
- **IP:** Low. **Refs:** [S68]

**F13. Twisty cube** (avoid "Rubik's". Rubik's Brand Ltd holds the word marks and claims 2D/3D visualisation marks [S69]. (corrected in verification) Do not rely on "upheld in 2014": that was a General Court ruling on the EU shape mark. On 10 Nov 2016 the EU's highest court ruled that the shape was not enough for protection [S69] (H). Our reading is that the 2016 ruling overturned the 2014 one for the shape mark (case C-30/15 P), but the primary text could not be fetched here (L). Current EU status of the 2D/3D marks was not verified)
- **Rule:** Restore a permutation puzzle. The 3×3×3 has 43,252,003,274,489,856,000 states [S69] (H).
- **Fun:** Algorithms and speed.
- **Fit 2/5:** 3D on touch.
- **Content:** Random scrambles.
- **IP:** **High** for any six-colour 3×3 look. Prefer 2D permutation puzzles: Tatham's "Twiddle" and "Sixteen" [S76]. **Refs:** [S69][S76]

**F14. Burr puzzles (interlocking)**
- **Rule:** Disassemble or assemble notched sticks. There are 119,979 solid six-piece burrs [S70] (H).
- **Fun:** A mechanical aha.
- **Fit 2/5:** 3D.
- **Content:** Offline enumeration.
- **IP:** Low. **Refs:** [S70]

(See the logic-math atlas for lights-out toggles. The "Lights Out" name is Tiger Electronics' 1995 product [S85].)

### Ranked top-15 for @puzzle

The ranking scores fun × artifact fit × remix value × low IP risk. It is a judgement informed by the entries above.

| Rank | Mechanic (working title) | Rationale |
|---|---|---|
| 1 | **Mate-in-N Daily** (A1) | 1.76 M high-quality CC0 puzzles [S2]. A 1–20k bank is under 2 MB. db and room make it social. The remix (club puzzle, theme pack, own FEN with live check) is unique. |
| 2 | **Free Cells** (C1) | All information is open. The cell slider is a difficulty dial with published odds (0.21% to 99.999%) [S42]. A seeded, shareable deal code with MIT solver support [S39]. |
| 3 | **Open Klondike, winnable deals** (C3) | The most familiar solitaire, made fair. The offline GPL solver's output is unencumbered [S84]. Draw size (1–7) gives graded odds [S42]. |
| 4 | **Peg Board Designer** (F1) | 7×7 at 44 px. REVERSE generation makes any user-drawn board solvable. Exact facts (18 moves, European impossibility) make great copy [S54]. |
| 5 | **Seven-Piece Silhouettes** (F7) | The top remix item (compose and share). Construct-then-hide guarantees solutions. Public-domain silhouette heritage [S62]. |
| 6 | **Traffic Jam** (F5) | Tiny rules, deep content, daily races. Our own generator avoids the "Rush Hour" brand and the unlicensed DB [S58][S59]. |
| 7 | **Motif Trainer** (A2) | Theme tags turn a database into a curriculum [S2][S3]. Grounded `sample` explanations add value. |
| 8 | **Three Peaks / Golf streak** (C5/C6) | Quick, combo-driven sessions. Layout editing was the inventor's intent [S46]. Solvable-only deals. |
| 9 | **Corner Life-and-Death** (B1) | A large global go audience, cropped to fit phones. Classic positions plus our own verified trees. Content licensing needs care [S20][S21]. |
| 10 | **Crate Shift** (box-pushing, F6) | Proven genre. A level editor with a solvability check. Our own name and levels only [S60][S61]. |
| 11 | **Photo Slider** (F3) | The "your picture" remix is instant. The parity rule teaches a real theorem [S56]. |
| 12 | **Tile-Match Solitaire** (C14) | Mass appeal. REVERSE generation removes the ~3% dead deals [S51]. Mobile layouts are needed. |
| 13 | **Double-Dummy Duel** (D1) | A niche but loyal audience. Apache-2.0 DDS with WASM makes generation in the page or offline feasible [S53]. |
| 14 | **Matchstick Fix** (F12) | Daily-friendly, fully procedural, universally readable. |
| 15 | **Hanoi Lab** (F2) | Classroom remix (disks, pegs, cyclic and magnetic rules). Exact optima to verify [S55]. |

**Honourable mentions:**
- Pyramid 13 (C7)
- Shut-the-box trainer (E2)
- Domino tiling (E5)
- Knight's tour (A9)
- Huarong Pass (F4)
- Tsume shogi (B4)
- Pentomino packing (F8)
- Nontransitive dice duel (E4)

---

## Implications for @puzzle

1. **Content-pipeline recipe for Lichess banks (reproducible):**
   - Stream-decompress the `.zst` with Python `zstandard`, then filter by:
     - `Themes` (e.g. `mateIn2`)
     - `Popularity ≥ 90`, `NbPlays ≥ 1000`
     - optionally `RatingDeviation` (small is more reliable)
   - Stratify by `Rating` band and drop `GameUrl`/`OpeningTags`.
   - Strip FEN move counters if desired, and store `[fen, moves, rating, themes]` in `puzzles.json` among the artifact's own files.
   - Budget: about 80 B per puzzle raw [S2].
   - Keep `PuzzleId` for de-duplication and as a courtesy credit ("Puzzles: Lichess open database, CC0") [S1].
   - Re-verify each mate line offline with chess.js before shipping. Our sample found no failures [S9].
2. **Solver placement:**
   - In the page: mate-in-1/2 checks, small solitaire DFS (Golf, Pyramid, Black Hole), slider BFS, peg REVERSE, DLX packing.
   - Offline: mate-in-3+, Klondike and Spider winnability (Solvitaire, GPL, offline only [S87][S84]), tsumego (KataGo, MIT [S25]), and hard traffic-jam clusters.
   - If needed in the page: DDS (Apache-2.0, WASM targets) [S53] and Freecell Solver (MIT, Emscripten) [S39].
   - Never embed GPL code (chessground, stockfish.js, Solvitaire) in remixable artifacts [S6][S8][S87].
   - Run heavy search in a Web Worker (M, judgement).
3. **Naming policy additions for the skill's blocklist:**
   - Rubik's [S69], Sokoban [S60], Rush Hour [S58], Klotski [S57], Connect Four [S29], Othello [S28], Instant Insanity [S66], Lights Out [S85]
   - Shanghai, Taipei, Mahjong Titans, Kyodai [S51]; Tut's Tomb [S47]; Microsoft Solitaire Collection [S52]
   - Yahtzee [S71], Hi-Q and Cracker Barrel [S54]
   - Puzzle Rush, Storm, Racer and Streak [S86]; Tsumego Hero and Ten Thousand Tsumego [S24]
   - Prefer the descriptive generics used above: Free Cells, Three Peaks, Four-in-a-Row, Reversi, Traffic Jam, Crate Shift, Huarong Pass, Seven-Piece Silhouettes.
4. **Licence hygiene for art:** use inline SVG from these sets only:
   - CC0: Fomin cards subset [S80], FluffyStuff tiles [S81], rhosgfx pieces [S4]
   - MIT: Monge's fantasy, spatial and celtic pieces [S4]
   - Cburnett under its BSD option, with attribution [S79]
   - Skip CC BY-NC-SA piece sets and LGPL card decks in single-file remixable artifacts [S4][S82]. LGPL is workable but adds obligations (M).
   - Do not use emoji glyphs for ♟♠♣♥♦, because the Emoji property makes rendering inconsistent [S83].
5. **Mobile-geometry rules (M, judgement):**
   - 8×8 boards: about 43 px squares at 360 px.
   - Go: crop to ≤ 11 columns.
   - Solitaire: ≤ 8 visible columns in portrait. Spider and Gaps go to landscape, or use Spiderette.
   - Prefer tap-to-select and auto-move over drag. Overlapping cards need a "lift" preview.
6. **Daily and shared play:**
   - Seeds in the `#hash` give a reproducible deal or puzzle, following FreeCell's numbering tradition [S38].
   - db: streaks, per-deal times, "solved by N".
   - room: same-seed races.
   - comments: per-puzzle feedback.
   - Lichess `DailyDate` rows (1,839) give a ready daily archive if wanted [S2].
7. **Claude's role:** narrative, theming, hints and explanations *grounded* in a verified line or tree. Pass the solution and theme tags into `sample`, and never ask Claude to compute chess, go or bridge results (M, judgement). LLM+V suits tangram themes, matchstick text, bridge "stories" and tsumego commentary.
8. **Public-domain mining:**
   - Dudeney (public domain in the USA) [S77] and pre-1931 tangram books [S15][S62] are idea mines. Re-draw and re-word, and strip Project Gutenberg branding [S78].
   - Old tsumego *positions* are usable. Modern solutions and commentary are not [S20][S22].
9. **Template architecture:** a shared card-game engine (deal, move rules, undo, auto-move, solver hook) that supports many patience variants through a JSON rule spec. Solvitaire's own JSON rule format shows that one engine can describe 35 games (Listing 1 of [S42]). That gives @puzzle years of variant releases from one codebase.

---

## Open questions

1. **Trademark status** of "FreeCell", "TriPeaks", "Soma", "Pentomino", "Klotski", "Kalah", "Hex" and the chess-site feature names was not checked in USPTO or EUIPO. Only Microsoft's own list [S52] and secondary sources were read. This belongs in `research/legal/`.
2. **Licence of the transcribed classical tsumego SGFs**, including tasuki's sources and the Flygo-derived files that Görtz redistributes by permission [S20][S21]. Is a bare board position copyrightable in Japan, China or the EU? Needs legal input.
3. **Fogleman's database licence** for `rush.txt` is unstated [S59]. Ask him, or regenerate.
4. **Classical draughts, xiangqi and shogi problem books** with clear public-domain status and digitized positions were not located (L).
5. **Phone performance** of in-page solvers (chess.js mate-in-2 at 315 ms median on a server CPU [S9]; FreeCell A*; DDS WASM) needs a `probes/` benchmark on low-end Android.
6. **Does the artifact host serve own files compressed?** The bank size budget differs about 2.3× between raw and gzip [S2].
7. **Composed chess problems** (directmates, studies): is there any CC0 or permissively licensed composition database? None was confirmed here.
8. **"Thoughtful" vs hidden-card UX:** do players accept open Klondike as "real" solitaire? Needs a product test.

---

## Sources

[S1] Lichess open database (puzzles, evaluations; CC0 statement) — https://database.lichess.org/ — CC0 licence wording ("Database exports are released under the Creative Commons CC0 license"; the broadcast-games export is CC BY-SA 4.0); 6,217,718 puzzles; 11 fields; FEN/Moves semantics; "An exception is made for mates in one … Any move that checkmates should win the puzzle"; Popularity formula; generation (600 M games, Stockfish NNUE 40 meganodes, Glicko-2 ratings); eval DB 418,731,891 positions — read: full

[S2] @puzzle measurement of `lichess_db_puzzle.csv.zst` — https://database.lichess.org/lichess_db_puzzle.csv.zst — downloaded 2026-12-10 (311,006,374 B; Last-Modified 2026-12-01). Full scan: theme counts, mate counts, quality-filter counts, rating percentiles (every 50th row), ply-length histogram, compact-row byte sizes — read: full (local analysis)

[S3] Lichess `translation/source/puzzleTheme.xml` — https://github.com/lichess-org/lila/blob/master/translation/source/puzzleTheme.xml — theme names and descriptions ("Mate in 5 or more"; short/long/veryLong = 2/3/4+ moves) — read: full

[S4] Lichess `COPYING.md` — https://github.com/lichess-org/lila/blob/master/COPYING.md — AGPL core; per-piece-set licences (rhosgfx CC0, `public/images/staunton` MIT but `staunton/piece/Staunton` listed as non-free and `staunton/piece/CubesAndPi` AGPLv3+, Monge sets MIT, chessnut Apache-2.0, cburnett GPLv2+, many CC BY-NC-SA); puzzleTheme.xml CC0; logo "only use to refer to lichess.org" — read: full

[S5] chess.js LICENSE and npm metadata — https://github.com/jhlywa/chess.js ; https://registry.npmjs.org/chess.js/latest — BSD-2-Clause; v1.4.0; 723,850 B unpacked — read: full

[S6] chessground LICENSE — https://github.com/lichess-org/chessground — GPL-3.0 — read: full (licence header)

[S7] cm-chessboard LICENSE and npm; chessboard.js LICENSE.md — https://github.com/shaack/cm-chessboard ; https://github.com/oakmac/chessboardjs — MIT (cm-chessboard 8.15.8) — read: full

[S8] stockfish.js Copying.txt — https://github.com/nmrugg/stockfish.js — GPL-3.0 — read: full (licence header)

[S9] @puzzle benchmark: chess.js 1.4.0 naive mate search on 200 mate-in-1, 200 mate-in-2 and 60 mate-in-3 Lichess puzzles (Node 22.23.5, Intel Xeon 2.3 GHz) — local script — keys verified; uniqueness; timings — read: full (local experiment)

[S10] Wikipedia — Endgame tablebase — https://en.wikipedia.org/wiki/Endgame_tablebase — retrograde generation; size table (Syzygy 3/4/5/6/7-piece) — read: full

[S11] Wikipedia — Chess problem — https://en.wikipedia.org/wiki/Chess_problem — genres (directmate, helpmate, selfmate, retro, proof game); cooks, duals, key conventions; aesthetic and art-form framing — read: full

[S12] Wikipedia — Endgame study — https://en.wikipedia.org/wiki/Endgame_study — Réti 1921 and other studies; composer and computer notes — read: full

[S13] Swiss Federal Institute of Intellectual Property — "Schach und Urheberrecht – eine verlorene Partie?" (blog, F. Raaflaub) — https://www.ige.ch/en/blog/blog-article/schach-und-urheberrecht-eine-verlorene-partie — 1994 DSB opinion; 2016 SDNY moves not protectable; question unresolved — read: full

[S14] U.S. Copyright Office — Games — https://www.copyright.gov/register/tx-games.html — game ideas, names and methods not protected; rule text and art may be — read: full

[S15] Duke Center for the Study of the Public Domain — Public Domain Day 2026 — https://web.law.duke.edu/cspd/publicdomainday/2026/ — US works from 1930 entered the public domain on 1 Jan 2026 (US law only) — read: full

[S16] Wikipedia — Eight queens puzzle — https://en.wikipedia.org/wiki/Eight_queens_puzzle — 92 / 12 solutions; Bezzel 1848 — read: full

[S17] Wikipedia — Knight's tour — https://en.wikipedia.org/wiki/Knight%27s_tour — 26,534,728,821,064 directed closed tours; Warnsdorff 1823 — read: full

[S18] Wikipedia — Retrograde analysis — https://en.wikipedia.org/wiki/Retrograde_analysis — retros and proof games — read: full

[S19] Wikipedia — Tsumego — https://en.wikipedia.org/wiki/Tsumego — conventions; Xuanxuan Qijing (1349) — read: full

[S20] Vít Brunner ("tasuki") — Tsumego Collections (home, FAQ, How) — https://tsumego.tasuki.org/ ; https://tsumego.tasuki.org/faq/ — problem counts per collection (also Shikatsu Myoki 120, Wangyou Qingle Ji 37, Gokyo Seimyo 142, and three Cho Chikun volumes); PDF booklets, positions only; legality "I hope so (I am not publishing solutions, only board positions and most of the authors have been dead for quite a while)"; classical problems "available over at Uli's"; Cho source "I quite honestly can't tell" — read: full

[S21] Ulrich Görtz — uliGo page — https://www.g0ertz.de/uligo/ — uliGo GPL; classical problems distributed with Flygo's permission; Cho Chikun's Encyclopedia "copyrighted and is not freely distributable", about 3,000 problems — read: full

[S22] Wikipedia — Igo Hatsuyōron — https://en.wikipedia.org/wiki/Igo_Hatsuy%C5%8Dron — 183 problems, 1713; problems-only original; solution editions 1914/1953/1980/2010; problem 120 not fully solved in 2015 — read: full

[S23] gogameguru/go-problems README and LICENSE — https://github.com/gogameguru/go-problems — CC BY-NC-SA 4.0 — read: full

[S24] sanderland/tsumego README and LICENSE — https://github.com/sanderland/tsumego — "Ten Thousand Tsumego", over 10,000 problems; MIT notice for "Code" — read: full

[S25] Go tooling licences — https://github.com/yewang/besogo (MIT); https://registry.npmjs.org/@sabaki/go-board (MIT, 1.4.3) and @sabaki/sgf (MIT, 3.5.0); https://github.com/lightvector/KataGo (MIT-style permission notice) — read: full

[S26] Wikipedia — English draughts — https://en.wikipedia.org/wiki/English_draughts — Chinook weak solution 2007 (draw) — read: full

[S27] Wikipedia — Tsume shogi — https://en.wikipedia.org/wiki/Tsume_shogi — rules (all checks, delay, futile interposition); Itō Kanju, Shogi Zukō 1755 — read: full

[S28] Wikipedia — Reversi — https://en.wikipedia.org/wiki/Reversi — 1883 origin; Othello patent 1971; OTHELLO trademarks (Japan; MegaHouse elsewhere); 8×8 draw (2023 arXiv) — read: full

[S29] Wikipedia — Connect Four — https://en.wikipedia.org/wiki/Connect_Four — Milton Bradley trademark 1974; solved 1988; 4,531,985,219,092 positions — read: full

[S30] Wikipedia — Nine men's morris — https://en.wikipedia.org/wiki/Nine_men%27s_morris — ancient origin; computer analysis shows drawn positions — read: full

[S31] Wikipedia — Hex (board game) — https://en.wikipedia.org/wiki/Hex_(board_game) — Hein 1942; Nash; first-player win; PSPACE-complete — read: full

[S32] Wikipedia — Dots and boxes — https://en.wikipedia.org/wiki/Dots_and_boxes — Lucas; chains and double-cross; PSPACE-complete (2021) — read: full

[S33] Wikipedia — Nim — https://en.wikipedia.org/wiki/Nim — Bouton 1901; nim-sum strategy — read: full

[S34] Jones, Taalman, Tongen — "Solitaire Mancala Games and the Chinese Remainder Theorem" (Amer. Math. Monthly 120, 2013) — https://arxiv.org/abs/1112.3593 — Tchoukaillon rules; unique winning board; Tchuka Ruma (Delannoy 1895) — read: full (rules and background sections)

[S35] OEIS A002491 — https://oeis.org/A002491 — Tchoukaillon minimal stone sequence; references — read: full

[S36] Wikipedia — Mancala — https://en.wikipedia.org/wiki/Mancala — generic family; sowing; Kalah commercial variant — read: full

[S37] Wikipedia — FreeCell — https://en.wikipedia.org/wiki/FreeCell — rules; supermove formula; Alfille 1978; Baker's Game (Gardner 1968); 102,075 impossible of 8.6 billion; #11982 — read: full

[S38] Michael Keller — FreeCell FAQ (Solitaire Laboratory) — https://www.solitairelaboratory.com/fcfaq.html — Microsoft 32,000 all solvable except 11982; Horne's algorithm; "over 2 billion" deals; Internet FreeCell Project — read: full

[S39] Freecell Solver — FAQ, COPYING.asciidoc, gen_ms_boards__rand.h, range_solvers_gen_ms_boards.h — https://fc-solve.shlomifish.org/faq.html ; https://github.com/shlomif/fc-solve — MIT/Expat; Emscripten build; MS deal generator code; Rosetta Code "problematic licence" — read: full

[S40] Wikipedia — Linear congruential generator — https://en.wikipedia.org/wiki/Linear_congruential_generator — Microsoft Visual/Quick C constants (2³¹, 214013, 2531011, bits 30..16) — read: full (parameter table)

[S41] FreeCell deal #1 layout (Columbia course report; Rosetta Code "Deal cards for FreeCell" revisions), via web search — https://www.cs.columbia.edu/~sedwards/classes/2019/4995-fall/reports/freecel.pdf ; https://rosettacode.org/wiki/Deal_cards_for_FreeCell — first row "JD 2D 9H JC 5D 7H 7C 5H", fourth row "4C 5C TS QH 4H AC 4D 7S" (matches our port) — read: snippet

[S42] Blake & Gent — "The Winnability of Klondike Solitaire and Many Other Patience Games" (arXiv:1906.12314v6; JAIR 85, Art. 21, Feb 2026) — https://arxiv.org/abs/1906.12314 — Tables 1–2 winnability with 95% CIs; Solvitaire method; JSON rule format; GPL-2 code; paper CC BY 4.0 — read: full (abstract, Tables 1–2, method and availability sections)

[S43] Wikipedia — Klondike (solitaire) — https://en.wikipedia.org/wiki/Klondike_(solitaire) — rules; Diaconis quote; human 189/442 — read: full

[S44] Wikipedia — Spider (solitaire) — https://en.wikipedia.org/wiki/Spider_(solitaire) — 1949 origin; layout; 1/2/4-suit modes — read: full

[S45] Wikipedia — Golf (patience) — https://en.wikipedia.org/wiki/Golf_(patience) — rules; 35-card tableau; nine "holes" — read: full

[S46] Wikipedia — Tri Peaks (game) — https://en.wikipedia.org/wiki/Tri_Peaks_(game) — Hogue 1989; "over 90%" solvable claim; alternative names; layouts intended to vary — read: full

[S47] Wikipedia — Pyramid (solitaire) — https://en.wikipedia.org/wiki/Pyramid_(solitaire) — sum-13 rule; ~1 in 50 strict odds; Tut's Tomb — read: full

[S48] Wikipedia — Accordion (card game) (the old "Accordion (solitaire)" title now redirects here) — https://en.wikipedia.org/wiki/Accordion_(card_game) — rules; ~1 in 100 odds (Morehead & Mott-Smith; Bicycle rules) — read: full

[S49] Wikipedia — Poker squares — https://en.wikipedia.org/wiki/Poker_squares — rules; scoring; 200-point bar — read: full

[S50] Wikipedia — Calculation (card game) — https://en.wikipedia.org/wiki/Calculation_(card_game) — rules; skill note — read: full

[S51] Wikipedia — Mahjong solitaire — https://en.wikipedia.org/wiki/Mahjong_solitaire — Lockard 1981; Shanghai 1986; Taipei and Mahjong Titans; ~3% unsolvable turtles; PSPACE-complete — read: full

[S52] Microsoft — Trademarks list (November 2026, PDF) — https://cdn-dynmedia-1.microsoft.com/is/content/microsoftcorp/microsoft/mscle/documents/presentations/Trademarks_List_FY27Q2_November_Update.pdf — lists "Microsoft Solitaire Collection"; no FreeCell, Spider or TriPeaks entries; non-exhaustive — read: full

[S53] DDS (dds-bridge/dds) README, LICENSE, docs/wasm_build.md, MODULE.bazel — https://github.com/dds-bridge/dds — DDS3 (README "Version 3.0", Nygren, May 2026; MODULE.bazel version 3.1.1); Apache-2.0; WASM targets `solve_board_wasm`, `calc_dd_table_pbn`; browser demo — read: full

[S54] Wikipedia — Peg solitaire — https://en.wikipedia.org/wiki/Peg_solitaire — rules; European impossibility; 18-move solution; 23,475,688 reachable positions; NP-completeness; triangular board; Cracker Barrel — read: full

[S55] Wikipedia — Tower of Hanoi — https://en.wikipedia.org/wiki/Tower_of_Hanoi — 2ⁿ−1; Lucas 1883; variants; Reve's puzzle 2014; Frame–Stewart 1941 — read: full

[S56] Wikipedia — 15 puzzle — https://en.wikipedia.org/wiki/15_puzzle — parity (Johnson & Story 1879); 80-move maximum (17 positions); Chapman 1874 — read: full

[S57] Wikipedia — Klotski — https://en.wikipedia.org/wiki/Klotski — name origin 1991; earlier trade names; Huarong Dao; 81 moves — read: full

[S58] Wikipedia — Rush Hour (puzzle) — https://en.wikipedia.org/wiki/Rush_Hour_(puzzle) — Yoshigahara; ThinkFun; PSPACE-complete — read: full

[S59] Michael Fogleman — "Solving Rush Hour, the Puzzle" (2018) and fogleman/rush LICENSE.md — https://www.michaelfogleman.com/rush/ ; https://github.com/fogleman/rush — 2,577,412 puzzles; 9,698,093,879 states; 51/60/58-move hardest; format; MIT code — read: full

[S60] Wikipedia — Sokoban — https://en.wikipedia.org/wiki/Sokoban — Imabayashi 1981; Falcon acquired the rights in 2001 and trademarked "Sokoban" in 2003 — read: full

[S61] Taylor & Parberry — "Procedural Generation of Sokoban Levels" (GAMEON-NA 2011), project page — https://ianparberry.com/research/sokoban — guaranteed-solvable generator; offline speed — read: full

[S62] Wikipedia — Tangram — https://en.wikipedia.org/wiki/Tangram — 13 convex shapes (1942); over 6,500 19th-century problems; Loyd 1903 hoax; parallelogram flip — read: full

[S63] Wikipedia — Pentomino — https://en.wikipedia.org/wiki/Pentomino — Golomb; 2,339 / 1,010 / 368 tilings — read: full

[S64] Justia Trademarks — PENTOMINO CHALLENGE (Reg. 1193688), via web search — https://trademarks.justia.com/730/37/pentomino-challenge-73037220.html — word "Pentomino" disclaimed; cancelled under Section 8 in 1988 — read: snippet

[S65] Wikipedia — Soma cube — https://en.wikipedia.org/wiki/Soma_cube — Hein 1933; 240 solutions — read: full

[S66] Wikipedia — Instant Insanity — https://en.wikipedia.org/wiki/Instant_Insanity — Parker Brothers 1967 name; 41,472 configurations; NP-complete — read: full

[S67] Wikipedia — Baguenaudier — https://en.wikipedia.org/wiki/Baguenaudier — Chinese rings; Gray-code solution — read: full

[S68] Wikipedia — Matchstick puzzle — https://en.wikipedia.org/wiki/Matchstick_puzzle — equation and picture types — read: full

[S69] Wikipedia — Rubik's Cube — https://en.wikipedia.org/wiki/Rubik%27s_Cube — word and 2D/3D marks; 2014 General Court; 2016 CJEU shape ruling; 43,252,003,274,489,856,000 states — read: full

[S70] Wikipedia — Burr puzzle — https://en.wikipedia.org/wiki/Burr_puzzle — 119,979 solid burrs — read: full

[S71] Wikipedia — Yacht (dice game) — https://en.wikipedia.org/wiki/Yacht_(dice_game) — "public domain dice game", dates to at least 1938; Yahtzee later — read: full

[S72] Wikipedia — Nontransitive dice — https://en.wikipedia.org/wiki/Nontransitive_dice — 5/9 cycle; Efron's dice — read: full

[S73] Wikipedia — Shut the box — https://en.wikipedia.org/wiki/Shut_the_box — rules; unconfirmed origins — read: full

[S74] Wikipedia — Domino tiling — https://en.wikipedia.org/wiki/Domino_tiling — Kasteleyn/Temperley–Fisher; 8×8 count 12,988,816 — read: full

[S75] Wikipedia — Mutilated chessboard problem — https://en.wikipedia.org/wiki/Mutilated_chessboard_problem — Max Black 1946 — read: full

[S76] Simon Tatham's Portable Puzzle Collection — https://www.chiark.greenend.org.uk/~sgtatham/puzzles/ — MIT licence; Cube, Dominosa, Pegs, Fifteen, Sixteen, Twiddle — read: full

[S77] Project Gutenberg — Dudeney, *Amusements in Mathematics* (#16713) and *The Canterbury Puzzles* (#27635) — https://www.gutenberg.org/ebooks/16713 ; https://www.gutenberg.org/ebooks/27635 — "Public domain in the USA"; Dudeney 1857–1930 — read: full (catalogue pages)

[S78] Project Gutenberg License — https://www.gutenberg.org/policy/license.html — strip the PG licence and references to get unrestricted text; PG trademark rules — read: full

[S79] Wikimedia Commons — File:Chess_klt45.svg (Cburnett) — https://commons.wikimedia.org/wiki/File:Chess_klt45.svg — GFDL / CC BY-SA 3.0 / BSD / GPL, "select the license of your choice" — read: full

[S80] Wikimedia Commons — File:English_pattern_playing_cards_deck.svg (Dmitry Fomin) — https://commons.wikimedia.org/wiki/File:English_pattern_playing_cards_deck.svg — CC0; 2.44 MB — read: full

[S81] FluffyStuff/riichi-mahjong-tiles README — https://github.com/FluffyStuff/riichi-mahjong-tiles — "All assets are in the public domain" (CC0) — read: full

[S82] htdebeer/SVG-cards LICENSE — https://github.com/htdebeer/SVG-cards — LGPL-2.1 — read: full (licence header)

[S83] Unicode — emoji-data.txt and Blocks.txt (UCD latest) — https://www.unicode.org/Public/UCD/latest/ucd/emoji/emoji-data.txt ; https://www.unicode.org/Public/UCD/latest/ucd/Blocks.txt — U+265F and the suit glyphs have the Emoji property; Playing Cards, Chess Symbols, Mahjong and Domino blocks — read: full (relevant lines)

[S84] GNU GPL FAQ (mirror of gnu.org) — https://www.southampton.ac.uk/~qs2g22/mirror/www.gnu.org/licenses/gpl-faq.html (canonical https://www.gnu.org/licenses/gpl-faq.html#WhatCaseIsOutputGPL) — "output of a program is not, in general, covered" — read: full (entry)

[S85] Wikipedia — Lights Out (game) — https://en.wikipedia.org/wiki/Lights_Out_(game) — Tiger Electronics 1995 — read: full

[S86] "Puzzle Rush" trademark search results (Justia/Markinton aggregators; Wikipedia Chess.com description) — https://trademarks.justia.com/owners/chess-com-llc-1519541 — no Chess.com "Puzzle Rush" registration found; it is a feature name — read: snippet

[S87] Solvitaire LICENSE — https://github.com/thecharlesblake/Solvitaire — GPL-2.0 — read: full (licence header)

[S88] @puzzle verification computations, 2026-12-10, Node 22.23.5 and Python 3 on an Intel Xeon @ 2.30 GHz:
- A fresh download of `lichess_db_puzzle.csv.zst` (311,006,374 B; Last-Modified Tue, 01 Dec 2026 20:55:29 GMT), fully scanned.
- chess.js 1.4.0 mate checks on seeded random samples: 400 mate-in-1, 5,000 mate-in-1, 400 mate-in-2 and 400 mate-in-3.
- The C1 FreeCell snippet run unchanged, compared with a compiled build of Freecell Solver's `range_solvers_gen_ms_boards.h` and `gen_ms_boards__rand.h`.
- Huarong Dao BFS under two move metrics.
- Pentomino and Soma exact-cover counts.
- Closed-form checks: 52!/(13!)⁴, 8!·3⁷·12!·2¹¹/2, the Kasteleyn 8×8 domino count, and 8-queens 92/12.

Local scripts — read: full (local experiment)

[S89] Lichess tablebase file server, directory listings — https://tablebase.lichess.ovh/tables/standard/3-4-5-wdl/ ; …/3-4-5-dtz/ ; …/7/ (six sub-folders) — byte sizes of all Syzygy files (3-piece 25,824 B; 4-piece 4,320,256 B; 5-piece 979,611,840 B; 7-piece 2,002 files, 18,388,904,125,408 B) — read: full (listings summed locally)

---

## Verification log

_Adversarial fact-check, 2026-12-10. Each claim was re-checked against the primary source where reachable, or reproduced by computation [S88]. Verdicts: **confirmed**, **corrected** (the text above was edited and marked "(corrected in verification)"), **partly confirmed** or **unverifiable**._

### Author-flagged claims

| # | Claim | Verdict | Evidence |
|---|---|---|---|
| 1 | Lichess exports CC0, "anything you like"; 6,217,718 puzzles; file updated 2026-12-02 | Confirmed | Page re-read: "Database exports are released under the Creative Commons CC0 license. Use them for research, commercial purpose, publication, anything you like." Count and date match. Caveat added: the broadcast export is CC BY-SA 4.0 [S1] |
| 2 | CSV header; FEN before the opponent's move; Moves[0] is the opponent; solution from Moves[1]; mate-in-1 accepts any mate | Confirmed, with scope corrected | The header matches exactly in the file [S88]. Page: "FEN is the position before the opponent makes their move … The second move is the beginning of the solution." The exception is worded "for mates in one", so it covers final mating moves generally. 26/400 mate-in-2 and 44/400 mate-in-3 final positions have 2 or more mates [S1][S88] |
| 3 | File 311,006,374 B, Last-Modified 2026-12-01; mateIn1–5 = 917,785 / 822,998 / 200,354 / 29,342 / 6,295; 1,762,294 high-quality rows; 1,839 DailyDate; 73 tags | Confirmed exactly | HTTP headers: content-length 311006374; last-modified Tue, 01 Dec 2026 20:55:29 GMT. Our independent full scan of a fresh download reproduced every number. It also reproduced the A2 theme counts and the high-quality mate subset (107,661 / 212,896 / 78,831 / 16,294 / 3,969). Rating percentiles corrected to 1411 / 797 / 2240; compact-row size restated as a median of 81 B [S2][S88] |
| 4 | puzzleTheme.xml: "Mate in 5 or more"; short/long/veryLong = 2 / 3 / 4+ moves; CC0 | Confirmed | `mateIn5` = "Mate in 5 or more"; shortDescription "Two moves to win."; long "Three moves to win."; veryLong "Four moves or more to win."; 151 strings. COPYING.md lists the file as CC0 1.0 [S3][S4] |
| 5 | chess.js 1.4.0 BSD-2; chessground and stockfish.js GPL-3.0; cm-chessboard and chessboard.js MIT; Solvitaire GPL-2.0; Freecell Solver MIT/Expat; DDS Apache-2.0 with WASM | Confirmed, with nuance | See "Licence evidence for claim 5" below. Freecell Solver nuance added [S5]–[S8][S39][S53][S87] |
| 6 | Naive chess.js search: 200/200 m2 keys unique; median 314.7 ms, p90 700 ms, max 2,066 ms; 5/200 m1 with more than one mate | Confirmed by replication | Different seeded samples, same CPU class: 200/200 and 400/400 keys verified and unique. Median 273 / 289 ms, p90 654 / 694 ms, max 1.1 / 2.7 s. Multi-mate mate-in-1: 8/200, 15/400 and 180/5,000 (3.6%). "5 of 200" is consistent with this rate [S9][S88] |
| 7 | Blake & Gent winnability figures | Confirmed exactly | arXiv v6 (JAIR 85, Art. 21, Feb 2026). Table 1 gives FreeCell, the 0–3-cell variants, Klondike [Th.], Golf [Th.], Black Hole, Baker's Game and Gaps basic; Table 2 gives Spiderette 99.620% ± 0.018%. Added the paper's caveat that thoughtful Klondike ≠ all cards face-up [S42] |
| 8 | MS LCG; all 32,000 except #11982 solvable; 102,075 of 8.6 billion FreeCell Pro deals unsolvable | Confirmed | See "Evidence for claim 8" below [S37][S38][S39][S88] |
| 9 | uliGo: Cho encyclopedia "is copyrighted and is not freely distributable"; gogameguru CC BY-NC-SA 4.0 | Confirmed | uliGo quote is verbatim ("nearly 3000 problems"). The go-problems LICENSE file is the CC BY-NC-SA 4.0 International text [S21][S23] |
| 10 | Igo Hatsuyōron 183 problems; original without solutions; solutions in 1914+ editions; tasuki counts 347 / 520 / 1,107 | Confirmed | Wikipedia: "contains only the problems, without any indication on their solution"; first edition 1914 "enriched with solutions". Tasuki home page lists Xuanxuan Qijing 347, Gokyo Shumyo 520, Igo Hatsuyo-ron 183 and Guanzi Pu 1107. Added warning that tasuki also hosts Cho volumes [S20][S22] |
| 11 | US Copyright Office on game ideas, names and methods; Swiss IPI on the 2016 SDNY ruling and an unresolved question | Confirmed | USCO: "The idea for a game is not protected by copyright. The name or title given to the game and the methods for playing it are not protected by copyright." IPI (F. Raaflaub, 15.12.2024): SDNY 2016 held individual moves not protected; the question "cannot be answered conclusively". The IPI piece concerns played games, not composed problems [S13][S14] |
| 12 | Syzygy 3/4/5-piece 25.8 KB / 4.3 MB / 979.6 MB; 7-piece 18.4 TB (2018) | Confirmed from primary listing | Summed the tablebase file server: 25,824 B; 4,320,256 B; 979,611,840 B; 7-piece 18,388,904,125,408 B across 2,002 files (decimal TB) [S10][S89] |
| 13 | Fogleman: 2,577,412 puzzles, 9,698,093,879 states, hardest 51 moves with no walls; code MIT; DB licence not stated | Confirmed, nuance added | Article text matches. LICENSE.md is MIT (© 2018 Michael Fogleman). The page says only "the resulting database is available for download". The count includes up to two walls; 476,118 with none [S59] |
| 14 | Falcon acquired Sokoban 2001 and trademarked the Latin-script name 2003; CJEU 10 Nov 2016 Rubik's shape ruling; word and 2D/3D marks held by Rubik's Brand | Partly confirmed | Sokoban: Wikipedia cites J-PlatPat application JP 2003-012201, a **Japanese** registration; the JPO record was not read. Rubik's: 10 Nov 2016 date and holding confirmed in [S69] (secondary). curia.europa.eu (JS-only) and eur-lex.europa.eu (blocked) could not be read. "2D/3D marks held" is Wikipedia's wording; downgraded to M, and the "upheld in 2014" phrasing corrected [S60][S69] |
| 15 | Microsoft Nov 2026 list includes "Microsoft Solitaire Collection" but not FreeCell, Spider or TriPeaks | Confirmed | PDF text: "Microsoft Solitaire Collection" present; no FreeCell, Spider, TriPeaks, Pyramid or Klondike entries. Added the list's "non-exhaustive … does not constitute a waiver" disclaimer [S52] |
| 16 | Peg 18 moves (1912 / 1964); 15-puzzle 80 moves (17 positions); Huarong 81; pentomino 6×10 = 2,339; Soma 240; Hanoi 2ⁿ−1 | Confirmed, with move-metric clarifications | See "Evidence for claim 16" below [S54]–[S57][S63][S65][S88] |
| 17 | Chess_klt45.svg multi-licence with "license of your choice"; Fomin deck CC0 2.44 MB; FluffyStuff CC0 | Confirmed | Commons wikitext: `{{self\|GFDL\|migration=relicense\|BSD\|GPL}}` (relicensing adds CC BY-SA 3.0). Fomin: CC0, 2,563,226 B, which Commons shows as 2.44 MB (MiB). FluffyStuff README: "All assets are in the public domain" (CC0 link); LICENSE.md the same [S79][S80][S81] |
| 18 | emoji-data marks U+265F and U+2660/2663/2665/2666 as Emoji | Confirmed | emoji-data.txt v18.0.0 (2026-01-30), lines `265F ; Emoji`, `2660 ; Emoji`, `2663 ; Emoji`, `2665..2666 ; Emoji`. Added: none has Emoji_Presentation, and the other chess symbols lack the Emoji property [S83] |

**Licence evidence for claim 5.**
- chess.js 1.4.0: LICENSE is 2-clause BSD; npm metadata says `BSD-2-Clause` [S5].
- chessground: LICENSE is GPLv3; npm 9.2.1 says `GPL-3.0-or-later` [S6].
- stockfish.js: Copying.txt is GPLv3; npm `stockfish` 19.0.1 says `GPL-3.0` [S8].
- cm-chessboard: LICENSE is MIT; npm 8.15.8 says MIT [S7].
- chessboard.js: LICENSE.md is MIT text [S7].
- Solvitaire: LICENSE is GPLv2 [S87].
- Freecell Solver: COPYING.asciidoc says MIT/Expat, except `kaz_tree.c/.h`, which are BSD-3-Clause [S39].
- DDS: LICENSE is Apache 2.0, and `docs/wasm_build.md` lists the WASM targets [S53].

**Evidence for claim 8.**
- Freecell Solver's `gen_ms_boards__rand.h` uses `*214013 + 2531011`, then `>>16 & 0x7fff`, and sets bit 0x8000 for deals of 2³¹ and above [S39].
- Keller's FAQ: "All of the 32,000 Microsoft deals except for number 11982 are solvable." [S38]
- Freecell Solver's report: "Out of the 8.6 milliard Freecell Pro deals, there are 102,075 ones that are impossible with 4 freecells." [S39]
- The C1 snippet matched a compiled build of the C generator on deals 1–32,000, 2³¹±10 and 2³²−16…2³²−1 [S88].

**Evidence for claim 16.**
- Peg solitaire: Wikipedia counts multi-jumps as single moves, and every solution has 31 jumps; the reachable-position count is taken up to symmetry [S54].
- Huarong: our BFS gives 81 when one piece slid any distance counts as one move, and 116 when each one-cell step counts [S88].
- Pentominoes: our DLX gives 9,356 tilings of 6×10, which is 2,339 × 4 symmetries. It also reproduced 1,010 (5×12), 368 (4×15) and 2 (3×20) [S88].
- Soma cube: our exact-cover search gives 11,520 solutions, which is 240 × 48 [S88].
- 15-puzzle: Wikipedia gives "0 to 80 single-tile moves (there are 17 configurations requiring 80 moves)", citing Korf (2008) [S56].
- Tower of Hanoi: 2ⁿ−1 [S55].

### Additional claims chosen by the verifier (licences, trademarks, numbers)

| # | Claim | Verdict | Evidence |
|---|---|---|---|
| A | Lichess 3D "staunton" piece images are MIT (J. Clarke) | **Corrected** | COPYING.md lists `public/images/staunton` as MIT, but lists `public/images/staunton/piece/Staunton` under "Exceptions (non-free)" with an uncertain author. `staunton/piece/CubesAndPi` is AGPLv3+ [S4] |
| B | "Thoughtful (all cards visible)" Klondike = 81.945% | **Corrected** (scope) | Footnote 3 of the paper: thoughtful Klondike "is subtly different from a variant in which all cards start face-up" (face-down cards may not be moved) [S42] |
| C | GPL tool output is not GPL-covered | Confirmed | FAQ entry #WhatCaseIsOutputGPL: "The output of a program is not, in general, covered by the copyright on the code of the program". Read via the cited mirror, because www.gnu.org was not reachable from this session [S84] |
| D | US works from 1930 entered the public domain on 1 Jan 2026 | Confirmed | Duke CSPD: "On January 1, 2026, thousands of copyrighted works from 1930 enter the US public domain"; the page is about US law only. Added the 1 Jan 2027 (1931) note as an inference [S15] |
| E | DDS3 "3.1" (Nygren, May 2026) | Partly confirmed | README is signed "Martin Nygren, May 2026" and its headings say "Version 3.0". `MODULE.bazel` declares `version = "3.1.1"` [S53] |
| F | TriPeaks: Robert Hogue 1989; alternative names; "over 90%" solvable; layouts meant to vary | Confirmed (inventor's claim stays M) | Wikipedia text matches all four points [S46] |
| G | Connect Four: Milton Bradley trademark (Feb 1974); solved 1988 (Allen, Allis); 4,531,985,219,092 positions | Confirmed | Wikipedia (USPTO serial 73019915 cited; OEIS A212693) [S29] |
| H | Bridge deals 53,644,737,765,488,792,839,237,440,000; cube states 43,252,003,274,489,856,000; 8×8 domino tilings 12,988,816; 8 queens 92/12; four-cubes 41,472 | Confirmed by computation | 52!/(13!)⁴; 8!·3⁷·12!·2¹¹/2; Kasteleyn product; backtracking with symmetry reduction; 3·24³ [S88] |
| I | Mahjong solitaire about 3% unsolvable turtles; Pyramid about 1 in 50; Accordion about 1 in 100; Yacht public domain since at least 1938 | Confirmed in the cited articles | All secondary; the odds keep their M marks. The S48 URL was updated to "Accordion (card game)" [S47][S48][S51][S71] |
| J | Tasuki publishes positions only and says "I hope so" about legality | Confirmed, nuance added | FAQ quote is verbatim. The site also distributes Cho encyclopedia volumes, of a source its author "can't tell" [S20] |
| K | Lichess eval DB 418,731,891 positions; 151 theme strings | Confirmed | Lichess page; count of `<string` elements [S1][S3] |
| L | Knight's tour 26,534,728,821,064 directed closed tours; Xuanxuan Qijing 1349; Spider 1949; Golf 35-card tableau | Confirmed | Wikipedia wikitext [S17][S19][S44][S45] |

### Could not be checked from this session
- Primary CJEU and General Court texts on the Rubik's marks: EUR-Lex is blocked and curia.europa.eu is JS-only.
- J-PlatPat record for the Sokoban mark.
- Rosetta Code's FreeCell page (bot wall). This check was replaced by the compiled Freecell Solver reference.
- Lichess's 2018 blog post (Cloudflare). This check was replaced by the file-server listing.
- The full FluffyStuff file list. The GitHub API is not enabled, so only named files were probed.
- "Puzzle Rush" and other trademark searches. The web-search budget was exhausted.
- The "60 mate-in-3 checks did not finish in ~9 min" observation was not re-run. A rough cost estimate (~30 replies × a ~0.3 s mate-in-2 check per candidate key) makes it plausible.

## Gaps

1. **No openly licensed problem datasets** were found for draughts/checkers, xiangqi or shogi (B3–B5), or for composed chess directmates and studies (A4–A6). These entries rely on generation. A targeted search, for example of old PD problem books with scans, is still needed.
2. **Trademark registers were not searched.** USPTO, EUIPO and JPO records were not read for FreeCell, TriPeaks, Soma, Pentomino, Klotski, Kalah, Hex, Puzzle Rush/Storm, Sokoban (outside Japan) or the current Rubik's 2D/3D marks. The naming blocklist rests on Wikipedia and vendor lists.
3. **Tangram and matchstick content sources are thin.** No specific digitized public-domain tangram problem book (title, year, scan URL) is identified; the "over 6,500" figure is aggregate. Matchstick puzzles (F12) cite only an overview article and have no dataset.
4. **Rules texts are mostly secondary.** Most solitaire histories and odds come from Wikipedia. Rule-book primaries such as Morehead & Mott-Smith and Parlett were not consulted.
5. **Embedding mechanics are untested.** No JS Syzygy prober was vetted, and the tablebase files carry no stated licence. No phone-class benchmark exists for the in-page solvers. Whether the host serves artifact files compressed remains open.
6. **Art gaps:** mahjong flower and season tiles for 144-tile layouts; a lightweight CC0 card-face subset (the Fomin deck is 2.56 MB).
