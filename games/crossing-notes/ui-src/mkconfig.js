// Builds src/config.js (the page's CONFIG) from the game's content.js: the theme inputs, text.ui and a quoted story key.
const fs = require('fs'), D = __dirname;
let s = fs.readFileSync('/home/user/puzzle/games/crossing-notes/content.js', 'utf8');
const ui = fs.readFileSync(D + '/ui-text.js', 'utf8');
const rep = (a, b) => { if (!s.includes(a)) throw new Error('missing: ' + a); s = s.replace(a, b); };
rep('    shell: {},\n    input: {},\n    save: {},\n', '    shell: {},                                  // core\'s own words, to override\n    input: {},\n    save: {},\n' + ui);
const t0 = s.indexOf('  theme: {'), t1 = s.indexOf('  },\n', t0) + 5;
s = s.slice(0, t0) + `  theme: {                                     // five world inputs; core derives the rest
    band: "oklch(.25 .008 62)",                 // the desk under the title
    tile: "oklch(.97 .022 86)",                 // the airmail paper
    ink: "oklch(.24 .045 258)",                 // letters, rules
    fill: "oklch(.30 .07 258)",                 // the cursor square
    glow: "oklch(.88 .11 232)",                 // the window light
    hue: 192,
    ground: "tint",
    light: { mark: "oklch(.92 .05 232)" },      // the word's wash
    dark: { tile: "oklch(.34 .014 80)", ink: "#ffffff", fill: "oklch(.82 .08 232)", mark: "oklch(.40 .07 235)" },
    radius: 14,
    font: "",
  },
` + s.slice(t1);
rep('  story: {\n', '  "story": {                                   // the page runs its own small story runner (no pz-story block)\n');
{ const a = s.indexOf('/* == CONFIG =='), b = s.indexOf('*/', a) + 2;
  s = s.slice(0, a) + `/* == CONFIG == Crossing Notes. Edit freely: the page checks every value on open and names what it cannot use.
 * No story during play: each puzzle's note and solved beat show at the solve; a \`unit\` beat (key = an answer) goes to
 * the journal once Check, Hint or Reveal confirms that word. */` + s.slice(b); }
rep('the words and clues are written for each crossing; the grid is laid out from them in your browser. Credits: game and code by @puzzle (MIT). No outside fonts, images, sounds or word lists.',
  'the words and clues are written by hand for each crossing; your browser lays out the grid and checks it. Credits: game and code by @puzzle (MIT); fonts from Google Fonts. No outside images, sounds or word lists.'); // the page does load Google Fonts
rep('if (typeof module === "object" && module && module.exports) module.exports = CONFIG;\n', '');
s = s.replace(/(\S)[ ]{2,}(\/\/ )/g, '$1 $2'); // one space before a trailing comment (bytes)
fs.writeFileSync(D + '/config.js', s);
console.log('config.js', Buffer.byteLength(s));
