# IP, trademarks and licensing for original puzzle games: a risk map for @puzzle

_Scope: copyright versus game mechanics, trademarked puzzle names, NYT enforcement, and licences for code, word lists, quotes, fonts and images, for @puzzle's original English puzzle templates published as Claude artifacts (Claude Explore, "Make your own"). This is a risk map, not legal advice. It consolidates the IP notes scattered across `research/atlas/*.md` and `research/algorithms/*.md` and supersedes them where they differ · Researched 2026-12-10 · Confidence legend: H = primary source read in full and unambiguous; M = primary source with interpretation, or a strong secondary source; L = snippet, inference or background knowledge_

**Verification labels used for every name**
- **VR-T**: verified in a registry status record. That means a USPTO TSDR status page generated on 2026-12-10 [S14], or a full TMview record for EU, WIPO, UK or JP data [S16].
- **VR-I**: verified in a registry search index only. That means a USPTO Trademark Search index row [S15] or a TMview result row [S16]; the status page itself was not opened.
- **SS**: secondary source only (court summary, owner website, news, or an earlier repo file).
- **UV**: unverified.
- **clear\***: the exact string returned no live registration in classes 9, 16, 28, 41 or 42 in the US, EU, WIPO, UK or JP data. That is a knockout search, not clearance. It says nothing about unregistered (common-law) rights.

## TL;DR

- **Mechanics are free; look and feel is not.**
  - US law excludes "any idea, procedure, process, system, method of operation" from copyright [S1].
  - The Copyright Office says game ideas, titles and playing methods are unprotected [S2].
  - But in *Tetris v. Xio* the court gave the Tetris owners summary judgment on both copyright and trade dress. It held "the style, design, shape, and movement of the pieces are expression" [S4] (H).
  - Build new rules on familiar mechanics. Never reproduce another game's board, palette, piece art or screen layout.
- **The New York Times is the most active enforcer in this space.**
  - It holds US registrations for WORDLE (Reg. 7,140,643 and 8,007,319), CONNECTIONS (7,811,308), LETTER BOXED (5,827,497), CROSSPLAY (8,472,025) and others [S14] (H).
  - It has sent GitHub DMCA notices against Wordle clones from 2022 to Feb 2026, claiming copyright in "the 5x6 grid, green tiles… yellow tiles… and the keyboard directly beneath the grid" [S10–S13] (H).
- **"-le" names are risky.**
  - The TTAB sustained NYT's opposition to WORLDLE on 4 Nov 2026. It found WORDLE "suggestive and thus inherently distinctive" and "strong and well-known" [S8] (H).
  - The applicant asked for reconsideration on 3 Dec 2026 [S9] (H).
  - Do not coin `*rdle` / `*dle` titles.
- **SPELLING BEE is registered, but only on the Supplemental Register** (Reg. 6,291,357, class 41) [S14] (H). It is still not a safe title for a honeycomb word game.
- **"Sudoku" is generic in the US and EU registers but a Nikoli trademark in Japan.**
  - In the US, PLAYSTUDIOS' SUDOKU design mark disclaims the word (Reg. 6,333,043) [S14] (H).
  - In Japan, Nikoli holds 数独 and 数独＼Sudoku in classes 9, 16, 28 and 41 [S16] (H).
  - Nikoli also holds カックロ＼KAKURO, スリザーリンク＼SLITHERLINK and ましゅ＼Masyu in Japan [S16] (H).
- **KENKEN is a live US mark** of KenKen Puzzle LLC (Reg. 3,551,731, 3,941,027 and 5,146,563), and so is KENDOKU (6,691,905) [S14] (H). This settles the repo's open question about the owner.
- **Many classic and genre names are live game-class registrations (all VR-T [S14]):** TETRIS (Tetris Holding); 2048 (Ubisoft, Supplemental Reg. 5,075,271); CANDY CRUSH (King); FLOW FREE, FLOW and BRIDGES (Big Duck Games); RUSH HOUR and TRAFFIC JAM (Ravensburger North America); MASTERMIND, BOGGLE, SCRABBLE (US), SIMON, CONNECT FOUR and BATTLESHIP (Hasbro); RUBIK'S CUBE (Spin Master); PICROSS (Nintendo); SOKOBAN (Falcon KK); HIDATO; NUMBRIX; GRIDDLERS; ZIP (LinkedIn); MEMORY (Ravensburger); OTHELLO (MegaHouse).
- **Tatham's renamed titles are not automatically safe:**
  - LOOPY (Reg. 5,452,181, class 28), SLITHER (5,090,536, class 9) and BRIDGES (4,414,889, class 9) are other parties' registrations [S14].
  - KEEN has game-class marks owned by Keen Games GmbH [S15].
  - UNRULY is registered in the EU and UK [S16].
- **Safe pattern:** an original brand title plus a descriptive genre subtitle, e.g. "Cage Math", "Number Place", "Binary Puzzle", "Picture Logic", "Number Trail", "Box Pusher", "Bulls and Cows", "Letter Wheel", "Falling Blocks", "Merge Tiles". All of these were clear\* on 2026-12-10 [S15][S16].
- **Never put a third-party mark in a title, `claude:search` text, thumbnail, description or "like X" comparison.** Explore has a copyright and trademark report form, and a Dutch appeal court held "net als in Memory" infringing [R6] (M).
- **Code licences:**
  - Inline only permissive code (MIT, BSD, ISC, Apache-2.0, CC0/Unlicense), and keep each notice in a `/*! … */` block plus an About/Credits panel.
  - GPL code inlined into one HTML file makes the entire page subject to GPL [S19] (M).
  - MPL-2.0 is "file-level" copyleft, but in a one-file artifact the file *is* the game, so inlined MPL code puts the whole page under MPL. Treat it like GPL for inlining [S35] (added in verification; M).
  - A port from Tatham's collection must carry his full MIT notice, including the 15 named contributors [S17] (H).
- **Data licences:**
  - ENABLE and 12dicts are public domain; SCOWL output needs its MIT-style notice [S22] (H).
  - wordfreq data is CC BY-SA 4.0, so do not ship lists derived from it [S23] (H).
- **Quotes:** for a global audience, use only text published in 1930 or earlier **and** by an author who died in 1955 or earlier. Both cutoffs advance by one year on 1 Jan 2027 [S26–S29] (H). This covers the US and life+70 countries; a few countries protect longer (Mexico: life + 100 years [S36]), so "global" here means "US + life+70", not every jurisdiction (added in verification; M).
- **Fonts:**
  - Linking Google Fonts is fine [S21].
  - An inlined base64 subset counts as a modification. It needs the OFL notice and a rename if the font has a Reserved Font Name [S20][S21] (H).
- **Images:** draw them in code (SVG/canvas), or use CC0 assets (Kenney [S33]). Twemoji graphics need CC BY 4.0 attribution [S31] (H).

## Findings

### 1. Where copyright stops in a puzzle game

**1.1 The US statutory line.**
- 17 U.S.C. §102(b): "In no case does copyright protection for an original work of authorship extend to any idea, procedure, process, system, method of operation, concept, principle, or discovery" [S1] (H).
- The Copyright Office's games guidance:
  - "The idea for a game is not protected by copyright. The name or title given to the game and the methods for playing it are not protected by copyright."
  - However, "text describing the rules" and "graphic art" may be registered [S2] (H).
- Circular 33 adds that names, titles and short phrases are not copyrightable but "may be protectable under federal or state trademark laws" [S3] (H).
- So the name is a trademark question, the rules are free, and the presentation is copyright.

**1.2 *Tetris Holding v. Xio Interactive* (D.N.J., No. 09-6115, Opinion filed 30 May 2012, Wolfson J.) [S4] (H).** This is the case that defines the danger zone.

*What happened*
- Xio's "Mino" kept the rules of Tetris and copied its presentation.
- Tetris Holding listed 14 allegedly copied elements. They included:
  - "Seven Tetrimino playing pieces made up of four equally-sized square[s]"
  - "The bright, distinct colors used for each of the Tetrimino pieces"
  - "A tall, rectangular playfield (or matrix), 10 blocks wide and 20 blocks tall"
  - the ghost ("shadow") piece and garbage lines.

*What the court held*
- It restated that "The game mechanics and the rules are not entitled to protection".
- But it found "the overall look and feel of the two games is identical" and that "The style, design, shape, and movement of the pieces are expression".
- Xio's own expert admitted there was an "almost unlimited number" of ways to design the pieces and board.
- The court granted summary judgment for Tetris Holding on copyright **and** on trade dress. It treated the trade dress elements as "arbitrary flourishes" that had nothing to do with why the game works.

*For @puzzle:* "same rules" is defensible; "same rules and it looks the same" is not. The risky combination is the 10×20 well, seven-colour tetrominoes, ghost piece and garbage rows in the familiar layout.

**1.3 *Spry Fox v. Lolapps* (W.D. Wash. No. 2:12-cv-00147, Judge Richard A. Jones) [S5] (M, secondary).**
- The court refused to dismiss Spry Fox's copyright claim against *Yeti Town*, a reskin of *Triple Town*.
  - "A snowfield is not so different from a meadow, bears and yetis are both wild creatures".
  - A court "must focus on what is similar, not what is different".
- The case settled in October 2012, with Spry Fox receiving the Yeti Town IP.
- I could not retrieve the order PDF itself (Wikimedia returned HTTP 429, GovInfo and RECAP 404, Justia 403). The quotes come from the Wikipedia article's quotation of the order.
- Lesson: a reskin that keeps the same structure, progression and screen grammar can still infringe, even with new art.

**1.4 UK/EU.**
- *Nova Productions v Mazooma Games* [2007] EWCA Civ 219 held that a game's general features were "too general to amount to a substantial part" of the program.
- It quoted the Software Directive: "Ideas and principles which underlie any element of a computer program… are not protected by copyright under the Directive" [S6] (H).
- The CJEU *SAS Institute* ruling (C-406/10) is commonly cited for the same principle. Curia pages were JavaScript-only here, so I did not read it (M, background).
- The Rubik's Cube shape mark shows the trademark side of the same logic. The General Court confirmed its cancellation (T-601/17, 24 Oct 2019) because the cube's essential characteristics are "necessary to obtain the technical result consisting of the rotating capability" [S7] (H). The *word* marks survive (§3.5).

**1.5 Practical rule.**
- **Free to use:** rules, scoring formulas, grid sizes as such, generation algorithms, solving techniques and genre conventions.
- **Protectable:**
  - rule-book wording
  - board and piece art
  - colour schemes used as identity
  - particular screen layouts
  - animations
  - sounds
  - the puzzle *instances* a publisher has hand-made, by originality
- Nikoli markets its puzzles as hand-made, "not computer generated clones" [R3]. Copying a publisher's specific puzzles is copying content, not a mechanic.
- **Protectable by trademark:** names, logos and distinctive trade dress.

### 2. How trademarks bite puzzle names

**2.1 What the registers mean** [S14][S15] (H for the definitions in the records; M for the legal effect).
- **Nice classes:** 9 = downloadable software; 16 = printed puzzles; 28 = games and toys; 41 = online games and entertainment; 42 = hosted software.
- **Principal Register:** marks considered distinctive.
- **Supplemental Register:** marks considered merely descriptive when registered (e.g. SPELLING BEE, 2048).
  - A Supplemental registration does not carry the Principal Register's presumptions of validity.
  - The owner can still sue under it, and under common-law rights.
- **Disclaimers** mark words that are not claimed apart from the whole: "SUDOKU" in PLAYSTUDIOS' mark, "THREES" in Sirvo's "3 THREES!", "LETTER" in LETTER BOXED, "Cube" in RUBIK'S CUBE.
  - A disclaimer is good evidence that the office considered the word descriptive or generic for those goods.

**2.2 The Worldle decision is the clearest current signal** [S8][S9] (H).

*Case details*
- *The New York Times Company v. Worldle LLC*, Opposition No. 91291631, TTAB. Final decision mailed 4 Nov 2026; non-precedential; opinion by Judge Casagrande.
- The application was SN 97455658, WORLDLE, class 42, filed 13 Jun 2022, by a pro se applicant.

*Findings*
- The Board found WORDLE "suggestive and thus inherently distinctive".
- It found WORDLE "strong and well-known", while declining to call it famous ("we do not feel confident enough to find that WORDLE is a famous mark").
- The applicant argued that many puzzle names end in "-le". Only three third-party registrations were in evidence (NERDLE, QUORDLE, OCTORDLE), and the argument "move[d] the needle little".
- Four years of coexistence without evidence of actual confusion did not save the application.
- "Decision: We sustain the Notice of Opposition."
- The applicant requested reconsideration on 3 Dec 2026.

*Lesson*
- A one-letter variation on a strong puzzle mark, for overlapping services, loses even where no confusion has been shown.
- A separate opposition by MPL Ventures, 91289673, was dismissed with prejudice on 6 Mar 2025 [S9] (H). That is a procedural outcome, not a merits ruling.

**2.3 Comparison phrases.** The repo's spatial-memory atlas records a Dutch appeal ruling: Amsterdam Court of Appeal, 23 May 2017, ECLI:NL:GHAMS:2017:1952. It held that describing a game as "net als in Memory" ("just like in Memory") infringed Ravensburger's Benelux MEMORY mark [R6] (M; not re-read this session).
- US nominative fair use may protect some comparisons.
- But the EU risk, and the Explore report form for "Copyright and trademark reasons" [R11], make "like Rush Hour" or "Wordle-style" text a bad trade for @puzzle.
- The platform's own `claude:search` example ("a sliding-block puzzle like Rush Hour") [R11] should **not** be copied.

**2.4 Generic words are often someone's mark in some class.** Single common words show up as registrations in unrelated or adjacent classes (all VR-I [S15][S16]): MERGE (Merge Labs, class 9); PEARL, RANGE, SLANT, TRACKS (various owners); PIPS (BBC, Reg. 6,214,281, classes 9/41); HANGMAN (JP class 28; US class 41); CRYPTOGRAM (EU 018954005, Joyteractive, classes 9/42); REVERSI (EU 004306288, Ravensburger AG, class 28); COLOR LINK (EU 019387496, Happy Games, class 9, registered 8 Nov 2026). A one-word title is therefore rarely "clean". The defensible pattern is:
- an **own coined brand** (searched before use), plus
- a **descriptive subtitle** that names the genre in plain words (e.g. "Tallow — a cage-math puzzle").

### 3. Registry results and the safe-naming table

The searches were run on 2026-12-10 against two sources:
- the USPTO Trademark Search index [S15], with TSDR status pages [S14]
- TMview [S16], covering EUIPO (EM), WIPO Madrid (WO), UK IPO (GB) and JPO (JP) data

In the tables, "Risk" means the risk of using that word as a **title**.

#### 3.1 New York Times and LinkedIn games

| Risky name | Registry facts (owner; reg. no.; class) | Label | Risk | Safe generic name |
|---|---|---|---|---|
| Wordle | NYT. US 7,140,643 (cl. 9, 15 Aug 2023) and 8,007,319 (cl. 41, 4 Nov 2025). Applications 97510050 (cl. 28) and 98106712 (multi-class) suspended. EU 018651261 (cl. 41) and 018907772 (multi-class). UK 3,749,710, 3,753,162 and more. Copyright Reg. PA0002342355 cited in DMCA [S12] | VR-T (US), VR-I (EU/UK) | Very high | Positional Letter Deduction. Own title, no `-rdle` |
| Worldle / any `-rdle` | NYT opposition sustained 4 Nov 2026 [S8] | VR-T | Very high | Own title |
| Connections | NYT. US 7,811,308 (cl. 9/41, 27 May 2025, standard characters); design Reg. 7,612,938; WO 1864716 (figurative, cl. 9/41) | VR-T / VR-I | Very high | Four-Group Sort (avoid a 4×4 sixteen-tile grid in four reveal colours) |
| Spelling Bee | NYT. US 6,291,357, **Supplemental**, cl. 41 (9 Mar 2021). FremantleMedia application 99125044 (cl. 28/41) pending | VR-T | High as a title for a 7-letter honeycomb game | Letter Wheel (clear\*). Not "Word Wheel": Take-Two filed DAILY WORD WHEEL BY WORDS WITH FRIENDS on 25 Sep 2026 (SN 50130401, cl. 9/41, pending) [S15] (added in verification) |
| Letter Boxed | NYT. US 5,827,497 (cl. 41; "LETTER" disclaimed) | VR-T | High | Side-Letter Chains (not searched) |
| Crossplay | NYT. US 8,472,025 (cl. 9, 29 Sep 2026); WO 1907805 (cl. 9/41, designates the EU) | VR-T / VR-I | High | Tile-score word builder |
| Digits, Vertex | NYT. DIGITS 7,196,391 and 7,196,392 (cl. 41); VERTEX 6,564,501 (cl. 41) | VR-T | High | Target Number; Shape Connect |
| Strands, The Mini, Pips, Tiles | No live NYT US filing found. EU STRANDS belongs to Strands Inc (cl. 9/41). PIPS belongs to the BBC (US 6,214,281) and others | VR-I | Medium (NYT common-law, plus third parties) | Theme Word Hunt; Mini Crossword (clear\*); Domino Placement |
| Zip | LinkedIn. US 8,466,230 (cl. 9/41/42, 29 Sep 2026) | VR-T | High | Number Trail (clear\*) |
| Tango | LinkedIn. Application 98778548 suspended; WO 1852711 designates the EU | VR-T / VR-I | Medium–high | Binary Puzzle (clear\*) |
| Queens | No LinkedIn mark found | VR-I (absence) | Medium (common-law) | Star Placement (clear\*) |
| Pinpoint, Crossclimb | LinkedIn. US 7,699,357; 7,869,318 | VR-T | High | Own titles |

#### 3.2 Word-game classics

| Risky name | Registry facts | Label | Risk | Safe generic name |
|---|---|---|---|---|
| Scrabble | Hasbro, US 1,136,336 (cl. 28) and 7,951,574 (cl. 41, 2025). Outside the US and Canada, Mattel (EU 000401737, UK); JP Mattel / J.W. Spear | VR-T / VR-I | Very high (also avoid the 15×15 premium-square board) | Tile-score word builder |
| Boggle | Hasbro, US 2,861,030 (cl. 28); EU 008204703 (cl. 9/28); UK 1080398 | VR-T / VR-I | High | Word Grid Hunt; "4×4 letter dice" is fine as description |
| Bananagrams | Moose Creative Management, US 3,055,926 (cl. 28), 4,256,814 (cl. 16), design 4,271,356; UK marks | VR-T / VR-I | High | Personal crossword race |
| Words With Friends | Zynga, US 4,348,670 | VR-I | High | — |
| Jumble | Tribune Content Agency, US 4,211,012 (cl. 28), 4,022,096 (cl. 16), 2,304,764 (cl. 41) | VR-T | High | Anagram Unscramble |
| Cryptoquip / Cryptoquote | No CRYPTOQUIP records. CRYPTOQUOTE: WO 1735706 (Severex). King Features usage [R2] | VR-I / SS | Medium | Quote Cipher (clear\*) |
| Cryptogram | EU 018954005 and WO 1850706 (Joyteractive, cl. 9/42); UK cl. 9 marks | VR-I | Medium for a standalone EU title; fine as a descriptive word | "… — a cryptogram puzzle" |
| Taboo, Balderdash | TABOO: GB 1427286 (Hasbro UK); US 5,657,028 (Hersch, slot machines). BALDERDASH: US 1,348,283 (Mattel) | VR-I / VR-T | High | Forbidden Words; Bluff Definitions |
| Hangman | JP 6294705 (cl. 28); US class 16/41 marks in other fields | VR-I | Low–medium | "Guess the word" plus own title |
| Word Search | PLAYSTUDIOS design mark 6,333,044 disclaims "WORD SEARCH" | VR-T | Low as description; avoid as the sole title | "… — a word search" |
| Murdle, Quordle, Nerdle, Semantle, Infinite Craft | US 7,526,940 (A Red Herring); 7,284,689 (Merriam-Webster); 7,167,084 (Nerdlegame); SN 98340434 (MPL Ventures, cl. 42); 7,921,782 (Neal.fun) | VR-T (first three) / VR-I | High | Own titles |
| Jotto, Lingo | Not re-checked here; earlier atlas notes [R2] | UV | Medium | Bulls and Cows (clear\*) |

#### 3.3 Video-game and mobile classics

| Risky name | Registry facts | Label | Risk | Safe generic name |
|---|---|---|---|---|
| Tetris, Tetrimino | Tetris Holding, US 1,657,499 (cl. 28, 1991), 2,362,238 (cl. 9), 4,592,985 (music) and more. EU 002283109, 018675625 and others; JP 6408691 and 6716216. No TETRIMINO registration found, but the owner claims the term ("Tetriminos are trademarks") [R10] | VR-T / VR-I / SS | Very high, plus copyright and trade dress [S4] | Falling Blocks, Line Clear (clear\*). Avoid the 10×20 well, the seven-colour tetromino set, ghost piece and garbage rows *together* |
| 2048 | Ubisoft Mobile Games, US 5,075,271, **Supplemental**, cl. 9 (1 Nov 2016; registrant Ketchapp, which the search index still shows; TSDR shows Ubisoft Mobile Games SARL as current owner, Section 8 accepted 9 May 2023; added in verification); EU 014175889. The code is MIT: "Copyright (c) 2014 Gabriele Cirulli" [S34] | VR-T / VR-I | High as a title, even though the code is MIT | Merge Tiles (clear\*). Avoid the 4×4 beige/orange palette |
| Threes | Sirvo's mark is "3 THREES!" (design, US 4,973,786, cl. 9) with **"THREES" disclaimed**. Its plain THREES application 86222160 was abandoned. JP "ThreeS" belongs to Sansei R&D (pachinko) | VR-T / VR-I | Medium (trade dress and copyright on the art) | Sum Slide |
| Candy Crush, Bejeweled | King: US 4,535,715 (cl. 9/25/41), EU 011106713, WO 1177239. Bejeweled: EA | VR-T / VR-I | Very high | Match Three (no live mark found) |
| Flow Free, Flow, Bridges | Big Duck Games: FLOW FREE 4,320,256 and 4,816,737; FLOW 4,395,937 and 5,169,157; BRIDGES 4,414,889 and 4,798,914, both cl. 9 **design** marks containing the word (corrected in verification: 4,798,914 is also a design mark, not standard characters); WO 1238686 designates EU and JP. Also BRIDGES 4,390,270 (The Math Learning Center, standard characters, cl. 16/28 math manipulatives) | VR-T | High. This also blocks Tatham's "Bridges" | Pair Paths (clear\*). Not "Color Link": EU 019387496 (cl. 9, Nov 2026) |
| Unblock Me, Infinity Loop | US 4,087,483 (Kiragames); 5,468,519 | VR-I | High | Own titles |
| Minesweeper | Older marks cancelled or abandoned. Walmart application SN 50235150 (cl. 28) approved for publication | VR-I | Medium (Microsoft trade dress; pending mark) | Mine Grid (no game-class mark found). Avoid the grey bevel and smiley |
| Angry Birds, Monument Valley, GeoGuessr, Sporcle, Lumosity, Puzzle Rush | Live marks of Rovio, ustwo, GeoGuessr AB, Sporcle, Lumos Labs and Chess.com / Game Insight | VR-I | High | — |

#### 3.4 Logic-genre names (Nikoli and others)

| Risky name | Registry facts | Label | Risk | Safe generic name |
|---|---|---|---|---|
| Sudoku | **JP (Nikoli):** 数独 3327502 (cl. 16); 数独＼Sudoku 4936155 (cl. 9), 4980699 (cl. 28/41), 5056856 (cl. 41). **US:** no live word mark; PLAYSTUDIOS design marks 6,333,043 and 6,708,452 disclaim "SUDOKU"; many applications abandoned. **EU:** Keesing word mark ended; figurative mark (cl. 16) remains | VR-I (JP), VR-T (US) | Low in US/EU as a genre word; **high in Japan** | "Number Place" (clear\*) for Japan-facing text; "a sudoku-style grid" elsewhere. Do not use the katakana short form ナンプレ: it is a live JP mark of Magazine Magazine Co. (5135960, cl. 16); ナンバープレース filings are all expired or ended [S16] (added in verification). Note: TMview lists Nikoli's 5056856/5056857/5056858 as due to expire 22 Jun 2027 unless renewed; re-check then |
| Kakuro | JP Nikoli カックロ 3089321 (cl. 16), 3225932 (cl. 9); カックロ＼KAKURO 5056857 (cl. 41). US Nikoli applications 78761060 and 78761064 abandoned; EU Nikoli mark ended | VR-I | Low US/EU; high JP | Cross Sum (clear\*) |
| Slitherlink, Loopy, Slither | JP Nikoli スリザーリンク 3089299 / 3225934; SLITHERLINK 5056858 (cl. 41); also ｅ－スリザーリンク 6749139 (cl. 42, 2023; added in verification). US LOOPY 5,452,181 (AMA Trading, cl. 28 board games; a design mark containing the word); SLITHER 5,090,536 (Lowtech Studios, cl. 9, standard characters) | VR-I / VR-T | Medium | Fence Loop (not searched); "edge-loop puzzle" |
| Numberlink, Masyu | JP Nikoli ナンバーリンク 4045374 / 4054544; ましゅ＼Masyu 5259550 (cl. 16/41). Nothing found in US/EU | VR-I | Low US/EU; high JP | Pair Paths; Pearl Loop (descriptive; "Pearl" alone is crowded) |
| Nurikabe | JP ぬりかべ belongs to Toei Animation and Mizuki Production (the yokai), not Nikoli. Nikoli's US applications 85234495 and 85234511 abandoned | VR-I | Low–medium | Islands and Walls (not searched). Not "Islands" alone: US 3,471,364, cl. 41 |
| Hashiwokakero / Hashi | EU 018205019 HASHI (Nürnberger-Spielkarten-Verlag, cl. 28); UK equivalent. BRIDGES: Big Duck (above) | VR-I | Medium | Island Links (clear\*) |
| KenKen, KenDoku, Calcudoku, Keen | KenKen Puzzle LLC: US 3,551,731, 3,941,027, 5,146,563; KENDOKU 6,691,905 (the search index still shows Nextoy, LLC on the three KENKEN rows; TSDR shows KenKen Puzzle LLC). WO 995060 (Nextoy) designates only GR, NO, SG and TR. JP: Gakken Holdings holds ＫｅｎＫｅｎ Ｐｕｚｚｌｅ 5233016 and ＫｅｎＫｅｎ Ｂｌｏｃｋｓ 5233015 (cl. 16/28) [S16] (added in verification). CALCUDOKU: ES M2858025 (cl. 16). KEEN: Keen Games GmbH design marks (cl. 9/28/41) | VR-T / VR-I | High (KenKen); medium (Calcudoku, Keen) | Cage Math (clear\*); "Mathdoku" also clear\* |
| Picross, Griddlers, Hanjie, Pic-a-Pix | Nintendo: US 6,077,332 (cl. 9/41); EU 006178545; WO 1512985; JP 5106213, 6332721. GRIDDLERS: Severex, 6,443,578 (cl. 9/41/42). HANJIE: unrelated packaging mark only. Pic-a-Pix (Conceptis) per repo [R4] | VR-T / VR-I / SS | High (Picross, Griddlers) | Picture Logic (clear\*); "Nonogram" (Dalgety's GB marks expired) |
| Binairo, Takuzu, Unruly | BINAIRO: US 3,968,801 (De Schepper; partial §71); EU 008217754. TAKUZU: EU 011842028 (RCIJ, cl. 16/28/41); FR 3406790. UNRULY: EU/UK registrations (ad-tech; one GB cl. 41); new US applications in cl. 28 and cl. 9/41 | VR-T / VR-I | Medium–high | Binary Puzzle (clear\*) |
| Hidato, Numbrix | HIDATO: Doo-Bee Toys & Games, 3,623,342. NUMBRIX: Athlon Sports, 3,652,773 and 3,767,787 | VR-T | High | Number Trail (clear\*) |
| Futoshiki, Unequal | FUTOSHIKI: WO 917117 (Keesing; designates FR only). UNEQUAL: US marks of INC International (cl. 16/21; cl. 9 design) | VR-I | Low–medium | Inequality Grid (not searched) |
| Akari / Light Up, Hitori / Singles | AKARI: Toyota JP (cl. 7/9/11/28) and others. LIGHT UP: GB figurative (cl. 11/28); US LightUpToys (cl. 28). SINGLES: US 4,762,929 (cl. 28) | VR-I | Medium | Lamp Grid (clear\*); Duplicate Shading (not searched) |
| Star Battle, Shikaku, Heyawake, Fillomino, Norinori, Tents, Towers, Dominosa, Magnets, Galaxies | No live game-class marks found (GALAXIES: EU cl. 35/42 only) | clear\* | Low | Usable as genre names; still prefer an own title |
| Sokoban | Falcon KK: US 7,433,930 (cl. 9, 2 Jul 2024); JP 4723634; WO 970328 | VR-T / VR-I | High | Box Pusher (clear\*) |

#### 3.5 Physical games and toys

| Risky name | Registry facts | Label | Risk | Safe generic name |
|---|---|---|---|---|
| Rubik's / Rubik | Spin Master Toys UK: RUBIK'S CUBE 1,242,974 (cl. 28; "Cube" disclaimed); RUBIK'S 8,200,395 (2026) and many more; RUBIK EU 004170775. The EU 3D shape mark was cancelled [S7] | VR-T / VR-I | Very high for the name; medium for a 3×3 six-colour render | Twisty Cube (clear\*); use non-standard colours or shapes |
| Rush Hour, Traffic Jam | Ravensburger North America (ThinkFun line): RUSH HOUR 2,092,212 (cl. 28), 3,772,022 (cl. 9), 7,680,705 (cl. 41); TRAFFIC JAM 2,502,360 (cl. 28 "manipulable puzzles"); EU 006155626; WO 918948 and 1659961 | VR-T | Very high | Lot Escape (clear\*) |
| Mastermind | Hasbro: US 1,002,896 (cl. 28); EU 011476827 and 000267146; several UK marks. JP 4361242 (Invicta). BBC holds UK MASTERMIND (quiz) | VR-T / VR-I | High | Bulls and Cows (clear\*). Avoid the one-word "Codebreaker" (Minnesota Public Radio, US 5,117,209 / 5,112,027) |
| Memory | Ravensburger: US 2,894,970 (cl. 28 card matching games); BX 38328; DE 39933598 | VR-T / VR-I | High in Benelux and DE, also for "like Memory" comparisons [R6] | Match Pairs (clear\*). "Concentration" has a pending US cl. 28 application |
| Simon, Battleship, Connect Four, Clue | Hasbro: 1,211,692; 2,659,228 (cl. 9); 1,009,552; 4,044,771 | VR-T | High | Follow the Lights is *not* clear (US 5,903,365, cl. 41); use Echo Sequence (not searched); Fleet Hunt (clear\*); Four in a Row (clear\*); own mystery title |
| Othello / Reversi | OTHELLO: MegaHouse, 1,055,196. **REVERSI: EU 004306288 (Ravensburger AG, cl. 28)** | VR-T / VR-I | High; medium for "Reversi" in the EU | Flip Discs (not searched) |
| Klotski, Instant Insanity, Tangram | KLOTSKI: Lianyungang Huarong Road Trading (US cl. 28, plus cl. 16 and 20). INSTANT INSANITY: Winning Moves (cl. 28). TANGRAM: Tangram Factory 5,048,103 (cl. 28) | VR-I | Medium | Sliding Block Escape; Four-Cube Stack; "seven-piece dissection" |
| FreeCell, TriPeaks, Pentominoes, Lights Out, Pipe Mania / Pipe Dream | No live plain-word game marks. FREECELL DELUXE (Murka) and SOLITAIRE TRIPEAKS-formative marks are live. PENTOMINOES (Golomb) cancelled. Pipe Mania / Pipe Dream game marks cancelled or abandoned | VR-I | Low (avoid the formatives) | Free Cells (clear\*); Lights Off (clear\*) |
| Advent of Code, Rube Goldberg, GraviTrax, 24 Game, Akinator, 20Q | Wastl 5,798,920 ("CODE" disclaimed); Rube Goldberg Inc. 6,725,012 (cl. 28); Ravensburger 5,435,526; Suntex 3,033,720; Elokence 6,430,444; 20Q.net 3,769,284 | VR-T (GraviTrax VR-I) | High | Own titles. Rube Goldberg's licensing terms forbid unlicensed use [R5] |

**Updates to the repo files.**
- **"24 GAME" atlas entry** [R3]: confirmed.
- **GRAVITRAX** [R5]: upgraded from snippet to VR-I.
- **"KENKEN owner open" question** [R3]: resolved. The owner of record is KenKen Puzzle LLC.
- **"Nikoli names outside Japan unverified"** [R3]: resolved for US/EU. Nikoli's KAKURO and NURIKABE filings there are abandoned or ended, and no live Slitherlink, Numberlink or Masyu marks were found outside Japan.
- **Pic-a-Pix, Jotto, Lingo, Mafia/Werewolf and Where's Waldo (DreamWorks; VR-I):** still need a direct check before any use.

### 4. NYT enforcement history (primary documents)

**DMCA notices in the github/dmca repository** (cloned head of 9 Dec 2026, all filed by Flaster Greenberg PC):
- **2022-04-13** [S10]: targeted a Wordle archive. It relied on the 24 Jan 2022 acquisition, which included "common-law trademark rights… the copyright in the game, and the trade dress" (H).
- **2024-01-24**, two notices [S11]:
  - Targeted github.io clones.
  - They cite "U.S. Reg. No. 7,140,613". That is a typo for 7,140,643; the notices also cite UK 3,749,710 and 3,753,162, EU 18651261, and pending 97/248,806 and 97/510,050.
  - They state "The layout and color scheme (gray, yellow, and green tiles) are identical" (H).
- **2024-03-06** [S12]: targeted cwackerfuss/react-wordle and its fork network. It cites copyright Reg. PA0002342355 and claims protection for "the 5x6 grid, green tiles to indicate correct guesses, yellow tiles… and the keyboard directly beneath the grid". It calls the owner "a bad actor" for removing Wordle references only partly (H).
- **2026-02-12** [S13]: against roguewordle.com: "The layout, color scheme, and gameplay are identical" (H).

**TTAB:** WORLDLE opposition sustained on 4 Nov 2026; reconsideration requested on 3 Dec 2026 [S8][S9] (H).

**Reading these:**
- NYT's copyright claims to the grid, the colours and the keyboard placement are **assertions in takedown notices, not court holdings** (M).
- Under *Tetris v. Xio* [S4], a combination of such elements can count as protected expression when copied wholesale.
- Practically, a letter-deduction game avoids trouble if it changes:
  - the grid shape (not 5×6)
  - the feedback encoding (not grey/yellow/green tiles)
  - the on-screen keyboard layout
  - the name
- The atlas reports a Nov 2024 cease-and-desist to a Connections helper site. That claim is still unverified [R2] (L).

### 5. Licensing rules

**5.1 Code inlined into a single HTML file**

**Permissive licences (MIT, BSD, ISC, Apache-2.0, CC0, Unlicense): OK.**
- MIT requires "The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software" [S18] (H).
- In a one-file artifact that means a `/*! … */` comment block holding the notice next to the code, plus a Credits line.
- Minifiers usually keep `/*!` comments by default (M). Check after minifying.
- Apache-2.0 also requires keeping NOTICE content and marking changed files (M, background).

**GPL-3.0: do not inline.**
- The licence requires "You must license the entire work, as a whole, under this License" when you convey a modified work.
- Its "aggregate" exception does not cover works "combined with it such as to form a larger program".
- Conveying means "any kind of propagation that enables other parties to make or receive copies". "Mere interaction with a user through a computer network, with no transfer of a copy, is not conveying" [S19] (H for the text).
- A Claude artifact sends its JavaScript to every viewer's browser, and "Make your own" hands out full copies. That is conveying, so an inlined GPL solver (e.g. HoDoKu GPL-3, QQWing GPL-2+ [R7]) would put the whole template under the GPL (M).
- AGPL adds network-use duties (avoid; e.g. the Ahle numberlink code [R8]).
- LGPL (Sudoku Explainer LGPL-2.1 [R7]; p5.js LGPL-2.1 [R12]) is workable only as a separate, replaceable script loaded from an allowed CDN, never pasted inline (M).

**MPL-2.0: do not inline** (added in verification) [S35] (H for the text, M for the application).
- MPL defines "Modifications" to include "any new file in Source Code Form that contains any Covered Software", and "All distribution of Covered Software in Source Code Form, including any Modifications … must be under the terms of this License".
- Its copyleft stops at the file boundary, which normally makes it easy to combine. In a one-file artifact, however, pasting MPL code makes the whole HTML file MPL-covered. Load MPL libraries as separate files from an allowed CDN instead.

**Other non-standard licences: avoid** (from the repo [R12]):
- **GSAP "Standard No Charge" licence:** allowed, but notices must not be removed, and Webflow can change the terms (M).
- **apca-w3 "Limited W3 License":** prohibits commercial use. Avoid.
- **@viz-js:** bundles EPL-2.0.
- **cdnjs metadata:** has listed wrong licences, so read the package's LICENSE file instead.

**Porting from Simon Tatham's Portable Puzzle Collection** (licence page for version 20261129.8291b01) [S17] (H):
- The code is MIT, "copyright 2004-2024 Simon Tatham".
- It names 15 contributors: Richard Boulton, James Harvey, Mike Pinna, Jonas Kölker, Dariusz Olszewski, Michael Schierl, Lambros Lambrou, Bernd Schmidt, Steffen Bauer, Lennard Sprong, Rogier Goossens, Michael Quevillon, Asher Gordon, Didi Kohen and Ben Harris.
- A port of any generator or solver is a "substantial portion". Copy the **whole notice, including every contributor**, into the file and the Credits panel.
- The names of the puzzles are not part of the grant, and several are other parties' marks (§3.4). Use our own titles.

**Gabriele Cirulli's 2048** [S34] (H for the licence text):
- The code is MIT: "Copyright (c) 2014 Gabriele Cirulli".
- The README credits the earlier games it was based on: "A small clone of 1024, based on Saming's 2048 (also a clone). 2048 was indirectly inspired by Threes".
- The MIT code licence does not license the "2048" mark, which Ubisoft holds on the Supplemental Register (VR-T). It also does not cover the familiar palette.

**5.2 Word lists**

| Source | Licence | Rule |
|---|---|---|
| ENABLE / ENABLE2K | Public domain [S22] (H); Norvig's enable1.txt has 172,819 words [S24]. The atlas counted 172,823 words [R2]; the difference is a version or line-count detail | OK. A credit is courteous, not required |
| 12dicts | Public domain, except 2of12inf and 2+2+3 lists, which follow AGID terms [S22][R9] | OK. Use the PD lists |
| SCOWL / ESDB output | MIT-like notice that must appear in copies. For lists without AU spelling and size ≤80, only the main notice applies [S22] (H) | Include the notice |
| wordfreq | Code Apache. Data **CC BY-SA 4.0**, with a SUBTLEX credit requirement. "Through about 2021", unlikely to be updated. A CSV export cannot carry attribution [S23] (H) | Do **not** ship derived lists. Use only offline, to rank our own PD list, and record that in Credits (M) |
| Norvig `count_1w`, TWL06, SOWPODS | Hosted without a licence statement [S24] (H) | Avoid. Tournament lists carry third-party rights (L) |
| Spread the Wordlist | CC BY-NC-SA 4.0 [R9] | Avoid (non-commercial) |
| dwyl english-words | Unclear provenance [R9] | Avoid |
| LDNOOBW profanity list | CC BY 4.0 [R9] | OK with attribution |

**5.3 Quotes for cryptograms and quote puzzles**

*Public-domain cutoffs*
- **US:** on 1 Jan 2026, works published in 1930 entered the public domain [S26]. Cornell's chart lists "Before 1931" as public domain through copyright expiration [S29] (H).
- **US, next year:** works from 1931 follow on 1 Jan 2027, under the 95-year term for published works [S28] (H).
- **EU/UK (life + 70):** authors who died in 1955 entered the public domain in 2026. Life+50 countries reached authors who died in 1975 [S27] (H).

*Rule for a global audience*
- Use the intersection: published in **1930 or earlier** and an author who died in **1955 or earlier**.
- From 1 Jan 2027, that becomes 1931 and 1956.
- Limit (added in verification): this covers the US and life+70 countries, not every country. Mexico's Ley Federal del Derecho de Autor art. 29 grants "la vida del autor y, a partir de su muerte, cien años más" (life + 100, as reformed in 2003) [S36] (H for the text); how that applies to authors who died long before 2003 depends on transitional rules not checked here (L). In practice, prefer authors who died well before 1955 (e.g. pre-1900), which clears almost every regime.

*Other cases*
- **US works from 1931–1963** whose copyright was not renewed are also public domain [S29]. Proving non-renewal is research-heavy, so skip them (M).
- **Translations, annotated editions and modern compilations** carry their own copyright. Take wording from the original-language first edition, or from a translation that is itself public domain (M).
- **Project Gutenberg texts:** "If you strip the Project Gutenberg license and all references to Project Gutenberg from the text, you are left with a text unrestricted by U.S. intellectual property law" [S25] (H). So strip the PG header and trademark, and never call the source "Project Gutenberg" in-product beyond a plain citation.

*Other rules:* short phrases are uncopyrightable [S3], but a full sentence can be original, so do not rely on shortness. Verify every attribution against the primary text, not quote sites (M). Skip living people's quotes (L).

**5.4 Fonts**

*What the OFL requires* [S20] (H): the font may not be sold by itself; it may be bundled "provided that each copy contains the above copyright notice and this license" (as text files, human-readable headers or metadata); Reserved Font Names (RFNs) may not be used for modified versions; derivatives "must be distributed entirely under this license", a requirement that "does not apply to any document created using the Font Software".

*What the OFL FAQ adds* [S21] (H): @font-face use on webpages is fine (FAQ 2.1); WOFF conversion is not a modification only if the font data is unchanged (FAQ 2.2); **subsetting a webfont is a modification**, so the subset cannot keep an RFN name (FAQ 2.6); embedding in a document, full or subset, is allowed (FAQ 1.12).

*Rules for @puzzle*
1. Link Google Fonts with `<link>`/`@font-face`. The platform allows Google Fonts [R11], and no notice is needed in the file (M).
2. For an inlined base64 subset:
   - include the copyright line and OFL text (or a link plus the notice) in a comment and in Credits;
   - rename the family if it has an RFN. The repo flags Lilita One ("Lilita"), Righteous and Lexend ("RevReading Lexend") [R12] (H).
3. Apache-licensed fonts (e.g. Chewy [R12]) need the Apache notice.

**5.5 Images, icons and emoji**

*Best*
- Shapes drawn in code (inline SVG/canvas). These are our own expression and keep the file self-contained (H).

*Open emoji sets*
- **Twemoji (jdecked fork):** graphics are CC-BY 4.0; code is MIT. A mention in the README, About page or HTML/JS source is acceptable attribution [S31] (H).
- **Noto Emoji:**
  - The README says the fonts are OFL and "Tools and most image resources are under the Apache license" [S32] (H).
  - However, the root LICENSE file contains the OFL text [S32] (H).
  - Treat Noto images as Apache-2.0 and the font as OFL, and credit both (M).
- **System emoji (Unicode characters rendered by the viewer's font):** no image is distributed, so this is low risk (M). Rendering differs by platform.

*CC0 assets*
- Kenney's game assets are "public domain licensed (CC0)… Attribution is not required". Do not use the Kenney logo [S33] (H).

*AI-generated images*
- The US Copyright Office published Part 2 of its AI report (Copyrightability) on 29 Jan 2025 [S30] (H for the date).
- Its conclusion that prompts alone do not make the user an author is background knowledge, not re-read here (M).
- Consequences:
  - AI-made art may be unprotectable for @puzzle.
  - Prompts naming brands, artists or games can reproduce protected trade dress.
  - Never prompt with third-party names.

**5.6 The platform makes notices matter more.**
- Explore viewers can "Make your own" private copies [R11]. Every copy carries the whole file, so third-party notices must live *inside* the file (comment block plus Credits panel). An external README will not travel with it.
- @puzzle's own licence for its templates is an owner decision (Open questions).

### 6. A tested pre-publish lint

A review aid for the puzzle-artifact skill (common words like "Memory" or "Zip" are flagged on purpose for human review). Tested with `timeout 60 node` on 2026-12-10: it caught "Rush Hour", "Wordle" and a coined "Mathordle", skipped "2048px", "hurdle" and clean genre names, and flagged GPL, CC BY-SA, a missing OFL notice and a missing licence. All assertions passed.

**Corrected in verification.** Re-running the original version with extra cases showed four misses:
- it did **not** flag "Worldle", the very name in the TTAB case, because "Worldle" ends in "-ldle", not "-rdle";
- it missed "Spelling-Bee", "SpellingBee", "Candy-Crush" and "Connect 4";
- it passed "GPLv3" as clean, because the trailing `\b` fails before "v";
- it did not know MPL-2.0 or the spelled-out "SIL Open Font License".

The version below fixes these. It passed `timeout 60 node` assertions for all of the above, plus the original cases (no hits on "2048px", "hurdle", "curdle", "girdle", "needle", "handle", "middle" or "Falling Blocks — a line-clear puzzle").

```js
// Pre-publish lint: flags third-party marks and licence problems in an artifact's text.
// Pure functions, no DOM, so the skill can run it with node before publishing.
const MARKS = ["Wordle","Worldle","Connections","Spelling Bee","Letter Boxed","Crossplay","Strands",
  "Scrabble","Boggle","Bananagrams","Words With Friends","Jumble","Tetris","Tetrimino",
  "2048","Threes","Candy Crush","Bejeweled","Flow Free","Rush Hour","Traffic Jam","Unblock Me",
  "Mastermind","Rubik","KenKen","KenDoku","Kakuro","Slitherlink","Masyu","Nikoli","Picross",
  "Griddlers","Hidato","Numbrix","Binairo","Takuzu","Sokoban","Memory","Simon","Battleship",
  "Connect Four","Connect 4","Othello","Zip","Tango","Queens","Pinpoint","Murdle","Quordle","Nerdle","Akinator"];
// GPL family matched without a trailing \b so "GPLv3" is caught; MPL-2.0 is file-level copyleft,
// and in a one-file artifact the file is the whole game.
const BAD_LICENSES = /\b(?:A|L)?GPL|\bEPL\b|\bMPL\b|\bCC[- ]?BY[- ](?:NC|ND|SA)|Non-?Commercial|All rights reserved/i;
const NEEDS_NOTICE = /MIT|BSD|ISC|Apache|OFL|Open Font|CC[- ]?BY/i;
const esc = s => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
// Spaces inside a mark also match hyphens, underscores or nothing ("Spelling-Bee", "SpellingBee").
const pat = m => esc(m).replace(/ /g, "[\\s\\-_]*");
function markHits(text) {
  const hits = [];
  for (const m of MARKS) {
    const re = new RegExp("(^|[^A-Za-z0-9])" + pat(m) + "(?![A-Za-z0-9])", "gi");
    let x; while ((x = re.exec(text))) hits.push({ mark: m, at: x.index + x[1].length });
  }
  // "-rdle" / "-ldle" coinages (TTAB WORLDLE decision); ordinary English words are skipped
  const le = /\b[A-Za-z]+[rl]dle\b/g, plain = /^(hurdle|curdle|girdle)$/i; let y;
  while ((y = le.exec(text))) if (!plain.test(y[0]) && !MARKS.some(m => m.toLowerCase() === y[0].toLowerCase()))
    hits.push({ mark: y[0] + " (-dle name)", at: y.index });
  return hits.sort((a, b) => a.at - b.at);
}
function creditProblems(credits) {
  const out = [];
  for (const c of credits) {
    if (!c.license) out.push(c.what + ": no licence recorded");
    else if (BAD_LICENSES.test(c.license)) out.push(c.what + ": licence " + c.license + " not allowed inline");
    if (NEEDS_NOTICE.test(c.license || "") && !c.notice) out.push(c.what + ": notice text missing");
  }
  return out;
}
module.exports = { markHits, creditProblems };
```

Known limits: it does not catch other one-letter variants of a mark (e.g. "Wordel", "Tetriz") or marks written in Japanese; a human still reviews titles against §3.

### 7. Pre-publish IP checklist

1. **Title.**
   - The title is an own coinage plus a plain genre subtitle.
   - The coinage was searched that day in USPTO Trademark Search [S15] and TMview [S16] (EM, WO, GB, JP), classes 9/16/28/41/42, with no live identical or near-identical mark.
   - No `-rdle`/`-dle` endings, and no one-letter variants of a known game.
2. **Text surfaces** (description, `claude:search`, thumbnail text, help, share text) contain no third-party game names and no "like X" or "X-style" phrasing. Run `markHits` and review each hit.
3. **Japan-facing copy** uses "Number Place", "Cross Sum" and similar, never "Sudoku", "Kakuro", "Slitherlink" or "Masyu", and never the katakana ナンプレ (a live JP mark).
4. **Look and feel.** Name the closest existing game and change at least the board proportions, the palette, the piece and tile art, the feedback encoding and the screen layout. Specific traps:
   - 10×20 well with seven-colour tetrominoes
   - 5×6 grey/yellow/green grid with the keyboard below
   - 4×4 Connections grid with four colour bands
   - 4×4 beige 2048 tiles
   - 3×3 six-colour cube
   - 15×15 premium-square board
5. **No copied content.** Puzzles, rule text, clue sets, word-of-the-day answer lists and level packs are generated or written by us. A publisher's hand-made puzzles are never transcribed.
6. **Code.** Every third-party snippet is MIT/BSD/ISC/Apache/CC0 and has its full notice in a `/*! … */` block. No GPL/AGPL/LGPL/EPL/MPL/NC code is inline. Tatham ports carry the full contributor notice.
7. **Data.** Word lists come from ENABLE/12dicts (PD) or SCOWL (notice included). There is no wordfreq-derived list, no NC list, and no unlicensed tournament list.
8. **Quotes.** Each quote was published ≤1930 **and** its author died ≤1955. From 1 Jan 2027 the limits are 1931 and 1956. Attribution is checked against the primary text, and no modern translation is used.
9. **Fonts.** Google Fonts are linked. Or, for an inlined subset, the OFL notice is present and RFN families are renamed.
10. **Images.** Images are code-drawn, CC0, or carry their CC BY attribution. There are no AI images prompted with third-party names, and no logos.
11. **Credits panel** lists every third-party item, with its licence and notice. It is reachable from the game UI and sits inside the file, so it survives "Make your own".
12. **Log** the search date, the queries and the registry results for the title in the repo, so the decision can be audited if someone files a report.

## Implications for @puzzle

- **Naming is a product decision.** Use a searchable house coinage plus a descriptive subtitle, keep a register of cleared titles, and avoid one-word dictionary titles (§2.4).
- **The puzzle-artifact skill should carry** this checklist, the §6 lint, and the safe-name table as data, so templates are named from the generic column.
- **Strong trade dress needs a real twist.** For Tetris-, Wordle-, Connections- and 2048-like games, change the presentation *and* add a new rule; a new name alone is not enough.
- **For Explore discovery**, describe mechanics in plain words ("slide cars to free the red car"), never by naming the famous game.
- **Prefer original generators.** Port Tatham code only with the full MIT notice and an own title (never "Loopy", "Bridges", "Keen", "Unruly").
- **Licence stack:** own code, permissive CDN libraries, PD word lists, linked Google Fonts and code-drawn art keep every "Make your own" copy simple.

## Open questions

- **What licence should @puzzle grant on its own templates?** Options include all rights reserved with remixing on Claude only, MIT, or CC BY. Explore's terms for "Make your own" copies were not reviewed here, so this is an owner decision.
- **Sources that were blocked or not reached:**
  - EUIPO eSearch could not connect, and euipo.europa.eu returned 403.
  - The WIPO Brand Database API returned 403.
  - J-PlatPat is a single-page app and was not queried directly. EU, WIPO and JP results come from TMview, whose data can lag the offices.
  - The Spry Fox order PDF was rate-limited or missing (429, 404, 403).
  - The CJEU *SAS Institute* text was JavaScript-only.
  - The GitHub API was not enabled for this session, so the DMCA repo was read via `git clone`.
  - Any of these could change a VR-I label.
- **Names not re-checked in this pass:**
  - Pic-a-Pix (Conceptis), Jotto, Lingo, Mafia/Werewolf, Blendoku and I Love Hue: the index showed Blendoku 4,451,199, but no TSDR check was done.
  - The Microsoft Minesweeper trade dress.
  - The Nov 2024 Connections cease-and-desist report.
- **Worldle reconsideration:** the request filed 3 Dec 2026 is pending, and an appeal is possible. Re-check before citing the decision as final.
- **Spelling Bee:** whether NYT has moved it to the Principal Register (acquired distinctiveness) is worth a yearly check.
- **Google Fonts privacy:** whether EU privacy rulings on Google Fonts (e.g. LG München I, 2022; background, not verified) matter for artifacts whose fonts are fetched by viewers' browsers is a privacy question outside this report.
- **CC BY-SA and wordfreq:** whether using wordfreq only to *rank* a PD list makes the resulting order an adaptation under CC BY-SA. That is untested (L). The conservative answer is "do not ship the ranking".
- **Inlined base64 fonts:** OFL FAQ 1.12 lets a font be embedded "in full or a subset" in a document without the modification rules, while FAQ 2.6/2.10 treat webfonts as separate from the page. A base64 subset inside a single HTML artifact sits between the two; this report follows the stricter webfont reading (rename RFN fonts) (added in verification; M).

## Sources

[S1] 17 U.S.C. §102, Cornell LII — https://www.law.cornell.edu/uscode/text/17/102 — the §102(b) idea/method exclusion, quoted — read: full
[S2] U.S. Copyright Office, "Games" registration page — https://www.copyright.gov/register/tx-games.html — game ideas, titles and methods are unprotected; rule text and art can be registered — read: full
[S3] U.S. Copyright Office, Circular 33 — https://www.copyright.gov/circs/circ33.pdf — names, titles and short phrases are not copyrightable but may be trademarks — read: full
[S4] *Tetris Holding, LLC v. Xio Interactive, Inc.*, No. 09-6115 (D.N.J. Opinion filed 30 May 2012), GovInfo — https://www.govinfo.gov/app/details/USCOURTS-njd-3_09-cv-06115 — the 14 elements, the 10×20 playfield, the "look and feel" and "expression" holdings, summary judgment on copyright and trade dress — read: full
[S5] Wikipedia, "Spry Fox, LLC v. Lolapps, Inc." (raw wikitext quoting the 18 Sep 2012 order) — https://en.wikipedia.org/wiki/Spry_Fox,_LLC_v._Lolapps,_Inc. — motion to dismiss denied; snowfield/meadow quote; settlement — read: full (secondary; order PDF unavailable)
[S6] *Nova Productions Ltd v Mazooma Games Ltd* [2007] EWCA Civ 219, National Archives — https://caselaw.nationalarchives.gov.uk/ewca/civ/2007/219 — "too general to amount to a substantial part"; Software Directive ideas/principles — read: full
[S7] General Court press release No 131/19, Case T-601/17 (24 Oct 2019) — https://curia.europa.eu/site/upload/docs/application/pdf/2019-10/cp190131en.pdf — Rubik's shape-mark cancellation confirmed; the "rotating capability" technical result — read: full
[S8] TTAB, *The New York Times Co. v. Worldle LLC*, Opposition No. 91291631, decision mailed 4 Nov 2026 — https://ttabvue.uspto.gov/ttabvue/ttabvue-91291631-OPP-47.pdf — WORDLE suggestive, strong and well-known, not found famous; NERDLE/QUORDLE/OCTORDLE; opposition sustained — read: full
[S9] TTABVUE docket, Opposition 91291631 (and 91289673) — https://ttabvue.uspto.gov/ttabvue/v?pno=91291631&pty=OPP — request for reconsideration of 3 Dec 2026; MPL Ventures opposition dismissed with prejudice 6 Mar 2025 — read: full
[S10] GitHub DMCA repository, 2022/04/2022-04-13-nytimes.md — https://github.com/github/dmca/blob/master/2022/04/2022-04-13-nytimes.md — acquisition of common-law marks, copyright and trade dress — read: full
[S11] GitHub DMCA repository, 2024/01/2024-01-24-nytimes.md and -nytimes-2.md — https://github.com/github/dmca/tree/master/2024/01 — registrations cited (including the "7,140,613" typo); "gray, yellow, and green tiles" — read: full
[S12] GitHub DMCA repository, 2024/03/2024-03-06-nytimes.md — https://github.com/github/dmca/blob/master/2024/03/2024-03-06-nytimes.md — copyright Reg. PA0002342355; 5x6 grid, tiles and keyboard claim; react-wordle network — read: full
[S13] GitHub DMCA repository, 2026/02/2026-02-12-new-york-times.md — https://github.com/github/dmca/tree/master/2026/02 — roguewordle.com; "layout, color scheme, and gameplay are identical" — read: full
[S14] USPTO TSDR status pages, generated 2026-12-10 — https://tsdr.uspto.gov/statusview/sn{serial} — status, register, owner, classes and disclaimers for:
  - **NYT:** WORDLE sn97208238 and sn97248806; CONNECTIONS sn98788251; SPELLING BEE sn88874996; LETTER BOXED sn88275039; CROSSPLAY sn99026502; DIGITS sn97899013
  - **Hasbro / Mattel and other word games:** SCRABBLE sn73199812; BOGGLE sn76466622; BANANAGRAMS sn76545691; JUMBLE sn85325108; BALDERDASH rn1348283; TABOO rn5657028
  - **Video and mobile:** TETRIS sn74036747, sn75781744 and sn86205967; 2048 sn86587551; CANDY CRUSH sn85840713; 3 THREES! sn86356780; FLOW FREE sn85683343; FLOW sn85833403; BRIDGES sn85877800
  - **Physical games:** RUSH HOUR sn75084484; TRAFFIC JAM rn2502360; MASTERMIND sn73004936; RUBIK'S sn79427975; RUBIK'S CUBE sn73261351; MEMORY rn2894970; CONNECT FOUR rn1009552; OTHELLO rn1055196; CLUE rn4044771; SIMON rn1211692; BATTLESHIP rn2659228
  - **Logic genres:** KENKEN sn77976074; KENDOKU sn90655034; NIKOLI sn85642182; PICROSS sn79278074; HIDATO sn76681952; NUMBRIX sn76693347; SOKOBAN sn98059144; SUDOKU sn90139864; WORD SEARCH rn6333044; GRIDDLERS sn79294916; BINAIRO sn79083752; SLITHER rn5090536; LOOPY rn5452181
  - **LinkedIn:** ZIP sn99060408; TANGO sn98778548; PINPOINT sn98476725
  - **Other:** ADVENT OF CODE rn5798920; RUBE GOLDBERG rn6725012; MURDLE sn98191555; QUORDLE sn97717827; NERDLE sn97299676; 24 GAME sn76610380; AKINATOR rn6430444; 20Q rn3769284
  - read: full
[S15] USPTO Trademark Search index — https://tmsearch.uspto.gov/ (JSON POST to https://tmsearch.uspto.gov/prod-stage-v1-0-0/tmsearch; the `/api-v1-0-0/tmsearch` path returned 405) — live/dead status, owner, classes and disclaimers for the VR-I and clear\* names — read: full (structured records)
[S16] TMview (EUIPO / TMDN) — https://www.tmdn.org/tmview/ (JSON POST to /tmview/api/search/results; requires a browser-like User-Agent as well as Origin/Referer headers: Origin/Referer with curl's default User-Agent was also rejected, corrected in verification) — EM, WO, GB and JP (JPO) records: Nikoli JP marks, EU WORDLE/TETRIS/CANDY CRUSH/BOGGLE, HASHI, TAKUZU, REVERSI, COLOR LINK, CRYPTOGRAM — read: full (structured records)
[S17] Simon Tatham's Portable Puzzle Collection, licence page (version 20261129.8291b01) — https://www.chiark.greenend.org.uk/~sgtatham/puzzles/doc/licence.html — MIT, copyright 2004-2024, 15 named contributors — read: full
[S18] Open Source Initiative, The MIT License — https://opensource.org/license/mit — notice-retention condition — read: full
[S19] GNU GPL v3.0 text, SPDX — https://spdx.org/licenses/GPL-3.0-or-later.html — "entire work", "aggregate", "convey" definitions — read: full
[S20] SIL Open Font License 1.1, official text — https://openfontlicense.org/open-font-license-official-text/ — bundling notice, RFN, documents exemption — read: full
[S21] OFL FAQ (v1.1-update8) — https://openfontlicense.org/ofl-faq/ — FAQ 1.10–1.12, 2.1, 2.2, 2.6 on embedding, webfonts and subsetting — read: full
[S22] SCOWL / en-wl wordlist, Copyright file — https://raw.githubusercontent.com/en-wl/wordlist/v2/Copyright — notice requirement; "12dicts and ENABLE2K. Both are in the Public Domain" — read: full
[S23] wordfreq README — https://raw.githubusercontent.com/rspeer/wordfreq/master/README.md — CC BY-SA 4.0 data, Apache code, data through about 2021, SUBTLEX credit — read: full
[S24] Peter Norvig, Natural Language Corpus Data — https://norvig.com/ngrams/ — enable1.txt 172,819 words; TWL06/SOWPODS/count_1w hosted without licence statements — read: full
[S25] Project Gutenberg License — https://www.gutenberg.org/policy/license.html — stripping the licence leaves a text unrestricted by US IP law — read: full
[S26] Duke Center for the Study of the Public Domain, Public Domain Day 2026 — https://web.law.duke.edu/cspd/publicdomainday/2026/ — 1930 works entered the US public domain on 1 Jan 2026 — read: full
[S27] The Public Domain Review, "Entering the Public Domain 2026" — https://publicdomainreview.org/features/entering-the-public-domain/2026/ — life+70 (died 1955) and life+50 (died 1975) — read: full
[S28] U.S. Copyright Office, FAQ: How long does copyright last — https://www.copyright.gov/help/faq/faq-duration.html — life+70; 95/120 years for works made for hire — read: full
[S29] Cornell University Library, Copyright Term and the Public Domain — https://guides.library.cornell.edu/copyright/publicdomain — "Before 1931" in the public domain; 1931–1963 unrenewed works in the public domain — read: full
[S30] U.S. Copyright Office, Copyright and Artificial Intelligence — https://www.copyright.gov/ai/ — Part 2 (Copyrightability) published 29 Jan 2025 — read: full (index page; report body not read)
[S31] Twemoji (jdecked) README and LICENSE-GRAPHICS — https://github.com/jdecked/twemoji — graphics CC-BY 4.0, code MIT, acceptable attribution placements — read: full
[S32] Noto Emoji README and LICENSE — https://github.com/googlefonts/noto-emoji — README says fonts OFL and images mostly Apache; root LICENSE contains OFL text — read: full
[S33] Kenney, Support — https://kenney.nl/support — assets CC0, attribution not required, do not use the Kenney logo — read: full
[S34] gabrielecirulli/2048, LICENSE.txt and README — https://github.com/gabrielecirulli/2048 — MIT, "Copyright (c) 2014 Gabriele Cirulli"; lineage note — read: full
[S35] Mozilla Public License 2.0, SPDX license-list text — https://raw.githubusercontent.com/spdx/license-list-data/main/text/MPL-2.0.txt — §1.10 "Modifications" includes "any new file … that contains any Covered Software"; §3.1 distribution under MPL — read: full (added in verification)
[S36] Mexico, Ley Federal del Derecho de Autor (Cámara de Diputados consolidated text, last reform DOF 14-05-2026) — https://www.diputados.gob.mx/LeyesBiblio/pdf/LFDA.pdf — art. 29: life of the author plus 100 years (reformed DOF 23-07-2003) — read: art. 29 (added in verification)

**Internal files consolidated (repo-relative; their own sources are listed inside them)**

[R1] `research/atlas/board-card-classics.md` — Rubik's, Sokoban, Rush Hour, Othello, Microsoft's Nov 2026 trademark list (no FreeCell/TriPeaks), Gutenberg stripping, PENTOMINO CHALLENGE
[R2] `research/atlas/word-trivia.md` — WORDLE/CONNECTIONS (now re-verified), JUMBLE/Cryptoquip owners, ENABLE count, Nov 2024 Connections C&D (unverified)
[R3] `research/atlas/logic-math.md` — Nikoli's statement on "Sudoku" in Japan, the "not computer generated clones" quote, 24 GAME, the open questions answered here
[R4] `research/algorithms/shading-region-logic.md` §13 — PICROSS, nonogram naming, Pic-a-Pix, Tatham notice rule
[R5] `research/atlas/physics-mechanical-3d-programming.md` — Rube Goldberg permission terms, Rubik shape history, GRAVITRAX, Angry Birds
[R6] `research/atlas/spatial-visual-memory.md` — MEMORY marks; Amsterdam Court of Appeal 23 May 2017, ECLI:NL:GHAMS:2017:1952
[R7] `research/algorithms/number-latin-square.md` — KENKEN/HIDATO/NUMBRIX; HoDoKu GPL-3, QQWing GPL-2+, Sudoku Explainer LGPL-2.1
[R8] `research/algorithms/path-loop-connection-sliding.md` — AGPL numberlink code; Fogleman rush code MIT with unclear database licence
[R9] `research/algorithms/word-puzzles.md` — word-list licence stack (12dicts AGID exceptions, LDNOOBW, Spread the Wordlist, dwyl)
[R10] `research/product/*` — Tetris site footer ("Tetriminos are trademarks… trade dress is owned by Tetris Holding"); WORDLE registration note
[R11] `research/platform/types-and-explore.md`, `research/platform/capabilities-and-rules.md` — Explore report form, "Make your own", allowed CDNs and fonts, `claude:search` example
[R12] `research/engineering/libraries-and-cdn.md`, `research/design/procedural-theming.md` — GSAP licence, p5.js LGPL, apca-w3, @viz-js EPL, cdnjs metadata errors, OFL RFN fonts, Chewy (Apache)

## Verification log

Adversarial check run on 2026-12-10, independent of the author's scripts: own USPTO TSDR status-page fetches, own JSON queries to the USPTO Trademark Search index and TMview, TTABVUE docket and decision PDF, the GovInfo opinion PDF, raw GitHub DMCA files, and licence texts. Verdicts: **confirmed**, **corrected**, **unverifiable**.

| # | Claim | Verdict | Evidence |
|---|---|---|---|
| 1 | SPELLING BEE is NYT's only US registration, Supplemental Register, Reg. 6,291,357, cl. 41, 9 Mar 2021 (sn88874996) | confirmed | TSDR sn88874996: "Register: Supplemental", owner The New York Times Company, LIVE. The search index shows no other live NYT SPELLING BEE record; FremantleMedia's 99125044 (cl. 28/41) is pending [S14][S15] |
| 2 | 2048: Supplemental Reg. 5,075,271, cl. 9, 1 Nov 2016, owner Ubisoft Mobile Games SARL; Cirulli code MIT, "Copyright (c) 2014 Gabriele Cirulli" | confirmed (detail added) | TSDR sn86587551: Supplemental, current owner UBISOFT MOBILE GAMES SARL, registrant Ketchapp (the index still shows Ketchapp), Section 8 accepted 9 May 2023. LICENSE.txt and README fetched raw [S14][S34] |
| 3 | Sirvo's live US mark is the design "3 THREES!" (Reg. 4,973,786, cl. 9), "THREES" disclaimed; THREES app. 86222160 abandoned | confirmed | TSDR sn86356780: design mark, Disclaimer "THREES", renewed Oct 2025. TSDR sn86222160: abandoned 24 Dec 2014 for failure to respond [S14] |
| 4 | TTAB sustained opposition 91291631 against WORLDLE (SN 97455658), non-precedential, mailed 4 Nov 2026; "suggestive and thus inherently distinctive", "strong and well-known", not famous; reconsideration requested 3 Dec 2026 | confirmed | Decision PDF (TTABVUE-47): "This opinion is not a precedent of the TTAB", "Mailed: November 4, 2026", quoted phrases at pp. 25 and 30–31, "Decision: We sustain the Notice of Opposition." Docket entry 48, 12/03/2026 "D REQ FOR RECON OF FINAL BD DCSN"; status "Awaiting Expiration of Appeal Period". MPL Ventures 91289673 dismissed with prejudice 6 Mar 2025 after a Rule 2.132(a) motion (failure to prosecute) [S8][S9] |
| 5 | NYT DMCA 2024-03-06 vs cwackerfuss/react-wordle cites PA0002342355 and the "5x6 grid, green tiles…, yellow tiles…, and the keyboard directly beneath the grid" | confirmed | Raw file github/dmca 2024/03/2024-03-06-nytimes.md. Also confirmed: the 2024-01-24 notices cite "7,140,613" (that number is FBMDS, Drako Ltd, so it is a typo for 7,140,643), and the 2026-02-12 roguewordle.com notice [S11][S12][S13] |
| 6 | *Tetris v. Xio*, D.N.J. 09-6115, filed 30 May 2012: SJ on copyright and trade dress; "10 blocks wide and 20 blocks tall"; "The style, design, shape, and movement of the pieces are expression" | confirmed | GovInfo PDF (Doc. 61, Filed 05/30/12, Wolfson J.): 14-element list, quotes on PDF pp. 16, 27 and 29 of 39, "arbitrary flourishes" on p. 38, "Plaintiffs' motion for summary judgment on Counts One and Two is granted" [S4] |
| 7 | JPO data in TMview: Nikoli holds 数独＼Sudoku 4936155 (cl. 9), 4980699 (cl. 28/41), 5056856 (cl. 41); カックロ＼KAKURO 5056857; スリザーリンク＼SLITHERLINK 5056858; ましゅ＼Masyu 5259550. US PLAYSTUDIOS SUDOKU design 6,333,043 disclaims "SUDOKU" | confirmed (detail added) | Own TMview JP queries: all six "Registered", owner 株式会社ニコリ. 5056856/5056857/5056858 show expiry 22 Jun 2027. Extra: ｅ－スリザーリンク 6749139 (cl. 42). TSDR sn90139864 and sn90373635: design marks, Disclaimer "SUDOKU", owner PLAYSTUDIOS US, LLC (the index still shows Brainium Studios) [S14][S16] |
| 8 | KENKEN 3,551,731 / 3,941,027 / 5,146,563 and KENDOKU 6,691,905 owned by KenKen Puzzle LLC; WO 995060 (Nextoy) designates only GR, NO, SG, TR | confirmed (detail added) | TSDR: owner KENKEN PUZZLE LLC on all four (the index still shows Nextoy, LLC on the KENKEN rows). TMview WO 995060: tProtection NO, SG, GR, TR. Extra: Gakken's JP ＫｅｎＫｅｎ Ｐｕｚｚｌｅ / Ｂｌｏｃｋｓ marks [S14][S16] |
| 9 | BRIDGES 4,414,889 (Big Duck, cl. 9), LOOPY 5,452,181 (AMA Trading, cl. 28), SLITHER 5,090,536 (Lowtech, cl. 9) | confirmed; §3.3 row **corrected** | All three are LIVE in TSDR with those owners and classes. LOOPY and both Big Duck BRIDGES registrations (4,414,889 and 4,798,914) are design marks with the word. The table had implied 4,798,914 was a plain cl. 9 mark [S14] |
| 10 | LinkedIn ZIP 8,466,230 (cl. 9/41/42, 29 Sep 2026); Ravensburger North America owns TRAFFIC JAM 2,502,360 (cl. 28) and RUSH HOUR 2,092,212 | confirmed | TSDR sn99060408 (owner LINKEDIN CORPORATION, standard characters), rn2502360 and sn75084484 (owner RAVENSBURGER NORTH AMERICA, INC.; the index still shows Binary Arts) [S14] |
| 11 | tmsearch JSON POST works at /prod-stage-v1-0-0/tmsearch, /api-v1-0-0/tmsearch returns 405; TMview POST rejected without browser-like Origin/Referer | USPTO part confirmed; TMview part **corrected** | Own POSTs: prod-stage 200 with hits, api-v1 405 "MethodNotAllowed". TMview: no extra headers → "Request Rejected"; UA only → HTML challenge page; Origin+Referer with curl's default UA → "Request Rejected"; browser UA + Origin + Referer → JSON. A browser-like User-Agent is needed as well [S15][S16] |
| 12 | US works published ≤1930 PD by 1 Jan 2026, 1931 works on 1 Jan 2027; life+70 authors who died 1955 PD in 2026 | confirmed, with caveat added | Duke CSPD 2026: "On January 1, 2026, thousands of copyrighted works from 1930 enter the US public domain". Public Domain Review 2026: "works by people who died in 1955, for countries with a copyright term of 'life plus 70 years'". The "global audience" wording was narrowed: Mexico is life + 100 [S26][S27][S36] |
| 13 | NYT WORDLE US 7,140,643 (cl. 9, 15 Aug 2023) and 8,007,319 (cl. 41, 4 Nov 2025); CONNECTIONS 7,811,308 (cl. 9/41, 27 May 2025, standard characters) | confirmed | TSDR sn97208238, sn97248806, sn98788251: Principal Register, standard characters, owner NYT [S14] |
| 14 | Tatham licence page (version 20261129.8291b01): MIT, "copyright 2004-2024 Simon Tatham", 15 named contributors | confirmed | Fetched licence.html: the text and the version footer match; 15 names counted [S17] |
| 15 | OFL FAQ: subsetting a webfont is a modification that normally rules out RFNs; embedding in a document in full or a subset is allowed | confirmed (open question added) | OFL-FAQ 1.1-update8 (November 2026), entries 2.6 and 1.12. Entry 2.10 says webfonts are not embedding, so whether an inlined base64 font counts as a document embed is unresolved (added to Open questions) [S21] |
| 16 | wordfreq data is CC BY-SA 4.0, code Apache; data "through about 2021"; no CSV export | confirmed | Raw README: License section and "Can I convert wordfreq to … a CSV file? No." [S23] |
| 17 | Copyright Office: "The idea for a game is not protected by copyright. The name or title given to the game and the methods for playing it are not protected by copyright." | confirmed | copyright.gov/register/tx-games.html fetched [S2] |
| 18 | GPL-3.0 quotes ("entire work, as a whole", "aggregate"/"larger program", conveying, "Mere interaction … is not conveying") | confirmed | SPDX GPL-3.0-or-later text: each phrase found verbatim (gnu.org did not answer from this sandbox) [S19] |
| 19 | Nova v Mazooma "too general to amount to a substantial part"; Software Directive "Ideas and principles…" | confirmed | National Archives judgment text, paras 44 and 30–31 [S6] |
| 20 | General Court T-601/17 (24 Oct 2019) confirmed cancellation of the Rubik's shape mark for "rotating capability" | confirmed | Curia press release 131/19 PDF [S7] |
| 21 | §6 lint code | **corrected** | Ran the original with `timeout 60 node`. It missed "Worldle", hyphenated or joined multi-word marks, "Connect 4" and "GPLv3", and had no MPL rule. The fixed code is in §6, and assertions pass on the code exactly as printed in this file |
| 22 | Safe names marked clear\* (Cage Math, Number Place, Binary Puzzle, Picture Logic, Number Trail, Box Pusher, Bulls and Cows, Letter Wheel, Falling Blocks, Merge Tiles, Lot Escape, Twisty Cube, Match Pairs, Four in a Row, Fleet Hunt, Mine Grid, Pair Paths, Island Links, Lamp Grid, Quote Cipher, Cross Sum, Star Placement, Mathdoku, Free Cells, Lights Off, Sum Slide) | confirmed for the US index; one **corrected** | No live US record with the exact phrase, except: "Word Wheel" appears in Take-Two's pending DAILY WORD WHEEL BY WORDS WITH FRIENDS (SN 50130401, cl. 9/41), so the table now prefers Letter Wheel. "Lights Off" appears only in unrelated non-game marks. In JP, ナンプレ is a live cl. 16 mark (note added). EU/UK/WO clear\* labels were spot-checked only for Number Place, Letter Wheel and Cross Sum [S15][S16] |
| — | Spry Fox v. Lolapps quotes and settlement | unverifiable here | Still rests on Wikipedia's quotation of the order (S5, M). The order PDF was not retrieved in this pass either |
| — | Removed: an Open-questions bullet about the run's approval status | removed | It concerned the orchestration run, not IP, and does not belong in a skill reference file |
