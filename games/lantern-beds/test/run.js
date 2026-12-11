// Lantern Beds: every Node test for engine.js and content.js, with a pass/fail summary. Exit 0 = all passed.
//   node games/lantern-beds/test/run.js                 default run (about a minute)
//   node games/lantern-beds/test/run.js --slow          1,000 seeds per lane, 400 hint players per lane
//   node games/lantern-beds/test/run.js --write-goldens rebuild Engine GOLDEN (only after a GEN bump)
//   --no-browser skips the Chromium golden check; --only=a,b runs some groups. Searches are capped by counts, not time.
'use strict';
const fs = require('fs'), path = require('path'), zlib = require('zlib'), cp = require('child_process');
const ROOT = path.resolve(__dirname, '../../..'), HERE = path.resolve(__dirname, '..');
for (const f of ['rng', 'config', 'theme', 'state']) require(path.join(ROOT, 'core/src', f + '.js'));
const PZ = globalThis.PZ;
const ENGINE_FILE = path.join(HERE, 'engine.js'), CONTENT_FILE = path.join(HERE, 'content.js');
let E = require(ENGINE_FILE);
const { CONFIG } = require(CONTENT_FILE);
const args = process.argv.slice(2), SLOW = args.includes('--slow'), WRITE = args.includes('--write-goldens');
const ONLY = (args.find((a) => a.startsWith('--only=')) || '').slice(7).split(',').filter(Boolean);
const optional = (p) => { try { return require(p); } catch (e) { return null; } };
const S = optional(path.join(ROOT, 'research/algorithms/shading-region/starbattle.js')); // research originals (parity)
const K = optional(path.join(ROOT, 'research/synthesis/gap-2/lantern-kit.js'));

// ---------------------------------------------------------------- harness
const now = () => Number(process.hrtime.bigint()) / 1e6;
const q = (xs, p) => { const s = xs.slice().sort((a, b) => a - b); return s.length ? s[Math.min(s.length - 1, Math.floor(p * s.length))] : NaN; };
const f1 = (x) => (Number.isFinite(x) ? x.toFixed(1) : '-');
const groups = [];
let G = null;
function ok(cond, name, detail) {
  G.n++;
  if (cond) G.pass++; else { G.fail++; G.failures.push(name + (detail != null ? ' :: ' + String(detail).slice(0, 400) : '')); }
  return !!cond;
}
const info = (line) => G.info.push(line);
async function group(id, title, fn) {
  if (ONLY.length && !ONLY.includes(id)) return;
  G = { id, title, n: 0, pass: 0, fail: 0, failures: [], info: [], ms: 0 };
  groups.push(G);
  const t0 = now();
  try { await fn(); } catch (e) { ok(false, 'threw', e && e.stack); }
  G.ms = now() - t0;
  console.log(`\n== ${id}: ${title}  [${G.pass}/${G.n} passed, ${(G.ms / 1000).toFixed(1)} s]`);
  for (const l of G.info) console.log('   ' + l);
  for (const l of G.failures.slice(0, 12)) console.log('   FAIL ' + l);
  if (G.failures.length > 12) console.log(`   ... ${G.failures.length - 12} more failures`);
}
const rngOf = (...parts) => PZ.rng.create(PZ.rng.seed('lantern-beds', 1, 'test', ...parts));
const clone = (x) => JSON.parse(JSON.stringify(x));
const cellsOf = (n, sol) => Array.from(sol, (x, y) => y * n + x);
const laneById = (id) => E.LANES.find((l) => l.id === id);

// Independent checkers (written apart from the engine): brute-force solution enumeration and a rule check.
function bruteSolutions(n, regions, givens) {
  const out = [], pos = new Int8Array(n), col = new Uint8Array(n), bed = new Uint8Array(n);
  const lit = (givens && givens.lit) || [], dots = new Set((givens && givens.dots) || []);
  (function rec(y) {
    if (y === n) {
      if (lit.every((c) => pos[(c / n) | 0] === c % n)) out.push(Array.from(pos));
      return;
    }
    for (let x = 0; x < n; x++) {
      const g = regions[y * n + x];
      if (col[x] || bed[g] || dots.has(y * n + x) || (y && Math.abs(pos[y - 1] - x) < 2)) continue;
      col[x] = bed[g] = 1; pos[y] = x; rec(y + 1); col[x] = bed[g] = 0;
    }
  })(0);
  return out;
}
function randomPartition(n, rng) { // n random seeds grown at random: no planted solution, often 0 solutions
  const r = new Int8Array(n * n).fill(-1);
  rng.sample(Array.from({ length: n * n }, (_, i) => i), n).forEach((c, g) => { r[c] = g; });
  let left = n * n - n;
  while (left > 0) {
    const c = rng.int(n * n);
    if (r[c] >= 0) continue;
    const y = (c / n) | 0, x = c % n, nb = [];
    for (const [dy, dx] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const yy = y + dy, xx = x + dx; if (yy >= 0 && yy < n && xx >= 0 && xx < n && r[yy * n + xx] >= 0) nb.push(r[yy * n + xx]); }
    if (!nb.length) continue;
    r[c] = nb[rng.int(nb.length)]; left--;
  }
  return r;
}
function independentClosureContradicts(n, regions, cand, star, trial) { // own T1+T2 fixpoint, apart from the engine
  const N = n * n, cnd = cand.slice(), st = star.slice(), units = [];
  for (let y = 0; y < n; y++) units.push([...Array(n)].map((_, x) => y * n + x));
  for (let x = 0; x < n; x++) units.push([...Array(n)].map((_, y) => y * n + x));
  for (let g = 0; g < n; g++) units.push([]);
  for (let i = 0; i < N; i++) units[2 * n + regions[i]].push(i);
  const keyOf = (c) => [(c / n) | 0, n + (c % n), 2 * n + regions[c]];
  const lantern = (c) => {
    st[c] = 1; cnd[c] = 0;
    for (let i = 0; i < N; i++) if (keyOf(i).some((u) => keyOf(c).includes(u)) || (Math.abs(((i / n) | 0) - ((c / n) | 0)) <= 1 && Math.abs((i % n) - (c % n)) <= 1)) cnd[i] = 0;
  };
  lantern(trial);
  for (;;) {
    let changed = false;
    for (const u of units) {
      if (u.some((c) => st[c])) continue;
      const cs = u.filter((c) => cnd[c]);
      if (!cs.length) return true;
      if (cs.length === 1) { lantern(cs[0]); changed = true; continue; }
      for (let k = 0; k < 3; k++) {
        const t = keyOf(cs[0])[k];
        if (!cs.every((c) => keyOf(c)[k] === t)) continue;
        for (const c of units[t]) if (cnd[c] && !cs.includes(c)) { cnd[c] = 0; changed = true; }
      }
    }
    if (!changed) return units.some((u) => !u.some((c) => st[c]) && !u.some((c) => cnd[c]));
  }
}
function lintProgression(levels, rules) { // research/design/puzzle-design-theory.md §7, verbatim logic
  const { prereq = [], coreq = [], maxNew = 1, minReuse = 2 } = rules;
  const introducedAt = new Map(), issues = [];
  levels.forEach((lv, i) => {
    const fresh = lv.uses.filter((c) => !introducedAt.has(c));
    if (!lv.idea) issues.push(`${lv.id}: no one-sentence idea`);
    if (fresh.length > maxNew) issues.push(`${lv.id}: introduces ${fresh.length} concepts at once (${fresh.join(', ')})`);
    if (fresh.length && lv.purpose !== 'teach') issues.push(`${lv.id}: new concept '${fresh[0]}' in a level marked '${lv.purpose}'`);
    for (const [a, b] of prereq) if (fresh.includes(b) && !introducedAt.has(a)) issues.push(`${lv.id}: '${b}' comes before its prerequisite '${a}'`);
    for (const [a, b] of coreq) if (lv.uses.includes(b) && !lv.uses.includes(a)) issues.push(`${lv.id}: '${b}' without its corequisite '${a}'`);
    fresh.forEach((c) => introducedAt.set(c, i));
  });
  for (const [c, i] of introducedAt) {
    const reuse = levels.slice(i + 1).filter((l) => l.uses.includes(c)).length;
    if (reuse < minReuse) issues.push(`'${c}' (from ${levels[i].id}) is reused in only ${reuse} later level(s)`);
  }
  return issues;
}

// Boards shared by several groups: practice boards per lane (seeded exactly as the page seeds them).
const PER_LANE = SLOW ? 1000 : 200;
const laneBoards = {};
function boardsFor(id, count) {
  laneBoards[id] = laneBoards[id] || [];
  const list = laneBoards[id];
  for (let i = list.length + 1; list.length < count; i++) {
    const t0 = now(), p = E.generate(PZ.rng.create(E.practiceSeed(PZ.rng, id, i)), { lane: id });
    list.push({ p, ms: now() - t0, seed: E.practiceSeed(PZ.rng, id, i) });
  }
  return list.slice(0, count);
}

// The goldens: PZ.rng.create(seed) -> beds. Daily seeds rebuild through Engine.dailyBoard with default rules.
const GOLDEN_SEEDS = [
  ...['relaxed', 'standard', 'tricky', 'expert'].map((l) => E.practiceSeed(PZ.rng, l, 1)),
  E.practiceSeed(PZ.rng, 'expert', 2),
  ...['2027-01-04', '2027-01-06', '2027-01-08', '2027-01-10'].map((k) => PZ.rng.daily.seed(E.APP, E.GEN, k)),
];
function goldenBoard(Eng, R, seed) {
  const [, , kind, a, b] = seed.split(':');
  return kind === 'daily' ? Eng.dailyBoard(R, a, {}).puzzle : Eng.generate(R.create(seed), { lane: b });
}

(async function main() {
  const T0 = now();
  if (WRITE) {
    const map = {};
    for (const s of GOLDEN_SEEDS) map[s] = goldenBoard(E, PZ.rng, s).beds;
    const body = 'const GOLDEN = {\n' + Object.entries(map).map(([k, v]) => `    '${k}': '${v}',`).join('\n') + '\n  };';
    const src = fs.readFileSync(ENGINE_FILE, 'utf8'), next = src.replace(/const GOLDEN = \{[^}]*\};/, () => body);
    fs.writeFileSync(ENGINE_FILE, next);
    console.log(next === src ? 'GOLDEN unchanged' : 'GOLDEN written: ' + Object.keys(map).length + ' seeds');
    delete require.cache[require.resolve(ENGINE_FILE)];
    E = require(ENGINE_FILE);
  }

  // ============================================================== config: SPEC, fault fixtures, named messages
  await group('config', 'CONFIG against Engine.SPEC: clean, and every broken CONFIG named with its path and a fix', () => {
    const t0 = now(), v = PZ.config.check(CONFIG, E.SPEC), ms = now() - t0;
    ok(v.errors.length === 0, 'shipped CONFIG has no errors', v.errors.join(' | '));
    ok(v.warnings.length === 0, 'shipped CONFIG has no warnings', v.warnings.join(' | '));
    info(`PZ.config.check(CONFIG, Engine.SPEC): ${v.errors.length} errors, ${v.warnings.length} warnings, ${f1(ms)} ms`);
    const content = (c) => Object.values(c).find((x) => Array.isArray(x) && x.length && typeof x[0] === 'object');
    const engineTestFaults = [ // the nine fixtures engine-test.mjs runs, same mutations
      ['text replaced by a number', (c) => { c.text = 5; }, 'errors'],
      ['text missing', (c) => { delete c.text; }, 'errors'],
      ['misspelt top-level key', (c) => { c.theem = {}; }, 'warnings'],
      ['lang not a language code', (c) => { c.lang = 'English language'; }, 'errors'],
      ['first whole-number rule far out of range', (c) => { const k = Object.keys(c.rules).find((x) => typeof c.rules[x] === 'number'); c.rules[k] = 99999; }, 'errors'],
      ['content id with spaces and capitals', (c) => { content(c)[0].id = 'Bad Id!'; }, 'errors'],
      ['content entry duplicated', (c) => { const a = content(c); a.push(clone(a[0])); }, 'errors'],
      ['content entry emptied', (c) => { content(c)[0] = {}; }, 'errors'],
      ['a theme colour that is not a colour', (c) => { c.theme.light = { bg: 'blue-ish' }; }, 'errors'],
    ];
    for (const [name, mutate, kind] of engineTestFaults) {
      const c = clone(CONFIG); mutate(c);
      let r;
      try { r = PZ.config.check(c, E.SPEC); } catch (e) { ok(false, `fault "${name}" threw`, e.message); continue; }
      const msgs = r[kind];
      ok(msgs.length && msgs.every((m) => m.startsWith('CONFIG')), `fault "${name}" reported with a CONFIG path`, msgs.join(' | '));
      info(`engine-test fault ${name.padEnd(42)} -> ${msgs[0]}`);
    }
    // Named content errors: [name, mutate, expected message (exact string or RegExp)]
    const named = [
      ['ambiguous garden', (c) => { c.puzzles[1].beds = 'aabb/aabb/ccdd/ccdd'; delete c.puzzles[1].tier; }, 'CONFIG.puzzles[1].beds has 2 solutions. Fix: move row 1, column 2 from bed a to bed b.'],
      ['garden with no solution', (c) => { c.puzzles[1].beds = 'abcc/dccc/cccc/cccc'; }, /^CONFIG\.puzzles\[1\]\.beds has no solution\. /],
      ['tier that does not match', (c) => { c.puzzles[3].tier = 3; }, /^CONFIG\.puzzles\[3\]\.beds is graded T2, outside T3\. .* Or set tier: 2\.$/],
      ['garden repeated turned round', (c) => { c.puzzles.push({ id: 'again', name: 'Again', beds: 'bbaaa/bbbaa/bdbac/bbecc/eeecc' }); }, 'CONFIG.puzzles has the same garden twice, at puzzles[0] and puzzles[5] (turned or mirrored counts too). Fix: change or remove one.'],
      ['tier set but the garden is harder', (c) => { c.puzzles[1].beds = 'aabb/aabb/ccdd/ccdd'; }, 'CONFIG.puzzles[1].beds has 2 solutions. Fix: move row 1, column 2 from bed a to bed b. It is then graded T3. Then set tier: 3.'],
      ['bed split in two', (c) => { c.puzzles[1].beds = 'abab/abab/ccdd/ccdd'; }, 'CONFIG.puzzles[1].beds splits bed a into 2 pieces. Each bed must be one connected piece.'],
      ['ragged rows', (c) => { c.puzzles[1].beds = 'aabb/aab/ccdd/ccdd'; }, 'CONFIG.puzzles[1].beds has 4 rows, so every row needs 4 squares. Row 2 has 3.'],
      ['touching givens', (c) => { c.puzzles[0].givens = '....*/...*./...../*..../..*..'; }, /^CONFIG\.puzzles\[0\]\.givens has (touching lanterns|two lanterns)/],
      ['givens of the wrong shape', (c) => { c.puzzles[0].givens = '....*/...../...*./*....'; }, 'CONFIG.puzzles[0].givens must have the same shape as beds: 5 rows of 5 squares.'],
      ['lane nothing reaches', (c) => { c.rules.lanes[0] = { id: 'relaxed', size: 10, tiers: [1, 1] }; }, 'CONFIG.rules.lanes[0] asks for T1 at size 10, which the generator never reaches. Fix: use tiers T2–T5 at this size, or a smaller size.'],
      ['lane too rare for its maxTries', (c) => { c.rules.lanes[2] = { id: 'tricky', size: 9, tiers: [1, 2], maxTries: 200 }; }, /^CONFIG\.rules\.lanes\[2\] lands in T1–T2 at size 9 on about 9 attempts in 1,000, so maxTries 200 often misses\. Fix: set maxTries: \d+ or more, or widen tiers\.$/],
      ['tiers backwards', (c) => { c.rules.lanes[0].tiers = [2, 1]; }, 'CONFIG.rules.lanes[0].tiers must go from easier to harder, like [1, 2].'],
      ['practice-only lane on a weekday', (c) => { c.rules.week.fri = 'expert'; }, 'CONFIG.rules.week has fri: "expert", a practice-only lane. Fix: use a lane without practiceOnly.'],
      ['unknown lane on a weekday', (c) => { c.rules.week.mon = 'easy'; }, 'CONFIG.rules.week has mon: "easy", which is not a lane. Fix: use one of "relaxed", "standard", "tricky", "expert".'],
      ['lane without a name', (c) => { c.rules.lanes.push({ id: 'night', size: 7, tiers: [2, 3] }); }, 'CONFIG.text.lanes has no name for lane "night". Fix: add night: "…".'],
      ['not a real date', (c) => { c.rules.dailyStart = '2027-02-30'; }, 'CONFIG.rules.dailyStart is not a real date. Fix: use YYYY-MM-DD.'],
      ['hint loses a slot', (c) => { c.text.hint.single = '{Unit} has only one free square left.'; }, 'CONFIG.text.hint.single must keep {spot}.'],
      ['text with a slot it cannot fill', (c) => { c.text.status = '{lit} of {n} lanterns lit by {name}'; }, 'CONFIG.text.status has {name}, which this text cannot fill. Use {lit}, {n}.'],
      ['rule text too long', (c) => { c.text.rule = 'word '.repeat(130).trim(); }, 'CONFIG.text.rule is 130 words; the limit is 120. Fix: cut 10 words.'],
      ['note over 90 characters', (c) => { c.notebook.notes[0].b = 'By the last lantern, every single one of them is white and wide open.'; }, /^CONFIG\.notebook\.notes\[0\] is \d+ characters with both halves; the limit is 90\. Fix: cut \d+ characters\.$/],
      ['note with a link', (c) => { c.notebook.notes[1].a = 'See https://example.com tonight.'; }, 'CONFIG.notebook.notes[1].a must not hold a link or HTML. Fix: plain words only.'],
      ['tutorial line over 90 characters', (c) => { c.notebook.tutorials[1] = 'Her moth trap still sits by the shed, under a sack, where the nettles grow tall and nobody goes.'; }, 'CONFIG.notebook.tutorials[1] must be text of 1 to 90 characters. It is "Her moth trap still sits by the shed, un…".'],
      ['hook over 12 words', (c) => { c.notebook.hook = 'A b c d e f g h i j k l m.'; }, 'CONFIG.notebook.hook is more than 12 words. Fix: shorten it.'],
      ['tally over 24 characters', (c) => { c.notebook.notes[2].tally = '119 moths of 31 kinds, a record'; }, 'CONFIG.notebook.notes[2].tally must be text of at most 24 characters. It is "119 moths of 31 kinds, a record".'],
      ['tally with a link', (c) => { c.notebook.notes[2].tally = 'www.moths.example'; }, 'CONFIG.notebook.notes[2].tally must not hold a link or HTML. Fix: plain words only.'],
      ['colour name the page does not use', (c) => { c.theme.light = { lanternGlow: '#ffcc00' }; }, 'CONFIG.theme.light has "lanternGlow", which is not a colour name this page uses (see PZ.theme.TOKENS).'],
      ['token name in camelCase', (c) => { c.theme.dark = { region1: '#554e25' }; }, 'CONFIG.theme.dark has "region1", which is not a colour name this page uses (see PZ.theme.TOKENS). Fix: write "region-1".'],
      ['theme input that is not a colour', (c) => { c.theme.band = 'night umber'; }, 'CONFIG.theme.band must be a colour like "#3a7bd5". It is "night umber".'],
      ['radius past core\'s 30', (c) => { c.theme.radius = 31; }, 'CONFIG.theme.radius must be a whole number from 0 to 30. It is 31.'],
      ['UI text loses a slot', (c) => { c.text.ui.meter = '{lit} lanterns'; }, 'CONFIG.text.ui.meter must keep {n}.'],
      ['UI text with a slot it cannot fill', (c) => { c.text.ui.kickerCode = "A friend's garden · {size} · {lane}"; }, 'CONFIG.text.ui.kickerCode has {lane}, which this text cannot fill. Use {size}.'],
      ['UI text missing', (c) => { delete c.text.ui.logColophon; }, /^CONFIG\.text\.ui\.logColophon is missing\. /],
    ];
    for (const [name, mutate, want] of named) {
      const c = clone(CONFIG); mutate(c);
      let r;
      try { r = PZ.config.check(c, E.SPEC); } catch (e) { ok(false, `named "${name}" threw`, e.stack); continue; }
      const m = r.errors[0] || '(no error)';
      ok(r.errors.length >= 1 && (want instanceof RegExp ? want.test(m) : m === want), `named "${name}"`, m);
      info(`named ${name.padEnd(36)} -> ${m}`);
    }
    // E1: the notes live in notebook. A top-level story key would make the page build add PZ.story (18.6 KiB).
    ok(E.SPEC.notebook && !E.SPEC.story && CONFIG.notebook && !('story' in CONFIG), 'E1: SPEC and CONFIG use notebook, never a top-level story key');
    const pageLib = path.join(ROOT, '.claude/skills/puzzle-artifact/scripts/lib/page.mjs');
    if (fs.existsSync(pageLib)) {
      const has = cp.spawnSync(process.execPath, ['--input-type=module', '-e', `import { configHasStory } from ${JSON.stringify(pageLib)}; import fs from 'fs'; console.log(configHasStory(fs.readFileSync(${JSON.stringify(CONTENT_FILE)}, 'utf8')))`], { encoding: 'utf8', timeout: 60000 });
      ok(has.stdout.trim() === 'false', 'E1: the page build sees no story in content.js (configHasStory false, so no pz-story block)', has.stdout + has.stderr);
    } else info('scripts/lib/page.mjs not found: configHasStory check skipped');
    const oldKey = clone(CONFIG); oldKey.story = clone(CONFIG.notebook); delete oldKey.notebook;
    ok(PZ.config.check(oldKey, E.SPEC).warnings.includes('CONFIG.story is not a setting this game reads. Fix: delete it, or check its spelling.'), 'E1: an old story key is named as unread, so a remix that brings it back is told');
    // E2: the tally is optional
    const noTally = clone(CONFIG); delete noTally.notebook.notes[0].tally;
    const nt = PZ.config.check(noTally, E.SPEC);
    ok(nt.errors.length === 0 && nt.warnings.length === 0 && nt.value.notebook.notes[0].tally === undefined, 'E2: a note without a tally is fine', nt.errors.join(' | '));
    // E3: the five world inputs and core 0.2 colour forms (hex, oklch) in theme and in light/dark, inputs as mode keys
    const th = clone(CONFIG);
    Object.assign(th.theme, { band: '#2f1506', glow: '#d8d1ff', radius: 30, light: Object.assign({}, th.theme.light, { glow: 'oklch(.8 .1 290)', 'ink-muted': '#5a4a40', fill: '#2b283c' }) });
    const tv = PZ.config.check(th, E.SPEC);
    ok(tv.errors.length === 0 && tv.warnings.length === 0, 'E3: hex and oklch inputs, input names and token names in light/dark, radius 30 all pass', tv.errors.concat(tv.warnings).join(' | '));
    ok(['band', 'tile', 'ink', 'fill', 'glow'].every((k) => E.SPEC.theme.props[k] && E.SPEC.theme.props[k].type === 'color') && E.SPEC.theme.props.radius.max === 30, 'E3: SPEC.theme has band, tile, ink, fill and glow as colours, radius 0-30 as in core');
    // E3: the shipped world through core's palette: no notes, a clean audit, ink 7:1 on every bed in both modes
    const T = PZ.theme, cv = PZ.config.check(CONFIG, E.SPEC).value.theme, inputs = {};
    for (const k of T.INPUTS) inputs[k] = cv[k];
    const pal = T.palette({ inputs, world: { light: cv.light, dark: cv.dark }, regions: 4, ground: cv.ground });
    const inkOn = (m) => [1, 2, 3, 4].map((k) => T.contrast(pal[m].ink, pal[m]['region-' + k]));
    ok(pal.notes.length === 0 && pal.audit.ok, 'E3: the shipped theme gives core 0 notes and a clean audit (regions: 4)', pal.notes.concat(pal.audit.failures.map((f) => f.mode + ' ' + f.pair)).join(' | '));
    ok(Math.min(...inkOn('light')) >= 7 && Math.min(...inkOn('dark')) >= 7, 'E3: ink clears 7:1 on every bed tint, light and dark', inkOn('light').concat(inkOn('dark')).map((x) => x.toFixed(1)).join(' '));
    ok([1, 2, 3, 4].every((k) => pal.dark['region-' + k] === cv.dark['region-' + k]) && !Object.keys(cv.light || {}).length, 'E3: core keeps the four dark bed tints exactly as given; no light tints (the board is a night garden in both modes)');
    info(`theme: ink on beds light ${inkOn('light').map((x) => x.toFixed(1)).join('/')}, dark ${inkOn('dark').map((x) => x.toFixed(1)).join('/')}; glow ${pal.inputs.glow}; dark fill ${pal.dark.fill}`);
    // E4: every J8 key is in Engine.TEXT.ui, one line each, and the shipped words fill their slots
    const ui = CONFIG.text.ui, keys = Object.keys(E.TEXT.ui);
    ok(keys.length === 60 && keys.every((k) => typeof ui[k] === 'string') && Object.keys(ui).every((k) => keys.includes(k)), 'E4: Engine.TEXT.ui and CONFIG.text.ui have the same 60 keys (30 from J8, 30 the page added; statLanterns went in round 4)', keys.length);
    const filled = [E.fill(ui.meter, { lit: 4, n: 7 }), E.fill(ui.kickerDaily, { n: 4, lane: CONFIG.text.lanes.standard }), E.fill(ui.kickerTutorial, { name: 'First light', i: 1, count: 5 }),
      E.fill(ui.morningTally, { tally: CONFIG.notebook.notes[3].tally }), E.fill(ui.logColophon, { done: 4, total: 35 }), E.fill(ui.kickerCode, { size: '9×9' })];
    ok(filled.join('|') === "4 of 7 lanterns|Night 4 · Warm night|First light · 1 of 5|Morning: 24 moths, 11 kinds|Trap: Gran's, since 1974 · Book: ink and pencil · Nights: 4 of 35|A friend's garden · 9×9", 'E4: the UI templates fill as the brief shows them', filled.join(' | '));
    const src = fs.readFileSync(ENGINE_FILE, 'utf8'), block = src.slice(src.indexOf('    ui: {'), src.indexOf('\n    },', src.indexOf('    ui: {')));
    ok(keys.every((k) => new RegExp('^      ' + k + ": '[a-z ]*',$", 'm').test(block)), 'E4: each UI key sits on its own line in Engine.TEXT');
  });

  // ============================================================== selfTest
  await group('selftest', 'Engine.selfTest(config, PZ): every proof passes, under 1 s, the same twice', () => {
    const v = PZ.config.check(CONFIG, E.SPEC).value;
    delete require.cache[require.resolve(ENGINE_FILE)];
    const fresh = require(ENGINE_FILE); // a cold engine: no pool cache
    let t0 = now();
    const a = fresh.selfTest(v, PZ), cold = now() - t0;
    t0 = now();
    const b = E.selfTest(v, PZ), warm = now() - t0;
    for (const r of a) ok(r.ok, `#${r.ref} ${r.name}`, r.detail);
    ok(cold < 1000, 'selfTest runs in under 1 s from cold', f1(cold) + ' ms');
    ok(JSON.stringify(a) === JSON.stringify(b), 'two runs give identical results');
    ok(a.length >= 25, 'selfTest covers at least 25 proofs', a.length);
    info(`${a.length} proofs, ${a.filter((r) => r.ok).length} ok; cold ${f1(cold)} ms, warm ${f1(warm)} ms (Node; engine-test.mjs runs it in node:vm)`);
  });

  // ============================================================== parity with the research originals
  await group('parity', 'the vendored solver and generator equal the research originals', () => {
    if (!S || !K) { info('research files not found: skipped (they are not shipped)'); return; }
    let boards = 0, solvedSame = 0;
    const check = (n, regions, label) => {
      const h = S.humanSolve(n, regions), t = E.traceSolve(n, regions), k = K.traceSolve(n, regions);
      boards++;
      const same = t.solved === h.solved && !!t.contradiction === !!h.contradiction && t.maxTier === h.maxTier &&
        JSON.stringify(t.tierCounts) === JSON.stringify(h.tierCounts) && (!h.solved || Array.from(t.star).join() === Array.from(h.star).join()) &&
        JSON.stringify(t.steps.map((s) => [s.technique, s.unit, s.cells, s.eliminations])) === JSON.stringify(k.steps.map((s) => [s.technique, s.unit, s.cells, s.eliminations]));
      if (same) solvedSame++;
      else ok(false, 'trace differs from research on ' + label);
      const fast = E.traceSolve(n, regions, { record: false });
      if (fast.solved !== t.solved || fast.maxTier !== t.maxTier || fast.tierCounts.join() !== t.tierCounts.join()) ok(false, 'record:false differs on ' + label);
    };
    for (let i = 0; i < 500; i++) { const n = 5 + (i % 6), g = S.generate(n, rngOf('gen', i)); check(n, g.regions, 'gen ' + i); }
    for (let i = 0; i < 300; i++) { const n = 5 + (i % 5), r = rngOf('loose', i), p = S.randomStars(n, r); if (p) check(n, S.growRegions(n, p, r), 'loose ' + i); }
    for (let i = 0; i < 200; i++) { const n = 5 + (i % 4); check(n, randomPartition(n, rngOf('wild', i)), 'wild ' + i); }
    ok(solvedSame === boards, `traceSolve == research humanSolve and lantern-kit trace on ${boards} boards (generated, unrepaired, random)`, `${solvedSame}/${boards}`);
    // generator: same seed, same rng draws -> the same garden (Engine relabels beds in reading order)
    let same = 0, total = 0;
    for (const lane of E.LANES) for (let i = 1; i <= 40; i++) {
      const seed = E.practiceSeed(PZ.rng, lane.id, i);
      const g = S.generate(lane.size, PZ.rng.create(seed), { minTier: lane.tiers[0], maxTier: lane.tiers[1], maxTries: lane.maxTries });
      const p = E.generate(PZ.rng.create(seed), { lane: lane.id });
      total++;
      if (g && p.source === 'generated' && p.beds === E.formatBeds(lane.size, E.relabel(lane.size, g.regions)) && p.solution.join() === Array.from(g.solution).join() && p.attempts === g.attempts) same++;
    }
    ok(same === total, `Engine.generate == research generate (beds, solution, attempts) on ${total} practice seeds across the four lanes`, `${same}/${total}`);
    info(`trace parity ${solvedSame}/${boards}; generator parity ${same}/${total}`);
  });

  // ============================================================== replay soundness
  const techCount = {};
  await group('replay', 'every traced step is sound and its stated reason re-checks; trials confirmed independently', () => {
    const boards = [];
    for (const lane of E.LANES) for (const { p } of boardsFor(lane.id, 100)) boards.push(p);
    for (let i = 0; i < 120; i++) { const n = 5 + (i % 6), a = (() => { const r = rngOf('replay', i); for (let k = 0; k < 400; k++) { const x = E.attempt(n, r); if (x) return x; } return null; })(); if (a) boards.push({ n, regions: a.regions, solution: a.pos }); }
    let bad = 0;
    for (const b of boards) {
      const { n, regions, solution } = b, N = n * n, sol = new Set(cellsOf(n, solution));
      const t = E.traceSolve(n, regions);
      if (!ok(t.solved, 'board solves', n)) continue;
      const cand = new Uint8Array(N).fill(1), star = new Uint8Array(N), units = [];
      for (let y = 0; y < n; y++) units.push([...Array(n)].map((_, x) => y * n + x));
      for (let x = 0; x < n; x++) units.push([...Array(n)].map((_, y) => y * n + x));
      for (let g = 0; g < n; g++) units.push([]);
      for (let i = 0; i < N; i++) units[2 * n + regions[i]].push(i);
      const cs = (u) => units[u].filter((c) => cand[c]);
      const sees = (a, c) => a !== c && (((a / n) | 0) === ((c / n) | 0) || a % n === c % n || regions[a] === regions[c] || (Math.abs(((a / n) | 0) - ((c / n) | 0)) <= 1 && Math.abs((a % n) - (c % n)) <= 1));
      const sorted = (xs) => xs.slice().sort((a, b) => a - b).join();
      for (const s of t.steps) {
        techCount[s.technique] = (techCount[s.technique] || 0) + 1;
        let good = s.placements.every((c) => sol.has(c)) && s.eliminations.every((c) => !sol.has(c));
        if (s.technique === 'single') good = good && sorted(cs(s.unit)) === sorted(s.cells);
        if (s.technique === 'confine') { const c0 = cs(s.unit); good = good && sorted(c0) === sorted(s.cells) && c0.every((c) => units[s.target].includes(c)) && sorted(cs(s.target).filter((c) => !c0.includes(c))) === sorted(s.eliminations); }
        if (s.technique === 'attack') { const c0 = cs(s.unit); good = good && cand[s.trial] && c0.length && c0.every((c) => sees(s.trial, c)) && !units[s.unit].includes(s.trial); }
        if (s.technique === 'pigeonhole') { const mine = new Set(s.units.flatMap(cs)); good = good && s.units.length === s.targets.length && [...mine].every((c) => s.targets.some((u) => units[u].includes(c))) && sorted([...new Set(s.targets.flatMap(cs).filter((c) => !mine.has(c)))]) === sorted(s.eliminations); }
        if (s.technique === 'trial') good = good && cand[s.trial] && independentClosureContradicts(n, regions, cand, star, s.trial) && s.emptied >= 0 && s.chain.length >= 1;
        if (!good) { bad++; ok(false, `step ${s.index} (${s.technique}) unsound on a ${n}x${n} board`); }
        for (const c of s.placements) { star[c] = 1; cand[c] = 0; }
        for (const c of s.eliminations) cand[c] = 0;
      }
      ok(sorted([...star.keys()].filter((i) => star[i])) === sorted([...sol]), 'replay ends on the solution');
    }
    ok(['single', 'confine', 'attack', 'pigeonhole', 'trial'].every((k) => techCount[k] > 0), 'every technique is exercised', JSON.stringify(techCount));
    info(`${boards.length} boards, ${Object.values(techCount).reduce((a, b) => a + b, 0)} atomic steps, ${bad} unsound; by technique ${JSON.stringify(techCount)}`);
  });

  // ============================================================== hints: words, ladder, players
  await group('hints', 'hint words (rungs 1-2), the ladder, and players who only follow hints', () => {
    const text = CONFIG.text, byVariant = {};
    let steps = 0, maxWhy = 0, longest = '';
    const variant = (s) => {
      const n = s.n, k = (u) => (u < n ? 'row' : u < 2 * n ? 'col' : 'bed'), d = s.decidedBy;
      switch (s.technique) {
        case 'single': return `T1 single ${k(s.unit)}${d && d.diag && !d.line && !d.given && !d.deduction ? ' (corner)' : ''}`;
        case 'confine': return `T2 ${k(s.unit)}->${k(s.target)}`;
        case 'attack': return `T3 ${k(s.unit)}${s.touchOnly ? ' touch' : ''}`;
        case 'pigeonhole': return `T4 ${s.units.length}x ${k(s.units[0])}->${k(s.targets[0])}`;
        default: return `T5 trial empties ${k(s.emptied)}`;
      }
    };
    for (const lane of E.LANES) for (const { p } of boardsFor(lane.id, 100)) {
      for (const s of E.traceSolve(p.n, p.regions).steps) {
        const h = E.hintText(s, text, p.letters);
        steps++;
        if (!(h.where.length <= 88 && h.why.length <= 88 && !/undefined|NaN|\{|\}/.test(h.where + h.why))) ok(false, 'hint sentence', h.where + ' ' + h.why);
        if (h.why.length > maxWhy) { maxWhy = h.why.length; longest = h.why; }
        const v = variant(s);
        if (!byVariant[v]) byVariant[v] = { count: 0, example: h.where + ' ' + h.why };
        byVariant[v].count++;
      }
    }
    // round 2 (story fix 1): core clamps the caption to two lines, which hold about 86 filled characters at 360 px
    ok(maxWhy <= 88, 'every hint sentence fits two caption lines (at most 88 characters)', maxWhy);
    info(`${steps} traced steps -> hint words; longest "why" ${maxWhy} chars: "${longest}"`);
    for (const v of Object.keys(byVariant).sort()) info(`  ${v.padEnd(24)} ${String(byVariant[v].count).padStart(6)}  ${byVariant[v].example}`);
    // Players who apply only rung 4, from empty, through Engine.hint + Engine.apply (the page's own path)
    const players = SLOW ? 400 : { relaxed: 200, standard: 200, tricky: 100, expert: 60 };
    let solved = 0, total = 0, hintsUsed = 0, stuck = 0;
    const hintMs = [];
    for (const lane of E.LANES) {
      for (const { p } of boardsFor(lane.id, typeof players === 'number' ? players : players[lane.id])) {
        let s = p.start;
        total++;
        for (let k = 0; k < 4 * p.n * p.n && !E.isSolved(s); k++) {
          const t0 = now(), h = E.hint(s, text, { autoDots: lane.autoDots });
          hintMs.push(now() - t0);
          if (h.kind !== 'step') { stuck++; break; }
          const next = E.apply(s, h.action);
          if (!next || next === s) { stuck++; break; }
          s = next; hintsUsed++;
        }
        if (E.isSolved(s) && E.check(s).count === 0 && s.help > 0) solved++;
      }
    }
    ok(solved === total && stuck === 0, `a hint-only player solves every board from empty (${total} boards, four lanes)`, `${solved}/${total}, ${stuck} stuck`);
    info(`hint-only players: ${solved}/${total} boards solved with ${hintsUsed} rung-4 hints; Engine.hint p50 ${f1(q(hintMs, 0.5))} ms, p95 ${f1(q(hintMs, 0.95))} ms, max ${f1(Math.max(...hintMs))} ms`);
    // Any correct partial board (true lanterns + true dots, as a careful player leaves it) always has a next hint
    let partial = 0, partialOk = 0;
    for (const lane of E.LANES) for (const [i, { p }] of boardsFor(lane.id, 60).entries()) {
      const rng = rngOf('partial', lane.id, i), n = p.n, sol = cellsOf(n, p.solution);
      const lit = rng.sample(sol, rng.int(n)), dots = rng.sample([...Array(n * n).keys()].filter((c) => !sol.includes(c)), rng.int(n * n - n));
      let s = p.start;
      for (const c of lit) s = E.apply(s, { type: 'set', r: (c / n) | 0, c: c % n, value: 'lantern' });
      for (const c of dots) s = E.apply(s, { type: 'set', r: (c / n) | 0, c: c % n, value: 'dot' });
      partial++;
      const h = E.hint(s, text);
      if ((h.kind === 'step' && h.action.lit.every((c) => sol.includes(c)) && h.action.dots.every((c) => !sol.includes(c))) || (h.kind === 'solved' && lit.length === n)) partialOk++;
      // the same board with one wrong mark routes to Check
      const wrongCell = sol.find((c) => s.m[c] === '.');
      if (wrongCell != null) {
        const w = E.apply(s, { type: 'set', r: (wrongCell / n) | 0, c: wrongCell % n, value: 'dot' });
        const r1 = E.rung(w, 1, text);
        ok(r1.rung === 5 && r1.routed && r1.count >= 1 && r1.cells.some((x) => x.r * n + x.c === wrongCell), 'a wrong dot routes rung 1 to Check');
      }
    }
    ok(partialOk === partial, 'every correct partial board has a sound next hint (none "stuck")', `${partialOk}/${partial}`);
    // The ladder, rung by rung, on one board
    const p = E.board(CONFIG.puzzles[4]), s = p.start;
    const r = [1, 2, 3, 4, 5, 6].map((k) => E.rung(s, k, text));
    ok(r[0].rung === 1 && /^Look at /.test(r[0].text), 'rung 1 names where to look', r[0].text);
    ok(r[1].rung === 2 && r[1].text.length > 20, 'rung 2 says why', r[1].text);
    ok(r[2].rung === 3 && r[2].cells.length >= 1, 'rung 3 gives cells to pulse', JSON.stringify(r[2].cells));
    ok(r[3].rung === 4 && E.apply(s, r[3].action).help === 1, 'rung 4 applies one step and counts it as help');
    ok(r[4].rung === 5 && r[4].count === 0 && r[4].text === text.check.none, 'rung 5 checks (nothing wrong on an empty board)');
    const rev = E.apply(s, r[5].action);
    ok(r[5].rung === 6 && rev.revealed && E.isSolved(rev) && E.apply(rev, { type: 'cycle', r: 0, c: 0 }) === null, 'rung 6 reveals; the revealed board takes no more moves');
    info(`ladder on "${CONFIG.puzzles[4].id}": 1 "${r[0].text}" | 2 "${r[1].text}" | 3 ${r[2].cells.length} cells | 4 ${JSON.stringify(r[3].action)}`);
  });

  // ============================================================== givens
  await group('givens', 'givens: counting equals brute force; true marks never make a board harder', () => {
    let cases = 0, same = 0;
    for (let i = 0; i < 400; i++) {
      const n = 5 + (i % 3), rng = rngOf('givens', i), pos = E.randomStars(n, rng);
      if (!pos) continue;
      const regions = E.growRegions(n, pos, rng), all = bruteSolutions(n, regions);
      const pick = all[rng.int(all.length)];
      const lit = rng.sample(Array.from({ length: n }, (_, y) => y * n + pick[y]), rng.int(n));
      const dots = rng.sample([...Array(n * n).keys()].filter((c) => !lit.includes(c)), rng.int(n));
      const want = bruteSolutions(n, regions, { lit, dots }).length, got = E.countSolutions(n, regions, { givens: { lit, dots }, limit: 1e6 });
      cases++;
      if (got.count === want && !got.aborted) same++;
    }
    ok(same === cases, `countSolutions with givens == brute force on ${cases} random (beds, lantern, dot) cases`, `${same}/${cases}`);
    let harder = 0, total = 0, solved = 0;
    for (const lane of E.LANES) for (const [i, { p }] of boardsFor(lane.id, 60).entries()) {
      const rng = rngOf('mono', lane.id, i), n = p.n, sol = cellsOf(n, p.solution);
      const lit = rng.sample(sol, rng.int(n)), dots = rng.sample([...Array(n * n).keys()].filter((c) => !sol.includes(c)), rng.int(n * n - n));
      const t = E.traceSolve(n, p.regions, { givens: { lit, dots }, record: false });
      total++; if (t.solved) solved++;
      if (!t.solved || t.maxTier > p.tier) harder++;
    }
    ok(harder === 0, 'random true marks never stop the reasoning or raise the tier', `${harder}/${total}`);
    ok(E.traceSolve(4, E.parseBeds('aabb/cabb/ccdd/ccdd').regions, { givens: { lit: [1, 2] } }).invalidGivens, 'touching given lanterns are refused');
    info(`brute force ${same}/${cases}; monotonicity ${total - harder}/${total} (${solved} solved)`);
  });

  // ============================================================== repair
  await group('repair', 'hand-painted gardens: one-move fixes, Auto-fix, and the maker verdict', () => {
    const text = CONFIG.text;
    for (const n of [6, 8]) {
      const slips = [];
      for (let i = 0; slips.length < 100 && i < 2000; i++) {
        const rng = rngOf('slip', n, i), a = E.attempt(n, rng);
        if (!a) continue;
        const ms = E.borderMoves(n, a.regions), [c, to] = ms[rng.int(ms.length)];
        const r = Int8Array.from(a.regions); r[c] = to;
        if (E.countSolutions(n, r, { limit: 2 }).count !== 1) slips.push(r);
      }
      let fixed1 = 0, auto = 0, autoTried = 0, verified = 0;
      const times = [], autoTimes = [];
      for (const [i, r] of slips.entries()) {
        let t0 = now();
        const res = E.suggestRepair(n, r, { where: 'CONFIG.puzzles[0].beds' });
        times.push(now() - t0);
        if (res.moves.length) {
          fixed1++;
          const fixedR = E.applyMoves(n, r, res.moves);
          if (bruteSolutions(n, fixedR).length === 1 && E.traceSolve(n, fixedR, { record: false }).solved && !E.validateBeds(E.formatBeds(n, fixedR))) verified++;
          else ok(false, 'a suggested fix does not hold', res.message);
          continue;
        }
        if (res.count >= 2) {
          autoTried++; t0 = now();
          const a = E.autoRepair(n, r, { rng: rngOf('auto', n, i) });
          autoTimes.push(now() - t0);
          if (a) { auto++; ok(bruteSolutions(n, a.regions).length === 1 && E.traceSolve(n, a.regions, { record: false }).solved && !E.validateBeds(a.beds), 'Auto-fix result is unique and solvable'); }
        }
      }
      ok(verified === fixed1, `${n}x${n}: every one-move fix re-checks by brute force`, `${verified}/${fixed1}`);
      ok(fixed1 >= 0.9 * slips.length, `${n}x${n}: one move fixes at least 90% of one-slip gardens`, `${fixed1}/${slips.length}`);
      info(`${n}x${n} one-slip gardens: one move fixes ${fixed1}/${slips.length} (suggestRepair p50 ${f1(q(times, 0.5))} ms, p95 ${f1(q(times, 0.95))} ms); Auto-fix ${auto}/${autoTried} of the rest (p95 ${f1(q(autoTimes, 0.95))} ms)`);
    }
    const amb = E.parseBeds('aabb/aabb/ccdd/ccdd');
    const v1 = E.verdict(4, amb.regions, { text }), v2 = E.verdict(6, E.parseBeds(CONFIG.puzzles[3].beds).regions, { text });
    ok(v1.line === '2 solutions: move row 1, column 2 to bed B', 'maker verdict names the fix', v1.line);
    ok(v2.ok && v2.line === 'One solution · Still night' && CONFIG.text.lanes.relaxed === 'Still night', 'maker verdict on a good garden names the lane by its CONFIG name', v2.line);
    let threw = false; try { E.autoRepair(4, amb.regions, {}); } catch (e) { threw = e instanceof TypeError; }
    ok(threw, 'autoRepair without an rng is a TypeError (never Math.random)');
    info(`verdicts: "${v1.line}" | "${v2.line}"`);
  });

  // ============================================================== colouring
  await group('colouring', 'bed tints: four colours, neighbours apart (corners too when possible)', () => {
    let maps = 0, cornerKept = 0, bad = 0;
    for (let i = 0; i < 2000; i++) {
      const n = 4 + (i % 7), rng = rngOf('col', i);
      const regions = i % 2 ? randomPartition(n, rng) : (() => { const p = E.randomStars(n, rng); return p ? E.growRegions(n, p, rng) : randomPartition(n, rng); })();
      for (const corners of [false, true]) {
        const { colour, corners: kept } = E.bedColouring(n, regions, { corners });
        const nb = kept ? [[0, 1], [1, 0], [1, 1], [1, -1]] : [[0, 1], [1, 0]];
        for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
          const a = regions[y * n + x];
          if (!(colour[a] >= 0 && colour[a] < 4)) bad++;
          for (const [dy, dx] of nb) { const yy = y + dy, xx = x + dx; if (yy < n && xx >= 0 && xx < n && regions[yy * n + xx] !== a && colour[regions[yy * n + xx]] === colour[a]) bad++; }
        }
        if (corners && kept) cornerKept++;
      }
      maps++;
    }
    ok(bad === 0, `${maps} maps (4x4 to 10x10) coloured with no clash`, bad);
    ok(cornerKept >= 0.99 * maps, 'corner-aware colouring holds on at least 99% of maps', cornerKept);
    info(`${maps} maps, edge clashes 0; corner-aware kept on ${cornerKept}/${maps} (${(100 * cornerKept / maps).toFixed(1)}%)`);
  });

  // ============================================================== tutorials
  await group('tutorials', 'the five wordless tutorials: re-proved, teaching moments present, progression clean', () => {
    // round 3 (owner ruling 1.4): tutorial 1 is a 5x5 of garden-shaped beds from tools/make-first-light.js, seed 1975;
    // round 4: its givens leave the bed with a colour of its own, and tutorial 5 teaches attack (tools/make-first-garden.js, seed 18140)
    const gap2 = ['aaabb/aabbb/cabdb/ccebb/cceee', 'aaaaa/aabbb/acccc/ccccd/ccedd', 'baadcc/badddc/dddddc/eeedff/eeffff/efffff', 'aaaaaa/bbaaaa/eecdda/eeefda/eeefdd/eeffdd', 'abbccd/abbedd/abeedd/aaeedd/aaaddd/faaadd'];
    const from = ['make-first-light.js seed 1975', 'the gap-2 garden', 'the gap-2 garden', 'the gap-2 garden', 'make-first-garden.js seed 18140'];
    const tut = CONFIG.puzzles.slice(0, 5), text = CONFIG.text;
    const kindOf = (s, u) => (u < s.n ? 'row' : u < 2 * s.n ? 'col' : 'bed');
    const pureDiag = (s) => s.technique === 'single' && s.decidedBy && s.decidedBy.diag > 0 && !s.decidedBy.line && !s.decidedBy.deduction && !s.decidedBy.given;
    const usesOf = (t) => {
      const u = ['goal'];
      if (t.steps.some((s) => s.technique === 'single' && kindOf(s, s.unit) === 'bed')) u.push('one-square bed');
      if (t.steps.some((s) => s.technique === 'confine')) u.push('confinement');
      if (t.steps.some((s) => s.decidedBy && s.decidedBy.diag > 0)) u.push('diagonal');
      if (t.steps.some((s) => s.technique === 'attack')) u.push('attack');
      return u;
    };
    const ideas = ['One lantern in every row, column and bed.', 'A bed with one free square holds the lantern there.', 'A bed inside one column uses up that column.', 'Lanterns never touch, not even at a corner.', 'A lantern that would leave a bed no free square is ruled out.'];
    const levels = [];
    tut.forEach((item, i) => {
      ok(item.beds === gap2[i], `${item.id}: ships ${from[i]} verbatim`);
      const p = E.board(item), { n, regions } = E.parseBeds(item.beds), givens = E.parseGivens(item.givens, n);
      const bare = bruteSolutions(n, regions).length, withG = bruteSolutions(n, regions, givens).length;
      const g = E.grade(n, regions, { givens });
      ok(bare === 1 && withG === 1, `${item.id}: one solution by brute force, beds alone and with givens`, `${bare} / ${withG}`);
      ok(g.solved && g.twoSided && g.maxTier === item.tier, `${item.id}: T${item.tier}, two-sided`, `T${g.maxTier} two-sided ${g.twoSided}`);
      ok(E.canonical(p.n, p.regions) === E.canonical(n, regions), `${item.id}: the play board is the same garden (beds renamed in reading order)`);
      const t = E.traceSolve(p.n, p.regions, { givens: E.parseGivens(p.givens, p.n) }), s0 = t.steps[0];
      let moment = false, teach = s0;
      if (i === 0) moment = t.steps.length === 1 && s0.technique === 'single';
      if (i === 1) moment = kindOf(s0, s0.unit) === 'bed' && s0.decidedBy.line + s0.decidedBy.diag === 0;
      if (i === 2) moment = s0.technique === 'confine' && kindOf(s0, s0.unit) === 'bed' && kindOf(s0, s0.target) === 'col';
      if (i === 3) { const k = t.steps.findIndex(pureDiag); moment = k >= 0 && k <= 2; teach = t.steps[k]; }
      if (i === 4) { const a = t.steps.filter((s) => s.technique === 'attack'); teach = a[0]; moment = a.length === 1 && !teach.touchOnly && kindOf(teach, teach.unit) === 'bed' && E.hintText(teach, text, p.letters).why.length <= 86; }
      ok(moment, `${item.id}: its teaching moment is there (${['one single, from the givens', 'the first deduction, a one-square bed', 'the first deduction, a bed in one column', 'the diagonal, in the first three steps', 'one attack step, on a bed; its why fits two caption lines'][i]})`);
      levels.push({ id: item.id, idea: ideas[i], purpose: 'teach', uses: usesOf(t) });
      info(`${item.id.padEnd(13)} ${n}x${n} T${g.maxTier} [${g.tierCounts.slice(1).join('/')}] uses ${levels[i].uses.join(', ')}; tints ${p.tints.join('')}; rung 2: "${E.hintText(teach, text, p.letters).why}"`);
    });
    const after = boardsFor('standard', 3).map(({ p }, i) => ({ id: 'standard-' + (i + 1), idea: 'Standard practice', purpose: 'mastery', uses: usesOf(E.traceSolve(p.n, p.regions)) }));
    const prereq = [['goal', 'one-square bed'], ['one-square bed', 'confinement'], ['goal', 'diagonal'], ['confinement', 'attack']];
    const lint = lintProgression(levels.concat(after), { prereq });
    ok(lint.length === 0, 'lintProgression is clean on the five tutorials + the next three Standard (T3) boards', lint.join(' | '));
    info('lintProgression (tutorials + 3 Standard practice boards): ' + (lint.length ? lint.join(' | ') : 'clean'));
  });

  // ============================================================== lanes
  const laneStats = {};
  await group('lanes', `generation per lane: ${PER_LANE} practice seeds each, unique, two-sided, in band, no fallbacks`, () => {
    for (const lane of E.LANES) {
      const list = boardsFor(lane.id, PER_LANE), keys = new Set();
      let good = 0, fallback = 0;
      for (const { p } of list) {
        const c = E.countSolutions(p.n, p.regions, { limit: 2, maxNodes: 1e8 }), g = E.grade(p.n, p.regions);
        if (p.source !== 'generated') fallback++;
        if (c.count === 1 && !c.aborted && g.solved && g.twoSided && g.maxTier === p.tier && p.tier >= lane.tiers[0] && p.tier <= lane.tiers[1] && p.n === lane.size) good++;
        keys.add(E.canonical(p.n, p.regions));
      }
      const ms = list.map((x) => x.ms), att = list.map((x) => x.p.attempts);
      laneStats[lane.id] = { p50: q(ms, 0.5), p95: q(ms, 0.95), max: Math.max(...ms), att50: q(att, 0.5), att95: q(att, 0.95), fallback };
      ok(good === list.length, `${lane.id}: every board unique, two-sided and in T${lane.tiers[0]}-T${lane.tiers[1]}`, `${good}/${list.length}`);
      ok(fallback === 0, `${lane.id}: no fallback boards`, fallback);
      ok(keys.size === list.length, `${lane.id}: no two boards are the same garden turned or mirrored`, `${keys.size}/${list.length}`);
      info(`${lane.id.padEnd(8)} ${lane.size}x${lane.size} T${lane.tiers.join('-T')}: ${good}/${list.length} ok, ${keys.size} distinct, fallbacks ${fallback}; ` +
        `generate p50 ${f1(laneStats[lane.id].p50)} ms, p95 ${f1(laneStats[lane.id].p95)} ms, max ${f1(laneStats[lane.id].max)} ms; attempts p50 ${laneStats[lane.id].att50}, p95 ${laneStats[lane.id].att95}`);
    }
    const poolKeys = new Set(E.poolBoards().map((b) => E.canonical(b.n, b.regions)));
    const clash = boardsFor('expert', PER_LANE).filter(({ p }) => poolKeys.has(E.canonical(p.n, p.regions))).length;
    ok(clash === 0, 'no Expert practice board repeats a POOL board', clash);
    const t0 = now(), pb = E.poolBoard(rngOf('pool')), pms = now() - t0;
    ok(pb.source === 'pool' && pb.tier === 5 && pb.lane === 'expert', 'poolBoard gives an Expert board at once', f1(pms) + ' ms');
  });

  // ============================================================== daily year sweep
  await group('daily', '365 dailies from 2027-01-01: unique, two-sided, in band, no repeats, no fallbacks', () => {
    const per = {}, keys = new Map(), ms = [];
    let good = 0, fallback = 0, dup = 0, laneOk = 0, numbers = 0;
    const boards = [];
    let key = '2027-01-01';
    const next = (k) => PZ.rng.daily.fromNumber(PZ.rng.daily.number(k) + 1);
    for (let d = 0; d < 365; d++, key = next(key)) {
      const t0 = now(), { daily, puzzle: p } = E.dailyBoard(PZ.rng, key, CONFIG.rules), t = now() - t0;
      ms.push(t); boards.push(p);
      const lane = CONFIG.rules.lanes.find((l) => l.id === daily.lane);
      (per[daily.lane] = per[daily.lane] || []).push(t);
      const c = E.countSolutions(p.n, p.regions, { limit: 2, maxNodes: 1e8 }), g = E.grade(p.n, p.regions);
      if (c.count === 1 && !c.aborted && g.twoSided && g.maxTier === p.tier && p.tier >= lane.tiers[0] && p.tier <= lane.tiers[1] && p.n === lane.size) good++;
      if (p.source !== 'generated') fallback++;
      if (daily.lane === CONFIG.rules.week[daily.weekday] && !lane.practiceOnly) laneOk++;
      if (daily.seed !== PZ.rng.daily.seed('lantern-beds', 1, key)) ok(false, 'daily seed scheme', daily.seed);
      if (key >= CONFIG.rules.dailyStart ? daily.number === PZ.rng.daily.number(key, CONFIG.rules.dailyStart) + 1 && E.daily(PZ.rng, daily.number, CONFIG.rules).key === key : daily.number === null) numbers++;
      const k = E.canonical(p.n, p.regions);
      if (keys.has(k)) dup++; else keys.set(k, key);
    }
    // near-duplicates: bed walls compared under the 8 turns and mirrors, within each size
    const wallsOf = (p, f) => { const n = p.n, R = (y, x) => { const [yy, xx] = f(y, x); return p.regions[yy * n + xx]; }; const o = [];
      for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { if (x < n - 1) o.push(R(y, x) !== R(y, x + 1) ? 1 : 0); if (y < n - 1) o.push(R(y, x) !== R(y + 1, x) ? 1 : 0); } return o; };
    const syms = (n) => [(y, x) => [y, x], (y, x) => [x, n - 1 - y], (y, x) => [n - 1 - y, n - 1 - x], (y, x) => [n - 1 - x, y],
      (y, x) => [y, n - 1 - x], (y, x) => [n - 1 - y, x], (y, x) => [x, y], (y, x) => [n - 1 - x, n - 1 - y]];
    const bySize = {};
    for (const p of boards) (bySize[p.n] = bySize[p.n] || []).push({ id: wallsOf(p, (y, x) => [y, x]), all: syms(p.n).map((f) => wallsOf(p, f)), ones: [...new Set(p.regions)].filter((g) => p.regions.filter((x) => x === g).length === 1).length });
    let closest = 100, gifts = 0;
    for (const list of Object.values(bySize)) for (let i = 0; i < list.length; i++) {
      gifts = Math.max(gifts, list[i].ones);
      for (let j = i + 1; j < list.length; j++) {
        const a = list[i].id, d = Math.min(...list[j].all.map((w) => { let k = 0; for (let t = 0; t < w.length; t++) k += w[t] !== a[t]; return k; }));
        closest = Math.min(closest, (100 * d) / a.length);
      }
    }
    ok(closest >= 10, 'no two dailies of one size are near-duplicates (at least 10% of bed walls differ, turned or mirrored)', closest.toFixed(1) + '%');
    ok(gifts <= 3, 'no daily hands out more than three one-square beds', gifts);
    info(`closest pair of same-size dailies: ${closest.toFixed(1)}% of bed walls differ; most one-square beds on a daily: ${gifts}`);
    ok(good === 365, 'every daily is unique, two-sided and in its lane band', good);
    ok(fallback === 0, 'no daily falls back to a stored board', fallback);
    ok(dup === 0, 'no two dailies share a garden (turned or mirrored counts)', dup);
    ok(laneOk === 365, 'every daily follows rules.week, never a practice-only lane', laneOk);
    ok(numbers === 365, `archive numbers round-trip (${CONFIG.rules.dailyStart} is #1; earlier dates are previews with no number)`, numbers);
    info(`365 dailies 2027-01-01..2027-12-31: ${good} ok, ${fallback} fallbacks, ${dup} repeats; total ${f1(ms.reduce((a, b) => a + b, 0))} ms`);
    for (const [id, xs] of Object.entries(per)) info(`  ${id.padEnd(8)} ${String(xs.length).padStart(3)} days: dailyBoard p50 ${f1(q(xs, 0.5))} ms, p95 ${f1(q(xs, 0.95))} ms, max ${f1(Math.max(...xs))} ms`);
    // notes: one per daily, second half at the solve
    const nb = CONFIG.notebook, n1 = E.noteFor(nb, 1), nNext = E.noteFor(nb, nb.notes.length + 1);
    ok(n1 && n1.id === nb.notes[0].id && nNext.id === n1.id && E.noteFor(Object.assign({}, nb, { mode: 'off' }), 1) === null && E.noteFor(nb, null) === null, 'noteFor: one note per daily number, round and round; none when off or for previews');
    // J5 + J9: daily #1 is a Monday, so each of the 35 notes keeps the weekday (and the lane) it was written for
    const order = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'];
    let onDay = 0, mondays = new Set();
    for (let k = 1; k <= 365; k++) {
      const d = E.daily(PZ.rng, k, CONFIG.rules), i = nb.notes.indexOf(E.noteFor(nb, d.number));
      if (i === k - 1 - 35 * Math.floor((k - 1) / 35) && order[i % 7] === d.weekday) onDay++;
      if (d.weekday === 'mon') mondays.add(i + 1);
    }
    ok(onDay === 365 && [...mondays].sort((a, b) => a - b).join() === '1,8,15,22,29', 'night N shows notes[(N-1) % 35], and Mondays get notes 1, 8, 15, 22 and 29 all year', `${onDay}/365, Mondays: ${[...mondays].join()}`);
    const laneOfNote = (i) => CONFIG.rules.week[order[i % 7]];
    ok(nb.notes.every((x, i) => laneOfNote(i) === ['relaxed', 'relaxed', 'standard', 'standard', 'tricky', 'tricky', 'standard'][i % 7]), 'notes 5, 6, 12, 13 ... (Fri/Sat) land on Thundery nights, Mon/Tue on Still, Wed/Thu/Sun on Warm');
    const first = E.daily(PZ.rng, CONFIG.rules.dailyStart, CONFIG.rules), today = E.daily(PZ.rng, '2026-12-10', CONFIG.rules);
    ok(first.number === 1 && first.weekday === 'mon' && today.number === 4 && E.daily(PZ.rng, '2026-12-06', CONFIG.rules).number === null, 'J5: 2026-12-07 (a Monday) is night 1, 2026-12-10 is night 4, the day before is a preview');
    let same = 0;
    for (let k = 0; k < 14; k++) { const key = PZ.rng.daily.fromNumber(k, '2026-12-07'); if (E.dailyBoard(PZ.rng, key, CONFIG.rules).puzzle.beds === E.dailyBoard(PZ.rng, key, Object.assign({}, CONFIG.rules, { dailyStart: '2027-01-04' })).puzzle.beds) same++; }
    ok(same === 14, 'J5: moving dailyStart renumbers the nights but never changes a board', same);
    // the weekday guard (brief 3.11): a 7-multiple of notes and a dailyStart that is not a Monday
    const guard = (start, notebook = nb) => E.weekdayGuard(PZ.rng, Object.assign({}, CONFIG.rules, { dailyStart: start }), notebook);
    ok(guard('2026-12-07') === null && guard('2027-01-04') === null, 'weekday guard: silent on a Monday start');
    ok(guard('2026-12-08') === 'CONFIG.rules.dailyStart is a Tuesday, so the notes land on other weekdays than written. Fix: use a Monday such as 2026-12-07.' &&
      guard('2027-01-03') === 'CONFIG.rules.dailyStart is a Sunday, so the notes land on other weekdays than written. Fix: use a Monday such as 2026-12-07.', 'weekday guard: names the weekday and the fix', guard('2026-12-08'));
    ok(guard('2026-12-08', Object.assign({}, nb, { notes: nb.notes.slice(0, 34) })) === null && guard('2026-12-08', Object.assign({}, nb, { mode: 'off' })) === null && guard('2026-12-08', null) === null,
      'weekday guard: silent when the notes are not whole weeks, when the notebook is off, or absent');
  });

  // ============================================================== determinism and tripwires
  await group('determinism', 'same seed, same bytes; no Math.random, no clock', () => {
    const seeds = [E.practiceSeed(PZ.rng, 'standard', 3), E.practiceSeed(PZ.rng, 'expert', 3), PZ.rng.daily.seed(E.APP, E.GEN, '2027-05-14')];
    const a = seeds.map((s) => JSON.stringify(goldenBoard(E, PZ.rng, s)));
    delete require.cache[require.resolve(ENGINE_FILE)];
    const E2 = require(ENGINE_FILE);
    const b = seeds.map((s) => JSON.stringify(goldenBoard(E2, PZ.rng, s)));
    ok(a.join() === b.join(), 'a fresh copy of the engine rebuilds the same boards byte for byte');
    const realRandom = Math.random, realNow = Date.now;
    let calls = 0;
    Math.random = () => { calls++; throw new Error('Math.random was called'); };
    Date.now = () => { calls++; return realNow(); };
    try {
      E2.generate(PZ.rng.create('tripwire'), { lane: 'tricky' });
      E2.hint(E2.board(CONFIG.puzzles[4]).start, CONFIG.text);
      E2.suggestRepair(4, E2.parseBeds('aabb/aabb/ccdd/ccdd').regions, { rng: PZ.rng.create('x') });
      E2.selfTest(PZ.config.check(CONFIG, E2.SPEC).value, PZ);
    } finally { Math.random = realRandom; Date.now = realNow; }
    ok(calls === 0, 'generate, hint, repair and selfTest never call Math.random or Date.now', calls);
    const x = E.generate(PZ.rng.create('a'), { lane: 'relaxed' }), y = E.generate(PZ.rng.create('b'), { lane: 'relaxed' });
    ok(x.beds !== y.beds, 'different seeds give different boards');
    let threw = 0;
    for (const bad of [undefined, null, {}, Math]) try { E.generate(bad, { lane: 'relaxed' }); } catch (e) { if (e instanceof TypeError) threw++; }
    ok(threw === 4, 'generate without a PZ rng throws a TypeError naming the fix');
  });

  // ============================================================== goldens (Node)
  const nodeDigest = {};
  await group('goldens', 'goldens rebuild in Node from PZ.rng.create', () => {
    const G0 = E.selfTest({}, PZ).filter((r) => /^goldens/.test(r.name));
    ok(G0.length === 1 && G0[0].ok, 'Engine GOLDEN seeds rebuild their stored boards', G0[0] && G0[0].detail);
    for (const s of GOLDEN_SEEDS) nodeDigest[s] = JSON.stringify(goldenBoard(E, PZ.rng, s));
    for (let k = 0; k < 14; k++) { const key = PZ.rng.daily.fromNumber(k, '2027-01-04'), s = PZ.rng.daily.seed(E.APP, E.GEN, key); nodeDigest[s] = JSON.stringify(E.dailyBoard(PZ.rng, key, {}).puzzle); }
    info(`${GOLDEN_SEEDS.length} golden seeds; ${Object.keys(nodeDigest).length} full puzzles digested for the Chromium comparison`);
    for (const s of GOLDEN_SEEDS) info(`  ${s.padEnd(40)} ${JSON.parse(nodeDigest[s]).beds}`);
  });

  // ============================================================== goldens (Chromium)
  await group('browser', 'the same seeds give byte-identical puzzles in headless Chromium (core/dist/pz-core.js + engine.js)', async () => {
    if (args.includes('--no-browser')) { info('skipped (--no-browser)'); return; }
    let pw;
    try { pw = require('playwright'); } catch (e) { info('playwright not available: skipped'); return; }
    const browser = await pw.chromium.launch();
    try {
      const page = await browser.newPage(), esc = (f) => fs.readFileSync(f, 'utf8').replace(/<\/script/gi, '<\\/script');
      await page.setContent('<!doctype html><html><head></head><body>' +
        `<script id="config">${esc(CONTENT_FILE)}</script><script id="pz-core">${esc(path.join(ROOT, 'core/dist/pz-core.js'))}</script>` +
        `<script id="engine">${esc(ENGINE_FILE)}</script></body></html>`);
      const out = await page.evaluate((seeds) => {
        const E = window.Engine, R = window.PZ.rng, res = {};
        for (const s of seeds) {
          const [, , kind, a, b] = s.split(':');
          res[s] = JSON.stringify(kind === 'daily' ? E.dailyBoard(R, a, {}).puzzle : E.generate(R.create(s), { lane: b }));
        }
        const v = window.PZ.config.check(window.CONFIG, E.SPEC), t0 = performance.now(), st = E.selfTest(v.value, window.PZ);
        return { res, errors: v.errors.length + v.warnings.length, self: st.filter((r) => !r.ok).map((r) => r.name), selfN: st.length, selfMs: performance.now() - t0, ua: navigator.userAgent };
      }, Object.keys(nodeDigest));
      // off the main thread: a Worker built from the page's own script blocks, and the sliced fallback (worker: false)
      const off = await page.evaluate(async (seeds) => {
        const job = function* (input) { return yield* Engine.generateIter(PZ.rng.create(input.seed), { lane: input.lane }); };
        const res = {};
        for (const [seed, lane] of seeds) for (const worker of [true, false]) {
          const t0 = performance.now(), clone = await PZ.rng.offThread(job, { seed, lane }, { scripts: ['pz-core', 'engine'], worker, timeoutMs: 20000 });
          res[seed + (worker ? '' : ':fallback')] = { json: JSON.stringify(Engine.revive(clone)), ms: performance.now() - t0 };
        }
        return res;
      }, GOLDEN_SEEDS.filter((s) => /practice/.test(s)).map((s) => [s, s.split(':')[4]]));
      let offSame = 0;
      for (const [k, v] of Object.entries(off)) if (v.json === nodeDigest[k.replace(/:fallback$/, '')]) offSame++; else ok(false, 'offThread result differs: ' + k);
      ok(offSame === Object.keys(off).length, `PZ.rng.offThread(generateIter) in a Worker and in the sliced fallback, revived, equals Node (${offSame} runs)`);
      info('offThread: ' + Object.entries(off).map(([k, v]) => `${k.split(':').slice(2).join(':')} ${v.ms.toFixed(0)} ms`).join(', '));
      let same = 0;
      for (const [s, d] of Object.entries(nodeDigest)) if (out.res[s] === d) same++; else ok(false, 'differs in Chromium: ' + s);
      ok(same === Object.keys(nodeDigest).length, `${same}/${Object.keys(nodeDigest).length} puzzles byte-identical in Chromium`);
      ok(out.errors === 0, 'CONFIG checks clean in the browser build of core');
      ok(out.self.length === 0, `selfTest passes in Chromium (${out.selfN} proofs)`, out.self.join(' | '));
      info(`${out.ua.match(/HeadlessChrome\/[\d.]+|Chrome\/[\d.]+/)}: ${same} puzzles identical to Node; selfTest ${f1(out.selfMs)} ms in page (unthrottled)`);
    } finally { await browser.close(); }
  });

  // ============================================================== play state
  await group('state', 'apply contract, PZ.state.history, views, conflicts, progress', () => {
    const p = E.board(CONFIG.puzzles[4]), s0 = p.start, n = p.n, text = CONFIG.text;
    ok(Object.isFrozen(p) && Object.isFrozen(s0) && JSON.stringify(p).length < 2000 && !('start' in JSON.parse(JSON.stringify(p))), 'puzzles are frozen and JSON-safe; start is not serialised');
    const seq = ['cycle', 'cycle', 'cycle'].reduce((acc, t) => acc.concat(E.apply(acc[acc.length - 1], { type: t, r: 0, c: 0 })), [s0]);
    ok(seq.map((s) => s.m[0]).join('') === '.x*.', 'tap cycles empty -> dot -> lantern -> empty');
    ok(E.apply(s0, { type: 'lantern', r: 0, c: 0 }).m[0] === '*' && E.apply(s0, { type: 'dot', r: 0, c: 0 }).m[0] === 'x', 'lantern and dot set their marks');
    ok(E.apply(E.apply(s0, { type: 'dot', r: 0, c: 0 }), { type: 'dot', r: 0, c: 0 }).m[0] === '.', 'dot twice clears');
    ok(E.apply(s0, { type: 'set', r: 0, c: 0, value: 'empty' }) === s0, 'setting the same mark is a no-op (same state)');
    const viaGrid = E.apply(E.apply(s0, { type: 'primary', r: 0, c: 0 }), { type: 'primary', r: 0, c: 0 });
    ok(viaGrid.m[0] === '*' && E.apply(s0, { type: 'secondary', r: 0, c: 0 }).m[0] === 'x' && E.apply(viaGrid, { type: 'clear', r: 0, c: 0 }).m[0] === '.', 'PZ.input.grid action names (primary, secondary, clear) work as they are');
    const lit = E.apply(s0, { type: 'lantern', r: 2, c: 2, autoDots: true });
    ok([7, 8, 9, 13, 15, 19, 20, 21].every((i) => lit.m[i] === 'x'), 'autoDots dots the eight neighbours of a new lantern');
    ok(E.apply(lit, { type: 'paint', r: 2, c: 2, value: 'dot' }) === lit && E.apply(lit, { type: 'paint', r: 2, c: 2 }) === lit, 'a paint stroke never touches a lantern');
    ok(E.apply(s0, { type: 'paint', r: 1, c: 1 }).m[7] === 'x' && E.apply(E.apply(s0, { type: 'paint', r: 1, c: 1 }), { type: 'paint', r: 1, c: 1, value: 'empty' }).m[7] === '.', 'paint adds and clears dots');
    for (const a of [null, {}, { type: 'fly' }, { type: 'cycle', r: -1, c: 0 }, { type: 'cycle', r: 0, c: n }, { type: 'cycle', r: 0.5, c: 0 }, { type: 'set', r: 0, c: 0, value: 'moon' }, { type: 'step', lit: [], dots: [] }, { type: 'step', lit: [99], dots: [] }]) {
      ok(E.apply(s0, a) === null, 'invalid action returns null: ' + JSON.stringify(a));
    }
    ok(s0.m === p.fixed && s0.help === 0, 'the start state is untouched after all that');
    const g = E.board(CONFIG.puzzles[0]), gs = g.start, gi = g.fixed.indexOf('*');
    const gr = (gi / g.n) | 0, gc = gi % g.n; // tutorial 1 is 5x5 since round 3
    ok(E.apply(gs, { type: 'cycle', r: gr, c: gc }) === null && E.apply(gs, { type: 'paint', r: gr, c: gc }) === gs, 'givens never change (tap: null, drag over: no-op)');
    const hist = PZ.state.history(E.apply, p.start, { freeze: true });
    hist.dispatch({ type: 'cycle', r: 0, c: 0 }); hist.dispatch({ type: 'cycle', r: 0, c: 0 });
    hist.beginStroke(); for (let c = 1; c < 5; c++) hist.dispatch({ type: 'paint', r: 1, c }); hist.endStroke();
    ok(hist.moves === 3 && hist.state.m[0] === '*' && hist.state.m.slice(7, 11) === 'xxxx', 'PZ.state.history: two taps and one drag stroke, frozen states');
    hist.undo();
    ok(hist.state.m.slice(7, 11) === '....' && hist.canRedo, 'undo removes the whole stroke');
    const replay = PZ.state.history(E.apply, p.start), r = replay.replay(hist.log());
    ok(r.ok && replay.state.m === hist.state.m, 'replaying the log rebuilds the same marks (save and load)');
    hist.restart();
    ok(hist.state === p.start, 'restart returns to the start state');
    // views, conflicts, progress
    let s = E.apply(E.apply(s0, { type: 'lantern', r: 0, c: 0 }), { type: 'lantern', r: 0, c: 3 });
    s = E.apply(s, { type: 'lantern', r: 1, c: 1 });
    const kinds = E.conflicts(s).map((k) => k.kind).sort();
    ok(kinds.includes('row') && kinds.includes('touch'), 'conflicts name a shared row and touching lanterns', kinds.join());
    const words = E.conflicts(s).map((k) => E.conflictText(k, s, text));
    ok(words.includes('Two lanterns share row 1. Move one of them.') && words.some((w) => /^The lanterns at row 1, column 1 and row 2, column 2 touch\. Move one of them\.$/.test(w)), 'conflict sentences read well and say what to do next', words.join(' | '));
    const v = E.view(s, 0, 0, text);
    ok(v.mark === 'lantern' && v.filled && v.bad && v.letter === 'A' && v.region === v.tint + 1 && v.spoken === 'lantern, bed A', 'view: semantic fields and the spoken label', JSON.stringify(v));
    ok(E.view(g.start, gr, gc, text).spoken === 'lantern, given, bed ' + E.view(g.start, gr, gc).letter, 'a given is spoken as given');
    let dots = s0;
    for (let c = 0; c < n; c++) dots = E.apply(dots, { type: 'dot', r: 5, c });
    ok(E.conflicts(dots).some((k) => k.kind === 'full' && k.unit === 5) && E.conflictText(E.conflicts(dots).find((k) => k.kind === 'full'), dots, text) === 'Row 6 has no open square left. Clear a dot in it.', 'a fully dotted row is a conflict');
    const solvedState = E.apply(s0, { type: 'step', lit: cellsOf(n, p.solution), dots: [] });
    const pr = E.progress(solvedState);
    ok(pr.solved && pr.lit === n && pr.beds.length === n && E.statusText(solvedState, text) === `${n} of ${n} lanterns lit`, 'progress and status on a solved board', JSON.stringify(pr));
    ok(E.checkText(0, text) === text.check.none && E.checkText(3, text) === '3 marks are wrong. They are outlined.', 'check sentences');

    // NO LEAK. Before Check, Hint, Reveal or the solve, what the page may show (cell views, rule conflicts, progress,
    // status, the meter and its 92% cap) must come from the player's own marks only. Each check below runs the same
    // marks against the real puzzle and against a twin whose stored solution is a different, wrong one: if any of
    // these calls ever reads the solution, the two answers differ and the test fails.
    const visible = (st) => {
      const pr = E.progress(st), cells = [];
      for (let r = 0; r < st.p.n; r++) for (let c = 0; c < st.p.n; c++) cells.push(E.view(st, r, c, text));
      const meter = pr.solved ? 1 : Math.min(0.92, pr.lit / pr.n);
      return JSON.stringify({ cells, conflicts: E.conflicts(st), pr, status: E.statusText(st, text), meter, words: E.fill(text.ui.meter, { lit: pr.lit, n: pr.n }), solved: E.isSolved(st) });
    };
    let blind = 0, leakTrials = 0, wrongTwins = 0;
    const leakBoards = [p, E.board(CONFIG.puzzles[0]), ...['relaxed', 'standard', 'tricky'].map((l) => E.generate(PZ.rng.create(E.practiceSeed(PZ.rng, l, 5)), { lane: l }))];
    for (const [bi, real] of leakBoards.entries()) {
      const twin = Object.freeze(Object.assign({}, real, { solution: Object.freeze(real.solution.map((x, y) => real.solution[(y + 1) % real.n])) }));
      if (twin.solution.join() !== real.solution.join()) wrongTwins++;
      const rng = rngOf('leak', bi), N = real.n * real.n;
      for (let t = 0; t < 60; t++) {
        let m = '';
        for (let i = 0; i < N; i++) m += real.fixed[i] !== '.' ? real.fixed[i] : '..*x'[rng.int(4)];
        if (t % 3 === 0) { m = real.fixed; for (const [y, x] of real.solution.entries()) if (rng.int(2)) m = m.slice(0, y * real.n + x) + '*' + m.slice(y * real.n + x + 1); }
        leakTrials++;
        if (visible({ p: real, m, help: 0, revealed: false }) === visible({ p: twin, m, help: 0, revealed: false })) blind++;
      }
    }
    ok(wrongTwins === leakBoards.length, 'no leak: each twin puzzle carries a different (wrong) stored solution', wrongTwins);
    ok(blind === leakTrials, 'no leak: views, conflicts, progress, status, meter and isSolved never read the solution', `${blind}/${leakTrials}`);
    // a right lantern and a wrong one, each alone on the board, look the same (only their place differs)
    const lone = (r, c) => { const v = E.view(E.apply(s0, { type: 'lantern', r, c }), r, c, text); return JSON.stringify([v.mark, v.given, v.filled, v.marked, v.empty, v.bad, v.revealed, v.spoken.replace(/, bed [A-Z]$/, '')]); };
    const rightC = p.solution[0], wrongC = (rightC + 2) % n;
    ok(lone(0, rightC) === lone(0, wrongC) && E.progress(E.apply(s0, { type: 'lantern', r: 0, c: rightC })).lit === E.progress(E.apply(s0, { type: 'lantern', r: 0, c: wrongC })).lit, 'no leak: a right and a wrong lantern give the same view and the same progress', lone(0, rightC) + ' vs ' + lone(0, wrongC));
    // the meter: filled cells only, capped below full until isSolved
    const allButOne = E.apply(s0, { type: 'step', lit: cellsOf(n, p.solution).slice(0, n - 1), dots: [] }), prog = E.progress(allButOne);
    ok(!prog.solved && Math.min(0.92, prog.lit / prog.n) <= 0.92 && E.progress(solvedState).solved, 'no leak: n-1 right lanterns are not solved, so the meter stays at or under 92%');
  });

  // ============================================================== codes
  await group('codes', 'board codes: round trip, length, and garbage refused without a throw', () => {
    let round = 0, total = 0, maxLen = {};
    for (let i = 0; i < 300; i++) {
      const n = 4 + (i % 7), rng = rngOf('code', i);
      let a = null;
      for (let k = 0; k < 2000 && !a; k++) a = E.attempt(n, rng);
      if (!a) continue;
      const p = E.board({ beds: E.formatBeds(n, a.regions), givens: i % 2 ? E.formatGivens(n, { lit: [a.pos[0]], dots: [] }) : '' });
      const code = E.encode(p), back = E.decode(code);
      total++;
      if (back.ok && back.beds === p.beds && back.givens === p.givens) round++;
      maxLen[n] = Math.max(maxLen[n] || 0, code.length);
    }
    ok(round === total, `encode/decode round trip on ${total} boards (4x4 to 10x10, half with givens)`, `${round}/${total}`);
    ok(Object.entries(maxLen).every(([n, l]) => n > 9 || l <= 58), 'codes to 9x9 fit a #play- route (64 characters)', JSON.stringify(maxLen));
    const junk = ['', 'zz', '6', '6!!!', 'b123', '6' + '0'.repeat(30), '4zzzzzzzzzz', '6aaaa-zzzz', null, 42, '8' + 'z'.repeat(40)];
    let refused = 0;
    for (const j of junk) { try { if (!E.decode(j).ok) refused++; } catch (e) { ok(false, 'decode threw on ' + j); } }
    ok(refused === junk.length, 'garbage codes are refused with a reason', refused);
    // well-formed codes for a garden with two answers or none (compliance round 1, fix 1): refused, never a throw later
    const bad = ['54p10zf00', '503yd2bib'].map((c) => E.decode(c));
    ok(bad.every((d) => !d.ok && d.reason === 'unsolvable'), 'a well-formed code for an ambiguous or unsolvable garden is refused', bad.map((d) => d.reason).join());
    info('longest code by size: ' + Object.entries(maxLen).map(([n, l]) => `${n}x${n} ${l}`).join(', '));
  });

  // ============================================================== words
  await group('words', 'CONFIG words: notes, tallies, notebook limits, style, and name-lint', () => {
    const st = CONFIG.notebook, all = [];
    const walk = (x) => { if (typeof x === 'string') all.push(x); else if (x && typeof x === 'object') Object.values(x).forEach(walk); };
    walk(CONFIG.text); walk(st);
    ok(st.notes.length === 35, 'J9: 35 two-part notes, five whole weeks', st.notes.length);
    const lens = st.notes.map((x) => [...(x.a + ' ' + x.b)].length);
    ok(Math.max(...lens) <= 89, 'every note is at most 89 characters with both halves (SPEC limit 90)', Math.max(...lens));
    ok(new Set(st.notes.map((x) => x.a)).size === st.notes.length, 'no first half repeats');
    const words = (s) => s.trim().split(/\s+/).length;
    ok(st.hook === 'One lantern to every row, column and bed. The moths will come.' && words(st.hook) <= 12 && st.hook.length <= 70, 'J2: the hook, at most 12 words and 70 characters', `${words(st.hook)} words`);
    // round 1 (owner ruling 9, story fix 4): solved and helped name Gran, so the premise reaches a new player at the first card
    ok(st.mode === 'short' && st.helped === 'Every bed is lit, with a little help. Gran would still call it a good night.' && st.helped.length <= 90, 'J1: mode short; the helped line names Gran');
    // E2 + J9: every note has a morning tally "N moths, K kinds" (singular at 1), at most 24 characters, K <= N
    const tallyOk = (t) => { const m = /^(\d+) moths?, (\d+) kinds?$/.exec(t || ''); return !!m && t.length <= 24 && +m[2] <= +m[1] && /moths?/.exec(t)[0] === (m[1] === '1' ? 'moth' : 'moths') && / kinds?$/.exec(t)[0] === (m[2] === '1' ? ' kind' : ' kinds'); };
    ok(st.notes.every((x) => tallyOk(x.tally)), 'every tally reads "N moths, K kinds", singular at 1, kinds never above moths, at most 24 characters', st.notes.filter((x) => !tallyOk(x.tally)).map((x) => x.id).join());
    ok(st.notes.find((x) => x.id === 'uncertain').tally === '1 moth, 1 kind' && parseInt(st.notes.find((x) => x.id === 'record').tally, 10) === 94, 'a tally starts with the moth count, which the page reads with parseInt (1 for "1 moth, 1 kind")');
    // the result card: kicker, title from the tally, note a and b; at most 60 words and 320 characters for every night
    const ui = CONFIG.text.ui, cardOf = (x, i) => [E.fill(ui.kickerDaily, { n: i + 1, lane: CONFIG.text.lanes.tricky }), E.fill(ui.morningTally, { tally: x.tally }), x.a, x.b].join(' ');
    const cards = st.notes.map(cardOf), maxWords = Math.max(...cards.map(words)), maxChars = Math.max(...cards.map((c) => [...c].length));
    ok(maxWords <= 60 && maxChars <= 320, 'every result card is at most 60 words and 320 characters', `${maxWords} words, ${maxChars} characters`);
    info(`notes: 35, longest a + b ${Math.max(...lens)} characters; longest card ${maxWords} words, ${maxChars} characters; hook ${words(st.hook)} words`);
    ok(!all.some((s) => /!/.test(s)), 'no exclamation marks');
    ok(!all.some((s) => /\p{Extended_Pictographic}/u.test(s)), 'no emoji');
    ok(!all.some((s) => /\b(color|center|gray|favorite|neighbor|realize)\b/i.test(s)), 'British spelling (spot check)');
    // night 21 looks back on the week ("Three kinds I had to look up"), the round-proof line the round-2 owner ruling set
    ok(!st.notes.some((x) => x.id !== 'new-to-me' && /\b(was|were|had|did|opened|left)\b/i.test(x.a + ' ' + x.b)), 'notes are in the present tense (spot check; night 21 looks back)');
    ok(/^Every bed is lit\. Gran would call that a good night\.$/.test(st.solved), 'the solve line');
    // round 2 (story fix 3): a line per tutorial carries Gran, her trap, her book and my pencil before the first daily
    const tl = st.tutorials || [];
    ok(tl.length === CONFIG.puzzles.length && new Set(tl).size === tl.length && tl.every((x) => x.length <= 90) && /Gran/.test(tl[0]) && /trap/.test(tl[1]) && /book/.test(tl[2]) && /pencil/.test(tl[3]) && !tl.some((x) => x.includes(st.solved) || x.includes(st.helped)), 'a different card line for each tutorial: Gran, the trap, the book, the pencil, and none repeats solved or helped', tl.map((x) => x.length).join('/'));
    const lint = path.join(ROOT, '.claude/skills/puzzle-artifact/scripts/name-lint.mjs');
    if (!fs.existsSync(lint)) { info('name-lint.mjs not found: skipped'); return; }
    const run = (txt) => cp.spawnSync(process.execPath, [lint, '--text', txt], { encoding: 'utf8', timeout: 60000 });
    const r1 = run(all.join(' \n'));
    ok(r1.status === 0 && /VERDICT: PASS \(0 fail, 0 warn/.test(r1.stdout), 'name-lint passes every CONFIG word', r1.stdout.split('\n').filter((l) => /FAIL|WARN|REVIEW|VERDICT/.test(l)).join(' | '));
    const src = fs.readFileSync(ENGINE_FILE, 'utf8'), comments = (src.match(/\/\*[\s\S]*?\*\/|\/\/[^\n]*/g) || []).join('\n');
    const r2 = run(comments);
    ok(r2.status === 0 && /VERDICT: PASS \(0 fail, 0 warn/.test(r2.stdout), 'name-lint passes the engine comments', r2.stdout.split('\n').filter((l) => /FAIL|WARN|REVIEW|VERDICT/.test(l)).join(' | '));
    info('name-lint CONFIG words: ' + (r1.stdout.match(/VERDICT[^\n]*/) || ['?'])[0] + '; engine comments: ' + (r2.stdout.match(/VERDICT[^\n]*/) || ['?'])[0]);
  });

  // ============================================================== sizes
  await group('size', 'shipped bytes (engine.js + content.js) against the Moth Book byte budget', () => {
    let raw = 0, gz = 0;
    for (const f of [ENGINE_FILE, CONTENT_FILE]) {
      const b = fs.readFileSync(f), z = zlib.gzipSync(b, { level: 9 }).length;
      raw += b.length; gz += z;
      info(`${path.basename(f).padEnd(10)} ${b.length.toLocaleString('en')} B raw (${(b.length / 1024).toFixed(1)} KiB), ${z.toLocaleString('en')} B gzip`);
    }
    info(`together ${(raw / 1024).toFixed(1)} KiB raw, ${(gz / 1024).toFixed(1)} KiB gzip`);
    // JUDGE.md 3.15: engine block with comments stripped (as the page build inlines it) <= 73.5 KiB; the CONFIG block
    // (content.js without its module line, comments kept for remixers) <= 16 KiB (14.5 until the round-1 owner ruling
    // re-based the bytes: game part <= 137 KiB, so CONFIG keeps its remix comments and the page's new words).
    const build = optional(path.join(ROOT, 'core/build.js'));
    if (!build || !build.stripInline) { info('core/build.js stripInline not found: budget checks skipped'); return; }
    const eng = Buffer.byteLength(build.stripInline(fs.readFileSync(ENGINE_FILE, 'utf8')));
    const cfgBlock = Buffer.byteLength(fs.readFileSync(CONTENT_FILE, 'utf8').replace(/\nif \(typeof module[^\n]*\n?$/, '\n'));
    ok(eng <= 73.5 * 1024, 'engine block, comments stripped, is at most 73.5 KiB', eng);
    ok(cfgBlock <= 16 * 1024, 'CONFIG block is at most 16 KiB', cfgBlock);
    info(`budget: engine stripped ${(eng / 1024).toFixed(1)} of 73.5 KiB; CONFIG ${(cfgBlock / 1024).toFixed(1)} of 16 KiB; together ${((eng + cfgBlock) / 1024).toFixed(1)} KiB`);
  });

  // ============================================================== summary
  const pass = groups.reduce((a, g) => a + g.pass, 0), n = groups.reduce((a, g) => a + g.n, 0);
  console.log('\n== SUMMARY');
  for (const g of groups) console.log(`   ${g.fail ? 'FAIL' : 'ok  '} ${g.id.padEnd(12)} ${String(g.pass).padStart(4)}/${String(g.n).padEnd(4)} ${(g.ms / 1000).toFixed(1).padStart(6)} s  ${g.title}`);
  console.log(`   ${pass}/${n} checks passed in ${groups.length} groups, ${((now() - T0) / 1000).toFixed(1)} s${SLOW ? ' (--slow)' : ''}`);
  process.exitCode = pass === n ? 0 : 1;
})();
