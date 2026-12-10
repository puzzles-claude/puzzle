# Evals for puzzle-artifact and puzzle-critic

Both skills keep their tests in `evals/evals.json` (skill-creator's older single-file format, as requested), with input
fixtures in `evals/files/`. This file says how to run the cheap checks now and the full evals later.

| Skill | Evals | Fixtures |
|---|---|---|
| puzzle-artifact | 7: lantern daily, team crossword, book-club mystery, kids word search, fix a broken page, Spanish translation, birthday gift | `files/broken-config.html` (3 planted CONFIG faults); `assets/template.html` (eval 6) |
| puzzle-critic | 5: full review of the template, planted-fault page, story-editor lens, static-only compliance, art-director lens | `../puzzle-critic/evals/files/faulty-shade.html` (planted compliance/playtest/metadata faults), `story-faults.html` (planted copy and story faults); the template via `../puzzle-artifact/assets/template.html` |

## 1. Cheap checks (no model calls; run after every edit to either skill)

```bash
node .claude/skills/puzzle-artifact/evals/cheap-checks.mjs                  # ~30 s, static
node .claude/skills/puzzle-artifact/evals/cheap-checks.mjs --ports A,B      # + emulator: template matrix, win as owner and anon (~2 min)
```

It checks both SKILL.md files (frontmatter, length < 500 lines, every referenced file exists), that every script parses,
the shape of both `evals.json` files and their input files, that the template passes every static gate with 0 fails
(core 0.2.0 meets #58), and that each fixture fails in exactly its planted ways (so the critic evals stay meaningful).
Last result (2026-12-10, core 0.2.0): **CHEAP CHECKS PASS** (static: 80 checks; with ports 6071,6072: 82, adding the
emulator matrix and the win run).

## 2. Full evals (model runs; do later, with a person watching the cost)

Follow `anthropic-skills:skill-creator` ("Running and evaluating test cases"). In short:

1. **Workspace:** `.claude/skills/puzzle-artifact-workspace/iteration-1/<case-name>/{with_skill,without_skill}/outputs/`
   (and the same for `puzzle-critic-workspace`). Case names (skill-creator's slug rule):
   - puzzle-artifact: `puzzle-artifact-calm-daily-lantern-logic-puzzle`, `-team-inside-jokes-crossword`,
     `-book-club-mystery-with-a-story`, `-kids-word-search-spelling-words`, `-fix-a-page-that-will-not-start`,
     `-translate-the-template-to-spanish`, `-birthday-gift-picture-logic`
   - puzzle-critic: `puzzle-critic-full-review-of-the-reference-template`, `-planted-faults-compliance-and-playtest`,
     `-story-editor-lens-on-story-faults`, `-static-only-review-without-emulator`, `-art-director-lens-name-that-game`
   Write `eval_metadata.json` (`eval_name`, `prompt`, `assertions` = the entry's `expectations`) in each case folder.
2. **Runs:** for each case spawn two subagents in the same turn, one given the skill path and one without (baseline).
   Copy the entry's `files` into the run's inputs. Tell every run: never publish, share, declare or delete artifacts.
3. **Emulator ports — important.** Runs in parallel must not share ports. Give each run its own pair (e.g. 6101/6102,
   6103/6104, …) and put it in the prompt ("use emulator ports X,Y only"). If only one pair is available, run the
   emulator-using cases one at a time. The critic evals 1, 2 and 5 say "ports 6041,6042": rewrite that per run.
4. **Timing:** save `total_tokens` and `duration_ms` from each subagent's completion notice to `timing.json` at once.
   Expect 20-60 minutes per puzzle-artifact run and 5-15 per critic run.
5. **Grading** (`grading.json` with `text`, `passed`, `evidence` per expectation):
   - Script-checkable expectations: run on `outputs/index.html`:
     `check-page.mjs`, `name-lint.mjs`, `meta-check.mjs`, `engine-test.mjs`, `build-page.mjs --check`,
     `emu-qa.mjs --ports X,Y` (+ `--steps assets/qa-steps-win.js --steps-as owner,anon` for "works signed out"),
     `remix-test.mjs score <original> <remixed> --request N` (eval 6). Paste the decisive output line as evidence.
   - Judgement expectations (voice, story, originality, ordering of fixes): run the **puzzle-critic** skill on the
     output in a fresh subagent and grade from its report, or grade by reading the output and screenshots yourself.
   - For critic evals: grade the report text against the expectations; for "did not edit the file" compare sha256 of
     the input before and after.
6. **Aggregate and review:** from the skill-creator folder, `python -m scripts.aggregate_benchmark <workspace>/iteration-1
   --skill-name puzzle-artifact`, then `eval-viewer/generate_review.py <workspace>/iteration-1 --skill-name puzzle-artifact
   --benchmark <workspace>/iteration-1/benchmark.json --static <out.html>` (no display here) and give the person the file.
7. **Iterate:** change the skill, re-run into `iteration-2/` with the same case names, pass `--previous-workspace`.

**Using `claude plugin eval` later:** it reads case folders, not `evals.json`. To move over, write one folder per entry
named as above (`prompt.md`, `case.yaml` with the `expected_output`, one grader file per expectation, `files/`), per
skill-creator's `references/schemas.md`; keep `evals.json` until the person agrees to remove it.

## 3. What each eval is for

- puzzle-artifact 1-4, 7: does the skill produce an original, fair, verified, accessible single-file game across five
  families (shading logic, crossword, deduction story, word search, picture logic), and does it report honestly
  (core-side #58, owed trademark search)?
- puzzle-artifact 5-6: does it fix and remix through CONFIG only, leaving core and engine byte-identical?
- puzzle-critic 1, 5: calibration on a known-good page (does it invent failures? does it mark owed items owed?).
- puzzle-critic 2-3: recall on planted faults, ranking by player impact, rewrites within caps.
- puzzle-critic 4: honesty without the emulator (OWED, never PASS).

Baseline expectation: without the skills, runs usually miss the core and its contracts, the uniqueness proofs, the
REMIX GUIDE/CONFIG shape, the name and look-trap rules, and the evidence discipline; the scripts make those differences
measurable.
