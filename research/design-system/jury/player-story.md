# Jury: PLAYER & STORY lens

**Judge:** senior game designer, playtester and narrative designer. **Date:** 2026-12-10. **Blind:** I did not open anything else in `jury/`.

**What I did**
- Read the three DESIGN.md files and the bar: global-exemplars (C01–C34, P1–P49), narrative-puzzles §3–§5 and §7.5, SYNTHESIS §6.1, §6.2 and §7, and the TL;DRs of sheet-city, deep-time and brightloom.
- Looked at 14 (A), 15 (B) and 17 (C) of the designers' viewer shots, plus the thumbnails.
- Played all three `showcase.html` files myself in Playwright Chromium. Every showcase runs the same daily (5×5 "count" puzzle, No. 344). Its solution is r1c1, r1c5, r2c5, r3c1, r3c2, r4c3, r4c4.
- Play runs:
  - 390×844 with touch, light, full motion: tap the poster, make a mistake, Undo, Hint ×2, Mark mode, solve, 12-frame win capture at 150 ms, close the card, inspect the solved page.
  - 1240×800, dark, full motion: the same script.
  - 390×844, dark, `reducedMotion: 'reduce'`: the same script, plus board tracking.
  - Keyboard-only solve at 1240.
  - Every dialog on a phone, plus Restart and its undo.
  - A late `data-theme` on `<html>`, both ways.
  - A 360×592 anon phone frame.
- Measurements:
  - the board's on-screen rect tracked every animation frame through hints and the solve (`track.js`);
  - press sampling under CDP touch and under a mouse (`press.js`, `press2.js`);
  - a 20-tap burst;
  - running animations and rAF calls while idle;
  - byte sizes of the shell parts.
- Scripts and raw shots are in `/tmp/claude-0/s/745098434361/scratchpad/jury-player/` (`out/` holds every screenshot).
- Jury images:
  - `/home/user/puzzle/research/design-system/jury/player-win-sequences.png`: the three phone wins, 7 frames each, with real timestamps.
  - `/home/user/puzzle/research/design-system/jury/player-play-states.png`: mistake, hint and reduced-motion hint, side by side.
  - `/home/user/puzzle/research/design-system/jury/player-small-phone-and-cards.png`: the 360×592 frame, B's key collision, and the thumbnails at card size and in a 1:1 crop.

**Limits**
- Touch was emulated with CDP, so there was no real device and no iOS. I heard no sound (headless).
- The showcases are a 5×5 demo game. Lantern Beds, Crossing Notes and Marrowby are judged through the paper prototypes in §4.

---

## 1. Scores

Weights: criteria 4, 5, 6 and 7 count double. Maximum: 100 raw, 140 weighted.

| # | Criterion | A Folio | B Case & Inlay | C Light |
|---|---|---|---|---|
| 1 | First impression, phone, 3 s | 7 | 7 | 8 |
| 2 | Thumbnail pull at card size | 6 | 7 | 9 |
| 3 | Distinctiveness, ownability | 8 | 7 | 6 |
| 4 | Range, 50+ games (×2) | 8 | 7 | 5 |
| 5 | Puzzle-first clarity (×2) | 7 | 8 | 6 |
| 6 | Feel (×2) | 5 | 8 | 6 |
| 7 | Story hosting (×2) | 8 | 6 | 6 |
| 8 | Accessibility | 7 | 8 | 5 |
| 9 | Engineering cost | 7 | 8 | 5 |
| 10 | Longevity, 30th game | 8 | 7 | 4 |
| | **Raw total** | **71** | **73** | **60** |
| | **Weighted total** | **99** | **102** | **83** |

**Winner: B, Case & Inlay (102). Runner-up: A, Folio (99).** C comes third (83). The margin between A and B is real but small, and feel decides it. If story counted three times, B would still lead 108 to 107. A would only win if story counted four times (115 to 114).

### Evidence, one line per score

**1. First impression (phone, first 3 s)**
- **A 7.** The first screen is a composed book page: a 54 px serif title, a 25-word standfirst, and a dark plate with a gold ribbon (`out/a-light-390-first.png`). It is premium but quiet. On a first visit the tissue guard greys the plate for about 1.4 s (`out/strip-first-a.png`, frame at 80 ms), so the first frame is not yet the poster.
- **B 7.** A bold cobalt-on-white board fills 84% of the width, under one black key (`shots/B-light-390-1-intro.png`). It reads instantly as a toy you can touch. The grey slab is heavy, and the showcase bar takes the top row.
- **C 8.** In dark mode this is the most striking first frame: a luminous board on a blue-hour sky (`shots/lantern-390-dark-1-first-screen.png`). Light mode is washed out. The board sits low under an empty band of sky, and Begin is still fading in at 80 ms (`out/strip-first-c.png`).

**2. Thumbnail pull** (all three at a 380 px card, `jury/player-small-phone-and-cards.png`)
- **A 6.** A paper ground and a small dark plate: elegant, but the least pull in a colourful gallery. The 1:1 crop cuts the title to "de … co".
- **B 7.** Bright cobalt, a soil tray and a ticket as props. The title survives both crops. A little busy.
- **C 9.** A glowing board on navy. Title and board read in every crop.

**3. Distinctiveness**
- **A 8.** Plates, a ribbon, a contents page with dotted leaders, a colophon and a blind stamp. No puzzle site looks like a small press. It edges towards the "editorial serif" default in P31, but avoids cream and rust.
- **B 7.** The case-and-inlay object with skirted keys is coherent and ownable. "Tactile hardware" UI is a current trend, though, so it is less singular.
- **C 6.** The `--lx` light model is an original idea. The surface is not: navy plus amber glow, fireflies and light shafts sit right on P31's "navy + amber" default and the generic cosy-glow look.

**4. Range (×2)**
- **A 8.** One page hosts any plate. Two opposite worlds are proven (Lantern night, emissive and dark; Tidepool, bright and reflective). Prose-heavy games are native to it. Small phones squeeze the plate: at 360×592 the board is 259 px wide with 39 px cells.
- **B 7.** Glazework against Seedling proves the inlay can vary. The fixed well + readout + keybed fits logic, picture, sliding and keyboard games well. It has no slot for text-heavy play (a logbook, a clue list) on a phone.
- **C 5.** Every game must express progress as light, and every win is the shell's dawn. That fights opt-in answer checking (word games: light-by-correctness leaks answers) and makes 50 wins the same sunrise.

**5. Puzzle-first clarity (×2)**
- **A 7.** Three word controls and crisp cell states. But:
  - an error is only an underline plus a tiny corner tag, with no sentence (`jury/player-play-states.png`, top left);
  - the two-line hint caption moves the board 11 px (194 → 183);
  - a timer runs by default;
  - the plate frame and its caption strip cost board size.
- **B 8.** States are triple-coded (petal motif, incised ring, dashed edge plus badge plus underline). Hint text goes into the fixed readout, so the board moves 0 px. But the keys are icon-only on phones, the timer is visible, and at 360×592 the page overflows by 39 px.
- **C 6.** The biggest board (92% of the width), the timer hidden by default and a minimal dock. But:
  - the "glow" tint on unlit cells next to satisfied numbers adds a fake fourth state that reads as half-lit (`out/cmp-almost-boards.png`);
  - 14 ambient loops run in view;
  - the hint caption moves the board 24 px (328 → 304);
  - "2 of 9" shows before the first move.

**6. Feel (×2)**
- **A 5.**
  - Cells have no press, and buttons move 1 px (`press2.js`), under C11's 2 px.
  - In the win, the toolbar and mode switch vanish at about 585 ms. That leaves a blank band, with a half-written pencil line, until the colophon arrives at 973 ms (`jury/player-win-sequences.png`, row A).
  - The "impression" (a 1.2% press) and the blind stamp cannot be seen on a phone (`out/crop-a-stamp.png`).
  - Under reduced motion the colophon opens about 50–60 ms after the last tap, with no hold.
- **B 8.**
  - With a mouse, a cell press is scale .965 plus 1.5 px, and a key press is +3 px. On release it springs from .94 back to 1 in about 85 ms, overshoots to 1.005 and settles about 200 ms after release (`press.js` trace).
  - The ticket arrives at 651 ms (desktop 680), with counting figures, and focus goes to "Next puzzle". No layout shift anywhere.
  - Against it: on a phone the ticket covers the lower 40% of the board and dims the rest. Under emulated touch `:active` never fired (see §6).
- **C 6.** The most cinematic reward: rings of light flare outward and the sky warms. But the card comes at about 1,200 ms. **The plate glides up, snaps back down 253 px when the card opens at about 1.2 s, then glides up again** (`track.js`: top 77 → 330 → 76; `jury/player-win-sequences.png`, row C at 1,298 ms). Cells have no press.

**7. Story hosting (×2)**
- **A 8.** It already has the parts:
  - a serif prose voice with drop caps;
  - Contents, which becomes the journal ("Story so far" as dotted-leader lines);
  - the colophon, which becomes the chapter end;
  - an explicit slot for a solve beat of 60 words or fewer (DESIGN §4);
  - the tissue guard, which becomes a sealed-ending reveal.

  It loses a point because the page can carry no atmosphere: a world may not animate or colour anything outside the plate.
- **B 6.** The ticket is literally a lost-property ticket, and drawers hold cards well. But the body text is Figtree only, a world's display face is banned from prose, the readout holds 1–2 lines, and there is no logbook slot on phones.
- **C 6.** Night-to-dawn is Marrowby's own ending, and the mood is rich. But the compact card is built for one line of 60 characters or fewer, story text would sit over an animated sky, and a shell-owned dawn makes every ending the same.

**8. Accessibility**
- **A 7.** A high-contrast setting, words instead of icons, and 63 checked colour pairs. The error is hard to notice, cells are 39 px at 360×592, and the share grid spoils the answer.
- **B 8.** A high-contrast setting, triple-coded states, targets of 44 px or more, and a rendered-text scan with 0 issues. The dark-mode key boundary is 1.25:1, which is stated in the doc. Keys are icon-only on phones.
- **C 5.** **No high-contrast setting**: `settings: ['sound','volume','motion','timer','checking','coords','edge','transfer','reset']` drops the core's `colors` row (showcase line 3807, against check 29 ★). The hint ring is invisible under reduced motion (`jury/player-play-states.png`, bottom right). Motes and flames run by default under "Auto".

**9. Engineering cost** (page minus core and engine)
- **A 7.** An 84 KiB shell with 41 KiB of CSS. A `display: contents` page grid, container queries and three FLIPs make it fragile to remix. Two font requests (the house faces plus the world's face), where B and C need one.
- **B 8.** An 83 KiB shell with 35 KiB of CSS. One `@keyframes`, and springs sampled into `linear()` tokens. The `--w-*` contract is clear.
- **C 5.** A 108 KiB shell: 61 KiB of CSS, 17 `@keyframes`, 5 infinite loops and a five-layer sky. The page is 294.8 KiB with a toy game, so a real game part will cross the 300 KiB fail line. The double-glide bug shows how fragile the choreography is.

**10. Longevity (the 30th game)**
- **A 8.** A publication is built for issues (No. 344, plates, a colophon). It is calm, with zero idle animation and no fatigue.
- **B 7.** The same case for every game reads like a console with cartridges, and the tactile pleasure lasts. The grey slab may feel heavy by game 30.
- **C 4.** The 30th sunrise and the 30th firefly field. The glow look is bound to a trend, and the ambient motion tires over a 10-minute session.

---

## 2. Play notes

### Shared by all three (core behaviour, not shell)
- A tap on the poster begins play **and** counts as a move. Input is never gated (good).
- 20 taps on one cell produce exactly 20 moves.
- A late `data-theme` switches the theme cleanly both ways.
- 0 page errors and 0 horizontal scroll at 390.
- The hint says the move outright at tier 1 ("Shade row 1, column 5. Look at the 2 …"). A second press repeats the same text, so there is no ladder (C19).
- A conflict gets no sentence: the status line still reads "2 of 9 …" (SYNTHESIS check 45).
- Keyboard: Tab reaches Begin, Enter puts focus on r1c1, and arrows, Space, Shift+Enter, Ctrl+Z and "?" all work. Focus goes to the primary action at the win, and Escape returns focus to the last cell.

### A — Folio
- **First minute.** The standfirst is the clearest rule statement of the three ("its own three-by-three block"). The mode legend "A TAP: Shades | Marks clear" is cryptic copy. "Contents" for a menu is charming and becomes clear once the sheet opens.
- **States.** Shaded (amber), mark (dot) and blank are crisp in Lantern night. The error is the weak spot: under the no-red rule, an underlined "0" plus a 6 px tag on a dark plate is easy to miss (`jury/player-play-states.png`).
- **Undo and hints.** Undo and Redo are words, and Redo appears only after an undo. Start again is instant, with a toast Undo. The toast sits on top of the tap-mode switch (`out/sheet-a-dlg.png`, frames 5–6). The hint note under the board grows to two lines and moves the board 11 px.
- **The win** (`jury/player-win-sequences.png`, row A):
  - 0–320 ms: the lanterns swell.
  - About 585 ms: the toolbar disappears, leaving a band of empty paper with "So…" being pencilled in.
  - 973 ms: the colophon slips up, and the plate FLIPs neatly into the space above it.
  - Focus goes to **"Random puzzle"**, an odd primary action after a daily.
  - The blind stamp is the signature, but it is a roughly 55 px colourless deboss that nobody will see on a phone.
- **Desktop.** The two-page spread is the most beautiful desktop layout of the three, and the colophon on the recto never covers the plate.
- **Reduced motion.** The colophon opens about 50–60 ms after the last tap (DESIGN says 300 ms), so there is no held breath.
- **Fatigue.** The lowest of the three: zero running animations while idle. Only the timer ticks in the running head.

### B — Case & Inlay
- **First minute.**
  - "Glaze the kiln panel blue. Each stamped number counts its block." But "block" is not defined on a phone.
  - The desktop "how it counts" card (a 3×3 example beside the board) is the best teaching in place of the three. Phones do not get it.
  - The keys are icons only below 480 px (undo arrows, a bulb, a hamburger). That is fine for regular players, but slower for first-timers than A's words.
- **States.** The best in the set: the glaze has a petal motif, a mark is an incised ring, and an error is a dashed edge plus a badge plus an underlined digit. Hints go into the dark readout window. Because that window is fixed, the board never moves.
- **Feel.**
  - With a mouse the cell sinks and springs back, and the keys travel 3 px. It is the only shell whose controls feel physical.
  - Under CDP touch, `:active` never applied, so neither the cell nor the key pressed. The CSS also lists `.pz-btn.is-down` and `.key.is-down`, but nothing in the code sets that class.
- **The win** (row B): the keys sink and dim, the inlay seats with a bezel ring, a glint crosses, tiles ripple, and the ticket drawer rises at 651 ms with the figures counting up. On a phone the drawer covers rows 3–5 and dims the rest, so the lit picture is hidden during the reward.
- **The print and share grid** (`🟩🟩⬜⬜🟩 / ⬜⬜⬜⬜🟩 / …`) is a map of "tiles changed". On a clean solve that **is** the solution. The caption "It never shows the answer" is not true.
- **Menu and restart.** The menu drawer is a clear list of keys with icons. Start over is instant, with a 10 s Undo toast.
- **Small phones.** At 360×592 the page scrolls by 39 px, and "Glaze" collides with the "○ Mark" swatch in the mode switch (`jury/player-small-phone-and-cards.png`).
- **Fatigue.** Zero idle animations. The dark readout with its ticking timer sits at eye level just under the board.

### C — Light as material
- **First minute.** The goal line stays visible in play, which is good. The How-to-play mini plate is the best worked example of the three. "2 of 9" shows before any move: it is honest (the two 0 clues are already true), but it puzzles a newcomer.
- **States.**
  - Lit tiles are unmistakable.
  - The mark is a small ring, about 12 px, that is easy to lose on the dark bed.
  - The per-cell **glow tint** turns neighbouring unlit cells warm grey, so they look half-lit (`out/cmp-almost-boards.png`).
  - The conflict signal (ring, tag and underline) is clear.
- **Hints.** The caption under the horizon pushes the board up 24 px. The hint ring pulses twice, then fades to a faint shadow. Under reduced motion it never appears.
- **The win** (row C): the "All lit · 0:07" pill appears at once, the plate glides to the top over about 500 ms, the rings of light flare and the sky warms. At about 1.2 s the card opens, the plate **jumps back to its old position and glides up a second time**, and the card fades in over it. It is beautiful in stills and janky in motion.
- **Restart** asks for confirmation and gives no toast, although the dock's Undo does restore the board.
- **Settings** have no colour or high-contrast option.
- **Fatigue.** The highest: 14 running CSS animations while idle (motes, breathing, a flicker on every lit tile). There are 0 rAF calls, so the cost is to attention, not CPU.

### Timing table

| | A | B | C |
|---|---|---|---|
| Win card after the last tap (phone, full motion) | 973 ms | 651 ms | 1,200 ms |
| Same, desktop | 977 ms | 680 ms | 1,235 ms |
| Same, reduced motion | ~50–60 ms | ~330 ms | ~360–380 ms |
| Focus after the win | "Random puzzle" | "Next puzzle" | "Next puzzle" |
| Board moves when a hint appears | 11 px | 0 px | 24 px |
| Press on a cell (mouse) | none | scale .965 + 1.5 px | none |
| Press on a button (mouse) | 1 px | 3 px | scale .96 |
| Running animations while idle | 0 | 0 | 14 |
| Cell size at 390×844 / 360×592 | 52.5 / 39 px | 60 / 54 px | 64 / 54 px |

Research target for comparison: C15 puts the card at 600–900 ms, with a hold of at least 100 ms.

---

## 3. How each language would host the three games

### A — Folio

**Marrowby: first screen.** On a phone, from the top:
- a running head with "@puzzle" and "SHIFT 1";
- the title "Marrowby Lost *Property*", with the last word in italic as house style;
- the standfirst: "Five lost things hang at Marrowby Halt tonight. One has no name.";
- the plate: a deep-blue night print with five brass hooks and paper tags, and the caption strip "Marrowby Halt" in the world's script face;
- the edition line "WEDNESDAY 27 JANUARY";
- **Begin the shift →**.

In play, the status-note zone becomes the **logbook**: three ruled serif lines show, the rest scroll, and the crossed-out "~~last~~" is native typography.
- *Fits:* the page voice already is a logbook.
- *Fights:* the vertical budget at 360×640. The caption strip and the folio line must drop in a compact folio.

**Marrowby: a matched-owner story card.** A slip rises with:
- the eyebrow "HOOK 2 · TOMASZ";
- 48 words of prose with a drop cap;
- **Continue** (ink) and an underlined **Skip story**.

The text is copied into Contents → "Story so far". This is the best fit of the three.

**Marrowby: the sealed ending.** The last logbook page lies under the tissue guard, which lifts after the solve. The blind stamp becomes an inked station stamp, "LOST PROPERTY · MARROWBY HALT". The pencil writes "Shift 1 · 9:42 · no hints · all five home". Dawn happens inside the plate only, as a world-owned palette swap.
- *Fights:* the stamp has to be inked, or nobody sees the payoff.

**Crossing Notes, phone with the keyboard up.**
- The running head collapses to the title and "Contents".
- The plate holds an 11×11 paper grid with cells of about 28–30 px.
- The clue bar uses the house italic, with a small-caps "4 ACROSS" eyebrow; Across/Down is a word toggle.
- The keyboard is flat and ruled: hairline keys, letters in Hanken 18/600, and a sunk fill on press.
- *Fits:* it has the most readable clue bar.
- *Fights:* flat keys give no tactility over 40+ keystrokes, and the platemark and caption strip cost about 30 px of height.

**Lantern Beds, the win.**
- *Fits:* the lanterns swell ring by ring inside the plate, the pencil line writes, and the colophon rule shows Time · Moves · Hints. Calm and right for a daily.
- *Fights:* the reward is too quiet. The stamp is invisible, and the blank band between toolbar and colophon reads as a glitch.

### B — Case & Inlay

**Marrowby: first screen.** The plate reads "Marrowby Lost Property" in the world's display face, with "Shift 1" and the hook line. The well holds the hook board: a 5×3 inlay of tags on brass hooks. The readout window becomes the logbook, but it shows only one line, with ◀ ▶ keys to step through. The start bed holds "Start the shift".
- *Fits:* lost property is an object world (a counter, tags, tickets).
- *Fights:* a deduction player needs to read three or more lines while placing chips. A one-line readout or a drawer hides the clues. The language needs a new "logbook strip" component.

**Marrowby: a matched-owner story card.** The ticket drawer slides out: a perforated ticket titled "Hook 2 · Tomasz", a 48-word vignette in Figtree 17, and the keys **Continue** and **Skip story**.
- *Fits:* ticket equals lost-property ticket. Delightful.
- *Fights:* the body face has no voice, so Marsh's lines cannot be handwritten or set in a serif under the current rules.

**Marrowby: the sealed ending.** Ticket E slides out of the case with the seat thump: "For whoever comes next." Then a second ticket. This is the best thematic payoff of the three.
- *Fights:* the case is achromatic, so dawn can only happen inside the inlay.

**Crossing Notes, phone with the keyboard up.**
- The well holds the 11×11 grid, with cells of about 30 px at 390 and about 27 px at 360.
- The readout window is the clue bar: "4 Across · Pesto herb · 5".
- The keybed **is** the keyboard: three rows of skirted caps, with ⇄ and ⌫ as 1.5-unit keys and the rocker reused for ⇄. Each key press plays the ±3% "key" click.
- *Fits:* the strongest of the three; the grammar was made for this.
- *Fights:* the case bezel and well padding cost about 46 px of width. At 360 the cells fall below the 28 px preference.

**Lantern Beds, the win.** The last lantern lands and the keys sink. A held breath. The inlay seats 2 px with a lantern-coloured bezel ring, a glint crosses, the lanterns pop ring by ring, and the ticket slides out at about 630 ms.
- *Fights:* the drawer covers the lit garden, and the print spoils the answer. Both are fixable (§5).

### C — Light as material

**Marrowby: first screen.** A blue-hour sky over the station, the title in the world's face, the goal line, the hook board resting on the horizon, a sun pill reading "0 of 5 home", and the dock. The logbook lines sit between the horizon and the dock, over the sky.
- *Fits:* night-shift mood, and the light rises as owners come home.
- *Fights:* text over moving motes, and room for only about two lines on a phone.

**Marrowby: a matched-owner story card.** The compact card at the bottom grows to about 300 px for a 48-word vignette, and the plate glides up.
- *Fights:* the card was designed for one line of 60 characters or fewer. With a tall card, "the lit board is never covered" stops being true.

**Marrowby: the sealed ending.** Daybreak: rings of light, the sky goes to day, and the sun rises over 2.4 s. The ending card appears at 1.2 s.
- *Fits:* the brief literally asks for "night-to-morning … as the first train passes".
- *Fights:* the shell owns the choreography, so this dawn is identical to every other game's win, and the twist loses its uniqueness. A world also may not add the train.

**Crossing Notes, phone with the keyboard up.**
- The header collapses and the board is 11×11 at about 32 px.
- The horizon and sun pill would have to count *filled* letters, because counting *correct* ones leaks answers while checking is off. That dilutes "light is progress".
- The dock gives way to the keyboard.
- *Fights:* motes drift and the flame flickers while you type. With the keyboard up, the horizon and sun pill compete with the clue bar for the little height left, so the horizon would probably have to drop. This is estimated, not measured.

**Lantern Beds, the win.**
- *Fits:* the best visual match, since the showcase *is* this world. The garden lights in rings and "The garden is lit." appears.
- *Fights:* the card at 1.2 s and the snap-back bug, and lanterns at dawn is a mixed metaphor.

---

## 4. Winner and runner-up (the argument, 120 words)

**Winner: B, Case & Inlay. Runner-up: A, Folio.** B plays best. It has the only real press: cells drop 1.5 px and scale to .965, and keys travel 3 px. Its states are triple-coded, and hints sit in a fixed readout, so the board never moves. Its ticket lands at 651 ms, inside the research window, with focus on Next. Its keys-and-readout grammar fits Crossing Notes, the hardest layout. A tells stories better: its serif voice, Contents page and colophon are already a logbook, a journal and a chapter end. But A presses nothing, hides its errors, leaves a blank band in its win, and its signature stamp is invisible on a phone. C makes the most beautiful card, but a buggy, monotone house.

## 5. Deal-breakers
- **C (structural, for a house style).**
  - "Light is progress, and only progress", together with a shell-owned dawn, means every one of 50 games ends in the same sunrise.
  - Word games with opt-in checking cannot light by correctness without leaking answers.
  - It also removes the high-contrast setting (check 29 ★). That part is fixable.
  - C works as *one world*, not as the house.
- **A and B: none.** Every problem found is fixable.
- **Must fix before anything ships (A and B):** the share or print grid equals the solution on a clean solve (A's `◐◐○○◐ / ○○○○◐ / ◐◐○○○ / ○○◐◐○ / ○○○○○`; B's 🟩/⬜ print). That violates ★66, "spoiler-free".

## 6. Five grafts into B
1. **From A: a prose voice.**
   - Let a world bring one OFL serif "voice" face for story prose: logbook lines, beat cards and the journal.
   - Adopt Folio's prose rules: 17/1.5, a drop cap on the first card, and italic for the voiced character.
   - B currently bans the world face from body text; keep that ban for UI only.
2. **From A: the Contents pattern.**
   - Use serif title + dotted leader + a one-line description for B's Menu and for "Story so far".
   - On a first visit, show word labels under the phone keys ("Undo · Hint · Menu"). Icon-only keys cost first-minute clarity.
3. **From C (with A's FLIP): keep the solved board in view on phones.**
   - Use a compact ticket of about 230 px, like C's card.
   - The seated inlay FLIPs into the room above it, as A's plate does.
   - The full ticket (figures and print) opens from "See your ticket".
4. **From C: a spoiler-free keepsake.** Replace the change-heat print and share grid with C's **light curve** (progress sampled across the move log), drawn as a strip on the ticket and as `▁▂▃▅▆█` in the share text.
5. **From C: earned light, scoped to the inlay.**
   - Let a world respond to progress *inside the inlay only*: Marrowby's station lamp warms with each owner home, and dawn comes at the sealed ending; Glazework's glaze deepens.
   - The shell's solve stays the seat, so story templates get their dawn without every game becoming a sunrise.

## 7. The winner's three biggest weaknesses, and fixes
1. **No home for story text on a phone.** The readout holds 1–2 lines, and drawers hide clues. Fixes:
   - Add a **logbook strip** variant of the readout: a dark window that expands to 3 lines and scrolls. Each line is a tappable row that highlights the chips it names.
   - Set the lines in the grafted voice face.
   - Use the ticket as the beat card, with **Skip story** as a secondary key and the text kept in the journal.
   - Use the Record drawer as "Story so far".
2. **The win hides the reward and spoils the answer.** The ticket drawer covers 40% of the board and dims the rest, and the print equals the solution on a clean solve. Fix: graft 3 (compact ticket plus FLIP) and graft 4 (light-curve print).
3. **The tactile promise lives only in CSS `:active`, and the case is wide.**
   - `:active` did not fire under emulated touch. iOS Safari shows `:active` only with a touch listener. Nothing sets the `.is-down` class the CSS already expects.
   - Fix: add and clear `.is-down` in the existing capture `pointerdown` / `pointerup` / `pointercancel` listener. Add a **compact case** below 380 px: bezel 14 → 6 px and a one-line plate. That also fixes the 39 px overflow and the Glaze/Mark label collision at 360, and gives crossword cells ≥ 28 px.

## 8. Every bug or confusion I hit

### A — Folio
1. The two-line hint note moves the board up 11 px (194 → 183), under the finger.
2. During the win the toolbar and mode switch vanish at about 585 ms. Empty paper and a half-pencilled "So…" follow until the colophon at about 973 ms (`jury/player-win-sequences.png`, row A). The card misses C15's 600–900 ms window.
3. The blind stamp (the signature beat) is a roughly 55 px colourless deboss, close to 1:1 contrast and unseen on a phone. The 1.2% "impression" cannot be perceived.
4. Under reduced motion the colophon opens about 50–60 ms after the last tap, with no hold. DESIGN says 300 ms.
5. The error state is only an underlined digit plus a small tag on the dark plate, and the status line gives no sentence. A first-timer misses it.
6. The share specimen reproduces the solution on a clean solve.
7. After a daily, the focused primary action is "Random puzzle".
8. At 360×592 the board is 259 px (72% of the width), with 39 px cells, under 44.
9. Cells have no pressed state, and buttons travel 1 px.
10. On a first visit the tissue guard greys the plate for about 1.4 s, so the first frame is not the poster.
11. The 1:1 thumbnail crop cuts the title to "de … co".
12. The "Board cleared. Undo" toast covers the tap-mode switch.
13. The copy "A TAP" and "Marks clear" is cryptic.
14. A timer runs by default in the running head.

### B — Case & Inlay
1. On a phone the win ticket covers rows 3–5 of the board and dims the rest, which hides the reward picture.
2. The print reads "darker tiles took more changes. It never shows the answer", but on a clean solve it is the answer. The share text is an emoji grid of the same.
3. The press relies on `:active`, which never fired under CDP touch. The `.is-down` class is styled but never set.
4. At 360×592 the page scrolls by 39 px, and "Glaze" collides with the "○ Mark" swatch.
5. Keys are icon-only below 480 px, so a first-timer must decode an arrow, a bulb and a hamburger.
6. The phone hook says "counts its block" without saying what a block is. The desktop example card that explains it is hidden on phones.
7. The first Tab stop on the title screen is the showcase's world radio. This is scaffolding only.
8. A timer ticks in the readout by default, right under the board.

### C — Light as material
1. **At the win the plate glides up, snaps back down 253 px when the card opens at about 1.2 s, then glides up again** (track: 77 → 330 → 76).
2. The hint caption moves the board up 24 px (328 → 304).
3. The hint ring fades to a faint shadow after two pulses, so it is gone by the second press. Under reduced motion it never shows.
4. There is no high-contrast setting: `settings` omits `colors`.
5. The glow tint on unlit cells beside satisfied numbers looks like a half-lit state.
6. 14 infinite CSS animations run while idle under "Auto" motion (motes, breathing, flame flicker).
7. The solve card comes at about 1,200 ms, well past C15's window.
8. In light mode the language barely shows. At 390×844 the board sits low, under an empty band of sky.
9. Cells have no pressed state. Buttons scale to .96, with a mouse only.
10. Restart asks for confirmation and shows no undo toast. The dock's Undo does work.
11. "2 of 9" shows on the poster before any move.
12. Begin is still fading in at 80 ms, so the first frame is not final.
13. The page is 294.8 KiB with a toy game, which leaves no room for a real game part under 300 KiB.
14. The Lantern world's navy + amber is a P31 machine-default pairing.
