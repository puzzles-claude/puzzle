# Puzzle market check and change of direction (2026-12-11)

## Why this file exists

The first three games came out wrong for the owner:

- Marrowby Lost Property, Crossing Notes and Lantern Beds are calm, story-led and reading-heavy.
- The owner wanted games for kids and teens, with strong animation and strong visuals.
- They also cost more than 80% of a weekly plan, mostly in review rounds. Each round ran 4 critic agents, and there were 4–5 rounds.

Keep all the earlier research. It stays useful for templates, accessibility, sharing and story work. Only the direction changes.

## Lessons

1. **Check the market before choosing a genre.** Look at which puzzle types people actually download.
2. **The owner's example artifacts were WebGL-heavy.** Brightloom, Deep Time and Sheet City are 3D, shader-driven and particle-rich. The emulator runs with WebGL off, so critics never saw the motion that made those references impressive. Judge motion in a real browser (plain Playwright with software WebGL), not only in the emulator.
3. **"Zero idle animation" was the wrong rule here.** It came from accessibility research and suits calm adult puzzles. For kids and teens, motion is the product. The better rule: rich motion by default, toned down (not removed) under `prefers-reduced-motion`.
4. **Review cost must match the stakes.** One builder plus one self-check per game is enough for a first version. Bring in critic panels only when the owner asks.

## What sells (2025 downloads, App Store + Google Play)

- **Block puzzle is #1 among all games.**
  - Block Blast was the most downloaded game of 2025, with about 356M installs (AppMagic via PocketGamer.biz).
  - It is especially popular with teens.
- **Match Pair / tile match:**
  - about 1.1B downloads;
  - mahjong solitaire grew +189% and tile match +28%;
  - Vita Mahjong had about 122M installs.
- **Sort puzzles** (colours into tubes, goods sorting):
  - about 1B downloads, the second largest subgenre;
  - revenue grew +176%;
  - described as "the onboarding funnel" of the puzzle genre.
- **Merge** is the fastest-growing by revenue: $1.4B (+80%), 507M downloads.
- **Match-3** is still big: Royal Match had about 84M installs.
- **"Jam" hybrid-casual puzzles** were a breakout of 2025. Examples are colour block jams and parking or bus jams.

Common thread: short sessions, no reading, instantly readable boards, very "juicy" feedback (snap, squash, pop, combo text, particles, sound).

## Decision

Build one original block-puzzle game first. It is the #1 genre and a good fit for teens and kids.

- Original name, characters and look.
- The genre mechanics are shared, but the art, name and look are ours.
- Built by the main agent alone, checked once in a real browser, published privately.

Next candidates if the owner likes it: a sort puzzle and a tile-match puzzle in the same style.

## Sources

- https://www.pocketgamer.biz/the-most-downloaded-mobile-games-of-2025
- https://gam3s.gg/news/top-mobile-games-of-2025-by-downloads
- https://mobidictum.com/appmagic-casual-games-report-2025-summary/
- https://appmagic.rocks/blog/hybridcasual-q1-2025
- https://naavik.co/digest/how-niche-subgenres-are-reshaping-the-mobile-puzzle-market/
- https://maf.ad/en/blog/block-blast/
