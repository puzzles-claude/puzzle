// variants.js - constraint hooks for S.propagate / S.countSolutions (extra = combine(...hooks)).
// Each hook: (cand) => -1 contradiction | 1 changed | 0 nothing. Digit d <-> bit (d-1).
'use strict';
var S = (typeof module !== 'undefined') ? require('./sudoku.js') : globalThis; // var: safe if files are concatenated into one <script>
const lowBit = (m) => 31 - Math.clz32(m & -m);   // index of smallest candidate
const highBit = (m) => 31 - Math.clz32(m);       // index of largest candidate

function combine(...hooks) {
  return (cand) => { let ch = 0; for (const h of hooks) { const r = h(cand); if (r < 0) return -1; if (r > 0) ch = 1; } return ch; };
}

// Inequalities [big, small]: value(big) > value(small). Futoshiki signs; thermometers are chains
// (bulb first): thermo(cells) -> pairs [cells[i+1], cells[i]].
function inequalityConstraint(pairs) {
  return (cand) => {
    let ch = 0;
    for (const [a, b] of pairs) {
      if (!cand[a] || !cand[b]) return -1;
      const minB = lowBit(cand[b]), maxA = highBit(cand[a]);
      const na = cand[a] & ~((2 << minB) - 1);          // a must exceed b's smallest
      const nb = cand[b] & ((1 << maxA) - 1);           // b must be below a's largest
      if (!na || !nb) return -1;
      if (na !== cand[a] || nb !== cand[b]) { cand[a] = na; cand[b] = nb; ch = 1; }
    }
    return ch;
  };
}
const thermoPairs = (cells) => cells.slice(1).map((c, i) => [c, cells[i]]);

// Skyscrapers: clues = {top:[], bottom:[], left:[], right:[]} (0 = no clue). Filters every clued
// line against all permutations whose visible-count matches (towers.c "hard" deduction).
function skyscraperConstraint(n, clues) {
  const perms = [];
  (function rec(p, used) { if (p.length === n) { perms.push(p.slice()); return; } for (let v = 1; v <= n; v++) if (!(used & (1 << v))) { p.push(v); rec(p, used | (1 << v)); p.pop(); } })([], 0);
  const seen = (p) => { let best = 0, k = 0; for (const v of p) if (v > best) { best = v; k++; } return k; };
  const lines = [];
  for (let i = 0; i < n; i++) {
    const col = [...Array(n).keys()].map((r) => r * n + i), row = [...Array(n).keys()].map((c) => i * n + c);
    if (clues.top[i]) lines.push([col, clues.top[i]]);
    if (clues.bottom[i]) lines.push([col.slice().reverse(), clues.bottom[i]]);
    if (clues.left[i]) lines.push([row, clues.left[i]]);
    if (clues.right[i]) lines.push([row.slice().reverse(), clues.right[i]]);
  }
  const byClue = new Map(); for (let k = 1; k <= n; k++) byClue.set(k, perms.filter((p) => seen(p) === k));
  return (cand) => {
    let ch = 0;
    for (const [cells, k] of lines) {
      const uni = new Int32Array(n); let any = false;
      for (const p of byClue.get(k)) {
        let ok = true; for (let i = 0; i < n; i++) if (!(cand[cells[i]] & (1 << (p[i] - 1)))) { ok = false; break; }
        if (ok) { any = true; for (let i = 0; i < n; i++) uni[i] |= 1 << (p[i] - 1); }
      }
      if (!any) return -1;
      for (let i = 0; i < n; i++) { const m = cand[cells[i]] & uni[i]; if (m !== cand[cells[i]]) { if (!m) return -1; cand[cells[i]] = m; ch = 1; } }
    }
    return ch;
  };
}

// Killer cages: digits distinct inside a cage, sum = target. Uses the same tuple-filter idea as cages.js.
function killerConstraint(n, cages /* [{cells, sum}] */) {
  const tuples = cages.map(({ cells, sum }) => {
    const out = [], k = cells.length;
    (function rec(i, used, s, acc) {
      if (i === k) { if (s === sum) out.push(...acc); return; }
      for (let v = 1; v <= n && s + v <= sum; v++) if (!(used & (1 << v))) { acc.push(v); rec(i + 1, used | (1 << v), s + v, acc); acc.pop(); }
    })(0, 0, 0, []);
    return Int8Array.from(out);
  });
  return (cand) => {
    let ch = 0;
    cages.forEach(({ cells }, j) => {
      if (ch < 0) return;
      const t = tuples[j], len = cells.length, uni = new Int32Array(len); let any = false;
      for (let s = 0; s < t.length; s += len) {
        let ok = true; for (let i = 0; i < len; i++) if (!(cand[cells[i]] & (1 << (t[s + i] - 1)))) { ok = false; break; }
        if (ok) { any = true; for (let i = 0; i < len; i++) uni[i] |= 1 << (t[s + i] - 1); }
      }
      if (!any) { ch = -1; return; }
      for (let i = 0; i < len; i++) { const m = cand[cells[i]] & uni[i]; if (m !== cand[cells[i]]) { if (!m) { ch = -1; return; } cand[cells[i]] = m; ch = 1; } }
    });
    return ch;
  };
}

// Generic "start with all clues of one kind, add givens until unique, then strip" loop used for
// futoshiki-style and skyscraper-style generation (cf. unequal.c game_assemble/game_strip).
function assembleAndStrip(geo, rng, solution, clueList, hookFor) {
  // clueList: array of clue objects; hookFor(activeClues) -> extra hook
  let givens = new Array(geo.C).fill(0), active = clueList.slice();
  const unique = () => { const r = S.countSolutions(geo, givens, { limit: 2, extra: hookFor(active), maxNodes: 50000 }); return !r.aborted && r.count === 1; };
  for (const c of rng.shuffle([...Array(geo.C).keys()])) { if (unique()) break; givens[c] = solution[c]; }
  // strip: try removing each clue/given in random order
  const items = rng.shuffle([...active.map((cl) => ({ cl })), ...givens.map((v, c) => (v ? { c } : null)).filter(Boolean)]);
  for (const it of items) {
    if (it.cl) { const keep = active; active = active.filter((x) => x !== it.cl); if (!unique()) active = keep; }
    else { const v = givens[it.c]; givens[it.c] = 0; if (!unique()) givens[it.c] = v; }
  }
  return { givens, clues: active };
}

function generateInequality(n, rng) {
  const geo = S.makeGeometry({ size: n }), sol = S.generateSolved(geo, rng), pairs = [];
  for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) {
    const i = r * n + c;
    if (c + 1 < n) pairs.push(sol[i] > sol[i + 1] ? [i, i + 1] : [i + 1, i]);
    if (r + 1 < n) pairs.push(sol[i] > sol[i + n] ? [i, i + n] : [i + n, i]);
  }
  const out = assembleAndStrip(geo, rng, sol, pairs, (act) => inequalityConstraint(act));
  return { n, solution: sol, givens: out.givens, inequalities: out.clues };
}

function generateSkyscraper(n, rng) {
  const geo = S.makeGeometry({ size: n }), sol = S.generateSolved(geo, rng);
  const seenLine = (cells) => { let best = 0, k = 0; for (const c of cells) if (sol[c] > best) { best = sol[c]; k++; } return k; };
  const clueList = [];
  for (let i = 0; i < n; i++) {
    const col = [...Array(n).keys()].map((r) => r * n + i), row = [...Array(n).keys()].map((c) => i * n + c);
    clueList.push({ side: 'top', i, v: seenLine(col) }, { side: 'bottom', i, v: seenLine(col.slice().reverse()) },
                  { side: 'left', i, v: seenLine(row) }, { side: 'right', i, v: seenLine(row.slice().reverse()) });
  }
  const toClues = (act) => { const c = { top: Array(n).fill(0), bottom: Array(n).fill(0), left: Array(n).fill(0), right: Array(n).fill(0) }; for (const x of act) c[x.side][x.i] = x.v; return c; };
  const out = assembleAndStrip(geo, rng, sol, clueList, (act) => skyscraperConstraint(n, toClues(act)));
  return { n, solution: sol, givens: out.givens, clues: toClues(out.clues) };
}

if (typeof module !== 'undefined') module.exports = { combine, inequalityConstraint, thermoPairs, skyscraperConstraint, killerConstraint, assembleAndStrip, generateInequality, generateSkyscraper };
