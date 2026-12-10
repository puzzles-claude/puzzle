// dlx.js - Knuth's Algorithm X with dancing links ("DLX"), on flat typed arrays.
// Supports primary columns (must be covered exactly once) and secondary columns
// (covered at most once), as in Knuth, "Dancing Links" (2000), section on polysticks.
// Counts Knuth-style "updates" (list removals) so difficulty/perf can be measured
// independently of the machine. Plain ES2020, no dependencies, browser- and Worker-safe.
'use strict';

/**
 * @param {number} nPrimary   number of primary columns (ids 0..nPrimary-1)
 * @param {number} nSecondary number of secondary columns (ids nPrimary..nPrimary+nSecondary-1)
 * @param {number[][]} rows   each row = list of column ids (no duplicates inside a row)
 */
function createDLX(nPrimary, nSecondary, rows) {
  const nCols = nPrimary + nSecondary;
  let nNodes = 1 + nCols;
  for (const r of rows) nNodes += r.length;
  const L = new Int32Array(nNodes), R = new Int32Array(nNodes);
  const U = new Int32Array(nNodes), D = new Int32Array(nNodes);
  const C = new Int32Array(nNodes), ROW = new Int32Array(nNodes).fill(-1);
  const S = new Int32Array(nCols + 1);
  // node 0 = root h; column headers are nodes 1..nCols
  for (let c = 0; c <= nCols; c++) { U[c] = D[c] = c; C[c] = c; }
  // primary headers in the circular header list; secondary headers point to themselves
  L[0] = nPrimary; R[0] = nPrimary > 0 ? 1 : 0;
  for (let c = 1; c <= nPrimary; c++) { L[c] = c - 1; R[c] = c === nPrimary ? 0 : c + 1; }
  for (let c = nPrimary + 1; c <= nCols; c++) { L[c] = R[c] = c; }
  const rowFirst = new Int32Array(rows.length);
  let n = nCols + 1;
  for (let r = 0; r < rows.length; r++) {
    let first = -1;
    for (const c0 of rows[r]) {
      if (c0 < 0 || c0 >= nCols) throw new Error('bad column ' + c0 + ' in row ' + r);
      const c = c0 + 1;
      C[n] = c; ROW[n] = r; S[c]++;
      U[n] = U[c]; D[n] = c; D[U[c]] = n; U[c] = n;
      if (first < 0) { first = n; L[n] = R[n] = n; }
      else { L[n] = L[first]; R[n] = first; R[L[first]] = n; L[first] = n; }
      n++;
    }
    rowFirst[r] = first;
  }
  const stats = { nodes: 0, updates: 0 };

  function cover(c) {
    R[L[c]] = R[c]; L[R[c]] = L[c]; stats.updates++;
    for (let i = D[c]; i !== c; i = D[i]) {
      for (let j = R[i]; j !== i; j = R[j]) {
        D[U[j]] = D[j]; U[D[j]] = U[j]; S[C[j]]--; stats.updates++;
      }
    }
  }
  function uncover(c) {
    for (let i = U[c]; i !== c; i = U[i]) {
      for (let j = L[i]; j !== i; j = L[j]) { S[C[j]]++; D[U[j]] = j; U[D[j]] = j; }
    }
    R[L[c]] = c; L[R[c]] = c;
  }

  // Pre-select rows (givens / hints). Returns false if two givens conflict.
  // Must be called before solve(); not undoable (build a fresh DLX per query).
  const preCovered = new Uint8Array(nCols + 1);
  function select(rowIds) {
    for (const r of rowIds) {
      const f = rowFirst[r];
      if (f < 0) continue;
      let j = f;
      do { if (preCovered[C[j]]) return false; j = R[j]; } while (j !== f);
      j = f;
      do { preCovered[C[j]] = 1; cover(C[j]); j = R[j]; } while (j !== f);
    }
    return true;
  }

  /**
   * Enumerate exact covers.
   * @param {object} opt  limit: stop after this many solutions (default Infinity)
   *                      onSolution(rowIdArray): return true to stop early
   *                      maxNodes: abort (result.aborted=true) after this many search nodes
   */
  function solve(opt = {}) {
    const limit = opt.limit ?? Infinity, maxNodes = opt.maxNodes ?? Infinity;
    const sol = [];
    let count = 0, first = null, aborted = false, stop = false;
    function search() {
      if (R[0] === 0) {
        count++;
        if (!first) first = sol.slice();
        if (opt.onSolution && opt.onSolution(sol.slice())) stop = true;
        if (count >= limit) stop = true;
        return;
      }
      if (++stats.nodes > maxNodes) { aborted = true; stop = true; return; }
      let c = R[0], s = S[c];
      for (let j = R[c]; j !== 0; j = R[j]) if (S[j] < s) { c = j; s = S[j]; if (s <= 1) break; }
      if (s === 0) return;
      cover(c);
      for (let r = D[c]; r !== c && !stop; r = D[r]) {
        sol.push(ROW[r]);
        for (let j = R[r]; j !== r; j = R[j]) cover(C[j]);
        search();
        for (let j = L[r]; j !== r; j = L[j]) uncover(C[j]);
        sol.pop();
      }
      uncover(c);
    }
    search();
    return { count, first, aborted, nodes: stats.nodes, updates: stats.updates };
  }
  return { select, solve, stats };
}

if (typeof module !== 'undefined') module.exports = { createDLX };
