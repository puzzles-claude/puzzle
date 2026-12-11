// Builds ui-src/config.js (the page's CONFIG) from the game's content.js, which holds every value the page ships
// (text.ui and the Onion Skin theme included, so test/run.js checks the same CONFIG). Here: a shorter header, the
// quoted "story" key (the page runs its own story runner, so build-page.mjs must not add pz-story), no module line.
const fs = require('fs'), D = __dirname;
let s = fs.readFileSync('/home/user/puzzle/games/crossing-notes/content.js', 'utf8');
const rep = (a, b) => { if (!s.includes(a)) throw new Error('missing: ' + a); s = s.replace(a, b); };
rep('  story: {\n', '  "story": { // the page\'s own story runner (no pz-story block)\n');
{ const a = s.indexOf('/* == CONFIG =='), b = s.indexOf('*/', a) + 2;
  s = s.slice(0, a) + `/* == CONFIG == Crossing Notes. Edit freely: the page checks every value on open and names what it cannot use.
 * No story during play: each puzzle's note and solved beat show at the solve; its \`unit\` beat shows in the journal as
 * "Also that week" once the week is solved. */` + s.slice(b); }
rep('if (typeof module === "object" && module && module.exports) module.exports = CONFIG;\n', '');
s = s.replace(/(\S)[ ]{2,}(\/\/ )/g, '$1 $2'); // one space before a trailing comment (bytes)
s = s.replace(/^( +)/gm, (m) => ' '.repeat(m.length < 2 ? 1 : m.length / 2 - 1)); // one space per level, top-level keys flush left (bytes)
fs.writeFileSync(D + '/config.js', s);
console.log('config.js', Buffer.byteLength(s));
