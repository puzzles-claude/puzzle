'use strict';
/* qa.js: browser QA for a single-file puzzle artifact (proof of concept for @puzzle).
 *
 *   node qa.js [page.html]            # default: puzzle.html next to this file
 *   UPDATE_BASELINE=1 node qa.js      # rewrite baseline/*.png
 *
 * Playwright comes from the environment (require('playwright')); axe-core, pixelmatch and pngjs from ./node_modules.
 * Writes out/report.json, out/*.png; exits 1 if any check fails.
 */
const http = require('http');
const fs = require('fs');
const path = require('path');
const zlib = require('zlib');
const { chromium } = require('playwright');
const { PNG } = require('pngjs');
const pmMod = require('pixelmatch');
const pixelmatch = pmMod.default || pmMod; // pixelmatch 7 is ESM; Node 22 require(esm) returns the namespace
const { loadEngine } = require('./engine-loader');

const ROOT = __dirname;
const PAGE = path.resolve(process.argv[2] || path.join(ROOT, 'puzzle.html'));
const OUT = path.join(ROOT, 'out');
const BASE = path.join(ROOT, 'baseline', path.basename(PAGE, '.html')); // one baseline set per page
const AXE = require.resolve('axe-core/axe.min.js');
const AXE_TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice'];
const WIDTHS = [360, 720, 1240];
const SEED_HASH = '#seed=qa-fixed&n=5';
const MIN_TARGET = 44;

const { CSP, ALLOWED_HOSTS } = require('./csp'); // approximation of the artifact CSP, see csp.js

// WCAG 2.x relative luminance and contrast ratio for computed 'rgb(r, g, b)' strings
const lum = (rgb) => { const [r, g, b] = rgb.match(/[\d.]+/g).slice(0, 3).map((v) => { v /= 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((m, k) => k - m); return (x + 0.05) / (y + 0.05); };
const tokenProbe = (names) => {
  const probe = document.createElement('div');
  document.body.appendChild(probe);
  const out = {};
  for (const n of names) { probe.style.color = `var(--${n})`; out[n] = getComputedStyle(probe).color; }
  probe.remove();
  return out;
};

const report = { page: path.relative(ROOT, PAGE), env: {}, timings: {}, checks: [], shots: [], axe: [], perf: {}, size: {} };
const check = (ok, name, detail) => { report.checks.push({ ok: !!ok, name, ...(detail === undefined ? {} : { detail }) }); };
const t0 = Date.now();
const lap = (k, since) => { report.timings[k] = Date.now() - since; };

// ---------- static server: serves the page with the CSP header; ?__theme=light|dark puts data-theme on <html> at parse time
function serve() {
  const srv = http.createServer((req, res) => {
    const u = new URL(req.url, 'http://x');
    if (u.pathname === '/' || u.pathname === '/index.html') {
      let html = fs.readFileSync(PAGE, 'utf8');
      const theme = u.searchParams.get('__theme');
      if (theme) html = html.replace(/<html\b/, `<html data-theme="${theme === 'dark' ? 'dark' : 'light'}"`);
      res.writeHead(200, { 'content-type': 'text/html; charset=utf-8', 'content-security-policy': CSP, 'cache-control': 'no-store' });
      return res.end(html);
    }
    res.writeHead(404); res.end();
  });
  return new Promise((ok) => srv.listen(0, '127.0.0.1', () => ok(srv)));
}

// ---------- instrumentation injected before any page script
function instrument(opts) {
  const q = (window.__qa = { csp: [], blocked: [], random: 0, longtasks: [], loafs: [], events: [], pointers: [] });
  addEventListener('securitypolicyviolation', (e) => q.csp.push({ directive: e.effectiveDirective, blocked: e.blockedURI }));
  for (const k of ['alert', 'confirm', 'prompt', 'print']) window[k] = () => { q.blocked.push(k); }; // refused on the platform
  const rnd = Math.random; Math.random = function () { q.random++; return rnd.call(Math); };
  addEventListener('pointerdown', (e) => q.pointers.push(e.pointerType + (e.isTrusted ? '' : ':untrusted')), true);
  addEventListener('pointermove', (e) => { if (e.pointerType === 'touch') q.pointers.push('move'); }, true);
  addEventListener('pointercancel', () => q.pointers.push('cancel'), true);
  const obs = (type, map, extra) => { try { new PerformanceObserver((l) => l.getEntries().forEach((e) => q[map].push({ start: Math.round(e.startTime), dur: Math.round(e.duration), block: e.blockingDuration, name: e.name }))).observe({ type, buffered: true, ...extra }); } catch (e) { q[map + 'Unsupported'] = true; } };
  obs('longtask', 'longtasks');
  obs('long-animation-frame', 'loafs');
  obs('event', 'events', { durationThreshold: 16 }); // Event Timing: input-to-next-paint per event
  if (opts && opts.noStorage) Object.defineProperty(window, 'localStorage', { get() { throw new DOMException('blocked', 'SecurityError'); } });
}

async function openPage(browser, base, { width, height = 800, theme = 'light', mobile = false, query = '', hash = SEED_HASH, noStorage = false, reducedMotion = 'reduce' } = {}) {
  // Data-theme cases run with the OPPOSITE OS preference, so a page that ignores data-theme is caught.
  const colorScheme = { light: 'dark', dark: 'light', 'unset-light': 'light', 'unset-dark': 'dark' }[theme];
  const ctx = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: 1, colorScheme, reducedMotion, isMobile: mobile, hasTouch: mobile });
  ctx.setDefaultTimeout(5000); // a hung page should fail in seconds, not after Playwright's 30 s default
  const page = await ctx.newPage();
  const log = { console: [], pageerrors: [], requestfailed: [] };
  page.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') log.console.push(m.type() + ': ' + m.text()); });
  page.on('pageerror', (e) => log.pageerrors.push(String(e)));
  page.on('requestfailed', (r) => log.requestfailed.push(r.url()));
  await page.addInitScript(instrument, { noStorage });
  const params = new URLSearchParams(query);
  if (theme === 'light' || theme === 'dark') params.set('__theme', theme);
  const qs = params.toString();
  await page.goto(base + '/' + (qs ? '?' + qs : '') + hash);
  log.ready = await page.waitForSelector('html[data-ready="1"]', { timeout: 5000 }).then(() => true, () => false);
  await page.evaluate(() => document.fonts.ready);
  return { ctx, page, log };
}

const layoutProbe = (min) => {
  // With isMobile, innerWidth grows to the content width when the page overflows; the ICB width does not.
  const vw = document.documentElement.clientWidth;
  const small = [];
  for (const el of document.querySelectorAll('button, a[href], input, select, textarea, [role="gridcell"], [tabindex]')) {
    const r = el.getBoundingClientRect();
    if (r.width === 0 && r.height === 0) continue;
    if (r.width < min - 0.5 || r.height < min - 0.5) small.push({ el: el.getAttribute('aria-label') || el.textContent.trim().slice(0, 20), w: Math.round(r.width), h: Math.round(r.height) });
  }
  const b = document.getElementById('board').getBoundingClientRect();
  return { overflowX: document.documentElement.scrollWidth > vw, scrollWidth: document.documentElement.scrollWidth, vw, small, boardInView: b.left >= 0 && b.right <= vw, boardPx: Math.round(b.width) };
};

async function runAxe(page) {
  await page.addScriptTag({ path: AXE });
  return page.evaluate(async (tags) => {
    const r = await window.axe.run(document, { runOnly: { type: 'tag', values: tags }, resultTypes: ['violations', 'incomplete'] });
    const pick = (a) => a.map((v) => ({ id: v.id, impact: v.impact, nodes: v.nodes.length, target: v.nodes[0] && v.nodes[0].target.join(' ') }));
    return { version: window.axe.version, violations: pick(r.violations), incomplete: pick(r.incomplete) };
  }, AXE_TAGS);
}

function diffPng(aPath, bPath, diffPath) {
  const a = PNG.sync.read(fs.readFileSync(aPath)), b = PNG.sync.read(fs.readFileSync(bPath));
  if (a.width !== b.width || a.height !== b.height) return { sizeMismatch: true, a: [a.width, a.height], b: [b.width, b.height], ratio: 1 };
  const diff = new PNG({ width: a.width, height: a.height });
  const px = pixelmatch(a.data, b.data, diff.data, a.width, a.height, { threshold: 0.1 });
  if (px && diffPath) fs.writeFileSync(diffPath, PNG.sync.write(diff));
  return { pixels: px, ratio: px / (a.width * a.height) };
}

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  fs.mkdirSync(BASE, { recursive: true });
  const srv = await serve();
  const base = 'http://127.0.0.1:' + srv.address().port;
  let ts = Date.now();
  const browser = await chromium.launch();
  report.env = { chromium: browser.version(), playwright: require('playwright/package.json').version, axe: require('axe-core/package.json').version, node: process.version };
  lap('launch', ts);

  // ---------- 1. static: size budget + forbidden APIs + external hosts
  ts = Date.now();
  const html = fs.readFileSync(PAGE);
  const text = html.toString('utf8');
  report.size = { raw: html.length, gzip: zlib.gzipSync(html, { level: 9 }).length, brotli: zlib.brotliCompressSync(html).length };
  check(report.size.raw <= 16 * 1024 * 1024, 'size: under the 16 MiB artifact cap', report.size.raw);
  check(report.size.gzip <= 150 * 1024, 'size: gzip within template budget (150 KB)', report.size.gzip);
  const forbidden = [/\balert\s*\(/, /\bconfirm\s*\(/, /\bprompt\s*\(/, /window\.open\s*\(/, /navigator\.(geolocation|mediaDevices)/, /serviceWorker\.register/, /sort\(\s*\(\)\s*=>\s*Math\.random\(\)\s*-\s*0?\.5\s*\)/];
  check(forbidden.every((re) => !re.test(text)), 'static: no refused/unsafe APIs in source', forbidden.filter((re) => re.test(text)).map(String));
  const hosts = [...text.matchAll(/<(?:script|link)[^>]+(?:src|href)="https?:\/\/([^/"]+)/g)].map((m) => m[1]);
  check(hosts.every((h) => ALLOWED_HOSTS.includes(h)), 'static: external hosts on the CSP allowlist', hosts);
  lap('static', ts);

  // ---------- 1b. boot smoke: one page must reach data-ready, else stop here with its errors (fail fast)
  ts = Date.now();
  {
    const { ctx, log } = await openPage(browser, base, { width: 360, theme: 'light', mobile: true });
    await ctx.close();
    check(log.ready, 'boot: page reaches data-ready within 5 s', log.ready ? undefined : [...log.pageerrors, ...log.console]);
    if (!log.ready) {
      await browser.close(); srv.close();
      fs.writeFileSync(path.join(OUT, 'report.json'), JSON.stringify(report, null, 2));
      console.log('FAIL boot: ' + JSON.stringify([...log.pageerrors, ...log.console]));
      process.exit(1);
    }
  }
  lap('boot_smoke', ts);

  // ---------- 2. screenshot matrix + console/CSP + layout + axe
  ts = Date.now();
  const themes = ['light', 'dark', 'unset-light', 'unset-dark'];
  const jobs = [];
  for (const width of WIDTHS) for (const theme of themes) jobs.push({ width, theme });
  const results = await Promise.all(jobs.map(async ({ width, theme }) => {
    const { ctx, page, log } = await openPage(browser, base, { width, theme, mobile: width === 360 });
    const name = `${width}-${theme}`;
    const file = path.join(OUT, name + '.png');
    await page.mouse.move(-1, -1).catch(() => {});
    await page.screenshot({ path: file, fullPage: true, animations: 'disabled', caret: 'hide', scale: 'css' });
    const layout = await page.evaluate(layoutProbe, MIN_TARGET);
    const qa = await page.evaluate(() => window.__qa);
    const axe = theme.startsWith('unset') ? null : await runAxe(page); // unset-* must equal light/dark pixel-for-pixel; checked below
    await ctx.close();
    return { name, width, theme, file, log, layout, qa, axe };
  }));
  for (const r of results) {
    const errs = [...r.log.console, ...r.log.pageerrors, ...r.qa.csp.map((c) => 'CSP ' + c.directive + ' ' + c.blocked), ...r.qa.blocked.map((b) => 'blocked API ' + b)];
    check(errs.length === 0, `${r.name}: no console errors, page errors, CSP violations or refused APIs`, errs.length ? errs : undefined);
    check(!r.layout.overflowX, `${r.name}: no horizontal overflow`, r.layout.overflowX ? r.layout : undefined);
    check(r.layout.small.length === 0, `${r.name}: all targets >= ${MIN_TARGET}px`, r.layout.small.length ? r.layout.small : undefined);
    check(r.qa.random === 0, `${r.name}: page never called Math.random`, r.qa.random || undefined);
    if (r.axe) {
      report.axe.push({ name: r.name, violations: r.axe.violations, incomplete: r.axe.incomplete.map((i) => i.id) });
      report.env.axeRuntime = r.axe.version;
      check(r.axe.violations.length === 0, `${r.name}: axe ${AXE_TAGS.join('+')} clean`, r.axe.violations.length ? r.axe.violations : undefined);
    }
    report.shots.push({ name: r.name, file: path.relative(ROOT, r.file), boardPx: r.layout.boardPx });
  }
  lap('matrix_12_pages', ts);

  // ---------- 3. visual comparisons
  ts = Date.now();
  const shot = (n) => path.join(OUT, n + '.png');
  for (const w of WIDTHS) {
    for (const t of ['light', 'dark']) {
      const d = diffPng(shot(`${w}-${t}`), shot(`${w}-unset-${t}`), path.join(OUT, `diff-${w}-${t}-vs-unset.png`));
      check(d.pixels === 0, `${w}: data-theme=${t} renders identically to unset + OS ${t}`, d);
      const b = path.join(BASE, `${w}-${t}.png`);
      if (!fs.existsSync(b) || process.env.UPDATE_BASELINE) { fs.copyFileSync(shot(`${w}-${t}`), b); check(true, `${w}-${t}: baseline written`); }
      else {
        const v = diffPng(b, shot(`${w}-${t}`), path.join(OUT, `diff-${w}-${t}-vs-baseline.png`));
        check(!v.sizeMismatch && v.ratio <= 0.001, `${w}-${t}: matches baseline (<=0.1% pixels, pixelmatch threshold 0.1)`, v);
      }
    }
    const ld = diffPng(shot(`${w}-light`), shot(`${w}-dark`), null);
    check(ld.ratio > 0.2, `${w}: dark differs from light on >20% of pixels (theme really applied)`, +ld.ratio.toFixed(3));
  }
  // determinism: a fresh context, same seed, same pixels
  {
    const { ctx, page } = await openPage(browser, base, { width: 360, theme: 'light', mobile: true });
    const again = path.join(OUT, 'repeat-360-light.png');
    await page.screenshot({ path: again, fullPage: true, animations: 'disabled', caret: 'hide', scale: 'css' });
    await ctx.close();
    const d = diffPng(shot('360-light'), again, null);
    check(d.pixels === 0, 'determinism: same seed in a fresh context gives identical pixels', d);
  }
  lap('visual_diffs', ts);

  // ---------- 3b. design tokens: exact snapshot + contrast for every state colour, including states not on screen.
  // Pixel diffs at threshold 0.1 miss small colour drift (see experiments.js); axe only sees text that is rendered now.
  ts = Date.now();
  {
    const FG = ['ink', 'muted', 'accent', 'bad', 'ok'], BG = ['bg', 'cell', 'sel', 'peer'];
    const PAIRS = [['ink', 'bg'], ['ink', 'cell'], ['ink', 'sel'], ['ink', 'peer'], ['muted', 'bg'], ['accent', 'cell'], ['accent', 'sel'], ['accent', 'peer'], ['bad', 'cell'], ['bad', 'sel'], ['bad', 'peer'], ['ok', 'bg']];
    const tokens = {};
    for (const theme of ['light', 'dark']) {
      const { ctx, page } = await openPage(browser, base, { width: 720, theme });
      tokens[theme] = await page.evaluate(tokenProbe, [...FG, ...BG]);
      await ctx.close();
    }
    report.tokens = tokens;
    for (const theme of ['light', 'dark']) {
      const low = PAIRS.map(([f, b]) => [f + '/' + b, +ratio(tokens[theme][f], tokens[theme][b]).toFixed(2)]).filter(([, r]) => r < 4.5);
      check(low.length === 0, `tokens ${theme}: every text/state pair >= 4.5:1 (WCAG 1.4.3 formula)`, low.length ? low : undefined);
    }
    const tb = path.join(BASE, 'tokens.json');
    if (!fs.existsSync(tb) || process.env.UPDATE_BASELINE) { fs.writeFileSync(tb, JSON.stringify(tokens, null, 2)); check(true, 'tokens: baseline written'); }
    else check(JSON.stringify(JSON.parse(fs.readFileSync(tb, 'utf8'))) === JSON.stringify(tokens), 'tokens: computed colours match baseline exactly', tokens);
  }
  lap('tokens', ts);

  // ---------- 4. input: touch tap, CDP touch drag, keyboard, full solve by mouse, reload persistence
  ts = Date.now();
  const { Engine } = loadEngine(PAGE);
  {
    const { ctx, page, log } = await openPage(browser, base, { width: 360, theme: 'light', mobile: true });
    const state = await page.evaluate(() => [...document.querySelectorAll('[role=gridcell]')].map((c) => c.textContent));
    const n = Math.round(Math.sqrt(state.length));
    const givens = state.map((v) => (v ? +v : 0));
    const sol = Engine.solve(givens, n);
    const empty = givens.map((v, i) => (v ? -1 : i)).filter((i) => i >= 0);
    // (a) touch tap via Playwright's touchscreen (hasTouch context)
    const box = await page.locator(`[data-i="${empty[0]}"]`).boundingBox();
    await page.touchscreen.tap(box.x + box.width / 2, box.y + box.height / 2);
    await page.touchscreen.tap(...(await page.getByRole('button', { name: 'Enter ' + sol[empty[0]] }).boundingBox().then((b) => [b.x + b.width / 2, b.y + b.height / 2])));
    const v0 = await page.locator(`[data-i="${empty[0]}"]`).textContent();
    check(v0 === String(sol[empty[0]]), 'touch: tap cell + tap pad enters the value', v0);
    // (b) raw CDP touch drag across the board (the route for swipe/drag mechanics; trusted events)
    const drag = async (pg, c) => {
      const bb = await pg.locator('#board').boundingBox();
      const pt = (fx, fy) => ({ x: bb.x + bb.width * fx, y: bb.y + bb.height * fy });
      await c.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [pt(0.1, 0.5)] });
      for (let i = 1; i <= 8; i++) await c.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [pt(0.1 + 0.1 * i, 0.5)] });
      await c.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
      const p = await pg.evaluate(() => window.__qa.pointers.splice(0));
      return { downs: p.filter((x) => x === 'touch').length, moves: p.filter((x) => x === 'move').length, cancels: p.filter((x) => x === 'cancel').length, untrusted: p.filter((x) => x.includes('untrusted')).length };
    };
    await page.evaluate(() => window.__qa.pointers.splice(0));
    const cdp = await ctx.newCDPSession(page);
    const dragManip = await drag(page, cdp);
    {
      const o = await openPage(browser, base, { width: 360, theme: 'light', mobile: true, query: 'touch=none' });
      report.perf.touchDrag = { 'touch-action:manipulation': dragManip, 'touch-action:none': await drag(o.page, await o.ctx.newCDPSession(o.page)) };
      await o.ctx.close();
    }
    check(dragManip.downs === 1 && dragManip.untrusted === 0, 'touch: CDP touch events arrive as trusted pointerType=touch', dragManip);
    check(report.perf.touchDrag['touch-action:none'].moves >= 8 && report.perf.touchDrag['touch-action:none'].cancels === 0, 'touch: with touch-action:none a drag streams pointermove without pointercancel', report.perf.touchDrag);
    // (c) keyboard: select first empty cell via pointer, then arrows + digits
    await page.locator(`[data-i="${empty[1]}"]`).click();
    await page.keyboard.press(String(sol[empty[1]]));
    check((await page.locator(`[data-i="${empty[1]}"]`).textContent()) === String(sol[empty[1]]), 'keyboard: digit key enters a value');
    await page.keyboard.press('ArrowRight');
    const focusedAfterArrow = await page.evaluate(() => document.activeElement && document.activeElement.getAttribute('role'));
    check(focusedAfterArrow === 'gridcell', 'keyboard: focus stays on the grid after an arrow key', focusedAfterArrow);
    // (d) solve the rest with mouse clicks, then check the win state and announce text
    for (const i of empty.slice(2)) {
      await page.locator(`[data-i="${i}"]`).click();
      await page.getByRole('button', { name: 'Enter ' + sol[i] }).click();
    }
    const solved = await page.evaluate(() => ({ state: document.documentElement.dataset.state, status: document.getElementById('status').textContent }));
    check(solved.state === 'solved' && /Solved/.test(solved.status), 'solve-through: entering the solver\'s answer wins', solved);
    const q = await page.evaluate(() => window.__qa); // read before axe: axe itself creates long tasks
    const inter = q.events.filter((e) => ['pointerdown', 'pointerup', 'click', 'keydown', 'keyup'].includes(e.name));
    report.perf.solveRun = { longtasks: q.longtasks.map((t) => t.dur), loafs: q.loafs.map((l) => l.dur), interactionsOver16ms: inter.length, maxInteractionMs: Math.max(0, ...inter.map((e) => e.dur)) };
    check(q.longtasks.length === 0 && Math.max(0, ...inter.map((e) => e.dur)) <= 100, 'perf: solve-through has no long tasks and every interaction paints within 100 ms', report.perf.solveRun);
    const axeWin = await runAxe(page);
    check(axeWin.violations.length === 0, 'axe clean in the solved state', axeWin.violations.length ? axeWin.violations : undefined);
    await page.screenshot({ path: path.join(OUT, 'solved-360-light.png'), fullPage: true, animations: 'disabled', scale: 'css' });
    // (e) persistence: reload restores the solved grid from localStorage
    await page.reload();
    await page.waitForSelector('html[data-ready="1"]');
    check((await page.evaluate(() => document.documentElement.dataset.state)) === 'solved', 'persistence: reload restores progress');
    check(log.pageerrors.length === 0 && log.console.length === 0, 'input run: no errors', [...log.pageerrors, ...log.console]);
    await ctx.close();
  }
  // localStorage that throws (it may be missing or throw in the frame): page must still boot and play
  {
    const { ctx, page, log } = await openPage(browser, base, { width: 360, theme: 'dark', mobile: true, noStorage: true });
    const ok = await page.evaluate(() => document.documentElement.dataset.ready === '1' && document.querySelectorAll('[role=gridcell]').length > 0);
    check(ok && log.pageerrors.length === 0, 'storage blocked: page boots without errors', log.pageerrors);
    await ctx.close();
  }
  // daily seed under a fixed clock: no hash -> seed comes from the local date
  {
    const ctx = await browser.newContext({ viewport: { width: 720, height: 800 }, timezoneId: 'Pacific/Kiritimati' });
    const page = await ctx.newPage();
    await page.clock.setFixedTime(new Date('2026-12-10T11:30:00Z')); // 01:30 on Dec 11 in UTC+14
    await page.goto(base + '/');
    await page.waitForSelector('html[data-ready="1"]');
    const meta = await page.locator('#meta').textContent();
    check(/daily:2026-12-11/.test(meta), 'daily seed follows the player\'s local date (fixed clock + timezone)', meta);
    await ctx.close();
  }
  lap('input_tests', ts);

  // ---------- 5. negative controls: each detector must fire on a deliberately broken page
  ts = Date.now();
  const controls = {
    throw: (r) => r.log.pageerrors.length > 0,
    console: (r) => r.log.console.some((m) => m.startsWith('error')),
    csp: (r) => r.qa.csp.length >= 2,
    random: (r) => r.qa.random > 0,
    tiny: (r) => r.layout.small.length > 0,
    overflow: (r) => r.layout.overflowX,
    contrast: (r) => ratio(r.tokens.accent, r.tokens.cell) < 4.5,
  };
  await Promise.all(Object.entries(controls).map(async ([fault, detected]) => {
    const { ctx, page, log } = await openPage(browser, base, { width: 360, theme: 'light', mobile: true, query: 'fault=' + fault });
    await page.waitForTimeout(150);
    const r = { log, qa: await page.evaluate(() => window.__qa), layout: await page.evaluate(layoutProbe, MIN_TARGET), tokens: await page.evaluate(tokenProbe, ['accent', 'cell']) };
    check(detected(r), `negative control: fault=${fault} is detected`, fault === 'csp' ? r.qa.csp : undefined);
    await ctx.close();
  }));
  {
    const { ctx, page } = await openPage(browser, base, { width: 360, theme: 'light', mobile: true, query: 'fault=jank' });
    const target = await page.evaluate(() => document.querySelector('[role=gridcell]:not([aria-readonly])').dataset.i);
    await page.locator(`[data-i="${target}"]`).click();
    await page.getByRole('button', { name: 'Enter 1' }).click();
    await page.waitForTimeout(200);
    const q = await page.evaluate(() => window.__qa);
    check(q.longtasks.some((t) => t.dur >= 100) && q.events.some((e) => e.dur >= 100), 'negative control: fault=jank shows a long task and a slow interaction', { longtasks: q.longtasks, maxEvent: Math.max(0, ...q.events.map((e) => e.dur)), loafs: q.loafs.map((l) => [l.dur, l.block]) });
    await ctx.close();
  }
  lap('negative_controls', ts);

  // ---------- 6. performance: idle frame pacing, generation under 4x CPU throttle, heap growth over 100 new puzzles
  ts = Date.now();
  {
    const { ctx, page } = await openPage(browser, base, { width: 720, theme: 'light', reducedMotion: 'no-preference' });
    const frames = await page.evaluate(() => new Promise((res) => {
      const t = []; let first;
      const f = (ts) => { if (first === undefined) first = ts; t.push(ts); if (ts - first < 2000) requestAnimationFrame(f); else res(t); };
      requestAnimationFrame(f);
    }));
    const d = frames.slice(1).map((x, i) => x - frames[i]).sort((a, b) => a - b);
    const q = (p) => d[Math.min(d.length - 1, Math.floor(p * d.length))];
    report.perf.idleFrames = { fps: +((d.length) / ((frames[frames.length - 1] - frames[0]) / 1000)).toFixed(1), p50: +q(0.5).toFixed(2), p95: +q(0.95).toFixed(2), max: +d[d.length - 1].toFixed(2), over50ms: d.filter((x) => x > 50).length };
    const cdp = await ctx.newCDPSession(page);
    await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
    const gen = await page.evaluate(() => { const out = []; for (let s = 0; s < 20; s++) { const t = performance.now(); window.Engine.generate('perf' + s, 6); out.push(performance.now() - t); } return out.sort((a, b) => a - b); });
    report.perf.generate6x6_cpu4x_ms = { p50: +gen[10].toFixed(1), max: +gen[19].toFixed(1) };
    check(gen[19] < 100, 'perf: 6x6 generation < 100 ms at 4x CPU slowdown (no visible stall)', report.perf.generate6x6_cpu4x_ms);
    await cdp.send('Emulation.setCPUThrottlingRate', { rate: 1 });
    await cdp.send('Performance.enable');
    const heap = async () => { await cdp.send('HeapProfiler.collectGarbage'); const m = await cdp.send('Performance.getMetrics'); return m.metrics.find((x) => x.name === 'JSHeapUsedSize').value; };
    const h0 = await heap();
    for (let i = 0; i < 100; i++) await page.locator('#new').click();
    const h1 = await heap();
    const nodes = (await cdp.send('Performance.getMetrics')).metrics.find((x) => x.name === 'Nodes').value;
    report.perf.heap = { beforeKB: Math.round(h0 / 1024), after100NewKB: Math.round(h1 / 1024), growthKB: Math.round((h1 - h0) / 1024), domNodes: nodes };
    check(h1 - h0 < 1024 * 1024, 'perf: heap growth < 1 MB after 100 new puzzles (post-GC)', report.perf.heap);
    const qq = await page.evaluate(() => window.__qa);
    report.perf.newPuzzleClicks = { longtasks: qq.longtasks.length, maxClickMs: Math.max(0, ...qq.events.filter((e) => e.name === 'click').map((e) => e.dur)) };
    await ctx.close();
  }
  lap('perf', ts);

  // ---------- contact sheet for a human glance (rendered by the same browser)
  ts = Date.now();
  {
    const imgs = report.shots.filter((s) => !s.name.includes('unset')).map((s) => `<figure><img src="data:image/png;base64,${fs.readFileSync(path.join(ROOT, s.file)).toString('base64')}"><figcaption>${s.name}</figcaption></figure>`).join('');
    const page = await browser.newPage({ viewport: { width: 2400, height: 900 } });
    await page.setContent(`<style>body{margin:0;display:flex;gap:16px;align-items:flex-start;padding:16px;background:#888;font:14px system-ui}figure{margin:0}img{display:block;border:1px solid #000;max-height:820px}figcaption{color:#fff}</style>${imgs}`);
    await page.screenshot({ path: path.join(OUT, 'contact-sheet.png'), fullPage: true });
    await page.close();
  }
  lap('contact_sheet', ts);

  await browser.close();
  srv.close();
  report.timings.total = Date.now() - t0;
  const failed = report.checks.filter((c) => !c.ok);
  report.summary = { checks: report.checks.length, failed: failed.length };
  fs.writeFileSync(path.join(OUT, 'report.json'), JSON.stringify(report, null, 2));
  for (const c of report.checks) if (!c.ok || process.env.VERBOSE) console.log((c.ok ? 'ok   ' : 'FAIL ') + c.name + (c.ok ? '' : ' ' + JSON.stringify(c.detail)));
  console.log(JSON.stringify({ summary: report.summary, timings: report.timings, perf: report.perf, size: report.size, env: report.env }));
  process.exit(failed.length ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(2); });
