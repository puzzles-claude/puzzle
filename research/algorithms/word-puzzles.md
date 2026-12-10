# Word puzzle engineering for English: word lists, generators, solvers, daily rotation and brand hygiene

_Scope: English word lists (sources, licenses, sizes, offensive-word filtering, compact embedding in one HTML file) and the algorithms behind the word-puzzle families @puzzle will ship as Claude artifacts · Researched 2026-12-10 · Confidence legend: **H** = primary source read in full, or reproduced by our own node measurement; **M** = primary source read in part, or a reliable secondary source; **L** = snippet only, inference, or unresolved_

**Companion files (same folder, node-tested):**
- `word-puzzles.code.js`: reference implementations of everything below, plus self-tests (`node research/algorithms/word-puzzles.code.js` prints `all self-tests passed`). Plain ES2020, no dependencies, browser-safe. In verification we fixed the word-search generator (§2.3) and added `findOccurrences` and a regression test.
- `word-puzzles.measure.js`: reproduces every number tagged **[M]** (download URLs are in its header). We ran it on Node 22 on a cloud x86 CPU. Phones will be several times slower. Treat those timings as relative, not absolute.

All sizes use KB = 1,024 bytes. Our word counts include only lowercase a–z entries after removing annotation marks, with duplicates removed.

---

## TL;DR

1. **Every game needs two lists.** One is a small curated *answer* list: familiar base forms, about 2–5k words for a 5-letter game. The other is a large *accept* list. ENABLE is public domain and has 172,820 words [M][S1][S2]. Fairness comes from the answer list, not from dictionary size. Wordle's creator cut about 13,000 five-letter words down to about 2,000 familiar ones before launch [S32]. H
2. **The safest license stack for shipped data:**
   - ENABLE (public domain).
   - 12dicts (public domain, except 2of12inf and 2+2+3, which carry AGID terms) [S4].
   - SCOWL/ESDB (MIT-like notice) [S2].
   - LDNOOBW (CC BY 4.0) or dsojevic/profanity-list (MIT) for blocking [S12][S13].
   - Google Books Ngram (CC BY 3.0) for frequencies [S7].

   Use these only offline for curation, and do not ship their data inside remixable artifacts: wordfreq data (CC BY-SA 4.0, frozen at about 2021) [S5][S6], Spread the Wordlist (CC BY-NC-SA 4.0) [S17], Wiktionary dumps (CC BY-SA 4.0/GFDL) [S8] and OpenSubtitles lists (CC BY-SA 4.0) [S11]. Avoid dwyl/english-words, whose README says "Copyright still belongs to" the original source [S16]. Also avoid tournament lexicons. H
3. **A whole-English accept list fits in one page.** Front-coded ENABLE is 547.6 KB raw, 222.5 KB gzipped and 296.7 KB as inline gzip+base64. It decodes in about 30 ms (gunzip) plus 15–18 ms (split) [M]. A 5-letter accept list is 15.2 KB and a 3,170-word answer list is 7.0 KB as gzip+base64 [M]. `DecompressionStream('gzip')` works in Chrome 80+, Firefox 113+ and Safari 16.4+. It has been Baseline since 9 May 2023 and "widely available" since 9 November 2025 [S22][S59]. Chrome does not support the `'brotli'` format, although Firefox 147+ and Safari 18.4+ do, so ship gzip [S22] (detail added in verification). H
4. **Grid word-finding.** Don't build a 387,881-node object trie of ENABLE on a phone [M]. Instead, prefilter the flat list per grid by letter multiset (3.5–4.2 ms) and build a tiny trie (0.2–1.3 ms). The trie+DFS search then takes under 0.3 ms on 4×4 or 5×5 grids, and finds the same words as brute force [M]. H
5. **Duplicate-letter feedback must be two-pass.** First mark exact matches. Then mark "present" only while unmatched copies of that letter remain in the answer. Filter candidates by re-scoring (`patternCode(guess, w) === observed`), never with hand-written rules. Our code is tested on known traps and on 20,000 random pairs against the invariant *marked = min(count in guess, count in answer)*. H
6. **Entropy is a good solver policy but not the best.** On the original 2,315-answer list, the exhaustive optimum averages 3.4212 guesses (SALET, 12,972-word guess list). With guesses restricted to answer words, greedy entropy averages 3.4955 and "maximise the number of feedback bins" averages 3.4600 [S29]. Our entropy solver averages 3.5735 (max 6) on our own 3,170-word answer list [M]. Use it for hints, post-game analysis and difficulty rating. H
7. **Random filler letters often spell offensive words.** With LDNOOBW entries of 3+ letters, 38.5% of random 10×10 grids and 69.7% of 15×15 grids contained one (4+ letters: 10.9% and 25.9%) [M]. Scope: straight lines in 8 directions, filler drawn from English letter frequencies, single-word LDNOOBW entries of 3–12 letters, 2,000 grids per cell, one seed. We reproduced these figures exactly in verification. Every generator that emits letters must scan and re-roll. Filter *lists* by whole word, because substring matching causes the Scunthorpe problem [S54]. H
8. **Crossword fill is a constraint-satisfaction problem (CSP).** MRV with forward checking and a positional bitset index filled a 5×5 mini with blocked corners in 20 of 20 tries, at about 27 ms average, from 5,768 common words [M]. Fully open 5×5 grids need 10⁴–10⁵ search nodes and produce obscure fill such as MARIA, ANENT and UTERI [M]. Production fillers add AC-3, dom/wdeg ordering and restarts (ingrid_core, MIT) [S18]. For user-supplied word lists, use freeform placement [S25]. H
9. **LLMs propose well but don't guarantee.** In one small study (78 responses), the best multi-step GPT-4 variant ("false group" red herrings) beat the published puzzle on enjoyment in 42.86% of responses and tied in 14.29%. The pipeline used 8-word pools, deliberate red herrings, embedding-based difficulty and an LLM "editor". One-step generation was rated less enjoyable [S28]. Ship validators: structural checks in code, a blind solve by an independent call, and an ambiguity matrix. H
10. **Daily rotation.** Number days by the viewer's *local* calendar date. Pick answers from a seeded permutation per cycle, with a gap rule at cycle boundaries. Tests show no repeat within the gap and every word exactly once per cycle [M]. H
11. **Difficulty** combines word frequency on the Zipf scale (log₁₀ of uses per billion words) [S5][S51] with signals specific to each mechanic. Examples: solver guess count; "trap" patterns (50 of our 3,170 answers share a pattern such as _IGHT with 6+ other answers [M]); ladder distance and number of shortest paths; letter-hive answer counts. M
12. **Avoid brand names and signature looks.**
    - In 2024 DMCA notices against Wordle clones, NYT claimed that its copyright covers "the 5x6 grid, green tiles to indicate correct guesses, yellow tiles to indicate the correct letter but the wrong place within the word, and the keyboard directly beneath the grid" [S33][S34][S58]. The earlier draft left out the yellow tiles and the keyboard (corrected in verification).
    - NYT opposed the "Worldle" trademark application, so avoid "-dle"/"-rdle" names [S35].
    - Avoid a honeycomb with rank titles (Spelling Bee), a 4×4 board with yellow/green/blue/purple difficulty tiers (Connections), Scrabble-style premium boards and tile values, Boggle-style dice trays, and Letter Boxed's square. M

---

## Findings

### 1. Word lists

#### 1.1 Accept ("is this a word?") lists

| List | Size | License / provenance | Best use | Conf. |
|---|---|---|---|---|
| **ENABLE** (`enable1.txt`) | 172,820 words [M]. Norvig's page says 172,819 [S1]. The likely reason is that the file's last line (`zyzzyvas`) has no trailing newline, so `wc -l` reports 172,819 (verification). Another popular GitHub copy (dolph/dictionary) has 172,823 because it adds *knickknack, razzmatazz, razzmatazzes* [M]. Lengths: 4 letters 3,903; 5 letters 8,636; 6 letters 15,232; 7 letters 23,109; longest 28 [M] | Public domain. The SCOWL notice says 12dicts and ENABLE2K "are in the Public Domain" and credits Alan Beale as a major ENABLE2K contributor [S2] | Default accept list. Norvig notes "Words with Friends uses a variant of this" [S1] | H |
| **12dicts 2of12inf** (v6.0.2, 2016) | 81,883 [M] (README: "about 82,000") | Public domain, but Beale notes that 2of12inf and 2+2+3 depend on AGID, so AGID's terms apply [S4]. In `agid.txt`, those terms are an MIT-like notice (© 2000 Kevin Atkinson; keep the notice in copies) plus the WordNet 1.6 notice (Princeton). Ship both notices in the credits panel (added in verification) [S61] | README lists it as the word-game list for American English. Includes inflections [S4] | H |
| **12dicts 3of6game** | 64,660 [M] | Public domain [S4] | "International" game list built from 6 advanced-learner dictionaries; includes neologisms [S4] | H |
| **12dicts 2of12** | about 41,000 (39,581 after cleaning) [S4][M] | Public domain [S4] | Base forms only, no inflections, so it is an ideal answer source (no "-s" plurals) | H |
| **12dicts 2of5core / 3esl** | 4,501 [M] / about 22,000 [S4] | Public domain | Kid and ESL-level answers | H |
| **SCOWL / ESDB** (formerly "SCOWLv2") | Sizes 35 small · 50 medium · 60 default speller · 70 large · 80 "valid word in current usage" (includes Scrabble-type oddities) · 85 valid but dated [S3] | MIT-like: "Permission to use, copy, modify, distribute, and sell … provided that the above copyright notice appears". Extra notices apply if you use Australian English or sizes above 80 [S2] | Size 60 or 70 gives an accept list with fewer oddities than ENABLE. Usage notes tag `offensive-1/2` (slurs) and `vulgar-1/3` [S3] | H |
| **Wordnik wordlist** | 198,422 entries in `wordlist-20210729.txt`, all lowercase a–z; 11,846 of them have 5 letters (counted in verification) [S62] | MIT (© 2020 Wordnik). Built "for game developers". A paid JSON version adds frequency and offensive labels [S15] | Modern alternative accept list. It is larger than ENABLE, so expect more oddities | H |
| **Wiktionary-derived** (wiktextract / kaikki.org; dump dated 2026-10-01) | Very large (24.8 GB raw JSONL) [S9] | CC BY-SA 4.0 + GFDL [S8] | Offline source of definitions and parts of speech for writing clues. Share-alike | H |
| dwyl/english-words | "over 466k" | LICENSE file is the Unlicense, but the README says the words came from an Infochimps dataset and "Copyright still belongs to them" [S16] | **Avoid** | H |
| TWL06 / SOWPODS | 178,690 / 267,750 [S1] | Tournament lexicons of the Scrabble ecosystem. Today's NWL is published by NASPA Games [S55] | **Avoid shipping** | M |
| Knuth SGB five-letter words | 5,757 [S38][M] | Downloadable from Knuth's page. We found no license statement there | Benchmarking ladders; do not ship | M (license: L) |

A side note on curation: Norvig's copy of the SGB list has 5,756 words. The one word it lacks compared with Knuth's original is a sexual-violence term [M]. So even "canonical" lists get hand-filtered. Run your own filter instead of trusting the source's.

#### 1.2 Frequency data (for picking answers and grading difficulty)

| Source | Content | License | Notes | Conf. |
|---|---|---|---|---|
| **wordfreq** (Robyn Speer) | Frequency estimates for 40+ languages. The "small" list covers words used at least once per million words; "large" goes down to once per 100 million [S5] | Code: Apache 2.0. Data: CC BY-SA 4.0. Includes SUBTLEX data by e-mail permission, on condition of credit [S5] | **Frozen.** "The wordfreq data is a snapshot of language … up through 2021". The September 2024 SUNSET note says it will not be updated, citing generative-AI text pollution and closed data sources [S6]. The author's FAQ says converting it to CSV does not satisfy the license's attribution [S5] | H |
| **Google Books Ngram v3** (version 20200217) | Yearly counts of 1- to 5-word sequences | "licensed under a Creative Commons Attribution 3.0 Unported License" [S7]. wordfreq quotes Google's terms: "freely used for any purpose", with acknowledgement appreciated [S5] | **Best permissive base for frequency scores we ship** | H |
| Norvig `count_1w.txt` | The 333,333 most frequent words, with counts | Derived from the Google Web Trillion Word Corpus, "distributed by the Linguistic Data Consortium". The code is MIT, but the page gives no data license [S1] | Use for private exploration only; don't ship | M |
| SUBTLEX-US | Frequencies from film and TV subtitles | "freely available for research purposes" [S53] | Ship only with permission (wordfreq obtained it) [S5] | M |
| FrequencyWords (OpenSubtitles 2016/2018) | 50k-word frequency lists | MIT for code, "CC-by-sa-4.0 for content" [S11] | Share-alike | H |
| Leipzig Corpora Collection | Lists from 10k to 1M+ words | CC BY 4.0 according to Wiktionary's list of frequency sources [S10]. Leipzig's own site blocked our fetch with an anti-bot wall | Promising permissive option; check the license on the site before use | M |
| Word prevalence (Brysbaert et al. 2019) | Share of people who know each of 61,858 words, from more than 220,000 participants [S50] | License not verified | Best direct "will players know this word?" signal | M |
| Age of acquisition (Kuperman et al. 2012) | Ratings for 30,121 content words [S52] | License not verified | Grading difficulty for children | M |

**Zipf scale.** Zipf = log₁₀(occurrences per billion words). Zipf 6 means once per thousand words; Zipf 3 means once per million [S5]. The scale was introduced with SUBTLEX-UK [S51]. A practical banding (our heuristic, L): ≥4.5 easy, 3.5–4.5 medium, 2.5–3.5 hard, <2.5 expert or obscure.

#### 1.3 Offensive-word filtering

| Resource | License | What it is |
|---|---|---|
| **LDNOOBW** ("List of Dirty, Naughty, Obscene, and Otherwise Bad Words"; Shutterstock) | CC BY 4.0, © 2012–2020 Shutterstock [S12] | The English file has 403 lines, 275 of them single alphabetic words [M]. Shutterstock built it to filter autocomplete; its test was "What wouldn't we want to *suggest* that people look at?" [S12]. Also on npm as `naughty-words` (CC-BY-4.0) |
| **dsojevic/profanity-list** | MIT [S13] | 434 English entries and 809 match patterns. Severity 1–4, tags (`general`, `lgbtq`, `racial`, `religious`, `sexual`, `shock`), plus `allow_partial` and `exceptions` fields for substring matching [S13] |
| **obscenity** (npm 0.4.6) | MIT [S14] | A matcher for *free text* (team names, custom remix words). Catches leetspeak and Unicode lookalikes, supports whitelists and word boundaries [S14] |
| SCOWL usage notes | MIT-like | Tags `offensive-1` ("extremely offensive racial slurs"), `offensive-2`, `vulgar-1` and `vulgar-3` [S3] |

**Two-tier policy, based on Wordle's curation history** [S32]:
- **Tier A, never generated.** Slurs and sexual, violent or hateful terms. Never pick them as answers and never let them appear in a grid, scramble or chain. Leaving them in the *accept* list is a separate choice. If the player typed it, accepting it reveals nothing.
- **Tier B, never an answer.** Words with a profane secondary sense, sensitive or medical words, and words tied to current events. Examples: NYT removed "slave" and "lynch", and removed "fetus" in May 2022 after the leaked Dobbs draft. Its editor screens for "secondary meanings that could be considered profane or derogatory" [S32]. Players also complained about *unfamiliar* answers such as "parer", "rupee" and the US-only "condo" [S32]. That is a reason to check familiarity as well as offensiveness.
- **Lists: match whole words.** Never filter a dictionary by substring. You would delete "assess", "class" and "therapist" (the Scunthorpe problem [S54]).
- **Generated letters: match substrings in every direction.** A false positive there only costs a re-roll. Measured accidental-hit rates are in TL;DR item 7 [M]. For free-path grids (adjacent tiles), run the same trie DFS (§2.1) with a blocklist trie, because offensive words can bend.

#### 1.4 Answer list vs accept list: a recipe

- **Reference sizes.** Original Wordle: 2,315 answers and 12,972 accepted guesses. NYT launched with 2,309 answers in February 2022, later added 1,881 accepted guesses, and moved to 3,158 possible answers by July 2023 [S29]. Wordle's first prototype accepted "all (approximately 13,000)" five-letter words as answers. It felt "random", so the list was cut to about 2,000 familiar words [S32].
- **Our pipeline** [M]:
  1. Start from 2of12 (base forms, so no plurals) and intersect with ENABLE.
  2. Keep words of the target length.
  3. Remove the blocklist (tiers A and B).
  4. This gives **3,170** five-letter answers. The accept list is ENABLE's **8,636** five-letter words.
  5. Run a Claude review pass, then a human spot check. Flag proper nouns, archaic or regional words and unfamiliar words (MARIA and ANENT both appear in 2of12), and optionally drop Zipf < 3.
- **Spelling.** Pick one convention. 2of12 is American. 3of6game mixes US and UK [S4]. NYT dropped British variants such as "fibre" [S32].
- **Remixes.** A remixer's custom answers may be missing from the accept list. Merge custom answers into the accept set at load time. Otherwise the player cannot type the answer.

#### 1.5 Embedding a list in one HTML file (measured)

| Payload | Words | Newline list | Front-coded | Front + gzip-9 | Front + brotli-11 | Front + gzip + base64 (inline) |
|---|---|---|---|---|---|---|
| ENABLE, all | 172,820 | 1,702.5 KB (gzip 443.9) | 547.6 KB | 222.5 KB | 191.6 KB | **296.7 KB** |
| 12dicts 2of12inf | 81,883 | 774.2 KB (gzip 208.3) | 259.2 KB | 101.0 KB | 89.7 KB | **134.7 KB** |
| ENABLE 5-letter (accept list) | 8,636 | 50.6 KB | 25.3 KB | 11.4 KB | 10.7 KB | **15.2 KB** |
| Answers (2of12 ∩ ENABLE, 5 letters, minus blocklist) | 3,170 | 18.6 KB | 10.3 KB | 5.2 KB | 4.9 KB | **7.0 KB** |

[M] Structure sizes: ENABLE as a trie = 387,881 nodes. As a minimal DAWG = 54,167 nodes and 122,975 edges. For 2of12inf: 183,576 trie nodes vs 26,301 DAWG nodes [M].

| Technique | Size | Load cost | Lookup | Verdict |
|---|---|---|---|---|
| **Front coding** (shared-prefix length + suffix), gzip+base64, `DecompressionStream` | ENABLE 297 KB inline | About 30 ms gunzip + 15–18 ms decode + 26–54 ms `Set` build, desktop Node [M] | `Set.has` | **Default.** Simplest code with the best size/effort ratio |
| Fixed-width strings per length + binary search (Resig) | Saves one separator byte per word; the gzipped "binary string" came out *larger* than the plain list [S21] | No parsing; very low memory | O(log n) `substr` compares | Good for memory-tight pages |
| Succinct trie (Hanov) | "a 611K dictionary containing 80000 words is compressed to 216K, or 132K gzipped", queried in place [S19] | None (lookups read bits in place) | O(word length) with rank/select | Best memory; complex |
| Object trie / JSON trie | Resig: suffix-optimised trie 155 KB gzipped vs 276 KB plain, but it needed more than 100 ms to load in Node and over 4 s on 2011 Mobile Safari, and used more than twice the memory of a plain string [S20] | High | Fast | Avoid for whole dictionaries; fine per grid |
| DAWG | 7× fewer nodes than the trie [M], but "no known way to succinctly encode" one: one pointer per edge [S19] | Medium | Fast; supports grid DFS | Only if you need suffix sharing |

The browser-side loader (tested in Node 22, which ships the same Compression Streams API):

```js
/* ------------------------------------------------------------------ *
 * 0b. Compact word-list packing for a single HTML file
 *     Front coding: each word = one uppercase base-36 digit (length of the prefix shared
 *     with the previous word, 0–35) + the remaining lowercase suffix. Input: sorted a–z words.
 * ------------------------------------------------------------------ */
function frontEncode(sortedWords) {
  let out = '', prev = '';
  for (const w of sortedWords) {
    let p = 0; while (p < 35 && p < prev.length && p < w.length && prev[p] === w[p]) p++;
    out += p.toString(36).toUpperCase() + w.slice(p);
    prev = w;
  }
  return out;
}
function frontDecode(s) {
  const words = []; let prev = '', i = 0;
  while (i < s.length) {
    const p = parseInt(s[i], 36); let j = ++i;
    while (j < s.length && s.charCodeAt(j) >= 97) j++;   // lowercase run = suffix
    prev = prev.slice(0, p) + s.slice(i, j); words.push(prev); i = j;
  }
  return words;
}
// Browser + Node 18+: base64 text of a gzip stream -> string, via the Compression Streams API.
// (Build step, Node: zlib.gzipSync(Buffer.from(text)).toString('base64'))
async function gunzipBase64(b64) {
  const bin = atob(b64), bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  const stream = new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'));
  return await new Response(stream).text();
}
```

Build step (Node): `zlib.gzipSync(Buffer.from(frontEncode(sorted))).toString('base64')`, then paste the result into a `<script type="text/plain" id="words">` block. Ship gzip, not brotli. In mdn/browser-compat-data, `DecompressionStream` `'brotli'` is supported by Firefox 147+ and Safari 18.4+ but not by Chrome, and `'zstd'` is behind a flag in Firefox only [S22] (detail added in verification). Ship a plain-text fallback for very old browsers only if analytics show you need one.

---

### 2. Mechanics and algorithms

#### 2.1 Letter-grid word finding (trie + DFS)

This is the generic "find words in a grid of tiles by chaining adjacent tiles" mechanic. Each tile is used at most once per word and paths may bend in 8 directions. Algorithm:
1. Build a trie of candidate words.
2. Start a DFS from every tile, walking the trie in step with the path.
3. Prune as soon as the path's prefix leaves the trie.
4. Record a word when the node is terminal.

Multi-letter tiles (a common "Qu" tile) are handled by walking every letter of the tile.

```js
/* ------------------------------------------------------------------ *
 * 2. Trie + DFS: find every dictionary word in a letter grid
 *    (adjacent-tile paths, each tile used once per word; optional "qu" tiles)
 * ------------------------------------------------------------------ */
function buildTrie(words) {
  const root = Object.create(null);
  for (const w of words) {
    let node = root;
    for (const ch of w) node = node[ch] || (node[ch] = Object.create(null));
    node.$ = w;                                   // '$' marks end of word
  }
  return root;
}
// Cheap per-grid prefilter: keep only words whose letter multiset fits inside the grid's.
// Lets you keep the big list as a flat string/array and build a tiny trie per grid.
function wordsPlayableOn(words, tiles, minLen) {
  const avail = new Int16Array(26);
  for (const t of tiles) for (const ch of t) avail[ch.charCodeAt(0) - 97]++;
  const out = [], need = new Int16Array(26);
  outer: for (const w of words) {
    if (w.length < minLen) continue;
    need.fill(0);
    for (let i = 0; i < w.length; i++) {
      const k = w.charCodeAt(i) - 97;
      if (++need[k] > avail[k]) continue outer;
    }
    out.push(w);
  }
  return out;
}
// tiles: array of strings, row-major, length rows*cols. A tile may hold "qu".
// Returns Map word -> path (array of tile indexes) for the first path found.
function findWordsInGrid(tiles, rows, cols, trie, minLen = 3) {
  const found = new Map();
  const used = new Uint8Array(rows * cols);
  const path = [];
  const nbrs = [];
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    const list = [];
    for (let dr = -1; dr <= 1; dr++) for (let dc = -1; dc <= 1; dc++) {
      if (!dr && !dc) continue;
      const rr = r + dr, cc = c + dc;
      if (rr >= 0 && rr < rows && cc >= 0 && cc < cols) list.push(rr * cols + cc);
    }
    nbrs.push(list);
  }
  function step(node, tile) {          // walk all letters of a (possibly multi-letter) tile
    for (const ch of tiles[tile]) { node = node[ch]; if (!node) return null; }
    return node;
  }
  function dfs(i, node) {
    const next = step(node, i);
    if (!next) return;                 // prefix not in dictionary: prune
    used[i] = 1; path.push(i);
    if (next.$ && next.$.length >= minLen && !found.has(next.$)) found.set(next.$, path.slice());
    for (const j of nbrs[i]) if (!used[j]) dfs(j, next);
    used[i] = 0; path.pop();
  }
  for (let i = 0; i < rows * cols; i++) dfs(i, trie);
  return found;
}
```

**Measured [M]** (ENABLE, minimum length 3, 50 random grids each, letters drawn from a frequency bag):

| Grid | Prefilter | Candidates | Trie build | DFS | Words found (avg) |
|---|---|---|---|---|---|
| 4×4 | 3.5 ms | 907 | 0.2 ms | 0.09 ms | 78 |
| 5×5 | 4.2 ms | 6,491 | 1.3 ms | 0.26 ms | 190 |

For the first 5 grids of each size, the output matched an independent brute-force tracer exactly. The self-tests also check 30 random grids against brute force, plus a fixed grid with a "qu" tile.

**Generation pattern:**
1. Draw tiles from a letter-frequency bag, with a minimum number of vowels.
2. Solve the grid.
3. Reject it if total words < N, if it lacks a long word, or if the blocklist trie finds any path.
4. Reroll with the next seed.

Show "found X of Y" with Y from the solver. Weight scoring by length. *Generic:* adjacency word grids predate any brand. *Avoid:* a 4×4 "dice tray" look and a 3-minute sand-timer motif tied to one product (§4).

#### 2.2 Hidden-word guessing with letter feedback (generic mechanic)

**Correct duplicate-letter feedback.** Exact matches are marked first. Then, left to right, a non-exact guess letter is marked *present* only while the answer still has an *unmatched* copy of it. Everything else is *absent*. Greenberg describes the same rule: "yellow is used for each additional letter that appears in the answer but is not positioned correctly (once per occurrence in the answer)" [S29].

```js
/* ------------------------------------------------------------------ *
 * 1. Letter feedback for hidden-word guessing (duplicate-letter correct)
 * ------------------------------------------------------------------ */
const ABSENT = 0, PRESENT = 1, CORRECT = 2;
// Two-pass algorithm: exact matches first, then "present" marks are handed out
// left-to-right only while unmatched copies of that letter remain in the answer.
function scoreGuess(guess, answer) {
  const n = answer.length;
  if (guess.length !== n) throw new Error('guess/answer length mismatch');
  const res = new Array(n).fill(ABSENT);
  const remaining = new Map();               // answer letters not matched exactly
  for (let i = 0; i < n; i++) {
    if (guess[i] === answer[i]) res[i] = CORRECT;
    else remaining.set(answer[i], (remaining.get(answer[i]) || 0) + 1);
  }
  for (let i = 0; i < n; i++) {
    if (res[i] === CORRECT) continue;
    const left = remaining.get(guess[i]) || 0;
    if (left > 0) { res[i] = PRESENT; remaining.set(guess[i], left - 1); }
  }
  return res;
}
// Same result packed as a base-3 integer (0 .. 3^n - 1); fast path for a–z words.
const _cnt = new Int8Array(26);
function patternCode(guess, answer) {
  const n = answer.length;
  _cnt.fill(0);
  let code = 0, pow = 1;
  const marks = new Uint8Array(n);
  for (let i = 0; i < n; i++) {
    const a = answer.charCodeAt(i) - 97;
    if (guess.charCodeAt(i) - 97 === a) marks[i] = CORRECT; else _cnt[a]++;
  }
  for (let i = 0; i < n; i++) {
    if (marks[i] !== CORRECT) {
      const g = guess.charCodeAt(i) - 97;
      if (_cnt[g] > 0) { marks[i] = PRESENT; _cnt[g]--; }
    }
    code += marks[i] * pow; pow *= 3;
  }
  return code;
}
// A candidate is still possible iff it would have produced exactly the observed feedback.
// (Never hand-roll "green/yellow/grey rules" for filtering: re-scoring is the only always-correct test.)
function filterCandidates(candidates, guess, feedbackCode) {
  return candidates.filter(w => patternCode(guess, w) === feedbackCode);
}
```

Test vectors from the self-tests (0 = absent, 1 = present, 2 = correct):

| guess → answer | feedback | why naive code fails |
|---|---|---|
| EERIE → CRANE | 0 0 1 0 2 | Only the exact E counts; the other two E's are absent |
| GEESE → SPEED | 0 1 2 1 0 | The 3rd E is absent: SPEED's two E's are used up |
| GEESE → THOSE | 0 0 0 2 2 | Naive "letter in word" marks E, E as present |
| LOLLY → HELLO | 0 1 2 2 0 | Both L's are matched exactly, so the first L is absent |
| KEBAB → ABBEY | 0 1 2 1 1 | |

The tests also check 20,000 random pairs against the invariant: for each letter, marks (correct + present) = min(count in guess, count in answer).

**Hard modes (generic definitions).** The common variant requires reusing revealed letters: correct letters stay in place, and present letters must appear again. It does *not* forbid grey letters, and does not require guesses to be possible answers [S29][S32]. A stricter variant (Greenberg calls it "superhard") requires every guess to be consistent with all feedback so far [S29]. `strictModeOk` is one line: `patternCode(prevGuess, next) === prevFeedback` for every previous row.

```js
// Generic "hard mode" check (the common variant): every revealed CORRECT letter must stay
// in place, and every revealed letter (CORRECT or PRESENT) must be reused at least as many
// times as it was revealed. Grey letters are NOT forbidden in this variant.
// Returns null if allowed, or a human-readable reason.
function hardModeViolation(history, nextGuess) {
  for (const { guess, feedback } of history) {
    const need = new Map();
    for (let i = 0; i < guess.length; i++) {
      if (feedback[i] === CORRECT && nextGuess[i] !== guess[i])
        return `Letter ${i + 1} must be ${guess[i].toUpperCase()}`;
      if (feedback[i] !== ABSENT) need.set(guess[i], (need.get(guess[i]) || 0) + 1);
    }
    for (const [ch, k] of need) {
      let have = 0; for (const c of nextGuess) if (c === ch) have++;
      if (have < k) return `Guess must contain ${k > 1 ? k + '× ' : ''}${ch.toUpperCase()}`;
    }
  }
  return null;
}
```

**Solver and what it is for.** Entropy picks the guess whose feedback-pattern distribution over remaining candidates has maximum Shannon entropy:

```js
/* Entropy (expected information) guess selection.
 * candidates: words still possible; pool: words allowed as guesses.
 * Score = Shannon entropy (bits) of the feedback-pattern distribution over candidates.
 * Tie-break: prefer guesses that could themselves be the answer. */
function bestGuessByEntropy(candidates, pool, wordLen) {
  if (candidates.length <= 2) return candidates[0];
  const size = 3 ** wordLen;
  const counts = new Uint32Array(size);
  const isCand = new Set(candidates);
  let best = null, bestH = -1;
  const n = candidates.length;
  for (const g of pool) {
    counts.fill(0);
    for (const a of candidates) counts[patternCode(g, a)]++;
    let H = 0;
    for (let k = 0; k < size; k++) if (counts[k]) { const p = counts[k] / n; H -= p * Math.log2(p); }
    if (H > bestH + 1e-12 || (Math.abs(H - bestH) <= 1e-12 && isCand.has(g) && !isCand.has(best))) { bestH = H; best = g; }
  }
  return best;
}
```

| Strategy (2,315 answers) | Guess pool | Avg guesses | Max | Source |
|---|---|---|---|---|
| Exhaustive optimum, SALET | 12,972 | **3.4212** | 5 | [S29] Table 1, citing A. Selby's notes. Selby's page returned a Mod_Security block in verification, so we did not read it directly |
| Exhaustive optimum, SALET | 10,657 | 3.42 | 5 | [S29]; MIT [S30] |
| Greedy max-entropy, SOARE | 12,972 | 3.476 | 6 | [S29] |
| "negnumbins" (max number of bins), TRACE | answers only | **3.4600** | 6 | [S29] |
| Greedy entropy, RAISE | answers only | 3.4955 | 6 | [S29] |
| Expected bin size, RAISE | answers only | 3.5210 | 5 | [S29] |
| Optimal "superhard", SCAMP | answers only | 3.7162 | 5 | [S29] |
| **Ours:** greedy entropy, RAISE, 3,170 answers | ENABLE 5-letter (8,636) | **3.5735** | 6 | [M], 6.0 s in Node |
| **Ours:** same, guesses restricted to answers | 3,170 | 3.5852 | 6 | [M], 2.6 s |

Our distribution was {1:1, 2:58, 3:1,402, 4:1,546, 5:157, 6:6} [M]. Bertsimas and Paskov's optimal policy solves in 2 guesses 4% of the time, in 3 guesses 57%, needs a 5th guess 3% of the time, and never a 6th [S30]. The general decision problem is NP-hard even for 5-letter words [S31]. Exact optimisation is an offline curiosity. Greedy heuristics run in seconds and are enough for:
- hints ("a strong next guess"),
- post-game analysis ("your guess cut 1,204 candidates to 37"),
- per-answer difficulty (solver guess count and candidates left after common openers),
- detecting trap answers. 50 of our 3,170 answers sit in a one-wildcard pattern shared by 7 or more answers: `_ight` (10), `_ower` (9), `_atch`, `_ound`, `_ater` (8 each), `sha_e` (7) [M]. With 6 tries, a player who locks in `_IGHT` early can lose by bad luck.

**Make it ours, not a clone.**
- Avoid the combination NYT asserted in its DMCA notice: a 5×6 grid, green/yellow tiles, and "the keyboard directly beneath the grid" [S33][S58] (keyboard added in verification). Phones still need an on-screen keyboard. Give it a different layout or placement and pair it with a different board, so the whole screen doesn't reproduce that combination.
- Vary word length and tries, and use shape-plus-colour glyphs (for example ● correct, ◐ present, ○ absent) so feedback never depends on colour alone. Wordle's own high-contrast mode switches to orange/blue [S32].
- Use a different board metaphor (dial, ticket, lock) and our own name.

#### 2.3 Word search generation

Algorithm (`makeWordSearch` in the code file):
1. Normalise words and sort them longest first.
2. For each word, list every in-bounds placement (row, column, direction) whose cells are empty or already hold the same letter.
3. Prefer placements that overlap existing letters, choosing randomly among the best few.
4. If a word cannot be placed, restart with fresh randomness. Up to 200 restarts is cheap.
5. Fill empty cells from the **letter distribution of the hidden words themselves**. Solvers scan for standout letters (Q, J, X, Z) and computer generators tend to cluster words [S39]. Uniform filler makes rare letters in answers jump out.
6. **Scan and re-roll.** Every occurrence of a target word, and of a blocklisted word in any of the 8 directions, must lie entirely inside **one** placed answer. That allows the word's own placement plus copies that cannot be avoided: SUN inside SUNFLOWER, RATS read backwards over STAR, or a blocked string inside a vetted answer such as CLASS. An occurrence that touches filler or spans two answers counts as an accidental word. Palindromes are counted once per cell set. First check the answers-only grid and re-place if it fails. Then re-roll only the filler cells. **(corrected in verification)** The earlier rule required "every target word exactly once" and "no blocklisted word anywhere". Under that rule, any list with nested words (SUN/SUNFLOWER, ANT/PANTS), any reversed pair (STAR/RATS), or any answer containing a blocked substring failed on every attempt and threw. Node tests reproduced this, and the fixed generator passes a 300-grid stress test with the full LDNOOBW blocklist. **Game rule that follows:** when two answers nest, accept a player's selection if it spells any not-yet-found answer, whatever its position.

The scanner (`findOccurrences` was added in verification; `countOccurrences` is unchanged in behaviour):

```js
/* ------------------------------------------------------------------ *
 * 3. Word search generator with "accidental word" scanning
 * ------------------------------------------------------------------ */
const DIRS8 = [[0, 1], [1, 0], [1, 1], [-1, 1], [0, -1], [-1, 0], [-1, -1], [1, -1]];
// All straight-line occurrences of `word` in a grid, as arrays of cell indexes
// (palindromes counted once per cell-set). Cells holding null never match.
function findOccurrences(grid, rows, cols, word, dirs = DIRS8) {
  const seen = new Map(); const L = word.length;
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) for (const [dr, dc] of dirs) {
    const er = r + dr * (L - 1), ec = c + dc * (L - 1);
    if (er < 0 || er >= rows || ec < 0 || ec >= cols) continue;
    let k = 0; while (k < L && grid[(r + dr * k) * cols + c + dc * k] === word[k]) k++;
    if (k === L) {
      const a = r * cols + c, b = er * cols + ec, key = a < b ? a + ':' + b : b + ':' + a;
      if (!seen.has(key)) { const cells = []; for (let j = 0; j < L; j++) cells.push((r + dr * j) * cols + c + dc * j); seen.set(key, cells); }
    }
  }
  return [...seen.values()];
}
function countOccurrences(grid, rows, cols, word, dirs = DIRS8) {
  return findOccurrences(grid, rows, cols, word, dirs).length;
}
// Inside makeWordSearch, after placing the answers (grid cells not yet filled are null):
//   const insideOne = cells => placedCells.some(s => cells.every(i => s.has(i)));
//   const isClean = () => list.every(w => findOccurrences(grid, rows, cols, w, dirs).every(insideOne)) &&
//     blocklist.every(b => b.length > Math.max(rows, cols) || findOccurrences(grid, rows, cols, b, DIRS8).every(insideOne));
//   if (!isClean()) continue;          // answers alone form an accidental word: re-place
//   ...fill filler cells, re-roll until isClean()
```

| Difficulty knob | Easy | Hard |
|---|---|---|
| Directions | → ↓ only | all 8, including backwards |
| Grid / word count | 8×8, 6–8 words | 15×15, 20+ words |
| Overlap | low | high (shared letters) |
| Word list shown | yes | hidden, or clues instead of words |
| Filler | uniform | sampled from the answers' letters (camouflage) |

#### 2.4 Crosswords

**Grid fill as a CSP.**
- Variables are slots: maximal runs of 2+ open cells, across or down.
- Domains are dictionary words of the slot's length.
- Constraints: crossing cells must hold the same letter, and no word may repeat.

Beacham et al. used crossword generation as a CP case study. They found that model, algorithm and heuristic are "mutually dependent", and that choosing them independently can be "sub-optimal by orders of magnitude" [S24]. Ginsberg's Dr.Fill treats crosswords as *weighted* CSPs, maximising fill quality using limited discrepancy search plus post-processing; it ranked "among the top fifty or so" human solvers [S23]. The open-source ingrid_core (MIT) uses:
- AC-3 arc consistency,
- dom/wdeg variable ordering,
- Balafoutis's adaptive branching,
- randomised restarts,
- a scored word list with a default minimum score of 50 (Spread the Wordlist).

[S18] We confirmed these features in the v2.0.0 crate source (`backtracking_search.rs`, `arc_consistency.rs`; MIT) [S60]. The crate's README names only Balafoutis and the default `--min-score 50`. The CLI also embeds `spreadthewordlist.dict`, so the bundled data keeps its own CC BY-NC-SA licence even though the code is MIT (added in verification). Spread the Wordlist publishes 302,841 scored answers under CC BY-NC-SA 4.0, with history up to 2026-10-01 [S17]. Its home page adds that you may use it "in a product you're offering free of charge (with attribution)" and may sell crosswords built with it. Share-alike still applies to anything a remixer copies, so our "offline only" stance stays the safe default (nuance added in verification).

Our compact filler (`fillCrossword`) uses MRV (fewest remaining values), forward checking and a positional bitset index. A pattern query like `?A??E` is an AND of per-position bitsets. Results with 5,768 common 3–5-letter words (2of12 ∩ ENABLE minus blocklist) [M]:

| 5×5 shape | Result (20 shuffled word orders, 20k-node cap) | Avg time | Avg nodes |
|---|---|---|---|
| Blocked corners (`#....` / … / `....#`) | 20/20 filled | 27 ms | 2,904 |
| Diagonal blocks (`##...` / `#....` / `.....` / `....#` / `...##`) | 20/20 filled | 3 ms | 159 |
| Fully open 5×5 | 6/20 within 20k nodes | 181 ms | 11,931 |
| Fully open, 5-letter words only, 300k-node cap | 10/10 filled | 720 ms | e.g. 15,531 / 47,793 |

The open-grid fills were valid but poor: "least / elope / **maria** / utter / ready" and "**anent** / boxer / uteri / serve / ester" [M]. Lessons:
- Use blocked shapes for minis.
- Feed the filler a *scored* list and order values by score.
- Reject fills whose minimum word score is too low.
- Precompute fills offline for daily puzzles. In-page fill is fine for remixes, but run it in a Web Worker with a node cap and restarts.

**User-supplied word lists** ("make a crossword from our product names"): a dense American grid is impossible from 10–30 arbitrary words. Use *unconstrained* (freeform, criss-cross) generation instead. It chooses words, grid size, placement order, fit metrics and backtracking [S25]. Greedy approach: place the longest word, then repeatedly attach the word with the most crossing options. Try several permutations and keep the most compact.

**Clue writing with an LLM, plus validation.**
1. **Fill first, clue second.** Never let the model invent the grid. CrossWordBench evaluates whether models respect crossing-letter constraints. Its abstract reports that reasoning LLMs "substantially outperform" non-reasoning models by using those constraints, and that vision-language models struggle with them [S57] (read as abstract in verification).
2. **Generate.** For each answer, ask for 2–3 clues at the target difficulty, matching part of speech and number, phone-length (≤80 characters), with no other grid answer in the text. For educational or themed puzzles, generate from a reference passage. Clue-Instruct built 44,075 text–keyword pairs, each with three generated clues, and instruction-tuned LLMs on them; human and automatic evaluation confirmed the clues' quality [S27].
3. **Mechanical checks** with `clueRuleViolations`: answer not inside the clue, no shared root (conservative 4+ letter stem test), no other grid answer.
4. **Blind solve.** A *separate* model call sees only the clue, the enumeration and the crossing pattern, and must return the answer in its top 3. This mirrors how the Berkeley Crossword Solver produces answer candidates with QA models and then reconciles crossings; it reached 82% perfect NYT puzzles and 99.9% letter accuracy on themeless puzzles [S26]. If the blind solver returns a *different* word that also fits the pattern and the dictionary, the clue is ambiguous: rewrite it.
5. **Facts.** Avoid clues on recent events and living people unless the content is user-supplied. Spot-check facts.

```js
// Clue hygiene for LLM-written clues (run before the blind-solve check).
// Returns a list of problems; empty means the clue passes the mechanical rules.
function clueRuleViolations(clue, answer, otherAnswers = [], { maxLen = 80 } = {}) {
  const problems = [];
  const norm = s => s.toLowerCase().replace(/[^a-z ]/g, ' ');
  const words = norm(clue).split(/\s+/).filter(Boolean);
  const ans = answer.toLowerCase().replace(/[^a-z]/g, '');
  if (!clue.trim()) problems.push('empty clue');
  if (clue.length > maxLen) problems.push(`clue longer than ${maxLen} chars`);
  if (norm(clue).replace(/ /g, '').includes(ans)) problems.push('answer appears inside the clue');
  // same-root check: any clue word sharing a 4+ letter prefix with the answer (e.g. "baker" for BAKERY)
  const stem = ans.slice(0, Math.min(ans.length, Math.max(4, ans.length - 3)));
  if (ans.length >= 4 && words.some(w => w.length >= 4 && (w.startsWith(stem) || ans.startsWith(w.slice(0, Math.max(4, w.length - 3)))))) problems.push('clue shares a root with the answer');
  for (const o of otherAnswers) {
    const oo = o.toLowerCase().replace(/[^a-z]/g, '');
    if (oo.length >= 3 && oo !== ans && words.includes(oo)) problems.push(`clue contains another grid answer: ${oo}`);
  }
  return problems;
}
```

#### 2.5 Anagrams and jumbles

- **Index.** Map the sorted letters (signature) of each word to the list of words sharing it.
- **Uniqueness.** A jumble answer should have no *other* valid anagram, or the game must accept all of them. Share of common words (2of12 ∩ ENABLE) with no other ENABLE anagram [M]: 5 letters 57.8% (1,841/3,186), 6 letters 64.9%, 7 letters 73.9%, 8 letters 83.1%. Short jumbles need the uniqueness filter most.
- **Scramble rules** (`scramble`):
  - the result must not itself be a word;
  - at most `maxFixed` letters keep their position;
  - **scan the scramble against the blocklist by substring**, since shuffled letters can spell slurs.
- **"Words from these letters" mode.** Answers are every accept-list word whose letter multiset fits; this is the same `wordsPlayableOn` prefilter as §2.1.

#### 2.6 Word ladders

Lewis Carroll invented ladders ("Doublets"), dating them to Christmas 1877; they were published in *Vanity Fair* from 29 March 1879 [S37]. The mechanic is old and generic. Graph: words are nodes; an edge joins words that differ by one letter. Do not compare all pairs. Bucket words by wildcard patterns (`c_ld`, `co_d`, …); neighbours are the bucket members. Run BFS, and track the *number* of shortest paths for difficulty.

```js
/* ------------------------------------------------------------------ *
 * 4. Word ladder: implicit graph via wildcard buckets + BFS
 * ------------------------------------------------------------------ */
function buildLadderIndex(words) {
  const buckets = new Map();
  for (const w of words) for (let i = 0; i < w.length; i++) {
    const key = w.slice(0, i) + '_' + w.slice(i + 1);
    let b = buckets.get(key); if (!b) buckets.set(key, b = []); b.push(w);
  }
  return {
    neighbors(w) {
      const out = [];
      for (let i = 0; i < w.length; i++) for (const v of buckets.get(w.slice(0, i) + '_' + w.slice(i + 1)) || []) if (v !== w) out.push(v);
      return out;
    }
  };
}
// BFS from `start`; returns {dist: Map, count: Map (number of shortest paths), parent: Map}
function ladderBFS(index, start) {
  const dist = new Map([[start, 0]]), count = new Map([[start, 1]]), parent = new Map();
  const q = [start];
  for (let h = 0; h < q.length; h++) {
    const u = q[h];
    for (const v of index.neighbors(u)) {
      if (!dist.has(v)) { dist.set(v, dist.get(u) + 1); count.set(v, count.get(u)); parent.set(v, u); q.push(v); }
      else if (dist.get(v) === dist.get(u) + 1) count.set(v, count.get(v) + count.get(u));
    }
  }
  return { dist, count, parent };
}
```

| Word list | Words | Edges | No neighbour | Components | Giant component |
|---|---|---|---|---|---|
| Knuth SGB five-letter | 5,757 | 14,135 | **671** | 853 | **4,493** |
| 2of12 ∩ ENABLE, 5 letters | 3,186 | 3,978 | 684 | 886 | 1,849 |
| 2of12 ∩ ENABLE, 4 letters | 2,020 | 7,710 | 91 | 123 | 1,822 |

[M] Our count of 671 matches Knuth's "aloof" words reported on Wikipedia [S37]. Knuth found 3- and 4-letter ladders "too easy" and 6-letter ones "too hard" [S37]. With *common* words, however, the 4-letter graph is much better connected than the 5-letter one: 91 vs 684 isolated words. So choose start/end pairs inside the giant component.

Difficulty rises with distance and falls with the number of shortest paths. Good daily puzzles have 4–7 steps and few shortest paths. Theme the endpoints (COLD→WARM) as Carroll did.

#### 2.7 Letter hive (generic "make words from 7 letters, one required")

Mechanic:
- 7 distinct letters, one of them required in every word;
- letters may be reused;
- minimum word length 4;
- at least one word uses all 7 letters.

The "required centre letter" idea is older than the NYT game. Spelling Bee was inspired by the "Polygon" puzzle in *The Times* (UK) [S36].

Algorithm (`hivePuzzles`):
1. Compute a 26-bit letter mask for every word of length 4 or more.
2. Any 7-bit mask that is some word's mask is a *pangram set*.
3. For each set and each centre letter, the answers are the words whose mask is a subset of the set and includes the centre bit.
4. Keep puzzles whose answer count falls in a target range.
5. Use the common list for answers and accept extra ENABLE words as "bonus" finds.

[M] Results, excluding S:

| Source | 7-letter sets with a pangram | Set + centre combos | Median answers | Combos with 20–60 answers | Time |
|---|---|---|---|---|---|
| 2of12inf ∩ ENABLE | 4,466 | 31,262 | 53 | 14,876 | 0.49 s |
| ENABLE | 7,986 | 55,902 | 85 | 15,731 | 1.26 s |

That is decades of daily puzzles with no repeats. **Why exclude S?** NYT's editor avoids S because plurals make the game too easy [S36]. NYT has since made rare exceptions: 12 March 2025 for the 2,500th puzzle, then 2 September 2025 and 29 May 2026 [S36] (added in verification). That is a design choice you can copy as a *principle*, but tune your own.

**Don't copy:**
- the honeycomb shape,
- a bee mascot or theme,
- the rank ladder ending in "Genius" / "Queen Bee",
- the exact scoring table: 1 point for 4-letter words, 1 per letter otherwise, +7 for pangrams [S36].

Our example `hiveScore` uses a different rule: (length − 3), +5 for a pangram. Use a ring or wheel layout and our own rank names.

#### 2.8 Category-grouping puzzles (16 items, 4 hidden groups of 4)

**What the research shows** (Merino et al. 2024) [S28]:
- **Basic constraints:** varied categories; "Unique Names" (an item cannot appear in its own category label); "Spelling Matters".
- **Two red-herring strategies:**
  - *intentional overlap*: each new group reuses an alternate meaning of an earlier group's word;
  - *false groups*: a plausible fifth group whose words are each redistributed into the four real groups.
- **Diversity fix:** inject 4 random seed words and have the model write a short story first. Without this, GPT kept proposing the same categories.
- **Pools of 8 candidate words per category.** Choosing the final 4 is done *outside* the LLM, using text-embedding similarity. Pairwise cosine similarity tracked the published difficulty tiers: the easiest groups are most similar and the trickiest least.
- **An LLM "editor"** rewrites inaccurate category labels, a common failure mode.
- **Results** (78 responses from 52 users): generated puzzles were judged equal or better on enjoyment, creativity or difficulty in roughly half of head-to-head comparisons. LLM false-group puzzles beat the published puzzle on enjoyment in 42.86% of responses and tied in 14.29%. Intentional-overlap puzzles were hardest, solved in only 31.25% of sessions. One-step puzzles were less enjoyable and less creative.

**Pipeline for @puzzle** (in page via the `sample` capability, or offline with Claude):
1. **Propose.** Ask for a category label and a pool of 8 items, then alternate meanings of chosen items to seed overlaps. Repeat for 4 groups.
2. **Select 4 of 8** per group. Without embeddings in the page, ask a *separate* call to rate each item's fit (0–1) for each of the 4 labels. This builds a 16×4 matrix.
3. **Validate in code.**
   - `validateGroupingPuzzle`: 16 unique items, 4×4, item not in its own label, length ≤14 for a 4-wide phone grid, blocklist.
   - `groupingAmbiguity`: count red herrings (items fitting another group at ≥0.5). Reject as *unfair* if any item fits another group at least as well as its own.
4. **Blind solve.** A fresh call without labels must recover the partition, perhaps after mistakes. If it finds a *different* valid partition, reject the puzzle.
5. **Edit** labels so each states the true connection. Then grade difficulty by judge margin and by word familiarity (Zipf or prevalence).

```js
// puzzle: {groups: [{label, items:[4 strings]} x4]}. Returns array of problems (empty = OK).
function validateGroupingPuzzle(puzzle, { groupCount = 4, groupSize = 4, isBlocked = () => false } = {}) {
  const problems = [];
  if (!puzzle || !Array.isArray(puzzle.groups) || puzzle.groups.length !== groupCount) return [`need exactly ${groupCount} groups`];
  const seen = new Map();
  for (const g of puzzle.groups) {
    if (!g.label || !Array.isArray(g.items) || g.items.length !== groupSize) { problems.push(`group "${g.label}" must have ${groupSize} items`); continue; }
    for (const raw of g.items) {
      const it = String(raw).trim().toUpperCase();
      if (!it) problems.push('empty item');
      if (seen.has(it)) problems.push(`duplicate item ${it}`);
      seen.set(it, g.label);
      if (it.length > 14) problems.push(`item too long for a 4-wide phone grid: ${it}`);
      if (g.label.toUpperCase().split(/\W+/).includes(it)) problems.push(`item ${it} appears in its own label`);
      if (isBlocked(it)) problems.push(`blocked item ${it}`);
    }
  }
  return problems;
}
// Given a 16x4 membership-plausibility matrix from an independent judge (e.g. a second model
// call that never saw the answer key), measure ambiguity: an item is a "red herring" if it
// plausibly fits another group; the puzzle is UNFAIR if some item fits another group at least
// as well as its own, so the intended partition is not the unique best one.
function groupingAmbiguity(puzzle, score, { herring = 0.5 } = {}) {
  const items = puzzle.groups.flatMap((g, gi) => g.items.map(it => ({ it, gi })));
  let herrings = 0; const unfair = [];
  items.forEach(({ it, gi }, k) => {
    const own = score[k][gi];
    const other = Math.max(...score[k].filter((_, j) => j !== gi));
    if (other >= herring) herrings++;
    if (other >= own) unfair.push(it);
  });
  return { herrings, unfair };
}
```

**Don't copy:** the four colour tiers yellow → green → blue → purple, the game's name, or the "four mistakes" framing [S28]. Use our own difficulty marks and our own mistake budget.

#### 2.9 Cryptograms (letter-substitution quotes)

- **Key.** A random *derangement*: no letter maps to itself. Wikipedia lists "no letter can substitute for itself" among the standard solving clues [S40]. Rejection sampling needs about e ≈ 2.7 shuffles on average, because the derangement fraction tends to 1/e. Keep case, spaces and punctuation.
- **Difficulty knobs:** length (short is harder), count of distinct letters, short pattern words (THE, AND), and the number of starting hints. Many published puzzles start the solver with some letters [S40]. For very short texts, more than one valid decipherment is possible. Require a minimum length, give a starting letter, or check with a pattern-word solver (our heuristic, L).
- **Quote licensing.**
  - **US:** works *published in 1930 or earlier* are public domain as of 1 January 2026 [S41].
  - **Life+70 countries** (UK, most of the EU): works by authors who *died in 1955 or earlier* [S42].
  - The US Copyright Office says "words and short phrases, such as names, titles, and slogans, are uncopyrightable" [S43]. That covers registrability of short phrases, not every line taken out of a longer copyrighted work (L for edge cases).
  - **Safest sources:** public-domain authors, Claude-written original aphorisms (no third-party rights), or remixer-supplied text (their responsibility).
  - Verify attribution; misattributed quotes are common (no source read; L).
- **Names.** "Cryptoquote" and "Cryptoquip" are syndicated King Features puzzles [S40]. Treat them as brands and don't use them.

```js
/* ------------------------------------------------------------------ *
 * 7. Cryptogram key: random derangement (no letter maps to itself)
 * ------------------------------------------------------------------ */
function derangedKey(rng) {
  const a = 'abcdefghijklmnopqrstuvwxyz'.split('');
  for (;;) {                       // rejection sampling: ~1/e of shuffles are derangements
    const p = shuffleInPlace(a.slice(), rng);
    if (p.every((ch, i) => ch !== a[i])) return p.join('');
  }
}
```

#### 2.10 Word chains

Generic forms:
1. **Last-letter → first-letter chains** (shiritori-style). Plain graph search over the accept list.
2. **Compound chains** (SUN → FLOWER → POT → LUCK): each adjacent pair forms a compound or common phrase.
3. **One-letter-change chains:** see ladders (§2.6).

Dictionary-only compound detection is unreliable. 8,003 of the 2of12 words with 6+ letters split into two 2of12 words of 3+ letters, but the top "heads" are prefixes: dis- 261, over- 219, out- 103, under- 101, con- 92. Samples include false splits such as *abduct+ion*, *all+iterative*, *and+ante* [M].

So use the pattern again: **the LLM proposes chains, code checks the words, and an independent judge call confirms each link is a real compound or phrase.** Prefer closed compounds that appear in the accept list as one word (SUNFLOWER, POTLUCK). Otherwise require the judge to agree twice.

*Avoid* Letter Boxed's look, a square with three letters per side (an NYT game) [S47].

---

### 3. Daily rotation and difficulty

**Day number.** Use the viewer's local date:

```js
// Local calendar day number (so the puzzle flips at the viewer's midnight, DST-safe).
function localDayNumber(date = new Date()) {
  return Math.floor(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 86400000);
}
```

Using `Date.UTC(y, m, d)` on the *local* calendar fields makes the result immune to daylight-saving changes. Wordle uses one word "for all players worldwide" [S32]. For @puzzle the choice is:
- **local midnight** (each viewer's day; good for solo play);
- **a fixed zone or UTC** (needed when the `db` or `room` capability shares results, so everyone plays the same puzzle at the same moment).

**No repeats.** Each cycle is a fresh seeded Fisher–Yates permutation of the list. At each cycle boundary, items from the last `gap` days of the previous cycle are swapped out of the first `gap` days of the new one. Tested: over 4 cycles of a 50-item list with `gap = 20`, no item repeats within 20 days and each cycle uses every item exactly once [M]. Set `epochDay` to launch day. Append new words only at the end of a cycle, or the permutation changes.

```js
// 32-bit FNV-1a string hash -> seed
function hashString(str) {
  let h = 0x811c9dc5;
  for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 0x01000193); }
  return h >>> 0;
}
// mulberry32: tiny 32-bit PRNG, returns floats in [0,1)
function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a = (a + 0x6D2B79F5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
function shuffleInPlace(arr, rng) { // Fisher–Yates
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    const t = arr[i]; arr[i] = arr[j]; arr[j] = t;
  }
  return arr;
}
// Cycle-based schedule: each cycle is a fresh seeded permutation of the whole list;
// items used in the last `gap` days of a cycle are pushed out of the first `gap` days of the next.
function dailyPick(list, dayNumber, { seed = 'puzzle', epochDay = 0, gap = 30 } = {}) {
  const n = list.length, idx = dayNumber - epochDay;
  if (idx < 0) throw new Error('date before epoch');
  const g = Math.min(gap, Math.floor(n / 2));
  const perm = c => {
    const p = shuffleInPlace([...Array(n).keys()], mulberry32(hashString(seed + ':' + c)));
    if (c > 0 && g > 0) {
      const prev = perm(c - 1), tail = new Set(prev.slice(n - g));
      for (let i = 0; i < g; i++) if (tail.has(p[i])) {
        // swap with the first later position that is safe
        for (let j = g; j < n; j++) if (!tail.has(p[j])) { const t = p[i]; p[i] = p[j]; p[j] = t; break; }
      }
    }
    return p;
  };
  const cycle = Math.floor(idx / n);
  return list[perm(cycle)[idx % n]];
}
```

**Spoilers.** A purely client-side game exposes its answer list. When Wordle was sold, some players simply downloaded the web page to keep a playable copy [S32]. Light obfuscation (an encoded list, picking by permutation index) stops accidental peeking but provides no security. Say so in the remix notes rather than pretend.

**Difficulty signals by mechanic:**

| Mechanic | Main signals |
|---|---|
| All word games | Zipf frequency; prevalence (share of people who know the word) [S50]; age of acquisition for kids [S52]; word length; rare letters (J, Q, X, Z) |
| Hidden-word guessing | Solver average guesses; candidates left after common openers; trap patterns (50 of 3,170 answers [M]); repeated letters |
| Letter grid | Words findable; longest word; share of findable words that are common |
| Word search | Directions, grid size, overlap, filler camouflage |
| Crossword | Minimum and mean word score; clue level; share of fully checked squares |
| Ladder | BFS distance; number of shortest paths; familiarity of intermediate words |
| Hive | Answer count; pangram count; share of long words |
| Grouping | Judge margins; number of red herrings; item familiarity |
| Cryptogram | Length; distinct letters; hints |

Calibrate with play data where the `db` capability allows it, using aggregate solve rates only.

---

### 4. Names and looks to stay clear of

| Brand (owner) | What is distinctive | Generic mechanic we may use | Conf. |
|---|---|---|---|
| **Wordle** (NYT) | The name, plus NYT's DMCA claims to "the 5x6 grid", green and yellow tiles, and "the keyboard directly beneath the grid" [S33][S34][S58] (keyboard added in verification). Opposition to "Worldle" signals that "-dle" names are risky [S35]. Registration details seen only in snippets [S56] | Hidden-word guessing with letter feedback | H (claims) / L (registration details) |
| **Spelling Bee** (NYT) | Honeycomb of 7 letters, centre letter, "Genius" / "Queen Bee" ranks, scoring table, bee mascot [S36]. A NYT trademark application for "SPELLING BEE" appears only in snippets [S56] | 7-letter hive with a required letter | M |
| **Connections** (NYT) | The name; a 16-tile 4×4 board with yellow/green/blue/purple tiers [S28]. NYT filings seen only in snippets [S56] | 16 items in 4 hidden groups | M |
| **Letter Boxed** (NYT) | A square with 3 letters per side; each word starts with the previous word's last letter [S47] | Letter chains | H |
| **Scrabble** (Hasbro in the US and Canada; Mattel elsewhere [S55]) | Name, 15×15 premium-square board, tile values. Hasbro sued Scrabulous in 2008 and it was pulled from Facebook, then relaunched as "Lexulous". Hasbro withdrew the suit in December 2008 [S44] (withdrawal added in verification) | Tile-placement word building | H |
| **Boggle** (Parker Brothers, now Hasbro) | Name, lettered dice in a 4×4 tray with a timer [S45] | Adjacent-tile letter grid | H (owner) / M (scope) |
| **Bananagrams** (the Nathansons) | Name, banana pouch, race to use all tiles [S46] | Personal crossword race | M |
| **Words With Friends** (created by Newtoy) | Name; "not associated with the Scrabble brand" [S49] | — | M |
| **Quordle** (Merriam-Webster since January 2023) | Four simultaneous guessing boards [S48] | Multi-board guessing (mechanic) | M |
| **Cryptoquote / Cryptoquip** (King Features) | Puzzle names [S40] | Substitution cryptogram | M |
| Strands (NYT) | Not verified in this research | — | L |

The rules of thumb follow from the US Copyright Office's position: copyright excludes "any idea, procedure, process, system, method of operation" [S43], and NYT itself says it has "no issue with individuals creating similar word games that do not infringe The Times's 'Wordle' trademarks or copyrighted gameplay" [S33]. Mechanics are fair game. Names, trade dress (colours, layouts, mascots, rank titles) and copied word lists or puzzle content are not. The fuller legal analysis lives in `research/legal/`.

---

## Implications for @puzzle

**Do**
- **Ship a shared `words` core** (from `word-puzzles.code.js`): `frontDecode` + `gunzipBase64` loader, seeded RNG, `dailyPick`, `scoreGuess`/`patternCode`, `buildTrie`/`findWordsInGrid`, `findOccurrences`/`countOccurrences` scanner, ladder index, `hivePuzzles`, `fillCrossword`, `validateGroupingPuzzle`, `clueRuleViolations`. One tested implementation, reused by every template.
- **Data budget per template:** answers ≤10 KB; accept list ≤300 KB inline (gzip+base64). Decode in a microtask after first paint, then show the board. Build a per-grid trie, never a full-dictionary object trie.
- **Keep content in one clearly marked JSON block** at the top of the page (`PUZZLE_DATA`: answers, theme, credits). The remixer's Claude edits only that block.
- **Run validators at load,** so a broken remix shows a friendly message instead of an unsolvable puzzle:
  - word lengths;
  - answers present in the accept set (auto-merge them);
  - blocklist;
  - grouping structure;
  - word-search placements.
- **Two-tier blocklist:**
  - Tier A for answers and generated letters (trie scan in all directions, re-roll);
  - Tier B for answers only;
  - whole-word matching for lists.
- **Credits panel** ("About this puzzle") for CC BY attributions: LDNOOBW (CC BY 4.0), Google Books Ngram (CC BY 3.0), and the SCOWL notice if used. If you ship 12dicts 2of12inf, also include the AGID and WordNet 1.6 notices (added in verification) [S61].
- **For LLM-generated content** (`sample`), always loop *propose → mechanical checks → blind solve by an independent call → accept or retry (max N)*. Cache accepted puzzles in `artifact` state so they are not regenerated.
- **Accessible feedback:** symbol plus colour, a 44 px on-screen keyboard, flip animations disabled under `prefers-reduced-motion`, and announce feedback text to screen readers.
- **Offline, precompute** daily answers, hive sets, ladder pairs and mini fills with the measure scripts. Use in-page generation only for remix and "endless" modes.

**Don't**
- Don't use another product's name, "-dle"/"-rdle" names, a 5×6 green/yellow board with the keyboard directly beneath it, a honeycomb, a yellow→purple tier board, a premium-square board, a dice tray or a 3-per-side square.
- Don't ship share-alike or non-commercial data (wordfreq data, Spread the Wordlist, Wiktionary text, OpenSubtitles lists) inside remixable artifacts. Use them offline only, or not at all (see Open questions).
- Don't filter guessing candidates with ad-hoc colour rules. Re-score instead.
- Don't trust one LLM call for grouping, clue or chain correctness.
- Don't pick answers from the accept list. Familiarity beats size.

**Patterns**
- *Answer list = base forms ∩ accept list − blocklist − LLM-flagged unfamiliar or regional words, then sort by Zipf for difficulty tiers.*
- *Generated letters → scan → re-roll* (word search, grids, scrambles).
- *Solver as product feature:* hints, "possible words left", per-day difficulty badges.

---

## Open questions

1. **Share-alike reach.** Is a curated answer list *selected* using wordfreq (CC BY-SA 4.0) frequencies a derivative of the wordfreq data, so that the artifact would have to be CC BY-SA? Until a legal review says otherwise, select with Google Books Ngram (CC BY 3.0) or 12dicts tiers instead.
2. **Transport compression.** Does claude.ai serve artifact HTML with gzip or brotli? If it does, a plain front-coded block (548 KB raw) may transfer as small as base64-gzip and skip the decode step. Needs a probe artifact; the 16 MiB cap counts raw bytes.
3. **Phone timing.** Our timings come from Node on a cloud CPU. We still need to measure decode, Set build and trie+DFS on a mid-range Android phone and an older iPhone inside the Claude app.
4. **Licenses not yet verified:** word-prevalence (Brysbaert 2019) and age-of-acquisition (Kuperman 2012) data, and Leipzig's CC BY 4.0 on its own site. (The Wordnik list's size was resolved in verification: 198,422 entries.)
5. **Trademark status.** Current status of NYT's SPELLING BEE / CONNECTIONS / WORDLE filings (only snippets seen; Justia and USPTO pages were unreachable from this session), and the brand status of Strands.
6. **`sample` limits.** Can the `sample` capability run the 5–10 calls a validated grouping or clue pipeline needs within acceptable latency and quota for a public gallery audience? Or should templates ship precomputed content and use `sample` only for remixes?
7. **Grid fill quality.** A permissive *scored* fill list would close the quality gap seen in open-grid fills (MARIA, ANENT). One route: score our own list from Google Ngram frequency plus a Claude familiarity pass.

---

## Sources

- [S1] Peter Norvig, "Natural Language Corpus Data: Beautiful Data" (files page) — https://norvig.com/ngrams/ — ENABLE 172,819 words; TWL06 178,690; SOWPODS 267,750; Words with Friends variant; count_1w provenance (Google Web Trillion Word Corpus via LDC); sgb-words — read: full
- [S2] Kevin Atkinson, ESDB (SCOWLv2) `Copyright` file — https://github.com/en-wl/wordlist/blob/v2/Copyright — MIT-like grant; 12dicts and ENABLE2K public domain; AU and >80 (UKACD) notices — read: full
- [S3] ESDB (SCOWLv2) README — https://github.com/en-wl/wordlist/blob/v2/README.md — size levels 35–85, size 60 recommendation, offensive/vulgar usage notes — read: full (relevant sections)
- [S4] Alan Beale, 12dicts README, release 6.0.2 — https://wordlist.aspell.net/12dicts-readme/ — list contents and sizes, word-game recommendations, public-domain dedication and AGID caveat — read: full (relevant sections)
- [S5] Robyn Speer, wordfreq README — https://github.com/rspeer/wordfreq — Apache-2.0 code / CC BY-SA 4.0 data, Zipf definition, small/large cutoffs, SUBTLEX permission, CSV FAQ, Google Ngram terms — read: full
- [S6] Robyn Speer, wordfreq SUNSET.md — https://github.com/rspeer/wordfreq/blob/master/SUNSET.md — data snapshot through 2021, no further updates, reasons — read: full
- [S7] Google Books Ngram Viewer, "Exports" datasets page (v3) — https://storage.googleapis.com/books/ngrams/books/datasetsv3.html — CC BY 3.0; version 20200217 — read: full (relevant sections)
- [S8] Wiktionary:Copyrights — https://en.wiktionary.org/wiki/Wiktionary:Copyrights — CC BY-SA 4.0 + GFDL — read: full
- [S9] kaikki.org, Wiktextract raw data — https://kaikki.org/dictionary/rawdata.html — dump dated 2026-10-01, sizes — read: full
- [S10] Wiktionary:Frequency lists — https://en.wiktionary.org/wiki/Wiktionary:Frequency_lists — Leipzig CC BY 4.0, OpenSubtitles lists CC BY-SA 4.0 — read: full
- [S11] Hermit Dave, FrequencyWords README + LICENSE — https://github.com/hermitdave/FrequencyWords — MIT code, CC BY-SA 4.0 content — read: full
- [S12] Shutterstock, LDNOOBW README + LICENSE + `en` file — https://github.com/LDNOOBW/List-of-Dirty-Naughty-Obscene-and-Otherwise-Bad-Words — CC BY 4.0; purpose; English list — read: full
- [S13] David Sojevic, profanity-list README + LICENSE — https://github.com/dsojevic/profanity-list — MIT; 434 entries / 809 matches; severity; tags; partial-match exceptions — read: full
- [S14] obscenity README + npm registry metadata — https://github.com/jo3-l/obscenity — MIT (v0.4.6); transformer-based matching — read: full
- [S15] Wordnik wordlist README + LICENSE — https://github.com/wordnik/wordlist — MIT; game-oriented list — read: full
- [S16] dwyl/english-words README + LICENSE — https://github.com/dwyl/english-words — 466k words; Infochimps provenance; "Copyright still belongs to them" — read: full
- [S17] Spread the Wordlist home + FAQ — https://www.spreadthewordlist.com/ — CC BY-NC-SA 4.0; 302,841 answers; usage permissions — read: full
- [S18] Ryan Fitzgerald, ingrid_core README, docs and crates.io metadata — https://github.com/rf-/ingrid_core — AC-3, dom/wdeg, adaptive branching, restarts, min score 50, MIT, v2.0.0 (2026-10-10) — read: full
- [S19] Steve Hanov, "Succinct Data Structures: Cramming 80,000 words into a Javascript file" — https://stevehanov.ca/blog/?id=120 — succinct trie, 611K→216K/132K gz, DAWG caveat — read: full
- [S20] John Resig, "JavaScript Trie Performance Analysis" (2011) — https://johnresig.com/blog/javascript-trie-performance-analysis/ — sizes, load time, memory — read: full
- [S21] John Resig, "Revised JavaScript Dictionary Search" — https://johnresig.com/blog/revised-javascript-dictionary-search/ — length-bucketed binary search; succinct-trie comparison — read: full
- [S22] MDN, DecompressionStream, + mdn/browser-compat-data `api/DecompressionStream.json` — https://developer.mozilla.org/en-US/docs/Web/API/DecompressionStream — Baseline since May 2023; per-format support (gzip/deflate/deflate-raw/brotli/zstd; brotli: Chrome no, Firefox 147, Safari 18.4) — read: full (BCD JSON re-read in verification from https://raw.githubusercontent.com/mdn/browser-compat-data/main/api/DecompressionStream.json)
- [S23] Matthew L. Ginsberg, "Dr.Fill: Crosswords and an Implemented Solver for Singly Weighted CSPs", JAIR 42 (2011), arXiv:1401.4597 — https://arxiv.org/abs/1401.4597 — weighted CSP, LDS variant, ranking — read: abstract only
- [S24] Beacham, Chen, Sillito, van Beek, "Constraint Programming Lessons Learned from Crossword Puzzles" (Canadian AI 2001) — https://cs.uwaterloo.ca/~vanbeek/Publications/cai01a_abs.html — interdependence of model, algorithm and heuristic — read: abstract only
- [S25] Agarwal & Joshi, "Automation Strategies for Unconstrained Crossword Puzzle Generation", arXiv:2007.04663 — https://arxiv.org/abs/2007.04663 — freeform generation strategies — read: abstract only
- [S26] Wallace et al., "Automated Crossword Solving" (Berkeley Crossword Solver, ACL 2022), arXiv:2205.09665 — https://arxiv.org/abs/2205.09665 — QA candidates + belief propagation; 82% puzzles, 99.9% letters — read: abstract only
- [S27] Zugarini et al., "Clue-Instruct: Text-Based Clue Generation for Educational Crossword Puzzles", arXiv:2404.06186 — https://arxiv.org/abs/2404.06186 — 44,075 examples; LLM clue generation from text — read: abstract only
- [S28] Merino, Earle, Sudhakaran, Sudhakaran, Togelius, "Making New Connections: LLMs as Puzzle Generators for The New York Times' Connections Word Game", arXiv:2407.11240 — https://arxiv.org/html/2407.11240 — constraints, red herrings, pipeline, user study — read: full (HTML)
- [S29] Ronald I. Greenberg, "Effective Wordle Heuristics", arXiv:2408.11730v2 (updated 2026-02-12) — https://arxiv.org/html/2408.11730v2 — duplicate-letter rule, hard/superhard modes, list history, optimal and heuristic results — read: full
- [S30] MIT Sloan, "How an algorithm solves Wordle" (Bertsimas & Paskov) — https://mitsloan.mit.edu/ideas-made-to-matter/how-algorithm-solves-wordle — SALET 3.421, guess distribution — read: full
- [S31] Lokshtanov & Subercaseaux, "Wordle is NP-hard", arXiv:2203.16713 — https://arxiv.org/abs/2203.16713 — complexity — read: abstract only
- [S32] Wikipedia, "Wordle" — https://en.wikipedia.org/wiki/Wordle — 2,309-word list, hard mode, word removals, editor practice, prototype list cut, client-side operation, colour-blind mode — read: full
- [S33] NPR, "'The New York Times' goes after Wordle spinoffs…" (2024-03-13) — https://www.npr.org/2024/03/13/1238142507/cease-desist-new-york-times-wordle-spin-offs — DMCA notices; NYT statement; grid/tile claims — read: full (re-read in verification via the text-only mirror https://text.npr.org/1238142507)
- [S34] 404 Media, "NYTimes Files Copyright Takedowns Against Hundreds of Wordle Clones" (2024) — https://404media.co/nytimes-files-copyright-takedowns-against-hundreds-of-wordle-clones — "5x6 grid", "green tiles" quotes; Reactle forks — read: partial (paywall)
- [S35] Hodgson Russ, "Wordle vs. Worldle: Trademark Infringement Isn't Just a Word Game" — https://www.hodgsonruss.com/newsroom/publications/trademark-protection-for-weird-words-like-wordle-and-worldle — NYT use-based application; opposition to Worldle — read: full
- [S36] Wikipedia, "The New York Times Spelling Bee" — https://en.wikipedia.org/wiki/The_New_York_Times_Spelling_Bee — rules, scoring, ranks, S exclusion, Polygon origin — read: full
- [S37] Wikipedia, "Word ladder" — https://en.wikipedia.org/wiki/Word_ladder — Carroll's Doublets 1877/1879; Knuth's 5,757 words, 671 "aloof" — read: full
- [S38] Donald Knuth, Stanford GraphBase page + `sgb-words.txt` — https://www-cs-faculty.stanford.edu/~knuth/sgb.html — 5,757 five-letter words (file downloaded and counted) — read: full
- [S39] Wikipedia, "Word search" — https://en.wikipedia.org/wiki/Word_search — solver strategies (standout letters), computer-generated patterns, history — read: full
- [S40] Wikipedia, "Cryptogram" — https://en.wikipedia.org/wiki/Cryptogram — no self-substitution convention, Cryptoquote/Cryptoquip (King Features), starter letters — read: full
- [S41] Duke Center for the Study of the Public Domain, "Public Domain Day 2026" — https://web.law.duke.edu/cspd/publicdomainday/2026/ — 1930 works enter the US public domain — read: partial (intro)
- [S42] The Public Domain Review, "What Will Enter the Public Domain in 2026?" — https://publicdomainreview.org/features/entering-the-public-domain/2026/ — life+70 (died 1955), life+50, US 1930 — read: partial (intro)
- [S43] U.S. Copyright Office, Circular 33 "Works Not Protected by Copyright" — https://www.copyright.gov/circs/circ33.pdf — ideas/methods/systems; words and short phrases — read: full (relevant sections)
- [S44] Wikipedia, "Scrabulous" — https://en.wikipedia.org/wiki/Scrabulous — Hasbro/Mattel rights split; 2008 lawsuit and removal — read: full
- [S45] Wikipedia, "Boggle" — https://en.wikipedia.org/wiki/Boggle — Parker Brothers (now Hasbro), dice grid, timer — read: partial
- [S46] Wikipedia, "Bananagrams" — https://en.wikipedia.org/wiki/Bananagrams — inventors, 2006 launch — read: partial (intro)
- [S47] Wikipedia, "Letter Boxed" — https://en.wikipedia.org/wiki/Letter_Boxed — NYT game; square with 3 letters per side; chaining rule — read: partial (intro + rules)
- [S48] Wikipedia, "Quordle" — https://en.wikipedia.org/wiki/Quordle — acquired by Merriam-Webster January 2023 — read: partial (intro)
- [S49] Wikipedia, "Words with Friends" — https://en.wikipedia.org/wiki/Words_with_Friends — Newtoy; not associated with Scrabble — read: partial (intro)
- [S50] Brysbaert, Mandera, McCormick, Keuleers (2019), "Word prevalence norms for 62,000 English lemmas", Behavior Research Methods, doi:10.3758/s13428-018-1077-9 — via Europe PMC — 61,858 words, >220,000 participants — read: abstract only
- [S51] van Heuven, Mandera, Keuleers, Brysbaert (2014), "SUBTLEX-UK…", QJEP, doi:10.1080/17470218.2013.850521 — via Europe PMC — introduces the Zipf scale — read: abstract only
- [S52] Kuperman, Stadthagen-Gonzalez, Brysbaert (2012), "Age-of-acquisition ratings for 30,000 English words", doi:10.3758/s13428-012-0210-4 — via Europe PMC — 30,121 words — read: abstract only
- [S53] Brysbaert & New (2009), "Moving beyond Kučera and Francis…", doi:10.3758/BRM.41.4.977 — via Europe PMC — SUBTLEX-US, "freely available for research purposes" — read: abstract only
- [S54] Wikipedia, "Scunthorpe problem" — https://en.wikipedia.org/wiki/Scunthorpe_problem — substring false positives — read: partial (intro)
- [S55] Wikipedia, "Scrabble" — https://en.wikipedia.org/wiki/Scrabble — NWL published by NASPA Games; NWL2023 — read: partial (word-list section)
- [S56] Web search results on NYT trademark filings (WORDLE serials 97208238 / 97248806 / 97510050; CONNECTIONS 98441402 / 98788251; SPELLING BEE 88874996 / 99125044) — aggregator snippets (trademarkelite, markinton, justia) — used only to flag that filings exist — read: snippet
- [S57] Leng et al., "CrossWordBench: Evaluating the Reasoning Capabilities of LLMs and LVLMs with Controllable Puzzle Generation", arXiv:2504.00043 — https://arxiv.org/abs/2504.00043 — crossing-constraint evaluation; reasoning vs non-reasoning models — read: abstract (via arXiv API, in verification)
- [S58] PC Gamer, "Nearly 2,000 Wordle clones targeted as NYT issues DMCA takedown" (2024-03-11) — https://www.pcgamer.com/games/puzzle/nearly-2000-wordle-clones-targeted-as-nyt-issues-dmca-takedown — quotes the notice: "the 5x6 grid, green tiles…, yellow tiles…, and the keyboard directly beneath the grid" — read: full (added in verification)
- [S59] web-platform-dx/web-features, `features/compression-streams.yml.dist` — https://github.com/web-platform-dx/web-features — baseline_low_date 2023-05-09, baseline_high_date 2025-11-09 — read: full (added in verification)
- [S60] ingrid_core 2.0.0 crate source (`src/backtracking_search.rs`, `src/arc_consistency.rs`, `Cargo.toml`, `resources/`) — https://static.crates.io/crates/ingrid_core/ingrid_core-2.0.0.crate — AC-3, dom/wdeg variant, adaptive branching, randomized restarts; MIT; bundled spreadthewordlist.dict — read: relevant files (added in verification)
- [S61] 12dicts 6.0.2 archive: `ReadMe.html` (copyright paragraph) and `agid.txt` (COPYRIGHT AND SOURCE) — https://downloads.sourceforge.net/wordlist/12dicts-6.0.2.zip — public-domain release; AGID MIT-like and WordNet 1.6 notices — read: relevant sections (added in verification)
- [S62] Wordnik wordlist file `wordlist-20210729.txt` — https://github.com/wordnik/wordlist — 198,422 entries, 11,846 five-letter (our count) — read: full file (added in verification)
- [M] Our measurements: `research/algorithms/word-puzzles.measure.js` + `word-puzzles.code.js` (Node 22.23, 2026-12-10), run on ENABLE (norvig.com copy), 12dicts 6.0.2, LDNOOBW `en`, Knuth `sgb-words.txt` — read: n/a (reproducible)

---

## Verification log

_Adversarial check on 2026-12-10. Measured claims were re-run with `word-puzzles.measure.js` on freshly downloaded inputs: norvig.com `enable1.txt`, Knuth `sgb-words.txt`, LDNOOBW `en`, 12dicts 6.0.2 zip. Node 22.23._

| # | Claim | Verdict | Evidence / sources |
|---|---|---|---|
| 1 | ENABLE (Norvig copy) = 172,820 unique words; Norvig's page says 172,819; dolph/dictionary = 172,823 | **Confirmed** | Recounted: 172,820. The file's last line has no trailing newline, which likely explains the page's 172,819. dolph adds *knickknack, razzmatazz, razzmatazzes*. The length histogram matches. [S1], downloaded files |
| 2 | Front-coded ENABLE 547.6 KB raw / 222.5 KB gzip / 296.7 KB gzip+base64; 5-letter subset 15.2 KB | **Confirmed** | `measure.js pack` reproduced every figure in the §1.5 table. Decode timings were similar (gunzip 33 ms, front-decode 18 ms, Set 29 ms) |
| 3 | `DecompressionStream` gzip in Chrome 80 / Firefox 113 / Safari 16.4, Baseline since May 2023, no brotli in Chrome | **Confirmed**, detail added | BCD JSON: brotli `version_added: false` in Chrome, Firefox 147, Safari 18.4; zstd behind a flag in Firefox only. web-features: baseline low 2023-05-09, high 2025-11-09 [S22][S59] |
| 4 | wordfreq data CC BY-SA 4.0, code Apache 2.0, frozen at 2021; Google Books Ngram v3 CC BY 3.0 | **Confirmed** | wordfreq README License section and CSV FAQ; SUNSET.md ("snapshot … up through 2021", "will not be updated"); Ngram exports page "Creative Commons Attribution 3.0 Unported License", version 20200217 [S5][S6][S7] |
| 5 | LDNOOBW CC BY 4.0; dsojevic MIT; Spread the Wordlist CC BY-NC-SA 4.0 with 302,841 answers | **Confirmed**, nuance added | LDNOOBW LICENSE and README (© 2012–2020 Shutterstock); dsojevic LICENSE (MIT) and `en.json` (434 entries, 809 match alternatives); STWL home page (302,841 answers, history to 1 Oct 2026, CC BY-NC-SA 4.0, explicit permission for free products with attribution) [S12][S13][S17]. npm `naughty-words` 1.2.0 is CC-BY-4.0; `obscenity` 0.4.6 is MIT [S14] |
| 6 | Greenberg: optimum 3.4212 (SALET, 2,315/12,972); answer-only greedy entropy RAISE 3.4955; negnumbins TRACE 3.4600 | **Confirmed** | arXiv:2408.11730v2 HTML, Tables 1–2, and reference [2] (A. Selby 2022). Selby's own page was blocked (Mod_Security), so the optimum rests on Greenberg's citation. MIT Sloan independently gives SALET 3.421 with 10,657 guesses [S29][S30] |
| 7 | Knuth SGB: 5,757 words, 14,135 edges, 671 isolated, giant component 4,493 | **Confirmed** | `measure.js ladder` reproduced all four. Wikipedia "Word ladder" gives 5,757 words, 671 "aloof", and "three and four were too easy and six was too hard" [S37][S38] |
| 8 | Random-grid LDNOOBW hit rates 38.5% / 69.7% (3+ letters), 10.9% / 25.9% (4+) | **Confirmed** (scope clarified) | `measure.js wordsearch` reproduced exactly. Scope added to TL;DR 7: straight lines, English-frequency filler, 2,000 grids per cell, one seed |
| 9 | NYT 2024 DMCA notices claimed copyright in the 5x6 grid and green/yellow tiles (NPR 2024-03-13, citing 404 Media) | **Corrected** (incomplete) | NPR text-only article confirms the date, the 404 Media sourcing, the NYT statement, and the "green and yellow tiles … 5x6 grid" claim. PC Gamer quotes the notice in full, which also lists "the keyboard directly beneath the grid". Added to TL;DR 12, §2.2, §4 and Don't [S33][S58]. We could not read GitHub's own `github/dmca` repo from this session |
| 10 | Merino et al.: LLM false-group puzzles beat NYT on enjoyment in 42.86% and tied in 14.29%; intentional overlap solve rate 31.25% | **Confirmed** | arXiv:2407.11240 HTML: "One-step vs Iterative Puzzles" paragraph and Table 2. 78 responses from 52 users; pools of eight words; cosine similarity runs from yellow 0.40 to purple 0.27 [S28] |
| 11 | Entropy solver (RAISE, 8,636 ENABLE guesses) averages 3.5735, max 6, on 3,170 answers | **Confirmed** | `measure.js entropy` reproduced the average, the maximum and the distribution {1:1, 2:58, 3:1402, 4:1546, 5:157, 6:6}. The answer-only variant gave 3.5852 |
| 12 | Letter hive from 2of12inf ∩ ENABLE (no S): 4,466 sets, 31,262 puzzles, median 53, 14,876 with 20–60 answers | **Confirmed** | `measure.js hive` reproduced all four. The ENABLE row (7,986 / 55,902 / 85 / 15,731) also matches |
| 13 | Norvig's SGB copy lacks one word compared with Knuth's | **Confirmed** | 5,756 vs 5,757 words (Norvig's page says 5757) |
| 14 | 12dicts public domain except 2of12inf and 2+2+3 (AGID); SCOWL says 12dicts and ENABLE2K are public domain | **Confirmed**, detail added | 12dicts `ReadMe.html` copyright paragraph; `agid.txt` terms (Atkinson MIT-like and WordNet 1.6); SCOWL `Copyright` lines 20–22 [S2][S4][S61] |
| 15 | ingrid_core: AC-3, dom/wdeg, adaptive branching, restarts, MIT, min score 50 | **Confirmed** | Crate 2.0.0 source comments; crates.io metadata (2.0.0, 2026-10-10, MIT); README `--min-score` default 50. It bundles STWL data (noted) [S18][S60] |
| 16 | Wordle history: ~13,000 → ~2,000 words; slave/lynch/fibre removed; fetus (May 2022); parer/rupee/condo complaints; orange/blue high-contrast mode | **Confirmed** | Wikipedia "Wordle" wikitext [S32] |
| 17 | Spelling Bee: Polygon origin, S excluded, 1 point for 4-letter words, +7 pangram, Genius / Queen Bee | **Confirmed**, nuance added | Wikipedia wikitext; S exceptions in 2025–2026 added to §2.7 [S36] |
| 18 | Bertsimas & Paskov distribution (2 guesses 4%, 3 guesses 57%, 5th guess 3%, never 6th) | **Confirmed** | MIT Sloan article [S30] |
| 19 | Hanov "611K … 216K, or 132K gzipped"; no succinct DAWG encoding | **Confirmed** | Blog text [S19] |
| 20 | Berkeley Crossword Solver 82% / 99.9%; Clue-Instruct 44,075; Dr.Fill "top fifty"; Wordle NP-hard at k=5 | **Confirmed** | arXiv API abstracts [S23][S26][S27][S31] |
| 21 | Copyright Office Circular 33 quotes ("words and short phrases…", "idea, procedure, process, system, method of operation") | **Confirmed** | circ33.pdf text [S43] |
| 22 | Scrabble rights split; Scrabulous 2008 suit; Quordle → Merriam-Webster Jan 2023; Words With Friends "not associated"; Letter Boxed rules | **Confirmed**, detail added | Wikipedia wikitext (Scrabble, Lexulous, Quordle, Words with Friends, Letter Boxed). Hasbro withdrew the Scrabulous suit in Dec 2008 [S44][S47][S48][S49][S55] |
| 23 | US 1930 works and life+70 (died 1955) enter the public domain in 2026; NYT opposed the "Worldle" application | **Confirmed** | Duke CSPD 2026; Public Domain Review 2026; Hodgson Russ alert (6.27.2024) [S35][S41][S42] |
| 24 | Wordnik list size (was "not counted") | **Filled in** | 198,422 entries, 11,846 five-letter [S62] |
| 25 | Measured grid finder, ladder, anagram, trap, compound, DAWG, crossword-fill numbers | **Confirmed** | All re-run. Counts match exactly. Timings vary by machine (e.g. corners fill 33 ms vs 27 ms; open 5×5 269 ms vs 181 ms), which is consistent with the "relative, not absolute" caveat |

**Code check.** `node word-puzzles.code.js` passed before and after the fix. Edge-case tests found one real bug. `makeWordSearch` threw "could not build a clean grid" on every attempt when one answer contained another (SUN/SUNFLOWER, ANT/PANTS, CAT/CATALOG), when two answers were reverses (STAR/RATS) with 8 directions, or when an answer contained a blocked substring (CLASS with blocklist `ass`). It is fixed in `word-puzzles.code.js`: occurrences must lie inside a single placed answer, and the answers-only grid is checked before filler. We added a regression self-test and ran a 300-grid stress test with random 2of12 lists, forced nesting and the full LDNOOBW blocklist: 300/300 built, with no stray target or blocked words. §2.3 is updated to match. Other probes passed: front coding with shared prefixes longer than 35 characters, hard-mode duplicate requirements, and `dailyPick` with a gap larger than half the list.

**Brief coverage.** Every part of the brief is covered: lists and licences, offensive filtering, answer vs accept lists, compact embedding with KB figures, all named mechanics, daily rotation and difficulty, brand hygiene, and node-tested JS for the trie grid finder and duplicate-letter feedback. No major part is missing. Residual minor gaps (Strands brand status, NYT trademark registration details seen only in snippets, phone-side timings, licences for the prevalence and age-of-acquisition norms) are already listed under Open questions.
