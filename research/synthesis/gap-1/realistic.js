'use strict';
// Realistic "my list in, puzzle out" lists (hand-written for this test, common words only) at the three boxes.
// Run: node realistic.js        Success is deterministic; times depend on the machine.
const X = require('./crossing-layout.js');
const LISTS = {
  'spelling-12 (classroom remix example)': ['BECAUSE', 'FRIEND', 'AGAIN', 'SAID', 'PEOPLE', 'WOULD', 'COULD', 'SHOULD', 'THEIR', 'THERE', 'WHICH', 'WHERE'],
  'kitchen-garden-8 (CONFIG example)': ['BASIL', 'THYME', 'PARSLEY', 'MINT', 'SAGE', 'CHIVES', 'OREGANO', 'DILL'],
  'family-names-8 (gift example)': ['MARGARET', 'JOHN', 'SARAH', 'DAVID', 'EMMA', 'LUCY', 'PETER', 'GRACE'],
  'team-jargon-10 (workplace example)': ['DEPLOY', 'SPRINT', 'BACKLOG', 'STANDUP', 'RETRO', 'ROADMAP', 'TICKET', 'MERGE', 'REVIEW', 'RELEASE'],
  'planets-8': ['MERCURY', 'VENUS', 'EARTH', 'MARS', 'JUPITER', 'SATURN', 'URANUS', 'NEPTUNE'],
  'short-words-15 (young learners)': ['CAT', 'DOG', 'SUN', 'HAT', 'RED', 'BED', 'PIG', 'BUS', 'CUP', 'MAP', 'TEN', 'BOX', 'FOX', 'NET', 'JAM'],
  'mixed-20 (book club)': ['NOVEL', 'AUTHOR', 'CHAPTER', 'PLOT', 'HERO', 'VILLAIN', 'SETTING', 'THEME', 'GENRE', 'POETRY', 'PROSE', 'DRAMA', 'FABLE', 'MYTH', 'LEGEND', 'SAGA', 'EPIC', 'VERSE', 'RHYME', 'STANZA'],
};
for (const [name, words] of Object.entries(LISTS)) {
  const letters = words.reduce((s, w) => s + w.length, 0);
  const cells = [];
  for (const [c, r] of [[10, 12], [13, 13], [15, 15]]) {
    const t0 = process.hrtime.bigint();
    const L = X.layoutCrossword(words, { maxCols: c, maxRows: r });
    const ms = (Number(process.hrtime.bigint() - t0) / 1e6).toFixed(1);
    if (L.ok) {
      const f = X.friendliness(L);
      if (X.validateLayout(L, words, { maxCols: c, maxRows: r }).length) throw new Error('validator failure ' + name);
      cells.push(c + 'x' + r + ': ok ' + L.cols + 'x' + L.rows + ' (' + L.stats.phase + ', ' + ms + ' ms, ' + f.crossingsPerEntry + ' x/entry, ' + f.checkedPct + '% checked)');
    } else cells.push(c + 'x' + r + ': FAIL placed ' + L.best.placed + '/' + words.length + ' (' + ms + ' ms)');
  }
  console.log(name + ' [' + words.length + ' entries, ' + letters + ' letters]\n   ' + cells.join('\n   '));
}
