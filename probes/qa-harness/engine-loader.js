'use strict';
// Loads the exact engine code that ships in puzzle.html: the <script id="engine"> block, run in a fresh node:vm context.
// Testing the shipped bytes (not a copy) is the point: a single-file artifact has no separate module to import.
const fs = require('fs');
const path = require('path');
const vm = require('vm');

function extractScript(html, id) {
  const re = new RegExp('<script id="' + id + '">([\\s\\S]*?)</script>');
  const m = html.match(re);
  if (!m) throw new Error('no <script id="' + id + '"> block found');
  return m[1];
}

function loadEngine(file = path.join(__dirname, 'puzzle.html'), { poisonRandom = true } = {}) {
  const src = extractScript(fs.readFileSync(file, 'utf8'), 'engine');
  const calls = { random: 0, dateNow: 0 };
  const sandbox = { module: { exports: {} } };
  // Tripwires: a generator that touches Math.random or the clock is not reproducible from its seed.
  const SafeMath = Object.create(Math);
  SafeMath.random = () => { calls.random++; if (poisonRandom) throw new Error('engine called Math.random'); return 0.5; };
  sandbox.Math = SafeMath;
  sandbox.Date = class extends Date { static now() { calls.dateNow++; return super.now(); } };
  vm.createContext(sandbox);
  vm.runInContext(src, sandbox, { filename: 'puzzle.html#engine' });
  return { Engine: sandbox.module.exports, calls };
}

module.exports = { loadEngine, extractScript };
