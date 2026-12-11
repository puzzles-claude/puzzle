/* NOT SHIPPED. The plain text of the sealed endings. Never paste this file into a page: story.js carries only the
 * sealed form, which opens from the solved board. Edit here, then run: node authoring/seal.js
 * Cards are separated by a blank line (at most 2). An ending holds at most 60 words; log is the journal line (<= 90).
 * sign (optional) is the last page's "Received by" line, read in every story mode: { player: true, log } offers
 * "Sign for it" (the page stays open to "Close the logbook") and log (<= 90) is the journal line once signed; { name } signs it for them, with
 * a story.cast name written exactly as in the cast. */
module.exports = {
  "seed-tray": {
    "dawn-1": {
      text: "The last page of the logbook opens. Ticket E is filled in, in the same hand: For whoever comes next.\n\nThat's you. The seedlings have lived on that sill through forty years of night shifts. Water them on Thursdays. Leave something for the next one.\n— O. Marsh, night clerk, last shift.",
      log: "Ticket E is for whoever comes next: you. The seed tray is yours now.",
      sign: { player: true, log: "You signed for the seed tray. It stays on the sill, which is where it lives." }
    },
    "helped-1": {
      text: "With help, every item is back on its hook. Ticket E is for whoever comes next. Tonight, that's you.",
      log: "Ticket E is for whoever comes next: you."
    }
  },
  "sun-hat": {
    "dawn-2": {
      text: "Dawn. Tomasz plays in the booking hall, as promised, for anyone awake. Even the pigeons stay to listen.\n\nOn the back of Ticket E, in Marsh's hand: Spring, perhaps. Or the one after. Or… Down the platform, the cottage light is on.",
      log: "Tomasz plays at dawn. On the back of Ticket E: Spring, perhaps. Or…"
    },
    "helped-2": {
      text: "With help, everything is home. The sun hat stays on its hook. On the back of Ticket E, in Marsh's hand: Spring, perhaps.",
      log: "On the back of Ticket E, in Marsh's hand: Spring, perhaps."
    }
  },
  "suitcase": {
    "dawn-3": {
      text: "Two taps on the glass: Marsh, in the sun hat. 'Forty years I've watched the 06:12 leave,' she says, 'and never once got on it.' She takes the suitcase.\n\nShe turns the logbook round and taps the last line: Don't let anyone talk you out of it. 'That was for me.' She signs below:\n— O. Marsh, passenger, first train.",
      log: "Ticket E is Marsh's. She catches the 06:12 at last.",
      sign: { name: "O. Marsh" }
    },
    "helped-3": {
      text: "With help, everything is home. At 06:12 the train pulls out with Marsh aboard, in the sun hat. Ticket E was hers.",
      log: "Ticket E is Marsh's. She catches the 06:12.",
      sign: { name: "O. Marsh" }
    }
  }
};
