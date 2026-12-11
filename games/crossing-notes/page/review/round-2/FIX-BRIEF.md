# Crossing Notes · round 2 · owner's fix brief

Verdicts this round:

| Lens | Verdict |
|---|---|
| STORY EDITOR | GO |
| ART DIRECTOR | NO-GO: ★12 and C33, the NYT look on the play screen; ★29, the confirmed mark |
| PLAYTESTER | NO-GO: C17, the Undo chip; plus non-★ rows 44, 49 and 50 |
| COMPLIANCE | NO-GO: ★57 and ★10; non-★ row 56 |

Read all four reports in this folder in full: `playtester.md`, `art-director.md`, `story-editor.md` and
`compliance.md`. Fix every numbered fix in them, except where a ruling below changes it. Where the reports conflict,
these rulings win. Round 3 will mark each fix HELD, PARTLY or NOT HELD and name any regressions.

## Owner rulings

### 1. The play screen: postal ink and an airmail slip (★12, C33, ★29)
- **Art director fixes 1–4 are musts, exactly as written:**
  1. the confirmed mark inside the word;
  2. postal-violet selection and the airmail-slip clue bar, light and dark, with the forced-colours rule;
  3. `.pz-root{overflow:clip}`;
  4. the type scale: the 22 px hook at ≥ 1180, plus `.pz-dlg h2{font-size:22px}` and `small{font-size:14px}`.
- I ran the blind retest on the art director's mock of fix 2 (`research/blind-tests/2026-12-11-round2.md`). The
  only resemblance left is the genre's standard layout, which every crossword app shares. Accepted.
- For my round-3 blind retest, put these neutral shots in `page/shots/blind/`. Give them neutral names (`a.png`,
  `b.png`, …), with no game name in the file name or the image, and put the key in BUILD-NOTES:
  - mid-solve play screen at 390, light;
  - mid-solve play screen at 390, dark;
  - first frame at 390, light;
  - the 1200×630 card;
  - the 1:1 crop.
- I will add Crossing Notes to the band table in design-language.md §3 myself. Do not edit skill files.

### 2. The Undo chip after Start again goes in the dock
The story editor's and compliance's placement wins over `left:52px`: compliance measured that `left:52px` overlaps
the title and has no pill.
- Use `dock.append(b)` in both modes, and count the dock's extra height before `fit()`.
- Delete the band rule and the `X.header` branch.
- The chip is a visible pill, 44 px tall. It must cover no control and no square.
- Verify, after Start again, mid-solve and on a solved week, at 390×640, 360×640, 390×551 and 320×568:
  - `elementFromPoint` at the ≡ centre returns Contents;
  - the chip's rect touches no button and no `[role=gridcell]`;
  - the screenshot shows the pill;
  - tapping the chip still restores the board.

### 3. The active word never hides under the keyboard (playtester fix 1; ★35, brief §3.5): must
- Scroll the active word clear in `draw()`, and keep the play bar sticky while playing.
- Verify that 0 of the clues sit under the dock for all six weeks at 360×551, 390×551 and 320×568.
- Nothing may scroll during play at 360×640 or taller.
- The card frame must not change.

### 4. Help offer and the help lanes (playtester fix 4; rows 50 and 49)
- **(a) The "Stuck?" offer is a must.** It appears once after 120 s with no progress, at most 3 times per
  puzzle, and never when Hint is hidden. It names the control in words, because on phones the Hint button is an
  unlabelled bulb.
- **(b) The Help row in Settings** (Standard, Gentle, No hints) is a must **if it fits the byte cap after
  everything else in this brief**. If it does not fit, leave it out, record the exact cost in BUILD-NOTES, and I
  will fund it from the core 0.2.1 migration (see "Core 0.2.1" below).
- **Row 44, sound, is declined for this release.** The page does not carry the sound kit (9 KiB). Record the
  decline and its reason in BUILD-NOTES.

### 5. Compliance fixes 2–7 are musts
- **2:** the visitor label on the result card and in Your gifts.
- **3:** the genre in the kicker ("Merrin Reach crossword · Week {n}") and in Help item 1.
  - Do not bring back `text.subtitle`.
  - Log meta-check's WARN on row 62 as a key-name false positive.
- **4:** `overflow-wrap:anywhere` on the back.
- **5:** the dead weekly shuffle.
  - Rewrite the three rerun tests.
  - Bump the engine to 1.2.1.
  - Run all tests on the source and on the minified mirror.
- **6:** the unread CONFIG inputs: beat triggers, `who`/`alt`, story mode "full" and `theme.hue`.
- **7:** the three guide lines. The guide must stay ≤ 3,000 characters; re-run check-page after any rewording.

**Compliance fix 8, Copy for Claude in the maker, stays declined for this release.** That decline is accepted.

### 6. Story editor fixes 2–6
- **2:** `rules.firstWeek: "2026-12-07"`. Must.
- **3:** the late starter's card offers "Go to week n+1" until the player has caught up, and "Make a gift" after
  that, including on week 6. Must.
- **4:** the archive label in the status line on replay. Must.
- **5:** `shareUrl`. Leave it empty. I will set it when I publish. Do test on a copy that a dummy
  `https://example.invalid/x` switches the wrap text to `wrapUrl`, and that pasting the whole message still opens
  the envelope.
- **6:** maker lint. "Write a note for the back." shows only after Fold and copy has been tried. Must.

### 7. Playtester fixes 5, 6 and 8 are musts
- **5:** the play-bar title at 15 px.
- **6:** clue-list rows aligned left.
- **8:** the shorter tip.
- **Fix 7** is the same as `firstWeek` above.

## Bytes
- **Hard cap:** the game part stays at a hard limit of 138 KiB; the page stays ≤ 300 KiB.
- **Where the bytes come from:** pay for every fix with the cuts the reports name.
  - compliance fixes 5 and 6: about −676 B;
  - the chip moving to the dock: about −120 B;
  - the CONFIG comments that repeat the REMIX GUIDE: up to 617 B. Cut only comments whose content the guide already
    states, and check each one against the guide;
  - the seven CSS section comments plus `scale:-1 1`: about −213 B;
  - the two unread GAME comments: −25 B net, together with story editor fixes 3 and 4.
- **Do not cut readability:** the UI stays readable, and only the engine is minified.
- **Report:** record a byte ledger in BUILD-NOTES, a before and after figure for each fix group, as compliance did.

## Core 0.2.1
A core fix release is being built separately: the keyboard kit, the clue-bar live region, the card font, the curve,
the forced-colours cursor, landmarks, `cardAt`, and core words that can be overridden from CONFIG.
- Do not change core. Keep your `CORE-WORKAROUND`s for now.
- When it lands I will send you a short migration note: rebuild on 0.2.1, then remove the workarounds it lists.
  That will also free bytes for 4(b) if it did not fit.

## When done
On your ports (6111/6112), re-run:
- check-page, meta-check, name-lint and engine-test;
- `test/run.js`, on the source and on the minified mirror;
- the emulator tour: owner and anon, light and dark, at 320, 360, 390 and 1240;
- the win run;
- the timed cold solve of week 1 at 390×844 (it must still finish in about 3 minutes).

Then report in under 400 words:
- each fix: done, partly done, or declined with the reason;
- the byte ledger and the final sizes;
- the blind-shot key;
- anything I need to decide.
