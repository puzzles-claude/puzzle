// Independent verification probes for research/engineering/qa-automation.md claims.
// Run from probes/qa-harness: timeout 150 node verification/verify-claims.mjs  (uses the harness's playwright + pixelmatch 7.1.0; set PM8 to compare pixelmatch 8)
import { createRequire } from 'module';
import fs from 'fs';
import http from 'http';
const H = new URL('../', import.meta.url).pathname; // probes/qa-harness/
const req = createRequire(H + 'package.json');
const { chromium } = req('playwright');
const { PNG } = req('pngjs');
const pm7m = req('pixelmatch'); const pm7 = pm7m.default || pm7m;
// pixelmatch 8 is optional: PM8=/abs/path/to/node_modules/pixelmatch/index.js node verification/verify-claims.mjs
const pm8 = process.env.PM8 ? (await import(process.env.PM8)).default : null;
const out = {};

// tiny local server so isMobile/touch tests run over http
const pages = {
  '/blank': '<!doctype html><html><head><meta name="viewport" content="width=device-width,initial-scale=1"></head><body><p>x</p></body></html>',
  '/overflow': '<!doctype html><html><head><meta name="viewport" content="width=device-width,initial-scale=1"><style>body{margin:0}</style></head><body><div style="width:900px;height:50px;background:#ccc">wide</div></body></html>',
  '/touch-manip': touchPage('manipulation'),
  '/touch-none': touchPage('none'),
  '/theme': '<!doctype html><html><head><style>html{background:#fff}html[data-theme=dark]{background:#000}</style><script>window.__seenAtBoot = document.documentElement.getAttribute("data-theme");</script></head><body>t</body></html>',
};
function touchPage(ta) {
  return `<!doctype html><html><head><meta name="viewport" content="width=device-width,initial-scale=1"><style>body{margin:0}#b{width:300px;height:300px;margin:20px;background:#ddd;touch-action:${ta}}</style></head><body><div id="b"></div><div style="height:2000px"></div><script>
  window.ev={down:0,move:0,cancel:0,up:0,trusted:true};
  const b=document.getElementById('b');
  b.addEventListener('pointerdown',e=>{ev.down++;ev.trusted=ev.trusted&&e.isTrusted});
  b.addEventListener('pointermove',e=>{ev.move++});
  b.addEventListener('pointercancel',e=>{ev.cancel++});
  b.addEventListener('pointerup',e=>{ev.up++});
  </script></body></html>`;
}
const srv = http.createServer((q, r) => { const p = pages[q.url.split('?')[0]]; r.writeHead(p ? 200 : 404, { 'content-type': 'text/html' }); r.end(p || 'nf'); });
await new Promise((ok) => srv.listen(0, '127.0.0.1', ok));
const base = 'http://127.0.0.1:' + srv.address().port;

const browser = await chromium.launch();
out.version = browser.version();

// 1. addInitScript: documentElement at init time; does a MutationObserver workaround set data-theme before page scripts?
{
  const page = await browser.newPage();
  await page.addInitScript(() => {
    window.__initDocEl = String(document.documentElement);
    window.__initReady = document.readyState;
    if (!document.documentElement) {
      new MutationObserver((recs, mo) => { if (document.documentElement) { document.documentElement.setAttribute('data-theme', 'dark'); mo.disconnect(); } })
        .observe(document, { childList: true });
    } else document.documentElement.setAttribute('data-theme', 'dark');
  });
  await page.goto(base + '/theme');
  out.initScript = await page.evaluate(() => ({ initDocEl: window.__initDocEl, readyState: window.__initReady, seenAtBoot: window.__seenAtBoot, final: document.documentElement.getAttribute('data-theme'), bg: getComputedStyle(document.documentElement).backgroundColor }));
  await page.close();
}

// 2. isMobile overflow: innerWidth vs clientWidth
for (const isMobile of [true, false]) {
  const ctx = await browser.newContext({ viewport: { width: 360, height: 700 }, isMobile, hasTouch: isMobile });
  const page = await ctx.newPage();
  await page.goto(base + '/overflow');
  out['overflow_isMobile_' + isMobile] = await page.evaluate(() => ({ innerWidth, clientWidth: document.documentElement.clientWidth, scrollWidth: document.documentElement.scrollWidth, vvWidth: visualViewport.width }));
  await ctx.close();
}

// 3. CDP touch drag: manipulation vs none
for (const v of ['manip', 'none']) {
  const ctx = await browser.newContext({ viewport: { width: 360, height: 700 }, isMobile: true, hasTouch: true });
  const page = await ctx.newPage();
  await page.goto(base + '/touch-' + v);
  const cdp = await ctx.newCDPSession(page);
  const bb = await page.locator('#b').boundingBox();
  const pt = (fx, fy) => ({ x: bb.x + bb.width * fx, y: bb.y + bb.height * fy });
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [pt(0.1, 0.5)] });
  for (let i = 1; i <= 8; i++) await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [pt(0.1 + 0.1 * i, 0.5)] });
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  await page.waitForTimeout(100);
  out['touch_' + v] = await page.evaluate(() => window.ev);
  // vertical drag too (pan-y direction)
  await ctx.close();
}

// 4. page.clock vs rAF timestamps
const rafSample = () => new Promise((done) => { const t = []; let f0; const f = (ts) => { if (f0 === undefined) f0 = ts; t.push(ts); if (ts - f0 < 1000) requestAnimationFrame(f); else done(t); }; requestAnimationFrame(f); setTimeout(() => done(t), 3000); });
const st = (t) => { const d = t.slice(1).map((x, i) => +(x - t[i]).toFixed(2)); return { n: t.length, distinct: [...new Set(d)].slice(0, 6), fps: +(d.length / ((t[t.length - 1] - t[0]) / 1000)).toFixed(1), allInt: t.every(Number.isInteger) }; };
for (const mode of ['none', 'setFixedTime', 'install']) {
  const page = await browser.newPage();
  if (mode === 'setFixedTime') await page.clock.setFixedTime(new Date('2026-12-10T12:00:00Z'));
  if (mode === 'install') await page.clock.install({ time: new Date('2026-12-10T12:00:00Z') });
  await page.goto(base + '/blank');
  const r = await Promise.race([page.evaluate(rafSample), new Promise((ok) => setTimeout(() => ok('wall-timeout'), 5000))]);
  out['clock_' + mode] = Array.isArray(r) ? st(r) : r;
  out['clock_' + mode + '_rafNative'] = await page.evaluate(() => /native code/.test(Function.prototype.toString.call(requestAnimationFrame)));
  await page.close();
}

// 5. pixelmatch 7.1.0 vs 8.0.0 on the colour-drift cases from the report, using the harness page
{
  const URL_ = 'file://' + H + 'puzzle.html#seed=qa-fixed&n=5';
  const shot = async (css) => {
    const ctx = await browser.newContext({ viewport: { width: 720, height: 800 }, deviceScaleFactor: 1, reducedMotion: 'reduce', colorScheme: 'light' });
    const page = await ctx.newPage();
    await page.goto(URL_);
    await page.waitForSelector('html[data-ready="1"]');
    if (css) await page.addStyleTag({ content: css });
    const b = await page.screenshot({ animations: 'disabled', caret: 'hide' });
    await ctx.close();
    return PNG.sync.read(b);
  };
  const clean = await shot('');
  const muts = {
    ink: ':root{--ink:light-dark(#2a2d33,#e8e9ec)}',
    cellbg: ':root{--cell:light-dark(#f7f7f7,#1f2227)}',
    shift1px: '.board{transform:translateX(1px)}',
    padgap: '.pad{gap:6px}',
    muted: ':root{--muted:light-dark(#5f6470,#a6abb5)}',
  };
  out.pixel = {};
  for (const [k, css] of Object.entries(muts)) {
    const m = await shot(css);
    const c = (fn, t) => fn(clean.data, m.data, null, 720, 800, { threshold: t });
    out.pixel[k] = { v7_t02: c(pm7, 0.2), v7_t01: c(pm7, 0.1), v7_t0: c(pm7, 0), ...(pm8 ? { v8_t01: c(pm8, 0.1), v8_t005: c(pm8, 0.05), v8_t0: c(pm8, 0) } : {}) };
  }
}

// 6. page.screenshot default animations: does a running CSS animation get captured mid-state? (just record API defaults from types)
await browser.close();
srv.close();
console.log(JSON.stringify(out, null, 1));
