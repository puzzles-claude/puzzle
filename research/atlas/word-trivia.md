# Atlas: Word, Language and Trivia Mechanics (and their data sources)

_Scope: 56 word-play, crossword, deduction, category, etymology and trivia mechanics, plus the open word/knowledge datasets that can be embedded in a Claude artifact, with licences, sizes, generators, platform fit and IP risk · Researched 2026-12-10_

Conventions: `[S#]` = source (list at end). Confidence: **H** high, **M** medium, **L** low. `[snippet]` = only a search-result summary was available, not the full page. "Measured" = we ran it in this session on the named file (reproducible). Ratings ("Fit", "IP") are our editorial judgement, not sourced facts.

---

## TL;DR

- **The mechanic is free; the name and look are not.** U.S. copyright excludes "any idea, procedure, process, system, method of operation" and single words or short phrases such as titles and product names [S2] (H). But trademarks protect names, and the New York Times sent DMCA notices claiming more than the name: it said it owned the Wordle "5x6 grid" and "green tiles to indicate correct guesses" [S3] (H that this was claimed; whether the claim is valid is untested). The NYT also opposed a trademark application for "Worldle" [S4] (H). That Worldle is a Street View location game (worldledaily.com), not the better-known country-outline game with the same name (corrected in verification). **Rule for @puzzle: generic name, our own visual language, no "-le" suffix, no 5×6 green/yellow grid, and no copying of daily answer lists.**
- **Brand names to avoid:** WORDLE (USPTO Reg. 7,140,643, class 9, and Reg. 8,007,319, class 41; both owned by The New York Times Company and live [S70]), CONNECTIONS (Reg. 7,811,308, classes 9 and 41, registered 27 May 2025, NYT [S70]) (both verified on USPTO TSDR during verification), Spelling Bee/Letter Boxed/Strands/The Mini/Midi/Crossplay/Zorse/Pips (NYT game names [S6]; Crossplay is NYT's Scrabble-like game, launched in the US on 21 Jan 2026, and Midi is a mid-size daily crossword launched in Feb 2026, both added in verification), JUMBLE (Tribune Content Agency owns the marks [S63]), Cryptoquip/Cryptoquote (King Features [S58]), Scrabble (Hasbro in the US/Canada, Mattel elsewhere [S59]), Boggle, Taboo, Balderdash, Bananagrams, Countdown, Pointless, Only Connect, Lingo, Sporcle, GeoGuessr. The safe generic names are listed in the catalogue below.
- **Public-gallery viewers will mostly get none of the platform extras.** In runtime contract 0.2.109: `tts` returns null to outside viewers of a publicly shared artifact; `dictation` is never given to viewers outside the artifact's organisation, and is `null` outside a Chromium browser tab or the updated desktop app's main window; `room` events are admin-only and can be opened to Contributors but "never Viewers"; `db` is null for signed-out people and Viewers "never write" by default; `artifact.publish` is refused to read-only viewers [S67] (H). **Every game must be fully playable offline from embedded data.** The extras should light up mainly in "Make your own" copies, where the remixer is the owner.
- **Procedural generators beat datasets for longevity.** Word ladders (BFS), letter wheels (26-bit masks), grid hunts (trie DFS), ciphers (derangements), anagrams (sorted-letter signatures) and mini crosswords (CSP fill) give endless content with no licensing risk. They need only a public-domain word list such as **ENABLE** (172,823 words; formally released into the public domain [S21, S23]) (H).
- **Compact embedding works.** Measured: ENABLE is 1.74 MB raw, 454 KB gzip-9, and 230–232 KB with sorted prefix-delta encoding plus deflate (~310 KB as base64). The exact byte count depends on the zlib build: Python's zlib gives 232,231 B and Node 22's gives 230,038 B for the same input. Decode it in the browser with `DecompressionStream` (Chrome/Edge 80, Firefox 113, Safari 16.4 [S68]); the decoder below was run end-to-end in Node 22 and reproduced all 172,823 words (H).
- **Measured difficulty baselines on ENABLE:** a random 4×4 letter grid holds a median 112 words of 3+ letters and a 5×5 grid holds 250. A random 7-letter wheel with a required centre letter has a median 84 answers of 4+ letters. 4-letter ladder graph: 3,807 of 3,903 words lie in one connected component. ENABLE contains 12,301 anagram families (H, measured). All of these counts are inflated by obscure words, so answer lists need a frequency or curation filter.
- **Trivia data: build on CC0 and public domain.** Wikidata structured data is CC0 [S10]. Natural Earth is public domain [S13]. GeoNames is CC BY 4.0 [S12]. Country tables from mledoze/countries are ODbL, and its flags are excluded from that licence [S15]. Open Trivia DB is CC BY-SA 4.0, per its operator [S17] and its own API page [S20], so ShareAlike obligations travel with the questions. It has 5,299 verified questions (API count, 2026-12-10 [S74]). The Trivia API is CC BY-NC 4.0 [S18]: **avoid it**.
- **REST Countries is no longer the free open API it used to be.** v5 needs an API key sent as an `Authorization: Bearer` header; it has a free tier. The old keyless v1–v4 URLs now return only a "version_deprecated" error [S16, S73] (corrected in verification: "free tier with key", not purely commercial; H, tested 2026-12-10). Artifacts cannot call external APIs anyway, so snapshot from mledoze or Wikidata instead (H).
- **Geography coverage trap (found in verification).** world-atlas 110m has only 177 shapes and drops about 28 sovereign states (Singapore, Malta, Bahrain, most island states). An outline game that covers all UN members needs 50m shapes, and Tuvalu is missing even there. World-countries 5.1.0 wrongly flags Vatican as a UN member. GeoNames cities15000 now has 34,272 rows, not the readme's ~25k [S14, S15, S75] (H, measured).
- **Avoid word lists of unclear provenance.** dwyl/english-words (466k words) carries the Unlicense, but its README says "Copyright still belongs to" the original infochimps source [S22] (H). Tournament lexicons have no open licence that we found.
- **Language data with usable licences:** CMUdict (BSD-style; 135,166 entries; measured 1,548 homophone groups inside ENABLE) [S24]; Open English WordNet (CC BY 4.0 + WordNet licence) [S25]; Wiktionary (CC BY-SA 4.0 + GFDL) [S26]; GloVe vectors (PDDL) [S30]; Google Ngram (CC BY 3.0) [S29]; wordfreq (CC BY-SA 4.0 data, frozen at about 2021) [S28].
- **Use LLMs at build time, with a deterministic verifier.** Claude can propose clues, rebuses, groupings and trivia, but each item must pass a mechanical check: dictionary membership, substring match, grid consistency, a Wikidata cross-check with an as-of date, or a uniqueness solver. Our test SPARQL query returned 212 rows for 197 sovereign states (duplicate values), and Canada's population differed between sources. Volatile facts need dates or should be avoided (H, measured).
- **Accessibility traps:** a 10-key QWERTY row cannot meet 44 px widths on a 360 px screen (36 px per key before gaps), so use 44 px height and alternative inputs. Feedback needs shapes as well as colours; Wordle itself added a high-contrast orange/blue mode [S5]. Flag emoji render as two letters on Windows' Segoe UI Emoji [S32], so ship SVG flags (flag-icons, MIT [S34]).
- **Ranked top-15** (end of document): Word Ladder, Mini Crossword, Emoji Rebus, Progressive Clue, Higher-Lower, Timeline, Quote Cipher, Four-Group Sort, Hidden Word, Letter Wheel, Map Pin, Outline + Bearing, Quote Acrostic, Positional Letter Deduction (heavily differentiated), Grid Hunt.

---

## Findings

### 1. Legal frame for word/trivia mechanics (summary; defer to `research/legal/`)

| Issue | Finding | Conf. |
|---|---|---|
| Game rules / methods | Not copyrightable: "any idea, procedure, process, system, method of operation…" [S2] | H |
| Titles, names, short phrases, single words | Not copyrightable, but "may be protectable under federal or state trademark laws" [S2] | H |
| Layout / format | Copyright Office generally refuses claims in "format" or "layout" [S2] | H |
| NYT enforcement style | At least three DMCA notices against GitHub Wordle clones (two in January 2024, one in March 2024), including one against "Reactle" and its ~1,900 forks; the notices claimed the "5x6 grid" and "green tiles" [S3]. Opposition to the "Worldle" trademark application (filed June 2022, published for opposition January 2024) for being "nearly identical in appearance, sound, meaning" [S4]. This is Kory McDonald's Street View location game, not the country-outline Worldle (verified; outcome unknown). A cease-and-desist to a fan "Connections" puzzle-creator site, reported Nov 2024 [S7, snippet] | H / H / M |
| Practical takeaway | Avoid gratuitous closeness even where the law might allow it: distinct name, palette, grid geometry, feedback glyphs and share format. Never reuse another publisher's answer lists or clue text | H (policy) |

Our policy reading: **"Generic mechanic + own presentation + own content" = low risk. "Recognisable presentation of a famous daily game" = high risk even if legally arguable.**

### 2. Platform realities that shape this domain [S67]

- **No network fetch to third-party hosts.** Every word list, clue set or gazetteer must ship inside the artifact or its own files.
- **"Make your own" copies exclude saved data.** Per our roadmap notes [S69] (M, news-derived), anything a remix must keep (word lists, decks, clue sets) belongs in the HTML or the artifact's files, not in `db`.
- **`sample` (ask Claude from the page)** is memoryless, asks for consent on first call, and can reject with `rate_limited` [S67] (H). Use it for remix-time generation ("make a ladder about cooking"), always followed by an in-page verifier against the embedded dictionary.
- **`tts`** speaks up to 2,000 characters per call, only after the viewer has clicked or typed. "Outside viewers" of a public artifact get null [S67] (H). Spelling and listening games therefore need a no-audio mode.
- **`room`** state does not persist and messages can drop. Event topics are Editors-and-up, can be opened to Contributors, and are "never" open to Viewers [S67] (H). Realtime pub-quiz modes are a remixer/team feature, not a public-gallery feature.
- **`db`:** Viewers/Commenters never write by default [S67] (H). Inference (M): public-gallery viewers probably cannot post to a shared leaderboard. A probe is needed.
- **Daily puzzles without a server:** seed a PRNG from the date string so every viewer sees the same puzzle. Any answer shipped to the client is readable, so obfuscate it lightly but do not pretend it is secret.

### 3. Data sources and how to embed them

**Word and language data**

| ID | Source | Content | Licence / obligation | Notes (measured where stated) |
|---|---|---|---|---|
| D1 | **ENABLE** (enable1.txt) | 172,823 words | Public domain. Game designers "may feel free to incorporate"; credit requested; you may not restrict redistribution of the list itself [S21] | Measured lengths: 3-letter 972, 4: 3,903, 5: 8,636, 6: 15,232, 7: 23,109. Many obscure words [S23] |
| D2 | **12dicts** | common-word lists | Public domain [S21] | Good "familiar word" filter (we did not fetch it; aspell host unreachable) |
| D3 | **SCOWL** | size-graded lists (10–95) | Permissive; keep the copyright and permission notice [S21] | Size levels act as a ready difficulty dial |
| D4 | **CMUdict** | 135,166 pronunciations | BSD-style; keep the notice; "use … for any research or commercial purpose is completely unrestricted" [S24] | Measured, counting exact (stress-marked) pronunciations: 10,225 homophone groups among purely alphabetic entries (13,103 if entries with apostrophes etc. are included); 1,548 groups within ENABLE (1,615 if stress is ignored). Rhymes, syllables, homophones |
| D5 | **Open English WordNet** (2025 ed.) | synsets, glosses, hypernyms | CC BY 4.0; attribute both Princeton WordNet and OEWN [S25] | Definitions, synonyms, category trees for grouping games |
| D6 | **Wiktionary** (via wiktextract/kaikki JSON) | definitions, etymologies, IPA | CC BY-SA 4.0 + GFDL dual licence [S26]; extractor code MIT [S27] | Etymology puzzles. ShareAlike: keep the data in a separately licensed file |
| D7 | **Frequency:** wordfreq / Google Books Ngram | word frequencies | wordfreq data CC BY-SA 4.0, frozen at about 2021, author advises against stripping it to CSV [S28]; Ngram compilation CC BY 3.0 [S29] | Use frequency only at build time to filter D1; ship the filtered list, not the frequency table |
| D8 | **GloVe** | word vectors (6B: 400K vocab; new 2024 sets: Wikipedia+Gigaword 1.2M vocab in 50–300d, Dolma 300d) | PDDL (public domain dedication) for pre-trained vectors; code Apache-2.0 [S30] | Semantic hot/cold. 20k words × 50 dims int8 ≈ 1.0 MB (arithmetic). The 2024 vectors (added in verification) reflect newer usage than 6B (2014 data) |
| D9 | **Unicode emoji data / CLDR** | emoji and short names | Unicode License v3 (keep the notice) [S31]; Emoji v18.0 totals 3,972 incl. components, 270 flags [S31] | Rebus answers. Twemoji graphics are CC BY 4.0 [S33] if you need consistent emoji pictures. Twemoji v17.0 covers Emoji 17.0, so Emoji 18.0 additions have no Twemoji art yet (verification) |

**Knowledge and geography data**

| ID | Source | Licence | Notes |
|---|---|---|---|
| D10 | **Wikidata** (SPARQL snapshots) | Structured data (main, Property, Lexeme, EntitySchema namespaces) CC0; text in other namespaces CC BY-SA 4.0 [S10] | Query service: 60 s hard timeout; one client (user agent + IP) gets 60 s of processing per 60 s and 30 error queries per minute; 5 parallel queries per IP; excess is throttled with HTTP 429 plus `Retry-After`; send a good User-Agent [S11]. Verified property IDs: P571 inception, P577 publication date, P575 time of discovery or invention, P569/P570 birth/death, P1082 population, P36 capital, P2046 area, P625 coordinates (measured) |
| D11 | **GeoNames** | CC BY 4.0, attribution required [S12] | The readme says cities15000 has "ca 25.000" places (pop > 15,000 or capitals), but the file downloaded on 2026-12-10 has **34,272 rows**, 241 of them capitals (PPLC), and is 8.56 MB unzipped (corrected in verification [S75]). cities1000 ≈ 130,000 per the readme [S12] |
| D12 | **Natural Earth** (+ **world-atlas** TopoJSON) | Public domain; no credit needed [S13]; world-atlas package ISC, built from Natural Earth 4.1.0 [S14] | Measured: countries-110m.json 107,761 B (38,475 B gzip), 177 country shapes; countries-50m.json 756,420 B (229,977 B gzip), 241 shapes; land-110m.json 55,207 B. **110m omits about 28 sovereign states** (e.g., Singapore, Malta, Bahrain, Maldives, Barbados, Mauritius, Andorra, Monaco, Vatican, most Pacific and Caribbean island states). Tuvalu is missing even from 50m (verification) |
| D13 | **mledoze/countries** (npm `world-countries` 5.1.0) | ODbL 1.0; "Flags are not licensed under the ODbL" [S15] | Measured: 250 entries, 194 independent (= 193 UN members + Vatican). Data caveats: Vatican City is flagged `unMember: true` (it is a UN observer, not a member), Kosovo has `independent: null`, and Taiwan and Palestine have `independent: false`. Decide and document our own stance on disputed states (verification). A compact subset (ISO2, name, capital, lat/lng, area, region, borders) = 18,030 B JSON, 7,799 B deflated |
| D14 | **flag-icons** | MIT [S34] | SVG flags. Required because Windows Segoe UI Emoji shows regional-indicator letters, not flags [S32] |
| D15 | **Open Trivia DB** | CC BY-SA 4.0: the API page says "All data provided by the API is available under the Creative Commons Attribution-ShareAlike 4.0 International License" [S20], and the operator said the same in 2018 [S17]. Credit OpenTDB and share alike [S19] | Multiple choice and true/false. Per the API page (read in full during verification [S20]): no key; max 50 questions per call; "Each IP can only access the API once every 5 seconds"; session tokens deleted after 6 h of inactivity; default encoding is HTML entities (decode them before display). Size on 2026-12-10: 5,299 verified, 11,041 pending and 5,428 rejected, 21,751 in total [S74] (H; replaces the earlier ~5k inference) |
| D16 | **The Trivia API** | CC BY-NC 4.0; commercial use needs a paid plan [S18] | **Avoid**: NonCommercial limits future @puzzle options |
| D17 | **US public-domain texts** | Works published 1930 or earlier are public domain in the US as of 1 Jan 2026 (sound recordings: 1925) [S35] | Quote ciphers and acrostics. Not valid outside the US; misattributed quotes are common, so verify against the original text. Under the same 95-year (works) and 100-year (recordings) terms, 1931 works and 1926 recordings follow on 1 Jan 2027 (arithmetic from S35; H) |
| D18 | **Own / LLM-proposed content** | Ours | Clues, rebuses, groupings. Must pass verifiers and human review |
| — | REST Countries | v5 needs an API key (`Authorization: Bearer`; free tier and paid plans) and has "90+ fields"; v1–v4 now return a deprecation error [S16, S73] | Do not depend on it. Snapshot D13/D10 instead |

**Embedding recipes (H unless marked)**
1. **Word list as a sorted, prefix-delta, deflated blob.** Each word is stored as (shared-prefix length, suffix). Decode once with `new Response(blob.stream().pipeThrough(new DecompressionStream('deflate')))` [S68], then build a `Set`, a trie, or 26-bit letter masks. Measured: the 5-letter subset is 51,815 B raw, newline-separated. Deflated, it is 21,882 B with Python zlib (levels 6–9) or 22,502 B with Node 22 zlib level 9. Prefix-delta shrinks it to ~11.7–12.6 KB deflated (verification). Use `'deflate'` (zlib-wrapped) or `'gzip'`, not `'deflate-raw'`: deflate-raw needs Chrome 103+, while deflate and gzip work from Chrome 80 [S68].
   Tested decoder (verification: ran in Node 22; round-trips all 172,823 ENABLE words in ~90 ms). The encoding is a decimal prefix length followed by the suffix, with no separator. This works because suffixes are a–z only and never empty in a sorted, de-duplicated list:
   ```js
   // build time (Node): let prev='',s='';for(const w of sorted){let p=0;while(p<prev.length&&p<w.length&&prev[p]===w[p])p++;s+=p+w.slice(p);prev=w;}
   //                    base64 = zlib.deflateSync(Buffer.from(s),{level:9}).toString('base64')
   async function decodeWordList(base64) {
     const bytes = Uint8Array.from(atob(base64), c => c.charCodeAt(0));
     const text = await new Response(
       new Blob([bytes]).stream().pipeThrough(new DecompressionStream('deflate'))
     ).text();
     const out = []; let prev = '';
     for (const m of text.matchAll(/(\d+)([a-z]+)/g)) { prev = prev.slice(0, +m[1]) + m[2]; out.push(prev); }
     return out;
   }
   ```
2. **Separate data and code.** Put data in `data/*.json` or a `<script type="application/json" id="deck">` block, with a licence header naming its source. This keeps CC BY-SA/ODbL data clearly delimited from our code (M: our legal reading; confirm with legal research). It also lets a remixer's Claude find the content and swap it.
3. **Answer lists vs. accept lists.** Ship a small curated answer list (hundreds to thousands of familiar words) and a big accept list (D1). Wordle's daily answers are drawn from a curated 2,309-word list [S5]. Since November 2022 a dedicated NYT editor picks each day's word from a curated list [S5]. Write our own; do not copy that list.
4. **Freeze facts with dates.** Store `asOf` and `source` on every numeric trivia item. Our live Wikidata test returned 197 states in 212 rows (multiple truthy values), and Canada's population was 36,991,981 there versus 38,005,238 on REST Countries (measured; [S11], [S16]).
5. **Geography (corrected in verification):** world-atlas 110m (105 KB, 38 KB gzip) is enough for a pin game on large countries. It has only 177 shapes and drops about 28 sovereign states, including Singapore, Malta, Bahrain, Maldives and most small island states. An outline game that covers every UN member needs 50m (756 KB, 230 KB gzip, 241 shapes) or a 50m extract of only the missing states. Tuvalu is absent from both, so it needs another PD source or must be excluded. Filter the answer list to states that have a shape.

---

### 4. The catalogue (56 mechanics)

Entry fields: **Rule** · **Fun** · **Fit** (1–5, artifact suitability) · **Boost** (capability that improves it) · **Content** (generation method; D-codes above) · **Levers** (difficulty) · **Remix** (what a "Make your own" user would change) · **IP** (risk + why) · **Refs**.

#### A. Anagram and letter-set family

**A1. Unscramble** (avoid: JUMBLE™ [S63], "Text Twist")
Rule: shuffled letters; restore the word, or a short phrase. Fun: instant recognition "pop"; good for streaks. Fit 5: tap tiles, tiny UI. Boost: `sample` (themed sets in a remix). Content: procedural from D1 filtered by D2/D3. Use the sorted-letter signature map to reject words with several anagrams; ENABLE has 12,301 such families (measured), or accept every valid anagram. Levers: length, word frequency, multi-word phrases, timer, reveal-a-letter. Remix: own word list (class vocabulary, team names). IP: low. Avoid Jumble's cartoon-plus-pun-phrase structure, its distinctive format [S63]. Refs: S21, S23, S63.

**A2. Letter Wheel** (avoid: "Spelling Bee" honeycomb [S6], "Polygon"/"Target")
Rule: 7 (or 9) letters in a ring with a required centre; find words of 4+ letters; a word that uses all the letters is a bonus. Fun: steady stream of finds, then hunting the "all-letters" word. Fit 5. Boost: none needed; `db` daily hall of fame only in org copies. Content: procedural. Pick a pangram word, take its letter set as a 26-bit mask, choose the centre; a word is valid if `(mask(word) & ~set) == 0` and it contains the centre. Measured on ENABLE (4+ letters, no "s"): median 84 answers (p10 36, p90 205). Filter by D2/D3 to bring that to 20–50 familiar answers. Levers: answer count, centre-letter rarity, ranks by score. Remix: letters, word list, rank names. IP: **med**. NYT's honeycomb plus 7 letters is iconic, so use a wheel or ring, no hexagons, and different ranks. Refs: S6, S21.

**A3. Longest Word Draw** (avoid: "Countdown" [S55])
Rule: draw vowels/consonants to make 9 letters; make the longest word within a time limit; optional 9-letter "conundrum" anagram sprint. Fun: risk choices (vowel or consonant?) and a satisfying long find. Fit 5. Boost: `room` (head-to-head in team copies). Content: procedural. Weighted letter bags; best answer found via signature subset search over D1. Levers: time, minimum length, show/hide the best possible word. Remix: letter distributions, language list. IP: low-med. The letters round format belongs to a long-running TV show [S55], so don't use its name, clock design or "conundrum" branding. Refs: S55.

**A4. Anagram Steps (add-a-letter pyramid)**
Rule: from a 3-letter word, add one letter and rearrange at each step (CAT → ACT+R = CART → TRACE …) up to 8 letters. Fun: a clear goal plus clever re-orderings. Fit 5. Boost: `sample` (clue each step). Content: procedural. A DAG between signature buckets (bucket k → bucket k+1 when signatures differ by one letter); choose paths with unique answers per step. Levers: clue vs. no clue, length range, letter given. Remix: start/end words, theme. IP: low (generic "transadd"). Refs: S23 (data).

**A5. Tile-Score Builder** (avoid: Scrabble™ (Hasbro US/CA, Mattel elsewhere [S59]), Bananagrams™ [S60], Words With Friends, NYT "Crossplay" (launched 21 Jan 2026 [S6]))
Rule: from a rack of lettered tiles with point values, build the best-scoring word (solo puzzle), or a mini connected grid using every tile. Fun: optimisation and "find the bingo". Fit 4: racks are fine, full boards cramped at 360 px. Boost: `room` (versus play in copies). Content: procedural, best play found by signature search or GADDAG-style generation. Levers: rack size, bonus squares, target score. Remix: letter values, rack themes. IP: med. Don't replicate the 15×15 premium-square board, tile distribution or look; use our own values. Refs: S59, S60.

#### B. Grid word games

**B1. Grid Hunt** (avoid: Boggle™ [S51])
Rule: find words by chaining adjacent cells in an N×N letter grid, each cell used once per word. Fun: pattern spotting, a rising tally, "I found a long one!". Fit 4: needs drag or tap paths; 4×4 to 5×5 fits 360 px. Boost: `room` (shared race in copies). Content: procedural. Weighted-letter grid, trie DFS to list all answers, reject grids under a target. Measured (ENABLE, 3+ letters): 4×4 median 112 words, 5×5 median 250. Levers: grid size, minimum length, timer, list filter (D2). Remix: grid size, themed seed words planted in. IP: low-med. Generic mechanic invented 1973 for Parker Brothers [S51]; don't copy the dice or the cube-shaker look. Refs: S51.

**B2. Word Search**
Rule: find listed words hidden straight in 8 directions. Fun: relaxing, completionist. Fit 4: diagonal drag on small screens needs good hit-testing. Boost: `downloads` (printable sheet). Content: procedural placement with retries; fill with frequency-weighted letters; scan the fill for accidental profanity and duplicates. Levers: directions allowed, overlaps, hidden list (no word list shown), grid size [S56]. Remix: very high (any list: kids' names, product terms). IP: low. Refs: S56.

**B3. Theme Snake** (avoid: "Strands" [S6])
Rule: every cell belongs to exactly one themed word traced through adjacent cells; one "spanning" theme word crosses the grid. Fun: the "aha" when the theme clicks, plus a satisfying full-coverage finish. Fit 4. Boost: `sample` (theme generation in remix). Content: LLM proposes a theme and words; a procedural tiler (random Hamiltonian-like path packing with backtracking) places them; a verifier checks unique coverage and no unintended long words. Levers: hint meter, theme obscurity, grid size. Remix: very high (birthday themes). IP: **med**. Close to a 2024 NYT format with 1.3 B plays in 2024 [S6]. Use a different grid size and shape and our own hint system. Refs: S6.

**B4. Edge Chain** (avoid: "Letter Boxed" [S6])
Rule: letters sit on the sides of a polygon; chain words where consecutive letters come from different sides and each word starts with the previous word's last letter; use every letter. Fun: planning, elegant two-word solutions. Fit 5. Boost: none. Content: procedural. Choose a 2-word solution from D1, partition its letters onto sides, verify with a solver (DFS over words consistent with the sides). Levers: number of sides, target word count. Remix: letters, side count (triangle, pentagon). IP: med. Distinct NYT game name; use a different shape and name. Refs: S6.

**B5. Swap Lattice** (avoid: "Waffle")
Rule: a lattice of crossing words is scrambled; swap pairs of letters to restore all words within a swap budget; colour cues show correct letters. Fun: a tight optimisation puzzle. Fit 5. Content: procedural. Fill a small lattice via CSP (see C1), then apply a permutation with known minimum swap count (cycle decomposition). Levers: swap budget, lattice size, cue strength. Remix: words. IP: med (popular indie game's format; use our own geometry). Refs: S38 (CSP basis).

**B6. Column Slide**
Rule: each column of letters slides vertically; align a row to spell target words or a hidden phrase. Fun: tactile, combination-lock feel. Fit 5. Content: procedural from D1. Levers: number of columns, decoys, targets. Remix: hidden message for a friend. IP: low. Refs: —.

**B7. Fill-In (kriss-kross)**
Rule: a list of words grouped by length must be placed into an empty crossword grid [S57]. Fun: pure logic, no trivia needed. Fit 4. Boost: `downloads`. Content: procedural. Generate the grid with a crossword filler; uniqueness checked with a placement solver. Levers: given starter word, grid size, list length. Remix: own word list. IP: low. Refs: S57.

**B8. Codeword**
Rule: a crossword grid where each letter is replaced by a number; deduce the mapping, with 2–3 letters given. Fun: cipher plus crossword cross-checking. Fit 4. Content: procedural fill (C1), random bijection, uniqueness via a constraint solver. Levers: given letters, grid density. Remix: word theme. IP: low (generic magazine format). Refs: S58 (cipher family).

#### C. Crossword variants

**C1. Mini Crossword (5×5 / 7×7)** (avoid: "The Mini" and "Midi" (NYT's mid-size daily since Feb 2026) [S6])
Rule: a small symmetric crossword with clues. Fun: fast, complete-able in about a minute, good for a daily habit. Fit 5: 5×5 cells at 60 px fit 360 px. Boost: `sample` (remix-time clues), `room` (co-solve in copies). Content: **fill:** CSP backtracking (most-constrained slot first, forward checking on crossing letters, word-score ordering; limited discrepancy search per Dr.Fill [S38]) over a curated list. **Clues:** LLM proposes, then a verifier checks each answer is in the list, the clue avoids the answer and its stem, and a human edits. Levers: grid size, black-square count, clue style. Remix: very high (personal crosswords). IP: low (crosswords date from 1913 [S43]; avoid NYT branding). Refs: S38, S39, S43.

**C2. Standard Crossword (13×13–15×15) / Arrowword**
Rule: a classic American grid, or a Scandinavian-style grid with clues inside arrow cells. Fun: deep, varied. Fit 2–3: cramped at 360 px and needs a clue bar plus zoom. Content: CSP fill is fast for open grids [S39]. Clue writing at this scale is laborious; LLM drafts plus heavy editing. Levers: theme, clue difficulty. Remix: med. IP: low. Refs: S38, S39, S43.

**C3. Cryptic Clue of the Day**
Rule: a single cryptic clue = definition + wordplay (anagram, hidden, charade, container, homophone…) [S44]. Fun: the decisive "penny drop". Fit 5 (one clue, answer boxes). Boost: `sample` for "explain my wrong answer" in copies. Content: **hand-made or LLM-proposes plus strict human check**. LLMs often produce clues that fail fair-play (Ximenean) rules [S44] (M). Provide a typed parse (definition | indicator | fodder) and verify mechanically: the anagram fodder's letters equal the answer; a hidden word is a substring. Levers: indicator obscurity, clue type. Remix: own clues about friends. IP: low (generic UK form since the 1920s [S44]). Refs: S44.

**C4. Quote Acrostic** (avoid: "Double-Crostic" [S45])
Rule: solve clues and transfer the letters by number into a grid that spells a quotation; the first letters of the answers spell the author and source [S45]. Fun: two-way deduction and a reward reveal. Fit 3: long clue list plus grid, best ≥ 600 px; mobile needs tabs. Content: procedural partition of the quote's letters into answer words (search D1 for words whose letters exactly use the multiset after the initials). Clues by LLM plus verifier. Quotes from D17 public domain. Levers: quote length, clue difficulty. Remix: high (wedding vows, team motto). IP: low. Refs: S35, S45.

**C5. Diagramless**
Rule: only the grid dimensions and clues are given; the solver deduces black-square placement [S43]. Fun: expert-level spatial deduction. Fit 3. Content: from a C1/C2 fill; publish symmetry as a hint. Levers: symmetry given, starting square given. Remix: low-med. IP: low. Refs: S43.

**C6. Hex Garden (rows + blooms)** (avoid: "Rows Garden", the format name associated with its inventor Patrick Berry [S46])
Rule: answers run across rows and around six-letter hexagonal "blooms" whose clue lists are unordered and grouped by colour; each letter is used twice [S46]. Fun: dense interlock, satisfying placement deduction. Fit 3 (hex grid is fiddly at 360 px). Content: CSP fill with hexagonal constraints, hard; hand-made or semi-automatic. Levers: bloom count, colour sets. Remix: low. IP: **med**. The mechanic is generic, but a strongly identified designer format, so change the geometry and the name. Refs: S46.

**C7. Spiral / Banded Crossword**
Rule: answers run along a spiral path (inward and outward lists), or in concentric bands. Fun: novel geometry, no black squares. Fit 4. Content: procedural (chain words end-to-start along a path, then cut into answers); clues by LLM plus verifier. Levers: path length, clue difficulty. Remix: med. IP: low-med (variety formats; use our own names). Refs: —.

**C8. Word Square**
Rule: fill an N×N square whose rows equal its columns (or a "double" square with different rows and columns). Fun: elegant constraint, Latin-square echo. Fit 5. Content: procedural CSP over D1 (4×4 squares are plentiful; 5×5 rarer, so filter for familiar words). Levers: N, given letters, double vs. single. Remix: med. IP: low (ancient form). Refs: S23 (data).

#### D. Ladders and chains

**D1m. Word Ladder** (aliases: Doublets, word golf [S1])
Rule: change one letter at a time from START to END, every step a valid word [S1]. Fun: a clear goal, a minimal-steps challenge, and the "word golf" par. Fit 5. Boost: `sample` (themed endpoint pairs like COLD→WARM in a remix). Content: procedural. Bucket words by wildcard patterns ("c_ld"), BFS or bidirectional BFS for the shortest path; par = shortest length. Count shortest paths for uniqueness. Measured on ENABLE: 4-letter graph, 3,807 of 3,903 words in the giant component (65 isolated); 5-letter, 7,396 of 8,636 (742 isolated). Knuth's 5,757-word list had 671 "aloof" words [S1]. Verification re-ran this on Knuth's own Stanford GraphBase file: 5,757 words, 671 isolated, largest component 4,493 [S72] (H). Levers: length, par, curated vs. full dictionary, add/remove-letter variants. Remix: very high (semantic pairs: LOVE→HATE). IP: **low** (Lewis Carroll, first published in *Vanity Fair*, 29 March 1879 [S1, S71]). Refs: S1, S23, S71, S72.

**D2m. Link Chain (compound chain)**
Rule: fill a chain where each adjacent pair forms a compound or phrase (FIRE–WORK–SHOP–LIFT…), with the first letter or length given. Fun: associative "click", streaks. Fit 5. Content: build a graph of compound pairs from D6/D5 multiword entries plus an LLM proposal; verify each pair exists in a dictionary or phrase list. Levers: letters revealed, chain length. Remix: high. IP: low-med (avoid the "Chain Reaction" show name). Refs: S26.

**D3m. Last-Letter Chain** (generic "word chain"; Japanese shiritori [S52])
Rule: each word starts with the previous word's last letter, within a category or timer; no repeats. Fun: quick recall under pressure; two-player rhythm. Fit 5. Boost: `room` (party mode in copies), `dictation` (org only). Content: accept list D1 or category lists from D10. Levers: category, timer, banned endings. Remix: categories. IP: low. Refs: S52.

**D4m. Ghost (fragment game)**
Rule: players add letters to a fragment; whoever completes a word, or makes a fragment no word can continue, loses the round [S50]. Fun: bluff and lookahead. Fit 5 (solo vs. an AI using a trie). Content: trie of D1 (min length 4), optimal-play AI via minimax on the trie. Levers: AI depth, minimum word length, "Superghost" (add letters at either end). Remix: dictionary size. IP: low (folk game). Refs: S50.

#### E. Hidden words and wordplay

**E1. Hidden Word**
Rule: find a word concealed across word boundaries in a sentence ("sHE LOOKed" → HELLO, or a themed set). Fun: double-take reading. Fit 5. Boost: `sample` (remix sentences). Content: LLM writes the sentences; the verifier strips spaces and punctuation and checks the substring, plus no accidental extra theme words. Levers: span length, hint count, theme. Remix: very high. IP: low (also a cryptic clue type [S44]). Refs: S44.

**E2. Emoji / Text Rebus** (avoid: "Dingbats", product-branded rebus games)
Rule: decode a phrase or title from emoji and letter arrangements (🐝 + "N" = BEEN) [S48]. Fun: lateral "aha", very shareable. Fit 5. Boost: `sample` (remix generation). Content: LLM proposes plus human check; answer phrases public domain or generic. Use emoji via the platform font, with Twemoji SVG (CC BY 4.0 [S33]) if consistent art is needed. Unicode emoji data is under the Unicode licence [S31]. Levers: abstraction level, word count, letter hints. Remix: very high (inside jokes). IP: low; avoid copyrighted titles as answers where possible (titles themselves aren't copyrightable [S2], but keep answer sets generic). Refs: S2, S31, S33, S48.

**E3. Spoonerism Swap**
Rule: given a clue pair, find two phrases related by swapping initial sounds ("crushing blow" / "blushing crow") [S47]. Fun: comedic reveal. Fit 5. Content: procedural candidate search with CMUdict (D4). Swap onset phonemes of two-word phrases, keep results where both halves are words, then LLM/human selects funny ones. Levers: hint letters, sound vs. spelling. Remix: med. IP: low. Refs: S24, S47.

**E4. Sound-Alike (homophones)**
Rule: find the homophone pair or triple for two definitions (pair/pear), or spot the odd sound. Fun: quick wins; also good for language learners. Fit 5. Boost: `tts` (hear the word; org/remix copies only). Content: procedural from D4 (measured 1,548 groups within ENABLE; filter rare spellings), definitions from D5. Levers: group size, accent notes (CMUdict is US-centric). Remix: med. IP: low. Refs: S24, S25.

**E5. Portmanteau Splitter**
Rule: split a blend into its sources (brunch = breakfast + lunch), or build blends from two clues. Fun: word-origin trivia plus wordplay. Fit 5. Content: Wiktionary blend etymologies (D6, CC BY-SA) or LLM plus verifier (each source word in D1; overlap rule). Levers: obscurity. Remix: med. IP: low. Refs: S26.

**E6. Vowel-less** (avoid: Only Connect's "Missing Vowels" round [S9])
Rule: phrases shown with vowels removed and spaces re-chunked ("NSHP FTH PST" = in shape of the past…); type the phrase. Fun: rapid decoding. Fit 5. Content: procedural from any category list (D10 titles, D17 quotes). Levers: chunking, category reveal, time. Remix: high. IP: low-med. A known TV round; name it differently and avoid the show's look. Refs: S9.

**E7. Quote Cipher** (avoid: Cryptoquip/Cryptoquote, syndicated puzzles "from King Features" [S58]; their trademark registrations were not checked)
Rule: a quotation encrypted with a simple substitution cipher; deduce the mapping [S58]. Fun: pattern words (THE, THAT) cascade into the full reveal. Fit 5: on-screen letter picker. Boost: `downloads` (print), `sample` (custom messages in remix). Content: procedural. A random derangement (no letter maps to itself); quotes from D17, verified for attribution; optional solver checks the solution is uniquely determined given hints. Levers: quote length, given letters, punctuation kept, "Patristocrat" mode (no spaces). Remix: very high ("send a secret message"). IP: low. Refs: S35, S58.

#### F. Feedback and deduction guessing

**F1. Positional Letter Deduction** (avoid: WORDLE® (USPTO Reg. 7,140,643 and 8,007,319 [S70]), "Lingo" [S64], 5×6 green/yellow grid [S3], any "-le" name [S4])
Rule: guess a hidden word; each letter gets feedback: right place, wrong place, absent. Duplicate letters are scored greens-first, then yellows by remaining count (tested reference in §5; the [S5] attribution was removed because the article does not state the rule). Fun: shrinking possibilities; a habit-forming daily. Fit 5. Content: our own curated answer list plus D1 accept list. Difficulty measured by solver entropy (expected bits per guess). Theory: an exact dynamic-programming solution finds every hidden word in at most 5 guesses, averaging 3.421 from SALET [S37]. Corrected in verification: the abstract says "all hidden words" without naming the answer list. The paper was submitted in 2022, so it may have used the original 2,315-word list rather than the 2,309-word list. Do not quote 3.421 as a figure for the 2,309-word list without the full text (M). Levers: length (4–8), guesses, hard mode, hidden-letter count only. Remix: high (themed words). IP: **high** unless differentiated. NYT DMCA'd clones over grid and colours [S3] and opposes near names [S4]. Differentiate with variable length, a non-tile visual (e.g., dials or symbols), our own name and our own share format. Refs: S3, S4, S5, S8, S37, S64.

**F2. Count-only Deduction** (Bulls & Cows / Jotto family; avoid Jotto™ (Endless Games [S42]) and Mastermind™ (Invicta's game, licensed to Hasbro; Goliath has been worldwide manufacturer since 2025 [S40]))
Rule: guess; feedback is only how many letters match (Jotto) or "bulls/cows" counts [S41, S42]. Fun: purer logic, notebook deduction. Fit 5. Content: procedural. Knuth's minimax solved Mastermind in at most 5 moves [S40], which gives an AI opponent and a difficulty metric. Levers: word length, counts vs. positions, two-player race. Remix: med. IP: low (the folk game predates Mastermind [S41]). Refs: S40, S41, S42.

**F3. Multi-Board Deduction**
Rule: one guess applies to 2–8 hidden words at once. Fun: juggling and efficiency. Fit 3: boards get tiny at 360 px. Content: as F1. Levers: board count, guesses. Remix: med. IP: med-high (the Quordle style is closely linked to the Wordle trade dress; Quordle was bought by Merriam-Webster [S5]). Refs: S5.

**F4. Adversarial Deduction** ("evil" mode)
Rule: the hidden word changes after every guess to the largest remaining class consistent with the feedback; win by forcing a single candidate. Fun: you vs. a devious opponent. Fit 5. Content: procedural partition by feedback pattern, then pick the largest bucket (the Absurdle approach [S5]). Levers: tie-breaking, dictionary size. Remix: low-med. IP: med (avoid the Absurdle name; generic idea also known as "evil hangman"). Refs: S5.

**F5. Hangman / Phrase Reveal** (avoid: Wheel of Fortune trade dress)
Rule: guess letters to reveal a word or phrase within N misses [S49]. Modernise with a non-violent failure meter (e.g., a melting snowman or wilting plant). Fun: simple suspense. Fit 5. Boost: `room` (team copies). Content: D1/D10 categories; LLM-proposed phrases plus a profanity filter. Levers: misses, category shown, vowel cost. Remix: high. IP: low. Refs: S49.

**F6. Semantic Hot/Cold** (avoid: "Semantle", "Contexto")
Rule: guess any word; the score is semantic similarity to the secret word; climb to it [S5]. Fun: exploring meaning space, mysterious progress. Fit 4: needs a ~1 MB vector payload. Content: GloVe (PDDL [S30]), top-20k vocabulary, int8-quantised 50d, cosine similarity; precompute ranks for the secret word. Levers: vocabulary size, hint words, rank display. Remix: low-med (changing the secret is easy, the vectors are fixed). IP: low-med (generic; avoid "-le"). Refs: S5, S30.

#### G. Category, definition, spelling and etymology

**G1. Four-Group Sort** (avoid: CONNECTIONS® (NYT; USPTO Reg. 7,811,308, classes 9 and 41, registered 27 May 2025, verified [S70]); Only Connect's "Connecting Wall" [S9])
Rule: sort 16 items into 4 hidden groups of 4; limited mistakes. Fun: red herrings and "one away" tension; a 3.3 B-plays-per-year format [S6]. Fit 5. Boost: `sample` (remix groups), `room` (team copies). Content: LLM proposes groups plus an adversarial verifier: ask the model for alternative valid groupings, check that each item fits exactly one group, then human review. Procedural seeds from WordNet hypernyms (D5) and Wikidata classes (D10). Levers: herring count, category abstraction, group sizes (vary them: 3×5, 5+4+4+3). Remix: **very high** (office or classroom editions). IP: **med**. The NYT sent a cease-and-desist to a fan creator tool [S7, snippet]. Change the board shape, vary group sizes, use our own colours and name, and never reuse NYT puzzles. Refs: S6, S7, S9.

**G2. Odd One Out**
Rule: pick the item that doesn't belong and name the rule. Fun: quick reasoning. Fit 5. Content: LLM plus verifier (rule must exclude exactly one item), or D10 property-based generation (e.g., 4 landlocked countries + 1 not). Levers: rule subtlety, set size. Remix: high. IP: low. Refs: S10.

**G3. Letter-Category Fill** (avoid: Scattergories; generic folk names "Name-Place-Animal-Thing", "Stop!")
Rule: given a letter, give one answer per category before time runs out. Fun: fast recall, funny edge cases. Fit 5. Boost: `sample` (judge free-text answers in copies), `room`. Content: categories hand-made; answers verified against D10/D11/D1 category lists, with `sample` as a fallback judge. Levers: letter rarity, timer, category count. Remix: high. IP: low-med (name only). Refs: —.

**G4. Bluff the Definition** (avoid: Balderdash™ [S62]; generic "Fictionary" [S53])
Rule: an obscure word; players write fake definitions; everyone votes for the real one [S53]. Fun: social creativity. Fit 4. Boost: **`room` is essential for the multiplayer mode (team copies only)**; `sample` can generate decoys for solo play. Content: obscure words from D1 ∩ D5/D6 glosses (attribution required). The solo version uses LLM decoys plus a verifier that the decoys don't match real senses. Levers: word obscurity, decoy quality. Remix: high (team parties). IP: low under the generic name. Refs: S53, S62, S67.

**G5. Forbidden-Words Describe** (avoid: Taboo™ [S61])
Rule: describe the target word without saying any of the listed forbidden words. Fun: improvised party communication. Fit 4 (party mode). Boost: `room`, `dictation` (org only), `sample` (judge clues in solo mode, where the AI guesses from your description). Content: target plus forbidden lists via LLM and WordNet neighbours (D5). Levers: forbidden count, timer. Remix: high. IP: med (name and card trade dress). Refs: S61.

**G6. Meaning Match (vocabulary)**
Rule: match words to definitions, or choose the right sense in context. Fun: learning with quick feedback. Fit 5. Content: D5 glosses (CC BY 4.0) or D6 (CC BY-SA), curated by frequency band. Levers: frequency band, distractor similarity (choose distractors from co-hyponyms). Remix: **very high** (teachers' lists). IP: low. Refs: S25, S26.

**G7. Spell-It (listening bee)**
Rule: hear a word, with a definition and an example sentence, and type its spelling. Fun: classic school competition, personal-best streaks. Fit 4. Boost: `tts` is core, but **null for outside public viewers** [S67]. Fallback: definition plus a phonetic respelling from CMUdict (D4). Content: graded word lists (D3 levels), definitions from D5. Levers: level, time, letters shown. Remix: very high (weekly class spelling list). IP: low ("spelling bee" is a generic contest term; avoid the NYT honeycomb game). Refs: S24, S67.

**G8. Etymology puzzles** (three variants)
(a) *Origin guess:* which language did "ketchup", "algebra" or "robot" come from? (b) *Etymological twins:* match doublets descended from one root (e.g., "guarantee"/"warranty"). (c) *Which came first:* order words by first attestation. Fun: surprising stories, "TIL" sharing. Fit 5. Content: Wiktionary etymology sections via wiktextract (D6, CC BY-SA 4.0 + GFDL [S26, S27]); LLM summaries must quote and link the entry; verify the dates. Levers: obscurity, number of options. Remix: med. IP: low. Do not copy proprietary etymology dictionaries' text (our caution; e.g., commercial online etymology sites). Refs: S26, S27.

#### H. Trivia formats

**H1. Multiple Choice / True-False Quiz**
Rule: question plus 3–4 options (or T/F); score, streaks, lifelines. Fun: universal. Fit 5. Boost: `room` (host-led pub quiz in copies), `sample` (generate a quiz on any topic in remix, with a source per item). Content: OpenTDB (D15, CC BY-SA; attribution + ShareAlike) or our own items from D10 templates ("What is the capital of X?" with distractors from the same region). Levers: difficulty tag, time, distractor similarity. Remix: **very high**. IP: low; avoid game-show names and their clue text ("Jeopardy!"-style clue archives are the show's expression; our judgement). Refs: S10, S17, S19.

**H2. Timeline Placement** (avoid: Timeline card-game brand; credit Wikitrivia as prior art, not code)
Rule: place event or invention cards into a growing chronological row; a wrong placement costs a life. Fun: relative reasoning; surprising dates. Fit 5: horizontal scroll or vertical stack on mobile. Content: Wikidata SPARQL snapshots (P571 inception, P575 discovery/invention, P577 publication date, P569 birth) [S10, S11]. Wikitrivia builds decks exactly this way from Wikidata [S36]. Filter by sitelink count for familiarity; store the year and an as-of date. Levers: date spread, category, deck size. Remix: very high (family history, company milestones). IP: low-med. Refs: S10, S11, S36.

**H3. Higher-Lower**
Rule: is B's value higher or lower than A's (population, area, height, release year)? Fun: rapid streaks, "no way!" moments. Fit 5. Content: D10/D13 numeric properties with as-of dates. Prefer stable quantities (area, year, height) over volatile ones (population, follower counts). Levers: value gap, category mix. Remix: very high (any two-column table). IP: low. Refs: S10, S11, S15.

**H4. Closest Estimate**
Rule: give a number; points by log-error or by closeness ranking. Fun: estimation intuition. Fit 5 (slider or numeric pad). Content: D10 numeric facts plus sources. Levers: log vs. linear scoring, ranges shown. Remix: high. IP: low (avoid "Wits & Wagers" naming). Refs: S10.

**H5. Map Pin**
Rule: tap the map where X is; score by great-circle distance (haversine). Fun: spatial knowledge, near-miss tension. Fit 4: pinch-zoom on small screens; render with d3-geo (CDN-allowed) plus world-atlas 110m (~105 KB) [S14]. Content: GeoNames cities (CC BY 4.0, attribution [S12]) or Natural Earth places (PD [S13]). Levers: city population threshold (cities15000 = 34,272 places as downloaded 2026-12-10, not the readme's 25k [S75]), borders shown or hidden, projection. Remix: high (own places: "where we met"). IP: low (avoid GeoGuessr-style Street View play and name [S66]). Refs: S12, S13, S14, S66.

**H6. Outline + Bearing** (avoid: "Worldle" [S4], "Globle")
Rule: guess a country from its silhouette; each wrong guess shows distance and direction to the answer [S5]. Fun: geography detective work. Fit 5. Content: outlines from world-atlas/Natural Earth (PD/ISC [S13, S14]); centroid or capital coordinates from D13. Precompute the bearing table. Levers: rotation, zoom, region filter, hint (first letter, flag). Use SVG flags (flag-icons MIT [S34]), not emoji, which fail on Windows [S32]. Outline coverage: 110m lacks about 28 sovereign states, so use 50m shapes for small states (see recipe 5). Remix: med (state or province editions need other PD boundary data). IP: med-low. The mechanic is generic. The NYT opposition [S4] targets a different "Worldle" (a Street View location game), but it shows that NYT treats "-le" names close to WORDLE as conflicting, so avoid both "Worldle" and "Globle" (corrected in verification). Refs: S4, S5, S13, S14, S32, S34.

**H7. Progressive Clue** ("Five Clues")
Rule: clues go from obscure to obvious; guess early for more points. Fun: dramatic narrowing, "I knew it at clue 2". Fit 5. Content: LLM proposes clue ladders from D10 facts. The verifier checks each clue against Wikidata claims and that the early clues are not uniquely trivial; human edit. Levers: clue count, scoring curve, category. Remix: **very high** (about a colleague or a city). IP: low. Refs: S10.

**H8. List Recall** (avoid: Sporcle [S65])
Rule: name all members of a set (countries of Africa, noble gases) before time runs out; alias matching. Fun: completionism. Fit 4: typing-heavy on mobile; use fuzzy matching. Content: D10/D13 sets with alias lists (alt spellings from D13). Levers: timer, hints, set size. Remix: high. IP: low (generic; Sporcle is a site brand, avoid its name and look [S65]). Refs: S15, S65.

**H9. Rarest Right Answer** (avoid: Pointless [S54])
Rule: give a correct answer that the fewest other people gave. Fun: contrarian thinking. Fit 3: needs aggregate answers (`db`), which public viewers likely can't write [S67]. Use a precomputed obscurity score instead (Wikipedia sitelink counts from D10). Levers: category, obscurity source. Remix: med (team copies can crowdsource). IP: med-low (name and format of a BBC show [S54]). Refs: S10, S54, S67.

**H10. Quote Attribution**
Rule: who said or wrote it? Multiple choice or timeline. Fun: culture recognition; misattribution surprises. Fit 5. Content: PD sources ≤1930 (US) [S35] quoted from primary texts. Attribution is the error-prone part: every quote needs a primary-text citation. Levers: era, distractor similarity. Remix: high. IP: low with PD quotes. Avoid modern copyrighted lyrics and quotes beyond short excerpts (our judgement). Refs: S35.

(Count: A5 + B8 + C8 + D4 + E7 + F6 + G8 + H10 = **56 mechanics**.)

---

### 5. Cross-cutting engineering notes

- **Feedback scoring correctness (F1–F4):** implement two passes (exact matches first, then misplaced matches bounded by remaining letter counts). This colours a repeated letter only as many times as the answer contains it. Unit-test with words like ROBOT, SPEED, LLAMA. Verification ran the reference below in Node 22. Results (2 = right place, 1 = elsewhere, 0 = absent): speed/abide → 00101, speed/erase → 10110, robot/floor → 11020, llama/hello → 11000, eerie/there → 10102, abbey/kebab → 11210:
  ```js
  function score(guess, answer) {            // returns e.g. "11020"
    const res = Array(guess.length).fill(0), left = {};
    for (let i = 0; i < answer.length; i++)
      if (guess[i] === answer[i]) res[i] = 2; else left[answer[i]] = (left[answer[i]] || 0) + 1;
    for (let i = 0; i < guess.length; i++)
      if (res[i] === 0 && left[guess[i]] > 0) { res[i] = 1; left[guess[i]]--; }
    return res.join('');
  }
  ```
  (The Wikipedia article we read did not itself state the duplicate-letter rule, so that earlier [S5] attribution was removed in verification. The two-pass behaviour is the de-facto standard, M.)
- **Solvers as difficulty graders:** a ladder's par = BFS distance; a cipher's difficulty = steps a pattern-word solver needs; a crossword's difficulty = clue level plus fill obscurity (word-frequency percentile); a feedback game's difficulty = expected guesses under an entropy solver. Exact DP is possible but heavy [S37] (H).
- **Word-list hygiene:** the NYT removed offensive and politically sensitive words from Wordle after acquiring it [S5] (H). Ship an offensive-word deny list (we have not yet vetted a licensed one; see Open questions). Run generators against it, including accidental words in word-search filler and grid hunts.
- **Spelling variety:** decide US vs. UK per game. Wordle follows American spelling [S5] (H). SCOWL provides variant lists [S21].
- **Input on 360 px:** QWERTY at 10 keys per row leaves at most 36 px per key, so use 44 px tall keys. For letter-set games (wheel, unscramble), tap only the offered letters.
- **Colour independence:** pair colour with shape or glyph (●/◐/○), following Wordle's high-contrast mode precedent [S5].
- **Remix contract:** keep one JSON content block with a commented schema, e.g. `{ "title", "answers":[...], "accept":"enable-pd", "theme", "dailySeedEpoch" }`. Then a remixer's Claude can swap content without touching the logic. Keep licences inside the block.

---

## Implications for @puzzle

1. **Lead with procedural, low-IP word games** (ladder, wheel, cipher, unscramble, grid hunt, word square, fill-in). They need only ENABLE (PD) plus a curated familiar list, and give infinite daily content with no data-licence obligations [S21].
2. **Treat "popular daily game" formats (F1, G1, B3, B4, A2) as differentiated reinterpretations.** Use a new name (never "-le"), new geometry, new feedback glyphs and a new share text. Document the differences in each game's design note so the skill can audit it [S3, S4, S7].
3. **Make the remix layer the star.** The highest-value templates take a user's own list: words (Word Search, Ladder, Spell-It), groups (Four-Group Sort), facts (Timeline, Higher-Lower, Progressive Clue), or a message (Quote Cipher). Ship a JSON block plus a short "How to customise" comment so the remixer's Claude can do it in one turn.
4. **Design for the public viewer without capabilities.** No leaderboards, TTS, dictation or realtime play are promised to the public gallery [S67]. Put the multiplayer and voice features behind `await claude.use(...)` null checks and advertise them as "works in your own copy".
5. **Build a content pipeline with verifiers.** Claude proposes clues, groups and facts at build time; scripts verify them (dictionary, substring, grid, Wikidata cross-check with `asOf`); a human signs off. Use runtime `sample` only in remix copies, and always re-verify its output against the embedded data.
6. **Data licensing policy:** prefer CC0/PD (Wikidata, Natural Earth, ENABLE, 12dicts, GloVe). Allow CC BY (GeoNames, OEWN, Twemoji) with an on-page credits panel. Allow CC BY-SA/ODbL (OpenTDB, Wiktionary, mledoze) only in separate data files with a licence notice. Avoid NC (The Trivia API) and unclear-provenance lists (dwyl) [S10–S22].
7. **Template families to standardise:** (a) the "word-set engine" (dictionary blob + masks + trie) serving A1–A5, B1, B2, D1m, D4m; (b) the "crossword engine" (CSP fill + clue panel) serving B5, B7, B8, C1–C8; (c) the "deck engine" (JSON cards + seeded daily order) serving G1, G2, G6, H1–H4, H7, H10; (d) the "geo engine" (world-atlas + d3-geo) serving H5, H6, H8.

---

## Ranked top-15 for @puzzle

Score = Fun × Fit × Remix × IP-safety (each 1–5; IP-safety 5 = lowest risk). This is an editorial ranking; ties are broken by how cheap content production is.

| # | Mechanic | F | Fit | R | IP-safe | Score | One-line rationale |
|---|---|---|---|---|---|---|---|
| 1 | Word Ladder (D1m) | 4 | 5 | 5 | 5 | 500 | Public-domain 1879 mechanic, fully procedural BFS, endless themed remixes [S1] |
| 2 | Mini Crossword (C1) | 5 | 5 | 4 | 5 | 500 | Daily-habit format; CSP fill in the browser; personal-crossword remixes [S38, S43] |
| 3 | Emoji / Text Rebus (E2) | 4 | 5 | 5 | 5 | 500 | Very shareable; LLM-assisted; zero data licensing beyond the Unicode notice [S31] |
| 4 | Progressive Clue (H7) | 4 | 5 | 5 | 5 | 500 | Any subject or person; Wikidata-verifiable facts [S10] |
| 5 | Higher-Lower (H3) | 4 | 5 | 4 | 5 | 400 | Any two-column table becomes a game; CC0 data [S10] |
| 6 | Timeline Placement (H2) | 4 | 5 | 5 | 4 | 400 | Proven Wikidata pipeline (Wikitrivia) [S36]; family and company remixes |
| 7 | Quote Cipher (E7) | 4 | 5 | 4 | 5 | 400 | PD quotes plus derangement generator; "secret message" remix [S35, S58] |
| 8 | Four-Group Sort (G1) | 5 | 5 | 5 | 3 | 375 | Huge appeal and remix value; differentiate from Connections [S6, S7] |
| 9 | Hidden Word (E1) | 3 | 5 | 5 | 5 | 375 | Trivial verifier (substring), cheap to produce, good classroom remix |
| 10 | Letter Wheel (A2) | 4 | 5 | 4 | 4 | 320 | Bitmask engine, daily seeds; ring layout avoids the honeycomb look |
| 11 | Map Pin (H5) | 4 | 4 | 4 | 5 | 320 | PD/CC BY geodata at ~105 KB; "our places" remix [S12–S14] |
| 12 | Outline + Bearing (H6) | 5 | 4 | 3 | 4 | 240 | Geography detective; avoid the "-le" name [S4] |
| 13 | Quote Acrostic (C4) | 4 | 3 | 4 | 5 | 240 | Premium-feeling puzzle; PD quotes; desktop-first |
| 14 | Positional Letter Deduction (F1) | 5 | 5 | 4 | 2 | 200 | Top fun but highest enforcement risk; ship only with strong differentiation [S3] |
| 15 | Grid Hunt (B1) | 4 | 4 | 3 | 4 | 192 | Procedural, measured 112/250 words per 4×4/5×5 grid; avoid Boggle look [S51] |

Honourable mentions: Spell-It (G7: high remix value but TTS is null for public viewers [S67]), Bluff the Definition (G4: excellent in team copies with `room`), Word Square (C8), Edge Chain (B4).

---

## Open questions

1. ~~Open Trivia DB primary terms~~ **Resolved in verification:** the API page states CC BY-SA 4.0, max 50 per call, 1 request per 5 s per IP and HTML-entity default encoding. The count endpoint gives 5,299 verified questions [S20, S74].
2. **Trademark statuses:** WORDLE (Reg. 7,140,643, 8,007,319) and CONNECTIONS (Reg. 7,811,308) were **confirmed on USPTO TSDR** in verification [S70]. Still unchecked: NYT filings for Spelling Bee, Letter Boxed, Strands, Mini/Midi and Crossplay; JUMBLE, CRYPTOQUIP and BOGGLE registrations.
3. **Outcome of the NYT vs. Worldle (worldledaily.com) opposition** (TTAB record not checked) and the Connections creator-tool cease-and-desist (only a low-quality snippet source [S7]) [S4, S7].
4. **Platform probes needed:** Do public Explore viewers get `sample`, `user` or any `db` write path? Is `localStorage` available in the sandbox? Can a page fetch its own data files and stream them through `DecompressionStream`? [S67, S68]
5. **ShareAlike scope:** does embedding CC BY-SA questions or definitions in an HTML game make the whole page an adaptation? Our working assumption (separate data file plus notice) needs review by `research/legal/`.
6. **An offensive-word deny list** with a clear licence, and a vetted "familiar words" list (12dicts/SCOWL levels) still need to be downloaded and measured (aspell host unreachable this session).
7. **LLM clue quality:** measure the failure rate of Claude-generated cryptic and mini-crossword clues against the verifiers before committing to daily cadence.

---

## Sources

- [S1] Wikipedia, "Word ladder" — https://en.wikipedia.org/wiki/Word_ladder — Carroll's Doublets (Vanity Fair, Mar 1879); Knuth's 5,757 words, 671 "aloof" — read: full
- [S2] U.S. Copyright Office, Circular 33 "Works Not Protected by Copyright" — https://www.copyright.gov/circs/circ33.pdf — methods, names, short phrases, layout not copyrightable; trademark note — read: full
- [S3] 404 Media, "NYTimes Files Copyright Takedown Against Hundreds of Wordle Clones" (7 Mar 2024) — https://www.404media.co/nytimes-files-copyright-takedowns-against-hundreds-of-wordle-clones/ — DMCA claims over the 5x6 grid and green tiles; Reactle's ~1,900 forks — read: partial (paywalled after intro)
- [S4] Hodgson Russ, "Wordle vs. Worldle: Trademark Infringement Isn't Just a Word Game" (IP litigation alert, 27 June 2024) — https://www.hodgsonruss.com/newsroom/publications/trademark-protection-for-weird-words-like-wordle-and-worldle (now served at /newsroom/alerts/…) — NYT opposes the Worldle application (filed June 2022, published for opposition Jan 2024; owner Kory McDonald, a Google Earth/Street View location game at worldledaily.com); "nearly identical in appearance, sound, meaning" — read: full (re-read in verification)
- [S5] Wikipedia, "Wordle" — https://en.wikipedia.org/wiki/Wordle — rules, 2,309-word answer list, editor since Nov 2022, Quordle bought by Merriam-Webster (Jan 2023), American spelling, high-contrast mode, offensive-word removal, clones (Absurdle, Semantle, Worldle), trademark/DMCA actions — read: full
- [S6] Wikipedia, "The New York Times Games" — https://en.wikipedia.org/wiki/The_New_York_Times_Games — Spelling Bee, Letter Boxed, Connections (2023), Strands (2024), The Mini; 2024 plays (Wordle 5.3 B, Connections 3.3 B, Strands 1.3 B); re-read in verification for Crossplay (US launch 21 Jan 2026), Midi (daily from Feb 2026), Zorse and Pips — read: full
- [S7] Web search summaries: USPTO mirrors (trademark.justia.com, markinton.com) for CONNECTIONS serial 98788251 / reg. 7811308; reports of the Nov 2024 cease-and-desist to a Connections creator site — https://trademark.justia.com/984/41/connections-98441402.html ; https://itiger.com/news/2485232129 — read: snippet (registration facts superseded by S70; the cease-and-desist report is still unverified)
- [S8] Web search summaries: USPTO mirrors for WORDLE (serial 97208238 / reg. 7140643, class 9; reg. 8007319, class 41) — https://markinton.com/trademark/wordle-97208238 — read: snippet (superseded by S70, which confirms both registrations)
- [S9] Wikipedia, "Only Connect" — https://en.wikipedia.org/wiki/Only_Connect — Connecting Wall, Missing Vowels, similarity to NYT Connections — read: full
- [S10] Wikidata, "Wikidata:Licensing" — https://www.wikidata.org/wiki/Wikidata:Licensing — structured data CC0 — read: full
- [S11] MediaWiki, "Wikidata Query Service/User Manual" — https://www.mediawiki.org/wiki/Wikidata_Query_Service/User_Manual — 60 s timeout, per-client limits, 5 parallel queries; plus our test queries (212 rows / 197 states; property labels) — read: full (limits section)
- [S12] GeoNames homepage and export readme — https://www.geonames.org/ ; https://download.geonames.org/export/dump/readme.txt — CC BY 4.0; readme says cities15000 "ca 25.000" (outdated, see S76) — read: full
- [S13] Natural Earth, "Terms of Use" — https://www.naturalearthdata.com/about/terms-of-use/ — public domain, no credit required — read: full
- [S14] world-atlas 2.0.2 README and package.json — https://cdn.jsdelivr.net/npm/world-atlas@2/ — ISC, derived from Natural Earth 4.1.0; our file-size measurements — read: full
- [S15] mledoze/countries README and LICENSE — https://github.com/mledoze/countries — ODbL 1.0; flags excluded; sources; our world-countries 5.1.0 measurement — read: full
- [S16] REST Countries homepage — https://restcountries.com/ — now an API-key service, v5, 250+ countries; sample Canada record — read: full
- [S17] PixelTail Games forum, "What am I allowed to do with the content from OpenTDB?" — https://forums.pixeltailgames.com/t/what-am-i-allowed-to-do-with-the-content-from-opentdb/26248 — staff/admin account "Sabrina" (Developer), 23 Jan 2018: "this is our license. https://creativecommons.org/licenses/by-sa/4.0/" — read: full (re-read in verification)
- [S18] The Trivia API homepage and License page — https://the-trivia-api.com — CC BY-NC 4.0; 14,617 questions — read: full
- [S19] The Trivia API, "The Trivia API vs Open Trivia DB" — https://the-trivia-api.com/compare/open-trivia-db/ — OpenTDB CC BY-SA, no key, T/F, session tokens deleted after 6 h (competitor-authored) — read: full
- [S20] Open Trivia DB, API documentation page — https://opentdb.com/api_config.php — CC BY-SA 4.0 statement for all API data; no key; max 50 per call; 1 request per 5 s per IP; session tokens deleted after 6 h idle; HTML-entity default encoding — read: full (fetched in verification; it had been snippet-only)
- [S21] SCOWL "Copyright" file (en-wl/wordlist) — https://github.com/en-wl/wordlist/blob/master/scowl/Copyright — SCOWL licence; ENABLE public-domain statement; 12Dicts and Moby PD — read: full
- [S22] dwyl/english-words README and LICENSE.md — https://github.com/dwyl/english-words — 466k words; Unlicense, yet "Copyright still belongs to them" — read: full
- [S23] ENABLE word list (enable1.txt mirror) — https://github.com/dolph/dictionary/blob/master/enable1.txt — our counts, anagram families, ladder components, compression, grid and wheel simulations — read: full (data)
- [S24] CMUdict LICENSE and README — https://github.com/cmusphinx/cmudict — BSD-style, unrestricted use; 135,166 lines; our homophone counts — read: full
- [S25] Open English WordNet README and LICENSE.md — https://github.com/globalwordnet/english-wordnet — CC BY 4.0 + WordNet licence; 2025 edition — read: full
- [S26] Wiktionary, "Wiktionary:Copyrights" — https://en.wiktionary.org/wiki/Wiktionary:Copyrights — CC BY-SA 4.0 + GFDL dual licence — read: full
- [S27] wiktextract README / kaikki.org — https://github.com/tatuylonen/wiktextract ; https://kaikki.org — MIT extractor; machine-readable Wiktionary JSON — read: full
- [S28] wordfreq README — https://github.com/rspeer/wordfreq — data snapshot to ~2021; CC BY-SA 4.0 data, Apache code; no-CSV guidance — read: full
- [S29] Google Books Ngram datasets (v3) — https://storage.googleapis.com/books/ngrams/books/datasetsv3.html — CC BY 3.0 — read: full
- [S30] GloVe README — https://github.com/stanfordnlp/GloVe — vectors under PDDL; code Apache-2.0; 6B/400K vocab — read: full
- [S31] Unicode License v3; Unicode "Emoji Counts, v18.0" — https://www.unicode.org/license.txt ; https://www.unicode.org/emoji/charts/emoji-counts.html — permissive notice licence; 3,972 total, 270 flags — read: full
- [S32] Mozilla Bugzilla 1970980 — https://bugzilla.mozilla.org/show_bug.cgi?id=1970980 — Segoe UI Emoji renders regional indicators as letters, not flags. Mozilla engineers call this expected Segoe UI Emoji behaviour, which "other browsers" share when that font is used. Firefox fixed its own regression (June 2025) by preferring its bundled Twemoji Mozilla font — read: full (re-read in verification via the Bugzilla REST API)
- [S33] Twemoji (jdecked) README and LICENSE-GRAPHICS — https://github.com/jdecked/twemoji — graphics CC BY 4.0, code MIT — read: full
- [S34] flag-icons LICENSE — https://github.com/lipis/flag-icons — MIT — read: full
- [S35] Duke Center for the Study of the Public Domain, "Public Domain Day 2026" — https://web.law.duke.edu/cspd/publicdomainday/2026/ — 1930 works and 1925 sound recordings enter US PD — read: full
- [S36] Wikitrivia README — https://github.com/tom-james-watson/wikitrivia — timeline game built from Wikidata Query Service snapshots — read: full
- [S37] Bertsimas & Paskov, "An Exact Solution to Wordle," Operations Research 73(3), 2025 (RePEc abstract) — https://ideas.repec.org/a/inm/oropre/v73y2025i3p1384-1394.html — SALET, 3.421 average, ≤5 guesses — read: full (abstract)
- [S38] Ginsberg, "Dr.Fill: Crosswords and an Implemented Solver for Singly Weighted CSPs," JAIR 42 (2011) — https://arxiv.org/abs/1401.4597 — crosswords as weighted CSPs, heuristics, limited discrepancy search — read: partial (pp. 1–3)
- [S39] Agarwal & Joshi, "Automation Strategies for Unconstrained Crossword Puzzle Generation" (2020) — https://arxiv.org/abs/2007.04663 — generation strategies; tools (Crossword Compiler, Crossfire, Phil) — read: partial (abstract and intro)
- [S40] Wikipedia, "Mastermind (board game)" — https://en.wikipedia.org/wiki/Mastermind_(board_game) — Meirowitz 1970, Invicta, Knuth 1976 five-move result — read: full
- [S41] Wikipedia, "Bulls and cows" — https://en.wikipedia.org/wiki/Bulls_and_cows — predates Mastermind; word variant — read: full
- [S42] Wikipedia, "Jotto" — https://en.wikipedia.org/wiki/Jotto — 1955, Rosenfeld; now Endless Games — read: full
- [S43] Wikipedia, "Crossword" — https://en.wikipedia.org/wiki/Crossword — Wynne 1913; diagramless; grid conventions — read: full
- [S44] Wikipedia, "Cryptic crossword" — https://en.wikipedia.org/wiki/Cryptic_crossword — clue anatomy, Torquemada, Ximenean principles — read: full
- [S45] Wikipedia, "Acrostic (puzzle)" — https://en.wikipedia.org/wiki/Acrostic_(puzzle) — quote-acrostic structure; Kingsley 1934 "double-crostic" — read: full
- [S46] Puzzazz, "How to solve Rows Garden" — https://www.puzzazz.com/how-to/rows-garden — Patrick Berry's format; rows and blooms — read: full
- [S47] Wikipedia, "Spoonerism" — https://en.wikipedia.org/wiki/Spoonerism — definition, examples — read: full
- [S48] Wikipedia, "Rebus" — https://en.wikipedia.org/wiki/Rebus — definition — read: full
- [S49] Wikipedia, "Hangman (game)" — https://en.wikipedia.org/wiki/Hangman_(game) — rules — read: full
- [S50] Wikipedia, "Ghost (game)" — https://en.wikipedia.org/wiki/Ghost_(game) — rules — read: full
- [S51] Wikipedia, "Boggle" — https://en.wikipedia.org/wiki/Boggle — 1973, Allan Turoff, Parker Brothers — read: full
- [S52] Wikipedia, "Shiritori" — https://en.wikipedia.org/wiki/Shiritori — last-kana chain rules — read: full
- [S53] Wikipedia, "Fictionary" — https://en.wikipedia.org/wiki/Fictionary — rules; Balderdash and others based on it — read: full
- [S54] Wikipedia, "Pointless" — https://en.wikipedia.org/wiki/Pointless — BBC obscure-answer quiz — read: full
- [S55] Wikipedia, "Countdown (game show)" — https://en.wikipedia.org/wiki/Countdown_(game_show) — letters round, conundrum; French origin — read: full
- [S56] Wikipedia, "Word search" — https://en.wikipedia.org/wiki/Word_search — rules and variants — read: full
- [S57] Wikipedia, "Fill-In (puzzle)" — https://en.wikipedia.org/wiki/Fill-In_(puzzle) — rules — read: full
- [S58] Wikipedia, "Cryptogram" — https://en.wikipedia.org/wiki/Cryptogram — substitution puzzles; Cryptoquip/Cryptoquote from King Features — read: full
- [S59] Wikipedia, "Scrabble" — https://en.wikipedia.org/wiki/Scrabble — Hasbro (US/CA), Mattel elsewhere; NWL2023 — read: full
- [S60] Wikipedia, "Bananagrams" — https://en.wikipedia.org/wiki/Bananagrams — inventors; brand — read: full
- [S61] Wikipedia, "Taboo (game)" — https://en.wikipedia.org/wiki/Taboo_(game) — Parker Brothers 1989, Hasbro — read: full
- [S62] Wikipedia, "Balderdash (game)" — https://en.wikipedia.org/wiki/Balderdash_(game) — commercial Fictionary variant — read: full
- [S63] Wikipedia, "Jumble" — https://en.wikipedia.org/wiki/Jumble — Tribune Content Agency owns JUMBLE trademarks and copyrights — read: full
- [S64] Wikipedia, "Lingo (American game show)" — https://en.wikipedia.org/wiki/Lingo_(American_game_show) — five-letter word show — read: full
- [S65] Wikipedia, "Sporcle" — https://en.wikipedia.org/wiki/Sporcle — list-quiz site brand — read: full
- [S66] Wikipedia, "GeoGuessr" — https://en.wikipedia.org/wiki/GeoGuessr — Street View location game brand — read: full
- [S67] Claude artifacts runtime contract 0.2.109, `describe_capabilities` (sample, tts, room, db, dictation, artifact), read 2026-12-10 — (platform tool output) — capability availability and permission rules — read: full
- [S68] MDN browser-compat-data 8.1.12 (`api.DecompressionStream`) — https://cdn.jsdelivr.net/npm/@mdn/browser-compat-data/data.json — Chrome/Edge 80, Firefox 113, Safari/iOS Safari 16.4; per-format: gzip and deflate same versions, deflate-raw Chrome 103; brotli and zstd not in Chrome (re-checked in verification against 8.1.12, the npm latest) — read: full (entry)
- [S69] Internal roadmap — /home/user/puzzle/YOL-HARITASI.md §0.1 — "Make your own" copies exclude saved data (news-derived) — read: partial
- [S70] USPTO Trademark Status & Document Retrieval (TSDR) — https://tsdr.uspto.gov/statusview/rn7140643 ; https://tsdr.uspto.gov/statusview/rn8007319 ; https://tsdr.uspto.gov/statusview/rn7811308 — WORDLE Reg. 7,140,643 (class 9, registered 15 Aug 2023) and Reg. 8,007,319 (class 41, registered 4 Nov 2025); CONNECTIONS Reg. 7,811,308 (classes 9 and 41, registered 27 May 2025); all owned by The New York Times Company, status live — read: full (verification)
- [S71] Wikipedia, "Lewis Carroll" — https://en.wikipedia.org/wiki/Lewis_Carroll — Doublets "first appeared in the 29 March 1879 issue of Vanity Fair" — read: full (relevant section; verification)
- [S72] Knuth, Stanford GraphBase five-letter word list — https://www-cs-faculty.stanford.edu/~knuth/sgb-words.txt — 5,757 words; our ladder graph run: 671 isolated, 853 components, largest 4,493 — read: full (data; verification)
- [S73] REST Countries, "Legacy API deprecation" — https://restcountries.com/docs/countries/legacy-api-deprecation — v1–v4 return a deprecation error; v5 needs `Authorization: Bearer` key; free tier; live test: v3.1 returns `countries.version_deprecated`, v5 without key returns 401 — read: full (verification)
- [S74] Open Trivia DB global count endpoint — https://opentdb.com/api_count_global.php — 21,751 total, 5,299 verified, 11,041 pending, 5,428 rejected (2026-12-10) — read: full (data; verification)
- [S75] GeoNames cities15000.zip — https://download.geonames.org/export/dump/cities15000.zip — 34,272 rows, 241 PPLC, 8,560,418 B unzipped (downloaded 2026-12-10) — read: full (data; verification)

---

## Verification log

_Adversarial fact-check, 2026-12-10. Method: we re-fetched primary pages with curl (Wikimedia, USPTO TSDR, Bugzilla REST, opentdb.com, the-trivia-api.com, restcountries.com, Duke, Hodgson Russ, 404 Media, RePEc, npm/jsdelivr, raw GitHub). We re-downloaded data files (ENABLE, SGB words, CMUdict, world-atlas 2.0.2, world-countries 5.1.0, GeoNames cities15000) and recomputed every "measured" number we could with fresh Node 22 / Python 3 scripts. The web-search budget ran out mid-session, so claims that needed a search to locate a source are marked unverifiable._

| # | Claim | Verdict | Evidence / sources |
|---|---|---|---|
| 1 | ENABLE has 172,823 words; formally released into the public domain; game designers may incorporate it but may not restrict redistribution of the list | **Confirmed** | `wc -l` = 172,823. The SCOWL Copyright file quotes: "formally released into the Public Domain… Game designers may feel free to incorporate… you may *not* legally copyright or in any way restrict redistribution of the WORD.LST portion" [S21, S23] |
| 2 | 1,743,363 B raw; 453,699 B gzip -9; 232,231 B prefix-delta + deflate; 8,636 five-letter words = 51,815 B raw / 21,882 B deflated | **Confirmed** (with implementation note) | All reproduced exactly. `gzip -9` CLI = 453,699. 232,231 = decimal prefix length + suffix, concatenated, Python `zlib.compress(level=9)`. 21,882 = Python zlib levels 6–9 on newline-joined words. Node 22's zlib gives 230,038 and 22,502 for the same inputs, so quote "≈230–232 KB" [S23] |
| 3 | DecompressionStream: Chrome/Edge 80, Firefox 113, Safari/iOS 16.4 (BCD 8.1.12) | **Confirmed** | `@mdn/browser-compat-data@8.1.12` (npm latest; meta timestamp 2026-12-03): chrome 80, edge 80, firefox 113, safari 16.4, safari_ios 16.4. Added: `deflate-raw` needs Chrome 103 [S68] |
| 4 | Wikidata main/Property/Lexeme/EntitySchema CC0; WDQS 60 s hard timeout, 60 s processing per 60 s per client, 5 parallel per IP, HTTP 429 | **Confirmed** | Wikidata:Licensing names exactly those four namespaces as CC0; other namespaces are CC BY-SA 4.0. The WDQS User Manual confirms all limits and adds "30 error queries per minute", client = user agent + IP, and `Retry-After` [S10, S11] |
| 5 | Natural Earth public domain, no credit required; world-atlas 2.0.2 ISC from NE 4.1.0; countries-110m 107,761 B (38,475 gzip); countries-50m 756,420 B | **Confirmed** | NE terms: "All versions… are in the public domain… Crediting the authors is unnecessary." npm `world-atlas` latest is 2.0.2, licence ISC; README says "version 4.1.0". Sizes re-measured identically (gzip -9 -n) [S13, S14] |
| 6 | GeoNames CC BY 4.0; cities15000 ≈ 25,000 places | **Corrected** | Licence confirmed by the readme and homepage. The "ca 25.000" figure is the readme's, but the file downloaded today has **34,272** rows (241 PPLC) [S12, S75] |
| 7 | mledoze/countries ODbL 1.0; README says flags not covered; world-countries 5.1.0 has 250 entries, 194 independent | **Confirmed** (+ caveat) | README: "Flags are not licensed under the ODbL license". package.json `licenses: ODbL-1.0`; 250 entries; 194 `independent: true`. Added: Vatican is wrongly `unMember: true`; Kosovo `independent: null` [S15] |
| 8 | OpenTDB licence CC BY-SA 4.0 per operator on PixelTail forum; The Trivia API 14,617 questions, CC BY-NC 4.0, commercial use needs a paid plan | **Confirmed** | Forum JSON: staff/admin "Sabrina", 23 Jan 2018, links CC BY-SA 4.0. The OpenTDB API page now states the same. The Trivia API homepage: "14,617 questions… Updated 5 Dec 2026"; licence page: CC BY-NC 4.0; "A commercial app needs a subscription" [S17, S18, S20] |
| 9 | REST Countries now an API-key service (v5, Bearer) rather than keyless | **Corrected** (nuance) | Confirmed by a live test: v3.1 → 301 → `countries.version_deprecated`; v5 without key → 401 `auth_key_missing`. But it has a free tier, so "commercial service" was changed to "keyed service with free tier and paid plans" [S16, S73] |
| 10 | March 2024 NYT DMCA against GitHub clones incl. Reactle (~1,900 forks), asserting "5x6 grid" and "green tiles" | **Confirmed** | 404 Media, published 2024-03-07: exact quotes; "forked 1,900 times"; "at least three DMCA takedown requests… two in January" (detail added) [S3] |
| 11 | NYT opposed the 'Worldle' application (filed June 2022, published Jan 2024), "nearly identical in appearance, sound, meaning" | **Confirmed**; related catalogue text **corrected** | Hodgson Russ alert (27 Jun 2024) confirms all three facts. The opposed Worldle is Kory McDonald's Street View location game (worldledaily.com), not the country-outline game. H6 and the TL;DR had implied the latter and were fixed [S4] |
| 12 | Tribune Content Agency owns JUMBLE marks and copyrights; Cryptoquip/Cryptoquote are King Features puzzles; Scrabble = Hasbro (US/CA), Mattel elsewhere | **Confirmed** (Wikipedia level) | Jumble article: "Tribune Content Agency, which owns the JUMBLE trademarks and copyrights". Cryptogram article: "Cryptoquip and Cryptoquote, from King Features". Scrabble article: Hasbro US/Canada, Mattel outside. USPTO registrations not checked [S58, S59, S63] |
| 13 | Runtime contract 0.2.109: tts null to outside viewers of public artifacts; dictation never to viewers outside the org; room topics openable to Contributors never Viewers; db null when signed out, Viewers/Commenters never write by default | **Confirmed** | `describe_capabilities` re-read today (contract 0.2.109), quotes verbatim. Added: dictation is also `null` outside Chromium tabs and the desktop app's main window [S67] |
| 14 | Wordle answers from a curated 2,309-word list; exact DP solves every one in ≤5 guesses, averaging 3.421 from SALET (Bertsimas & Paskov, OR 2025) | **Corrected** (linkage) | 2,309 confirmed in Wikipedia [S5]. RePEc abstract confirms SALET, "all hidden words in at most five guesses", 3.421, OR 73(3):1384–1394, 2025 [S37]. The abstract does not name the answer list and the paper dates from 2022, so tying 3.421 to the 2,309 list is unsupported. The wording was changed |
| 15 | Knuth's 5,757-word list had 671 words with no ladder neighbours; Carroll's Doublets in Vanity Fair from 29 March 1879 | **Confirmed** | Recomputed from Knuth's `sgb-words.txt`: 5,757 words, 671 isolated [S72]. "29 March 1879 issue of Vanity Fair" is in Wikipedia's Lewis Carroll article [S71]; the Word ladder article says only "March 1879" [S1] |
| 16 | 1 Jan 2026: 1930 works and 1925 sound recordings enter US PD (Duke CSPD) | **Confirmed** | Duke page headline, verbatim; US-law-only caveat noted [S35] |
| 17 | Segoe UI Emoji renders regional-indicator pairs as two letters (Mozilla bug 1970980); flag-icons is MIT | **Confirmed** | Bugzilla REST: comments 6 and 8 (Mozilla engineers) say this is how Segoe UI Emoji displays regional indicators, and "other browsers will also show them as two-character codes". Firefox fixed its own regression in June 2025. flag-icons LICENSE = MIT [S32, S34] |
| 18 | CMUdict 135,166 entries, BSD-style; 10,225 homophone groups overall, 1,548 within ENABLE | **Confirmed** (definition clarified) | `cmudict.dict` = 135,166 lines; BSD-style LICENSE. Recomputed: 10,225 when only purely alphabetic headwords are counted (13,103 with all entries); 1,548 within ENABLE, stress-sensitive [S24] |
| 19 | GloVe vectors PDDL; wordfreq CC BY-SA 4.0, frozen ~2021; Google Books Ngram compilation CC BY 3.0; OEWN CC BY 4.0 + WordNet licence; Wiktionary dual CC BY-SA 4.0 + GFDL | **Confirmed** | GloVe README: "Pre-trained word vectors are made available under the Public Domain Dedication and License". wordfreq README: "snapshot… through about 2021", CC BY-SA 4.0 data, no CSV. Ngram v3 page: "Creative Commons Attribution 3.0 Unported". OEWN LICENSE.md: WordNet License + CC BY 4.0. Wiktionary:Copyrights: dual-licensed. Added: GloVe 2024 vector sets exist [S25, S26, S28, S29, S30] |
| 20 | (own pick) "world-atlas 110m is enough for country outline and pin games" | **Corrected** | Measured: 110m has 177 shapes; 61 shapes in 50m are absent from 110m, including about 28 sovereign states; Tuvalu is absent from 50m too [S14] |
| 21 | (own pick) WORDLE and CONNECTIONS registrations (were snippet-only) | **Confirmed**, upgraded to primary | TSDR: WORDLE 7,140,643 (cl. 9, reg. 15 Aug 2023) and 8,007,319 (cl. 41, reg. 4 Nov 2025); CONNECTIONS 7,811,308 (cl. 9 and 41, reg. 27 May 2025); owner NYT; all LIVE [S70] |
| 22 | (own pick) OpenTDB API limits and size (were snippet or inference) | **Confirmed**, upgraded | API page read in full: max 50, 1 request per 5 s per IP, no key, 6 h tokens, CC BY-SA 4.0. Count endpoint: 5,299 verified (the earlier "~5k" inference holds) [S20, S74] |
| 23 | (own pick) world-countries "194 independent" usable as the sovereign-state list | **Confirmed** with data caveat | 194 = 193 UN members + Vatican, but `unMember` is also 194 because Vatican is wrongly flagged. Taiwan and Palestine have `independent: false` [S15] |
| 24 | (own pick) Unicode Emoji v18.0: 3,972 total incl. components, 270 flags; Twemoji graphics CC BY 4.0 | **Confirmed** (+ caveat) | unicode.org "Emoji Counts, v18.0" total row 3,972, Flags column 270. Twemoji README: graphics CC-BY 4.0, code MIT, but **v17.0** supports only Emoji 17.0 [S31, S33] |
| 25 | (own pick) Completeness of the NYT brand list | **Gap filled** | The NYT Games article lists Crossplay (Scrabble-like, US launch 21 Jan 2026), Midi (daily mid-size crossword from Feb 2026), Zorse and Pips. These were added to the avoid lists (TL;DR, A5, C1) [S6] |
| 26 | (own pick) Duplicate-letter scoring rule attributed to Wikipedia "Wordle" | **Corrected** (attribution) | The current article text does not state the rule. The attribution was removed and replaced by a tested reference implementation (§5) [S5] |
| 27 | (own pick) "Mastermind™ (Invicta)" | **Corrected** (nuance) | Wikipedia: Invicta licensed manufacture to Hasbro worldwide; in 2025 Goliath became worldwide manufacturer under an agreement with Hasbro [S40] |

**Code run in verification (Node 22.23.5):**
- The prefix-delta encoder and `DecompressionStream('deflate')` decoder round-trip all 172,823 ENABLE words in ~90 ms (identical output). The snippet is now in recipe 1.
- The two-pass feedback scorer passed 7 hand-checked duplicate-letter cases. The letter-wheel mask test (`(mask(w) & ~set) === 0` plus centre letter) behaved correctly.
- The letter-wheel distribution was re-sampled: median 85 answers (p10 32, p90 185) against the report's 84 (36, 205). This is consistent; the spread depends on how pangram sets are sampled.
- ENABLE ladder components (3,807/3,903; 7,396/8,636; 65 and 742 isolated) and 12,301 anagram families were reproduced exactly.

**Unverifiable this session:** the Nov 2024 cease-and-desist to a Connections creator site (snippet-only source [S7]); the outcome of the NYT v. Worldle opposition (TTAB not checked); which answer list Bertsimas & Paskov used (full text paywalled); the grid-hunt medians (112/250) and the 18,030/7,799 B country-subset size (not re-run; they depend on the letter-weighting and field choices); The Verge's original Connections article. The session's web-search budget was exhausted, so no new secondary sources could be discovered.

## Gaps

- **No concrete public-domain quotation corpus.** D17 states the US date rule but names no dataset with verified attributions, such as specific Project Gutenberg texts with page-level citations. Quote Cipher (E7), Quote Acrostic (C4) and Quote Attribution (H10) depend on one, so a dedicated sourcing pass is needed, including Project Gutenberg's own licence and trademark terms (not checked here).
- **No vetted offensive-word deny list or familiar-word list.** These are needed for every procedural generator; 12dicts/SCOWL levels are licensed suitably [S21] but were not downloaded or measured.
- **Non-English content** (word lists, CMUdict equivalents) is absent. This matters if @puzzle templates are remixed for other languages.
- **Trademark checks** remain open for Spelling Bee, Letter Boxed, Strands, Mini/Midi, Crossplay, JUMBLE, CRYPTOQUIP, BOGGLE, TABOO and BALDERDASH; only WORDLE and CONNECTIONS were confirmed on TSDR.
- **Platform probes** (Open question 4) are still untested, especially whether public Explore viewers get `sample`, and whether a page can fetch its own data files.
