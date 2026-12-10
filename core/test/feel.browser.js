'use strict';
// Browser tests for core/src/feel.js in Playwright Chromium. Run: node core/test/feel.browser.js  (exit code 0 = pass)
// Serves core/ from 127.0.0.1 (port 5851, or 5852: feel's own two ports) with the artifact frame's CSP, loads
// core/test/fixtures/feel.html and checks (API.md §5.2 "feel › browser"): play() is false before any gesture; a mouse
// click, a key press and a touch tap each unlock audio (state 'running'), and the unlocking click's own play() is
// scheduled; real Web Audio runs every recipe with the 35 ms gap and the 12-voice cap; sound off / on from a click;
// vibrate is called only with prefs.haptics; reduced motion (shake -> is-flash, no confetti, win <= 200 ms); full
// motion (win 650-800 ms, ripple on every cell, confetti canvas aria-hidden, click-through, removed); focus never
// moves; the flash colour follows light and dark; 360 px without horizontal scroll; FLIP; the hidden-page timer;
// the Math.random tripwire; sandbox failures (no AudioContext, a throwing constructor, no WAAPI, storage throwing
// SecurityError); axe in light and dark. Any console error or page error fails the check that caused it.
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const { chromium } = require('playwright');

const CORE = path.join(__dirname, '..');
const AXE = path.join(CORE, '..', 'probes', 'qa-harness', 'node_modules', 'axe-core', 'axe.min.js');
// The frame CSP (research/platform/probe-runtime.md §4), minus the CDN hosts the core never uses.
const CSP = "default-src 'self'; script-src 'self' 'unsafe-inline' 'unsafe-eval' blob:; style-src 'self' 'unsafe-inline'; " +
  "img-src 'self' data: blob:; connect-src 'self' blob:; worker-src 'self' blob:; object-src 'none'; base-uri 'self'";

function serve() {
  const server = http.createServer((req, res) => {
    const rel = decodeURIComponent(new URL(req.url, 'http://x').pathname).replace(/^\/+/, '');
    const file = path.join(CORE, rel);
    if (!file.startsWith(CORE + path.sep) || !fs.existsSync(file) || !fs.statSync(file).isFile()) { res.writeHead(404); return res.end('not found'); }
    const type = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8' }[path.extname(file)] || 'application/octet-stream';
    res.writeHead(200, { 'content-type': type, 'content-security-policy': CSP, 'cache-control': 'no-store' });
    res.end(fs.readFileSync(file));
  });
  const listen = (port) => new Promise((ok, fail) => { server.once('error', fail); server.listen(port, '127.0.0.1', () => ok(server)); });
  return listen(5851).catch(() => listen(5852)); // feel's own two ports only (API.md §0): other agents share this machine
}

const results = [];
let failed = 0;
async function check(name, fn) {
  const t0 = Date.now();
  try { await fn(); results.push('ok - ' + name + ' (' + (Date.now() - t0) + ' ms)'); }
  catch (e) { failed++; results.push('not ok - ' + name + '\n    ' + String(e && e.stack || e).split('\n').slice(0, 6).join('\n    ')); }
}
const sleep = (ms) => new Promise((ok) => setTimeout(ok, ms));
// Poll a page expression until it is truthy (or time out with the last value).
async function until(page, expr, ms = 1000) {
  const end = Date.now() + ms;
  let v;
  while (Date.now() < end) { v = await page.evaluate(expr); if (v) return v; await sleep(10); }
  throw new Error('timed out waiting for ' + expr + ' (last: ' + JSON.stringify(v) + ')');
}
// Records Math.random calls instead of allowing them (the API.md §2.11 tripwire).
const TRIPWIRE = () => { window.__random = 0; window.__realRandom = Math.random; Math.random = () => { window.__random++; throw new Error('Math.random called'); }; };

(async () => {
  const server = await serve();
  const BASE = 'http://127.0.0.1:' + server.address().port;
  const FIXTURE = BASE + '/test/fixtures/feel.html';
  const browser = await chromium.launch();
  const contexts = [];
  // A fresh context and page; errors collects console errors and page errors, and done() asserts there were none.
  async function open({ query = '', init = [], ctx = {}, scheme = 'light', motion = 'no-preference' } = {}) {
    const context = await browser.newContext({ viewport: { width: 800, height: 900 }, colorScheme: scheme, reducedMotion: motion, ...ctx });
    contexts.push(context);
    const page = await context.newPage();
    const errors = [];
    page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
    page.on('pageerror', (e) => errors.push(String(e.message)));
    await page.addInitScript(TRIPWIRE);
    for (const s of [].concat(init)) await page.addInitScript(s);
    await page.goto(FIXTURE + query);
    page.done = async () => {
      assert.deepEqual(errors, [], 'no console or page errors');
      assert.equal(await page.evaluate(() => window.__random), 0, 'Math.random never called');
    };
    return page;
  }

  try {
    await check('before any gesture: play() is false, state is locked; nothing is scheduled', async () => {
      const page = await open();
      const r = await page.evaluate(() => ({ state: PZ.sound.state(), play: PZ.feel.play('tap'), solve: PZ.feel.play('solve'), version: PZ.feel.version }));
      assert.deepEqual(r, { state: 'locked', play: false, solve: false, version: '0.4.0' });
      await page.done();
    });

    await check('mouse click unlocks audio: the click\'s own play() is scheduled; state running; play() true afterwards', async () => {
      const page = await open();
      await page.click('#place');
      assert.equal(await page.evaluate(() => __fx.firstPlay), true, 'first tap is not silent (scheduled during the pending resume)');
      await until(page, () => PZ.sound.state() === 'running', 500);
      assert.equal(await page.evaluate(() => PZ.feel.play('tap')), true);
      assert.equal(await page.evaluate(() => PZ.sound.unlock()), 'running');
      assert.equal(await page.evaluate(() => document.getElementById('status').textContent), 'Placed 1');
      await page.done();
    });

    await check('keyboard: Tab shows a focus ring; Enter unlocks audio and acts; focus stays on the button', async () => {
      const page = await open();
      await page.keyboard.press('Tab');
      const ring = await page.evaluate(() => { const a = document.activeElement; const s = getComputedStyle(a); return { id: a.id, style: s.outlineStyle, w: s.outlineWidth }; });
      assert.deepEqual(ring, { id: 'place', style: 'solid', w: '3px' });
      await page.keyboard.press('Enter');
      await until(page, () => PZ.sound.state() === 'running', 500);
      assert.equal(await page.evaluate(() => __fx.firstPlay), true);
      assert.equal(await page.evaluate(() => document.activeElement.id), 'place', 'pop() does not move focus');
      // a plain key press on body is an activation too
      const p2 = await open();
      await p2.keyboard.press('KeyA');
      await until(p2, () => PZ.sound.state() === 'running', 500);
      await page.done(); await p2.done();
    });

    await check('touch at 360 px: a tap unlocks audio; targets >= 44 px; no horizontal scroll, even with the light layer up', async () => {
      const page = await open({ ctx: { viewport: { width: 360, height: 740 }, hasTouch: true, isMobile: true } });
      await page.tap('#place');
      await until(page, () => PZ.sound.state() === 'running', 500);
      assert.equal(await page.evaluate(() => __fx.firstPlay), true);
      const sizes = await page.evaluate(() => Array.from(document.querySelectorAll('button')).map((b) => { const r = b.getBoundingClientRect(); return Math.min(r.width, r.height); }));
      assert.ok(sizes.every((s) => s >= 44), 'buttons >= 44 px: ' + sizes);
      await page.tap('#win');
      await until(page, () => !!document.querySelector('.pz-fx'), 600);
      const o = await page.evaluate(() => ({ sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth, fx: document.querySelector('.pz-fx').getAttribute('aria-hidden') }));
      assert.ok(o.sw <= o.cw, 'no horizontal scroll: ' + JSON.stringify(o));
      assert.equal(o.fx, 'true', 'the light layer is hidden from screen readers');
      await until(page, () => __fx.winMs !== null, 1500);
      await page.done();
    });

    await check('real Web Audio: every recipe schedules; 35 ms same-sound gap; 12-voice cap; voices free up', async () => {
      const page = await open();
      await page.click('#error'); // unlock with a real click
      await until(page, () => PZ.sound.state() === 'running', 500);
      const r = await page.evaluate(async () => {
        const wait = (ms) => new Promise((ok) => setTimeout(ok, ms));
        await wait(60);
        const each = {};
        for (const n of PZ.sound.names()) { each[n] = PZ.feel.play(n, { step: 2 }); await wait(5); }
        await wait(2500); // everything has ended
        const gap = [PZ.feel.play('tap'), PZ.feel.play('tap')];
        await wait(45);
        gap.push(PZ.feel.play('tap'));
        for (let i = 0; i < 20; i++) PZ.sound.define('long' + i, (a) => a.tone(200 + 20 * i, 600, { gain: 0.02 }));
        await wait(100);
        let cap = 0;
        for (let i = 0; i < 20; i++) if (PZ.feel.play('long' + i)) cap++;
        await wait(900);
        return { each, gap, cap, after: PZ.feel.play('long0') };
      });
      assert.ok(Object.values(r.each).every(Boolean), 'every recipe scheduled: ' + JSON.stringify(r.each));
      assert.deepEqual(r.gap, [true, false, true]);
      assert.equal(r.cap, 12);
      assert.equal(r.after, true, 'voices free up after they end');
      await page.done();
    });

    await check('sound off: play() false and state muted; the Sound toggle click turns it on and unlocks in that click', async () => {
      const page = await open({ query: '?sound=0' });
      await page.click('#place');
      assert.deepEqual(await page.evaluate(() => [__fx.firstPlay, PZ.sound.state()]), [false, 'muted']);
      assert.equal(await page.getAttribute('#sound', 'aria-pressed'), 'false');
      await page.click('#sound');
      assert.equal(await page.getAttribute('#sound', 'aria-pressed'), 'true');
      await until(page, () => PZ.sound.state() === 'running', 500);
      assert.equal(await page.evaluate(() => PZ.feel.play('remove')), true);
      await page.click('#sound');
      assert.deepEqual(await page.evaluate(() => [PZ.sound.state(), PZ.feel.play('hint')]), ['muted', false]);
      await page.done();
    });

    await check('haptics: a navigator.vibrate stub is called only when prefs.haptics is on', async () => {
      const stub = () => { window.__vib = []; Object.defineProperty(Navigator.prototype, 'vibrate', { configurable: true, value(p) { window.__vib.push(p); return true; } }); };
      const page = await open({ init: stub });
      await page.click('#place');
      assert.deepEqual(await page.evaluate(() => [__vib.length, __fx.haptics]), [0, [false]]);
      await page.click('#haptics');
      await page.click('#place');
      assert.deepEqual(await page.evaluate(() => [__vib, __fx.haptics]), [[10], [false, true]]);
      // a vibrate that throws (sandbox policy) returns false and never escapes
      await page.evaluate(() => Object.defineProperty(Navigator.prototype, 'vibrate', { configurable: true, value() { throw new Error('blocked'); } }));
      assert.equal(await page.evaluate(() => PZ.feel.haptic(20)), false);
      await page.done();
    });

    await check('reduced motion (emulated): shake returns null and flashes; no animations; win holds ~300 ms, lit but still', async () => {
      const page = await open({ motion: 'reduce' });
      assert.equal(await page.evaluate(() => PZ.feel.reduced()), true);
      await page.click('#error');
      const r = await page.evaluate(() => {
        const cell = __fx.cellEl(2, 2);
        return { shake: __fx.shake, flash: cell.classList.contains('is-flash'), shadow: getComputedStyle(cell).boxShadow,
          css: !!document.querySelector('style[data-pz-css="feel"]'), anims: document.getAnimations().length, pop: PZ.feel.pop(cell) };
      });
      assert.equal(r.shake, null); assert.equal(r.flash, true); assert.equal(r.css, true);
      assert.match(r.shadow, /inset/, 'the flash is visible: ' + r.shadow);
      assert.equal(r.anims, 0); assert.equal(r.pop, null);
      await sleep(350);
      assert.equal(await page.evaluate(() => __fx.cellEl(2, 2).classList.contains('is-flash')), false, 'flash removed after 300 ms');
      await page.click('#win');
      const ms = await until(page, () => __fx.winMs, 1000);
      assert.ok(ms >= 280 && ms <= 420, 'win holds the solved board, then resolves in ' + Math.round(ms) + ' ms (card <= 350 ms target + timer slack)');
      assert.equal(await page.evaluate(() => document.getAnimations().length), 0, 'nothing moves');
      assert.equal(await page.evaluate(() => document.querySelectorAll('.pz-fx>i.is-on').length), 25, 'the board ends lit (the end state, set at once)');
      // prefs override the OS: motion 'full' animates even with the OS set to reduce
      assert.equal(await page.evaluate(() => { __fx.prefs.set('motion', 'full'); return !!PZ.feel.pop(__fx.cellEl(0, 0)); }), true);
      await page.done();
    });

    await check('full motion: a 120 ms breath, the card at 650-800 ms; light on every cell, click-through; a tap or key skips and is swallowed', async () => {
      const page = await open();
      await page.focus('#place');
      await page.click('#win');
      const full = await until(page, () => __fx.winMs, 1500);
      assert.ok(full >= 650 && full <= 800, 'untouched, win resolves in ' + Math.round(full) + ' ms');
      await until(page, () => document.getAnimations().length === 0, 2000);
      assert.equal(await page.evaluate(() => document.getAnimations().length), 0, 'stillness after the win (C2 §10)');
      await page.click('#win');
      const early = await page.evaluate(() => document.querySelectorAll('.pz-fx>i').length && document.getAnimations().length);
      assert.equal(early, 0, 'the held breath: nothing lights in the first 120 ms');
      await sleep(250);
      const mid = await page.evaluate(() => {
        const fx = document.querySelector('.pz-fx'), b = document.getElementById('move').getBoundingClientRect(), c = __fx.cellEl(2, 2).getBoundingClientRect();
        const hit = document.elementFromPoint(b.x + b.width / 2, b.y + b.height / 2), onCell = document.elementFromPoint(c.x + c.width / 2, c.y + c.height / 2);
        const lit = Array.from(document.querySelectorAll('.pz-fx>i')).filter((i) => i.getAnimations().length > 0 || i.classList.contains('is-on')).length;
        return { hidden: fx.getAttribute('aria-hidden'), pe: getComputedStyle(fx).pointerEvents, hit: hit && hit.id, cell: onCell === __fx.cellEl(2, 2), lit, state: PZ.sound.state() };
      });
      assert.deepEqual(mid, { hidden: 'true', pe: 'none', hit: 'move', cell: true, lit: 25, state: 'running' });
      // v0.2: a tap skips the sequence at once and is swallowed: it never lands on the control underneath (Undo, a cell)
      await page.click('#move');
      const ms = await until(page, () => __fx.winMs, 1500);
      assert.ok(ms >= 240 && ms <= 400, 'the tap at ~250 ms skips to the card: ' + Math.round(ms) + ' ms');
      assert.equal(await page.evaluate(() => __fx.clicks.move), undefined, 'the skipping tap never reaches the button underneath');
      assert.equal(await page.evaluate(() => document.getAnimations().length), 0, 'every light event finished at once');
      assert.equal(await page.evaluate(() => document.activeElement.id), 'win', 'the skipping tap does not move focus to the button underneath');
      await page.click('#move'); // after the skip, taps work again
      assert.equal(await page.evaluate(() => __fx.clicks.move), 1);
      // a key skips too, and is swallowed (Enter does not activate the focused button)
      await page.click('#win'); await sleep(200);
      const before = await page.evaluate(() => __fx.clicks.place || 0);
      await page.keyboard.press('Enter');
      const ms2 = await until(page, () => __fx.winMs, 1500);
      assert.ok(ms2 < 450, 'Enter skips: ' + Math.round(ms2) + ' ms');
      assert.equal(await page.evaluate(() => __fx.clicks.place || 0), before, 'the skipping key is swallowed');
      assert.equal(await page.evaluate(() => document.getElementById('status').textContent), 'Solved');
      await page.done();
    });

    await check('animations: pop and shake return running Animations; the light events set their end class at once and leave nothing running', async () => {
      const page = await open();
      const r = await page.evaluate(() => {
        const el = __fx.cellEl(1, 1);
        const a = [PZ.feel.pop(el), PZ.feel.shake(el)];
        return { types: a.map((x) => x && x.constructor.name), durations: a.map((x) => x.effect.getTiming().duration), flash: el.classList.contains('is-flash') };
      });
      assert.deepEqual(r, { types: ['Animation', 'Animation'], durations: [140, 300], flash: false });
      const L = await page.evaluate(async () => {
        const out = {};
        const skipped = await PZ.feel.solve((L) => {
          const f = PZ.feel.fx(document.getElementById('board'), 5, 5);
          out.ms = { ignite: L.ignite(f.cells.slice(0, 5)), expose: L.expose(f.cells.slice(5, 10)), douse: L.douse(f.cells.slice(10, 12)), sweep: L.sweep(f.layer),
            stars: L.stars(f.layer, [[10, 10, 3], [50, 40, 4], [80, 20, 2]], [[0, 1], [1, 2]]) };
          out.classes = [f.cells[0].className, f.cells[5].className, f.cells[10].className];
          out.running = document.getAnimations().length;
          out.filter = document.getAnimations().some((a) => a.effect.getKeyframes().some((k) => 'filter' in k));
        }, { cardAt: 700 });
        await new Promise((ok) => setTimeout(ok, 900));
        out.after = document.getAnimations().length; out.skipped = skipped;
        return out;
      });
      assert.deepEqual(L.classes, ['is-on', 'is-on', 'is-out'], 'end states set at once');
      assert.ok(L.running > 10, 'they animate into them: ' + L.running);
      assert.equal(L.filter, false, 'never filter');
      assert.ok(Object.values(L.ms).every((x) => x > 0 && x <= 1200), JSON.stringify(L.ms));
      assert.deepEqual([L.after, L.skipped], [0, false], 'zero running animations afterwards');
      await page.done();
    });

    await check('the flash colour follows light and dark (CanvasText fallback without PZ.theme)', async () => {
      const shadow = async (scheme) => {
        const page = await open({ scheme, motion: 'reduce' });
        await page.click('#error');
        const s = await page.evaluate(() => getComputedStyle(__fx.cellEl(2, 2)).boxShadow);
        await page.done();
        return s;
      };
      const light = await shadow('light'), dark = await shadow('dark');
      assert.match(light, /rgb\(0, 0, 0\)/, 'light: ' + light);
      assert.match(dark, /rgb\(255, 255, 255\)/, 'dark: ' + dark);
    });

    await check('timer: pauses when the page is hidden and after idleMs; play() is false while hidden', async () => {
      const page = await open();
      await page.click('#place');
      const r = await page.evaluate(() => {
        let now = 0, vis = 'visible';
        Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => vis });
        const fire = (v) => { vis = v; document.dispatchEvent(new Event('visibilitychange')); };
        const t = PZ.feel.timer({ now: () => now, idleMs: 5000 });
        t.start(); now = 2000;
        fire('hidden'); now = 60000;
        const hidden = [t.elapsed(), t.running, PZ.feel.play('tap')];
        fire('visible'); now = 61000;
        const back = [t.elapsed(), t.running];
        now = 90000;
        const idle = [t.elapsed(), t.running];
        t.input(); now = 90500;
        return { hidden, back, idle, after: t.elapsed(), json: t.toJSON(), short: PZ.feel.formatTime(t.complete()), long: PZ.feel.formatTime(247000, { long: true }) };
      });
      assert.deepEqual(r, { hidden: [2000, false, false], back: [3000, true], idle: [7000, false], after: 7500, json: { ms: 7500, completed: false }, short: '0:07', long: '4 minutes 7 seconds' });
      await page.done();
    });

    await check('Chromium matches node: rippleDelays and formatTime are identical (determinism)', async () => {
      require(path.join(CORE, 'src', 'feel.js'));
      const N = globalThis.PZ.feel;
      const page = await open();
      const run = (F) => ({ r: F.rippleDelays(7, 9, { r: 1, c: 6 }), t: [0, 61000, 3725000].map((x) => F.formatTime(x, { long: true })) });
      const inPage = await page.evaluate('(' + run.toString() + ')(PZ.feel)');
      assert.deepEqual(inPage, JSON.parse(JSON.stringify(run(N))));
      await page.done();
    });

    await check('sandbox failures: no AudioContext, storage throwing SecurityError, no WAAPI: the page still works without errors', async () => {
      const hostile = () => {
        delete window.AudioContext; delete window.webkitAudioContext;
        delete Element.prototype.animate;
        for (const k of ['localStorage', 'sessionStorage']) Object.defineProperty(window, k, { configurable: true, get() { throw new DOMException('The operation is insecure.', 'SecurityError'); } });
      };
      const page = await open({ init: hostile });
      await page.click('#place');
      await page.click('#error');
      await page.click('#move');
      await page.click('#win');
      const ms = await until(page, () => __fx.winMs, 1500);
      const r = await page.evaluate(async () => ({ state: PZ.sound.state(), plays: __fx.plays, pop: __fx.pop, shake: __fx.shake, unlock: await PZ.sound.unlock() }));
      assert.deepEqual(r, { state: 'unavailable', plays: [false], pop: false, shake: null, unlock: 'unavailable' });
      assert.ok(ms >= 650 && ms <= 800);
      await page.done();
      // an AudioContext constructor that throws (a locked-down frame)
      const p2 = await open({ init: () => { window.AudioContext = function () { throw new DOMException('blocked', 'NotAllowedError'); }; } });
      await p2.click('#place');
      assert.deepEqual(await p2.evaluate(() => [PZ.sound.state(), __fx.firstPlay]), ['unavailable', false]);
      await p2.done();
    });

    // ---- review 2026-12-10: one check per bug found in the browser, plus the 30x30 performance budget
    await check('review: a mouse drag stroke is audible from its first cell (mouse pointerdown unlocks); a touch pointerdown alone does not', async () => {
      const page = await open();
      await page.evaluate(() => {
        __fx.strokePlays = [];
        document.getElementById('board').addEventListener('pointermove', (e) => { if (e.buttons) __fx.strokePlays.push(PZ.feel.play('tap')); });
      });
      const box = await page.locator('#board').boundingBox();
      await page.mouse.move(box.x + 10, box.y + 10);
      await page.mouse.down();
      await page.mouse.move(box.x + 60, box.y + 10, { steps: 2 });
      const during = await page.evaluate(() => ({ plays: __fx.strokePlays.slice(), state: PZ.sound.state() }));
      await page.mouse.up();
      assert.ok(during.plays.length >= 1 && during.plays[0] === true, 'the first stroke cell plays: ' + JSON.stringify(during));
      // touch: pointerdown is not an activation, so no AudioContext exists until the finger lifts
      const p2 = await open({ ctx: { viewport: { width: 360, height: 740 }, hasTouch: true, isMobile: true } });
      const cdp = await p2.context().newCDPSession(p2);
      const b2 = await p2.locator('#board').boundingBox();
      await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: b2.x + 10, y: b2.y + 10 }] });
      assert.equal(await p2.evaluate(() => PZ.sound.state()), 'locked', 'no context on touch down');
      await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
      await until(p2, () => PZ.sound.state() === 'running', 500);
      await page.done(); await p2.done();
    });

    await check('idle (check 46): after N ms without input, zero rAF calls; ambient CSS animations pause; input and visibility wake it', async () => {
      const page = await open();
      const r = await page.evaluate(async () => {
        const wait = (ms) => new Promise((ok) => setTimeout(ok, ms));
        let raf = 0, steps = 0;
        const real = window.requestAnimationFrame.bind(window);
        window.requestAnimationFrame = (fn) => { raf++; return real(fn); };
        const amb = document.createElement('div'); amb.className = 'pz-ambient';
        document.body.append(amb);
        const st = document.createElement('style'); st.textContent = '@keyframes spin{to{transform:rotate(1turn)}}.pz-ambient{animation:spin 1s linear infinite}'; document.head.append(st);
        const changes = [];
        const w = PZ.feel.idle({ after: 300, onChange: (v) => changes.push(v) });
        const l = PZ.feel.loop(() => { steps++; });
        await wait(150);
        const awake = { idle: w.idle, steps, attr: document.documentElement.hasAttribute('data-pz-idle'), play: getComputedStyle(amb).animationPlayState };
        await wait(400);
        raf = 0; const s0 = steps;
        await wait(1000);
        const asleep = { idle: w.idle, raf, steps: steps - s0, attr: document.documentElement.hasAttribute('data-pz-idle'), play: getComputedStyle(amb).animationPlayState };
        document.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }));
        await wait(100);
        const woke = { idle: w.idle, steps: steps - s0, attr: document.documentElement.hasAttribute('data-pz-idle') };
        Object.defineProperty(document, 'hidden', { configurable: true, get: () => true });
        document.dispatchEvent(new Event('visibilitychange'));
        const hidden = w.idle;
        Object.defineProperty(document, 'hidden', { configurable: true, get: () => false });
        document.dispatchEvent(new Event('visibilitychange'));
        const shown = w.idle;
        l.stop(); w.off();
        raf = 0; await wait(200);
        return { awake, asleep, woke, hidden, shown, after: raf, changes };
      });
      assert.deepEqual([r.awake.idle, r.awake.attr, r.awake.play], [false, false, 'running']);
      assert.ok(r.awake.steps > 3, 'loop runs while awake: ' + r.awake.steps);
      assert.deepEqual(r.asleep, { idle: true, raf: 0, steps: 0, attr: true, play: 'paused' }, 'idle: zero rAF, ambient paused');
      assert.equal(r.woke.idle, false); assert.ok(r.woke.steps > 0, 'input wakes the loop'); assert.equal(r.woke.attr, false);
      assert.equal(r.hidden, true, 'hidden page is idle at once'); assert.equal(r.shown, false);
      assert.equal(r.after, 0, 'a stopped loop asks for no frames');
      assert.deepEqual(r.changes.slice(0, 3), [true, false, true]);
      await page.done();
    });

    await check('idle demo (C18): shown at most twice; any input cancels it within one frame; zero animations afterwards', async () => {
      const page = await open();
      const r = await page.evaluate(async () => {
        const wait = (ms) => new Promise((ok) => setTimeout(ok, ms)), frame = () => new Promise((ok) => requestAnimationFrame(() => ok()));
        let cleaned = 0;
        const d = PZ.feel.demo((L) => { const f = PZ.feel.fx(document.getElementById('board'), 5, 5); L.ignite(f.cells.slice(0, 9), { dur: 600 }); return () => { cleaned++; f.layer.remove(); }; }, { after: 100, again: 150, times: 2 });
        await wait(160);
        const during = document.getAnimations().length;
        document.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }));
        await frame();
        const next = document.getAnimations().length;
        await wait(1500);
        return { during, next, after: document.getAnimations().length, shown: d.shown, cleaned, layer: !!document.querySelector('.pz-fx') };
      });
      assert.ok(r.during > 0, 'the demo plays: ' + r.during);
      assert.deepEqual([r.next, r.after, r.shown, r.cleaned, r.layer], [0, 0, 1, 1, false], 'cancelled within one frame, never back');
      const p2 = await open();
      const shown = await p2.evaluate(async () => {
        const d = PZ.feel.demo((L) => { L.sweep(document.getElementById('board'), { dur: 60 }); }, { after: 20, again: 30, times: 2 });
        await new Promise((ok) => setTimeout(ok, 800));
        return [d.shown, document.getAnimations().length];
      });
      assert.deepEqual(shown, [2, 0], 'at most twice, then still');
      await page.done(); await p2.done();
    });

    await check('review: 30x30 board: the win lights 900 cells, scheduled in under 50 ms, and still resolves at ~760 ms', async () => {
      const page = await open();
      const r = await page.evaluate(async () => {
        const host = document.createElement('div');
        host.className = 'pz-grid';
        host.style.cssText = '--pz-cols:30;position:relative;display:grid;grid-template-columns:repeat(30,10px);gap:1px';
        for (let i = 0; i < 900; i++) host.appendChild(document.createElement('span')).style.cssText = 'width:10px;height:10px;background:GrayText';
        document.body.appendChild(host);
        const cellEl = (r, c) => host.children[r * 30 + c];
        let sync = 0, anims = 0;
        const t0 = performance.now();
        await PZ.feel.win({ cellEl, rows: 30, cols: 30, from: { r: 29, c: 29 }, compose: (L) => {
          const a = performance.now(), f = PZ.feel.fx(host, 30, 30), d = PZ.feel.rippleDelays(30, 30, { r: 29, c: 29 });
          f.cells.forEach((e, i) => L.ignite(e, { delay: d[Math.floor(i / 30)][i % 30] }));
          sync = performance.now() - a; anims = document.getAnimations().length;
        } });
        return { sync, anims, win: performance.now() - t0 };
      });
      assert.ok(r.sync < 50, '900 light events scheduled in ' + r.sync.toFixed(1) + ' ms');
      assert.equal(r.anims, 900);
      assert.ok(r.win >= 650 && r.win <= 850, 'win resolved in ' + Math.round(r.win) + ' ms');
      await page.done();
    });

    await check('axe: no WCAG 2.2 AA violations in light and dark, with the flash and the light layer present', async () => {
      if (!fs.existsSync(AXE)) throw new Error('axe-core not found at ' + AXE);
      const axeSrc = fs.readFileSync(AXE, 'utf8');
      for (const scheme of ['light', 'dark']) {
        const page = await open({ scheme });
        await page.click('#win');
        await page.evaluate(() => { __fx.cellEl(0, 0).classList.add('is-flash'); });
        await until(page, () => !!document.querySelector('.pz-fx'), 600);
        assert.equal(await page.evaluate(() => window.__random), 0);
        await page.evaluate(() => { Math.random = window.__realRandom; }); // axe itself uses Math.random; feel is done by now
        await page.addScriptTag({ content: axeSrc });
        const v = await page.evaluate(async () => (await axe.run(document, { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'] } }))
          .violations.map((x) => x.id + ': ' + x.nodes.map((n) => n.target.join(' ')).join(', ')));
        assert.deepEqual(v, [], scheme + ' violations');
        await page.done();
      }
    });
  } finally {
    for (const c of contexts) await c.close().catch(() => {});
    await browser.close().catch(() => {});
    server.close();
  }
  console.log(results.join('\n'));
  console.log(failed ? '\n' + failed + ' failed' : '\nall ' + results.length + ' passed');
  process.exit(failed ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
