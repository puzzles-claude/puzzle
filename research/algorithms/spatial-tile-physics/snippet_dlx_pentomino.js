// Self-contained: DLX exact cover + pentomino packing (count and first solution).
function dlx(nCols, rows) {                       // all columns primary
  const n = 1 + nCols + rows.reduce((s, r) => s + r.length, 0);
  const L = new Int32Array(n), R = new Int32Array(n), U = new Int32Array(n), D = new Int32Array(n);
  const C = new Int32Array(n), ROW = new Int32Array(n), S = new Int32Array(nCols + 1);
  for (let c = 0; c <= nCols; c++) { L[c] = c - 1; R[c] = c + 1; U[c] = D[c] = c; }
  L[0] = nCols; R[nCols] = 0;                      // node 0 = root, 1..nCols = column headers
  let k = nCols + 1;
  rows.forEach((cols, r) => {
    const first = k;
    for (const c0 of cols) {
      const c = c0 + 1; C[k] = c; ROW[k] = r; S[c]++;
      U[k] = U[c]; D[k] = c; D[U[c]] = k; U[c] = k;              // append to column c
      L[k] = k === first ? k : L[first]; R[k] = first;           // append to the row's circular list
      R[L[k]] = k; L[first] = k; k++;
    }
  });
  const cover = (c) => { R[L[c]] = R[c]; L[R[c]] = L[c];
    for (let i = D[c]; i !== c; i = D[i]) for (let j = R[i]; j !== i; j = R[j]) { D[U[j]] = D[j]; U[D[j]] = U[j]; S[C[j]]--; } };
  const uncover = (c) => {
    for (let i = U[c]; i !== c; i = U[i]) for (let j = L[i]; j !== i; j = L[j]) { S[C[j]]++; D[U[j]] = j; U[D[j]] = j; }
    R[L[c]] = c; L[R[c]] = c; };
  return function solve(limit = Infinity) {
    const sol = [], found = []; let count = 0;
    (function search() {
      if (R[0] === 0) { if (!found.length) found.push(sol.slice()); count++; return; }
      let c = R[0]; for (let j = R[c]; j !== 0; j = R[j]) if (S[j] < S[c]) c = j;   // fewest options first
      cover(c);
      for (let r = D[c]; r !== c && count < limit; r = D[r]) {
        sol.push(ROW[r]); for (let j = R[r]; j !== r; j = R[j]) cover(C[j]);
        search();
        for (let j = L[r]; j !== r; j = L[j]) uncover(C[j]); sol.pop();
      }
      uncover(c);
    })();
    return { count, first: found[0] };
  };
}
const PENT = { F: '.##/##./.#.', I: '#####', L: '####/#...', N: '##../.###', P: '##/##/#.', T: '###/.#./.#.',
  U: '#.#/###', V: '#../#../###', W: '#../##./.##', X: '.#./###/.#.', Y: '####/.#..', Z: '##./.#./.##' };
function orientations(pic) {                       // the 8 rotations/reflections, deduplicated
  let cells = []; pic.split('/').forEach((row, r) => [...row].forEach((ch, c) => { if (ch === '#') cells.push([r, c]); }));
  const out = new Map();
  for (let k = 0; k < 8; k++) {
    const t = cells.map(([r, c]) => { if (k >= 4) c = -c; for (let i = 0; i < k % 4; i++) [r, c] = [c, -r]; return [r, c]; });
    const mr = Math.min(...t.map((p) => p[0])), mc = Math.min(...t.map((p) => p[1]));
    const norm = t.map(([r, c]) => [r - mr, c - mc]).sort((a, b) => a[0] - b[0] || a[1] - b[1]);
    out.set(JSON.stringify(norm), norm);
  }
  return [...out.values()];
}
function packRect(h, w, names = Object.keys(PENT), limit) {
  const rows = [], meta = [];
  names.forEach((name, p) => {
    for (const o of orientations(PENT[name])) for (let r = 0; r < h; r++) for (let c = 0; c < w; c++) {
      const cells = o.map(([dr, dc]) => [r + dr, c + dc]);
      if (cells.every(([y, x]) => y < h && x < w)) {   // columns: piece p, then cell y*w+x
        rows.push([p, ...cells.map(([y, x]) => names.length + y * w + x)]); meta.push({ name, cells });
      }
    }
  });
  const res = dlx(names.length + h * w, rows)(limit);
  const grid = res.first && Array.from({ length: h }, () => Array(w).fill('.'));
  if (grid) for (const i of res.first) for (const [y, x] of meta[i].cells) grid[y][x] = meta[i].name;
  return { count: res.count, picture: grid && grid.map((row) => row.join('')).join('\n') };
}
console.log(packRect(3, 20).count);          // 8 = 2 distinct solutions x 4 symmetries of the rectangle
console.log(packRect(6, 10, undefined, 1).picture);
console.log(packRect(5, 4, ['L', 'P', 'U', 'Y']).count); // 4 = 1 distinct solution x 4 symmetries
