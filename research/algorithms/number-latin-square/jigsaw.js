// jigsaw.js - random irregular regions for "jigsaw"-style sudoku (N regions of N orthogonally connected cells).
// Start from the regular boxes, then repeatedly swap two cells across a region boundary, keeping both
// regions connected. Simpler than Tatham's divvy.c (which grows simply-connected polyominoes) but the
// same contract: the caller must still check that a solution grid exists (some layouts have none).
'use strict';
function randomRegions(N, boxW, boxH, rng, swaps = 40 * N * N) {
  const C = N * N, reg = new Int16Array(C);
  for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) reg[r * N + c] = Math.floor(r / boxH) * (N / boxW) + Math.floor(c / boxW);
  const nb = (i) => { const x = i % N, y = (i / N) | 0, o = []; if (x) o.push(i - 1); if (x < N - 1) o.push(i + 1); if (y) o.push(i - N); if (y < N - 1) o.push(i + N); return o; };
  const connected = (id) => {
    let start = -1, total = 0; for (let i = 0; i < C; i++) if (reg[i] === id) { total++; if (start < 0) start = i; }
    const seen = new Uint8Array(C), st = [start]; seen[start] = 1; let n = 0;
    while (st.length) { const i = st.pop(); n++; for (const j of nb(i)) if (!seen[j] && reg[j] === id) { seen[j] = 1; st.push(j); } }
    return n === total;
  };
  for (let s = 0; s < swaps; s++) {
    const a = rng.int(C), na = nb(a).filter((j) => reg[j] !== reg[a]);
    if (!na.length) continue;
    const b = rng.pick(na), ra = reg[a], rb = reg[b];
    // pick a cell of rb adjacent to ra (other than b) to give back, so sizes stay N
    const back = []; for (let i = 0; i < C; i++) if (reg[i] === rb && i !== b && nb(i).some((j) => reg[j] === ra && j !== a)) back.push(i);
    if (!back.length) continue;
    const c = rng.pick(back);
    reg[a] = rb; reg[c] = ra;            // a joins rb, c joins ra
    if (!connected(ra) || !connected(rb)) { reg[a] = ra; reg[c] = rb; }
  }
  return Array.from(reg);
}
if (typeof module !== 'undefined') module.exports = { randomRegions };
