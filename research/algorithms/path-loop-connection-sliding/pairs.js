// pairs.js - connect-the-pairs ("join each pair of same-coloured dots with a path") puzzles.
// Exact solution counting with a frontier ("plug") dynamic programme, solution extraction,
// and a generator that only returns puzzles with exactly one solution.
// Plain ES2020, no dependencies except ./rng.js (seeded PRNG). Browser-safe.
//
// Puzzle format: { w, h, ends: Int8Array(w*h) }  ends[i] = colour 1..K at a dot cell, 0 elsewhere.
// Rules (two variants):
//   fillAll = true  : every cell must be covered by some path (the common mobile variant).
//   fillAll = false : cells may stay empty (the original newspaper variant).
// In both: paths run orthogonally through cell centres, never cross, branch, or pass through dots.
'use strict';
const { makeRng } = require('./rng.js');

// ---------------------------------------------------------------------------
// 1. Solution counter / solver: row-major frontier DP.
// State = labels on the w "down" plugs plus 1 "left" plug (array length w+1).
//   label 0          : no path crosses this edge
//   label 1..K       : the partial path crossing here already contains a dot of that colour
//   label > K        : uncoloured partial path; its two open ends carry the same label
// Labels > K are renumbered in order of appearance so equivalent states share one key.
// Counts saturate at `cap` (2 is enough for a uniqueness test).
function countSolutions(puz, opts = {}) {
  const { w, h, ends } = puz;
  const fillAll = opts.fillAll !== false;
  const cap = opts.cap || 2;
  const wantSolution = !!opts.wantSolution;
  let K = 0;
  for (let i = 0; i < ends.length; i++) if (ends[i] > K) K = ends[i];
  const W1 = w + 1;

  const normalize = (s) => {
    // renumber uncoloured labels K+1, K+2, ... by first appearance
    const map = new Map();
    let next = K + 1;
    for (let j = 0; j < W1; j++) {
      const v = s[j];
      if (v > K) {
        let m = map.get(v);
        if (m === undefined) { m = next++; map.set(v, m); }
        s[j] = m;
      }
    }
    return s.join(',');
  };
  const relabel = (s, from, to) => { for (let j = 0; j < W1; j++) if (s[j] === from) s[j] = to; };

  let layer = new Map();
  const startKey = new Array(W1).fill(0).join(',');
  layer.set(startKey, { n: 1, s: new Array(W1).fill(0), prev: null, act: 0 });
  const history = wantSolution ? [] : null;

  for (let r = 0; r < h; r++) {
    for (let c = 0; c < w; c++) {
      const idx = r * w + c;
      const dot = ends[idx];
      const canR = c < w - 1, canD = r < h - 1;
      const next = new Map();
      const add = (s, n, prevKey, act) => {
        const key = normalize(s);
        const e = next.get(key);
        if (e) { e.n = Math.min(cap, e.n + n); }
        else next.set(key, { n, s, prev: prevKey, act });
      };
      for (const [key, st] of layer) {
        const s0 = st.s, n = st.n;
        const L = s0[w], U = s0[c];
        // act bits: 1 = connects right, 2 = connects down (left/up implied by L/U)
        if (dot) {
          if (L && U) continue;                       // a dot has exactly one connection
          const X = L || U;
          if (X) {
            if (X <= K) { if (X !== dot) continue; }  // two dots of different colours joined
            const s = s0.slice();
            if (X > K) relabel(s, X, dot);            // the other end of that path now knows its colour
            s[w] = 0; s[c] = 0;
            // if X === dot the path is complete (both of its dots joined)
            add(s, n, key, 0);
          } else {
            if (canR) { const s = s0.slice(); s[w] = dot; s[c] = 0; add(s, n, key, 1); }
            if (canD) { const s = s0.slice(); s[w] = 0; s[c] = dot; add(s, n, key, 2); }
          }
          continue;
        }
        // ordinary cell
        if (L && U) {
          if (L === U) { if (L > K) continue; }       // joining both ends of one uncoloured path = loop
          else if (L <= K && U <= K) continue;        // two different colours meet
          const s = s0.slice();
          if (L !== U) {
            if (L <= K) relabel(s, U, L);
            else if (U <= K) relabel(s, L, U);
            else relabel(s, U, L);
          }
          s[w] = 0; s[c] = 0;
          add(s, n, key, 0);
        } else if (L || U) {
          const X = L || U;
          if (canR) { const s = s0.slice(); s[w] = X; s[c] = 0; add(s, n, key, 1); }
          if (canD) { const s = s0.slice(); s[w] = 0; s[c] = X; add(s, n, key, 2); }
        } else {
          if (canR && canD) { const s = s0.slice(); s[w] = 1e6; s[c] = 1e6; add(s, n, key, 3); }
          if (!fillAll) add(s0.slice(), n, key, 0);   // empty cell allowed
        }
      }
      if (history) history.push(next);
      layer = next;
      if (layer.size === 0) return wantSolution ? { count: 0, solution: null } : 0;
    }
  }
  const final = layer.get(startKey);
  const count = final ? final.n : 0;
  if (!wantSolution) return count;
  if (!count) return { count, solution: null };
  // walk predecessor pointers back to recover one solution: per-cell right/down bits
  const act = new Uint8Array(w * h);
  let key = startKey;
  for (let i = w * h - 1; i >= 0; i--) {
    const e = history[i].get(key);
    act[i] = e.act;
    key = e.prev;
  }
  return { count, solution: tracePaths(puz, act) };
}

// Convert right/down connection bits into a colour per cell (0 = empty).
function tracePaths(puz, act) {
  const { w, h, ends } = puz;
  const col = new Int8Array(w * h);
  const nb = (i) => {
    const out = [];
    const r = (i / w) | 0, c = i % w;
    if (act[i] & 1) out.push(i + 1);
    if (act[i] & 2) out.push(i + w);
    if (c > 0 && (act[i - 1] & 1)) out.push(i - 1);
    if (r > 0 && (act[i - w] & 2)) out.push(i - w);
    return out;
  };
  for (let i = 0; i < w * h; i++) {
    if (!ends[i] || col[i]) continue;
    let prev = -1, cur = i;
    while (cur !== -1) {
      col[cur] = ends[i];
      const nx = nb(cur).filter((j) => j !== prev);
      prev = cur;
      cur = nx.length ? nx[0] : -1;
      if (cur !== -1 && col[cur]) break;
    }
  }
  return col;
}

// ---------------------------------------------------------------------------
// 2. Random path cover: partition the grid into vertex-disjoint paths.
// Kruskal-like merging of path ends; smallest merged length first keeps lengths balanced.
// strict = true forbids a path touching itself (non-consecutive cells of one path adjacent),
// which removes most cheap alternative routings before the exact check runs.
function randomPathCover(w, h, rng, { strict = true, maxLen = Infinity } = {}) {
  const n = w * h;
  const parent = new Int32Array(n).map((_, i) => i);
  const members = Array.from({ length: n }, (_, i) => [i]);
  const deg = new Uint8Array(n);
  const link = Array.from({ length: n }, () => []);
  const find = (x) => { while (parent[x] !== x) x = parent[x] = parent[parent[x]]; return x; };
  const edges = [];
  for (let r = 0; r < h; r++) for (let c = 0; c < w; c++) {
    const i = r * w + c;
    if (c < w - 1) edges.push([i, i + 1]);
    if (r < h - 1) edges.push([i, i + w]);
  }
  const neighbours = (i) => {
    const r = (i / w) | 0, c = i % w, out = [];
    if (c > 0) out.push(i - 1); if (c < w - 1) out.push(i + 1);
    if (r > 0) out.push(i - w); if (r < h - 1) out.push(i + w);
    return out;
  };
  for (;;) {
    rng.shuffle(edges);
    let best = null, bestLen = Infinity;
    for (const [a, b] of edges) {
      if (deg[a] >= 2 || deg[b] >= 2) continue;
      const ra = find(a), rb = find(b);
      if (ra === rb) continue;
      const len = members[ra].length + members[rb].length;
      if (len > maxLen || len >= bestLen) continue;
      if (strict) {
        // the only adjacency between the two groups may be the edge a-b itself
        const [small, other] = members[ra].length <= members[rb].length ? [ra, rb] : [rb, ra];
        let touches = 0;
        for (const x of members[small]) for (const y of neighbours(x)) if (find(y) === other) touches++;
        if (touches !== 1) continue;
      }
      best = [a, b, ra, rb]; bestLen = len;
    }
    if (!best) break;
    const [a, b, ra, rb] = best;
    deg[a]++; deg[b]++; link[a].push(b); link[b].push(a);
    const [big, small] = members[ra].length >= members[rb].length ? [ra, rb] : [rb, ra];
    parent[small] = big;
    for (const x of members[small]) members[big].push(x);
    members[small] = null;
  }
  // collect paths as ordered cell lists
  const paths = [];
  const seen = new Uint8Array(n);
  for (let i = 0; i < n; i++) {
    if (seen[i] || deg[i] === 2) continue;
    const p = [];
    let prev = -1, cur = i;
    while (cur !== -1) {
      p.push(cur); seen[cur] = 1;
      const nx = link[cur].filter((j) => j !== prev);
      prev = cur; cur = nx.length ? nx[0] : -1;
    }
    paths.push(p);
  }
  return paths;
}

// ---------------------------------------------------------------------------
// 3. Generator: path cover -> dots at path ends -> exact count -> repair by splitting.
// Splitting a path into two (new dots on two adjacent cells) can never add solutions:
// any solution of the split puzzle re-joins into a solution of the original one.
function generate(w, h, seed, opts = {}) {
  const rng = makeRng(seed);
  const fillAll = opts.fillAll !== false;
  const minLen = opts.minLen || 3;          // shortest allowed path (in cells)
  const maxTries = opts.maxTries || 200;
  const maxLen = opts.maxLen || Infinity;
  const stats = { covers: 0, counts: 0, splits: 0 };
  for (let attempt = 0; attempt < maxTries; attempt++) {
    const paths = randomPathCover(w, h, rng, { strict: opts.strict !== false, maxLen });
    stats.covers++;
    if (paths.some((p) => p.length < minLen)) continue;
    for (let fix = 0; fix <= (opts.maxSplits ?? 3); fix++) {
      const ends = new Int8Array(w * h);
      paths.forEach((p, k) => { ends[p[0]] = k + 1; ends[p[p.length - 1]] = k + 1; });
      const puz = { w, h, ends };
      stats.counts++;
      const cnt = countSolutions(puz, { fillAll, cap: 2 });
      if (cnt === 1) {
        const solution = new Int8Array(w * h);
        paths.forEach((p, k) => p.forEach((i) => { solution[i] = k + 1; }));
        return { puzzle: puz, solution, pairs: paths.length, stats, rating: rate(puz, paths) };
      }
      // repair: split a random path that is long enough to leave two legal halves
      const longOnes = paths.map((p, k) => [p.length, k]).filter(([L]) => L >= 2 * minLen);
      if (!longOnes.length || paths.length >= 120) break;
      const [, k] = rng.pick(longOnes);
      const p = paths[k];
      const cut = minLen + rng.int(p.length - 2 * minLen + 1);
      paths.splice(k, 1, p.slice(0, cut), p.slice(cut));
      stats.splits++;
    }
  }
  return null;
}

// Cheap static difficulty signals (see the report for what they do and do not predict).
function rate(puz, paths) {
  const cells = puz.w * puz.h;
  const lens = paths.map((p) => p.length);
  let turns = 0;
  for (const p of paths) for (let i = 1; i + 1 < p.length; i++) {
    if (p[i] - p[i - 1] !== p[i + 1] - p[i]) turns++;
  }
  return {
    pairs: paths.length,
    cellsPerPair: +(cells / paths.length).toFixed(2),
    longest: Math.max(...lens),
    turnsPerCell: +(turns / cells).toFixed(3),
  };
}

// ---------------------------------------------------------------------------
// 4. Human-style grader (fill-all rule). Edge states: 0 unknown, 1 line, 2 no line.
// Tier 1 rules: cell degree (dots need 1 line, other cells 2); a line may not join two
// different colours or close a loop. Tier 2: one-edge trial ("if this edge were X, tier-1
// rules hit a contradiction, so it is not X"). Returns the tier needed and how many
// edges needed a trial - a deduction-depth difficulty signal in the spirit of Tatham's graders.
function grade(puz) {
  const { w, h, ends } = puz;
  const n = w * h;
  const E = [];                 // edges [a, b]
  const inc = Array.from({ length: n }, () => []);
  for (let r = 0; r < h; r++) for (let c = 0; c < w; c++) {
    const i = r * w + c;
    if (c < w - 1) { inc[i].push(E.length); inc[i + 1].push(E.length); E.push([i, i + 1]); }
    if (r < h - 1) { inc[i].push(E.length); inc[i + w].push(E.length); E.push([i, i + w]); }
  }
  const need = (i) => (ends[i] ? 1 : 2);
  // tier-1 propagation in place; returns false on contradiction
  const propagate = (st) => {
    for (let changed = true; changed;) {
      changed = false;
      // degree rule
      for (let i = 0; i < n; i++) {
        let on = 0, unk = 0;
        for (const e of inc[i]) { if (st[e] === 1) on++; else if (st[e] === 0) unk++; }
        if (on > need(i) || on + unk < need(i)) return false;
        if (unk && on === need(i)) { for (const e of inc[i]) if (st[e] === 0) { st[e] = 2; changed = true; } }
        else if (unk && on + unk === need(i)) { for (const e of inc[i]) if (st[e] === 0) { st[e] = 1; changed = true; } }
      }
      // components of lines: colour and loop checks
      const par = new Int32Array(n).map((_, i) => i);
      const find = (x) => { while (par[x] !== x) x = par[x] = par[par[x]]; return x; };
      for (let e = 0; e < E.length; e++) if (st[e] === 1) {
        const a = find(E[e][0]), b = find(E[e][1]);
        if (a === b) return false;                          // a loop of lines
        par[a] = b;
      }
      const col = new Int16Array(n);
      for (let i = 0; i < n; i++) if (ends[i]) {
        const r = find(i);
        if (col[r] && col[r] !== ends[i]) return false;     // two colours joined
        col[r] = ends[i];
      }
      for (let e = 0; e < E.length; e++) if (st[e] === 0) {
        const a = find(E[e][0]), b = find(E[e][1]);
        if (a === b || (col[a] && col[b] && col[a] !== col[b])) { st[e] = 2; changed = true; }
      }
    }
    return true;
  };
  const st = new Uint8Array(E.length);
  if (!propagate(st)) return { tier: -1 };
  let trials = 0;
  for (let progress = true; progress && st.includes(0);) {
    progress = false;
    for (let e = 0; e < E.length; e++) {
      if (st[e] !== 0) continue;
      for (const v of [1, 2]) {
        const t = st.slice(); t[e] = v;
        if (!propagate(t)) { st[e] = 3 - v; trials++; progress = true; if (!propagate(st)) return { tier: -1 }; break; }
      }
    }
  }
  const solved = !st.includes(0);
  return { tier: !solved ? 3 : trials ? 2 : 1, trials, undecided: st.filter((x) => x === 0).length, edges: E, state: st };
}

function toText(puz, sol) {
  const sym = '.123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz';
  const g = sol || puz.ends;
  let out = '';
  for (let r = 0; r < puz.h; r++) {
    let line = '';
    for (let c = 0; c < puz.w; c++) line += sym[g[r * puz.w + c]] || '?';
    out += line + '\n';
  }
  return out;
}
function fromText(rows) {
  const h = rows.length, w = rows[0].length;
  const sym = '.123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz';
  const ends = new Int8Array(w * h);
  rows.forEach((row, r) => [...row].forEach((ch, c) => { ends[r * w + c] = Math.max(0, sym.indexOf(ch)); }));
  return { w, h, ends };
}

if (typeof module !== 'undefined') {
  module.exports = { countSolutions, randomPathCover, generate, rate, grade, toText, fromText, tracePaths };
}
