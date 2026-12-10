// Verification scripts for research/atlas/spatial-visual-memory.md (written 2026-12-10 during fact-check).
// Independent re-implementations of the [S70] measurements plus two extra checks.
// Usage: node spatial-visual-memory.verify.js iso 3 3 | mrot | memory | pento
// iso N H : enumerate all N x N heightmaps (0..H); for each, compute the isometric view (viewer at +x+y+z) by a
//           frontmost-face z-buffer at every triangle centroid of the projected triangular grid (not ray marching),
//           then report the share of heightmaps whose cube count is fixed by the view.
// mrot    : exhaustive (not sampled) enumeration of Shepard-Metzler-style arm chains; distinct shapes up to
//           rotation+mirror and how many are achiral.
// memory  : exact expected moves for solitaire Concentration with perfect memory and optimal play (DP),
//           compared with the Velleman-Warrington asymptotic formula.
// pento   : pentomino tiling counts by exact cover (slow: about 80 s).
const mode = process.argv[2] || 'iso';

if (mode === 'iso') {
  const n = +process.argv[3] || 3, H = +process.argv[4] || 2;
  const pts = [];
  for (let p = -H - 2; p < n + 2; p++) for (let q = -H - 2; q < n + 2; q++) { pts.push([p + 2 / 3, q + 1 / 3]); pts.push([p + 1 / 3, q + 2 / 3]); }
  const sig = h => {
    let s = '';
    for (const [a, b] of pts) {
      let best = -1e9, lab = '.';
      for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) for (let k = 0; k < h[i * n + j]; k++) {
        { const z = k + 1, x = a + z, y = b + z; if (x > i && x < i + 1 && y > j && y < j + 1 && x + y + z > best) { best = x + y + z; lab = 'z'; } }
        { const x = i + 1, z = x - a, y = b + z; if (z > k && z < k + 1 && y > j && y < j + 1 && x + y + z > best) { best = x + y + z; lab = 'x'; } }
        { const y = j + 1, z = y - b, x = a + z; if (z > k && z < k + 1 && x > i && x < i + 1 && x + y + z > best) { best = x + y + z; lab = 'y'; } }
      }
      s += lab;
    }
    return s;
  };
  const groups = new Map(), total = (H + 1) ** (n * n), h = new Array(n * n).fill(0);
  for (let idx = 0; idx < total; idx++) {
    let x = idx; for (let c = 0; c < n * n; c++) { h[c] = x % (H + 1); x = Math.floor(x / (H + 1)); }
    const s = sig(h), cnt = h.reduce((u, v) => u + v, 0);
    let g = groups.get(s); if (!g) { g = { min: cnt, max: cnt, size: 0 }; groups.set(s, g); }
    g.size++; g.min = Math.min(g.min, cnt); g.max = Math.max(g.max, cnt);
  }
  let u = 0; for (const g of groups.values()) if (g.min === g.max) u += g.size;
  console.log(JSON.stringify({ n, H, heightmaps: total, distinctViews: groups.size, countDeterminedPct: (100 * u / total).toFixed(2) }));
}

if (mode === 'mrot') {
  const DIRS = [[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]];
  const ROT = [];
  for (const p of [[0,1,2],[0,2,1],[1,0,2],[1,2,0],[2,0,1],[2,1,0]]) for (let s = 0; s < 8; s++) {
    const M = [[0,0,0],[0,0,0],[0,0,0]]; for (let i = 0; i < 3; i++) M[i][p[i]] = (s >> i) & 1 ? -1 : 1;
    const det = M[0][0]*(M[1][1]*M[2][2]-M[1][2]*M[2][1]) - M[0][1]*(M[1][0]*M[2][2]-M[1][2]*M[2][0]) + M[0][2]*(M[1][0]*M[2][1]-M[1][1]*M[2][0]);
    if (det === 1) ROT.push(M);
  }
  const ap = (M, v) => [0,1,2].map(i => M[i][0]*v[0] + M[i][1]*v[1] + M[i][2]*v[2]);
  const canon = c => { const m = [0,1,2].map(a => Math.min(...c.map(v => v[a]))); return c.map(v => [v[0]-m[0], v[1]-m[1], v[2]-m[2]].join(',')).sort().join(';'); };
  const canonRot = c => { let b = null; for (const M of ROT) { const k = canon(c.map(v => ap(M, v))); if (b === null || k < b) b = k; } return b; };
  const comps = (total, parts, min) => { const out = []; (function rec(pre, rem, k) { if (k === parts - 1) { if (rem >= min) out.push([...pre, rem]); return; } for (let l = min; l <= rem - min * (parts - k - 1); l++) rec([...pre, l], rem - l, k + 1); })([], total, 0); return out; };
  for (const [arms, total, minLen] of [[4,10,2],[4,10,1],[5,10,1]]) {
    const shapes = new Map();
    for (const lens of comps(total - 1, arms, minLen)) (function rec(ai, pos, cells, seen, prev, axes) {
      if (ai === arms) { if (axes.size < 3) return; const a = canonRot(cells), b = canonRot(cells.map(c => [-c[0], c[1], c[2]])); shapes.set(a < b ? a : b, a === b); return; }
      for (const d of DIRS) {
        if (prev && d[0]*prev[0] + d[1]*prev[1] + d[2]*prev[2] !== 0) continue;
        let p = pos, ok = true; const nc = cells.slice(), ns = new Set(seen);
        for (let k = 0; k < lens[ai]; k++) { p = [p[0]+d[0], p[1]+d[1], p[2]+d[2]]; const key = p.join(','); if (ns.has(key)) { ok = false; break; } ns.add(key); nc.push(p); }
        if (ok) rec(ai + 1, p, nc, ns, d, new Set([...axes, d.findIndex(x => x !== 0)]));
      }
    })(0, [0,0,0], [[0,0,0]], new Set(['0,0,0']), null, new Set());
    const ach = [...shapes.values()].filter(Boolean).length;
    console.log(`arms=${arms} cubes=${total} minArm=${minLen}: distinct=${shapes.size} achiral=${ach}`);
  }
}

if (mode === 'memory') {
  const memo = new Map();
  const E = (n, k) => { // n pairs left, k of them with one card already seen
    if (n === 0) return 0; if (k === n) return n;
    const key = n + ',' + k; if (memo.has(key)) return memo.get(key);
    const u = 2 * n - k; let a = 0;
    if (k > 0) a += (k / u) * (1 + E(n - 1, k - 1));
    const r = u - 1, rest = r - 1 - k;
    let a1 = (1 / r) * (1 + E(n - 1, k)) + (k > 0 ? (k / r) * (2 + E(n - 1, k)) : 0) + (rest > 0 ? (rest / r) * (1 + E(n, k + 2)) : 0);
    if (k > 0) a1 = Math.min(a1, 1 + E(n, k + 1));
    a += ((u - k) / u) * a1;
    let best = a;
    if (k > 0) best = Math.min(best, (1 / u) * (1 + E(n - 1, k - 1)) + (k > 1 ? ((k - 1) / u) * (2 + E(n - 1, k - 1)) : 0) + ((u - k) / u) * (1 + E(n, k + 1)));
    memo.set(key, best); return best;
  };
  for (const pairs of [6, 8, 10, 12, 15, 18, 26, 32]) {
    const asym = (3 - 2 * Math.log(2)) * pairs + 7 / 8 - 2 * Math.log(2);
    console.log(`cards=${2 * pairs}: exact=${E(pairs, 0).toFixed(2)} formula=${asym.toFixed(2)} 0.8*cards=${(1.6 * pairs).toFixed(1)}`);
  }
}

if (mode === 'pento') {
  const P = {F:["011","110","010"],I:["11111"],L:["1000","1111"],N:["1100","0111"],P:["11","11","10"],T:["111","010","010"],U:["101","111"],V:["100","100","111"],W:["100","110","011"],X:["010","111","010"],Y:["0100","1111"],Z:["110","010","011"]};
  const cells = rows => { const c = []; rows.forEach((r, y) => [...r].forEach((ch, x) => { if (ch === '1') c.push([x, y]); })); return c; };
  const norm = c => { const mx = Math.min(...c.map(p => p[0])), my = Math.min(...c.map(p => p[1])); return c.map(p => [p[0]-mx, p[1]-my]).sort((a, b) => a[1]-b[1] || a[0]-b[0]); };
  const orients = c => { const out = new Map(); let cur = c; for (let f = 0; f < 2; f++) { for (let r = 0; r < 4; r++) { cur = cur.map(([x, y]) => [y, -x]); const nn = norm(cur); out.set(JSON.stringify(nn), nn); } cur = cur.map(([x, y]) => [-x, y]); } return [...out.values()]; };
  const count = (W, Hh, holes) => {
    const idx = new Map(); let n = 0; for (let y = 0; y < Hh; y++) for (let x = 0; x < W; x++) if (!holes.has(x + ',' + y)) idx.set(x + ',' + y, 12 + n++);
    const rows = []; Object.keys(P).forEach((k, pi) => { for (const o of orients(cells(P[k]))) for (let y = 0; y < Hh; y++) for (let x = 0; x < W; x++) { const cols = [pi]; let ok = true; for (const [dx, dy] of o) { const id = idx.get((x+dx) + ',' + (y+dy)); if (id === undefined) { ok = false; break; } cols.push(id); } if (ok) rows.push(cols); } });
    const ncol = 12 + n, colRows = Array.from({ length: ncol }, () => []); rows.forEach((r, i) => r.forEach(c => colRows[c].push(i)));
    const covered = new Uint8Array(ncol), dead = new Int32Array(rows.length); let sol = 0;
    (function rec() {
      let best = -1, bc = 1e9;
      for (let c = 0; c < ncol; c++) { if (covered[c]) continue; let cnt = 0; for (const r of colRows[c]) if (!dead[r]) cnt++; if (cnt < bc) { bc = cnt; best = c; if (!cnt) break; } }
      if (best === -1) { sol++; return; } if (!bc) return;
      for (const r of colRows[best]) { if (dead[r]) continue; for (const c of rows[r]) { covered[c] = 1; for (const r2 of colRows[c]) dead[r2]++; } rec(); for (const c of rows[r]) { covered[c] = 0; for (const r2 of colRows[c]) dead[r2]--; } }
    })();
    return sol;
  };
  console.log('fixed pentominoes:', Object.values(P).reduce((s, r) => s + orients(cells(r)).length, 0));
  for (const [w, h] of [[20,3],[15,4],[12,5],[10,6]]) console.log(`${h}x${w}: ${count(w, h, new Set()) / 4} solutions`);
  console.log('8x8 with central 2x2 hole:', count(8, 8, new Set(['3,3','4,3','3,4','4,4'])) / 8, 'solutions');
}
