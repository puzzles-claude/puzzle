// gap-4: the old_text a real remix would send. For each recorded remix of the word-hunt template
// (probes/remix-mini/r1-space, r2-spanish, r3-timer), take every diff hunk's old lines as the smallest old_text an
// edit_version call could use, and count it in the template and in each fat page. edit_version needs exactly 1.
// Usage: node remix-anchors.js <outDir from measure.js/fatpage.js>. MIT.
'use strict';
const fs = require('node:fs'), path = require('node:path'), { spawnSync } = require('node:child_process');
const REPO = path.resolve(__dirname, '../../..'), OUT = path.resolve(process.argv[2] || path.join(__dirname, 'out'));
const base = path.join(REPO, 'probes/remix-mini/index.html'), BASE = fs.readFileSync(base, 'utf8');
const pages = ['fat-full', 'fat-headers-kept', 'fat-min', 'fat-lantern-subset'];
const html = Object.fromEntries(pages.map((p) => [p, fs.readFileSync(path.join(OUT, 'pages', p, 'index.html'), 'utf8')]));
const count = (hay, s) => { let n = 0, i = 0; while ((i = hay.indexOf(s, i)) >= 0) { n++; i++; } return n; };
const res = {};
for (const r of ['r1-space', 'r2-spanish', 'r3-timer']) {
  const d = spawnSync('diff', [base, path.join(REPO, 'probes/remix-mini', r, 'index.html')], { encoding: 'utf8' }).stdout;
  const hunks = []; let cur = null;
  for (const line of d.split('\n')) {
    if (/^\d/.test(line)) { cur = { head: line, old: [] }; hunks.push(cur); } else if (cur && line.startsWith('< ')) cur.old.push(line.slice(2));
  }
  const olds = hunks.filter((h) => h.old.length).map((h) => h.old.join('\n'));
  const lines = [...new Set(hunks.flatMap((h) => h.old).map((l) => l.trim()).filter((l) => l.length >= 3))];
  const row = { hunks: olds.length, hunkUniqueInBase: olds.filter((o) => count(BASE, o) === 1).length, lines: lines.length, lineUniqueInBase: lines.filter((l) => count(BASE, l) === 1).length };
  for (const p of pages) {
    row[p] = { hunksStillUnique: olds.filter((o) => count(BASE, o) === 1 && count(html[p], o) === 1).length,
      linesStillUnique: lines.filter((l) => count(BASE, l) === 1 && count(html[p], l) === 1).length,
      linesBroken: lines.filter((l) => count(BASE, l) === 1 && count(html[p], l) !== 1).map((l) => `${l.slice(0, 70)} (x${count(html[p], l)})`) };
  }
  res[r] = row;
}
fs.writeFileSync(path.join(__dirname, 'results', 'remix-anchors.json'), JSON.stringify(res, null, 1));
for (const [r, x] of Object.entries(res)) {
  console.log(`${r}: ${x.hunks} hunks (${x.hunkUniqueInBase} unique in base), ${x.lines} distinct old lines (${x.lineUniqueInBase} unique in base)`);
  for (const p of pages) console.log(`   ${p}: hunks still unique ${x[p].hunksStillUnique}/${x.hunkUniqueInBase}; lines still unique ${x[p].linesStillUnique}/${x.lineUniqueInBase}; broken ${JSON.stringify(x[p].linesBroken)}`);
}
