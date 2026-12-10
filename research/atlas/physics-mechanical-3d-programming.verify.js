// Verification scripts for research/atlas/physics-mechanical-3d-programming.md (written 2026-12-10 during fact-check).
// Durable copy of the [S19] physics experiment (the originals lived in a session scratchpad) plus independent checks.
// Usage: node physics-mechanical-3d-programming.verify.js <mode> [matter.js path]
//   physics <matter.js> : [S19] sensitivity sweep (peg board, naive cup, 14 dominoes) and the redesigned hopper.
//                         Needs matter-js 0.20.0 build/matter.js from jsDelivr (sha256 016f1080...416ce). About 25 s.
//   cupfail <matter.js> : where the naive-cup ball ends in the failing runs at +-1e-12 px (rim vs floor).
//   twisty              : BFS of the 2x2x2 (half-turn and quarter-turn metrics) and the tetrahedral twisty without tips.
//                         About 40 s and about 1 GB of memory (use --max-old-space-size=4096).
//   soma                : exhaustive count of seven-piece-cube (Soma-style) solutions.
//   rings               : Chinese-rings BFS against the closed-form minimum.
//   ca                  : elementary-CA equivalence classes and Langton's ant highway onset.
//   bb5                 : simulate the 5-state busy-beaver champion until it halts.
//   cubejs <dir>        : time Cube.initSolver() and 30 random solves; <dir> holds cubejs@1.3.2 lib/cube.js and lib/solve.js.
const mode = process.argv[2] || 'soma';

if (mode === 'cubejs') {
  const dir = require('path').resolve(process.argv[3] || '.');
  const Cube = require(dir + '/cube.js'); require(dir + '/solve.js');
  let t = Date.now(); Cube.initSolver(); const initMs = Date.now() - t;
  const ms = [], lens = []; let solved = 0;
  for (let i = 0; i < 30; i++) { const c = Cube.random(); t = Date.now(); const sol = c.solve(); ms.push(Date.now() - t);
    lens.push(sol.trim() ? sol.trim().split(/\s+/).length : 0); const d = c.clone(); d.move(sol); if (d.isSolved()) solved++; }
  ms.sort((a, b) => a - b);
  console.log({ initMs, solved, maxMoves: Math.max(...lens), medianMs: ms[15], maxMs: ms[29] });
}

function loadMatter() {
  const p = process.argv[3];
  if (!p) throw new Error('pass the path of matter-js 0.20.0 build/matter.js');
  return require(require('path').resolve(p));
}

// ---------- [S19] physics scenes (identical to the original scripts) ----------
function scenes(Matter) {
  const { Engine, Bodies, Composite, Body } = Matter;
  const st = { isStatic: true };
  function pegBoard(x0) {
    const engine = Engine.create(), w = engine.world;
    const parts = [Bodies.rectangle(200, 610, 420, 20, st), Bodies.rectangle(-5, 300, 10, 640, st), Bodies.rectangle(405, 300, 10, 640, st)];
    for (let r = 0; r < 9; r++) { const n = r + 3; for (let i = 0; i < n; i++) parts.push(Bodies.circle(200 + (i - (n - 1) / 2) * 36, 90 + r * 36, 4, st)); }
    for (let k = 0; k <= 10; k++) parts.push(Bodies.rectangle(20 + k * 36, 560, 4, 80, st));
    const ball = Bodies.circle(x0, 30, 9, { restitution: 0.4, friction: 0.01 });
    Composite.add(w, [...parts, ball]);
    return { engine, ball, outcome: () => Math.floor((ball.position.x - 20) / 36) };
  }
  function cup(x0) { // the "naive cup" (called funnel in the original script)
    const engine = Engine.create(), w = engine.world;
    const parts = [Bodies.rectangle(200, 610, 420, 20, st), Bodies.rectangle(150, 200, 300, 12, { isStatic: true, angle: 0.35 }),
      Bodies.rectangle(330, 520, 10, 160, st), Bodies.rectangle(390, 520, 10, 160, st), Bodies.rectangle(360, 600, 70, 10, st)];
    const ball = Bodies.circle(x0, 40, 10, { restitution: 0.2, friction: 0.05 });
    Composite.add(w, [...parts, ball]);
    return { engine, ball, outcome: () => (ball.position.x > 335 && ball.position.x < 385 && ball.position.y > 440 ? 1 : 0) };
  }
  function dominoes(x0) {
    const engine = Engine.create(), w = engine.world;
    const parts = [Bodies.rectangle(300, 610, 640, 20, st)], ds = [];
    for (let i = 0; i < 14; i++) { const d = Bodies.rectangle(60 + i * 34, 560, 8, 80, { friction: 0.4 }); ds.push(d); parts.push(d); }
    const ball = Bodies.circle(x0, 520, 10, { friction: 0.01 }); Body.setVelocity(ball, { x: 4, y: 0 });
    Composite.add(w, [...parts, ball]);
    return { engine, ball, outcome: () => (Math.abs(ds[ds.length - 1].angle) > 0.6 ? 1 : 0) };
  }
  function hopper(x0) {
    const engine = Engine.create(), w = engine.world;
    const parts = [Bodies.rectangle(250, 610, 520, 20, st), Bodies.rectangle(150, 200, 300, 12, { isStatic: true, angle: 0.35 }),
      Bodies.rectangle(285, 380, 150, 10, { isStatic: true, angle: 1.0 }), Bodies.rectangle(455, 380, 150, 10, { isStatic: true, angle: -1.0 }),
      Bodies.rectangle(330, 540, 10, 120, st), Bodies.rectangle(410, 540, 10, 120, st)];
    const ball = Bodies.circle(x0, 40, 10, { restitution: 0.2, friction: 0.05 });
    Composite.add(w, [...parts, ball]);
    return { engine, ball, outcome: () => (ball.position.x > 335 && ball.position.x < 405 && ball.position.y > 480 ? 1 : 0) };
  }
  return { pegBoard, cup, dominoes, hopper };
}
function fnv(vals) { let h = 2166136261 >>> 0; for (const v of vals) { const s = String(v); for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; } } return h.toString(16).padStart(8, '0'); }

if (mode === 'physics' || mode === 'cupfail') {
  const Matter = loadMatter();
  const { Engine, Composite } = Matter;
  const S = scenes(Matter);
  const realSin = Math.sin, realCos = Math.cos;
  const hashWorld = e => { const v = []; for (const b of Composite.allBodies(e.world)) if (!b.isStatic) v.push(b.position.x, b.position.y, b.angle, b.velocity.x, b.velocity.y); return fnv(v); };
  function run(builder, x0, { delta = 1000 / 60, steps = 900, trig = null } = {}) {
    Matter.Common._seed = 0;
    if (trig) { Math.sin = a => realSin(a) * (1 + trig); Math.cos = a => realCos(a) * (1 + trig); }
    try { const s = builder(x0); const n = Math.round(steps * (1000 / 60) / delta); for (let i = 0; i < n; i++) Engine.update(s.engine, delta); return { o: s.outcome(), h: hashWorld(s.engine), p: s.ball.position }; }
    finally { Math.sin = realSin; Math.cos = realCos; }
  }
  const jitter = (x0, eps, k, N) => x0 + eps * ((k % 2 ? 1 : -1) * k / N);
  if (mode === 'cupfail') {
    let rim = 0, floor = 0, ok = 0;
    for (let k = 1; k <= 200; k++) { const r = run(S.cup, jitter(40, 1e-12, k, 200)); if (r.o) ok++; else if (r.p.y < 450) rim++; else floor++; }
    console.log({ success: ok, failRestingOnRim: rim, failBouncedOutToFloor: floor });
  } else {
    const out = {};
    for (const [name, b, x0] of [['pegBoard', S.pegBoard, 200.3], ['naiveCup', S.cup, 40], ['dominoes', S.dominoes, 20]]) {
      const base = run(b, x0), again = run(b, x0), ulp = run(b, x0, { trig: 2 ** -52 }), half = run(b, x0, { delta: 1000 / 120 });
      const r = { repeatIdentical: base.h === again.h, trigUlp: { outcomeSame: ulp.o === base.o, hashSame: ulp.h === base.h }, halfStepOutcomeSame: half.o === base.o, flipRate: {}, hashDiffRate: {} };
      for (const eps of [1e-12, 1e-9, 1e-6, 1e-3, 1e-1, 1]) {
        let flips = 0, diff = 0; const N = 200;
        for (let k = 1; k <= N; k++) { const q = run(b, jitter(x0, eps, k, N)); if (q.o !== base.o) flips++; if (q.h !== base.h) diff++; }
        r.flipRate[eps] = flips / N; r.hashDiffRate[eps] = diff / N;
      }
      out[name] = r;
    }
    const hop = {};
    for (const eps of [1e-12, 1e-6, 1e-3, 1, 10, 30]) { let ok = 0; for (let k = 1; k <= 200; k++) ok += run(S.hopper, jitter(40, eps, k, 200)).o; hop[eps] = ok / 200; }
    out.hopper = { successRate: hop, trigUlp: run(S.hopper, 40, { trig: 2 ** -52 }).o, halfStep: run(S.hopper, 40, { delta: 1000 / 120 }).o };
    console.log(JSON.stringify(out, null, 1));
  }
}

// ---------- twisty BFS ----------
if (mode === 'twisty') {
  const MV = { U: { cp: [3,0,1,2,4,5,6,7], co: [0,0,0,0,0,0,0,0] }, R: { cp: [4,1,2,0,7,5,6,3], co: [2,0,0,1,1,0,0,2] }, F: { cp: [1,5,2,3,0,4,6,7], co: [1,2,0,0,2,1,0,0] } };
  const mul = (a, b) => { const cp = [], co = []; for (let i = 0; i < 8; i++) { cp[i] = a.cp[b.cp[i]]; co[i] = (a.co[b.cp[i]] + b.co[i]) % 3; } return { cp, co }; };
  const fact = [1,1,2,6,24,120,720,5040];
  const rank = s => { const idx = [0,1,2,3,4,5,7]; const p = idx.map(i => s.cp[i]).map(v => (v === 7 ? 6 : v)); let r = 0;
    for (let i = 0; i < 7; i++) { let c = 0; for (let j = i + 1; j < 7; j++) if (p[j] < p[i]) c++; r += c * fact[6 - i]; }
    let o = 0; for (let k = 0; k < 6; k++) o = o * 3 + s.co[idx[k]]; return r * 729 + o; };
  const bfs2 = powers => { const gens = []; for (const m of Object.values(MV)) { const pw = [m, mul(m, m), mul(mul(m, m), m)]; for (const p of powers) gens.push(pw[p - 1]); }
    const dist = new Int8Array(5040 * 729).fill(-1); let fr = [{ cp: [0,1,2,3,4,5,6,7], co: [0,0,0,0,0,0,0,0] }]; dist[rank(fr[0])] = 0; let count = 1; const hist = [1];
    while (fr.length) { const nx = []; for (const s of fr) for (const g of gens) { const t = mul(s, g), r = rank(t); if (dist[r] < 0) { dist[r] = hist.length; nx.push(t); count++; } } if (nx.length) hist.push(nx.length); fr = nx; }
    return { states: count, godsNumber: hist.length - 1, hist }; };
  console.log('2x2 half-turn', JSON.stringify(bfs2([1,2,3])));
  console.log('2x2 quarter-turn', JSON.stringify(bfs2([1,3])));
  // Tetrahedral twisty: sticker centroids from geometry; a vertex turn moves rows 1-2 of the three faces at that vertex.
  const V = [[1,1,1],[1,-1,-1],[-1,1,-1],[-1,-1,1]], faces = [[0,1,2],[0,1,3],[0,2,3],[1,2,3]], st = [];
  for (const f of faces) { const tri = [];
    for (let i = 0; i <= 2; i++) for (let j = 0; j <= 2 - i; j++) { const k = 2 - i - j; tri.push([[i+1,j,k],[i,j+1,k],[i,j,k+1]]); }
    for (let i = 0; i <= 1; i++) for (let j = 0; j <= 1 - i; j++) { const k = 1 - i - j; tri.push([[i,j+1,k+1],[i+1,j,k+1],[i+1,j+1,k]]); }
    for (const t of tri) { const b = [0,1,2].map(a => (t[0][a] + t[1][a] + t[2][a]) / 9); const w = [0,0,0,0]; f.forEach((vi, a) => (w[vi] = b[a]));
      st.push({ pos: [0,1,2].map(c => b[0]*V[f[0]][c] + b[1]*V[f[1]][c] + b[2]*V[f[2]][c]), w }); } }
  const rot = (p, ax, ang) => { const n = Math.hypot(...ax), u = ax.map(x => x / n), c = Math.cos(ang), s = Math.sin(ang), d = u[0]*p[0] + u[1]*p[1] + u[2]*p[2];
    const cr = [u[1]*p[2]-u[2]*p[1], u[2]*p[0]-u[0]*p[2], u[0]*p[1]-u[1]*p[0]]; return [0,1,2].map(i => p[i]*c + cr[i]*s + u[i]*d*(1 - c)); };
  const find = p => { for (let i = 0; i < st.length; i++) if (Math.hypot(...[0,1,2].map(c => st[i].pos[c] - p[c])) < 1e-6) return i; throw new Error('no sticker'); };
  const moves = []; for (let v = 0; v < 4; v++) for (const ang of [2*Math.PI/3, 4*Math.PI/3]) moves.push(st.map((s, i) => (s.w[v] > 1/3 + 1e-9 ? find(rot(s.pos, V[v], ang)) : i)));
  const keep = st.map((s, i) => (s.w.some(x => Math.abs(x - 7/9) < 1e-9) ? -1 : i)).filter(i => i >= 0);
  const key = a => keep.map(i => String.fromCharCode(65 + a[i])).join('');
  const apply = (a, p) => { const o = a.slice(); for (let i = 0; i < a.length; i++) o[p[i]] = a[i]; return o; };
  const start = st.map((_, i) => i), seen = new Set([key(start)]); let fr = [start]; const hist = [1];
  while (fr.length) { const nx = []; for (const a of fr) for (const m of moves) { const t = apply(a, m), k = key(t); if (!seen.has(k)) { seen.add(k); nx.push(t); } } if (nx.length) hist.push(nx.length); fr = nx; }
  console.log('tetrahedral, tips ignored', JSON.stringify({ states: seen.size, godsNumber: hist.length - 1, hist }));
}

// ---------- seven-piece cube ----------
if (mode === 'soma') {
  const pieces = { V: [[0,0,0],[1,0,0],[0,1,0]], L: [[0,0,0],[1,0,0],[2,0,0],[0,1,0]], T: [[0,0,0],[1,0,0],[2,0,0],[1,1,0]], Z: [[0,0,0],[1,0,0],[1,1,0],[2,1,0]],
    A: [[0,0,0],[1,0,0],[0,1,0],[0,1,1]], B: [[0,0,0],[1,0,0],[0,1,0],[1,0,1]], P: [[0,0,0],[1,0,0],[0,1,0],[0,0,1]] };
  const rots = [];
  for (const p of [[0,1,2],[0,2,1],[1,0,2],[1,2,0],[2,0,1],[2,1,0]]) for (let s = 0; s < 8; s++) {
    const sg = [s & 1 ? -1 : 1, s & 2 ? -1 : 1, s & 4 ? -1 : 1], M = [0,1,2].map(r => [0,1,2].map(c => (p[r] === c ? sg[r] : 0)));
    const det = M[0][0]*(M[1][1]*M[2][2]-M[1][2]*M[2][1]) - M[0][1]*(M[1][0]*M[2][2]-M[1][2]*M[2][0]) + M[0][2]*(M[1][0]*M[2][1]-M[1][1]*M[2][0]);
    if (det === 1) rots.push(M); }
  const names = Object.keys(pieces), byCell = {};
  for (const nm of names) { const set = new Set();
    for (const M of rots) { const r = pieces[nm].map(v => [0,1,2].map(i => M[i][0]*v[0] + M[i][1]*v[1] + M[i][2]*v[2])); const mn = [0,1,2].map(i => Math.min(...r.map(v => v[i])));
      for (let dx = 0; dx < 3; dx++) for (let dy = 0; dy < 3; dy++) for (let dz = 0; dz < 3; dz++) { const t = r.map(v => [v[0]-mn[0]+dx, v[1]-mn[1]+dy, v[2]-mn[2]+dz]);
        if (t.every(v => v.every(x => x < 3))) { let m = 0; for (const v of t) m |= 1 << (v[0]*9 + v[1]*3 + v[2]); set.add(m); } } }
    byCell[nm] = Array.from({ length: 27 }, () => []); for (const m of set) byCell[nm][31 - Math.clz32(m & -m)].push(m); }
  let count = 0;
  const solve = (filled, used) => { if (filled === (1 << 27) - 1) { count++; return; } let c = 0; while (filled & (1 << c)) c++;
    for (let i = 0; i < names.length; i++) if (!(used & (1 << i))) for (const m of byCell[names[i]][c]) if (!(m & filled)) solve(filled | m, used | (1 << i)); };
  solve(0, 0);
  console.log({ totalSolutions: count, upToRotation: count / 24, upToRotationAndReflection: count / 48 });
}

// ---------- Chinese rings ----------
if (mode === 'rings') {
  const rows = [];
  for (let n = 1; n <= 12; n++) {
    const dist = new Int32Array(1 << n).fill(-1); dist[(1 << n) - 1] = 0; let q = [(1 << n) - 1];
    while (q.length) { const nq = []; for (const s of q) { const nb = [s ^ 1]; for (let k = 2; k <= n; k++) if ((s & ((1 << (k - 1)) - 1)) === 1 << (k - 2)) nb.push(s ^ (1 << (k - 1)));
      for (const t of nb) if (dist[t] < 0) { dist[t] = dist[s] + 1; nq.push(t); } } q = nq; }
    const f = n % 2 === 0 ? (2 ** (n + 1) - 2) / 3 : (2 ** (n + 1) - 1) / 3; rows.push(`${n}:${dist[0]}${dist[0] === f ? '' : '!=' + f}`); }
  console.log('n:bfsMinimum (all equal the closed form unless marked) ' + rows.join(' '));
}

// ---------- cellular automata ----------
if (mode === 'ca') {
  const bit = (r, n) => (r >> n) & 1;
  const mirror = r => { let m = 0; for (let n = 0; n < 8; n++) if (bit(r, n)) m |= 1 << (((n & 1) << 2) | (n & 2) | ((n >> 2) & 1)); return m; };
  const compl = r => { let m = 0; for (let n = 0; n < 8; n++) if (!bit(r, n)) m |= 1 << (7 - n); return m; };
  const seen = new Set(); let classes = 0, amph = 0;
  for (let r = 0; r < 256; r++) { if (mirror(r) === r) amph++; if (seen.has(r)) continue; classes++; for (const x of [r, mirror(r), compl(r), mirror(compl(r))]) seen.add(x); }
  const W = 4001, g = new Uint8Array(W * W), T = 20000, xs = new Int32Array(T + 1), ys = new Int32Array(T + 1); let x = 2000, y = 2000, d = 0;
  const DX = [0, 1, 0, -1], DY = [-1, 0, 1, 0]; xs[0] = x; ys[0] = y;
  for (let t = 1; t <= T; t++) { const i = y * W + x; d = g[i] ? (d + 3) & 3 : (d + 1) & 3; g[i] ^= 1; x += DX[d]; y += DY[d]; xs[t] = x; ys[t] = y; }
  const step = t => (xs[t + 1] - xs[t]) * 3 + (ys[t + 1] - ys[t]);
  let t0 = T - 105; while (t0 > 0 && step(t0 - 1) === step(t0 - 1 + 104)) t0--;
  console.log({ ecaClasses: classes, amphichiral: amph, antMovesPeriodic104FromMoveNumber: t0 + 1 });
}

// ---------- busy beaver ----------
if (mode === 'bb5') {
  const spec = '1RB1LC_1RC1RB_1RD0LE_1LA1LD_1RZ0LA'.split('_'), S = 'ABCDE';
  const tr = spec.map(s => [0, 1].map(r => { const t = s.slice(r * 3, r * 3 + 3); return { w: +t[0], m: t[1] === 'R' ? 1 : -1, n: t[2] === 'Z' ? -1 : S.indexOf(t[2]) }; }));
  const tape = new Uint8Array(1 << 16); let pos = 1 << 15, q = 0, steps = 0;
  while (q >= 0) { const t = tr[q][tape[pos]]; tape[pos] = t.w; pos += t.m; q = t.n; steps++; }
  let ones = 0; for (const v of tape) ones += v;
  console.log({ steps, ones });
}
