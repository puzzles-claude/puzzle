# puzzle-critic evals

`evals.json` holds 5 evals; `files/` holds the planted-fault fixtures:

- `faulty-shade.html`: the template with a "-dle" title naming a third-party game, "brain training", "like Minesweeper"
  and an email in `claude:search`, `Math.random` in the engine generator, `alert()` in the win, the assertive live region
  removed, and `touch-action: none` + `100vh` on the board. Expected critic verdict: NO-GO.
- `story-faults.html`: the template with a question hook ending "?!", murder at a real station, the culprit spoiled in
  `claude:search`, and "Genius! …!" as the win title. The scripts pass it; only the STORY EDITOR lens should catch these.

The cheap checks for both skills (fixture sanity included) and the full-eval procedure are in
`../../puzzle-artifact/evals/README.md` and `../../puzzle-artifact/evals/cheap-checks.mjs`.
