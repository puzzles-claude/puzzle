# Global exemplars: how the best puzzle games and playful web pages earn "wow", and how one HTML artifact can do the same

**For:** @puzzle templates (single-file Claude artifacts, Claude Explore gallery). **Date:** 2026-12-10.
**Builds on:** `research/synthesis/digest-design.md`, `digest-product.md`, `product/best-in-class-web-puzzles.md`, `design/game-feel-and-ux.md`, `design/visual-art-direction.md`, and the craft studies `craft/sheet-city.md`, `craft/deep-time.md`, `craft/brightloom.md`. This file does not restate their numbers (the feel budget, the springs, the colour rules, the six worlds, the 20 Brightloom lessons). It adds what the wider world does, turns that into techniques, and checks the most important ones in code.

**Evidence labels**
- **H**: primary source read in full.
- **M**: primary source or reputable press, seen only through search-result summaries.
- **L**: my own knowledge or inference; no source found.

**Limits of this run, stated plainly**
- Direct page fetching was blocked by the network policy: `designingsound.org` and `www.audiokinetic.com` returned ENOTFOUND. So almost every external claim below is **M**, and quotes are as the cited article reports them.
- Allowing `designingsound.org`, `www.audiokinetic.com`, `gdcvault.com`, `media.gdcvault.com` and `disasterpeace.com` would let a follow-up raise the key claims to H.
- The Mini Metro tempo figure is internally inconsistent in the source (see T8).
- The Islanders "hover preview" claim is from memory (L).

**What was built:** ten self-contained demos in `/home/user/puzzle/research/craft/poc/` (no CDN, 6.8–16.3 KB each).
- Each was run in headless Chromium (Playwright) at 390×844 (touch) and 1240×800, with motion on and with `prefers-reduced-motion: reduce`: **40 runs, 0 page errors, 0 horizontal scroll, 0 targets under 44 px**.
- Screenshots are in `/tmp/claude-0/s/745098434361/scratchpad/craft-poc-shots/`. Every shot named in §4.2 was looked at, some through composite strips made from the original files.
- The harness is `/tmp/claude-0/s/745098434361/scratchpad/craft-poc-scripts/shoot.js`.

---

## TL;DR

1. **The first 10 seconds are won by a composed still that then comes alive, not by a feature.**
   - Monument Valley: "every screen could be framed and hung on a wall". Townscaper is "more of a toy than a game". Bruno Simon drops you into a world you can poke.
   - *Rule:* the first painted frame is the finished poster; motion starts within 100 ms and never blocks input (W01–W02, POC 01).
2. **The best games teach without words by making the next step hard to misread.**
   - The Witness teaches through ordered panel sequences, Gorogoa has no text, Cocoon builds a "mental staircase", and Railbound dropped text tutorials after players tapped past them.
   - *Rule:* at most 45 characters of instruction. After 4 s idle, a ghost demo plays on a *copy* of the piece, at most twice (W11–W12, POC 05).
3. **Visible causality is the best juice.** Mini Metro sonifies the network, Patrick's Parabox zooms through its own structure, and Dorfromantik rewards fit.
   - *Rule:* consequences travel by grid distance at 30–70 ms per cell, and numbers count or roll; they never jump (W14–W15, W24–W25; POC 03, 09).
4. **Tactility has three parts: a press on `pointerdown`, a release true to the material, and a sound true to the material.**
   - Unpacking ships 14,000+ foley files. Every Hidden Folks sound is a human mouth. In The Room, "subconscious is very good at picking up lag".
   - *Rule:* one material per world, with synthesized voices. Measured spring overshoot: paper 0.68 px, ceramic 0.48 px, wood 0.25 px (W08–W10, POC 02).
5. **Music grows with the solve and steps back while you think.**
   - Mini Metro's score is serial, with no loops. Cocoon wanted "music with no loops for a puzzle game with potentially long thinking breaks". A Monster's Expedition quiets when you pause.
   - *Rule:* layers enter with progress; an instant tick plus a note quantized to the next 16th; a −9 dB duck after 6 s idle.
   - Offline render measured at peak −7.2 dBFS, RMS −23.6 dBFS, 0 clipped samples (W31–W34, POC 07).
6. **The solve is a short sequence with a held breath: land, hold 150 ms, sweep, lift, particles, card at about 700 ms, focus on "Next".**
   - Peggle's Extreme Fever is the ceiling; puzzle templates should use a fraction of that amplitude.
   - Particles are clipped around every text box, because phones have no empty gutters (W20–W23, POC 04).
7. **Light is one parameter.** Alto's Odyssey runs a day cycle; Monument Valley painted colour scripts.
   - One sun value can drive every colour through OKLab. But check contrast across the *whole* ramp: the naive ramp fell to **2.39:1** at dusk, and a surface-keyed rim held **3.89:1** (W27–W30, POC 06).
8. **Accessibility is designed, not bolted on.** Hue puts symbols in its colours; Celeste reframed help as Assist Mode.
   - *Rule:* every state is coded by hue, lightness *and* shape. Measured minimum OKLab ΔE between fills: **25.4** under any colour-vision simulation and **16.5** in greyscale. The high-contrast theme reaches 23.1 in greyscale (W35–W38, POC 08).
9. **Continuity between screens says "premium".** The level thumbnail grows into the board (shared element, 420 ms) and the chrome follows in a 40 ms stagger. Exits take about 0.75× the entry time (W16–W17, POC 10).
10. **The leading designers publicly refuse manipulation.**
    - Zach Gage talks about resisting dark patterns. Townscaper's designer: "When you keep score, you play to the score."
    - A peer-reviewed Candy Crush study (n=60) found near-misses produce the strongest urge to keep playing.
    - *Rule:* never manufacture a near-miss; failure copy informs, it does not sell.
11. **The web exemplars win on craft density, not budget.** Neal.fun ("In the age of slop, craft is rebellion"), Puzzmo's thumbnail-first redesign, abeto's Awwwards Sites of the Year.
    - Our equivalent: one idea per page, a designed thumbnail-quality first frame, and a signature moment per template.
12. **Originality is a method, not a mood.**
    - Start from a verb and a material, and write a direction card (world, material, light, sound, motion, type, palette).
    - Then run a distance test against the trade-dress traps (*Tetris v. Xio*) and a "name that game" critic test before building (§6).

---

## 1. Exemplar teardowns

Each entry covers the same points:
- **Wow** (first 10 s);
- **Teach** (onboarding);
- **Juice** (feedback);
- **Art**;
- **Sound**;
- **Win** (the win moment and sharing);
- **Take** (what @puzzle should take).

"Wow" judgements are my analysis. Facts carry their source and label.

### Premium puzzle games

**T1. Monument Valley** (ustwo games, 2014; Apple Design Award 2014)
- **Wow:** impossible isometric architecture in a pastel palette, still enough to print. Ken Wong's bar was "every screen could be framed and hung on a wall".
- **Teach:** one touch verb (walk, turn), with handles shaped to invite turning.
- **Juice:** the world rotates and re-connects; the UI never moves.
- **Art:** a wall of chapter colour scripts (GDC Europe 2014, "Less Game, More Experience").
- **Sound:** Stafford Bawler (Develop 2014 audio award). In MV2 (Todd Baker), elements "chime and chirp when you swipe or tap".
- **Win:** a quiet architectural resolution, no score.
- **Take:** the board is a framed print; each touchable part's *shape* says how to touch it.
- Sources: [Creative Bloq](https://creativebloq.com/computer-arts/making-monument-valley-71412213), [ADA 2014](https://developer.apple.com/design/awards/2014/Monument-Valley/), [MCV on Bawler](https://mcvuk.com/development-news/heard-about-the-sounds-of-monument-valley), [A Sound Effect, MV2](https://asoundeffect.com/behind-beautiful-sound-monument-valley-2-todd-baker/). M.

**T2. Gorogoa** (Jason Roberts, 2017)
- **Wow:** four hand-drawn frames. A door in one frame lines up with a picture in another.
- **Teach:** no text at all. Roberts: "the source of all your power is where you choose to look" (GDC 2018, "The Design of a Cosmic Acrostic"). The rigid four-frame limit improved the puzzles.
- **Juice:** when two images align they snap, and the reward is a *new picture* that animates.
- **Take:** reward correctness with an image, not a number; frames work as windows.
- Sources: [GDC 2018 session summary](https://gonintendo.com/archives/282371-gdc-2018-session-gorogoa-the-design-of-a-cosmic-acrostic), [Game Developer](https://www.gamedeveloper.com/design/how-rigid-design-limitations-improved-i-gorogoa-i-s-puzzles). M.

**T3. The Witness** (Thekla, 2016)
- **Wow:** a saturated island where every puzzle is a line panel set in the world.
- **Teach:** each panel sequence isolates one idea, and difficulty climbs inside the sequence. Blow: "The key to these puzzles is in the player's head."
- **Juice:** the traced line glows; a solved panel lights the cable to the next one, so feedback *points onward*.
- **Sound:** wind, steps and a panel buzz; no music.
- **Take:** a level list is a lesson plan; a solved state should point at what comes next.
- Sources: [TIME interview](https://time.com/4355763/the-witness-jonathan-blow-interview), [Engadget](https://www.engadget.com/2014/06/12/the-witness-and-the-joy-of-intuition/). M.

**T4. Baba Is You** (Hempuli, 2019)
- **Wow:** the rules are pushable words. "BABA IS YOU" is title, rule and control scheme at once.
- **Teach:** the first levels let you break a rule almost by accident.
- **Juice:** every sprite wobbles, so even a still screen feels hand-made. Rules apply the moment three words line up.
- **Art:** started at a 48-hour jam; the final look took about six weeks of mock-ups. The wobble came from Teikari's earlier games, and he credits *Crayon Physics Deluxe*.
- **Win:** unlimited, instant undo.
- **Take:** a living idle costs almost nothing (W07); a rule can be an object on the board (W04).
- Sources: [Filmstories](https://filmstories.co.uk/gaming/pushing-boundaries-with-baba-is-you/), [Game Developer](https://www.gamedeveloper.com/design/designing-i-baba-is-you-i-s-delightfully-innovative-rule-writing-system), [Red Bull](https://www.redbull.com/al-sq/baba-is-you-interview). M.

**T5. Patrick's Parabox** (Patrick Traynor, 2022)
- **Wow:** boxes contain levels that contain boxes, and the camera dives in.
- **Teach:** "system-centric puzzle design" — explore one consequence of the system at a time (GDC 2024).
- **Juice:** smooth shrink/grow when entering a box; its animation code got its own talk (ThinkyCon 2025).
- **Art:** flat colour per level.
- **Take:** a zoom transition is a promise of depth. W16 uses the same continuity without the recursion.
- Sources: [GDC 2024 slides](https://media.gdcvault.com/gdc2024/Slides/GDC+slide+presentations/Traynor_Patrick_SystemCentricPuzzle.pdf), [ThinkyCon 2025](https://thinkygames.com/events/thinkycon/2025/talks/programming-of-patricks-parabox/). M.

**T6. A Monster's Expedition** (Draknek & Friends, 2020)
- **Wow:** a world of tiny islands; you push trees over to make bridges.
- **Teach:** none in text; the next island shows the next idea.
- **Sound:** the music quiets when you stop to think. Design principle: "all the systems need to either work to remove friction … or to provide rest."
- **Take:** undo and reset are friction removal; silence is rest (W19, W33).
- Sources: [Game Developer](https://www.gamedeveloper.com/game-platforms/the-relaxing-open-world-puzzle-design-of-i-a-monster-s-expedition-i-), [Edge](https://magzter.com/stories/Puzzle-Gaming/Edge/A-MONSTERS-EXPEDITION). M.

**T7. Railbound** (Afterburn, 2022; Apple Design Award, Interaction)
- **Wow:** you draw track with a finger, then the carriages clack through.
- **Teach:** laying track is "as simple as finger painting". Text tutorials were dropped after *Golf Peaks* playtesters tapped straight past them.
- **Juice:** carriages couple with a clank; the run itself is the reward.
- **Art:** made with Vile Monarch, inspired by French graphic novels.
- **Take:** use one continuous gesture; replay the solution as the celebration (W18, W43).
- Sources: [Game World Observer](https://gameworldobserver.com/2022/06/03/afterburn-railbound-making-of-interview), [Progressive Robot](https://blog.progressiverobot.co.uk/behind-the-design-railbound). M.

**T8. Mini Metro** (Dinosaur Polo Club, 2015; music by Disasterpeace)
- **Wow:** a transit map that draws itself and plays itself.
- **Teach:** drag from station to station; everyone already knows how to read the map.
- **Sound:** serialism.
  - Each line is a repeating pulse sequence at a constant pitch, and each station is one pulse.
  - Station shape sets the timbre. A train carrying passengers is tonal; an empty one is noise.
  - One in-game hour is 0.8 s, described as one beat "at 72 bpm". 0.8 s per beat is actually 75 bpm, so treat the figure as approximate.
- **Win:** the network map *is* the score screen and the screenshot.
- **Take:** sonify state, not only events (W26, W31).
- Sources: [Disasterpeace postmortem](https://disasterpeace.com/blog/mini-metro.postmortem.html), [serialism talk](https://disasterpeace.com/blog/mini-metro.serialism-talk), [Kill Screen](https://www.killscreen.com/music-urban-commute-designing-mini-metros-soundtrack/). M.

**T9. Islanders** (Grizzly Games, 2019)
- **Wow:** low-poly islands with soft light.
- **Teach:** the team's recurring question was "Can we make it simpler?"
- **Juice:** while you hover, it previews the points a placement would earn before you commit. (L: from memory, unsourced.)
- **Take:** preview the consequence before the commit (W40).
- Sources: [N4G interview](https://n4g.com/news/2438007/a-chilled-and-exclusive-interview-with-islanders-developer-grizzlygames), [Game World Observer](https://gameworldobserver.com/2019/06/14/islanders). M/L.

**T10. Townscaper** (Oskar Stålberg, 2021)
- **Wow:** click the water and a house appears; the town re-solves its shape around it.
- **Teach:** nothing to teach. It is "more of a toy than a game", "radically casual".
- **Stance:** "When you can win, you play to win. When you keep score, you play to the score."
- **Take:** the first tap must make something beautiful; let the system do the craft (P4).
- Sources: [PC Gamer](https://www.pcgamer.com/townscapers-developer-on-how-its-radically-casual-design-is-inspiring-a-new-wave-of-low-stress-builders-to-adapt-the-blueprint/), [Game Developer](https://www.gamedeveloper.com/game-platforms/how-townscaper-works-a-story-four-games-in-the-making). M.

**T11. Dorfromantik** (Toukana, 2021)
- **Wow:** a calm hex diorama that grows tile by tile.
- **Teach:** a low barrier to entry is one of the design pillars, with minimalism the other.
- **Juice:** a perfect edge fit is rewarded (the specific chime is L).
- **Art:** impressionist and naïve-art mood boards.
- **Win:** the finished landscape becomes a souvenir.
- **Take:** reward *fit* quietly; let the board accumulate into a picture.
- Sources: [80.lv](https://80.lv/articles/how-dorfromantik-expands-its-cozy-world-through-minimalist-design), [Game Developer](https://www.gamedeveloper.com/disciplines/sparking-joy-through-tile-placement-in-idyllic-village-builder-i-dorfromantik-i-). M.

**T12. Florence** (Mountains, 2018; Apple Design Award 2018)
- **Wow:** an interactive comic in which the puzzles are feelings.
- **Teach:** conversation is a jigsaw of speech bubbles. The pieces get fewer as the couple grows closer, and argument pieces are jagged. Wong: "I think of the mini-games as metaphors."
- **Take:** the puzzle's shape can carry meaning; feedback can be narrative.
- Sources: [80.lv GDC postmortem](https://80.lv/articles/gdc-a-florence-postmortem), [Milanote](https://www.milanote.com/the-work/lead-designer-of-monument-valley-deconstructs-his-latest-game-florence). M.

**T13. Unpacking** (Witch Beam, 2021)
- **Wow:** pixel-art boxes, and every object has a specific sound on every surface.
- **Sound:**
  - 14,000+ foley files, cut from about 75K recorded.
  - Items on soft surfaces share sounds.
  - How you move the mouse decides a soft or an aggressive placement sound.
  - The realism of the sound is set against impressionistic visuals.
- **Teach:** no text; the room itself shows where things belong.
- **Take:** surface-aware sound is the cheapest premium signal (W10, W45).
- Sources: [Kotaku](https://kotaku.com/hit-puzzle-game-unpacking-features-14-000-audio-fil-1848000220), [Game Developer](https://www.gamedeveloper.com/marketing/auditory-tales-from-the-making-of-zen-puzzler-unpacking), [A Sound Effect](https://www.asoundeffect.com/unpacking-game-audio/). M.

**T14. A Little to the Left** (Max Inferno, 2022)
- **Wow:** tidying puzzles, interrupted by a cat.
- **Help:** interactive hints, plus a "Let It Be" skip that carries no shame.
- **Art:** a fixed palette of about 10 colours; sketched first, then finished.
- **Take:** a hint ladder (W46) and a dignified skip.
- Sources: [MCV "When We Made"](https://www.mcvuk.com/business-news/when-we-made-a-little-to-the-left/), [Game Developer](https://www.gamedeveloper.com/design/the-methodical-catharsis-of-tidying-in-a-little-to-the-left). M.

**T15. Cocoon** (Geometric Interactive, 2023)
- **Wow:** you carry worlds inside orbs.
- **Teach:** "without saying anything": a "mental staircase", never too many orb worlds active at once.
- **Sound:** every sound synthesized (Jakob Schmid). "Music with no loops for a puzzle game with potentially long 'thinking breaks'". Musical cues guide the player. A rhythm orb was cut as too distracting.
- **Take:** synthesis suits Web Audio, and there are no loops during thinking time (W31, W33).
- Sources: [A Sound Effect](https://www.asoundeffect.com/cocoon-game-audio/), [GamesRadar](https://www.gamesradar.com/how-cocoons-silent-alien-world-found-its-voice-with-synthetic-sound). M.

**T16. Hidden Folks** (Adriaan de Jongh and Sylvain Tegroeg, 2017)
- **Wow:** a hand-drawn, monochrome panorama in which everything you tap reacts.
- **Sound:** every sound is de Jongh's mouth, mastered by Martin Kvale.
- **Art:** drawn on paper and scanned.
- **Take:** density of small delights, and a human-made sound signature.
- Sources: [Wertn interview](https://wertn.com/2017/11/interview-sylvain-tegroeg-hidden-folks/), [AV Club](https://www.avclub.com/for-hidden-folks-designer-adriaan-de-jongh-games-a). M.

**T17. The Room** (Fireproof, 2012)
- **Wow:** a heavy, ornate box fills the screen.
- **Touch:** "no floating d-pads"; parts move with physical momentum; "subconscious is very good at picking up lag".
- **Take:** direct manipulation with weight; latency is felt even when not seen (C11).
- Sources: [Pocket Gamer, "Behind the touchscreen"](https://www.pocketgamer.com/the-room/behind-the-touchscreen-the-room/). M.

**T18. Lara Croft GO** (Square Enix Montréal, 2015)
- **Wow:** a turn-based board that reads as a painting.
- **Teach:** enemies telegraph what they will do.
- **Art:** influenced by *Another World* and Tintin. A diorama look was dropped because Lara is athletic.
- **Take:** a flat, readable play surface with the sculpting on the housing (W06).
- Sources: [Kam Yu interview](https://www.tombraider.com/news/video-games/kam-yu-talks-art-and-design-in-the-lara-croft-games), [Pocket Gamer.biz](https://www.pocketgamer.biz/the-making-of-lara-croft-go/). M.

**T19. Threes!** (Sirvo, 2014)
- **Wow:** number tiles with faces and voices.
- **How it was made:** 14 months of work and a dev blog of about 45,000 words. Vollmer made the faces "just small enough that they could almost be overlooked". Voices can be turned off separately from the music.
- **Take:** personality on pieces (W42); separate toggles for voices and music.
- Sources: [Pocket Gamer.biz](https://www.pocketgamer.biz/feature/58813/fighting-the-monsters-the-making-of-threes/), [Game Developer (Wohlwend)](https://gamedeveloper.com/design/-i-threes-i-co-creator-wohlwend-on-the-value-of-minimalist-game-design). M.

**T20. Dots and Two Dots** (Dots, 2013–2014)
- **Wow:** flat circles, and a pop when the line closes.
- **Origin:** Moberg sketched four dots forming a square, inspired by a Yayoi Kusama exhibition.
- **Juice:** the line follows your finger and snaps from dot to dot.
- **Take:** a chain gesture with snapping (W49); one sound family.
- Sources: [AIGA Eye on Design](https://eyeondesign.aiga.org/new-york-citys-dots-sees-mobile-games-as-art/), [TechCrunch](https://techcrunch.com/2013/05/01/dots-the-most-beautiful-mobile-game-ive-ever-seen/amp/). M.

**T21. Alto's Odyssey** (Team Alto, 2018; Apple Design Award 2018)
- **Wow:** layered silhouettes under a 24-hour day/night cycle with weather.
- **Zen mode** removes scores, coins and power-ups.
- **Art:** Harry Nesbitt cites minimalist, impressionistic influences.
- **Take:** one-parameter light (W27, W44); a zen toggle.
- Sources: [The Next Web](https://thenextweb.com/news/how-altos-odyssey-transports-players-to-a-whole-new-world), [Road to the IGF](https://www.gamedeveloper.com/business/road-to-the-igf-team-alto-s-i-alto-s-odyssey-i-). M.

**T22. Prune** (Joel McDonald, 2015)
- **Wow:** you grow a tree toward the light by swiping to cut.
- **Facts:** music by Kyle Preston; 100k copies in the first month; an Apple 2015 Game of the Year (the iPad category is L).
- **Take:** one verb, and the art *is* the play surface.
- Sources: [Isthmus](https://isthmus.com/news/news/joel-mcdonald-app-prune/), [Wikipedia](https://en.wikipedia.org/wiki/Prune_(video_game)). M.

**T23. Euclidea** (HORIS, 2014)
- **Wow:** compass and straightedge, and constructions you learn become tools you keep.
- **Feedback:**
  - three goals per puzzle (L, E and V stars);
  - precise points are pinned automatically;
  - shortcuts are added as constructions are learned.
- **Take:** progression by earned tools; optional extra goals (P10).
- Source: [App Store listing](https://apps.apple.com/app/id927914361). M.

**T24. Zach Gage's puzzles** (Good Sudoku, Knotwords, Typeshift; often with Jack Schlesinger)
- **Good Sudoku:** hints teach techniques; notes fill themselves in; the board highlights your focus.
- **Knotwords:** "the generator matters most", and the generators play their own puzzles to evaluate them.
- **Stance:** Gage wants a "sandbox" where players "feel comfortable playing around", and he speaks openly about resisting dark patterns.
- **Take:** a hint is a lesson, generator quality is the game, and nothing is manipulative.
- Sources: [Vice on Good Sudoku](https://www.vice.com/en/article/good-sudoku-is-making-me-good-at-sudoku), [Six Colors on Knotwords](https://sixcolors.com/post/2022/04/knotwords-offers-crossword-puzzles-without-clues/), [Six Colors interview on dark patterns](https://sixcolors.com/post/2024/08/interview-game-developer-zach-gage-on-pile-up-poker-and-resisting-dark-patterns/). M.

**T25. Return of the Obra Dinn** (Lucas Pope, 2018; IGF 2019 Grand Prize and Excellence in Narrative)
- **Wow:** a frozen, one-bit moment of death.
- **Technique:** render 8-bit greyscale, then a 1-bit post pass with an 8×8 Bayer matrix and 128×128 blue noise. Dither is sphere-mapped so it stays stable as the camera turns. Readability of faces drove the choices.
- **Teach:** fates are confirmed only three at a time (L), which stops guessing.
- **Take:** a strict constraint can become the brand (W41).
- Sources: [PC Gamer](https://www.pcgamer.com/lucas-pope-on-the-challenge-of-creating-obra-dinns-1-bit-aesthetic), [Game Developer](https://www.gamedeveloper.com/disciplines/-i-return-of-the-obra-dinn-i-takes-grand-prize-at-the-21st-igf-awards-). M.

**T26. Peggle** (PopCap, 2007): the ceiling of celebration
- **Extreme Fever:** slow-motion zoom on the final ball, Ode to Joy, rainbows.
- **History:** it began as a placeholder joke, and the name comes from pachinko "Fever". "If there is one thing that will never change about Peggle, it's 'Extreme Fever.'"
- **Take:** dwell on the *final cause* (W20). A calm puzzle uses about a tenth of the amplitude, with the same order of beats.
- Sources: [PC Gamer, making of](https://pcgamer.com/the-making-of-peggle/2), [Gamezebo](https://www.gamezebo.com/news/peggle-how-a-spark-started-a-fever/). M.

### Web exemplars

**T27. Puzzmo** (Zach Gage and Orta Therox; Hearst, 2023)
- **Wow:** a daily paper of games, each with its own art.
- **Redesign (2025):** thumbnails above headings, and a new web-only design system.
- **History:** Pile-Up Poker was nearly cancelled.
- **Take:** the thumbnail is the menu; the first frame of a template should work as one.
- Sources: [Puzzmo redesign post (staging mirror)](https://blog-puzzmo-com-staging.vercel.app/posts/2025/02/06/redesign), [Game Developer on Pile-Up Poker](https://gamedeveloper.com/design/how-pile-up-poker-survived-cancellation-to-become-a-puzzmo-hit). M.

**T28. NYT Connections and LinkedIn Games**
- **Connections:** shows "One away" when three of four are right. The editor, Wyna Liu, does not design the web UI.
- **LinkedIn:** Queens (May 2024), Tango (Oct 2024) and Zip (Mar 2025, a "warm-up" learned in seconds), built by the News team.
- **Take:**
  - one honest line of feedback;
  - very short warm-up formats.
  - The grid layouts of these games are trade-dress traps (§6), and ZIP is a registered mark.
- Sources: [InsideHook](https://www.insidehook.com/internet/connections-editor-wyna-liu-make-break-your-day), [TechCrunch](https://techcrunch.com/2024/05/01/linkedin-launches-gaming-three-logic-puzzles-aiming-to-extend-time-spent-on-its-networking-platform), [LinkedIn on Zip](https://news.linkedin.com/2025/linkedin-announces-zip-). M.

**T29. Neal.fun and The Password Game** (Neal Agarwal)
- **Wow:** one idea per page, playable at once. The Password Game parodies password rules that keep escalating.
- **Stance:** "In the age of slop, craft is rebellion."
- **Take:** no chrome; the joke lands in about 3 s.
- Sources: [Working Theorys](https://www.workingtheorys.com/p/the-craft-neal-agarwal), [Kotaku](https://kotaku.com/password-game-google-chrome-neal-app-browser-captcha-1850589646). M.

**T30. Bruno Simon, abeto, and Google's Champion Island**
- **Bruno Simon:** his 2019 folio lets you drive a toy car with physics through his portfolio (Awwwards Site of the Day). The 2025 rebuild was called "ten times better".
- **abeto:** made the Awwwards Sites of the Year for 2024 (Igloo Inc) and 2025 (Messenger).
- **Champion Island Games (2021):** the largest interactive Doodle, with seven sports games, an opening by STUDIO4°C, and mouse, keyboard and mobile controls.
- **Take:** these are WebGL-heavy. We keep the *idea* — a world you can poke, with an animation-grade intro — in Canvas, CSS and SVG, with a static poster fallback.
- Sources: [Bruno Simon case study](https://medium.com/@bruno_simon/bruno-simon-portfolio-case-study-960402cc259b), [Awwwards: abeto](https://www.awwwards.com/abeto/), [Awwwards SOTY 2024](https://www.awwwards.com/annual-awards-2024/site-of-the-year), [Wikipedia](https://en.wikipedia.org/wiki/Doodle_Champion_Island_Games). M.

---

## 2. Patterns

Each rule cites the teardowns (T#) or an earlier @puzzle study. The numbers are ours, tuned in the demos.

### 2.1 First impression and title screen
- **P1. The first frame is the poster** (T1, T29, Deep Time).
  - Paint the finished composition before any script-driven entrance. No spinner and no blank frame.
  - A fixed seed gives the same poster on every load, which also makes the gallery screenshot reliable.
- **P2. Motion within 100 ms, input from frame 1.**
  - The entrance totals 500–900 ms. POC 01 uses 38 ms per ring with a spring (ζ .58, 520 ms) and puts the goal line at 620 ms.
  - Never gate input on the entrance.
- **P3. One idea per first screen** (T29, T10). At most 25 words before play (Brightloom lesson 4).
- **P4. Toy before game** (T10, T16). The first tap anywhere should produce something pleasing, even if it does not advance the puzzle.
- **P5. The title can be a piece of the world** (T4, T1): set in the board's material, sitting on the housing, or made of pieces.

### 2.2 Teaching without text
- **P6. A sequence is a lesson** (T3, T5, T15). Each early level isolates one rule; level n+1 differs from level n by one element.
- **P7. Make the first level hard to fail.** One legal move, or one obviously reachable goal (T7, T4).
- **P8. Demonstrate; don't describe** (T7, POC 05).
  - After 4 s idle, a ghost hand performs the move on a 40%-opacity dashed copy, so nobody thinks the game played itself.
  - At most twice, 3 s apart. It is cancelled within one frame by any input.
- **P9. Hints teach before they tell** (T24, T14). The ladder: region, then technique name, then the move. Skip with dignity.

### 2.3 Diegetic and minimal UI
- **P10. State lives in the world** (T8, T17, T12). The map is the score; a counter is engraved on the housing; the level number is a tag.
- **P11. At most two chrome overlays, and the board is the only saturated colour** (Sheet City, Brightloom lesson 1). Chrome is neutral or a tinted neutral of the world.
- **P12. Settings sit behind one pill.** Pausing dims the world; it does not cover it.

### 2.4 Tactility
- **P13. Press on `pointerdown`, commit on `pointerup`** (T17, POC 02).
  - Travel 2–3 px; the edge shadow collapses 4→1 px in 60 ms.
  - Cancel if the pointer drifts more than 10 px.
  - Keep the depth change under reduced motion: it is information.
- **P14. The release follows the material.**
  - Paper squashes, keeping volume (sx = 1/sy, squash .06).
  - Ceramic and wood only overshoot in translation (ζ .5 and .62).
  - Measured overshoot: 0.68 / 0.48 / 0.25 px.
- **P15. Every material has a voice** (T13, T16). Synthesize it. Use 3–5 variations per action with ±3% pitch and ±1.5 dB, and never repeat the same variation twice in a row (W45).
- **P16. Haptics.** `navigator.vibrate` exists only on Android Chrome, and only after a gesture.
  - Use 8–12 ms for a place and [12, 40, 12] for a solve (L).
  - Never rely on it: iOS Safari has no vibration API.

### 2.5 Motion language
- **P17. Duration ladder:**
  - press 60–80 ms;
  - place 140–200 ms;
  - spring settle 300–420 ms;
  - screen transition 320–420 ms;
  - celebration card at about 700 ms;
  - whole solve sequence at most 1.5 s.
- **P18. Exits run about 0.75× the entry and accelerate** (`cubic-bezier(.3,0,.8,.15)`).
  - Entries decelerate (`.2,0,0,1`, or `.05,.7,.1,1` for emphasis).
  - Springs are sampled into CSS `linear()` (W05).
  - Apple's bounce scale is a useful dial: 0 is the default, about .15 is brisk, and .3 is noticeably bouncy.
- **P19. Stagger 30–45 ms per item or ring, with the total stagger capped at 300 ms.**
- **P20. Anticipation and hit-stop.** Hold for one beat (100–150 ms) before a big reveal (T26, POC 04).
- **P21. Machines animate, humans are instant** (Brightloom).
  - A hint, a reset or an auto-fill tweens over 300–600 ms.
  - The player's own move applies in the same frame, then decorates.
- **P22. Make every animation seekable.** Use Web Animations created up front with delays, so `__qa.seek(ms)` can freeze any frame for screenshots.
  - QA lesson from POC 09: wait two `requestAnimationFrame`s after seeking before a screenshot. One early run captured a frame without the flying chip; the cause was not isolated, but the two-frame wait made every later run stable.

### 2.6 Colour and light
- **P23. Light is one parameter** (T21, T1).
  - One sun value drives sky, key tint, shadow length and emission through OKLab keyframes.
  - Four keys are needed (night, dusk, afternoon, noon): with three, the afternoon went muddy (POC 06).
- **P24. Check contrast across the whole ramp, not only the endpoints.**
  - The naive rim fell to 2.39:1 at e ≈ .33.
  - Choosing the rim per surface held it at 3.89:1, scanned over 101 steps.
- **P25. A fixed palette of about 10 colours plus neutrals** (T14). One hue ramp and at most two accents (Deep Time).
- **P26. A strong constraint is a brand** (T25). One-bit, two-ink Riso (POC 03) and a single glaze family (POC 01) are all memorable.
- **P27. One light direction**, with a two-layer contact shadow: a 1 px dark "AO" line plus a soft cast shadow.

### 2.7 Typography in games
- **P28.** A display face for the title and result only; a UI sans for everything else; at most 6 sizes.
  - Minimum 12 px; instructions at least 14 px (Brightloom lesson 2).
- **P29. Every changing number uses tabular figures in fixed 1ch columns, and rolls or counts.**
  - POC 09 measured identical column widths: 34.2 px at 390, 40.5 px at 1240.
  - Screen readers get one polite live region holding only the final value.
- **P30. Letters can be objects** (T4, T24). In word games the tile *is* the type.
- **P31. Avoid machine-default pairings:** cream + serif + rust, pale blue-grey + timid blue, navy + amber or neon, purple gradients, newspaper pastiche, glassmorphism, emoji icons, Bricolage Grotesque.

### 2.8 Sound design and adaptive music
- **P32. Sonify state, not only events** (T8). Layers enter with progress: bed, pulse, bass at ⅓, sparkle at ⅔ (POC 07).
- **P33. No loops during thinking breaks; duck when idle** (T15, T6). −9 dB after 6 s idle (τ .7 s); the next input restores it (τ .08 s).
- **P34. Use scales that cannot clash.** Pentatonic arrivals with an 8-voice cap; drop a repeat of the same note within 120–160 ms; drop anything more than 200 ms late.
- **P35. Feedback first, music second** (POC 07). A sine tick at 0 ms, plus a note quantized to the next 16th (≤ 197 ms at 76 bpm).
- **P36. Respect the platform.**
  - Sound is off by default and unlocks on `pointerup` or `click`.
  - Separate toggles for music and effects (T19).
  - Peak ≤ −6 dBFS through a compressor, verified with `OfflineAudioContext`.

### 2.9 The solve moment and celebration
- **P37. The sequence:**
  - land (spring 340 ms);
  - hold 150 ms;
  - light sweep 150–850 ms;
  - ring lift at 200 + 45 ms × ring;
  - particles from 300 ms;
  - card at 700 ms;
  - focus on "Next" at about 960 ms (POC 04).
- **P38. Amplitude scales with the achievement** (T26). A daily small puzzle gets the sweep and the card; a chapter finale gets everything.
- **P39. The reward is a picture, a replay or a souvenir** (T2, T7, T8, T11), not a bigger number.
- **P40. Particles never cross text.** On phones there are no empty gutters, so clip the canvas around text boxes with an evenodd clip and a 6 px margin (POC 04).
- **P41. Sharing is a deterministic replay in the hash**, plus a spoiler-free result line (Deep Time).

### 2.10 Progression feel
- **P42. Earned tools and optional extra goals** (T23). A new idea per chapter (T3, T15). Progress shown as a picture, such as a growing map or garden, not a bar.
- **P43. Level select made of real thumbnails** (T27). The chosen thumbnail grows into the board (POC 10).

### 2.11 Dark patterns to avoid
- **P44. Never manufacture near-misses.**
  - In the Candy Crush study (Larche et al., *J Gambling Studies* 2016, n=60), near-misses were the most arousing and the most frustrating outcome, and produced the biggest urge to keep playing.
  - The real-world example is "Out of moves! You only needed 2 more jellies". Source: [Springer](https://link.springer.com/article/10.1007/s10899-016-9633-7). M.
  - "One away" (T28) is acceptable because it is true, useful and sells nothing.
- **P45. Also banned:** energy timers, streak guilt, loss framing, confirmshaming, countdown offers, fake scarcity, interstitials and nag prompts.
  - Streaks, if any, are optional and forgiving.
  - Timers are off by default. Townscaper's line explains why: "When you keep score, you play to the score" (T10, T24).

### 2.12 Accessibility done beautifully
- **P46. Triple-code every state:** hue, a lightness step and a shape or pattern (Hue adds symbols; POC 08).
- **P47. Frame help as respect.** Celeste renamed "Cheat Mode" to Assist Mode: "A wheelchair ramp doesn't ruin stairs." ([Game Accessibility Guidelines](https://gameaccessibilityguidelines.com/celeste-assist-mode), M.) Skip with dignity (T14).
- **P48. Design a real high-contrast theme**, not a filter.
  - It applies under `prefers-contrast: more`; `forced-colors` falls back to system colours.
  - Reduced motion is a *designed* alternative: 150 ms fades, static routes and still hands.
- **P49. Focus is part of the world's material:** a world-coloured ring over a dark keyline, readable on both light and dark tiles.

---

## 3. What this adds to the earlier @puzzle studies

Settled earlier, and only used here:
- the feel budget;
- the spring parameters;
- OKLCH rules;
- the six worlds;
- the Sheet City and Deep Time scheduling numbers;
- the Brightloom lessons on chrome, type and labelled undo.

New in this file:
- the 30 external teardowns with sources;
- 49 single-file techniques;
- ten measured demos;
- four engineering findings:
  1. contrast collapses in the middle of time-of-day ramps;
  2. particles have to be clipped around text on phones;
  3. a `repeat(n,1fr)` grid holding percentage-sized SVG overflowed to a 681 px scroll width on a 390 px phone. Fix it with `minmax(0,1fr)`, `min-width:0` and `aspect-ratio`;
  4. seek, then wait two frames before a QA screenshot.
- A craft bar written for an AI critic (§5) and an originality method (§6).

---

## 4. WOW catalogue

### 4.1 Techniques that fit in one HTML file

Key:
- **Cost** is the phone cost: N none, L low, M moderate, H high.
- **RM** is the reduced-motion and accessibility fallback.
- **E** is effort: S, M or L.
- **POC** names the demo file that implements it.

| ID | Technique | From | Implementation (numbers) | Cost | RM / a11y | E | POC |
|---|---|---|---|---|---|---|---|
| W01 | First frame is the poster | T1, T29, Deep Time | Composed board in HTML/CSS at first paint; entrance animates *from* it (WAAPI `fill:'backwards'`); seeded content; no spinner | N | the poster is the RM state | S | 01 |
| W02 | Ring-wave entrance | T10, T11 (L) | Delay 38 ms × Chebyshev ring + 0–10 ms seeded jitter; opacity 140 ms linear; `translateY(10px) scale(.82)`→none, 520 ms spring ζ .58; goal text at 620 ms | L (≤ 49 compositor anims) | one 150 ms fade | S | 01 |
| W03 | Self-playing attract loop | T8, Sheet City | Real board plays a scripted solution ≤ 10 s, at most 2 loops; first input stops it in 1 frame | M | annotated still | M | – |
| W04 | Title as a piece | T4, T1 | Title letters are board objects or sit on the housing in the board's material; first move disturbs them | L | real `<h1>` kept in the DOM | M | – |
| W05 | Spring sampled into `linear()` | Apple WWDC23 | Damped step response, 36 samples; fallback `cubic-bezier(.34,1.56,.64,1)` | N | overshoot removed | S | 01 |
| W06 | Flat board, sculpted housing | T18, T1 | Bevel, grain and inset shadow on the frame only; cells flat; no texture behind glyphs | N | HC theme flattens the housing | S | 01, 04 |
| W07 | Breathing idle | T4, T21 | Decor only: scale 1→1.01 at 0.07–0.25 Hz, or 2-frame line boil at 4–6 fps; stop after 30 s idle or when hidden | L | off | S | – |
| W08 | Press on `pointerdown` | T17 | 3 px travel; edge 4→1 px in 60 ms; commit on `pointerup`; cancel past 10 px drift | N | depth change kept | S | 02 |
| W09 | Material springs | T13 | Paper ζ .42 / 380 ms / squash .06 (volume kept); ceramic ζ .5 / 300 ms; wood ζ .62 / 320 ms; overshoot 0.68 / 0.48 / 0.25 px | N | no overshoot | S | 02 |
| W10 | Synthesized material voices | T13, T16, T15 | Paper: bandpass noise 1.8 kHz, Q .9, 40 ms. Ceramic: partials 2210/3480/5230 Hz, decays 110/70/40 ms. Wood: bandpass 760 Hz + 190→120 Hz thump. Compressor −18 dB, ratio 6 | L | sound off by default | M | 02 |
| W11 | Ghost hand on a copy | T7 | After 4 s idle; 2,100 ms: approach 300, press 120, drag 800 `(.45,0,.55,1)`, settle 120, fade 400; copy at 40% opacity with dashed rim; ≤ 2 showings, 3 s apart | L | static dotted route and still hand | M | 05 |
| W12 | Trail drawn through a mask | – | Dotted stroke (`dasharray .01 3`, round caps) revealed by a solid mask path animating dashoffset 100→0 | L | full static trail | S | 05 |
| W13 | One idea per level | T3, T5, T15 | First 5 levels each isolate one rule; next level changes one element | N | n/a | M | – |
| W14 | Propagation by distance | T8, Sheet City | Delay = Manhattan distance × 70 ms (range 30–70); arrival ring decays over 620 ms; pop to 1.12 over 360 ms | L | 150 ms tint, no travel | S | 03 |
| W15 | Numbers that count | T19 | 420 ms ease-out cubic, driven by WAAPI progress (seekable); rAF stops when idle | L | instant | S | 03 |
| W16 | Thumbnail becomes the board | T5, T27 | FLIP with the *same* SVG viewBox in thumb and board; translate + scale from the thumb rect, 420 ms `(.2,0,0,1)`; only the paper veil fades; thumb hidden at once; back 320 ms `(.3,0,.8,.15)` | M (one big layer) | 150 ms crossfade; focus first cell | M | 10 |
| W17 | Chrome follows the hero | – | Back, title, counter, hint: 200 ms each, rise 8 px, 40 ms stagger from 260 ms | L | no rise | S | 10 |
| W18 | Magnet snap and finger-painted paths | T7, T20 | Within 0.35 cell of a valid target, ease in over 120 ms; drawn paths quantize to the grid as you draw | L | keyboard path entry | M | – |
| W19 | Visible rewind undo | T4, T6 | Undo plays the move backwards at 0.6× its duration; a held Undo repeats at 8/s after 400 ms | L | instant swap plus a caption | M | – |
| W20 | Hit-stop before joy | T26 | Nothing moves for 150 ms after the last piece lands | N | – | S | 04 |
| W21 | Light sweep | T26 (L) | 115° alpha-gradient band, alpha .42, crosses the board 150–850 ms above the tiles; no blend modes | L | glow overlay over 300 ms | S | 04 |
| W22 | Ring lift and clipped shards | T26, T11 | Lift `translateY(-3px) scale(1.06)` 320 ms, delay 200 + 45 × ring. 36 canvas shards from the rims, drag `(1−e^(−2.2t))/2.2`, gravity 380 px/s², pure function of time, evenodd clip around text + 6 px, DPR ≤ 2 | M (1.5 s canvas) | none | M | 04 |
| W23 | Result card with focus | Deep Time | Card at 700 ms, 260 ms `(.05,.7,.1,1)`; "time · moves · hints"; focus on "Next" at 960 ms; `aria-live` | L | fade in at 300 ms | S | 04 |
| W24 | Delta chip flies home | T9 (L), T19 | Chip pops at the cell (120 ms, to 1.08), rises clear of the label (½ cell + 6 px), arcs and accelerates into the readout; 660 ms; readout kicks to 1.06 at 620 ms | L | appears beside the readout, fades | S | 09 |
| W25 | Odometer drums | – | Each digit is a 20-glyph strip in a 1ch column; rolls *forward* 450 ms `(.2,.8,.2,1)`, staggered 30 ms right to left; a new leading digit opens 0→1ch in 300 ms; mask fades top and bottom; tabular figures | L | 150 ms crossfade; one polite live region | S | 09 |
| W26 | Pentatonic arrivals | T8 | One note per arrival from a major pentatonic set; 8 voices; repeats within 120 ms dropped; late notes (> 200 ms) dropped | L | sound off by default | S | 03 |
| W27 | One-parameter light | T21, T1 | Sun elevation e; OKLab keys at 0 / .3 / .6 / 1; every colour, shadow length and emission derived from e; one style write | N | contrast scanned over 101 steps | M | 06 |
| W28 | Two-layer contact shadow | T18 | `0 1px 0` dark AO line + soft cast whose length grows as e drops | N | – | S | 06 |
| W29 | Surface-keyed rim | – | Rim picks `#10222a` or `#fff1cc` per tile luminance; worst contrast 2.39 → 3.89:1 | N | this *is* the fix | S | 06 |
| W30 | Night emission | T21 | Lantern glow = max(0, 1 − e/.38); reflective surfaces darken | L | – | S | 06 |
| W31 | Layered generative score | T8, T15 | 76 bpm, A major pentatonic; bed of saws on root and fifth through a 700 Hz lowpass, LFO .07 Hz; pulse, then bass at ⅓, then sparkle at ⅔ | L (about 1–2% CPU, estimate) | off by default; toggle with `aria-pressed` | M | 07 |
| W32 | Instant tick + quantized note | T15 | Sine MIDI 93, 30 ms, at 0 ms; a note at the next 16th (≤ 197 ms) | L | – | S | 07 |
| W33 | Thinking duck | T6, T15 | After 6 s idle, music −9 dB (τ .7 s); input restores it (τ .08 s) | N | – | S | 07 |
| W34 | Scheduler + offline level test | Web Audio practice (L) | 25 ms timer, 120 ms look-ahead; suspend when hidden; 8 s `OfflineAudioContext` render reports peak, RMS and clipping | N | – | M | 07 |
| W35 | Triple-coded states | Hue, T14 | Hue + lightness step + shape or pattern. Given = keyline + pin; clash = dashed edge + "!" badge | N | this *is* the a11y | S | 08 |
| W36 | Colour-vision simulation panel | – | SVG `feColorMatrix`, Machado 2009 matrices in linearRGB, applied to a live copy of the board; JS measures OKLab ΔE between fills under each matrix | N (dev aid) | – | S | 08 |
| W37 | Designed high-contrast theme | P48 | Under `prefers-contrast: more`: black ground, 2 px white keylines, marks at 42% of the cell, focus `#ffff3a`; `forced-colors` uses system colours | N | – | S | 08 |
| W38 | Focus as material | – | 3 px world-coloured outline over a 2 px dark keyline; `outline-offset` 6→2 px in 120 ms; ring/board 9.73:1, keyline/tile 9.72:1 | N | `Highlight` under `forced-colors` | S | 08 |
| W39 | Diegetic counters | T17, T8 | Moves engraved on the housing, level on a tag, no HUD bar | L | `aria-live` mirror | M | – |
| W40 | Consequence preview | T9 (L) | While dragging, a ghost chip shows what a placement would score; commit on release | L | announced on keyboard focus | M | – |
| W41 | Ordered-dither look | T25 | Canvas: render greyscale, threshold against an 8×8 Bayer or a 64×64 blue-noise tile, 2 inks; render on demand | M–H for large canvases | text stays in the DOM, never dithered | M | – |
| W42 | Pieces with faces | T19 | Two-dot eyes; blink 80 ms every 4–7 s at random; glance at the neighbour that just changed; voices toggle separately | L | no blink | M | – |
| W43 | Replay as the share | T7, Deep Time | Moves encoded in a plain `#hash` (no `=`); playback ≤ 6 s; spoiler-free result line | N | static final board | M | – |
| W44 | Real-clock tint | T21 | Local time mapped to W27's e (dawn .3, noon 1, night 0); opt-out | N | – | S | – |
| W45 | Varied repeated sounds | T13, T16 | 3–5 variations per action, ±3% pitch, ±1.5 dB, no immediate repeat | L | – | S | – |
| W46 | Hint ladder | T14, T24 | Tier 1 highlights a region, tier 2 names the technique, tier 3 shows the move; each tier needs another tap; skip respected | N | text alternative | M | – |
| W47 | Honest near-miss line | T28 | Only when true and useful; never attached to a purchase or retry offer | N | `aria-live` | S | – |
| W48 | Recursive zoom | T5 | Canvas draws the board inside itself at 1/n scale; zoom 420 ms; depth capped at 3 | H | cut transition | L | – |
| W49 | Chain trail | T20 | The line follows the finger with a short lag spring (about 60 ms) and snaps from node to node; closing a loop triggers the clear | L | arrow-key chaining | M | – |

### 4.2 The ten demos, as built and measured

**Common to every demo**
- Every file exposes `window.__qa`: `ready`, `seek(ms)`, `shots` and `metrics()`.
- Every one passed in all four modes (390 and 1240 wide, with motion on and reduced): 0 errors, no horizontal scroll, and no target under 44 px.
- Screenshot names follow the pattern `<file>-<width>[-rm]-<shot>.png`, in `/tmp/claude-0/s/745098434361/scratchpad/craft-poc-shots/`.
- **Phone-cost basis:** the costs below are what the demos are built to need. None was profiled on a phone.

| File | Techniques | Shots | Measured results and what the screenshots showed |
|---|---|---|---|
| `/home/user/puzzle/research/craft/poc/01-poster-cascade.html` | W01, W02, W05 | t120, t260, settled | The cascade is visible at t120, and the settled frame works as a poster at both widths |
| `/home/user/puzzle/research/craft/poc/02-tactile-press.html` | W08, W09, W10 | states | Rest, pressed, selected and disabled readable from one still. Spring overshoot: paper −0.68 px, ceramic −0.48, wood −0.25 |
| `/home/user/puzzle/research/craft/poc/03-propagation-wave.html` | W14, W15, W26 | wave-140, wave-300, settled | The wave reads as travelling. Fixes: the source disc needed `isolation:isolate`; the travelling dots moved under the digits |
| `/home/user/puzzle/research/craft/poc/04-solve-moment.html` | W20, W21, W22, W23 | t420-sweep, t760-shards, t1100-card, settled | Shards stay in empty background at 390 and 1240, because the clip is cut around the h1, the housing, the card and the meta line |
| `/home/user/puzzle/research/craft/poc/05-ghost-hand.html` | W11, W12 | t200-approach, t800-drag, t1400-settle | The demo plays on a dashed copy, and the trail draws in. The hand glyph is functional but plain |
| `/home/user/puzzle/research/craft/poc/06-light-and-time.html` | W27, W28, W29, W30 | scenes | Worst identifying contrast: naive 2.39:1 at e=.33; surface-keyed 3.89:1 at e=.31 (101-step scan) |
| `/home/user/puzzle/research/craft/poc/07-adaptive-music.html` | W31, W32, W33, W34 | half | 8 s offline render of all layers: peak −7.2 dBFS, RMS −23.6 dBFS, 0 clipped samples. Layer meters show progress toward the next layer |
| `/home/user/puzzle/research/craft/poc/08-accessible-states.html` | W35, W36, W37, W38 | deutan, tritan, grey | Minimum OKLab ΔE between fills, default theme: normal 28.8, deutan 27.8, protan 25.4, tritan 27.4, grey 16.5. HC theme: 41.5, 43.7, 36.7, 27.4, 23.1. Ink on fills 9.72 and 5.31:1. Bug found: a 4-column `1fr` grid with % SVG overflowed to 681 px (fixed) |
| `/home/user/puzzle/research/craft/poc/09-odometer-readout.html` | W24, W25 | t100-pop, t420-flight, t800-roll, settled | 98 → 134 rolls forward, with the new hundreds column opening. Digit columns are identical (34.2 px at 390, 40.5 px at 1240). The live region holds only "Score 134 points. 13 moves." Fix: the chip first popped *over* the tile's own label, so it now rises half a cell |
| `/home/user/puzzle/research/craft/poc/10-zoom-transition.html` | W16, W17 | t80, t200, t340, settled | The board stays opaque all the way from the thumbnail. The first version faded the whole view, which ghosted the flying board, so now only a veil fades. Focus lands on the first cell; reduced motion is a 150 ms crossfade |

---

## 5. Premium craft bar

These checks are written for an AI critic working from screenshots (S), recordings (R) or code (C).
- **Must** = ship-blocking. **Stretch** = what separates premium from good.
- A template that fails any must-check is not premium, whatever else it does.

| # | Check | Pass threshold | Evidence | Level |
|---|---|---|---|---|
| C01 | First paint is a composed poster | The frame at first paint shows the board and title, with no spinner and no blank frame longer than 100 ms, at 390 and 1240 | S, R | must |
| C02 | Input is never blocked | Ready within 1.5 s; the first tap during the entrance is honoured | R, C | must |
| C03 | Words before play | ≤ 25 words above the fold before the first move; the goal line ≤ 45 characters | S | must |
| C04 | Fits the phone | No horizontal scroll at 390; every target ≥ 44×44 on a coarse pointer; pinch-zoom not blocked | C (harness) | must |
| C05 | The board dominates | At 390 the board is ≥ 85% of the viewport width; at 1240 the board is the largest object | S | must |
| C06 | Restrained chrome | ≤ 2 overlays; chrome HSL saturation ≤ 8% or a tinted neutral of the world | S | must |
| C07 | Readable text | Body text ≥ 4.5:1, large text and marks ≥ 3:1; nothing under 12 px; instructions ≥ 14 px | S, C | must |
| C08 | States survive any eyes | Minimum OKLab ΔE between state fills ≥ 15 in greyscale and ≥ 20 under deutan, protan and tritan simulation, *and* a shape or pattern cue per state | C (W36) | must |
| C09 | Keyboard and focus | The whole game is playable by keyboard; the focus ring is ≥ 2 px and ≥ 3:1 against both neighbours | R, C | must |
| C10 | Reduced motion is designed | Under `reduce`, no transform travel after a move or a win; substitutes are fades ≤ 150 ms; the same information is still shown | C, R | must |
| C11 | Instant press | A visible press of ≥ 2 px depth within one frame of `pointerdown` | R, C | must |
| C12 | One motion vocabulary | ≤ 9 named duration/easing tokens; nothing frequent > 400 ms; exits ≤ entries | C | must |
| C13 | Visible causality | A consequence that spans several cells travels by distance at 30–70 ms per cell, not all in one frame | R | must where it applies |
| C14 | Numbers never jump | Score, time and moves count or roll in ≤ 600 ms; tabular figures; digit column width varies by 0 px | R, C | must |
| C15 | The solve sequence | A hold of ≥ 100 ms before celebrating; result card at 600–900 ms; focus moves to the primary next action | R, C | must |
| C16 | Clean celebration | No particle pixel overlaps a text box; total ≤ 1.5 s; a tap skips it | S, R | must |
| C17 | Forgiving undo | Undo is unlimited or ≥ 80 steps, and labelled; reset is reversible, with an Undo chip for ≥ 10 s | R, C | must |
| C18 | Teaches without reading | Level 1 solvable in ≤ 30 s without the text; the idle demo appears after 4–6 s, at most twice, and cancels within one frame | R | must |
| C19 | Hints teach | The first hint tier names a region or technique; only the last tier reveals the move; skipping is allowed | R | stretch |
| C20 | Sound etiquette | Off by default; when on, first audio ≤ 50 ms after input; peak ≤ −6 dBFS, 0 clipped samples (offline render); music and effects toggled separately | C | must |
| C21 | Adaptive music | Layers follow progress; a duck of ≥ 6 dB within 6–10 s idle; no audible loop seam in 60 s | R, C | stretch |
| C22 | Coherent materials | One material per world, consistent across look, release spring and sound (named ζ per material) | S, C | stretch |
| C23 | Coherent light | One light direction; contact shadows on pieces; any dynamic light holds ≥ 3:1 on identifying marks across a 101-step scan | S, C | must where it applies |
| C24 | A real palette | ≤ 10 colours plus neutrals, as OKLCH tokens; none of the machine-default looks (P31) | S, C | must |
| C25 | Type discipline | ≤ 6 sizes; the display face only on title and result; tabular figures for all live numbers | S, C | must |
| C26 | Idle costs nothing | No rAF or timers while nothing animates (apart from W07 decor, which stops after 30 s) | C | must |
| C27 | Smooth under load | p95 frame time ≤ 16.7 ms during the solve on a mid phone, or adaptive tiers with hysteresis | R, C | stretch |
| C28 | Continuity | Screen changes keep a shared element or crossfade in 150–250 ms; no hard cuts | R | stretch |
| C29 | No dark patterns | No energy, guilt streaks, countdown offers, confirmshaming or manufactured near-misses; failure copy informs | S, R | must |
| C30 | High-contrast and forced colours | A designed HC theme under `prefers-contrast: more`; marks survive `forced-colors` | S, C | stretch |
| C31 | Shareable result | A spoiler-free result line plus a deterministic replay in a plain `#hash` | C | stretch |
| C32 | A signature moment | One memorable, world-specific beat (for example ink bleed, glaze chime, drum roll) that no other template uses | R | stretch |
| C33 | Original | Shown the 390 screenshot, an AI critic cannot name an existing game it imitates; the §6 distance checklist passes on all five axes | S | must |
| C34 | Testable and light | `__qa` exposes `ready`, `seek`, `shots` and `metrics`; seeded content; a single file ≤ 300 KB; works without WebGL | C | must |

---

## 6. How to be original: a method

**Why this matters.** The rules of a puzzle are free to use; their look and feel is not.
- In *Tetris Holding v. Xio* (D.N.J. 2012) the court held that "the style, design, shape, and movement of the pieces are expression". It granted summary judgment on both copyright and trade dress.
- *Spry Fox v. Lolapps* (a reskin of Triple Town) survived dismissal and settled, with the IP transferred to Spry Fox.
- Several genre names are registered marks (ZIP among them).
- See `/home/user/puzzle/research/legal/ip-trademarks-licensing.md`, §1.2–1.3 and the trade-dress table.

**Step 1. Start from a verb and a material, not from a game.**
- Write the player's verb ("press", "pour", "turn", "tie", "glaze") and pick a material that has that verb in real life. The world follows from the material:
  - pressing flowers gives the herbarium of POC 10;
  - pouring ink gives the Riso print of POC 03;
  - firing a kiln gives the glaze of POC 01.
- Use the six world families from `visual-art-direction.md` as seeds. Then mutate one axis — era, climate, scale or time of day — so two templates never share a world. Sea-glass (POC 04) is glaze/ceramic moved to a tide pool.

**Step 2. Write the direction card before any code.** One short block in the template's header comment:

| Axis | Content |
|---|---|
| World | One sentence: where are we, at what scale, at what hour? |
| Material | What the pieces are made of; release spring (ζ, duration, squash); which surfaces carry texture (housing only) |
| Light | Direction, the e-range (W27), what emits at night, contact shadow |
| Palette | ≤ 10 OKLCH tokens: one hue ramp, ≤ 2 accents, state colours triple-coded |
| Sound | Synthesis recipe per action (W10), scale, tempo, layer plan (W31), duck rule |
| Motion | Personality in three words (for example "heavy, patient, warm"), the duration ladder, the signature beat (C32) |
| Type | Display face for the title and result only; UI face; numeral style |
| Forbidden | The machine defaults (P31), plus the nearest exemplar's signature elements |

**Step 3. Derive everything from the card.**
- **Motion** comes from the material: "how does this thing fall, stop and settle?" Felt squashes, ceramic rings, wood thuds.
- **Sound** comes from the same material, so look, feel and voice agree (C22).
- **Colour** comes from the light: a time of day, not a mood board of other games.

**Step 4. Run the distance test.** For each of five axes, write down the nearest exemplar and how we differ:
1. board proportions and grid size;
2. palette;
3. piece art;
4. feedback encoding (how right, wrong and partial are shown);
5. layout of the chrome.

Do not combine the known traps:
- the 10×20 well with a seven-colour tetromino set;
- a 5×6 grey/yellow/green letter grid;
- a 4×4 grid of word tiles in four colour bands;
- 4×4 beige number tiles;
- grey bevels with a smiley.

When the genre is famous, also change a rule: strong trade dress needs a new rule as well as a new look.

**Step 5. Run the "name that game" test.**
- Show the 390 screenshot and a 5 s recording to an AI critic and to one person, and ask "what existing game is this?"
- If two out of three answers name the same title, change two axes of the card and test again (C33).

**Step 6. One signature per template.**
- Choose one beat that belongs only to this world, and give it the best craft: the glaze chime, the drum roll, the ink bleed.
- Everything else stays quiet and consistent. Premium comes from restraint plus one memorable moment, not ten effects.

**Step 7. Record it.**
- The card lives in the file header.
- The QA hooks capture the signature beat as a named shot, so the critic can score it from a still.

**Worked examples from the demos** (one line each, to show the method yields distinct worlds):
- **Kiln 01:** celadon night, glaze tiles, ring-wave entrance, ceramic tink.
- **Pour:** cool paper, Riso blue and pink, misregistered title, ink travelling along the grid lines.
- **Tidepool:** sea slate, sea-glass shards, shape-marked tiles.
- **Pressings:** sage herbarium paper, moss ink, persimmon dot, leaves as pieces.
- **Readouts:** pale terrazzo stone, plum enamel plate, tomato chip.

None of these uses a machine-default palette, and none matches a trade-dress trap.
