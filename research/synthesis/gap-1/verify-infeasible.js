'use strict';
// Independent cross-check of the generator's "no layout exists" proofs.
// A second, deliberately naive search that shares no code with the generator's board:
//   - start word fixed at the origin (any solution can be translated there), both directions;
//   - add any unplaced word through any placed letter, perpendicular to the word using that cell;
//   - RELAXED legality: only letter clashes, same-direction overlap and the box are checked while
//     searching, so every valid layout is reachable in any connected order (including layouts with
//     2x2 letter blocks, which the generator's incremental rule cannot build);
//   - a full layout is accepted only if validateLayout() passes;
//   - memo on the set of placements, so each partial layout is expanded once.
// Usage: node verify-infeasible.js            (runs the built-in cases)
const X = require('./crossing-layout.js');

function search(words, maxCols, maxRows, stateCap = 3e6) {
  const n = words.length;
  const order = words.map((_, i) => i).sort((a, b) => words[b].length - words[a].length || a - b);
  const s0 = order[0];
  const seen = new Set();
  let states = 0, capped = false, found = null;
  const dirs = maxCols === maxRows ? ['across'] : ['across', 'down'];
  for (const d0 of dirs) {
    if ((d0 === 'across' ? words[s0].length > maxCols : words[s0].length > maxRows)) continue;
    const placed = [{ k: s0, r: 0, c: 0, dir: d0 }];
    const rec = () => {
      if (found || capped) return;
      const key = placed.map((p) => p.k + ',' + p.r + ',' + p.c + ',' + p.dir[0]).sort().join('|');
      if (seen.has(key)) return;
      seen.add(key);
      if (++states > stateCap) { capped = true; return; }
      // grid
      const cell = new Map();
      for (const p of placed) for (let i = 0; i < words[p.k].length; i++) {
        const r = p.dir === 'down' ? p.r + i : p.r, c = p.dir === 'across' ? p.c + i : p.c, k = r + ',' + c;
        const e = cell.get(k) || { ch: words[p.k][i], a: false, d: false };
        e[p.dir === 'across' ? 'a' : 'd'] = true; cell.set(k, e);
      }
      if (placed.length === n) {
        let minR = Infinity, minC = Infinity, maxR = -Infinity, maxC = -Infinity;
        for (const k of cell.keys()) { const [r, c] = k.split(',').map(Number); minR = Math.min(minR, r); minC = Math.min(minC, c); maxR = Math.max(maxR, r); maxC = Math.max(maxC, c); }
        const cells = new Map();
        const layout = { gen: X.GEN, cols: maxC - minC + 1, rows: maxR - minR + 1, placements: [] };
        for (const p of placed) layout.placements[p.k] = { entry: p.k, answer: words[p.k], row: p.r - minR, col: p.c - minC, dir: p.dir, number: 0 };
        for (const p of layout.placements) for (let i = 0; i < p.answer.length; i++) cells.set(p.dir === 'down' ? (p.row + i) + ',' + p.col : p.row + ',' + (p.col + i), 1);
        const nums = X.numberGrid(cells, layout.cols, layout.rows);
        for (const p of layout.placements) p.number = nums.get(p.row + ',' + p.col);
        if (X.validateLayout(layout, words, { maxCols, maxRows, minEntries: 1 }).length === 0) found = layout;
        return;
      }
      let minR = Infinity, minC = Infinity, maxR = -Infinity, maxC = -Infinity;
      for (const k of cell.keys()) { const [r, c] = k.split(',').map(Number); minR = Math.min(minR, r); minC = Math.min(minC, c); maxR = Math.max(maxR, r); maxC = Math.max(maxC, c); }
      const used = new Set(placed.map((p) => p.k));
      for (let k = 0; k < n && !found && !capped; k++) {
        if (used.has(k)) continue;
        const w = words[k], tried = new Set();
        for (const [key, e] of cell) {
          const [r, c] = key.split(',').map(Number);
          for (let i = 0; i < w.length; i++) {
            if (w[i] !== e.ch) continue;
            for (const dir of ['across', 'down']) {
              if (dir === 'across' ? e.a : e.d) continue;
              const sr = dir === 'down' ? r - i : r, sc = dir === 'across' ? c - i : c, tk = sr + ',' + sc + dir;
              if (tried.has(tk)) continue; tried.add(tk);
              const er = dir === 'down' ? sr + w.length - 1 : sr, ec = dir === 'across' ? sc + w.length - 1 : sc;
              if (Math.max(maxC, ec) - Math.min(minC, sc) + 1 > maxCols || Math.max(maxR, er) - Math.min(minR, sr) + 1 > maxRows) continue;
              let ok = true;
              for (let j = 0; j < w.length && ok; j++) {
                const q = cell.get((dir === 'down' ? sr + j : sr) + ',' + (dir === 'across' ? sc + j : sc));
                if (q && (q.ch !== w[j] || (dir === 'across' ? q.a : q.d))) ok = false;
              }
              if (!ok) continue;
              placed.push({ k, r: sr, c: sc, dir }); rec(); placed.pop();
              if (found || capped) return;
            }
          }
        }
      }
    };
    rec();
    if (found || capped) break;
  }
  return { found, capped, states };
}

if (require.main === module) {
  const cases = [
    ['family names 8 @15x15', ['MARGARET', 'JOHN', 'SARAH', 'DAVID', 'EMMA', 'LUCY', 'PETER', 'GRACE'], 15, 15],
    ['kitchen garden 8 @10x12 (feasible control)', ['BASIL', 'THYME', 'PARSLEY', 'MINT', 'SAGE', 'CHIVES', 'OREGANO', 'DILL'], 10, 12],
    ['2x2 block control @3x3 (needs a 2x2 block)', ['AB', 'CD', 'AC', 'BD'], 3, 3],
  ];
  const extra = process.argv[2] ? JSON.parse(process.argv[2]) : [];
  for (const [name, words, c, r] of cases.concat(extra)) {
    const t0 = Date.now();
    const g = X.layoutCrossword(words, { maxCols: c, maxRows: r, minEntries: 1, minLen: 2, backtrackNodes: 3e6, backtrackWork: Infinity, restartBase: 0 });
    const v = search(words, c, r);
    console.log(name + ': generator ' + (g.ok ? 'found' : g.stats && g.stats.proved ? 'PROVED none' : 'gave up') +
      ' | naive search ' + (v.found ? 'found a layout' : v.capped ? 'capped' : 'exhausted: none') + ' after ' + v.states + ' states, ' + (Date.now() - t0) + ' ms' +
      (v.found ? '\n' + X.render(v.found) : ''));
  }
}
module.exports = { search };
