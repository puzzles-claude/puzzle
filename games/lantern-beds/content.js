/* == CONFIG == Lantern Beds: everything a remixer may change. The engine reads it through Engine.SPEC, so
 * PZ.config.check(CONFIG, Engine.SPEC) names any mistake with its path and a fix. Words the page shows live in text;
 * {name} slots are filled by the engine and must stay. Gardens go between the PUZZLES markers. */
var CONFIG = {
  lang: "en",                                   // language of the page, for <html lang>
  text: {
    title: "Lantern Beds",
    subtitle: "One lantern in every row, column and bed",
    rule: "Light one lantern in every row, every column and every bed. Lanterns never touch, not even at a corner. Tap a square once for a dot (no lantern here) and again for a lantern. Every garden has exactly one answer, and careful reasoning always reaches it.",
    lantern: "lantern",                         // screen-reader words for a square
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
    hint: {                                     // rung 1 (where) and rung 2 (why); keep each under 140 characters
      where: "Look at {unit}.",
      whereCell: "Look at {cell}.",
      single: "{Unit} has only one free square left, at {spot}, so its lantern goes there.",
      singleCorner: "{Unit} has one free square left, at {spot}: lanterns can't touch, even at a corner.",
      confine: "{Unit} fits only in {target}, so no other square in {target} can hold a lantern.",
      confineBed: "Every free square in {unit} is in {target}, so no square of {target} outside {unit} can hold a lantern.",
      attack: "A lantern at {cell} would rule out every free square of {unit}, so that square gets a dot.",
      attackTouch: "A lantern at {cell} would touch every free square of {unit}, so that square gets a dot.",
      pigeonhole: "{Units} fit only in {targets}, so those {kind} can't hold a lantern outside {units}.",
      pigeonholeShort: "{Units} fit only in {targets}, so those {kind} hold no other lantern.",
      trial: "If {cell} held a lantern, the moves it forces would leave {unit} with no free square. So it gets a dot.",
    },
    check: { none: "Every mark so far is right.", one: "One mark is wrong. It is outlined.", many: "{count} marks are wrong. They are outlined." },
    conflict: {                                 // shown while checking is "rules"
      row: "Two lanterns share {unit}.",
      column: "Two lanterns share {unit}.",
      bed: "Two lanterns share {unit}.",
      touch: "The lanterns at {cell} and {other} touch.",
      full: "{Unit} has no open square left.",
    },
    verdict: {                                  // the garden maker's one-line verdict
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
    lanes: { relaxed: "Relaxed", standard: "Standard", tricky: "Tricky", expert: "Expert" },
    shell: {},                                  // overrides for PZ.shell.TEXT
    input: {},                                  // overrides for PZ.input.TEXT
    save: {},                                   // overrides for PZ.state.TEXT
  },
  theme: {
    hue: 40,                                    // lantern amber, 0-360 round the colour wheel
    ground: "tint",                             // "tint", "white" or "field"
    light: {},                                  // colour overrides by token name, e.g. { fill: "#2f3e46" }
    dark: {},
    radius: 10,                                 // corner roundness in px, 0-24
    font: "",                                   // "" keeps the system font
  },
  rules: {
    archiveDays: 30,                            // past dailies a player can open, 0-365
    lanes: [                                    // size 5-10; tiers T1 single, T2 confine, T3 attack, T4 pigeonhole, T5 trial
      { id: "relaxed", size: 6, tiers: [1, 2], maxTries: 200, practiceOnly: false, autoDots: true },
      { id: "standard", size: 7, tiers: [3, 3], maxTries: 200, practiceOnly: false, autoDots: false },
      { id: "tricky", size: 8, tiers: [4, 4], maxTries: 600, practiceOnly: false, autoDots: false },
      { id: "expert", size: 8, tiers: [5, 5], maxTries: 2000, practiceOnly: true, autoDots: false },
    ],
    week: { mon: "relaxed", tue: "relaxed", wed: "standard", thu: "standard", fri: "tricky", sat: "tricky", sun: "standard" },
    dailyStart: "2027-01-04",                   // daily #1; changing it renumbers the archive (boards stay the same)
    daily: true,
    hints: true,
    checking: "rules",                          // "rules" outlines clashing lanterns; "off" shows nothing until solved
    timer: "hidden",                            // "hidden" or "shown"
    bedLetters: false,                          // print A, B, C in the beds (always on in high contrast)
    maker: true,                                // the garden maker (paint beds, get a verdict, share a code)
    symbol: "lantern",                          // lantern, star, bauble, flower, shell or moon
    teamFeatures: false,                        // gallery edition: no shared features
  },
  story: {                                      // optional; the puzzle never reads it. mode: "full", "short" or "off"
    mode: "short",
    hook: "Night in the walled garden. Each bed waits for one lantern.",
    solved: "Every bed is lit. The garden settles.",
    helped: "Every bed is lit, with a little help. The garden settles.",
    notes: [                                    // one per daily, in order; b shows at the solve. a + " " + b <= 90 characters
      { id: "moonflowers", a: "The moonflowers open early tonight.", b: "By the last lantern, every one is white." },
      { id: "gate", a: "Someone leaves the gate on the latch.", b: "The night air wanders in and sits by the pond." },
      { id: "watering-can", a: "The watering can is not by the shed.", b: "It waits by the pond, half full of stars." },
      { id: "snail", a: "A snail crosses the path, very slowly.", b: "By morning it reaches the mint." },
      { id: "mint", a: "The mint creeps under the old wall again.", b: "Next door's garden smells of it now." },
      { id: "blackbird", a: "A blackbird sings late from the pear tree.", b: "It stops when the last bed is lit." },
      { id: "dew", a: "Dew gathers on the cabbage leaves.", b: "Each drop holds a small lantern of its own." },
      { id: "bench", a: "The bench is still warm from the day.", b: "The cat has claimed it for the night." },
      { id: "moths", a: "Moths circle the lavender.", b: "They like it better than any lantern." },
      { id: "fleece", a: "Frost is due, so fleece goes over the beans.", b: "It glows softly in the lantern light." },
      { id: "hedgehog", a: "A hedgehog snuffles along the hedge.", b: "It finds the saucer by the back step." },
      { id: "sundial", a: "The rake leans against the sundial.", b: "The sundial has nothing to say at night." },
      { id: "jasmine", a: "The jasmine on the arch opens after dark.", b: "Now the whole path smells sweet." },
      { id: "two-moons", a: "The pond holds two moons tonight.", b: "One of them ripples when a frog moves." },
      { id: "seed-packets", a: "Seed packets dry on the potting bench.", b: "Tomorrow they go into the long bed." },
      { id: "light-rain", a: "A light rain passes over.", b: "For a minute every lantern wears a halo." },
      { id: "ladder", a: "The ladder still leans in the plum tree.", b: "The top branch can wait until morning." },
      { id: "hive", a: "The hive hums very quietly.", b: "The bees are asleep, mostly." },
      { id: "clear-sky", a: "The sky is clear and full of stars.", b: "The lanterns do their best to keep up." },
      { id: "fox", a: "The gravel path crunches underfoot.", b: "A fox at the gate decides to come back later." },
      { id: "sweet-peas", a: "The sweet peas climb past their canes.", b: "They are halfway to the gutter already." },
      { id: "robin", a: "A robin sits on the handle of the fork.", b: "It waits to see what turns up in the soil." },
      { id: "compost", a: "Steam rises softly from the compost heap.", b: "Inside, the peelings slowly turn to soil." },
      { id: "wind-chime", a: "The wind chime by the door barely moves.", b: "One note, then a long, still quiet." },
      { id: "apple", a: "An apple drops and rolls towards the gate.", b: "It comes to rest against the bottom step." },
      { id: "string-line", a: "A string line marks out the new rows.", b: "The lanterns follow it very neatly." },
      { id: "roses", a: "The roses fold up for the night.", b: "Their scent stays out a little longer." },
      { id: "clouds", a: "Thin clouds slide across the moon.", b: "The beds go silver, then gold again." },
      { id: "well", a: "The bucket in the old well sways a little.", b: "Its rope creaks once, then rests." },
      { id: "bulbs", a: "Tulip bulbs wait in a paper bag.", b: "Now there is room for them in every bed." },
      { id: "greenhouse", a: "The greenhouse glass holds the last warmth.", b: "The tomatoes ripen quietly in the dark." },
      { id: "owl", a: "An owl calls from the far orchard.", b: "Another answers, and both settle." },
      { id: "frogs", a: "The frogs begin their evening chorus.", b: "They hush as each lantern is lit." },
      { id: "thyme", a: "Thyme spills over the edge of the path.", b: "Every step lets a little scent out." },
      { id: "seedlings", a: "The shed is shut and its light is off.", b: "Tomorrow's seedlings sleep in their trays." },
      { id: "kettle", a: "A kettle whistles in the cottage kitchen.", b: "Tea is ready when the beds are lit." },
    ],
  },
  // Hand-made gardens: the five wordless tutorials, played in order before the dailies. beds: one letter per bed (a-j),
  // rows separated by "/". givens (optional): "*" a lantern already lit, "x" a dot, "." open. tier: the level it must
  // grade at (1 single, 2 confine). The engine refuses a garden with no answer, two answers or a guess, and says how
  // to fix it. In play, beds are renamed A, B, C ... in reading order.
  puzzles: /*PUZZLES*/[
    { id: "first-light", name: "First light", beds: "abbb/aabb/ccdd/ccdd", givens: "..*./*.../...*/....", tier: 1 },
    { id: "lone-bed", name: "Lone bed", beds: "aaaaa/aabbb/acccc/ccccd/ccedd", tier: 1 },
    { id: "long-bed", name: "Long bed", beds: "baadcc/badddc/dddddc/eeedff/eeffff/efffff", tier: 2 },
    { id: "corner-light", name: "Corner light", beds: "aaaaaa/bbaaaa/eecdda/eeefda/eeefdd/eeffdd", tier: 2 },
    { id: "first-garden", name: "First garden", beds: "aaaccc/aaecbb/aaecff/deecff/eeeeef/eeeeff", tier: 2 },
  ]/*PUZZLES*/,
  shareUrl: "",                                 // "" or the https:// address of the published page
};
if (typeof module === 'object' && module && module.exports) module.exports = { CONFIG };
