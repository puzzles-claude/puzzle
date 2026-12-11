'use strict';
// Browser tests for core/src/input.js in Playwright Chromium. Run: node core/test/input.browser.js  (exit code 0 = pass)
// Serves core/ from 127.0.0.1 (port 5831, input's own port, or any free port) with the artifact frame's CSP and loads
// core/test/fixtures/input.html. Covers API.md §5.2 "input › browser": ARIA structure and roving tabindex, arrows
// stopping at edges with the edge cue, focus ring, every key, mouse tap / right-click, CDP touch long-press and drags
// (zero pointercancel), gap-filled fast drags, Escape, the AT click, keys before any click, live regions with the
// NBSP repeat, refresh() keeping nodes and focus, overlay mode at dpr 2, 360 px layout and the 24 px warning, axe in
// light and dark, user activation inside onAction (so feel.play can start audio), and sandbox failures.
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const { chromium } = require('playwright');

const CORE = path.join(__dirname, '..');
const AXE = path.join(CORE, '..', 'probes', 'qa-harness', 'node_modules', 'axe-core', 'axe.min.js');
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
  return listen(5831).catch(() => listen(0));
}

const results = [];
let failed = 0;
async function check(name, fn) {
  const t0 = Date.now();
  try { await fn(); results.push('ok - ' + name + ' (' + (Date.now() - t0) + ' ms)'); }
  catch (e) { failed++; results.push('not ok - ' + name + '\n    ' + String(e && e.stack || e).split('\n').slice(0, 8).join('\n    ')); }
}
const sleep = (ms) => new Promise((ok) => setTimeout(ok, ms));
const NBSP = ' ';

(async () => {
  const server = await serve();
  const FIXTURE = 'http://127.0.0.1:' + server.address().port + '/test/fixtures/input.html';
  const browser = await chromium.launch();
  // A fresh context per check; any console error or page error fails it unless `allow` matches.
  async function open({ build = {}, init, ctx = {}, scheme = 'light', allow = null, query = '' } = {}) {
    const context = await browser.newContext({ viewport: { width: 800, height: 700 }, colorScheme: scheme, ...ctx });
    const page = await context.newPage();
    const errors = [];
    page.on('console', (m) => { if (m.type() === 'error' && !(allow && allow.test(m.text()))) errors.push(m.text()); });
    page.on('pageerror', (e) => errors.push(String(e.message)));
    if (init) await page.addInitScript(init);
    await page.goto(FIXTURE + query);
    await page.waitForFunction(() => window.__fx && window.__fx.ready);
    if (build) await page.evaluate((b) => window.__fx.build(b), build);
    page.errors = errors;
    page.done = async () => { assert.deepEqual(errors, [], 'console or page errors'); await context.close(); };
    return page;
  }
  const log = (page, kind) => page.evaluate((k) => window.__fx.log.filter((e) => !k || e[0] === k), kind);
  const clearLog = (page) => page.evaluate(() => { window.__fx.log.length = 0; window.__fx.events.length = 0; });
  const active = (page) => page.evaluate(() => { const a = document.activeElement; return a && a.dataset && a.dataset.r != null ? [+a.dataset.r, +a.dataset.c] : (a && (a.id || a.tagName)); });
  const polite = (page) => page.evaluate(() => document.querySelector('[data-pz-live="polite"]').textContent);
  // centre of cell (r, c) in page coordinates
  const at = (page, r, c, fx = 0.5, fy = 0.5) => page.evaluate(([r, c, fx, fy]) => {
    const b = window.__fx.grid.cellEl(r, c).getBoundingClientRect(); return { x: b.left + b.width * fx, y: b.top + b.height * fy };
  }, [r, c, fx, fy]);
  async function touchDrag(page, pts, { holdMs = 0 } = {}) {
    const cdp = await page.context().newCDPSession(page);
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [pts[0]] });
    if (holdMs) await sleep(holdMs);
    for (const p of pts.slice(1)) await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [p] });
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    await cdp.detach();
    await sleep(60);
  }

  try {
    await check('ARIA: grid > row > gridcell, labelled and described, exactly one tabindex=0, value-first labels', async () => {
      const page = await open({ build: { givens: { '1,2': '3' }, bad: { '0,1': 1 } } });
      const s = await page.evaluate(() => {
        const g = document.querySelector('[data-pz-board]');
        const cells = [...g.querySelectorAll('[role=gridcell]')];
        return { role: g.getAttribute('role'), label: g.getAttribute('aria-label'), desc: g.getAttribute('aria-describedby'),
          rows: g.querySelectorAll(':scope > [role=row]').length, cells: cells.length, stops: cells.filter((c) => c.tabIndex === 0).length,
          rowsOk: [...g.querySelectorAll('[role=row]')].every((r) => r.querySelectorAll(':scope > [role=gridcell]').length === 6),
          first: cells[0].getAttribute('aria-label'), given: cells[8].getAttribute('aria-label'), ro: cells[8].getAttribute('aria-readonly'),
          bad: cells[1].getAttribute('aria-label'), inv: cells[1].getAttribute('aria-invalid'), cls: cells[8].className,
          data: [cells[8].dataset.r, cells[8].dataset.c, cells[8].hasAttribute('data-pz-cell')], hidden: cells[8].firstChild.getAttribute('aria-hidden'),
          text: cells[8].textContent, cssLayer: document.querySelector('style[data-pz-css="input"]').textContent.startsWith('@layer pz'),
          cols: g.style.getPropertyValue('--pz-cols') };
      });
      assert.deepEqual([s.role, s.label, s.desc, s.rows, s.cells, s.stops, s.rowsOk], ['grid', 'Test board', 'rules', 6, 36, 1, true]);
      assert.equal(s.first, 'blank, row 1, column 1');
      assert.equal(s.given, '3, given, row 2, column 3');
      assert.equal(s.ro, 'true');
      assert.equal(s.bad, 'blank, wrong, row 1, column 2');
      assert.equal(s.inv, 'true');
      assert.match(s.cls, /\bpz-cell\b.*\bis-given\b/);
      assert.match(s.cls, /\bpz-region-1\b/);
      assert.deepEqual(s.data, ['1', '2', true]);
      assert.equal(s.hidden, 'true');
      assert.equal(s.text, '3');
      assert.equal(s.cssLayer, true);
      assert.equal(s.cols, '6');
      await page.done();
    });

    await check('CSS: one <style data-pz-css="input">, every var(--pz-*) has a fallback', async () => {
      const page = await open();
      const css = await page.evaluate(() => { window.__fx.build({}); return [...document.querySelectorAll('style[data-pz-css="input"]')].map((s) => s.textContent); });
      assert.equal(css.length, 1);
      const bare = css[0].match(/var\(--pz-[a-z0-9-]+\)/g);
      assert.equal(bare, null, 'var() without fallback: ' + bare);
      await page.done();
    });

    await check('keyboard: Tab enters at the one stop, arrows stop at edges with "Edge" (NBSP repeat), Home/End, Ctrl+Home/End, PgUp/PgDn', async () => {
      const page = await open();
      await page.focus('#outside');
      await page.keyboard.press('Tab');
      assert.deepEqual(await active(page), [0, 0]);
      for (let i = 0; i < 7; i++) await page.keyboard.press('ArrowRight'); // 5 moves, then 2 edge hits
      assert.deepEqual(await active(page), [0, 5]);
      assert.equal(await polite(page), 'Edge' + NBSP, 'two edge hits: the second differs by a no-break space');
      await page.keyboard.press('ArrowRight');
      assert.equal(await polite(page), 'Edge');
      await page.keyboard.press('ArrowUp');
      assert.equal(await polite(page), 'Edge' + NBSP);
      await page.keyboard.press('Home'); assert.deepEqual(await active(page), [0, 0]);
      await page.keyboard.press('End'); assert.deepEqual(await active(page), [0, 5]);
      await page.keyboard.press('Control+End'); assert.deepEqual(await active(page), [5, 5]);
      await page.keyboard.press('Control+Home'); assert.deepEqual(await active(page), [0, 0]);
      await page.keyboard.press('PageDown'); assert.deepEqual(await active(page), [0, 0], 'PageUp/PageDown were cut in 0.2: the cursor stays');
      await page.evaluate(() => window.scrollTo(0, 0));
      const stops = await page.evaluate(() => [...document.querySelectorAll('[role=gridcell]')].filter((c) => c.tabIndex === 0).length);
      assert.equal(stops, 1);
      const ring = await page.evaluate(() => { const s = getComputedStyle(document.activeElement); return [s.outlineStyle, s.outlineWidth, document.activeElement.matches(':focus-visible')]; });
      assert.deepEqual(ring, ['solid', '3px', true], 'visible focus ring');
      const cursor = await page.evaluate(() => window.__fx.grid.cursor);
      assert.deepEqual(cursor, { r: 0, c: 0 });
      assert.ok((await log(page, 'cursor')).length >= 6, 'onCursor called');
      await page.keyboard.press('Tab');
      assert.notDeepEqual(await active(page), [0, 0], 'Tab leaves the grid (no trap)');
      await page.keyboard.press('Shift+Tab');
      assert.deepEqual(await active(page), [0, 0], 'Shift+Tab returns to the last cell');
      await page.done();
    });

    await check('keyboard: edge pref "sound" calls onCue, "none" is silent; default onCue is PZ.feel.play', async () => {
      const page = await open({ build: { grid: { edge: 'sound' } } });
      await page.evaluate(() => window.__fx.grid.focus());
      await page.keyboard.press('ArrowUp');
      assert.deepEqual(await log(page, 'cue'), [['cue', 'edge']]);
      assert.equal(await polite(page), '', 'sound only: no speech');
      await page.evaluate(() => { window.__fx.grid.setOption('edge', 'none'); });
      await page.keyboard.press('ArrowLeft');
      assert.equal((await log(page, 'cue')).length, 1);
      // without onCue the board calls PZ.feel.play('edge') when feel is loaded
      const played = await page.evaluate(() => {
        const calls = []; window.PZ.feel = { play: (n) => { calls.push(n); return true; } };
        window.__fx.build({ grid: { edge: 'sound', onCue: undefined } }); window.__fx.grid.focus();
        document.activeElement.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowUp', bubbles: true, cancelable: true }));
        return calls;
      });
      assert.deepEqual(played, ['edge']);
      await page.done();
    });

    await check('keyboard: Enter, Shift+Enter, Space, values, Backspace, Ctrl+Z, readouts R/C/G/S/N/? only while the grid has focus', async () => {
      const page = await open({ build: { givens: { '0,2': '4' } } });
      await page.evaluate(() => window.__fx.grid.focus());
      await page.keyboard.press('Enter');
      await page.keyboard.press('ArrowRight');
      await page.keyboard.press('Shift+Enter');
      await page.keyboard.press('ArrowDown');
      await page.keyboard.press('3');
      await page.keyboard.press('9'); // not a value: ignored
      assert.equal(await polite(page), '3, row 2, column 2', 'the updated label is announced when onAction returns nothing');
      await page.keyboard.press('Backspace');
      await page.keyboard.press(' ');
      const acts = (await log(page, 'action')).map((e) => e.slice(1));
      assert.deepEqual(acts, [[0, 0, 'primary', null], [0, 1, 'secondary', null], [1, 1, 'value', '3'], [1, 1, 'clear', null], [1, 1, 'primary', null]]);
      assert.equal(await polite(page), 'filled, row 2, column 2');
      await page.keyboard.press('ArrowUp'); await page.keyboard.press('ArrowRight');
      await page.keyboard.press('Enter');
      assert.equal(await polite(page), 'That cell is given', "onAction's message is announced");
      await page.keyboard.press('Control+z');
      assert.deepEqual(await log(page, 'undo'), [['undo']]);
      assert.equal(await polite(page), 'Undone');
      await page.keyboard.press('r');
      assert.equal(await polite(page), 'Row 1: filled, marked, 4, 3 blank. 3 blanks.');
      await page.keyboard.press('c');
      assert.equal(await polite(page), 'Column 3: 4, 5 blank. 5 blanks.');
      await page.keyboard.press('g'); assert.equal(await polite(page), 'Region 1');
      await page.keyboard.press('s'); assert.equal(await polite(page), 'Status: 2 filled');
      await page.keyboard.press('n'); assert.deepEqual(await active(page), [0, 3], 'N jumps to the next empty cell');
      await page.keyboard.press('Shift+N'); assert.deepEqual(await active(page), [0, 3], 'no empty cell before: stays');
      assert.equal(await polite(page), 'No more empty cells');
      await page.keyboard.press('?');
      assert.match(await polite(page), /^Arrow keys move one cell/);
      assert.match(await polite(page), /R reads the row/);
      assert.equal(await page.evaluate(() => typeof PZ.input.mirror), 'undefined', 'mirror went in 0.2.1 (games show their own status)');
      // the same letters do nothing while focus is outside the grid (WCAG 2.1.4)
      await page.focus('#outside');
      await page.evaluate(() => { document.querySelector('[data-pz-live="polite"]').textContent = ''; });
      await page.keyboard.press('r'); await page.keyboard.press('s');
      assert.equal(await polite(page), '');
      assert.equal(await page.evaluate(() => scrollY), 0, 'no key scrolled the page');
      await page.done();
    });

    await check('keyboard: Shift+N goes to the previous empty cell; command() and act() work from on-screen controls', async () => {
      const page = await open({ build: { givens: { '0,0': '1', '0,1': '2' } } });
      await page.evaluate(() => window.__fx.grid.moveTo(1, 0));
      await page.keyboard.press('Shift+N');
      assert.deepEqual(await active(page), [0, 5]);
      await page.evaluate(() => window.__fx.grid.moveTo(0, 2));
      await page.keyboard.press('Shift+N');
      assert.equal(await polite(page), 'No more empty cells');
      await page.evaluate(() => { document.getElementById('outside').focus(); window.__fx.grid.act('value', '2'); window.__fx.grid.command('status'); });
      assert.equal(await active(page), 'outside', 'act and command never move focus');
      assert.deepEqual((await log(page, 'action')).pop(), ['action', 0, 2, 'value', '2']);
      assert.equal(await polite(page), 'Status: 0 filled');
      const unknown = await page.evaluate(() => ['toString', 'nope'].map((n) => { try { window.__fx.grid.command(n); return 'ran'; } catch (e) { return e.name; } }));
      assert.deepEqual(unknown, ['RangeError', 'RangeError'], 'inherited names are not commands');
      await page.evaluate(() => window.__fx.grid.moveTo(3, 3, { focus: false }));
      assert.equal(await polite(page), 'blank, row 4, column 4', 'moveTo without focus announces the cell');
      await page.done();
    });

    await check('mouse: tap gives primary once on that cell, focus follows; right-click gives secondary and no context menu', async () => {
      const page = await open();
      await page.evaluate(() => window.addEventListener('contextmenu', (e) => { window.__menuPrevented = e.defaultPrevented; }));
      const p = await at(page, 2, 3);
      await page.mouse.click(p.x, p.y);
      assert.deepEqual((await log(page, 'action')).map((e) => e.slice(1, 4)), [[2, 3, 'primary']]);
      assert.deepEqual(await active(page), [2, 3]);
      assert.equal(await page.evaluate(() => window.__fx.activation), true, 'onAction runs with user activation (audio can start)');
      const q = await at(page, 4, 1);
      await page.mouse.click(q.x, q.y, { button: 'right' });
      assert.deepEqual((await log(page, 'action')).map((e) => e.slice(1, 4)), [[2, 3, 'primary'], [4, 1, 'secondary']]);
      assert.equal(await page.evaluate(() => window.__menuPrevented), true);
      assert.equal(await page.evaluate(() => window.__fx.state[4][1]), 2);
      // a press in the gap between two cells hits no cell
      const g = await page.evaluate(() => { const a = window.__fx.grid.cellEl(0, 0).getBoundingClientRect(), b = window.__fx.grid.cellEl(0, 1).getBoundingClientRect(); return { x: (a.right + b.left) / 2, y: a.top + a.height / 2 }; });
      await page.mouse.click(g.x, g.y);
      assert.equal((await log(page, 'action')).length, 2, 'gap click does nothing');
      assert.equal(await page.evaluate(() => getComputedStyle(window.__fx.grid.el).touchAction), 'manipulation', 'no drag: manipulation');
      await page.done();
    });

    await check('touch (CDP): 450 ms long-press gives secondary, and no tap or click action afterwards; right-click right after a touch still marks', async () => {
      const page = await open({ ctx: { hasTouch: true } });
      const p = await at(page, 1, 1);
      await touchDrag(page, [p], { holdMs: 650 });
      await sleep(300);
      assert.deepEqual((await log(page, 'action')).map((e) => e.slice(1, 4)), [[1, 1, 'secondary']]);
      assert.equal(await page.evaluate(() => window.__fx.state[1][1]), 2);
      // a short touch tap is primary
      const q = await at(page, 2, 2);
      await touchDrag(page, [q]);
      await sleep(100);
      assert.deepEqual((await log(page, 'action')).map((e) => e.slice(1, 4)), [[1, 1, 'secondary'], [2, 2, 'primary']]);
      assert.equal(await page.evaluate(() => window.__fx.activation), true, 'touch tap acts with user activation');
      // regression (found in the emulator): a right-click straight after a touch tap is a mouse mark, not the touch's menu
      const m = await at(page, 0, 4);
      await page.mouse.click(m.x, m.y, { button: 'right' });
      assert.deepEqual((await log(page, 'action')).map((e) => e.slice(1, 4)).pop(), [0, 4, 'secondary']);
      await page.done();
    });

    for (const drag of ['paint', 'path']) {
      await check('touch (CDP) drag across 6 cells (' + drag + '): every cell in order, zero pointercancel, touch-action pinch-zoom', async () => {
        const page = await open({ build: { drag }, ctx: { hasTouch: true } });
        assert.equal(await page.evaluate(() => getComputedStyle(window.__fx.grid.el).touchAction), 'pinch-zoom');
        const pts = [];
        for (let c = 0; c < 6; c++) for (const f of [0.3, 0.7]) pts.push(await at(page, 3, c, f, 0.5));
        await touchDrag(page, pts);
        const L = await log(page);
        const ev = await page.evaluate(() => window.__fx.events);
        assert.equal(ev.filter((e) => e.startsWith('pointercancel')).length, 0, 'no pointercancel: ' + ev.join(' '));
        assert.deepEqual(L.filter((e) => e[0] === 'start'), [['start', 3, 0, 'primary']]);
        assert.deepEqual(L.filter((e) => e[0] === 'cell').map((e) => e[2]), [0, 1, 2, 3, 4, 5]);
        if (drag === 'path') assert.deepEqual(L.filter((e) => e[0] === 'cell').map((e) => e[3]), [1, 2, 3, 4, 5, 6]);
        assert.deepEqual(L.filter((e) => e[0] === 'end'), [['end', '3,0 3,1 3,2 3,3 3,4 3,5']]);
        assert.equal(L.filter((e) => e[0] === 'action').length, 0, 'a drag is not a tap');
        assert.equal(await polite(page), 'Painted 6');
        assert.deepEqual(await page.evaluate(() => window.__fx.grid.cursor), { r: 3, c: 5 }, 'cursor ends on the last cell');
        assert.equal(await page.evaluate(() => scrollY), 0);
        await page.done();
      });
    }

    await check('touch (CDP) path drag backtracks: stepping back pops the last cell', async () => {
      const page = await open({ build: { drag: 'path' }, ctx: { hasTouch: true } });
      const pts = [await at(page, 0, 0), await at(page, 0, 1, 0.6), await at(page, 0, 2, 0.6), await at(page, 0, 1, 0.4), await at(page, 1, 1)];
      await touchDrag(page, pts);
      const L = await log(page);
      assert.deepEqual(L.filter((e) => e[0] === 'cell').map((e) => [e[1], e[2], e[3]]), [[0, 0, 1], [0, 1, 2], [0, 2, 3], [0, 1, 2], [1, 1, 3]]);
      assert.deepEqual(L.filter((e) => e[0] === 'end'), [['end', '0,0 0,1 1,1']]);
      await page.done();
    });

    await check('mouse: a fast drag with jumps is gap-filled (Bresenham), with and without getCoalescedEvents', async () => {
      for (const init of [null, () => { delete PointerEvent.prototype.getCoalescedEvents; }]) {
        const page = await open({ build: { drag: 'paint' }, init });
        const a = await at(page, 0, 0), b = await at(page, 5, 5), m = await at(page, 2, 2);
        await page.mouse.move(a.x, a.y); await page.mouse.down();
        await page.mouse.move(m.x, m.y, { steps: 1 }); await page.mouse.move(b.x, b.y, { steps: 1 });
        await page.mouse.up();
        const cells = (await log(page, 'cell')).map((e) => e[1] + ',' + e[2]);
        assert.deepEqual(cells, ['0,0', '1,1', '2,2', '3,3', '4,4', '5,5'], 'init ' + !!init);
        assert.equal((await log(page, 'end')).length, 1);
        assert.equal((await log(page, 'action')).length, 0);
        await page.done();
      }
    });

    await check('Escape cancels a stroke: onStrokeCancel, no onStrokeEnd, state restored, "Stroke cancelled"', async () => {
      const page = await open({ build: { drag: 'paint' } });
      const a = await at(page, 1, 0), b = await at(page, 1, 3), c = await at(page, 1, 5);
      await page.mouse.move(a.x, a.y); await page.mouse.down(); await page.mouse.move(b.x, b.y, { steps: 4 });
      await page.keyboard.press('Escape');
      await page.mouse.move(c.x, c.y, { steps: 3 }); await page.mouse.up();
      const L = await log(page);
      assert.deepEqual(L.filter((e) => e[0] === 'cancel'), [['cancel']]);
      assert.equal(L.filter((e) => e[0] === 'end').length, 0);
      assert.equal(L.filter((e) => e[0] === 'action').length, 0);
      assert.equal(await page.evaluate(() => window.__fx.state.flat().filter((v) => v).length), 0);
      assert.equal(await polite(page), 'Stroke cancelled');
      await page.done();
    });

    await check('regression: tap after drag acts on the tapped cell once (click retargeted under capture)', async () => {
      const page = await open({ build: { drag: 'paint' } });
      const a = await at(page, 0, 0), b = await at(page, 0, 3);
      await page.mouse.move(a.x, a.y); await page.mouse.down(); await page.mouse.move(b.x, b.y, { steps: 5 }); await page.mouse.up();
      const t = await at(page, 4, 4);
      await page.mouse.click(t.x, t.y);
      const acts = await log(page, 'action');
      assert.deepEqual(acts.map((e) => e.slice(1, 4)), [[4, 4, 'primary']]);
      const ev = await page.evaluate(() => window.__fx.events.filter((e) => e.startsWith('click')).length);
      assert.ok(ev >= 1, 'the tap produced a click event, and it did not act a second time');
      await page.done();
    });

    await check('Shift+Arrow paints as one stroke (keyboard alternative to dragging, WCAG 2.5.7)', async () => {
      const page = await open({ build: { drag: 'paint' } });
      await page.evaluate(() => window.__fx.grid.focus());
      await page.keyboard.down('Shift');
      for (let i = 0; i < 3; i++) await page.keyboard.press('ArrowRight');
      await page.keyboard.up('Shift');
      const L = await log(page);
      assert.deepEqual(L.filter((e) => e[0] === 'start'), [['start', 0, 0, 'primary']]);
      assert.deepEqual(L.filter((e) => e[0] === 'cell').map((e) => e[2]), [0, 1, 2, 3]);
      assert.deepEqual(L.filter((e) => e[0] === 'end'), [['end', '0,0 0,1 0,2 0,3']]);
      assert.deepEqual(await active(page), [0, 3]);
      // a plain arrow after that only moves
      await page.keyboard.press('ArrowDown');
      assert.equal((await log(page, 'start')).length, 1);
      await page.done();
    });

    await check('AT tap: a synthetic click with no pointer events acts on that cell', async () => {
      const page = await open();
      await page.evaluate(() => window.__fx.grid.cellEl(3, 4).click());
      assert.deepEqual((await log(page, 'action')).map((e) => e.slice(1, 4)), [[3, 4, 'primary']]);
      assert.deepEqual(await active(page), [3, 4]);
      await page.done();
    });

    await check('regression: keys pressed while focus is on <body> enter the grid, and scrollY stays 0', async () => {
      const page = await open({ ctx: { viewport: { width: 360, height: 640 } } });
      assert.equal(await page.evaluate(() => document.activeElement === document.body), true);
      await page.keyboard.press('ArrowDown');
      assert.deepEqual(await active(page), [1, 0]);
      assert.equal(await page.evaluate(() => scrollY), 0);
      await page.evaluate(() => document.activeElement.blur());
      await page.keyboard.press(' ');
      assert.equal(await page.evaluate(() => scrollY), 0, 'Space on body did not scroll');
      assert.deepEqual((await log(page, 'action')).map((e) => e.slice(1, 4)), [[1, 0, 'primary']]);
      // a board that is not rendered (hidden behind a dialog, say) leaves body keys alone
      await page.evaluate(() => { document.getElementById('host').hidden = true; document.activeElement.blur(); });
      await page.keyboard.press('ArrowDown');
      assert.equal(await page.evaluate(() => document.activeElement === document.body), true, 'hidden board: focus stays on body');
      assert.deepEqual(await page.evaluate(() => window.__fx.grid.cursor), { r: 1, c: 0 });
      await page.evaluate(() => { document.getElementById('host').hidden = false; window.scrollTo(0, 0); });
      // with globalKeys false the page keeps its default behaviour
      await page.evaluate(() => { window.__fx.build({ grid: { globalKeys: false } }); document.activeElement.blur(); });
      await page.keyboard.press('PageDown');
      await page.waitForFunction(() => scrollY > 0);
      await page.done();
    });

    await check('announce: polite and assertive regions, NBSP repeat, polite clears after 5 s, regions created when missing', async () => {
      const page = await open({ build: null });
      const r = await page.evaluate(async () => {
        const I = PZ.input, out = {};
        const pol = document.querySelector('[data-pz-live="polite"]'), as = document.querySelector('[data-pz-live="assertive"]');
        I.announce('Hello'); out.a = pol.textContent; I.announce('Hello'); out.b = pol.textContent; I.announce('Hello'); out.c = pol.textContent;
        I.announce('Solved!', 'assertive'); out.d = as.textContent;
        try { I.announce('x', 'loud'); } catch (e) { out.e = e.name; }
        pol.remove(); as.remove(); I.announce('Again');
        const made = document.querySelector('[data-pz-live="polite"]');
        out.f = [made.textContent, made.getAttribute('aria-live'), made.getAttribute('aria-atomic'), made.className];
        return out;
      });
      assert.deepEqual(r, { a: 'Hello', b: 'Hello' + NBSP, c: 'Hello', d: 'Solved!', e: 'RangeError', f: ['Again', 'polite', 'true', 'pz-sr'] });
      await page.clock.install();
      await page.evaluate(() => PZ.input.announce('Short lived'));
      await page.clock.runFor(5100);
      assert.equal(await polite(page), '');
      await page.done();
    });

    await check('refresh() keeps focus and node identity; refresh(cells) patches only those; setOption and prefs re-label', async () => {
      const page = await open();
      const r = await page.evaluate(() => {
        const g = window.__fx.grid; g.moveTo(2, 2); const el = g.cellEl(2, 2), other = g.cellEl(0, 0);
        window.__fx.state[2][2] = 1; window.__fx.state[0][0] = 1;
        g.refresh([{ r: 2, c: 2 }, { r: 99, c: 0 }]);
        const out = { same: g.cellEl(2, 2) === el, focus: document.activeElement === el, label: el.getAttribute('aria-label'),
          untouched: other.getAttribute('aria-label') };
        g.refresh(); out.all = other.getAttribute('aria-label');
        try { g.setOption('coordStyle', 'a1'); } catch (e) { out.style = e.name; } // cut in 0.2
        g.setOption('coords', 'before'); out.before = el.getAttribute('aria-label');
        g.setOption('label', 'Renamed'); out.name = g.el.getAttribute('aria-label');
        try { g.setOption('rows', 3); } catch (e) { out.bad = e.name; }
        return out;
      });
      assert.deepEqual(r, { same: true, focus: true, label: 'filled, row 3, column 3', untouched: 'blank, row 1, column 1', all: 'filled, row 1, column 1',
        style: 'RangeError', before: 'row 3, column 3, filled', name: 'Renamed', bad: 'RangeError' });
      // prefs bus: coords read from prefs, re-labelled when the pref changes; a throwing prefs.get falls back to defaults
      const p = await page.evaluate(() => {
        const subs = []; let coords = 'none';
        const prefs = { get: (k) => { if (k === 'coords') return coords; throw new TypeError('unknown setting'); }, subscribe: (fn) => { subs.push(fn); return () => {}; } };
        window.__fx.build({ grid: { prefs } });
        const el = window.__fx.grid.cellEl(0, 0), out = [el.getAttribute('aria-label')];
        coords = 'before'; subs.forEach((f) => f('coords', 'before')); out.push(el.getAttribute('aria-label'));
        window.__fx.build({ grid: { prefs: { get() { throw new Error('SecurityError'); }, subscribe() { throw new Error('nope'); } } } });
        out.push(window.__fx.grid.cellEl(0, 0).getAttribute('aria-label'));
        return out;
      });
      assert.deepEqual(p, ['blank', 'row 1, column 1, blank', 'blank, row 1, column 1']);
      await page.done();
    });

    await check('resize() clamps the cursor and keeps focus; destroy() removes the board and its body-key listener', async () => {
      const page = await open();
      const r = await page.evaluate(() => {
        const g = window.__fx.grid; g.moveTo(5, 5); g.resize(4, 3);
        return { cur: g.cursor, focus: document.activeElement === g.cellEl(3, 2), cells: g.el.querySelectorAll('[role=gridcell]').length };
      });
      assert.deepEqual(r, { cur: { r: 3, c: 2 }, focus: true, cells: 12 });
      await page.evaluate(() => { window.__fx.grid.destroy(); document.activeElement.blur(); });
      assert.equal(await page.evaluate(() => document.querySelector('[data-pz-board]')), null);
      await page.keyboard.press('PageDown');
      await page.waitForFunction(() => scrollY > 0);
      await page.done();
    });

    await check('overlay mode: canvas behind transparent cells, sized to dpr 2; ctx() is in CSS px; keys and taps work', async () => {
      const page = await open({ build: { render: 'overlay', grid: { render: 'overlay' } }, ctx: { deviceScaleFactor: 2 } });
      await page.waitForFunction(() => window.__fx.layout);
      const s = await page.evaluate(() => {
        const g = window.__fx.grid, cv = g.canvas, el = g.el, c = g.cellEl(0, 0), cs = getComputedStyle(c);
        const x = g.ctx(), t = x.getTransform();
        return { tag: cv.tagName, hidden: cv.getAttribute('aria-hidden'), w: cv.width, cssW: el.clientWidth, h: cv.height, cssH: el.clientHeight,
          scale: [t.a, t.d], bg: cs.backgroundColor, text: c.textContent, layout: window.__fx.layout,
          over: document.elementFromPoint(c.getBoundingClientRect().left + 5, c.getBoundingClientRect().top + 5) === c, z: getComputedStyle(cv).zIndex };
      });
      assert.equal(s.tag, 'CANVAS'); assert.equal(s.hidden, 'true');
      assert.equal(s.w, Math.round(s.cssW * 2)); assert.equal(s.h, Math.round(s.cssH * 2));
      assert.deepEqual(s.scale.map((v) => Math.round(v * 100) / 100), [2, 2]);
      assert.equal(s.bg, 'rgba(0, 0, 0, 0)', 'cells are transparent');
      assert.equal(s.over, true, 'cells, not the canvas, receive the pointer');
      assert.equal(s.layout.dpr, 2);
      assert.ok(Math.abs(s.layout.cell - s.cssW / 6) < 1, 'no gaps in overlay mode: cell = width / cols');
      await page.evaluate(() => window.__fx.grid.focus());
      await page.keyboard.press('ArrowRight'); await page.keyboard.press('Enter');
      const p = await at(page, 4, 4); await page.mouse.click(p.x, p.y);
      assert.deepEqual((await log(page, 'action')).map((e) => e.slice(1, 4)), [[0, 1, 'primary'], [4, 4, 'primary']]);
      const ring = await page.evaluate(() => { const s = getComputedStyle(window.__fx.grid.cellEl(4, 4)); return s.outlineStyle; });
      assert.notEqual(ring, 'none', 'the cursor stays visible over the canvas');
      await page.done();
    });

    await check('360 px: a 9x9 board fits with cells >= 24 px and no horizontal scroll; 16x16 records a __qa warning', async () => {
      const page = await open({ build: { rows: 9, cols: 9 }, ctx: { viewport: { width: 360, height: 740 } }, init: () => { window.__qa = { warnings: [], errors: [] }; } });
      await page.waitForFunction(() => window.__fx.layout);
      const s = await page.evaluate(() => ({ cell: window.__fx.grid.cellEl(0, 0).getBoundingClientRect().width, sw: document.documentElement.scrollWidth,
        cw: document.documentElement.clientWidth, warn: window.__qa.warnings.length, size: window.__fx.grid.el.style.getPropertyValue('--pz-cell-size') }));
      assert.ok(s.cell >= 24, 'cell ' + s.cell);
      assert.ok(s.sw <= s.cw, 'no horizontal scroll');
      assert.equal(s.warn, 0);
      assert.match(s.size, /^\d+(\.\d+)?px$/);
      await page.evaluate(() => window.__fx.build({ rows: 16, cols: 16 }));
      await page.waitForFunction(() => window.__qa.warnings.length > 0);
      const w = await page.evaluate(() => [window.__qa.warnings[0], document.documentElement.scrollWidth <= document.documentElement.clientWidth]);
      assert.match(w[0], /under the 24 px minimum/);
      assert.equal(w[1], true);
      await page.done();
    });

    await check('light and dark: system-colour fallbacks follow prefers-color-scheme and data-theme; reduced motion; forced colours', async () => {
      const lum = (s) => { const m = /(\d+), (\d+), (\d+)/.exec(s); return m ? (+m[1] + +m[2] + +m[3]) / 3 : -1; };
      const bgOf = (page) => page.evaluate(() => [getComputedStyle(window.__fx.grid.cellEl(0, 0)).backgroundColor, getComputedStyle(window.__fx.grid.cellEl(0, 0)).color]);
      let page = await open({ scheme: 'dark' });
      let [bg, fg] = await bgOf(page);
      assert.ok(lum(bg) < 80 && lum(fg) > 170, 'dark: ' + bg + ' / ' + fg);
      await page.evaluate(() => document.documentElement.setAttribute('data-theme', 'light'));
      await sleep(250); // let the 100 ms background transition finish
      [bg, fg] = await bgOf(page);
      assert.ok(lum(bg) > 170 && lum(fg) < 80, 'data-theme=light wins: ' + bg);
      await page.done();
      page = await open({ scheme: 'light' });
      await page.evaluate(() => document.documentElement.setAttribute('data-theme', 'dark'));
      await sleep(250);
      [bg] = await bgOf(page);
      assert.ok(lum(bg) < 80, 'data-theme=dark wins: ' + bg);
      // reduced motion: shell's [data-pz-motion=reduce] rule stops every transition (0.2.1: input's own copy went; demo.browser checks a cell)
      await page.emulateMedia({ reducedMotion: 'no-preference', forcedColors: 'active' });
      await page.evaluate(() => window.__fx.grid.focus());
      await page.keyboard.press('ArrowRight');
      const fc = await page.evaluate(() => { const s = getComputedStyle(document.activeElement); return [s.outlineStyle, s.borderTopStyle, s.borderTopWidth]; });
      assert.deepEqual(fc.slice(0, 2), ['solid', 'solid'], 'forced colours keep the outline and a border');
      await page.done();
    });

    await check('axe: no WCAG 2.2 AA violations on the grid, light and dark, 360 and 1240 px, and in overlay mode', async () => {
      if (!fs.existsSync(AXE)) throw new Error('axe-core not found at ' + AXE);
      const axeSrc = fs.readFileSync(AXE, 'utf8');
      for (const [scheme, width, render] of [['light', 360], ['dark', 360], ['light', 1240], ['dark', 1240], ['dark', 360, 'overlay']]) {
        const page = await open({ scheme, ctx: { viewport: { width, height: 800 } }, build: { givens: { '0,0': '2' }, bad: { '1,1': 1 }, grid: render ? { render } : {} } });
        await page.evaluate(() => { window.__fx.state[2][2] = 1; window.__fx.state[3][3] = 2; window.__fx.grid.refresh(); window.__fx.grid.focus(); });
        await page.addScriptTag({ content: axeSrc });
        const v = await page.evaluate(async () => (await axe.run(document, { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'] } }))
          .violations.map((x) => x.id + ': ' + x.nodes.map((n) => n.target.join(' ')).slice(0, 3).join(', ')));
        assert.deepEqual(v, [], scheme + ' ' + width + ' ' + (render || 'dom'));
        await page.done();
      }
    });

    await check('sandbox: storage throwing SecurityError, no ResizeObserver, a throwing game callback: the board keeps working', async () => {
      const init = () => {
        Object.defineProperty(window, 'localStorage', { get() { throw new DOMException('denied', 'SecurityError'); } });
        delete window.ResizeObserver;
      };
      const page = await open({ init, allow: /a game callback threw/ });
      await page.waitForFunction(() => window.__fx.layout, null, { timeout: 2000 });
      await page.evaluate(() => window.__fx.build({ grid: { onAction: () => { throw new Error('boom'); } } }));
      await page.evaluate(() => window.__fx.grid.focus());
      await page.keyboard.press('Enter');
      await page.keyboard.press('ArrowRight');
      assert.deepEqual(await active(page), [0, 1], 'still navigable after the callback threw');
      assert.equal(await polite(page), 'blank, row 1, column 1', 'the label is announced instead of a message');
      await page.done();
    });

    await check('pointer(): a non-grid element with rows/cols gives onTap, onDragStart/onDrag/onDragEnd and right-click onLongPress', async () => {
      const page = await open({ build: null });
      await page.evaluate(() => {
        const cv = document.createElement('canvas'); cv.width = 300; cv.height = 300; cv.style.cssText = 'display:block;width:300px;height:300px';
        document.getElementById('host').append(cv);
        window.__pl = [];
        window.__ptr = PZ.input.pointer(cv, { rows: 3, cols: 3,
          onTap: (p) => __pl.push('tap ' + p.r + p.c), onLongPress: (p, e) => __pl.push('long ' + p.r + p.c + ' ' + e.type),
          onDragStart: (p) => __pl.push('start ' + p.r + p.c), onDrag: (p) => __pl.push('drag ' + p.r + p.c),
          onDragEnd: (cells) => __pl.push('end ' + cells.length) });
        window.__box = cv.getBoundingClientRect().toJSON();
      });
      const b = await page.evaluate(() => window.__box);
      const pt = (r, c) => ({ x: b.left + 50 + c * 100, y: b.top + 50 + r * 100 });
      await page.mouse.click(pt(1, 1).x, pt(1, 1).y);
      await page.mouse.move(pt(0, 0).x, pt(0, 0).y); await page.mouse.down(); await page.mouse.move(pt(2, 2).x, pt(2, 2).y, { steps: 1 }); await page.mouse.up();
      await page.mouse.click(pt(0, 2).x, pt(0, 2).y, { button: 'right' });
      const L = await page.evaluate(() => window.__pl);
      assert.deepEqual(L, ['tap 11', 'start 00', 'drag 11', 'drag 22', 'end 3', 'long 02 contextmenu']);
      assert.equal(await page.evaluate(() => document.querySelector('canvas').style.touchAction), 'pinch-zoom');
      await page.evaluate(() => window.__ptr.destroy());
      await page.mouse.click(pt(1, 1).x, pt(1, 1).y);
      assert.equal((await page.evaluate(() => window.__pl)).length, 6, 'destroy removed the listeners');
      await page.done();
    });

    // ---- review regressions: each check failed before its fix in src/input.js
    await check('review: body keys never act on a board that cannot take focus (inert, visibility:hidden)', async () => {
      const page = await open();
      for (const hide of ['inert', 'visibility']) {
        await page.evaluate((h) => {
          const host = document.getElementById('host');
          if (h === 'inert') host.inert = true; else host.style.visibility = 'hidden';
          document.activeElement.blur(); window.__fx.log.length = 0;
        }, hide);
        await page.keyboard.press('Enter'); await page.keyboard.press('ArrowDown'); await page.keyboard.press(' ');
        assert.deepEqual(await log(page, 'action'), [], hide + ': no action on a board behind inert or hidden');
        assert.deepEqual(await page.evaluate(() => window.__fx.grid.cursor), { r: 0, c: 0 }, hide + ': cursor unchanged');
        await page.evaluate(() => { const host = document.getElementById('host'); host.inert = false; host.style.visibility = ''; window.scrollTo(0, 0); });
      }
      await page.evaluate(() => document.activeElement.blur());
      await page.keyboard.press('ArrowDown');
      assert.deepEqual(await active(page), [1, 0], 'visible again: body keys enter the grid');
      await page.done();
    });

    await check('review: --pz-gap set by the game on :root applies; overlay mode keeps gap 0; tap highlight off; rows stay LTR under dir=rtl', async () => {
      const page = await open({ build: null });
      const g = await page.evaluate(() => {
        document.documentElement.style.setProperty('--pz-gap', '6px');
        window.__fx.build({});
        const el = window.__fx.grid.el, row = el.querySelector('.pz-row'), cs = getComputedStyle(el);
        const out = [cs.rowGap, getComputedStyle(row).columnGap, cs.paddingTop, cs.webkitTapHighlightColor];
        window.__fx.build({ grid: { render: 'overlay' } });
        const el2 = window.__fx.grid.el, row2 = el2.querySelector('.pz-row');
        out.push(getComputedStyle(el2).rowGap, getComputedStyle(row2).columnGap, getComputedStyle(el2).paddingTop);
        document.documentElement.style.removeProperty('--pz-gap');
        document.documentElement.dir = 'rtl'; window.__fx.build({});
        return out;
      });
      assert.deepEqual(g, ['6px', '6px', '6px', 'rgba(0, 0, 0, 0)', '0px', '0px', '0px']);
      const p = await at(page, 1, 1); // dir=rtl page: a tap acts on the cell under the pointer, and (0, 0) is still on the left
      await page.mouse.click(p.x, p.y);
      assert.deepEqual((await log(page, 'action')).map((e) => e.slice(1, 4)), [[1, 1, 'primary']]);
      assert.equal(await page.evaluate(() => window.__fx.grid.cellEl(0, 0).getBoundingClientRect().left < window.__fx.grid.cellEl(0, 1).getBoundingClientRect().left), true);
      await page.done();
    });

    await check('review: held keys (auto-repeat) never spam: no repeated edge cue, act or readout; moves still repeat', async () => {
      const page = await open();
      await page.evaluate(() => {
        window.__fx.grid.focus();
        const pol = document.querySelector('[data-pz-live="polite"]'); window.__said = 0;
        new MutationObserver(() => { window.__said++; }).observe(pol, { childList: true, characterData: true, subtree: true });
      });
      const kd = (key, repeat) => page.evaluate(([k, rep]) => document.activeElement.dispatchEvent(new KeyboardEvent('keydown', { key: k, repeat: rep, bubbles: true, cancelable: true })), [key, repeat]);
      const said = () => page.evaluate(() => window.__said);
      await kd('ArrowUp', false);
      assert.equal(await said(), 1, 'the first edge hit is said');
      for (let i = 0; i < 5; i++) await kd('ArrowUp', true);
      assert.equal(await said(), 1, 'a held arrow at the edge is not said again');
      await kd('Enter', false); for (let i = 0; i < 4; i++) await kd('Enter', true);
      assert.equal((await log(page, 'action')).length, 1, 'a held Enter acts once');
      const n = await said(); await kd('r', false); for (let i = 0; i < 4; i++) await kd('r', true);
      assert.equal(await said(), n + 1, 'a held readout key reads once');
      for (let i = 0; i < 3; i++) await kd('ArrowRight', true);
      assert.deepEqual(await page.evaluate(() => window.__fx.grid.cursor), { r: 0, c: 3 }, 'held arrows still move');
      await page.evaluate(() => window.__fx.grid.setOption('edge', 'sound'));
      await kd('ArrowUp', false); for (let i = 0; i < 4; i++) await kd('ArrowUp', true);
      assert.deepEqual(await log(page, 'cue'), [['cue', 'edge']], 'one sound for a held arrow at the edge');
      await page.done();
    });

    await check('review: a fast drag across a 30x30 board reads the cell views about once per pointer event, not once per visited cell', async () => {
      const page = await open({ build: { rows: 30, cols: 30, drag: 'paint' } });
      const r = await page.evaluate(() => {
        const g = window.__fx.grid, s = g.cellEl(0, 0).getBoundingClientRect(), e = g.cellEl(29, 29).getBoundingClientRect();
        const mk = (t, x, y) => new PointerEvent(t, { bubbles: true, cancelable: true, pointerId: 7, isPrimary: true, pointerType: 'mouse', button: 0, clientX: x, clientY: y });
        g.cellEl(0, 0).dispatchEvent(mk('pointerdown', s.left + 4, s.top + 4));
        window.__fx.views = 0;
        const t0 = performance.now();
        g.el.dispatchEvent(mk('pointermove', e.left + 4, e.top + 4)); // one event that jumps the whole diagonal
        return new Promise((ok) => setTimeout(() => {
          const out = { views: window.__fx.views, ms: performance.now() - t0, cells: window.__fx.log.filter((x) => x[0] === 'cell').length,
            label: g.cellEl(15, 15).getAttribute('aria-label') };
          g.el.dispatchEvent(mk('pointerup', e.left + 4, e.top + 4));
          ok(out);
        }, 0));
      });
      assert.equal(r.cells, 30, 'every cell on the diagonal visited');
      assert.ok(r.views <= 2 * 900, 'cell() calls for one pointermove: ' + r.views + ' (' + Math.round(r.ms) + ' ms)');
      assert.equal(r.label, 'filled, row 16, column 16', 'the board is up to date before the next event');
      await page.done();
    });

    await check('review: Shift+Arrow path drawing: a refused step keeps the cursor on the path end and says why', async () => {
      const page = await open({ build: { drag: 'path' } });
      await page.evaluate(() => window.__fx.grid.focus());
      await page.keyboard.down('Shift');
      for (const k of ['ArrowRight', 'ArrowDown', 'ArrowLeft', 'ArrowUp']) await page.keyboard.press(k); // the last would cross the start
      const mid = [await active(page), await polite(page)];
      await page.keyboard.press('ArrowDown');
      await page.keyboard.up('Shift');
      assert.deepEqual(mid, [[1, 0], "The path can't go there"]);
      assert.deepEqual(await log(page, 'end'), [['end', '0,0 0,1 1,1 1,0 2,0']]);
      // with edge: 'sound' the refusal is the 'invalid' cue instead of words
      await page.evaluate(() => { window.__fx.build({ drag: 'path', grid: { edge: 'sound' } }); window.__fx.grid.focus(); });
      await page.keyboard.down('Shift');
      for (const k of ['ArrowRight', 'ArrowDown', 'ArrowLeft', 'ArrowUp']) await page.keyboard.press(k);
      await page.keyboard.up('Shift');
      assert.deepEqual(await log(page, 'cue'), [['cue', 'invalid']]);
      await page.done();
    });

    await check('review: any other key ends a Shift+Arrow stroke (API.md §3.5); the next Shift+Arrow starts a new one', async () => {
      const page = await open({ build: { drag: 'paint' } });
      await page.evaluate(() => window.__fx.grid.focus());
      await page.keyboard.down('Shift');
      await page.keyboard.press('ArrowRight');
      await page.keyboard.press('X'); // Shift+X is not a board key
      await page.keyboard.press('ArrowDown');
      await page.keyboard.up('Shift');
      assert.deepEqual((await log(page, 'end')).map((e) => e[1]), ['0,0 0,1', '0,1 1,1']);
      await page.done();
    });

    await check('review: the keyboard context-menu key marks the focused cell, even after a tap and a scroll', async () => {
      const page = await open({ ctx: { viewport: { width: 800, height: 500 } } });
      const a = await at(page, 0, 0, 0.2), b = await at(page, 0, 0, 0.8);
      await page.mouse.move(a.x, a.y); await page.mouse.down(); await page.mouse.move(b.x, b.y, { steps: 3 }); await page.mouse.up(); // a tap that moved within its cell
      await page.evaluate(() => { window.scrollTo(0, 120); window.__fx.grid.cellEl(4, 4).focus({ preventScroll: true }); window.__fx.log.length = 0; });
      await page.keyboard.press('Shift+F10');
      assert.deepEqual((await log(page, 'action')).map((e) => e.slice(1, 4)), [[4, 4, 'secondary']]);
      await page.done();
    });

    await check('review: destroy() in the middle of a stroke calls onStrokeCancel, so the game history is never left open', async () => {
      const page = await open({ build: { drag: 'paint' } });
      await page.evaluate(() => window.__fx.grid.focus());
      await page.keyboard.down('Shift'); await page.keyboard.press('ArrowRight');
      const before = await polite(page);
      await page.evaluate(() => window.__fx.grid.destroy());
      await page.keyboard.up('Shift');
      assert.deepEqual((await log(page)).filter((e) => e[0] === 'cancel' || e[0] === 'end'), [['cancel']]);
      assert.equal(await polite(page), before, 'nothing is said for a board that is going away');
      // the same for a pointer drag that is still down
      await page.evaluate(() => window.__fx.build({ drag: 'paint' }));
      const a = await at(page, 2, 0), b = await at(page, 2, 3);
      await page.mouse.move(a.x, a.y); await page.mouse.down(); await page.mouse.move(b.x, b.y, { steps: 4 });
      await page.evaluate(() => window.__fx.grid.destroy());
      await page.mouse.up();
      assert.deepEqual((await log(page)).filter((e) => e[0] === 'cancel' || e[0] === 'end'), [['cancel'], ['cancel']]);
      await page.done();
    });

    await check('review: pointercancel and lostpointercapture mid-drag cancel the stroke out loud and restore the board', async () => {
      for (const type of ['pointercancel', 'lostpointercapture']) {
        const page = await open({ build: { drag: 'paint' } });
        const a = await at(page, 2, 0), b = await at(page, 2, 3);
        await page.mouse.move(a.x, a.y); await page.mouse.down(); await page.mouse.move(b.x, b.y, { steps: 4 });
        const r = await page.evaluate((t) => {
          const g = window.__fx.grid;
          g.el.dispatchEvent(new PointerEvent(t, { bubbles: true, pointerId: 1, isPrimary: true, pointerType: 'mouse' }));
          return { said: document.querySelector('[data-pz-live="polite"]').textContent, label: g.cellEl(2, 1).getAttribute('aria-label') };
        }, type);
        await page.mouse.up();
        assert.deepEqual((await log(page)).filter((e) => e[0] === 'cancel' || e[0] === 'end'), [['cancel']], type);
        assert.deepEqual(r, { said: 'Stroke cancelled', label: 'blank, row 3, column 2' }, type + ': said, and the painted cells are blank again');
        await page.done();
      }
    });

    await check('review: the overlay canvas follows a devicePixelRatio change (browser zoom, another screen)', async () => {
      const page = await open({ build: { grid: { render: 'overlay' } } });
      await page.waitForFunction(() => window.__fx.layout);
      const cdp = await page.context().newCDPSession(page);
      const before = await page.evaluate(() => window.__fx.grid.el.clientWidth);
      // CDP re-evaluates media queries only when the viewport changes too (as a real zoom does), so it moves 1 px; the
      // board keeps its CSS size, so the ResizeObserver stays silent and only a dpr watch can resize the canvas
      await cdp.send('Emulation.setDeviceMetricsOverride', { width: 801, height: 700, deviceScaleFactor: 3, mobile: false });
      await page.waitForFunction(() => window.devicePixelRatio === 3);
      await sleep(150);
      const s = await page.evaluate(() => [window.__fx.grid.canvas.width, window.__fx.grid.el.clientWidth, window.__fx.layout.dpr]);
      assert.equal(s[1], before, 'the board kept its CSS size');
      await cdp.detach();
      assert.equal(s[0], Math.round(s[1] * 3), 'canvas backing store at the new dpr');
      assert.equal(s[2], 3, 'onLayout told the game');
      await page.done();
    });

    await check('review: only undo and redo get default words; setOption validates drag like grid() does', async () => {
      const page = await open({ build: null });
      const r = await page.evaluate(() => {
        window.__fx.build({ grid: { commands: { blank: () => {}, undo: () => true, redo: () => false } } });
        const pol = document.querySelector('[data-pz-live="polite"]'), g = window.__fx.grid, out = [];
        pol.textContent = ''; g.command('blank'); out.push(pol.textContent);
        g.command('undo'); out.push(pol.textContent);
        pol.textContent = ''; g.command('redo'); out.push(pol.textContent);
        try { g.setOption('drag', 'scribble'); out.push('accepted'); } catch (e) { out.push(e.name); }
        return out;
      });
      assert.deepEqual(r, ['', 'Undone', '', 'RangeError']);
      await page.done();
    });

    // ---- v0.2: forced colours win over hostile game CSS; .is-down comes from events, not :active
    const HOSTILE = '.pz-cell.is-filled{background:#fff!important;color:#fff!important;border-color:#fff!important}' +
      '.pz-cell{visibility:hidden!important;background:#fff!important}.pz-grid{opacity:0!important;background:#fff!important}.pz-cell>span{color:transparent!important}';
    const look = (page) => page.evaluate((css) => {
      const st = document.createElement('style'); st.textContent = css; document.head.append(st); // unlayered, like game CSS
      window.__fx.state[0][0] = 1; window.__fx.grid.refresh();
      const cs = (el) => getComputedStyle(el), g = window.__fx.grid, f = cs(g.cellEl(0, 0)), e = cs(g.cellEl(0, 1));
      return { filled: f.backgroundColor, empty: e.backgroundColor, ink: f.color, vis: e.visibility, opacity: cs(g.el).opacity, gap: cs(g.el).backgroundColor };
    }, HOSTILE);
    await check('forced colours: core rules win over hostile game CSS (filled cells stay filled, the board stays visible)', async () => {
      const page = await open();
      const plain = await look(page); // control: without forced colours the hostile CSS does hide the board
      assert.equal(plain.opacity, '0');
      assert.equal(plain.filled, plain.empty, 'control: the hostile CSS makes filled look empty');
      await page.done();
      for (const scheme of ['light', 'dark']) {
        const fc = await open({ scheme, ctx: { forcedColors: 'active' } });
        assert.equal(await fc.evaluate(() => matchMedia('(forced-colors: active)').matches), true);
        const s = await look(fc);
        assert.notEqual(s.filled, s.empty, scheme + ': a filled cell differs from an empty one');
        assert.equal(s.opacity, '1', scheme);
        assert.equal(s.vis, 'visible', scheme);
        assert.equal(s.ink, s.empty, scheme + ': marks on a filled cell use the empty cell colour (Canvas)');
        assert.equal(s.gap, s.filled, scheme + ': grid lines are CanvasText');
        await fc.done();
      }
    });

    await check('0.2.1 forced colours: the cursor ring shows only while the grid has focus, never at rest; a hint ring stays', async () => {
      const page = await open({ ctx: { forcedColors: 'active' } });
      const ring = (sel) => page.evaluate((q) => { const s = getComputedStyle(document.querySelector(q)); return [s.outlineStyle, s.outlineWidth]; }, sel);
      await page.evaluate(() => window.__fx.grid.focus());
      await page.keyboard.press('ArrowRight');
      assert.deepEqual(await ring('.pz-cell.is-current'), ['solid', '3px'], 'focused: the ring shows');
      await page.focus('#outside');
      assert.equal((await ring('.pz-cell.is-current'))[0], 'none', 'at rest: no cursor ring');
      await page.evaluate(() => { const g = window.__fx.grid; g.cellEl(2, 2).classList.add('is-hint'); });
      assert.deepEqual(await ring('.pz-cell.is-hint'), ['solid', '3px'], 'the hint ring at rest');
      await page.done();
    });

    await check('.is-down: set by mouse, touch and Space/Enter presses, cleared on release, cancel, leave and drag; kept through a refresh', async () => {
      const page = await open({ build: { drag: 'paint' } });
      const down = () => page.evaluate(() => [...document.querySelectorAll('.is-down')].map((e) => e.dataset.r + ',' + e.dataset.c));
      const p = await at(page, 1, 1);
      await page.mouse.move(p.x, p.y); await page.mouse.down();
      assert.deepEqual(await down(), ['1,1'], 'mouse down');
      await page.evaluate(() => window.__fx.grid.refresh());
      assert.deepEqual(await down(), ['1,1'], 'a refresh keeps it');
      await page.mouse.up();
      assert.deepEqual(await down(), [], 'mouse up');
      // touch: down while held, cleared at the end; a drag clears it at drag start
      const a = await at(page, 2, 2), b = await at(page, 2, 4);
      const cdp = await page.context().newCDPSession(page);
      await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [a] });
      await sleep(30);
      assert.deepEqual(await down(), ['2,2'], 'touch down');
      await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [b] });
      await sleep(30);
      assert.deepEqual(await down(), [], 'a drag clears it');
      await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
      await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [a] });
      await sleep(30);
      await cdp.send('Input.dispatchTouchEvent', { type: 'touchCancel', touchPoints: [] });
      await cdp.detach(); await sleep(30);
      assert.deepEqual(await down(), [], 'touch cancel');
      // keyboard: Space and Enter press the focused cell until keyup
      await page.evaluate(() => window.__fx.grid.focus());
      await page.keyboard.down(' ');
      assert.equal((await down()).length, 1, 'Space down');
      await page.keyboard.up(' ');
      assert.deepEqual(await down(), [], 'Space up');
      await page.keyboard.down('Enter');
      assert.equal((await down()).length, 1, 'Enter down');
      await page.keyboard.up('Enter');
      assert.deepEqual(await down(), [], 'Enter up');
      // press() on any root: buttons, pointerleave clears, and destroy removes the listeners
      const r = await page.evaluate(async () => {
        const b = document.getElementById('outside'), h = PZ.input.press(document.body), out = [];
        const ev = (t, o = {}) => b.dispatchEvent(new PointerEvent(t, { bubbles: t !== 'pointerleave', isPrimary: true, pointerType: 'touch', ...o }));
        ev('pointerdown'); out.push(b.classList.contains('is-down'));
        ev('pointerleave'); out.push(b.classList.contains('is-down'));
        ev('pointerdown'); ev('pointercancel'); out.push(b.classList.contains('is-down'));
        ev('pointerdown', { pointerType: 'mouse', button: 2 }); out.push(b.classList.contains('is-down'));
        h.destroy(); ev('pointerdown'); out.push(b.classList.contains('is-down'));
        return out;
      });
      assert.deepEqual(r, [true, false, false, false, false]);
      await page.done();
    });
  } finally {
    await browser.close();
    server.close();
  }
  console.log(results.join('\n'));
  console.log(failed ? '\n' + failed + ' of ' + results.length + ' checks failed' : '\nall ' + results.length + ' checks passed');
  process.exit(failed ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
