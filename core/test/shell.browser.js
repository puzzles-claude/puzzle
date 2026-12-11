'use strict';
// Browser tests for core/src/shell.js in Playwright Chromium. Run: node core/test/shell.browser.js  (exit code 0 = pass)
// Serves core/ from 127.0.0.1 (port 5861, shell's own port, or any free port) with the artifact frame's CSP and loads
// core/test/fixtures/shell.html, which wires the seven core modules plus the sound and codes blocks as in API.md §2.4
// (or, without theme, only state + input + feel + shell with ?mods=state,input,feel,shell). Covers API.md §5.2
// "shell › browser": layout at 360, 768 and 1240 px (no horizontal scroll, 44 px toolbar targets, the board fits, labels
// from 480 px, the side column from 1180 px); ask (modal, focus, Escape, focus return); dialog labelled by its heading;
// settings rows bound to prefs both ways (sound off by default, C20; a volume row throws); audio unlocking from the settings
// click; help with input.helpText and the '?' key; toasts in the caption line (polite, never focused, self-hiding);
// copy with the clipboard granted and with writeText refused (selected read-only textarea); the result card (figures
// that count up, Copy, Next, revealed, __qa.state); bindHistory; the save line (also with localStorage throwing
// SecurityError); keyboard and CDP touch on the toolbar; the focus ring; light and dark (with and without theme),
// screenshots; old engines without showModal; no focus moved before a player action; axe on the page and with each
// dialog open; and that alert, confirm, prompt and window.open are never called.
const http = require('node:http');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const assert = require('node:assert/strict');
const { chromium } = require('playwright');

const CORE = path.join(__dirname, '..');
const AXE = path.join(CORE, '..', 'probes', 'qa-harness', 'node_modules', 'axe-core', 'axe.min.js');
const SHOTS = process.env.PZ_SHOTS || path.join(os.tmpdir(), 'pz-shell-shots');
const CSP = "default-src 'self'; script-src 'self' 'unsafe-inline' 'unsafe-eval' blob:; style-src 'self' 'unsafe-inline'; " +
  "img-src 'self' data: blob:; connect-src 'self' blob:; worker-src 'self' blob:; object-src 'none'; base-uri 'self'";

function serve() {
  const server = http.createServer((req, res) => {
    const rel = decodeURIComponent(new URL(req.url, 'http://x').pathname).replace(/^\/+/, '');
    const file = path.join(CORE, rel);
    if (!file.startsWith(CORE + path.sep) || !fs.existsSync(file) || !fs.statSync(file).isFile()) { res.writeHead(404); return res.end('not found'); }
    const type = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8' }[path.extname(file)] || 'application/octet-stream';
    // the artifact frame does not allow focus-without-user-activation (probe-runtime.md #49): same here
    res.writeHead(200, { 'content-type': type, 'content-security-policy': CSP, 'permissions-policy': 'focus-without-user-activation=()', 'cache-control': 'no-store' });
    res.end(fs.readFileSync(file));
  });
  const listen = (port) => new Promise((ok, fail) => { server.once('error', fail); server.listen(port, '127.0.0.1', () => ok(server)); });
  return listen(5861).catch(() => listen(5862)); // shell's own port pair (API.md §0) only
}

const results = [];
let failed = 0;
async function check(name, fn) {
  const t0 = Date.now();
  try { await fn(); results.push('ok - ' + name + ' (' + (Date.now() - t0) + ' ms)'); }
  catch (e) { failed++; results.push('not ok - ' + name + '\n    ' + String(e && e.stack || e).split('\n').slice(0, 8).join('\n    ')); }
}
const sleep = (ms) => new Promise((ok) => setTimeout(ok, ms));
// Records any call to the APIs the sandbox blocks; every page must end with zero calls.
const SPY = `window.__forbidden = [];
  for (const n of ['alert', 'confirm', 'prompt']) window[n] = function () { __forbidden.push(n); };
  window.open = function () { __forbidden.push('open'); return null; };`;

(async () => {
  const server = await serve();
  const ORIGIN = 'http://127.0.0.1:' + server.address().port;
  const FIXTURE = ORIGIN + '/test/fixtures/shell.html';
  const browser = await chromium.launch();
  const axeSrc = fs.existsSync(AXE) ? fs.readFileSync(AXE, 'utf8') : null;
  fs.mkdirSync(SHOTS, { recursive: true });

  // A fresh context per check; any console error or page error fails it.
  async function open({ build = {}, init, scheme = 'light', query = '', viewport = { width: 800, height: 700 }, ctx = {}, reduced } = {}) {
    const context = await browser.newContext({ viewport, colorScheme: scheme, reducedMotion: reduced || 'no-preference', ...ctx });
    const page = await context.newPage();
    const errors = [];
    page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
    page.on('pageerror', (e) => errors.push(String(e.message)));
    await page.addInitScript(SPY);
    if (init) await page.addInitScript(init);
    await page.goto(FIXTURE + query);
    await page.waitForFunction(() => window.__fx && window.__fx.ready);
    if (build) await page.evaluate((b) => window.__fx.build(b), build);
    page.errors = errors;
    page.done = async () => {
      assert.deepEqual(await page.evaluate(() => window.__forbidden), [], 'alert/confirm/prompt/window.open called');
      assert.deepEqual(errors, [], 'console or page errors');
      await context.close();
    };
    return page;
  }
  const log = (page) => page.evaluate(() => window.__fx.log.map((e) => e.join(' ')));
  const result = async (page) => { await page.waitForFunction(() => window.__fx.result !== undefined); return page.evaluate(() => window.__fx.result); };
  const active = (page) => page.evaluate(() => { const a = document.activeElement; return a ? (a.getAttribute('data-pz-action') || a.textContent.trim() || a.tagName) : null; });
  const polite = (page) => page.evaluate(() => document.querySelector('[data-pz-live="polite"]').textContent);
  const dlg = (page) => page.locator('dialog');
  async function axe(page, what) {
    if (!axeSrc) throw new Error('axe-core not found at ' + AXE);
    if (!(await page.evaluate(() => !!window.axe))) await page.addScriptTag({ content: axeSrc });
    // a dialog's entrance (opacity) still running reads as low contrast: let it end first (bounded; there is no idle animation)
    await page.evaluate(() => Promise.race([Promise.all(document.getAnimations().map((a) => a.finished.catch(() => {}))), new Promise((r) => setTimeout(r, 2000))]));
    const v = await page.evaluate(async () => (await axe.run(document, { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'] } }))
      .violations.map((x) => x.id + ': ' + x.nodes.slice(0, 3).map((n) => n.target.join(' ') + ' ' + (n.failureSummary || '').split('\n')[1]).join(' | ')));
    assert.deepEqual(v, [], 'axe violations (' + what + ')');
  }
  const lum = (rgb) => { const [r, g, b] = rgb.match(/\d+(\.\d+)?/g).slice(0, 3).map(Number); return (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255; };

  try {
    await check('layout at 360, 768 and 1240 px: no horizontal scroll, 44 px targets, board fits, labels from 480, side column from 1180', async () => {
      for (const [w, h] of [[360, 640], [768, 1024], [1240, 800]]) {
        const page = await open({ viewport: { width: w, height: h } });
        const m = await page.evaluate(() => {
          const r = (el) => el.getBoundingClientRect().toJSON(), e = __fx.shell.els, cs = getComputedStyle(e.stage);
          return { sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth, stage: r(e.stage), board: r(__fx.grid.el),
            tools: r(e.toolbar), btns: [...e.toolbar.children].map((b) => ({ ...r(b), label: getComputedStyle(b.querySelector('.pz-lbl')).display, name: b.getAttribute('aria-label') })),
            ct: cs.containerType, title: e.title.textContent, timer: e.timer.textContent, status: r(e.status) };
        });
        assert.ok(m.sw <= m.cw, w + ': no horizontal scroll (' + m.sw + ' > ' + m.cw + ')');
        assert.equal(m.ct, 'inline-size');
        for (const b of m.btns) { assert.ok(b.width >= 44 && b.height >= 44, w + ': toolbar target ' + b.name + ' ' + b.width + 'x' + b.height); assert.ok(b.name); }
        assert.ok(m.board.left >= m.stage.left - 0.5 && m.board.right <= m.stage.right + 0.5 && m.board.top >= m.stage.top - 0.5 && m.board.bottom <= m.stage.bottom + 0.5, w + ': board inside the stage');
        assert.ok(m.board.width >= 5 * 44, w + ': cells of 44 px or more (' + m.board.width + ')');
        assert.ok(m.btns.every((b) => (b.label === 'none') === (w < 480)), w + ': labels ' + (w < 480 ? 'hidden' : 'shown')); // flex items blockify
        if (w >= 1180) assert.ok(m.tools.left >= m.stage.right && m.status.left >= m.stage.right, '1240: the right column (C2 §12)');
        else assert.ok(m.tools.top >= m.stage.bottom && m.status.top >= m.stage.bottom, w + ': one column, tools under the board');
        assert.equal(m.title, 'Toy Lights');
        assert.match(m.timer, /^\d+:\d\d$/);
        await page.screenshot({ path: path.join(SHOTS, 'shell-' + w + '.png') });
        await page.done();
      }
    });

    await check('short frame (360x420): the stage keeps a usable height and the page scrolls vertically, never sideways', async () => {
      const page = await open({ viewport: { width: 360, height: 420 } });
      const m = await page.evaluate(() => ({ board: __fx.grid.el.getBoundingClientRect().width, sh: document.documentElement.scrollHeight,
        ch: document.documentElement.clientHeight, sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth }));
      assert.ok(m.board >= 5 * 44, 'board ' + m.board);
      assert.ok(m.sh > m.ch, 'scrolls vertically');
      assert.ok(m.sw <= m.cw);
      await page.done();
    });

    await check('ask: modal, focus on OK (Cancel when danger), Escape gives false, focus returns to the opener', async () => {
      const page = await open();
      await page.focus('[data-pz-action=restart]');
      await page.evaluate(() => __fx.run('ask', 'Start this puzzle again?', { title: 'Restart', ok: 'Restart' }));
      assert.equal(await page.evaluate(() => document.querySelector('dialog').matches(':modal')), true);
      await page.getByRole('dialog', { name: 'Restart' }).waitFor();
      assert.equal(await active(page), 'Restart');
      assert.equal(await page.evaluate(() => document.activeElement.closest('dialog') !== null), true);
      await page.keyboard.press('Enter');
      assert.equal(await result(page), true);
      assert.equal(await dlg(page).count(), 0);
      assert.equal(await active(page), 'restart', 'focus back on the opener');
      await page.evaluate(() => __fx.run('ask', 'Delete all progress?', { ok: 'Delete', danger: true }));
      await page.getByRole('dialog', { name: 'Delete all progress?' }).waitFor();
      assert.equal(await active(page), 'Cancel', 'danger: focus on Cancel');
      await page.keyboard.press('Escape');
      assert.equal(await result(page), false);
      assert.equal(await active(page), 'restart');
      await page.done();
    });

    await check('dialog: labelled by its heading, returns the action value; not dismissible keeps it open on Escape', async () => {
      const page = await open({ build: { shell: {} } });
      await page.evaluate(() => {
        __fx.build({ shell: { toolbar: ['undo', { action: 'pick', label: 'Pick', icon: 'new', run: () => __fx.run('dialog', { title: 'Pick a size', body: 'Bigger boards take longer.',
          actions: [{ label: 'Small', value: 5 }, { label: 'Large', value: 9, primary: true }], dismissible: false }) }] } });
      });
      await page.click('[data-pz-action=pick]');
      const d = page.getByRole('dialog', { name: 'Pick a size' });
      await d.waitFor();
      assert.equal(await active(page), 'Large');
      const fill = await page.evaluate(() => { const r = document.documentElement.style; r.setProperty('--pz-band', 'rgb(4, 5, 6)'); r.setProperty('--pz-primary', 'rgb(1, 2, 3)');
        r.setProperty('--pz-on-primary', 'rgb(7, 8, 9)'); const b = document.querySelector('dialog .pz-btn.is-primary'); const c = getComputedStyle(b); return [c.backgroundColor, c.color]; });
      assert.deepEqual(fill, ['rgb(1, 2, 3)', 'rgb(7, 8, 9)'], 'the primary button wears primary/on-primary (lifted to 3:1 in dark), not the band');
      await page.keyboard.press('Escape');
      await sleep(100);
      assert.equal(await d.count(), 1, 'still open');
      await page.click('dialog button:text("Small")');
      assert.equal(await result(page), 5);
      assert.equal(await active(page), 'pick');
      await page.done();
    });

    await check('settings: rows change prefs at once and follow changes made elsewhere; haptics note; no theme switch; focus returns', async () => {
      const page = await open();
      await page.click('[data-pz-action=settings]');
      const d = page.getByRole('dialog', { name: 'Settings' });
      await d.waitFor();
      const text = await d.textContent();
      assert.ok(!/theme|dark mode|light mode/i.test(text), 'no theme switch');
      assert.ok(text.includes('Works on some Android phones.'), 'haptics row (Chromium has navigator.vibrate)');
      const sound = page.getByRole('switch', { name: 'Sound' });
      assert.equal(await sound.isChecked(), false, 'C20: sound is off until the player turns it on');
      await page.getByText('Sound', { exact: true }).click(); // the whole row is the target
      assert.equal(await page.evaluate(() => __fx.prefs.get('sound')), true);
      await page.evaluate(() => __fx.prefs.set('sound', false));
      assert.equal(await sound.isChecked(), false, 'reflects a change made elsewhere');
      await page.getByRole('radio', { name: 'Auto (follow device)' }).focus();
      await page.keyboard.press('ArrowDown');
      assert.equal(await page.evaluate(() => __fx.prefs.get('motion')), 'reduce', 'radio group by keyboard');
      assert.equal(await page.evaluate(() => document.documentElement.dataset.pzMotion), 'reduce', 'theme applied it live');
      await page.getByRole('radio', { name: 'High contrast (colour-blind safe)' }).check();
      assert.equal(await page.evaluate(() => __fx.prefs.get('colors')), 'contrast');
      await page.getByRole('switch', { name: 'Show timer' }).uncheck();
      assert.equal(await page.evaluate(() => __fx.shell.els.timer.hidden), true, 'header timer hidden');
      const box = await page.getByRole('switch', { name: 'Haptics' }).boundingBox();
      assert.ok(box.width >= 24 && box.height >= 24, 'switch target >= 24 px');
      await page.keyboard.press('Escape');
      await d.waitFor({ state: 'detached' });
      assert.equal(await active(page), 'settings');
      await page.evaluate(() => { __fx.prefs.set('timer', true); __fx.prefs.set('motion', 'auto'); __fx.prefs.set('colors', 'standard'); });
      await page.done();
    });

    await check('settings: the Sound switch click unlocks audio (the pz-sound block); a volume row throws (0.2.1); transfer and reset', async () => {
      const page = await open({ build: null, ctx: { permissions: ['clipboard-read', 'clipboard-write'] } });
      await page.evaluate(() => {
        __fx.build({});
        __fx.prefs.set('sound', false);
        __fx.build({ shell: { settings: ['sound', 'checking', 'coords', 'edge', 'transfer', 'reset'] } });
      });
      assert.match(await page.evaluate(() => { try { PZ.shell.init({ title: 'Toy', settings: ['volume'] }); return ''; } catch (e) { return e.message; } }), /unknown settings row \(got volume\)/);
      assert.equal(await page.evaluate(() => PZ.sound.state()), 'muted');
      await page.click('[data-pz-action=settings]');
      await page.getByRole('switch', { name: 'Sound' }).click();
      await page.waitForFunction(() => PZ.sound.state() === 'running', null, { timeout: 3000 });
      assert.equal(await page.getByRole('slider').count(), 0, 'no volume slider since core 0.2');
      await page.getByRole('radio', { name: 'Wrong answers' }).check();
      await page.getByRole('radio', { name: 'Before value' }).check();
      await page.getByRole('radio', { name: 'Play a sound' }).check();
      assert.deepEqual(await page.evaluate(() => [__fx.prefs.get('checking'), __fx.prefs.get('coords'), __fx.prefs.get('edge')]), ['answer', 'before', 'sound']);
      await page.click('[data-pz-action=copy-code]');
      await page.waitForFunction(() => document.querySelector('[data-pz-action=copy-code]').textContent === 'Copied');
      assert.equal(await page.evaluate(() => navigator.clipboard.readText()), 'PZ1.shellfx.CODE.123');
      await page.click('[data-pz-action=paste-code]');
      const pd = page.getByRole('dialog', { name: 'Paste save code' });
      await pd.waitFor();
      await page.keyboard.type('nope');
      await page.click('[data-pz-action=load]');
      assert.equal(await page.locator('.pz-err').textContent(), "That code didn't work. Check that all of it was copied.");
      await page.fill('dialog textarea', 'good');
      await page.click('[data-pz-action=load]');
      await pd.waitFor({ state: 'detached' });
      assert.equal(await page.locator('[data-pz-part=toast]').textContent(), 'Progress loaded', 'the toast in the caption line');
      assert.match(await page.locator('dialog [role=status]').textContent(), /^Progress loaded/, 'and spoken inside the open dialog');
      await page.click('[data-pz-action=reset]');
      const ad = page.getByRole('dialog', { name: 'Reset progress' });
      await ad.waitFor();
      assert.equal(await active(page), 'Cancel');
      await ad.getByRole('button', { name: 'Reset' }).click();
      await page.waitForFunction(() => !document.querySelector('dialog'));
      assert.ok((await log(page)).includes('reset'));
      assert.ok((await log(page)).includes('importCode good'));
      await page.evaluate(() => { __fx.prefs.set('checking', 'rules'); __fx.prefs.set('coords', 'after'); __fx.prefs.set('edge', 'speech'); });
      await page.done();
    });

    await check('help: title, body, input.helpText lines; "?" opens it from the page, not from a text field', async () => {
      const page = await open();
      await page.keyboard.press('?');
      const d = page.getByRole('dialog', { name: 'How to play' });
      await d.waitFor();
      const items = await d.locator('li').allTextContents();
      const want = await page.evaluate(() => PZ.input.helpText({ values: [], commands: { undo: true } }));
      assert.deepEqual(items, want);
      assert.ok((await d.textContent()).includes('Turn every light on to win.'));
      await page.keyboard.press('?');
      assert.equal(await dlg(page).count(), 1);
      await page.keyboard.press('Escape');
      await d.waitFor({ state: 'detached' });
      await page.evaluate(() => { const t = document.createElement('textarea'); t.id = 'notes'; t.setAttribute('aria-label', 'Notes'); __fx.shell.els.controls.append(t); });
      await page.focus('#notes'); await page.keyboard.press('?');
      assert.equal(await dlg(page).count(), 0, 'typing ? in a text field');
      await page.done();
    });

    await check('toast: in the caption line, announced politely, never focused, hides itself (the status comes back); no animation under reduced motion', async () => {
      const page = await open({ reduced: 'reduce' });
      await page.focus('[data-pz-action=undo]');
      await page.evaluate(() => __fx.shell.toast('Row 3 is complete', { ms: 400, tone: 'ok' }));
      const t = page.locator('[data-pz-part=toast]');
      assert.equal(await t.isVisible(), true);
      assert.equal(await polite(page), 'Row 3 is complete');
      assert.equal(await active(page), 'undo');
      assert.equal(await page.evaluate(() => document.getAnimations().length), 0);
      const r = await page.locator('.pz-cap').boundingBox();
      assert.ok(r.height >= 44 && r.x >= 0 && r.x + r.width <= 800, 'the caption line: ' + JSON.stringify(r));
      await t.waitFor({ state: 'hidden', timeout: 2000 });
      await page.evaluate(() => __fx.shell.toast('Saved', { ms: 300 }));
      assert.equal(await page.locator('[data-pz-part=toast] button').count(), 0, 'nothing to press (0.2 cut)');
      await t.waitFor({ state: 'hidden', timeout: 2000 });
      await page.done();
    });

    await check('0.2.1: the phone sheet fits under the stage with no scroll when there is room (the band\'s top line stays); else the band scrolls away, never past the stage', async () => {
      for (const [h, still] of [[760, true], [480, false]]) {
        const page = await open({ viewport: { width: 390, height: h } });
        const k = await page.evaluate(() => innerHeight - document.querySelector('.pz-stage').getBoundingClientRect().bottom - 8);
        assert.equal(k >= 150, still, h + ': room under the stage ' + k);
        await page.evaluate(() => __fx.run('win', { stats: [{ label: 'Time', value: '1:05' }], line: 'A line long enough to wrap once on a phone.' }));
        await page.locator('dialog[data-pz-dialog=win][open]').waitFor();
        await sleep(900);
        const r = await page.evaluate(() => { const s = document.querySelector('.pz-stage').getBoundingClientRect(), d = document.querySelector('dialog[data-pz-dialog=win]').getBoundingClientRect();
          return { y: scrollY, top: s.top, gap: d.top - s.bottom }; });
        if (still) assert.equal(r.y, 0, h + ': no scroll');
        else assert.ok(r.y > 0 && r.top >= 0, h + ': scrolled, the stage top in view ' + JSON.stringify(r));
        if (still) assert.ok(r.gap >= 0, h + ': the sheet does not cover the stage ' + JSON.stringify(r));
        await page.done();
      }
    });

    await check('win + copy (clipboard granted): stats, Copy result -> clipboard, "Copied" for 2 s, Next runs; __qa solved', async () => {
      const page = await open({ ctx: { permissions: ['clipboard-read', 'clipboard-write'] } });
      await page.evaluate(() => {
        window.__share = PZ.shell.shareText({ title: 'Toy Lights', number: 12, time: 65000, moves: 9, curve: [0, 0.2, 0.5, 0.5, 1] });
        __fx.run('win', { stats: [{ label: 'Time', value: '1:05' }, { label: 'Moves', value: '9' }], share: __share, link: location.origin + '/#p-K7M2QX',
          next: { label: 'Next puzzle', run: () => __fx.log.push(['next-run']) } });
      });
      const d = page.getByRole('dialog', { name: 'Solved!' });
      await d.waitFor();
      assert.equal(await page.evaluate(() => [window.__qa.state, document.documentElement.dataset.state].join()), 'solved,solved');
      assert.deepEqual(await d.locator('dt').allTextContents(), ['Time', 'Moves']);
      assert.notDeepEqual(await d.locator('dd').allTextContents(), ['1:05', '9'], 'the figures count up (graft 6)');
      await page.waitForFunction(() => [...document.querySelectorAll('dialog dd')].map((e) => e.textContent).join() === '1:05,9', null, { timeout: 1500 });
      assert.equal(await active(page), 'next');
      await page.click('[data-pz-action=copy]');
      await page.waitForFunction(() => document.querySelector('[data-pz-action=copy]').textContent === 'Copied');
      const clip = await page.evaluate(() => navigator.clipboard.readText());
      assert.equal(clip, (await page.evaluate(() => __share.text)) + '\n' + ORIGIN_LINK(), 'clipboard');
      assert.match(await page.locator('dialog [role=status]').textContent(), /^Copied/, 'announced inside the dialog');
      await sleep(2200);
      assert.equal(await page.locator('[data-pz-action=copy]').textContent(), 'Copy result', 'label restored');
      await page.click('[data-pz-action=next]');
      assert.equal(await result(page), 'next');
      assert.ok((await log(page)).includes('next-run'));
      await page.done();
      function ORIGIN_LINK() { return ORIGIN + '/#p-K7M2QX'; }
    });

    await check('copy with writeText refused: read-only textarea, focused and fully selected -> "manual"; revealed has no share', async () => {
      const page = await open({ init: () => { Clipboard.prototype.writeText = () => Promise.reject(new DOMException('blocked by permissions policy', 'NotAllowedError')); } });
      await page.evaluate(() => __fx.run('win', { share: 'Toy Lights #1 · 0:42', stats: [{ label: 'Time', value: '0:42' }] }));
      await page.getByRole('dialog', { name: 'Solved!' }).waitFor();
      await page.click('[data-pz-action=copy]');
      const ta = page.locator('dialog .pz-copy textarea');
      await ta.waitFor();
      const s = await page.evaluate(() => { const t = document.querySelector('dialog .pz-copy textarea');
        return { focused: document.activeElement === t, ro: t.readOnly, start: t.selectionStart, end: t.selectionEnd, len: t.value.length, value: t.value }; });
      assert.deepEqual([s.focused, s.ro, s.start, s.end], [true, true, 0, s.len]);
      assert.equal(s.value, 'Toy Lights #1 · 0:42');
      assert.equal(await page.getByLabel('Press Ctrl+C (or long-press) to copy').count(), 1);
      assert.equal(await page.evaluate(async () => __fx.shell.copy('direct', { button: document.querySelector('[data-pz-action=copy]') })), 'manual');
      await page.keyboard.press('Escape');
      assert.equal(await result(page), 'close');
      await page.evaluate(() => __fx.run('win', { revealed: true, share: 'should not show', stats: [{ label: 'Time', value: '3:00' }] }));
      const rd = page.getByRole('dialog', { name: 'Solution shown' });
      await rd.waitFor();
      assert.equal(await rd.locator('[data-pz-action=copy]').count(), 0);
      assert.ok(!(await rd.textContent()).includes('should not show'));
      await page.done();
    });

    await check('bindHistory: undo/redo/restart follow moves; disabled buttons stay focusable and do nothing; __qa.moves', async () => {
      const page = await open();
      const dis = () => page.evaluate(() => ['undo', 'redo', 'restart'].map((a) => document.querySelector('[data-pz-action=' + a + ']').getAttribute('aria-disabled')));
      assert.deepEqual(await dis(), ['true', 'true', 'true']);
      await page.click('[data-pz-cell][data-r="1"][data-c="1"]');
      assert.deepEqual(await dis(), [null, 'true', null]);
      assert.equal(await page.evaluate(() => window.__qa.moves), 1);
      await page.click('[data-pz-action=redo]', { force: true }); // Playwright waits for aria-disabled buttons otherwise
      assert.ok(!(await log(page)).includes('redo'), 'disabled redo did nothing');
      await page.focus('[data-pz-action=redo]');
      assert.equal(await active(page), 'redo', 'aria-disabled keeps focus');
      await page.click('[data-pz-action=undo]');
      assert.deepEqual(await dis(), ['true', null, 'true']);
      assert.equal(await page.evaluate(() => __fx.hist.state[6]), 0);
      assert.equal(await page.evaluate(() => window.__qa.moves), 0);
      await page.done();
    });

    await check('save line: shows store.text(); with localStorage throwing SecurityError it shows the memory text', async () => {
      let page = await open();
      assert.equal(await page.textContent('[data-pz-part=save]'), 'Progress is saved on this device only.');
      await page.done();
      page = await open({ init: () => { Object.defineProperty(window, 'localStorage', { get() { throw new DOMException('The operation is insecure.', 'SecurityError'); } }); } });
      assert.equal(await page.textContent('[data-pz-part=save]'), "Progress isn't saved in this view. It lasts until you close the page.");
      await page.click('[data-pz-action=settings]');
      await page.getByRole('switch', { name: 'Sound' }).click();
      assert.equal(await page.evaluate(() => __fx.prefs.get('sound')), true, 'prefs still work in memory');
      await page.done();
    });

    await check('keyboard and touch on the toolbar: Tab reaches the buttons with a visible ring, Enter acts, a CDP tap acts', async () => {
      const page = await open({ build: { shell: { toolbar: ['undo', 'redo', 'hint', 'check', 'restart', 'new', 'settings', 'help'] } } });
      await page.evaluate(() => document.body.focus());
      await page.keyboard.press('Tab');
      assert.equal(await active(page), 'menu', 'first tab stop: the Contents button in the band');
      await page.keyboard.press('Tab');
      assert.equal(await page.evaluate(() => !!document.activeElement.closest('[role=grid]')), true, 'then the board');
      await page.keyboard.press('Tab');
      assert.equal(await active(page), 'undo', 'then the first toolbar button, under the board');
      const ring = await page.evaluate(() => { const s = getComputedStyle(document.activeElement); return [s.outlineStyle, parseFloat(s.outlineWidth)]; });
      assert.equal(ring[0], 'solid'); assert.ok(ring[1] >= 2, 'focus ring width ' + ring[1]);
      for (let i = 0; i < 2; i++) await page.keyboard.press('Tab');
      assert.equal(await active(page), 'hint');
      await page.keyboard.press('Enter');
      assert.ok((await log(page)).includes('hint'));
      assert.equal(await page.textContent('[data-pz-part=status]'), 'Look at row 2', 'a returned string is shown and announced');
      assert.equal(await polite(page), 'Look at row 2');
      const b = await page.locator('[data-pz-action=check]').boundingBox();
      const cdp = await page.context().newCDPSession(page);
      const pt = { x: b.x + b.width / 2, y: b.y + b.height / 2 };
      await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [pt] });
      await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
      await page.waitForFunction(() => __fx.log.some((e) => e[0] === 'check'));
      assert.equal(await page.evaluate(() => getComputedStyle(document.querySelector('[data-pz-action=check]')).touchAction), 'manipulation');
      await page.done();
    });

    await check('light and dark: follows prefers-color-scheme, with theme and without it (state, input, feel, shell), and data-theme with theme; screenshots', async () => {
      for (const query of ['', '?mods=state,input,feel,shell']) {
        const tag = query ? 'bare' : 'theme';
        for (const scheme of ['light', 'dark']) {
          const page = await open({ scheme, query, viewport: { width: 360, height: 640 } });
          await page.click('[data-pz-action=settings]');
          await page.getByRole('dialog', { name: 'Settings' }).waitFor();
          const c = await page.evaluate(() => ({ body: getComputedStyle(document.body).backgroundColor, ink: getComputedStyle(document.body).color,
            dlg: getComputedStyle(document.querySelector('dialog')).backgroundColor }));
          const dark = scheme === 'dark';
          assert.equal(lum(c.body) < 0.3, dark, tag + ' ' + scheme + ' body ' + c.body);
          assert.equal(lum(c.dlg) < 0.3, dark, tag + ' ' + scheme + ' dialog ' + c.dlg);
          assert.equal(lum(c.ink) > 0.6, dark, tag + ' ' + scheme + ' text ' + c.ink);
          await page.screenshot({ path: path.join(SHOTS, 'shell-settings-' + tag + '-' + scheme + '.png') });
          await page.keyboard.press('Escape');
          if (query) { await page.done(); continue; } // without PZ.theme the page follows the OS only (0.2.1: data-theme is read by theme.mode())
          // the platform's data-theme wins over the OS setting
          await page.evaluate((t) => document.documentElement.setAttribute('data-theme', t), dark ? 'light' : 'dark');
          await page.waitForFunction((d) => {
            const m = getComputedStyle(document.body).backgroundColor.match(/\d+/g).map(Number);
            return ((0.2126 * m[0] + 0.7152 * m[1] + 0.0722 * m[2]) / 255 < 0.3) === d;
          }, !dark, { timeout: 2000 });
          await page.screenshot({ path: path.join(SHOTS, 'shell-' + tag + '-' + scheme + '-flipped.png') });
          await page.done();
        }
      }
      assert.ok(fs.statSync(path.join(SHOTS, 'shell-settings-theme-dark.png')).size > 1000);
    });

    await check('no <dialog>.showModal (old engines): the box is shown, focus goes in, its buttons answer, focus returns', async () => {
      const page = await open({ init: () => { delete HTMLDialogElement.prototype.showModal; } });
      await page.focus('[data-pz-action=help]');
      await page.evaluate(() => __fx.run('ask', 'Leave this puzzle?', { ok: 'Leave' }));
      const d = page.getByRole('dialog', { name: 'Leave this puzzle?' });
      await d.waitFor();
      assert.equal(await page.evaluate(() => document.querySelector('dialog').open), true);
      assert.equal(await active(page), 'Leave');
      await page.click('dialog button:text("Cancel")');
      assert.equal(await result(page), false);
      assert.equal(await active(page), 'help');
      await page.done();
    });

    await check('review: no fresh user activation (viewer frame policy): after a first action, dialogs still take focus; Escape returns it', async () => {
      for (const fallback of [false]) {
        const page = await open({ init: () => { // as long after the last click, when transient activation has run out
          Object.defineProperty(Navigator.prototype, 'userActivation', { get: () => ({ isActive: false, hasBeenActive: true }), configurable: true });
        } });
        if (fallback) await page.evaluate(() => { delete HTMLDialogElement.prototype.showModal; });
        assert.equal(await page.evaluate(() => document.featurePolicy.allowsFeature('focus-without-user-activation')), false, 'policy as in the frame');
        const tag = fallback ? 'fallback' : 'native';
        await page.focus('[data-pz-action=undo]');
        await page.evaluate(() => __fx.run('ask', 'Start again?', { ok: 'Yes' }));
        await page.locator('dialog').waitFor();
        assert.equal(await active(page), 'Yes', tag + ': focus on OK');
        await page.keyboard.press('Escape');
        assert.equal(await result(page), false, tag + ': Escape answers');
        assert.equal(await active(page), 'undo', tag + ': focus back on the opener');
        await page.evaluate(() => __fx.run('win', { share: 'x', next: { run() {} } }));
        await page.locator('dialog').waitFor();
        assert.equal(await active(page), 'next', tag + ': win focus on Next');
        await page.keyboard.press('Escape');
        assert.equal(await result(page), 'close');
        await page.done();
      }
    });

    await check('review: help with a long body on a 360x640 phone opens at the top, heading in view; focus on Close in the sticky action bar, also in view', async () => {
      const body = Array.from({ length: 8 }, (_, i) => 'Rule ' + (i + 1) + ': tap a light to switch it and its four neighbours. Turn every light on to win.');
      const page = await open({ viewport: { width: 360, height: 640 }, build: { shell: { help: { title: 'How to play', body, controls: { values: ['1', '2'], drag: 'paint', commands: { undo: true } } } } } });
      await page.click('[data-pz-action=help]');
      const d = page.getByRole('dialog', { name: 'How to play' });
      await d.waitFor();
      const m = await page.evaluate(() => { const dl = document.querySelector('dialog'), h = dl.querySelector('h2');
        const a = document.activeElement, r = a.getBoundingClientRect(), dr = dl.getBoundingClientRect();
        return { scroll: dl.scrollTop, overflow: dl.scrollHeight > dl.clientHeight, top: h.getBoundingClientRect().top,
          focused: a === h || (a.textContent === 'Close' && r.top >= dr.top && r.bottom <= dr.bottom + 1) }; });
      assert.ok(m.overflow, 'the body is long enough to scroll');
      assert.equal(m.scroll, 0, 'opens at the top: focusing Close does not scroll the text away (APG: long content)');
      assert.ok(m.top >= 0, 'heading in view');
      assert.ok(m.focused, 'focus on the heading, or on Close kept in view by the sticky action bar');
      assert.equal(await page.evaluate(() => document.querySelector('dialog').matches(':modal') && document.activeElement.closest('dialog') !== null), true,
        'modal: the page behind is inert, so Tab cannot reach it');
      await axe(page, 'long help');
      await page.keyboard.press('Escape');
      await d.waitFor({ state: 'detached' });
      assert.equal(await active(page), 'help');
      await page.done();
    });

    await check('a dialog opened before any player action: the shell moves no focus (focus-without-user-activation) and it is a __qa warning', async () => {
      const page = await open({ init: () => {
        Object.defineProperty(Navigator.prototype, 'userActivation', { get: () => ({ isActive: false, hasBeenActive: false }), configurable: true });
        const f = HTMLElement.prototype.focus; window.__focusCalls = 0;
        HTMLElement.prototype.focus = function (...a) { window.__focusCalls++; return f.apply(this, a); };
      } });
      await page.evaluate(() => { window.__focusCalls = 0; __fx.run('help'); });
      await page.locator('dialog').waitFor();
      assert.equal(await page.evaluate(() => window.__focusCalls), 0, 'no focus() call (the browser\'s own showModal focusing is its business)');
      assert.match((await page.evaluate(() => window.__qa.warnings)).join('\n'), /opened before any player action/);
      await page.keyboard.press('Escape');
      await page.waitForFunction(() => !document.querySelector('dialog'));
      await page.done();
    });

    await check('axe: no WCAG 2.2 AA violations on the page and with ask, help, settings and win open; light and dark; with and without theme', async () => {
      for (const query of ['', '?mods=state,input,feel,shell']) {
        for (const scheme of ['light', 'dark']) {
          for (const width of [360, 1240]) {
            const page = await open({ scheme, query, viewport: { width, height: 800 }, build: { shell: { settings: ['sound', 'motion', 'colors', 'timer', 'checking', 'coords', 'edge', 'reset'] } } });
            const what = (query ? 'bare' : 'theme') + ' ' + scheme + ' ' + width;
            await page.evaluate(() => __fx.shell.toast('Saved'));
            await axe(page, what + ' page');
            await page.evaluate(() => { document.querySelector('[data-pz-part=toast]').hidden = true; });
            for (const [name, open1] of [['ask', () => __fx.run('ask', 'Start again?', { title: 'Restart', danger: true })], ['help', () => __fx.run('help')],
              ['settings', () => __fx.run('settings')], ['win', () => __fx.run('win', { stats: [{ label: 'Time', value: '1:05' }], share: PZ.shell.shareText({ title: 'Toy', time: 65000, curve: [0, 1] }), code: 'K7M2QX', next: { run() {} } })]]) {
              await page.evaluate(open1);
              await page.locator('dialog').waitFor();
              await axe(page, what + ' ' + name);
              await page.keyboard.press('Escape');
              await page.waitForFunction(() => !document.querySelector('dialog'));
            }
            await page.done();
          }
        }
      }
    });
  } finally {
    await browser.close();
    server.close();
  }
  console.log(results.join('\n'));
  console.log(failed ? '\n' + failed + ' of ' + results.length + ' checks failed' : '\nall ' + results.length + ' checks passed');
  process.exit(failed ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
