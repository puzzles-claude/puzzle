# Digest B: Physics/Mechanical/3D/Programming, Social/Multiplayer, Narrative/Meta-Progression and Kids/Education atlases

_Digest of `research/atlas/physics-mechanical-3d-programming.md` (**PM**, 65 mechanics), `social-multiplayer.md` (**SM**, 58), `narrative-meta-progression.md` (**NM**, 65) and `kids-education.md` (**KE**, 64), plus the `.verify.js` scripts of PM, SM and NM (KE has none). Verification-log corrections (2026-12-10) are folded in. Confidence labels are the sources'; my inferences are marked [inference]._

---

## 1. TL;DR

1. **Three atlases put the same container first: an answer-gated hunt or escape.** SM #1 is the mini-hunt kit, NM #1 is the mini-hunt with a pure meta (#2 is the path-based escape), and KE #1 is Code-Lock Escape. One campaign shell plus one answer-lock module can carry every other generator [inference].
2. **The gallery has zero capabilities.** Explore "Everyone" viewers "can't ask Claude, use connected apps, download files, use live features, save changes, or comment", and signed-out visitors see no saved data (H) [SM TL;DR; NM §4.1; KE §1]. Every template needs a full offline floor.
3. **Social play has three tiers:** T0 (one device), T1 (many devices sharing a seed code, no network) and T2 (live `room` + `db`). Only T0 and T1 reach gallery viewers [SM §1.2].
4. **Physics levels are chaotic.** A naive cup level failed in 26.5% of runs at ±1e-12 px. A funnel basin succeeded 100% out to ±10 px (H, measured) [PM Experiment]. Anything verified or scored should run as discrete simulation (DSIM). Continuous physics ships only after a perturbation sweep.
5. **Library picks:** matter.js 0.20.0, planck.js 1.5.1 (joints), CSS 3D or Zdog 1.1.3, three.js 0.160.x only for free-form 3D, Blockly 13.5.0 and JS-Interpreter [PM TL;DR].
6. **Nothing in the page is secret.** Lock content with PBKDF2→AES-GCM keyed on the normalized answer: about 13.6 ms per check at 100k iterations. That is deterrence, not security: a 172,823-word list falls in about 40–45 single-core minutes [NM §4.3].
7. **Motivation research favours informational rewards and forgiving streaks.** Expected tangible rewards lowered intrinsic motivation (d = −0.40/−0.36/−0.28), while positive feedback raised it (+0.33) [NM §3].
8. **Kids' templates are collect-nothing and adult-positioned.** They ship their own audio, use targets of at least 96 CSS px for ages 3–5, keep timers off and aim for about 80% success [KE TL;DR].
9. **Mechanics are free. Names, rule text, art and trade dress are not.** Never copy material under NC, SA or GPL licences.
10. **The biggest gaps are measurements:** phone costs, cross-engine float determinism, live `room`/`db` behaviour and `localStorage` scope. No trademark registry search was run.

---

## 2. Hard rules (MUST / NEVER)

**Platform floor**
- **R1 MUST render the game synchronously,** then call `claude.use()` in the background. Light a feature up only when its call resolves non-null, which "can take 60+ s" [SM P1; KE §9].
- **R2 NEVER gate core progress on a capability** [NM §2.4, Implications 7].
- **R3 MUST store state as `localStorage` in try/catch with versioned keys,** plus `window.claude?.hot?.snapshot(() => state)` [NM §4.1; KE §9].
- **R4 MUST use only plain `#name` routes.** Never `#/path`, `?q=` or `#key=value`, and never the reserved names `settings`, `sidebar`, `customize`, `upgrade`, `downloads` or `comment-*` [SM P3; NM C6; KE §6.2].
- **R5 NEVER depend on blocked APIs:** motion/tilt, camera, microphone or SpeechRecognition, Web Share, WebRTC, `window.print`. Audio, fullscreen and clipboard writes work only from a click [PM Platform realities 2; SM Implications 9; KE §6.4].
- **R6 MUST pin exact UMD builds at least two weeks old,** and re-check the dates before each publish [PM Implications 2].
- **R7 NEVER promise "online multiplayer" in gallery copy.** Say "pass the phone", "same room" or "challenge a friend" [SM Implications 2].
- **R8 NEVER republish during a live event** (it "empties the room"). Add content with `db_write` instead [SM Implications 8].
- **R9 MUST publish `db` pages with a `thumb.png`.** They get no automatic screenshot [SM Implications 3].

**Verification**
- **R10 No level ships without a verifier.**
  - DSIM levels: solver-proven par.
  - Continuous-physics (CSIM) levels: at least 99% success (198/200) across the perturbation sweep (PERTURB). Reject a level if its unsolved state wins in more than 1% of runs.
  - [PM Implications 3, Validation recipe 3]
- **R11 NEVER certify physics by state hash, and NEVER use knife-edge goals.** Use basins or zones with a dwell time [PM recipe 2, 4].
- **R12 MUST store with every physics level:** engine version, fixed `delta`, iterations, gravity, insertion order and `Common._seed`. The timestep is part of the level: halving it changed outcomes in 2 of 3 scenes [PM recipe 1].
- **R13 Physics scores are local or self-reported.** Fair cross-device scores need DSIM [PM Implications 4].
- **R14 NEVER let `sample` judge success, solvability or truth.** The page owns answers, state and the dependency graph, and every LLM proposal is machine-checked (LLM+V) [PM Implications 8; NM §4.4; KE §5].
- **R15 MUST validate `sample` output.** Check length and scan for answer strings, and fall back to authored text. NEVER call `sample` from loops or timers [NM §4.4; SM M10].
- **R16 MUST pass the campaign gates before publishing** [NM Implications 8]:
  - every referenced node exists, the graph has no cycles, and the goal is reachable;
  - normalization decomposes accents with NFD first;
  - the open set after the tutorial is 2–4 puzzles wide;
  - no story text spoils an answer or a non-ancestor fact;
  - the meta has a unique answer and can be backsolved from 75% of the feeders;
  - every lock round-trips;
  - the game survives `localStorage` throwing;
  - it works at 360 px with 44 px targets and with reduced motion.
- **R17 Split-clue games MUST verify that removing any one seat's clues breaks uniqueness** [SM A2].
- **R18 Hunts and escape rooms MUST be testsolved by humans** [SM Implications 7].

**Secrecy and data**
- **R19 NEVER say "secure" or "cheat-proof".** Say "honor system", "pass-and-play privacy" or "spoiler protection". Only owner-only answers checked by the host's tab (P12) truly hide answers [SM Implications 5].
- **R20 NEVER protect answers with plain hashes.** SHA-256 over ENABLE falls in about 6–7 s [SM TL;DR].
- **R21 `db` hygiene:** never build read-modify-write counters (aggregate "each writes own" documents instead); keep leases to a few seconds and re-read under the lease (there is no release verb); never use a `db` snapshot as a start signal (there is a ~30 s fallback) [SM P10, P14, B7].
- **R22 Rapid state goes in presence, never in emits.** Emits are for completed events, "a few a second" [SM §F intro].
- **R23 MUST render other viewers' text with `textContent`.** Store user ids only and resolve names with `profiles()` [SM M2, M3].
- **R24 MUST ship moderation on:** length caps, an LDNOOBW word filter (with its CC BY 4.0 credit), host censor, hidden join code, player cap, and only the host starts the game [SM Implications 4].
- **R25 MUST keep gallery content all-ages.** Signed-out browsing is possible [SM M1; NM §3].
- **R26 Leaderboards and polls are opt-in.** Show aggregates only for small groups, delete raw answers after events, and never build a global leaderboard [SM M7; NM Implications 5].

**Retention ethics**
- **R27 NEVER use these:**
  - baseless countdowns, false urgency, nagging or intermediate currency;
  - paid or randomized-for-money rewards;
  - streak shaming.
  - Streaks must be repairable. Mystery boxes must be free and cosmetic, with odds shown [NM Implications 5, D3, E11].
- **R28 NEVER send players to real-world locations or treasure.** ARG layers never impersonate real organisations or people [NM §3, C7].
- **R29 Physics games MUST have a step or instant mode under reduced motion,** and identify marbles by symbol, not colour alone [PM Implications 10].

**Kids**
- **R30 Child screens NEVER use** `db`, `user`, `dictation` or `sample`, name or free-text fields, photos, analytics or touch logs, or ungated external links. Show: "This game collects no personal information. Progress is saved only on this device." Add a "Forget this device" button [KE §7.4, Implications 5].
- **R31 Timers default to off, are opt-in and never cost progress.** No coins, loot, streak-loss threats or parasocial pressure [KE §3.5–3.6].
- **R32 Size and choice limits:**
  - targets of at least 96 CSS px (ideally 104–120) for ages 3–5, 56–64 px for 6–8, and 44–48 px for 9–12;
  - tap-to-place always offered as an alternative to dragging;
  - pre-reader screens show at most 6 choices on tablets and 4 on phones.
  - [KE §2, §3.3]
- **R33 MUST start with a big ▶ button that unlocks audio.** NEVER give text-only instructions to ages 3–5. NEVER name a device ("use the mouse") [KE §3.1–3.2].
- **R34 NEVER encode by colour alone.** NEVER claim a dyslexia font helps or build "learning styles" features [KE §3.4].
- **R35 If `tts` returns `not_granted`, NEVER say the text another way** [KE §3.2].
- **R36 MUST position kids' templates as "for teachers and parents to use with children"** until Anthropic confirms its stance [KE Implications 9].

**IP**
- **R37 NEVER put product names in a title, description, `claude:search` text or thumbnail.**
  - **PM Implications 9:** Rube Goldberg, Rubik's, GraviTrax, Turing Tumble, Cut the Rope, Bloxorz, Pyraminx/Megaminx/Skewb, Soma/Bedlam, Lightbot, Human Resource Machine, TIS-100, Opus Magnum/SpaceChem, Factorio/shapez, The Game of Life, Where's My Water?, Crayon Physics.
  - **SM §4:** Codenames, Hanabi, Just One, The Mind, Wavelength, Keep Talking and Nobody Explodes, Spaceteam, Decrypto, Spyfall, Secret Hitler, Resistance/Avalon, Wordle, Mastermind, Battleship, Kahoot!, Quiplash/Jackbox, Balderdash, Scattergories, Taboo, Pictionary, SET, Dobble, Telestrations/Gartic Phone, Heads Up!, Jeopardy!, Family Feud, MIT Mystery Hunt, Puzzled Pint.
  - **NM Implications 6:** Advent of Code, Konami Code, Metroid*, Real Escape Game, Streak Freeze, Gamerscore, Obra Dinn, Golden Idol, Her Story, Outer Wilds.
  - **KE Implications 7:** Memory, Simon, Quizlet, Prodigy, DragonBox, Mad Libs, Lightbot, Bee-Bot, Scratch, Spelling Bee, 24 Game, Countdown, Chutes and Ladders, Candy Land.
- **R38 NEVER copy card text, decks, boards, colour schemes, level text or chip sequences.** NEVER copy code or text from these sources:
  - Nand2Tetris, Secret Hitler and Project Euler (all NC-SA licences);
  - shapez and The Powder Toy (GPL-3.0);
  - the Life Lexicon (CC BY-SA, reference only);
  - CS Unplugged's icons (they belong to icons8).
  - [PM E1, G2, H1, H7; SM E1; NM E6; KE K5]
- **R39 Specific sources:** NEVER use Periodic-Table-JSON (use Wikidata); NEVER write "according to NASA" in AI-processed content or use NASA insignia; NEVER put "NGSS" in a main title; NEVER echo Advent of Code's trade dress [KE K11, K12, Implications 8; NM D1].

---

## 3. Key numbers and facts

**Genre inventory and demand signals.** The four atlases hold 252 mechanics. All rankings are editorial.

| Atlas | Families | Demand signals in the source |
|---|---|---|
| PM | 2D sandboxes A1–15, chain reactions B1–6, mechanisms C1–7, 3D D1–10, circuits E1–6, programming F1–10, factory G1–4, cellular automata H1–7 | Almost no numbers. Contraption contests since 1949 (H). Opus Magnum was designed for GIF sharing (H). Commercial precedents: Cut the Rope 2010, Where's My Water? 2011, World of Goo 2008, Factorio 1.0 2020. "Recent mobile hits" in 3D tap-out are unverified |
| SM | co-op A1–13, duels B1–8, async/daily C1–7, hunts D1–7, deduction-lite E1–6, drawing F1–4, quiz G1–8, one-phone H1–5 | Wordle: 90 → >300k → >2M players in about 9 weeks, plus 1.2M shared results (figures H, causal link M). Puzzled Pint: 17 → >3,653 players at 79 locations (H). Twitch Plays Pokémon: ~1.16M participants. r/place: >1M users. Quiplash audience: up to 10,000. Balderdash: >15M copies (all H) |
| NM | story A1–11, escape B1–6, hunts/ARG C1–12, calendars D1–7, collections E1–11, maps F1–6, guides G1–4, AI-narrated H1–5, social meta I1–3 | Nicholson surveyed 175 escape-room facilities (H). The Beast: >3M participants. Masquerade: >1M copies. GCHQ 2015: ~600k attempts, ~30k reached the final stage (M). Advent of Code 2025 cut to 12 days. Seasonal escape-room themes are about 1%, an open niche |
| KE | early years A1–10, literacy B1–11, maths C1–13, science D1–7, geo/history E1–4, coding F1–9, cross-subject G1–10 | ~80,000 "educational" iOS apps (2015). One adaptive geography system: ~37,000 learners and 3.3M answers (H) |

**Platform budgets** [SM TL;DR, P10–P15] (H)
- **`room`:** emits ≤4 KiB; emits and presence share ~40 msg/s (burst 80); presence ≤4 KiB at ~30/s; `peers()` complete to ~256; ≤16 named rooms (sharing the lobby's budget) and ≤16 topics; "NOTHING persists".
- **`db`:** last-writer-wins, no transactions; ≤25,000 docs per artifact, ≤256 KiB each; leases default 30 s (1–600 s); queries ≤10 filters, one `orderBy`, `limit` ≤1000; ~30 s refresh fallback.
- **Personal-plan invites:** ≤50 per artifact; Claude parts do not work for invitees.
- **`sample`:** `quick` 1–2 s, `default` 5–60 s; input ≤256 KiB; 5 min cache; spends the viewer's usage after consent [NM §4.4]. **`tts`:** ≤2,000 characters per call; `null` for outside viewers.

**Crypto measurements** (Node 22, 2.3 GHz Xeon; H for that machine) [SM P9, P13; NM §4.3]: SHA-256 digest 0.036–0.041 ms; PBKDF2 100k iterations about 13.5–17 ms, 600k about 79–100 ms; AES-GCM ciphertext = plaintext + 16 B; ECDH P-256 public key 65 B (88 base64 characters).

**Physics and maths anchors** [PM] (H)
- **Sensitivity:** final-state bits changed in 99–100% of perturbed runs; a 14-domino chain flipped in 13% at ±1e-9 px; of the naive cup's 53 failures, 42 bounced out and 11 rested on the rim.
- **Twisty:** 3×3 God's number 20 (half-turn) / 26 (quarter-turn); 2×2 has 3,674,160 states (11 / 14); tetrahedral has 933,120 (11); cubejs solves in ≤22 moves, with 1.2–1.3 s init and 31–39 ms median.
- **Mechanical:** seven-piece cube 240 solutions; 119,979 six-piece burrs; Chinese rings (2^(n+1)−2)/3 moves (even n) or (2^(n+1)−1)/3 (odd n); Inglenook solvable iff (h−1)+Σm ≥ w+M, with Theorem 1's guards.
- **Computation:** optimal sorting networks for n = 9…12 use 25/29/35/39 comparators; 256 elementary automata form 88 classes; Langton's ant highway starts at step 9,977; BB(5) = 47,176,870.
- **Social formulas** [SM]: Kahoot score ⌊(1 − t/2T)·P⌉ (M); Glicko-2 1500/350/0.06; Swiss needs ⌈log₂ n⌉ rounds; Knuth's Mastermind ≤5 guesses (re-derived).

**Motivation and pacing** [NM §2–3] (H unless noted)
- **Escape rooms** (224 rooms): path-based 45%, sequential 37%, open 13%. Theme integration: none 13%, theme only 27%, backstory only 21%, story told through puzzles 39%. Hints: 42% on request, 23% gamemaster-offered, 23% fixed count, 3% none. Completion falls with challenge: 61.7% / 48.5% / 36.3%.
- **Gilbert's "Hollywood time":** 10% early, 80% just in time, 10% fail.
- **Head-start card** done in 12.7 vs 15.6 days. **Duolingo** streak A/B: D14 retention +3.3%. **Loot boxes vs problem gambling:** η² = 0.054.
- **Metas** solvable with 70–80% of feeders (M). **LLM agents** reach 15% average escape-room progress.

**Kids** [KE §2–4]
- **2 cm target** ≈ 76 CSS px at the reference pixel, ≈ 104 px on a 264-ppi tablet, ≈ 121 px on a 460-ppi phone (DPRs assumed, M).
- **Interleaving** helps maths (72% vs 38%, d = 1.05); blocking beats it for words (g = −0.39; applying that to spelling is inference, M).
- **Spacing gap** 20–40% of a 1-week interval, 5–10% of a 1-year one. **Retrieval:** 57% of effect sizes medium or large. **Gamification:** g = .49 / .36 / .25.
- **Manipulative design** in 10.5–45.9% of apps used by 3–5-year-olds. **CVD** ≈ 1 in 12 men. **Elo** K = 1/(1 + 0.06n).

---

## 4. Decisions already made and recommended defaults

**Shared engines and kits** (all proposed, none built yet)
- **DSIM kit** [PM Implications 1]: grid, tick loop, mulberry32 seeds, BFS, IDA* and DLX solvers in a Worker, replays stored as inputs, and `#hash` level codes. It covers about 45 entries.
- **CSIM shell** [PM Implications 1]: fixed timestep, seed reset, zone-plus-dwell goals, an input recorder and the PERTURB validator.
- **`social.js`** [SM Implications 1]: late capability light-up (P1), pass-and-play reveal (P2/H2), seeded seats (P3), challenge codes with a check character (P4), leaderboard (P11), fair timing (P14), crypto in a Worker (P8, P9, P13).
- **Campaign shell** [NM Implications 1]: about 20–30 KB, estimated. Modules: `dag`, `store`, `lock`, `hints`, `badges`, `map`, `router`, `certificate` and `narrator`. Templates then differ only in their generators and `campaign.json`.
- **Kid shell** [KE §9]: ▶ gate, ghost-hand demo, audio-sprite player, size tokens per age band, `#projector` and `#print-sheet` views, grown-up gate, content JSON block, storage wrapper, Leitner and Elo engines.

**Ranked picks, in order** (scoring formulas differ; see §6)
- **PM:** gearbox (C1+C2), marble track (B3), instruction-slot robot (F1), gravity maze (A10), rope swing (A2), rolling cuboid (D5), rule detective (H3), twisty minis and photo cube (D2/D1), contraption builder (B1), domino layout (B2); then A1, A7, E5, C7, H1/H2.
- **SM:** mini-hunt kit (D1+D2), split-clue logic (A2), co-op escape (A10), daily seed plus challenge codes (C3+C1), closest estimate (G6), relay cascade (A11), telephone drawing (F2), draw-and-guess (F1), quiz night (G1), yes/no deduction (H4); then C6, B7, F3, H1, E2. Org flagships: A1 and A3.
- **NM:** mini-hunt with a pure meta (C1), path-based escape with a lock bank (B4+B2), door calendar (D1), picture-reveal meta (E4), chapter-unlock story (A1), case-file dossier (A4), nested puzzle box (B3), stage card (D7), cipher codex (C10), path map (F1); then D2+D3, G1+G2, A11, C5+C6, E1.
- **KE:** Code-Lock Escape (G6), Pixel Decoder (F5), Adaptive Quiz Climb (G2), Word Builder (B4), Function Machine (C5), Classify with a Key (D2), Timeline Sort (E4), Word Snowman (B9), Coin Shop (C9), Odd One Out (G4); then G8, G7, F1, G5, C2.

**Defaults**
- **Campaign blueprint** [NM Implications 2]:
  - 2 tutorial puzzles → 3 parallel paths of 2 → a pure meta → a 2-step runaround;
  - 11 steps, 30–45 min (Monte Carlo p50 about 41 min), with 90 valid solve orders;
  - story beats of at most 60 words, with "Skip story";
  - a three-rung hint ladder, free in Casual mode;
  - one hidden badge and a share card.
- **Answer lock** [NM §4.3]:
  - about 100k PBKDF2 iterations;
  - long multi-word meta answers;
  - chained keys, so chapter n+1 needs all prior answers.
- **Social defaults** [SM §1.2, P11, P14]:
  - gallery experience is T0/T1;
  - speed is scored by self-timed elapsed time, not arrival order;
  - "each writes own" leaderboard keyed by local date (never `toISOString`);
  - gallery players see precomputed par histograms from our bots [PM Platform realities 1].
- **3D** [PM Implications 6]: CSS 3D or Zdog by default, three.js 0.160 only for shadows or free meshes. Twisty puzzles get tap-face + arrow controls. A scramble is the inverse of a cubejs solution, computed in a Worker.
- **Kids** [KE §4, §6]:
  - target success 0.80 under age 9 and 0.75 from 9;
  - Leitner scheduling for kids, FSRS for teens;
  - SM-2 grades: q = 5 first try, 3 or 4 after a hint, 1 wrong;
  - interleave maths; block new words;
  - class code `#class-xxxxx` plus a 4-character completion code, `#projector`, jsPDF printables in the teacher's copy;
  - Andika font;
  - series: Tiny 3–5, Junior 6–8, Explorer 9–12, Teen.
- **Release program** [NM Implications 4]:
  - a monthly 4+meta set;
  - a sequential 12-door calendar can still ship in December 2026;
  - serial chapters;
  - evergreen gifts: B3, E4, D7;
  - KPI: reuse count.
- **Social build order** [SM Implications 11]: kit → daily and challenge codes → split-clue and relay → mini-hunt → escape → drawing games → quiz night and closest estimate → deck games → org flagships.

---

## 5. Reusable assets inventory

All three scripts run on Node 22.23.5.

| Path | Modes and functions | Status |
|---|---|---|
| `research/atlas/physics-mechanical-3d-programming.verify.js` | Modes: `physics`, `cupfail` (need the matter.js 0.20.0 `build/matter.js` path), `twisty` (~1 GB, use `--max-old-space-size=4096`), `soma`, `rings`, `ca`, `bb5`, `cubejs <dir>`. Functions: `loadMatter()`, `scenes(Matter)`, `fnv()` | Reproduced the cup experiment bit-for-bit |
| `research/atlas/social-multiplayer.verify.js` | Modes: `bench`, `protocols`, `math`, `all`. `protocols()` covers the PRNG check, commit–reveal, ECDH+AES-GCM, `keyFor`/`tryGuess` and Shamir `split`/`combine` over GF(256). `math()` covers the Kahoot, Swiss, projective-plane and Knuth checks | Passes. Its `norm` keeps A–Z0–9 and does no NFD step |
| `research/atlas/narrative-meta-progression.verify.js` | `norm` (NFD), `keyFor`, `lockBench`, `chainCheck`, `engine(nodes)` (dangling references, topological sort, cycle check, `anc`, `layer`, `widths`, `openSet`), `countOrders`, `monteCarlo(nodes, ranges, runs, seed)` | All checks PASS. This is the reference DAG engine |

**Code sketches in the atlases**
- SM P5: a full `declare_capabilities` rule set (`live`, `answers`, `subs`, `subs/{self}`, `scores`).
- SM P6–P8, P10, P13: snippets for presence, `update`, commit–reveal, the 3 s lease and `deriveKey`.
- NM Implications 3: the `campaign.json` schema. It is abridged, so its dangling references must be rejected at load.
- KE has no code. It gives formulas: Elo (with weighted item selection 10/120/10), SM-2, Leitner and Flesch–Kincaid.

**Libraries**

- **MIT:** matter.js 0.20.0 (83,476 B; no CCD; concave bodies need poly-decomp 0.3.0); planck.js 1.5.1 (297,211 B); three.js 0.160.0 (669,884 B; no UMD controls); Zdog 1.1.3 (29,737 B; jsDelivr only); cubejs 1.3.2; inkjs 2.4.0 (128,278 B runtime); @dagrejs/dagre 3.1.4; seedrandom 3.0.5; jsPDF 4.2.1; ts-fsrs 6.0.1.
- **Apache-2.0:** Blockly 13.5.0 (799,478 B); js-interpreter 6.0.2 (93,826 B; global `JSInterpreter`).

- **Not classic-script loadable:** cannon-es, Rapier (WASM, unprobed), three.js ≥0.161.
- **Bundles copyleft code:** @viz-js/viz (EPL Graphviz) and mermaid (5.76 MB; EPL or GPL ELK).

**Data**

Public domain: ENABLE (172,823 words), Natural Earth (not re-verifiable). CC0: Wikidata, Kenney. MIT: flag-icons. BSD-style: CMUdict (39 phonemes, American). OFL: Andika, Atkinson Hyperlegible, Lexend. CC BY 4.0: Open English WordNet, Twemoji, LDNOOBW. CC BY-SA 4.0: OpenTDB (5,299 verified questions, in a separate credited file), CS Unplugged (icons excluded), OpenMoji. OGL: England's statutory word lists (100 + 100 words). Unclear: Dolch, Common Core, Bebras, age-of-acquisition norms.

---

## 6. Conflicts and verification corrections

1. **Gallery capabilities.** PM §Platform realities 1: viewers "possibly" keep `sample` and `downloads`. SM, NM and KE quote the Help Center: Everyone viewers "can't ask Claude … download files". Use the Help Center reading.
2. **Answer normalization.** SM D2 and its verify script: "A–Z0–9 only", with no accent handling. NM §4.3: NFD first, then A–Z only (the old version turned "Café" into `CAF`). Digit lock codes (KE G6, NM B2) need digits, so the shared `norm` must decide this [inference].
3. **Iterations and salt.** SM P13 uses 600,000 iterations and the salt `utf8(puzzleId)`. NM recommends about 100k (for phone responsiveness) and a random 16-byte salt. Neither has phone data.
4. **Blockly version.** PM pins 13.5.0, because 13.5.1 (2026-12-07) is too new under the two-week rule. KE K16 cites 13.5.1 as current. It becomes pinnable on 2026-12-21 [inference from dates].
5. **MIT Mystery Hunt size.** SM TL;DR: "5,000+ contestants" (H, from Wikipedia). NM Open question 15: the official site says "more than 2,000 people". Write "thousands of solvers".
6. **Kids' success target.** KE default: 0.80 / 0.75. The "85% rule" was derived for gradient-descent learners. Pelánek: users rated 60–70% "appropriate" and the authors suggest about 65%. Math Garden: the 90% target learned best. The right target for under-6s is untested.
7. **`tts` on Safari, Firefox and mobile.** NM lists it as `null` (H). KE notes that the same contract's `soundButton()` names those surfaces, so this needs a probe (M).
8. **Cause of determinism drift.** The third-party report blames the V8 version. PM verification: the build flag `v8_use_libm_trig_functions = is_clang` is the likelier cause. Chrome 150+ uses LLVM libc, so it may differ again.
9. **Rapier.** Its user guide promises cross-platform determinism for JS generally; its README limits that to the `-deterministic` builds. Follow the README.
10. **Other corrections from verification:**
    - three.js 0.160.1 is the true last UMD build (identical to 0.160.0), and 0.161 is ESM plus CJS rather than "ESM only";
    - exact JS maths includes `+ − × ÷`, `abs`, `floor`, `round` and `fround`, not only `sqrt`;
    - Nicholson's top theme level is 39%, not 27%;
    - 2 cm is about 104–121 CSS px on real devices, not 76;
    - Periodic-Table-JSON is CC BY-SA 3.0, not unlicensed;
    - NASA attribution for AI-processed content "is not permitted";
    - the SM lease went from 60 s to 3 s, now with a re-read;
    - drawing strokes moved from 5–10 emits/s to presence;
    - Puzzled Pint hints are free for all teams;
    - Duolingo's "+40%" is a before/after figure;
    - "metas solvable with 70–80%" was downgraded to M;
    - the NM blueprint has 11 steps, not 10.
11. **Scores are not comparable across atlases.** SM: maximum 625, IP factor 1–5, Fit reduced for T2. NM and KE: maximum 375, IP factor 3/2/1. PM: unscored judgement. NM's E10 scores 225 on the formula but is listed as a near miss.

---

## 7. Open questions and gaps that matter

1. **Phones are unmeasured.** No data for PBKDF2, matter.js or planck.js body counts, falling-sand grid size, Kociemba initialisation on Android, or WebGL in the app webviews [PM Open questions 3, 8; SM 3; NM 1].
2. **The frame is unprobed.** No tests yet of module scripts, WASM, `eval`/`new Function`, or `crypto.subtle` in every client [PM 1; SM 3].
3. **Cross-engine float bits.** No data from JavaScriptCore, SpiderMonkey or Chrome 150+ [PM 2]. Gesture conflicts with host panels are also untested [PM 4].
4. **`localStorage`.** Is it scoped per artifact? Does it survive republishes in the apps, and carry into copies [NM 2; KE 3]?
5. **"Make your own" copies.** Do they carry the capability declarations and `db` rules? Is the copier `isOwner()`? Do hash routes survive in Explore and in copies [SM 2, 4; NM 5]?
6. **Live play.** Does `room` admit personal-plan invitees? Does `db` merge concurrent writes per field? What are room latency and message ordering, and what happens above ~256 peers? Does the org "Artifact presence" switch matter [SM 1, 5–7, 14]?
7. **`sample` access.** Does it work for signed-in outsiders viewing a copy, and for org Viewers [SM 8; NM 3]?
8. **Kids' audio and downloads.** Does `speechSynthesis` work in the frame? How fast is shipped MP3 on iPad and in the apps? Do `downloads` bytes pass through servers [KE 1, 2, 4]?
9. **Child-directed artifacts.** Does Anthropic accept them on Explore? Who is the COPPA operator? Is on-device-only storage "collection"? **Ask Anthropic or counsel** [KE 5, 7].
10. **No trademark registry search was run.** GRAVITRAX is snippet-only, Advent of Code's registration is unchecked, and Mafia, Werewolf and our own titles are unsearched [PM 5; SM 9; NM 14].
11. **Missing content:** twisty-mini state counts; openly licensed decks for spectrum pairs, drawable nouns, forbidden words, charades and categories; a public-domain story corpus; licences for Puzzled Pint and the Mystery Hunt archives; per-voice TTS licences [PM 9; SM Gaps 5; NM 8, 10; KE 8].
12. **Evidence gaps.**
    - No puzzle-specific retention studies.
    - Explore shows only view, reuse and heart counts [NM 6].
    - PM has almost no demand numbers [inference].
    - Anthropic policy on deception party games is unchecked [SM 10].

---

## 8. Where to read more

- Engines, CDN builds, determinism, PERTURB recipe: PM Findings "Engines and renderers" and "Determinism, chaos and level validation".
- Physics entries and ranking: PM §A–H, "Ranked top-15", Implications 9 (names).
- Audience × capability matrix and T0–T2 tiers: SM §1.1–1.2. Protocols P1–P15 with code and moderation kit M1–M10: SM §2, §3.
- Hunt rules (throttling, hint tokens, unlock styles): SM D1–D4; NM C1–C4.
- Dependency graphs, pacing, gating, hint statistics: NM §2.1–2.5. Motivation, ethics and law: NM §3. Floor/boost table, lore lock, `sample` pattern: NM §4.1, §4.3, §4.4. Pipeline, shell, blueprint, schema, gates: NM §5; Implications 1–3, 8.
- Kids' audiences, age bands, audio ladder: KE §1–§3. Learning-science parameters: KE §4, §4.1. Curriculum and asset licences, classrooms, privacy tiers: KE §5–§7.
- Every correction: each file's "Verification log".
