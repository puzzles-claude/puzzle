# Digest A: Logic/Math, Word/Trivia, Spatial/Visual/Memory and Board/Card atlases

_Digest of `research/atlas/logic-math.md` (**LM**, 65 mechanics), `word-trivia.md` (**WT**, 56), `spatial-visual-memory.md` (**SV**, 65), `board-card-classics.md` (**BC**, 61) and `spatial-visual-memory.verify.js`. Verification-log corrections (2026-12-10) are folded in. LM, WT and BC have no `.verify.js`. Confidence labels are the sources'; my inferences are marked [inference]._

---

## 1. TL;DR

1. **The genres are not the constraint. Verified generation, mobile ergonomics and naming are.** The atlases catalogue 247 mechanics, and puzz.link lists 245 more genres (H) as a backlog [LM].
2. **Deterministic code verifies every puzzle. Claude (`sample`) only themes it:** themes, names, clue prose, explanations. LLM logic accuracy collapses as the search space grows (ZebraLogic, ICML 2025, H) [LM F1].
3. **Demand is proven for tiny, rule-light dailies, all of them brands:** LinkedIn Games (80% next-day return, vendor claim, H), NYT 2024 plays (Wordle 5.3 B, Connections 3.3 B, Strands 1.3 B), NYT Pips (2025). Copy the mechanic, never the name or look.
4. **Mechanics are free. Names, rule text and look-and-feel are not.**
   - *Tetris v. Xio* (2012) found a look-alike game infringing (H).
   - NYT's DMCA notices claimed Wordle's "5x6 grid" and "green tiles" (H).
   - A 2017 Benelux ruling found that even "just like in Memory" infringed Ravensburger's mark (H).
5. **Public gallery viewers get almost no capabilities** (runtime contract 0.2.109, H) [WT §2]. Games must work offline from embedded data. `db`, `room`, `tts` and `sample` light up in "Make your own" copies.
6. **The best open content:**
   - Lichess puzzles: CC0, 6.2 M (1.76 M high-quality) [BC].
   - ENABLE word list: public domain, 172,823 words, about 230 KB compressed [WT].
   - Wikidata (CC0), Natural Earth (public domain), and published solitaire odds for 73 variants.
7. **Naive generators ship broken puzzles.** One isometric view fixes the count for only 13.0–27.7% of random 3×3 cube stacks, and 18 of 958 five-arm rotation shapes are achiral (H, measured and re-verified) [SV].
8. **The best templates turn the user's own content into a puzzle,** with a live uniqueness or solvability meter. Examples: a drawing-to-nonogram maker, the constraint lab, an alphametic gift, photo pairs, and designers for peg boards, polyominoes and tangrams.
9. **Embed only MIT/BSD/ISC/Apache/CC0 code and data.** GPL solvers run offline only. No NC or unclear-provenance data.
10. **Safety:** WCAG flash limits, colour-blind alternatives, and no diagnostic, IQ or "brain-training" claims (FTC–Lumosity, $2M, M).

---

## 2. Hard rules (MUST / NEVER)

**Naming and IP**
- **R1 NEVER put a trademarked genre or product name in a title, description, `claude:search` meta or thumbnail.** Use an original title plus a generic descriptor, e.g. "Cage Math — a cage-arithmetic logic grid". Tatham's plain names are the model [LM Implications 1].
- **R2 NEVER use these logic/math names:** KenKen/KenDoku, Picross, Binairo/Takuzu/Binero, Hidato/Numbrix, Mastermind, 24 GAME, Krypto, Countdown, Queens, Tango, Zip, Patches, Pips, Digits, Nerdle, Flow Free, Lights Out, Battleship, Sumplete/Rullo/Summer, Conceptis's X-a-Pix, Tic-Tac-Logic and CalcuDoku, CTC puzzle titles, and "Sudoku" in Japan-facing titles. Do not copy Minesweeper's name or Windows look [LM TL;DR, A–E].
- **R3 NEVER use these word/trivia names, and NEVER use a "-le" suffix:**
  - WORDLE and CONNECTIONS (USPTO-registered, H)
  - Spelling Bee, Letter Boxed, Strands, The Mini, Midi, Crossplay
  - JUMBLE, Cryptoquip/Cryptoquote, Scrabble, Bananagrams, Boggle, Waffle
  - Lingo, Jotto, Absurdle, Semantle, Contexto, Worldle, Globle
  - Taboo, Balderdash, Scattergories, Dingbats, Double-Crostic, Rows Garden
  - Only Connect, Pointless, Sporcle, GeoGuessr
  - [WT TL;DR, §4]
- **R4 NEVER use "Memory" for a pairs game anywhere,** including "like Memory" and `claude:search`. Also avoid Simon, Raven's, Where's Wally/Waldo, Shadowmatic, Monument Valley, Pipe Mania/Pipe Dream, Sokoban, Rush Hour, I Love Hue and Blendoku. Treat I Spy and brain-training names as brands [SV H1, Implications 5].
- **R5 NEVER use these board/card names:** Rubik's, Klotski, Connect Four, Othello, Instant Insanity, Shanghai/Taipei/Mahjong Titans/Kyodai, Tut's Tomb, "Microsoft Solitaire"/"Microsoft deal #N", Yahtzee, Hi-Q, Puzzle Rush/Storm, Tsumego Hero, Ten Thousand Tsumego, Soma, Kalah, and "Lichess" in a title [BC Implications 3].
- **R6 MUST write our own rules prose and art** [LM Implications 1; BC Legal 1].
- **R7 NEVER imitate trade dress:** a 5×6 green/yellow grid, honeycomb letter wheels, neon pipes on black, Tango/Queens styling, a red car on a grey 6×6 board, a six-colour 3×3 cube, a four-quadrant colour disc, a striped searcher [WT A2; LM C3; BC Legal 5; SV E3, H2].
- **R8 NEVER copy others' puzzle instances, answer lists or clue text.** That covers LMD, GMPuzzles, Friedman, Conceptis, CTC, NYT answers, Sokoban level packs, newspaper bridge columns, modern chess studies and the Cho Chikun encyclopedia [LM Implications 7; WT §3; BC A4, B1, D1, F6].
- **R9 NEVER call a Claude-invented genre new** before checking puzz.link, LMD, Friedman and Tatham. Sumplete is the precedent [LM Pipeline].

**Verification**
- **R10 NEVER let an LLM verify logic, compute chess, go or bridge results, or supply answer numbers or facts** [LM Implications 2, G2; BC Implications 7].
- **R11 MUST guarantee a unique, no-guess solution for deduction grids.** Use GEN-SOLVE-REDUCE, a solver that stops at the second solution, and technique-tier grading. Nonograms ship only if a line solver completes them [LM B1, Implications 2].
- **R12 MUST store the givens for dailies and races, not only the seed, and pin the generator version.** Seeds are unstable across versions [LM TL;DR].
- **R13 MUST mechanically check every LLM-proposed word or trivia item, then get human sign-off.** Checks: dictionary, substring, grid, Wikidata cross-check, uniqueness. Re-verify runtime `sample` output against embedded data [WT Implications 5].
- **R14 MUST store `asOf` and `source` on every numeric fact,** and prefer stable quantities [WT §3 recipe 4].
- **R15 MUST score letter feedback in two passes:** exact matches first, then misplaced letters by the remaining counts [WT §5].
- **R16 MUST run word generators against an offensive-word deny list,** including filler letters [WT §5].
- **R17 MUST make each spatial family pass its test:**
  - cube counts determined by the views shown
  - achiral shapes rejected from mirror tasks
  - spot-the-difference edits that do not overlap and pass salience floors
  - matrix items with exactly one answer and an unbiased answer set
  - sort puzzles solved by BFS
  - folds simulated exactly, with every distractor proven wrong
  - [SV Implications 2]
- **R18 MUST handle the Lichess move order.** Apply `Moves[0]` first, start the solution at `Moves[1]`, and accept any checkmate on any final move [BC A1].
- **R19 MUST rate pairs players against the exact perfect-memory par,** not 0.8 × cards [SV H1].

**Licences and claims**
- **R20 NEVER embed GPL code in remixable artifacts:** qqwing, glpk.js, chessground, stockfish.js, Solvitaire, RAVEN. Running them offline is fine. Never embed z3-solver (41 MB) [LM Implications 3; BC Implications 2].
- **R21 NEVER use NC or unclear-provenance content:** The Trivia API (NC), Go Game Guru (NC-SA), PGM data, non-free or NC Lichess piece sets, dwyl/english-words, public sudoku dumps, the Fogleman database without permission, and Ten Thousand Tsumego problems [WT Implications 6; BC ledger; SV art table].
- **R22 MUST keep CC BY-SA or ODbL data in separate files with a licence notice.** That covers OpenTDB, Wiktionary, mledoze, OEIS and wordfreq. Keep share-alike art (OpenMoji) out of templates [WT Implications 6; SV Implications 3].
- **R23 MUST show an "About & credits" panel for CC BY material** (GeoNames, OEWN, Twemoji, game-icons, Quick, Draw!). Keep both Lucide notices (ISC + MIT) [WT Implications 6; SV art sources].
- **R24 NEVER copy test items** (Raven's, ETS folding, Wechsler blocks, Ishihara plates) or Kitaoka's images. NEVER claim a diagnosis, IQ or cognitive benefit [SV Implications 4, G1, H8].
- **R25 MUST re-draw and re-word public-domain sources** such as Dudeney, and strip Project Gutenberg branding [BC Implications 8].

**Platform, accessibility and safety**
- **R26 MUST work fully with zero capabilities.** Null-check `db`, `room`, `tts`, `dictation` and `sample`, and label them "works in your own copy" [WT Implications 4; SV Platform 4].
- **R27 NEVER fetch third-party hosts.** All data ships inside the artifact or its own files [WT §2].
- **R28 NEVER embed "several hundred" `data:` URIs,** which blocks review. Use an inline-SVG scene graph instead [SV TL;DR].
- **R29 MUST use fixed, theme-independent colours on a neutral swatch when the answer is a colour** [SV Platform 1].
- **R30 NEVER rely on system emoji where identity matters.** Windows shows flags as two letters, so use flag-icons SVG. ♟ and ♠♣♥♦ have the Emoji property, so draw them in inline SVG [WT TL;DR; BC TL;DR; SV Platform 6].
- **R31 MUST meet WCAG 2.3.1:** at most 3 flashes per second, unless the flashing area is about 21,800 CSS px² or less. Flicker modes are opt-in, with a cycle of at least 400 ms. Provide reduced-motion fallbacks and motion-illusion warnings [SV E2, Implications 4].
- **R32 NEVER let colour alone carry information.** About 1 in 12 men has a colour vision deficiency, so add glyphs or a luminance mode [SV E4, F1; WT §5].
- **R33 MUST filter geography answers to states that have a shape,** and document our stance on disputed states [WT §3 recipe 5, D13].
- **R34 MUST decompress with `'deflate'`/`'gzip'`, not `'deflate-raw'`.** deflate-raw needs Chrome 103 [WT §3 recipe 1].

---

## 3. Key numbers and facts

**3.1 Inventory and demand signals**

| Atlas | Fun driver | Demand signals |
|---|---|---|
| LM: Latin squares, shading, loops, graphs, arithmetic, Gardner classics, probability | Elimination ladders, "break-in" moments | LinkedIn retention; CTC (2017) grew a large variant-sudoku audience; LMD has 38,106 user puzzles; Guess the Correlation drew 2 M guesses by 2016 (H); NYT Digits' planned beta end is only a **weak** signal |
| WT: anagram, grid, crossword, ladder, wordplay, deduction, category, trivia | Recognition "pop", red herrings, narrowing clues | NYT plays; Reactle had ~1,900 forks; Merriam-Webster bought Quordle; Wikitrivia builds its timelines from Wikidata |
| SV: dissection, rotation, folding, projection, observation, colour, pattern, memory, paths, illusions | Gestalt "aha", a drip of discoveries | Shadowmatic won the 2015 Apple Design Award (M); colour-sort is a "saturated ad-driven market" |
| BC: chess, go, abstracts, patience, bridge, dice, mechanical | Forced lines, open-information planning | Lichess: 1,762,294 puzzles with popularity ≥90 and ≥1,000 plays; one human won 43% (189/442) of hidden-card Klondike |

**3.2 Mobile geometry**
- At 360 px, about **7 cells per row** fit (344 ÷ 44). A 9×9 grid gets about 38 px cells [LM].
- An 8×8 chess board gets 43 px squares at 344 px, or 44 px at 352 px. FreeCell gets about 43 px cards. Go crops to ≤11 columns [BC].
- A QWERTY row allows ≤36 px per key [WT].

**3.3 Logic and math [LM]**
- **Libraries:** Tatham has 40 puzzles and ISS about 70 constraint types, both MIT (H).
- **Sudoku:** 6.67×10²¹ grids, but only **49 essentially different 6×6** grids, so mini puzzles get variety from givens and skins (H).
- **Hardness:** most grid genres are NP-complete in general, yet ≤10×10 instances verify in ms to s (M).
- **Par values:** Mastermind ≤5 guesses (average 4.476 when re-run); Bulls and Cows ≤7 (average 5.21) (H).
- **Classic counts:** the 24 game has 1,820 multisets, and peg solitaire 23,475,688 positions up to symmetry (H).
- **Bundle size:** `logic-solver +esm` is about 239 KB.

**3.4 Word and trivia [WT, measured]**
- **ENABLE:** 1.74 MB raw, 454 KB gzip, 230–232 KB with prefix-delta, decoded in about 90 ms. The 5-letter subset is about 12 KB.
- **Difficulty baselines:** a 4×4 grid holds a median 112 words and a 5×5 grid 250 (not re-run in verification). A 7-letter wheel has a median 84 answers, or 20–50 after a familiar-word filter. 3,807 of 3,903 four-letter words form one ladder component. There are 12,301 anagram families.
- **Wordle:** the curated answer list has 2,309 words. The 3.421 optimal average is **not** tied to that list (M).
- **Trivia and maps:** OpenTDB has 5,299 verified questions and allows 50 per call. world-atlas 110m has 177 shapes in 38 KB gzip, and 50m has 241 shapes in 230 KB gzip.
- **Browser support:** `DecompressionStream` works from Chrome 80, Firefox 113 and Safari 16.4 (H).
- **Public domain:** US 1931 works enter the public domain on 1 Jan 2027 (H, arithmetic).

**3.5 Spatial and memory [SV]**
- **Cube counting** is determinable for 72.8% (2×2, heights ≤2), 27.7% (3×3, ≤2) and 13.0% (3×3, ≤3) of stacks. The z-buffer verifier takes about 6 s (H).
- **Rotation shapes:** four arms of ≥2 cubes give only 12 shapes. Five arms give 958, of which 18 are achiral (H).
- **Perception knobs:**
  - Mental rotation runs at about 60° per second.
  - Flicker search needs 17.1 alternations for marginal-interest changes and 7.3 for central ones.
  - Working memory holds about 4 items.
  - Corsi span averages 6.2 (M).
  - Subitizing covers about 4 items, then each extra item costs 250–350 ms (all H unless marked).
- **Pairs par** (exact DP): 16 cards 12.4, 20 cards 15.6, 24 cards 18.9, 30 cards 23.7, 36 cards 28.5, 52 cards 41.4 (H).
- **Packing:** pentominoes tile 6×10 in 2,339 ways, and the 8×8 board with a hole in 65. Tangram has 13 convex shapes, and a cube has 11 nets (H).
- **3D:** the last UMD build of three.js on cdnjs is 0.160.1 (H).

**3.6 Board and card [BC]**
- **Lichess quality subset:** mate-in-1 107,661, mate-in-2 212,896, mate-in-3 78,831. Median rating 1411. 1,839 rows already have a DailyDate. A median 81 B per row means 10k puzzles fit in under 1 MB (H).
- **More than one mate on the final move:** 3.6% of mate-in-1, 6.5% of mate-in-2, 11% of mate-in-3 (H).
- **Live verification:** a chess.js mate-in-2 check takes a median of about 300 ms (max 2.7 s) on a server CPU. Mate-in-3 is not feasible live (H).
- **Winnability (Solvitaire, H):**
  - FreeCell with 4/2/1/0 cells: 99.998881% / 79.544% / 19.348% / 0.2137%
  - thoughtful Klondike: 81.945% (hidden cards shown but locked)
  - Golf 45.109%, Black Hole 86.944%, Spiderette 99.620%, open Accordion 99.99948%, Gaps 24.902%
- **FreeCell deals:** every MS deal from 1 to 32,000 except #11982 is solvable (H).
- **Mechanical constants (H):**
  - Peg solitaire takes 18 moves, or 31 jumps.
  - The 15-puzzle needs at most 80 moves.
  - Huarong Pass takes 81 moves, or 116 if each one-cell step counts.
  - The hardest Rush-Hour-style puzzle needs 51 moves.
  - The Soma cube has 240 solutions.
- **Tablebases:** Syzygy 3-piece files total 25.8 KB and 4-piece files 4.3 MB.

---

## 4. Decisions already made, and recommended defaults

**4.1 Ranked top-15s** (fun × fit × remix × low IP; only WT gives numeric scores)
- **LM:** Cage Math (A4); Two-Tone binary grid (B2); Star placement (B3); Number Trail (A10); nonogram maker (B1); Constraint Lab (A3); target arithmetic (E1); alphametic gift (E4); logic-grid story maker (F1); balance mobiles (E7); Light Up (B5); Bridges (C4); Truth & Lies (F2); code-breaker duel (E3); one-stroke drawing (D2).
- **WT:** Word Ladder; Mini Crossword; Emoji Rebus; Progressive Clue; Higher-Lower; Timeline; Quote Cipher; Four-Group Sort; Hidden Word; Letter Wheel; Map Pin; Outline + Bearing; Quote Acrostic; Positional Letter Deduction (IP-safety 2/5); Grid Hunt.
- **SV:** spot-the-difference (E1); fold & punch with a snowflake designer (C1); Gradient hue ordering (F1); Pairs with par (H1); cube nets (B4); polyomino packing (A3); mental rotation (B1); shape-masked mazes (I5); matrix reasoning (G1); hidden objects (E3); tangram studio (A1); three-shadow initials (D5); Kim's tray (H6); odd one out (E4); illusion lab (J1).
- **BC:** Mate-in-N Daily (A1); Free Cells (C1); Open Klondike (C3); Peg Board Designer (F1); Seven-Piece Silhouettes (F7); Traffic Jam (F5); Motif Trainer (A2); Three Peaks/Golf (C5/C6); Corner Life-and-Death (B1); Crate Shift (F6); Photo Slider (F3); Tile-Match Solitaire (C14); Double-Dummy Duel (D1); Matchstick Fix (F12); Hanoi Lab (F2).
- **Shared-engine pairs** [inference]: tangram (SV A1/BC F7), polyominoes (SV A3/BC F8), peg solitaire (LM F5/BC F1), Hanoi (LM F4/BC F2), matchsticks (LM E5/BC F12), sliding tiles (SV A6/BC F3), code-breaking (LM E3/WT F2), one-stroke (LM D2/SV I1), dominoes (LM C7/BC E5), tile-match (SV E9/BC C14).

**4.2 Pipeline (all four atlases agree)**
- A deterministic JS generator and solver, run in the page or pre-baked into JSON banks in the artifact's own files.
- The LLM proposes, then code verifies.
- Generation shorthands: GEN-SOLVE-REDUCE (LM); SEED, SG-EDIT, RASTER-CHECK, CANON, SIM-VERIFY and DLX (SV); BANK, REVERSE and RANDOM+SOLVE (BC).
- Heavy search runs in Web Workers.
- Generated puzzles compete with Nikoli's hand-made positioning through technique grading, rejecting dull instances and curating featured puzzles [LM Implications 2].

**4.3 Engines**
- **WT:** a word-set engine (dictionary blob, masks, trie), a crossword engine (CSP fill), a deck engine (JSON cards, seeded order) and a geo engine (world-atlas + d3-geo).
- **SV:** a visual engine with a seeded PRNG, a theme-aware scene-graph→SVG renderer, Poisson-disk placement, RASTER-CHECK, CANON, a voxel SVG renderer, OKLab/CIEDE2000 tested against Sharma's data, and polygon clipping.
- **BC:** a card engine driven by a JSON rule spec. Solvitaire's spec covers 35 games.
- **LM:** an engine plus a puzzle JSON, with a **uniqueness meter** for remixers.

**4.4 Content and remix defaults**
- One commented JSON content block, with licences inside, that a remixer's Claude can swap in one turn [WT §5].
- A curated answer list plus the ENABLE accept list. Choose US or UK spelling per game.
- Photos come in through a file input and stay local as `blob:` URLs [SV Platform 3].
- `downloads` produces printables (nets, mazes, snowflakes).
- Credit genre inventors in an "About this genre" line [LM Implications 1].
- Give `sample` only verified lines and tags to explain [BC Implications 7].

**4.5 Mobile defaults:** ≤7–8 columns at 44 px; select-then-keypad plus pencil marks for 9×9; cell-drag over edge-tap; tap-to-move cards; landscape for Spider and Gaps; pad hit areas, not art, and zoom via `viewBox` [LM Implications 4; BC Implications 5; SV Platform 2].

**4.6 Daily and social defaults:** a date seed in `#YYYY-MM-DD` with the givens stored (R12); `db` streaks and `room` races in copies; answers shipped to the client are readable, so obfuscate them lightly [WT §2].

**4.7 Deprioritised**
- 2048-style merge games: most-cloned, not deduction.
- Twisty cubes and forced-perspective paths: IP High.
- Burrs and Soma: Fit 2.
- 15×15 crosswords on phones.
- "Rarest answer" quizzes: they need `db` writes.

---

## 5. Reusable assets inventory

**5.1 Code**

| Asset | Location | Status |
|---|---|---|
| `decodeWordList(base64)` + prefix-delta encoder | WT §3 recipe 1 | Node 22: round-trips all ENABLE words. Not yet run in the iframe |
| `score(guess, answer)`, two-pass feedback | WT §5 | 7 duplicate-letter cases pass |
| Letter-wheel test `(mask(w) & ~set) === 0` | WT A2 | Checked; no named function |
| `dealCols(n)`, MS FreeCell deals (BigInt LCG) | BC §C1 | Matches compiled Freecell Solver for deals 1–32,000; valid for n < 2³² |
| `spatial-visual-memory.verify.js`: `iso N H`, `mrot`, `memory` (DP `E(n,k)`), `pento` (DLX) | `research/atlas/` | Durable. CANON, z-buffer and DLX patterns are reusable [inference] |
| SV `iso.js`/`mrot2.js`; BC chess.js benchmark, Huarong BFS, Soma cover and FreeCell comparison; LM Mastermind checks | Session scratchpads, **not in the repo** | Results only; rewrite if needed |

**5.2 Libraries safe to embed**
- **Solvers and generators:**
  - `logic-solver` 2.0.1 (MIT), loadable only via jsDelivr `+esm`; Node-tested only.
  - pzprjs puzz.link fork (MIT): vendor it from GitHub, because npm `pzpr` is the old upstream.
  - ISS and Tatham (MIT); seedrandom and graphology (MIT); javascript-lp-solver (Unlicense).
- **Games:**
  - chess.js 1.4.0 (BSD-2); cm-chessboard and chessboard.js (MIT).
  - besogo and @sabaki (MIT); KataGo (MIT, offline).
  - Freecell Solver (MIT/Expat, Emscripten); DDS 3.x (Apache-2.0, WASM).
- **Visual:**
  - polygon-clipping, roughjs, simplex-noise, culori, matter-js, gifenc, WFC (MIT); d3-delaunay, earcut (ISC); clipper2-js (Boost).
  - three.js ≤0.160.1 UMD; d3-geo; flag-icons (MIT).

**5.3 Data and art**
- **Word data:**
  - ENABLE (public domain); CMUdict (BSD); OEWN (CC BY).
  - Wiktionary (CC BY-SA); GloVe (PDDL, 20k × 50d about 1 MB).
  - wordfreq/Ngram for build-time filtering only.
  - **12dicts/SCOWL are not yet downloaded.**
- **Facts and geography:**
  - Wikidata (CC0; date and quantity property IDs verified in WT D10).
  - Natural Earth/world-atlas (public domain/ISC); GeoNames (CC BY).
  - mledoze world-countries (ODbL, flags excluded); OpenTDB (CC BY-SA).
- **Board and card:**
  - Lichess puzzles and `puzzleTheme.xml` (CC0).
  - Syzygy 3–4-piece tablebases (no licence found, L; no JS prober).
  - Classical tsumego positions only.
  - Fomin cards (CC0, 2.56 MB, too heavy); FluffyStuff mahjong tiles (CC0, no bonus tiles).
  - Chess pieces: rhosgfx (CC0), Monge sets (MIT), Cburnett (BSD option).
- **Art:**
  - Kenney (CC0); Fluent Emoji (MIT); Lucide (ISC + MIT).
  - Twemoji, game-icons and Quick, Draw! (CC BY; curate the doodles).
  - Dudeney (public domain in the US).

---

## 6. Conflicts

| # | Topic | Side A | Side B | Status |
|---|---|---|---|---|
| C1 | Loading libraries | LM: import `logic-solver` "as an ES module from `…/logic-solver@2.0.1/+esm`" | SV quotes the platform guide: "a UMD build pinned to an exact version at least two weeks old"; ES modules are open | Unresolved here. `platform/probe-runtime.md` decides to "ship any library as one of the artifact's own files" [inference: check] |
| C2 | Capabilities | LM top pick 7 counts on "db leaderboards, room races and dictation"; BC top pick 1 says "db and room make it social" | WT: Viewers "never write" `db`, `room` is "never Viewers"; SV: "Gallery viewers get no capabilities" | Treat the LM/BC Boost lines as copy-only features [inference] |
| C3 | Seeds | SV: "same seed gives the same puzzle… no server"; BC: `#hash` seeds give reproducible deals | LM: seeds "not guaranteed" across versions, so store the givens | Follow R12. FreeCell's fixed LCG is stable [inference] |
| C4 | Code-breaking IP risk | LM E3: "Medium (crowded genre, trade dress)" | WT F2: "low (the folk game predates Mastermind)" | Labelling differs; both say to use an original look |
| C5 | Alphametic word list | LM open question 4: no permissive list verified | WT: ENABLE verified as public domain | Resolved by WT |
| C6 | 44 px rule | LM: 38 px cells need a keypad; whether that is penalised is open | BC rates 43 px chess Fit 5 | Open |
| C7 | Emoji | WT rebus uses platform emoji | SV/BC: glyphs differ by OS; avoid them for chess, suits and flags | Allow only where meaning, not pixels, matters [inference] |
| C8 | Loyd tangrams | BC F7 lists "Loyd (1903) silhouettes" as a source | SV: the book is a "known hoax as history"; dated 1903 and 1908 | Use the shapes, not the story |
| C9 | Light Up's name | LM B5: "art museum" | LM verification: "art gallery" | Trivial |

**Corrected in verification** (do not let the old claims back in):
- **Counts:** LMD has 164 tags; ISS about 70 constraints; Friedman about 135 families.
- **Owners and packages:** KenKen's owner is KenKen Puzzle, LLC (Nextoy was co-owner in 2008). npm `pzpr` is not the fork, and `logic-solver` is CommonJS.
- **Scope:** LinkedIn's 80% covers all its games. Digits' end is no risk evidence. 17.1 flicker alternations covers marginal changes only. Klondike's 81.945% holds for the shown-but-locked variant only.
- **Facts:** 2048 is "indirectly inspired by Threes". Euler trails need connectivity. REST Countries is keyed, with a free tier. The opposed "Worldle" is a Street View game.
- **Data:** GeoNames has 34,272 rows, and world-atlas 110m lacks about 28 states.
- **Numbers:** Wordle's 3.421 is not tied to the 2,309-word list. The WCAG limit is 25% of the 341×256 field. iso runs in about 6 s. Pairs takes 41.4 moves for 52 cards, not 41.6. The Lichess median rating is 1411, and any final mate counts.
- **Licences:** Lucide also carries an MIT notice. Staunton 3D piece renders are non-free.
- **Rulings:** the EU MEMORY cancellation is only M. The 2014 Rubik's shape-mark ruling was overturned in 2016 (L).

---

## 7. Open questions and gaps that matter

1. **Trademark registers.** Only WORDLE, CONNECTIONS, 24 GAME (USPTO TSDR) and MEMORY (DPMA, plus a Dutch court) were checked in a register. Picross, KenKen and Nikoli's "Sudoku" rest on the owners' own pages.
   - Unchecked: the KenKen owner, Hidato, Binairo/Takuzu, LinkedIn's and NYT's other game names, JUMBLE, BOGGLE, TABOO, Simon, Waldo, Sokoban outside Japan, Rush Hour, I Spy, FreeCell, TriPeaks, Soma, Pentomino, Klotski, Kalah, Rubik's 2D/3D marks, and Nikoli names outside Japan.
   - Sources: LM OQ1–3; WT OQ2; SV Gaps 4; BC Gaps 2.
2. **No `.verify.js` for LM, WT or BC.** Their measured numbers rest on scripts outside the repo.
3. **Phone performance is unmeasured:** SAT uniqueness, chess.js mate-in-2, FreeCell A*, DDS WASM, RASTER-CHECK, and `logic-solver +esm` inside the iframe [LM OQ5; BC OQ5; SV OQ4].
4. **Platform questions:**
   - Do public viewers get `sample`, `user` or any `db` write?
   - Do ES modules and three.js ≥0.161 load?
   - Are own files served compressed? Bank budgets differ about 2.3×.
   - Is 38–43 px acceptable with a keypad?
   - What do `sample` hints cost in latency and money?
   - How do emoji render in mobile web views?
   - Sources: WT OQ4; SV OQ3, OQ5; BC OQ6; LM OQ6–7.
   - `platform/probe-runtime.md` reports that `localStorage`, own-file `fetch`, blob Workers and OffscreenCanvas worked in the emulator [inference: cross-check].
5. **Content gaps:**
   - an offensive-word deny list and a familiar-word list
   - a public-domain quotation corpus with citations, which blocks Quote Cipher, Quote Acrostic and Quote Attribution
   - open draughts, xiangqi, shogi and composed-chess sets
   - tangram and matchstick sources
   - mahjong bonus tiles and a light card subset
   - non-English data
   - Sources: WT Gaps; BC Gaps 1, 3, 6.
6. **Licence scope:** does embedded CC BY-SA content make the page an adaptation? Are tsumego positions or single puzzle instances copyrightable? Fogleman's database licence; offline OEIS ambiguity checks [WT OQ5; BC OQ2–3; LM OQ8–9].
7. **Quality calibration:**
   - Claude's failure rate on cryptic and mini-crossword clues.
   - Spot-the-difference salience thresholds, which are guesses.
   - Whether players accept open Klondike.
   - Flicker luminance in both themes.
   - Sources: WT OQ7; SV OQ6, OQ9; BC OQ8.
8. **Uneven entries:** 36 of 65 SV entries lack a Boost line, only 4 LM entries name content licences, and the LM/SV/BC rankings are qualitative.

---

## 8. Where to read more

| Need | Read |
|---|---|
| Per-genre rule, levers, remix, IP | LM §A–G; WT §4; SV §A–J; BC §A–F |
| Trademarks and blacklists | LM TL;DR + Implications 1; WT §1; SV H1 + Implications 5; BC Legal ground rules + Implications 3 |
| Generation methods | LM "How to read" + Pipeline; SV Generation shorthand + toolkit; BC Generation shorthand + Implications 2 |
| Word-data embedding and code | WT §3 (D1–D18, recipes 1–5), §5 |
| Lichess bank recipe | BC Implications 1, ledger, A1–A2 |
| Solitaire odds and the FreeCell generator | BC §C, [S42] |
| Perception knobs; measured code | SV B1, E2, E4, H5; `spatial-visual-memory.verify.js` |
| Library and licence verdicts | LM [S68]/[S87]; SV [S60]/[S61]; BC "Licence evidence for claim 5" |
| What verification changed | Each atlas's "Verification log" and "Gaps" |
