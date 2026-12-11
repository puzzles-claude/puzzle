# Lantern Beds: build notes (mock d3, "The Moth Book")

pz-core 0.2.1 (shell 0.3.2, sha256:67430b98412b69cd). Round 4 applies `review/round-3/FIX-BRIEF.md`. Scratch: `/tmp/claude-0/s/745098434361/scratchpad/build-lantern-beds/`.

## Byte ledger (game part = page minus core)

| Step | Bytes | Game part |
|---|---|---|
| Round 3 final | | 139,642 B (136.4 KiB) |
| Core 0.2.1 migration, 11 edits | −2,237 | 137,405 B |
| Art: kerb +203, ring +40, forced outline +53, fade +130, Reveal +209, card stats −21 | +614 | |
| Story: S16 described line and Close → Tonight's garden +246, claude:search −8 | +238 | |
| Compliance: `theme.light` warning +217, input words +23, `night()` marker +10, `__qa.moves` +58, `offer()` −5 | +303 | |
| Playtester: `say()` +153, `go()` +80; share line +39 | +272 | |
| CONFIG and engine (tutorials, words, comments; tint comment −16) | +35 | |
| **Final** | **+1,462** | **138,867 B (135.6 KiB)**; page 295.5 KiB |

Only one comment was trimmed: the CONFIG tint comment (the CONFIG block is capped at 16 KiB).

## Core 0.2.1 migration (MIGRATION §5)

The edits were applied one at a time, matched by the code each one quotes:
- L.1 tap ring −227;
- L.2 `@media` side −62;
- L.3 hold element −53;
- L.4 Copy for Claude CSS −181;
- L.5 `spoken` −103;
- L.6 nudge toast −137;
- L.7 `fitCard` −221;
- L.8 one announce −83;
- L.9 `demo.hold` −168;
- L.10 Copy for Claude −1,000;
- L.11 tick comment −1.

After it: no `__qa.warnings`, no workarounds. At 390×551 and 360×551 the buttons still cut the stat labels and hid "with a little help", so the fade went in.

Four `CORE-WORKAROUND`s remain:
- the fade;
- `night()` (now marked);
- `say()` ending a toast;
- the card's `aria-describedby`.

Shell 0.3.2's dark primary: fill 3.03:1 on the surface, label 5.43:1 on the fill (Next garden, Tonight's garden, How to play Close, the daily card). The game has no dark primary override; its one `.is-primary` rule is layout.

## Round 4 fixes

All are done.
- **C23 kerb:** on the board and in the example. 0 of 3,260 path samples fall below 3:1 (minimum 3.35) across the first frame, the demo at 5.6 and 6.3 s, both solves and How to play, in light and dark. Round 3 measured 1.11 on the same scan.
- **S21:** the new line, plus a test that no tutorial line repeats `solved` or `helped`.
- **Reveal:** the player's right lanterns and the givens keep their look, and the rest go hollow. A reload looks the same (daily, and a code board with givens).
- **Tutorial 1:** the new tool rule leaves one tap, in the bed with a colour of its own. The tool prints the shipped line byte for byte, and the answer is r5c3.
- **Tutorial 5:** seed `lantern-beds:g1:tutorial:5:18140` from `tools/make-first-garden.js`.
  - The trace is single, confine, then one attack (step 7) on bed A.
  - `lintProgression` is clean, with the three Standard boards after it.
  - The why line, "A lantern at row 4, column 4 would leave bed A no free square. Dot it.", fits two lines at 320, 360 and 390.
- **Cards 1–4:** Close reads "Tonight's garden".
- **Story editor 2–6:** done; `story-band-note-390` shows Thursday's note a.
- **Compliance 1–5:** the Spanish copy reads "farol, dada, parterre B, fila 1, columna 5". An old copy with `theme.light` tints warns. JUDGE.md is updated.
- **Playtester 1–2:** after a hint the toast gives way. Every board opens at scrollY 0 in the real viewer, owner and anon. Tonight keeps its position for the offer, with the board at 16–374 uncut. Wednesday opens at 181–539 in a 551 frame.
- **Art 2–4, 7:** done. Forced colours draws the dash in CanvasText. High contrast is at 20%. The stats read Hints, then Time.
- **Share:** the moth count leads.

## QA (ports 6101/6102, final build)

- **Checks:**
  - check-page: 0 FAIL, 3 WARN (sizes);
  - meta-check, name-lint, engine-test: PASS;
  - test/run.js: 1513/1513.
- **Emulator:** the matrix (4 widths × owner/anon × light/dark), win, story, card (46 cases, 0 px overlap) and chain tours all PASS.
- **axe (WCAG):** 29 of 31 states are clean. The 2 forced-colours states are axe reading author colours; the page renders black on white, as in round 3.
- **Cold session** (the playtester's `cold.mjs`, Friday, skipping the offer):
  - tutorials 1–5 take 4:13 (model A) / 6:36 (B);
  - the session through tonight's 8×8 takes 8.2 / 14.1 min;
  - 0 errors.

## Core issues

Open:
- the toast does not yield to a newer status;
- `win({line})` is not described;
- the sticky card buttons have no fade;
- "Copied" is hidden on phones;
- there are no scoped dark tokens.

## For the owner

- The research log (`research/synthesis/gap-2/`) is outside my edit scope. Tutorial 5's seed and search are recorded in `tools/make-first-garden.js`, README §5 and `test/run.js`.
- On a hinted daily at 390×551, the helped line sits under the fade until the player scrolls.

## Blind-test key (`page/shots/blind/`, title hidden)

a: first frame, 390, light. b: mid-play 8×8, 390, light. c: 1200×630, light. d: 1:1 crop. e: first frame, 390, dark. f: solved card, 390, dark.

## Outside page/

- `engine.js` 1.2.0 (60 UI keys);
- `content.js`, `test/run.js`, `README.md` and `design/JUDGE.md` updated;
- `tools/make-first-light.js` changed;
- `tools/make-first-garden.js` new;
- shots: 49 plus `contact.png` (1.55 MB).
