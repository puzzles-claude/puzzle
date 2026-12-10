'use strict';
/* pipeline.js: pre-publish gate for one puzzle page. Budget: 120 s wall time.
 *   node pipeline.js [page.html]
 * Stages run in order and stop at the first failure (fail fast: cheap checks first).
 */
const { spawnSync } = require('child_process');
const path = require('path');

const page = path.resolve(process.argv[2] || path.join(__dirname, 'puzzle.html'));
const BUDGET_MS = 120000;
const stages = [
  ['engine tests (node:test + fast-check)', process.execPath, ['--test', '--test-reporter=dot', path.join(__dirname, 'gen.test.js')], { PUZZLE_HTML: page }],
  ['browser QA (Playwright + axe + pixelmatch)', process.execPath, [path.join(__dirname, 'qa.js'), page], {}],
];

const t0 = Date.now();
const summary = [];
let ok = true;
for (const [name, cmd, args, env] of stages) {
  const t = Date.now();
  const r = spawnSync(cmd, args, { cwd: __dirname, env: { ...process.env, ...env }, encoding: 'utf8', timeout: BUDGET_MS });
  const ms = Date.now() - t;
  const pass = r.status === 0;
  summary.push({ stage: name, pass, ms });
  process.stdout.write(`${pass ? 'PASS' : 'FAIL'} ${name} (${ms} ms)\n`);
  if (!pass) { process.stdout.write((r.stdout || '').slice(-4000) + (r.stderr || '').slice(-2000) + '\n'); ok = false; break; }
}
const total = Date.now() - t0;
if (total > BUDGET_MS) ok = false;
process.stdout.write(JSON.stringify({ ok, totalMs: total, budgetMs: BUDGET_MS, summary }) + '\n');
process.exit(ok ? 0 : 1);
