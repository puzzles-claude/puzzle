#!/usr/bin/env node
/* core/test/run-all.js: runs every core test, with no npm.
 *   node core/test/run-all.js                    build check, then every *.test.js (node --test), then every *.browser.js (Chromium)
 *   node core/test/run-all.js --only state,demo  only the files whose name starts with these ids (the build check still runs)
 *   node core/test/run-all.js --node | --browser  only one kind
 *   node core/test/run-all.js --verbose          print every test's output, not only a failing one's
 * Each file runs in its own process with a timeout (node 120 s, browser 360 s), one at a time, so the browser tests never
 * share a Chromium. The exit code is 0 only if every step exited 0. Counts are read from the output and are for the summary only.
 * Browser tests need require('playwright') and a Chromium it can launch with no options; nothing is installed here. */
'use strict';
const { spawn } = require('child_process');
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const ORDER = ['build', 'config', 'rng', 'state', 'theme', 'input', 'feel', 'shell', 'demo']; // dependency order, demo last
const NODE_MS = 120e3, BROWSER_MS = 360e3, BUILD_MS = 120e3;

function args(argv) {
  const o = { only: null, kinds: new Set(['node', 'browser']), verbose: false };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--only') o.only = String(argv[++i] || '').split(',').map((s) => s.trim()).filter(Boolean);
    else if (a.startsWith('--only=')) o.only = a.slice(7).split(',').map((s) => s.trim()).filter(Boolean);
    else if (a === '--node') o.kinds = new Set(['node']);
    else if (a === '--browser') o.kinds = new Set(['browser']);
    else if (a === '--verbose' || a === '-v') o.verbose = true;
    else if (a === '--help' || a === '-h') { console.log(fs.readFileSync(__filename, 'utf8').split('\n').slice(1, 9).join('\n')); process.exit(0); }
    else { console.error('run-all: unknown argument ' + JSON.stringify(a) + ' (try --help)'); process.exit(2); }
  }
  if (o.only && !o.only.length) { console.error('run-all: --only needs ids, e.g. --only state,demo'); process.exit(2); }
  return o;
}

function files(o) {
  const dir = __dirname, rank = (f) => { const i = ORDER.indexOf(f.split('.')[0]); return i < 0 ? ORDER.length : i; };
  const all = fs.readdirSync(dir).filter((f) => /\.(test|browser)\.js$/.test(f));
  const pick = (re) => all.filter((f) => re.test(f) && (!o.only || o.only.some((id) => f.split('.')[0] === id)))
    .sort((a, b) => rank(a) - rank(b) || a.localeCompare(b));
  return [
    ...(o.kinds.has('node') ? pick(/\.test\.js$/).map((f) => ({ name: f, kind: 'node', cmd: ['--test', '--test-reporter=tap', path.join(dir, f)], ms: NODE_MS })) : []),
    ...(o.kinds.has('browser') ? pick(/\.browser\.js$/).map((f) => ({ name: f, kind: 'browser', cmd: [path.join(dir, f)], ms: BROWSER_MS })) : []),
  ];
}

// counts from the output: node --test TAP ("# pass N", "# fail N") or one of the browser runners' last lines
function counts(out, kind) {
  const n = (re) => { const m = out.match(re); return m ? m.slice(1).map(Number) : null; };
  let m;
  if (kind === 'node' || kind === 'build') {
    const p = n(/^# pass (\d+)$/m), f = n(/^# fail (\d+)$/m);
    return p || f ? { pass: p ? p[0] : 0, fail: f ? f[0] : 0 } : null;
  }
  if ((m = n(/(\d+) passed, (\d+) failed/))) return { pass: m[0], fail: m[1] };
  if ((m = n(/all (\d+) (?:checks )?passed/))) return { pass: m[0], fail: 0 };
  if ((m = n(/(\d+) of (\d+) (?:checks )?failed/))) return { pass: m[1] - m[0], fail: m[0] };
  if ((m = n(/(\d+)\/(\d+) passed/))) return { pass: m[0], fail: m[1] - m[0] };
  const ok = (out.match(/^ok - /gm) || []).length, bad = (out.match(/^not ok - /gm) || []).length;
  return ok || bad ? { pass: ok, fail: bad } : null;
}

function run(step) {
  return new Promise((done) => {
    const t0 = Date.now();
    let out = '', timedOut = false;
    const child = spawn(process.execPath, step.cmd, { cwd: ROOT, stdio: ['ignore', 'pipe', 'pipe'], env: process.env });
    const timer = setTimeout(() => { timedOut = true; child.kill('SIGTERM'); setTimeout(() => child.kill('SIGKILL'), 5e3).unref(); }, step.ms);
    child.stdout.on('data', (d) => { out += d; });
    child.stderr.on('data', (d) => { out += d; });
    child.on('error', (e) => { out += '\n' + e.stack; });
    child.on('close', (code, signal) => {
      clearTimeout(timer);
      done({ ...step, code, signal, timedOut, out, ms: Date.now() - t0, n: counts(out, step.kind) });
    });
  });
}

async function main() {
  const o = args(process.argv.slice(2));
  const steps = [{ name: 'build.js --check', kind: 'build', cmd: [path.join(ROOT, 'build.js'), '--check'], ms: BUILD_MS }, ...files(o)];
  let playwright = true;
  try { require.resolve('playwright', { paths: [ROOT, process.cwd()] }); } catch (_) { playwright = false; }
  const results = [];
  console.log(`@puzzle core tests: ${steps.length} steps (node ${process.version})`);
  for (const step of steps) {
    if (step.kind === 'browser' && !playwright) {
      results.push({ ...step, code: null, skipped: 'playwright not found', out: '', ms: 0, n: null });
      console.log(`  SKIP  ${step.name}  (require('playwright') failed; counts as a failure)`);
      continue;
    }
    if (process.stdout.isTTY) process.stdout.write(`  ....  ${step.name}\r`);
    const r = await run(step);
    results.push(r);
    const ok = r.code === 0 && !r.timedOut;
    const what = r.n ? `${r.n.pass} passed, ${r.n.fail} failed` : ok ? 'ok' : '';
    console.log(`  ${ok ? 'PASS' : 'FAIL'}  ${r.name.padEnd(20)} ${what.padEnd(22)} ${(r.ms / 1e3).toFixed(1).padStart(6)} s${r.timedOut ? `  TIMED OUT after ${r.ms / 1e3 | 0} s` : ''}`);
    if (!ok || o.verbose) {
      const lines = r.out.trimEnd().split('\n');
      const show = o.verbose ? lines : lines.filter((l) => /^(not ok|\s{2,}\S|# (fail|pass))|Error|FAIL|fail/.test(l)).slice(0, 60);
      console.log((show.length ? show : lines.slice(-40)).map((l) => '        ' + l).join('\n'));
    }
  }
  const bad = results.filter((r) => r.code !== 0 || r.timedOut);
  const pass = results.reduce((s, r) => s + (r.n ? r.n.pass : 0), 0), fail = results.reduce((s, r) => s + (r.n ? r.n.fail : 0), 0);
  console.log('\nsummary');
  console.log('  ' + 'step'.padEnd(22) + 'kind'.padEnd(9) + 'pass'.padStart(6) + 'fail'.padStart(6) + '  result');
  for (const r of results) {
    console.log('  ' + r.name.padEnd(22) + r.kind.padEnd(9) + String(r.n ? r.n.pass : '-').padStart(6) + String(r.n ? r.n.fail : '-').padStart(6)
      + '  ' + (r.skipped ? 'skipped: ' + r.skipped : r.timedOut ? 'timed out' : r.code === 0 ? 'ok' : `exit ${r.code ?? r.signal}`));
  }
  console.log(`\n${bad.length ? 'FAILED' : 'ALL PASSED'}: ${results.length - bad.length}/${results.length} steps ok; ${pass} checks passed, ${fail} failed`);
  process.exit(bad.length ? 1 : 0);
}

main().catch((e) => { console.error(e); process.exit(1); });
