#!/usr/bin/env node
// engine-test.mjs: run the page's own CONFIG, core and ENGINE in node:vm (the shipped bytes, not a copy) and check
//   1. load: pz-core + config + engine run with Math.random and Date.now tripwires (#9);
//   2. PZ.config.check(CONFIG, Engine.SPEC): zero errors and zero warnings on the shipped page (#54);
//   3. fault fixtures: eight broken CONFIGs must each produce a "CONFIG.<path> ..." message, never a crash (#23, #54);
//   4. Engine.selfTest(config, PZ), if the engine has one: every stored puzzle unique, determinism, goldens (#9, #17-#20).
// Usage: node engine-test.mjs <page.html> [--json] [--runs 2]
// Exit 0 = all good, 1 = a check failed, 2 = could not run.
import fs from 'node:fs';
import vm from 'node:vm';
import { scriptBlock, readPage, reporter } from './lib/page.mjs';

const args = process.argv.slice(2);
const target = args.find((a) => !a.startsWith('--'));
if (!target) { console.error('usage: node engine-test.mjs <page.html> [--json]'); process.exit(2); }
const { html } = readPage(target);
const R = reporter();
const parts = ['config', 'pz-core', 'engine'].map((id) => [id, scriptBlock(html, id)]);
for (const [id, b] of parts) if (!b) { R.fail(52, `no <script id="${id}"> block`); }
if (R.count('FAIL')) { R.print('engine-test'); process.exit(1); }

function boot({ poison = true } = {}) {
  const calls = { random: 0, now: 0 };
  const SafeMath = Object.create(Math);
  SafeMath.random = () => { calls.random++; if (poison) throw new Error('Math.random was called'); return 0.5; };
  class SafeDate extends Date { static now() { calls.now++; return super.now(); } }
  const logs = [];
  const quiet = { log: () => {}, info: () => {}, warn: (...a) => logs.push('warn: ' + a.join(' ')), error: (...a) => logs.push('error: ' + a.join(' ')) };
  const ctx = vm.createContext({ console: quiet, Math: SafeMath, Date: SafeDate, setTimeout, clearTimeout, queueMicrotask, structuredClone, TextEncoder, TextDecoder, URL, Intl, crypto: globalThis.crypto });
  vm.runInContext('globalThis.window = globalThis;', ctx);
  // CONFIG is a `var`, so it lands on the context's global; the core and engine see it the same way the page does.
  for (const [id, b] of parts) vm.runInContext(b.content, ctx, { filename: `${target}#${id}`, lineOffset: b.line - 1 });
  return { ctx, calls, logs };
}

let env;
try { env = boot(); R.pass(9, 'config, pz-core and engine load in node:vm with the Math.random tripwire armed'); }
catch (e) { R.fail(9, 'loading in node:vm failed: ' + (e && e.message)); R.print('engine-test', { json: args.includes('--json') }); process.exit(1); }
const run = (code) => vm.runInContext(code, env.ctx);
const hasSpec = run('typeof Engine === "object" && !!Engine && !!Engine.SPEC');
if (!hasSpec) R.fail(54, 'Engine.SPEC is missing: PZ.config.check has nothing to check CONFIG against');
else {
  const res = run('PZ.config.check(CONFIG, Engine.SPEC)');
  R[res.errors.length ? 'fail' : 'pass'](54, res.errors.length ? `CONFIG has ${res.errors.length} error(s): ${res.errors.slice(0, 5).join(' | ')}` : 'PZ.config.check(CONFIG, Engine.SPEC): no errors');
  R[res.warnings.length ? 'fail' : 'pass'](54, res.warnings.length ? `CONFIG has ${res.warnings.length} warning(s) (the shipped page must have none): ${res.warnings.slice(0, 5).join(' | ')}` : 'no warnings');

  // ---- fault fixtures: each mutates a fresh clone of CONFIG; each must be reported with a CONFIG path
  const faults = [
    ['text replaced by a number', 'c.text = 5', 'errors'],
    ['text missing', 'delete c.text', 'errors'],
    ['misspelt top-level key', 'c.theem = {}', 'warnings'],
    ['lang not a language code', 'c.lang = "English language"', 'errors'],
    ['first whole-number rule far out of range', 'const k = Object.keys(c.rules||{}).find((k) => typeof c.rules[k] === "number"); if (!k) return "skip"; c.rules[k] = 99999', 'errors'],
    ['content id with spaces and capitals', 'const a = content(c); if (!a || !a.length || !("id" in a[0])) return "skip"; a[0].id = "Bad Id!"', 'errors'],
    ['content entry duplicated', 'const a = content(c); if (!a || !a.length) return "skip"; a.push(JSON.parse(JSON.stringify(a[0])))', 'errors'],
    ['content entry emptied', 'const a = content(c); if (!a || !a.length) return "skip"; a[0] = {}', 'errors'],
    ['a theme colour that is not a colour', 'const t = c.theme && (c.theme.light || c.theme); if (!t) return "skip"; const k = Object.keys(c.theme.light||{})[0]; if (k) c.theme.light[k] = "blue-ish"; else c.theme.light = { bg: "blue-ish" }', 'errors'],
  ];
  let ran = 0, ok = 0;
  for (const [name, mutate, expect] of faults) {
    const code = `(function(){ const c = JSON.parse(JSON.stringify(CONFIG));
      const content = (c) => { for (const k of Object.keys(c)) if (Array.isArray(c[k]) && c[k].length && typeof c[k][0] === 'object') return c[k]; return null; };
      const r = (function(){ ${mutate} })(); if (r === 'skip') return { skip: true };
      try { const x = PZ.config.check(c, Engine.SPEC); return { errors: x.errors, warnings: x.warnings }; } catch (e) { return { threw: String(e && e.message || e) }; } })()`;
    let r;
    try { r = run(code); } catch (e) { r = { threw: String(e.message) }; }
    if (r.skip) { R.info(23, `fault "${name}": not applicable to this CONFIG`); continue; }
    ran++;
    if (r.threw) { R.fail(23, `fault "${name}": check() threw instead of naming the field: ${r.threw}`); continue; }
    const msgs = r[expect] || [];
    const good = msgs.length > 0 && msgs.every((m) => /^CONFIG[.\[]/.test(m) || /^CONFIG\b/.test(m));
    if (good) ok++;
    R[good ? 'pass' : 'fail'](23, `fault "${name}": ${msgs.length ? msgs[0] : 'NOT REPORTED (no ' + expect + ')'}`);
  }
  R.info(23, `${ok}/${ran} fault fixtures reported with a CONFIG path (check 23 wants >= 8 fixtures; add the content kit's own named errors in Engine.selfTest)`);
}

// ---- Engine.selfTest: the game's own proofs (uniqueness of every stored puzzle, determinism, goldens, daily sweep)
const hasSelf = run('typeof Engine === "object" && typeof Engine.selfTest === "function"');
if (!hasSelf) R.warn(17, 'Engine.selfTest is missing: add one that proves every stored puzzle unique (counter capped at 2 or a completing deduction solver), checks goldens made with PZ.rng.create, and sweeps a year of dailies');
else {
  const runs = Math.max(1, +(args[args.indexOf('--runs') + 1]) || 2);
  const outs = [];
  for (let i = 0; i < runs; i++) {
    const e = i === 0 ? env : boot();
    const t = performance.now();
    try {
      const r = vm.runInContext('(function(){ const v = PZ.config.check(CONFIG, Engine.SPEC); return JSON.stringify(Engine.selfTest(v.ok ? v.value : CONFIG, PZ)); })()', e.ctx);
      outs.push({ json: r, ms: performance.now() - t, calls: { ...e.calls } });
    } catch (err) {
      if (err && /Math\.random was called/.test(err.message)) { R.fail(9, 'the engine called Math.random while Engine.selfTest ran (the tripwire threw): seed everything from PZ.rng'); break; }
      R.fail(17, (R.rows.some((r) => r.status === 'FAIL' && r.ref === '54') ? '(CONFIG has errors: fix those first) ' : '') + 'Engine.selfTest threw: ' + (err && err.stack ? err.stack.split('\n').slice(0, 2).join(' ') : err)); break; }
  }
  if (outs.length) {
    const res = JSON.parse(outs[0].json);
    const checks = Array.isArray(res) ? res : res.checks || [];
    for (const c of checks) R[c.ok ? 'pass' : 'fail'](c.ref || 17, `selfTest: ${c.name}${c.detail ? ' (' + c.detail + ')' : ''}`);
    if (!checks.length) R.warn(17, 'Engine.selfTest returned no checks');
    if (outs.length > 1) R[outs.every((o) => o.json === outs[0].json) ? 'pass' : 'fail'](9, `selfTest output identical across ${outs.length} fresh contexts (determinism)`);
    R.info(19, `selfTest took ${outs.map((o) => o.ms.toFixed(0) + ' ms').join(', ')} in node`);
    if (outs.some((o) => o.calls.now)) R.warn(9, 'Date.now was called while the engine ran');
  }
}
for (const l of env.logs.slice(0, 5)) R.info('', 'console ' + l.slice(0, 200));
R.print('engine-test', { json: args.includes('--json') });
process.exit(R.count('FAIL') ? 1 : 0);
