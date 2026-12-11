# Crossing Notes · round 4 (final) · owner's fix brief

**Verdicts:**

| Lens | Verdict | Note |
|---|---|---|
| Art director | GO | C07 held: 540 clue renders, 0 overflows |
| Story editor | GO | |
| Compliance | GO | |
| Playtester | NO-GO | ★66 |

**What is still left:**
- **★66:** a Gentle solve reports "no hints" on the card and in the share.
- **Row 50:** two Stuck? offers can come 91 s apart.
- **Real bugs:** the result card on taller phones, the Help row, and the bulb's sentence.

The cold solves are good. A slower stranger solves week 1 in 3:47 (it was 4:15), and the Delete trap is gone.

This is the last polish before publishing. When you are done, one spot-check critic verifies the changed surfaces.

## Musts

1. **★66: say Gentle.**
   - A Gentle solve must never read as unaided. The card's Help value and the share line name the level, for example "Gentle" with no bulb used and "Gentle, 2 hints" with bulbs used.
   - Use the smallest change that does this in `helpText()` (index.html:3614–3618). The playtester's version is +70 B; the story editor's `ui.gentleHelp` is about +60 B.
   - Check the card and the share text for Standard, Gentle and No hints, with and without bulbs.
2. **Row 50: offers at least 2 minutes apart.**
   - At index.html:3450, change `9e4` to `offN ? 12e4 : 9e4` (+14 B).
   - The first offer stays at 90 s, with at most 3 per puzzle.
3. **The result card hides its own result** (art director fix 1, compliance fix 1).
   - On 390×844 and similar phones, Time and Help sit 13–119 px under the buttons.
   - Take the art director's tested fix (+254 B): the card compacts only when it overflows. The share preview goes first, then the curve; 1240 is unchanged.
   - Then check 320×568 for all six weeks.
     - If Time and Help are still under the buttons there, add the story editor's rule for screens under 360 px (+200 B): the kicker on one line, the line at 14/18, and a floor 18 px higher. All six weeks fit, with or without help.
     - Week 2's signature must not be cut by the card's top edge.
     - Do NOT raise `max(250px…)` to 296 px: it covers Teodor's signature.
4. **The Help row works as a player expects** (playtester fix 2, story editor fix 4, compliance fix 3).
   - A change applies at once to a grid with no letters typed yet.
   - Choosing No hints stops the Stuck? offers at once.
   - A short note under the row explains Gentle and No hints, and says that otherwise a change applies to the next crossing or after Start again. Core shows a settings-row note if one is given.
   - With `rules.assist` remixed, Settings shows the right lane and Standard can be reached: `lane: RU.assist` and option value `'standard'` (+15 B).
5. **The bulb's sentence always shows** (playtester fix 4).
   - `giveHint()` writes its own sentence to the status line (+34 B).
   - That covers after an offer, after an earlier hint, and on a full wrong grid.

## Fund all of these

6. **The sliced play bar after closing the card** at 390×551, anon in the real viewer (playtester, +152 B).
7. **The word highlight returns after Start again** (playtester, −1 B).
8. **A wrong letter under the cursor:** its ring and triangle use the on-fill colour (art director fix 2, +124 B).
9. **Remove the dark primary hairline** (art director fix 3, −87 B). Core shell 0.3.2 now paints the button with `primary`.
10. **The hint ring is `solid`** (art director fix 4).
11. **`text-wrap:pretty` on the clue slip** (art director fix 5, +17 B).
12. **Week 4 with Reveal keeps the plant:** "Solved with help. The last boat comes in. Three flashes would mean come across." (story editor fix 3, +17 B).
13. **`ui.result` reads "See the result"** (story editor fix 5, +8 B).
14. **The false `text.config` warning:** add `'config'` to the engine SPEC's core text sections (compliance fix 4, +9 B). Keep engine 1.2.2, or bump it to 1.2.3 and say which.
15. **The REMIX GUIDE matches the page:**
    - lines 16, 25, 34 and 37 (`text.page.wrap`);
    - a story problem only turns the story off;
    - the guide stays ≤ 3,000 characters.

## Bytes
- Game part: hard cap 141,312 B. You have about 1,590 B, and the list above is about +1,150 B.
- If you run short, drop item 6 first, then item 11, and tell me.
- Keep the ledger in BUILD-NOTES.

## When done
On ports 6111/6112, re-run:
- build;
- check-page, meta-check, name-lint, engine-test;
- `test/run.js`, on the source and on the minified mirror;
- the emu tour: owner and anon, light and dark, at 320/360/390/1240, plus 390×844 and 390×551;
- the win run;
- one timed cold solve (the slower stranger).

Add tests for musts 1, 2 and 4.

Re-shoot `page/shots/blind/` if anything visible changed.

Report in under 350 words:
- each item: done, partly done, or declined with the reason;
- the byte ledger: game part and page;
- test counts;
- the cold-solve time;
- anything I need to decide.
