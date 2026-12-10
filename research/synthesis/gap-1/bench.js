'use strict';
// Success-rate sweep for crossing-layout.js.
//   node bench.js run <profile> <config> [lists=200]   -> results/<profile>-<config>.json
//   node bench.js lanes <profile> <zoom|large> [200]    -> results/<profile>-lanes-<maxLane>.json (buildCrossword policy)
//   node bench.js table                                 -> markdown tables from results/*.json
// profiles: nat48 = ENABLE words of 4-8 letters drawn uniformly from the list (mean 6.8 letters, the
//                   orchestrator's probe); uni38 = word length uniform in 3..8, then a uniform word (mean 5.5)
// configs:  spec = SYNTHESIS §6.2 as written (40 permutations, no backtracking);
//           prod = the shipped defaults (40 permutations + DFS with Luby restarts, 1,000,000 placement tests)
// Lists are seeded per (profile, n, i) and are identical across the three boxes and both configs.
const fs = require('node:fs');
const path = require('node:path');
const X = require('./crossing-layout.js');
const { makeRng } = require('../../algorithms/number-latin-square/rng.js');

const ENABLE = process.env.ENABLE || '/tmp/claude-0/s/745098434361/scratchpad/enable/enable1.txt';
const OUT = process.env.RESULTS_DIR || path.join(__dirname, 'results');
const SIZES = [5, 8, 10, 12, 15, 20, 30];
const BOXES = [[10, 12], [13, 13], [15, 15]];
const CONFIGS = { spec: { backtrackNodes: 0 }, prod: {} };
const ERR_RE = /^CONFIG\.puzzles\[\d+\]\.(entries(\[\d+\]\.answer)?|layout(\.gen)?): .+; fix: .+$/;
const pct = (a, q) => a.length ? a[Math.min(a.length - 1, Math.floor(q * a.length))] : null;

function lists(profile, n, count) {
  const words = fs.readFileSync(ENABLE, 'utf8').split(/\r?\n/).filter(Boolean).map((w) => w.toUpperCase());
  const byLen = {}; for (const w of words) (byLen[w.length] = byLen[w.length] || []).push(w);
  const nat48 = words.filter((w) => w.length >= 4 && w.length <= 8);
  const out = [];
  for (let i = 0; i < count; i++) {
    const r = makeRng('bench:' + profile + ':' + n + ':' + i), s = new Set();
    while (s.size < n) s.add(profile === 'nat48' ? r.pick(nat48) : r.pick(byLen[3 + r.int(6)]));
    out.push([...s]);
  }
  return out;
}

function run(profile, config, count) {
  const res = { profile, config, count, node: process.version, cells: [], rows: [] };
  for (const n of SIZES) {
    const L = lists(profile, n, count);
    for (const [c, r] of BOXES) {
      const cell = { n, box: c + 'x' + r, ok: 0, named: 0, checkErr: 0, proved: 0, validatorFail: 0, badErr: 0, placed: [], ms: [], fr: [], phase: { greedy: 0, backtrack: 0 } };
      for (const answers of L) {
        const entries = answers.map((a) => ({ answer: a, clue: 'x' }));
        const t0 = process.hrtime.bigint();
        const lay = X.layoutCrossword(entries, Object.assign({ maxCols: c, maxRows: r }, CONFIGS[config]));
        const ms = Number(process.hrtime.bigint() - t0) / 1e6;
        cell.ms.push(ms);
        const letters = answers.reduce((s, a) => s + a.length, 0);
        if (lay.ok) {
          cell.ok++; cell.placed.push(n); cell.phase[lay.stats.phase]++;
          const v = X.validateLayout(lay, entries, { maxCols: c, maxRows: r });
          if (v.length) { cell.validatorFail++; console.error('VALIDATOR FAIL', profile, n, c, r, answers.join(' '), v); }
          cell.fr.push(X.friendliness(lay));
        } else {
          cell.named++;
          for (const e of lay.errors) if (!ERR_RE.test(e)) { cell.badErr++; console.error('BAD ERROR STRING', e); }
          if (lay.best) { cell.placed.push(lay.best.placed); if (lay.stats.proved) cell.proved++; } else cell.checkErr++;
        }
        res.rows.push([n, c + 'x' + r, letters, lay.ok ? 1 : 0, +ms.toFixed(2)]);
      }
      cell.ms.sort((a, b) => a - b);
      const fr = cell.fr, mean = (k) => fr.length ? +(fr.reduce((s, f) => s + f[k], 0) / fr.length).toFixed(2) : null;
      const out = {
        n, box: cell.box, lists: count, okPct: +(100 * cell.ok / count).toFixed(1), ok: cell.ok, named: cell.named, checkErr: cell.checkErr,
        proved: cell.proved, validatorFail: cell.validatorFail, badErr: cell.badErr,
        avgPlaced: +(cell.placed.reduce((s, x) => s + x, 0) / Math.max(1, cell.placed.length)).toFixed(2),
        viaBacktrack: cell.phase.backtrack,
        p50: +pct(cell.ms, 0.5).toFixed(2), p95: +pct(cell.ms, 0.95).toFixed(2), max: +cell.ms[cell.ms.length - 1].toFixed(2),
        fr: { crossingsPerEntry: mean('crossingsPerEntry'), checkedPct: mean('checkedPct'), longestUnchecked: mean('longestUnchecked'),
          longestUncheckedMax: fr.length ? Math.max(...fr.map((f) => f.longestUnchecked)) : null, density: mean('density') },
      };
      res.cells.push(out);
      console.log(profile + ' ' + config + ' n=' + n + ' ' + cell.box + ': ' + out.ok + '/' + count + ' ok, avg placed ' + out.avgPlaced +
        ', p50/p95/max ' + out.p50 + '/' + out.p95 + '/' + out.max + ' ms' + (out.validatorFail ? ' VALIDATOR FAIL ' + out.validatorFail : ''));
    }
  }
  fs.mkdirSync(OUT, { recursive: true });
  fs.writeFileSync(path.join(OUT, profile + '-' + config + '.json'), JSON.stringify(res) + '\n');
}

// The lane policy (buildCrossword): smallest lane whose letter budget fits, then larger lanes.
function runPolicy(profile, maxLane, count) {
  const res = { profile, config: 'lanes-' + maxLane, count, node: process.version, cells: [] };
  for (const n of SIZES) {
    const L = lists(profile, n, count), ms = [], lanes = {}, letters = [];
    let ok = 0, overBudget = 0, other = 0, vf = 0;
    for (const answers of L) {
      const entries = answers.map((a) => ({ answer: a, clue: 'x' }));
      const t0 = process.hrtime.bigint();
      const lay = X.buildCrossword(entries, { maxLane });
      ms.push(Number(process.hrtime.bigint() - t0) / 1e6);
      letters.push(answers.reduce((s, a) => s + a.length, 0));
      if (lay.ok) {
        ok++; lanes[lay.lane] = (lanes[lay.lane] || 0) + 1;
        const lane = X.LANES.find((q) => q.id === lay.lane);
        if (X.validateLayout(lay, entries, { maxCols: lane.maxCols, maxRows: lane.maxRows }).length) vf++;
      } else if (/letters in total/.test(lay.errors[0])) overBudget++; else other++;
      for (const e of lay.errors || []) if (!ERR_RE.test(e)) console.error('BAD ERROR STRING', e);
    }
    ms.sort((a, b) => a - b); letters.sort((a, b) => a - b);
    const out = { n, lists: count, ok, okPct: +(100 * ok / count).toFixed(1), overBudget, other, validatorFail: vf, lanes,
      lettersP50: pct(letters, 0.5), p50: +pct(ms, 0.5).toFixed(2), p95: +pct(ms, 0.95).toFixed(2), max: +ms[ms.length - 1].toFixed(2) };
    res.cells.push(out);
    console.log(profile + ' lanes<=' + maxLane + ' n=' + n + ': ' + JSON.stringify(out));
  }
  fs.mkdirSync(OUT, { recursive: true });
  fs.writeFileSync(path.join(OUT, profile + '-lanes-' + maxLane + '.json'), JSON.stringify(res) + '\n');
}

function table() {
  const files = fs.readdirSync(OUT).filter((f) => f.endsWith('.json')).sort();
  const all = files.map((f) => JSON.parse(fs.readFileSync(path.join(OUT, f), 'utf8')));
  for (const R of all.filter((q) => /^lanes-/.test(q.config))) {
    console.log('\n### ' + R.profile + ' / ' + R.config + ' (' + R.count + ' lists per row)\n');
    console.log('| n | median letters | built | lanes used | over letter budget | other named failure | p50 / p95 / max ms |');
    console.log('|---|---|---|---|---|---|---|');
    for (const q of R.cells) console.log('| ' + q.n + ' | ' + q.lettersP50 + ' | ' + q.okPct + '% | ' + (Object.entries(q.lanes).map(([k, v]) => k + ' ' + v).join(', ') || '-') + ' | ' + q.overBudget + ' | ' + q.other + ' | ' + q.p50 + ' / ' + q.p95 + ' / ' + q.max + ' |');
    console.log('\nvalidator failures ' + R.cells.reduce((s, q) => s + q.validatorFail, 0));
  }
  for (const R of all.filter((q) => !/^lanes-/.test(q.config))) {
    console.log('\n### ' + R.profile + ' / ' + R.config + ' (' + R.count + ' lists per cell, ' + R.node + ')\n');
    console.log('| n | ' + BOXES.map(([c, r]) => c + 'x' + r + ' ok % (avg placed)').join(' | ') + ' |');
    console.log('|---|' + BOXES.map(() => '---').join('|') + '|');
    for (const n of SIZES) console.log('| ' + n + ' | ' + BOXES.map(([c, r]) => { const x = R.cells.find((q) => q.n === n && q.box === c + 'x' + r); return x.okPct + ' (' + x.avgPlaced + ')'; }).join(' | ') + ' |');
    console.log('\n| n | ' + BOXES.map(([c, r]) => c + 'x' + r + ' p50/p95/max ms').join(' | ') + ' |');
    console.log('|---|' + BOXES.map(() => '---').join('|') + '|');
    for (const n of SIZES) console.log('| ' + n + ' | ' + BOXES.map(([c, r]) => { const x = R.cells.find((q) => q.n === n && q.box === c + 'x' + r); return x.p50 + ' / ' + x.p95 + ' / ' + x.max; }).join(' | ') + ' |');
    const vf = R.cells.reduce((s, q) => s + q.validatorFail, 0), be = R.cells.reduce((s, q) => s + q.badErr, 0), ce = R.cells.reduce((s, q) => s + q.checkErr, 0), pr = R.cells.reduce((s, q) => s + q.proved, 0);
    const tot = R.cells.reduce((s, q) => s + q.lists, 0), ok = R.cells.reduce((s, q) => s + q.ok, 0);
    console.log('\nruns ' + tot + ', layouts ' + ok + ', validator failures ' + vf + ', malformed error strings ' + be + ', content-check errors ' + ce + ', proved infeasible ' + pr);
    if (R.config === 'prod') {
      console.log('\n| n | box | backtrack share of successes | crossings/entry | checked % | longest unchecked (mean / max) | density % |');
      console.log('|---|---|---|---|---|---|---|');
      for (const q of R.cells) if (q.ok >= 20) console.log('| ' + q.n + ' | ' + q.box + ' | ' + Math.round(100 * q.viaBacktrack / q.ok) + '% | ' + q.fr.crossingsPerEntry + ' | ' + q.fr.checkedPct + ' | ' + q.fr.longestUnchecked + ' / ' + q.fr.longestUncheckedMax + ' | ' + q.fr.density + ' |');
    }
  }
  // success by total letters (both profiles pooled, prod config)
  const prod = all.filter((R) => R.config === 'prod' && R.rows);
  if (prod.length) {
    const edges = [30, 40, 45, 50, 55, 60, 65, 70, 80, 90, 100, 120, 150, 999];
    console.log('\n### prod: success by total letters (both profiles, all n pooled)\n');
    console.log('| total letters | ' + BOXES.map(([c, r]) => c + 'x' + r + ' ok/runs').join(' | ') + ' |');
    console.log('|---|' + BOXES.map(() => '---').join('|') + '|');
    let lo = 0;
    for (const hi of edges) {
      const cells = BOXES.map(([c, r]) => {
        let ok = 0, tot = 0;
        for (const R of prod) for (const row of R.rows) if (row[1] === c + 'x' + r && row[2] > lo && row[2] <= hi) { tot++; ok += row[3]; }
        return tot ? ok + '/' + tot + ' (' + Math.round(100 * ok / tot) + '%)' : '-';
      });
      console.log('| ' + (lo + 1) + '-' + (hi === 999 ? '...' : hi) + ' | ' + cells.join(' | ') + ' |');
      lo = hi;
    }
  }
}

const [mode, profile, config, count] = process.argv.slice(2);
if (mode === 'run') run(profile, config, +(count || 200));
else if (mode === 'lanes') runPolicy(profile, config, +(count || 200)); // node bench.js lanes <profile> <maxLane> [lists]
else table();
