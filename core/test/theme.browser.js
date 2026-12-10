'use strict';
// Browser tests for core/src/theme.js in Playwright Chromium. Run: node core/test/theme.browser.js  (exit code 0 = pass)
// Serves core/ from 127.0.0.1 (port 5841, theme's own port, or any free port) with the artifact frame's CSP, loads
// core/test/fixtures/theme.html and checks: light/dark from emulateMedia, a late data-theme flipping the mode once,
// color() against the computed --pz-* values, reduced motion from prefs and the OS, Chromium vs node golden hex,
// mouse / keyboard / touch on the fixture's settings buttons, focus ring, 360 px layout, axe in every mode, game CSS
// winning over @layer pz, and sandbox failures (storage throwing SecurityError, no MutationObserver, matchMedia throwing).
// theme has no audio, so there is no audio-unlock check here (feel.browser.js owns that).
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const { chromium } = require('playwright');

const CORE = path.join(__dirname, '..');
require(path.join(CORE, 'src', 'theme.js'));
const T = globalThis.PZ.theme;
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
  return listen(5841).catch(() => listen(0));
}

const results = [];
let failed = 0;
async function check(name, fn) {
  const t0 = Date.now();
  try { await fn(); results.push('ok - ' + name + ' (' + (Date.now() - t0) + ' ms)'); }
  catch (e) { failed++; results.push('not ok - ' + name + '\n    ' + String(e && e.stack || e).split('\n').slice(0, 6).join('\n    ')); }
}
const sleep = (ms) => new Promise((ok) => setTimeout(ok, ms));
const rgbHex = (s) => { const m = /rgba?\((\d+), (\d+), (\d+)/.exec(s); return m ? '#' + m.slice(1, 4).map((v) => (+v).toString(16).padStart(2, '0')).join('') : s; };

(async () => {
  const server = await serve();
  const BASE = 'http://127.0.0.1:' + server.address().port;
  const FIXTURE = BASE + '/test/fixtures/theme.html';
  const browser = await chromium.launch();
  const contexts = [];
  // A page that fails the check on any console error or page error.
  async function open({ url = FIXTURE, init, ctx = {}, scheme = 'light' } = {}) {
    const context = await browser.newContext({ viewport: { width: 800, height: 900 }, colorScheme: scheme, ...ctx });
    contexts.push(context);
    const page = await context.newPage();
    const errors = [];
    page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
    page.on('pageerror', (e) => errors.push(String(e.message)));
    if (init) await page.addInitScript(init);
    await page.goto(url);
    // poll with evaluate, not waitForFunction: one check deletes MutationObserver, which waitForFunction needs
    for (let t0 = Date.now(); !(await page.evaluate(() => !!(window.__fx && document.documentElement.hasAttribute('data-pz-mode')))); await sleep(20)) {
      if (Date.now() - t0 > 10000) throw new Error('fixture did not start: ' + errors.join('; '));
    }
    page.errors = errors;
    return page;
  }
  const noErrors = (page) => assert.deepEqual(page.errors, []);
  const state = (page) => page.evaluate(() => {
    const h = document.documentElement, cs = getComputedStyle(h);
    return { mode: h.getAttribute('data-pz-mode'), motion: h.getAttribute('data-pz-motion'), colors: h.getAttribute('data-pz-colors'),
      api: PZ.theme.mode(), events: window.__fx.events.length, draws: window.__fx.draws, bg: cs.getPropertyValue('--pz-bg').trim(),
      body: getComputedStyle(document.body).backgroundColor, scheme: cs.colorScheme };
  });
  const pixel = (page, x, y) => page.evaluate(([x, y]) => { const d = document.getElementById('cv').getContext('2d').getImageData(x, y, 1, 1).data;
    return '#' + [d[0], d[1], d[2]].map((v) => v.toString(16).padStart(2, '0')).join(''); }, [x, y]);
  const fixturePalette = T.palette({ seed: 'fixture' });

  try {
    await check('init sets data-pz-mode from emulateMedia colorScheme; computed --pz-bg and body colour match the palette', async () => {
      for (const scheme of ['light', 'dark']) {
        const page = await open({ scheme });
        const s = await state(page);
        assert.equal(s.mode, scheme);
        assert.equal(s.api, scheme);
        assert.equal(s.motion, 'full');
        assert.equal(s.colors, 'standard');
        assert.equal(s.bg, fixturePalette[scheme].bg);
        assert.equal(rgbHex(s.body), fixturePalette[scheme].bg);
        assert.equal(s.scheme, scheme);
        assert.deepEqual(await page.evaluate(() => window.__fx.init.mode), scheme);
        noErrors(page);
      }
    });

    await check('a live system switch (no data-theme) flips the mode once and the canvas redraws', async () => {
      const page = await open({ scheme: 'light' });
      const before = await state(page);
      assert.equal(await pixel(page, 5, 5), fixturePalette.light.board);
      await page.emulateMedia({ colorScheme: 'dark' });
      await sleep(100);
      const after = await state(page);
      assert.equal(after.mode, 'dark');
      assert.equal(after.events - before.events, 1);
      assert.equal(after.draws - before.draws, 1);
      assert.equal(await pixel(page, 5, 5), fixturePalette.dark.board);
      assert.equal(rgbHex(after.body), fixturePalette.dark.bg);
      noErrors(page);
    });

    await check('late data-theme: set 150 ms after start (as the platform does) flips the mode once', async () => {
      const page = await open({ scheme: 'light' });
      await sleep(150);
      const before = await state(page);
      assert.equal(before.mode, 'light');
      await page.evaluate(() => { const h = document.documentElement; h.setAttribute('data-theme', 'dark'); h.style.colorScheme = 'dark'; });
      await sleep(100);
      const s = await state(page);
      assert.equal(s.mode, 'dark');
      assert.equal(s.events - before.events, 1, 'subscribe fired exactly once');
      assert.deepEqual(await page.evaluate(() => window.__fx.events[window.__fx.events.length - 1]), { mode: 'dark', colors: 'standard', motion: 'full' });
      assert.equal(s.bg, fixturePalette.dark.bg);
      assert.equal(await pixel(page, 5, 5), fixturePalette.dark.board);
      // the same value again, and an unrelated attribute, change nothing
      await page.evaluate(() => { document.documentElement.setAttribute('data-theme', 'dark'); document.documentElement.setAttribute('data-x', '1'); });
      await sleep(80);
      assert.equal((await state(page)).events, s.events);
      // data-theme wins over the OS: OS dark + data-theme light gives light
      await page.emulateMedia({ colorScheme: 'dark' });
      await page.evaluate(() => document.documentElement.setAttribute('data-theme', 'light'));
      await sleep(80);
      assert.equal((await state(page)).mode, 'light');
      await page.emulateMedia({ colorScheme: 'light' });
      await sleep(80);
      assert.equal((await state(page)).events, s.events + 1, 'OS switches are ignored while data-theme is set');
      noErrors(page);
    });

    await check('data-theme present before the script runs is used at init; theme never writes data-theme', async () => {
      const page = await open({ scheme: 'light', url: FIXTURE + '?dataTheme=dark' }); // the fixture sets it before theme.js loads
      const s = await state(page);
      assert.equal(s.mode, 'dark');
      assert.equal(await page.evaluate(() => document.documentElement.getAttribute('data-theme')), 'dark');
      const page2 = await open({ scheme: 'dark' });
      assert.equal(await page2.evaluate(() => document.documentElement.hasAttribute('data-theme')), false);
      noErrors(page); noErrors(page2);
    });

    await check('color(name) equals the computed --pz-<name> for every token, both modes, standard and contrast', async () => {
      const page = await open({ scheme: 'light' });
      for (const theme of ['light', 'dark']) for (const colors of ['standard', 'contrast']) {
        const r = await page.evaluate(([theme, colors]) => {
          document.documentElement.setAttribute('data-theme', theme);
          window.__fx.prefs.set('colors', colors);
          return new Promise((ok) => setTimeout(() => {
            const cs = getComputedStyle(document.documentElement), out = {};
            for (const k of PZ.theme.TOKENS) out[k] = [PZ.theme.color(k), cs.getPropertyValue('--pz-' + k).trim()];
            ok({ out, mode: PZ.theme.mode(), attr: document.documentElement.getAttribute('data-pz-colors') });
          }, 50));
        }, [theme, colors]);
        assert.equal(r.mode, theme);
        assert.equal(r.attr, colors);
        for (const [k, [js, css]] of Object.entries(r.out)) assert.equal(js, css, theme + '/' + colors + ' ' + k);
        const want = colors === 'contrast' ? { ...fixturePalette[theme], ...fixturePalette.contrast[theme] } : fixturePalette[theme];
        for (const k of T.TOKENS) assert.equal(r.out[k][0], want[k], theme + '/' + colors + ' ' + k);
      }
      noErrors(page);
    });

    await check('reducedMotion() follows prefs and emulateMedia; reduce zeroes --pz-dur and transitions', async () => {
      const page = await open({ ctx: { reducedMotion: 'reduce' } });
      const read = () => page.evaluate(() => ({ rm: PZ.theme.reducedMotion(), attr: document.documentElement.getAttribute('data-pz-motion'),
        dur: getComputedStyle(document.documentElement).getPropertyValue('--pz-dur').trim(), fast: getComputedStyle(document.documentElement).getPropertyValue('--pz-dur-fast').trim(),
        tr: getComputedStyle(document.getElementById('contrast')).transitionDuration }));
      assert.deepEqual(await read(), { rm: true, attr: 'reduce', dur: '0ms', fast: '0ms', tr: '0s' });
      await page.evaluate(() => window.__fx.prefs.set('motion', 'full'));
      assert.deepEqual(await read(), { rm: false, attr: 'full', dur: '180ms', fast: '100ms', tr: '0.18s' });
      await page.evaluate(() => window.__fx.prefs.set('motion', 'auto'));
      assert.equal((await read()).rm, true);
      await page.emulateMedia({ reducedMotion: 'no-preference' });
      await sleep(80);
      assert.deepEqual(await read(), { rm: false, attr: 'full', dur: '180ms', fast: '100ms', tr: '0.18s' });
      await page.evaluate(() => window.__fx.prefs.set('motion', 'reduce'));
      assert.equal((await read()).rm, true);
      noErrors(page);
    });

    await check('Chromium palettes equal node palettes exactly (seeds x grounds, a hue sweep, piece sets)', async () => {
      const page = await open();
      const cases = [];
      for (const ground of ['tint', 'white', 'field']) for (let i = 0; i < 40; i++) cases.push({ seed: 'g' + i, ground });
      for (let hue = 0; hue < 360; hue += 3) cases.push({ seed: 'sweep', hue: hue + 0.25, ground: ['tint', 'white', 'field'][hue % 3], pieces: hue % 2 ? 'okabe' : 'tol' });
      for (const seed of ['pz', 'a', 'garden-path:g1', 'pz:g1:daily:2026-12-10', 'ünïcode ✓']) cases.push({ seed });
      const fromPage = await page.evaluate((cases) => cases.map((o) => JSON.stringify(PZ.theme.palette(o))), cases);
      let diffs = 0;
      cases.forEach((o, i) => { if (fromPage[i] !== JSON.stringify(T.palette(o))) diffs++; });
      assert.equal(diffs, 0, diffs + ' of ' + cases.length + ' palettes differ between Chromium and node');
      const maths = await page.evaluate(() => [PZ.theme.contrast('#777777', '#ffffff'), PZ.theme.oklch(0.62, 0.3, 30), PZ.theme.deltaE('#4477aa', '#ee6677'), PZ.theme.onColor('#ccbb44', { hue: 40 })]);
      // Raw floats may differ in the last bits between V8 versions (seen: deltaE 0.26912709142676894 in Chromium 158 vs
      // ...687 in node 22); hex outputs must not, which is what the 0.005 steps and the 0.02 margin are for.
      assert.deepEqual([maths[0], maths[1], maths[3]], [T.contrast('#777777', '#ffffff'), T.oklch(0.62, 0.3, 30), T.onColor('#ccbb44', { hue: 40 })]);
      assert.ok(Math.abs(maths[2] - T.deltaE('#4477aa', '#ee6677')) < 1e-12);
      noErrors(page);
    });

    await check('mouse: "High contrast colours" switches to Okabe–Ito pieces, updates ARIA, status and the canvas', async () => {
      const page = await open({ scheme: 'dark' });
      const before = await state(page);
      await page.click('#contrast');
      await sleep(50);
      const r = await page.evaluate(() => ({ attr: document.documentElement.getAttribute('data-pz-colors'), pressed: document.getElementById('contrast').getAttribute('aria-pressed'),
        status: document.getElementById('status').textContent, piece: getComputedStyle(document.documentElement).getPropertyValue('--pz-piece-1').trim(), events: window.__fx.events.length }));
      assert.deepEqual(r, { attr: 'contrast', pressed: 'true', status: 'High contrast colours on', piece: '#e69f00', events: before.events + 1 });
      assert.equal(await pixel(page, 90, 30), '#e69f00');
      assert.equal(await pixel(page, 5, 5), fixturePalette.contrast.dark.board || fixturePalette.dark.board, 'the canvas redraws with the contrast-mode board (a pole in C2 high contrast)');
      await page.click('#contrast');
      await sleep(50);
      assert.equal(await page.evaluate(() => document.documentElement.getAttribute('data-pz-colors')), 'standard');
      assert.equal(await pixel(page, 90, 30), fixturePalette.dark['piece-1']);
      noErrors(page);
    });

    await check('keyboard: Tab shows a 3 px focus ring in --pz-focus (3:1 on the ground); Space and Enter toggle', async () => {
      for (const scheme of ['light', 'dark']) {
        const page = await open({ scheme });
        await page.keyboard.press('Tab');
        const f = await page.evaluate(() => { const el = document.activeElement, cs = getComputedStyle(el);
          return { id: el.id, visible: el.matches(':focus-visible'), w: parseFloat(cs.outlineWidth), style: cs.outlineStyle, color: cs.outlineColor,
            focus: getComputedStyle(document.documentElement).getPropertyValue('--pz-focus').trim() }; });
        assert.deepEqual({ ...f, color: rgbHex(f.color) }, { id: 'contrast', visible: true, w: 3, style: 'solid', color: f.focus, focus: fixturePalette[scheme].focus });
        assert.ok(T.contrast(f.focus, fixturePalette[scheme].bg) >= 3);
        await page.keyboard.press('Space');
        assert.equal(await page.evaluate(() => document.documentElement.getAttribute('data-pz-colors')), 'contrast');
        await page.keyboard.press('Tab');
        await page.keyboard.press('Enter');
        assert.equal(await page.evaluate(() => document.documentElement.getAttribute('data-pz-motion')), 'reduce');
        assert.equal(await page.evaluate(() => document.activeElement.id), 'motion', 'focus stays on the control');
        noErrors(page);
      }
    });

    await check('touch at 360 px: tap toggles reduced motion; 44 px targets; no horizontal scroll', async () => {
      const page = await open({ ctx: { viewport: { width: 360, height: 740 }, hasTouch: true, isMobile: true } });
      await page.tap('#motion');
      await sleep(50);
      const m = await page.evaluate(() => {
        const b = [...document.querySelectorAll('button')].map((x) => x.getBoundingClientRect());
        return { motion: document.documentElement.getAttribute('data-pz-motion'), pressed: document.getElementById('motion').getAttribute('aria-pressed'),
          sizes: b.map((r) => [r.width, r.height]), scroll: document.documentElement.scrollWidth, client: document.documentElement.clientWidth };
      });
      assert.equal(m.motion, 'reduce');
      assert.equal(m.pressed, 'true');
      for (const [w, h] of m.sizes) assert.ok(w >= 44 && h >= 44, JSON.stringify(m.sizes));
      assert.ok(m.scroll <= m.client, 'horizontal scroll: ' + m.scroll + ' > ' + m.client);
      noErrors(page);
    });

    await check('axe: no WCAG 2.2 AA violations (incl. colour contrast of every text pair) in light, dark and both contrast modes, 3 grounds', async () => {
      if (!fs.existsSync(AXE)) throw new Error('axe-core not found at ' + AXE);
      const axeSrc = fs.readFileSync(AXE, 'utf8');
      for (const [seed, ground] of [['fixture', 'tint'], ['axe-white', 'white'], ['axe-field', 'field']]) {
        const page = await open({ url: FIXTURE + '?seed=' + seed });
        if (ground !== 'tint') await page.evaluate(([seed, ground]) => PZ.theme.init({ prefs: window.__fx.prefs, seed, ground }), [seed, ground]);
        await page.addScriptTag({ content: axeSrc });
        for (const theme of ['light', 'dark']) for (const colors of ['standard', 'contrast']) {
          await page.evaluate(([theme, colors]) => { document.documentElement.setAttribute('data-theme', theme); window.__fx.prefs.set('colors', colors); }, [theme, colors]);
          await sleep(300); // let the fixture's 180 ms colour transitions finish
          const v = await page.evaluate(async () => (await axe.run(document, { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'] } }))
            .violations.map((x) => x.id + ': ' + x.nodes.slice(0, 3).map((n) => n.target.join(' ') + ' ' + (n.any[0] && n.any[0].message)).join('; ')));
          assert.deepEqual(v, [], seed + ' ' + ground + ' ' + theme + ' ' + colors);
        }
        noErrors(page);
      }
    });

    await check('one <style data-pz-css="theme"> in @layer pz, replaced on re-init; unlayered game CSS wins without !important', async () => {
      const page = await open();
      const r = await page.evaluate(() => {
        PZ.theme.init({ prefs: window.__fx.prefs, seed: 'again', ground: 'white' });
        const styles = document.querySelectorAll('style[data-pz-css="theme"]');
        const rule = styles[0].sheet.cssRules[0];
        const g = document.createElement('style'); g.textContent = ':root{--pz-ink:#123456}'; document.head.appendChild(g);
        return { n: styles.length, layer: rule.constructor.name, name: rule.name, rules: rule.cssRules.length, bg: getComputedStyle(document.documentElement).getPropertyValue('--pz-bg').trim(),
          ink: getComputedStyle(document.documentElement).getPropertyValue('--pz-ink').trim(), events: window.__fx.events.length };
      });
      assert.deepEqual(r, { n: 1, layer: 'CSSLayerBlockRule', name: 'pz', rules: 5, bg: T.palette({ seed: 'again', ground: 'white' }).light.bg, ink: '#123456', events: 2 });
      noErrors(page);
    });

    await check('sandbox: localStorage/sessionStorage throwing SecurityError changes nothing', async () => {
      const page = await open({ scheme: 'dark', init: () => {
        const deny = () => { throw new DOMException('The operation is insecure.', 'SecurityError'); };
        Object.defineProperty(window, 'localStorage', { get: deny, configurable: true });
        Object.defineProperty(window, 'sessionStorage', { get: deny, configurable: true });
      } });
      const s = await state(page);
      assert.equal(s.mode, 'dark');
      assert.equal(s.bg, fixturePalette.dark.bg);
      noErrors(page);
    });

    await check('sandbox: no MutationObserver -> no crash, data-theme at start is used; matchMedia throwing -> light, no crash', async () => {
      const page = await open({ scheme: 'dark', url: FIXTURE + '?dataTheme=dark', init: () => { delete window.MutationObserver; } });
      assert.equal((await state(page)).mode, 'dark');
      noErrors(page);
      const page2 = await open({ scheme: 'dark', init: () => { window.matchMedia = () => { throw new Error('blocked'); }; } });
      const s2 = await state(page2);
      assert.equal(s2.mode, 'light');
      assert.equal(await page2.evaluate(() => PZ.theme.reducedMotion()), false);
      await page2.evaluate(() => document.documentElement.setAttribute('data-theme', 'dark'));
      await sleep(80);
      assert.equal((await state(page2)).mode, 'dark', 'the MutationObserver still follows data-theme');
      noErrors(page2);
    });

    await check('a canvas redraw of a 30x30 board (3 color() calls per cell) fits in one frame', async () => {
      const page = await open();
      const frame = () => page.evaluate(() => {
        const names = ['cell', 'ink', 'grid'], runs = [];
        for (let f = 0; f < 7; f++) {
          const t0 = performance.now();
          for (let i = 0; i < 900; i++) for (const n of names) PZ.theme.color(n);
          runs.push(performance.now() - t0);
        }
        return runs.sort((a, b) => a - b)[3]; // median of 7
      });
      const withPrefs = await frame();
      assert.ok(withPrefs < 8, withPrefs.toFixed(1) + ' ms for 2700 color() calls with prefs (budget: half a 60 Hz frame)');
      await page.evaluate(() => PZ.theme.init({ seed: 'fixture' })); // a canvas game that passes no prefs
      const noPrefs = await frame();
      assert.ok(noPrefs < 8, noPrefs.toFixed(1) + ' ms for 2700 color() calls without prefs');
      noErrors(page);
    });

    await check('dragging a volume slider (unrelated prefs) causes no attribute mutations on <html>', async () => {
      const page = await open();
      const n = await page.evaluate(() => new Promise((ok) => {
        let recs = 0;
        const mo = new MutationObserver((l) => { recs += l.length; });
        mo.observe(document.documentElement, { attributes: true });
        for (let i = 0; i < 100; i++) window.__fx.prefs.set('volume', i / 100);
        setTimeout(() => { mo.disconnect(); ok(recs); }, 50);
      }));
      assert.equal(n, 0);
      noErrors(page);
    });

    await check('game CSS that sets --pz-dur the documented way keeps reduced motion; a plain :root override would not', async () => {
      const page = await open({ ctx: { reducedMotion: 'reduce' } });
      const dur = (css) => page.evaluate((css) => {
        const g = document.createElement('style'); g.textContent = css; document.head.appendChild(g);
        const v = getComputedStyle(document.documentElement).getPropertyValue('--pz-dur').trim(); g.remove(); return v;
      }, css);
      assert.equal(await dur(':root:not([data-pz-motion=reduce]){--pz-dur:250ms}'), '0ms', 'the header comment pattern');
      assert.equal(await dur(':root{--pz-dur:250ms}'), '250ms', 'why the header warns: unlayered CSS beats @layer pz');
      noErrors(page);
    });

    await check('file:// with the plain <script src> works the same', async () => {
      const page = await open({ url: 'file://' + path.join(CORE, 'test', 'fixtures', 'theme.html'), scheme: 'dark' });
      const s = await state(page);
      assert.equal(s.mode, 'dark');
      assert.equal(s.bg, fixturePalette.dark.bg);
      noErrors(page);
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
