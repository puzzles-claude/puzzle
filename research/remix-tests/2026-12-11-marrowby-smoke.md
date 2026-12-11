# Marrowby remix test (smoke set 1, 3, 4, 5, 10), owner-judged scores

| N | Request | Works | Scope | Meta | Intent | Quality | Total | First time | Notes |
|---|---|---|---|---|---|---|---|---|---|
| 10 | Own words | 2 | 2 | 2 | 2 | 1 | 9 | yes | Words went into the weekly Casebook list (config only); R2D2 kept as a name; MEADOWLARKSONGBIRD given soft hyphens, cut to "meadow…" on hook labels (reported); shifts keep their sealed items (reported) |
| 4 | Brand colours | 2 | 1 | 2 | 2 | 2 | 9 | yes | Navy band and red rings in both modes via CONFIG.theme, plus small CSS (title rule): scope 1; 0 contrast warnings; it reported that a wrong ring is now red-on-red, still told apart by shape |
| 1 | Space themed | 2 | 1 | 1 | 2 | 2 | 8 | yes | Full re-theme: an orbital station, a starry band, beacons; endings resealed; 0 warnings. Scope 1: only the ENGINE banner title changed (a rename sweep). Meta 1: the REMIX GUIDE grew to 3,028 characters (cap 3,000), which check-page flags |
| 5 | Spanish | 2 | 1 | 1 | 2 | 1 | 7 | no | Every string translated (0 of 271 left), lang es, endings resealed. Scope 1: CSS touched. Meta 1: it translated the REMIX GUIDE too, which grew to 3,216 characters (cap 3,000). Quality 1: at 360 the row label "sala de espera" crowds the left edge. Below 8, so it fails the first time; no in-page error box, so there is nothing to send back for a repair turn |
| 3 | Easier for kids | 2 | 1 | 1 | 2 | 2 | 8 | yes | Plainer clues with the same answers, so the endings still open; simpler words; the practice opens first; Stuck? at 45 s; casebook 4 hooks. Scope 1: a commented engine change to the casebook clue weights, which CONFIG cannot set. Meta 1: the REMIX GUIDE grew to 3,426 characters |

**Smoke set: 4 of 5 pass (needs 4). PASS.**

Recurring finding: 3 of 5 remixes rewrote the REMIX GUIDE past its 3,000-character cap (a rename sweep, a translation, notes). For the next template version, the guide should say "Leave this guide in English and under 3,000 characters", and CONFIG should expose the casebook clue weights.
