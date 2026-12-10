# Atlas: Logic, Number and Math Puzzle Mechanics

_Scope: a catalogue of 65 logic, number-placement, arithmetic, recreational-math, graph, optimization and probability/estimation mechanics for the @puzzle program on Claude artifacts. It covers the Nikoli/puzz.link catalogue, variant-sudoku constraints, Martin Gardner-style classics and newer community and mainstream genres. Each entry has an artifact-fit score, a content pipeline, remix hooks and IP risk · Researched 2026-12-10_

---

## TL;DR

- **The supply of genres is very large and well documented.** puzz.link lists **245 genres in 17 categories** [S1] (H). The Logic Masters Deutschland portal held **38,104 user puzzles** at first reading and 38,106 a few hours later (a live counter). Its type index has **164 distinct tags** (165 links, because "Sudokus" is linked twice), and 66 of them are marked "(Variant)" (corrected in verification) [S15] (H). Erich Friedman's Puzzle Palace links about **135 puzzle-family pages**, many of them arithmetic [S10] (H). Tatham's collection has **40** genres under the **MIT licence** [S6][S88] (H). @puzzle will not run out of mechanics. The limits are verified content generation and mobile ergonomics.
- **Rules are free to use. Names, rule text, art and individual puzzles are not.** The US Copyright Office says the idea for a game, its name or title, and its method of play are not protected by copyright, but rule text and artwork can be [S60] (H). *Tetris Holding v. Xio Interactive* (D.N.J., 30 May 2012, Judge Wolfson) granted summary judgment for Tetris on both copyright and trade dress. The court found that "the overall look and feel of the two games is identical" and that the pieces' style and movement are expression, not rules [S80][S61] (H). Policy: write our own rules text, use our own visual identity, generate our own instances, and never ship a trademarked genre name.
- **Trademarked names to avoid** (verified at the level shown):
  - KenKen/KenDoku. The official KenKen site says "KenKen® is a registered trademark of KenKen Puzzle, LLC" [S79] (H). Wikipedia names Nextoy, LLC as the holder [S21]. In 2008 Nextoy, described as "co-owner of KENKEN™ trademark worldwide and owner of Ken-Doku™ trademark in the USA", asked Conceptis to rename its "KenDoku", and Conceptis renamed it "CalcuDoku" [S76] (H). (Corrected in verification: the holder is not only Nextoy.)
  - Picross. Nintendo's own store page says "Picross is a trademark of Nintendo" [S77][S23] (H).
  - Binairo and Takuzu (EU marks) and Binero (France), per Wikipedia [S22]. Conceptis also writes "Binairo®" [S78] (H).
  - Hidato, a "registered trademark" claim tagged *failed verification* on Wikipedia [S26] (M)
  - Mastermind/Master Mind: Invicta has held the rights since 1971 and licenses Hasbro. A 2025 Goliath–Hasbro deal covers the brand. Clones often rename "to avoid trademark infringement" [S31] (H)
  - "24 GAME": US Reg. No. 3,033,720, LIVE and renewed, owned by Suntex International, Inc. [S34] (H, upgraded in verification from a snippet to the USPTO TSDR record)
  - Product names to treat as brands: Queens, Tango and Zip (LinkedIn) [S63]; Pips and Digits (NYT) [S66][S36]; Nerdle [S37]; Flow Free [S25]; Conceptis's Pic-a-Pix, Fill-a-Pix, Link-a-Pix, Tic-Tac-Logic and CalcuDoku [S12]
  - "Sudoku" **in Japan**. Nikoli's own English page says "'Sudoku' is a Nikoli registered trademark in Japan, so the other companies call it 'Number Place'" [S74][S19] (H).
- **Tatham's naming is the model.** He uses plain English generic names: Keen, Unequal, Towers, Singles, Range, Pearl, Loopy, Light Up, Bridges, Rectangles, Filling, Galaxies, Unruly, Pattern, Mosaic, Flip, Guess, Untangle and Map [S6] (H).
- **Uniqueness plus no guessing is the quality bar, and generators can meet it.**
  - Tatham's Mines places mines by default so the player "never need[s] to guess" [S9] (H).
  - Tatham's Solo grades difficulty by the deduction techniques a puzzle needs. Only its top level, "Unreasonable", needs guessing [S8] (H).
  - NYT's Pips designers promise "always a next logical step… you don't have to make guesses" [S66] (H).
- **Most grid genres are NP-complete in general.** This is proven for nonogram, Kakuro, Numberlink, Light Up, Nurikabe, Masyu, Hashiwokakero, Shikaku, Heyawake, Kurodoko, LITS, Tentai Show and Minesweeper consistency [S23][S24][S25][S28][S29] (H). Verification added primary papers for Masyu/Pearl and Tentai Show/Spiral Galaxies (Friedman) [S81][S82], Minesweeper (Kaye, *Math. Intelligencer* 22(2):9–15, 2000) [S83] and Kurodoko (Kölker, *J. Inf. Process.* 20:694–706, 2012) [S84]. Optimal Flood-It is NP-hard for ≥3 colours [S51]. Numberlink hardness needs the number of pairs to grow with the board. With a fixed number of pairs, linking them is polynomial [S25]. At artifact sizes (at most 10×10) a SAT solver or backtracking solver verifies uniqueness in milliseconds to seconds (M, engineering judgement). Generation should follow this loop: random solution, then derive all clues, then remove clues while the solution stays unique, then grade with a human-technique solver.
- **LLMs should propose themes, not logic.** ZebraLogic (Lin et al., accepted to ICML 2025) found a "curse of complexity": LLM accuracy on logic-grid puzzles falls sharply as the search space grows. The paper says this "persists even with larger models and increased inference-time computation" for the models it tested (Llama, o1, DeepSeek-R1) [S44] (H). Newer models were not tested, but deterministic verification is cheap, so the policy holds anyway. ChatGPT's "invented" Sumplete turned out to be nearly identical to the existing apps Summer and Rullo [S62] (H). Pattern: Claude (via `sample`) writes the theme and flavour text, deterministic code solves and verifies, and novelty is checked against the puzz.link, LMD, Friedman and Tatham lists.
- **Mobile geometry decides fit.** At 360 px wide with 44 px touch targets, about **7 cells per row** fit: 344 px usable ÷ 44 ≈ 7.8. A 9×9 grid gets about 38 px cells. Tiny grids of 5×5 to 8×8 suit mobile best: Latin squares, binary grids, stars, number trails and Light Up. 9×9 sudoku needs a "select cell, then keypad" input mode. Edge-drawing genres such as Slitherlink are the fiddliest.
- **Mass-market proof exists for tiny logic grids.** LinkedIn's games include Queens (star placement), Tango (binary grid), Zip (number trail) and Mini Sudoku [S63] (H). LinkedIn's help page says Mini Sudoku is "handcrafted by the originators of 'Sudoku' and the 3x World Sudoku Champion" [S63] (H). When Tango launched on 7 Oct 2024, LinkedIn said that across **all** LinkedIn Games since their launch five months earlier, 80% of players returned the next day and 76% returned a week later [S64] (H, vendor claim; the figure is not specific to Tango). Creative Boom calls Pips, a domino-region logic puzzle, NYT's "first original logic puzzle" [S66] (H for the attribution). NYT's Digits beta (six numbers to a target) ended with its last puzzle on 8 Aug 2023 [S36] (H). NYT called Digits "a limited time beta test" and gave no reason for ending it. So its end is **not** evidence that daily arithmetic fails (corrected in verification; the earlier "riskier" inference is unsupported). Treat it only as a weak signal.
- **Permissive code exists for verifiers and generators.**
  - pzprjs/puzz.link (MIT) [S3]. npm's `pzpr` 0.11.1 is also MIT, but it is sabo2's upstream package, published on 2019-06-29 and pointing at `sabo2/pzprjs`. It is **not** the current puzz.link fork with 245 genres. Vendor the fork's build from GitHub if needed (corrected in verification) [S68] (H).
  - Interactive Sudoku Solver (MIT), which counts solutions for about 70 variant constraint types. `js/sudoku_constraint.js` had 74 categorised constraint classes on 2026-12-10 (updated in verification) [S13]
  - Meteor `logic-solver`, a SAT solver (MIT) [S68]. Its npm file is CommonJS (`require("underscore")`), so a plain `<script src>` fails. Load it as an ES module via jsDelivr's `https://cdn.jsdelivr.net/npm/logic-solver@2.0.1/+esm`, which imports underscore from the same `/npm/` path the CSP allows. The bundle is about 239 KB, and a node smoke test of it ran correctly in verification [S87] (H).
  - `seedrandom` (MIT) [S68]
  - `javascript-lp-solver` (Unlicense) [S68]
  - Avoid GPL code (`qqwing` GPL-2.0, `glpk.js` GPL-3.0) in remixable artifacts [S68] (H)
- **Data licences:**
  - OEIS is **CC BY-SA 4.0**, with a set attribution form [S58] (H).
  - Wikidata structured data is **CC0** [S59] (H).
  - Big sudoku datasets often have unclear licences. The sudoku-extreme README states none, and the Hugging Face API metadata has no licence field either [S69] (H, re-checked in verification). Generate our own content instead.
- **Seeded generation gives free daily puzzles and races.** Tatham's game IDs and random seeds recreate the same puzzle, which lets people "race to complete the same puzzle" [S7] (H). This maps onto the platform's `#name` hash and `room`. Tatham warns that "random seeds are not guaranteed to produce the same result" in a different program version, because the generator may change. For dailies and shared races, store the *descriptive* puzzle (givens), not just a seed (added in verification) [S7] (H).
- **Top picks for @puzzle**, by fun × fit × remix × low IP: cage-arithmetic Latin squares, binary grids, star placement, number trails, picture nonograms, a variant-sudoku "constraint lab", target-number arithmetic, a personalised alphametic maker and a logic-grid story maker. The full ranked list of 15 is at the end of the Findings.

---

## Findings

### How to read an entry

Each entry follows this format: **Generic name** (names to avoid) · **Rule** · **Fun** · **Fit** 1–5 · **Boost** (platform capability) · **Content** (generation method) · **Sources/licences** · **Levers** (difficulty) · **Remix** (what a "Make your own" user changes) · **IP** risk · **Refs**.

**Fit scale:**
- 5: plays well at 360 px with 44 px targets, is single-file and can be fully procedural.
- 4: needs 9×9 grids, precise edge input or more UI.
- 3: needs large boards, lots of text or curated content.
- 2: content-hungry or awkward on touch.

**Generation shorthand:**
- **GEN-SOLVE-REDUCE**: (1) generate a random valid solution, (2) derive every possible clue, (3) remove clues in random order while a solver still finds exactly one solution, (4) grade with a human-technique solver, (5) keep or reject.
- **Uniqueness check**: run a backtracking or SAT solver that stops at the second solution.

The method for steps 2–3 is standard practice, not a claim from one source. Tatham's Solo grading is the documented example of step 4 [S8].

---

### A. Number placement and Latin-square family

**A1. Grid sudoku: classic, mini and jigsaw** (avoid using "Sudoku" as a product name in Japan-facing titles. Nikoli states it is "a Nikoli registered trademark in Japan" [S74][S19]. "Number Place" is the original Dell name.)
- **Rule:** Fill an N×N grid so every row, column and region holds 1..N once. Regions are boxes, or irregular polyominoes in jigsaw mode.
- **Fun:** Pure elimination. Rich technique ladder.
- **Fit:** 4/5. Use 4×4 or 6×6 on phones. 9×9 means about 38 px cells at 360 px, so use a keypad mode.
- **Boost:**
  - db: daily puzzle and times
  - room: co-op solve
  - downloads: print sheets
  - sample: "explain this step"
- **Content:** Procedural with GEN-SOLVE-REDUCE. Fill by randomized backtracking, or solve as exact cover with Knuth's DLX (sudoku is a textbook exact-cover problem [S71]). Grade with a technique solver as Tatham's Solo does [S8].
- **Numbers:** 6,670,903,752,021,072,936,960 completed grids (Felgenhauer and Jarvis), or 5,472,730,538 essentially different ones (Russell and Jarvis) [S75][S18] (H, primary). For the mini format, there are only 49 essentially different 6×6 grids with 2×3 boxes [S75] (H). So mini puzzles get variety from givens and skins, not from the grids. Tens of thousands of 17-clue puzzles are known, and 17 is the minimum (McGuire et al., *Experimental Mathematics* 23(2), 2014) [S19] (H).
- **Sources/licences:** No need for datasets. Public dumps have unclear terms [S69].
- **Levers:** grid size, clue count, required technique tier, jigsaw regions, symmetry.
- **Remix:** grid size, digits → symbols, emoji or letters, theme skin, jigsaw shapes drawn by the user.
- **IP:** Low for the mechanic. Medium for the name in Japan.
- **Refs:** [S8][S17][S18][S19][S71]

**A2. Cage-sum sudoku** ("Killer" is generic and was used by The Times from 2005 [S20])
- **Rule:** Sudoku rules plus dashed cages whose digits sum to a clue, with no repeats inside a cage.
- **Fun:** Arithmetic combinatorics, e.g. 3-cell 23 = {6,8,9}.
- **Fit:** 4/5. Cage outlines need clear rendering in both themes.
- **Boost:** downloads; sample for "why is 23 only 6-8-9?"
- **Content:** Procedural. Fill a grid, partition it into random cages, check uniqueness, then reduce givens (often to zero). Tatham's Solo has a killer mode [S8].
- **Levers:** cage sizes, number of givens, cage-sum ambiguity.
- **Remix:** cage colour palette, mini 6×6, "sum to the year" themes.
- **IP:** Low.
- **Refs:** [S8][S17][S20]

**A3. Variant-sudoku "constraint lab"** (rule stacking popularised by Cracking the Cryptic. Do not use CTC names or the titles of specific puzzles such as "Miracle".)
- **Rule:** Latin grid plus one or more modular constraints. From the Interactive Sudoku Solver's constraint list [S13]:
  - Thermometer: digits increase from the bulb.
  - German whispers: adjacent digits differ by ≥5.
  - Renban: a consecutive set in any order.
  - Arrow: the circle equals the sum of the arrow.
  - Kropki dots: white = consecutive, black = 1:2.
  - X/V: sums of 10 or 5.
  - Little killer: diagonal sums.
  - Sandwich: sum between 1 and 9.
  - Also: palindrome, region-sum lines, between lines, entropic, zipper, modular, anti-knight/anti-king, X-sums, skyscraper, lunchbox, indexing and others.
- **Fun:** The "break-in" moment where two constraints interact. CTC (founded 2017) built a large audience on this [S16] (H).
- **Fit:** 4/5. 6×6 variants are ideal on mobile.
- **Boost:**
  - db: community constraint puzzles
  - room: watch-along co-op
  - sample: Claude explains the break-in
  - comments: setter feedback
- **Content:** Procedural is hard to make *elegant*. Random constraint sprinkling gives dull puzzles. Practical options:
  - hand-set by @puzzle and verified with a solution counter (ISS is MIT, with about 70 constraint types, and counts solutions [S13])
  - procedural "single-constraint" families (e.g. thermo-only 6×6) with GEN-SOLVE-REDUCE
- **Sources/licences:** ISS code is MIT [S13]. Do not copy community puzzles from LMD or CTC [S15].
- **Levers:** number and kind of constraints, givens count, grid size.
- **Remix:** **highest of any entry.** The user toggles constraints, draws lines and colours, and the solver reports 0, 1 or many solutions.
- **IP:** Low for constraints, which are rules. High if we copy named puzzles.
- **Refs:** [S13][S15][S16][S17]

**A4. Cage-arithmetic Latin square** (avoid KenKen®/KenDoku [S21][S79]. Wikipedia says the names "Calcudoku" and "Mathdoku" "are sometimes used by those who do not have the rights to use the KenKen or KenDoku trademarks" [S21]. Conceptis sells "CalcuDoku" [S12]. **Precedent:** Conceptis launched its version as "KenDoku" and renamed it CalcuDoku on 22 Dec 2008 after a request from Nextoy [S76] (H). So use our own name, e.g. "Cage Math". Tatham calls it "Keen" [S6]. Invented in 2004 by Tetsuya Miyamoto [S79][S21] (H).)
- **Rule:** Latin square 1..N. Each cage hits a target using + − × ÷. Shortz's books restrict − and ÷ to 2-cell cages [S21] (H).
- **Fun:** Arithmetic and logic together. Small grids are still deep.
- **Fit:** 5/5. 4×4 to 6×6 fit perfectly.
- **Boost:** db daily; room races on the same seed; tts reads cage clues; downloads for classroom sheets.
- **Content:** Procedural. Random Latin square, random cage partition, choose operations, uniqueness check, regenerate if not unique. Tatham's Keen is a working MIT reference [S6].
- **Levers:** N, cage sizes, operation mix (+ only for kids), hidden operators (target only).
- **Remix:** operations allowed, grid size, themes, kid mode.
- **IP:** Low with a generic name. The rename precedent shows the name, not the mechanic, is what gets enforced [S76].
- **Refs:** [S6][S12][S21][S76][S79]

**A5. Inequality Latin square** (Futoshiki, by Tamaki Seto, 2001 [S27]. Tatham calls it "Unequal" [S6].)
- **Rule:** Latin square plus "<" and ">" signs between neighbours.
- **Fun:** Chains of inequalities pin down extremes.
- **Fit:** 5/5.
- **Boost:** db daily; downloads.
- **Content:** Procedural. GEN-SOLVE-REDUCE over the set of signs and givens.
- **Levers:** N, sign density, givens.
- **Remix:** symbols (e.g. heavier/lighter animals), size.
- **IP:** Low.
- **Refs:** [S6][S27]

**A6. Skyline Latin square** ("Skyscrapers". Tatham calls it "Towers". First broad exposure was at the 1992 WPC [S14].)
- **Rule:** Each digit is a building height. An outside clue says how many buildings are visible from that side [S2].
- **Fun:** Spatial reading of numbers. Strong "aha" moments.
- **Fit:** 5/5. A 3D skyline render is a natural visual payoff.
- **Boost:** assets for skyline art.
- **Content:** Procedural. Random Latin square, compute all 4N clues, reduce while unique.
- **Levers:** N, clue sparsity, givens.
- **Remix:** city skins, size, outside-clue variants (sums of visible buildings, from the ISS "Skyscraper" family [S13]).
- **IP:** Low.
- **Refs:** [S2][S6][S13][S14]

**A7. Dot-relation Latin square** ("Kropki". Nikoli "Minarism" uses arrows and differences [S2].)
- **Rule:** A white dot means the two digits are consecutive. A black dot means a 1:2 ratio. Usually all dots are given, so a missing dot is also information [S2].
- **Fun:** Negative constraints ("no dot") are a twist.
- **Fit:** 5/5.
- **Boost:** sample explanations.
- **Content:** Procedural. The dots are fully determined by the solution, so only generate solutions and check uniqueness.
- **Levers:** N, givens, partial-dot mode.
- **Remix:** relation symbols (e.g. "friends/rivals").
- **IP:** Low.
- **Refs:** [S2][S13]

**A8. Outside-clue partial Latin squares** ("Easy as ABC", "Doppelblock" by Inaba Naoki [S2])
- **Rule:**
  - ABC: each row and column holds the letters A..k once plus blanks, and a clue gives the first letter seen from that side.
  - Doppelblock: two shaded cells per line, and the clue is the sum between them [S2].
- **Fun:** Mixes placement with "first seen" or "between" logic.
- **Fit:** 5/5.
- **Boost:** db.
- **Content:** Procedural.
- **Levers:** N, letter count, clue sparsity.
- **Remix:** letters → emoji or icons.
- **IP:** Low. Credit the inventor.
- **Refs:** [S2]

**A9. Cross sums** ("Kakuro". The original Dell name is "Cross Sums". GMPuzzles says the puzzle was "created around 1950 by Canadian Jacob E. Funk", and Wikipedia credits Funk, a Dell employee, with the English name [S14][S24] (H, two sources agree). NP-complete (Seta, 2002) [S24].)
- **Rule:** Crossword-shaped grid. Each run's digits (1–9, no repeats) sum to its clue.
- **Fun:** Memorised sum partitions ("16 in two = 7+9").
- **Fit:** 4/5. Use 7×7 to 9×9 with a keypad. Shading is part of the art.
- **Boost:** downloads; sample "list the partitions".
- **Content:** Procedural. Generate a black/white pattern (symmetric, all runs ≥2), fill with backtracking (no repeats in a run), set the sums, check uniqueness, add givens or re-fill if needed.
- **Levers:** run lengths, grid size, sum ambiguity.
- **Remix:** pattern drawn by the user, "kid" sums ≤10.
- **IP:** Low ("Kakuro" is widely used, including by Conceptis [S12]).
- **Refs:** [S12][S14][S24]

**A10. Number trail: Hamiltonian numbering** (avoid Hidato® [S26], Numbrix (Parade), Zip (LinkedIn) [S63]. Tatham's "Signpost" is the arrow variant [S6].)
- **Rule:** Fill the grid with 1..N so consecutive numbers are adjacent. Hidato allows diagonals, Numbrix does not [S26]. LinkedIn's Zip variant: draw one path that visits numbered checkpoints in order and fills every cell [S63].
- **Fun:** Path-finding with a satisfying single stroke. A drag gesture suits touch well.
- **Fit:** 5/5.
- **Boost:**
  - room races
  - db daily
  - assets: the path reveals a picture or route
- **Content:** Procedural. Random Hamiltonian path (randomised DFS with Warnsdorff-style heuristics), keep a subset of numbers, check uniqueness. The decision problem is NP-complete in general [S52], but trivial at 8×8.
- **Levers:** givens density, diagonal on/off, walls and holes.
- **Remix:** grid shape (heart, letter), checkpoints as photos or places ("visit the cafés in order").
- **IP:** Medium if the UI mirrors Zip. Low with our own look and name.
- **Refs:** [S6][S26][S52][S63]

**A11. Region-number fills** (Nikoli Ripple Effect, Makaro, Nanro [S2]. "Suguru/Hakyuu" appear on LMD [S15].)
- **Rule (examples from [S2]):**
  - Ripple Effect: each region holds 1..size, and two equal digits N in a row or column need ≥N cells between them.
  - Makaro: arrows point at the largest neighbour.
  - Nanro: numbers count the numbered cells in their region.
  - Self-describing number genres: Sukoro, View and Bosanowa use numbers that count neighbouring numbers, visible empty cells, or sums of neighbour differences.
- **Fun:** Local counting rules with global consequences.
- **Fit:** 5/5.
- **Boost:** db.
- **Content:** Procedural. Random region partition, fill by backtracking, reduce.
- **Levers:** region sizes, givens.
- **Remix:** region shapes and colours.
- **IP:** Low.
- **Refs:** [S2][S15]

**A12. Polyomino size fill** ("Fillomino", Nikoli, 1994 [S14]. Tatham calls it "Filling" [S6].)
- **Rule:** Divide the grid into regions. Every cell shows its region's size. Same-size regions may not touch.
- **Fun:** Growing and blocking regions, with very elegant deductions.
- **Fit:** 5/5.
- **Boost:** db; room co-op.
- **Content:** Procedural. Random partition into polyominoes with no same-size neighbours, write the sizes, reduce.
- **Levers:** maximum region size, givens.
- **Remix:** colour-by-size art mode.
- **IP:** Low.
- **Refs:** [S6][S14]

**A13. Sum-grid permutation** ("Survo puzzle", Seppo Mustonen, 2006 [S54])
- **Rule:** Place 1..m·n once each so the row and column sums match the margins [S54].
- **Fun:** Arithmetic bookkeeping. Small grids (3×4) are surprisingly hard.
- **Fit:** 5/5.
- **Boost:** sample hints.
- **Content:** Procedural. Random permutation, compute sums, reveal givens until unique.
- **Levers:** size, givens.
- **Remix:** number range, coins or money skin.
- **IP:** Low.
- **Refs:** [S54]

**A14. Magic squares and magic shapes**
- **Rule:** Place numbers so every line sums to the same total.
- **Numbers:** There are 880 order-4 squares (Frénicle, 1693) and 275,305,224 of order 5 [S53] (H). Friedman's "Magic Shape" family varies the geometry [S10].
- **Fun:** Symmetry and parity insight.
- **Fit:** 5/5.
- **Boost:** downloads.
- **Content:** Procedural, by enumeration for small orders, with partial givens and a uniqueness check.
- **Levers:** order, givens, shape (stars, hexagons).
- **Remix:** shape, number set, magic constant.
- **IP:** Low (classical).
- **Refs:** [S10][S53]

**A15. Cross-math grid** (Friedman's "Number Puzzles" [S11])
- **Rule:** Fill the blanks with 1..n once each so every horizontal and vertical equation is true [S11].
- **Fun:** Order of operations meets placement.
- **Fit:** 5/5.
- **Boost:** db daily; tts reads equations.
- **Content:** Procedural. Generate an equation lattice, random fill, remove givens while unique.
- **Levers:** operators, size, whether operator precedence applies.
- **Remix:** operator set (kids: + only), number range.
- **IP:** Low. Friedman's individual puzzles are his works, so only the format is reused.
- **Refs:** [S10][S11]

**A16. Delete-to-target sums** (avoid Sumplete, Rullo and Summer, which are products [S62])
- **Rule:** Grid of numbers with target sums for each row and column. Cross out numbers so the remaining ones hit every target [S62].
- **Fun:** Subset-sum detective work.
- **Fit:** 5/5.
- **Boost:** db daily.
- **Content:** Procedural. Random grid and a random keep-mask, compute targets, check uniqueness (it often fails, so regenerate).
- **Levers:** size, number range, negative numbers.
- **Remix:** coins or prices skin ("make exact change").
- **IP:** Medium. The mechanic is simple, so the UI must differ from the apps.
- **Lesson:** this genre is the case study in "LLM-invented ≠ new" [S62].
- **Refs:** [S62]

**A17. Weighted-index shading** ("Kakurasu". Origin unverified.)
- **Rule:** Shade cells. A shaded cell adds its column index to its row's sum and its row index to its column's sum, and every margin target must be met [S72] (L, snippet).
- **Fun:** Binary decomposition of numbers.
- **Fit:** 5/5.
- **Boost:** sample.
- **Content:** Procedural. Random shading, compute targets, check uniqueness.
- **Levers:** N, weights other than the index.
- **Remix:** weights as prices or points.
- **IP:** Low.
- **Refs:** [S72]

---

### B. Shading (binary-determination) family

**B1. Nonogram / picture logic** (avoid Picross. Nintendo's store says "Picross is a trademark of Nintendo" [S77][S23]. Also avoid Conceptis's "Pic-a-Pix" [S12]. "Nonogram", "Griddlers" and "Hanjie" are names used across publishers [S23].)
- **Rule:** Run-length clues for each row and column reveal a pixel picture.
- **Fun:** The reveal of a picture. Line-by-line deduction.
- **Fit:** 4/5. 10×10 fits mobile. 15×15 or more needs zoom.
- **Boost:**
  - sample: Claude proposes a motif, then code verifies it
  - downloads: printables
  - db: user-made picture library
  - assets
- **Content:** Pictures are hand-drawn, user-drawn, or LLM-proposed as pixel art. Verify with a line solver (overlap / DP over runs) iterated to a fixed point. Accept only if the line solver completes it, which means no guessing. The general problem is NP-complete [S23] (H), so reject pictures that need search.
- **Sources/licences:** Do not scrape picture puzzles. They are authored works.
- **Levers:** size, colour count, line-solvable vs needs-2-line deductions.
- **Remix:** **"turn your own drawing into a nonogram"** with an editor and a uniqueness meter. Top remix value.
- **IP:** Low with a generic name and original pictures.
- **Refs:** [S12][S23]

**B2. Binary grid** (avoid Binairo/Takuzu (EU marks), Binero (FR), Tango (LinkedIn) and Conceptis's Tic-Tac-Logic [S22][S12][S63]. Conceptis credits Adolfo Zanellati ("Tohu wa Vohu") and PeterFrank's Binairo® as parallel inventions [S78] (H). Tatham's version is "Unruly" [S6].)
- **Rule:** Fill with two symbols: no three in a row, equal counts per line, and (often) no identical lines [S22]. LinkedIn's Tango is the same core rule with emoji symbols [S63].
- **Fun:** Very fast, with clear, guaranteed deductions.
- **Fit:** 5/5. 6×6 to 10×10.
- **Boost:** room races; db streaks.
- **Content:** Procedural, by GEN-SOLVE-REDUCE.
- **Levers:** size, givens, optional equal/opposite edge marks between cells.
- **Remix:** **any emoji pair** (sun and moon, cat and dog), sizes, edge-mark mode.
- **IP:** Low with our own name. Medium if styled like Tango.
- **Refs:** [S6][S12][S22][S63]

**B3. One-per-region star placement** ("Star Battle", by Hans Eendebak for the 2003 WPC [S14]. Avoid LinkedIn's "Queens" [S63].)
- **Rule:** k stars per row, column and region. No two stars touch, including diagonally [S2][S14].
- **Fun:** Region-counting "pigeonhole" logic. Proven mass appeal via Queens [S63].
- **Fit:** 5/5. Use 1-star 6×6 to 9×9 on mobile.
- **Boost:**
  - db daily
  - room races
  - assets: regions as illustrated patches
- **Content:** Procedural. Place a valid star layout, grow regions around the stars (each region seeded at one star), check uniqueness with SAT, re-grow if not unique. GMPuzzles calls 4×4 (1-star) and 8×8 (2-star) "trivial" sizes and prefers 8×8 (1-star) and 10×10 (2-star) as the smallest sizes for experts [S14]. Smaller boards are fine for casual players.
- **Levers:** size, stars per region, region irregularity.
- **Remix:** region colours and shapes as pictures (a map of your city's districts), icon (crowns, flowers).
- **IP:** Low with our own name and look.
- **Refs:** [S2][S14][S63]

**B4. Islands and sea** ("Nurikabe", Nikoli, 1991 [S14]. NP-complete [S28].)
- **Rule:** Numbers are island sizes, one number per island. The sea is connected and has no 2×2 pool.
- **Fun:** Global connectivity plus local counting.
- **Fit:** 5/5.
- **Boost:** assets (island art).
- **Content:** Procedural. Random island layout satisfying the sea rules, place one number per island, check uniqueness.
- **Levers:** island sizes, grid size.
- **Remix:** ocean or forest skins.
- **IP:** Low.
- **Refs:** [S14][S28]

**B5. Light placement** ("Akari/Light Up". Tatham calls it "Light Up" [S6]. NP-complete [S28].)
- **Rule:** Place bulbs that light their row and column until a wall. Bulbs may not see each other. Numbers count adjacent bulbs.
- **Fun:** Immediate visual feedback as rooms light up.
- **Fit:** 5/5.
- **Boost:** audio from a click; db.
- **Content:** Procedural, by GEN-SOLVE-REDUCE.
- **Levers:** wall density, numbered walls.
- **Remix:** lamp, torch or spotlight skins; museum theme. The Japanese name is *bijutsukan* [S5], literally "art museum".
- **IP:** Low.
- **Refs:** [S5][S6][S28]

**B6. Duplicate-elimination shading** ("Hitori", Nikoli. Tatham calls it "Singles" [S6].)
- **Rule:** Shade cells so no number repeats in any row or column. Shaded cells may not touch, and the unshaded cells stay connected.
- **Fun:** Contradiction-driven ("if this is shaded, those two must stay").
- **Fit:** 5/5.
- **Boost:** db.
- **Content:** Procedural. Random Latin square, overwrite some cells with duplicates, check uniqueness.
- **Levers:** size, duplicate density.
- **Remix:** letters or emoji.
- **IP:** Low.
- **Refs:** [S6][S28]

**B7. Sightline shading** (Kurodoko/"Range" [S6][S28], Nurimisaki [S2], Heyawake [S28])
- **Rule:** Shade cells so each number equals the count of cells visible from it (Range). Nurimisaki uses dead-end "capes". Heyawake adds room counts and limits on the length of white runs.
- **Fun:** Line-of-sight arithmetic.
- **Fit:** 5/5.
- **Boost:** db.
- **Content:** Procedural.
- **Levers:** clue density, room layouts.
- **Remix:** lighthouse or watchtower skins.
- **IP:** Low.
- **Refs:** [S2][S6][S28]

**B8. Region polyomino placement** (LITS, by Nikoli [S28]; Norinori [S2]; Statue Park, by Palmer Mebane, 2011 [S14])
- **Rule:**
  - LITS: one tetromino per region, no 2×2 blocks, no identical tetrominoes sharing an edge, all connected [S2].
  - Norinori: two shaded cells per region, forming dominoes.
  - Statue Park: place a given bank of shapes with circle clues.
- **Fun:** Shape fitting under logic constraints.
- **Fit:** 4/5.
- **Boost:** assets for shapes.
- **Content:** Procedural, by GEN-SOLVE-REDUCE. Use a SAT solver for uniqueness.
- **Levers:** region count, shape bank.
- **Remix:** shape bank (pentominoes, letters).
- **IP:** Low.
- **Refs:** [S2][S14][S28]

**B9. Neighbourhood run-length shading** ("Tapa", by Serkan Yürekli, 2007 [S14][S2])
- **Rule:** Clue cells list the lengths of shaded runs in their 8-neighbourhood. The shading is connected and has no 2×2 blocks [S2].
- **Fun:** Rich local patterns ("3 1 = one long arm and one single").
- **Fit:** 5/5.
- **Boost:** sample (explain a clue).
- **Content:** Procedural. Random connected wall, derive clues, reduce.
- **Levers:** clue density.
- **Remix:** maze-like skins.
- **IP:** Low. Credit the inventor.
- **Refs:** [S2][S14]

**B10. Water levels** ("Aquarium", by Inaba Naoki [S2])
- **Rule:** Fill tanks with water. Water levels obey physics inside each tank, and row and column counts must match [S2].
- **Fun:** Intuitive physics plus counting.
- **Fit:** 5/5.
- **Boost:** assets; animated water.
- **Content:** Procedural. Random tanks and levels, derive counts, check uniqueness.
- **Levers:** tank complexity, grid size.
- **Remix:** liquid (lava, juice).
- **IP:** Low.
- **Refs:** [S2]

**B11. Two-colour connectivity** ("Yin-Yang" [S2])
- **Rule:** Every cell is black or white. Each colour forms one connected group, and there are no 2×2 single-colour blocks [S2].
- **Fun:** Global topology. Few clues needed.
- **Fit:** 5/5.
- **Boost:** room co-op.
- **Content:** Procedural (random valid partition, reduce givens).
- **Levers:** givens.
- **Remix:** colour pairs.
- **IP:** Low.
- **Refs:** [S2][S13]

**B12. Neighbour-count picture** (Conceptis's "Fill-a-Pix" [S12]. Tatham calls it "Mosaic" [S6].)
- **Rule:** Each clue counts the shaded cells in its 3×3 block, and the shading reveals a picture.
- **Fun:** Minesweeper-like logic with a picture payoff.
- **Fit:** 4/5.
- **Boost:** sample motifs; downloads.
- **Content:** Picture-based, like B1. Verify by propagation.
- **Levers:** clue density.
- **Remix:** user pictures.
- **IP:** Low with a generic name.
- **Refs:** [S6][S12]

**B13. No-guess mine deduction** (avoid the "Minesweeper" branding and Windows visual style. Tatham calls it "Mines" [S6].)
- **Rule:** Open safe cells. Numbers count adjacent mines.
- **Generation:** Tatham generates mine positions "in such a way as to ensure that you never need to guess" by default [S9] (H). Consistency checking is NP-complete (Kaye, 2000) [S29][S83] (H).
- **Fun:** Tension plus pure deduction once guessing is removed.
- **Fit:** 4/5. Long-press to flag on touch.
- **Boost:** db times; room races.
- **Content:** Procedural with a solver-in-the-loop, like Tatham [S9].
- **Levers:** density, size.
- **Remix:** theme (treasure, fossils, bad apples).
- **IP:** Medium. The name and look are iconic.
- **Refs:** [S6][S9][S29][S83]

**B14. Tents and trees** ("Tents" [S2][S6])
- **Rule:** Each tree gets one orthogonally adjacent tent. Tents never touch, even diagonally, and row and column counts must match [S2].
- **Fun:** Pairing logic plus counting.
- **Fit:** 5/5.
- **Boost:** assets.
- **Content:** Procedural.
- **Levers:** density, size.
- **Remix:** pairs (dogs and kennels, cars and chargers).
- **IP:** Low.
- **Refs:** [S2][S6]

**B15. Fleet placement** (solitaire "Battleships". Avoid Hasbro's "Battleship" board-game branding. The puzzle is generic [S2][S12].)
- **Rule:** Place the given fleet. Ships do not touch, even diagonally, and row and column counts must match. Some segments are given [S2].
- **Fun:** Counting with shape inference.
- **Fit:** 5/5.
- **Boost:** room (a 2-player hidden-fleet variant is a different, guessing game).
- **Content:** Procedural.
- **Levers:** fleet, givens.
- **Remix:** fleet themes (food trucks, planets).
- **IP:** Medium for the name. Low as "fleet".
- **Refs:** [S2][S12]

**B16. Polarity dominoes** ("Magnets" [S2][S6])
- **Rule:** Each region is a magnet (+/−) or empty. Like poles may not touch, and the counts of each pole per line must match [S2].
- **Fun:** Parity reasoning.
- **Fit:** 5/5.
- **Boost:** —
- **Content:** Procedural.
- **Levers:** size, number of clues.
- **Remix:** symbols.
- **IP:** Low.
- **Refs:** [S2][S6]

---

### C. Loops, paths and region division

**C1. Edge loop** ("Slitherlink", Nikoli, 1989 [S14]. Tatham calls it "Loopy" [S6]. Other names include "Fences" [S28].)
- **Rule:** Draw one loop on grid edges. Each number counts its edges that are on the loop.
- **Fun:** Inside/outside parity tricks.
- **Fit:** 3/5. Edge taps are fiddly at 360 px. Use drag-between-dots with snapping.
- **Boost:** downloads.
- **Content:** Procedural. Generate a random simply-connected region, take its boundary as the loop, derive all clues, reduce.
- **Levers:** clue density, grid shape (non-square tilings are a natural extension).
- **Remix:** tilings, loop as an outline picture.
- **IP:** Low (the name is widely used commercially, e.g. Conceptis [S12]).
- **Refs:** [S6][S12][S14][S28]

**C2. Cell-centre loop family** (Masyu ("Pearl" [S6]); Geradeweg, Balance Loop (Prasanna Seshadri, 2015 [S14]); Moon or Sun, Country Road, Yajilin [S2][S28])
- **Rule:** Draw one loop through cell centres.
  - Masyu: white pearls go straight and turn next to the pearl; black pearls turn and go straight next to the pearl.
  - Other members add segment-length rules, region-visiting rules, or arrow clues with shading [S2].
- **Fun:** Path intuition with crisp local rules.
- **Fit:** 4/5. Cell drag works well on touch.
- **Boost:** db.
- **Content:** Procedural. Random Hamiltonian-ish loop (e.g. grow a random spanning region and take its boundary), place clues where they constrain, reduce.
- **Levers:** clue density, genre rule.
- **Remix:** pearl icons, river or train skins.
- **IP:** Low.
- **Refs:** [S2][S6][S14][S28]

**C3. Pair paths** ("Numberlink"/Arukone. The form dates to Sam Loyd, 1897, and Dudeney, 1917. Avoid Flow Free's name and look [S25].)
- **Rule:** Connect matching pairs with non-crossing paths. Often every cell must be filled [S25].
- **Fun:** Untangling. Satisfying fills.
- **Fit:** 5/5. Drag on touch.
- **Boost:** room co-op; db.
- **Content:** Procedural. Random partition of the grid into paths, keep the endpoints, check uniqueness. NP-complete in general [S25].
- **Levers:** number of pairs, size, "no U-turn" rule.
- **Remix:** emoji pairs ("connect each pet to its owner").
- **IP:** Medium if neon-pipes-on-black. Low otherwise.
- **Refs:** [S25]

**C4. Bridges** ("Hashiwokakero". Tatham calls it "Bridges" [S6]. NP-complete [S28].)
- **Rule:** Connect islands with horizontal or vertical bridges (at most two between a pair) so each island's number counts its bridges and all islands are connected.
- **Fun:** Graph degree logic.
- **Fit:** 5/5. Tap or drag between islands.
- **Boost:** db; assets.
- **Content:** Procedural. Random connected planar bridge graph, derive degrees, check uniqueness.
- **Levers:** island count, double bridges.
- **Remix:** islands as cities or friends ("network your team").
- **IP:** Low.
- **Refs:** [S6][S28]

**C5. Rectangle division** ("Shikaku", Yoshinao Anpuku, 1989 [S28]. Tatham calls it "Rectangles" [S6].)
- **Rule:** Divide the grid into rectangles, each containing exactly one number equal to its area.
- **Fun:** Factorisation in space.
- **Fit:** 5/5. Drag rectangles.
- **Boost:** db.
- **Content:** Procedural. Random rectangle tiling, one number per rectangle, check uniqueness.
- **Levers:** size, numbers with many factor pairs.
- **Remix:** area as a quantity (rooms, garden beds). LinkedIn's "Patches" is a nearby spatial shape-completion puzzle [S63], so avoid its look.
- **IP:** Low.
- **Refs:** [S6][S28][S63]

**C6. Symmetric regions** ("Tentai Show" / Galaxies. NP-complete [S28].)
- **Rule:** Divide the grid into regions that are each 180°-symmetric about their dot.
- **Fun:** Symmetry. Often reveals a picture.
- **Fit:** 4/5.
- **Boost:** assets.
- **Content:** Procedural (Tatham's Galaxies [S6]). Grow symmetric regions, then check uniqueness.
- **Levers:** size, dot count.
- **Remix:** picture galaxies.
- **IP:** Low.
- **Refs:** [S6][S28]

**C7. Domino-region logic** (Tatham "Dominosa" [S6]. NYT "Pips" [S66] is a recent domino-region genre, so avoid its name, symbols and look.)
- **Rule:**
  - Dominosa: tile the grid with a full domino set.
  - Pips-style: place dominoes so each coloured region meets a condition such as sum, all-equal or all-different [S66].
- **Fun:** Tactile pieces with arithmetic conditions.
- **Fit:** 5/5.
- **Boost:** room; db.
- **Content:** Procedural. Random domino tiling, choose region conditions, check uniqueness.
- **Levers:** region condition types, set size.
- **Remix:** dice or tile skins.
- **IP:** Low for Dominosa. **Medium** for a close Pips analogue.
- **Refs:** [S6][S66]

---

### D. Graph and network puzzles

**D1. Map colouring** (Tatham calls it "Map" [S6]. Friedman's "Coloring Puzzles" have unique 4-colourings [S11].)
- **Rule:** Colour the regions so neighbours differ.
- **Facts:**
  - Four colours always suffice for planar maps (Appel and Haken, 1976) [S49].
  - Deciding whether k ≥ 3 colours suffice is NP-complete [S49] (H).
- **Fun:** Kid-friendly with real depth. A "3-colour only" mode makes it hard.
- **Fit:** 5/5.
- **Boost:** assets (map art); downloads (colouring sheets).
- **Content:** Procedural. Voronoi or random-merge regions, pre-colour some regions so the colouring is unique, verify by brute force.
- **Levers:** palette size, region count, givens.
- **Remix:** **user's own map** (neighbourhood, Europe), palette.
- **IP:** Low.
- **Refs:** [S6][S11][S49]

**D2. One-stroke drawing** (Eulerian trail)
- **Rule:** Trace every edge once without lifting.
- **Fact:** For a connected figure (ignoring isolated points), this is possible exactly when 0 or 2 vertices have odd degree (Euler, Königsberg) [S48] (H). The connectivity condition was added in verification, and generators must check it too.
- **Fun:** The "aha" when you learn to start at an odd vertex.
- **Fit:** 5/5. Drag.
- **Boost:** sample explanation; downloads.
- **Content:** Procedural. Random connected graph, fix the parity, verify with Hierholzer's algorithm.
- **Levers:** edge count, directed edges, required start point.
- **Remix:** user-drawn figures (houses, stars), letters.
- **IP:** Low.
- **Refs:** [S48]

**D3. Untangle** (planarity. The original "Planarity" game is by John Tantalo, 2005. Tatham calls it "Untangle" [S6][S50].)
- **Rule:** Drag vertices until no edges cross.
- **Fun:** Tactile, visual and relaxing.
- **Fit:** 5/5.
- **Boost:** room co-op dragging.
- **Content:** Procedural. Tantalo's method: a random line arrangement gives a planar graph, then scramble the vertices onto a circle [S50] (H).
- **Levers:** vertex count.
- **Remix:** node icons, a "tangled headphones" theme.
- **IP:** Low with a generic name.
- **Refs:** [S6][S50]

**D4. Toggle grid / XOR** (avoid Tiger Electronics' "Lights Out" name. Tatham calls it "Flip" [S6].)
- **Rule:** Pressing a cell toggles it and its neighbours. The goal is all off.
- **Facts:** Solvability is linear algebra over GF(2). Not every 5×5 start is solvable. "Light chasing" always solves a solvable board [S30] (H).
- **Fun:** Hidden structure discovered by play.
- **Fit:** 5/5.
- **Boost:** sample ("teach me the chasing trick").
- **Content:** Procedural. Apply random presses so the board is always solvable. Compute the minimum press count by Gaussian elimination for par.
- **Levers:** size, neighbourhood shape, graphs instead of grids. Wikipedia notes the game generalises to any undirected graph, where the all-lit start is always solvable [S30] (M).
- **Remix:** shapes and neighbourhoods, colour cycles (mod 3).
- **IP:** Medium for the name and look. Low as generic.
- **Refs:** [S6][S30]

**D5. Network rotation** (Tatham "Net" [S6])
- **Rule:** Rotate tiles until all are connected into a tree with no loose ends.
- **Fun:** Click-to-rotate flow. A spanning tree emerges.
- **Fit:** 5/5.
- **Boost:** assets (pipes); audio.
- **Content:** Procedural. Random spanning tree on the grid, then scramble rotations. Uniqueness is optional.
- **Levers:** size, wrapping edges, barriers.
- **Remix:** pipes, circuits, rivers.
- **IP:** Low (avoid famous pipe-game looks).
- **Refs:** [S6]

**D6. Flood par** (Tatham "Flood" [S6])
- **Rule:** Repeatedly recolour the region connected to the corner so the board becomes one colour in ≤ par moves.
- **Fact:** Finding the optimum is NP-hard for ≥3 colours [S51] (H).
- **Fun:** Greedy vs planning tension.
- **Fit:** 5/5.
- **Boost:** db (par leaderboards).
- **Content:** Procedural. Set par with a beam search, not an exact optimum.
- **Levers:** colours, size, par slack.
- **Remix:** palettes.
- **IP:** Low.
- **Refs:** [S6][S51]

**D7. Route optimisation** (TSP-lite and spanning connection)
- **Rule:** Draw the shortest tour through the points, or the cheapest network connecting them.
- **Facts:** TSP is NP-hard [S52], but the exact optimum is cheap for ≤12 points. Minimum spanning tree has fast exact algorithms (Kruskal/Prim; standard).
- **Fun:** "Beat the computer" percentages.
- **Fit:** 4/5.
- **Boost:** db (best-score board); sample (critique my route).
- **Content:** Procedural. Random points, exact optimum by DP (Held–Karp) for small n.
- **Levers:** n, obstacles, one-way edges.
- **Remix:** user's own places on a map image (from the artifact's assets).
- **IP:** Low.
- **Refs:** [S52]

---

### E. Arithmetic and equation puzzles

**E1. Make-the-target arithmetic** (avoid "Countdown" (TV), "24 GAME" (a live US registration owned by Suntex [S34]), "Digits" (NYT) [S36], "Krypto" (Parker Brothers) [S38].)
- **Rule:** Combine the given numbers with + − × ÷ to reach a target.
- **Variants:**
  - Countdown: six tiles from 24 face-down tiles: 20 "small" (two each of 1–10) and 4 "large" (25, 50, 75, 100). The contestant chooses how many large tiles (0–4). The target is random from 100 to 999, there are 30 s, and getting close scores [S35] (H). The large-tile choice is a natural difficulty lever (added in verification).
  - 24: four numbers to make 24. With face cards counted as 1–13 there are C(16,4) = 1,820 four-card multisets [S33] (H, recomputed in verification).
- **Fun:** Mental arithmetic and multiple paths.
- **Fit:** 5/5.
- **Boost:**
  - db daily
  - room live races
  - dictation (say your expression)
  - tts
- **Content:** Procedural. Exhaustive expression search (feasible for six numbers) to guarantee solvability and count solutions for difficulty.
- **Levers:** number count, allowed operations, fractions allowed, exact vs closest.
- **Remix:** number sets, target, timer, operations, kid mode.
- **IP:** Low with a generic name and no show trade dress.
- **Caveat:** NYT's Digits ended after a beta that NYT called "limited time" from the start, and no reason was given [S36]. It is therefore weak evidence about the format (corrected in verification). Pairing with progression or social play is still a sensible design choice, not a proven requirement.
- **Refs:** [S33][S34][S35][S36][S38]

**E2. Fixed-digit expressions** ("Four fours", first printed 1881 [S38])
- **Rule:** Express every integer 0..N using exactly four 4s (or this year's digits).
- **Fun:** A collection checklist. Creative operators.
- **Fit:** 5/5.
- **Boost:** db (shared community board of found numbers); room.
- **Content:** Procedural. Enumerate expressions to know which targets are reachable.
- **Levers:** allowed operators (!, √, concatenation).
- **Remix:** **"Make 0–100 with 2-0-2-7"** for a new-year card, a birthday-digits card.
- **IP:** Low.
- **Refs:** [S38]

**E3. Code-breaking deduction** (Bulls and Cows: public, predates Mastermind [S32]. Avoid Mastermind [S31], Nerdle [S37] and Wordle-style trade dress.)
- **Rule:** Guess a hidden code. Feedback gives exact and misplaced matches.
- **Facts:**
  - 4 pegs × 6 colours = 1,296 codes. Knuth (1976) solves any code in ≤5 guesses [S31] (H). A node re-implementation of the minimax rule (first guess 1122) in verification solved all 1,296 codes in at most 5 guesses, averaging 4.476.
  - 4-digit Bulls and Cows (5,040 codes): any code solvable within 7 turns, optimal average 26274/5040 ≈ 5.21 [S32] (H). A greedy expected-size heuristic in verification also reached a maximum of 7, with an average of 5.268, above the claimed optimum as it should be. This is consistent but does not prove optimality.
  - These maxima make good "par" values for the game.
  - Equation version (Nerdle): an 8-character calculation in 6 tries [S37].
- **Fun:** Information-theory detective work.
- **Fit:** 5/5.
- **Boost:**
  - room: 2-player, each sets a code
  - db daily
  - sample: Claude explains which guesses were informative
- **Content:** Procedural. Codes are random. For the equation variant, enumerate valid equations.
- **Levers:** code length, alphabet, repeats, feedback detail.
- **Remix:** alphabet (emoji, notes, colours), length.
- **IP:** Medium (crowded genre, trade dress). Low with an original look.
- **Refs:** [S31][S32][S37]

**E4. Alphametics and crypto-arithmetic** (verbal arithmetic, e.g. Dudeney's SEND+MORE=MONEY, 1924 [S39]. Nikoli publishes it as *fukumensan* [S5]. Friedman's Crypto-Product and Binary Product use parity markings [S11].)
- **Rule:** Letters stand for distinct digits. Make the sum true.
- **Fun:** Carry logic. Personal words make it meaningful.
- **Fit:** 5/5.
- **Boost:** sample (suggest word triples on a theme, then the solver keeps only unique ones); downloads (cards).
- **Content:** LLM-proposes + verifier. A backtracking solver checks there is exactly one solution and no leading zeros.
- **Sources/licences:** A word list licence is needed for automated search. This is an open question.
- **Levers:** word length, operation (×), extra hints.
- **Remix:** **"YOUR + NAMES = LOVE"** wedding or birthday puzzles.
- **IP:** Low.
- **Refs:** [S5][S11][S39]

**E5. Matchstick equations** [S73]
- **Rule:** Move k matchsticks so a seven-segment equation becomes true.
- **Fun:** Lateral visual insight.
- **Fit:** 5/5. Drag sticks.
- **Boost:** sample hints.
- **Content:** Procedural. Enumerate seven-segment digit transforms that move one stick, search equations at distance k from a true one, keep those with unique solutions.
- **Levers:** k, operators, Roman numerals.
- **Remix:** digits on clocks or calculators.
- **IP:** Low.
- **Refs:** [S73]

**E6. Operation paths** (Friedman's "Weird Calculator" [S11])
- **Rule:** With buttons like ×3, +7, −11, ÷2, turn A into B in exactly k presses [S11].
- **Fun:** Search and backtracking in your head.
- **Fit:** 5/5.
- **Boost:** db daily.
- **Content:** Procedural. BFS over states to find unique shortest solutions.
- **Levers:** button set, k, integer-only rule.
- **Remix:** buttons as spells or recipes.
- **IP:** Low (format only).
- **Refs:** [S11]

**E7. Balance mobiles / pre-algebra weights** (EDC's SolveMe Mobiles [S41]; Friedman's Weight, Fulcrum and Multi-Balance puzzles [S11])
- **Rule:** Mobiles or scales balance. Deduce the shapes' weights. Friedman's torque variant has weights 1..n balancing about fulcrums [S11].
- **Fun:** Algebra without symbols.
- **Fit:** 5/5.
- **Boost:**
  - tts (kids)
  - downloads (worksheets)
  - db (class leaderboard)
  - sample (explain a step)
- **Content:** Procedural. Random integer weights, build a balanced tree, reveal a subset, check the solution is unique by enumeration or a linear solve.
- **Levers:** depth, unknowns, torque on/off.
- **Remix:** **teachers**: objects, number ranges, negative weights.
- **IP:** Low (avoid copying SolveMe's art).
- **Refs:** [S11][S41]

**E8. Odd-coin weighing** (classic 12 coins in 3 weighings [S40])
- **Rule:** Find the odd coin (and whether it is heavy or light) in k uses of a balance.
- **Fact:** n weighings handle up to (3ⁿ−3)/2 coins in the general case [S40] (H).
- **Fun:** Designing an information-optimal strategy.
- **Fit:** 4/5. Needs an interactive scale with drag-to-pan.
- **Boost:** sample (critique my strategy); room (adversary mode).
- **Content:** Procedural. An adversarial "devil" answers to maximise remaining cases. Verify the player's decision tree.
- **Levers:** coins, weighings, known-heavy variant.
- **Remix:** object skins.
- **IP:** Low.
- **Refs:** [S40]

**E9. Sequence completion**
- **Rule:** Find the next term or the rule.
- **Fun:** Pattern discovery.
- **Fit:** 5/5.
- **Boost:** sample (explain alternative valid rules); db.
- **Content:** Our own rule grammar (arithmetic, geometric, interleaved, digit-based, Fibonacci-like) with procedural parameters.
  - A known pitfall is that many rules fit a short prefix. Mitigate with more terms or a multiple-choice format, and check ambiguity against a reference during authoring.
  - OEIS is **CC BY-SA 4.0** with set attribution [S58]. Embedding OEIS-derived data carries share-alike obligations, so avoid bulk embedding.
- **Levers:** rule depth, term count, multiple choice vs free entry.
- **Remix:** rule families, themes.
- **IP:** Low (watch licences, not trademarks).
- **Refs:** [S58]

---

### F. Recreational deduction classics (Gardner/Smullyan tradition)

Martin Gardner's "Mathematical Games" column (Scientific American, 1956/57–1981) is the canon for much of this section [S70] (H).

**F1. Logic grid / "Zebra" puzzle** (Life International, 17 Dec 1962. The "Einstein's riddle" attribution is a legend [S43]. Do not reuse the original's text.)
- **Rule:** Clues relate attributes, and a grid records eliminations.
- **Fun:** Assembling a story from constraints.
- **Fit:** 3/5. Large grids are hard on mobile. Use 3×4 or 4×4 and a list UI.
- **Boost:** sample (theme and clue prose); tts (read clues); room (co-op).
- **Content:** **LLM-proposes + verifier.**
  1. Pick a random solution assignment.
  2. Templates generate candidate clues.
  3. Add clues greedily until a CSP solver finds a unique solution.
  4. Claude only rewrites clue wording, and the wording is re-checked against the template.
  - ZebraLogic shows LLMs fail as complexity grows, so never trust an LLM to verify [S44] (H).
- **Levers:** attributes × values (search space), clue types (negative, relative position).
- **Remix:** **any story** (office party, family reunion, D&D party).
- **IP:** Low.
- **Refs:** [S43][S44]

**F2. Truth-tellers and liars** (Knights and Knaves. Smullyan coined the name in 1978 [S42]. Use our own island and characters.)
- **Rule:** Knights always tell the truth and knaves always lie. Deduce who is which [S42].
- **Fun:** Self-reference "gotchas".
- **Fit:** 4/5 (text-heavy).
- **Boost:** sample (characters and voice); tts (speech bubbles).
- **Content:** Procedural. A statement grammar (is/isn't, and/or, counts) plus brute force over 2ⁿ assignments to check uniqueness. Claude adds dialogue flavour only.
- **Levers:** n speakers, statement nesting, spies or random answerers.
- **Remix:** characters (robots, cats), user-written statements with live validity checks.
- **IP:** Low.
- **Refs:** [S42]

**F3. State-space classics** (water jugs, e.g. the 8-5-3 standard; river crossings [S45])
- **Rule:** Pour between jugs to measure a target, or ferry items across a river under constraints.
- **Fun:** Planning. Retro charm.
- **Fit:** 5/5.
- **Boost:** sample hints; db (par).
- **Content:** Procedural. BFS gives the shortest solution and par, and lets us generate new capacity and target sets with unique shortest paths.
- **Levers:** capacities, target, move limits.
- **Remix:** jugs as potions or coffee; crossing as robots or pets.
- **IP:** Low.
- **Refs:** [S45]

**F4. Recursive towers** (Tower of Hanoi, Lucas 1883 [S46])
- **Rule:** Move a stack one disk at a time and never place a larger disk on a smaller one. The minimum is 2ⁿ−1 moves (standard result).
- **Fun:** Discovering the recursion.
- **Fit:** 5/5.
- **Boost:** sample (teach recursion); room (relay).
- **Content:** Procedural (start and goal states, extra pegs, colour rules).
- **Levers:** n, pegs, adjacency-only moves.
- **Remix:** pancakes, books, cats.
- **IP:** Low.
- **Refs:** [S46]

**F5. Peg solitaire** (Tatham "Pegs" [S6]. From the centre-vacant start, the English 33-hole board has 23,475,688 reachable positions **counted up to rotation and reflection** (OEIS A112737). Without symmetry reduction the count is 187,636,299 (sum of OEIS A335656) [S46][S85] (H; symmetry qualifier added in verification).)
- **Rule:** Jump pegs to remove them, ending with one peg.
- **Fun:** Long-horizon planning.
- **Fit:** 5/5.
- **Boost:** db.
- **Content:** Classic boards plus procedural random boards verified by DFS with memoisation.
- **Levers:** board shape, start hole, end position.
- **Remix:** board shapes.
- **IP:** Low.
- **Refs:** [S6][S46]

**F6. Take-away duels** (Nim, theory by Bouton 1901 [S47]; Hackenbush by Conway [S47])
- **Rule:** Players alternately remove objects, and the last move wins or loses. Positions are scored by Sprague–Grundy values [S47].
- **Fun:** "Beat the perfect AI" and then learn the XOR secret.
- **Fit:** 5/5.
- **Boost:** **room (2-player live)**; sample (hint at the theory).
- **Content:** Procedural. Compute Grundy values for a perfect opponent.
- **Levers:** heap counts, move sets (subtraction games), misère rule.
- **Remix:** objects (cookies, matches), rule sets.
- **IP:** Low.
- **Refs:** [S47]

---

### G. Probability, estimation and optimisation

**G1. Probability paradox lab** (Monty Hall: switching wins with 2/3. About 10,000 readers wrote to Parade to dispute it [S55].)
- **Rule:** Make a choice, then simulate many rounds to see the true odds.
- **Fun:** Intuition broken, then rebuilt.
- **Fit:** 5/5.
- **Boost:** db (aggregate everyone's switch/stay results live); sample (explain).
- **Content:** Hand-made scenario templates with procedural simulation. Include Bertrand-style and birthday-style templates as well.
- **Levers:** number of doors, host behaviour variants.
- **Remix:** scenario skins.
- **IP:** Low (avoid real game-show branding).
- **Refs:** [S55]

**G2. Fermi estimation and calibration**
- **Rule:** Estimate a quantity, or give a 90% interval. Score by log error or interval coverage.
- **Background:** Fermi problems are order-of-magnitude estimation exercises [S56].
- **Fun:** "How close was I?" plus learning your own overconfidence.
- **Fit:** 4/5.
- **Boost:** db (crowd-average comparison); sample (Claude shows its own decomposition after you answer).
- **Content:** Facts embedded from **Wikidata (CC0)** [S59], each with a source field. Never let an LLM supply the answer numbers.
- **Levers:** domains, tolerance, interval width.
- **Remix:** custom fact packs (company trivia).
- **IP:** Low (avoid "Wits & Wagers"-style branding).
- **Refs:** [S56][S59]

**G3. Visual statistics estimation** (*Guess the Correlation*: Omar Wagih, EBI, 2016; over 2 million guesses from 100,000 participants by 1 February 2016 [S57] (H, re-read in verification))
- **Rule:** Guess r, a mean or a proportion from a chart, with points for closeness.
- **Fun:** Quick rounds with a hidden skill curve.
- **Fit:** 5/5. Charts work via inline SVG, or cdn.plot.ly, which the CSP allows.
- **Boost:** db (leaderboard); room (duel).
- **Content:** Procedural (sample data with a target statistic).
- **Levers:** noise, outliers, chart type.
- **Remix:** chart types and datasets.
- **IP:** Low with our own name.
- **Refs:** [S57]

---

### Where the next genres come from (pipeline)

1. **puzz.link's 245 genres** [S1] are a ready backlog. Each has machine-readable rules and history in `pzpr-samples/<pid>.js`, often naming the inventor or the Nikoli issue [S2] (H). Examples from [S2]:
   - Moon or Sun (Nikoli vol. 154)
   - Pencils (vol. 158)
   - Kurotto (vol. 138)
   - Statue Park (Palmer Mebane)
   - Aquarium and Doppelblock (Inaba Naoki)
   - Balance Loop (Prasanna Seshadri)

   The code is MIT [S3].
2. **LMD** (about 38,100 puzzles, 164 distinct type tags) [S15] and **GMPuzzles "Rules and Info" pages** [S14] track the competitive-puzzle frontier. GMPuzzles pages document authorship and design standards, e.g. its minimum Star Battle sizes.
3. **Friedman's Puzzle Palace** (about 135 family pages, many arithmetic: Plus Times, Multi-Equation, Sum/Product, Binary Product) [S10][S11] is the richest source of *math* micro-genres. Each of the 14 genre pages read for this atlas states that its puzzles have a unique solution [S11]. That is the same quality bar.
4. **Mainstream daily-game signals:** LinkedIn's lineup [S63][S64][S65] and NYT Pips [S66] show that tiny, rule-light, no-guess grids win mass audiences.
5. **Tatham's 40** (MIT) [S6] are the best-engineered open references for generators. They support seeds and game IDs [S7], difficulty tiers [S8] and no-guess modes [S9].

**Novelty check before calling anything "new":** search the puzz.link list [S1], the LMD type index [S15], Friedman's index [S10] and Tatham [S6]. If Claude "invents" a genre, assume it exists until checked. Sumplete is the cautionary case [S62].

**Deliberately excluded:** sliding number-merge games (the 2048/Threes family). 2048 is MIT-licensed code. Its README calls it "a small clone of 1024, based on Saming's 2048 (also a clone)" and says it "was indirectly inspired by Threes" [S86][S67] (H). (Corrected in verification: the README does not say 1024 cloned Threes.) This is the most-cloned lineage in casual number games, the artifact would be judged against famous originals, and it is not a deduction puzzle.

### Ranked top-15 for @puzzle

The score is fun × artifact fit × remix value × (low IP risk). The ranking is a judgement call, informed by the entries above.

| Rank | Mechanic (working name) | Rationale |
|---|---|---|
| 1 | **Cage Math** (A4, cage-arithmetic Latin square) | 4×4–6×6 fits phones perfectly. The generator is easy and proven (Tatham's Keen, MIT). Operations and size are trivially remixable. A generic name removes the KenKen trademark issue. |
| 2 | **Two-Tone** (B2, binary grid) | The smallest rules of any entry with guaranteed deductions. "Any emoji pair" is instant personal remix. Mass appeal is proven by Tango, but our name and look avoid the Binairo/Takuzu/Tango marks. |
| 3 | **Star placement** (B3) | The Queens-proven audience. Regions can be any user picture or map. A SAT-verified generator makes it fully procedural. |
| 4 | **Number Trail** (A10) | Drag-to-draw suits touch. Checkpoints can be the user's own photos or places. Simple Hamiltonian-path generator. |
| 5 | **Picture Logic nonogram maker** (B1) | The editor-plus-uniqueness meter makes the "Make your own" button the product. Printable and shareable. |
| 6 | **Constraint Lab** (A3) | The deepest remix: toggle thermo/arrow/whisper/Kropki constraints with live solution counting. Targets the large variant-sudoku community. 6×6 on mobile. |
| 7 | **Target arithmetic daily** (E1) | db leaderboards, room races and dictation. Exhaustive solver guarantees fairness. Add social hooks as good design. Digits' planned beta end is only a weak signal [S36]. |
| 8 | **Alphametic personaliser** (E4) | The "YOUR+NAME" gift-card remix is unique to an LLM platform. sample proposes words and the solver guarantees uniqueness. |
| 9 | **Logic-grid story maker** (F1) | Claude writes any story and the CSP solver guarantees one answer. The textbook use of LLM-proposes + verifier. |
| 10 | **Balance mobiles** (E7) | Classroom-ready pre-algebra. Fully procedural. Teachers remix objects and ranges. Downloads for worksheets. |
| 11 | **Light Up** (B5) | Instant visual payoff. Generic name already standard. Simple generator. |
| 12 | **Bridges** (C4) | Tactile, readable at small sizes. "Network your team or cities" theme remix. |
| 13 | **Truth & Lies island** (F2) | Brute-force verifiable. Claude voices the characters. Users write their own statements with a live validity checker. |
| 14 | **Code-breaker duel** (E3) | The room capability makes 2-player live play native. The public-domain Bulls and Cows ancestry keeps IP low with our own look. |
| 15 | **One-stroke drawing** (D2) | Euler's parity rule is a perfect teach-by-play moment. Users draw their own figures. No IP concerns. |

Honourable mentions: Pearl loop (C2), Kakuro (A9), Toggle grid (D4), Galaxies (C6), Tapa (B9), Untangle (D3).

---

## Implications for @puzzle

1. **Naming and IP policy for the skill:**
   - Every game gets an original title plus a generic descriptor, e.g. "Cage Math — a cage-arithmetic logic grid".
   - Never put a trademarked genre or product name in the title, the `claude:search` meta or the thumbnail: KenKen, Picross, Binairo/Takuzu, Hidato, Mastermind, 24 Game, Queens, Tango, Zip, Pips, Digits, Nerdle, Flow, Lights Out, or Conceptis's X-a-Pix names [S12][S21][S22][S23][S26][S31][S34][S36][S37][S63][S66].
   - The Conceptis "KenDoku" to "CalcuDoku" rename after Nextoy's 2008 request is the concrete precedent [S76]. Rights holders in this space do enforce genre *names*.
   - Write our own rules text. Rule text is copyrightable even though methods are not [S60].
   - Keep a distinct visual identity, because look and feel can infringe [S80][S61].
   - Credit known genre inventors in an "About this genre" line (Tapa: Serkan Yürekli; Star Battle: Hans Eendebak; Aquarium: Inaba Naoki; Statue Park: Palmer Mebane) [S2][S14]. Community etiquette and the clone rule both favour this.
2. **Content pipeline (deterministic core, LLM at the edges):**
   - Generator and solver in plain JS, inside the artifact or pre-generated into a JSON bank in the artifact's own files.
   - Uniqueness via a custom propagator, or SAT via `logic-solver` (MIT), imported as an ES module from `cdn.jsdelivr.net/npm/logic-solver@2.0.1/+esm`. A plain script tag fails because the npm file is CommonJS [S68][S87].
   - Pin the generator version. Tatham notes that seeds are not stable across generator versions [S7]. Daily puzzles and race rooms should store the givens, not only the seed.
   - Difficulty grading by technique tiers, as in Tatham's Solo [S8].
   - Claude, via `sample`, only does themes, names, clue prose and explanations. ZebraLogic's results are a direct warning against LLM-verified logic [S44].
   - Quality positioning: Nikoli markets its puzzles as editor-reviewed and "not computer generated clones" [S4] (H). Generated puzzles need technique-tier grading, rejection of dull instances, and hand-curated featured puzzles to compete on feel, not just on volume.
3. **Libraries:**
   - Prefer MIT, Unlicense or CC0 code: pzprjs/`pzpr` [S3][S68], ISS [S13], `seedrandom`, `graphology`, `javascript-lp-solver` [S68].
   - Avoid GPL code (qqwing, glpk.js) in remixable artifacts [S68].
   - Do not embed `z3-solver`, whose npm package is about 41 MB unpacked [S68].
4. **Mobile-first grid budget:**
   - Default to ≤7–8 columns at 44 px.
   - For 9×9 grids use the "select then keypad" pattern, and a pencil-mark layer.
   - Prefer cell-drag genres (Masyu, number trail, pair paths, bridges) over edge-tap genres (Slitherlink) on phones.
   - Test light and dark themes on the region and cage outlines, which carry the information.
5. **Daily and shared play:**
   - Use a seeded PRNG keyed by date in the `#YYYY-MM-DD` hash. The same seed gives the same puzzle, the Tatham game-ID idea [S7].
   - db stores times and streaks. room enables races on one seed and co-op solving.
   - Shipping the generator itself, rather than a fixed bank, keeps the file small and makes the archive infinite.
6. **Template ("Make your own") architecture:**
   - Separate the **engine** (rules, renderer, solver) from a **puzzle/theme JSON** (size, palette, symbols, constraints, givens, story text).
   - Include an in-page "uniqueness meter" so a remixer's Claude, or the user, can safely edit puzzles. This is especially important for nonogram (B1), the constraint lab (A3), alphametics (E4) and logic grids (F1).
7. **Data licences:**
   - Embed only our own generated content, CC0 facts (Wikidata) [S59], or attributed CC BY-SA content where share-alike is acceptable (OEIS) [S58].
   - Do not import public sudoku or nonogram dumps with unclear terms [S69].
   - Do not scrape LMD, GMPuzzles, Friedman or Conceptis puzzle instances [S10][S12][S14][S15].
8. **Novelty claims:** any "new genre" from Claude must pass the four-list check (puzz.link, LMD, Friedman, Tatham) before marketing it as original [S1][S6][S10][S15][S62].
9. **Content depth for years:**
   - The 65 mechanics here, multiplied by the variant knobs in each entry and the 245 puzz.link genres, give a multi-year release calendar.
   - Prioritise the top-15, then rotate in one "community genre of the month" from puzz.link or GMPuzzles with inventor credit.

---

## Open questions

1. **Trademark status of Nikoli-coined and community genre names outside Japan** (Slitherlink, Numberlink, Masyu, Star Battle, Kakuro, Nurikabe) is unverified. Only Nikoli's own statement about "sudoku" in Japan is documented [S74][S19]. The current US owner of record for KENKEN is also open: the official site names KenKen Puzzle, LLC, while Wikipedia and the 2008 Conceptis notice name Nextoy [S21][S76][S79]. A registry search (USPTO, EUIPO, UK IPO) belongs in `research/legal/`.
2. **Status of the "Hidato" mark.** It is only supported by a Wikipedia statement tagged "failed verification" [S26]. Check it in TSDR or EUIPO. ("24 GAME" was resolved in verification: it is a live US registration owned by Suntex [S34].)
3. **Conceptis "CalcuDoku" and "Tic-Tac-Logic"** are used as product names [S12]. Registration status is unknown.
4. **Word lists** for alphametics, logic-grid names and themes need a permissively licensed source. Candidates were not verified here.
5. **In-browser solver performance on low-end phones** for on-the-fly generation of 9×9 variants and SAT-based uniqueness checks. This needs a probe in `probes/`, comparing pre-generated banks with live generation.
6. **The 44 px rule vs 9×9 grids:** does the platform's accessibility review penalise 38 px cells if a keypad mode exists? This needs a platform probe.
7. **`sample` latency and cost** for per-move hint explanations. Is it viable as a default, or only on demand?
8. **Copyrightability of individual puzzle instances** (a specific sudoku grid or nonogram picture) varies by jurisdiction. The policy of "generate our own" sidesteps this, but `research/legal/` should confirm it.
9. **Ambiguity control for sequence puzzles**, given the OEIS share-alike terms [S58]. Can an offline authoring-time check use OEIS without embedding OEIS data?

---

## Sources

[S1] puzz.link — List of puzzle types (list.html; English names resolved from js/pzpr.js variety table) — https://puzz.link/list.html — 245 genres in 17 categories; genre names — read: full

[S2] puzz.link rules sample files (js/pzpr-samples/<pid>.js: aquarium, balance, battleship, bosanowa, doppelblock, easyasabc, geradeweg, hebi, kakuru, kropki, kurotto, lightshadow, lits, magnets, makaro, minarism, moonsun, nanro, norinori, nurimisaki, pencils, ripple, simpleloop, skyscrapers, snake, snakepit, starbattle, statuepark, sukoro, tapa, tatamibari, tents, view, yinyang) — https://puzz.link/rules.html?tapa (data at https://puzz.link/js/pzpr-samples/tapa.js etc.) — exact rules; inventor and Nikoli-issue history lines — read: full

[S3] pzprjs LICENSE — https://raw.githubusercontent.com/robx/pzprjs/master/LICENSE.txt — MIT licence (sabo2 2011/2014; Vollmert 2019) — read: full

[S4] Nikoli — Nikoli Puzzles (English) — https://www.nikoli.co.jp/en/puzzles/ — official genre list; hand-made, editor-reviewed philosophy — read: full

[S5] Wikipedia — Nikoli (publisher) — https://en.wikipedia.org/wiki/Nikoli_(publisher) — Nikoli genre list with English titles (incl. fukumensan/alphametics, bijutsukan/Light Up) — read: full

[S6] Simon Tatham's Portable Puzzle Collection — https://www.chiark.greenend.org.uk/~sgtatham/puzzles/ — 40 puzzles with generic names; MIT licence — read: full

[S7] Tatham manual, Common features — https://www.chiark.greenend.org.uk/~sgtatham/puzzles/doc/common.html — game IDs and random seeds recreate puzzles; races on the same seed — read: full

[S8] Tatham manual, Solo — https://www.chiark.greenend.org.uk/~sgtatham/puzzles/doc/solo.html — difficulty graded by deduction technique; "Unreasonable" needs guessing; jigsaw, killer and X modes — read: full

[S9] Tatham manual, Mines — https://www.chiark.greenend.org.uk/~sgtatham/puzzles/doc/mines.html — default generation means "you never need to guess" — read: full

[S10] Erich Friedman's Puzzle Palace (index) — https://erich-friedman.github.io/puzzle/ — about 135 linked puzzle-family pages (135 subdirectory links counted 2026-12-10); no licence stated — read: full

[S11] Friedman genre pages: Weight, Multi-Balance, Fulcrum, Plus Times, Multi-Equation, Sum/Product, Binary Product, Crypto-Product, Weird Calculator, Arithmetic Sequence, Number Puzzles, Coloring, Digit Cover, Latin Square — https://erich-friedman.github.io/puzzle/weight/ (and /2Dweight/, /fulcrum/, /plustimes/, /multi/, /sumproduct/, /product/, /crypto/, /calculator/, /arith/, /number/, /4colors/, /digitcover/, /latin/) — rules of arithmetic micro-genres; "each puzzle has a unique solution" — read: full

[S12] Conceptis Puzzles — puzzle families — https://www.conceptispuzzles.com/index.aspx?uri=puzzle — product names (Pic-a-Pix, Fill-a-Pix, Link-a-Pix, Tic-Tac-Logic, CalcuDoku, Hashi, Kakuro, Slitherlink, Battleships…) — read: full

[S13] Interactive Sudoku Solver (sigh) — help page, js/sudoku_constraint.js and LICENSE — https://sigh.github.io/Interactive-Sudoku-Solver/help ; https://raw.githubusercontent.com/sigh/Interactive-Sudoku-Solver/main/LICENSE — about 70 variant constraint types (74 categorised constraint classes in js/sudoku_constraint.js on 2026-12-10) with definitions; counts solutions; MIT — read: full

[S14] Grandmaster Puzzles, "Rules and Info" pages (Star Battle, Tapa, Skyscrapers, Kakuro, Fillomino, Masyu, Sudoku, Nurikabe, Slitherlink, Statue Park, Cave, Balance Loop) via WordPress API — https://www.gmpuzzles.com/blog/star-battle-rules-and-info/ (and siblings; note the Balance Loop page is https://www.gmpuzzles.com/blog/balance-loop-rules-info/) — genre histories, inventors, design standards. Re-read in verification: Star Battle (Eendebak, 2003 WPC Arnhem; trivial and preferred minimum sizes), Tapa (Yürekli, 2007), Statue Park (Mebane, Sept 2011), Balance Loop (Seshadri, debuted 2015), Kakuro (Funk, about 1950), Fillomino (Nikoli 1994), Slitherlink (Nikoli 1989), Nurikabe (Nikoli 1991), Masyu (Nikoli 2000), Skyscrapers (1992 WPC) — read: full

[S15] Logic Masters Deutschland — Puzzle Portal — https://logic-masters.de/Raetselportal/index.php?lang=en — live puzzle counter (38,104 at first read; 38,106 on re-check 2026-12-10); type index of 164 distinct tags (165 links incl. a duplicate "Sudokus" link), 66 marked "(Variant)" — read: full

[S16] Wikipedia — Cracking the Cryptic — https://en.wikipedia.org/wiki/Cracking_the_Cryptic — channel founded 2017; variant-focused apps; audience size as of Oct 2026 — read: full

[S17] Wikipedia — Glossary of Sudoku — https://en.wikipedia.org/wiki/Glossary_of_Sudoku — size and region variants; killer and sandwich definitions — read: full

[S18] Wikipedia — Mathematics of Sudoku — https://en.wikipedia.org/wiki/Mathematics_of_Sudoku — 6,670,903,752,021,072,936,960 grids; 5,472,730,538 essentially different — read: full

[S19] Wikipedia — Sudoku — https://en.wikipedia.org/wiki/Sudoku — Garns/Dell 1979 "Number Place"; Nikoli claims trademark rights to "sudoku" in Japan; many 17-clue puzzles — read: full

[S20] Wikipedia — Killer sudoku — https://en.wikipedia.org/wiki/Killer_sudoku — first outside Japan in The Times, 2005 — read: full

[S21] Wikipedia — KenKen (Calcudoku redirect) — https://en.wikipedia.org/wiki/KenKen — KenKen/KenDoku trademarks (Nextoy); Miyamoto 2004; Calcudoku/Mathdoku used by others; −/÷ two-cell convention — read: full

[S22] Wikipedia — Takuzu — https://en.wikipedia.org/wiki/Takuzu — rules; Binairo and Takuzu EU trademarks; Binero (FR); LinkedIn Tango; Binairo 2009 — read: full

[S23] Wikipedia — Nonogram — https://en.wikipedia.org/wiki/Nonogram — NP-complete; Picross is a Nintendo trademark; alternative names — read: full

[S24] Wikipedia — Kakuro — https://en.wikipedia.org/wiki/Kakuro — NP-complete; Cross Sums history — read: full

[S25] Wikipedia — Numberlink — https://en.wikipedia.org/wiki/Numberlink — Loyd 1897, Dudeney 1917; NP-complete; Flow Free and other app versions — read: full

[S26] Wikipedia — Hidato — https://en.wikipedia.org/wiki/Hidato — Benedek; "registered trademark" claim (failed verification tag); Numbrix without diagonals — read: full

[S27] Wikipedia — Futoshiki — https://en.wikipedia.org/wiki/Futoshiki — Tamaki Seto, 2001 — read: full

[S28] Wikipedia genre articles — Light Up, Nurikabe, Masyu, Hashiwokakero, Shikaku, Heyawake, Kurodoko, LITS, Tentai Show, Slitherlink, Hitori, Yajilin, Ripple Effect — https://en.wikipedia.org/wiki/Light_Up_(puzzle) ; https://en.wikipedia.org/wiki/Nurikabe_(puzzle) ; https://en.wikipedia.org/wiki/Masyu ; https://en.wikipedia.org/wiki/Hashiwokakero ; https://en.wikipedia.org/wiki/Shikaku ; https://en.wikipedia.org/wiki/Heyawake ; https://en.wikipedia.org/wiki/Kurodoko ; https://en.wikipedia.org/wiki/LITS ; https://en.wikipedia.org/wiki/Tentai_Show ; https://en.wikipedia.org/wiki/Slitherlink ; https://en.wikipedia.org/wiki/Hitori ; https://en.wikipedia.org/wiki/Yajilin ; https://en.wikipedia.org/wiki/Ripple_Effect_(puzzle) — NP-completeness results; origins; alternative names — read: full

[S29] Wikipedia — Minesweeper (video game) — https://en.wikipedia.org/wiki/Minesweeper_(video_game) — Kaye (2000) NP-completeness of consistency — read: full

[S30] Wikipedia — Lights Out (game) — https://en.wikipedia.org/wiki/Lights_Out_(game) — Tiger Electronics 1995; linear-algebra solvability; light chasing; general graphs — read: full

[S31] Wikipedia — Mastermind (board game) — https://en.wikipedia.org/wiki/Mastermind_(board_game) — Meirowitz 1970; Invicta rights since 1971; 1,296 codes; Knuth ≤5; renamed clones avoid the trademark — read: full

[S32] Wikipedia — Bulls and cows — https://en.wikipedia.org/wiki/Bulls_and_cows — predates Mastermind; MOO; ≤7 turns; average 26274/5040 — read: full

[S33] Wikipedia — 24 (puzzle) — https://en.wikipedia.org/wiki/24_(puzzle) — rules; Shanghai 1960s; 1,820 combinations — read: full

[S34] USPTO TSDR — "24 GAME", serial 76610380 — https://tsdr.uspto.gov/statusview/sn76610380 — US Reg. No. 3,033,720 (registered 27 Dec 2005), LIVE/registration renewed, owner Suntex International, Inc. (Easton, PA); "GAME" disclaimed — read: full (TSDR page generated 2026-12-09); Justia mirror https://trademarks.justia.com/766/10/24-76610380.html returned 403

[S35] Wikipedia — Countdown (game show), Numbers round — https://en.wikipedia.org/wiki/Countdown_(game_show) — tiles, target range, timing, scoring — read: full

[S36] TechCrunch — "RIP Digits, The New York Times math game" (26 Jul 2023) — https://techcrunch.com/2023/07/26/rip-digits-the-new-york-times-math-game/ (read in verification via the site's WordPress JSON API) — Digits beta April to 8 Aug 2023; NYT: "We always approached our experiment with Digits as a limited time beta test"; six-numbers-to-target format — read: full

[S37] Wikipedia — Nerdle — https://en.wikipedia.org/wiki/Nerdle — Jan 2022; 8-character calculation; 6 attempts — read: full

[S38] Wikipedia — Four fours; Krypto (game) — https://en.wikipedia.org/wiki/Four_fours ; https://en.wikipedia.org/wiki/Krypto_(game) — first print 1881; Krypto 1963 Yovich/Parker Brothers — read: full

[S39] Wikipedia — Verbal arithmetic — https://en.wikipedia.org/wiki/Verbal_arithmetic — definition; Dudeney 1924 SEND+MORE=MONEY — read: full

[S40] Wikipedia — Balance puzzle — https://en.wikipedia.org/wiki/Balance_puzzle — 12 coins in 3 weighings; (3ⁿ−3)/2 bound — read: full

[S41] SolveMe Puzzles (EDC; Mobiles) — https://solveme.edc.org/ — existence of the balance-mobile algebra puzzle app by EDC with NSF logo — read: partial (JS app; landing content only)

[S42] Wikipedia — Knights and Knaves — https://en.wikipedia.org/wiki/Knights_and_Knaves — Smullyan 1978 coinage; rules — read: full

[S43] Wikipedia — Zebra Puzzle — https://en.wikipedia.org/wiki/Zebra_Puzzle — Life International 1962; Einstein attribution unfounded; CSP and LLM benchmark — read: full

[S44] Lin et al., "ZebraLogic: On the Scaling Limits of LLMs for Logical Reasoning" (ICML 2025) — https://arxiv.org/abs/2502.01100 — accuracy declines with complexity ("curse of complexity") — read: full (abstract page)

[S45] Wikipedia — Water pouring puzzle; Missionaries and cannibals problem — https://en.wikipedia.org/wiki/Water_pouring_puzzle ; https://en.wikipedia.org/wiki/Missionaries_and_cannibals_problem — standard 8-5-3 setup; river-crossing family — read: full

[S46] Wikipedia — Tower of Hanoi; Peg solitaire — https://en.wikipedia.org/wiki/Tower_of_Hanoi ; https://en.wikipedia.org/wiki/Peg_solitaire — Lucas 1883; English board reachable positions 23,475,688 — read: full

[S47] Wikipedia — Nim; Sprague–Grundy theorem; Hackenbush — https://en.wikipedia.org/wiki/Nim ; https://en.wikipedia.org/wiki/Sprague%E2%80%93Grundy_theorem ; https://en.wikipedia.org/wiki/Hackenbush — Bouton 1901; Grundy values; Conway — read: full

[S48] Wikipedia — Eulerian path — https://en.wikipedia.org/wiki/Eulerian_path — zero or two odd-degree vertices condition — read: full

[S49] Wikipedia — Four color theorem; Graph coloring — https://en.wikipedia.org/wiki/Four_color_theorem ; https://en.wikipedia.org/wiki/Graph_coloring — Appel–Haken 1976; k-colouring NP-complete for k≥3 — read: full

[S50] Wikipedia — Planarity (game) — https://en.wikipedia.org/wiki/Planarity — Tantalo 2005; line-arrangement generation algorithm — read: full

[S51] Clifford, Jalsenius, Montanaro, Sach — "The Complexity of Flood Filling Games" — https://arxiv.org/abs/1001.4420 — optimal Flood-It NP-hard for c≥3 — read: full (abstract)

[S52] Wikipedia — Hamiltonian path; Travelling salesman problem — https://en.wikipedia.org/wiki/Hamiltonian_path ; https://en.wikipedia.org/wiki/Travelling_salesman_problem — NP-completeness/NP-hardness — read: full

[S53] Wikipedia — Magic square — https://en.wikipedia.org/wiki/Magic_square — 880 order-4 (Frénicle); 275,305,224 order-5 — read: full

[S54] Wikipedia — Survo puzzle — https://en.wikipedia.org/wiki/Survo_puzzle — Mustonen 2006; rules — read: full

[S55] Wikipedia — Monty Hall problem — https://en.wikipedia.org/wiki/Monty_Hall_problem — 2/3 vs 1/3; about 10,000 letters to Parade — read: full

[S56] Wikipedia — Fermi problem — https://en.wikipedia.org/wiki/Fermi_problem — definition of order-of-magnitude estimation problems — read: full

[S57] Wikipedia — Guess the Correlation — https://en.wikipedia.org/wiki/Guess_the_Correlation — Wagih/EBI 2016; scoring; guess counts — read: full

[S58] OEIS — End-User License Agreement — https://oeis.org/wiki/The_OEIS_End-User_License_Agreement — CC BY-SA 4.0 and attribution form — read: full

[S59] Wikidata — Licensing — https://www.wikidata.org/wiki/Wikidata:Licensing — structured data is CC0 — read: full

[S60] U.S. Copyright Office — Games — https://www.copyright.gov/register/tx-games.html — game ideas, names and methods not protected; rule text and art may be — read: full

[S61] Wikipedia — Tetris Holding, LLC v. Xio Interactive, Inc. — https://en.wikipedia.org/wiki/Tetris_Holding,_LLC_v._Xio_Interactive,_Inc. — 2012; look and feel protectable — read: full by the original author (Wikipedia returned HTTP 429 during verification, so the claims were re-verified against the court opinion [S80] instead; the reporter citation 863 F. Supp. 2d 394 is not printed in the slip opinion and was not independently confirmed)

[S62] Digital Trends — Sumplete article — https://www.digitaltrends.com/gaming/sumplete-chatgpt-ai-game-design-ethics/ — ChatGPT-"invented" game nearly identical to Summer/Rullo; rules — read: full

[S63] LinkedIn Help — LinkedIn games — https://www.linkedin.com/help/linkedin/answer/a6863543 — official rule summaries of Queens, Tango, Zip, Mini Sudoku ("handcrafted by the originators of 'Sudoku' and the 3x World Sudoku Champion"), Patches, Wend — read: full

[S64] LinkedIn Pressroom — "LinkedIn Announces Tango" (7 Oct 2024) — https://news.linkedin.com/2024/October/linkedin-announces-tango- — launch; "80% of players returning to play the following day, and 76% returning to play again a week later" — measured across LinkedIn Games since their launch five months earlier, not Tango alone — read: full

[S65] Social Media Today — "LinkedIn adds Zip puzzle game" (18 Mar 2025) — https://www.socialmediatoday.com/news/linkedin-adds-zip-puzzle-game/742847/ — Zip launch and positioning — read: full

[S66] Creative Boom — "The New York Times launches its first original logic puzzle Pips" (1 Sep 2025) — https://www.creativeboom.com/news/the-new-york-times-launches-its-first-original-logic-puzzle-pips/ — Pips design, Game Jam origin, "no guessing" principle — read: full

[S67] Wikipedia — 2048 (video game) — https://en.wikipedia.org/wiki/2048_(video_game) — MIT release 2014; clone lineage from Threes — read: full

[S68] npm registry metadata — https://registry.npmjs.org/logic-solver/latest (and seedrandom, graphology, javascript-lp-solver, @radcliffe/sudoku-generator, sudoku-gen, qqwing, glpk.js, z3-solver, pzpr, dlx) — licences (MIT/Unlicense/GPL) and package sizes; re-checked 2026-12-10: logic-solver 2.0.1 MIT (published 2016-05-16; CommonJS, depends on underscore), seedrandom 3.0.5 MIT, graphology 0.26.0 MIT, javascript-lp-solver 1.2.0 Unlicense, qqwing 1.3.4 GPL-2.0, glpk.js 5.0.0 GPL-3.0, z3-solver 5.5.0 MIT with 41,433,186 bytes unpacked, pzpr 0.11.1 MIT (sabo2, published 2019-06-29, repo sabo2/pzprjs) — read: full

[S69] Hugging Face — sapientinc/sudoku-extreme README — https://huggingface.co/datasets/sapientinc/sudoku-extreme/raw/main/README.md — dataset provenance; no licence stated in README — read: full

[S70] Wikipedia — Martin Gardner — https://en.wikipedia.org/wiki/Martin_Gardner — "Mathematical Games" column 1956/57–1981 — read: full

[S71] Wikipedia — Dancing Links; Exact cover — https://en.wikipedia.org/wiki/Dancing_Links ; https://en.wikipedia.org/wiki/Exact_cover — Knuth's Algorithm X; sudoku and pentominoes as exact cover — read: full

[S72] Kakurasu rules write-up (dev.to, surfaced by search) — https://dev.to/sendotltd/solving-kakurasu-every-line-is-a-subset-sum-and-the-size-dial-is-the-difficulty-dial-d2l — index-weighted shading rule — read: snippet

[S73] Wikipedia — Matchstick puzzle — https://en.wikipedia.org/wiki/Matchstick_puzzle — definition and example equation — read: full

_Sources added in verification (2026-12-10):_

[S74] Nikoli — Sudoku (English) — https://www.nikoli.co.jp/en/puzzles/sudoku/ — "'Sudoku' is a Nikoli registered trademark in Japan, so the other companies call it 'Number Place'"; "Why hand made?" — read: full

[S75] Frazer Jarvis — Sudoku enumeration problems — https://www.afjarvis.org.uk/sudoku/ — 6,670,903,752,021,072,936,960 grids (Felgenhauer and Jarvis); 5,472,730,538 essentially different (Russell and Jarvis); 49 essentially different 2×3 (6×6) grids — read: full

[S76] Conceptis — "KenDoku renamed to CalcuDoku" (22 Dec 2008) — https://www.conceptispuzzles.com/index.aspx?uri=info/news/285 — rename at the request of Nextoy LLC, "co-owner of KENKEN™ trademark worldwide and owner of Ken-Doku™ trademark in the USA" — read: full

[S77] Nintendo — PICROSS S (Nintendo Switch) store page — https://www.nintendo.com/us/store/products/picross-s-switch/ — legal line "© 2017 Jupiter / Picross is a trademark of Nintendo." — read: full

[S78] Conceptis — Tic-Tac-Logic history — https://www.conceptispuzzles.com/index.aspx?uri=puzzle/tic-tac-logic/history — Zanellati's "Tohu wa Vohu"; PeterFrank's "Binairo®"; Takuzu in Le Figaro — read: full

[S79] KenKen (official site) — home and "What's KenKen?" — https://www.kenkenpuzzle.com/ ; https://www.kenkenpuzzle.com/about — "KenKen® is a registered trademark of KenKen Puzzle, LLC"; developed 2004 by Tetsuya Miyamoto; Nextoy brought it to the US in 2008 — read: full

[S80] Tetris Holding, LLC v. Xio Interactive, Inc., No. 09-6115 (D.N.J. 30 May 2012) (Wolfson, J.), opinion via GovInfo — https://www.govinfo.gov/content/pkg/USCOURTS-njd-3_09-cv-06115/pdf/USCOURTS-njd-3_09-cv-06115-0.pdf — summary judgment for plaintiffs on copyright (Count One) and trade dress (Count Two); "the overall look and feel of the two games is identical"; style and movement of pieces are expression — read: full

[S81] Erich Friedman — "Pearl Puzzles are NP-complete" — https://erich-friedman.github.io/papers/pearl.pdf — NP-completeness of Masyu/Pearl — read: full

[S82] Erich Friedman — "Spiral Galaxies Puzzles are NP-complete" — https://erich-friedman.github.io/papers/spiral.pdf — NP-completeness of Tentai Show/Galaxies — read: full

[S83] R. Kaye — "Minesweeper is NP-complete", The Mathematical Intelligencer 22(2):9–15 (2000), doi:10.1007/BF03025367 — https://api.crossref.org/works/10.1007/BF03025367 — bibliographic confirmation — read: metadata only

[S84] J. Kölker — "Kurodoko is NP-Complete", Journal of Information Processing 20:694–706 (2012), doi:10.2197/ipsjjip.20.694 — https://api.crossref.org/works/10.2197/ipsjjip.20.694 — bibliographic confirmation — read: metadata only

[S85] OEIS A006052, A112737, A335656 — https://oeis.org/A006052 ; https://oeis.org/A112737 ; https://oeis.org/A335656 — magic-square counts 1, 0, 1, 880, 275305224, …; peg-solitaire positions after n jumps up to symmetry (sum 23,475,688) and without symmetry reduction (sum 187,636,299) — read: full (JSON). Licence: CC BY-SA 4.0 [S58]

[S86] gabrielecirulli/2048 — README and LICENSE — https://github.com/gabrielecirulli/2048 — "A small clone of 1024, based on Saming's 2048 (also a clone). 2048 was indirectly inspired by Threes"; MIT (2014) — read: full

[S87] jsDelivr — logic-solver ES-module build — https://cdn.jsdelivr.net/npm/logic-solver@2.0.1/+esm (and /npm/logic-solver@2.0.1/logic-solver.js) — CommonJS original (`require("./minisat_wrapper.js")`, `require("underscore")`); +esm bundle (~239 KB) imports `/npm/underscore@1.8.3/+esm`; smoke-tested in node — read: full

[S88] Simon Tatham's Portable Puzzle Collection — Licence appendix — https://www.chiark.greenend.org.uk/~sgtatham/puzzles/doc/licence.html — MIT-style permission text; "copyright 2004-2024 Simon Tatham" plus named contributors; version 20261129.8291b01 — read: full

---

## Verification log

_Adversarial fact-check run on 2026-12-10. Method: each claim was re-read at its primary source where one could be reached (curl through the session proxy). The fetches covered the puzz.link HTML/JS, the Tatham docs, the LMD portal, copyright.gov, the GovInfo court opinion, the KenKen, Nikoli, Nintendo and Conceptis sites, USPTO TSDR, the npm registry, jsDelivr, OEIS, Wikidata, LinkedIn, TechCrunch (WordPress API), Digital Trends, Creative Boom, arXiv, Crossref and GMPuzzles. Wikipedia was read in raw wikitext, with HTTP 429 rate-limiting on some pages. Numeric claims were recomputed in node or Python where feasible. The report contains no runnable code, so instead node scripts re-derived the Mastermind and Bulls-and-Cows bounds and smoke-tested the `logic-solver` CDN build. WebSearch was not available (the shared budget was exhausted), so no new sources were found by search._

**Author-flagged claims**

1. puzz.link has 245 genres in 17 categories; pzprjs is MIT (sabo2 2011/2014, Vollmert 2019); npm `pzpr` 0.11.1 is MIT → **confirmed, with a clarification**. `list.html` has 245 `data-pid` items in 17 `<ul>` blocks, and all 245 report `valid` when passed to `pzpr.variety()` in node. The 17 category headings run from "Shading Puzzles" to "Variety Puzzles (without numbers)". The LICENSE text matches. However, npm `pzpr` 0.11.1 is sabo2's upstream package (published 2019-06-29, repo sabo2/pzprjs), not the puzz.link fork → [S1][S3][S68]
2. Tatham: 40 puzzles, MIT; Mines generates no-guess boards by default; Solo's "Unreasonable" needs guessing → **confirmed**. The index links exactly 40 `js/*.html` games, and both the main page and the licence appendix give the MIT terms. The Mines doc says it will "ensure that you never need to guess". The Solo doc says only "Unreasonable" requires guessing and backtracking. The doc does not list every level name, so "only" rests on its wording (H/M) → [S6][S8][S9][S88]
3. LMD: 38,104 puzzles; 165 tags; 66 "(Variant)" → **corrected (minor)**. The counter read 38,106 on re-check because it is live. The tag cloud has **164** distinct tags. The 165th link is a navigation duplicate of "Sudokus". 66 are marked "(Variant)" → [S15]
4. US Copyright Office on game ideas, names and methods; rule text and art registrable → **confirmed verbatim** → [S60]
5. *Tetris v. Xio* (D.N.J., 30 May 2012) held that a clone's look and feel can infringe → **confirmed** against the slip opinion. Judge Wolfson granted summary judgment on copyright *and* trade dress. The reporter citation 863 F. Supp. 2d 394 is **unverifiable** here, because the slip opinion does not print it → [S80][S61]
6. KenKen/KenDoku are Nextoy trademarks; Miyamoto 2004; Calcudoku/Mathdoku used by non-licensees; Conceptis sells CalcuDoku → **corrected**. The official site says "KenKen® is a registered trademark of **KenKen Puzzle, LLC**". Wikipedia names Nextoy, and a 2008 Conceptis notice calls Nextoy "co-owner of KENKEN™ trademark worldwide and owner of Ken-Doku™ trademark in the USA". Miyamoto 2004 and the Calcudoku/Mathdoku wording are confirmed. Also found: Conceptis renamed its "KenDoku" to CalcuDoku at Nextoy's request (22 Dec 2008) → [S21][S76][S79]
7. Wikipedia on the Binairo/Takuzu EU marks and Binero in France; Picross a Nintendo mark; Nikoli's "sudoku" mark in Japan; the Hidato failed-verification tag → **confirmed**, and two items were upgraded to primary sources. Nintendo's store says "Picross is a trademark of Nintendo". Nikoli's own page says "Sudoku" is "a Nikoli registered trademark in Japan". The Hidato tag reads `{{failed verification|date=April 2026}}`. The registry status of the EU marks itself was **not** checked → [S19][S22][S23][S26][S74][S77][S78]
8. Mastermind: Meirowitz 1970, Invicta since 1971, 1,296 codes, Knuth ≤5; Bulls and Cows ≤7, average 26274/5040 → **confirmed**. Wikipedia supports every item. A node minimax re-implementation solved all 1,296 codes in ≤5 guesses (average 4.476). A greedy Bulls-and-Cows strategy reached a maximum of 7 with an average of 5.268, consistent with the claimed optimum but not a proof of it. Also added: the 2025 Goliath–Hasbro Mastermind agreement → [S31][S32]
9. 6,670,903,752,021,072,936,960 grids; 5,472,730,538 essentially different → **confirmed at the primary source** (Jarvis). The product 9!·72²·2⁷·27,704,267,971 was recomputed and matches → [S75][S18]
10. NP-completeness list and Flood-It → **confirmed**. Each genre's Wikipedia article states NP-completeness, with Kurodoko via Kölker 2012. Primary papers or metadata were checked for Masyu, Tentai Show, Minesweeper (Kaye 2000) and Kurodoko. The arXiv abstract states that Flood-It is NP-hard for c ≥ 3. Numberlink hardness needs a growing number of pairs (added) → [S23]–[S25][S28][S29][S51][S81]–[S84]
11. OEIS is CC BY-SA 4.0 with an attribution form; Wikidata is CC0 → **confirmed** verbatim. OEIS also offers non-share-alike licences "by special arrangement" → [S58][S59]
12. npm licences and the z3-solver size → **confirmed**: logic-solver MIT, seedrandom MIT, graphology MIT, javascript-lp-solver Unlicense, qqwing GPL-2.0, glpk.js GPL-3.0, z3-solver 41,433,186 bytes unpacked. The engineering note was **corrected**: logic-solver is CommonJS and needs the jsDelivr `+esm` build → [S68][S87]
13. LinkedIn rules for Queens, Tango, Zip and Mini Sudoku; Tango on 7 Oct 2024 with 80% next-day return; Pips as NYT's "first original logic puzzle" → **confirmed, with the scope corrected**. The 80% (and 76% after a week) covers all LinkedIn Games since launch, not Tango. The Pips phrase is Creative Boom's (1 Sep 2025) → [S63][S64][S66]
14. NYT Digits beta ended with the last puzzle on 8 Aug 2023 → **confirmed**. The report's inference that "daily arithmetic is riskier" was **corrected**, because NYT called Digits a planned "limited time beta test" and gave no reason for ending it → [S36]
15. Sumplete (3 Mar 2023, Daniel Tait, via ChatGPT) is nearly identical to Summer (2020) and similar to Rullo → **confirmed** (Digital Trends, 9 Mar 2023) → [S62]
16. ZebraLogic (arXiv 2502.01100, ICML 2025) "curse of complexity" → **confirmed**. The abstract and the "Accepted to ICML 2025" comment were both read → [S44]
17. Countdown numbers round → **confirmed**. Added that the contestant chooses how many large tiles (0–4) → [S35]
18. Star Battle (Eendebak, 2003 WPC Arnhem), Tapa (Yürekli, 2007), Statue Park (Mebane, 2011), Aquarium and Doppelblock (Inaba Naoki), Balance Loop (Seshadri, 2015) → **confirmed**. The GMPuzzles rules pages and the puzz.link `history` fields support each item. The correct GMPuzzles Balance Loop URL is `/blog/balance-loop-rules-info/` → [S2][S14]

**Claims chosen by the verifier (licences, trademarks, numbers)**

19. "24 GAME" (Suntex), snippet only → **confirmed and upgraded to H**. USPTO TSDR shows US Reg. No. 3,033,720, LIVE/renewed, owner Suntex International, Inc. → [S34]
20. sudoku-extreme states no licence → **confirmed**. Neither the README nor the Hugging Face API `cardData` has a licence field (only `task_categories`) → [S69]
21. ISS is MIT with "about 60" constraints → **corrected to about 70**, from 74 categorised constraint classes. The MIT licence (2023, sigh) is confirmed → [S13]
22. Friedman's Puzzle Palace has "about 130 families" and no licence → **corrected to about 135** linked family pages. No licence statement was found, which is confirmed → [S10]
23. 2048 "began as a clone of 1024, which itself cloned Threes" → **corrected**. The README says it is a clone of 1024, based on Saming's 2048 (also a clone), and "indirectly inspired by Threes". The MIT licence is confirmed → [S86]
24. Peg solitaire has 23,475,688 reachable positions → **corrected (qualifier)**. The figure counts positions up to rotation and reflection (OEIS A112737). Without symmetry reduction the sum is 187,636,299 (A335656) → [S46][S85]
25. Magic squares: 880 of order 4, 275,305,224 of order 5 → **confirmed** (OEIS A006052) → [S53][S85]
26. 24-game multisets = 1,820 → **confirmed** by recomputation (C(16,4)) → [S33]
27. Kakuro/Cross Sums by Jacob E. Funk, about 1950 (M) → **confirmed and upgraded to H**, because GMPuzzles and Wikipedia agree → [S14][S24]
28. Eulerian trail iff 0 or 2 odd vertices → **corrected (missing condition)**. The figure must also be connected → [S48]
29. Tatham seeds "recreate the same puzzle" → **confirmed, with a caveat added**: seeds are not guaranteed stable across program versions → [S7]
30. Nikoli markets puzzles as "not computer generated clones" → **confirmed** → [S4]
31. Other dates and figures spot-checked and **confirmed**: Killer sudoku first outside Japan in *The Times* (2005); Futoshiki by Tamaki Seto (2001); Survo by Mustonen (April 2006); Zebra Puzzle in *Life International* (17 Dec 1962); "Knights and Knaves" coined by Smullyan (1978); four fours first printed in 1881; about 10,000 letters to *Parade* about Monty Hall; Guess the Correlation reached over 2 million guesses by 1 Feb 2016; Lights Out by Tiger in 1995, solvable from the all-on state on any undirected graph; balance-puzzle bound ½(3ⁿ−3); CTC set up in 2017; Shikaku by Anpuku (1989); Nurikabe in Nikoli issue 33 (March 1991); Light Up's Japanese name *bijutsukan* means "art gallery" → [S16][S20][S27][S28][S30][S38][S40][S42][S43][S54][S55][S57]

**Unverifiable in this session:** the reporter citation 863 F. Supp. 2d 394; whether Hidato is actually registered (the hidato.com page shows no mark); EU registry status of Binairo/Takuzu and French status of Binero (only Wikipedia and Conceptis's ® symbol); whether 26274/5040 is the optimal Bulls-and-Cows average (only consistency was checked); and Knuth's 1976 paper text (the PDF is an image scan, so the bound was checked by simulation instead).

## Gaps

- **Trademark registry checks are incomplete.** TSDR could be read by serial number, but no name search was available in this session. So the owner of record for KENKEN/KENDOKU, any marks on LinkedIn's Queens/Tango/Zip and NYT's Pips, and the EUIPO records for Binairo/Takuzu remain open for `research/legal/`.
- **Search was unavailable.** The WebSearch budget was exhausted and Wikipedia rate-limited (HTTP 429) some pages, so verification relied on known primary URLs. Newer genre lists, such as GMPuzzles' and LMD's newest types, were not re-surveyed.
- **Brief compliance.** The atlas exceeds the 40-mechanic minimum with 65 entries. Many entries, however, lack the explicit "content sources with licences" field the brief asks for: only A1, A3, B1 and E4 have it. The top-15 is a qualitative ranking, without per-factor scores for fun × fit × remix × IP.
- **No device probe.** Generation and SAT-uniqueness timing on low-end phones remains untested (see Open questions 5). The `logic-solver` `+esm` build was smoke-tested only in node, not inside the artifact iframe.
