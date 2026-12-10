// PZLink: artifact-safe permalinks for puzzle instances.
// A claude.ai artifact only passes a plain "#name" made of ASCII letters, digits and
// hyphens between the address bar and location.hash (see research/platform/capabilities-and-rules.md §1.5).
// PZLink packs a whole grid (a "descriptive game ID", in Simon Tatham's terms) into such a name:
//   "<type>-<w>x<h>k<k>-<payload>-<check>"   e.g.  "nono-5x5k2-93226-5i" (a 5x5 ring)
// type: lowercase letters/digits (the game's slug); k: symbols per cell (2..36);
// payload: the cells as one base-k number, written in base 36; check: 2 base-36 chars.
// Use it for player-made puzzles and "link to this puzzle"; use seeds for generated ones.
'use strict';
const RESERVED = new Set(['settings', 'sidebar', 'customize', 'upgrade', 'downloads']);
const B36 = '0123456789abcdefghijklmnopqrstuvwxyz';

function fnv1a(str) { // 32-bit FNV-1a
  let h = 0x811c9dc5;
  for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; }
  return h >>> 0;
}
function check2(s) { const v = fnv1a(s) % 1296; return B36[Math.floor(v / 36)] + B36[v % 36]; }

function encode({ type, w, h, k, cells }) {
  if (!/^[a-z][a-z0-9]{0,15}$/.test(type) || type === 'comment') throw new Error('bad type slug');
  if (!(Number.isInteger(w) && Number.isInteger(h) && w > 0 && h > 0 && w <= 99 && h <= 99)) throw new Error('bad size');
  if (!(Number.isInteger(k) && k >= 2 && k <= 36)) throw new Error('bad k');
  if (!Array.isArray(cells) || cells.length !== w * h) throw new Error('cells length must be w*h');
  let n = 0n; const K = BigInt(k);
  for (const c of cells) {
    if (!(Number.isInteger(c) && c >= 0 && c < k)) throw new Error('cell out of range');
    n = n * K + BigInt(c);
  }
  const head = `${type}-${w}x${h}k${k}`;
  const body = `${head}-${n.toString(36)}`;
  return `${body}-${check2(body)}`;
}

function decode(name) {
  const s = String(name || '').replace(/^#/, '');
  const m = /^([a-z][a-z0-9]{0,15})-(\d{1,2})x(\d{1,2})k(\d{1,2})-([0-9a-z]+)-([0-9a-z]{2})$/.exec(s);
  if (!m) return null;
  const [, type, ws, hs, ks, payload, chk] = m;
  const body = s.slice(0, s.length - 3);
  if (check2(body) !== chk) return null;              // typo or truncated link
  const w = +ws, h = +hs, k = +ks;
  if (w < 1 || h < 1 || k < 2 || k > 36) return null;
  let n = 0n;
  for (const ch of payload) n = n * 36n + BigInt(B36.indexOf(ch));
  const cells = new Array(w * h); const K = BigInt(k);
  for (let i = w * h - 1; i >= 0; i--) { cells[i] = Number(n % K); n /= K; }
  if (n !== 0n) return null;                          // payload too large for w*h*k: corrupt
  return { type, w, h, k, cells };
}

function isSafeHashName(s) { // the platform's rule, plus the reserved names
  return /^[A-Za-z0-9-]+$/.test(s) && !RESERVED.has(s) && !/^comment-/.test(s);
}

const PZLink = { encode, decode, isSafeHashName };
if (typeof module !== 'undefined') module.exports = PZLink;
if (typeof window !== 'undefined') window.PZLink = PZLink;

// ---- self-test: node best-in-class-web-puzzles.link.js ----
if (typeof require !== 'undefined' && require.main === module) {
  const assert = require('assert');
  let seed = 12345; const rnd = () => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296);
  let trips = 0;
  for (const [w, h, k] of [[1,1,2],[5,5,2],[10,10,2],[15,15,2],[25,25,2],[9,9,10],[6,6,7],[8,8,3],[30,30,4],[99,1,36]]) {
    for (let t = 0; t < 200; t++) {
      const cells = Array.from({ length: w * h }, () => Math.floor(rnd() * k));
      if (t === 0) cells.fill(0); if (t === 1) cells.fill(k - 1);   // edge cases: all-min, all-max
      const name = encode({ type: 'grid', w, h, k, cells });
      assert.ok(isSafeHashName(name), name);
      const back = decode('#' + name);
      assert.deepStrictEqual(back, { type: 'grid', w, h, k, cells });
      trips++;
    }
  }
  // tamper detection: change one payload char, or drop one
  const nm = encode({ type: 'nono', w: 5, h: 5, k: 2, cells: [0,1,1,1,0, 1,0,0,0,1, 1,0,1,0,1, 1,0,0,0,1, 0,1,1,1,0] });
  let caught = 0, tries = 0;
  const parts = nm.split('-'); const pay = parts[2];
  for (let i = 0; i < pay.length; i++) for (const ch of B36) {
    if (ch === pay[i]) continue; tries++;
    const bad = [parts[0], parts[1], pay.slice(0, i) + ch + pay.slice(i + 1), parts[3]].join('-');
    if (decode(bad) === null) caught++;
  }
  assert.strictEqual(decode(nm.slice(0, -1)), null);
  assert.strictEqual(decode('settings'), null);
  assert.throws(() => encode({ type: 'comment', w: 1, h: 1, k: 2, cells: [0] }));
  const len = (w, h, k) => encode({ type: 'nono', w, h, k, cells: new Array(w * h).fill(k - 1) }).length;
  console.log('example:', nm);
  console.log('round trips:', trips, '| single-char tamper caught:', caught + '/' + tries);
  console.log('max length nono 5x5 k2:', len(5,5,2), '| 15x15 k2:', len(15,15,2), '| 25x25 k2:', len(25,25,2), '| 9x9 k10:', len(9,9,10), '| 30x30 k4:', len(30,30,4));
  console.log('PZLink self-test passed');
}
