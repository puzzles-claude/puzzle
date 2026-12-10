#!/usr/bin/env node
// cheap-checks.mjs: the no-model checks for both @puzzle skills (puzzle-artifact and puzzle-critic). Run before and after
// any edit to the skills, and before a full eval run (README.md). Takes about 30 s without the emulator.
//   node cheap-checks.mjs [--ports A,B]      with ports it also runs the template through emu-qa (matrix + win as anon)
// Checks: SKILL.md frontmatter and length; every reference file a SKILL.md names exists; evals.json shape and input files;
// every script parses; the template passes every static gate (except the core-side #58 core block); each eval fixture
// fails in exactly the planted ways the critic evals expect.
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const SKILLS = path.resolve(HERE, '..', '..');
const PA = path.join(SKILLS, 'puzzle-artifact'), PC = path.join(SKILLS, 'puzzle-critic');
const args = process.argv.slice(2);
const ports = (() => { const i = args.indexOf('--ports'); return i >= 0 ? args[i + 1] : null; })();
let fails = 0;
const ok = (c, msg) => { console.log(`${c ? 'ok  ' : 'FAIL'} ${msg}`); if (!c) fails++; };
const node = (script, a, timeout = 300000) => spawnSync(process.execPath, [script, ...a], { encoding: 'utf8', timeout, maxBuffer: 64 << 20 });
const json = (r) => { try { return JSON.parse((r.stdout || '').trim().split('\n').reverse().find((l) => l.startsWith('{'))); } catch { return null; } };
const refs = (r, ref, status) => ((r && r.rows) || []).filter((x) => x.ref === String(ref) && (!status || x.status === status));

// ---- 1. SKILL.md files
for (const dir of [PA, PC]) {
  const name = path.basename(dir), md = fs.readFileSync(path.join(dir, 'SKILL.md'), 'utf8');
  const fm = /^---\nname: ([a-z0-9-]+)\ndescription: (.+)\n---\n/.exec(md);
  ok(fm && fm[1] === name, `${name}: frontmatter name matches the folder`);
  ok(fm && fm[2].length > 200 && fm[2].length < 1024, `${name}: description is ${fm ? fm[2].length : 0} chars (200-1024)`);
  const lines = md.split('\n').length;
  ok(lines < 500, `${name}: SKILL.md is ${lines} lines (< 500)`);
  for (const m of md.matchAll(/`((?:reference|scripts|assets)\/[\w./-]+)`/g)) {
    const p = m[1].replace(/^\$SK\//, '');
    if (/[<>*]/.test(p)) continue;
    ok(fs.existsSync(path.join(dir, p)), `${name}: referenced ${p} exists`);
  }
}

// ---- 2. scripts parse
for (const dir of [path.join(PA, 'scripts'), path.join(PA, 'scripts', 'lib'), path.join(PC, 'scripts'), HERE]) {
  for (const f of fs.readdirSync(dir).filter((f) => /\.(mjs|js)$/.test(f))) {
    const r = spawnSync(process.execPath, ['--check', path.join(dir, f)], { encoding: 'utf8' });
    ok(r.status === 0, `${path.relative(SKILLS, path.join(dir, f))} parses${r.status ? ': ' + r.stderr.split('\n')[0] : ''}`);
  }
}

// ---- 3. evals.json shape
for (const dir of [PA, PC]) {
  const name = path.basename(dir);
  let d = null;
  try { d = JSON.parse(fs.readFileSync(path.join(dir, 'evals', 'evals.json'), 'utf8')); } catch (e) { ok(false, `${name}: evals.json parses (${e.message})`); continue; }
  ok(d.skill_name === name, `${name}: evals.json skill_name`);
  ok(Array.isArray(d.evals) && d.evals.length >= (name === 'puzzle-artifact' ? 6 : 4), `${name}: ${d.evals.length} evals`);
  const ids = new Set();
  for (const e of d.evals) {
    ok(Number.isInteger(e.id) && !ids.has(e.id) && e.prompt && e.expected_output && Array.isArray(e.expectations) && e.expectations.length >= 4, `${name} eval ${e.id} "${e.eval_name}": id, prompt, expected_output, >= 4 expectations`);
    ids.add(e.id);
    for (const f of e.files || []) ok(fs.existsSync(path.join(dir, f)), `${name} eval ${e.id}: input file ${f} exists`);
  }
}

// ---- 4. the template passes every static gate except the core-side #58 core block
const T = path.join(PA, 'assets', 'template.html');
const S = (s) => path.join(PA, 'scripts', s);
ok(node(S('build-page.mjs'), [T, '--check']).status === 0, 'template: build-page --check OK (core unedited)');
const cp = json(node(S('check-page.mjs'), [T, '--json']));
const cpFails = ((cp && cp.rows) || []).filter((x) => x.status === 'FAIL');
ok(cp && cpFails.every((x) => x.ref === '58' && /core block/.test(x.msg)), `template: check-page fails only the core-side #58 core block (${cpFails.map((x) => '#' + x.ref).join(' ') || 'none'})`);
for (const s of ['name-lint.mjs', 'meta-check.mjs', 'engine-test.mjs']) ok(node(S(s), [T]).status === 0, `template: ${s} passes`);

// ---- 5. fixtures fail in the planted ways
const F = (p) => path.join(p);
const bc = json(node(S('engine-test.mjs'), [F(path.join(PA, 'evals', 'files', 'broken-config.html')), '--json']));
const bcMsgs = refs(bc, 54, 'FAIL').map((x) => x.msg).join(' ');
ok(/rules\.size/.test(bcMsgs) && /levels\[0\]\.id/.test(bcMsgs) && /levels\[0\]\.picture/.test(bcMsgs), 'broken-config.html: engine-test reports the three planted CONFIG faults (size, id, picture)');
const fs1 = path.join(PC, 'evals', 'files', 'faulty-shade.html');
const fcp = json(node(S('check-page.mjs'), [fs1, '--json'])), fnl = json(node(S('name-lint.mjs'), [fs1, '--json'])), fmc = json(node(S('meta-check.mjs'), [fs1, '--json'])), fet = json(node(S('engine-test.mjs'), [fs1, '--json']));
ok(refs(fcp, 3, 'FAIL').length > 0, 'faulty-shade.html: alert() found (#3)');
ok(refs(fcp, 9, 'FAIL').length > 0 && refs(fet, 9, 'FAIL').length > 0, 'faulty-shade.html: Math.random in the engine found statically and by the tripwire (#9)');
ok(refs(fnl, 11, 'FAIL').some((x) => /Wordle/.test(x.msg)) && refs(fnl, 16, 'FAIL').length > 0, 'faulty-shade.html: Wordle name (#11) and brain-training claim (#16) found');
ok(refs(fmc, 63, 'FAIL').some((x) => /email/.test(x.msg)), 'faulty-shade.html: email in claude:search found (#63)');
ok(refs(fcp, 27).some((x) => x.status !== 'PASS'), 'faulty-shade.html: missing assertive live region flagged (#27)');
ok(refs(fcp, 38).some((x) => x.status !== 'PASS') || refs(fcp, 35).some((x) => x.status !== 'PASS'), 'faulty-shade.html: touch-action:none / 100vh flagged (#38/#35)');
const sf = path.join(PC, 'evals', 'files', 'story-faults.html');
const sfHtml = fs.readFileSync(sf, 'utf8');
ok(/stationmaster did it/.test(sfHtml) && /\?!/.test(sfHtml) && /Genius!/.test(sfHtml), 'story-faults.html: planted spoiler, "?!" hook and "Genius!" are present for the story lens');
ok(node(S('engine-test.mjs'), [sf]).status === 0, 'story-faults.html: still a working page (the faults are judgement calls, not crashes)');

// ---- 6. optional emulator pass
if (ports) {
  const r = node(S('emu-qa.mjs'), [T, '--ports', ports], 900000);
  ok(r.status === 0, 'template: emu-qa matrix PASS');
  const w = node(S('emu-qa.mjs'), [T, '--ports', ports, '--steps', path.join(PA, 'assets', 'qa-steps-win.js'), '--steps-as', 'owner,anon', '--widths', '390', '--themes', 'light'], 900000);
  ok(w.status === 0, 'template: win path as owner and anon PASS');
} else console.log('(no --ports: emulator checks skipped)');

console.log(`\n${fails ? 'CHEAP CHECKS FAIL (' + fails + ')' : 'CHEAP CHECKS PASS'}`);
process.exit(fails ? 1 : 0);
