// dlx.js - Knuth's Algorithm X with dancing links on flat typed arrays (no objects per node).
// Generic exact cover: columns 0..nCols-1 (all primary), rows = arrays of column indices.
'use strict';
function createDLX(nCols, rows) {
  const nNodes = 1 + nCols + rows.reduce((s, r) => s + r.length, 0);
  const L = new Int32Array(nNodes), R = new Int32Array(nNodes), U = new Int32Array(nNodes), D = new Int32Array(nNodes);
  const COL = new Int32Array(nNodes), ROW = new Int32Array(nNodes), S = new Int32Array(nCols + 1);
  for (let i = 0; i <= nCols; i++) { L[i] = i - 1; R[i] = i + 1; U[i] = D[i] = i; COL[i] = i; }
  L[0] = nCols; R[nCols] = 0;                      // node 0 = root, columns are nodes 1..nCols
  let n = nCols + 1;
  rows.forEach((cols, r) => {
    let first = -1;
    for (const c0 of cols) {
      const c = c0 + 1;
      COL[n] = c; ROW[n] = r; S[c]++;
      U[n] = U[c]; D[n] = c; D[U[c]] = n; U[c] = n;
      if (first < 0) { first = n; L[n] = R[n] = n; } else { L[n] = L[first]; R[n] = first; R[L[first]] = n; L[first] = n; }
      n++;
    }
  });
  const cover = (c) => { R[L[c]] = R[c]; L[R[c]] = L[c]; for (let i = D[c]; i !== c; i = D[i]) for (let j = R[i]; j !== i; j = R[j]) { D[U[j]] = D[j]; U[D[j]] = U[j]; S[COL[j]]--; } };
  const uncover = (c) => { for (let i = U[c]; i !== c; i = U[i]) for (let j = L[i]; j !== i; j = L[j]) { S[COL[j]]++; D[U[j]] = j; U[D[j]] = j; } R[L[c]] = c; L[R[c]] = c; };
  // Pre-select rows (givens). Returns false if they conflict.
  function select(rowIds) {
    const firstNode = new Map(); for (let i = nCols + 1; i < n; i++) if (!firstNode.has(ROW[i])) firstNode.set(ROW[i], i);
    for (const r of rowIds) {
      const f = firstNode.get(r); let j = f;
      do { if (R[L[COL[j]]] !== COL[j]) return false; cover(COL[j]); j = R[j]; } while (j !== f);
    }
    return true;
  }
  function solve(limit = 2) {
    const sol = [], found = []; let count = 0;
    (function search() {
      if (R[0] === 0) { if (count++ === 0) found.push(sol.slice()); return; }
      let c = R[0]; for (let j = R[c]; j !== 0; j = R[j]) if (S[j] < S[c]) c = j;   // Knuth's S heuristic
      if (S[c] === 0) return;
      cover(c);
      for (let r = D[c]; r !== c && count < limit; r = D[r]) {
        sol.push(ROW[r]);
        for (let j = R[r]; j !== r; j = R[j]) cover(COL[j]);
        search();
        for (let j = L[r]; j !== r; j = L[j]) uncover(COL[j]);
        sol.pop();
      }
      uncover(c);
    })();
    return { count, rows: found[0] || null };
  }
  return { select, solve };
}

// Sudoku (N = bw*bh) as exact cover: 4*N*N columns (cell, row-digit, col-digit, box-digit), N^3 rows.
function sudokuExactCover(givens, N = 9, bw = 3, bh = 3) {
  const rows = [], meta = [];
  for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) for (let d = 0; d < N; d++) {
    const b = Math.floor(r / bh) * (N / bw) + Math.floor(c / bw);
    rows.push([r * N + c, N * N + r * N + d, 2 * N * N + c * N + d, 3 * N * N + b * N + d]);
    meta.push([r * N + c, d + 1]);
  }
  const dlx = createDLX(4 * N * N, rows);
  const pre = []; givens.forEach((v, cell) => { if (v) pre.push(cell * N + (v - 1)); });
  if (!dlx.select(pre)) return { count: 0, solution: null };
  const res = dlx.solve(2);
  if (!res.rows) return { count: 0, solution: null };
  const grid = givens.slice(); for (const r of res.rows) { const [cell, d] = meta[r]; grid[cell] = d; }
  return { count: res.count, solution: grid };
}
if (typeof module !== 'undefined') module.exports = { createDLX, sudokuExactCover };
