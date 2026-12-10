// cages.js - arithmetic-cage Latin-square puzzle ("calcudoku"/"mathdoku"-style; do NOT call it KenKen).
// Pipeline (after Tatham's keen.c): random Latin square -> random cage partition (dominoes first,
// then fold leftover singletons into neighbours) -> choose operations -> compute targets ->
// uniqueness check with a cage-tuple propagator plugged into the generic solver -> retry if not unique.
'use strict';
var S = (typeof module !== 'undefined') ? require('./sudoku.js') : globalThis; // var: safe if files are concatenated into one <script>

function partitionCages(n, rng, { maxSize = 4, dominoP = 0.75 } = {}) {
  const C = n * n, parent = Int16Array.from({ length: C }, (_, i) => i), size = new Int16Array(C).fill(1);
  const find = (x) => { while (parent[x] !== x) x = parent[x] = parent[parent[x]]; return x; };
  const union = (a, b) => { a = find(a); b = find(b); if (a === b) return; if (size[a] < size[b]) [a, b] = [b, a]; parent[b] = a; size[a] += size[b]; };
  const rank = new Int16Array(C); rng.shuffle([...Array(C).keys()]).forEach((cell, i) => { rank[cell] = i; });
  const nbrs = (i) => { const x = i % n, y = (i / n) | 0, out = []; if (x > 0) out.push(i - 1); if (x < n - 1) out.push(i + 1); if (y > 0) out.push(i - n); if (y < n - 1) out.push(i + n); return out; };
  const single = new Uint8Array(C).fill(1);
  for (let i = 0; i < C; i++) {             // 1) dominoes, each accepted with probability dominoP
    if (!single[i]) continue;
    let best = -1; for (const j of nbrs(i)) if (single[j] && (best < 0 || rank[j] < rank[best])) best = j;
    if (best >= 0 && rng.next() < dominoP) { union(i, best); single[i] = single[best] = 0; }
  }
  for (let i = 0; i < C; i++) {             // 2) fold singletons into a neighbouring cage below maxSize
    if (!single[i]) continue;
    let best = -1; for (const j of nbrs(i)) if (size[find(j)] < maxSize && (best < 0 || rank[j] < rank[best])) best = j;
    if (best >= 0) { union(i, best); single[i] = 0; }
  }
  const groups = new Map();
  for (let i = 0; i < C; i++) { const r = find(i); if (!groups.has(r)) groups.set(r, []); groups.get(r).push(i); }
  return [...groups.values()];             // leftover singletons stay as 1-cell cages (= givens)
}

// Operation choice with keen.c-style quality filters for 2-cell cages.
function chooseOp(vals, n, rng) {
  if (vals.length === 1) return { op: '=', target: vals[0] };
  if (vals.length > 2) {
    const prod = vals.reduce((a, b) => a * b, 1);
    return rng.next() < 0.5 || prod > 9999 ? { op: '+', target: vals.reduce((a, b) => a + b, 0) } : { op: '×', target: prod };
  }
  const p = Math.max(vals[0], vals[1]), q = Math.min(vals[0], vals[1]), opts = [];
  if (p % q === 0 && 2 * (p / q) <= n) opts.push({ op: '÷', target: p / q });  // keen.c: avoid quotients > n/2
  if (p - q < n - 1) opts.push({ op: '−', target: p - q });                    // keen.c: avoid difference n-1
  const s = p + q; if (s > 4 && s < 2 * n - 2) opts.push({ op: '+', target: s });   // keen.c: avoid sums that force the pair
  opts.push({ op: '×', target: p * q });
  return rng.pick(opts);
}

function evalOp(op, vals) {
  switch (op) {
    case '=': return vals[0];
    case '+': return vals.reduce((a, b) => a + b, 0);
    case '×': return vals.reduce((a, b) => a * b, 1);
    case '−': return Math.abs(vals[0] - vals[1]);
    case '÷': { const p = Math.max(vals[0], vals[1]), q = Math.min(vals[0], vals[1]); return p % q === 0 ? p / q : -1; }
  }
  return -1;
}

// All value tuples for a cage that hit its target and respect the Latin rule inside the cage.
function cageTuples(n, cage) {
  const k = cage.cells.length, out = [], vals = new Array(k);
  const sameLine = (a, b) => a % n === b % n || ((a / n) | 0) === ((b / n) | 0);
  (function rec(i) {
    if (i === k) { if (evalOp(cage.op, vals) === cage.target) out.push(...vals); return; }
    for (let v = 1; v <= n; v++) {
      let ok = true; for (let j = 0; j < i; j++) if (vals[j] === v && sameLine(cage.cells[i], cage.cells[j])) { ok = false; break; }
      if (ok) { vals[i] = v; rec(i + 1); }
    }
  })(0);
  return Int8Array.from(out);
}

// Propagator hook for S.propagate: keeps only cage tuples compatible with current candidates.
function makeCageConstraint(n, cages) {
  const tuples = cages.map((cg) => cageTuples(n, cg));
  return function extra(cand) {
    let changed = 0;
    for (let k = 0; k < cages.length; k++) {
      const cells = cages[k].cells, len = cells.length, t = tuples[k], union = new Int32Array(len);
      let any = false;
      for (let s = 0; s < t.length; s += len) {
        let ok = true;
        for (let i = 0; i < len; i++) if (!(cand[cells[i]] & (1 << (t[s + i] - 1)))) { ok = false; break; }
        if (ok) { any = true; for (let i = 0; i < len; i++) union[i] |= 1 << (t[s + i] - 1); }
      }
      if (!any) return -1;
      for (let i = 0; i < len; i++) {
        const m = cand[cells[i]] & union[i];
        if (m !== cand[cells[i]]) { if (!m) return -1; cand[cells[i]] = m; changed = 1; }
      }
    }
    return changed;
  };
}

function generateCageLatin(n, rng, { maxSize = n <= 4 ? 3 : 4, requireNoGuess = false, maxAttempts = 500 } = {}) {
  const geo = S.makeGeometry({ size: n });     // rows + columns only
  const empty = new Array(n * n).fill(0);
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    const solution = S.generateSolved(geo, rng);
    const cages = partitionCages(n, rng, { maxSize }).map((cells) => ({ cells, ...chooseOp(cells.map((c) => solution[c]), n, rng) }));
    const extra = makeCageConstraint(n, cages);
    const res = S.countSolutions(geo, empty, { limit: 2, extra, maxNodes: 20000 });
    if (res.aborted || res.count !== 1) continue;
    const noGuess = S.solvesWithoutGuessing(geo, empty, extra);
    if (requireNoGuess && !noGuess) continue;
    return { n, cages, solution, attempts: attempt, nodes: res.nodes, noGuess };
  }
  return null;
}

// Kakuro / killer helper: every digit set (bitmask over 1..maxDigit) of a given length summing to `sum`.
function sumCombos(maxDigit = 9) {
  const table = new Map();
  for (let m = 1; m < (1 << maxDigit); m++) {
    let s = 0, len = 0; for (let d = 0; d < maxDigit; d++) if (m & (1 << d)) { s += d + 1; len++; }
    const key = len + ':' + s; if (!table.has(key)) table.set(key, []); table.get(key).push(m);
  }
  return table; // e.g. table.get('2:3') -> [0b11] i.e. {1,2}
}

if (typeof module !== 'undefined') module.exports = { partitionCages, chooseOp, evalOp, cageTuples, makeCageConstraint, generateCageLatin, sumCombos };
