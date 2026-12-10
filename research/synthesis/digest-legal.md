# Digest: IP, trademarks and licensing for @puzzle

_Source: `research/legal/ip-trademarks-licensing.md` (verified 2026-12-10; "a risk map, not legal advice"). It **supersedes** the IP notes in `research/atlas/*.md` and `research/algorithms/*.md` where they differ. Other reports were read only to find conflicts. § references point into the source. All labels are the source's own:_
- _Confidence: H = primary source read in full; M = interpreted or strong secondary; L = snippet or inference._
- _Registry status: **VR-T** = TSDR status page or full TMview record; **VR-I** = index row only; **SS** = secondary; **UV** = unverified._
- _**clear\***: no live registration of the exact string in classes 9/16/28/41/42 in US, EU, WIPO, UK or JP data. That is a knockout search, not clearance._

_My own inferences are marked [inference]._

## 1. TL;DR

- **Rules are free; presentation and names are not.** Copyright excludes game ideas, titles and methods of play (H). But *Tetris v. Xio* (D.N.J. 2012) granted the owners summary judgment on copyright **and** trade dress against a same-rules, same-look clone (H). Build on familiar mechanics with our own board, palette, art, feedback encoding and layout (§1).
- **Naming formula:** an own coined brand plus a plain genre subtitle (e.g. "Tallow — a cage-math puzzle"). Search it the same day in USPTO and TMview, and log the result. One-word dictionary titles are rarely clean (§2.4, §7).
- **No third-party game names on any text surface,** including `claude:search`, and no "like X" or "X-style" phrasing. A Dutch court held "net als in Memory" infringing (M), and Explore has a trademark report form (§2.3).
- **NYT is the most active enforcer** (H). It holds registered marks for WORDLE, CONNECTIONS, SPELLING BEE (Supplemental), LETTER BOXED, CROSSPLAY, DIGITS and VERTEX. It sent DMCA notices from 2022 to Feb 2026 and won its WORLDLE opposition on 4 Nov 2026. No `-rdle`/`-dle` titles (§2.2, §4).
- **Many familiar names are live marks.** Tatham's LOOPY, SLITHER, BRIDGES, KEEN and UNRULY are other parties' marks, and Sudoku, Kakuro, Slitherlink and Masyu are Nikoli marks **in Japan**. Use the safe-name table (§4.2 below).
- **Six look-and-feel traps** (§7 item 4):
  - the 10×20 well with seven-colour tetrominoes
  - the 5×6 grey/yellow/green grid with the keyboard below
  - the 4×4 grid in four colour bands
  - beige 2048 tiles
  - the 3×3 six-colour cube
  - the 15×15 premium-square board

  For genres with strong trade dress, change the presentation **and** add a new rule.
- **Code:** inline only MIT, BSD, ISC, Apache-2.0, CC0 or Unlicense code, with each notice in a `/*! … */` block plus Credits. Never inline GPL, AGPL, LGPL, EPL, MPL or NC code. Tatham ports need his full notice with all 15 contributors (§5.1).
- **Data and quotes:**
  - Word lists: ENABLE or 12dicts (public domain), or SCOWL with its notice. Never ship lists derived from wordfreq.
  - Quotes: published ≤1930 **and** author died ≤1955; from 1 Jan 2027 the limits are 1931 and 1956 (§5.2–5.3).
- **Fonts and images:** link Google Fonts. An inlined subset needs the OFL notice and a rename if the font has a Reserved Font Name. Use code-drawn art, CC0 or attributed CC BY assets. Notices live **inside** the file, because that is what "Make your own" copies (§5.4–5.6).
- **A tested lint and a 12-item checklist** exist only inside the source markdown (§6–§7). They need extracting; the lint also has coverage gaps (§5 below).

## 2. Hard rules

Naming and text surfaces
1. **NEVER** put a third-party mark in a title, `claude:search` text, thumbnail, description, help, share text, or any "like X" or "X-style" comparison. Run `markHits` on every text surface and review each hit. [TL;DR; §2.3; §7 item 2]
2. **MUST** title every game as an own coinage plus a plain genre subtitle. Search the coinage that day in USPTO Trademark Search and TMview (EM, WO, GB, JP) in classes 9/16/28/41/42, and use it only if there is no live identical or near-identical mark. [§2.4; §7 item 1]
3. **NEVER** coin `-rdle`/`-dle` titles or one-letter variants of a known game. [TL;DR; §2.2; §7 item 1]
4. **NEVER** use Tatham's titles "Loopy", "Bridges", "Keen" or "Unruly" (nor "Slither"). His licence does not grant the names. [§3.4; §5.1; Implications]
5. **MUST NOT** use a single dictionary word as the whole title. MERGE, PEARL, PIPS and CRYPTOGRAM are all someone's mark in some class. [§2.4]
6. **MUST** describe mechanics in plain words for Explore discovery ("slide cars to free the red car"). **NEVER** copy the platform's own `claude:search` example ("a sliding-block puzzle like Rush Hour"). [§2.3; Implications]
7. **MUST** use "Number Place", "Cross Sum" and similar terms in Japan-facing copy. **NEVER** use "Sudoku", "Kakuro", "Slitherlink", "Masyu" or the katakana ナンプレ (a live JP mark of Magazine Magazine Co., 5135960). [§3.4; §7 item 3]
8. **MUST** log the search date, queries and registry results for each title in the repo, and keep a register of cleared titles. [§7 item 12; Implications]

Look and feel
9. **NEVER** reproduce another game's board, palette, piece art or screen layout. Name the closest existing game, then change at least the board proportions, palette, piece and tile art, feedback encoding and screen layout. [TL;DR; §7 item 4]
10. **NEVER** ship any of the six trap combinations in the TL;DR. Also avoid the Minesweeper grey bevel and smiley, the 2048 beige/orange palette, and a 3×3 cube in the standard six colours (use non-standard colours or shapes). [§3.3; §3.5; §7 item 4]
11. **MUST** change the presentation **and** add a new rule for Tetris-, Wordle-, Connections- and 2048-like games. A new name alone is not enough. [Implications]
12. **MUST** change all four elements in a letter-deduction game: the grid shape (not 5×6), the feedback encoding (not grey/yellow/green tiles), the on-screen keyboard layout, and the name. [§4]

Content
13. **NEVER** transcribe a publisher's hand-made puzzles. Puzzles, rule text, clue sets, word-of-the-day answer lists and level packs are generated or written by us. [§1.5; §7 item 5]

Code
14. **MUST** inline only MIT, BSD, ISC, Apache-2.0, CC0 or Unlicense code. Each needs its full notice in a `/*! … */` block plus a Credits line. Check that the `/*!` comments survive minifying. [§5.1; §7 item 6]
15. **NEVER** inline GPL, AGPL, LGPL, EPL, MPL or NC code. Conveying the page conveys the whole work, and in a one-file artifact the file *is* the game. LGPL and MPL are acceptable only as a separate, replaceable script from an allowed CDN; avoid AGPL entirely. [§5.1]
16. **MUST** copy Tatham's whole MIT notice into the file and the Credits panel for any port of his generator or solver code, including "copyright 2004-2024 Simon Tatham" and all 15 contributors. [§5.1; §7 item 6]
17. **MUST** keep Apache-2.0 NOTICE content and mark changed files (M). [§5.1]
18. **NEVER** use apca-w3 (it prohibits commercial use) or @viz-js (it bundles EPL-2.0). Read each package's LICENSE file, not cdnjs metadata. GSAP only with its notices intact. [§5.1]

Data, quotes, fonts, images
19. **MUST** take word lists only from ENABLE, the public-domain 12dicts lists (not 2of12inf or 2+2+3, which follow AGID terms) or SCOWL with its notice. **NEVER** ship wordfreq-derived lists, Spread the Wordlist (CC BY-NC-SA), dwyl, Norvig `count_1w`, TWL06 or SOWPODS. LDNOOBW is OK with CC BY 4.0 attribution. [§5.2; §7 item 7]
20. **MUST** use only quotes published ≤1930 **and** by authors who died ≤1955 (1931/1956 from 1 Jan 2027), with each attribution checked against the primary text. **NEVER** use modern translations or compilations, US 1931–63 non-renewal cases, or living people's quotes. [§5.3; §7 item 8]
21. **MUST** strip the Project Gutenberg header, licence and trademark from PG texts. **NEVER** call the source "Project Gutenberg" in-product beyond a plain citation. [§5.3]
22. **MUST** link Google Fonts with `<link>` or `@font-face`. For an inlined base64 subset, include the copyright line and OFL text (or a link plus the notice) in a comment and in Credits, and rename any family with an RFN (the repo flags Lilita One, Righteous and Lexend). Apache fonts such as Chewy need the Apache notice. [§5.4; §7 item 9]
23. **MUST** make images code-drawn (SVG/canvas), CC0 (Kenney, but **never** its logo), or CC BY with attribution (Twemoji). For Noto, credit Apache for the images and OFL for the font. No logos. [§5.5; §7 item 10]
24. **NEVER** prompt AI image generation with third-party brands, artists or games. [§5.5; §7 item 10]

Credits and process
25. **MUST** provide a Credits panel listing every third-party item with its licence and notice. It must be reachable from the game UI and live inside the file, since an external README does not travel with "Make your own" copies. [§5.6; §7 item 11]
26. **MUST** have a human review titles against the §3 tables even when the lint passes. The lint misses one-letter variants and Japanese-script marks. [§6]

## 3. Key numbers and facts

**Doctrine**
- ***Tetris v. Xio*** (D.N.J. 09-6115, 30 May 2012) (H). Tetris Holding listed 14 allegedly copied elements, including the "10 blocks wide and 20 blocks tall" playfield, the piece colours, the ghost piece and garbage lines. The court held that "The style, design, shape, and movement of the pieces are expression", and called the trade dress elements "arbitrary flourishes".
- ***Spry Fox v. Lolapps*** (2012) (M; the order itself was not retrieved). A reskin with new art can still infringe.
- ***Nova v Mazooma*** [2007] EWCA Civ 219 (H). General game features were "too general to amount to a substantial part".
- **Rubik's (T-601/17, 2019)** (H). The 3D shape mark was cancelled; the word marks survive.
- **Protectable:** rule wording, board and piece art, colour schemes used as identity, screen layouts, animations, sounds, and a publisher's hand-made puzzles. **Free:** rules, scoring, grid sizes as such, generation algorithms, solving techniques and genre conventions (§1.5).
- **Registers** (§2.1; H for definitions, M for legal effect):
  - Nice classes: 9 downloadable software, 16 printed puzzles, 28 games and toys, 41 online games, 42 hosted software.
  - A Supplemental registration lacks the Principal Register's presumptions but can still be sued on.
  - A disclaimer is evidence the word is descriptive or generic.

**NYT and other enforcement (all H)**
- **TTAB, NYT v. Worldle LLC** (Opp. 91291631; non-precedential; decision mailed 4 Nov 2026):
  - The application was SN 97455658, class 42, filed 13 Jun 2022.
  - WORDLE was found "suggestive and thus inherently distinctive" and "strong and well-known", but not famous.
  - Only three third-party "-le" registrations were in evidence (NERDLE, QUORDLE, OCTORDLE).
  - Four years of coexistence without proven confusion did not save the application.
  - Reconsideration was requested on 3 Dec 2026.
- **GitHub DMCA notices** (Flaster Greenberg PC). These are **assertions, not holdings** (M).
  - 2022-04-13
  - 2024-01-24 (×2): "gray, yellow, and green tiles"; cites "7,140,613", a typo for 7,140,643
  - 2024-03-06: copyright Reg. PA0002342355; "the 5x6 grid, green tiles… yellow tiles… and the keyboard directly beneath the grid"
  - 2026-02-12: roguewordle.com
- **NYT US registrations:**
  - WORDLE 7,140,643 (cl. 9, 15 Aug 2023) and 8,007,319 (cl. 41, 4 Nov 2025)
  - CONNECTIONS 7,811,308 (cl. 9/41, 27 May 2025)
  - SPELLING BEE 6,291,357 (Supplemental, cl. 41, 9 Mar 2021)
  - LETTER BOXED 5,827,497
  - CROSSPLAY 8,472,025 (cl. 9, 29 Sep 2026)
  - DIGITS 7,196,391 and 7,196,392
  - VERTEX 6,564,501
- **LinkedIn:** ZIP 8,466,230 (cl. 9/41/42, 29 Sep 2026).
- **Nikoli in Japan:** 数独＼Sudoku 4936155 / 4980699 / 5056856; カックロ＼KAKURO 5056857; スリザーリンク＼SLITHERLINK 5056858; ましゅ＼Masyu 5259550. The 5056856-8 group shows expiry on **22 Jun 2027** unless renewed. Nikoli's KAKURO and NURIKABE filings in the US and EU are abandoned or ended.
- **KENKEN and KENDOKU:** KenKen Puzzle LLC (3,551,731; 3,941,027; 5,146,563; 6,691,905). Gakken holds JP ＫｅｎＫｅｎ Ｐｕｚｚｌｅ/Ｂｌｏｃｋｓ marks.

**Licensing facts**
- Tatham licence page version 20261129.8291b01: MIT, "copyright 2004-2024 Simon Tatham". The 15 contributors are Richard Boulton, James Harvey, Mike Pinna, Jonas Kölker, Dariusz Olszewski, Michael Schierl, Lambros Lambrou, Bernd Schmidt, Steffen Bauer, Lennard Sprong, Rogier Goossens, Michael Quevillon, Asher Gordon, Didi Kohen and Ben Harris (H).
- 2048 code: MIT, "Copyright (c) 2014 Gabriele Cirulli" (H). The "2048" mark is Ubisoft Mobile Games' Supplemental Reg. 5,075,271 (VR-T). The code licence covers neither the mark nor the palette.
- ENABLE (enable1.txt) has 172,819 words per Norvig (H). 12dicts and ENABLE2K are public domain. SCOWL output carries an MIT-like notice; for lists without AU spelling and size ≤80, only the main notice applies (H).
- wordfreq: data CC BY-SA 4.0, code Apache, data "through about 2021", SUBTLEX credit required. The author says a CSV export cannot carry the attribution (H).
- **Public domain** (H): US works from 1930 entered on 1 Jan 2026, and 1931 works follow on 1 Jan 2027. Life+70 countries now include authors who died in 1955; life+50 countries, 1975. Mexico is life+100 (H for the text; how it applies to older authors is L).
- **OFL-FAQ 1.1-update8** (H): @font-face use is fine (2.1); WOFF conversion with unchanged data is not a modification (2.2); **subsetting a webfont is a modification** (2.6).
- **Twemoji** (H): graphics CC BY 4.0, code MIT. A credit in the About page or in the source counts as attribution. **Kenney** (H): CC0, no attribution required.
- **AI art** (M): the US Copyright Office's AI report Part 2 (29 Jan 2025) is background only; its "prompts alone are not authorship" view was not re-read.

**Registry tooling:**
- USPTO: JSON POST to `tmsearch.uspto.gov/prod-stage-v1-0-0/tmsearch` (the `api-v1` path returns 405).
- TSDR: `tsdr.uspto.gov/statusview/sn{serial}`.
- TMview: POST to `/tmview/api/search/results` with a browser User-Agent, Origin and Referer.

## 4. Decisions already made, and recommended defaults

**4.1 Decisions and defaults (§Implications, §7)**
- The skill carries three things as data: the §7 checklist, the §6 lint and the safe-name table. Templates are named from the generic column.
- **Default licence stack:** own code, permissive CDN libraries, public-domain word lists, linked Google Fonts and code-drawn art.
- **Prefer original generators** to Tatham ports.
- **Quotes:** in practice, use authors who died well before 1955 (e.g. before 1900).
- **wordfreq:** offline ranking only (M). The conservative answer is not to ship the ranking (Conflict 6).
- **Still open (owner decision):** @puzzle's own template licence. The options are all rights reserved, MIT, or CC BY.

**4.2 Safe-name table (condensed from §3)**

"Risk" is the risk of the risky name used as a title. Status in brackets is the source's label for the safe name. clear\* labels were confirmed in the US index; EU/UK/WO were spot-checked only for Number Place, Letter Wheel and Cross Sum (verification row 22).

| Avoid (owner; risk) | Use instead [status] |
|---|---|
| Wordle, Worldle, any `-rdle` (NYT; very high) | Own title; describe as "positional letter deduction" |
| Connections (NYT; very high) | Four-Group Sort; no 4×4 grid in four reveal colours |
| Spelling Bee (NYT Supplemental; high for a 7-letter honeycomb game) | Letter Wheel [clear\*]. **Not** "Word Wheel" (Take-Two SN 50130401 pending) |
| Letter Boxed / Crossplay / Digits / Vertex (NYT; high) | Side-Letter Chains [not searched]; Tile-score word builder; Target Number; Shape Connect |
| Strands, The Mini, Pips, Tiles (medium: NYT common-law plus third parties) | Theme Word Hunt; Mini Crossword [clear\*]; Domino Placement |
| Zip (LinkedIn; high) / Tango (medium–high) / Queens (medium, common-law) / Pinpoint, Crossclimb (high) | Number Trail [clear\*]; Binary Puzzle [clear\*]; Star Placement [clear\*]; own titles |
| Scrabble (Hasbro US, Mattel elsewhere; very high) | Tile-score word builder; avoid the 15×15 premium-square board |
| Boggle / Bananagrams / Jumble (high) | Word Grid Hunt ("4×4 letter dice" fine as description); Personal crossword race; Anagram Unscramble |
| Cryptoquip, Cryptoquote (medium) / Cryptogram (medium as a standalone EU title) | Quote Cipher [clear\*]; "… — a cryptogram puzzle" as subtitle |
| Taboo, Balderdash (high) / Hangman (low–medium) / Word Search (low as description) | Forbidden Words; Bluff Definitions; "Guess the word" plus own title; "… — a word search" |
| Words With Friends, Murdle, Quordle, Nerdle, Semantle, Infinite Craft (high) | Own titles |
| Jotto, Lingo (UV; medium) / Mastermind (Hasbro; high) | Bulls and Cows [clear\*]. **Not** "Codebreaker" (Minnesota Public Radio 5,117,209 / 5,112,027) |
| Tetris, Tetrimino (very high plus copyright and trade dress) | Falling Blocks, Line Clear [clear\*] |
| 2048 (Ubisoft Supplemental; high) / Threes (medium) | Merge Tiles [clear\*]; Sum Slide [clear\* per verification row 22] |
| Candy Crush, Bejeweled (very high) | Match Three (no live mark found) |
| Flow Free, Flow, Bridges (Big Duck; high) / Numberlink (JP Nikoli) | Pair Paths [clear\*]. **Not** "Color Link" (EU 019387496, Nov 2026) |
| Minesweeper (medium: Microsoft trade dress; Walmart cl. 28 application approved for publication) | Mine Grid; avoid the grey bevel and smiley |
| Sudoku (low US/EU as genre word; **high JP**) | "a sudoku-style grid" outside Japan; Number Place [clear\*] for Japan-facing text |
| Kakuro (high JP) | Cross Sum [clear\*] |
| Slitherlink, Loopy, Slither (medium) | Fence Loop [not searched]; "edge-loop puzzle" |
| Masyu (high JP) | Pearl Loop (descriptive; "Pearl" alone is crowded) |
| Nurikabe (low–medium) | Islands and Walls [not searched]; not "Islands" alone (US 3,471,364) |
| Hashiwokakero, Hashi (medium) | Island Links [clear\*] |
| KenKen, KenDoku (high) / Calcudoku, Keen (medium) | Cage Math [clear\*]; Mathdoku [clear\*] |
| Picross, Griddlers (high) / Pic-a-Pix (SS) | Picture Logic [clear\*]; "Nonogram" (Dalgety's GB marks expired) |
| Binairo, Takuzu, Unruly (medium–high) | Binary Puzzle [clear\*] |
| Hidato, Numbrix (high) | Number Trail [clear\*] |
| Futoshiki, Unequal (low–medium) | Inequality Grid [not searched] |
| Akari, Light Up / Hitori, Singles (medium) | Lamp Grid [clear\*]; Duplicate Shading [not searched] |
| Star Battle, Shikaku, Heyawake, Fillomino, Norinori, Tents, Towers, Dominosa, Magnets, Galaxies | Usable as genre names [clear\*, low]; still prefer an own title |
| Sokoban (Falcon KK; high) | Box Pusher [clear\*] |
| Rubik's (very high for the name) | Twisty Cube [clear\*] |
| Rush Hour, Traffic Jam (Ravensburger NA; very high) | Lot Escape [clear\*] |
| Memory (high in Benelux/DE, also in "like Memory" comparisons) | Match Pairs [clear\*]; "Concentration" has a pending US cl. 28 application |
| Simon / Battleship / Connect Four / Clue (Hasbro; high) | Echo Sequence [not searched]; **not** "Follow the Lights" (US 5,903,365). Fleet Hunt [clear\*]; Four in a Row [clear\*]; own mystery title |
| Othello (high) / Reversi (medium in EU: Ravensburger EU 004306288) | Flip Discs [not searched] |
| Klotski, Instant Insanity, Tangram (medium) | Sliding Block Escape; Four-Cube Stack; "seven-piece dissection" |
| FreeCell, TriPeaks, Pentominoes, Lights Out, Pipe Mania (low; avoid the formatives) | Free Cells [clear\*]; Lights Off [clear\*] |
| Unblock Me, Infinity Loop, Angry Birds, Monument Valley, GeoGuessr, Sporcle, Lumosity, Puzzle Rush, Advent of Code, Rube Goldberg, GraviTrax, 24 Game, Akinator, 20Q (high) | Own titles. Rube Goldberg's licensing terms forbid unlicensed use |

## 5. Reusable assets inventory

| Asset | Where | Status |
|---|---|---|
| `markHits(text)` → `[{mark, at}]`: 51 `MARKS` entries, with spaces also matching hyphens, underscores or nothing; plus `[rl]dle` coinages (hurdle, curdle and girdle exempt) | Source §6, lines 390–428 | Tested after the verification fix. **Lives only in the markdown**: no repo file defines it, so it must be extracted into the skill or `core/` |
| `creditProblems([{what, license, notice}])`: rejects (A/L)GPL, EPL, MPL, CC BY-NC/ND/SA, Non-Commercial and "All rights reserved"; requires notices for MIT, BSD, ISC, Apache, OFL and CC BY | Same block | Same status. [inference] Its input format can serve as the Credits data format |
| 12-item pre-publish IP checklist | Source §7 (lines 432–454) | Ready to copy into skill references |
| Safe-name table with registry numbers and labels | Source §3.1–3.5 (lines 148–234) | Ready to convert to data. "Not searched" names must be searched before use |
| Tatham MIT notice text and contributor list | Source §5.1; licence page [S17] | Verified (version 20261129.8291b01) |
| Licence-cleared inputs named in the source | ENABLE, 12dicts PD lists, SCOWL (with notice), LDNOOBW (CC BY 4.0), Kenney (CC0), Twemoji (CC BY 4.0), Noto (Apache images / OFL font), Google Fonts (linked) | H, except the Noto split (M) and LDNOOBW (taken from the repo [R9], not re-checked) |
| Registry query recipes | Source [S14]–[S16] | Verified working on 2026-12-10 |

**Lint re-run by this digest** (2026-12-10, `timeout 60 node`, code copied exactly as printed in the source).

| Result | Inputs |
|---|---|
| Flagged | Worldle, Spelling-Bee, SpellingBee, Candy-Crush, Connect 4, Kenken, and Heardle and Mathordle as `-dle` names. Licences: GPLv3, MPL-2.0 and CC BY-SA rejected; missing OFL and CC BY notices reported |
| Skipped correctly | "2048px", "hurdle", "needle", "Falling Blocks — a line-clear puzzle" |
| **Not flagged, though the source calls them risky** | Bridges, Loopy, Keen, Unruly, Semantle, Infinite Craft, Pips, Calcudoku, Word Wheel, Color Link, Follow the Lights, Codebreaker, Sudoku (Japan), and one-letter variants (Wordel, Tetriz). A GSAP licence string also passes unchecked |

[inference] Extend `MARKS` before relying on the lint, with a JP-only list for Sudoku. "Rubik" will also fire on CSS `font-family: 'Rubik'`, a Google font named in `design/visual-art-direction.md`.

## 6. Conflicts and verification corrections

1. **`claude:search` wording.** `platform/capabilities-and-rules.md` §1.9 says: "name the genre and the well-known relatives, for example 'a sliding-block puzzle like Rush Hour'… `[legal]` should decide". Legal §2.3 says that example "should **not** be copied", and `product/creator-growth.md` agrees ("no trademarks"). Legal governs.
2. **Worldle outcome.** `atlas/word-trivia.md` says "outcome unknown". Legal (H) says the opposition was sustained on 4 Nov 2026, with reconsideration pending.
3. **How broad the "-le" ban is.** `atlas/word-trivia.md` ("no '-le' suffix") and `product/creator-growth.md` ban all "-le" names. Legal bans `*rdle`/`*dle`, and its lint matches only `[rl]dle`. [inference] Apply the broader reading to titles.
4. **KenKen owner.** `atlas/logic-math.md` (via Wikipedia) names Nextoy. Legal (TSDR, H) names KenKen Puzzle LLC; the search index still shows Nextoy.
5. **ENABLE count.** The atlas has 172,823 words; Norvig has 172,819. Legal calls the difference "a version or line-count detail".
6. **wordfreq for curation.** Four positions:
   - `atlas/word-trivia.md` D7: "ship the filtered list".
   - Legal's table: "Use only offline, to rank our own PD list, and record that in Credits".
   - Legal's open questions: "conservative answer is 'do not ship the ranking'".
   - `algorithms/word-puzzles.md`: "select with Google Books Ngram (CC BY 3.0) or 12dicts tiers instead".

   Unresolved; take the conservative path.
7. **Google Books Ngram.** `algorithms/word-puzzles.md` calls it the "Best permissive base for frequency scores we ship". Legal never mentions it, and its checklist names only ENABLE, 12dicts and SCOWL. [inference] It is usable only with CC BY attribution in Credits.
8. **GSAP.** Legal §5.1 puts it under "Other non-standard licences: avoid" yet says it is "allowed, but notices must not be removed". `engineering/libraries-and-cdn.md` rates it "maybe" (opt-in per template). The lint ignores it.
9. **Repo code derived from Tatham.** Legal §5.1 says "A port of any generator or solver is a 'substantial portion'". `algorithms/number-latin-square.md` says "port ideas from Tatham, not code". Two repo files describe their own origins:
   - `number-latin-square/cages.js`: "Pipeline (after Tatham's keen.c)"
   - `path-loop-connection-sliding/loop.js`: "follows Tatham's loopy.c / loopgen.c pipeline"

   Neither carries his notice. Whether they are ports or clean reimplementations of free algorithms is undecided.
10. **Share-grid emoji** [inference]. `design/game-feel-and-ux.ux.js` uses 🟩/🟨/⬜ for hit/near/miss by default, while legal §4 says to change grey/yellow/green feedback. The same file offers a 🟧/🟦 `contrast` set, and its own Don't #5 forbids the green/yellow/grey grid. Make the contrast set the default.
11. **More look-and-feel traps.** `algorithms/word-puzzles.md` also forbids "a honeycomb, a yellow→purple tier board, … a dice tray or a 3-per-side square". This is stricter than legal but does not contradict it; add these to the skill's list.
12. **Corrections made in the source's own verification:**
    - The lint's misses were fixed (Worldle, hyphenated and joined names, "Connect 4", "GPLv3"), and an MPL rule was added.
    - "Word Wheel" was replaced by "Letter Wheel".
    - BRIDGES 4,798,914 is a design mark.
    - TMview also needs a browser User-Agent.
    - The "global" quote rule was narrowed (Mexico is life+100).
    - Owners now follow TSDR where the index lags: 2048 is Ubisoft, not Ketchapp; the SUDOKU design marks are PLAYSTUDIOS', not Brainium's; Rush Hour is Ravensburger NA, not Binary Arts.
    - JP marks were added: ナンプレ, ｅ－スリザーリンク and Gakken's KenKen marks.
13. **Unresolved tensions inside the source:**
    - Noto Emoji: the README says Apache for images, but the root LICENSE holds the OFL text. The source says to credit both.
    - OFL-FAQ 1.12 says a subset embedded in a document is allowed; 2.6/2.10 say a subset webfont is a modification. The source follows the stricter reading.

## 7. Open questions and gaps that matter for building and publishing

- **@puzzle's own template licence** is an owner decision; Explore's terms for copies were not reviewed.
- **Limits of clear\*:** EUIPO, the WIPO Brand DB and J-PlatPat were blocked; EU/WO/JP data come via TMview, which can lag; EU/UK/WO were spot-checked for only three names. Search these before use: Side-Letter Chains, Fence Loop, Islands and Walls, Inequality Grid, Duplicate Shading, Echo Sequence, Flip Discs.
- **Not checked:** Pic-a-Pix, Jotto, Lingo, Mafia/Werewolf, Blendoku (4,451,199), I Love Hue, Where's Waldo, the Minesweeper trade dress, and the Nov 2024 Connections cease-and-desist (L).
- **Re-check dates:** the Worldle reconsideration or appeal; Spelling Bee's register (yearly); Nikoli JP renewals (22 Jun 2027); quote cutoffs (1 Jan 2027).
- **wordfreq ranking as a CC BY-SA adaptation** is untested (L).
- **Inlined base64 fonts:** document embed vs webfont is unresolved. [inference] `design/visual-art-direction.md` uses Google's `text=` server-side subsetting via `<link>`; the source does not address it, though it reads as linking (rule 22).
- **Multi-file artifacts** [inference]. The source assumes one-file artifacts, but `platform/types-and-explore.md` recommends multi-file ones. It does not say whether an MPL or LGPL file shipped *inside* the artifact is acceptable; it only approves loading from a CDN.
- **Repo code provenance** (Conflict 9) must be settled before shipping `cages.js` or `loop.js`. [inference] Until then, include the Tatham notice.
- **Roadmap section I items this source does not cover:** moderation of `sample`/`db` user content, leaderboard name privacy, the per-game transparency note, and Turkish word-list licences.
- **Not read:** the Spry Fox order, *SAS Institute* and the AI report body. Google Fonts EU privacy is out of scope.
- **Raised elsewhere:** no case law found on drag-and-drop 8×8 block puzzles (`algorithms/spatial-tile-physics.md`); Trax and Black Path Game names unchecked (`design/procedural-theming.md`).

## 8. Where to read more (source: `research/legal/ip-trademarks-licensing.md`, line numbers)

| Topic | Lines |
|---|---|
| Labels; TL;DR | 5–10; 12–51 |
| §1 copyright limits (statute 57, *Tetris* 65, *Spry Fox* 83, UK/EU and Rubik's 91, practical rule 97) | 55–108 |
| §2 trademarks (registers 112, Worldle 121, comparisons and `claude:search` 139, generic words 144) | 110–146 |
| §3 safe-naming tables (NYT/LinkedIn 156, word 173, video/mobile 190, logic/Nikoli 203, physical 222, repo updates 236) | 148–241 |
| §4 NYT enforcement | 243–264 |
| §5 licensing (code 268, word lists 305, quotes 318, fonts 337, images 350, notices 374) | 266–376 |
| §6 lint; §7 checklist | 378–430; 432–454 |
| Implications; Open questions | 456; 465 |
| Sources S1–S36 and R1–R12; verification log (22 rows) | 486–546; 548–577 |
