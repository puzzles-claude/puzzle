/* == CONFIG == Lantern Beds: everything a remixer may change. The page checks it on open and names any mistake
 * with its path and a fix. Words live in text; keep each {slot}. Gardens go between the PUZZLES markers. */
var CONFIG = {
  lang: "en", // language of the page, for <html lang>
  text: {
    title: "Lantern Beds",
    subtitle: "One lantern in every row, column and bed",
    rule: "Light one lantern in every row, every column and every bed. Lanterns never touch, not even at a corner. Tap a square to set a lantern. Hold or drag to mark squares that cannot hold one. Every garden has exactly one answer, and careful reasoning always reaches it.",
    lantern: "lantern", // screen-reader words for a square
    dot: "dot",
    empty: "empty",
    given: "given",
    and: "and",
    row: "row {n}",
    column: "column {n}",
    bed: "bed {letter}",
    cell: "row {r}, column {c}",
    status: "{lit} of {n} lanterns lit",
    group: { row: "rows {list}", column: "columns {list}", bed: "beds {list}" },
    kinds: { row: "rows", column: "columns", bed: "beds" },
    hint: { // rung 1 (where) and rung 2 (why); keep each under 140 characters
      where: "Look at {unit}.",
      whereCell: "Look at {cell}.",
      single: "{Unit} has one square left outside every lantern's light and every dot, at {spot}, so its lantern goes there.",
      singleCorner: "{Unit} has one square left out of every lantern's light, at {spot}: lanterns can't touch, even at a corner.",
      confine: "{Unit} fits only in {target}, so no other square in {target} can hold a lantern.",
      confineBed: "Every open square in {unit} is in {target}, so no square of {target} outside {unit} can hold a lantern.",
      attack: "A lantern at {cell} would leave {unit} with no square to use, so that square gets a dot.",
      attackTouch: "A lantern at {cell} would touch every open square of {unit}, so that square gets a dot.",
      pigeonhole: "{Units} fit only in {targets}. Each needs a lantern, so those {kind} have none to spare: no other square in them can hold one.",
      pigeonholeShort: "{Units} fit only in {targets}, so those {kind} have no lantern to spare.",
      trial: "If {cell} held a lantern, the moves it forces would leave {unit} with no free square. So it gets a dot.",
    },
    check: { none: "Every mark so far is right.", one: "One mark is wrong. It is outlined.", many: "{count} marks are wrong. They are outlined." },
    conflict: { // shown while checking is "rules"
      row: "Two lanterns share {unit}. Move one of them.",
      column: "Two lanterns share {unit}. Move one of them.",
      bed: "Two lanterns share {unit}. Move one of them.",
      touch: "The lanterns at {cell} and {other} touch. Move one of them.",
      full: "{Unit} has no open square left. Clear a dot in it.",
    },
    verdict: { // the garden maker's one-line verdict (unused while this edition has no maker)
      ok: "One solution · {lane}",
      many: "{count} solutions",
      none: "No solution",
      guess: "Needs a guess",
      band: "Graded {lane}",
      fix: "{problem}: move {cell} to {bed}",
      more: " (and one more move)",
      auto: "{problem}: Auto-fix changes {changed} squares",
      repaint: "{problem}: repaint a larger area",
    },
    lanes: { relaxed: "Still night", standard: "Warm night", tricky: "Thundery night", expert: "New moon" },
    ui: { // the page's own words
      tool: "A tap sets",
      toolLantern: "Lantern",
      toolDot: "Dot",
      meter: "{lit} of {n} lanterns",
      kickerDaily: "Night {n} · {lane}",
      kickerPreview: "Preview · {lane}",
      kickerTutorial: "{name} · {i} of {count}",
      kickerPractice: "Practice · {lane}",
      kickerCode: "A friend's garden · {size}",
      lit: "Every bed has its lantern.",
      plain: "Every bed has its lantern", // card title, notes off
      morning: "Morning", // card title, no tally
      morningTally: "Morning: {tally}",
      next: "Practice garden",
      nextTutorial: "Next garden",
      tonight: "Tonight's garden",
      log: "Gran's list",
      offerLine: "New here? Start on a still night.",
      offerEasy: "Try a still night",
      offerToday: "Stay with tonight",
      logTitle: "Gran's list, and mine",
      logDek: "Her ticks are in ink, from 1974 on. Mine are in pencil.",
      logTomorrow: "Tomorrow night.",
      logUnset: "Set the lanterns",
      logColophon: "Trap: Gran's, since 1974 · Book: ink and pencil · Nights: {done} of {total}",
      setNotes: "Moth book notes",
      setMoths: "Moths at the solve",
      setReach: "Show each lantern's reach",
      loupeTip: "Small squares: press one to see it up close. Lift to mark it; hold on for the other mark.",
      howTo: "A lantern's light covers its row, its column, its bed and the eight squares around it. No other lantern may stand in that light.",
      noHints: "no hints",
      oneHint: "1 hint",
      manyHints: "{n} hints",
      alt: "{title}, {kicker}: solved in {time} with {hints}.",
      altTally: "Morning count: {tally}.",
      comeIn: "The moths come in.",
      statTime: "Time",
      statLanterns: "Lanterns",
      statHints: "Hints",
      move: "{verb}: {mark} at {cell}",
      keys: "Keys: arrows move, Space sets a lantern, X a dot, Backspace clears, H gives a hint.",
      week: "This week",
      practice: "Practice gardens",
      check: "Check my marks",
      reveal: "Show the answer",
      revealAsk: "Show every lantern? This garden will not count as solved.",
      logPage: "Night {n} of {total}",
      earlier: "Earlier weeks",
      later: "Later weeks",
      setLetters: "Bed letters",
      dayDone: "lit",
      badCode: "That garden link is broken, so here is tonight's garden.",
      made: "How these are made: the first five gardens are drawn by hand and the rest are generated in your browser from a seed (a few hard ones are stored); a solver checks that every one has exactly one answer.",
      credits: "Credits: game and code by @puzzle (MIT). Fonts: Fraunces, Newsreader and Archivo (SIL Open Font License) from Google Fonts. No outside images, sounds or word lists. Rules: the one-star placement genre Hans Eendebak devised for the 2003 World Puzzle Championship.",
      warmNext: "Try a warm night", // the card after a still night picked from the offer
      stuck: "Stuck? Hint shows where to look.", // offered after 90 s without a move, 3 clashes in 60 s or 6 undos in 30 s
      setOffers: "Offer a hint when I'm stuck",
      doneToday: "Every bed is lit. Tomorrow: {lane}.",
      notQuite: "Every row has a lantern, but not every one is right. Check my marks shows which.", // checking off
    },
    shell: { revealed: "Every lantern shown", revealedText: "The answer is on the board. Try another garden whenever you like." }, // overrides for PZ.shell.TEXT
    input: { wrong: "flagged" }, // overrides for PZ.input.TEXT; "flagged" marks a clash for screen readers
    save: {}, // overrides for PZ.state.TEXT
  },
  theme: { // five inputs; core derives the rest, dark mode too
    band: "oklch(.23 .05 48)", // the title band, night umber
    tile: "oklch(.955 .015 75)", // the squares
    ink: "oklch(.22 .03 50)", // text, walls, dots
    fill: "oklch(.29 .035 290)", // the lantern plate
    glow: "oklch(.88 .09 292)", // the light: halos, meter
    ground: "tint", // "tint", "white" or "field"
    // bed tints (keys quoted): primrose, rosebay, fern, heather
    light: { "region-1": "#e8deb9", "region-2": "#dfbdc6", "region-3": "#c6dabc", "region-4": "#c1b9d1" }, // low chroma: pattern and wall tell the beds apart
    dark: { "region-1": "#554e25", "region-2": "#5b3546", "region-3": "#394f2d", "region-4": "#413754" },
    radius: 10, // corner roundness in px, 0-30
    font: "", // "" keeps the page's fonts
  },
  rules: {
    archiveDays: 30, // past dailies a player can open, 0-365
    lanes: [ // size 5-10; tiers T1 single, T2 confine, T3 attack, T4 pigeonhole, T5 trial
      { id: "relaxed", size: 6, tiers: [1, 2], maxTries: 200, practiceOnly: false, autoDots: true },
      { id: "standard", size: 7, tiers: [3, 3], maxTries: 200, practiceOnly: false, autoDots: false },
      { id: "tricky", size: 8, tiers: [4, 4], maxTries: 600, practiceOnly: false, autoDots: false },
      { id: "expert", size: 8, tiers: [5, 5], maxTries: 2000, practiceOnly: true, autoDots: false },
    ],
    week: { mon: "relaxed", tue: "relaxed", wed: "standard", thu: "standard", fri: "tricky", sat: "tricky", sun: "standard" },
    dailyStart: "2026-12-07", // daily #1, a Monday, so each note keeps its weekday; renumbers only
    daily: true,
    hints: true,
    checking: "rules", // "rules" outlines clashing lanterns; "off" shows nothing until solved
    timer: "hidden", // "hidden" or "shown"
    bedLetters: false, // print A, B, C in the beds (always on in high contrast)
    teamFeatures: false, // gallery edition: no shared features
  },
  notebook: { // Gran's moth book (not "story": that key adds PZ.story). mode: "short" (notes a and b) or "off"
    mode: "short",
    hook: "One lantern to every row, column and bed. The moths will come.",
    solved: "Every bed is lit. Gran would call that a good night.",
    helped: "Every bed is lit, with a little help. Gran would still call it a good night.",
    // One per daily night, in order: a under the title, b at the solve, a + b <= 90 characters. tally (optional,
    // <= 24): the morning count and the moths at the solve. 35 = five weeks from a Monday (dailyStart).
    notes: [
      { id: "heart-and-darts", a: "Gran's trap out on the lawn, her book on my knee.", b: "Six Heart and Darts. Her regulars.", tally: "8 moths, 3 kinds" },
      { id: "peach-blossom", a: "Still and cool. Hardly moth weather.", b: "One Peach Blossom, perfect. Worth the lanterns.", tally: "4 moths, 3 kinds" },
      { id: "elephant-hawk", a: "Warm and close. Gran's book promises Elephant Hawk.", b: "Two, pink as sugared almonds.", tally: "19 moths, 9 kinds" },
      { id: "buff-tips", a: "Buff-tips on the egg box, posing as twigs.", b: "Gran's margin has one drawn. Hers is better.", tally: "24 moths, 11 kinds" },
      { id: "rustics", a: "Thunder about. Best moth weather there is.", b: "Forty-one moths. I stop counting Rustics.", tally: "41 moths, 14 kinds" },
      { id: "uncertain", a: "Rain by ten. Lanterns on anyway.", b: "Only an Uncertain. Gran would laugh.", tally: "1 moth, 1 kind" },
      { id: "swallow-tailed", a: "The last warm night of the week.", b: "A Swallow-tailed Moth, pale as a page.", tally: "17 moths, 8 kinds" },
      { id: "poplar-hawk", a: "Clear and still. The egg boxes stay half empty.", b: "A Poplar Hawk-moth fills one on its own.", tally: "6 moths, 4 kinds" },
      { id: "lime-hawk", a: "Gran's book falls open at the hawk-moths.", b: "A Lime Hawk-moth, green and rose.", tally: "7 moths, 5 kinds" },
      { id: "privet-hawk", a: "Warm, and the honeysuckle spills over the fence.", b: "A Privet Hawk-moth, wide as my hand.", tally: "28 moths, 12 kinds" },
      { id: "peppered", a: "In Gran's book the Peppered Moths are black.", b: "Tonight's is pale, freckled like lichen.", tally: "22 moths, 10 kinds" },
      { id: "gran-record", a: "Heavy air. By eleven the lanterns hum.", b: "Sixty-three moths. Gran's record is ninety.", tally: "63 moths, 19 kinds" },
      { id: "small-elephants", a: "Lightning far off over the hill. No rain yet.", b: "Three Small Elephant Hawk-moths, all pink.", tally: "37 moths, 15 kinds" },
      { id: "good-year", a: "Warm again. Lanterns out early.", b: "Six hawk-moths this week. A good year, Gran writes.", tally: "26 moths, 11 kinds" },
      { id: "ghost-moth", a: "A still night and a thin moon.", b: "A Ghost Moth by the long bed, white as a sheet.", tally: "9 moths, 5 kinds" },
      { id: "burnished-brass", a: "Cool enough for a jumper.", b: "A Burnished Brass, gold as a new coin.", tally: "7 moths, 4 kinds" },
      { id: "spectacle", a: "Warm. Next door's cat waits by the trap.", b: "Nothing for the cat. A Spectacle stares it out.", tally: "21 moths, 10 kinds" },
      { id: "garden-tiger", a: "Gran ticks a Garden Tiger most summers.", b: "My first one tonight. I tick it in pencil.", tally: "18 moths, 9 kinds" },
      { id: "lime-speck-pug", a: "Thundery and sticky. The beans droop.", b: "A Lime-speck Pug, dressed as a bird dropping.", tally: "52 moths, 17 kinds" },
      { id: "angle-shades", a: "Storm at midnight. Egg boxes in.", b: "An Angle Shades in the dry, folded like an old leaf.", tally: "14 moths, 7 kinds" },
      { id: "new-to-me", a: "Warm and quiet after the storm.", b: "Three kinds new to me this week. None new to Gran.", tally: "23 moths, 11 kinds" },
      { id: "maidens-blush", a: "Still, and the dew comes down early.", b: "A Maiden's Blush, faint pink at the edges.", tally: "6 moths, 4 kinds" },
      { id: "pugs", a: "Gran's hand gets smaller in later pages.", b: "So do her moths. Pugs, she writes, and gives up.", tally: "8 moths, 5 kinds" },
      { id: "silver-y", a: "Warm, and the buddleia still in flower.", b: "A Silver Y, blown in from the south.", tally: "27 moths, 12 kinds" },
      { id: "old-lady", a: "A dry, warm night. The lawn smells of hay.", b: "An Old Lady on the shed door, the same brown.", tally: "30 moths, 13 kinds" },
      { id: "record", a: "Thunder all evening. The best night yet, I think.", b: "Ninety-four moths. Gran's record goes.", tally: "94 moths, 23 kinds" },
      { id: "yellow-underwing", a: "Rain and wind. Only the porch lantern stays dry.", b: "A Large Yellow Underwing sulks under it.", tally: "3 moths, 2 kinds" },
      { id: "ink-and-pencil", a: "The week's ticks go in, under Gran's.", b: "Her ink, my pencil, the same moths, fifty years on.", tally: "25 moths, 12 kinds" },
      { id: "herald", a: "The nights draw in. Lanterns lit by nine.", b: "Five moths and a Herald, asking after summer.", tally: "6 moths, 3 kinds" },
      { id: "canary-thorn", a: "Cold and clear. I nearly skip a night.", b: "A Canary-shouldered Thorn says I shouldn't.", tally: "4 moths, 3 kinds" },
      { id: "copper-underwing", a: "One more warm night, says the radio.", b: "A Copper Underwing under the lid. Gran's favourite.", tally: "19 moths, 9 kinds" },
      { id: "pressed-leaf", a: "Gran's book keeps a pressed leaf here.", b: "I leave it and tick a Brimstone beside it.", tally: "16 moths, 8 kinds" },
      { id: "hebrew-characters", a: "Last thunder of the year, I think.", b: "Forty moths, half of them Setaceous Hebrew Characters.", tally: "40 moths, 13 kinds" },
      { id: "first-page", a: "Rain. I sit in the shed with the book.", b: "Her first page, 1974: one Heart and Dart.", tally: "2 moths, 2 kinds" },
      { id: "clifden-nonpareil", a: "Last night before the trap goes in.", b: "A Clifden Nonpareil. Gran would pretend not to mind.", tally: "21 moths, 10 kinds" },
    ],
  },
  // The five tutorials, played first. beds: a letter per bed (a-j), rows split by "/". givens (optional): "*" lit,
  // "x" a dot, "." open. tier: 1 or 2. A garden with no answer, two answers or a guess is refused, with a fix.
  puzzles: /*PUZZLES*/[
    { id: "first-light", name: "First light", beds: "abbb/aabb/ccdd/ccdd", givens: "..*./*.../...*/....", tier: 1 },
    { id: "lone-bed", name: "Lone bed", beds: "aaaaa/aabbb/acccc/ccccd/ccedd", tier: 1 },
    { id: "long-bed", name: "Long bed", beds: "baadcc/badddc/dddddc/eeedff/eeffff/efffff", tier: 2 },
    { id: "corner-light", name: "Corner light", beds: "aaaaaa/bbaaaa/eecdda/eeefda/eeefdd/eeffdd", tier: 2 },
    { id: "first-garden", name: "First garden", beds: "aaaccc/aaecbb/aaecff/deecff/eeeeef/eeeeff", tier: 2 },
  ]/*PUZZLES*/,
  shareUrl: "", // "" or the https:// address of the published page; shares of tutorial, practice and friend gardens add
  // #play-<code>, which rebuilds the garden (beds and givens), never its answer
};
if (typeof module === 'object' && module && module.exports) module.exports = { CONFIG };
