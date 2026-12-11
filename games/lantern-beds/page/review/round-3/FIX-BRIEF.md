# Lantern Beds · round 3 · owner's fix brief

Verdicts this round:

| Lens | Verdict |
|---|---|
| PLAYTESTER | GO |
| COMPLIANCE | GO. The non-★ gate is 28/28 on the evidence it could check |
| STORY EDITOR | NO-GO: S21, tutorial 1's line repeats the `solved` line on a hinted solve |
| ART DIRECTOR | NO-GO: C23, the gravel paths drop below 3:1 under lantern light |

Every ★ row passes in every lens. The art director judged Queens trade dress alone, as asked: the default light and dark
looks borrow nothing. The only leftover is the opt-in High contrast board (fix A4).

Read all four reports in this folder; they hold the exact code for most fixes. Where they conflict, the rulings below win.
Round 4 is the final check.

## 0. Core 0.2.1 first
Core 0.2.1 is on main.
1. Read `core/MIGRATION-0.2.1.md` §1, §2 and **§5 (Lantern Beds)**.
2. Rebuild with `build-page.mjs`, then take out every listed `CORE-WORKAROUND`, one edit at a time. Expect about
   −2.2 KB on the page.
3. Check that the page reports no `__qa.warnings` (for example the `theme.hue` warning).

Do this before the fixes below. The line numbers in the reports refer to the page before the migration, so match by
the code they quote. After the migration, re-check two items that 0.2.1 may already fix (the result sheet now fits the
room under the board):
- art director fix 6, the card buttons cutting the stat labels;
- the story editor's cross-lens note: "with a little help" under the card buttons on a hinted daily at 390×551.

Add the fade (art director fix 6, +130 B, marked `CORE-WORKAROUND`) only if either item still shows.

## 1. Owner rulings

### Reveal (playtester 5, art director 5)
- The player's right lanterns keep the placed look.
- **The givens keep their given look.** Both critics found that givens go hollow today.
- Only the lanterns that Reveal shows are hollow.
- It looks the same after a reload.

Build whichever version is smaller and meets both reports' verify lists. The art director's is +161 B, the
playtester's +323 B.

### Paths, the C23 gate (art director 1)
Draw a dark edge 2 px wider under each gravel path, on the board and in the How to play example. Measure every path
sample under the lantern light:
- in the first frame;
- in the idle demo;
- at the solve;
- in light and dark.

Every sample must be ≥ 3:1. Must.

### Tutorials
- **Tutorial 1's givens (playtester 4):** accept the new givens, so the dark bed has a colour of its own.
  - Change the rule in `tools/make-first-light.js` to match and re-run it.
  - The seed, beds and givens it prints must match `index.html` byte for byte, so the provenance line stays true (compliance checked this).
  - Re-prove that the board has exactly one solution.
- **Tutorial 5 teaches attack (playtester 6): approved.**
  - Replace tutorial 5's board with a 6×6 found by the same search that made the tutorials, filtered for max tier 3, exactly one attack step, two-sided.
  - Keep its name "First garden" and its notebook line, and record the seed and the search in the research log for provenance.
  - Verify:
    - `trace.mjs` shows single, confine and one attack step;
    - `lintProgression` still passes;
    - the hint's "why" at the attack step reads as an attack sentence and fits two caption lines at 360 and 390.
- **Tutorial cards 1–4 on phones (playtester 3):** Close becomes "Tonight's garden".

### Card stats (art director 7)
Drop the "Lanterns" stat, which never changes, and put Hints before Time. Accept (−73 B).

### Share text (story editor's lever)
Lead with the morning moth count, about +25 B. Accept.

### Declined
- Removing the Lantern/Dot switch: it is the tap-only way to dot (★28).
- Changing the Mon–Sun strip.

## 2. Fix list (all musts unless marked)

### Story editor
1. **S21:** set `notebook.tutorials[0]` to `"Gran's lanterns. She lit them for the moths."`. Add a test that no tutorial line repeats `solved` or `helped`.
2. **S16:** give the five tutorial cards an accessible description, using the two `aria-describedby` lines in the report (+107 B, marked `CORE-WORKAROUND`). I am adding it to the core 0.2.2 backlog.
3. **Night 26's a-line** becomes `"Thunder all evening. Moths at the window already."`.
4. **The New moon `trial` hint** becomes `"A lantern at {cell} soon leaves {unit} no free square. Dot it."`.
5. **The rule line** says "Hold or drag to dot the squares where no lantern can go.". Fix the search description so it says the lanterns glow violet, not the beds.
6. **Re-shoot `page/shots/story-band-note-390.png`**, which still shows the wrong band text.

### Compliance
1. **Translated copies:** CONFIG `input: { wrong: "flagged", row: "row", column: "column" }`, plus `text: { given: T.given, ...T.input }` (+40 B). Test it with a Spanish copy.
2. **The `theme.light` bed-colour warning** in `__qa.warnings` (+217 B).
3. **`night()`:** mark it `CORE-WORKAROUND`, unless MIGRATION §5 already removes it.
4. **The `tile` comment** says what `tile` really paints.
5. **Nits:**
   - `__qa.moves` records the winning move;
   - the CONFIG comment documents the `notebook.tutorials` count fallback;
   - `test/run.js` labels tutorial 1 correctly;
   - JUDGE.md gets today's sizes and tints;
   - `offer()` stops forcing a layout, if that takes a one-line change.

### Playtester
1. **`say()` ends a toast,** so "Look at bed E." and the first clash sentence are never hidden (+153 B, marked `CORE-WORKAROUND`; also for the 0.2.2 backlog).
2. **`go()` scrolls to the top** unless the offer is showing (+80 B). After "Tonight's garden" or "Next garden", the 8×8 must open uncut in the real viewer, owner and anon (compliance measured cuts of 38 and 75 px).
3. **Close → "Tonight's garden".** See Tutorials above.
4. **Tutorial 1's givens.** See Tutorials above.
5. **Reveal.** See the Reveal ruling above.
6. **Tutorial 5 teaches attack.** See Tutorials above.

### Art director
1. **The path edge (C23).** See ruling 1.
2. **The given ring under the clash outline:** replace line 109 as described. Lift the given 3% and keep the ring ≥ 5 px inside every cell edge (+40 B).
3. **Forced colours, light mode:** `.pz-grid .pz-cell.is-bad{outline-color:CanvasText}` (+53 B).
4. **High contrast:** raise the bed patterns from 11% to 20% (0 B).
5. **Reveal.** See ruling 1.
6. **The card fade.** Only if it is still needed after the migration (see §0).
7. **The card stats.** See ruling 1.

## 3. Bytes
- Game part: target 137 KiB, hard cap 138 KiB.
- The migration frees about 2.2 KB. Everything above adds about 1.2 KB.
- Use the art director's eleven comment trims and the playtester's three only if you need them. Every trim must keep what the comment says.
- Keep the byte ledger in BUILD-NOTES.

## 4. When done
On ports 6101/6102, re-run:
- the build;
- check-page, meta-check, name-lint, engine-test;
- `test/run.js` (all), and `trace.mjs` for the tutorials;
- `tools/make-first-light.js`, with the byte-for-byte match;
- emu-qa: the full matrix, 320, 360, 390 and 1240, owner and anon, light and dark, plus the win run;
- axe in all states;
- the tours;
- one timed cold first session (tutorials 1–5, then tonight's garden).

Re-shoot `page/shots/blind/`.

Then report in under 450 words:
- each fix: done, partly done, or declined with the reason;
- the migration edits;
- the byte ledger: game part and page;
- test counts;
- the cold-session times;
- anything I need to decide.
