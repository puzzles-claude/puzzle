# Legal and naming: titles, look, content, licences, credits

Source: `research/legal/ip-trademarks-licensing.md` ("a risk map, not legal advice"; §1-§7, lint at §6 lines 390-428,
checklist §7 lines 432-454), digested in `research/synthesis/digest-legal.md`. Quality bar checks 10-16. Script:
`scripts/name-lint.mjs` (the §6 `markHits` lint, extended per check 11, plus claims and licence checks).

## 1. The principle

**Rules are free; presentation and names are not.** Copyright excludes game ideas, titles and methods of play, but
*Tetris v. Xio* (D.N.J. 2012) found a same-rules, same-look clone infringed copyright *and* trade dress ("The style,
design, shape, and movement of the pieces are expression"). Build on familiar mechanics with our own board, palette, art,
feedback encoding and layout, and our own name.

## 2. Naming (checks 10, 11, 62)

1. **Formula:** an own coined brand + a plain genre subtitle, e.g. "Tallow — a cage-math puzzle". The `<title>` carries
   only the 2-4 word coinage; the genre goes in `claude:search` and Help.
2. **Never:** a third-party mark anywhere (title, `claude:search`, thumbnail text, help, share text); "like X" / "X-style"
   comparisons (a Dutch court held "net als in Memory" infringing); `-rdle`/`-dle` or `-tris` coinages; one-letter
   variants of a known game (Wordel, Tetriz); Tatham's titles (Loopy, Bridges, Keen, Unruly, Slither); a single dictionary
   word as the whole title (MERGE, PEARL, PIPS, CRYPTOGRAM are all marks somewhere); the platform's own example phrase
   "a sliding-block puzzle like Rush Hour".
3. **Japan-facing copy:** "Number Place", "Cross Sum", never Sudoku/Kakuro/Slitherlink/Masyu or ナンプレ. Outside Japan
   "a sudoku-style grid" is acceptable in body text only (name-lint treats Sudoku and Minesweeper as title-surface FAILs).
4. **Search the coinage the same day** in USPTO Trademark Search and TMview (EM, WO, GB, JP), classes 9/16/28/41/42; use it
   only with no live identical or near-identical mark. Unattended runs cannot do this search: say so in the report and put
   "title search owed" in the handoff, with the queries to run. Log date, queries and results (checklist item 12).
5. Describe mechanics in plain words for Explore discovery ("slide cars to free the red car"); avoid the house concept
   titles already reserved (Marrowby Lost Property, Ostley Row Mending, Tamsmere Night Market; see `story.md` §7).

**Safe genre names** (digest-legal §4.2; use as subtitles, never as the title; "not searched" names must be searched):

| Avoid | Use instead |
|---|---|
| Wordle and any -rdle | own title; "positional letter deduction" |
| Connections | Four-Group Sort |
| Spelling Bee | Letter Wheel (not "Word Wheel") |
| Strands / The Mini / Pips | Theme Word Hunt / Mini Crossword / Domino Placement |
| Zip / Tango / Queens | Number Trail / Binary Puzzle / Star Placement |
| Scrabble / Boggle / Jumble | Tile-score word builder / Word Grid Hunt / Anagram Unscramble |
| Cryptoquote | Quote Cipher; "… — a cryptogram puzzle" as subtitle |
| Mastermind / Codebreaker | Bulls and Cows |
| Tetris | Falling Blocks, Line Clear |
| 2048 / Threes | Merge Tiles, Sum Slide |
| Candy Crush / Bejeweled | Match Three |
| Flow Free / Numberlink / Color Link | Pair Paths |
| Minesweeper | Mine Grid (no grey bevel, no smiley) |
| Kakuro / KenKen / Calcudoku / Keen | Cross Sum / Cage Math, Mathdoku |
| Slitherlink, Loopy / Masyu | Fence Loop, "edge-loop puzzle" / Pearl Loop |
| Nurikabe / Hashiwokakero, Bridges | Islands and Walls / Island Links |
| Picross, Griddlers | Picture Logic; "Nonogram" |
| Binairo, Takuzu, Unruly / Hidato, Numbrix | Binary Puzzle / Number Trail |
| Futoshiki / Akari, Light Up / Hitori | Inequality Grid / Lamp Grid / Duplicate Shading |
| Sokoban / Rush Hour / Rubik's | Box Pusher / Lot Escape / Twisty Cube |
| Memory / Simon / Battleship / Connect Four / Clue | Match Pairs / Echo Sequence / Fleet Hunt / Four in a Row / own mystery title |
| Lights Out / FreeCell | Lights Off / Free Cells |

Star Battle, Shikaku, Heyawake, Fillomino, Norinori, Tents, Towers, Dominosa, Magnets, Galaxies are usable genre names
(low risk); still prefer an own title.

## 3. Look and feel (checks 12; craft bar C33)

Name the closest existing game, then change at least **board proportions, palette, piece and tile art, feedback encoding
and screen layout** (the distance test in `design-language.md` §6). Never ship these combinations:
- 10×20 well with seven-colour tetrominoes;
- 5×6 grey/yellow/green letter grid with the keyboard below;
- 4×4 word grid in four colour reveal bands;
- 4×4 beige/orange 2048 tiles;
- 3×3 six-colour cube;
- 15×15 premium-square board; also the Minesweeper grey bevel and smiley.
For Tetris-, Wordle-, Connections- and 2048-like games change the presentation **and** add a new rule; a letter-deduction
game changes all four of grid shape (not 5×6), feedback encoding (not grey/yellow/green), keyboard layout and name.

## 4. Content (check 14)

- Puzzles, rule text, clue sets, word-of-the-day answers and level packs are generated or written by us. Never transcribe
  a publisher's hand-made puzzles.
- **Word lists:** ENABLE, the public-domain 12dicts lists (not 2of12inf or 2+2+3), or SCOWL with its notice. Never
  wordfreq-derived lists, Spread the Wordlist (NC), dwyl, Norvig `count_1w`, TWL06 or SOWPODS. LDNOOBW is fine with
  CC BY 4.0 attribution.
- **Quotes:** published ≤1930 *and* the author died ≤1955 (from 1 Jan 2027: 1931 and 1956); check the attribution against
  the primary text; no modern translations or compilations; no living people. Strip Project Gutenberg headers.
- **User-supplied content** (a team's inside jokes, a book club's names): it is the user's; the page must not add real
  people's names to the gallery copy, and a shared copy should use the maker flow rather than baking personal content into
  the house template (#57). Never put a real person's name in `claude:search`.
- **Claims (check 16):** no brain-training, IQ, memory, health or "scientifically proven" claims; no fake scarcity
  ("only today", "last chance"); no lead generation (email fields). name-lint fails these. No AI-first framing in the
  title, `claude:search` or description (check 68).

## 5. Code, fonts, images (checks 13, 15)

- Inline only MIT, BSD, ISC, Apache-2.0, CC0 or Unlicense code, each with its full notice in a `/*! … */` block plus a
  Credits line. Never GPL, AGPL, LGPL, EPL, MPL or NC code. Tatham ports carry his whole MIT notice ("copyright 2004-2024
  Simon Tatham" and all 15 contributors: Richard Boulton, James Harvey, Mike Pinna, Jonas Kölker, Dariusz Olszewski,
  Michael Schierl, Lambros Lambrou, Bernd Schmidt, Steffen Bauer, Lennard Sprong, Rogier Goossens, Michael Quevillon,
  Asher Gordon, Didi Kohen, Ben Harris). Prefer original generators. Never apca-w3 or @viz-js.
- **Fonts:** link Google Fonts (one pinned stylesheet), or inline a subset with the copyright line + OFL text and rename
  any Reserved Font Name family (Lilita One, Righteous, Lexend). Apache fonts (Chewy) need the Apache notice.
- **Images:** code-drawn SVG/canvas, CC0 (Kenney, never its logo) or CC BY with attribution (Twemoji). No logos. No AI
  images prompted with third-party brands, artists or games.

## 6. Credits (check 15)

A Credits section reachable from the game UI (the Help dialog is fine) and **inside the file**, because "Make your own"
copies only the file. Format the template uses: "Credits: game and code by @puzzle (MIT). No outside fonts, images, sounds
or word lists." Add one line per third-party item: what, licence, notice. `node scripts/name-lint.mjs --credits
credits.json` checks a `[{what, license, notice}]` list with the legal report's `creditProblems` (rejects GPL-family, NC,
ND, SA and "All rights reserved"; requires notices for MIT, BSD, ISC, Apache, OFL, CC BY).

## 7. Pre-publish checklist (legal §7, condensed)

1. Title: coinage + genre subtitle; same-day USPTO + TMview search logged (or "owed" in an unattended run); no -dle,
   no one-letter variants.
2. Text surfaces (title, `claude:search`, help, share text, story strings, thumbnail text): `name-lint.mjs` has no FAIL;
   every REVIEW read by a person or justified in the report.
3. Japan-facing copy uses Number Place / Cross Sum.
4. Look: distance test written; no trap combination.
5. No copied content.
6. Code notices present; no copyleft inline.
7. Word lists from the allowed sources.
8. Quotes pass the public-domain date rule.
9. Fonts linked or inlined with OFL notice and RFN renames.
10. Images code-drawn, CC0 or attributed.
11. Credits panel inside the file.
12. Log kept.

name-lint is not clearance: it misses other one-letter variants and Japanese-script marks, and its COMMON words (Memory,
Connections, Zip, Bridges…) are REVIEW, not FAIL, because they are ordinary English. A person still reviews titles against
the safe-name table.
