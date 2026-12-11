# Marrowby · round 2 · owner's fix brief

Lens verdicts:

| Lens | Verdict | Failing |
|---|---|---|
| Compliance | **GO** | — |
| Playtester | NO-GO | ★26: the story cards trap the keyboard |
| Story editor | NO-GO | S16 |
| Art director | NO-GO | C09, C25 |

Read all four reports in this folder in full. Fix every numbered fix, and the nits where cheap. Where reports
conflict, these rulings win.

## Owner rulings

1. **Byte caps are KiB.** The page cap is 300 KiB, which is 307,200 B. The game part's hard cap stays 137 KiB.
2. **Ship the UI with its names kept** (compliance fix 5):
   - Build it with terser, with mangle and compress off.
   - Keep the `/*!` banner, and wrap lines at 160 characters.
   - Replace every pointer to `page/src` or `assemble.mjs` in the REMIX GUIDE with page-only instructions.
3. **Story cards: one model that fixes all three reports.**
   - **Keyboard.** Cards never trap the keyboard. Tab, Shift+Tab, Enter and Space work inside a card. Escape closes a card from anywhere on the page. Focus returns to the cell the player was on.
   - **One card at a time.** When a newer counterfoil arrives while one is still showing, the older one goes to Story so far, and the screen reader reads the newer one. A card that has been up for 1.5 s closes on the player's next mark. Only the final hook's card, or none, stands before the morning.
   - **After the board is solved,** board input is blocked. `finale` rechecks the board, so the result card never says "Every hook is right" over a board that isn't.
   - **The start beat is told before the first story event,** so the start card is always first.
   - **Small screens.** The card's action row is sticky, so "Go on" is never clipped at 360×640. The page gets bottom padding equal to the open sheet's height, so the whole board can be scrolled into view.
4. **Sign for it.** Tag 5 changes to "you" the moment the player signs. When a remixer changes an ending to plain text, the sign line must survive, and the REMIX GUIDE must say how to translate an ending (compliance fix 6).
5. **Art musts:**
   - the High contrast tab ring and underline;
   - the forced-colours tab;
   - the type census reaching 12/14/16/20/30 plus the title. Core's kicker and the How to play h3 are overridden on the page and marked CORE-WORKAROUND.
   - The result sheet's max-height, and a solid cursor ring.
6. **Compliance fixes 1–4:**
   - the share line font must work offline, or use the system monospace;
   - the remix check runs at 0 ms;
   - `Y.prose` gets the CONFIG story words;
   - a "did you mean" check on the `text.*` override keys.

   Also make the Story-so-far count fix version-guarded, so it stays correct when core fixes the count itself.
7. **The remaining playtester fixes:**
   - the "Check my marks" sheet's primary button gets a label;
   - a finished casebook gets a next step on reload;
   - the practice goal line drops "places".
8. **The remaining story editor fixes:**
   - shift 3 line 3's owner order;
   - `ui.shiftSigned` reads "All home".

## When done

1. Re-run every check and test on ports 6121/6122, as in round 1.
2. Add a "Round 2 fixes" section to BUILD-NOTES.md.
3. Refresh the contact sheet.
4. Report the sizes in bytes and KiB, the check results, and anything you declined.
