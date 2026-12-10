// gap-4: does a terser-minified core still pass core's own node tests? MIT.
// Builds two scratch trees, <work>/orig and <work>/min, each with core/src (original or minified per module),
// a copy of core/test and core/API.md, and symlinks to the repo's research/ and probes/. Runs every
// core/test/*.test.js in both (node --test, 240 s cap per file) and reports pass/fail and the failing test names.
// Usage: node verify-min.js <coreSrcDir> <workDir>
'use strict';
const fs = require('node:fs'), path = require('node:path'), { spawnSync } = require('node:child_process');
const L = require('./lib.js');
const REPO = path.resolve(__dirname, '../../..');
const SRC = path.resolve(process.argv[2] || path.join(REPO, 'core/src')), WORK = path.resolve(process.argv[3] || path.join(__dirname, 'out', 'mintest'));

(async () => {
  const res = {};
  for (const kind of ['orig', 'min', 'headers']) {
    const root = path.join(WORK, kind), core = path.join(root, 'core');
    fs.mkdirSync(path.join(core, 'src'), { recursive: true }); fs.mkdirSync(path.join(core, 'test'), { recursive: true });
    for (const m of L.ORDER) {
      const s = fs.readFileSync(path.join(SRC, m + '.js'), 'utf8');
      fs.writeFileSync(path.join(core, 'src', m + '.js'), kind === 'min' ? await L.terserMin(s) : kind === 'headers' ? L.stripKeepHeaders(s) : s);
    }
    for (const f of fs.readdirSync(path.join(REPO, 'core/test'))) {
      const p = path.join(REPO, 'core/test', f);
      if (fs.statSync(p).isFile()) fs.copyFileSync(p, path.join(core, 'test', f));
    }
    fs.copyFileSync(path.join(REPO, 'core/API.md'), path.join(core, 'API.md'));
    for (const d of ['research', 'probes']) { const l = path.join(root, d); if (!fs.existsSync(l)) fs.symlinkSync(path.join(REPO, d), l); }
    res[kind] = {};
    for (const m of L.ORDER) {
      const t = path.join(core, 'test', m + '.test.js');
      if (!fs.existsSync(t)) continue;
      const r = spawnSync(process.execPath, ['--test', '--test-reporter=tap', t], { cwd: root, encoding: 'utf8', timeout: 240000 });
      const out = (r.stdout || '') + (r.stderr || '');
      const num = (k) => +((out.match(new RegExp('^# ' + k + ' (\\d+)', 'm')) || [])[1] || 0);
      const failing = [...out.matchAll(/^\s*not ok \d+ - (.*)$/gm)].map((x) => x[1].slice(0, 140));
      res[kind][m] = { pass: num('pass'), fail: num('fail'), failing: failing.slice(0, 12), timedOut: !!r.error };
    }
  }
  fs.writeFileSync(path.join(__dirname, 'results', 'verify-min.json'), JSON.stringify({ src: SRC, measured: new Date().toISOString(), ...res }, null, 1));
  for (const m of L.ORDER) {
    const o = res.orig[m];
    if (!o) continue;
    console.log(`${m}: orig ${o.pass} pass / ${o.fail} fail; minified ${res.min[m].pass} / ${res.min[m].fail}; headers kept ${res.headers[m].pass} / ${res.headers[m].fail}`);
    for (const k of ['min', 'headers']) res[k][m].failing.filter((x) => !o.failing.includes(x)).forEach((x) => console.log(`   ${k}-only fail: ${x}`));
  }
})().catch((e) => { console.error(e); process.exit(1); });
