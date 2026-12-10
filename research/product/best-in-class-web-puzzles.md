# Best-in-class browser puzzles (2015–2026): what excellent looks like, and a 28-point quality bar

_Scope: what the browser puzzles that players and designers rate highest (2015–2026) do well, what players praise and complain about, and what of it a single claude.ai artifact can reproduce. Covers Simon Tatham's collection, Puzzmo, NYT Games web, Conceptis, Puzzle Team, KrazyDad, clickmazes, increpare/PuzzleScript, Draknek, Bart Bonte, SudokuPad, puzz.link and 19 Hacker News launch threads. Ends with a **28-criterion quality bar** (QB1–QB28) that complements, and does not repeat, `research/design/puzzle-design-theory.md` §12 and `research/design/game-feel-and-ux.md` · Researched 2026-12-10 · Confidence: **H** = primary source read in full, or measured here; **M** = read in part, a maker's own claim, or player comments; **L** = inference or judgement_

Companion code in this folder (original, tested): `best-in-class-web-puzzles.link.js` (`PZLink`: a whole instance as a checksummed, hash-safe name; `node` it to self-test) and `best-in-class-web-puzzles.audit.js` (the [M1] first-contact audit; also takes `file://` targets).

Measurements (node 22.23.5; Chrome for Testing 158.0.8127.88; Playwright 1.63.0):

- **[M1] First-contact audit.** 16 public puzzle pages at a 390×844 touch-phone viewport, under light and dark `prefers-color-scheme`: requests, approximate KB, hosts, dialogs, ARIA roles, viewport meta, screenshots. 15 loaded; dogbunnypuzzle.com failed (`ERR_TUNNEL_CONNECTION_FAILED`). Loaded from a datacentre, so ad loads vary. **Byte caveat (corrected in verification):** the first run's "KB" summed `content-length` where a response had one (compressed) and the decoded body otherwise, so it was neither wire nor decoded size; for Tatham's Net page it gave 330 KB where the wire transfer is 187 KB (413 KB decoded). A verification re-run of 5 pages with CDP wire bytes ([V2]) is quoted beside the first-run figures below, and the audit script now records wire and decoded bytes separately. Ad-funded pages also varied up to 3× in requests between runs, so treat their counts as single snapshots (L).
- **[M2] Comment coding.** 23 HN threads (2,935 comments, original posters excluded) via the HN Algolia API; crude regex theme counts, with each quoted complaint read in context. An independent re-coding [V3] reproduced only the first place (mobile/touch); the order of the other themes depends on the keyword list (downgraded in verification).
- **[M3] `PZLink` self-test.** 2,000 round trips over 10 grid shapes passed; 175/175 single-character edits to the payload of one 5×5 name rejected (expected miss rate 1/1296; header and check characters were not tampered in the test). Re-run in verification: same output.
- **[M4] History in Chrome 158 (plain tab, not the claude.ai frame).** `location.hash = 'a'` took `history.length` from 2 to 3; `location.replace('#b')` plus 20 more replaces left it at 3 while `hashchange` still fired; one Back left the hash state.

**Brand names are evidence only** and must never name, skin or describe a @puzzle template (Wordle, Connections, Strands, Pips, Spelling Bee, Puzzmo, Cross|word, Circuits, Pic-a-Pix, Queens, Tango, Zip, Wend, Kuboble, Figure, Yellow, SudokuPad, PuzzleScript, The Password Game and others). "Sudoku" is a Nikoli trademark in Japan and "Picross" is Nintendo's; say "nonogram". See `research/legal/ip-trademarks-licensing.md`. **No template may recreate any named game's name, rules presentation, art, levels or look.**

---

## TL;DR

1. **The best are fair by policy.** Tatham's rule: a game must be one "which a player can only fail to complete through demonstrable lack of skill"; Undo "doesn't count" as a fix [S3] H. Unfairness complaints in [M2] were breaches of it: unsolvable random states [S34], a non-unique daily [S19], a "minimum 29 clicks" beaten with 27 [S42] (M).
2. **Every instance has an identity.** Tatham gives each puzzle a game ID and a random seed, and any text is a seed, so friends can race [S2] H. puzz.link puts the whole puzzle in the URL [S32] H. Puzzle Team prints a Puzzle ID under the board [M1]. In an artifact, a `PZLink` hash name does the same (68 characters for 9×9 with 10 symbols) [M3] H.
3. **Arrive on the board.** The indie hits show a playable board above the fold at phone width. Figure adds a live goal ("Clear everything in 9 moves") and a device hint ("Tap any tile in the bottom row") [M1] H. Failures: a 2026 Show HN site's "Create a free account to keep playing" [S40] M; Tatham's JS page has no viewport meta, so its 193 CSS-px board shrinks to roughly 77 px on a phone [M1] H (size L).
4. **Lightness is a feature players name.** Tatham's pages: 3 requests from one host, about 145–190 KB on the wire (340–420 KB decoded) [V2] H. The ad-funded and NYT pages: 150–800 requests to 10–176 hosts, varying by run; 1.3–3.2 MB on the wire and 6–11.5 MB decoded in the re-run (the first run's mixed count said 4.2–6.4 MB) [M1][V2] H for order of magnitude, L for exact figures (corrected in verification). Players praise "no ads", "no tracking", "fully offline after first load" [S8][S38] M.
5. **Input is where good sites quietly lose.** Mobile/touch was the top theme in [M2] (270 of 2,935 comments). Fixable failures: right-click opening the context menu or failing on a Mac [S36][S40]; fast taps dropped or doubled, even on NYT's Wordle keyboard [S19][S45]; WASD read as characters on non-Latin layouts [S43]; no keyboard play [S38][S45]; a drag counted as many moves [S38].
6. **Respect the genre's own controls.** Experts expect de facto annotation: centre, corner and colour marks with Shift/Ctrl for Latin squares [S31] H; a secondary-click cross for shading genres. A 2026 site's Star Battle "diverges from penpa, puzpre, and puzzleteam" and felt "like an afterthought" [S40] M.
7. **Pressure must be opt-in.** Players asked to hide timers and click counters even on games they loved [S36][S42]; "Why does sodoku need a fail counter in the first place?" [S40] M.
8. **Show the humans.** NYT: "We're humans making these puzzles every day" [S17] H. Puzzmo's crossword lead wants "to make it very clear that humans made these" [S16] H. Both put a byline on the first screen [M1]. In 2026 HN took a symmetric "diamond" nonogram for AI output (the maker replied he had drawn it by hand; about half the set was AI-made) and called one site's newspaper styling a stock Claude look: "all the sites it does this way look exactly the same" [S40] M. Trivial content reads as machine-made whoever made it (corrected in verification).
9. **2026 is a glut, so craft is the moat.** KrazyDad (7k–9k human visitors a day, flat while bots grew) estimates, from his mail, Reddit, HN and Amazon listings, "a roughly ten-fold increase in the number of puzzle websites, puzzle apps, and new puzzle varieties since January of 2026", and "can't and won't do 'one-shot' prompts" [S23] H. Puzzle Show HNs reaching ≥100 points fell to about 1% in 2026 [I4].
10. **Social works best ambient and personal.** Puzzmo dropped chat (under 10 messages a day among tens of thousands of signed-in users) [S12] H and reframed results as "competing with past you" [S10] H. 2025's communal hit had 200,000+ players solve all 24,976,511 solvable 5×5 nonograms [S41] H. That number is exactly the count of 5×5 grids solvable by row-and-column line logic alone; 25,309,575 have a unique solution [V1] H.
11. **Dailies are a ritual with a number, a date and a name.** "It's one a day—you put it down and come back tomorrow" [S17] H. Pips ships three daily tiers, and Easy has a deliberate "toehold" [S18] H.
12. **Dependencies kill puzzle sites.** clickmazes was "all but moth-balled" by 2014 when Java died [S24] H; Draknek's founder calls many old games "broken or unplayable" [S28] H; The Password Game's live Wordle, YouTube and Street View rules broke for some players [S34] M. A self-contained artifact avoids all three.
13. **Make the template a text file a stranger can edit.** PuzzleScript games are plain text with fixed controls (arrows/WASD, X/C/Space/Enter act, Z or U undo, R restart, Esc to title) [S27] H; Puzzmo defines variants in JSON front-matter [S9] H. That is the model for "Make your own" (QB28).
14. **The quality bar (QB1–QB28)** closes Findings; each criterion has a pass condition, a test, an exemplar pattern and an observed failure.

---

## Findings

### 1. The exemplars at a glance

| Exemplar | Signature strength (borrow the pattern, not the game) | Known weakness | In an artifact? |
|---|---|---|---|
| Tatham's Portable Puzzle Collection (2004–; web via WASM) | 40 genres under one fairness policy; game IDs and seeds; presets + Custom; Solve on the undo chain; tiny pages [S1–S4] H | Spartan look; web page not phone-ready; generated puzzles flat to Nikoli fans [S6][S8] M; [M1] | Yes: `wasm` is servable in a multi-file artifact [I1]; a plain-JS rebuild per genre is realistic |
| Puzzmo (2023–) | Today page shows each puzzle as it plays; variants as data; personal-first results; ambient social [S9–S15] H | Heavy hub page: 727–797 requests in the first run, 224–280 requests and 1.3–2.2 MB on the wire in the re-run (ad load varies); ad for free accounts [M1][V2][S13] | Mostly: board-as-`thumb.png`; leaderboards only inside a remixer's org (`db`) [I1][I4] |
| NYT Games web | One-a-day ritual; number, date and editor on a calm splash; three daily tiers; beta-then-analytics pipeline [S16–S18] H | Web UX "awkward and buggy", double-registering keys [S19] M; 150–191 requests, login and subscription offers on the splash [M1] | Yes, except accounts and subscriptions |
| Conceptis (2002–) | Craft at scale; artist-made picture puzzles; archive thumbnails that show your progress [S20] H | Credit store; dated UI (L) | Yes (progress in `artifact` or local state) |
| Puzzle Team "puzzle-\*.com" | One shell for 42 genres; 5×5–25×25; special dailies/weeklies/monthlies; Puzzle ID and progress permalink; night mode [S21] H | 229–467 requests to 106–169 hosts across runs, ads around the board [M1][V2] | Yes (without ads) |
| KrazyDad (2005–) | Author voice; free and printable; candour about software generation; solving guides [S22][S23] H | Older UI (L) | Yes; printing needs the `downloads` capability [I1] |
| clickmazes (1997–) | One rule family explored in depth per collection; credits other designers [S24] H | Lost its audience when Java died [S24] H | Yes |
| increpare / PuzzleScript | 518 games, 400 in-browser [S25]; a text-defined engine with fixed controls and standalone export [S26][S27] H | "best for turn-based, keyboard-controlled games" [S26] H | Yes: the closest existing model of a single-file puzzle |
| Draknek & Friends (2013–) | Curation of "elegant puzzle games" [S28] H | Old games "broken or unplayable" [S28] H | Lesson only |
| Bart Bonte (2005/06–) | One-person studio; wordless, one idea per level; a proper ending [S29][S30] H | Upkeep of an old catalogue [S30] H | Yes |
| SudokuPad | Expert input: multi-select, four mark layers, modifier keys [S31] H | Blocks pinch-zoom [M1] | Yes (DOM or SVG) |
| puzz.link / pzprjs | Whole puzzle in the URL; per-genre input modes, encoder and named answer checks [S32] H | Desktop-first look [M1] | Yes, with `PZLink` [M3] |

### 2. Simon Tatham's collection: the breadth and fairness benchmark

**What makes it excellent.**

- **A written fairness policy.** "A fair game is one which a player can only fail to complete through demonstrable lack of skill". Every generated puzzle must have a solution, and with hidden information "it must be possible to deduce a correct move at every stage" [S3] H.
- **Uniqueness by genre.** It is required where it matters (Solo) and not forced where it is meaningless (Twiddle) [S3] H. `puzzle-design-theory.md` §3–4 covers the theory.
- **Identity.**
  - Two IDs: a descriptive game ID and a random seed. "Any text at all is a valid random seed", which "provides a way for two or more people to race to complete the same puzzle" [S2] H.
  - Seeds can change meaning between versions, so descriptive IDs are the durable form [S2] H.
  - The JS page offers "Link to this puzzle: by game ID / by random seed" [S4] H.
- **Uniform controls.** Every game has New, Restart ("This can be undone"), Undo to the start of the session, Redo, and Solve. Solve "adds the solved state to the end of the undo chain", so you can undo back into solving [S2] H.
- **Breadth with control.** 40 games [S1] H, each with a Type menu of presets plus Custom [S2] H.
- **Privacy as a feature.** The manual says the games "deliberately do not ever save information … (This is because I expect at least some people to play them at work …)" [S2] H. **Corrected in verification:** that sentence (§2.4) predates the newer Preferences dialog. The same chapter now documents a Preferences menu item and a `--delete-prefs` option, and the live JS build writes preferences the player sets to `localStorage` under "<path> preferences" [S2][S56] H. Still no scores, saved games or progress: the policy is "store only what the player explicitly configured".

**What players say** (4 HN front-page threads, 2017–2025, 200–274 points each) [S5–S8] M:

- **Praise:** "no ads, no useless gamification, but well polished and varied puzzles"; Mines never forces a 50/50 guess; seeds to share "or for a bug report"; installed "on every single phone I've had since my HTC Dream"; "a very pure and unencumbered form".
- **Complaints:** wishing it "didn't look like it's from 2012 … Some of the UI design elements are also frankly confusing" (2025); breaks at 200% DPI; the desktop version "doesn't really play nicely on touchscreens"; Tents cannot be annotated, which caps size; hand-made Nikoli puzzles are "a lot more fun than the autogenerated ones", though Galaxies is a genre whose generated instances "are often satisfying" (matching `puzzle-design-theory.md` §9).

**Measured.** The Net and Pattern JS pages each load in 3 requests (HTML, JS, WASM) from one host: Net 187 KB on the wire (413 KB decoded), Pattern about 146 KB gzip (344 KB decoded) [V2] H (the first run's mixed count said 254–330 KB; corrected in verification). There is no viewport meta, so a phone lays them out at a 980 px layout width (visual scale 0.398 at 390 px) and Net's 193 px board renders about 77 px wide [M1][V2] H.

**Take for @puzzle.** Adopt the policy, the IDs, the control set and the lightness. Reject the presentation: the reference implementation is not a phone-first design.

### 3. Puzzmo: design and social layer as a product

- **The board is the thumbnail.** Puzzmo presents "all our games on one page together looking exactly the way they look when you open them up". The model is the newspaper page, where a new game can sit "alongside the game that you already like" until curiosity wins. The cost is "pre-solving": players solve from the preview, so speed leaderboards measure typing. The fix was not to hide the preview. It was to move first-place finishers to a separate champions board and to emphasise friends over global boards [S14] H.
- **Personal before global.** After launch they de-emphasised global competition: "Now, you're mostly competing with past you". Personal records are flagged, and for players who have global leaderboards switched on, a global rank shows only if under 250 [S10] H.
- **The page adapts to the player.** With 11 public games, games you don't play move down the today page [S11] H.
- **Ambient social beats chat.** Chat was removed. Tens of thousands of signed-in users posted "under ten chat messages … per day", and chat was the only content that needed moderation [S12] H. Players "are a lot more interested in leaderboards, daily news, and profile stats than with … trying to collab" [S13] H.
- **Variants as data.**
  - On 1 April 2024 every game shipped a "weird" variant. To make that cheap, the team built three tools [S9] H:
    - JSON front-matter on each puzzle file (display name, short description, variant);
    - "Deeds", key–value completion facts such as `time`, `hints`, `points` and `best-word`;
    - expression strings that define extra leaderboards without API code.
  - The goal was to give "the folks who are thinking about games every day" control [S9] H.
  - Scale: 43k leaderboards and 10 million entries by August 2024 [S52] H.
- **Hiding latency is design.** Circuits Royale uses an LLM as word judge. The answer "falls" for ten seconds before its verdict lands, which paces the room and hides inference time. Each accepted answer adds 2 s to the round, which "layers collaboration on top of competition" [S15] H.
- **The game page gives the game the room.** The redesign maximises the game area and puts meta layers in one collapsible sidebar. Free accounts still see an ad there [S13] H.
- **Measured.** In the first run the Today hub made 727 requests to 156 hosts (about 6.1 MB by the mixed count). The re-run saw 224–280 requests to 10–57 hosts and 1.3–2.2 MB on the wire, so the weight is real but the figure swings with the ad load [M1][V2] (corrected in verification). It was the only one of the 15 loaded pages whose own page followed OS dark mode (mean screenshot luminance 198 light vs 61 dark; re-run 198 vs 50) [M1][V2] H.

**Take for @puzzle.**

- A thumbnail that *is* the board: the artifact's `thumb.png`, rendered from the real first instance.
- A CONFIG/variant block.
- A completion panel that leads with your history.
- No chat.

### 4. NYT Games web: polish as ritual

- **Positioning.** "We offer elegantly designed, clean puzzle games. It's one a day—you put it down and come back tomorrow. It fits into your life." No binge-play, no in-app purchases, and "humans making these puzzles every day" [S17] H.
- **Process.**
  - About 100 staff [S17] H.
  - An annual hackathon, then development review, then public beta, then analytics on return play [S17] H.
  - Digits launched in April 2023 and was discontinued four months later. Connections launched in June 2023 and became the second most played game [S17] H.
  - Pips went from an internal Game Jam (May 2024, prototyped with physical dominoes) to a Canada-only beta (April 2025) and a global launch (August 2025): "15 months from the original idea" [S18] H. Independent coverage confirms the global launch on Monday 18 August 2025, on web and in the apps at once [S54][S55] H; the Canada beta is attested only by the editor's interview (M).
  - The head of Games called Pips "the first game in our collection to include drag-and-drop gameplay and an interactive 'How to Play' experience", with easy, medium and hard daily puzzles [S55] H (press release quote).
- **Difficulty as three daily doors.** Pips gives three puzzles a day (Easy, Medium, Hard). Easy has 4–5 dominoes and takes 15–45 minutes to make; Hard takes "a few hours". Almost all Easy puzzles have a "toehold" where "only one domino makes logical sense" [S18] H. The editor said it "appeals equally to non-native English speakers" [S18] H.
- **First screen.** The Connections and Wordle web splash at phone width shows a one-line promise, Play, the date, the puzzle number and the editor's name, but also Log in, a "75% off" subscription button and a Google sign-in overlay [M1] H. It costs 150–191 requests to 54–57 hosts (4.3–5.2 MB by the mixed count) [M1]; the Connections re-run saw 164–171 requests to 44 hosts, 3.1–3.2 MB on the wire and 11 MB decoded [V2] H. The page did not change under OS dark; in the re-run only the third-party Google sign-in sheet turned dark [M1][V2] H.
- **Criticism.**
  - On HN, players called the Pips web UX "awkward and buggy" [S19] M.
  - The Wordle keyboard "will double register the same letter if you tap a neighbouring letter" [S19] M.
  - After an app switch, Spelling Bee "ignores your first tap" [S19] M.
  - One player met a Pips puzzle "which didnt have a unique solution" [S19] M.
  - Zach Gage: "Their platform is terrible … it is non-existent". He also said the NYT "tends to target either super high-end players or super low-end players" [S16] H (quote).
  - In December 2026 an Ask HN asked "Why does LinkedIn have games?" and drew engagement-farming criticism of newspaper and network games [S48] M.

**Take for @puzzle.**

- Copy the ritual frame: number, date, credit, one tap to play, and three tiers with a toehold in the easiest.
- Do not copy the weight or the ad stack.
- Test fast-tap input harder than they appear to.

### 5. The long-running puzzle libraries: Conceptis, Puzzle Team, KrazyDad, clickmazes

- **Conceptis** [S20] H. Claims are the company's own (M for numbers).
  - Online since 2002, with 20 people making "more than 25,000 new logic puzzles each year". The FAQ says "over 110 new puzzles every week", published Fridays at 12:00 GMT.
  - Positioning: "language independent logic puzzles which are solved requiring no previous knowledge and using logic alone".
  - Picture-logic puzzles "are created manually by professional artists" and priced higher.
  - "Active puzzle thumbnails reflecting real solving progress" show each saved puzzle's state in the archive.
- **Puzzle Team** [S21] H.
  - One shell serves the 42 genres in its "More Logic Puzzles" menu (40 puzzle-\*.com domains), with 32 language subdomains.
  - The Nonograms page offers 5×5 to 25×25, Special Daily, Weekly and Monthly, Daily, Weekly and Monthly Pictures, Hall of Fame, Statistics, "Specific puzzle", "Mass Print", Night mode, "Sticky toolbar", "Become a Patron", and under the board a Puzzle ID, "Progress Permalink" and "Progress Screenshot".
  - Players praise "a similar and consistent UI" across genres [S6] M. On mobile they find it "ok-ish" [S7] M.
  - Measured: the board sits between two ads, with 467 requests to 169 hosts [M1] H (re-run: 229–263 requests to 106–111 hosts, about 2.1 MB on the wire [V2]).
- **KrazyDad** [S22][S23] H.
  - Free since 2005, "over two million free puzzles", made by software Jim Bumgardner writes, with care for "unique solutions" and difficulty measurement.
  - His 2026 essay makes four points:
    - Human traffic is "about the same as it has always been" (7k–9k uniques a day): demand is flat while supply grows. (Corrected in verification: an earlier draft said he had "deliberately kept" it steady; the post reports it as an observation.)
    - He estimates a ten-fold rise in puzzle sites and apps since January 2026 and calls it "a glut".
    - Bots are about 90% of his traffic.
    - He defines AI slop as "content produced by non-experts with bad taste, using power tools", and will never use "one-shot" prompts to make puzzles. He does now use AI to write his generator scripts, through "a very careful series of prompts" that spell out algorithms, solving methods and difficulty measurement: the model for @puzzle's own pipeline.
  - Recent improvements include "step-by-step solving instructions" for his most popular puzzles and "weeded out some bad puzzles".
  - An HN reader recommended KrazyDad over an AI-styled site because its puzzles are "types the author invented, and isn't AI slop" [S40] M.
- **clickmazes** [S24] H.
  - Andrea Gilbert's collection, "Online since 1997", is organised by rule: "puzzles all based on the wriggle rule", "the tilt rule". It credits outside designers (a collection "from the hands of Oskar van Deventer").
  - When Java applets died, "By 2014 my site was all but moth-balled". The reboot uses current web tech, including PuzzleScript.

**Take for @puzzle.**

- Progress-aware archives (Conceptis).
- One shell for a genre family (Puzzle Team).
- An author's voice, solving guides and candour about method (KrazyDad).
- Collections that explore one rule deeply (clickmazes).
- Self-contained code, so the work outlives its platform.

### 6. Designer-led web puzzles: increpare and PuzzleScript, Draknek, Bart Bonte

- **increpare.** Stephen Lavelle's index lists 518 entries: 400 web-browser, 131 PuzzleScript and 94 Flash [S25] H. Small, fast, public experiments at volume are the norm for the most admired designers.
- **PuzzleScript.**
  - Its author says it is "not a general purpose game making tool, it's not even a general purpose puzzle game making tool". It is "best for turn-based, keyboard-controlled games where you're moving a thing, or several things around" [S26] H.
  - Feature policy: add nothing unless "It would be useful in 2 or more possible games", "Someone wants to use it in a game they're actually making" and "It excites me" (the third condition was omitted in the first draft; corrected in verification) [S26] H.
  - The engine's key handler uses arrows/WASD to move; X, C, Space or Enter to act; Z or U to undo; R to restart; Esc to return to the title screen [S27] H (re-read in verification: `checkKey` switches on legacy `keyCode`, not `event.code`). Every PuzzleScript game shares this vocabulary.
  - Games export as standalone HTML, and share links can be made updatable through a gist [S26] H.
- **Draknek & Friends.** Since 2013 it has made and published "elegant puzzle games". Its founder notes that many of his games from 2006 on "are now broken or unplayable" [S28] H.
- **Bart Bonte** [S30] H (2018 interview):
  - A one-man team ("all the code, graphics and music") who started in Flash in 2005/06.
  - One of his colour-titled mobile games passed "four million Google Play downloads" at 4.8/5 "without much attention in the press".
  - He called that game "a love letter to the touchscreen", made by trying "to forget years of mobile game conventions". Each level has "its own logic", and "it feels good to me if a game has a start, middle and a proper end".
  - On method: "Forcing yourself to use a limited number of elements for one particular game helps to keep a project rather small", and add "a personal message or drawing … for the player somewhere in the game".
  - On upkeep: "I can't neglect older games".

**Take for @puzzle.**

- A fixed constraint per release (one verb, one palette, one rule family).
- A shared control vocabulary across all templates.
- A real ending.
- A small personal touch.
- Volume of small experiments, curated.

### 7. Expert-grade input: SudokuPad and puzz.link

- **SudokuPad** [S31] H documents a full input grammar:
  - Selection: click or drag to select; Ctrl to add or remove; arrows to move; Shift or Ctrl with arrows to extend; Ctrl+A, Ctrl+Shift+A and Ctrl+I for all, none and invert.
  - Marks: digits enter a value in the current mode; Space and PgDn cycle modes; Z is digit mode ("Y on German keyboard layout"); Ctrl+digit gives a centre mark, Shift+digit a corner mark, Ctrl+Shift+digit a colour.
  - Undo and redo: Ctrl+Z and Ctrl+Y.
  - Each puzzle page opens with its author, its rules and a link to a solving video. The Check button tests "basic sudoku rules" only.
  - Its viewport meta asks browsers to disable pinch-zoom (`user-scalable=no, maximum-scale=1.0`) [M1][V2] H. That conflicts with WCAG 1.4.4 resize text (see `accessibility.md`). Safari on iOS has ignored `user-scalable`, `minimum-scale` and `maximum-scale` since iOS 10 [S53] H, so the block bites in other browsers (by default in Chromium-based ones; not tested here, L) (refined in verification).
- **puzz.link / pzprjs** [S32] H.
  - A whole puzzle lives in a URL such as `puzz.link/p?skyscrapers/5/5/g2l2g43l35`.
  - Each genre implements its own input modes, an `Encode` for URLs, a `FileIO`, and `AnsCheck` with named failure codes and messages.
  - For shading puzzles "autocheck consistently only triggers when all cells are decided".
  - The database indexes puzzles rather than republishing them, and "the copyright lies with their" authors.

**Take for @puzzle.**

- Ship the genre's expected annotation layers and modifier keys (QB16).
- Give every rule violation a named code and message.
- Never block zoom.
- Use descriptive permalinks for player-made and curated puzzles (§10).

### 8. What HN launch threads reveal (2019–2026)

The threads run from 1,859 points (a graph puzzle) and 1,413 (The Password Game) down to a 175-point communal nonogram board [S34–S47], plus older threads on PuzzleScript, ad-free games and a nonogram site [S49–S51]. `creator-growth.md` §3 read 13 of them for launch tactics [I4]; this section reads them for **product quality**.

**Praise patterns** (M):

- **Discoverable without words.** "with no instructions in about 60 seconds" [S37]; "Self-documenting. No description needed" [S38].
- **Honest optimums as a target.** "having the total moves displayed as a goal is super helpful" [S38].
- **Small, finite sessions.** "I won't get sucked into a non-stop treadmill" [S42].
- **Colour-blind support and hand-drawn warmth noticed** [S39][S37].

**Complaint patterns**, with the share of 2,935 non-author comments matching a crude keyword set [M2] M for counts, L for ranking below first place (downgraded in verification). A re-coding with independent keyword sets over freshly fetched threads [V3] (2,925 non-OP comments) put mobile/touch first again (271–314 mentions; still first, 213, without the No-Bullshit Games thread), and bugs/stuck at 189–227. But hints/solutions (244–264) and rules/instructions (229–251) then outranked bugs, and ads/sign-up/tracking fell to 129–175, half of it from two ad-themed threads. Counts are mentions, not complaints; only "mobile first" is robust.

| Theme | Matches | Representative specific complaint | Fix (criterion) |
|---|---|---|---|
| Mobile, touch, small screens | 270 | Goal image cut off on an iPhone SE with no way to scroll [S43]. "It doesn't work. Especially on mobile" [S37]. A GPU game "unreadable" in portrait [S46]. | QB1, QB19 |
| Bugs, stuck, unsolvable states | 189 | The Password Game reached impossible states through random captcha digits and a chess move clashing with element sums [S34]. A dead state with "all the rabbits and the dog to one node" [S37]. | QB10, `puzzle-design` B |
| Ads, sign-up, tracking | 176 | "Create a free account to keep playing" after one puzzle; "Why ask for an account / sign up at all?" [S40]. A monetisation-prompt hook found in the page source [S40]. | QB1, QB4 |
| Hints and solutions | 155 | "You need to have a, 'Okay, I've tried 10 times … what's the answer?' button" [S46]. | `game-feel` §9 |
| Unclear rules | 118 | "No instructions. No idea what the objective is. Gave up after 60 seconds" [S38]. Acronyms never expanded [S46]. "'Build your word here' really confused me" [S45]. | QB2, QB3 |
| Share, daily, links | 96 | "the URL only captures attempts, so there's no real way to link to the puzzle itself" [S40]. Many "make it a daily with share" requests [S36][S39]. | QB5, QB27 |
| Timer and pressure | 56 | "an option to hide the timer, because being under time pressure … can stress me out" [S36]. "'Relaxing' and … counting number of clicks … doesn't work" [S42]. | QB11 |
| Flashing | 45 | "Too much flashing at the end … put an epilepsy warning on it" [S37]. | `game-feel` "Never" list |
| Right-click and context menu | 34 | "Right/control click does not work on a Mac" [S36]. Right-click "popped up the context menu but also placed a star" [S40]. | QB13 |
| Keyboard | 38 | "Keyboard shortcuts would be a nice addition" [S38]. "Consider using key codes instead of characters" [S43]. | QB12, QB15 |
| Back button and history | 14 | "I'm not able to return to the previous site on mobile safari" [S43]. Redirect handling trapped the user [S36]. | QB17 |
| Colour vision | 11 | Four separate colour-blind players on one sliding-pieces launch: "My colour blindness says 'never again'" [S38]. | `accessibility.md` §6 |

**Generated-looking content players flagged:**

- Symmetric "diamond" nonograms, with "hard" just a bigger diamond [S40]. A player called them AI-made; the maker replied that he drew the diamond himself and that the AI-made half of the set was "actually better". The failure is triviality, not provenance (corrected in verification).
- A board that came "already solved", and too many zeros [S35].
- "Same problem over and over" in levels 7–15, and a level offering 3 moves that needs only 2 [S44].
- An 11-move daily solved "accidentally … on my first try", lacking "that elegant 'idea'" [S39].

**The Password Game.** Its escalating rule stack drew delight ("This made me angry. Good job.") and heavy complaints [S34] M:

- some rules depend on the clock and on live outside services (today's Wordle answer, a YouTube video's length, a Street View location);
- one user's content blocker broke the embedded map;
- random elements produced unsolvable states;
- editing a long string on a phone was hard.

The rule-stack idea transfers to an artifact. The outside data does not, and CSP forbids it anyway [I1].

### 9. Craft signals in 2026: provenance, art direction, curation

- **Provenance.**
  - NYT, Puzzmo and SudokuPad all name a person on the puzzle's first screen [M1][S31].
  - Puzzmo's crossword shows constructor notes after the solve, because "People think that computers are generating them" [S16] H.
  - LinkedIn's Principal Puzzlemaster on readiness [S33] M (interview):
    - "Enjoying a puzzle yourself doesn't make it a good one".
    - "Write a puzzle that someone who's never solved a puzzle before would enjoy".
    - Watch players on day 1 and again after "10 days, 20 days".
    - A design has peaked when new examples "feel worse".
  - LinkedIn favours logic over word games so they work across forms of English [S33] M.
- **Art direction.**
  - The admired indie pages each have one clear visual idea: a dark minimal field (sliding pieces), neon shapes on navy (daily tile-clear), hand-drawn doodles (graph puzzle), a single-hue world per release (Bonte) [M1][S30][S37].
  - The "newspaper aesthetic" was named in 2026 as one of the "20-30 different strongly themed websites" Claude makes that "look exactly the same" [S40] M.
  - The default look is now a negative signal on HN (L).
- **Curation.**
  - Every praised generated-puzzle launch described a human pass. One sliding-pieces creator was "generating levels and playing through thousands of them myself to curate a smaller list" [S38] M. A daily tile-clear creator plays "through puzzles that look promising" and sends "the rest … back to the void" [S39] M.
  - KrazyDad "weeded out some bad puzzles" [S23] H.
  - Conceptis picture puzzles are hand-made by artists [S20] H.

### 10. What a single-file artifact can and cannot reproduce

| Best-in-class pattern | Exemplar | Artifact path | Limit |
|---|---|---|---|
| Board on arrival, no gate | indie hits [M1] | Default | None |
| Instance ID and permalink | Tatham, puzz.link, SudokuPad [S2][S32][S31] | `#name` from `PZLink` (descriptive) or `#<type>-<preset>-s<seed>` (seeded); read on load and on `hashchange` | ASCII letters, digits and hyphens only. Reserved: `settings`, `sidebar`, `customize`, `upgrade`, `downloads`, `comment-*` [I1] |
| Move without history spam | (fails in [S43]) | Write the hash with `location.replace('#…')`: no new entry, `hashchange` still fires [M4] | Behaviour inside the claude.ai frame not yet probed (Open question 3) |
| Daily with number and date | NYT, Figure | Local-date index (`html5-puzzle-engineering.md`) | None |
| Three daily tiers | Pips [S18] | Three seeded instances per date | Curate offline; never generate unreviewed instances live (`puzzle-design` §9) |
| Native C engine via WASM | Tatham [S4] | `.wasm` file in a multi-file artifact [I1] | Not a single document; the remixer's Claude cannot easily edit it |
| Progress-aware archive thumbnails | Conceptis [S20] | Render mini-boards from saved state | Gallery thumbnail is a static `thumb.png` [I1] |
| Print a batch | Tatham, Puzzle Team, KrazyDad | `downloads` capability (SVG or PDF) | `window.print` is blocked [I1] |
| Friend and global leaderboards | Puzzmo | `db` inside a remixer's org | Explore visitors cannot save [I4] |
| Communal goal | 5×5 board [S41] | `db` + `room` | Same limit; bot-proofing needed (players worried a bot would "ruin the fun" [S41]) |
| LLM judge with hidden latency | Circuits Royale [S15] | `sample` capability + a deliberate 5–10 s "flight" | Owner's copies only; see `ai-native-games-2026.md` |
| Live outside data | The Password Game [S34] | Impossible (CSP) | Ship self-contained data |
| Ads, accounts, credits | Puzzle Team, Conceptis | n/a | Not wanted |

`PZLink` usage (tested [M3]):

```js
// Encode the current instance, show its ID, and keep the hash in sync without adding history entries.
let currentId = PZLink.encode({ type: 'nono', w: 5, h: 5, k: 2, cells: solutionOrGivens });
document.querySelector('#puzzle-id').textContent = currentId;   // visible ID (QB5)
location.replace('#' + currentId);                              // no new history entry [M4]
addEventListener('hashchange', () => {
  const name = location.hash.slice(1);
  if (name === currentId) return;      // our own replace() also fires hashchange [M4]: don't reload and wipe progress
  const inst = PZLink.decode(name);    // null if mistyped or truncated
  if (inst) { currentId = name; loadInstance(inst); } else showStartView();
});
```

(Guard added in verification: [M4] shows `hashchange` fires on `location.replace`, so the first draft reloaded the instance it had just written.)

For **seeded** instances, prefer a short name such as `#nono-10x10-g3-s8f3k2q`. Here `g3` is the generator version and `s…` the seed in base 36. The generator then re-creates the board, so old seeds must keep working or say so (`html5-puzzle-engineering.md` §1) [I5]. For curated and player-made puzzles, use `PZLink`. Its lengths for an all-maximum grid are 19 characters (5×5 binary), 60 (15×15), 137 (25×25), 68 (9×9 with 10 symbols) and 365 (30×30 with 4 symbols) [M3] H. Never encode the **solution** where the puzzle hides it (the hash shows in history [I1]). Encode givens or clues instead, or the solution only for genres where the picture is revealed anyway after solving.

### 11. The quality bar: 28 testable criteria

This complements [I2][I3][I5]:

- `puzzle-design-theory.md` §12 (idea, fairness, uniqueness, elegance, progression, red herrings, generation, evidence);
- `game-feel-and-ux.md` (juice layers 0–4; patterns P1–P20 covering timing, undo, error highlighting, hints, timers, win sequence, share text, dailies, streaks, settings);
- `accessibility.md` and `qa-automation.md` (WCAG, screen readers, automated gates).

Those items are **not repeated** here. Run all four lists before publishing.

Scoring: each criterion is pass or fail. **Release bar: all of A, B, D and E pass, and at most 2 fails in C, F and G together, each justified in the release notes (L).** "Test" says how to check it; automate where marked ⚙ (most fit the `qa-automation.md` harness, and [M1]'s audit script covers QB1, QB4 and QB19).

**A. Arrival (the first ten seconds)**

| # | Criterion (pass condition) | Test | Exemplar pattern | Failure seen |
|---|---|---|---|---|
| QB1 | **Board-first.** At 360×640 and 390×844 the playable board is fully visible without scrolling. The first legal move needs ≤ 1 tap from load. No account, email, consent wall or upsell comes before the first solved puzzle. | ⚙ Screenshot both sizes; script the first move; count open dialogs | Board above the fold with options around it [M1] | Sign-up wall after one puzzle [S40]; desktop-width page with a ~77 px board on a phone [M1] |
| QB2 | **Live goal line.** One persistent line states the goal with live numbers (≤ 12 words), plus a control hint for the current input type (touch vs pointer vs keyboard). | ⚙ Element exists; text changes after a move; hint differs under `hasTouch` | "Clear everything in 9 moves" + "Tap any tile in the bottom row" [M1]; one-line goal and controls under each Tatham game [S4] | Players clicking circles when the game wanted arrow keys [S43] |
| QB3 | **Rules in one tap, examples machine-checked.** Rules ≤ 120 words with at least one illustration. Every illustration is generated from real puzzle data and passes the game's own validator in CI. Every term or acronym is defined at first use. | ⚙ Word count; run each example through `validate()`; glossary lint | Per-puzzle rules card with author [S31] | A rules example that broke its own rule (">5" shown with 1+4) [S19]; undefined NMOS/PMOS/GND/VDD [S46] |
| QB4 | **Light page.** ≤ 350 KB on the wire (compressed transfer, the audit's `kb`) before the first move, and no host beyond the page and pinned allowed CDNs. | ⚙ [M1] audit (fixed in verification to count wire bytes) | 3 requests and 145–190 KB on the wire (Tatham) [V2]; hexagon pipes 306 KB by the first run's mixed count [M1] | 150–800 requests; 1.3–3.2 MB on the wire on ad-funded pages [M1][V2] |

**B. Instance identity**

| # | Criterion | Test | Exemplar | Failure |
|---|---|---|---|---|
| QB5 | **Visible ID + exact permalink.** Every instance shows an ID. Its `#name` link rebuilds the identical board in a fresh session. | ⚙ Copy link → new context → compare state hashes | Game ID and seed [S2]; whole-puzzle URL [S32]; "Puzzle ID" under the board [M1] | "URL only captures attempts" [S40] |
| QB6 | **Links survive releases.** Seeded IDs carry a generator version. Curated and player-made IDs are descriptive (`PZLink`). A link from an older version reproduces its board or says why not. | ⚙ Fixture of 20 links from the previous release | Tatham's warning that seeds change across versions, and his descriptive IDs [S2] | (Silent drift is invisible until players compare notes; L) |
| QB7 | **Daily = number + date + credit.** The daily view shows "#N · date · by X" (and the editor where there is one). | ⚙ DOM check on `#daily` | NYT splash; Puzzmo byline; "Daily Puzzle #1628" [M1] | (Anonymous dailies read as generated; L, [S40]) |
| QB8 | **Archive with progress.** Past instances can be reached, and each marks unplayed, in progress or solved. | Manual + ⚙ state fixture | "Active puzzle thumbnails reflecting real solving progress" [S20] | "How can I play previous ones??" [S39]; "would be nice … an indicator of which days you have already played" [S45] |

**C. Control and challenge**

| # | Criterion | Test | Exemplar | Failure |
|---|---|---|---|---|
| QB9 | **Honest difficulty choice.** ≥ 3 presets (plus Custom where the generator supports it). Playtest or solver effort ranks the labels in order. Higher labels differ in reasoning, not only in size. | Solver step and technique metrics + playtest medians (`puzzle-design` §7) | Three daily tiers with an Easy toehold [S18]; Type + Custom [S2] | "Hard" = the same diamond on a bigger grid [S40] |
| QB10 | **Verified par.** Any shown optimum, par or minimum comes from exhaustive search. Otherwise it is labelled "target". | ⚙ BFS/IDA* per shipped level; assert `par == optimum` | Optimal move counts shown as a goal [S38] | "I did it in 27 clicks, page says minimum is 29" [S42]; 3 moves given, 2 needed [S44]; a "calculated minimum" beaten [S7] |
| QB11 | **Pressure is opt-in.** Timer, move counter and any mistake or strike counter can be hidden. Deduction genres have no fail-out or mistake count by default. | ⚙ Default settings snapshot; toggles persist | Hideable timer (`game-feel` P12) | Fail counter on a Latin-square puzzle [S40]; "relaxing" next to a click counter [S42] |

**D. Input**

| # | Criterion | Test | Exemplar | Failure |
|---|---|---|---|---|
| QB12 | **Three-way parity.** Every action works by mouse, by touch and by keyboard. | ⚙ Per-modality solve scripts (`qa-automation` §8) | A keyboard cursor in every game [S3]; one shared key vocabulary [S27] | No keyboard play [S38][S45] |
| QB13 | **Secondary action without the context menu.** The board suppresses `contextmenu`. The secondary action also works via a visible mode toggle, Shift+click and long-press, and Ctrl+click works on macOS. | ⚙ Dispatch `contextmenu` and assert `defaultPrevented`; Mac Ctrl+click script | Shift-click for the reverse rotation [S36] | Mac right-click failing; menu plus a misplaced mark [S36][S40] |
| QB14 | **Burst-safe input.** 10 taps/s and 15 keys/s each register once, in order. A drag commits one move, on release. | ⚙ Input log equals state log after a burst | (none named; L) | Doubled letters in a major word game [S19]; dropped fast taps on iOS [S45]; drag counted per wiggle [S38] |
| QB15 | **Layout-independent keys.** Positional keys use `event.code`. Values use `event.key`. Alternatives are documented. | ⚙ Dispatch `code: 'KeyW'` with a non-Latin `key` | "Y on German keyboard layout" [S31] | WASD needed a language switch [S43] |
| QB16 | **Genre-native annotation.** The marks the genre's experts expect exist, on their de facto controls. Latin squares: centre, corner and colour marks with Shift/Ctrl. Shading: cross or dot on secondary click. Rotation: lock. | Genre checklist reviewed by an expert solver | Four mark layers with modifiers [S31] | No annotation in a placement genre [S6]; Star Battle against community conventions [S40] |

**E. Respect and robustness**

| # | Criterion | Test | Exemplar | Failure |
|---|---|---|---|---|
| QB17 | **Navigation integrity.** Moves never add history entries, and one Back leaves the game. Board gestures cannot trigger pull-to-refresh or swipe-back (`overscroll-behavior: none`, `touch-action: none` on the board). | ⚙ `history.length` unchanged after 20 moves [M4] | `location.replace` for hash updates [M4] | Back button trapped [S43][S36]; pull-to-refresh during play [S19]; Safari swipe-back mid-cut [S44] |
| QB18 | **Zero idle cost.** No `requestAnimationFrame` or interval runs while nothing animates. | ⚙ Count rAF callbacks over 5 s idle (expect 0) | (L) | "one core … always at 80% load … although nothing's really happening" [S38] |
| QB19 | **Phone-complete, zoomable.** At 320×568 the target or goal, the board and the primary controls can all be reached. Pinch-zoom is never disabled. | ⚙ Screenshots; viewport-meta lint (no `user-scalable=no`, no `maximum-scale` below about 2, e.g. Puzzmo's 1.00001) | (L) | Goal image cut off [S43]; desktop page [M1]; zoom-blocking meta on 2 of 15 pages (honoured outside iOS Safari [S53]) [M1] |
| QB20 | **Every theme, every screen.** Light, dark and unset all work, including modals, mini-games and win panels. | ⚙ `qa-automation` §5 matrix over *all* states | (only 1 of 15 loaded pages followed OS dark [M1]) | Unplayable in a mobile browser's dark mode [S37]; a sub-game "almost unplayable in dark mode" [S46] |
| QB21 | **Self-contained and offline.** Nothing at runtime outside the page and pinned allowed CDNs; the game stays fully playable with the network cut after load; no outside answer sources. | ⚙ Block the network after load and solve | "fully offline after first load" [S38] | Live outside sources (Wordle answer, YouTube, Street View) [S34]; Java and Flash attrition [S24][S28] |
| QB22 | **International by default.** No locale-specific trivia or slang in the base set unless it is the theme. Word games tell "not in word list" apart from "not today's answer". | Review by a non-US tester; validator message test | Logic over words for an international audience [S33]; "appeals equally to non-native English speakers" [S18] | US sports-team names as the first puzzle [S45]; "not a valid word" for valid words [S45] |

**F. Craft**

| # | Criterion | Test | Exemplar | Failure |
|---|---|---|---|---|
| QB23 | **Visible human provenance.** A byline or credit, plus one honest sentence on how instances are made (hand-made / generated + curated / generated + solver-checked). | DOM check + release-note review | Bylines on the first screen [M1]; constructor notes [S16]; candour about software [S23] | Puzzles readers took for unreviewed AI output, even hand-made ones [S40] |
| QB24 | **Signature art direction.** A one-sentence visual concept and at least one signature element not in the shared kit. The default "AI site" looks (newspaper, glassmorphism, purple gradient) are avoided unless the concept requires them. | Reviewer compares a screenshot with the series and with 5 recent AI-built puzzle sites; the look must be identifiable | Doodle style [S37]; one hue per release [S30] | "this newspaper aesthetic … all the sites it does this way look exactly the same" [S40] |
| QB25 | **Variety audit.** 20 random shipped instances, viewed side by side, include none that are trivial (pre-solved, all-zero, symmetric blob) and no near-duplicates. The top tier shows distinct reasoning. | Contact-sheet review + similarity metric | Thousands generated, a few kept [S38][S39] | Hand-drawn symmetric diamonds that players took for AI output [S40]; pre-solved and zero-heavy boards [S35]; repetitive mid-levels [S44] |

**G. Social and remix**

| # | Criterion | Test | Exemplar | Failure |
|---|---|---|---|---|
| QB26 | **Personal-first results.** The completion panel leads with your own history and records. Global or friend comparison is secondary or opt-in. | Screenshot review | "you're mostly competing with past you" [S10] | Global boards that make players "feel bad about a puzzle which they thought they did well in" [S10] |
| QB27 | **One shared moment.** A daily or seeded challenge everyone can play, with spoiler-free share text (`game-feel` P14). Where the platform allows, offer an optional communal goal. | ⚙ Share-text test; `db` feature flag | A communal board solved by 200,000+ players [S41] | Requests for "a daily one … share your scores" on non-daily launches [S36][S39] |
| QB28 | **Remix-ready.** Rules, palette, sizes, copy and level data live in one top-of-file CONFIG/data block. A fresh Claude makes 3 standard remixes (size, theme, new levels) by editing only that block, and every QB above still passes. | Remix drill with a fresh session + re-run of the gates | Variants defined in front-matter [S9]; plain-text game source [S26] | (Remixes that require editing engine code tend to break gates; L) |

---

## Implications for @puzzle

**Do**

- **Adopt Tatham's fairness sentence as policy**, word for word, in the skill: a player "can only fail to complete through demonstrable lack of skill" [S3]. `puzzle-design-theory.md` §12 B already tests for it.
- **Give every instance an identity.**
  - Show the ID under the board.
  - Write the hash with `location.replace`.
  - Use `PZLink` for curated and player-made boards, and versioned seeds for generated ones.
- **Open on the board.** Above or beside it go a live goal line, a control hint for the current device, and a one-tap rules card whose example is rendered from data and validated in CI.
- **Use one control vocabulary across all templates.**
  - Arrows/WASD (by `event.code`) and Enter or Space to act.
  - Z undo, Y redo, R restart (undoable), Esc menu.
  - Secondary action by right-click, Shift+click, long-press and a visible mode toggle.
  - Then add the genre's expert annotation layers.
- **Ship the ritual frame** for dailies: number, date, credit, three tiers, an Easy toehold.
- **Put provenance in the page.** A byline plus one sentence on how the puzzles are made and checked. Be candid: generated + solver-checked + human-curated is a strength when stated plainly [S23].
- **Give each template one visual idea**, written as a sentence in its CONFIG, with a signature element outside the shared kit. Review it against the stock AI looks before release.
- **Lead the completion panel with personal history.** Offer the communal or leaderboard layer only where `db` can work (a remixer's org) [I4].
- **Run QB1, QB4 and QB19 with `best-in-class-web-puzzles.audit.js`** on the built `file://` page. The rest of the ⚙ items belong in the `qa-automation.md` pipeline.

**Don't**

- Gate play behind anything: no account prompts, no email capture, no "rate us" before the first solve.
- Show a par you have not proven optimal, or a mistake counter in a deduction genre by default.
- Push history per move or per level, or let board drags trigger browser gestures.
- Depend on any live outside source of answers or content. It breaks under CSP now and with time later [S24][S28][S34].
- Block pinch-zoom, or test only the main board in dark mode.
- Ship any set, generated or hand-made, without a contact-sheet variety review. "Big diamond" (hand-drawn, as it turned out) is what HN now screenshots [S40].
- Use the default newspaper or "AI-site" look as a template identity.
- Name, describe or style a template after any product named in this report.

**Patterns to standardise in the library**

1. `PZLink` (this folder) and a `seedLink(type, preset, genVersion, seed)` helper (engineering library).
2. `InputMap`: a `code`-based key map with modifier layers, `contextmenu` suppression on the board, long-press as secondary, and a burst-safe event queue that commits drags on `pointerup`.
3. `GoalLine`: one live sentence plus a device-aware hint.
4. `RulesCard`: ≤ 120 words, with illustrations rendered from real puzzle data and checked by `validate()` in CI.
5. `ProvenanceLine`: byline, method sentence and version.
6. `ArchiveGrid`: mini-boards drawn from saved state, marked unplayed, in progress or solved.

---

## Open questions

1. **Blocked sources.** These could not be reached from this environment, and no network change was requested:
   - itch.io (403 by curl; WebFetch could not resolve it). "Highly upvoted itch.io web puzzles" are therefore not analysed from itch.io data. HN launches and the PuzzleScript ecosystem stand in for them.
   - Reddit (403 "Blocked").
   - creativereview.co.uk and fastcompany.com (403).
   - open.nytimes.com (403).
   - draknek.org (DNS failure; alan.draknek.org worked).
   - dogbunnypuzzle.com (tunnel failure during [M1]).
   
   Reddit player sentiment is therefore missing. HN skews toward developers, desktop users and privacy-minded players (L).
2. **NYT and Puzzmo onboarding beyond the first screen** was not walked through (how-to modals, first-run tips). [M1] captured only the arrival state, and the NYT pages are JS-rendered behind consent and sign-in prompts.
3. **Hash behaviour inside the claude.ai frame.** Does `location.replace('#…')` update the parent address bar and Share's Copy link the same way `location.hash = …` does? [M4] tested only a plain Chrome tab. A platform probe is needed before QB17 is final.
4. **How long can a hash be** in the artifact URL and in Share's Copy link? `PZLink` reaches 365 characters at 30×30 with 4 symbols [M3]. Large boards may need a seed form or the `artifact` capability instead.
5. **Phone reality.** [M1] is a headless desktop Chrome emulating a phone. Real iOS Safari and Android Chrome checks of QB14 (burst input) and QB17 (swipe-back) are still needed.
6. **Does QB24 work?** Can reviewers reliably tell a signature look from a stock AI look? A small blind sort with 5 reviewers would show whether QB24 is testable as written.
7. **Communal play on Explore.** Visitors cannot write to `db` [I4], so the communal pattern ([S41]) works only inside a remixer's organisation. Is a read-only "today's community progress", fed by the owner's org, allowed and useful?

---

## Sources

- [S1] Simon Tatham, *Simon Tatham's Portable Puzzle Collection* (home page) — https://www.chiark.greenend.org.uk/~sgtatham/puzzles/ — purpose ("two or three minutes"), the 40 games, MIT licence, JS/WASM versions — read: full
- [S2] Simon Tatham, puzzle collection manual, Chapter 2 "Common features" (version 20261129.8291b01) — https://www.chiark.greenend.org.uk/~sgtatham/puzzles/doc/common.html — common actions, undoable Restart, Solve on the undo chain, game IDs vs random seeds, racing on a seed, version caveat, Type menu and Custom, "deliberately do not ever save information" — read: full
- [S3] Simon Tatham, developer documentation, Chapter 6 "How to write a new puzzle" — https://www.chiark.greenend.org.uk/~sgtatham/puzzles/devel/writing.html — fairness policy, hidden-information rule, Undo "doesn't count", uniqueness by genre, generation methods, keyboard cursor how-to (table of contents) — read: §6.1–6.2.1 in full, rest by heading
- [S4] Simon Tatham, Net JS page — https://www.chiark.greenend.org.uk/~sgtatham/puzzles/js/net.html — Game menu, "Link to this puzzle: by game ID / by random seed", WASM note, one-paragraph rules and controls — read: full
- [S5] Hacker News, "Simon Tatham's Portable Puzzle Collection" (2017-04-30, 204 points) — https://news.ycombinator.com/item?id=14232692 — phone ports, Galaxies vs Nikoli-style generation, iOS touch problems — read: full (via HN Algolia API)
- [S6] Hacker News, same title (2022-07-20, 274 points) — https://news.ycombinator.com/item?id=32170592 — no-guess Mines, seeds for sharing and bug reports, Nikoli hand-made preference, Tents lacking annotation, Puzzle Team's "consistent UI" — read: full
- [S7] Hacker News, same title (2024-04-21, 212 points) — https://news.ycombinator.com/item?id=40107456 — "pure and unencumbered" interfaces, 200% DPI breakage, desktop version poor on touch, Flood "calculated minimum" misreading, Puzzle Team ads on mobile — read: full
- [S8] Hacker News, same title (2025-07-26, 200 points) — https://news.ycombinator.com/item?id=44691935 — "no ads, no useless gamification", "looks like it's from 2012", "not enough bling" for kids — read: full
- [S9] Orta Therox, "Augmenting Puzzmo: Making weird possible", Puzzmo Blog, 2024-07-16 — https://blog.puzzmo.com/posts/2024/07/16/augmentations/ — April 1 variants, front-matter, Deeds, augmentations, expression leaderboards, team of ~11 — read: full
- [S10] Orta Therox, "The new completion section", Puzzmo Blog, 2024-04-18 — https://blog.puzzmo.com/posts/2024/04/18/completion-sidebar-2/ — "competing with past you", personal records, rank shown if under 250 — read: full
- [S11] Orta Therox, "Towards a Dynamic Today Page Layout", Puzzmo Blog, 2025-01-06 — https://blog.puzzmo.com/posts/2025/01/06/today-grid-two/ — 11 public games, ordering by recency of play — read: full
- [S12] Orta Therox, "Dropping chat from Puzzmo", Puzzmo Blog, 2024-12-06 — https://blog.puzzmo.com/posts/2024/12/06/rm-chat/ — under 10 messages a day among tens of thousands of signed-in users; moderation burden — read: full
- [S13] Saman Bemel Benrud, "A preview of upcoming Puzzmo.com design changes", Puzzmo Blog, 2025-02-06 — https://blog.puzzmo.com/posts/2025/02/06/redesign/ — focus on the game, a single sidebar, ad for free accounts, ambient social over collaboration — read: full
- [S14] Zach Gage, "On pre-solving", Puzzmo Blog, 2025-07-11 — https://blog.puzzmo.com/posts/2025/07/11/on-pre-solving/ — puzzles shown as they play; newspaper-page discovery; pre-solving; champions board; friends over global — read: full
- [S15] Saman Bemel Benrud, "The Making of Circuits Royale, a Communal Word Game for the Web", Puzzmo Blog, 2025-09-08 — https://blog.puzzmo.com/posts/2025/09/08/the-making-of-circuits-royale/ — 10 s flight hiding LLM latency, +2 s per accepted answer, LLM judge pipeline — read: most (through the prompt section)
- [S16] Carli Velocci, "Charting the meteoric rise of newspaper games", Game Developer, 2024-12-17 — https://www.gamedeveloper.com/design/the-rise-of-newspaper-games — Gage on NYT's platform and audience targeting; Husic on human-made crosswords; Zawistowski on once-a-day plus sharing — read: full
- [S17] Boston University, "Everybody Is a Gamer" (profile of NYT head of games Jonathan Knight), 2024 — https://www.bu.edu/articles/2024/everybody-is-a-gamer/ — "one a day … put it down", "handcrafted experience", ~100 staff, hackathon → beta → analytics, Digits discontinued, 10× traffic — read: full
- [S18] Parade (syndicated by AOL), "How To Play 'Pips': Puzzle Editor Reveals 3 Tips", 2025-09-05 — https://www.aol.com/play-pips-puzzle-editor-reveals-162333022.html — three daily tiers, toeholds, creation times, Game Jam → Canada beta → global (15 months), non-native-speaker appeal — read: full
- [S19] Hacker News, "Show HN: A web version of Pips game" (2025-09-27, 38 points) — https://news.ycombinator.com/item?id=45392602 — players' reports on NYT web UX: awkward dominoes, Wordle double-registration, Spelling Bee first-tap loss, a non-unique Pips; pull-to-refresh; a rules example error. Cited only for player reports; the clone itself is not endorsed — read: full
- [S20] Conceptis, "About", "FAQ", "Pic-a-Pix" rules and history pages — https://www.conceptispuzzles.com/index.aspx?uri=info/doc/244 ; https://www.conceptispuzzles.com/index.aspx?uri=info/doc/330 ; https://www.conceptispuzzles.com/index.aspx?uri=puzzle/pic-a-pix/history — since 2002; 20 people; 25,000+ puzzles a year; 110+ a week, Fridays 12:00 GMT; artists make picture puzzles; active progress thumbnails; logic alone, language independent — read: full
- [S21] Puzzle Team, puzzle-nonograms.com home and FAQ — https://www.puzzle-nonograms.com/ — sizes, special daily/weekly/monthly, Hall of Fame, Specific puzzle, Mass Print, Night mode, 42 genres in the cross-site menu (40 puzzle-\*.com domains), 32 language subdomains, Puzzle ID and progress permalink, patron ad removal — read: full
- [S22] KrazyDad home page (December 2026) — https://krazydad.com/ — free printable and interactive puzzles since 2005, daily three-puzzle page, $10 tip line — read: full
- [S23] Jim Bumgardner, "Puzzles and the AI Software Glut", KrazyDad Blog, 2026-10-16 — https://blog.krazydad.com/2026/10/16/puzzles-and-the-ai-software-glut/ — 7k–9k human visitors a day, ten-fold supply rise since January 2026, ~90% bots, slop definition, no one-shot prompts, step-by-step instructions, weeding bad puzzles — read: full
- [S24] Andrea Gilbert, clickmazes home page — https://www.clickmazes.com/ — online since 1997; rule-family collections; Java decline; "moth-balled" by 2014; reboot; credits to other designers — read: full
- [S25] Stephen Lavelle (increpare), games index — https://www.increpare.com/ — 518 entries, 400 web-browser, 131 PuzzleScript, 94 Flash — read: filter counts
- [S26] PuzzleScript documentation: About, FAQ, Input, Updateable URLs — https://www.puzzlescript.net/Documentation/about.html ; https://www.puzzlescript.net/Documentation/faq.html ; https://www.puzzlescript.net/Documentation/input.html ; https://www.puzzlescript.net/Documentation/permanent_urls.html — scope, feature policy, standalone export, `key_repeat_interval` 0.15 s default, gist-backed links — read: full
- [S27] PuzzleScript source, `src/js/inputoutput.js` — https://raw.githubusercontent.com/increpare/PuzzleScript/master/src/js/inputoutput.js — key handling: W/S and arrows, Space/X action, U/Z undo, R restart, Esc — read: key-handling functions
- [S28] Alan Hazelden, personal site — https://alan.draknek.org/ — Draknek & Friends since 2013, "elegant puzzle games", old games "broken or unplayable" — read: full
- [S29] Bart Bonte, official site — https://www.bartbonte.com/ — catalogue of browser and mobile puzzle games — read: full
- [S30] PocketGamer.biz, "Indie Spotlight: Bontegames' Bart Bonte on creative constraints and the allure of puzzles", 2018-04-17 — https://www.pocketgamer.biz/indie-spotlight-bonte-games-bart-bonte/ — one-man team, 4M+ downloads at 4.8/5, love letter to touch, each level its own logic, constraints, personal message, upkeep — read: full
- [S31] Sven Neumann, SudokuPad web app home — https://sudokupad.app/ — full keyboard and mouse grammar, modes, German layout note, Check scope, per-puzzle rules and author — read: full
- [S32] puzz.link home and robx/pzprjs README — https://puzz.link/ ; https://raw.githubusercontent.com/robx/pzprjs/master/README.md — URL-encoded puzzles, autocheck for shading only when decided, copyright with authors, index not republish, Encode/FileIO/AnsCheck per genre — read: full
- [S33] Beebom, "Thomas Snyder Reveals How LinkedIn Decides a Game Is Ready for Release", 2026-11-12 — https://beebom.com/puzzle/how-linkedin-decides-game-is-ready-for-release-thomas-snyder/ — watch new and day-20 players, polish for daily runs, the "feel worse" signal, logic over words for international play — read: full (interview, M)
- [S34] Hacker News, "The Password Game" (2023-06-27, 1,413 points) — https://news.ycombinator.com/item?id=36493715 — escalating rules, impossible states, time and outside-service rules, blocked iframe, mobile editing — read: all top-level comments, replies sampled
- [S35] Hacker News, "Show HN: Sumplete – A logic puzzle game invented by ChatGPT" (2023-03-03, 27 points) — https://news.ycombinator.com/item?id=35010035 — zero-heavy and pre-solved boards, requests for remaining-sum display and share links — read: full
- [S36] Hacker News, "Show HN: Pipes puzzle (a.k.a. Net) on a hexagonal grid" (2022-07-24, 537 points) — https://news.ycombinator.com/item?id=32216436 — solver → generator, hide-timer requests, Mac right-click, context menu, Shift-click reverse, daily-share requests — read: all top-level comments
- [S37] Hacker News, "Show HN: I may have created a new type of puzzle" (2022-09-18, 1,859 points) — https://news.ycombinator.com/item?id=32884467 — wordless discovery, flashing win, dark-mode breakage, hidden icons under tokens, AND/OR ambiguity, no restart, dead states, doodle art — read: all top-level comments
- [S38] Hacker News, "Show HN: Kuboble.com – Minimalistic sliding pieces puzzle game" (2023-02-08, 437 points) — https://news.ycombinator.com/item?id=34706098 — no ads/tracking/offline, curation of thousands of levels, colour-blind complaints, keyboard request, idle CPU, drag counting — read: OP and all top-level comments
- [S39] Hacker News, "Show HN: Figure is a daily logic puzzle game" (2022-08-07, 417 points) — https://news.ycombinator.com/item?id=32376154 — generator + human curation, colour-blind praise, archive request, "accidentally solved" — read: OP and all top-level comments
- [S40] Hacker News, "Show HN: Got sick of ads, so I made my own logic puzzle site" (2026-06-22, 251 points) — https://news.ycombinator.com/item?id=48629213 — sign-up wall, AI-looking nonograms, the "Claude look", URL captures attempts, fail counters, Star Battle conventions, monetisation hook in source — read: all top-level comments, selected in full
- [S41] Hacker News, "Every 5x5 Nonogram" (2025-05-31, 175 points), and pixelogic.app/every-5x5-nonogram — https://news.ycombinator.com/item?id=44140918 ; https://pixelogic.app/every-5x5-nonogram — all 24,976,511 "solvable" 5×5 nonograms (of 2^25 = 33,554,432 grids, our arithmetic; = the line-solvable count, see [V1]); launched 2025-05-30, completed 2025-08-18, 200,000+ players; worries about bots — read: page full; top-level comments
- [S42] Hacker News, "Show HN: I made a pretty relaxing puzzle game" (2022-11-23, 633 points) — https://news.ycombinator.com/item?id=33718124 — click counter vs relaxation, par beaten, dark background request, no "remaining work" indicator — read: all top-level comments
- [S43] Hacker News, "Show HN: I made a puzzle game in HTML5" (2022-04-08, 368 points) — https://news.ycombinator.com/item?id=30956775 — arrow-keys hint, back-button trap, iPhone SE clipping, key codes vs characters — read: all top-level comments
- [S44] Hacker News, "Show HN: Slices – puzzle game" (2020-12-09, 219 points) — https://news.ycombinator.com/item?id=25355580 — repetitive mid-levels, surplus moves, Safari swipe-back, PWA praise — read: first 20 top-level comments
- [S45] Hacker News, "Show HN: I built a word game. My mom thinks it's great" (2025-04-05, 513 points) — https://news.ycombinator.com/item?id=43593789 — iOS fast-tap loss, US-centric first puzzle, "not a valid word", keyboard request, played-day indicator — read: first 40 top-level comments
- [S46] Hacker News, "Show HN: A game where you build a GPU" (2026-04-04, 964 points) — https://news.ycombinator.com/item?id=47640728 — undefined acronyms, mobile unreadable, dark-mode sub-game, answer-button request, timed round — read: first 30 top-level comments
- [S47] Hacker News, "Show HN: I made a puzzle game that gently introduces my favorite math mysteries" (2024-06-20, 1,054 points) — https://news.ycombinator.com/item?id=40740021 — interactive explanation praised; button failing on Firefox Android; drawing UX — read: first 50 top-level comments
- [S48] Hacker News, "Ask HN: Why does LinkedIn have games?" (2026-12-08, 21 points) — https://news.ycombinator.com/item?id=50815622 — engagement-metric criticism of platform games — read: full
- [S49] Hacker News, "PuzzleScript – an open-source HTML5 puzzle game engine" (2018-07-07, 241 points) — https://news.ycombinator.com/item?id=17477484 — engine as prototyping tool; itch.io PuzzleScript tag — read: top-level comments
- [S50] Hacker News, "Show HN: Tired of mobile games with IAP and ads, I made No-Bullshit Games" (2020-01-16, 520 points) — https://news.ycombinator.com/item?id=22063744 — demand for games without IAP or ads — read: first 30 top-level comments
- [S51] Hacker News, "Nonograms - Japanese Crosswords" (2023-09-16, 127 points) — https://news.ycombinator.com/item?id=37532929 — site unreadable on mobile; e-reader play — read: first 20 top-level comments
- [S52] Saman Bemel Benrud & Orta Therox, "Changes to how we handle older games", Puzzmo Blog, 2024-08-23 — https://blog.puzzmo.com/posts/2024/08/23/goodbye-to-legacy-game-recaps-and-leaderboards/ — 43k leaderboards and 10 million entries; archiving policy — read: full
- [S53] WebKit blog, "New Interaction Behaviors in iOS 10" (2016) — https://webkit.org/blog/7367/new-interaction-behaviors-in-ios-10/ — "Safari on iOS 10 allows the user to pinch zoom on every page … we ignore the user-scalable, min-scale and max-scale settings" — read: full (added in verification)
- [S54] TechRadar, "What is the NY Times' Pips? Here's everything you need to know", 2025-08-18 — https://www.techradar.com/computing/websites-apps/the-nyt-just-launched-a-new-daily-game-but-its-no-wordle — Pips launched Monday 18 August online and on iOS and Android; share text with level and time — read: full (added in verification)
- [S55] InPublishing, "New York Times introduces new game", 2025-08-22 — https://inpublishing.co.uk/articles/new-york-times-introduces-new-game-25695 — press release quotes: first NYT game with drag-and-drop and an interactive How to Play; easy/medium/hard dailies; app and mobile/desktop web the same week — read: full (added in verification)
- [S56] Simon Tatham, live `net.js` (https://www.chiark.greenend.org.uk/~sgtatham/puzzles/js/net.js) and source `emcclib.js` of puzzles-20261129.8291b01 — `js_save_prefs` writes `localStorage[location.pathname + " preferences"]` — read: the preferences functions (added in verification)
- [V1] Verification enumeration (2026-12-10, node, 5–10 s): all 2^25 5×5 grids; 13 distinct line clues; 25,309,575 grids have a unique solution; exactly 24,976,511 are solved by iterating single-line deduction to a fixpoint
- [V2] Verification re-run (2026-12-10, same Chrome 158, 390×844, light and dark): Tatham Net, NYT Connections, Puzzmo Today, SudokuPad, Puzzle Team nonograms, with CDP wire and decoded bytes, plus curl gzip sizes of Tatham's Net and Pattern files and a Playwright request log
- [V3] Verification re-coding (2026-12-10) of the 23 HN threads freshly fetched from the Algolia items API with two independent keyword sets per theme (2,925 non-OP comments with text)
- [I1] Internal: `research/platform/capabilities-and-rules.md` §1.2–1.8 — CSP, blocked APIs (print), hash-name rule and reserved names, servable `wasm`, thumbnails — read: relevant sections
- [I2] Internal: `research/design/puzzle-design-theory.md` §12 — the 36-question critic checklist this bar complements — read: full checklist
- [I3] Internal: `research/design/game-feel-and-ux.md` — juice checklist and UX patterns P1–P20 — read: TL;DR, checklist, pattern library
- [I4] Internal: `research/product/creator-growth.md` §3 and §6 — Show HN base rates, 2026 hit-rate fall, Explore visitors cannot save — read: §3, §6
- [I5] Internal: `research/engineering/qa-automation.md` (TL;DR, §12) and `html5-puzzle-engineering.md` (seeding) — read: relevant sections
- [M1] First-contact audit, this report (`best-in-class-web-puzzles.audit.js`), 2026-12-10 — 16 targets, 15 loaded
- [M2] Keyword coding of 23 HN threads (2,935 comments, original posters excluded), 2026-12-10
- [M3] `PZLink` self-test (`node best-in-class-web-puzzles.link.js`), 2026-12-10
- [M4] Chrome 158 history test of `location.hash` vs `location.replace`, 2026-12-10

---

## Gaps

Parts of the brief this report does not cover, found in verification:

- **itch.io.** The brief asks for "highly upvoted web puzzle games on itch.io". itch.io was unreachable (Open question 1), so no itch.io ratings, comments or top lists were analysed. HN launches and the PuzzleScript ecosystem stand in, which skews the sample toward developer-made, desktop-first games.
- **Reddit.** No r/puzzles, r/nonograms, r/sudoku or r/NYTConnections comments were read (blocked). Player praise and complaints therefore come from HN only, a developer- and privacy-leaning audience.
- **Draknek's web releases.** draknek.org did not resolve. Only the founder's personal site was read, so no Draknek web game is analysed for onboarding, feel or input ("lesson only" in §1).
- **Onboarding beyond the first screen** for NYT, Puzzmo and Conceptis (how-to modals, first-run tips, tutorial levels) was not walked through (Open question 2). The one hard fact added in verification is that NYT calls Pips its first game with an interactive "How to Play" [S55].
- **Accessibility of the exemplars** is measured only as `role=grid` presence and dark-mode response. No screen-reader, keyboard-only or contrast audit was run on any exemplar.

## Verification log

Adversarial check on 2026-12-10. Primary sources were re-fetched independently (curl, HN Algolia items API, Tatham source), the measurements were re-run with a different byte method, and the code was executed. Verdicts: confirmed / corrected / unverifiable.

| # | Claim | Verdict | Evidence and sources |
|---|---|---|---|
| 1 | Tatham's developer guide ch. 6 defines fairness as "only fail to complete through demonstrable lack of skill"; Undo "doesn't count"; uniqueness by genre (Solo yes, Twiddle no) | Confirmed | `devel/writing.html` is "Chapter 6: How to write a new puzzle"; all three passages verbatim in §6.1 (Flip is the in-between case) [S3] |
| 2 | 40 games, MIT licence; manual ch. 2 says the games "deliberately do not ever save information"; any text is a seed; racing | Corrected | 40 games and MIT confirmed on the home page [S1]; seed and race text verbatim in §2.2 [S2]. But the no-save sentence (§2.4) is outdated: ch. 2 also documents Preferences and `--delete-prefs`, and live `net.js` stores set preferences in `localStorage` [S56]. §2 amended |
| 3 | [M1] Tatham Net 3 requests / ~330 KB / 1 host / no viewport meta; NYT Connections 191 / ~5.2 MB / 57; Puzzmo 727 / ~6.1 MB / 156 | Corrected | Requests, host and missing meta confirmed (Playwright log: HTML, JS, WASM). The byte metric mixed compressed and decoded sizes: Net is 187 KB on the wire, 413 KB decoded. Re-run: Connections 164–171 requests, 44 hosts, 3.1–3.2 MB wire; Puzzmo 224–280 requests, 10–57 hosts, 1.3–2.2 MB wire [V2]. Ad-page counts are single snapshots. TL;DR 4, §1–§5, QB4 amended; audit script fixed to record CDP wire and decoded bytes |
| 4 | Only Puzzmo followed dark mode (198 → 61); 0/15 `role=grid`; SudokuPad `user-scalable=no, maximum-scale=1.0`; Puzzmo `maximum-scale=1.00001` | Confirmed | Screenshot means recomputed from the saved PNGs (Puzzmo 198/61; all others equal except the failed dogbunny load); re-run Puzzmo 198/50. Connections differed (179/152) only because a third-party Google sign-in sheet turned dark. Viewport metas and `role=grid` = 0 re-confirmed on 5 pages [V2]. Refinement: iOS Safari ignores zoom-blocking metas since iOS 10 [S53] |
| 5 | [M4] `location.hash='a'` 2 → 3; `replace` + 20 more stays 3; `hashchange` fires; one Back leaves the hash state | Confirmed | Independent script: 2 → 3 → 3 → 3; `hashchange` fired on every replace (22 events); 5 `location.hash` assignments added 5 entries. Consequence: the §10 snippet reloaded its own instance, so a guard was added and tested in Chrome |
| 6 | Puzzmo removed chat: tens of thousands of logged-in users, under ten messages a day; rank shown only under 250 | Confirmed | Both quotes verbatim [S12][S10]. Nuance added: the rank shows for players with global leaderboards switched on |
| 7 | pixelogic: all 24,976,511 solvable 5×5 nonograms, launched 2025-05-30, completed 2025-08-18, 200,000+ players | Confirmed | Page text verbatim [S41]. Independent enumeration: 24,976,511 is exactly the number of line-solvable 5×5 grids; 25,309,575 are uniquely solvable [V1] |
| 8 | KrazyDad 2026-10-16: 7k–9k human uniques a day, ~ten-fold rise since January 2026, bots ~90% | Confirmed (related text corrected) | All three verbatim; the ten-fold figure is his estimate from correspondence, Reddit, HN and Amazon listings; bots "about 90% (some days 99.9%)" [S23]. §5 wrongly said he "deliberately kept" traffic steady (fixed); his AI-assisted generator scripting added |
| 9 | Pips: Game Jam May 2024 → Canada beta April 2025 → global August 2025 (15 months); three daily levels; Easy toeholds | Confirmed | Interview verbatim [S18]. Global launch on 18 August 2025, web and apps together, plus easy/medium/hard, independently confirmed [S54][S55]. The Canada beta has a single source (M). Toeholds: "Almost all Easy (and some Medium)" |
| 10 | PuzzleScript keys: arrows/WASD, X or Space act, Z or U undo, R restart, Esc menu; feature added only if useful in 2+ games and someone is using it | Corrected (minor) | `checkKey`: action is X, C, Space **or Enter**; Esc goes to the title screen; it reads legacy `keyCode`. The FAQ lists a third condition, "It excites me" [S26][S27]. §6 and TL;DR 13 amended |
| 11 | [M3] PZLink: 2,000 round trips, 175/175 tampers caught, lengths 19/60/137/68/365 | Confirmed | `node best-in-class-web-puzzles.link.js` reproduces every number. The tamper test covers payload characters of one name only (noted) |
| 12 | [M2] 23 threads, 2,935 non-OP comments; mobile/touch first (270) ahead of bugs (189) and ads (176) | Corrected (downgraded) | Thread list, points and dates match. 2,925 non-OP comments in the fresh fetch. Independent keywords: mobile first (271–314; 213 without the mobile-games thread), but hints (244–264) and rules (229–251) outrank bugs (189–227), and ads (129–175) is half from two ad-themed threads [V3]. Confidence lowered to M for counts and L for ranking below first |
| A | Puzzmo had 43k leaderboards and 10 million entries by August 2024 | Confirmed | "43k leaderboards since launch, and 10mm entries" [S52] |
| B | NYT Games ~100 staff; Digits (April 2023) cut four months later; Connections (June 2023) second most played; "humans making these puzzles every day" | Confirmed | All verbatim [S17]; both games were 2023 beta tests |
| C | Circuits Royale: answer falls 10 s; +2 s per accepted answer; LLM judge; delay designed around inference | Confirmed | Verbatim, including "design around the delay" and the LLM judge's 1–5 score with 3+ accepted [S15] |
| D | SudokuPad grammar: Ctrl+digit centre, Shift+digit corner, Ctrl+Shift+digit colour, Z digit mode ("Y on German keyboard layout"), Ctrl+Z/Y | Confirmed (refined) | All on sudokupad.app [S31]. Its zoom-blocking meta is ignored by iOS Safari [S53]; §7 and QB19 refined |
| E | 2026 Show HN: sign-up wall, "newspaper aesthetic … look exactly the same", Star Battle "diverges from penpa…", AI-made "diamond" nonograms | Corrected | Quotes verbatim (251 points, 2026-06-22). But the maker replied that he drew the diamond himself and that the AI-made half was better [S40]. TL;DR 8, §8, QB23, QB25 and Don't list amended: the lesson is triviality, not provenance |
| F | Bart Bonte: one-man team since 2005/06; "four million Google Play downloads" at 4.8/5; "love letter to the touchscreen" | Confirmed | Verbatim, 2018-04-17 interview; download figures are his own (M) [S30] |
| — | Tatham's Net board ≈ 77 px on a phone | Confirmed | Layout width 980, visual scale 0.398, canvas 193 px → 76.8 px [V2] |
| — | Players "suspected botting" on the 5×5 board | Corrected | Comments worried a bot would "ruin the fun" or asked "Bots or HN hug of death?"; no actual botting suspicion [S41]. §10 amended |
| — | Code: `best-in-class-web-puzzles.audit.js` | Fixed | Bytes now come from CDP `encodedDataLength` (wire) and `dataReceived` (decoded); request and host counts come from requests. Tested on `file://` (a 521 KB file reads as 521 KB) and on Tatham Net (3 requests, 187 KB). Needs `NODE_PATH` when Playwright is not local |
