/* == CONFIG == Marrowby Lost Property: the house story. Safe to edit; Engine.SPEC and Engine.storyCheck check every
 * field on load and name the fix. Endings are sealed: write them in authoring/endings.js and run authoring/seal.js.
 * Words a player reads live here, never in engine.js. */
var CONFIG = {
  lang: "en",
  text: {
    title: "Marrowby Lost Property",
    subtitle: "a deduction story in one night shift",
    rule: "Lost things hang on numbered hooks, in the order they were found: hook 1 first. Work out what is on each hook, whose it is, and where it was found. Every line in the logbook is true. Tap once to rule a hook out; tap again to choose it. When a hook is right, its owner comes to the window. There is one answer, and you never need to guess.",
    start: "Start the shift",
    rows: { item: "Item", owner: "Owner", place: "Place" },
    marks: { blank: "empty", no: "ruled out", yes: "chosen" },
    chip: "{value}, hook {hook}, {state}",
    hook: "Hook {n}",
    line: "Line {n}",
    rungs: { where: "Where?", why: "Why?", which: "Which?", what: "Do it for me", check: "Check", reveal: "Reveal" },
    skipStory: "Skip story",
    continue: "Go on",
    journal: "Story so far",
    storyMenu: "Story",
    storyModes: { full: "Full story", short: "Short", off: "Off" },
    sealedWait: "Turning to the last page…",
    windowEmpty: "Nobody comes to the window. Something on that hook isn't right yet.",
    winTitle: "All home",
    winLine: "Every item is back with its owner.",
    helpedLine: "Every item is home, with help.",
    sceneAlt: { dawn: "Dawn comes up over the platform.", window: "{name} comes to the window.", empty: "The window stays empty." },
    ordinals: ["first", "second", "third", "fourth", "fifth", "sixth"],
    numbers: ["none", "one", "two", "three", "four", "five", "six"],
    np: { article: "the {label}", owner: "{label}'s", placeSubject: "whatever came from {np}", labels: { "Ticket E": "the item on Ticket E" } },
    facts: {
      at: "{X} was found {o}",
      notAt: "{X} was not found {o}",
      same: { "item-owner": "{A} is {B}", "item-place": "{A} came from {B}", "owner-place": "{A} came from {B}" },
      notSame: { "item-owner": "{A} is not {B}", "item-place": "{A} did not come from {B}", "owner-place": "{A} did not come from {B}" },
      directLeft: "{Y} turned up straight after {X}",
      leftOf: "{X} turned up before {Y}",
      nextTo: "{X} and {Y} hang on hooks side by side",
      oneBetween: "{X} and {Y} have one hook between them"
    },
    hints: {
      where: {
        clue: "Read line {line} again.",
        only: "Look at hook {hook}.",
        choose: "Look at {X}.",
        placed: "Look at hook {hook}.",
        whatIf: "Try {X} on hook {hook}, just to see.",
        mistake: "Something on the board disagrees with the logbook.",
        stuck: "Here's one to get you going."
      },
      why: {
        clue: "Line {line} says {fact}, so {then}.",
        at: "Line {line} says {fact}. That's hook {hook}.",
        known: "Line {line} says {fact}. {known}, so {then}.",
        only: "{X} is the only {row} left that fits hook {hook}.",
        choose: "Every other hook is ruled out for {X}.",
        placed: "{X} is on hook {hook}, so no other {row} can be.",
        whatIf: "If {X} were on hook {hook}, two lines would disagree. So it isn't.",
        mistake: "Fix that first: every hint after it would be built on it.",
        stuck: "Nothing follows from your marks yet, so this one is free."
      },
      then: { on: "{X} is on hook {hook}", off: "{X} is not on hook {hooks}", too: "{X} is on hook {hook} too", leaves: "{X} is not on hook {hooks}, which leaves hook {hook}" },
      which: "Look at {cells}.",
      cell: "{X}, hook {hook}",
      cells: "{X}, hooks {hooks}",
      move: { yes: "{X} chosen for hook {hook}", no: "{X} ruled out of hook {hook}", blank: "{X} cleared from hook {hook}",
              noMany: "{X} ruled out of hooks {hooks}", blankMany: "{X} cleared from hooks {hooks}" },
      what: { step: "Done, with help: {moves}.", mistake: "Cleared, with help: {moves}. Your other marks stay." },
      check: { none: "Everything you've marked agrees with the logbook.", one: "1 of your marks disagrees with the logbook.", some: "{n} of your marks disagree with the logbook." },
      reveal: "Every item is on its hook.",
      solved: "Everything is home.",
      list: { sep: ", ", or: " or ", and: " and ", cells: "; " }
    },
    share: {
      line: "{title} · {label} · {time} · {help} · {home}",
      shift: "Shift {n}",
      casebook: "Casebook {week}",
      help: { none: "no hints", one: "1 hint", some: "{n} hints", revealed: "revealed" },
      home: { all: "all {count} home", some: "{n} of {count} home" }
    },
    dates: {
      format: "{day} {d} {month}",
      days: ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"],
      months: ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"]
    },
    casebook: {
      title: "Casebook {week}",
      subtitle: "A week of lost property, no story. Same rules.",
      items: ["scarf", "kite", "thermos", "road atlas", "chess set", "teapot", "trumpet", "lunch box", "yo-yo", "bike pump", "sketchbook",
        "harmonica", "football", "wellies", "paper crown", "tent pegs", "plant pot", "jigsaw", "recorder", "woolly hat", "toolbox", "pillow", "camera", "fishing net"],
      owners: ["Ada", "Bilal", "Carys", "Dmitri", "Farah", "Gus", "Hana", "Idris", "Jonah", "Keziah", "Leilani", "Moss", "Nadia", "Olu",
        "Pilar", "Rafi", "Saoirse", "Tariq", "Uma", "Vikram", "Yusuf", "Zofia", "Ines", "Mr Achebe"],
      places: ["waiting room", "carriage 1", "carriage 3", "footbridge", "ticket office", "car park", "platform 2", "bike shed", "café",
        "signal box", "level crossing", "luggage rack", "booking hall", "flower bed", "bus stop", "lamp post"]
    }
  },
  theme: {},
  rules: { gen: 1, confirm: "row", hints: true, checking: "opt-in", timer: "hidden", casebook: { size: 5, tier: 2 }, teamFeatures: false },
  story: {
    mode: "full",
    cast: [
      { id: "marsh", name: "O. Marsh", role: "the clerk before you" },
      { id: "abara", name: "Mr Abara" }, { id: "tomasz", name: "Tomasz" }, { id: "june", name: "June" }, { id: "priya", name: "Priya" },
      { id: "lindqvist", name: "Mrs Lindqvist" }, { id: "kofi", name: "Kofi" }, { id: "wen", name: "Wen" }, { id: "noor", name: "Noor" },
      { id: "ben", name: "Ben" }, { id: "osei", name: "Mrs Osei" }, { id: "luis", name: "Luis" }
    ],
    setting: { place: "Marrowby Halt", time: "night shift" },
    serial: { id: "marrowby", start: "2027-01-27", every: 14, catchUp: true },
    after: { prompt: "Leave a line for the next clerk", keep: "device", max: 90 }
  },
  /*PUZZLES*/ episodes: [
    { id: "three-hooks", title: "Three hooks", practice: true,
      sets: { item: ["scarf", "thermos", "kite"], owner: ["Ben", "Mrs Osei", "Luis"] },
      lines: [
        { id: "t1", says: "Hook 1: a scarf.", facts: [["hook", "scarf", 1]] },
        { id: "t2", says: "Luis came for the kite.", facts: [["same", "Luis", "kite"]] },
        { id: "t3", says: "The thermos turned up before the kite.", facts: [["before", "thermos", "kite"]] },
        { id: "t4", says: "Ben's was found before Mrs Osei's.", facts: [["before", "Ben", "Mrs Osei"]] }
      ],
      beats: [
        { id: "practice", on: "start", who: "marsh", text: "A page torn from the logbook, left on the counter for you: three hooks to practise on. Every line is true.", log: "Three practice hooks, on a page left for you." },
        { id: "practice-done", on: "solved", who: "marsh", text: "There. You'll be fine on your own.", log: "The practice page: you'll be fine on your own." }
      ] },

    { id: "seed-tray", title: "The seed tray", hook: "Five lost things hang at Marrowby Halt tonight. One has no name.",
      sets: { item: ["umbrella", "violin case", "red glove", "cake tin", "seed tray"],
              owner: ["Mr Abara", "Tomasz", "June", "Priya", "Ticket E"],
              place: ["waiting room", "carriage 2", "footbridge", "platform bench", "windowsill"] },
      lines: [
        { id: "l1", says: "22:05, waiting room: one umbrella. First find of my ~~last~~ shift, so hook 1.", facts: [["same", "umbrella", "waiting room"], ["hook", "waiting room", 1]] },
        { id: "l2", says: "The red glove turned up straight after the violin case.", facts: [["rightBefore", "violin case", "red glove"]] },
        { id: "l3", says: "Tomasz rang from the city. He left his in carriage 2, under the seat.", facts: [["same", "Tomasz", "carriage 2"]] },
        { id: "l4", says: "June crosses the footbridge every evening for the view. That's where hers fell.", facts: [["same", "June", "footbridge"]] },
        { id: "l5", says: "Priya rang about a tin. Birthday tomorrow, so it had better be in one piece.", facts: [["same", "Priya", "cake tin"]] },
        { id: "l6", says: "Ticket E goes on the last hook. Don't let anyone talk you out of it.", facts: [["hook", "Ticket E", 5]] },
        { id: "l7", says: "The windowsill find came straight after the one from the platform bench.", facts: [["rightBefore", "platform bench", "windowsill"]] },
        { id: "l8", says: "Whatever came out of carriage 2, I found it before June's.", facts: [["before", "carriage 2", "June"]] }
      ],
      beats: [
        { id: "open", on: "start", text: "Your first night at Marrowby Halt. The clerk before you has gone home. Five things hang on the lost-property hooks, and her logbook says whose they are, if you read it carefully.", log: "Your first night shift: five things on the hooks and a logbook." },
        { id: "abara-1", on: "unit", key: "hook-1", who: "abara", text: "Mr Abara opens the umbrella indoors to check the spokes. 'It was my wife's,' he says. 'She never trusted the sky here.' He closes it again. It is not raining.", log: "Mr Abara took home his late wife's umbrella. It was not raining." },
        { id: "tomasz-1", on: "unit", key: "hook-2", who: "tomasz", text: "Tomasz runs the length of the platform. He played his audition on a borrowed violin, he says, and they took him anyway. He holds the case like a dog that found its way home.", log: "Tomasz got his violin case back. The audition went his way anyway." },
        { id: "june-1", on: "unit", key: "hook-3", who: "june", text: "June takes the glove and pulls its partner from her coat pocket. 'Nine winters, these two.' She doesn't put them on. She goes back up the footbridge for the view.", log: "June's red glove went home to its partner. Nine winters, those two." },
        { id: "priya-1", on: "unit", key: "hook-4", who: "priya", text: "Priya lifts the lid an inch and lets it fall shut. 'Still in one piece.' She leaves you a slice on a paper napkin. It still has a candle in it.", log: "Priya's birthday cake survived the night. You got a slice." },
        { id: "nobody-1", on: "unit", key: "hook-5", text: "Ticket E has no name on it, only the letter. Nobody comes to the window. The seed tray stays on the sill.", log: "Ticket E was a seed tray. Nobody came for it." },
        { id: "slip-1", on: "mistake", who: "marsh", text: "Crossings-out are allowed. Mine has plenty.", log: "Crossings-out are allowed." },
        { id: "margin-1", on: "hint", who: "marsh", text: "In the margin, in pencil: Read it twice. Nobody minds.", log: "Read it twice. Nobody minds." },
        { id: "clock-1", on: "progress", key: "0.5", text: "The station clock says three. Somewhere down the line, a goods train sighs.", log: "Three o'clock, and a goods train somewhere down the line." },
        { id: "dawn-1", on: "solved", who: "marsh", sealed: "v1:mBXxF7UfcCM3QBDj3to0ww:BUdH0nGoG3gRDjf8:2a-kEao7YxLe1Fdlto7WUqL_ms2mcv7kbZhMWooK_b-zjJWr3kJsCm9R1F8OIWvP7VW7Iqy9lJGojL0tsyxC9Yx12lyyr1yLhbqyI-emn71LTdejdQ-2eNjfofmdP62zD5T9EyqxVElOTszfUbBcPMrC5MBtI7dsoKpkLKeBgbfZrt2TRZMdQFHS00PL_T4BLPxjVejLfXQlfGpYEz6DykRDZpuFFfOc7l4Wt26YF6Ov-hdWMvcDI654_O3S477HnILTe65TJ_VXY8IkYxtmUmBXJhf4kngiAIQ-jsF5X7XXvaXAn9Q-Na2Spif6UWL5AypWenhALpZQ4VpLqk2vqfg0lkMLE3ejuPxLUFAETSN_edtPVKWsGMfNo286M57lRcSLSGbvUSjtK9OzUcjrsOinie8NmsKkelECAAipY3E63ekKeI4QR65g1KV2Ll-yPc-bPDlpmBqUz_J8D3xVsZu6xgBsAfUOnpa-fGjc9O6R-hkStth4kra8-0FZHe8fvH7EtHBzeqE5" },
        { id: "helped-1", on: "revealed", who: "marsh", sealed: "v1:Cul3dKbI9owkNIEk6MYg8Q:kQRi3TmDMDlkwrhM:4zdQ6L7ItZyAfgg_scS9RIQ6_UTDANim7wFuph_4MJGpUYjyQu6iolzMc1pJLXDrGzs221pGpKHW_q7RhkEqNR6mVcL8jr5cWEEJ0JdKhrHvg1tA7PmmONIERpYwhnaF4ogYqfra6DdFQe8rCHTrN_gex5LDMQfiIcTSZfVd9VVB2SunMTBbqxIQ-7CvMFfBHkip2V0eKkjf74WOYQYgWhqOkSyR" }
      ],
      short: "Dawn at Marrowby Halt. Four owners came to the window. The seed tray stays on the sill.",
      recap: "Your first shift: five lost things, a logbook in a careful hand, and one ticket with no name.",
      next: "Next shift: {date}. Tomasz has promised to play something." },

    { id: "sun-hat", title: "The sun hat", hook: "Marsh has retired. Her logbook has not.",
      sets: { item: ["knitting", "sun hat", "bird book", "toy rabbit", "sheet music"],
              owner: ["Mrs Lindqvist", "Ticket E", "Kofi", "Wen", "Tomasz"],
              place: ["bike rack", "cottage gate", "level crossing", "flower tub", "booking hall"] },
      lines: [
        { id: "l1", says: "23:10, bike rack: knitting, needles and all. First find, so hook 1.", facts: [["same", "knitting", "bike rack"], ["hook", "bike rack", 1]] },
        { id: "l2", says: "Sun hat on the cottage gate. In February. Somebody is ~~leaving~~ hoping.", facts: [["same", "sun hat", "cottage gate"]] },
        { id: "l3", says: "Kofi rang. Forty-one herons this winter, and he wants his bird book back to prove it.", facts: [["same", "Kofi", "bird book"]] },
        { id: "l4", says: "Wen is six and wants it written down: the rabbit was not in the booking hall.", facts: [["same", "Wen", "toy rabbit"], ["notSame", "Wen", "booking hall"]] },
        { id: "l5", says: "The flower tub find came straight after the bird book. Snowdrops are up.", facts: [["rightBefore", "bird book", "flower tub"]] },
        { id: "l6", says: "Ticket E turned up straight after the knitting. No name, as usual.", facts: [["rightBefore", "knitting", "Ticket E"]] },
        { id: "l7", says: "Tomasz practises in the booking hall for the echo. That's where his turned up.", facts: [["same", "Tomasz", "booking hall"]] },
        { id: "l8", says: "The booking hall find came some time after the flower tub one. I'm not as quick as I…", facts: [["before", "flower tub", "booking hall"]] }
      ],
      beats: [
        { id: "open-2", on: "start", text: "Your second shift. Marsh retired a fortnight ago, to the cottage at the end of the platform. The logbook is on the counter anyway, five new finds in her hand. She still walks the station at night, it seems.", log: "Marsh has retired to the cottage, but the logbook came back with five new finds." },
        { id: "lindqvist-2", on: "unit", key: "hook-1", who: "lindqvist", text: "Mrs Lindqvist counts her stitches before she says thank you. A scarf for her grandson, who is taller than the signal and twice as stubborn. She knits the last row at your window, to be safe.", log: "Mrs Lindqvist finished her grandson's scarf at your window." },
        { id: "nobody-2", on: "unit", key: "hook-2", text: "Ticket E again: a straw sun hat with a faded blue ribbon. In February. Nobody comes to the window. You hang it back up. It turns a little in the draught, as if it's watching the door.", log: "Ticket E was a sun hat this time. Nobody came for it." },
        { id: "kofi-2", on: "unit", key: "hook-3", who: "kofi", text: "Kofi turns to the back page and adds a tick before he says hello. 'Forty-two. One went over the car park on my way here.' He shows you his drawing of it. It is mostly a smudge, but a proud one.", log: "Kofi's heron count reached forty-two." },
        { id: "wen-2", on: "unit", key: "hook-4", who: "wen", text: "Wen checks both of the rabbit's ears and signs for it with a W as big as the form. Her dad mouths thank you over her head. The rabbit, Wen tells you, was not scared. Not even a bit.", log: "Wen signed for her rabbit. It was not scared." },
        { id: "tomasz-2", on: "unit", key: "hook-5", who: "tomasz", text: "Tomasz rolls up the music and taps it on the counter like a baton. 'Dawn,' he says. 'I promised.' He heads off to the booking hall to tune up, humming the first bar twice.", log: "Tomasz collected his music and promised a tune at dawn." },
        { id: "slip-2", on: "mistake", who: "marsh", text: "A margin note: Wrong is only the long way round.", log: "Wrong is only the long way round." },
        { id: "margin-2", on: "hint", who: "marsh", text: "In pencil, in the margin: Read the line again. It hasn't moved.", log: "Read the line again. It hasn't moved." },
        { id: "train-2", on: "progress", key: "0.5", text: "The night train rattles through without stopping. The kettle clicks off.", log: "The night train went through without stopping." },
        { id: "dawn-2", on: "solved", who: "tomasz", sealed: "v1:OhxuoJPPzQyGL7H_Qk4X8Q:x9petpKf3Mmixzyi:xni3B30DXLoKHKG62-JvRRrBuGsze94P5RehoH_WxIOjU3efqLj326iAJBKn5jlW-5rsrZYshiNI-Y7GOR4KeScBwSsY1bP0moKewSzd70z2y08CUsvfqBbyjoe719bxUyLTgw7FYAj1XM65kHUUAR19nz8vZy72u-CEcwcygifpQFkUw3_IboX4grEkzupcShyfTSPtQ2mnnfEeITbirwYZJOCu1-unqSeZZYBpUMVZcHcbM4VrtWC5dWRDLdikqQF5AY0VVfLeqUXq8IYr1I1a_TCO-EBI5FQxxY6CwbJ74G8teniurzCj1GG2dOV_hcb44mfCsSAOOdvPcHZVFuRnz2TSu61OOqpPIXhSQJ9sm4NPGvAPb7kgHXJ91tqrhdIpzWIpeiKlYiMYExEdglnQvm6E25cjw8t-fDaZ0TZ2X-WgwtRf15Oc32olD3Yv-UJ-WHXwZ5BuPEbb" },
        { id: "helped-2", on: "revealed", sealed: "v1:z1CsokHvnGAdX1s5xpjw8g:eirjI6dskTgU016-:rehJHegFnchBYFOIsKB6UUzU6GWjk8J6bPNDnTqrtb2L61KbVcPVqdbjb1_Tjt7dUUjVFlv7xckAQjqMDQthmUmNsiG5ccM7J5JZl2WeagP5jm-85IUmt29KK-h4fhtmUixNjn5iN5s3Hh8cRKO61T1RHSyEDFMixhWzL4ekvAhSWgSwohuFfkiwbtnpk3JD_j57lencAJ1zDDsRwp1n9LRZweGThT1byq_dSnU3GZMf6jXdJXF1RCyC33TImA1mZxjVvRah81nD_UAg_aKwNxemXwLbzw" }
      ],
      short: "Dawn. Tomasz plays in the booking hall, and the sun hat stays on its hook.",
      recap: "Your second shift: herons, a rabbit, Tomasz at dawn, and a sun hat in February.",
      next: "Next shift: {date}. The nights are getting shorter." },

    { id: "suitcase", title: "The suitcase", hook: "A packed suitcase hangs at Marrowby Halt. Somebody is going somewhere.",
      sets: { item: ["bike lamp", "umbrella", "jar of honey", "library book", "suitcase"],
              owner: ["Noor", "Mr Abara", "Priya", "June", "Ticket E"],
              place: ["signal box", "waiting room", "ticket machine", "footbridge", "cottage gate"] },
      lines: [
        { id: "l1", says: "00:20, signal box: a bike lamp, still blinking. First find, so hook 1.", facts: [["same", "bike lamp", "signal box"], ["hook", "signal box", 1]] },
        { id: "l2", says: "Mr Abara's umbrella, again. It is still not raining.", facts: [["same", "Mr Abara", "umbrella"]] },
        { id: "l3", says: "Noor finishes nights at the hospital at six. Hers turned up before Priya's.", facts: [["before", "Noor", "Priya"]] },
        { id: "l4", says: "The ticket machine find came straight after the waiting room one.", facts: [["rightBefore", "waiting room", "ticket machine"]] },
        { id: "l5", says: "The honey turned up straight after the umbrella. Somebody's mum keeps bees.", facts: [["rightBefore", "umbrella", "jar of honey"]] },
        { id: "l6", says: "June reads on the footbridge until her tea goes cold. That's where hers was.", facts: [["same", "June", "footbridge"]] },
        { id: "l7", says: "One find between the bike lamp and the honey. I counted twice.", facts: [["oneBetween", "bike lamp", "jar of honey"]] },
        { id: "l8", says: "Packed suitcase, cottage gate. Forty years I've watched the 06:12 leave and never…", facts: [["same", "suitcase", "cottage gate"]] },
        { id: "l9", says: "Ticket E on the last hook, same as ever. Don't let anyone talk you out of it.", facts: [["hook", "Ticket E", 5]] }
      ],
      beats: [
        { id: "open-3", on: "start", text: "Your third shift. The nights are shorter now. Five new finds in Marsh's hand, and one of them took two hands to hang up. At the end of the platform, the cottage curtains are open at midnight.", log: "Five more finds in Marsh's hand. The cottage curtains were open at midnight." },
        { id: "noor-3", on: "unit", key: "hook-1", who: "noor", text: "Noor comes straight from the ward, lanyard still on. She clips the lamp to her handlebars and it blinks at you twice, like a wink. 'Six nights done,' she says. 'Now I sleep until Thursday.'", log: "Noor cycled home after six nights on the ward, lamp blinking." },
        { id: "abara-3", on: "unit", key: "hook-2", who: "abara", text: "Mr Abara takes the umbrella and does not leave. 'That's twice,' he says. 'I may be doing it on purpose.' You put the kettle on. It is still not raining.", log: "Mr Abara collected the umbrella again and stayed for tea." },
        { id: "priya-3", on: "unit", key: "hook-3", who: "priya", text: "Priya holds the jar up to the light. 'My mum's bees. She sends one every time I forget to ring her.' She tucks it into her bag. 'I'll ring her tonight,' she says, and you can tell she means it.", log: "Priya's honey came from her mum's bees. She promised to ring." },
        { id: "june-3", on: "unit", key: "hook-4", who: "june", text: "June finds her page before she says thank you: 212, marked with a bus ticket. She reads one more line at your window. Then she goes back up the footbridge, where her tea is waiting, cold.", log: "June got her library book back. Her tea went cold." },
        { id: "nobody-3", on: "unit", key: "hook-5", text: "Ticket E: a suitcase, strapped twice, labelled in pencil with just the letter. It's lighter than it looks. Summer things, by the feel. Nobody comes to the window. Not yet.", log: "Ticket E was a packed suitcase. Nobody came. Not yet." },
        { id: "slip-3", on: "mistake", who: "marsh", text: "In the margin: Crossings-out are allowed. Some are overdue.", log: "Crossings-out are allowed. Some are overdue." },
        { id: "margin-3", on: "hint", who: "marsh", text: "In pencil: One line at a time. That's how I've always…", log: "One line at a time." },
        { id: "bird-3", on: "progress", key: "0.5", text: "A blackbird starts up before the sky does.", log: "A blackbird started up before the sky did." },
        { id: "dawn-3", on: "solved", who: "marsh", sealed: "v1:yTEPcQY8Ze3s4p03hJgNXA:BiWGg1-MJOIs7X91:y4LJwfjJokyLuk3NXaXhxEDSmf5-7ZbUgboLdmNLviZvblYmIWYtNO1kx4foHSaZN0bPqE34XkcGj378X0xDYwnmKAzscbRz-vS7JfsdAmcuCsWpAa6gheOiInhu9qxhwRQmIafL6ZkHY52q9yLsnG5WiMB58bofUpz2vndBSJiPb8XyPcOHXzrQxWp9jNikyDDTGN4X_9j7jd3UqM0weFE__8dx6_o7lkTFmwEU9rUqOPuVseIGfwKY53Kh6FWiZNliJWojUc_nagJhnVHL_2pWzVUKnQk9AuO0SakKrckkVSUxoDG6lIwb1J4dtxVkmXHo9OG711Q0tw9WIUS9p9x9tXFFIIiR4TJJo-TGM1ONO5qDIKEvBQ_Nc1DxQtT_s3yxXjphcqsrHLN7i3F0CndryFTNhstfxbDWmzejEYvMBV_pZUK4fE9PqkHFdbgCNeVvx-UWa348JovEC5uQ452eVXreIVQJ3hoLQwmRP4ENlPFCGa8yHKUI4FLxG0iQQb9UVhSd" },
        { id: "helped-3", on: "revealed", who: "marsh", sealed: "v1:j7HEUQjKN8M5Pp4l2oVz0A:kKtxTXrj2y65WHBo:oja118GP3-saNDFzArdD6Xox7YISVi39Q_4bdWzXGdvZByDKr98GYYa8-WUoiubCTnVbxtsTcaEHD0MYCzu_G0BpTsHWtasslkJeKkgJBiwnh0rUdiw6Fz5E8v7VmvUqnL_lT3ZdxmUyC4fSz8N1xuVz-FH1IN12vsn2e6RvIJg4l0yNtzoPb3mlJ36rjajjiVsnN12FQ8082zzMDbNcX7p7I8deaeJPUhee9_E1lE7bKXeZGjwlRu7epXOZOR7P" }
      ],
      short: "Dawn. The 06:12 leaves on time, and the last hook is empty.",
      recap: "Your third shift: an umbrella again, honey, a bike lamp, and a packed suitcase.",
      next: "The logbook is yours now. The seedlings want water on Thursdays." }
  ] /*PUZZLES*/
};
if (typeof module !== "undefined" && module.exports) module.exports = CONFIG;
