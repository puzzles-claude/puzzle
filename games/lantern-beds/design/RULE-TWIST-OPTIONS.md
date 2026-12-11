# Lantern Beds: three rule twists (design probe)

This is a probe only, and nothing shipped changed. Blind round 2 called the game "Queens with lanterns". Each twist below tries to make light and moths part of the solving. The prototypes and logs are in scratch (see the end of this note).

| | 1 Moth flowers | 2 Big beds | 3 Moth beds |
|---|---|---|---|
| New element | Numbered flower squares | Beds labelled 1–3 | Each bed shows its moth count |
| Board | N×N, N beds, plus flowers | N×N, fewer beds than N | N×N, 3 to N−1 beds |
| Likely stranger verdict | Queens-like, with a twist | Star Battle-like | Its own puzzle |
| Unique at 5/6/8/10 | 30/30/30/20 | 30/30/30/20 | 30/30/30/20 |
| Needs the new rule | 23/30/30/20 | 14/15/24/20 | all |
| Gen p50, 8×8 / 10×10 | 2 / 85 ms | 6 / 114 ms | 30 / 529 ms |
| All four weather lanes | yes | yes | no Thundery (T4) |
| Bytes added (est.) | +9.9 KB | +8.5 KB | +9.9 KB |
| Rank | **1** | 3 | 2 |

## Twist 1: Moth flowers (recommended)

**Hook (12 words).** One lantern to every row, column and bed. Flowers count the light.

**Rule (33 words).** Light one lantern in every row, column and bed. Lanterns never touch, not even at a corner. A flower holds no lantern; its number counts the lanterns in the eight squares around it.

**Why it fits.** Moths come to flowers that stand in the light, so a flower's number is the moths it will draw. Gran's notes can name the plant ("the primrose by the gate had two"). Lanes keep their sizes and tiers. The flower median is 2 at 6×6 and 3 at 8×8.

**Engine.**
- *Solver.* One generic model replaces the shipped geometry, traceSolve and countSolutions. A unit is {cells, lo, hi}, so a flower is a unit over its 8 neighbours.
- *New techniques.* Dark flower, full flower and fill (T1–2); flower confine (T2); crowd and short (T3 attacks); flower trial (T5).
- *Generator.* Run the shipped `attempt()` without repair. Add flowers greedily until the capped trace solves, then remove the spares.
- *SPEC.* The puzzle and share code gain `flowers: [[r,c,v]…]`.
- *CONFIG.* New hook, rule and howTo; ten hint templates; a flower range per lane.

Sample hints:
- "The flower at row 3, column 4 shows 0: no lantern may touch it. Dot round it." (77 characters)
- "Columns 3 and 5 both light the flower at row 4, column 4. Dot their other squares." (82)
- "A lantern at row 2, column 6 leaves the flower at row 3, column 5 short. Dot it." (80)

**Prototype.**
- Generation p50/p95 by size: 5×5 0.4/3.6 ms, 6×6 0.4/1.5 ms, 8×8 2.1/3.6 ms, 10×10 85/416 ms. Never more than 2 attempts.
- Flower median: 1, 2, 3 and 5.
- With beds alone, typical boards have 4, 13, 218 and 5,692 answers. With flowers read as plain dots, 103 of 110 boards still have more than one answer. So the numbers carry the logic.
- Flower steps are 11%, 16%, 23% and 40% of the hint trace.
- 8×8 tiers, T1 to T5: 0/5/18/5/2. No trial is needed at 5×5 or 6×6.
- Lane attempts p95: Still 1, Warm 2, Thundery 17, New moon 39.

**Risks.**
- There are two clue types to scan.
- Newcomers must learn that a flower square never holds a lantern.
- Counts are mostly 0–2.
- Hint lines get long because they carry two coordinates.
- The board stays N×N with N regions.

The story cost is low: flower lines in about 8 of the 35 notes. Tutorials: *First light* (one flower decides), *Dark flower*, *Two moths*, *Flower and row*, *First garden*.

## Twist 2: Big beds

**Hook.** One lantern to every row and column. Each bed takes its number.

**Rule (29 words).** Light one lantern in every row and column. Lanterns never touch, not even at a corner. Each bed's label says how many lanterns it takes: one, two or three.

**Why it fits.** Gran's big beds need more light. But the label counts lanterns, not moths.

**Engine.**
- *Model.* A bed's lo and hi equal its quota.
- *Generator.* Merge neighbouring beds of a unique `attempt()` garden, up to a quota of 3. Repair after each merge.
- *New techniques.* Bed fill, bed rows, bed short, and bed sum (a pigeonhole over the quotas).

Sample hints:
- "Bed D needs 2 and fits only in rows 3 and 5. Dot the rest of those rows." (72)
- "A lantern at row 4, column 2 would leave bed D no room for its 2. Dot it." (73)
- "Beds A and C take 3, all inside rows 1–3. Dot the rest of those rows." (69)

**Prototype.**
- Generation p50/p95: 0.4/2.0, 0.9/4.2, 6.4/28.1 and 114/333 ms. At 10×10 the median is 22 attempts.
- Bed count by size: 3; 3–4; 4–6; 5–7.
- Boards that need the numbers: 14, 15, 24 and 20. Without them a second answer exists.
- 8×8 tiers: 0/1/19/7/3. Thundery lane attempts p95: 109.

**Risks.**
- The theme is the thinnest of the three.
- Experts will name Star Battle.
- At 5–6 the numbers are often decoration.

It is the cheapest to teach: *a 2-bed*, *a full bed*, *bed rows*, *a sum*, *First garden*.

## Twist 3: Moth beds

**Hook.** One lantern to every row and column. Each bed counts its moths.

**Rule (33 words).** Light one lantern in every row and column. Lanterns never touch, not even at a corner. A bed's number counts its moths: the lanterns standing in the bed or touching it, corners too.

**Why it fits.** It fits the world best. Light spills over the bed wall and the moths follow it.

**Engine.**
- *Model.* A bed is a unit over itself plus its touching ring. There is no one-per-bed rule.
- *Generator.* Grow K beds from random seeds, then hill-climb their borders until the answer is unique.
- *New techniques.* Dark bed, full bed, rows that must light, over and short, moth confine, moth trial.

Sample hints:
- "Bed C counts no moths: no lantern in it or touching it. Dot all round it." (73)
- "The lanterns of rows 3 and 4 must light bed B. Dot their other squares." (71)
- "A lantern at row 2, column 5 would bring bed D one moth too many. Dot it." (73)

**Prototype.**
- Generation p50/p95: 0.8/2.9, 1.9/5.6, 30/91 and 529/2,395 ms.
- Every board needs the moth rule. Moth steps are 34–49% of each trace.
- 8×8 tiers: 0/3/2/0/25.
- The Thundery lane is infeasible: p95 807 attempts and 11.6 s. Only rows and columns partition the board, so pigeonhole rarely fires.

**Risks.**
- Players need a new mental model of light spilling past a wall.
- 60–90% of boards need trial.
- A T4 lane needs a new *overlap* technique, which is unproven and costs +0.8 KB.
- JUDGE §4 rejects moth counts that contradict the note. Board counts beside the tally invite that, so all 35 tallies would need reframing.
- Its tutorials are the hardest.

## Bytes

The game part is 136.4 of 138 KiB, so headroom is about 1.7 KB. Sizes are compacted.

| Piece | Bytes |
|---|---|
| Generic solver, net of shipped | +1,562, plus about 500 for decidedBy and the trial chain |
| Generator, twists 1 / 2 / 3 | 3,013 / 2,179 / 2,024 |
| hintX for one twist | about 1,750 |
| Hint templates, twists 1 / 2 / 3 | 828 / 359 / 783 |
| UI drawing and met/over state | about 1,500 |
| Cut: maker auto-repair | −6,522 |
| Cut: Lantern/Dot switch | −1,743 |
| Cut: Mon–Sun strip | −2,221 |

Every twist needs the repair cut.
- **Twist 1** also needs a flower suggestion in place of the repair (+600 B), plus both other cuts. That leaves about 1.4 KB.
- **Twist 2** needs only the switch cut as well, and also leaves about 1.4 KB.
- **Twist 3** with the overlap technique needs all three cuts.

## Ranking and recommendation

1. **Moth flowers.** It is the fairest: every board is unique, and there is no trial at 5–6. It hits all four lanes, generates fastest and reuses the most. It is also the gentlest for newcomers. Every flower is a spot where moths gather, so the theme acts during the solve.
2. **Moth beds.** It is the most original and the most thematic. But it leans on trial, has no T4 lane and clashes with the tallies. Keep it as the fallback if round 3 still says "strong".
3. **Big beds.** It is easy to teach, but the theme is thin and it reads as Star Battle.

**Build plan for moth flowers: about 20–28 hours.**

| Area | Hours | Work |
|---|---|---|
| Engine | 6–8 | Port traceX and countX, keeping parity tests (the probe matched 800/800). Add genFlowers and lane ranges. Add the flower suggestion. Regenerate POOL. |
| Tests | 3–4 | Permutation uniqueness, needs-flowers, hint length ≤ 88, lane hit rates |
| Content | 2–3 | Five tutorials, about 8 note lines, rule text |
| UI | 4–5 | Flower cell (untappable), met/over tint, hint outline. Cut the switch. |
| Bytes | 1–2 | Cut the strip, then measure |
| QA | 4–6 | Critic pass, shots, blind round 3 |

## Cheap non-rule changes

- **Lead with the moth tally.** The card and share line open with the note's tally ("37 moths came"), and time moves to the small stats. Net about 0 B.
- **Drop the Lantern/Dot switch** (−1.7 KB). Tap lights; long-press or right-click dots; dragging paints dots. Core input already has these. Do not use a tap-cycle (empty → dot → lantern): that is Queens' own input.
- **Replace the Mon–Sun strip** (−2.2 KB) with one line, such as "Gran's book, night 12" or the weather word.
- **Change the card stats** to moths · flowers · hints, not time · hints.

## Files

All scratch paths are under `/tmp/claude-0/s/745098434361/scratchpad/lantern-twist/`.
- `engine.js`: the shipped engine plus `twist-src.js`.
- `logs/verify.txt`: generic and shipped engines match on 800 boards.
- `logs/run.txt`: 330 boards, each unique under countX and under an independent filter over all non-touching permutations.
- `logs/lanes.txt` and `logs/bytes.txt`.
- `mock/twist-{1,2,3}.html`.

Mocks in this folder (Playwright over file://, title hidden): `twist-{1,2,3}-{first,midplay,card}.png`.
