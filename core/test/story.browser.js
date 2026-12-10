'use strict';
// Browser tests for core/src/story.js in Playwright Chromium. Run: node core/test/story.browser.js  (exit code 0 = pass)
// Serves core/ from 127.0.0.1 (port 5891, story's own port, or 5892) with the artifact frame's CSP, loads the shell
// fixture (all modules) plus src/story.js, and checks the default look: a card is a real dialog named by the cast
// member, with Skip story and Continue; ~~word~~ is an <s> whose "crossed out:" prefix is hidden but read; an inline
// note lands in the status line and the polite region once; Skip story keeps the beats in the journal; seen beats
// survive a reload; a sealed ending made in node opens with Chromium's WebCrypto; axe has nothing to say in light and
// dark with a card open; no console errors.
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const { chromium } = require('playwright');

const CORE = path.join(__dirname, '..');
const AXE = path.join(CORE, '..', 'probes', 'qa-harness', 'node_modules', 'axe-core', 'axe.min.js');
const CSP = "default-src 'self'; script-src 'self' 'unsafe-inline' 'unsafe-eval' blob:; style-src 'self' 'unsafe-inline'; " +
  "img-src 'self' data: blob:; connect-src 'self' blob:; worker-src 'self' blob:; object-src 'none'; base-uri 'self'";
require(path.join(CORE, 'src', 'story.js'));
const S = globalThis.PZ.story;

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
  return listen(5891).catch(() => listen(5892));
}

const STORY = {
  story: { mode: 'full', cast: [{ id: 'marsh', name: 'O. Marsh' }] },
  item: { id: 'tray', hook: 'Five lost things hang at the halt.', beats: [
    { id: 'open', on: 'start', who: 'marsh', text: 'My ~~last~~ first night at the halt.\n\nThe kettle is still warm.' },
    { id: 'slip', on: 'mistake', text: 'Read the logbook again.' },
    { id: 'dawn', on: 'solved', sealed: '' },
  ] },
};

const results = [];
let failed = 0;
async function check(name, fn) {
  const t0 = Date.now();
  try { await fn(); results.push('ok - ' + name + ' (' + (Date.now() - t0) + ' ms)'); }
  catch (e) { failed++; results.push('not ok - ' + name + '\n    ' + String(e && e.stack || e).split('\n').slice(0, 8).join('\n    ')); }
}

(async () => {
  const KEY = S.norm('1 umbrella abara');
  STORY.item.beats[2].sealed = await S.seal({ text: 'Dawn comes up over the platform.', log: 'Dawn.' }, KEY);
  const server = await serve();
  const ORIGIN = 'http://127.0.0.1:' + server.address().port;
  const browser = await chromium.launch();
  const axeSrc = fs.existsSync(AXE) ? fs.readFileSync(AXE, 'utf8') : null;

  async function open({ scheme = 'light', context } = {}) {
    const ctx = context || await browser.newContext({ viewport: { width: 400, height: 720 }, colorScheme: scheme });
    const page = await ctx.newPage();
    const errors = [];
    page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
    page.on('pageerror', (e) => errors.push(String(e.message)));
    await page.goto(ORIGIN + '/test/fixtures/shell.html');
    await page.waitForFunction(() => window.__fx && window.__fx.ready);
    await page.addScriptTag({ url: '/src/story.js' });
    await page.evaluate((st) => {
      __fx.build({ noBoard: true });
      window.__story = PZ.story.run({ story: st.story, item: st.item, app: 'storyfx', prefs: __fx.prefs, shell: __fx.shell });
      window.__fired = (on, key, o) => { window.__done = null; __story.fire(on, key, o).then((b) => { window.__done = b.map((x) => x.id); }); };
    }, STORY);
    page.errors = errors;
    page.ctx = ctx;
    return page;
  }
  const done = (page) => page.waitForFunction(() => Array.isArray(window.__done)).then(() => page.evaluate(() => window.__done));
  async function axe(page, what) {
    if (!axeSrc) throw new Error('axe-core not found at ' + AXE);
    if (!(await page.evaluate(() => !!window.axe))) await page.addScriptTag({ content: axeSrc });
    const v = await page.evaluate(async () => (await axe.run(document, { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'] } }))
      .violations.map((x) => x.id + ': ' + x.nodes.slice(0, 3).map((n) => n.target.join(' ')).join(' | ')));
    assert.deepEqual(v, [], 'axe violations (' + what + ')');
  }

  try {
    await check('a card is a dialog named by the cast member, two paragraphs, <s> with a hidden but spoken prefix; Continue closes', async () => {
      const page = await open();
      await page.evaluate(() => __fired('start'));
      const d = page.getByRole('dialog', { name: 'O. Marsh' });
      await d.waitFor();
      assert.equal(await d.locator('p').count(), 2);
      const s = d.locator('s');
      assert.equal(await s.textContent(), 'crossed out: last');
      const hid = await s.locator('.pz-sr').evaluate((e) => { const r = e.getBoundingClientRect(); return [r.width, r.height, getComputedStyle(e).position]; });
      assert.deepEqual(hid, [1, 1, 'absolute'], 'visually hidden');
      const snap = await d.ariaSnapshot();
      assert.match(snap, /crossed out: last/, 'in the accessibility tree');
      assert.deepEqual(await d.getByRole('button').allTextContents(), ['Skip story', 'Continue']);
      assert.equal(await page.evaluate(() => document.activeElement.textContent), 'Continue', 'focus on Continue');
      await page.keyboard.press('Enter');
      assert.deepEqual(await done(page), ['open']);
      assert.equal(await page.locator('dialog').count(), 0);
      assert.deepEqual(page.errors, []);
      await page.ctx.close();
    });

    await check('an inline note goes to the status line and the polite region; Skip story keeps beats in the journal; seen survives a reload', async () => {
      const page = await open();
      await page.evaluate(() => __fired('mistake'));
      assert.deepEqual(await done(page), ['slip']);
      assert.equal(await page.evaluate(() => __fx.shell.els.status.textContent), 'Read the logbook again.');
      assert.equal(await page.evaluate(() => document.querySelector('[data-pz-live="polite"]').textContent.trim()), 'Read the logbook again.');
      await page.evaluate(() => __fired('start'));
      await page.getByRole('dialog').waitFor();
      await page.getByRole('button', { name: 'Skip story' }).click();
      assert.deepEqual(await done(page), ['open']);
      assert.deepEqual(await page.evaluate(() => __story.journal().map((j) => j.id)), ['slip', 'open']);
      const again = await open({ context: page.ctx });
      await again.evaluate(() => __fired('start'));
      assert.deepEqual(await done(again), [], 'seen on this device');
      assert.deepEqual(await again.evaluate(() => __story.seen()), ['slip', 'open']);
      await again.evaluate(() => __fx.prefs.set('story', 'off'));
      assert.equal(await again.evaluate(() => __story.mode()), 'off', 'the Story setting turns it off');
      assert.deepEqual([...page.errors, ...again.errors], []);
      await page.ctx.close();
    });

    await check('a sealed ending made in node opens in Chromium with the solved key; a wrong key stays shut and is a QA error', async () => {
      const page = await open();
      await page.evaluate((k) => __fired('solved', null, { unlock: k + 'X' }), KEY);
      assert.deepEqual(await done(page), []);
      assert.ok((await page.evaluate(() => __qa.errors)).some((m) => /beat "dawn" did not open/.test(m)));
      await page.evaluate(() => __story.reset());
      const t0 = Date.now();
      await page.evaluate((k) => __fired('solved', null, { unlock: k }), KEY);
      const d = page.getByRole('dialog');
      await d.waitFor();
      assert.ok(Date.now() - t0 < 2000, 'PBKDF2 100k is quick');
      assert.equal(await d.locator('p').textContent(), 'Dawn comes up over the platform.');
      await page.keyboard.press('Escape');
      assert.deepEqual(await done(page), ['dawn']);
      assert.deepEqual(await page.evaluate(() => __story.journal()), [{ id: 'dawn', text: 'Dawn comes up over the platform.', log: 'Dawn.' }]);
      assert.deepEqual(page.errors.filter((e) => !/did not open/.test(e)), []);
      await page.ctx.close();
    });

    await check('axe: no violations with a story card open, light and dark', async () => {
      for (const scheme of ['light', 'dark']) {
        const page = await open({ scheme });
        await page.evaluate(() => __fired('start'));
        await page.getByRole('dialog').waitFor();
        await axe(page, scheme);
        assert.deepEqual(page.errors, []);
        await page.ctx.close();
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
