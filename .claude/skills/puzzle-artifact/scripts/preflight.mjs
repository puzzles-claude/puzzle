#!/usr/bin/env node
// preflight.mjs: every automated gate in one go, before the critic pass and before publishing.
//   node preflight.mjs <page.html> [--ports A,B] [--steps smoke|none|steps.js]
// Runs build-page --check, check-page, name-lint, meta-check, engine-test, and (with --ports) emu-qa. Prints each tool's
// FAIL/WARN/REVIEW lines and one combined verdict. Exit 0 only if no tool failed.
// Core 0.2.0 passes check 58 (a WARN: its inline block is 159.9 KiB, over the 150 KiB warning line). Kit blocks
// (pz-story, pz-words, pz-sound, pz-codes, pz-canvas) are checked like the core and count in the game part. Never
// hand-edit the core or a kit to get under a budget; rebuild with build-page.mjs.
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const args = process.argv.slice(2);
const opt = (k) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : null; };
const page = args.find((a, i) => !a.startsWith('--') && !['--ports', '--steps'].includes(args[i - 1]));
if (!page) { console.error('usage: node preflight.mjs <page.html> [--ports A,B] [--steps smoke|none|file.js]'); process.exit(2); }
const runs = [['build-page.mjs', page, '--check'], ['check-page.mjs', page], ['name-lint.mjs', page], ['meta-check.mjs', page], ['engine-test.mjs', page]];
if (opt('--ports')) runs.push(['emu-qa.mjs', page, '--ports', opt('--ports'), ...(opt('--steps') ? ['--steps', opt('--steps')] : [])]);
else console.log('(no --ports: skipping the emulator; a page is not done until emu-qa passes)\n');
const results = [];
for (const [script, ...a] of runs) {
  const r = spawnSync(process.execPath, [path.join(HERE, script), ...a], { encoding: 'utf8', timeout: 900000 });
  const lines = (r.stdout + r.stderr).split('\n');
  const keep = lines.filter((l) => /^\[(FAIL|WARN|REVIEW)\]|^VERDICT|^STALE|^OK:|^\s+\/opt\/.*\.png$|^report:/.test(l));
  console.log(`== ${script} (exit ${r.status})`);
  console.log(keep.join('\n') + '\n');
  results.push({ script, status: r.status });
}
const failed = results.filter((r) => r.status !== 0);
console.log(`PREFLIGHT: ${failed.length ? 'FAIL (' + failed.map((r) => r.script).join(', ') + ')' : 'PASS'}`);
process.exit(failed.length ? 1 : 0);
