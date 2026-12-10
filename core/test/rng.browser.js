'use strict';
// Browser tests for core/src/rng.js in Playwright Chromium. Run: node core/test/rng.browser.js  (exit code 0 = pass)
// Serves core/ from 127.0.0.1 (port 5811, rng's own port, or any free port) with the artifact frame's CSP, loads
// core/test/fixtures/rng.html and checks: cross-engine golden vectors, routes and hashchange echoes, offThread in a
// real blob worker (scripts by id and by source, timeout, cancel, errors) and its sliced fallback, plus the fixture's
// mouse / keyboard / touch use, ARIA, focus ring, light and dark, 360 px layout and axe.
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const { chromium } = require('playwright');

const CORE = path.join(__dirname, '..');
const RNG_SRC = fs.readFileSync(path.join(CORE, 'src', 'rng.js'), 'utf8');
require(path.join(CORE, 'src', 'rng.js'));
require(path.join(CORE, 'src', 'codes.js')); // codes, routes and links: the pz-codes block since core 0.2
const R = globalThis.PZ.rng, C = globalThis.PZ.codes;
const AXE = path.join(CORE, '..', 'probes', 'qa-harness', 'node_modules', 'axe-core', 'axe.min.js');
// The frame CSP (research/platform/probe-runtime.md §4), minus the CDN hosts the core never uses.
const CSP = "default-src 'self'; script-src 'self' 'unsafe-inline' 'unsafe-eval' blob:; style-src 'self' 'unsafe-inline'; " +
  "img-src 'self' data: blob:; connect-src 'self' blob:; worker-src 'self' blob:; object-src 'none'; base-uri 'self'";
// A stricter host (e.g. a downloaded copy behind its own CSP): blob: workers refused. Chromium then fires an error
// event on the Worker instead of throwing from the constructor. Served for any URL with ?csp=noblob.
const CSP_NOBLOB = CSP.replace("worker-src 'self' blob:", "worker-src 'self'");

function serve() {
  const server = http.createServer((req, res) => {
    const rel = decodeURIComponent(new URL(req.url, 'http://x').pathname).replace(/^\/+/, '');
    const file = path.join(CORE, rel);
    if (!file.startsWith(CORE + path.sep) || !fs.existsSync(file) || !fs.statSync(file).isFile()) { res.writeHead(404); return res.end('not found'); }
    const type = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8' }[path.extname(file)] || 'application/octet-stream';
    res.writeHead(200, { 'content-type': type, 'content-security-policy': /[?&]csp=noblob/.test(req.url) ? CSP_NOBLOB : CSP, 'cache-control': 'no-store' });
    res.end(fs.readFileSync(file));
  });
  const listen = (port) => new Promise((ok, fail) => { server.once('error', fail); server.listen(port, '127.0.0.1', () => ok(server)); });
  return listen(5811).catch(() => listen(0));
}

// Same function runs in node and in the page.
function goldenRun(rng, seed) {
  const r = rng.create(seed);
  return { u32: Array.from({ length: 8 }, () => r.next() * 4294967296), int10: r.int(10), shuffle: r.shuffle([0, 1, 2, 3, 4, 5, 6, 7, 8, 9]), pick: r.pick(['w', 'x', 'y', 'z']),
    sample: r.sample(['a', 'b', 'c', 'd', 'e'], 3), weighted: [r.weighted([1, 2, 3]), r.weighted({ a: 1, b: 2 })], forked: r.fork('f').int(1000), hash: rng.hash(seed + '!') };
}
const SEEDS = ['a', 12345, 'pz:g1:daily:2026-12-10', 'ünïcode ✓'];
const expectedOrder = (code) => R.create(R.seed('fixture', 1, 'p', code)).shuffle([1, 2, 3, 4, 5, 6]);

const results = [];
let failed = 0;
async function check(name, fn) {
  const t0 = Date.now();
  try { await fn(); results.push('ok - ' + name + ' (' + (Date.now() - t0) + ' ms)'); }
  catch (e) { failed++; results.push('not ok - ' + name + '\n    ' + String(e && e.stack || e).split('\n').slice(0, 6).join('\n    ')); }
}

(async () => {
  const server = await serve();
  const BASE = 'http://127.0.0.1:' + server.address().port;
  const URL_FIXTURE = BASE + '/test/fixtures/rng.html';
  const browser = await chromium.launch();
  const contexts = [];
  // A page that fails the check on any console error or page error (except the ones a check expects).
  async function open({ url = URL_FIXTURE, init, ctx = {} } = {}) {
    const context = await browser.newContext({ viewport: { width: 800, height: 700 }, ...ctx });
    contexts.push(context);
    const page = await context.newPage();
    const errors = [];
    page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
    page.on('pageerror', (e) => errors.push(String(e.message)));
    for (const fn of [].concat(init || [])) await page.addInitScript(fn);
    await page.goto(url);
    await page.waitForSelector('html[data-ready="1"]', { timeout: 10000 }).catch(() => {});
    page.errors = errors;
    return page;
  }
  const noErrors = (page, allow = []) => assert.deepEqual(page.errors.filter((e) => !allow.some((re) => re.test(e))), []);

  try {
    await check('golden vectors, daily numbers and codes are identical in Chromium and node', async () => {
      const page = await open();
      const fromPage = await page.evaluate(([src, seeds]) => {
        const run = new Function('return ' + src)();
        return { golden: seeds.map((s) => run(PZ.rng, s)), day: PZ.rng.daily.number('2026-12-10'), from: PZ.rng.daily.fromNumber(400),
          code: PZ.codes.fromInt(99999, 7), toInt: PZ.codes.toInt('K7M-2QX'), parse: PZ.codes.parse('ooo-ooo') };
      }, [goldenRun.toString(), SEEDS]);
      assert.deepEqual(fromPage.golden, SEEDS.map((s) => goldenRun(R, s)));
      assert.deepEqual(fromPage, { ...fromPage, day: 343, from: R.daily.fromNumber(400), code: C.fromInt(99999, 7), toInt: C.toInt('K7M-2QX'), parse: C.parse('ooo-ooo') });
      noErrors(page);
      // the same over file:// with the plain <script src>
      const file = await open({ url: 'file://' + path.join(CORE, 'test', 'fixtures', 'rng.html') });
      assert.deepEqual(await file.evaluate(([src, s]) => new Function('return ' + src)()(PZ.rng, s), [goldenRun.toString(), 'a']), goldenRun(R, 'a'));
      noErrors(file);
    });

    await check('Math.random tripwire: the module and fixture never call it', async () => {
      const page = await open({ init: () => { window.__random = 0; Math.random = () => { window.__random++; throw new Error('Math.random called'); }; } });
      await page.click('#new');
      const n = await page.evaluate(async () => {
        const r = PZ.rng.create('x'); r.shuffle([1, 2, 3]); r.weighted([1, 1]); PZ.codes.make(); PZ.rng.daily.key();
        await PZ.rng.offThread(function* () { yield 1; return 2; }, null, { worker: false });
        return window.__random;
      });
      assert.equal(n, 0);
      noErrors(page);
    });

    await check('fixture by mouse: New puzzle sets #p-CODE, shows the code, announces it, and the order matches node', async () => {
      const page = await open();
      assert.equal(await page.textContent('#code'), 'none');
      await page.click('#new');
      const s = await page.evaluate(() => ({ hash: location.hash, code: window.__shown[window.__shown.length - 1], out: document.getElementById('code').textContent,
        live: document.getElementById('live').textContent, order: [...document.querySelectorAll('#order li')].map((li) => Number(li.textContent)), shown: window.__shown.length }));
      assert.equal(s.hash, '#p-' + s.code);
      assert.ok(C.parse(s.code).ok);
      assert.equal(s.out, C.format(s.code));
      assert.equal(s.live, 'Puzzle ' + C.format(s.code) + ' is ready');
      assert.deepEqual(s.order, expectedOrder(s.code));
      assert.equal(s.shown, 1); // the hashchange echo of route.set did not re-render
      noErrors(page);
    });

    await check('keyboard: Tab reaches the button with a visible focus ring; Enter and Space make new puzzles', async () => {
      const page = await open();
      await page.keyboard.press('Tab');
      const f = await page.evaluate(() => { const el = document.activeElement, cs = getComputedStyle(el);
        return { id: el.id, visible: el.matches(':focus-visible'), outline: parseFloat(cs.outlineWidth), style: cs.outlineStyle }; });
      assert.deepEqual(f, { id: 'new', visible: true, outline: 3, style: 'solid' });
      await page.keyboard.press('Enter');
      await page.keyboard.press('Space');
      const shown = await page.evaluate(() => window.__shown);
      assert.equal(shown.length, 2);
      assert.notEqual(shown[0], shown[1]);
      assert.equal(await page.evaluate(() => location.hash), '#p-' + shown[1]);
      noErrors(page);
    });

    await check('touch at 360 px: tap works, 44 px targets, no horizontal scroll, ARIA in place', async () => {
      const page = await open({ ctx: { viewport: { width: 360, height: 740 }, hasTouch: true, isMobile: true } });
      await page.tap('#new');
      assert.equal(await page.evaluate(() => window.__shown.length), 1);
      const m = await page.evaluate(() => { const b = document.getElementById('new').getBoundingClientRect(), live = document.getElementById('live');
        return { w: b.width, h: b.height, scroll: document.documentElement.scrollWidth, client: document.documentElement.clientWidth,
          live: [live.getAttribute('aria-live'), live.getAttribute('aria-atomic')], items: document.querySelectorAll('#order li').length }; });
      assert.ok(m.w >= 44 && m.h >= 44, JSON.stringify(m));
      assert.ok(m.scroll <= m.client, JSON.stringify(m));
      assert.deepEqual(m.live, ['polite', 'true']);
      assert.equal(m.items, 6);
      assert.equal(await page.getByRole('button', { name: 'New puzzle' }).count(), 1);
      assert.equal(await page.getByRole('list', { name: 'Puzzle order' }).count(), 1);
      noErrors(page);
    });

    await check('light and dark: prefers-color-scheme and a late data-theme both apply', async () => {
      const page = await open();
      const bg = () => page.evaluate(() => getComputedStyle(document.body).backgroundColor);
      await page.emulateMedia({ colorScheme: 'light' }); assert.equal(await bg(), 'rgb(246, 244, 238)');
      await page.emulateMedia({ colorScheme: 'dark' }); assert.equal(await bg(), 'rgb(22, 24, 29)');
      await page.evaluate(() => document.documentElement.setAttribute('data-theme', 'light')); assert.equal(await bg(), 'rgb(246, 244, 238)');
      await page.emulateMedia({ colorScheme: 'light' });
      await page.evaluate(() => document.documentElement.setAttribute('data-theme', 'dark')); assert.equal(await bg(), 'rgb(22, 24, 29)');
      noErrors(page);
    });

    await check('axe: no WCAG 2.2 AA violations on the fixture, light and dark', async () => {
      if (!fs.existsSync(AXE)) throw new Error('axe-core not found at ' + AXE);
      for (const scheme of ['light', 'dark']) {
        const page = await open({ ctx: { colorScheme: scheme } });
        await page.click('#new');
        await page.addScriptTag({ path: AXE });
        const v = await page.evaluate(async () => (await axe.run(document, { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'] } })).violations.map((x) => x.id + ': ' + x.nodes.length));
        assert.deepEqual(v, [], scheme);
        noErrors(page);
      }
    });

    await check('route.set, get and subscribe with echo suppression; the viewer hash at load and on navigation', async () => {
      const page = await open();
      const code = C.fromInt(4242, 6);
      const r = await page.evaluate(async (code) => {
        const wait = () => new Promise((ok) => setTimeout(ok, 80)), seen = [];
        const un = PZ.codes.route.subscribe((r) => seen.push(r && r.raw));
        const out = { set: PZ.codes.route.set('p', code) };
        await wait(); out.afterSet = seen.slice(); out.hash = location.hash; out.get = PZ.codes.route.get();
        out.same = PZ.codes.route.set('p', code); out.histLen0 = history.length;
        location.hash = 'level-3'; await wait();                 // someone else changes the hash
        location.hash = 'n=4'; await wait();                     // an invalid hash reaches subscribers as null
        history.back(); await wait(); history.back(); await wait(); // back to #p-CODE: navigation, not an echo
        out.seen = seen.slice();
        out.bad = [PZ.codes.route.set('n=4'), PZ.codes.route.set('settings'), PZ.codes.route.set('comment', '1'), PZ.codes.route.set('a_b')];
        out.hashAfterBad = location.hash;
        PZ.codes.route.clear(); await wait();
        out.cleared = location.hash; out.seenAfterClear = seen.slice(); out.getCleared = PZ.codes.route.get();
        un(); un();
        location.hash = 'x-1'; await wait(); out.afterUnsub = seen.length;
        out.shown = window.__shown.slice();
        return out;
      }, code);
      assert.equal(r.set, true);
      assert.deepEqual(r.afterSet, []);
      assert.equal(r.hash, '#p-' + code);
      assert.deepEqual(r.get, { name: 'p', arg: code, raw: 'p-' + code });
      assert.equal(r.same, true);
      assert.deepEqual(r.seen, ['level-3', null, 'level-3', 'p-' + code]);
      assert.deepEqual(r.bad, [false, false, false, false]);
      assert.equal(r.hashAfterBad, '#p-' + code);
      assert.equal(r.cleared, '');
      assert.deepEqual(r.seenAfterClear, r.seen);
      assert.equal(r.getCleared, null);
      assert.equal(r.afterUnsub, r.seen.length);
      assert.deepEqual(r.shown, [code]); // the fixture re-rendered only on the back navigation, never on its own echo
      noErrors(page);
      // two quick set() calls in one task: Chromium fires two hashchange events, and both echoes are skipped;
      // a later Back to one of those hashes is a real navigation and reaches subscribers
      const quick = await page.evaluate(async () => {
        const wait = () => new Promise((ok) => setTimeout(ok, 80)), seen = [];
        const un = PZ.codes.route.subscribe((r) => seen.push(r && r.raw));
        PZ.codes.route.set('p', 'AAAA'); PZ.codes.route.set('p', 'BBBB'); await wait();
        const afterSets = seen.slice();
        history.back(); await wait();
        un();
        return { afterSets, seen, hash: location.hash };
      });
      assert.deepEqual(quick, { afterSets: [], seen: ['p-AAAA'], hash: '#p-AAAA' });
      noErrors(page);
      // a hash present at load (the viewer passes #p-CODE in) picks the puzzle; it survives a reload
      const other = C.fromInt(777, 6);
      const p2 = await open({ url: URL_FIXTURE + '#p-' + other });
      assert.equal(await p2.textContent('#code'), C.format(other));
      await p2.reload(); await p2.waitForSelector('html[data-ready="1"]');
      assert.equal(await p2.textContent('#code'), C.format(other));
      assert.deepEqual(await p2.evaluate(() => [...document.querySelectorAll('#order li')].map((li) => Number(li.textContent))), expectedOrder(other));
      noErrors(p2);
    });

    await check('offThread scripts define PZ and Engine in the worker (by <script> id, src= via importScripts, and by source)', async () => {
      const page = await open();
      const r = await page.evaluate(async (rngSrc) => {
        const probe = () => ({ pz: typeof PZ, create: typeof PZ.rng.create, engine: typeof Engine, doc: typeof document, order: Engine.generate('w', 5) });
        const engineSrc = document.getElementById('engine').text;
        const out = { byId: await PZ.rng.offThread(probe, null, { scripts: ['pz-core', 'engine'] }),
          bySource: await PZ.rng.offThread(probe, null, { scripts: [rngSrc, engineSrc] }),
          main: await PZ.rng.offThread(probe, null, { worker: false }) };
        out.none = await PZ.rng.offThread(probe, null).then(() => 'resolved', (e) => e.code + ': ' + e.message);
        try { PZ.rng.offThread(probe, null, { scripts: ['no-such-id'] }); out.missing = 'no throw'; } catch (e) { out.missing = e.name; }
        return out;
      }, RNG_SRC);
      const want = { pz: 'object', create: 'function', engine: 'object', doc: 'undefined', order: R.create('w').shuffle([1, 2, 3, 4, 5]) };
      assert.deepEqual(r.byId, want);
      assert.deepEqual(r.bySource, want);
      assert.deepEqual(r.main, { ...want, doc: 'object' }); // the fallback ran on the page
      assert.match(r.none, /^worker-error: .*PZ is not defined/);
      assert.equal(r.missing, 'TypeError');
      noErrors(page);
    });

    const GEN = function* (input) { // seeded generation that yields progress
      const out = [];
      for (let i = 0; i < input.n; i++) { out.push(Engine.generate(input.seed + '/' + i, 8)); if (i % 200 === 0) yield i; }
      const r = PZ.rng.create(input.seed);
      return { out, tail: [r.int(1000), r.pick(['a', 'b', 'c']), PZ.rng.daily.number('2026-12-10')] };
    };
    const genNode = (input) => {
      const out = [];
      for (let i = 0; i < input.n; i++) out.push(R.create(input.seed + '/' + i).shuffle([1, 2, 3, 4, 5, 6, 7, 8]));
      const r = R.create(input.seed);
      return { out, tail: [r.int(1000), r.pick(['a', 'b', 'c']), 343] };
    };

    await check('offThread: worker result deep-equals the main-thread result and node; progress <= 10/s; error codes', async () => {
      const page = await open();
      const r = await page.evaluate(async (genSrc) => {
        const gen = new Function('return ' + genSrc)(), code = (p) => p.then(() => 'resolved', (e) => e.code + (e instanceof Error ? '' : ' (not an Error)'));
        const input = { seed: 'pz:g1:daily:2026-12-10', n: 3000 }, opts = { scripts: ['pz-core', 'engine'] };
        const out = { worker: await PZ.rng.offThread(gen, input, opts), main: await PZ.rng.offThread(gen, input, { worker: false }) };
        const prog = [], t0 = performance.now();
        await PZ.rng.offThread(function* () { const end = performance.now() + 450; let i = 0; while (performance.now() < end) yield i++; return i; }, null, { onProgress: (p) => prog.push(p) });
        out.progress = { n: prog.length, ms: performance.now() - t0, rising: prog.every((v, i) => i === 0 || v > prog[i - 1]) };
        let t = performance.now();
        out.timeout = await code(PZ.rng.offThread(() => { for (;;) {} }, null, { timeoutMs: 50 })); out.timeoutMs = performance.now() - t;
        const p = PZ.rng.offThread(() => { for (;;) {} }); setTimeout(() => p.cancel(), 30);
        t = performance.now(); out.cancel = await code(p); out.cancelMs = performance.now() - t;
        out.throws = await PZ.rng.offThread(() => { throw new Error('boom'); }).then(() => 'resolved', (e) => e.code + ': ' + e.message);
        out.async = await PZ.rng.offThread(async (x) => x * 3, 14);
        out.uncloneable = await code(PZ.rng.offThread(() => () => 1));
        out.badInput = await code(PZ.rng.offThread((x) => x, { f() {} }));
        out.syntax = await code(PZ.rng.offThread((x) => x, 1, { scripts: ['this is not javascript ((('] }));
        const mine = { a: [1] }, mutated = await PZ.rng.offThread((x) => { x.a.push(2); return x; }, mine);
        out.copy = [mine.a.length, mutated.a.length];
        return out;
      }, GEN.toString());
      assert.deepEqual(r.worker, r.main);
      assert.deepEqual(r.worker, genNode({ seed: 'pz:g1:daily:2026-12-10', n: 3000 }));
      assert.ok(r.progress.n >= 2 && r.progress.n <= Math.ceil(r.progress.ms / 100) + 1 && r.progress.rising, JSON.stringify(r.progress));
      assert.equal(r.timeout, 'timeout'); assert.ok(r.timeoutMs >= 45 && r.timeoutMs < 1000, 'timeout after ' + r.timeoutMs);
      assert.equal(r.cancel, 'cancelled'); assert.ok(r.cancelMs < 1000);
      assert.equal(r.throws, 'worker-error: boom');
      assert.equal(r.async, 42);
      assert.equal(r.uncloneable, 'worker-error');
      assert.equal(r.badInput, 'worker-error');
      assert.equal(r.syntax, 'worker-error');
      assert.deepEqual(r.copy, [1, 2]); // the worker works on a copy of the input
      noErrors(page, [/SyntaxError|Unexpected identifier|not javascript/i]); // the deliberate syntax error may be logged by the worker
    });

    const countBlobUrls = () => { // init script: counts blob URLs made and released
      window.__blobs = { made: 0, revoked: 0 };
      const make = URL.createObjectURL, revoke = URL.revokeObjectURL;
      URL.createObjectURL = function (b) { window.__blobs.made++; return make.call(URL, b); };
      URL.revokeObjectURL = function (u) { window.__blobs.revoked++; return revoke.call(URL, u); };
    };
    for (const [label, init, url, allow] of [
      ['Worker deleted', () => { delete window.Worker; }],
      ['Worker constructor throws (CSP in an engine that throws)', () => { window.Worker = class { constructor() { throw new DOMException('blocked by CSP', 'SecurityError'); } }; }],
      ['real CSP without blob: in worker-src', () => {}, URL_FIXTURE + '?csp=noblob', [/violates the following Content Security Policy directive: "worker-src 'self'"/]],
    ]) {
      await check('offThread fallback (' + label + '): same result, sliced so frames keep coming (rAF gaps < 50 ms)', async () => {
        const page = await open({ init: [countBlobUrls, init], url });
        const r = await page.evaluate(async (genSrc) => {
          const gen = new Function('return ' + genSrc)(), input = { seed: 'pz:g1:daily:2026-12-10', n: 3000 };
          const result = await PZ.rng.offThread(gen, input, { scripts: ['pz-core', 'engine'] });
          const gaps = []; let on = true, last = performance.now();
          const tick = (t) => { gaps.push(t - last); last = t; if (on) requestAnimationFrame(tick); };
          requestAnimationFrame(tick);
          await new Promise((ok) => setTimeout(ok, 100));
          const work = await PZ.rng.offThread(function* () { const end = performance.now() + 400; let i = 0; while (performance.now() < end) { i++; if (i % 50 === 0) yield i; } return i; }, null);
          on = false;
          const code = await PZ.rng.offThread(function* () { for (;;) yield; }, null, { timeoutMs: 60 }).then(() => 'resolved', (e) => e.code);
          const where = await PZ.rng.offThread(() => typeof document, null, { scripts: ['pz-core'] });
          // the fallback copies like a worker: the caller's input is untouched, non-cloneable values fail the same way
          const mine = { a: [1] }, mutated = await PZ.rng.offThread((x) => { x.a.push(2); return x; }, mine);
          const clone = [mine.a.length, mutated.a.length, mutated !== mine,
            await PZ.rng.offThread(() => () => 1).then(() => 'resolved', (e) => e.code),
            await PZ.rng.offThread((x) => x, { f() {} }).then(() => 'resolved', (e) => e.code)];
          let missing; try { PZ.rng.offThread((x) => x, 1, { scripts: ['no-such-id'] }); missing = 'no throw'; } catch (e) { missing = e.name; }
          await new Promise((ok) => setTimeout(ok, 50));
          return { result, work, maxGap: Math.max(...gaps.slice(2)), frames: gaps.length, code, where, clone, missing, blobs: window.__blobs };
        }, GEN.toString());
        assert.deepEqual(r.result, genNode({ seed: 'pz:g1:daily:2026-12-10', n: 3000 }));
        assert.ok(r.work > 0);
        assert.ok(r.frames >= 10 && r.maxGap < 50, 'frames ' + r.frames + ', max gap ' + r.maxGap.toFixed(1) + ' ms');
        assert.equal(r.code, 'timeout');
        assert.equal(r.where, 'object'); // it really ran on the page, not in a worker
        assert.deepEqual(r.clone, [1, 2, true, 'worker-error', 'worker-error']);
        assert.equal(r.missing, 'TypeError'); // a typo in a script id shows on every device, not only where Worker exists
        assert.equal(r.blobs.revoked, r.blobs.made, 'blob URLs (each holds every script source) are released: ' + JSON.stringify(r.blobs));
        noErrors(page, allow);
      });
    }
  } finally {
    for (const c of contexts) await c.close().catch(() => {});
    await browser.close().catch(() => {});
    server.close();
  }
  console.log(results.join('\n'));
  console.log(failed ? '\n' + failed + ' failed' : '\nall ' + results.length + ' passed');
  process.exit(failed ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
