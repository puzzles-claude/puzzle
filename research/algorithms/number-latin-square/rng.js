// rng.js - deterministic seeded randomness for daily / shareable puzzles.
// xmur3 (string -> 32-bit seeds) and sfc32 (PRNG) are from bryc/code PRNGs.md (public domain / MIT fallback).
'use strict';

function xmur3(str) {
  let h = 1779033703 ^ str.length;
  for (let i = 0; i < str.length; i++) {
    h = Math.imul(h ^ str.charCodeAt(i), 3432918353);
    h = (h << 13) | (h >>> 19);
  }
  return function () {
    h = Math.imul(h ^ (h >>> 16), 2246822507);
    h = Math.imul(h ^ (h >>> 13), 3266489909);
    return (h ^= h >>> 16) >>> 0;
  };
}

function sfc32(a, b, c, d) {
  return function () {
    a |= 0; b |= 0; c |= 0; d |= 0;
    const t = (((a + b) | 0) + d) | 0;
    d = (d + 1) | 0;
    a = b ^ (b >>> 9);
    b = (c + (c << 3)) | 0;
    c = (c << 21) | (c >>> 11);
    c = (c + t) | 0;
    return (t >>> 0) / 4294967296;
  };
}

// makeRng("puzzle:sudoku9:v1:2026-12-10") -> { next(), int(n), pick(arr), shuffle(arr) }
function makeRng(seedString) {
  const h = xmur3(String(seedString));
  const next = sfc32(h(), h(), h(), h());
  for (let i = 0; i < 12; i++) next(); // discard warm-up outputs
  return {
    next,
    int: (n) => Math.floor(next() * n),           // 0 <= k < n
    pick: (arr) => arr[Math.floor(next() * arr.length)],
    shuffle(arr) {                                 // in-place Fisher-Yates
      for (let i = arr.length - 1; i > 0; i--) {
        const j = Math.floor(next() * (i + 1));
        const t = arr[i]; arr[i] = arr[j]; arr[j] = t;
      }
      return arr;
    },
  };
}

// Daily seed. Version the generator: any code change re-rolls every daily puzzle.
// utc=true -> everyone shares one puzzle per UTC day; utc=false -> puzzle follows the local calendar date.
function dailySeed(gameId, generatorVersion, date = new Date(), utc = true) {
  const y = utc ? date.getUTCFullYear() : date.getFullYear();
  const m = (utc ? date.getUTCMonth() : date.getMonth()) + 1;
  const d = utc ? date.getUTCDate() : date.getDate();
  const iso = `${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
  return `${gameId}:${generatorVersion}:${iso}`;
}

if (typeof module !== 'undefined') module.exports = { xmur3, sfc32, makeRng, dailySeed };
