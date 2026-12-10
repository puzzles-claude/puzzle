// verify_report_code.js - extracts the first ```js block from ../shading-region-logic.md
// (the condensed nonogram line solver + uniqueness checker, section 2.8) and checks it against
// brute force and against nonogram.js. Run: node verify_report_code.js   (about 8 s)
'use strict';
const fs = require('fs'), path = require('path'), Module = require('module');
const mdPath = path.join(__dirname, '..', 'shading-region-logic.md');
const md = fs.readFileSync(mdPath, 'utf8');
const m = md.match(/```js\n([\s\S]*?)```/);
if (!m) throw new Error('no ```js block found in ' + mdPath);
const mod = new Module(mdPath + '#core');
mod._compile(m[1], mdPath + '#core');
const core = mod.exports;
const M = require('./nonogram.js');
const assert = (c, msg) => { if (!c) { console.error('FAIL: ' + msg); process.exit(1); } };

let seed = 12345; const rnd = () => { seed = (seed * 1103515245 + 12345) >>> 0; return seed / 4294967296; };
const runs = (cells) => { const c = []; let r = 0; for (const v of cells) { if (v === 1) r++; else if (r) { c.push(r); r = 0; } } if (r) c.push(r); return c; };

// 1. solveLine vs brute force and vs the module
function brute(line, clue) {
  const n = line.length; let any = false; const canF = new Array(n).fill(false), canE = new Array(n).fill(false);
  for (let mask = 0; mask < (1 << n); mask++) {
    const cells = []; for (let i = 0; i < n; i++) cells.push((mask >> i) & 1 ? 1 : 2);
    if (cells.some((v, i) => line[i] && line[i] !== v)) continue;
    const c = runs(cells);
    if (c.length !== clue.length || c.some((v, i) => v !== clue[i])) continue;
    any = true; for (let i = 0; i < n; i++) (cells[i] === 1 ? canF : canE)[i] = true;
  }
  return any ? Uint8Array.from(canF.map((f, i) => (f && canE[i] ? 0 : f ? 1 : 2))) : null;
}
const same = (x, y) => (x === null) === (y === null) && (x === null || x.every((v, i) => v === y[i]));
let infeasible = 0; const NL = 100000;
for (let t = 0; t < NL; t++) {
  const n = 1 + Math.floor(rnd() * 12);
  const sol = Array.from({ length: n }, () => (rnd() < 0.5 ? 1 : 2));
  let clue = runs(sol);
  if (rnd() < 0.2) { clue = clue.slice(); if (clue.length && rnd() < 0.5) clue[0]++; else clue.push(1); }
  const line = Uint8Array.from(sol.map((v) => (rnd() < 0.3 ? (rnd() < 0.85 ? v : 3 - v) : 0)));
  const a = core.solveLine(line, clue);
  assert(same(a, brute(line, clue)), 'solveLine vs brute force ' + JSON.stringify([Array.from(line), clue]));
  assert(same(a, M.solveLine(line, clue)), 'solveLine vs module');
  if (!a) infeasible++;
}
console.log(`solveLine: ${NL} random lines (n<=12) agree with brute force and nonogram.js (${infeasible} infeasible)`);

// 2. random puzzles: solution count (limit 2) and line-solvability vs the module
const hist = {};
for (let t = 0; t < 3000; t++) {
  const w = 2 + Math.floor(rnd() * 11), h = 2 + Math.floor(rnd() * 11), dens = 0.3 + rnd() * 0.4;
  const g = Uint8Array.from({ length: w * h }, () => (rnd() < dens ? 1 : 2));
  const p = core.cluesFromGrid(g, w, h), pm = M.cluesFromGrid(g, w, h);
  assert(JSON.stringify([p.rows, p.cols]) === JSON.stringify([pm.rows, pm.cols]), 'clues differ');
  const a = core.countSolutions(p, 2), b = M.countSolutions(pm, { limit: 2 });
  const ls = core.isLineSolvable(p);
  assert(a.count === b.count, `count ${a.count} vs ${b.count} at ${w}x${h}`);
  assert(ls === (M.lineSolve(pm).status === 'solved'), 'line-solvability differs');
  for (const s of a.solutions) assert(JSON.stringify(core.cluesFromGrid(s, w, h)) === JSON.stringify(p), 'returned grid does not fit clues');
  const key = a.count + (ls ? ' line-solvable' : ''); hist[key] = (hist[key] || 0) + 1;
}
console.log('countSolutions/isLineSolvable: 3000 random puzzles 2x2..12x12 agree with nonogram.js', JSON.stringify(hist));

// 3. Tatham's 4x4 example: unique but not line-solvable
const T = M.decodeId('4x4:2/1/2/1/1.1/2/1/1');
const pt = { w: T.w, h: T.h, rows: T.rows, cols: T.cols };
assert(!core.isLineSolvable(pt) && core.countSolutions(pt, 5).count === 1, 'Tatham example');
console.log('Tatham 4x4:2/1/2/1/1.1/2/1/1: not line-solvable, exactly 1 solution');

// 4. exhaustive 4x4 census (Wensveen 2022, Table 3: 51,234 simple; 51,234 + 1,128 = 52,362 unique)
let simple = 0, unique = 0;
for (let mask = 0; mask < 65536; mask++) {
  const g = Uint8Array.from({ length: 16 }, (_, i) => ((mask >> i) & 1 ? 1 : 2));
  const p = core.cluesFromGrid(g, 4, 4);
  if (core.isLineSolvable(p)) simple++;
  if (core.countSolutions(p, 2).count === 1) unique++;
}
assert(simple === 51234 && unique === 52362, `census ${simple}/${unique}`);
console.log(`4x4 census: ${simple} line-solvable, ${unique} unique of 65536`);
console.log('report code block verified');
