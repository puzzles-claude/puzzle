'use strict';
// Browser tests for core/src/state.js in Playwright Chromium. Run: node core/test/state.browser.js  (exit code 0 = pass)
// Serves core/ from 127.0.0.1 (port 5821, state's own port, or any free port) with the artifact frame's CSP, loads
// core/test/fixtures/state.html (a 4x4 lamp board wired like API.md §2.4) and checks API.md §5.2 "state › browser":
// a real localStorage round trip, a throwing localStorage getter (memory mode, exact text), two tabs (remote 'tab'),
// the pagehide flush of a pending account write, a corrupt save (fresh + .bad), a v1 save migrated on boot, plus
// mouse and CDP-touch strokes as one undo step, keyboard undo/redo, ARIA and focus ring, prefs across tabs, transfer
// codes between two "devices", a real QuotaExceededError (review regression), light and dark, the 360 px layout and axe.
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const { chromium } = require('playwright');

const CORE = path.join(__dirname, '..');
const AXE = path.join(CORE, '..', 'probes', 'qa-harness', 'node_modules', 'axe-core', 'axe.min.js');
const KEY = 'pz.state-fixture.save';
const TEXT = {
  device: 'Progress is saved on this device only.',
  memory: "Progress isn't saved in this view. It lasts until you close the page.",
  account: 'Progress is saved to your account.',
};
// The frame CSP (research/platform/probe-runtime.md §4), minus the CDN hosts the core never uses.
const CSP = "default-src 'self'; script-src 'self' 'unsafe-inline' 'unsafe-eval' blob:; style-src 'self' 'unsafe-inline'; " +
  "img-src 'self' data: blob:; connect-src 'self' blob:; worker-src 'self' blob:; object-src 'none'; base-uri 'self'";

function serve() {
  const server = http.createServer((req, res) => {
    const rel = decodeURIComponent(new URL(req.url, 'http://x').pathname).replace(/^\/+/, '');
    if (rel === 'away') { res.writeHead(200, { 'content-type': 'text/html; charset=utf-8', 'content-security-policy': CSP }); return res.end('<!doctype html><title>away</title><p>away</p>'); }
    const file = path.join(CORE, rel);
    if (!file.startsWith(CORE + path.sep) || !fs.existsSync(file) || !fs.statSync(file).isFile()) { res.writeHead(404); return res.end('not found'); }
    const type = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8' }[path.extname(file)] || 'application/octet-stream';
    res.writeHead(200, { 'content-type': type, 'content-security-policy': CSP, 'cache-control': 'no-store' });
    res.end(fs.readFileSync(file));
  });
  const listen = (port) => new Promise((ok, fail) => { server.once('error', fail); server.listen(port, '127.0.0.1', () => ok(server)); });
  return listen(5821).catch(() => listen(0));
}

// A stand-in for window.claude with an owner-tier db (shape from probe-persistence.md §2). It keeps its documents in
// localStorage under stub.* so a write made during pagehide can be checked after coming back.
const CLAUDE_STUB = () => {
  if (!location.pathname.endsWith('state.html')) return;
  const read = () => JSON.parse(localStorage.getItem('stub.docs') || '{}');
  const snap = (p) => { const d = read(); return { exists: p in d, data: () => d[p], metadata: { hasPendingWrites: false, fromCache: false } }; };
  const db = { doc: (p) => ({
    get: async () => snap(p),
    set(data) { // records synchronously, answers later, like a real network write
      const d = read(); d[p] = data; localStorage.setItem('stub.docs', JSON.stringify(d));
      localStorage.setItem('stub.sets', String(+(localStorage.getItem('stub.sets') || 0) + 1));
      return new Promise((r) => setTimeout(r, 20));
    },
    async delete() { const d = read(); delete d[p]; localStorage.setItem('stub.docs', JSON.stringify(d)); },
    onSnapshot(next) { setTimeout(() => next(snap(p)), 0); return () => {}; },
  }) };
  const user = { id: async () => 'u_stub', can: async () => true };
  window.claude = { use: async (name) => (name === 'db' ? db : name === 'user' ? user : null) };
};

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
  const URL_FIXTURE = BASE + '/test/fixtures/state.html';
  const browser = await chromium.launch();
  const contexts = [];
  const newContext = async (opts = {}) => { const c = await browser.newContext({ viewport: { width: 800, height: 900 }, ...opts }); contexts.push(c); return c; };
  // A page that fails the check on any console error or page error.
  async function open({ context, init, ctx = {}, url = URL_FIXTURE } = {}) {
    context = context || await newContext(ctx);
    const page = await context.newPage();
    const errors = [];
    page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
    page.on('pageerror', (e) => errors.push(String(e.message)));
    if (init) await page.addInitScript(init);
    await page.goto(url);
    await page.waitForSelector('html[data-ready="1"]', { timeout: 10000 });
    page.errors = errors;
    return page;
  }
  const noErrors = (page) => assert.deepEqual(page.errors, []);
  const pressed = (page) => page.$$eval('#board button', (bs) => bs.map((b) => (b.getAttribute('aria-pressed') === 'true' ? 1 : 0)).join(''));
  const centre = async (page, i) => { const b = await page.locator('#board button').nth(i).boundingBox(); return { x: b.x + b.width / 2, y: b.y + b.height / 2 }; };
  const fx = (page, expr) => page.evaluate(expr);

  try {
    await check('real localStorage round trip: moves survive a reload; plain JSON envelope; device text', async () => {
      const page = await open();
      assert.equal(await page.textContent('#save'), TEXT.device);
      await page.click('#board button[data-i="0"]');
      await page.click('#board button[data-i="5"]');
      assert.equal(await pressed(page), '1000010000000000');
      const env = JSON.parse(await page.evaluate((k) => localStorage.getItem(k), KEY));
      assert.deepEqual(Object.keys(env), ['app', 'v', 'gen', 'savedAt', 'data']);
      assert.equal(env.app, 'state-fixture'); assert.equal(env.v, 2); assert.equal(typeof env.savedAt, 'number');
      assert.deepEqual(env.data.moves, [{ type: 'paint', i: 0, v: 1 }, { type: 'paint', i: 5, v: 1 }]);
      await page.click('#undo');
      await page.reload(); await page.waitForSelector('html[data-ready="1"]');
      assert.equal(await pressed(page), '1000000000000000');
      assert.equal(await page.textContent('#moves'), 'Moves: 1');
      assert.deepEqual(await fx(page, () => [__fx.starts, __fx.boot.source, __fx.hist().canRedo]), [['save'], 'save', true]);
      await page.click('#redo');
      assert.equal(await pressed(page), '1000010000000000', 'the redo tail survived the reload');
      noErrors(page);
    });

    await check('localStorage getter throwing SecurityError: memory mode, the exact memory text, still playable', async () => {
      const init = () => Object.defineProperty(window, 'localStorage', { get() { throw new DOMException('The operation is insecure.', 'SecurityError'); } });
      const page = await open({ init });
      assert.equal(await page.textContent('#save'), TEXT.memory);
      assert.deepEqual(await fx(page, () => [__fx.store.info.mode, __fx.store.info.reason, PZ.state.storage.ok]), ['memory', 'storage-blocked', false]);
      await page.click('#board button[data-i="3"]');
      assert.equal(await pressed(page), '0001000000000000');
      await page.click('#sound');
      assert.equal(await fx(page, () => __fx.prefs.get('sound')), true, 'prefs still work for this page (sound is off by default, C20)');
      await page.reload(); await page.waitForSelector('html[data-ready="1"]');
      assert.equal(await pressed(page), '0000000000000000', 'memory lasts until the page closes');
      noErrors(page);
    });

    await check('two pages on one origin: remote with source tab; adopted while pristine, ignored after moves', async () => {
      const context = await newContext();
      const b = await open({ context }), a = await open({ context });
      await a.click('#board button[data-i="2"]');
      await b.waitForFunction(() => __fx.starts.length === 2);
      assert.deepEqual(await fx(b, () => __fx.starts), ['fresh', 'tab']);
      assert.equal(await pressed(b), '0010000000000000', 'B adopted A\'s move');
      await b.click('#board button[data-i="7"]'); // B saves the adopted move plus its own
      await a.waitForFunction(() => __fx.events.some((e) => e.ev === 'remote' && e.source === 'tab'));
      assert.deepEqual(await fx(a, () => __fx.starts), ['fresh'], 'A has moved, so it keeps its own progress');
      assert.equal(await pressed(a), '0010000000000000');
      // prefs: a setting changed in one tab reaches the other
      await a.click('#sound');
      await b.waitForFunction(() => document.getElementById('sound').checked === true);
      await a.selectOption('#motion', 'reduce');
      await b.waitForFunction(() => document.getElementById('motion').value === 'reduce');
      noErrors(a); noErrors(b);
    });

    await check('account mode with a stub db: pagehide flushes the pending account write; status text', async () => {
      const context = await newContext();
      const page = await open({ context, init: CLAUDE_STUB });
      await page.waitForFunction((t) => document.getElementById('save').textContent === t, TEXT.account);
      assert.equal(await fx(page, () => localStorage.getItem('stub.sets')), null, 'nothing to upload at connect');
      await page.click('#board button[data-i="9"]');
      assert.equal(await fx(page, () => localStorage.getItem('stub.sets')), null, 'the account write waits 600 ms');
      await page.goto(BASE + '/away'); // pagehide inside the delay
      const back = await open({ context, init: CLAUDE_STUB });
      const stub = await fx(back, () => [localStorage.getItem('stub.sets'), JSON.parse(localStorage.getItem('stub.docs'))['data/users/u_stub/save']]);
      assert.equal(stub[0], '1');
      assert.deepEqual(stub[1].data.moves, [{ type: 'paint', i: 9, v: 1 }]);
      assert.equal(typeof stub[1].savedAt, 'number');
      assert.equal(await pressed(back), '0000000001000000');
      assert.equal(await back.textContent('#save'), TEXT.account);
      noErrors(page); noErrors(back);
    });

    await check('a corrupt save boots fresh and leaves .bad; a v1 save is migrated on boot', async () => {
      const page = await open();
      await page.evaluate((k) => { localStorage.setItem(k, '{corrupt'); }, KEY);
      await page.reload(); await page.waitForSelector('html[data-ready="1"]');
      assert.deepEqual(await fx(page, () => [__fx.boot.source, __fx.boot.status, __fx.starts]), ['fresh', 'corrupt', ['fresh']]);
      assert.equal(await fx(page, () => localStorage.getItem('pz.state-fixture.save.bad')), '{corrupt');
      assert.equal(await pressed(page), '0000000000000000');
      await page.click('#board button[data-i="1"]');
      assert.equal(await fx(page, () => localStorage.getItem('pz.state-fixture.save.bad')), '{corrupt', 'saving continues; .bad stays');
      await page.evaluate((k) => localStorage.setItem(k, JSON.stringify({ app: 'state-fixture', v: 1, gen: 'x.1', savedAt: 5, data: { log: [{ type: 'toggle', i: 0 }, { type: 'toggle', i: 15 }] } })), KEY);
      await page.reload(); await page.waitForSelector('html[data-ready="1"]');
      assert.deepEqual(await fx(page, () => [__fx.boot.source, __fx.boot.status]), ['save', 'migrated']);
      assert.equal(await pressed(page), '1000000000000001');
      noErrors(page);
    });

    await check('mouse drag paints a stroke that is one undo step; restart is undoable', async () => {
      const page = await open();
      const p0 = await centre(page, 4), p3 = await centre(page, 7);
      await page.mouse.move(p0.x, p0.y); await page.mouse.down();
      await page.mouse.move(p3.x, p3.y, { steps: 12 }); await page.mouse.up();
      assert.equal(await pressed(page), '0000111100000000');
      assert.equal(await page.textContent('#moves'), 'Moves: 1');
      assert.deepEqual(await fx(page, () => __fx.hist().log()), [{ type: 'batch', actions: [4, 5, 6, 7].map((i) => ({ type: 'paint', i, v: 1 })) }]);
      await page.click('#undo');
      assert.equal(await pressed(page), '0000000000000000', 'one undo removes the whole stroke');
      await page.click('#redo');
      await page.click('#restart');
      assert.equal(await pressed(page), '0000000000000000');
      await page.click('#undo');
      assert.equal(await pressed(page), '0000111100000000', 'restart is undoable');
      noErrors(page);
    });

    await check('CDP touch drag across 4 cells: one stroke, zero pointercancel, 44 px targets at 360 px, no scroll', async () => {
      const page = await open({ ctx: { viewport: { width: 360, height: 740 }, hasTouch: true, isMobile: true } });
      const cdp = await page.context().newCDPSession(page);
      const pts = [];
      for (const i of [1, 5, 9, 13]) pts.push(await centre(page, i));
      const touch = (type, p) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: p ? [{ x: p.x, y: p.y, id: 1 }] : [] });
      await touch('touchStart', pts[0]);
      for (let k = 0; k < 3; k++) for (let s = 1; s <= 5; s++) {
        const a = pts[k], b = pts[k + 1];
        await touch('touchMove', { x: a.x + (b.x - a.x) * s / 5, y: a.y + (b.y - a.y) * s / 5 });
      }
      await touch('touchEnd');
      await page.waitForFunction(() => !__fx.hist().inStroke);
      assert.equal(await pressed(page), '0100010001000100');
      assert.equal(await fx(page, () => __fx.pointercancel), 0);
      assert.equal(await page.textContent('#moves'), 'Moves: 1');
      const layout = await page.evaluate(() => ({
        overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
        small: [...document.querySelectorAll('button, select')].map((b) => b.getBoundingClientRect()).filter((r) => r.width < 44 || r.height < 44).length,
      }));
      assert.deepEqual(layout, { overflow: 0, small: 0 });
      // a tap toggles once (no double toggle from the click that follows)
      await page.tap('#board button[data-i="0"]');
      assert.equal(await pressed(page), '1100010001000100');
      noErrors(page);
    });

    await check('keyboard: arrows move a roving focus with a visible ring; Space toggles; Ctrl+Z / Ctrl+Y; ARIA', async () => {
      const page = await open();
      await page.locator('#board button[data-i="0"]').focus();
      await page.keyboard.press('ArrowRight'); await page.keyboard.press('ArrowDown');
      assert.equal(await fx(page, () => document.activeElement.dataset.i), '5');
      const ring = await page.evaluate(() => { const s = getComputedStyle(document.activeElement); return [document.activeElement.matches(':focus-visible'), s.outlineStyle, s.outlineWidth]; });
      assert.deepEqual(ring, [true, 'solid', '3px']);
      await page.keyboard.press('Space');
      assert.equal(await pressed(page), '0000010000000000');
      assert.equal(await page.getAttribute('#board button[data-i="5"]', 'aria-label'), 'on, row 2, column 2');
      await page.keyboard.press('Control+z');
      assert.equal(await pressed(page), '0000000000000000');
      assert.equal(await page.textContent('#live'), 'Undone');
      assert.equal(await page.getAttribute('#undo', 'aria-disabled'), 'true');
      await page.keyboard.press('Control+y');
      assert.equal(await pressed(page), '0000010000000000');
      assert.equal(await page.getAttribute('#redo', 'aria-disabled'), 'true');
      assert.equal(await fx(page, () => document.activeElement.dataset.i), '5', 'focus stays on the board');
      assert.equal(await page.getAttribute('#save', 'role'), 'status');
      assert.equal(await page.getAttribute('#board', 'aria-label'), 'Lamp board, 4 by 4');
      assert.equal(await page.evaluate(() => scrollY), 0, 'arrow keys did not scroll');
      noErrors(page);
    });

    await check('transfer code: progress moves to another device (a separate browser context); bad codes are refused', async () => {
      const a = await open();
      await a.click('#board button[data-i="10"]'); await a.click('#board button[data-i="11"]');
      await a.click('#export');
      const code = await a.inputValue('#code');
      assert.match(code, /^PZ1\.state-fixture\.[A-Za-z0-9_-]+\.[0-9a-z]+$/);
      const b = await open();
      await b.fill('#code', code.slice(0, 30) + (code[30] === 'A' ? 'B' : 'A') + code.slice(31));
      await b.click('#import');
      assert.match(await b.textContent('#live'), /didn't work \(checksum\)/);
      await b.fill('#code', '  ' + code + '\n');
      await b.click('#import');
      assert.equal(await pressed(b), '0000000000110000');
      assert.equal(await b.textContent('#live'), 'Progress loaded');
      assert.deepEqual(JSON.parse(await b.evaluate((k) => localStorage.getItem(k), KEY)).data.moves.length, 2);
      noErrors(a); noErrors(b);
    });

    await check('real quota error: storage.get returns the newest value, a save that does not fit gives memory mode, then recovers', async () => {
      const page = await open();
      const r = await page.evaluate(() => {
        const S = PZ.state, st = S.store({ app: 'state-fixture', slot: 'quota' }), big = 'x'.repeat(6e6); // over Chromium's quota
        S.storage.set('pz.state-fixture.stats', 'small');
        const setBig = S.storage.set('pz.state-fixture.stats', big), got = S.storage.get('pz.state-fixture.stats').length;
        st.save({ big });
        const during = [st.info.mode, st.info.reason, st.text()];
        st.save({ small: 1 });
        const after = [st.info.mode, st.info.reason, st.text()];
        S.storage.remove('pz.state-fixture.stats');
        return { setBig, got, during, after, device: JSON.parse(localStorage.getItem('pz.state-fixture.quota')).data };
      });
      assert.deepEqual(r, { setBig: false, got: 6e6, during: ['memory', 'device-save-failed', TEXT.memory], after: ['device', '', TEXT.device], device: { small: 1 } });
      noErrors(page);
    });

    await check('light and dark follow prefers-color-scheme and data-theme', async () => {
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
        await page.click('#board button[data-i="6"]');
        await page.addScriptTag({ path: AXE });
        const v = await page.evaluate(async () => (await axe.run(document, { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'] } })).violations.map((x) => x.id + ': ' + x.nodes.length));
        assert.deepEqual(v, [], scheme);
        noErrors(page);
      }
    });
  } finally {
    for (const c of contexts) await c.close().catch(() => {});
    await browser.close().catch(() => {});
    server.close();
  }
  console.log(results.join('\n'));
  console.log('\n' + (results.length - failed) + '/' + results.length + ' passed');
  process.exit(failed ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
