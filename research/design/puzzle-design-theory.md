# Puzzle design theory: insight, fairness, progression, and a critic's checklist

_Scope: what makes a good puzzle and a good puzzle game. Covers insight ("aha"), fairness and no-guess solvability, uniqueness, elegance, exploring a mechanic's space, difficulty and level order, teaching through levels, red herrings, hand-crafted versus procedural content, and playtesting. Ends with design principles and a 36-question critic checklist for reviewing a @puzzle build · Researched 2026-12-10 · Confidence legend: **H** = primary source read in full (paper, slides, page, or a talk's complete caption track), or measured here; **M** = primary read in part, auto-captions of uncertain wording, or a designer's words relayed by a second source; **L** = snippet, inference or editorial judgement_

Measurements made for this report (node 22.23.5; code in §9.3 and §7.4):

- **[M1]** A genre-agnostic curation gate (`curate`) was run with nonogram plug-ins (line logic, then line logic plus one-cell probing, plus a solution counter that stops at 2) over all 65,536 4×4 nonogram pictures. Results:
  - 13,174 have more than one solution;
  - 51,234 are line-solvable;
  - 1,128 are unique but need probing;
  - none needs deeper search.

  These counts match the independent census in `research/algorithms/shading-region-logic.md` §2.3 exactly, and that census matches Wensveen's published table.
- **[M2]** The same gate on random pictures at 55% fill:

  | Size | Samples | Line-solvable | Ambiguous | Needs probing or a guess |
  |---|---|---|---|---|
  | 5×5 | 5,000 | 82.7% | 16.5% | 0.8% |
  | 8×8 | 5,000 | 76.4% | 22.6% | 1.0% |
  | 10×10 | 2,000 | 71.0% | 27.8% | 1.3% (probing) |

  These are sample estimates, good to about ±1–2 percentage points. An independent re-sample in verification (separate solver, other seeds) gave 5×5 82.1 / 17.4 / 0.5%, 8×8 76.1 / 22.7 / 1.2% and 10×10 (n = 4,000) 70.4 / 28.3 / 1.3%. These agree within sampling error.
- **[M3]** A progression linter (`lintProgression`) passed its self-test.

Talk quotes come from YouTube caption tracks, lightly re-punctuated.

Brand names appear only as evidence, never as names for @puzzle templates: Braid, The Witness, Baba Is You, Patrick's Parabox, Stephen's Sausage Roll, Snakebird, Lara Croft GO, Portal 2, The Talos Principle, Islands of Insight, Linelight, Blue Prince, Dear Reader, Cosmic Express, A Monster's Expedition, Dissembler, Untitled Goose Game, Connections (NYT), Word Dad, Puzzmo and PuzzleScript. Two genre names carry marks:

- "Sudoku" is a Nikoli registered trademark in Japan [S13].
- "Picross" is a Nintendo trademark (see `research/atlas/logic-math.md`). Use "nonogram".

---

## TL;DR

1. **A puzzle exists to deliver one true idea.**
   - Grant defines the eureka moment as a "sudden, pleasureful, fluent, confident feeling of understanding" [S1] H.
   - Blow says good puzzles come not from "trying to make things that are hard" but from finding "what's true about the situation". An aha that reveals nothing true "is going to feel false and empty" [S3] H.
   - Rule: every level needs an idea you can state in one sentence.
2. **The anatomy of a good level:** a clear goal, a catch, and a broken assumption. "The player shouldn't be figuring out what to do - just how to do it" [S5] H. Revelation beats trick [S5] H.
3. **Fair means "reading the mind of mother nature", not the designer** [S3] H.
   - Nikoli promises no "complicated hypothesis" [S13] H.
   - By default, Tatham's Mines generator guarantees "you never need to guess" [S14] H.
   - A level solved by flailing is "camouflaged failure" [S25] H.
4. **Uniqueness is mandatory for deduction puzzles and optional elsewhere.**
   - Grant: "I advocate uniqueness" [S1] H. Islands of Insight grids have "one solution per puzzle, reachable with logic alone" [S2] H.
   - Unique is not the same as no-guess. Tatham's manual says Towers at "Unreasonable" needs backtracking "but the solution should still be unique". For Solo, the manual only says a guess and backtracking are needed; its source code grades a puzzle "Unreasonable" only when recursion finds exactly one solution [S14][S38] H. 1,128 of the 65,536 4×4 nonograms are unique but not line-solvable [M1] (re-measured independently in verification).
   - Sandbox and score puzzles, such as Gage's, deliberately "shun unique solutions" [S35] M. This is the interviewer's phrase, not Gage's (corrected in verification).
5. **Elegance means cutting noise.** Taylor defines noise as anything "that occupies the player's working memory but it doesn't contribute to the puzzle". His method: "describe the solution of the puzzle and remove anything you didn't mention" [S8] H. "Obfuscation is not the same thing as difficulty" [S15] H.
6. **Explore a mechanic by listing its interactions, then forcing each one.**
   - Traynor: "Find an interaction and force it." He shipped 364 puzzles from over 600 unused drafts [S10] H.
   - Teikari calls this "reverse engineering" [S6] H.
   - Count the puzzles a system can yield as a test of the system [S10] H.
7. **Difficulty has several independent axes.**
   - The GO games use four criteria: possible solutions, steps, options per moment, and prior mechanics [S5] H.
   - In Sudoku, the number of givens correlates with solve time at only r = 0.25/0.27. A combination of four models of human solving (SFRD) reaches 0.84/0.95 [S17] H.
   - Measure challenge with at least two metrics [S26] H.
8. **Order levels by concept, not by raw difficulty.**
   - Use prerequisites, corequisites and an introduction rate [S19] H.
   - Give every level a purpose: teach, reinforce, unique moment or palette cleanser [S8] H.
   - Avoid "ten repetitive easy puzzles" [S23] H.
9. **Teach with the level, not with text.** "Teach controls with tutorials … mechanics with in-game examples" [S23] H. Make impossible actions obviously impossible [S5][S7] H. "Players don't learn when stressed" [S2] H.
10. **Red herrings: almost none.**
    - Blow found that "the game got better and better the more of that stuff that I eliminated" [S3] H.
    - Koster, on Connections-style grouping puzzles: "fewer red herrings than the number of mistakes it allows" [S20] H. Extending this to other genres is this report's inference [L].
    - "Match pertinence with salience" [S1] H.
11. **Procedural generation works where a solver or state-space analysis can tell good instances from bad, behind a human curator. It fails where an instance's value is a hand-designed idea or meaning.** (corrected in verification)
    - Generation is not simply "good for deduction, bad for spatial". Grant rated computer generation per puzzle type [S2] H:
      - **"Amazing"** for three spatial or mechanical types, including a sliding-piece puzzle whose generator selects instances by state-space shape;
      - **"Great"** for five more;
      - only **"Mediocre"** for logic grids. Of logic-grid generation he says: "Our human puzzle team outperformed the generators!"
    - Tatham's collection shows that deduction genres can be generated well when a solver grades each instance [S14] H.
    - Generated spot-the-difference "felt like busywork" [S2] H.
    - Randomness breaks theory-testing [S9] H.
    - The best pattern is **generate + curate** [S2] H.
12. **Playtest with fresh, non-expert players, on video, and watch rather than listen.**
    - Traynor ran about 15 narrated full-game playtests and "did not reach diminishing returns" [S10] H.
    - Each MIT Mystery Hunt 2014 puzzle was "testsolved twice, independently" [S15] H.
    - Run a solver nightly to find cheese and regressions [S28][S22] H.
13. **§12 turns all of this into 36 yes/no release-gate questions** for every template and level pack.

---

## Findings

### 1. What a puzzle is, and what the player is paying with

| Definition | Source | Use for @puzzle |
|---|---|---|
| "A puzzle is a problem that is fun to solve and has a right answer". Kim adds: "there might be more than one right answer". He contrasts puzzles with toys and games, and calls puzzles "a very small form, like a joke, a poem, a magic trick". | [S32] H | Small and compact is the right scale for an artifact |
| A puzzle is "anything that conceals a eureka moment". Puzzles are "isomorphic to humor" (after Danesi). | [S1] H | Judge a level by its payoff, not its size |
| Puzzle: "Closed solution set; the opponent does not fight back". Toy: "Goal not externally imposed; open solution set" (after Costikyan). | [S21] H | Template = machine, level = instance |
| "Sudoku is a machine; a given Sudoku layout is an individual puzzle" | [S20] H | A template's quality is its machine; a pack's quality is its instances |
| "Fun in games arises out of mastery… With games, learning is the drug." | [S21] H | Fun is the felt side of learning, so never block the learning loop |

Players pay with working memory and failure. Taylor treats working memory as "human RAM", and expertise shrinks the space of possibilities a solver must hold [S8] H.

Juul's paradox of failure, as relayed by a review [S34] M:

1. "We generally avoid failure."
2. "We experience failure when playing games."
3. "We seek out games, although we will experience something that we normally avoid."

The review also relays Juul's claim that smaller punishments make failure more personal, because players reflect on it.

Foch & Kirman interviewed 13 designers. Their literature review notes that for some players, "feeling responsible for the failure at stake is part of the desired experience" [S33] H.

Implication: a fair puzzle makes failure the player's own, and cheap to retry.

### 2. Insight: the "aha"

**What it is.** Grant names four required qualities: sudden, pleasurable, fluent, confident [S1] H. His related lessons [S1] H:

- **Sparkle versus chaff.** Sparkle is the delightful core. Chaff is filler, like crosswordese.
- **Interesting truths are the root of surprise.**
- **Eureka is not fiero.** Fiero is triumph over adversity; eureka is understanding.
- **A eureka can be shared** with an audience.
- **Aporia is motivating.** This is the state of believing a puzzle is impossible while it sits in front of you. The anticipated eureka "can be more motivating … than actually getting the reward".

Blow and ten Bosch tie surprise to information: "surprise is sort of the same thing as the information content" of a message [S3] H. Surprise pulls against **completeness**, the urge to show every consequence of a rule [S3] H.

**Structure of a level** [S5] H, after Brown:

| Part | Meaning | Failure mode |
|---|---|---|
| Mechanics + clear goal | The player knows *what* to achieve | The player hunts for the goal instead of the solution |
| Catch | A logical contradiction: the obvious route cannot work | No catch, so it's a chore |
| Assumption | The player believes something false about the rules or the level | — |
| Revelation | The assumption breaks. This is the "gold standard". | A *trick*: Brown says Braid's bounce-off-enemy moment "felt more like a trick than a revelation". It got worse because "there's only one specific moment when it can happen", so players couldn't experiment [S5] H |

**Dosage.** Wilson quotes Foggy Brume: "No a-has is dull, one a-ha is fun, two a-has is a stretch, and three a-has is a slog" [S15] H. Islands of Insight's design pillar was to "maximize the density of Eureka Moments" [S2] H.

**Truth over contrivance.**

- Blow: "the more that a puzzle is about something real and something specific… the more meaningful that epiphany is" (his words, relayed by [S4]) M.
- Light contrivance and a strong boundary keep the truth visible [S3] H.
- Traynor's stated purpose: "the purpose of the puzzles is to showcase this cool system" [S10] H.

### 3. Fairness: solvable without guessing

| Principle | Evidence | Conf. |
|---|---|---|
| Don't allow brute force. Balance a low step count against a low chance that a random attempt is right. | Blow: "you don't want to allow brute force … because you want the player to understand what the point of the puzzle is" [S3] | H |
| Rules come from the world, not the designer | "instead of feeling like you're trying to read the mind of the designer you're just reading the mind of like mother nature" [S3] | H |
| No hypothesis chains | Nikoli puzzles "will not cause solvers unnecessary stress. They don't require … any complicated hypothesis" [S13] | H |
| Generate no-guess instances | Tatham's Mines places mines "in such a way as to ensure that you never need to guess" [S14]. This is the default "Ensure solubility" option, which players can switch off. | H |
| Random success is failure | "Sometimes players solve a level and have no idea how … Random solution is camouflaged failure" [S25] | H |
| Undo cuts both ways | It enables Monte Carlo play (guessing that produces no insight), yet experimentation-heavy puzzles need it. Echoplex added a time limit to force planning [S24] | H |
| Punishing guesses blocks learning | Connections "invites you to make guesses, but punishes you for them — and a missed guess doesn't help you prune the logic space" [S20] | H |
| Make impossibility obvious, and feedback explicit | Draw lines from buttons to doors; show plainly that a platform can't be reached [S5]. Traynor's advice, relayed by GMTK: use big gaps and doors that snap shut [S7] | H / M |
| Red flags in playtests | A player says "was that right?", or repeatedly tries an impossible action [S8] | H |
| Trust is fragile | One bug or reflex puzzle teaches players that the game isn't fair [S1][S8] | H |

Segree turns no-guessing into a *feature*. With procedural instances, a game can have "a true fail state": an attempt to cheese a puzzle can destroy it for good, because the next one is fresh [S27] H.

### 4. Uniqueness

**Deduction puzzles need a unique solution.**

- Grant links uniqueness to the eureka: "unique solutions are just a way to facilitate that so i advocate uniqueness" [S1] H.
- Forward design builds uniqueness *as the solver goes*. It is "like the soundness and completeness meeting together", so every key deduction is provably forced [S1] H.
- Islands of Insight's grid rule: "One solution per puzzle, reachable with logic alone" [S2] H.

**Unique is not the same as no-guess.**

- Tatham's Towers at Unreasonable: "some backtracking will be required, but the solution should still be unique" [S14] H.
- Solo (Sudoku) at Unreasonable: "you will eventually have to make a guess, and then backtrack" [S14] H. Uniqueness at this grade comes from the source code, not the manual. The recursive solver returns `DIFF_RECURSIVE` only when "the recursion turned up exactly one solution", and `DIFF_AMBIGUOUS` otherwise [S38] H (added in verification).
- Measured [M1]: of all 65,536 4×4 nonograms, 20.1% are ambiguous and 1.7% are unique but not line-solvable. Every one of the latter yields to one-cell probing.
- Measured [M2]: at 10×10, random pictures are ambiguous 27.8% of the time.

So a template must check *both* properties.

**Physical and insight puzzles need uniqueness of the idea, not the path.** Smith, Butler & Popović found that "the quality of a puzzle is critically sensitive to the presence of alternative solutions with undesirable properties" ("shortcut solutions") [S18] H. They show that generating puzzles that admit no undesirable solutions is NP^NP-complete [S18] H. Practical tools:

- Hazelden's editor marks tiles where land must *not* be, to block unintended solutions [S22] H.
- Traynor: "turn alternate solutions into separate levels" [S11] H.
- GMTK's game uses blocking mechanics to cut shortcuts [S7] H.

**Where uniqueness is wrong.**

- Zachtronics-style optimisation problems have many valid solutions. They score them against histograms instead [S36] H.
- The interviewer writes that Gage's puzzles "often shun unique solutions". This is the article's phrase, not a quote from Gage (corrected in verification). Gage himself contrasts them with a "traditional puzzle that has a unique solution and a unique path" [S35] M.
- Koster suggests a solver should reject Word Dad layouts that lack a range of scoring solves [S20] H.

Pick one regime per template and state it.

### 5. Elegance

**Blow and ten Bosch's virtues** for a puzzle game's design [S3] H:

| Virtue | Meaning | Check for a template |
|---|---|---|
| Richness | Few rules, many consequences | Could this ruleset fill 30+ distinct levels? |
| Completeness | Explore all the important consequences | Is any major interaction never shown? |
| Surprise | Information content, not repetition | Does each level teach something the last didn't? |
| Light contrivance | Levels look natural, not rigged | Could you explain why every wall is there? |
| Strength of boundary | A clear edge to what the game is about | Is any element off-topic? |
| Compatibility | Mechanics support each other | Does any mechanic make another pointless? |
| Orthogonality | Mechanics differ in kind. Ikaruga's colour versus bomb is the example. | Are two mechanics really one? |
| Generosity | Overlapping mechanics give players more than designers planned. Braid's checkpoints versus rewind is the example. | Do players find valid moves you didn't intend, and are they fine? |

**Cut the noise.**

- Taylor's rule: describe the solution and delete anything you did not mention [S8] H.
- His exception: *intentional* noise is allowed when it stops accidental solving, like an extra loop in a Linelight level [S8] H.
- Wilson: alphabetise lists whose order doesn't matter, to "eliminate false paths". "Don't edit puzzles to make them harder. Do edit puzzles to make them easier" [S15] H.
- Traynor "made puzzles as easy as possible while still showing their idea". He removed solution steps and "trimmed possibility space" [S10] H.

**Aesthetic coherence.**

- Chen splits puzzle-writing into a mechanical half and an aesthetic half, and calls the aesthetic half "more important". "Thematic coherence is one of the best confirmations a puzzle-solver can have" [S16] H.
- Nikoli's symmetrical-givens rule is an elegance convention: "We think it's a beautiful idea" (Kaji) [S12] H.
- Grant says format and notation change everything [S1] H.

### 6. Exploring a mechanic's space: the catalogue of interactions

**Method.**

1. **List the elements and verbs.**
2. **Build the matrix of pairs.**
   - Traynor's examples: "Clone+Empty, Clone+Eat, Clone+Transfer, …" [S10] H.
   - GMTK's game used a "puzzle matrix" of mechanic pairs [S7] H.
3. **For each pair, design backwards.**
   - Teikari asks: "what kind of level do I have to build so that when the player is playing the level they have to use that interaction". He calls it "reverse engineering" [S6] H.
   - Restrictions lock off the easy answers [S6] H.
4. **Exhaustive passes produce the tutorial for free.**
   - Teikari: "If I exhaustively go through all the meaningful interactions … I get levels where the 'trick' is mostly just the basic functionality" [S6] H.
   - Baba Is You grew to about 219 levels [S6] H.
5. **Curate ruthlessly.**
   - Traynor shipped 364 puzzles and left over 600 drafts unused [S10] H.
   - Teikari cut mechanics that were uninteresting or buggy [S6] H.
   - Islands of Insight prototyped about 45 puzzle types and shipped 24 [S2] H.

**Idea strategies** [S11] H. Traynor's list, grouped:

| Family | Strategies |
|---|---|
| From the system | Force an interaction; mingle mechanics; enumerate pairs and action sequences; extremes; interesting geometry; invariants; emergent phenomena; gadgets; "things almost happen" |
| From the solver | Force a deduction; teach something; clarify misunderstandings; possible→impossible (undo your last change); impossible→possible |
| From other levels | Turn alternate solutions into separate levels; variations; bisect two levels; jump off other games' levels, with credit and no copying; translate puzzles from other media |
| From outside | Theme, feeling, joke, tropes, doodles, playground levels, computer generation and solvers |

**Number of actions** matters: too many overwhelms, too few lets players repeat moves until something works [S7] H. A "puzzle bible", with one slide per level listing its mechanics, exposes progression gaps [S7] H.

**Interaction catalogue as data.** This is pseudocode, a pattern for the skill [L]:

```text
catalogue[mechanicA × mechanicB] = {
  status: unexplored | playground | drafted | shipped | cut,
  truth:  "one sentence: what this pair reveals",   // Blow's test
  levels: [ids], reasonCut: "...",                   // curation memory
}
coverage = shipped pairs / meaningful pairs           // completeness vs surprise
```

### 7. Difficulty and level ordering

#### 7.1 What makes a level hard

| Axis | Source | Note |
|---|---|---|
| Number of possible solutions: more is easier | GO games via [S5] | H |
| Steps required: more is harder, "too many is tedious" | [S5] | H |
| Options at each moment | [S5] | H |
| Mechanics the level needs | [S5] | H |
| Step complexity, and the *dependency structure* among steps | Pelánek: "two sources of the problem difficulty" [S17] | H |
| Working-memory load, or noise | [S8] | H |
| State-space shape. Grant's generator kept puzzles with "at least one articulation point (a cut vertex in the state-space graph)". | [S2] | H |

Pelánek tested metrics against human solve time for more than 1,700 Sudoku and hundreds of solvers [S17] H. Pearson r with mean solve time (fed-sudoku / sudoku.org.uk):

| Metric | r |
|---|---|
| Backtracking steps | 0.16 / 0.25 |
| Number of givens | 0.25 / 0.27 |
| Simulated annealing | 0.38 / 0.39 |
| Refutation + dependency model (RD) | 0.74 / 0.88 |
| Combined model (SFRD) | 0.84 / 0.95 |

Data sizes: 1,089 fed-sudoku.eu puzzles, with a mean of 131 solvers each, and 731 of 1,331 sudoku.org.uk puzzles, with a mean of 1,307 solvers each. SFRD is a linear model over four computational models of human solving: Serate, Fowler's, refutation sum and dependency. Single models already reach 0.86–0.87 on sudoku.org.uk (Serate, Fowler's) [S17] H (checked in verification).

Lesson: grade puzzles by modelling *human* steps, never by clue count or brute-force solver effort.

**Challenge versus difficulty** [S26] H. Pusey separates challenge (player effort) from difficulty (probability of failure). Her Puzzle Challenge Analysis Tool maps a game's traits to metrics:

- incorrect submissions with feedback;
- actions beyond the minimum;
- time;
- optional puzzles attempted or left incomplete;
- resource efficiency;
- hints used.

Her advice: use two measures, because "two measures is way better than one". Compare puzzles only within one game. Samples were about 12–15 players.

**You can't judge your own difficulty.**

- GMTK: the designer cannot gauge it [S7] H.
- Taylor: you are the expert, so playtest your own levels "with your non-dominant foot"; "if you can't solve it with your feet make it easier" [S8] H.
- Miyamoto's swapped-hands tip, relayed by GMTK [S7] M.

#### 7.2 Ordering

- **Concept constraints** [S19] H:
  - *Prerequisites*: A's first appearance precedes B's.
  - *Corequisites*: B never appears without A.
  - *Concept count* per level.
  - *Concept introduction rate*, so players master one concept before the next.
- **Every level has a job.** Taylor's purposes are teach, reinforce, unique moment and palette cleanser. Cut pointless levels [S8] H.
- **Smooth the curve with operations, not intuition.** Traynor's operations are insert, modify, delete, reorder and optionalize. They "patched up conceptual leaps" and "gave a second chance to learn" [S10] H.
- **No trivial padding.** Hazelden: "I ease you in, but I try to avoid completely trivial puzzles – each one should feel distinct" [S23] H.
- **Puzzles are tiring.** Vary the "parts of the player's brain" used: logic, observation, navigation, memory [S2] H.
- **Split the critical path from optional hard content.** Hazelden uses an easy critical path with harder optional puzzles [S37] M. GMTK made hard content optional and added assists [S7] H.

#### 7.3 Teaching through level design

| Technique | Source |
|---|---|
| Controls by tutorial; mechanics by in-game example | Hazelden [S23] H |
| No text tutorials. Rely on consistency, safe experimentation, trust, show-then-tell, and puzzles that random input cannot solve. Newman's opening screen was iterated until undo/reset was taught by the level itself. | Newman [S30] H |
| The first level of a mechanic forces it, with nothing else around | Teikari [S6] H; Traynor [S10] H |
| Underclued grids isolate one deduction and "teach solving tricks" | Grant [S2] H |
| Mental models: players learn through repetition, progression and watching others (Model Matching Theory, relayed) | Goodwin [S25] M |
| Practice builds expertise: Goodwin became a Dissembler "expert" through its procedurally generated content, not its hand-crafted campaign | [S25] H |
| Don't teach under stress: Islands of Insight's multiplayer modes "added a lot of stress and pressure" and did not ship | Grant [S2] H |
| Remake a level after the discovery draft: GMTK's dad found trap- and herring-filled levels tedious. Remade for "clarity, elegance, and simplicity", they hit the target: stuck 1–2 minutes, then aha. | [S7] H |

#### 7.4 Progression linter (node-tested, [M3])

```js
// Progression lint after Butler et al. (UIST 2013) plus level-purpose rules.
// Each level lists the concepts it uses; rules come from the designer.
'use strict';
function lintProgression(levels, rules) {
  const { prereq = [], coreq = [], maxNew = 1, minReuse = 2 } = rules;
  const introducedAt = new Map(), issues = [];
  levels.forEach((lv, i) => {
    const fresh = lv.uses.filter(c => !introducedAt.has(c));
    if (!lv.idea) issues.push(`${lv.id}: no one-sentence idea`);
    if (fresh.length > maxNew) issues.push(`${lv.id}: introduces ${fresh.length} concepts at once (${fresh.join(', ')})`);
    if (fresh.length && lv.purpose !== 'teach') issues.push(`${lv.id}: new concept '${fresh[0]}' in a level marked '${lv.purpose}' (intended twist?)`);
    for (const [a, b] of prereq) if (fresh.includes(b) && !introducedAt.has(a)) issues.push(`${lv.id}: '${b}' comes before its prerequisite '${a}'`);
    for (const [a, b] of coreq) if (lv.uses.includes(b) && !lv.uses.includes(a)) issues.push(`${lv.id}: '${b}' without its corequisite '${a}'`);
    fresh.forEach(c => introducedAt.set(c, i));
  });
  for (const [c, i] of introducedAt) {
    const reuse = levels.slice(i + 1).filter(l => l.uses.includes(c)).length;
    if (reuse < minReuse) issues.push(`'${c}' (from ${levels[i].id}) is reused in only ${reuse} later level(s)`);
  }
  return issues;
}
```

The self-test covers:

- a clean 5-level push/ice sequence, which returns no issues;
- a bad sequence, which triggers all six warnings.

Warnings are prompts for a designer, not errors: an assumption-breaking level may rely on a consequence of the rules never shown before [S5] H.

### 8. Red herrings

Grant's taxonomy [S1] H, with a verdict for @puzzle [L]:

| Kind | What it is | Verdict |
|---|---|---|
| Dressing | "Needless, non-pertinent decoration" that is salient enough for a solver to take it as pertinent (corrected in verification) | Lower its salience until it is plainly inert |
| Distractor | An affordance you never need. Grant's example: making 35 cents with 10 coins when the quarter isn't needed. He says it is "not a red herring that's going to confuse you". (corrected in verification) | Tolerable in small numbers. Keep teaching levels free of them. |
| Fake/ghost puzzle | Looks like a puzzle, isn't | Avoid |
| Misdirection | Invites a wrong assumption that the solution then breaks | Good when it *is* the idea: the GMTK "assumption" [S5]; Braid's "Hunt" [S4] |
| Dead-end approach | An approach that quickly hits a "negative confirmer" | Fine; it prunes the search |
| Rabbit trail | A long wrong path with no negative confirmer | Worst for novices. Seal it off or add a negative confirmer. |

The rule Grant states in four words: **"match pertinence with salience"** [S1] H.

Supporting rules:

- **Blow:** on adding extra monsters as red herrings, "the game got better and better the more of that stuff that I eliminated" [S3] H.
- **Wilson:** "never intentionally lead a solver down a false path" [S15] H.
- **Koster:** a puzzle like Connections "should have fewer red herrings than the number of mistakes it allows" [S20] H.
- **Nikoli's counterpoint:** experts may "walk straight into a trap", a "mind game between the solver and the puzzle creator" [S13] H. This is misdirection inside valid logic, not decoration.

### 9. Hand-crafted versus procedural

Taylor's spectrum [S8] H:

- **Hand-crafted:** finite, novel and authored, built to deliver insights.
- **Procedural:** infinite, and exercises repeated skills, so it becomes routine.

They are different products.

**Where procedural works.** It works for rule-closed genres where a solver or state-space analysis can measure what makes an instance good, with a curator in the loop. This holds for deduction genres and for some spatial or mechanical ones. (corrected in verification: the earlier text limited this to deduction and optimisation genres)

| Evidence | Source |
|---|---|
| Grant's per-type rating of computer generation in Islands of Insight. **Amazing:** Armillary Rings, Sentinel Stones, Shifting Mosaic. **Great:** Matchbox, Skydrop, Crystal Labyrinth, Rolling Block, Phasic Dial. **Mediocre:** Logic Grid, Pattern Grid, Memory Grid, Morphic Fractal, Match Three. His scale defines Amazing as "better than human puzzles or the key to a new puzzle type". Generation "wasn't wanted or needed for the campaign or sandbox". | [S2] H (slides 106–107, read as images) |
| Tatham's whole collection generates instances. Mines are no-guess; Solo and Towers are graded by technique tier. | [S14] H |
| Procedural instances enable a true fail state and a raised skill ceiling | Segree [S27] H |
| Expertise grows through procedurally generated practice (Dissembler) | [S25] H |
| Solver-based rejection of bad layouts (Koster's suggestion for Word Dad) | [S20] H |
| Grant: "Generate + curate. Underrated combo. If a generator makes 50% great puzzles and 50% garbage, consider NOT improving it." | [S2] H |
| Grant's Shifting Mosaic generator (by Yang Zhong) picks puzzles from a generated library by state-space shape. It wants an articulation point and several movable pieces, "to differentiate obvious moves from key moves". | [S2] H |

**Where it fails.**

| Evidence | Source |
|---|---|
| Logic-grid generators: about 10 rulesets tried, 6–7 "excellent", but they "still required a lot of tweaking and curation", and "Our human puzzle team outperformed the generators!" Logic grids were the game's most successful type, at "about 25% of the puzzles, but a majority of the engagement". They were made by hand with forward design. | [S2] H |
| Generated spot-the-difference "felt like busywork … Got old after 1 or 2" | [S2] H |
| Fractal Match was "a toy that people loved" but "a puzzle that was far less loved". It needed "large manual effort to avoid bad instances". Lesson: "a fun toy is not always a good puzzle". (corrected in verification: the Fractal Match slides do not say it was generated. The generation chart rates a "Morphic Fractal" type, possibly the same one, as Mediocre.) | [S2] H |
| Computer Sudoku lacks "the sense of communication between solver and author"; Kaji's team "thought more about the solving process than the end results" | [S12] H |
| Random *availability* breaks theory-testing: Blue Prince players can't test an idea when the room never appears. Fixes: in-game reference, more control over the draft, more granular goals. | [S9] H |
| "Random object movement is super unfun in most situations … Predictable movement tends to work a lot better" | [S31] H |
| Generated nonograms "just look like random groupings of squares", so there is no picture payoff. One user prefers this, because it forces logic. | [S14] H |
| Content repetition: Kate Compton's "bowls of oatmeal" problem, relayed | [S29] M |

**The hybrid: "artisanal procedurality"** [S29] H.

- Dear Reader combines three layers:
  - a hand-curated substrate (books and snippets);
  - 20+ hand-designed puzzle types;
  - procedural instances.
- A spreadsheet sets the difficulty ramp for each chapter.
- @puzzle's natural shape is the same: hand-designed machine, curated instance library, optional seeded daily.

#### 9.1 Generator techniques

| Technique | Source |
|---|---|
| **Puzzle-up** (place elements, then solve) versus **solution-down** (fix the solution, then justify it). Meet in the middle. For Sokoban-style levels: walls and crates, a bot pushes randomly, then targets go where the crates end up. | [S27] H |
| Incremental change with solver backtracking; binary search on element count (an 8×8 maze starts at 50% walls) | [S27] H |
| Batch, then check the mechanic is used: instrument the solver | [S27] H |
| **Two-solver delta.** Solve with the real rule (no multi-push: 17 moves) and with the rule lifted (1 move). A large gap proves the restriction matters. | [S27] H |
| Forward design for authored deduction puzzles: "Design the puzzle's logical steps in the same order that the solver will experience them". Place a clue, deduce, repeat until unique. | [S2] H; [S1] H |
| Solver as cheese-finder and fuzzer. "A puzzle should be hard for a computer but easy for a human". About 100,000 random puzzles a night for months found bugs; design is "barely in my top three" uses. | [S28] H |
| Intended-solution replays as regression tests; tags like "intro"; per-level files | Hazelden [S22] H |
| Declarative shortcut-free generation with answer set programming (ASP) | [S18] H |

#### 9.2 What the numbers say about blind generation

From [M1] and [M2]:

- Even in a genre this friendly, 16–28% of random 5×5 to 10×10 pictures are ambiguous.
- About 1% are unique but beyond line logic.

A generator without a counter and a technique ladder would ship broken or guess-requiring puzzles at those rates.

#### 9.3 Curation gate (node-tested, [M1][M2])

```js
// Genre-agnostic curation gate for generated puzzles. It never answers "ship":
// it rejects what is provably bad and labels the rest for a human editor.
'use strict';
function curate(puzzle, k) {
  // k.count(p, limit)   -> number of solutions, counting stops at `limit`
  // k.ladder            -> [{ name, solves(p) }], cheapest technique tier first
  // k.intended(p)       -> solution length under the real rules        (optional)
  // k.relaxed(p)        -> solution length with the taught rule lifted (optional)
  const out = { verdict: 'review', notes: [] };
  const n = k.count(puzzle, 2);
  if (n === 0) return { verdict: 'reject', notes: ['no solution'] };
  if (n > 1 && k.requireUnique !== false) return { verdict: 'reject', notes: ['more than one solution'] };
  out.tier = k.ladder.findIndex(t => t.solves(puzzle));          // two-sided grade: solves at T, not at T-1
  if (out.tier < 0) {
    if (k.noGuess !== false) return { verdict: 'reject', notes: ['needs a guess beyond every ladder tier'] };
    out.notes.push('needs guessing: label it, never ship it as a plain level');
  } else out.notes.push('grade: ' + k.ladder[out.tier].name);
  if (k.intended && k.relaxed) {                                   // Segree-style two-solver delta
    const a = k.intended(puzzle), b = k.relaxed(puzzle);
    if (!Number.isFinite(a) || !Number.isFinite(b)) out.notes.push('delta unavailable: a solver returned no solution length');
    else {
      out.delta = a - b;
      if (b >= a * (k.minRatio ?? 0.5)) out.notes.push('the taught restriction barely matters here (delta ' + out.delta + ')');
    }
  }
  return out;
}
```

The tests cover:

- the 4×4 census: 13,174 rejected, 51,234 graded "line logic", 1,128 graded "line logic + one-cell probing";
- Segree's 17-versus-1 delta, which keeps the puzzle; 17 versus 15 is flagged;
- the edge cases for no solution, ambiguity and no-guess.

For production nonogram solvers, use `research/algorithms/shading-region/nonogram.js`.

Verification re-ran this code against an independently written 4×4 nonogram kit and reproduced the census exactly. It also fixed two edge cases (corrected in verification):
- `k.minRatio || 0.5` silently ignored `minRatio: 0`, so it is now `??`;
- a non-finite solution length, such as `Infinity` from a relaxed solver that finds no solution, used to produce a bogus "barely matters" note. It now produces "delta unavailable".

### 10. Playtesting

| Method | Source |
|---|---|
| Video with think-aloud narration. Fresh, non-expert testers; batches of 1–2; full game; watch the whole video before changing anything. "Small bumps → big hurdles". About 15 sessions with no diminishing returns. | Traynor [S10] H |
| Watch, don't listen; test the target audience; restart a level from scratch after the discovery draft | GMTK [S7] H |
| Every puzzle "testsolved twice, independently", plus three experienced editors per puzzle (MIT Mystery Hunt 2014) | Wilson [S15] H |
| "The test-solvers are the unit tests" and editors are the compilers. Build in redundancy so one error doesn't sink a solve; check accessibility (alt text, colourblind palettes). | Chen [S16] H |
| Use two metrics, compare within a game, about 12–15 players | Pusey [S26] H |
| Red flags: "was that right?", repeated impossible actions, and "if people are complaining listen to them" | Taylor [S8] H |
| A solver finds cheese in seconds that a human needs five minutes for. Run nightly random generation as a fuzzer, with invariant checks and regression tests. | Jagriff [S28] H |
| Replays of intended solutions; bug replays become test cases | Hazelden [S22] H |
| Playtest more than other genres | Brown [S5] H |

---

### 11. Design principles (synthesis)

The synthesis is **L**; the tagged sources are H.

1. **One idea per level, written down.** The idea is a true property of the system [S3][S10]. It goes in the level data, and the linter refuses levels without one (§7.4).
2. **Goal obvious, solution hidden.** Players should never search for *what* to do [S5].
3. **Deduction templates: unique and graded.** Every shipped instance has exactly one solution. It is solvable at its labelled technique tier and not at the tier below [S1][S2][S14].
4. **No guessing on the critical path.** Monte Carlo play must not pay off, and randomness never decides outcomes [S3][S24][S25][S31].
5. **Cut every element the solution doesn't mention**, unless it exists to block accidental solving [S8][S15].
6. **Exhaust the interaction matrix, then curate hard.** A system that yields few good levels is a weak system [S6][S10][S11].
7. **Order by concept constraints and level purpose.** Introduce one concept at a time and reinforce it at least twice [S8][S19][S23].
8. **Teach through forced first contact**, never paragraphs [S6][S23][S30].
9. **Red herrings must be fewer than the mistakes allowed**, and salient things must matter [S1][S20]. Koster stated the first rule for Connections-style puzzles; applying it to other genres is an inference [L].
10. **Generate only behind a counter, a quality metric (technique ladder, or state-space checks such as key moves and articulation points) and a human editor** [S2][S12][S27]. Keep levels whose value is a hand-designed idea hand-made. Grant's data show that generation can still excel for some spatial types when a state-space analysis selects the instances [S2]. (corrected in verification)
11. **Protect trust.** One bug, unfair puzzle or reflex test poisons the rest [S1][S8].
12. **Playtest with fresh eyes, before shipping each pack** [S7][S10][S15].

---

### 12. Puzzle critic checklist (36 yes/no questions)

Answer each about the build in front of you. "No" means fix it or justify it in the release notes.

**A. Idea and insight**

1. Can the designer state each level's idea in one sentence, and does the level data record it? [S3][S10]
2. Is each idea a true consequence of the rules, rather than a hidden designer convention? [S3]
3. Does each level hinge on one aha step? Wilson's guide says each puzzle "should have one 'aha' step", and quotes Brume: two is "a stretch", three "a slog". (corrected in verification) [S15]
4. Does each level have a catch, so the obvious approach fails for a visible reason? [S5]
5. Does breaking the player's assumption feel like a revelation, not a trick, with room to experiment around it? [S5]
6. Does the game reach a satisfying ending or payoff? [S1]

**B. Fairness**

7. Is the goal of every level clear before the player starts solving? [S5]
8. Can every level be solved without guessing, at its labelled tier? [S13][S14]
9. Does random input or Monte Carlo undo-spamming *fail* to solve the key levels? [S3][S24][S30]
10. Are impossible actions visibly impossible, with feedback on why? [S5][S7]
11. Is every outcome deterministic? Any randomness must be cosmetic or fixed by a seed before play. [S9][S31]
12. Is the build free of bugs that could make a correct line of thought fail? [S1][S8]

**C. Uniqueness and shortcuts**

13. For deduction templates: does a solution counter confirm exactly one solution for every shipped instance? [S1][S2]
14. Does a technique ladder grade each instance as solvable at tier T and not at T−1? [S14][S17]
15. For spatial and physical levels: has a solver or a tester searched for shortcut solutions, and have they been blocked or turned into separate levels? [S11][S18][S22][S28]
16. Where a level teaches a restriction, does the two-solver delta show that the restriction actually matters? [S27]

**D. Elegance and clarity**

17. Is every element on screen mentioned in the level's solution, or there on purpose to block accidental solving? [S8]
18. Is the step count short enough to avoid tedium, given the idea being shown? [S5][S10]
19. Is the number of available actions neither overwhelming nor so small that brute repetition works? [S7]
20. Does the ruleset show richness, orthogonality and a strong boundary? [S3]
21. Is information that doesn't matter (such as order) presented neutrally, for example alphabetised? [S15]
22. Does the level read clearly in light and dark themes, at 360 px, without relying on colour alone? [S16][L]

**E. Progression and teaching**

23. Does every level have a stated purpose (teach, reinforce, twist, breather or exam), with no padding? [S8][S23]
24. Are prerequisites and corequisites respected, with at most one new concept per teaching level? [S19]
25. Is each concept reused at least twice after it is introduced? [S8][S19]
26. Is each mechanic introduced by a level that forces it, with nothing else to distract? [S6][S23]
27. Does the game teach without text tutorials, except for controls? [S23][S30]
28. Is hard content optional or separated from the critical path? [S7][S37]
29. Does the game vary the kind of thinking it asks for, so it doesn't tire one skill? [S2]

**F. Red herrings**

30. Are there fewer red herrings than the mistakes the puzzle allows, and does every salient element matter? [S1][S20]
31. Does every tempting dead end produce a quick negative confirmer, so there are no long rabbit trails? [S1][S15]

**G. Procedural content (if any)**

32. Does every generated instance pass the curation gate (count, ladder, delta), and has a human reviewed the shipped set? [S2][S27]
33. Is generation limited to puzzle types where a solver or state-space metric can tell good instances from bad, with levels built around a hand-designed idea kept hand-made? (corrected in verification) [S2][S12]

**H. Evidence**

34. Have at least two fresh, non-expert players played the full build while someone watched, without help? [S7][S10][S15]
35. Was each level's difficulty judged by players, by at least two measures, and not by the designer? [S7][S8][S26]
36. Do intended-solution replays or solver runs pass as regression tests on this build? [S22][S28]

---

## Implications for @puzzle

**Do**

- **Ship templates as a machine plus curated instances** [S20][S29]:
  - a hand-designed ruleset;
  - a hand-checked level pack;
  - optionally, a seeded daily that passed the curation gate.
- **Keep a manifest per level**: `{id, idea, purpose, uses[], tier, solutionLength, intendedReplay}`. Run `lintProgression` and `curate` in development, never in the page.
- **Always offer undo and restart.** Experimentation-heavy puzzles need them [S24]. Grant's team put "lots of effort" into UI such as "dragging, undo, restart" [S2].
- **Offer hints that show where to look, not how.** Islands of Insight's Foresight hint does exactly this:
  - it records a human tester's solve order;
  - a hint highlights the earliest unfilled step, or the earliest mistake.

  Players "liked that it just showed them where to look rather than how to make progress", and the team did not have to detect or explain solving steps [S2] H. It suits an offline artifact: store the order in the level data.

  Grant also lists drawbacks (added in verification) [S2] H:
  - it "requires a puzzle type where progress is entered as you go" and a logical solution path;
  - "players were reluctant to ask for hints";
  - "a 'check my work so far' would have been better for many".

  So offer a check-my-work button next to the where-to-look hint.
- **Design for watching and quick sessions.** Grant's audience-first rules are: "Obvious goals", "No intransparencies", "Visible progress", "Rules on screen when needed" and "Lots of easy & fast content" [S2] H (added in verification). They fit a shareable gallery artifact.
- **Make impossibility and success unmistakable**, using in-page feedback, since `alert` and `confirm` are unavailable. Win states must be explicit, never "was that right?" [S8].
- **Credit inspirations** when a level jumps off another game's idea. Never copy a level [S11].

**Don't**

- **Don't add randomness to rules or outcomes**, or time pressure by default, in teaching levels [S2][S31].
- **Don't put distractor sprites in levels**, or build "many items" levels to look hard [S3][S7].
- **Don't generate levels whose point is a hand-designed idea**, and don't ship a generator's output unread [S2][S12]. Generated instances are fine for a type when a metric can select good ones (corrected in verification).
- **Don't use trademarked genre names** (Sudoku in Japan, Picross, Sokoban in Japan) in titles or metadata. See `research/atlas/logic-math.md` and `research/atlas/board-card-classics.md`.

**Patterns**

- **Daily deduction:** pick by date seed from a pre-generated, pre-reviewed library rather than generating live [S2][L]. Players then never see an unreviewed puzzle.
- **Teaching opener:** the first screen forces one interaction. Failure is safe, and undo/reset is taught by the level [S30].
- **Optional "hard" shelf:** the critical path stays approachable; a separate set stretches experts [S7][S37].

---

## Open questions

1. **Blocked sources.** These hosts could not be reached from this environment, and no network change was requested:
   - jesperjuul.net (Juul's essays; connection closed);
   - cms.mit.edu (DNS);
   - web.archive.org (no response);
   - thinkygames.com (Cloudflare challenge);
   - puzzles.wiki (bot challenge).

   Juul's own texts and the ThinkyCon talk pages are therefore read only through reviews and videos. The claim that players rated games higher after failing once is a search snippet only, and is not used.
2. **Scott Kim's essay "What is a puzzle?"** and his remark "To design a good puzzle, first build a good toy" were seen only as snippets. They are not used.
3. **Lavelle's design essays** (increpare.com has no searchable API) and the Butler et al. CHI 2015 A/B study (the PDF returned HTML) were not read.
4. **No validated in-game metric for "aha" exists** in the sources. Pusey measures challenge, not insight. A sandboxed artifact has no telemetry, so how should @puzzle collect playtest evidence beyond watched sessions?
5. ~~Taylor's talk year is unconfirmed.~~ Resolved in verification: GDC Vault lists "Puzzle Game Magic Secrets" (Brett Taylor, My Dog Zorro) under GDC 2019 [S8].
6. **Does Pelánek's finding carry over?** The finding is that modelled human steps beat clue counts for grading. It was tested on Sudoku only. Applying it to other @puzzle genres is an assumption [S17].
7. **How many playtests are enough** for a 20-level artifact pack? Traynor's ~15 full-game sessions were for a 364-puzzle commercial game.

---

## Sources

- [S1] Elyot Grant, "30 Puzzle Design Lessons, Extended Director's Cut", Parts 1–3. Part 1 was uploaded 2021-09-02. It extends the GDC 2021 talk "30 Puzzle Design Lessons From The World's Greatest Puzzle Communities" (gdcvault.com/play/1027306) — https://www.youtube.com/watch?v=oCHciE9CYfA ; https://www.youtube.com/watch?v=iUi2vMZajco ; https://www.youtube.com/watch?v=zsbfkMuaUxs — eureka, sparkle and chaff, aporia, trust, red herrings, salience, forward design, uniqueness — read: full (captions; parts 2–3 read selectively)
- [S2] Elyot Grant, "Designing 10,000 handcrafted puzzles for Islands of Insight", GDC 2025 slides — https://media.gdcvault.com/gdc2025/Slides/Grant_Elyot_Designing+10%2C000+Puzzles.pdf — 27 designers; ~45 types prototyped, 24 shipped; Eureka density; "one solution … logic alone"; forward design; Foresight hints; underclued grids; generate + curate; generators versus humans; stress — read: full
- [S3] Jonathan Blow & Marc ten Bosch, "Designing to Reveal the Nature of the Universe", IndieCade 2011. The video was uploaded 2011-10-24; the summary post is dated 2011-11-03 — https://www.youtube.com/watch?v=OGSeLSmOALU ; https://marctenbosch.com/news/?p=181 — eight virtues; truth over hardness; brute force; "mother nature"; cutting red herrings; surprise — read: full (captions)
- [S4] Game Maker's Toolkit (Mark Brown), "How Jonathan Blow Designs a Puzzle", 2016-03-09 — https://www.youtube.com/watch?v=2zK8ItePe3Y — misdirection ("Hunt"), curation, Blow quote relayed from Gamasutra — read: full
- [S5] Game Maker's Toolkit, "What Makes a Good Puzzle?", 2018-03-14 — https://www.youtube.com/watch?v=zsjC6fa_YBg — goal, catch, assumption, revelation; GO difficulty criteria; clear feedback; playtesting — read: full
- [S6] Game Maker's Toolkit, "How Baba Is You Makes Brain Busting Puzzles", 2019-12-09 — https://www.youtube.com/watch?v=7zLwa4bztWs — Teikari's reverse engineering; restrictions; exhaustive interactions; about 219 levels; cut mechanics — read: full
- [S7] Game Maker's Toolkit, "Developing" episodes on the GMTK puzzle game: 2023-02-03 and 2023-04-03 — https://www.youtube.com/watch?v=akeVPZLZejY ; https://www.youtube.com/watch?v=2G84mU3WPaE — puzzle matrix; number of actions; blocking mechanics; puzzle bible; dad playtest; relayed tips; optional content — read: full (captions)
- [S8] Brett Taylor (My Dog Zorro), "Puzzle Game Magic Secrets", GDC 2019 (per GDC Vault, https://www.gdcvault.com/play/1026440/), uploaded by the GDC channel 2022-01-12 — https://www.youtube.com/watch?v=B36_OL1ZXVM — noise; working memory; seven lessons; hand-crafted versus procedural spectrum — read: full (captions)
- [S9] Game Maker's Toolkit, "Blue Prince: Can a random puzzle game actually work?", 2025-05-08 — https://www.youtube.com/watch?v=9K7zYN6_-2I — randomness versus theory-testing; fixes — read: full
- [S10] Patrick Traynor, "System-Centric Puzzle Design in Patrick's Parabox", GDC 2024 slides — https://media.gdcvault.com/gdc2024/Slides/GDC+slide+presentations/Traynor_Patrick_SystemCentricPuzzle.pdf — showcase not stump; smoothing operations; video playtesting (~15 sessions); force an interaction; 364 shipped / 600+ drafts — read: full
- [S11] Patrick Traynor, "Puzzle Level Idea Strategies", 2022-07-14 — https://cwpat.me/misc/puzzle-level-idea-strategies/ — idea-generation strategies — read: full
- [S12] Nikoli, "Why hand made" (Nobuhiko Kanamoto; Maki Kaji) — https://www.nikoli.co.jp/en/?p=24258 — "sense of communication between solver and author"; solving process; symmetry — read: full
- [S13] Nikoli, "Puzzles" and "Sudoku" pages — https://www.nikoli.co.jp/en/puzzles/ ; https://www.nikoli.co.jp/en/puzzles/sudoku/ — no complicated hypothesis; "not computer generated clones"; traps; the Japanese Sudoku trademark; 1984 introduction — read: full
- [S14] Simon Tatham, Portable Puzzle Collection manual: Mines, Solo, Towers and Pattern chapters — https://www.chiark.greenend.org.uk/~sgtatham/puzzles/doc/ — no-guess Mines; Unreasonable needs a guess (Solo) or backtracking (Towers) while staying unique; random-grouping nonograms — read: full (those chapters)
- [S15] David Wilson, "Introduction to Writing Good Puzzle Hunt Puzzles", v1.0, 2014-02-24 — https://www.mit.edu/~dwilson/puzzles/puzzlewriting.html — obfuscation versus difficulty; no false paths; aha count; alphabetise; edit easier; testsolved twice; three editors — read: full
- [S16] Evan Chen, "Some puzzle-writing thoughts from an amateur", 2021-02-18 — https://blog.evanchen.cc/puzzle-writing/ — mechanical versus aesthetic; thematic confirmation; redundancy; testsolvers as unit tests; accessibility — read: full
- [S17] Radek Pelánek, "Difficulty Rating of Sudoku Puzzles: An Overview and Evaluation", arXiv:1403.7373 (2014) — https://arxiv.org/abs/1403.7373 — two sources of difficulty; Table 3 correlations — read: full
- [S18] Adam M. Smith, Eric Butler, Zoran Popović, "Quantifying over Play: Constraining Undesirable Solutions in Puzzle Design", FDG 2013 — https://adamsmith.as/papers/fdg2013_shortcuts.pdf — shortcut solutions; NP^NP-complete; ASP — read: full
- [S19] Eric Butler, Adam M. Smith, Yun-En Liu, Zoran Popović, "A Mixed-Initiative Tool for Designing Level Progressions in Games", UIST 2013 — https://grail.cs.washington.edu/wp-content/uploads/2015/08/butler2013amt.pdf — prerequisites, corequisites, concept count, introduction rate — read: full
- [S20] Raph Koster, "Why NYT's Connections makes you feel bad", 2023-09-02 — https://www.raphkoster.com/2023/09/02/why-nyts-connections-makes-you-feel-bad/ — puzzle as machine versus instance; guesses punished; red herrings below mistakes allowed; solver-based rejection — read: full
- [S21] Raph Koster, "A Theory of Fun 10 Years Later", GDC Online 2012 slides — http://www.raphkoster.com/gaming/gdco12/Koster_Raph_Theory_Fun_10.pdf — "learning is the drug"; puzzle versus toy (after Costikyan) — read: full
- [S22] Alan Hazelden, ThinkyCon 2024 talk on editor tooling for A Monster's Expedition — https://www.youtube.com/watch?v=98tmqN0bUGc — PuzzleScript prototypes; solution replays as regression tests; tags; markers against unintended solutions — read: full (captions)
- [S23] Joel Goodwin, "The Developers Who Won't Hold Your Hand", Electron Dance, 2018-06-20 — https://www.electrondance.com/developers-wont-hold-hand/ — Hazelden interview quotes on easing in and on tutorials versus in-game examples — read: full
- [S24] Joel Goodwin, "The Monte Carlo Player", Electron Dance, 2018-11-13 — https://www.electrondance.com/the-monte-carlo-player/ — guessing without insight; undo's trade-off; Echoplex time limit — read: full
- [S25] Joel Goodwin, "Dead in the Water", Electron Dance, 2018-12-13 — https://www.electrondance.com/dead-in-the-water/ — "camouflaged failure"; frustration bias; Model Matching Theory (relayed); Dissembler practice; Martens et al. progression generation (relayed) — read: full
- [S26] Meg Pusey, "Playtesting for better puzzles - measuring challenge", ThinkyCon 2024, uploaded 2024-04-09 — https://www.youtube.com/watch?v=29pvSwgydGs — challenge versus difficulty; metrics; two measures; 12–15 players — read: full (captions)
- [S27] Jonah Segree, "The Case for Procedural Generation", ThinkyCon 2024, uploaded 2024-04-11 — https://www.youtube.com/watch?v=xqmTp20juZk — true fail state; skill ceiling; puzzle-up/solution-down; binary search; mechanic checks; two-solver delta — read: full (captions)
- [S28] Jagriff, ThinkyCon 2025 talk on using a puzzle solver — https://www.youtube.com/watch?v=nBBbpU7Xxlw — hard for computer, easy for human; cheese finding; about 100,000 puzzles a night as a fuzzer; design "barely top three" — read: full (captions)
- [S29] Alexander King, "Artisanal Procedurality", ThinkyCon 2024, uploaded 2024-04-11 — https://www.youtube.com/watch?v=AnnQ5nfDpMQ — handcrafted substrate, designed types, procedural instances; difficulty spreadsheet; "bowls of oatmeal" relayed — read: full (captions)
- [S30] Jason Newman, "Say no to text based tutorials", ThinkyCon 2024 — https://www.youtube.com/watch?v=tjE4WxaOktQ — consistency, safe experimentation, trust, show and tell; puzzles not solvable by random input; iterated opening screen — read: full (captions)
- [S31] Stephen Lavelle (increpare), PuzzleScript documentation, "Randomness" — https://www.puzzlescript.net/Documentation/randomness.html — "random object movement is super unfun"; predictable movement — read: full
- [S32] Scott Kim, "The art of puzzles", TED. Recorded at EG on 2008-12-11; published 2009-12-04 — https://www.ted.com/talks/scott_kim_the_art_of_puzzles — definition of a puzzle; more than one right answer; puzzles versus toys and games; a small form — read: full (transcript)
- [S33] Charline Foch & Ben Kirman, "'The game doesn't judge you': game designers' perspectives on implementing failure in video games", FDG 2022 (accepted version) — https://eprints.whiterose.ac.uk/id/eprint/192938/ — 13 designer interviews; responsibility for failure (citing Juul) — read: full
- [S34] Despoina N. Feleki, review of Jesper Juul's *The Art of Failure*, MATLIT 4.2 (2016) — https://impactum-journals.uc.pt/matlit/article/download/2182-8830_4-2_16/2229?inline=1 — the three-part paradox of failure; smaller punishments make failure personal — read: full (review; Juul's book not read)
- [S35] Chris Kerr, "Puzzmo co-creator Zach Gage on building newspaper games that can last forever", Game Developer, 2023-11-09 — https://www.gamedeveloper.com/design/puzzmo-co-creator-zach-gage-on-building-newspaper-games-that-can-last-forever — sandbox puzzles that "shun unique solutions"; contrast with The Witness — read: full (design section only)
- [S36] Game Maker's Toolkit, "Puzzle Solving... or Problem Solving?", 2015-06-18 — https://www.youtube.com/watch?v=w1_zmx-wU0U — Zachtronics open-ended problems; histograms; Barth's process — read: full
- [S37] DialogBoxLive 90, "Two Puzzle Game Designers Talking w/ Alan Hazelden", 2019-09-22 — https://www.youtube.com/watch?v=PiXjZkPOb2c — easy critical path plus optional harder puzzles; volume of levels made — read: full (auto-captions, M)
- [S38] Simon Tatham, `solo.c` from the Portable Puzzle Collection. Read via the Rockbox mirror, because git.tartarus.org returned 403 — https://raw.githubusercontent.com/Rockbox/rockbox/master/apps/plugins/puzzles/src/solo.c — the recursive solver distinguishes `DIFF_RECURSIVE` (exactly one solution) from `DIFF_AMBIGUOUS`; difficulty labels — read: relevant functions (added in verification)

---

## Gaps

Compared against the brief. Each item is listed here and not researched in verification.

- **Stephen Lavelle / increpare's design writing.** The brief names Lavelle, but the report draws only on the PuzzleScript "Randomness" doc page [S31]. His essays and talks on puzzle design are not covered (Open question 3).
- **Jesper Juul on failure.** This is read only through a book review [S34] and a citing paper [S33]. Neither *The Art of Failure* nor Juul's essays were read, because jesperjuul.net was unreachable.
- **Scott Kim's puzzle-design writing.** Only the 2008 TED talk is used [S32]. His design essays (e.g. "What is a puzzle?") and his toy-first design advice were seen only as snippets.
- **Thinky-games community articles.** These are covered through ThinkyCon talks (S22, S26–S30). thinkygames.com articles were blocked, so the community's written pieces are missing.

## Verification log

Adversarial check on 2026-12-10. Primary sources were re-fetched independently where reachable. YouTube now blocks caption downloads from this environment ("Sign in to confirm you're not a bot"), so talk claims were checked against the caption tracks saved earlier this session (`/tmp/claude-0/s/745098434361/scratchpad/tx/*.vtt`). Those files are the talks' own caption tracks, read in full around each quote.

| # | Claim | Verdict | Sources used |
|---|---|---|---|
| 1 | Pelánek Table 3: givens 0.25/0.27, backtracking 0.16/0.25, RD 0.74/0.88, SFRD 0.84/0.95 | **Confirmed**. Added data sizes and SFRD's composition. | arXiv:1403.7373 PDF, Table 3 and §4 [S17] |
| 2 | Smith, Butler & Popović: "critically sensitive to the presence of alternative solutions"; NP^NP-complete | **Confirmed** (abstract and contributions; context is Refraction 2) | FDG 2013 PDF [S18] |
| 3 | Grant GDC 2025: 10,000+ puzzles, 27 designers; ~45 prototyped, 24 shipped; logic grids ~25% of puzzles but a majority of engagement; "human puzzle team outperformed the generators!"; 50/50 generator advice | **Confirmed** as quotes. **Corrected:** TL;DR 11, §9, principle 10, checklist 33 and "Don't". The report had used the logic-grid quote as evidence that generation fails for *insight* puzzles. The slides rate generation "Mediocre" for logic grids and "Amazing/Great" for eight spatial or mechanical types. Also corrected: Fractal Match is not described as generated. Added: the Foresight drawbacks and the audience-first rules. | GDC 2025 slides PDF, text plus rendered slide 107 [S2] |
| 4 | Traynor GDC 2024: 364 shipped / 600+ drafts; ~15 narrated full-game playtests, "Did not reach diminishing returns!" | **Confirmed** | GDC 2024 slides PDF [S10] |
| 5 | Tatham: Mines "never need to guess"; Towers Unreasonable backtracking "but the solution should still be unique"; Solo Unreasonable needs guess + backtrack | **Confirmed.** Clarified that Solo's uniqueness comes from source code, not the manual, and that Mines' guarantee is a default option. | Tatham manual chapters 7, 11, 10, 31 [S14]; `solo.c` [S38] |
| 6 | Wilson: 2014 Hunt, three experienced editors per puzzle, "testsolved twice, independently" | **Confirmed.** Also fixed checklist Q3: Wilson says "one 'aha' step", not "at most two". | mit.edu guide v1.0 [S15] |
| 7 | Koster: "fewer red herrings than the number of mistakes it allows" | **Confirmed** (dated 2023-09-02 via the WordPress API). Scoped: Koster said it of Connections-style puzzles, so the generalisation is marked [L]. | raphkoster.com post via WP REST API [S20] |
| 8 | Blow & ten Bosch's eight virtues | **Confirmed** from the captions (recap: "...completeness surprise light contrivance strength of boundary compatibility orthogonality and generosity"; richness is the "richest space" step). The summary post does not list them. | IndieCade 2011 captions [S3]; marctenbosch.com post |
| 9 | GMTK 2018: GO games use four criteria | **Confirmed** verbatim | GMTK captions [S5] |
| 10 | [M1] 4×4 census 13,174 / 51,234 / 1,128 | **Confirmed** by an independent re-implementation (own line solver and probing). It gave 13,174 ambiguous (10,100 with exactly two solutions), 51,234 line-solvable, 1,128 probe-solvable and 0 deeper. The report's `curate` reproduces this with an independent kit. | node 22 re-run (scratch `vf-design/scripts/census4.js`, `test_report_code.js`) |
| 11 | Nikoli: "Sudoku" a registered trademark in Japan; Kanamoto on "the sense of communication between solver and author" | **Confirmed**. Also confirmed: Kaji's symmetry "beautiful idea", "complicated hypothesis" and the "mind game" trap passage. | nikoli.co.jp "Why hand made", "Puzzles", "Sudoku" [S12][S13] |
| 12 | Taylor: noise is anything "that occupies the player's working memory but it doesn't contribute to the puzzle" | **Confirmed** verbatim. Talk year resolved: GDC 2019. | Captions [S8]; GDC Vault 1026440 |
| 13 | [M2] random 55% fill ambiguity rates | **Confirmed within sampling error** by an independent re-sample. Added a ± note. | node re-run (`random_nono.js`) |
| 14 | `curate` / `lintProgression` code | **Confirmed working** (clean sequence gives no issues; the bad sequence triggers all six warning kinds). **Corrected** two edge cases in `curate` (`??`, non-finite lengths). | node 22 tests |
| 15 | Grant 2021: "I advocate uniqueness"; "soundness and completeness meeting together"; red-herring taxonomy; "match pertinence with salience" | **Confirmed**. **Corrected** the dressing and distractor definitions to match Grant's wording. | Grant 2021 captions [S1] |
| 16 | Segree: true fail state; 17-move vs 1-move two-solver delta; 50% walls binary search | **Confirmed** | ThinkyCon 2024 captions [S27] |
| 17 | Jagriff: "hard for a computer but easy for a human"; ~100,000 a night for months; bug hunting; design "barely in my top three" | **Confirmed** | ThinkyCon 2025 captions [S28] |
| 18 | Butler et al.: prerequisites, corequisites, concept count, introduction rate | **Confirmed** (definitions match the linter's semantics) | UIST 2013 PDF [S19] |
| 19 | Teikari's "reverse engineering"; ~219 levels; exhaustive interactions quote | **Confirmed** | GMTK captions [S6] |
| 20 | Pusey: two measures "way better than one"; ~12–15 players; compare only within a game | **Confirmed** | ThinkyCon captions [S26] |
| 21 | Kim's TED definition; Koster's "learning is the drug" and Costikyan puzzle/toy/game | **Confirmed** (Koster slides read as rendered images) | ted.com transcript [S32]; GDC Online 2012 slides [S21] |
| 22 | Foch & Kirman 13 interviews; Juul paradox via Feleki; Gage "shun unique solutions" | **Confirmed**, except that **"shun unique solutions" is corrected** to the interviewer's phrase, not Gage's | WRRO PDF [S33]; MATLIT review [S34]; Game Developer [S35] |
| 23 | Hazelden: X markers against unintended solutions, replay test cases; "I ease you in…"; tutorials vs in-game examples | **Confirmed** | ThinkyCon 2024 captions [S22]; Electron Dance [S23] |
| 24 | Electron Dance "camouflaged failure", Dissembler expertise; Lavelle "super unfun"; Chen's "unit tests"; Traynor strategies | **Confirmed** | [S25][S24][S31][S16][S11] |

Unverifiable in this pass:
- Talk claims that depend on wording, where the captions are auto-generated, keep the author's M/H grades (Blow's "richness" is garbled in the captions).
- No claim was found to rest only on a snippet.
