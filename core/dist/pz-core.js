/*! == CORE pz-core 0.2.1 sha256:56ddca7ba5f78c9c == Shared @puzzle code. Do not edit; to upgrade, replace this whole block.
 * @puzzle core 0.2.1, built 2026-12-11. Modules (load order): config 0.2.1, rng 0.2.1, state 0.2.1, theme 0.4.1, input 0.3.1, feel 0.4.1, shell 0.3.2.
 * Contract: core/API.md. Each module starts with a header comment that lists its API.
 * ENGINE: games call this API; change CONFIG in the game, not this code
 * MIT, @puzzle
 */
(globalThis.PZ = globalThis.PZ || {}).coreVersion = globalThis.PZ.coreVersion || '0.2.1';
/* ---- core/src/config.js ---- */
/* PZ.config: checks CONFIG with readable messages, shows an error overlay instead of a blank page, and owns the QA
 * contract (window.__qa, html[data-ready], html[data-state]). Contract: core/API.md §3.1.
 * API
 *   check(value, spec, {name='CONFIG', strict}) -> {ok, value (frozen, defaults filled), errors, warnings}
 *     spec = {field: rule} or one rule. Rule: type (string|number|int|bool|array|object|color|any), required, default, min,
 *     max, enum, pattern, hint, items, props, unique (true|'key'), label, example, check(v, root) -> 'must ...'|undefined
 *   load(value, spec, {name, strict, title, app, story}) -> frozen value; on errors fail() and throw STOP
 *     (with PZ.story and a story, story errors go to __qa.errors and play goes on); value.text is the text map
 *   fail(errors, {title, app, details}): overlay (with Copy for Claude) before ready(), banner after; guard(fn) -> fn()
 *   empty(el, {title, text, action}) -> HTMLElement; qa(patch) -> window.__qa; ready(state = 'playing')
 *   text(section, base, own) -> base, then CONFIG.text[section], then own (API.md §2.10); near(word, list); STOP, TEXT
 * ENGINE: games call this API; change CONFIG in the game, not this code
 */
/* Sources: core/API.md §3.1; research/engineering/qa-automation.md §3-4; procedural-theming.code.js validate();
 * research/platform/remix-architecture.md F3 and F5 (the shape and the messages); SYNTHESIS C1 and §10 row 11 */
(function (PZ) {
  'use strict';
  if (PZ.config) return void console.warn('PZ.config loaded twice');
  const version = '0.2.1';
  const TEXT = Object.freeze({ // CONFIG.text.config overrides these, like every module's words (text() below)
    heading: (title) => (title || 'This puzzle') + " couldn't start",
    lead: 'Something in its settings or code needs a fix. If you made this copy, the list below says what to change.',
    details: 'Technical details', retry: 'Try again', fresh: 'Start fresh',
    banner: 'Something went wrong. Reloading may fix it.', reload: 'Reload', dismiss: 'Dismiss',
    empty: 'Nothing to play yet', emptyText: 'Add puzzles to CONTENT at the top of the file.',
    syntax: 'This is usually a missing comma, quote or bracket near that line.',
    claude: 'Copy for Claude', copied: 'Copied', select: 'Select the text below and copy it',
    ask: 'Please fix these problems in my puzzle page (they are in CONFIG at the top of the file):',
  });
  const STOP = Object.freeze(Object.assign(new Error('PZ.config stopped; the overlay says why'), { code: 'pz-stop' }));
  const isObj = (v) => !!v && typeof v == 'object' && !Array.isArray(v);
  const plain = (v) => { const p = Object.getPrototypeOf(v); return !p || !Object.getPrototypeOf(p); }; // {} or Object.create(null), not Date/Map/class
  const seg = typeof Intl == 'object' && Intl.Segmenter ? new Intl.Segmenter() : null;
  const chars = (s) => (/^[ -~]*$/.test(s) ? s.length : seg ? [...seg.segment(s)].length : [...s].length); // "❤️" and "é" are 1 character
  const TYPES = { // type: [test, words used in messages]
    string: [(v) => typeof v == 'string', 'text'], number: [Number.isFinite, 'a number'],
    int: [Number.isInteger, 'a whole number'], bool: [(v) => typeof v == 'boolean', 'true or false'],
    array: [Array.isArray, 'a list'], object: [isObj, 'an object'], any: [() => true, 'any value'],
    color: [(v) => typeof v == 'string' && /^(#([\da-f]{3}){1,2}|oklch\(\s*[\d.]+%?\s+[\d.]+\s+[\d.]+(deg)?\s*\))$/i.test(v), 'a colour like "#3a7bd5"'],
  };
  const msg = (e) => { try { return e && e.message ? (e.name ? e.name + ': ' : '') + e.message : String(e); } catch { return 'Unknown error'; } };
  const many = (n, unit) => n + (unit ? ' ' + unit + (n == 1 ? '' : 's') : '');
  const show = (v) => (typeof v == 'string' ? JSON.stringify(v.length > 40 ? v.slice(0, 40) + '…' : v)
    : Array.isArray(v) ? 'a list of ' + many(v.length, 'item') : typeof v == 'object' && v ? 'an object' : typeof v == 'function' ? 'a function' : String(v));
  function words(r) { // 'a whole number from 4 to 12', 'text of at most 1 character'
    if (r.hint || r.enum) return r.hint || 'one of ' + r.enum.map((x) => JSON.stringify(x)).join(', ');
    const u = { string: 'character', array: 'item' }[r.type], lo = r.min != null, hi = r.max != null;
    return TYPES[r.type || 'any'][1] + (lo && hi ? (u ? ' of ' : ' from ') + r.min + ' to ' + many(r.max, u)
      : lo ? ' of at least ' + many(r.min, u) : hi ? ' of at most ' + many(r.max, u) : '');
  }
  function near(s, list) { // ' Did you mean "x"?' for the closest spelling within 2 edits (Levenshtein)
    let best = '', bestD = 3;
    for (const c of list) {
      const a = s.toLowerCase(), b = String(c).toLowerCase();
      if (Math.abs(a.length - b.length) > 2) continue;
      let row = [...Array(b.length + 1).keys()];
      for (let i = 1; i <= a.length; i++) {
        const next = [i];
        for (let j = 1; j <= b.length; j++) next[j] = Math.min(row[j] + 1, next[j - 1] + 1, row[j - 1] + (a[i - 1] != b[j - 1]));
        row = next;
      }
      const d = row[b.length];
      if (d < bestD && d * 2 <= Math.max(a.length, b.length)) { best = c; bestD = d; }
    }
    return best ? ` Did you mean ${JSON.stringify(best)}?` : '';
  }

  // ---- core's words (API.md §2.10): a module's TEXT, then CONFIG.text[section] (load() reads it), then the call's own
  // text. Nested objects merge; a string given where TEXT has a function becomes one ('{0}' is its first argument).
  let said = {};
  function join(a, b) {
    if (!isObj(b)) return a;
    const o = { ...a };
    for (const k in b) {
      const v = b[k], d = a[k];
      if (v !== undefined) o[k] = isObj(d) && isObj(v) ? join(d, v) : typeof d == 'function' && typeof v == 'string' ? (...x) => v.replace(/\{(\d)\}/g, (m, i) => x[i]) : v;
    }
    return o;
  }
  function text(id, base, own) { // text(map) sets the page's map, as load() does from CONFIG.text
    if (isObj(id)) return void (said = id);
    return join(join(base || {}, said[id]), own);
  }

  function check(value, spec, opts = {}) {
    const errors = [], warnings = [], later = [], seen = new Set(), name = opts.name ?? 'CONFIG';
    let n = 0, out;
    const err = (m) => ++n <= 50 && errors.push(m);
    const warn = (m) => (opts.strict ? err(m) : warnings.length < 50 && warnings.push(m));
    const get = (v, k, p) => { try { return v[k]; } catch (e) { err(`${p} could not be read (${msg(e)}).`); } };
    function walk(v, r, p) { // returns a clean frozen copy of v, or undefined
      const at = (p || 'The value') + (r.label ? ` (${r.label})` : ''), type = r.type || 'any';
      const t = Object.hasOwn(TYPES, type) && TYPES[type];
      if (!t) throw new TypeError(`unknown type for ${p} (got ${r.type})`);
      if (v === undefined) {
        if (r.default !== undefined) return r.default === null ? null : walk(r.default, r, p); // a copy, nested defaults filled
        const key = /\.([\w$]+)$/.exec(p); // 'CONFIG.title' -> 'title: '; list items and the root have no name
        if (r.required) err(`${at} is missing. ` + ('example' in r ? `Add one, for example: ${key ? key[1] + ': ' : ''}${JSON.stringify(r.example)}.` : `It must be ${words(r)}.`));
        return;
      }
      const len = typeof v == 'number' ? v : typeof v == 'string' ? chars(v) : Array.isArray(v) ? v.length : NaN;
      if (!t[0](v) || len < r.min || len > r.max || (r.enum && !r.enum.includes(v)) || (r.pattern && !new RegExp(r.pattern).test(v))) {
        return void err(`${at} must be ${words(r)}. It is ${show(v)}.` + (r.enum && typeof v == 'string' ? near(v, r.enum) : ''));
      }
      let copy = v;
      if (v && typeof v == 'object' && (Array.isArray(v) || r.props || plain(v))) {
        if (seen.has(v)) return void err(`${at} contains itself, so it can't be copied.`);
        seen.add(v);
        const P = r.props, keys = P ? Object.keys(P) : [], sub = (k) => (p ? p + '.' + k : k);
        const put = (k, rule, path) => { copy[k] = walk(get(v, k, path), rule, path); };
        if (Array.isArray(v)) {
          copy = [];
          for (let i = 0; i < v.length; i++) put(i, r.items || {}, `${p}[${i}]`);
          const u = r.unique, used = new Set();
          if (u) copy.forEach((x, i) => { // unique: true compares whole items, 'key' compares item[key]
            const k = JSON.stringify(u === true ? x : x && x[u]);
            if (k && used.has(k)) err(`${p}[${i}]${u === true ? '' : '.' + u} repeats ${show(JSON.parse(k))}. Each one must be different.`);
            used.add(k);
          });
        } else {
          copy = {};
          keys.forEach((k) => put(k, P[k], sub(k)));
          for (const k of Object.keys(v)) {
            if (!P) { if (k != '__proto__') put(k, {}, sub(k)); } else if (!keys.includes(k)) warn(`${sub(k)} is not a setting this game reads.${near(k, keys) || ' Fix: delete it, or check its spelling.'}`);
          }
          for (const k of Object.keys(copy)) if (copy[k] === undefined) delete copy[k];
        }
        seen.delete(v);
        Object.freeze(copy);
      }
      if (r.check) later.push([r.check, copy, at]);
      return copy;
    }
    try {
      out = walk(value, typeof spec.type == 'string' ? spec : { type: 'object', required: true, props: spec }, name);
      for (const [fn, v, at] of n ? [] : later) { // custom checks run only when nothing else is wrong
        let m;
        try { m = fn(v, out); } catch (e) { m = `could not be checked (${msg(e)}).`; }
        if (m != null && m !== false && typeof m != 'string') m = `could not be checked (check() must return a message or nothing (got ${show(m)})).`;
        if (m) err(at + ' ' + m);
      }
    } catch (e) { err(`${name || 'The value'} could not be checked (${msg(e)}).`); }
    if (n > 50) errors.push(`…and ${n - 50} more.`);
    const r = { ok: !n, value: n ? null : out, errors, warnings };
    if (!n && PZ.story && opts.story !== false && isObj(out) && out.story !== undefined) r.story = PZ.story.check(out, opts.story || {});
    return r;
  }

  // ---- QA page contract: window.__qa, html[data-ready], html[data-state] ----
  let memo = null, live = false, failed = false, overlay = null, last = null, hooked = false, app = null, early = [];
  const logged = new Set();
  function news(list) { // each message is recorded and shown once, 100 at most, so an error thrown
    const out = [];     // on every animation frame cannot flood memory, the overlay or a screen reader
    for (const m of list) if (!logged.has(m) && logged.size < 100 && !(/^ReferenceError/.test(m) && /SyntaxError/.test([...logged]))) { logged.add(m); out.push(m); } // after a syntax error, "X is not defined" is its echo
    return out;
  }
  const win = () => (typeof window == 'object' && typeof document == 'object' && window ? window : null);
  function qa(patch) {
    const w = win(), base = { ready: false, state: 'loading', puzzleId: null, size: null, moves: 0, caps: {}, errors: [], warnings: [],
      version: { core: PZ.coreVersion || null, game: null, gen: null }, resizes: [] };
    let q = w ? w.__qa : memo;
    if (!q || typeof q != 'object') { q = {}; if (w) w.__qa = q; else memo = q; }
    for (const k in base) if (!(k in q)) q[k] = base[k]; // a QA harness may set its own __qa first: keep it, add our fields
    for (const k in patch) q[k] = isObj(q[k]) && isObj(patch[k]) ? { ...q[k], ...patch[k] } : patch[k];
    if (w) { const d = w.document.documentElement.dataset; d.state = q.state; if (q.ready) d.ready = '1'; else delete d.ready; }
    return q;
  }
  function ready(state = 'playing') {
    if (failed && (!overlay || overlay.isConnected)) return; // while the error overlay is up, the page stays 'error'
    failed = false; live = true; qa({ ready: true, state });
  }
  function load(value, spec, opts = {}) {
    if (isObj(value) && isObj(value.text)) said = value.text; // the overlay speaks the owner's language too
    const r = check(value, spec, opts), s = r.story;
    app = opts.app || app;
    const log = (k, l) => { if (l.length) { console[k == 'errors' ? 'error' : 'warn'](l.join('\n')); qa()[k].push(...l); } };
    log('warnings', r.warnings);
    if (s) { log('errors', s.errors); log('warnings', s.warnings); } // story errors: story off, play on
    if (!r.ok) { fail(r.errors, opts); throw STOP; }
    return r.value;
  }
  function guard(fn) {
    const w = win();
    last = fn;
    if (w && !hooked) { // once: copy the early trap's errors (the overlay lists them first), then route window errors to fail()
      hooked = true;
      const hint = (m) => (/SyntaxError/.test(m) && !/comma/i.test(m) ? m + ' ' + text('config', TEXT).syntax : m); // remix-architecture F5: a typo names its likely cause
      qa().errors.push(...(early = news([].concat(w.__pzErrors || []).map(String).map(hint))));
      const route = (e, x) => { if (x === STOP) e.preventDefault(); else fail(x); }; // STOP outside guard: no "Uncaught" noise
      w.addEventListener('error', (e) => /ResizeObserver loop/.test(e.message) || route(e, e.error || e.message));
      w.addEventListener('unhandledrejection', (e) => route(e, e.reason));
      w.addEventListener('resize', () => { const r = qa().resizes; if (r.length < 20) r.push([Math.round(performance.now()), w.innerWidth, w.innerHeight]); });
    }
    try {
      const r = fn();
      return r && typeof r.then == 'function' ? Promise.resolve(r).catch(fail) : r;
    } catch (e) { fail(e); }
  }

  // ---- DOM: overlay, banner, empty state (textContent only) ----
  const CSS = '@layer pz{.pz-note{box-sizing:border-box;max-width:40rem;margin:1rem auto;padding:1rem;border:2px solid var(--pz-edge,GrayText);'
    + 'border-radius:var(--pz-radius,14px);background:var(--pz-surface,Canvas);color:var(--pz-ink,CanvasText);font:1rem/1.5 var(--pz-font,system-ui);'
    + 'overflow-wrap:anywhere;color-scheme:light dark}[data-theme=light] .pz-note{color-scheme:light}[data-theme=dark] .pz-note{color-scheme:dark}'
    + '.pz-note pre{white-space:pre-wrap;font-size:.8rem}.pz-note summary{padding:.65rem 0;cursor:pointer}'
    + '.pz-note button{min-height:44px;margin:.5rem .5rem 0 0;padding:0 1rem;font:inherit}'
    + '.pz-note :focus-visible{outline:var(--pz-focus-w,3px) solid var(--pz-focus,CanvasText);outline-offset:2px}'
    + '[data-pz-fail=banner]{position:sticky;top:0;z-index:9;max-width:none;margin:0}}';
  function el(tag, text, attrs, ...kids) {
    const e = document.createElement(tag);
    if (text != null) e.textContent = text;
    for (const k in attrs) e.setAttribute(k, attrs[k]);
    e.append(...kids);
    return e;
  }
  const btn = (text, fn) => { const b = el('button', text, { type: 'button' }); b.onclick = fn; return b; };
  const root = () => document.getElementById('pz-app') || document.body;
  function styles() {
    if (!document.querySelector('[data-pz-css=config]')) (document.head || document.body).append(el('style', CSS, { 'data-pz-css': 'config' }));
  }
  function reload() { // if the frame refuses to reload, re-run the guarded main on a cleared root
    try { location.reload(); } catch (_) {
      live = failed = false; logged.clear(); qa({ ready: false, state: 'loading' }); root().replaceChildren(); if (last) guard(last);
    }
  }
  function fresh() { // removes only this game's pz.<app>.* keys, then reloads
    const pre = 'pz.' + app + '.', S = PZ.state && PZ.state.storage;
    try { if (S) S.clear(pre); else for (const k of Object.keys(localStorage)) if (k.startsWith(pre)) localStorage.removeItem(k); } catch { /* blocked */ }
    reload();
  }

  function fail(error, opts = {}) {
    if (error === STOP) return;
    const all = [].concat(error), list = news(all.map(msg));
    app = opts.app || app;
    if (!list.length && (live || failed)) return; // a repeat: already recorded and shown
    console.error('PZ.config:', ...all);
    qa().errors.push(...list);
    if (!live) { failed = true; qa({ ready: true, state: 'error' }); } // data-ready even if drawing fails, so harnesses never hang
    if (!win()) return;
    if (!document.body) return void document.addEventListener('DOMContentLoaded', () => draw(list, all, opts), { once: true });
    draw(list, all, opts);
  }
  function draw(list, all, opts) {
    try {
      styles();
      const T = text('config', TEXT);
      const r = root(), ul = r.querySelector('[data-pz-fail=overlay] ul');
      if (live) { // after ready(): one banner, the game stays on screen, and focus stays where it is
        if (r.querySelector('[data-pz-fail=banner]')) return;
        const back = document.activeElement;
        const b = el('div', null, { role: 'alert', 'data-pz-fail': 'banner', class: 'pz-note' }, el('p', T.banner), btn(T.reload, reload));
        b.append(btn(T.dismiss, () => { // a keyboard player goes back to where they were, not to <body>
          const inside = b.contains(document.activeElement);
          b.remove();
          if (inside && back && back.isConnected && back !== document.body) back.focus();
        }));
        return void r.prepend(b);
      }
      const items = early.concat(list).map((m) => el('li', m));
      early = [];
      if (ul) return void ul.append(...items);
      const h = el('h2', T.heading(opts.title), { tabindex: '-1' });
      const tech = all.map((x) => x && x.stack).concat(opts.details, `PZ.config ${version}; ${navigator.userAgent}`).filter(Boolean).join('\n\n');
      const pre = el('pre', null, { hidden: '' }), c = btn(T.claude, () => { // Copy for Claude: the owner pastes the list into a chat; no clipboard: select the text
        const t = pre.textContent = T.ask + '\n' + [...s.querySelectorAll('li')].map((li) => '- ' + li.textContent).join('\n'), say = (k) => { c.textContent = T[k]; pre.hidden = k == 'copied'; };
        Promise.resolve().then(() => navigator.clipboard.writeText(t)).then(() => say('copied'), () => say('select'));
      });
      c.className = 'pz-copy-claude'; // a page's own copy of this button (the 0.2.0 template) sees it and stands down
      const s = el('section', null, { role: 'alert', 'data-pz-fail': 'overlay', class: 'pz-note' }, h, el('p', T.lead),
        el('ul', null, null, ...items), c, pre, el('details', null, null, el('summary', T.details), el('pre', tech)), btn(T.retry, reload));
      if (app) s.append(btn(T.fresh, fresh));
      r.replaceChildren(overlay = s);
      const policy = document.permissionsPolicy || document.featurePolicy; // the viewer frame refuses focus() before a click
      if (!policy || policy.allowsFeature('focus-without-user-activation') || navigator.userActivation?.isActive) h.focus();
    } catch (e) { console.error('PZ.config.fail could not draw', e); }
  }
  function empty(target, opts = {}) {
    styles();
    const T = text('config', TEXT), box = el('section', null, { class: 'pz-note pz-empty' }, el('h2', opts.title || T.empty), el('p', opts.text || T.emptyText));
    if (opts.action) box.append(btn(opts.action.label, opts.action.run));
    target.replaceChildren(box);
    return box;
  }

  PZ.config = Object.freeze({ version, check, load, fail, guard, empty, qa, ready, near, text, STOP, TEXT });
})(globalThis.PZ = globalThis.PZ || {});
/* ---- core/src/rng.js ---- */
/* PZ.rng: seeded randomness with the same output in every browser, node and time zone; daily seeds and off-thread
 * generation. Puzzle codes, #routes and share links: PZ.codes (the pz-codes block). Contract: core/API.md §3.2.
 * API
 *   create(seed) -> {seed, next, int, range, chance, pick, shuffle, sample, weighted, fork, save}
 *   restore(saved), hash(str) -> uint32, seed(gameId, gen, ...parts) -> 'id:g2:a:b'
 *   daily.key(d, {utc}) / number(key) / fromNumber(n) / seed(id, gen, key, extra) / msToNext(now, {utc})
 *   offThread(fn | function*, input, {scripts, worker, timeoutMs = 8000, onProgress}) -> Promise & {cancel}
 * ENGINE: games call this API; change CONFIG in the game, not this code
 */
/* Sources: research/engineering/html5-puzzle-engineering.code.js + .dom.js; research/platform/probe-runtime.md §5-6 */
(function (PZ) {
  'use strict';
  if (PZ.rng) return void console.warn('PZ.rng loaded twice');
  const err = (fn, what, got, T = RangeError) => new T('PZ.rng.' + fn + ': ' + what + ' (got ' + String(got) + ')');
  const isInt = Number.isInteger;
  const report = (x) => { console.error(x); try { PZ.config.qa().errors.push(String(x)); } catch { /* no config */ } };

  function xmur3(s) { // bryc, public domain: string -> stream of uint32 seeds
    let h = 1779033703 ^ s.length;
    for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 3432918353), h = h << 13 | h >>> 19;
    return () => (h = Math.imul(h ^ h >>> 16, 2246822507), h = Math.imul(h ^ h >>> 13, 3266489909), (h ^= h >>> 16) >>> 0);
  }
  function build(seed, a, b, c, d) { // sfc32 (bryc, public domain); integer maths only, so identical everywhere
    const next = () => {
      const t = (a + b | 0) + d | 0;
      d = d + 1 | 0; a = b ^ b >>> 9; b = c + (c << 3) | 0; c = (c << 21 | c >>> 11) + t | 0;
      return (t >>> 0) / 4294967296;
    };
    const int = (n) => {
      if (!(isInt(n) && n > 0 && n <= 2 ** 32)) throw err('int', 'n must be an integer, 1 to 2^32', n);
      return Math.floor(next() * n);
    };
    const swap = (x, i, j) => { const t = x[i]; x[i] = x[j]; x[j] = t; };
    return Object.freeze({
      seed, next, int,
      chance(p) { // true with probability p; p outside 0..1 acts as 0 or 1
        if (typeof p !== 'number' || Number.isNaN(p)) throw err('chance', 'p must be a number', p);
        return next() < p;
      },
      range(lo, hi) { // inclusive
        if (!(isInt(lo) && isInt(hi) && lo <= hi)) throw err('range', 'need integers lo <= hi', lo + ', ' + hi);
        return lo + int(hi - lo + 1);
      },
      pick: (arr) => arr[int(arr.length)], // empty array: RangeError
      shuffle(arr) { for (let i = arr.length - 1; i > 0; i--) swap(arr, i, int(i + 1)); return arr; }, // Fisher-Yates
      sample(arr, k) { // k distinct elements: Fisher-Yates on a copy, k steps
        const x = [...arr];
        if (!(isInt(k) && k >= 0 && k <= x.length)) throw err('sample', 'k must be an integer, 0 to the length', k);
        for (let i = 0; i < k; i++) swap(x, i, i + int(x.length - i));
        return x.slice(0, k);
      },
      weighted(w) { // number[] -> index; {key: weight} -> key
        const keys = Array.isArray(w) ? null : Object.keys(w), v = keys ? keys.map((k) => w[k]) : w;
        const ok = (n) => typeof n === 'number' && n >= 0 && n < Infinity; // '2' would concatenate
        if (!v.every(ok) || !v.some((n) => n > 0)) throw err('weighted', 'weights must be numbers >= 0, not all 0', v);
        let x = next() * v.reduce((s, n) => s + n, 0), pick = -1;
        for (let i = 0; i < v.length && x >= 0; i++) if (v[i] > 0) pick = i, x -= v[i];
        return keys ? keys[pick] : pick;
      },
      fork: (label) => create(seed + '/' + label), // own stream: draws on the parent don't change it
      save: () => ({ seed, state: [a, b, c, d].map((n) => n >>> 0) }),
    });
  }
  function create(seed) {
    if (typeof seed !== 'string' && !Number.isFinite(seed)) throw err('create', 'seed must be a string or number', seed, TypeError);
    const h = xmur3(seed = String(seed)), r = build(seed, h(), h(), h(), h());
    for (let i = 0; i < 15; i++) r.next(); // warm-up, as in research makeRng
    return r;
  }
  function seed(id, gen, ...parts) { // 'id:g<gen>:parts'; bump gen when the generator changes
    const ok = (v) => typeof v === 'string' ? v !== '' : Number.isFinite(v);
    if (!ok(id) || !ok(gen)) throw err('seed', 'need a game id and a generator version', id + ', ' + gen, TypeError);
    return [id, 'g' + gen, ...parts.filter((p) => p != null && p !== '')].join(':');
  }

  // Days: keys from calendar parts, numbers from Date.UTC. Local ms broke on 23 h and 25 h DST days.
  const DAY = 864e5, EPOCH = '2026-01-01', p2 = (n) => String(n).padStart(2, '0');
  const ymd = (y, m, d) => y + '-' + p2(m + 1) + '-' + p2(d), ukey = (t) => ymd(t.getUTCFullYear(), t.getUTCMonth(), t.getUTCDate());
  const isDate = (d) => Object.prototype.toString.call(d) === '[object Date]'; // any realm
  const date = (d) => { // a Date or epoch ms (never a string: parsing depends on the zone); null means now
    const t = d == null ? new Date() : new Date(typeof d === 'number' || isDate(d) ? +d : NaN);
    if (isNaN(t)) throw err('daily', 'need a valid Date or epoch ms', d);
    return t;
  };
  function ms(key) { // 'YYYY-MM-DD' -> ms at UTC midnight; RangeError unless a real date
    const [y, m, d] = String(key).split('-'), t = Date.UTC(y, m - 1, d);
    if (ukey(new Date(t)) !== key) throw err('daily', "key must be a real 'YYYY-MM-DD'", key);
    return t;
  }
  const daily = Object.freeze({
    key: (d, o) => (d = date(d), o && o.utc ? ukey(d) : ymd(d.getFullYear(), d.getMonth(), d.getDate())),
    number: (key, epoch = EPOCH) => Math.round((ms(key) - ms(epoch)) / DAY),
    fromNumber(n, epoch = EPOCH) {
      const t = new Date(ms(epoch) + n * DAY);
      if (!isInt(n) || isNaN(t)) throw err('daily.fromNumber', 'n must be a whole number of days', n);
      return ukey(t);
    },
    seed: (id, gen, key, extra) => (ms(key), seed(id, gen, 'daily', key, extra)),
    msToNext(now, o) { // to the next local (or UTC) midnight: 1 ms to 25 h
      const t = date(now), next = o && o.utc ? Date.UTC(t.getUTCFullYear(), t.getUTCMonth(), t.getUTCDate() + 1)
        : new Date(t.getFullYear(), t.getMonth(), t.getDate() + 1);
      return Math.max(1, next - t);
    },
  });

  // drive() runs fn(input), stepping a generator, and posts {p: progress} (<= 10/s), {d: result} or {e: message}.
  // later(step) slices it on the main thread. Self-contained, because offThread also sends its source to the worker.
  function drive(fn, input, post, later) {
    let last = -1e3, it;
    const fail = (x) => post({ e: String(x && x.message || x) });
    const done = (v) => Promise.resolve(v).then((d) => post({ d })).catch(fail); // catch: post may fail to copy d
    const step = () => {
      try {
        for (const t0 = performance.now(); ;) {
          const s = it.next(), t = performance.now();
          if (s.done) return done(s.value);
          if (t - last >= 100) { last = t; post({ p: s.value }); }
          if (later && t - t0 > 8) return later(step);
        }
      } catch (x) { fail(x); }
    };
    try { it = fn(input); } catch (x) { return fail(x); }
    const isGenerator = it && typeof it.next === 'function' && it[Symbol.iterator];
    if (isGenerator) step(); else done(it);
  }
  // The fallback copies input, progress and result as postMessage does, so fn never changes the caller's
  // object and a value a worker cannot send fails the same way on both paths.
  const copy = (v) => typeof structuredClone === 'function' ? structuredClone(v) : v;
  function script(s) { // a <script> id (its text, or importScripts for src=) or literal source
    if (!/^[\w-]+$/.test(s)) return String(s);
    const el = typeof document !== 'undefined' && document.getElementById(s);
    if (!el || el.tagName !== 'SCRIPT') throw err('offThread', 'no <script> with this id', s, TypeError);
    return el.src ? 'importScripts(' + JSON.stringify(el.src) + ')' : el.text;
  }
  function offThread(fn, input, o = {}) {
    if (typeof fn !== 'function') throw err('offThread', 'fn must be a function', fn, TypeError);
    const useW = o.worker !== false && typeof Worker === 'function' && typeof Blob === 'function';
    // ids are checked wherever there is a document, so a typo throws on every device
    const libs = useW || typeof document !== 'undefined' ? (o.scripts || []).map(script) : [];
    const src = useW && [...libs, 'onmessage = (e) => (' + drive + ')((' + fn + '), e.data, (m) => {' +
      ' try { postMessage(m); } catch (x) { postMessage({ e: String(x) }); } });'].join('\n;\n');
    let w = null, url = null, timer, cancel, over = false;
    const p = new Promise((resolve, reject) => {
      const stop = () => { // ends the worker; frees its blob URL, which holds every script's source
        if (w) w.terminate();
        if (url) URL.revokeObjectURL(url);
        w = url = null;
      };
      const end = (code, msg, val) => {
        if (over) return;
        over = true; clearTimeout(timer); stop();
        code ? reject(Object.assign(new Error(msg || 'PZ.rng.offThread: ' + code), { code })) : resolve(val);
      };
      const on = (m) => {
        if (over) return;
        if ('p' in m) { try { if (o.onProgress) o.onProgress(m.p); } catch (x) { report(x); } }
        else if ('e' in m) end('worker-error', m.e); else end('', '', m.d);
      };
      const fallback = () => setTimeout(() => { // the same driver on this thread, in 8 ms slices
        if (over) return;
        const t0 = performance.now();
        try { drive(fn, copy(input), (m) => on(copy(m)), (step) => setTimeout(() => over || step())); }
        catch (x) { end('worker-error', x.message); } // input could not be copied
        if (performance.now() - t0 > 50) console.warn('PZ.rng.offThread: blocked the page ' + (performance.now() - t0 | 0) + ' ms; use a function* that yields');
      });
      cancel = () => end('cancelled');
      timer = setTimeout(end, Math.min(o.timeoutMs || 8000, 2 ** 31 - 1), 'timeout');
      try { if (useW) w = new Worker(url = URL.createObjectURL(new Blob([src], { type: 'text/javascript' }))); } catch { stop(); }
      if (!w) return fallback();
      w.onmessage = (e) => on(e.data);
      w.onerror = (e) => {
        e.preventDefault();
        if (e.message) end('worker-error', e.message); // thrown inside the worker, e.g. a script's SyntaxError
        else if (!over) { stop(); fallback(); } // no message: it never started (how Chromium reports a CSP block)
      };
      try { w.postMessage(input); } catch (x) { end('worker-error', x.message); }
    });
    p.cancel = () => cancel();
    return p;
  }

  const restore = (saved) => build(saved.seed, ...saved.state), hash = (str) => xmur3(String(str))();
  PZ.rng = Object.freeze({ version: '0.2.1', create, restore, hash, seed, daily, offThread });
})(globalThis.PZ = globalThis.PZ || {});
/* ---- core/src/state.js ---- */
/* PZ.state: everything that remembers: undo/redo with strokes, saves that never throw (account, device, memory),
 * migrations, boot order and the prefs bus. Transfer codes and streaks: PZ.progress. Contract: core/API.md §3.3.
 * API
 *   history(apply, initial, {limit=1000, freeze}) -> {state, initial, canUndo, canRedo, inStroke, moves, last, dispatch,
 *     beginStroke, endStroke, cancelStroke, undo, redo, restart, reset, log, redoLog, replay(acts, redo), subscribe}
 *   store({app, slot='save', version=1, migrations, account=false, delayMs=600, text}) -> {info, text(), load(), save(data),
 *     flush(), clear(), connect({timeoutMs=15000}), subscribe(fn('status'|'remote', payload))}
 *   boot({store, start(data, source), snapshot, isPristine, connect}) -> {source, status}
 *   PREFS, ENUM, prefs(app, defaults) -> {get, set, all, reset, subscribe}; storage {ok, get, set, remove, keys, clear}
 *   migrate(env, {app, version, migrations}) -> {status, data}; freeze(obj); TEXT, version
 * ENGINE: games call this API; change CONFIG in the game, not this code
 */
/* Sources: research/engineering/html5-puzzle-engineering.code.js + .dom.js; research/platform/probe-persistence.md §4-6;
 *   research/design/game-feel-and-ux.ux.js (updateStreak)
 */
(function (PZ) {
  'use strict';
  if (PZ.state) return void console.warn('PZ.state loaded twice');
  const G = globalThis, isFn = (f) => typeof f == 'function', isObj = (v) => !!v && typeof v == 'object' && !Array.isArray(v), plain = (v) => JSON.parse(JSON.stringify(v));
  const err = (fn, what, got, T = TypeError) => new T('PZ.state.' + fn + ': ' + what + ' (got ' + String(got) + ')');
  const report = (x) => { console.error(x); try { PZ.config.qa().errors.push(String(x)); } catch { /* no config */ } };
  const on = (t, ev, fn) => { if (t && isFn(t.addEventListener)) t.addEventListener(ev, fn); };
  const checkApp = (fn, app) => { if (typeof app != 'string' || !/^[a-z0-9-]{2,32}$/.test(app)) throw err(fn, 'app must match /^[a-z0-9-]{2,32}$/', app); };
  function hub() { // a subscriber that throws is reported; the others still run
    const fns = new Set(), queue = [];
    let busy = false;
    return {
      sub(fn) { // the wrapper lets one function subscribe twice and unsubscribe each separately
        if (!isFn(fn)) throw err('subscribe', 'fn must be a function', fn);
        const f = (...a) => fn(...a); fns.add(f); return () => { fns.delete(f); };
      },
      emit(...a) { // an event raised inside a subscriber waits until this one reached everyone, so order is kept
        queue.push(a);
        if (busy) return;
        busy = true;
        try {
          for (let i = 0; queue.length; i++) {
            if (i === 1e4) { queue.length = 0; report(new Error('PZ.state: subscribers keep raising new events; stopped after 10000')); break; }
            const x = queue.shift();
            for (const f of [...fns]) if (fns.has(f)) try { f(...x); } catch (e) { report(e); } // one removed meanwhile gets nothing
          }
        } finally { busy = false; }
      },
    };
  }
  const done = new WeakSet(); // objects deep-frozen here: the shared parts of later states are not walked again
  function freeze(o) { // deep and cycle-safe; typed arrays can't be frozen
    if (!o || typeof o != 'object' || done.has(o) || ArrayBuffer.isView(o)) return o;
    done.add(o); Object.freeze(o); for (const k of Object.keys(o)) freeze(o[k]);
    return o;
  }

  // ---- history: pure apply(state, action) -> new state | same state (no-op) | null (invalid) ----
  const RESTART = Object.freeze({ type: 'restart' });
  function history(apply, initial, { limit = 1000, freeze: fz = false } = {}) {
    if (!isFn(apply)) throw err('history', 'apply must be a function', apply);
    if (!(limit >= 1)) throw err('history', 'limit must be 1 or more', limit, RangeError);
    const keep = fz ? (s) => freeze(s) : (s) => s, h = hub();
    let start = keep(initial), now = start, past = [], future = [], trimmed = [], stroke = null, last = null;
    const step = (s, a) => { // built-in 'batch' (a stroke) and 'restart'; every other action goes to the game
      if (a && a.type === 'restart') return start;
      if (a && a.type === 'batch') {
        if (!Array.isArray(a.actions)) return null;
        for (const x of a.actions) if ((s = step(s, x)) == null) return null;
        return s;
      }
      return apply(s, a);
    };
    const tryStep = (s, a) => { try { return step(s, a); } catch (e) { report(e); return null; } }; // replay: a throw is invalid
    // Snapshots past `limit` are dropped, but their actions stay in `trimmed`, so log() always replays from the start.
    const record = (before, action) => { past.push({ state: before, action }); if (past.length > limit) trimmed.push(past.shift().action); };
    const set = (s, why, action) => { now = keep(s); last = Object.freeze({ action, why }); h.emit(now, why, last); };
    const api = {
      get state() { return now; }, get initial() { return start; }, get last() { return last; },
      get canUndo() { return !stroke && past.length > 0; }, get canRedo() { return !stroke && future.length > 0; },
      get inStroke() { return !!stroke; }, get moves() { return trimmed.length + past.length; },
      dispatch(action) {
        const next = step(now, action);
        if (next == null || next === now) return false;
        if (stroke) stroke.actions.push(action); else { record(now, action); future = []; }
        set(next, stroke ? 'stroke' : 'do', action); return true;
      },
      beginStroke() { if (!stroke) stroke = { base: now, actions: [] }; },
      endStroke() { // one undo step for the whole drag
        const s = stroke; stroke = null;
        if (!s || !s.actions.length || now === s.base) return false;
        const a = s.actions.length === 1 ? s.actions[0] : { type: 'batch', actions: s.actions };
        record(s.base, a); future = []; set(now, 'commit', a); return true;
      },
      cancelStroke() { const s = stroke; stroke = null; if (!s || now === s.base) return false; set(s.base, 'cancel', null); return true; },
      undo() {
        if (stroke || !past.length) return false;
        const p = past.pop(); future.unshift({ state: now, action: p.action }); set(p.state, 'undo', p.action); return true;
      },
      redo() {
        if (stroke || !future.length) return false;
        const f = future.shift(); record(now, f.action); set(f.state, 'redo', f.action); return true;
      },
      restart() { if (stroke) api.endStroke(); if (now === start) return false; record(now, RESTART); future = []; set(start, 'restart', RESTART); return true; },
      reset(init) { start = keep(init); past = []; future = []; trimmed = []; stroke = null; set(start, 'reset', null); },
      log: () => trimmed.concat(past.map((p) => p.action)),
      redoLog: () => future.map((f) => f.action),
      replay(actions, redo = []) { // from initial; stops at the first invalid action and keeps the valid prefix
        past = []; future = []; trimmed = []; stroke = null; now = start;
        const list = Array.isArray(actions) ? actions : [];
        let applied = 0;
        for (const a of list) { const n = tryStep(now, a); if (n == null) break; if (n !== now) { record(now, a); now = keep(n); } applied++; }
        const ok = applied === list.length && list === actions;
        if (ok && Array.isArray(redo)) for (let s = now, i = 0; i < redo.length; i++) {
          const n = tryStep(s, redo[i]); if (n == null || n === s) break; future.push({ state: s = keep(n), action: redo[i] });
        }
        set(now, 'load', null); return { ok, applied };
      },
      subscribe: h.sub,
    };
    return Object.freeze(api);
  }

  // ---- storage: localStorage may be missing or throw SecurityError; values then live in memory for this page ----
  const mem = new Map();
  let real; // undefined until probed, null when unusable
  const ls = () => {
    if (real !== undefined) return real;
    real = null;
    try { const s = G.localStorage; s.setItem('__pz_probe__', '1'); s.removeItem('__pz_probe__'); real = s; } catch { /* blocked */ }
    return real;
  };
  const storage = Object.freeze({
    get ok() { return !!ls(); },
    get(k) { // a value kept in memory (storage blocked, or the write failed) is newer than the device copy
      if (mem.has(k)) return mem.get(k);
      const s = ls(); if (s) try { return s.getItem(k); } catch { /* blocked */ }
      return null;
    },
    set(k, v) { // false: kept in memory only (blocked, or QuotaExceededError)
      v = String(v); const s = ls(); if (s) try { s.setItem(k, v); mem.delete(k); return true; } catch { /* quota */ }
      mem.set(k, v); return false;
    },
    remove(k) { mem.delete(k); const s = ls(); if (s) try { s.removeItem(k); } catch { return false; } return true; },
    keys(prefix = '') {
      const out = new Set(mem.keys()), s = ls();
      if (s) try { for (let i = 0; i < s.length; i++) out.add(s.key(i)); } catch { /* blocked */ }
      return [...out].filter((k) => typeof k == 'string' && k.startsWith(prefix));
    },
    clear(prefix = '') { const ks = storage.keys(prefix); ks.forEach((k) => storage.remove(k)); return ks.length; },
  });

  // ---- envelope {app, v, gen, savedAt, data}; migrations[n](data) returns the data for version n + 1 ----
  function migrate(env, { app, version = 1, migrations = {} } = {}) {
    const no = (status, from = null) => ({ status, data: null, from });
    if (env == null) return no('empty');
    if (!isObj(env) || (env.app === app && (!Number.isInteger(env.v) || env.v < 1 || !('data' in env)))) return no('corrupt');
    if (env.app !== app) return no('foreign');
    if (env.v > version) return no('newer', env.v);
    let data = env.data, v = env.v;
    for (; v < version; v++) { // steps get a copy: db data is frozen, and the caller's envelope must not change
      if (typeof migrations[v] != 'function') return no('gap@' + v, env.v);
      try { data = migrations[v](v === env.v ? plain(data) : data); if (data === undefined) throw 0; } catch { return no('threw@' + v, env.v); }
    }
    return { status: env.v === version ? 'ok' : 'migrated', data, from: env.v };
  }

  // ---- save store: account when this viewer may write (probe-persistence.md §4.1), else device, else memory ----
  const TEXT = Object.freeze({ // the probe-tested status lines (probe-persistence.md §4.3)
    account: 'Progress is saved to your account.',
    device: 'Progress is saved on this device only.',
    memory: "Progress isn't saved in this view. It lasts until you close the page.",
    readOnly: "You can play, but this view can't save to your account. Progress is kept on this device.",
    unreachable: "Couldn't reach your account. Progress is kept on this device.",
    refused: 'Saving to your account was refused. Progress is kept on this device.',
    newer: "This save is from a newer version of the game. Progress isn't saved here.",
  });
  const RETRY = new Set(['unavailable', 'timeout']), inside = new WeakMap(), isLoaded = (s) => s === 'ok' || s === 'migrated';
  const codeOf = (e) => String((e && (e.code || e.name)) || 'error');
  const withTimeout = (p, ms) => new Promise((ok, no) => {
    const t = setTimeout(() => no(Object.assign(new Error('no answer in ' + ms + ' ms'), { code: 'timeout' })), ms);
    Promise.resolve(p).then((v) => { clearTimeout(t); ok(v); }, (e) => { clearTimeout(t); no(e); });
  });
  const rid = () => { try { return G.crypto.getRandomValues(new Uint32Array(1))[0].toString(36); } catch { return Date.now().toString(36); } };
  const bytes = (s) => (typeof TextEncoder == 'function' ? new TextEncoder().encode(s).length : s.length * 3);

  function store({ app, slot = 'save', version = 1, migrations = {}, account = false, delayMs = 600, text } = {}) {
    checkApp('store', app);
    if (!/^[a-z0-9-]{1,32}$/.test(slot)) throw err('store', 'slot must match /^[a-z0-9-]{1,32}$/', slot);
    if (!Number.isInteger(version) || version < 1) throw err('store', 'version must be a whole number, 1 or more', version, RangeError);
    const key = 'pz.' + app + '.' + slot, spec = { app, version, migrations }, T = PZ.config ? PZ.config.text('save', TEXT, text) : { ...TEXT, ...text }, h = hub(), sid = rid();
    const local = () => (storage.ok ? 'device' : 'memory');
    const info = { mode: local(), reason: storage.ok ? '' : 'storage-blocked', canSubmit: false, uid: null };
    // seen: newest savedAt from any copy; last/lastAt: this device's envelope and its savedAt; lastData: its data as JSON
    let seen = 0, lastAt = 0, lastData = null, last = null, n = 0, newer = false, dirty = false, cloud = null, unwatch = null;
    let pending = null, timer = 0, chain = Promise.resolve(), opening = null, retriedRead = false, retriedWrite = false;
    const copy = () => Object.freeze({ ...info });
    const caps = () => { try { PZ.config.qa({ caps: { save: info.mode, storage: storage.ok } }); } catch { /* no config */ } };
    function note(mode, reason, extra) {
      const before = JSON.stringify(info);
      Object.assign(info, { mode, reason, canSubmit: mode === 'account' }, extra);
      if (JSON.stringify(info) !== before) { caps(); h.emit('status', copy()); }
    }
    const drop = () => { cloud = null; try { if (unwatch) unwatch(); } catch { /* gone */ } unwatch = null; };
    function consider(env, source) { // a copy from another tab, the account or the hot hand-off: emit it when newer
      try { env = plain(env); } catch { return false; } // the game gets plain data it may change (db data is frozen)
      const t = isObj(env) ? +env.savedAt : NaN, r = t > seen && !String(env.gen).startsWith(sid + '.') && migrate(env, spec);
      if (!r || !isLoaded(r.status)) return false;
      seen = t; h.emit('remote', Object.freeze({ data: r.data, savedAt: t, source })); return true;
    }
    async function upload() { // one account write at a time, newest data only
      const json = pending; pending = null;
      if (json == null || !cloud) return;
      if (bytes(json) > 200 * 1024) return note(local(), 'too-big', { canSubmit: true }); // db documents stop at ~256 KiB
      try { await withTimeout(cloud.set(JSON.parse(json)), 15000); retriedWrite = false; note('account', ''); } // plain JSON: no Date
      catch (e) {
        const code = codeOf(e);
        if (RETRY.has(code) && !retriedWrite) { retriedWrite = true; pending = pending || json; clearTimeout(timer); timer = setTimeout(flush, 2000); }
        else { drop(); note(local(), 'account-save-refused:' + code); }
      }
    }
    const flush = () => { clearTimeout(timer); timer = 0; return (chain = chain.then(upload)); };
    function save(data) {
      let dj;
      try { dj = JSON.stringify(data); } catch (e) { return report(e); }
      if (dj === undefined) return report(err('store.save', 'data must be plain JSON', data));
      if (dj === lastData) return;
      lastData = dj; dirty = true; // a move, even when nothing can be written: boot then keeps it over remote copies
      if (newer) return; // never overwrite a save from a newer version of the game
      seen = lastAt = Math.max(Date.now(), seen + 1);
      last = '{"app":"' + app + '","v":' + version + ',"gen":"' + sid + '.' + ++n + '","savedAt":' + seen + ',"data":' + dj + '}';
      // The device copy is written at once: a republish inside the delay lost moves (probe B22). The account waits.
      const kept = storage.set(key, last);
      if (!kept && info.mode === 'device') note('memory', 'device-save-failed');
      if (kept && info.reason === 'device-save-failed') note('device', ''); // the device has room again
      if (cloud) { pending = last; clearTimeout(timer); timer = setTimeout(flush, delayMs); }
    }
    function load() { // synchronous: the first render never waits
      const raw = storage.get(key);
      let env = null;
      try { env = raw == null ? null : JSON.parse(raw); } catch { env = 'corrupt'; }
      const r = migrate(env, spec), ok = isLoaded(r.status);
      if (/^(corrupt|foreign|gap|threw)/.test(r.status)) storage.set(key + '.bad', raw); // kept for recovery
      if (r.status === 'newer') { newer = true; drop(); note('memory', 'newer-save'); }
      if (ok) { lastAt = +env.savedAt || 0; seen = Math.max(seen, lastAt); last = raw; if (r.status === 'ok') lastData = JSON.stringify(r.data); }
      return { status: r.status, data: r.data, savedAt: ok ? lastAt : 0 };
    }
    const forget = () => { lastData = last = null; lastAt = 0; };
    async function clear() { // the .bad backup stays
      const mark = n;
      clearTimeout(timer); timer = 0; pending = null; forget();
      if (!newer) storage.remove(key);
      await chain;
      if (n === mark) { clearTimeout(timer); timer = 0; pending = null; } // a failed write may have queued a retry of old data
      if (cloud) try { await withTimeout(cloud.delete(), 15000); } catch { /* stale account copy; the next save replaces it */ }
    }
    async function reach() { // capability, identity, permission, then the account copy
      const c = G.claude;
      if (!c || !isFn(c.use)) return { reason: 'no-db' };
      const [user, db] = await Promise.all([c.use('user'), c.use('db')]);
      if (!db) return { reason: 'no-db' };
      const uid = user && isFn(user.id) ? await user.id() : null;
      if (!uid) return { reason: 'no-user' };
      const can = isFn(user.can) ? await user.can('data.write') : null; // null = unknown: a refused write decides
      if (can === false) return { reason: 'read-only-viewer', uid };
      const ref = db.doc('data/users/' + uid + '/' + slot), snap = await ref.get();
      return { ref, uid, env: snap && snap.exists ? snap.data() : null };
    }
    async function open(ms) {
      let r;
      try { r = await withTimeout(reach(), ms); } catch (e) {
        const code = codeOf(e);
        if (RETRY.has(code) && !retriedRead) { retriedRead = true; setTimeout(() => connect({ timeoutMs: ms }), 30000); }
        note(local(), 'account-unreadable:' + code); return copy();
      }
      if (!r.ref) { note(local(), r.reason, { uid: r.uid || null }); return copy(); }
      const m = r.env ? migrate(r.env, spec) : null;
      if (m && m.status === 'newer') { note(local(), 'account-newer', { uid: r.uid }); return copy(); }
      if (m && !isLoaded(m.status)) storage.set(key + '.bad', JSON.stringify(r.env)); // unreadable here: keep it for recovery
      cloud = r.ref; note('account', '', { uid: r.uid });
      // Never seed the account before its read answered; upload this device's copy only when it is strictly newer.
      if (!consider(r.env, 'account') && last && !(m && isLoaded(m.status) && +r.env.savedAt >= lastAt)) { pending = last; flush(); }
      try { // another tab or device saved; our own writes carry our gen and are skipped
        unwatch = r.ref.onSnapshot((s) => { if (s && s.exists && !(s.metadata && s.metadata.hasPendingWrites)) consider(s.data(), 'account'); }, () => {});
      } catch { /* no live updates */ }
      return copy();
    }
    function connect({ timeoutMs = 15000 } = {}) {
      if (!account || newer || cloud) return Promise.resolve(copy());
      return opening || (opening = open(timeoutMs).finally(() => { opening = null; }));
    }
    on(G, 'pagehide', flush);
    on(G.document, 'visibilitychange', () => { if (G.document.visibilityState === 'hidden') flush(); });
    on(G, 'storage', (e) => { if (e.key === key && e.newValue) try { consider(JSON.parse(e.newValue), 'tab'); } catch { /* not JSON */ } });
    caps();
    const api = Object.freeze({
      get info() { return copy(); },
      text() {
        const d = info.mode === 'device', r = info.reason;
        return r === 'newer-save' ? T.newer : d && r === 'read-only-viewer' ? T.readOnly
          : d && /^account-(unreadable|save-refused):(unavailable|timeout)/.test(r) ? T.unreachable
            : d && r.startsWith('account-save-refused') ? T.refused : T[info.mode];
      },
      load, save, flush, clear, connect, subscribe: h.sub,
    });
    inside.set(api, { offer: consider, dirty: () => dirty, clean: () => { dirty = false; },
      wrap: (data) => ({ app, v: version, gen: sid + '.hot', savedAt: Date.now(), data }),
      bad: () => { const raw = storage.get(key); if (raw != null) storage.set(key + '.bad', raw); forget(); } }); // never uploaded
    return api;
  }

  // ---- boot: device save, else fresh, at once; hot hand-off and remote copies are adopted only while pristine ----
  function boot({ store, start, snapshot, isPristine = () => true, connect = false } = {}) {
    const s = inside.get(store);
    if (!s) throw err('boot', 'store must come from PZ.state.store', store);
    if (!isFn(start)) throw err('boot', 'start must be a function', start);
    const r = store.load();
    let source = isLoaded(r.status) ? 'save' : 'fresh';
    if (source === 'save') try { start(r.data, source); } catch (e) { report(e); s.bad(); source = 'fresh'; } // save breaks start: back it up
    if (source === 'fresh') start(null, source);
    s.clean();
    const pristine = () => { try { return !s.dirty() && !!isPristine(); } catch (e) { report(e); return false; } };
    if (s.unboot) s.unboot(); // booting the same store again replaces the earlier boot
    s.unboot = store.subscribe((ev, p) => { if (ev === 'remote' && pristine()) try { start(p.data, p.source); s.clean(); } catch (e) { report(e); } });
    const hot = G.claude && G.claude.hot;
    if (hot && isFn(snapshot) && isFn(hot.snapshot)) {
      try { hot.snapshot(() => { try { return s.wrap(snapshot()); } catch (e) { report(e); return {}; } }); } catch (e) { report(e); }
    }
    if (hot) try { if (isFn(hot.ready)) hot.ready((d) => s.offer(d, 'hot')); else s.offer(hot.data, 'hot'); } catch (e) { report(e); }
    if (connect) store.connect();
    return { source, status: r.status };
  }

  // ---- prefs: one settings bus for every module (API.md §2.6); unknown names throw, bad values are refused ----
  const PREFS = Object.freeze({ sound: false, haptics: false, motion: 'auto', colors: 'standard', timer: true,
    checking: 'rules', coords: 'after', edge: 'speech', story: 'full' });
  const ENUM = Object.freeze({ motion: ['auto', 'reduce', 'full'], colors: ['standard', 'contrast'], checking: ['off', 'rules', 'answer'],
    coords: ['before', 'after', 'none'], edge: ['speech', 'sound', 'none'], story: ['full', 'short', 'off'] }); // the settings radios too
  for (const k in ENUM) Object.freeze(ENUM[k]);
  function prefs(app, defaults = PREFS) {
    checkApp('prefs', app);
    if (!isObj(defaults)) throw err('prefs', 'defaults must be an object', defaults);
    const key = 'pz.' + app + '.prefs', def = { ...defaults }, h = hub();
    const valid = (k, v) => typeof v == typeof def[k] && (!ENUM[k] || ENUM[k].includes(v)) &&
      (typeof v != 'number' || Number.isFinite(v));
    const read = () => {
      const out = { ...def };
      try {
        const o = JSON.parse(storage.get(key));
        if (o && o.v === 1 && isObj(o.values)) for (const k in def) if (valid(k, o.values[k])) out[k] = o.values[k];
      } catch { /* corrupt: defaults */ }
      return out;
    };
    let vals = read();
    const known = (fn, k) => { if (!Object.hasOwn(def, k)) throw err('prefs.' + fn, 'unknown setting', k); };
    const change = (next) => { const old = vals; vals = next; for (const k in def) if (old[k] !== next[k]) h.emit(k, next[k], { ...next }); };
    on(G, 'storage', (e) => { if (e.key === key) change(read()); }); // another tab changed a setting
    return Object.freeze({
      get(k) { known('get', k); return vals[k]; },
      set(k, v) {
        known('set', k); if (!valid(k, v)) return false;
        if (vals[k] !== v) { const next = { ...vals, [k]: v }; storage.set(key, JSON.stringify({ v: 1, values: next })); change(next); }
        return true;
      },
      all: () => ({ ...vals }),
      reset() { storage.remove(key); change({ ...def }); },
      subscribe: h.sub,
    });
  }

  PZ.state = Object.freeze({ version: '0.2.1', TEXT, PREFS, ENUM, history, store, boot, prefs, storage, migrate, freeze });
})(globalThis.PZ = globalThis.PZ || {});
/* ---- core/src/theme.js ---- */
/* PZ.theme: the house colours, "Light as material". Five world inputs (band, tile, ink, fill, glow), or a hue, give
 * every --pz-* token for light, dark and high contrast in OKLCH; a token that fails its pair (API.md §2.7) moves in
 * lightness, and a moved owner colour is a note in __qa.warnings. Contract: core/API.md §3.4.
 * API
 *   init({prefs, seed, hue, ground, pieces, regions, theme}) -> {palette, mode, notes}
 *     theme = CONFIG.theme {band, tile, ink, fill, glow, hue, ground, light, dark, radius: 0-30, font}; a colour is
 *     '#rrggbb', 'oklch(L C h)' or [L, C, h]; light/dark: {input or TOKENS name: colour} for that mode (focus
 *     sets sel-ring too); hue is read only for a missing band, ink or fill
 *   palette({seed, hue, ground, pieces, regions, inputs, world}) -> {seed, hue, inputs, light, dark, contrast, weak, audit, notes}
 *   css(palette); mode(); color(name, mode?) -> hex; tokens(mode?); reducedMotion(); highContrast(); subscribe(fn) -> off
 *   pure: contrast(a, b), oklch(L, C, h), deltaE(a, b), onColor(fill, {hue, target}), audit(tokens, hc); TOKENS, INPUTS
 * ENGINE: games call this API; change CONFIG in the game, not this code
 */
/* Sources: research/design-system/direction-c2/DESIGN.md §6 (derive, the 14 pairs, pink and lemon), jury-2/VERDICT.md;
 * research/design/procedural-theming.code.js (maths, CVD); research/platform/probe-runtime.md */
(function (PZ) {
  'use strict';
  if (PZ.theme) return void console.warn('PZ.theme loaded twice');
  const err = (fn, what, got, T = TypeError) => new T('PZ.theme.' + fn + ': ' + what + ' (got ' + String(got) + ')');
  const cl = (x) => (x < 0 ? 0 : x > 1 ? 1 : x);
  const note = (list, x) => { console[list === 'errors' ? 'error' : 'warn'](x); try { PZ.config.qa()[list].push(String(x)); } catch { /* no config */ } };

  // ---- colour maths on 8-bit hex: linear sRGB, OKLab (Ottosson 2021 matrices), WCAG 2 contrast, deltaEOK
  function norm(x, fn = 'color', name) { // '#rgb' or '#rrggbb' -> '#rrggbb'; fn and name make the error say where
    const m = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(x);
    if (!m) throw err(fn, (name ? name + ' must be' : 'expected') + ' #rgb or #rrggbb', x);
    return '#' + (m[1].length < 6 ? m[1].replace(/./g, '$&$&') : m[1]).toLowerCase();
  }
  function rgb(x) { // hex -> linear sRGB
    const s = norm(x);
    return [1, 3, 5].map((i) => { const v = parseInt(s.slice(i, i + 2), 16) / 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; });
  }
  function lab([r, g, b]) {
    const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
    const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
    const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
    return [0.2104542553 * l + 0.7936177850 * m - 0.0040720468 * s, 1.9779984951 * l - 2.4285922050 * m + 0.4505937099 * s,
      0.0259040371 * l + 0.7827717662 * m - 0.8086757660 * s];
  }
  function lin(L, C, h) { // OKLCH -> linear sRGB, maybe out of gamut
    const a = C * Math.cos(h * Math.PI / 180), b = C * Math.sin(h * Math.PI / 180);
    const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3, m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3,
      s = (L - 0.0894841775 * a - 1.2914855480 * b) ** 3;
    return [4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
      -0.0041960863 * l - 0.7034186147 * m + 1.7076147010 * s];
  }
  const fits = (c) => c.every((v) => v >= -1e-6 && v <= 1 + 1e-6);
  function oklch(L, C, h) { // -> hex; an out-of-gamut colour loses chroma at constant L and h (binary search)
    if (![L, C, h].every(Number.isFinite)) throw err('oklch', 'L, C and h must be numbers', [L, C, h]);
    L = cl(L); let lo = Math.min(Math.max(0, C), 0.5), hi = lo; // sRGB chroma stays under 0.33, so 0.5 is always outside
    if (!fits(lin(L, lo, h))) { lo = 0; for (let j = 0; j < 24; j++) { const m = (lo + hi) / 2; if (fits(lin(L, m, h))) lo = m; else hi = m; } }
    const byte = (v) => Math.round(cl(v <= 0.0031308 ? 12.92 * v : 1.055 * v ** (1 / 2.4) - 0.055) * 255).toString(16).padStart(2, '0');
    return '#' + lin(L, lo, h).map((v) => byte(cl(v))).join('');
  }
  const lum = (x) => { const [r, g, b] = rgb(x); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
  function contrast(a, b) { const A = lum(a), B = lum(b); return (Math.max(A, B) + 0.05) / (Math.min(A, B) + 0.05); }
  const dist = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]);
  const deltaE = (a, b) => dist(lab(rgb(a)), lab(rgb(b))); // CSS Color 4: one just-noticeable difference is 0.02
  // Viénot 1999 protan / deutan simulation (DaltonLens sRGB-adapted LMS): red and green collapse into one value
  const CVD = { protan: [0.1123828, 0.004005768], deutan: [0.2927501, -0.02233659] };
  const sim = ([r, g, b], [k, d]) => { const y = cl(k * r + (1 - k) * g); return [y, y, cl(b + d * (r - g))]; };
  function minDE(hexes, cvd) { // smallest pairwise deltaEOK, optionally under simulation
    const p = hexes.map((x) => lab(cvd ? sim(rgb(x), cvd) : rgb(x)));
    let m = Infinity;
    p.forEach((a, j) => p.slice(j + 1).forEach((b) => { m = Math.min(m, dist(a, b)); }));
    return m;
  }
  const lch = (x) => { const [L, a, b] = lab(rgb(x)); return [L, Math.hypot(a, b), (Math.atan2(b, a) * 180 / Math.PI + 360) % 360]; };

  // ---- the audit contract (API.md §2.7) as 'token need backgrounds'. region-* means every region; on-piece-N pairs
  // with piece-N. The generator, the owner's colours and the audit all read this one table, so they can't drift apart.
  const STATES = 'cell cell-alt sel peer same'; // every tile fill a value, a pencil mark or a conflict digit can sit on
  const RULES = ['ink 7 bg surface mark ' + STATES + ' region-*', 'ink-muted 4.5 bg surface ' + STATES, 'edge 3 bg surface',
    'on-band 4.5 band', 'on-band-2 4.5 band', 'primary 3 surface', 'on-primary 4.5 primary', 'accent 3 bg surface', 'on-accent 4.5 accent', 'accent-text 4.5 bg surface',
    'focus 3 bg surface cell', 'grid 3 cell cell-alt', 'grid-strong 3 cell', 'entry 4.5 ' + STATES, 'fill-edge 3 cell', 'on-fill 4.5 fill',
    'sel-ring 3 sel cell', 'ok 4.5 bg surface cell', 'warn 4.5 bg surface cell', 'bad 4.5 bg surface ' + STATES, 'piece-edge 3 cell',
    'on-piece-* 4.5 piece-*'].map((r) => r.split(' '));
  const GROUNDS = ('bg surface mark ' + STATES).split(' '); // each must leave room for 7:1 text
  const Q = { pieces: 0.1, cvd: 0.04, regions: 0.03 }; // deltaEOK floors: pieces, pieces under CVD, adjacent regions
  const many = (t, p) => Object.keys(t).filter((k) => k.startsWith(p) && /^\d+$/.test(k.slice(p.length)));
  const bgs = (bg, t, n) => bg.flatMap((b) => (!b.endsWith('*') ? [b] : n ? [b.replace('*', n)] : many(t, b.slice(0, -1))));
  const lift = (fg, n, hc) => (hc && n == 4.5 && !fg.includes('*') ? 7 : +n); // high contrast: text at 7:1 (C2 §11)
  function audit(tokens, hc) {
    const t = flat(tokens), failures = [];
    const fail = (pair, x, need) => { if (x < need) failures.push({ pair, ratio: Math.floor(x * 1000) / 1000, need }); };
    for (const [fg, need, ...bg] of RULES) {
      const per = fg.endsWith('*');
      for (const f of per ? many(t, fg.slice(0, -1)) : [fg]) {
        for (const b of bgs(bg, t, per && f.slice(fg.length - 1))) fail(f + '/' + b, t[f] && t[b] ? contrast(t[f], t[b]) : 0, lift(fg, need, hc));
      }
    }
    if (hc) for (const b of ['band', 'cell']) fail('glow/' + b, contrast(t.glow, t[b]), 3); // a glow ring shows on both (C2 §11)
    const ps = many(t, 'piece-').map((k) => t[k]);
    fail('pieces', minDE(ps), Q.pieces); fail('pieces protan', minDE(ps, CVD.protan), Q.cvd); fail('pieces deutan', minDE(ps, CVD.deutan), Q.cvd);
    // every pair of regions, by number (SYNTHESIS C9): a graph colouring can put any two tints side by side
    const rs = many(t, 'region-').sort((a, b) => a.slice(7) - b.slice(7));
    rs.forEach((a, j) => rs.slice(j + 1).forEach((b) => fail(a + '/' + b, deltaE(t[a], t[b]), Q.regions)));
    return { ok: !failures.length, failures };
  }

  // ---- solving: a colour walks OKLCH lightness in 0.005 steps until rule + 0.02 holds on the final hex of every
  // background. Steps and margin keep a last-digit maths difference between engines from flipping a hex.
  const STEP = 0.005, MARGIN = 0.02;
  function walk(x, dir, against, need) { // dir -1 walks darker, +1 lighter
    const [L0, C, h] = lch(x);
    for (let j = 0; j <= 200; j++) {
      const L = L0 + dir * j * STEP; if (L < 0 || L > 1) break;
      const y = j ? oklch(L, C, h) : x; if (against.every((b) => contrast(y, b) >= need + MARGIN)) return y;
    }
    return dir < 0 ? '#000000' : '#ffffff';
  }
  function onColor(fill, { hue = 0, target = 4.5 } = {}) { // tinted near-white, near-black, white, black; the last two always give 4.58+
    for (const c of [oklch(0.985, 0.01, hue), oklch(0.2, 0.02, hue), '#ffffff', '#000000']) if (contrast(c, fill) >= target + MARGIN) return c;
    return contrast('#ffffff', fill) >= contrast('#000000', fill) ? '#ffffff' : '#000000';
  }
  const TOL = ['#4477aa', '#ee6677', '#228833', '#ccbb44', '#66ccee', '#aa3377']; // Paul Tol "bright" without grey
  const OKABE = ['#e69f00', '#56b4e9', '#009e73', '#f0e442', '#0072b2', '#d55e00']; // Okabe–Ito without reddish purple
  const GROUND = { tint: [0.972, 0.014], white: [0.997, 0.003], field: [0.93, 0.045] }; // the light page: L, most C
  const INPUTS = Object.freeze(['band', 'tile', 'ink', 'fill', 'glow']);
  const DEF = (h) => ({ band: [0.36, 0.11, h], tile: [0.96, 0.02, 85], ink: [0.22, 0.03, h], fill: [0.5, 0.13, h], glow: [0.88, 0.14, 85] });
  const DARK = { band: ([L, C, h]) => [Math.min(0.33, L), C * 0.85, h], tile: ([, C, h]) => [0.255, Math.min(0.02, Math.max(0.012, C * 0.4)), h],
    ink: ([, , h]) => [0.955, 0.01, h], fill: ([L, C, h]) => [Math.max(0.74, L), C, h], glow: ([L, C, h]) => [Math.max(0.8, L), C, h] };
  function parse(v) { // '#rgb', '#rrggbb', 'oklch(L C h)' with L as 0-1 or a percentage, or [L, C, h] -> hex, else null
    try {
      if (Array.isArray(v)) return v.length === 3 ? oklch(...v) : null;
      const m = /^oklch\(\s*([\d.]+)(%?)\s+([\d.]+)\s+([\d.]+)(deg)?\s*\)$/i.exec(v);
      return m ? oklch(m[1] / (m[2] ? 100 : 1), +m[3], +m[4]) : norm(v);
    } catch { return null; }
  }
  // One mode from its five inputs ([L, C, h] each). Grounds first (each leaves room for 7:1 text), then every RULES
  // foreground in table order, then the on-colours from the final fills. hc: the high-contrast set (C2 §11).
  function build(D, I, hc, ground, pieces, regions, st, own = {}) { // I: hex (used as is) or [L, C, h] per input
    const A = {}, t = {}, dir = D ? 1 : -1, X = (k, v) => { t[k] = Array.isArray(v) ? oklch(...v) : v; };
    for (const k of INPUTS) A[k] = Array.isArray(I[k]) ? I[k] : lch(I[k]);
    const [bL, bC, h] = A.band, g = A.glow, gr = GROUND[ground], pole = hc ? (D ? [0.99, 0, 0] : [0.13, 0, 0]) : null;
    const hf = D ? [0.9, Math.min(0.08, g[1]), g[2]] : [0.3, Math.min(0.08, bC), h]; // high contrast: one light, one fill
    const tile = hc ? [D ? 0.12 : 1, 0, 0] : A.tile, th = tile[2], page = hc ? tile : D ? [0.165, Math.min(0.03, bC * 0.3), h] : [gr[0], Math.min(gr[1], tile[1]), th];
    X('bg', page); X('surface', hc ? tile : D ? [0.225, 0.02, h] : [0.995, 0.004, th]); X('cell', hc ? tile : I.tile);
    X('band', hc ? [Math.min(0.3, bL), bC, h] : I.band); X('board', pole || [D ? 0.12 : 0.27, bC * (D ? 0.35 : 0.55), h]);
    const c = lch(t.cell)[0], [pL, pC] = page, sh = (d, C) => [pL + dir * d, C, th];
    X('cell-alt', [c + dir * 0.035, 0.02, th]); X('peer', [c + dir * 0.04, 0.025, th]); X('same', [c + dir * 0.09, 0.06, g[2]]); X('sel', [c + dir * 0.13, 0.09, h]);
    X('mark', D ? [0.37, Math.min(0.09, bC * 0.8), h] : [0.92, g[1] * 0.6, g[2]]); // dark: the band's hue, never a muddy olive
    for (let k = 0; k < regions; k++) { // regions 9-12 sit between the first 8 hues, in a darker band (C9: every pair differs)
      X('region-' + (k + 1), [(D ? 0.33 : 0.915) + (k < 8 ? ((k % 3) - 1) * 0.02 : -0.055), 0.055, h + k * 45 + (k < 8 ? 0 : 22.5)]);
    }
    for (const k in own) if (GROUNDS.includes(k)) t[k] = own[k];
    const room = (k) => { const p = D ? '#ffffff' : '#000000'; if (t[k] && contrast(t[k], p) < 7 + MARGIN) t[k] = walk(t[k], -dir, [p], 7); };
    GROUNDS.concat(many(t, 'region-')).forEach(room);
    const [iL, iC, ih] = pole || A.ink;
    X('ink', pole || I.ink); X('ink-muted', hc ? t.ink : [iL + (pL - iL) * 0.42, iC, ih]); X('edge', [0.55, 0.03, h]);
    X('grid', [c + dir * 0.2, tile[1], th]); X('grid-strong', [D ? 0.78 : 0.42, 0.03, h]); X('line', sh(0.15, 0.015)); X('rule', sh(0.095, 0.015));
    X('well', sh(0.068, pC + 0.01)); X('tick', sh(0.2, 0.01)); X('art', [bL + (D ? 0.1 : 0.12), bC, h]);
    for (const k of ['glow', 'accent', 'accent-text']) X(k, hc ? hf : I.glow);
    if (hc && !D) X('glow', [0.62, Math.min(0.12, g[1]), g[2]]); // light: mid-tone, 3:1 on the dark band and on the white cell
    X('focus', D ? t.glow : t.band); X('sel-ring', own.focus || t.focus); X('entry', [D ? 0.8 : 0.42, Math.min(0.12, bC), h]); X('fill', hc ? hf : I.fill);
    X('ok', [D ? 0.78 : 0.5, 0.14, st[0]]); X('warn', [D ? 0.82 : 0.55, 0.14, st[1]]); X('bad', [D ? 0.72 : 0.5, 0.19, st[2]]);
    const fL = D ? 0.36 : 0.62; X('frame', [fL, 0.06, h]); X('frame-hi', [fL + 0.08, 0.05, h]); X('frame-lo', [fL - 0.08, 0.06, h]);
    pieces.forEach((p, k) => { t['piece-' + (k + 1)] = p; }); X('piece-edge', [D ? 0.9 : 0.25, 0.02, h]);
    for (const k in own) if (!GROUNDS.includes(k)) t[k] = own[k];
    t.primary = own.primary || (hc && D ? t.glow : t.band); // dark: lifted off the surface by its rule
    const weak = contrast(t.fill, t.cell) < 3; // a pale fill keeps its colour and gets an ink edge (C2: pink, lemon)
    if (!own['fill-edge']) t['fill-edge'] = weak ? t.ink : t.fill;
    for (const [fg, need, ...bg] of RULES) { // every foreground in table order; a failing one walks away from its grounds
      const b = bgs(bg, t).map((k) => t[k]);
      const n = lift(fg, need, hc);
      if (!fg.includes('*') && !fg.startsWith('on-') && t[fg] && b.some((y) => contrast(t[fg], y) < n)) t[fg] = walk(t[fg], dir, b, n);
    }
    const on = (k, x) => { if (!own['on-' + k]) t['on-' + k] = onColor(t[k], { hue: lch(t[k])[2], target: x }); };
    const x = hc ? 7 : 4.5;
    on('band', x); on('primary', x); on('accent', x); on('fill', x);
    const ci = contrast(t.ink, t.fill); // ink on the fill when it reads at least as well (C2: best of black, white, ink)
    if (!own['on-fill'] && ci >= x + MARGIN && ci >= contrast(t['on-fill'], t.fill)) t['on-fill'] = t.ink;
    const ob = lch(t['on-band']), b0 = lch(t.band)[0]; // the band's second voice: as soft as the band allows
    if (!own['on-band-2']) t['on-band-2'] = walk(oklch(ob[0] + (b0 - ob[0]) * 0.3, ob[1], ob[2]), ob[0] > b0 ? 1 : -1, [t.band], hc ? 7 : 4.6);
    pieces.forEach((p, k) => on('piece-' + (k + 1), 4.5));
    return [t, weak];
  }
  const kebab = (k) => k.replace(/[A-Z]/g, (m) => '-' + m.toLowerCase()).replace(/([a-z])(\d)/, '$1-$2');
  function flat(t) { // camelCase or kebab names -> kebab; hex only, so css() output can't be broken by a value
    const o = {};
    for (const k of Object.keys(t || {})) {
      const n = kebab(k);
      if (!/^[a-z][a-z0-9-]*$/.test(n)) throw err('tokens', 'bad token name', k);
      o[n] = norm(t[k], 'tokens', n);
    }
    return o;
  }
  function finish(p, light, dark, con) { // audit all four variants, then freeze
    const failures = [], F = Object.freeze;
    [['light', light], ['dark', dark], ['light-contrast', { ...light, ...con.light }, 1], ['dark-contrast', { ...dark, ...con.dark }, 1]]
      .forEach(([mode, t, hc]) => audit(t, hc).failures.forEach((f) => failures.push({ mode, ...f })));
    return F({ ...p, light: F(light), dark: F(dark), contrast: F({ light: F(con.light), dark: F(con.dark) }),
      audit: F({ ok: !failures.length, failures: F(failures) }), notes: F(p.notes || []) });
  }
  const why = (k) => { const r = RULES.find((x) => x[0] === k); return r ? 'it keeps ' + r[1] + ':1 on ' + r.slice(2).join(', ').replace(/, ([^,]*)$/, ' and $1') : 'its pairs keep WCAG AA contrast'; };
  function palette(o) {
    const { seed = 'pz', hue, ground = 'tint', pieces = 'tol', regions = 8, inputs: In, world: W } = o || {};
    if (!GROUND[ground]) throw err('palette', "ground must be 'tint', 'white' or 'field'", ground, RangeError);
    if (hue != null && !Number.isFinite(hue)) throw err('palette', 'hue must be a number of degrees', hue);
    if (!(Number.isInteger(regions) && regions >= 0 && regions <= 12)) throw err('palette', 'regions must be 0 to 12', regions, RangeError);
    const ps = pieces === 'tol' ? TOL : pieces === 'okabe' ? OKABE : pieces;
    if (!Array.isArray(ps) || ps.length !== 6) throw err('palette', "pieces must be 'tol', 'okabe' or 6 hex colours", pieces);
    const notes = [], say = (m) => notes.push(m), q = JSON.stringify, n = PZ.rng ? PZ.rng.hash(String(seed)) : 0, ins = {}; // the seed's hue: PZ.rng loads first in the core
    const read = (v, at) => { const x = parse(v); if (!x) say(`${at} is ${q(v)}. Fix: write a colour like "#3a7bd5" or "oklch(0.6 0.15 250)".`); return x; };
    for (const k of Object.keys(In || {})) if (In[k] != null) { const x = read(In[k], 'CONFIG.theme.' + k); if (x) ins[k] = x; }
    if (hue != null && ins.band && ins.ink && ins.fill) say('CONFIG.theme.hue is not read: band, ink and fill are set. Fix: delete it.');
    const h = hue != null ? ((hue % 360) + 360) % 360 : ins.band ? Math.round(lch(ins.band)[2]) : n % 360, base = DEF(h), I = {};
    for (const k of INPUTS) I[k] = ins[k] || base[k];
    const arr = (v) => (Array.isArray(v) ? v : lch(v)), ok = ps.map((x) => norm(x, 'palette', 'each piece')), out = {}, con = {}, weak = {};
    for (const [m, D] of [['light', false], ['dark', true]]) { // this mode's inputs and own tokens; dark derives from the light inputs
      const at = 'CONFIG.theme.' + m, w = W && W[m] && typeof W[m] == 'object' ? W[m] : {}, M = {}, own = {};
      for (const k of INPUTS) M[k] = D ? DARK[k](arr(I[k])) : I[k];
      for (const k of Object.keys(w)) {
        if (!INPUTS.includes(k) && !TOKENS.includes(k)) { say(`${at}.${k} is not a colour name. Fix: use ${INPUTS.join(', ')} or a PZ.theme.TOKENS name.`); continue; }
        const x = read(w[k], at + '.' + k);
        if (x && (k === 'band' || k === 'tile' || k === 'glow')) M[k] = x; else if (x) own[k] = M[k] = x;
      }
      const [t, wk] = build(D, M, false, ground, ok, regions, [150, 70, 27], own), [x] = build(D, M, true, ground, OKABE, regions, [165, 77, 48]);
      for (const k in own) if (t[k] !== own[k]) say(`${at}.${k} ${q(w[k])} was changed to "${t[k]}" so ${why(k)}. Fix: use "${t[k]}", or a colour further from its background.`);
      if (!D) for (const [k, tk] of [['ink', 'ink'], ['tile', 'cell']]) {
        if (ins[k] && !own[k] && t[tk] !== ins[k]) say(`CONFIG.theme.${k} ${q(In[k])} was changed to "${t[tk]}" in light mode so ${k === 'ink' ? why('ink') : 'text keeps 7:1 on it'}. Fix: use that colour, or one further from the ${k === 'ink' ? 'tiles' : 'ink'}.`);
      }
      const c = {};
      for (const k in x) if (x[k] !== t[k]) c[k] = x[k];
      out[m] = t; con[m] = c; weak[m] = wk;
    }
    if (W) for (const k of Object.keys(W)) if (k !== 'light' && k !== 'dark') say(`CONFIG.theme.${k} is not a mode. Fix: put colours in light and dark.`);
    const hexIn = {};
    for (const k of INPUTS) hexIn[k] = Array.isArray(I[k]) ? oklch(...I[k]) : I[k];
    return finish({ seed: String(seed), hue: h, inputs: Object.freeze(hexIn), weak: Object.freeze(weak), notes }, out.light, out.dark, con);
  }
  const FIXED = '--pz-radius:14px;--pz-radius-sm:10px;--pz-focus-w:3px;--pz-font:"Archivo",system-ui,sans-serif;--pz-font-num:var(--pz-font,system-ui);' +
    '--pz-font-display:var(--pz-font,system-ui);--pz-font-voice:"Newsreader","Iowan Old Style",Charter,Georgia,serif;' +
    '--pz-font-mono:"IBM Plex Mono",ui-monospace,Menlo,monospace;--pz-dur:180ms;--pz-dur-fast:100ms;--pz-ease:cubic-bezier(.16,1,.3,1);' +
    '--pz-target:44px;--pz-spring:linear(0,.135,.395,.66,.869,1.003,1.069,1.087,1.077,1.055,1.031,1.013,1,.994,.992,.993,.995,.997,.999,1)';
  function css(p) { // 5 blocks keyed on html data-pz-*; no light-dark(), which Safari < 17.5 lacks
    const d = (t) => Object.entries(flat(t)).map(([k, v]) => '--pz-' + k + ':' + v).join(';'), c = p.contrast || {};
    const M = '[data-pz-mode=dark]', K = '[data-pz-colors=contrast]';
    return '@layer pz{:root{color-scheme:light;' + FIXED + ';' + d(p.light) + '}\n:root' + M + '{color-scheme:dark;' + d(p.dark) + '}\n' +
      ':root:not(' + M + ')' + K + '{' + d(c.light) + '}\n:root' + M + K + '{' + d(c.dark) + '}\n' +
      ':root[data-pz-motion=reduce]{--pz-dur:0ms;--pz-dur-fast:0ms}}';
  }

  // ---- live state: effective mode, colours and motion, written to <html> and sent to subscribers on change
  const root = () => (typeof document === 'object' && document ? document.documentElement : null);
  const MQ = {}; // one live MediaQueryList per query, made on first use: color() may run per cell in a canvas redraw
  const mq = (q) => { if (!(q in MQ)) try { MQ[q] = matchMedia(q); } catch { MQ[q] = null; } return MQ[q]; }; // missing or throwing: null
  const QS = ['(prefers-color-scheme: dark)', '(prefers-reduced-motion: reduce)', '(prefers-contrast: more)'];
  let P = null, prefs = null, unPrefs = null, last = '', watching = false;
  const subs = new Set();
  const pref = (k, d) => { if (!prefs) return d; try { return prefs.get(k) || d; } catch { return d; } }; // no throw per color() call
  const own = (o, k) => Object.hasOwn(o, k); // so 'constructor' is not a token
  const on = (q) => { const m = mq(q); return !!(m && m.matches); };
  function mode() { // data-theme (platform), then prefers-color-scheme, then light
    const el = root(), t = el && el.getAttribute('data-theme');
    return t === 'light' || t === 'dark' ? t : on(QS[0]) ? 'dark' : 'light';
  }
  function reducedMotion() { // prefs 'reduce' or 'full' decide; 'auto', or any unknown value, follows the OS
    const m = pref('motion', 'auto');
    return m === 'reduce' || (m !== 'full' && on(QS[1]));
  }
  const highContrast = () => pref('colors') === 'contrast' || on(QS[2]);
  function apply(force) {
    const s = Object.freeze({ mode: mode(), colors: highContrast() ? 'contrast' : 'standard', motion: reducedMotion() ? 'reduce' : 'full' });
    const el = root(), key = s.mode + s.colors + s.motion;
    if (el) for (const k of ['mode', 'motion', 'colors']) if (el.getAttribute('data-pz-' + k) !== s[k]) el.setAttribute('data-pz-' + k, s[k]); // only on change
    if (key === last && !force) return;
    last = key;
    subs.forEach((fn) => { try { fn(s); } catch (x) { note('errors', x); } });
  }
  function watch(el) { // data-theme arrives 50-181 ms late, and the system scheme can change while the page is open
    if (watching) return;
    watching = true;
    try { new MutationObserver(() => apply()).observe(el, { attributes: true, attributeFilter: ['data-theme'] }); } catch { /* none */ }
    for (const q of QS) try { mq(q).addEventListener('change', () => apply()); } catch { /* none */ }
  }
  function init(o) {
    o = o || {};
    const th = o.theme || {}, ins = {};
    for (const k of INPUTS) if (th[k] != null) ins[k] = th[k];
    const p = palette({ ...o, hue: o.hue ?? th.hue, ground: o.ground ?? th.ground, inputs: ins, world: o.world || (o.theme ? { light: th.light, dark: th.dark } : null) });
    // radius and font from CONFIG.theme; a value that could break the CSS is refused with a note
    let shape = '';
    const r = th.radius, f = typeof th.font == 'string' ? th.font.trim() : th.font;
    if (Number.isInteger(r) && r >= 0 && r <= 30) shape += '--pz-radius:' + r + 'px;--pz-radius-sm:' + Math.round(r * 5 / 7) + 'px;';
    else if (r != null) note('warnings', `CONFIG.theme.radius is ${JSON.stringify(r)}. Fix: use a whole number from 0 to 30.`);
    if (f && /^[\w -]{1,40}$/.test(f)) shape += '--pz-font:"' + f + '",system-ui,sans-serif;';
    else if (f) note('warnings', `CONFIG.theme.font is ${JSON.stringify(f)}. Fix: use a font family name such as "Fredoka", or "" for the system font.`);
    // owner notes (colours that moved), then audit failures (game tokens, custom pieces too alike); play goes on
    p.notes.forEach((m) => note('warnings', m));
    p.audit.failures.slice(0, 5).forEach((x) => note('warnings', 'PZ.theme: ' + x.mode + ' ' + x.pair + ' is ' + x.ratio + ', needs ' + x.need));
    P = p;
    if (unPrefs) unPrefs();
    prefs = o.prefs || null;
    unPrefs = prefs && typeof prefs.subscribe === 'function' ? prefs.subscribe(() => apply()) : null;
    const el = root();
    if (el) {
      let st = document.querySelector('style[data-pz-css="theme"]');
      if (!st) { st = document.createElement('style'); st.setAttribute('data-pz-css', 'theme'); (document.head || el).appendChild(st); }
      st.textContent = css(P) + (shape ? '\n@layer pz{:root{' + shape + '}}' : '');
      watch(el);
    }
    apply(true);
    return { palette: P, mode: mode(), notes: P.notes };
  }
  function layers(m, fn) { // [the mode's tokens, the contrast layer or null], without copying
    if (m !== 'light' && m !== 'dark') throw err(fn, "mode must be 'light' or 'dark'", m, RangeError);
    P = P || palette();
    return [P[m], highContrast() ? P.contrast[m] : null];
  }
  function tokens(m = mode()) { const [t, c] = layers(m, 'tokens'); return { ...t, ...c }; } // a copy, contrast mode applied
  function color(name, m = mode()) { // resolved hex for canvas code; cheap enough to call per cell
    const [t, c] = layers(m, 'color'), k = kebab(String(name));
    if (c && own(c, k)) return c[k];
    if (own(t, k)) return t[k];
    throw err('color', 'unknown token', name);
  }
  function subscribe(fn) { if (typeof fn !== 'function') throw err('subscribe', 'fn must be a function', fn); subs.add(fn); return () => { subs.delete(fn); }; }
  const upTo = (p, n) => Array.from({ length: n }, (_, i) => p + (i + 1)); // ('piece-', 3) -> piece-1, piece-2, piece-3
  const TOKENS = Object.freeze(('bg surface ink ink-muted edge primary on-primary accent on-accent accent-text focus board cell cell-alt grid grid-strong ' +
    'entry fill on-fill sel sel-ring peer same ok warn bad frame frame-hi frame-lo band on-band on-band-2 glow mark well tick line rule art fill-edge').split(' ')
    .concat(upTo('piece-', 6), upTo('on-piece-', 6), 'piece-edge', upTo('region-', 8)));
  PZ.theme = Object.freeze({ version: '0.4.1', init, palette, css, mode, color, tokens, reducedMotion, highContrast, subscribe, contrast, oklch, deltaE, onColor, audit, TOKENS, INPUTS });
})(globalThis.PZ = globalThis.PZ || {});
/* ---- core/src/input.js ---- */
/* PZ.input: the accessible board (APG grid) for mouse, touch, keys and screen readers, a pointer binder, keycap
 * travel, the announcer, the CSS injector and pure key and line helpers. Contract: core/API.md §3.5.
 * API
 *   grid(host, {rows, cols, label, cell(r, c) -> view, onAction, drag, render, ...}) -> {el, cursor, moveTo(r, c, o), focus,
 *     refresh(cells?), cellEl(r, c), canvas, ctx(), act(name, value?), command(name), setOption(k, v), resize(r, c), destroy}
 *   pointer(el, {cellAt | rows+cols, four, onDown, onTap, onLongPress, onDragStart, onDrag, onDragEnd, onCancel,
 *     longPressMs, slopPx, touchAction, rightClick}) -> {destroy}
 *   press(root, {selector}) -> {clear, destroy}: .is-down while held (pointer or Space/Enter), kept through a refresh
 *   style(id, css, doc?): '@layer pz{css}' once per id; $name in css is var(--pz-name, a system colour)
 *   announce(text, priority = 'polite'); echo(text): announce unless this task already did
 *   pure: keyIntent(ev, {values, keys}), moveCursor(at, to, {rows, cols}), coordText(r, c), cellLabel(view, r, c, o),
 *     lineSummary(views, o), cellsOnLine(r0, c0, r1, c1, four), extendPath(path, cell, o), helpText(o) -> string[]
 *   TEXT, DEFAULT_KEYS
 * ENGINE: games call this API; change CONFIG in the game, not this code
 */
/* Sources: research/engineering/accessibility.grid.js + accessibility.md §3, §5, §8; html5-puzzle-engineering.dom.js
 *   (bindBoardPointer), .code.js (cellsOnLine, extendPath), .md §3; research/platform/probe-runtime.md §6;
 *   research/design-system/jury/VERDICT.md and craft-engineering.md (forced colours, .is-down) */
(function (PZ) {
  'use strict';
  if (PZ.input) return void console.warn('PZ.input loaded twice');
  const err = (fn, what, got, E = TypeError) => new E('PZ.input.' + fn + ': ' + what + ' (got ' + String(got) + ')');
  const qa = (list, m) => { // report to __qa when config (or a bare __qa) is there
    try { (PZ.config ? PZ.config.qa() : globalThis.__qa)[list].push(String(m)); } catch { /* no QA object */ }
  };
  function call(fn, ...a) { // game callbacks never break input: report and carry on
    if (!isFn(fn)) return undefined;
    try { return fn(...a); } catch (e) { console.error('PZ.input: a game callback threw', e); qa('errors', e && e.message || e); }
  }
  const isFn = (f) => typeof f === 'function', isInt = (n, lo, hi) => Number.isInteger(n) && n >= lo && n <= hi;
  const lc = (s) => String(s).toLowerCase();
  const same = (p, q) => !!(p && q && p.r === q.r && p.c === q.c);

  const TEXT = Object.freeze({
    blank: 'blank', filled: 'filled', marked: 'marked', given: 'given', wrong: 'wrong', row: 'row', column: 'column',
    Row: 'Row', Column: 'Column', blanks: (n) => (n ? n + (n === 1 ? ' blank' : ' blanks') : 'No blanks'),
    edge: 'Edge', cancelled: 'Stroke cancelled', blocked: "The path can't go there", noEmpty: 'No more empty cells', none: 'Not available here',
    undo: 'Undone', redo: 'Redone',
    help: Object.freeze({
      move: 'Arrow keys move one cell and stop at the edge. Home and End jump; Control+Home and Control+End go to the corners.',
      act: 'Enter, Space, a click or a tap acts on the cell.', mark: 'Shift+Enter, a right-click or a long press marks it.',
      values: (list) => 'Type ' + list + ' to fill the cell; Delete or Backspace clears it.',
      paint: 'Drag across cells, or hold Shift and press the arrow keys, to paint several; Escape cancels.',
      path: 'Drag, or hold Shift and press the arrow keys, to draw a path; step back to undo a step; Escape cancels.',
      undo: 'Control+Z undoes and Control+Y redoes.', keys: 'On the board: ', row: 'reads the row', col: 'reads the column',
      region: 'reads the region', status: 'reads the status', help: 'reads this help',
      next: (k) => 'goes to the next empty cell (Shift+' + k + ' the previous one)', alt: 'Alt+', range: (a, b) => a + ' to ' + b,
    }),
  });
  // TEXT, then CONFIG.text.input, then the call's text (PZ.config.text; without config, the call's text over TEXT)
  const words = (o) => (PZ.config ? PZ.config.text('input', TEXT, o) : { ...TEXT, ...o });
  const DEFAULT_KEYS = Object.freeze({ readRow: 'r', readCol: 'c', readRegion: 'g', status: 's', nextEmpty: 'n', help: '?' });
  const READ = { readRow: 'row', readCol: 'col', readRegion: 'region', status: 'status', nextEmpty: 'next', help: 'help' };

  // ---- pure helpers (node-testable)
  const ARROW = { ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right' };
  const JUMP = { Home: ['home', 'first'], End: ['end', 'last'] };
  /** KeyboardEvent-like -> intent, or null to let the key through (Tab, Escape, browser and OS shortcuts). */
  function keyIntent(e, o = {}) {
    const k = e.key || '', mod = !!(e.ctrlKey || e.metaKey), alt = !!e.altKey, sh = !!e.shiftKey;
    if (e.isComposing) return null;
    if (ARROW[k]) return mod || alt ? null : { type: 'move', to: ARROW[k], paint: sh }; // Ctrl+Arrow: OS desktops
    if (JUMP[k]) return alt || (mod && !JUMP[k][1]) ? null : { type: 'move', to: JUMP[k][mod ? 1 : 0], paint: false };
    if (mod) { // only undo and redo; every other Ctrl/Cmd shortcut belongs to the browser
      const z = alt ? '' : lc(k);
      return z === 'z' ? { type: 'command', name: sh ? 'redo' : 'undo' } : z === 'y' && !sh ? { type: 'command', name: 'redo' } : null;
    }
    if (alt && (k === 'Enter' || k === ' ' || k === 'Delete' || k === 'Backspace')) return null;
    if (k === 'Enter' || k === ' ') return { type: 'act', name: sh ? 'secondary' : 'primary' };
    if (k === 'Delete' || k === 'Backspace') return { type: 'act', name: 'clear' };
    const values = (o.values || []).map(String), keys = { ...DEFAULT_KEYS, ...o.keys };
    let ch = k;
    if (alt) { const m = /^(?:Key|Digit)(.)$/.exec(e.code || ''); if (m) ch = m[1]; } // macOS Option+R types '®'
    if (ch.length !== 1) return null;
    const lo = lc(ch), val = values.includes(ch) ? ch : values.find((v) => lc(v) === lo);
    if (val !== undefined && !alt) return { type: 'act', name: 'value', value: val };
    for (const name in READ) { // a readout key that is also a value moves to Alt+key
      const key = keys[name];
      if (!key || lc(key) !== lo || values.some((v) => lc(v) === lc(key)) !== alt) continue;
      return { type: 'read', what: name === 'nextEmpty' && sh && key !== '?' ? 'prev' : READ[name] };
    }
    return null;
  }
  const STEP = { up: [-1, 0], down: [1, 0], left: [0, -1], right: [0, 1] };
  /** Apply a move ('up'..'right', 'home', 'end', 'first', 'last'). Stops at edges, never wraps. */
  function moveCursor(pos, to, d) {
    const cl = (v, n) => Math.max(0, Math.min(n - 1, v));
    let r = pos.r, c = pos.c;
    if (STEP[to]) { r += STEP[to][0]; c += STEP[to][1]; }
    else if (to === 'home') c = 0;
    else if (to === 'end') c = d.cols - 1;
    else if (to === 'first') r = c = 0;
    else if (to === 'last') { r = d.rows - 1; c = d.cols - 1; }
    else throw err('moveCursor', 'unknown move', to, RangeError);
    r = cl(r, d.rows); c = cl(c, d.cols);
    return { r, c, edge: r === pos.r && c === pos.c };
  }
  const coordText = (r, c, T) => { if (Object(T) !== T) T = words(); return T.row + ' ' + (r + 1) + ', ' + T.column + ' ' + (c + 1); };
  const hasText = (v) => v.text != null && v.text !== '';
  const isEmpty = (v) => (v.empty != null ? !!v.empty : !(hasText(v) || v.filled || v.marked));
  const spoken = (v, T) => (v.spoken != null && v.spoken !== '' ? String(v.spoken)
    : hasText(v) ? String(v.text) : v.filled ? T.filled : v.marked ? T.marked : T.blank);
  /** Value first, then state words, then coordinates where the player wants them: "5, given, row 3, column 2". */
  function cellLabel(view, r, c, o = {}) {
    const v = view || {}, T = words(o.text), parts = [spoken(v, T)];
    if (v.given && !parts[0].split(', ').includes(T.given)) parts.push(T.given); // once, even if spoken says it
    if (v.bad) parts.push(T.wrong);
    if (o.coords !== 'none') { const p = coordText(r, c, T); if (o.coords === 'before') parts.unshift(p); else parts.push(p); }
    return parts.join(', ');
  }
  /** "Row 3: 5, 2 blank, 7. 2 blanks." Runs of a word are counted; numbers are never merged. */
  function lineSummary(views, o = {}) {
    const T = words(o.text), vs = views.map((v) => v || {});
    const w = vs.map((v) => (v.short != null ? String(v.short) : spoken(v, T))), parts = [];
    for (let i = 0; i < w.length;) {
      let j = i; while (j < w.length && w[j] === w[i]) j++;
      if (j - i > 1 && !/^\d+$/.test(w[i])) parts.push(j - i + ' ' + w[i]); else for (let k = i; k < j; k++) parts.push(w[k]);
      i = j;
    }
    return (o.name ? o.name + ': ' : '') + parts.join(', ') + '. ' + T.blanks(vs.filter(isEmpty).length) + '.';
  }
  /** Cells from (r0, c0) to (r1, c1), ends included: Bresenham, or 4-connected steps (no corner-cutting). */
  function cellsOnLine(r0, c0, r1, c1, four = false) {
    if (![r0, c0, r1, c1].every(Number.isInteger)) throw err('cellsOnLine', 'expected integers', [r0, c0, r1, c1]);
    const out = [{ r: r0, c: c0 }], dr = Math.abs(r1 - r0), dc = Math.abs(c1 - c0), sr = Math.sign(r1 - r0), sc = Math.sign(c1 - c0);
    let r = r0, c = c0, i = 0, j = 0, e = dc - dr;
    if (four) while (i < dc || j < dr) { if ((0.5 + i) * dr < (0.5 + j) * dc) { c += sc; i++; } else { r += sr; j++; } out.push({ r, c }); }
    else while (r !== r1 || c !== c1) { const e2 = 2 * e; if (e2 >= -dr) { e -= dr; c += sc; } if (e2 <= dc) { e += dc; r += sr; } out.push({ r, c }); }
    return out;
  }
  /** Path drawing: stepping back onto the previous cell pops; jumps and self-crossings return the same array. */
  function extendPath(path, cell, o = {}) {
    const n = path.length, at = (p) => p.r === cell.r && p.c === cell.c, me = { r: cell.r, c: cell.c };
    if (!n) return [me];
    if (at(path[n - 1])) return path;
    if (o.backtrack !== false && n > 1 && at(path[n - 2])) return path.slice(0, -1);
    const dr = Math.abs(cell.r - path[n - 1].r), dc = Math.abs(cell.c - path[n - 1].c);
    if ((o.four === false ? Math.max(dr, dc) : dr + dc) !== 1 || path.some(at)) return path;
    return path.concat([me]);
  }
  /** Lines for the help dialog, matching the options the board was built with. */
  function helpText(o = {}) {
    const H = { ...TEXT.help, ...words(o.text).help }, vals = (o.values || []).map(String), cmd = o.commands || {};
    const keys = { ...DEFAULT_KEYS, ...o.keys }, out = [H.move];
    if (o.tap !== 'select') out.push(H.act);
    if (o.rightClick !== false || o.longPress !== false) out.push(H.mark);
    if (vals.length) out.push(H.values(vals.length > 4 ? H.range(vals[0], vals[vals.length - 1]) : vals.join(', ')));
    if (o.drag) out.push(o.drag === 'path' ? H.path : H.paint);
    if (cmd.undo) out.push(H.undo);
    const bits = [];
    for (const name in READ) {
      const key = keys[name], w = READ[name];
      if (!key || (w === 'region' && !cmd.region) || (w === 'status' && !cmd.status)) continue;
      const shown = (vals.some((v) => lc(v) === lc(key)) ? H.alt : '') + String(key).toUpperCase();
      bits.push(shown + ' ' + (w === 'next' ? H.next(shown) : H[w]));
    }
    if (bits.length) out.push(H.keys + bits.join(', ') + '.');
    return out;
  }

  // ---- announcer: one polite and one assertive region per page, shared with shell
  let clearTimer = 0, spoke = false;
  function announce(text, priority = 'polite') {
    if (priority !== 'polite' && priority !== 'assertive') throw err('announce', "priority must be 'polite' or 'assertive'", priority, RangeError);
    const doc = globalThis.document;
    if (text == null || text === '' || !doc || !doc.body) return;
    if (!spoke) { spoke = true; Promise.resolve().then(() => { spoke = false; }); }
    text = String(text);
    let el = doc.querySelector('[data-pz-live="' + priority + '"]');
    if (!el) { // fallback only: regions in the initial markup are more reliable (API.md §2.3)
      css(doc); el = doc.createElement('div'); el.className = 'pz-sr';
      for (const [a, v] of [['data-pz-live', priority], ['aria-live', priority], ['aria-atomic', 'true']]) el.setAttribute(a, v);
      doc.body.append(el);
    }
    el.textContent = el.textContent === text ? text + ' ' : text; // a repeat must change the DOM to be read again
    if (priority === 'polite') {
      const t = el.textContent; clearTimeout(clearTimer);
      clearTimer = setTimeout(() => { if (el.textContent === t) el.textContent = ''; }, 5000);
    }
  }
  // core's own line after a game callback (a cell label, a returned string, "Undone") gives way to anything said in that task
  const echo = (text) => { if (!spoke) announce(text); };

  // ---- CSS, injected once per id; game CSS is unlayered and always wins. $name is var(--pz-name, fallback): a system
  // colour, system-ui for fonts, ease for easings; shell, feel and the optional blocks inject theirs through style() too.
  const GROUND = /^(bg|surface|cell|cell-alt|well|on-band|on-primary|on-fill|on-accent)$/;
  const expand = (t) => t.replace(/\$([a-z][\w-]*)/g, (m, n) => 'var(--pz-' + n + ',' + (n === 'font-voice' ? 'serif' : /^font/.test(n) ? 'system-ui'
    : /^(ease|spring)$/.test(n) ? 'ease' : GROUND.test(n) ? 'Canvas' : /focus|ring/.test(n) ? 'Highlight' : 'CanvasText') + ')');
  function style(id, text, doc = globalThis.document) {
    if (!doc || doc.querySelector('style[data-pz-css="' + id + '"]')) return;
    const s = doc.createElement('style'); s.setAttribute('data-pz-css', id); s.textContent = '@layer pz{' + expand(text) + '}';
    (doc.head || doc.body).append(s);
  }
  const NOT = '.pz-grid:not(.is-overlay)';
  const CSS = '.pz-sr{position:absolute!important;width:1px;height:1px;margin:-1px;padding:0;border:0;overflow:hidden;clip-path:inset(50%);white-space:nowrap}' +
    // --pz-gap is only read here, never set, so a game can set it on :root or any ancestor; columns always run left to
    // right (hit-testing and "column 1" assume it, also on a dir=rtl page). --pz-p (0-1) warms the board toward the glow.
    '.pz-grid{position:relative;isolation:isolate;container-type:inline-size;display:grid;gap:var(--pz-gap,3px);padding:var(--pz-gap,3px);box-sizing:border-box;' +
    'width:min(100%,calc(var(--pz-cols,9) * (var(--pz-cell-max,var(--pz-fit,64px)) + var(--pz-gap,3px)) + var(--pz-gap,3px)));margin-inline:auto;direction:ltr;background:$board;' +
    'background:color-mix(in oklab,$board,$glow calc(var(--pz-p,0) * 42%));border-radius:var(--pz-radius-sm,10px);box-shadow:0 18px 36px -18px rgb(0 0 0/.45);' +
    'user-select:none;-webkit-user-select:none;-webkit-touch-callout:none;-webkit-tap-highlight-color:transparent}' +
    '.pz-row{display:grid;grid-template-columns:repeat(var(--pz-cols,9),minmax(0,1fr));gap:var(--pz-gap,3px)}' +
    '.pz-cell{position:relative;aspect-ratio:1;min-width:0;box-sizing:border-box;display:grid;place-items:center;cursor:pointer;border:1px solid $grid;' +
    'border-radius:calc(var(--pz-radius-sm,10px) * .7);background:$cell;color:$entry;font:700 calc(50cqi / var(--pz-cols,9))/1 $font-num;' +
    'font-stretch:88%;font-variant-numeric:tabular-nums;transition:transform .42s $spring,background-color var(--pz-dur-fast,100ms)}' +
    '.pz-cell>span{position:relative;z-index:1}.pz-cell.is-given{color:$ink;font-weight:800;background:$cell-alt}.pz-cell.is-marked{color:$ink-muted}' +
    '.pz-cell.is-filled{background:$fill;color:$on-fill;border-color:$fill-edge;box-shadow:inset 0 0 0 2px $fill-edge}' +
    '.pz-cell.is-bad{color:$bad;border:2px dashed $bad}.pz-cell.is-bad>span{text-decoration:underline 2px;text-underline-offset:3px}' +
    '.pz-cell.is-bad::after{content:"";position:absolute;right:2px;top:2px;width:25%;height:25%;background:$bad;clip-path:polygon(0 0,100% 0,100% 100%)}' +
    '.pz-cell.is-filled.is-bad{color:$on-fill;outline:3px dashed $bad;outline-offset:-1px;z-index:1}.pz-cell.is-filled.is-bad::after{background:$on-fill}' +
    '.pz-cell.is-current{outline:2px solid $sel-ring;outline-offset:-4px}.pz-grid:not(:focus-within) .pz-cell.is-current:not(.is-hint){outline:none}' +
    '.pz-cell:focus-visible{z-index:3;outline:var(--pz-focus-w,3px) solid $focus;outline-offset:-3px}' +
    '.pz-cell.is-hint,.pz-cell.is-hint:focus-visible{z-index:3;outline:4px solid $focus;outline-offset:-4px}.pz-cell.is-hint-from{outline:2px dashed $focus;outline-offset:-4px}' +
    // pressed: a short travel down, then the spring brings it back (C2 §8); never :active, which touch emulation misses
    '.is-down{transform:translateY(2px);transition-duration:.05s!important;transition-timing-function:ease-out!important}.pz-cell.is-down{transform:translateY(1.5px) scale(.965)}' +
    '@media (hover:hover){.pz-cell:hover{border-color:$ink-muted}}' +
    '[data-pz-colors=contrast] ' + NOT + ' .pz-cell{border:2px solid $ink}' +
    // forced colours: important declarations in a layer beat unlayered game CSS, even game !important (jury: A and C failed)
    '@media (forced-colors:active){' + NOT + ',' + NOT + ' .pz-cell,' + NOT + ' .pz-cell>*{' +
    'forced-color-adjust:none!important;opacity:1!important;visibility:visible!important;filter:none!important;transition:none!important}' +
    NOT + '{background:CanvasText!important}' + NOT + ' .pz-cell>*{color:inherit!important}' +
    NOT + ' .pz-cell{background:Canvas!important;color:CanvasText!important;border:1px solid CanvasText!important;box-shadow:none!important}' +
    NOT + ' .pz-cell.is-filled{background:CanvasText!important;color:Canvas!important}' +
    NOT + ' .pz-cell.is-bad{border:3px dashed CanvasText!important}' + NOT + ' .pz-cell.is-filled.is-bad{border-color:Canvas!important}' +
    '.pz-cell.is-bad::after{background:CanvasText!important}.pz-cell.is-filled.is-bad::after{background:Canvas!important}' +
    '.pz-cell:focus-visible,.pz-grid:focus-within .pz-cell.is-current,.pz-cell.is-hint{outline:3px solid Highlight!important;outline-offset:-3px!important}}';
  const css = (doc) => style('input', CSS, doc);

  // ---- .is-down from events. Delegated: one listener set per root. pointerleave does not bubble, so it is caught in
  // the capture phase; with pointer capture the up event lands on the capturing element, which still clears it.
  function press(root, { selector = 'button,[role=button],[data-pz-press]' } = {}) {
    if (!root || !isFn(root.addEventListener)) throw err('press', 'root must be an element or document', root);
    let down = null;
    const set = (el) => { if (down && down !== el) down.classList.remove('is-down'); down = el; if (el) el.classList.add('is-down'); };
    const pick = (t) => (t && t.closest ? t.closest(selector) : null);
    const up = () => set(null), key = (ev) => ev.key === ' ' || ev.key === 'Enter';
    const inside = (ev) => { try { const b = down.getBoundingClientRect(); return b.width > 0 && ev.clientX >= b.left && ev.clientX < b.right && ev.clientY >= b.top && ev.clientY < b.bottom; } catch { return false; } };
    const on = {
      pointerdown: (ev) => { if (ev.isPrimary !== false && !(ev.pointerType === 'mouse' && ev.button)) set(pick(ev.target)); },
      pointerup: up, pointercancel: up, lostpointercapture: up,
      pointerleave: (ev) => { if (ev.target === down && !inside(ev)) up(); }, // capture sends a leave while the pointer is still on it
      keydown: (ev) => { if (key(ev) && !ev.repeat) set(pick(ev.target)); },
      keyup: (ev) => { if (key(ev)) up(); },
      focusout: (ev) => { if (ev.target === down) up(); },
    };
    for (const t in on) root.addEventListener(t, on[t], true);
    return Object.freeze({ clear: up, destroy() { up(); for (const t in on) root.removeEventListener(t, on[t], true); } });
  }

  // ---- pointer binder: one listener set, explicit capture, maths hit-testing (touch capture breaks pointerenter)
  function pointer(el, o = {}) {
    if (!el || !isFn(el.addEventListener)) throw err('pointer', 'el must be an element', el);
    if (!o.cellAt && !(isInt(o.rows, 1, 1e4) && isInt(o.cols, 1, 1e4))) throw err('pointer', 'give cellAt(x, y) or integer rows and cols', [o.rows, o.cols]);
    let a = null, rect = null, lastType = ''; // a = the active press; lastType = the last primary pointer's type
    const fire = (n, ...x) => call(o[n], ...x);
    const cellAt = (x, y) => {
      if (o.cellAt) return call(o.cellAt, x, y) || null;
      const b = rect || (rect = el.getBoundingClientRect()), c = Math.floor((x - b.left) / b.width * o.cols), r = Math.floor((y - b.top) / b.height * o.rows);
      return isInt(r, 0, o.rows - 1) && isInt(c, 0, o.cols - 1) ? { r, c } : null;
    };
    if (o.touchAction !== null) el.style.touchAction = o.touchAction || 'pinch-zoom'; // pinch zoom keeps working
    function down(ev) {
      if (ev.isPrimary) lastType = ev.pointerType;
      // A new primary press of the same pointer type means the last one was released where we could not see it (no
      // capture): cancel it, or the next pointerup would end it and tap the old cell.
      if (a && ev.isPrimary && ev.pointerType === a.type) end({ pointerId: a.id }, true);
      if (a || !ev.isPrimary || (ev.pointerType === 'mouse' && ev.button !== 0)) return; // right button: contextmenu
      rect = null;
      const cell = cellAt(ev.clientX, ev.clientY);
      if (!cell || fire('onDown', cell, ev) === false) return;
      ev.preventDefault(); // no text selection, no compatibility mouse events (focus is moved by the caller)
      try { el.setPointerCapture(ev.pointerId); } catch { /* pointer already gone */ }
      a = { id: ev.pointerId, type: ev.pointerType, x: ev.clientX, y: ev.clientY, start: cell, last: cell, cells: [cell], moved: false, drag: false, done: false };
      const ms = o.longPressMs == null ? 450 : o.longPressMs, me = a;
      if (ev.pointerType !== 'mouse' && o.onLongPress && ms > 0) {
        me.timer = setTimeout(() => { if (a === me && !me.moved) { me.done = true; fire('onLongPress', me.start, ev); } }, ms);
      }
    }
    function move(ev) {
      if (!a || ev.pointerId !== a.id || a.done) return;
      if (!a.moved && Math.hypot(ev.clientX - a.x, ev.clientY - a.y) > (o.slopPx == null ? 8 : o.slopPx)) { a.moved = true; clearTimeout(a.timer); }
      if (!a.moved) return;
      let list = [ev];
      try { const co = ev.getCoalescedEvents && ev.getCoalescedEvents(); if (co && co.length) list = co; } catch { /* not a secure context */ }
      for (const s of list) {
        const cell = cellAt(s.clientX, s.clientY);
        if (!cell || same(cell, a.last)) continue; // a gap, or the same cell
        if (!a.drag) {
          if (!(o.onDragStart || o.onDrag) || fire('onDragStart', a.start, ev) === false) { a.done = true; return; }
          a.drag = true;
        }
        for (const p of cellsOnLine(a.last.r, a.last.c, cell.r, cell.c, !!o.four).slice(1)) { a.cells.push(p); fire('onDrag', p, ev); } // gap-fill
        a.last = cell;
      }
    }
    function end(ev, cancelled) {
      if (!a || ev.pointerId !== a.id) return;
      const s = a; a = null; clearTimeout(s.timer);
      if (cancelled) fire('onCancel', ev);
      else if (s.done) return;
      else if (s.drag) fire('onDragEnd', s.cells, ev);
      else if (!s.moved || same(cellAt(ev.clientX, ev.clientY), s.start)) fire('onTap', s.start, ev);
    }
    function menu(ev) { // right-click (and Ctrl+click on macOS) means "mark"; touch long-press has its own timer
      if (o.rightClick === false) return;
      ev.preventDefault();
      // ignored: a touch or pen press's own menu, and a right-click in the middle of a drag (the drag goes on)
      if ((a && (a.type !== 'mouse' || a.drag)) || /touch|pen/.test(ev.pointerType || lastType)) return;
      rect = null;
      const cell = cellAt(ev.clientX, ev.clientY);
      if (a) a.done = true;
      if (cell) fire('onLongPress', cell, ev);
    }
    // lostpointercapture comes after pointerup on a normal release; before it, capture was taken away: a cancel
    const on = { pointerdown: down, pointermove: move, pointerup: (e) => end(e, false), pointercancel: (e) => end(e, true),
      lostpointercapture: (e) => { if (e.target === el) end(e, true); }, contextmenu: menu };
    for (const t in on) el.addEventListener(t, on[t]);
    return Object.freeze({ destroy() { if (a) clearTimeout(a.timer); a = null; for (const t in on) el.removeEventListener(t, on[t]); } });
  }

  // ---- the board
  const OPTS = /^(coords|edge|tap|drag|values|label)$/, DRAG = [undefined, false, 'paint', 'path'], BAD = ["drag must be false, 'paint' or 'path'", 'rows and cols must be integers 1-60'];
  function grid(host, opts) {
    if (!host || !host.ownerDocument) throw err('grid', 'host must be an element', host);
    const o = { ...opts }, doc = host.ownerDocument, win = doc.defaultView || globalThis;
    const T = words(o.text);
    if (!isFn(o.cell)) throw err('grid', 'cell(r, c) must be a function', o.cell);
    if (!o.label) throw err('grid', 'label is required', o.label);
    if (!isInt(o.rows, 1, 60) || !isInt(o.cols, 1, 60)) throw err('grid', BAD[1], [o.rows, o.cols], RangeError);
    if (![undefined, 'dom', 'overlay'].includes(o.render)) throw err('grid', "render must be 'dom' or 'overlay'", o.render, RangeError);
    if (o.render === 'overlay' && !PZ.canvas) throw err('grid', "render 'overlay' needs the pz-canvas block (PZ.canvas)", o.render);
    if (!DRAG.includes(o.drag)) throw err('grid', BAD[0], o.drag, RangeError);
    css(doc);
    let R = o.rows, C = o.cols, cur = { r: 0, c: 0 }, cells = [], cache = [], stroke = null, geo = null, lastPtr = 0, warned = false, ro = null;
    let pending = false; // a refresh queued by visit()
    const board = doc.createElement('div');
    board.className = 'pz-grid';
    for (const [k, v] of [['role', 'grid'], ['aria-label', o.label], ['data-pz-board', '']]) board.setAttribute(k, v);
    if (o.describedBy) board.setAttribute('aria-describedby', o.describedBy);
    const ov = o.render === 'overlay' ? PZ.canvas.attach(board, { win, layout }) : null, canvas = ov && ov.el; // a canvas under the cells
    const pref = (k, d) => { if (o[k] != null) return o[k]; try { const v = o.prefs && o.prefs.get(k); if (v != null) return v; } catch { /* no such pref */ } return d; };
    const view = (r, c) => call(o.cell, r, c) || {};
    const lopts = () => ({ coords: pref('coords', 'after'), text: T });
    const label = (r, c) => cellLabel(view(r, c), r, c, lopts());
    const say = (m, e) => { if (typeof m === 'string' && m) (e ? echo : announce)(m); };
    const paintKeys = () => (o.shiftPaint != null ? !!o.shiftPaint : !!o.drag);
    const setTouch = () => { board.style.touchAction = o.drag ? 'pinch-zoom' : 'manipulation'; board.classList.toggle('is-drag', !!o.drag); };

    function patch(r, c, L) { // view -> text, classes and ARIA; untouched when nothing changed
      const v = view(r, c), el = cells[r][c], text = hasText(v) ? String(v.text) : '';
      let cls = 'pz-cell';
      for (const f of ['given', 'filled', 'marked', 'bad']) if (v[f]) cls += ' is-' + f;
      if (isEmpty(v)) cls += ' is-empty';
      if (v.region) cls += ' pz-region-' + v.region;
      if (v.piece) cls += ' pz-piece-' + v.piece;
      if (v.cls) cls += ' ' + v.cls;
      if (r === cur.r && c === cur.c) cls += ' is-current';
      const name = cellLabel(v, r, c, L), key = cls + '\n' + name + '\n' + text;
      if (cache[r][c] === key) return;
      cache[r][c] = key; el.className = cls + (el.classList.contains('is-down') ? ' is-down' : ''); el.firstChild.textContent = canvas ? '' : text;
      el.setAttribute('aria-label', name);
      for (const [a, on] of [['aria-readonly', v.given], ['aria-invalid', v.bad]]) if (on) el.setAttribute(a, 'true'); else el.removeAttribute(a);
    }
    function refresh(list) {
      const L = lopts();
      if (!list) { pending = false; for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) patch(r, c, L); return; }
      for (const p of list) if (p && isInt(p.r, 0, R - 1) && isInt(p.c, 0, C - 1)) patch(p.r, p.c, L);
    }
    // A fast drag can cross 30 cells in one pointermove; one refresh after the event, not one per cell (O(cells) each).
    function refreshSoon() { if (!pending) { pending = true; queueMicrotask(() => { if (pending) refresh(); }); } }
    const invalidate = () => { for (const row of cache) row.fill(''); refresh(); };
    function build() { // the only place nodes are made; refresh() never rebuilds
      board.textContent = ''; cells = []; cache = []; geo = null;
      if (canvas) board.append(canvas);
      board.style.setProperty('--pz-cols', C); board.style.setProperty('--pz-rows', R);
      for (let r = 0; r < R; r++) {
        const row = doc.createElement('div'); row.className = 'pz-row'; row.setAttribute('role', 'row');
        cells.push([]); cache.push([]);
        for (let c = 0; c < C; c++) {
          const el = doc.createElement('div');
          for (const [k, v] of [['role', 'gridcell'], ['tabindex', '-1'], ['data-pz-cell', ''], ['data-r', r], ['data-c', c]]) el.setAttribute(k, v);
          const g = doc.createElement('span'); g.setAttribute('aria-hidden', 'true'); el.append(g); // the name is aria-label
          row.append(el); cells[r].push(el); cache[r].push('');
        }
        board.append(row);
      }
      cur = { r: Math.min(cur.r, R - 1), c: Math.min(cur.c, C - 1) };
      cells[cur.r][cur.c].tabIndex = 0; // roving tabindex: exactly one tab stop
      refresh();
    }
    function go(r, c, focus, announceIt, noScroll) {
      if (r !== cur.r || c !== cur.c) {
        const was = cur, L = lopts(); cells[was.r][was.c].tabIndex = -1; cur = { r, c }; cells[r][c].tabIndex = 0;
        patch(was.r, was.c, L); patch(r, c, L); call(o.onCursor, r, c);
      }
      if (pending) refresh(); // so the cell read on focus is current
      if (focus) cells[r][c].focus({ preventScroll: !!noScroll }); // screen readers read the focused cell
      else if (announceIt) say(label(r, c));
    }
    function layout() {
      geo = null;
      const w = board.clientWidth, h = board.clientHeight, cell = cells[0][0].getBoundingClientRect().width, dpr = win.devicePixelRatio || 1;
      if (!w) return; // hidden
      board.style.setProperty('--pz-cell-size', cell + 'px');
      if (ov) ov.size(w, h, dpr);
      if (cell < 24 && !warned) {
        warned = true; const m = 'PZ.input.grid: cells are ' + Math.round(cell) + ' px, under the 24 px minimum (WCAG 2.5.8)';
        console.warn(m); qa('warnings', m);
      }
      call(o.onLayout, { width: w, height: h, cell, dpr });
    }
    function hit(x, y) { // maths hit-testing on geometry measured once per press; a gap is no cell
      if (!geo) {
        const a = cells[0][0].getBoundingClientRect(), b = cells[R - 1][C - 1].getBoundingClientRect();
        geo = { x: a.left, y: a.top, w: a.width, h: a.height, px: C > 1 ? (b.left - a.left) / (C - 1) : a.width, py: R > 1 ? (b.top - a.top) / (R - 1) : a.height };
      }
      const g = geo, c = Math.floor((x - g.x) / g.px), r = Math.floor((y - g.y) / g.py);
      return isInt(r, 0, R - 1) && isInt(c, 0, C - 1) && x - g.x - c * g.px <= g.w && y - g.y - r * g.py <= g.h ? { r, c } : null;
    }

    function doAct(name, value) {
      if (!name || name === 'select') return;
      const m = call(o.onAction, cur.r, cur.c, name, value);
      refresh();
      say(typeof m === 'string' && m ? m : label(cur.r, cur.c), 1);
    }
    const tapName = (r, c, ev) => { const t = o.tap || 'primary'; return isFn(t) ? call(t, r, c, ev) : t; };
    function cue(name, words) { // 'edge' and 'invalid' feedback as the player chose (the edge pref): words, a sound or none
      const e = pref('edge', 'speech');
      if (e === 'speech') say(words);
      else if (e === 'sound') call(o.onCue || ((n) => PZ.feel && PZ.feel.play(n)), name);
    }
    // strokes: pointer drags and Shift+Arrow share one model; onStrokeEnd commits, cancel rolls back
    function startStroke(p, kb) {
      if (call(o.onStrokeStart, p.r, p.c, 'primary') === false) return false;
      stroke = { kb, cells: [], seen: new Set(), path: [], last: p };
      visit(p);
      return true;
    }
    function visit(p) { // -> false only when a path refuses the cell (it would cross itself or jump)
      const s = stroke;
      if (!s) return true;
      if (o.drag === 'path') { const n = extendPath(s.path, p); if (n === s.path) return same(n[n.length - 1], p); s.path = n; }
      else { if (s.seen.has(p.r * C + p.c)) return true; s.seen.add(p.r * C + p.c); s.cells.push({ r: p.r, c: p.c }); }
      s.last = p;
      call(o.onStrokeCell, p.r, p.c, o.drag === 'path' ? s.path.slice() : undefined);
      refreshSoon();
      return true;
    }
    function finish() {
      const s = stroke; if (!s) return null;
      stroke = null; say(call(o.onStrokeEnd, o.drag === 'path' ? s.path : s.cells), 1); refresh();
      return s.last;
    }
    function cancel() { if (!stroke) return; stroke = null; call(o.onStrokeCancel); refresh(); say(T.cancelled); }
    const endKb = () => { if (stroke && stroke.kb) finish(); };

    function command(name) {
      const cmd = o.commands || {};
      let m;
      if (name === 'row' || name === 'col') {
        const vs = [], row = name === 'row';
        for (let i = 0; i < (row ? C : R); i++) vs.push(view(row ? cur.r : i, row ? i : cur.c));
        m = lineSummary(vs, { name: row ? T.Row + ' ' + (cur.r + 1) : T.Column + ' ' + (cur.c + 1), text: T });
      } else if (name === 'next' || name === 'prev') {
        const d = name === 'next' ? 1 : -1;
        for (let i = cur.r * C + cur.c + d; i >= 0 && i < R * C; i += d) {
          if (isEmpty(view(Math.floor(i / C), i % C))) return go(Math.floor(i / C), i % C, true);
        }
        m = T.noEmpty;
      } else if (name === 'help') m = cmd.help ? call(cmd.help) : helpText({ ...o, text: T }).join(' ');
      else if (name === 'region') m = cmd.region ? call(cmd.region, cur.r, cur.c) : T.none;
      else if (name === 'status') m = cmd.status ? call(cmd.status) : T.none;
      else if (Object.hasOwn(cmd, name)) { // a string result is said; undo/redo also say "Undone"/"Redone"
        m = call(cmd[name]); refresh();
        if (typeof m !== 'string') m = m !== false && (name === 'undo' || name === 'redo') ? T[name] : null;
        return say(m, 1);
      }
      else if (!/^(undo|redo|check|hint)$/.test(name)) throw err('command', 'unknown command', name, RangeError);
      say(m);
    }
    function key(ev) {
      if (ev.key === 'Escape' && stroke) { ev.preventDefault(); return cancel(); }
      const it = keyIntent(ev, { values: o.values, keys: o.keys });
      const paint = !!it && it.type === 'move' && it.paint && paintKeys();
      if (!paint && ev.key !== 'Shift') endKb(); // any other key ends a Shift+Arrow stroke
      if (!it) return;
      ev.preventDefault(); // only keys we handle, so arrows and Space never scroll the frame; Tab still leaves
      if (ev.repeat && (it.type === 'act' || it.type === 'read')) return; // a held key acts or reads once (no toggle storm)
      if (it.type === 'move') {
        const m = moveCursor(cur, it.to, { rows: R, cols: C });
        if (m.edge) { // Home or End already there is silent; a held arrow cues once, not 30 times a second
          if (!ev.repeat && STEP[it.to]) cue('edge', T.edge);
          return;
        }
        if (paint && (stroke || startStroke(cur, true)) && !visit(m)) { // a path can't cross itself: stay on its end
          if (!ev.repeat) cue('invalid', T.blocked);
          return;
        }
        go(m.r, m.c, true);
      } else if (it.type === 'act') doAct(it.name === 'primary' ? tapName(cur.r, cur.c, ev) : it.name, it.value);
      else command(it.type === 'read' ? it.what : it.name);
    }
    const onGlobalKey = (ev) => { // keys reach the frame before any click, with focus on <body> (probe-runtime §6)
      const ae = doc.activeElement;
      if (o.globalKeys === false || ev.defaultPrevented || (ae && ae !== doc.body && ae !== doc.documentElement)) return;
      const it = keyIntent(ev, {});
      if (!it || !(it.type === 'move' || (it.type === 'act' && it.name !== 'clear'))) return;
      const el = cells[cur.r][cur.c];
      el.focus();
      if (doc.activeElement === el) key(ev); // hidden, inert or under a modal: the cell can't take focus, so not ours
    };
    const cellOf = (t) => { const el = t && t.closest && t.closest('[data-pz-cell]'); return el && board.contains(el) ? el : null; };
    const L = {
      keydown: (ev) => { if (cellOf(ev.target) && !ev.defaultPrevented) key(ev); },
      keyup: (ev) => { if (ev.key === 'Shift') endKb(); },
      focusin: (ev) => { const el = cellOf(ev.target); if (el) go(+el.dataset.r, +el.dataset.c, false, false); }, // focus by click, AT or script
      focusout: (ev) => { if (!board.contains(ev.relatedTarget)) endKb(); },
      click: (ev) => { // a click right after a pointer sequence was handled on pointerup (and capture retargets it to the
        if (Date.now() - lastPtr < 1000) return; // board); a click with none before it is a screen-reader or switch tap
        const el = cellOf(ev.target); if (!el) return;
        const r = +el.dataset.r, c = +el.dataset.c; go(r, c, true, false, true); doAct(tapName(r, c, ev));
      },
    };
    const stamp = () => { lastPtr = Date.now(); geo = null; };
    for (const t in L) board.addEventListener(t, L[t]);
    for (const t of ['pointerdown', 'pointerup', 'pointercancel']) board.addEventListener(t, stamp, true);
    board.addEventListener('contextmenu', () => { geo = null; }, true); // the menu key has no press before it: measure again
    doc.addEventListener('keydown', onGlobalKey);
    setTouch();
    const prs = press(board, { selector: '[data-pz-cell]' });
    const ptr = pointer(board, {
      cellAt: hit, get four() { return o.drag === 'path'; }, touchAction: null, rightClick: o.rightClick !== false,
      longPressMs: o.longPress === false ? 0 : 450,
      onDown: (p) => { endKb(); go(p.r, p.c, true, false, true); },
      onTap: (p, ev) => doAct(tapName(p.r, p.c, ev)),
      onLongPress: (p) => { endKb(); go(p.r, p.c, true, false, true); doAct('secondary'); },
      onDragStart: (p) => { prs.clear(); return !!o.drag && startStroke(p, false); },
      onDrag: visit,
      onDragEnd: () => { const l = finish(); if (l) go(l.r, l.c, true, false, true); },
      onCancel: cancel,
    });
    build();
    host.append(board);
    if (typeof win.ResizeObserver === 'function') { ro = new win.ResizeObserver(() => layout()); ro.observe(board); }
    else { win.addEventListener('resize', layout); setTimeout(layout, 0); }
    let unsub = null;
    try { unsub = o.prefs && o.prefs.subscribe((k) => { if (k === 'coords') invalidate(); }); } catch { /* prefs without subscribe */ }

    const need = (r, c) => { if (!isInt(r, 0, R - 1) || !isInt(c, 0, C - 1)) throw err('moveTo', 'cell outside the board', [r, c], RangeError); };
    return Object.freeze({
      el: board, canvas,
      get cursor() { return { r: cur.r, c: cur.c }; },
      moveTo(r, c, m = {}) { need(r, c); go(r, c, m.focus !== false, m.announce !== false); },
      focus: () => cells[cur.r][cur.c].focus(),
      refresh, command,
      cellEl: (r, c) => (cells[r] && cells[r][c]) || null,
      ctx: () => (ov ? ov.ctx() : null), // 2D context scaled so 1 unit = 1 CSS px (pz-canvas)
      act: (name, value) => doAct(name, value),
      setOption(name, v) {
        if (!OPTS.test(name)) throw err('setOption', 'unknown option', name, RangeError);
        if (name === 'drag' && !DRAG.includes(v)) throw err('setOption', BAD[0], v, RangeError);
        o[name] = v;
        if (name === 'label') board.setAttribute('aria-label', v);
        if (name === 'drag') { cancel(); setTouch(); }
        invalidate();
      },
      resize(rows, cols) {
        if (!isInt(rows, 1, 60) || !isInt(cols, 1, 60)) throw err('resize', BAD[1], [rows, cols], RangeError);
        cancel(); const had = board.contains(doc.activeElement);
        R = rows; C = cols; warned = false; build(); layout();
        if (had) cells[cur.r][cur.c].focus({ preventScroll: true }); // rebuilt nodes: keep focus on the board
      },
      destroy() {
        if (stroke) { stroke = null; call(o.onStrokeCancel); } // never leave the game's history inside a stroke; say nothing
        ptr.destroy(); prs.destroy(); if (ro) ro.disconnect(); win.removeEventListener('resize', layout); if (ov) ov.destroy();
        doc.removeEventListener('keydown', onGlobalKey); if (isFn(unsub)) unsub(); board.remove();
      },
    });
  }

  PZ.input = Object.freeze({ version: '0.3.1', grid, pointer, press, style, announce, echo, keyIntent, moveCursor, coordText, cellLabel,
    lineSummary, cellsOnLine, extendPath, helpText, TEXT, DEFAULT_KEYS });
})(globalThis.PZ = globalThis.PZ || {});
/* ---- core/src/feel.js ---- */
/* PZ.feel: motion tokens, micro-animations, the light events, the win sequence, the idle demo, haptics and a fair
 * play timer. Sound is the optional pz-sound block (off by default). Contract: core/API.md §3.6.
 * API
 *   init({prefs, sounds}); play(name, o) -> bool (PZ.sound.play, or false: silent without the block); haptic(ms)
 *   MOTION, EASE, reduced(); pop(el), shake(el, o); rippleDelays(rows, cols, from, o)
 *   light: ignite(els, o), expose(els, o), douse(els, o), sweep(layer, o), stars(layer, points, links, o) -> ms;
 *     each sets its end class (is-on / is-out) at once and animates into it
 *   fx(grid, rows, cols) -> {layer, cells, clear}; still(compose(light)): end states, no motion
 *   solve(compose, {cardAt = 760, hold, breath = 120}) -> Promise<skipped>: a held breath, then the events; a tap or key
 *     skips to the end and is swallowed; reduced motion holds still
 *   win({cellEl, rows, cols, from, cardMs, compose}) -> Promise<skipped>; demo(play, {after, again, times = 2, hold = 50}) -> {stop, shown}
 *   idle({after, onChange}) -> {idle, poke, off}; loop(step) -> {stop}; timer({now, idleMs}); formatTime(ms, {long}); TEXT
 * ENGINE: games call this API; change CONFIG in the game, not this code
 */
/* Sources: research/design/game-feel-and-ux.{md,sfx.js,ux.js}, visual-art-direction.kit.js; platform/probe-runtime.md;
 * research/design-system/jury/craft-engineering.md (skip, reduced-motion hold, no filter, idle rAF);
 * research/design-system/direction-c2/DESIGN.md §3, §8, §9 (light events, the card at 760 ms) */
(function (PZ) {
  'use strict';
  if (PZ.feel) return void console.warn('PZ.feel loaded twice');
  const err = (fn, what, got, T = TypeError) => new T('PZ.feel.' + fn + ': ' + what + ' (got ' + String(got) + ')');
  const G = globalThis, doc = () => (typeof document === 'object' ? document : null), isFn = (f) => typeof f === 'function';
  const MOTION = Object.freeze({ press: 80, select: 100, place: 140, error: 300, line: 350, rippleStep: 45, rippleMax: 560, winSettle: 120, winHold: 300, winPanel: 760, cardMax: 1200 });
  const TEXT = Object.freeze({ unit: (n, i) => n + ' ' + ['hour', 'minute', 'second'][i] + (n === 1 ? '' : 's') }); // formatTime's long form; CONFIG.text.feel
  const EASE = Object.freeze({ out: 'cubic-bezier(.16,1,.3,1)', back: 'cubic-bezier(.34,1.56,.64,1)', inOut: 'cubic-bezier(.65,0,.35,1)' });
  let prefs = null;
  const pref = (k, d) => { try { const v = prefs.get(k); return v === undefined ? d : v; } catch { return d; } };

  // ---- sound lives in the optional pz-sound block (PZ.sound); without it the page is silent and play() returns false
  const hidden = () => { const d = doc(); return !!d && d.visibilityState === 'hidden'; };
  const play = (name, o) => (PZ.sound ? PZ.sound.play(name, o) : false);
  function init(o) {
    o = o || {};
    if (o.prefs !== undefined) prefs = o.prefs || null;
    if (PZ.sound) PZ.sound.init(o);
  }
  function haptic(pattern = 10) { // opt-in; vibrate() returns true even when the frame blocks it, so true is not proof
    const n = typeof navigator === 'object' ? navigator : null;
    if (!pref('haptics', false) || !n || !isFn(n.vibrate)) return false;
    try { return n.vibrate(pattern) !== false; } catch { return false; }
  }

  // ---- motion: tokens and WAAPI helpers (null when WAAPI is missing or motion is reduced)
  function reduced() {
    const m = pref('motion', 'auto'); // 'reduce' or 'full' decide; 'auto' or anything else follows the OS, as in PZ.theme
    if (m === 'reduce' || m === 'full') return m === 'reduce';
    try { if (PZ.theme && PZ.theme.reducedMotion) return !!PZ.theme.reducedMotion(); } catch { /* fall through */ }
    try { return matchMedia('(prefers-reduced-motion: reduce)').matches; } catch { return false; } // no matchMedia: full motion
  }
  const anim = (el, frames, o) => { try { return el && isFn(el.animate) ? el.animate(frames, o) : null; } catch { return null; } };
  const POP = [{ transform: 'scale(1)' }, { transform: 'scale(1.08)', offset: 0.4 }, { transform: 'scale(1)' }];
  const pop = (el) => (reduced() ? null : anim(el, POP, { duration: MOTION.place, easing: EASE.back }));
  const flashes = new WeakMap(); // el -> its flash timer, so a second wrong move on a cell gets its full flash
  function shake(el, { px = 6, ms = MOTION.error } = {}) {
    if (!reduced()) return anim(el, [0, -1, 1, -.7, .7, -.4, .4, -.15, 0].map((k) => ({ transform: 'translateX(' + k * px + 'px)' })), { duration: ms, easing: 'linear' });
    style();
    if (el && el.classList) {
      el.classList.add('is-flash'); clearTimeout(flashes.get(el));
      flashes.set(el, setTimeout(() => el.classList.remove('is-flash'), ms));
    }
    return null;
  }
  function style() { // feel's CSS, once: the reduced-motion flash, the idle pause and the light layer; game CSS (unlayered) wins
    if (PZ.input && PZ.input.style) PZ.input.style('feel', '.is-flash{box-shadow:inset 0 0 0 3px $bad}' +
      '[data-pz-idle] .pz-ambient,[data-pz-idle] [data-pz-ambient]{animation-play-state:paused!important}.is-out{opacity:0}' +
      '.pz-fx{position:absolute;inset:0;display:grid;grid-template-columns:repeat(var(--pz-cols,9),minmax(0,1fr));grid-auto-rows:1fr;padding:inherit;gap:inherit;' +
      'pointer-events:none;z-index:4;border-radius:inherit}.pz-fx>i{border-radius:calc(var(--pz-radius-sm,10px) * .7);opacity:0}' +
      '.pz-fx>i.is-on{opacity:1;box-shadow:inset 0 0 0 3px $glow,0 0 16px -3px $glow}.pz-fx>i.is-out{opacity:0}' +
      '.pz-fx>svg,.pz-sweep{position:absolute;inset:0;width:100%;height:100%;overflow:visible}.pz-sweep{width:34%;opacity:0;' +
      'background:linear-gradient(90deg,transparent,color-mix(in oklab,$glow 55%,transparent),transparent)}' +
      '.pz-stars path{fill:$glow;transform-box:fill-box;transform-origin:center}.pz-stars line{stroke:$glow;stroke-width:.6;opacity:.7}' +
      '@media (forced-colors:active){.pz-fx,.pz-sweep{display:none}}');
  }

  // ---- light events (C2 §3): each sets its end state at once (a class), then animates opacity and transform into it
  // with fill 'backwards', so skipping is finish() and a finished event leaves zero running animations. Never filter.
  const mid = (rows, cols) => ({ r: (rows - 1) >> 1, c: (cols - 1) >> 1 }); // default origin: the centre cell
  function rippleDelays(rows, cols, from, { stepMs = MOTION.rippleStep, maxTotalMs = MOTION.rippleMax } = {}) { // rings (Chebyshev)
    const ok = (n) => Number.isInteger(n) && n > 0;
    if (!ok(rows) || !ok(cols)) throw err('rippleDelays', 'rows and cols must be positive integers', rows + 'x' + cols);
    const f = from || mid(rows, cols);
    if (!Number.isFinite(f.r) || !Number.isFinite(f.c)) throw err('rippleDelays', 'from must be {r, c}', JSON.stringify(from));
    const d = [];
    let max = 0;
    for (let r = 0; r < rows; r++) {
      d.push([]);
      for (let c = 0; c < cols; c++) { const v = Math.max(Math.abs(r - f.r), Math.abs(c - f.c)); d[r].push(v); max = Math.max(max, v); }
    }
    const step = max > 0 ? Math.min(stepMs, maxTotalMs / max) : 0; // the step shrinks so big boards still finish in time
    return d.map((row) => row.map((v) => Math.round(v * step)));
  }
  let A = [], quiet = 0;
  const run = (e, kf, o) => { if (!quiet && !reduced()) { const a = anim(e, kf, Object.assign({ fill: 'backwards', easing: EASE.out }, o)); if (a) A.push(a); } };
  const list = (els) => [].concat(els && typeof els.length === 'number' && typeof els !== 'string' ? [...els] : els).filter((e) => e && e.classList);
  const light = Object.freeze({
    ignite(els, { step = 55, max = 560, dur = 460, from = 'scale(.55)', cls = 'is-on', delay = 0 } = {}) { // -> ms until the last one is lit
      const e = list(els), s = e.length > 1 ? Math.min(step, max / (e.length - 1)) : 0;
      e.forEach((x, k) => { x.classList.add(cls); run(x, [{ opacity: 0, transform: from }, { opacity: 1, transform: 'none' }], { duration: dur, delay: delay + k * s }); });
      return e.length ? delay + (e.length - 1) * s + dur : 0;
    },
    expose: (els, o) => light.ignite(els, Object.assign({ from: 'none', dur: 380, step: 70 }, o)), // a print developing: fade only
    douse(els, { step = 120, dur = 420, delay = 0 } = {}) { // artificial light fading out
      const e = list(els);
      style(); // .is-out
      e.forEach((x, k) => { x.classList.add('is-out'); run(x, [{ opacity: 1 }, { opacity: 0 }], { duration: dur, delay: delay + k * step, easing: 'ease-in' }); });
      return e.length ? delay + (e.length - 1) * step + dur : 0;
    },
    sweep(layer, { dur = 620, delay = 0, cls = '' } = {}) { // one band of light across the layer
      const d = doc(), b = d && layer && d.createElement('i');
      if (!b) return 0;
      b.className = 'pz-sweep ' + cls; b.setAttribute('aria-hidden', 'true'); layer.append(b);
      run(b, [{ opacity: 0, transform: 'translateX(-110%)' }, { opacity: 1, offset: 0.2 }, { opacity: 1, offset: 0.8 }, { opacity: 0, transform: 'translateX(300%)' }],
        { duration: dur, delay, easing: 'cubic-bezier(.45,.05,.35,1)' });
      return delay + dur;
    },
    stars(layer, pts, lines = [], { step = 26, max = 420 } = {}) { // pts [x, y, r] in 0..100 layer units; lines [i, j]
      const d = doc(), N = 'http://www.w3.org/2000/svg', s = d && layer && d.createElementNS(N, 'svg');
      if (!s) return 0;
      const mk = (t, a) => { const e = d.createElementNS(N, t); for (const k in a) e.setAttribute(k, a[k]); s.append(e); return e; };
      for (const [k, v] of [['viewBox', '0 0 100 100'], ['class', 'pz-stars'], ['aria-hidden', 'true']]) s.setAttribute(k, v);
      const ls = lines.map(([a, b]) => mk('line', { x1: pts[a][0], y1: pts[a][1], x2: pts[b][0], y2: pts[b][1] }));
      const ps = pts.map(([x, y, r]) => { const q = r * 0.28; return mk('path', { d: 'M' + [[0, -r], [q, -q], [r, 0], [q, q], [0, r], [-q, q], [-r, 0], [-q, -q]].map(([a, b]) => (x + a).toFixed(2) + ' ' + (y + b).toFixed(2)).join('L') + 'Z' }); });
      layer.append(s);
      const t = light.ignite(ps, { step, max, dur: 360, from: 'scale(0) rotate(-45deg)' });
      return Math.max(t, light.ignite(ls, { step: 50, max: 300, dur: 420, from: 'none', delay: t * 0.5 }));
    },
  });
  function fx(grid, rows, cols) { // the light layer over a board: one <i> per cell, aria-hidden; a new one replaces the old
    const g = grid && grid.el ? grid.el : grid, d = doc();
    if (!g || !d || !isFn(g.append)) throw err('fx', 'grid must be a Grid or an element', grid);
    style();
    const old = g.querySelector(':scope>.pz-fx'), layer = d.createElement('div'), cells = [];
    if (old) old.remove();
    layer.className = 'pz-fx'; layer.setAttribute('aria-hidden', 'true');
    for (let i = 0; i < (rows | 0) * (cols | 0); i++) cells.push(layer.appendChild(d.createElement('i')));
    g.append(layer);
    return Object.freeze({ layer, cells, clear() { A.forEach((a) => a.cancel()); A = []; cells.forEach((i) => { i.className = ''; }); layer.querySelectorAll('svg,.pz-sweep').forEach((x) => x.remove()); } });
  }
  function still(compose) { quiet++; try { return compose(light); } finally { quiet--; } } // end states, no motion (a restored solve)
  // A light moment: a held breath (120 ms), then compose(light); the promise resolves at cardAt (reduced motion: hold, and
  // nothing moves). Any tap or key finishes every event at once, resolves with true and is swallowed (it never lands on
  // Undo or the board).
  function solve(compose, { cardAt = MOTION.winPanel, hold = MOTION.winHold, breath = MOTION.winSettle } = {}) {
    if (!isFn(compose)) throw err('solve', 'compose must be a function(light)', compose);
    const red = reduced(), W = isFn(G.removeEventListener) ? G : null;
    let done, over = false, lit = false, swallowUntil = 0;
    const go = () => { if (!lit) { lit = true; try { (red ? still : (f) => f(light))(compose); } catch (e) { console.error(e); } } };
    const t1 = setTimeout(go, red ? 0 : breath);
    const eat = (e) => { e.preventDefault(); e.stopPropagation(); };
    const click = (e) => { if (Date.now() < swallowUntil) eat(e); W.removeEventListener('click', click, true); }; // the skip's own click
    const skip = (e) => { if (/^(Shift|Control|Alt|Meta)$/.test(e.key)) return; eat(e); if (!e.key) swallowUntil = Date.now() + 800; finish(true); }; // a tap's click; a key makes none
    const finish = (skipped) => {
      if (over) return;
      over = true; clearTimeout(t1); clearTimeout(t2);
      if (!lit) { quiet++; go(); quiet--; }
      if (W) {
        W.removeEventListener('pointerdown', skip, true); W.removeEventListener('keydown', skip, true);
        setTimeout(() => W.removeEventListener('click', click, true), skipped ? 800 : 0);
      }
      if (skipped) { A.forEach((a) => { try { a.finish(); } catch { /* gone */ } }); A = []; }
      done(skipped);
    };
    const t2 = setTimeout(() => finish(false), red ? hold : Math.min(MOTION.cardMax, Math.max(MOTION.winSettle, +cardAt || MOTION.winPanel)));
    if (W) { W.addEventListener('pointerdown', skip, true); W.addEventListener('keydown', skip, true); W.addEventListener('click', click, true); }
    return new Promise((ok) => { done = ok; });
  }
  // The standard win: the solve sound and buzz after the held breath, then the board lights up from the last move (or
  // the game's own compose), and the card at cardMs (at most 1200). Never after Solve or Reveal.
  function win({ cellEl, rows, cols, from, cardMs = MOTION.winPanel, compose } = {}) {
    if (cellEl && !isFn(cellEl)) throw err('win', 'cellEl must be a function(r, c)', cellEl);
    const f = cellEl ? from || mid(rows, cols) : null, d = f ? rippleDelays(rows, cols, f) : null; // bad arguments throw now
    play('solve', { delay: MOTION.winSettle });
    return solve((L) => {
      haptic([15, 60, 15, 60, 30]);
      if (compose) return compose(L);
      let g = null;
      try { g = f && cellEl(f.r, f.c).closest('.pz-grid'); } catch { /* no such cell */ }
      if (g) fx(g, rows, cols).cells.forEach((e, i) => L.ignite(e, { delay: d[Math.floor(i / cols)][i % cols] }));
    }, { cardAt: cardMs });
  }
  // The idle demo (C18): play(light) after `after` ms with no input on the page, again `again` ms later, at most
  // `times` times; any input cancels it within the same frame (its animations and its classes go), then it never returns.
  function demo(play, { after = 4500, again = 15000, times = 2, hold = 50 } = {}) { // hold: ms the lit picture stays (Lantern: 1200)
    if (!isFn(play)) throw err('demo', 'play must be a function(light) -> cleanup?', play);
    const d = doc();
    let n = 0, t = 0, mine = [], undo = null, off = false;
    const stop = () => { clearTimeout(t); mine.forEach((a) => a.cancel()); mine = []; if (isFn(undo)) try { undo(); } catch { /* game code */ } undo = null; };
    const end = () => { off = true; stop(); if (d) for (const k of EV) d.removeEventListener(k, end, true); };
    const show = () => {
      if (off || reduced() || (d && d.hidden)) return;
      const before = A.length;
      try { undo = play(light); } catch (e) { console.error(e); }
      mine = A.splice(before); n++;
      const last = Math.max(0, ...mine.map((a) => { try { const x = a.effect.getComputedTiming(); return x.endTime; } catch { return 0; } }));
      t = setTimeout(() => { stop(); if (n < times) t = setTimeout(show, again); }, last + hold);
    };
    const EV = ['pointerdown', 'keydown', 'wheel', 'touchstart'];
    if (d) for (const k of EV) d.addEventListener(k, end, { capture: true, passive: true });
    t = setTimeout(show, after);
    return Object.freeze({ stop: end, get shown() { return n; } });
  }

  // ---- idle: one watcher for the page. Input or becoming visible wakes it; loop() only asks for frames while awake.
  const idleFns = new Set();
  let idleOn = false, idleT = 0, idleMs = 3000, idleUp = false;
  function setIdle(v) {
    if (v === idleOn) return;
    idleOn = v;
    const r = doc() && doc().documentElement;
    if (r) { if (v) r.setAttribute('data-pz-idle', ''); else r.removeAttribute('data-pz-idle'); }
    idleFns.forEach((fn) => { try { fn(v); } catch (e) { console.error(e); } });
  }
  function poke() {
    clearTimeout(idleT);
    const d = doc();
    if (d && d.hidden) return setIdle(true);
    setIdle(false); idleT = setTimeout(() => setIdle(true), idleMs);
    if (idleT && idleT.unref) idleT.unref(); // node: never keeps a test process alive
  }
  function idle({ after, onChange } = {}) {
    const d = doc();
    if (after != null) { if (!(after >= 0)) throw err('idle', 'after must be ms >= 0', after, RangeError); idleMs = after; }
    if (isFn(onChange)) idleFns.add(onChange);
    if (d && !idleUp) {
      idleUp = true; style();
      for (const t of ['pointerdown', 'pointermove', 'keydown', 'wheel']) d.addEventListener(t, poke, { capture: true, passive: true });
      d.addEventListener('visibilitychange', poke);
    }
    poke();
    return Object.freeze({ get idle() { return idleOn; }, poke, off() { idleFns.delete(onChange); } });
  }
  function loop(step) {
    if (!isFn(step)) throw err('loop', 'step must be a function(dt)', step);
    if (typeof requestAnimationFrame !== 'function') return Object.freeze({ stop() {} });
    let id = 0, last = 0, on = true;
    const tick = (t) => { id = 0; if (!on || idleOn) return; const dt = last ? t - last : 0; last = t; if (step(dt) === false) return h.stop(); id = requestAnimationFrame(tick); };
    const wake = (v) => { if (!v && on && !id) { last = 0; id = requestAnimationFrame(tick); } };
    const w = idle({ onChange: wake }), h = Object.freeze({ stop() { on = false; w.off(); if (id) cancelAnimationFrame(id); id = 0; } });
    wake(idleOn);
    return h;
  }

  // ---- play timer: counts only while visible and within idleMs of the last input; frozen by complete()
  function timer({ now = () => performance.now(), idleMs = 60000 } = {}) {
    if (!isFn(now)) throw err('timer', 'now must be a function that returns ms', now); // not Date.now()
    if (typeof idleMs !== 'number' || !(idleMs > 0)) throw err('timer', 'idleMs must be a positive number', idleMs);
    let acc = 0, since = null, seen = 0, done = false, away = false; // away: start again when the page is visible
    const upto = (t) => Math.max(0, Math.min(t, seen + idleMs) - since); // idle time past idleMs is not counted
    const fold = () => { if (since != null) { acc += upto(now()); since = null; } };
    const T = {
      start() { if (!done && since == null) { if (hidden()) away = true; else since = seen = now(); } }, // a background tab waits
      pause() { fold(); away = false; },
      resume() { T.start(); },
      input() {
        if (done) return;
        if (hidden()) { away = true; return; }
        const t = now(); if (since != null && t - seen > idleMs) fold(); if (since == null) since = t; seen = t;
      },
      complete() { if (!done) { T.pause(); done = true; } return Math.round(acc); },
      elapsed: () => Math.round(acc + (since == null ? 0 : upto(now()))),
      get running() { return since != null && now() - seen <= idleMs; },
      get completed() { return done; },
      toJSON: () => ({ ms: T.elapsed(), completed: done }),
      restore(j) { acc = j && Number.isFinite(j.ms) && j.ms > 0 ? j.ms : 0; done = !!(j && j.completed); since = null; away = false; },
      dispose() { T.pause(); if (d && d.removeEventListener) d.removeEventListener('visibilitychange', vis); }, // a timer you replace
    };
    const d = doc(), vis = () => { if (hidden()) { away = away || T.running; fold(); } else if (away) { away = false; T.input(); } };
    if (d && d.addEventListener) d.addEventListener('visibilitychange', vis);
    return Object.freeze(T);
  }
  function formatTime(ms, { long = false } = {}) {
    const s = Number.isFinite(ms) && ms > 0 ? Math.floor(ms / 1000) : 0, h = Math.floor(s / 3600), m = Math.floor(s / 60) % 60, x = s % 60;
    if (long) { // '1 hour 5 seconds': zero units left out, except a lone '0 seconds'
      const T = PZ.config ? PZ.config.text('feel', TEXT) : TEXT;
      return [h, m, x].map((n, i) => (n || (i === 2 && !h && !m) ? T.unit(n, i) : '')).filter(Boolean).join(' ');
    }
    const two = (n) => String(n).padStart(2, '0');
    return h ? h + ':' + two(m) + ':' + two(x) : m + ':' + two(x);
  }

  PZ.feel = Object.freeze({ version: '0.4.1', init, play,
    haptic, MOTION, EASE, reduced, pop, shake, rippleDelays, light, fx, still, solve, win, demo, idle, loop, timer, formatTime, TEXT });
})(globalThis.PZ = globalThis.PZ || {});
/* ---- core/src/shell.js ---- */
/* PZ.shell: the house frame: a band (mark, Contents, title, hook) the board overlaps, the light meter, caption,
 * tools, a side column from 1180 px, dialogs, the result card and share text. Needs PZ.input. Contract: core/API.md §3.7.
 * API
 *   init({root, title, subtitle, hook, prefs, toolbar, settings, help: {title, body, controls, example, caption}, menu,
 *     colophon, art, on: {undo redo hint check restart new mark reset exportCode importCode}, store, timer, text}) -> {
 *     els, setTitle(t, sub), setHook(t), setMeter(p, text, spoken), setEnabled(action, on), bindHistory(h), bindStore(s),
 *     setStatus(t), say(t, p), announce(t, p), toast(t, {ms, tone}), ask(t, o) -> Promise<bool>, dialog({title, body, actions, sheet}),
 *     help(), settings(), menu(items?), win({title, kicker, line, body, stats, share, curve, link, code, next, revealed})
 *     -> Promise<'next'|'close'>, copy(text, {button}), destroy()}
 *   pure: shareText({title, number, time, moves, hints, curve, link, template}) -> {text, alt, curve}; shareCurve(v); ICONS, TEXT
 * ENGINE: games call this API; change CONFIG in the game, not this code
 */
/* Sources: research/design-system/direction-c2/DESIGN.md §4-§13 and showcase.html (the frame, card, Contents);
 *   jury-2/VERDICT.md (fixes owed, grafts); research/design/game-feel-and-ux.md §12, §15 (shareText);
 *   research/platform/probe-runtime.md (clipboard, dialogs, focus without user activation)
 */
(function (PZ) {
  'use strict';
  if (PZ.shell) return void console.warn('PZ.shell loaded twice');
  const err = (fn, what, got, E = TypeError) => new E('PZ.shell.' + fn + ': ' + what + ' (got ' + String(got) + ')');
  const isFn = (f) => typeof f === 'function', noop = () => {}, NBSP = ' ', SVG = 'http://www.w3.org/2000/svg';
  const report = (e) => { console.error('PZ.shell: a game callback threw', e); try { PZ.config.qa().errors.push(String(e && e.message || e)); } catch { /* no config */ } };
  function call(fn, ...a) { // game callbacks never break the shell; a rejected promise is reported too
    if (!isFn(fn)) return undefined;
    try { const r = fn(...a); if (r && isFn(r.then)) r.then(null, report); return r; } catch (e) { report(e); }
  }
  const qa = (p) => { try { if (PZ.config) PZ.config.qa(p); } catch { /* QA is optional */ } };
  const still = () => { try { return PZ.feel.reduced(); } catch { return true; } };

  const ROWS_TEXT = { sound: ['Sound'], motion: ['Motion', 'Auto (follow device)', 'Reduce', 'Full'],
    colors: ['Colours', 'Standard', 'High contrast (colour-blind safe)'], timer: ['Show timer'], haptics: ['Haptics'],
    checking: ['Error checking', 'Off', 'Rule conflicts', 'Wrong answers'], coords: ['Coordinates', 'Before value', 'After value', 'Off'],
    edge: ['At the board edge', 'Say "edge"', 'Play a sound', 'Nothing'], story: ['Story', 'Full', 'Short', 'Off'],
    transfer: ['Transfer progress'], reset: ['Reset progress'] };
  for (const k in ROWS_TEXT) Object.freeze(ROWS_TEXT[k]);
  const TEXT = Object.freeze({ // CONFIG.text.shell, then init's text, override any key; rows[name] = [row label, option labels...]
    toolbar: 'Game controls', panel: 'Progress and tools', ok: 'OK', cancel: 'Cancel', close: 'Close', help: 'How to play', controls: 'Controls',
    settings: 'Settings', contents: 'Contents', solved: 'Solved!', revealed: 'Solution shown', code: 'Puzzle code',
    revealedText: 'The answer is on the board. Try another puzzle whenever you like.', copied: 'Copied',
    manual: 'Press Ctrl+C (or long-press) to copy', hapticsNote: 'Works on some Android phones.',
    resetAsk: 'Reset all progress in this game? This cannot be undone.', reset: 'Reset', example: 'For example',
    actions: Object.freeze({ undo: 'Undo', redo: 'Redo', hint: 'Hint', check: 'Check', restart: 'Restart', new: 'New puzzle',
      mark: 'Mark', settings: 'Settings', help: 'Help', copy: 'Copy result', next: 'Next puzzle' }),
    rows: Object.freeze(ROWS_TEXT),
    moves: (n) => n + (n === 1 ? ' move' : ' moves'), hints: (n) => n + (n === 1 ? ' hint' : ' hints'), time: (t) => 'time ' + t,
    alt: (head, bits) => (head || 'Puzzle') + ': solved' + bits.map((b) => ', ' + b).join('') + '.',
  });
  const PATHS = { // 24x24 outlines stroked in currentColor, built with createElementNS: no icon font, no emoji
    undo: 'M9 14 4 9l5-5M4 9h11a5 5 0 0 1 0 10h-4', redo: 'm15 14 5-5-5-5m5 5H9a5 5 0 0 0 0 10h4',
    restart: 'M3 12a9 9 0 1 0 2.6-6.4L3 8M3 3v5h5', hint: 'M9 18h6m-5 3h4m1-7c.2-1 .7-1.7 1.5-2.5a6 6 0 1 0-9 0c.8.8 1.3 1.5 1.5 2.5',
    check: 'm20 6-11 11-5-5', new: 'M12 5v14M5 12h14', settings: 'M4 6h16M4 12h16M4 18h16M9 4v4m6 2v4m-8 2v4',
    help: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM9.1 9a3 3 0 0 1 5.8 1c0 2-3 3-3 3m0 4h.01', close: 'M18 6 6 18M6 6l12 12',
    copy: 'M9 9h11v11H9zM5 15H4V4h11v1', next: 'M5 12h14m-6-6 6 6-6 6', menu: 'M4 7h16M4 12h16M4 17h10', mark: 'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8z',
  };
  const ACTIONS = ['undo', 'redo', 'hint', 'check', 'restart', 'new', 'mark', 'settings', 'help'];
  const words = (o) => (PZ.config ? PZ.config.text('shell', TEXT, o) : { ...TEXT, ...o }); // API.md §2.10

  // ---- pure: share text. The shape of the solve (time, moves, hints, a light curve of progress), never its cells
  const clock = (ms, long) => PZ.feel.formatTime(ms, { long });
  const BARS = '▁▂▃▄▅▆▇█';
  function samples(v, width) { // the last sample of each time slice, scaled to the largest (or to 1)
    if (!Array.isArray(v) || !v.every(Number.isFinite)) throw err('shareCurve', 'values must be an array of finite numbers', v);
    if (!Number.isInteger(width) || width < 1 || width > 30) throw err('shareCurve', 'width must be an integer from 1 to 30', width, RangeError);
    const n = Math.min(width, v.length), hi = v.reduce((a, x) => Math.max(a, x), 1);
    return Array.from({ length: n }, (_, i) => Math.max(0, v[Math.ceil((i + 1) * v.length / n) - 1]) / hi);
  }
  const shareCurve = (v, { width = 10 } = {}) => samples(v, width).map((x) => BARS[Math.round(x * 7)]).join('');
  const TOKENS = ['title', 'number', 'time', 'moves', 'hints', 'curve', 'link'];
  function shareText(o = {}) {
    if (!o || typeof o !== 'object') throw err('shareText', 'options must be an object', o);
    const ok = (n) => Number.isFinite(n) && n >= 0, str = (v) => (v == null ? '' : String(v)), cv = Array.isArray(o.curve) ? o.curve : null, T = words();
    const v = { title: str(o.title), number: o.number == null ? '' : '#' + o.number, time: ok(o.time) ? clock(o.time) : '',
      moves: ok(o.moves) ? T.moves(o.moves) : '', hints: o.hints > 0 ? T.hints(o.hints) : '', link: str(o.link),
      curve: cv ? shareCurve(cv) : str(o.curve) };
    const tpl = o.template == null ? '{title} {number} · {time} · {moves} · {hints}\n{curve}' : String(o.template); // {link} opts in to a URL
    const text = tpl.split('\n').map((line) => { // empty tokens drop their ' · ' separator, and their line if nothing is left
      let gap = false; // lines without an empty token stay exactly as written
      const sub = line.replace(/\{(\w*)\}/g, (m, k) => { if (!TOKENS.includes(k)) throw err('shareText', 'unknown template token', m); gap = gap || !v[k]; return v[k]; });
      const out = gap ? sub.split(' · ').map((s) => s.trim()).filter(Boolean).join(' · ') : sub;
      return out || !gap ? out : null;
    }).filter((l) => l !== null).join('\n');
    const bits = [v.time && T.time(clock(o.time, true)), v.moves, v.hints].filter(Boolean);
    return { text, alt: T.alt((v.title + ' ' + v.number).trim(), bits), curve: cv ? samples(cv, 10) : [] }; // screen readers read every bar aloud
  }

  // ---- CSS through PZ.input.style ($name is var(--pz-name, a system colour)); game CSS is unlayered and always wins
  const W = '.pz-dlg[data-pz-dialog=win]', SH = '.pz-dlg:is([data-pz-dialog=win],.is-sheet)', R = '.pz-root[data-pz-density=';
  const CSS = ':where(:root){color-scheme:light dark}html,body{background:$bg;color:$ink}body{margin:0;font:16px/1.45 $font}' + // PZ.theme's blocks win (and read data-theme); without it, the OS scheme
    '.pz-root{container:pz/inline-size;min-height:100%;--pz-lap:52px;--pz-chrome:370px}.pz-shell{box-sizing:border-box;min-height:100%;max-width:1240px;' +
    'margin:0 auto;display:grid;align-content:start;padding:0 16px 8px;grid-template:"band" "stage" "lede" "meter" "cap" "tools" "ctrl" "side" "foot"/minmax(0,1fr)}' +
    '.pz-l,.pz-r,.pz-play{display:contents}' +
    // the band: full bleed; the board overlaps its foot by --pz-lap; .pz-art holds a world's motif
    '.pz-band{grid-area:band;position:relative;z-index:0;isolation:isolate;margin:0 -16px;padding:6px 16px calc(var(--pz-lap,52px) + 16px);background:$band;' +
    'color:$on-band;text-align:center;box-shadow:0 0 0 100vmax $band;clip-path:inset(0 -100vmax)}.pz-art{position:absolute;inset:0;z-index:-1;overflow:hidden;' +
    'pointer-events:none;color:$art}.pz-mast{display:flex;align-items:center;justify-content:space-between;min-height:44px}.pz-mark{display:flex;gap:7px;' +
    'align-items:center;font-weight:700;font-size:15px}.pz-head{display:flex;flex-direction:column;align-items:center}.pz-head h1{margin:0;max-width:16ch;' +
    'font:800 clamp(40px,11.5vw,84px)/.92 $font-display;font-stretch:72%;text-transform:uppercase;text-wrap:balance}.pz-sub,.pz-kick{margin:0 0 6px;' +
    'font-size:12px;font-weight:700;letter-spacing:.12em;text-transform:uppercase}.pz-sub{order:-1;margin-bottom:4px;font-weight:600}.pz-sub,.pz-hook{color:$on-band-2}.pz-hook{margin:8px auto 0;max-width:30ch;' +
    'font:italic 17px/1.35 $font-voice}.pz-band .pz-btn{color:inherit;border-color:transparent;background:none}' +
    '.pz-stage{grid-area:stage;container-type:inline-size;min-width:0;margin-top:calc(-1 * var(--pz-lap,52px));position:relative;z-index:1}' +
    '.pz-grid{--pz-fit:clamp(44px,calc((100svh - var(--pz-chrome,370px)) / var(--pz-rows,5)),76px)}.pz-lede{grid-area:lede}' +
    // the meter (light, not a score), the caption (status and toasts), tools, controls, the side column
    '.pz-meter,.pz-cap{display:flex;align-items:center;justify-content:center}.pz-meter{grid-area:meter;gap:12px;width:min(100%,34rem);margin:14px auto 0}' +
    '.pz-scale{flex:1;position:relative;height:10px;border-radius:5px;background:$well;overflow:hidden}.pz-scale::after{content:"";position:absolute;inset:0;' +
    'background:repeating-linear-gradient(90deg,#0000 0 calc(10% - 1px),$tick 0 10%)}.pz-scale>i{position:absolute;inset:0;background:$accent;transform-origin:0;' +
    'transform:scaleX(var(--pz-m,0));transition:transform .45s $ease}.pz-meter:not(.is-on) .pz-scale,.pz-root :is(.pz-lede,.pz-side,.pz-tools,.pz-ctrl,.pz-hook,.pz-sub):empty{display:none}' +
    '.pz-read{margin:0;font-weight:600;white-space:nowrap;font-variant-numeric:tabular-nums}.pz-timer{margin-left:10px;color:$ink-muted}' +
    '.pz-cap{grid-area:cap;min-height:48px;margin:6px auto 0;max-width:34rem;text-align:center;font-size:15px}' +
    '.pz-cap [hidden]{display:none}.pz-cap p{margin:0;display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:2;overflow:hidden}.pz-tools{grid-area:tools;display:flex;flex-wrap:wrap;' +
    'justify-content:center;gap:6px;margin-top:6px}.pz-tools .pz-btn{padding:0 9px}.pz-lbl{display:none}.pz-ctrl{grid-area:ctrl;min-width:0}.pz-side{grid-area:side;margin-top:20px}' +
    '.pz-foot{grid-area:foot;margin:20px 0 8px;text-align:center;font-size:14px;color:$ink-muted}.pz-foot p{margin:0}@container pz (min-width:480px){.pz-lbl{display:inline}}' +
    // buttons: the keycap travel is .is-down (PZ.input.press), the spring brings it back
    '.pz-btn{box-sizing:border-box;min-width:var(--pz-target,44px);min-height:48px;display:inline-flex;align-items:center;justify-content:center;gap:6px;' +
    'padding:0 12px;border:1px solid $line;border-radius:12px;background:$surface;color:$ink;font:inherit;font-weight:650;cursor:pointer;touch-action:manipulation;' +
    'transition:transform .42s $spring}.pz-btn.is-primary{border:0;background:$primary;color:$on-primary}.pz-btn.is-danger{border:2px solid;color:$bad}' +
    '.pz-btn[aria-pressed=true]{background:$ink;color:$bg}.pz-btn[aria-disabled]{opacity:.45;cursor:default}.pz-ico{padding:0}.pz-icon{width:24px;height:24px;' +
    'fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}.pz-btn:focus-visible,.pz-dlg :focus-visible{outline:3px solid $focus;outline-offset:2px}.pz-band .pz-btn{outline-color:$on-band}' +
    // dialogs: one 150 ms entry (opacity and an 8 px rise) on the box only; a closing box fades as a still copy (a crossfade)
    '.pz-dlg{box-sizing:border-box;width:min(30rem,calc(100% - 32px));max-height:calc(100% - 32px);overflow:auto;padding:22px;border:0;border-radius:18px;' +
    'background:$surface;color:$ink;box-shadow:0 24px 60px -20px #0008;animation:pz-in .15s $ease}@keyframes pz-in{from{opacity:0;transform:translateY(8px)}}' +
    '.pz-dlg::backdrop{background:#0a080e6b}.pz-ghost{position:fixed;margin:0;animation:none}' +
    '.pz-dlg h2{margin:0 0 12px;font:700 22px/1.2 $font-display}.pz-dlg h3{margin:16px 0 6px;font-size:1em}.pz-dlg :is(p,ul,dl,figure,fieldset){margin:0 0 12px}' +
    '.pz-acts{display:flex;flex-wrap:wrap;justify-content:flex-end;gap:8px}.pz-dlg>.pz-acts{position:sticky;bottom:-22px;margin:16px -22px -22px;padding:10px 22px 22px;background:$surface}' +
    '.pz-stats{display:flex;flex-wrap:wrap;gap:6px 22px}.pz-stats dd{margin:0;font:800 22px/1.1 $font-num;font-variant-numeric:tabular-nums}' +
    '.pz-share{display:none}.pz-dlg fieldset{border:0;padding:0}.pz-dlg legend{padding:0;font-weight:600}.pz-opt{display:flex;align-items:center;gap:12px;min-height:44px}' +
    '.pz-opt.is-switch{justify-content:space-between;font-weight:600}.pz-opt input{width:24px;height:24px;margin:0;accent-color:$band}' +
    '.pz-ta{box-sizing:border-box;width:100%;font:inherit;color:inherit;background:$bg}.pz-err{color:$bad}' +
    // the Contents (a table of contents with dotted leaders), its colophon, and the card's kicker, line and light curve
    '.pz-toc{list-style:none;padding:0}.pz-toc button{display:flex;align-items:baseline;gap:8px;width:100%;min-height:48px;padding:0;border:0;background:none;' +
    'color:inherit;font:500 17px $font;text-align:left;cursor:pointer}.pz-toc button::after{content:"";order:2;flex:1;border-bottom:2px dotted $line}' +
    '.pz-toc small{order:3;font-size:14px}.pz-toc [aria-disabled],.pz-toc small,.pz-colo,.pz-kick,.pz-note,.pz-stats dt{color:$ink-muted}.pz-colo{padding-top:10px;' +
    'border-top:1px solid $line;font-size:14px}' +
    '.pz-line{font:italic 17px/1.4 $font-voice}.pz-curve{display:block;width:100%;height:auto;margin:0 0 10px;border-radius:12px}' +
    '.pz-example{display:flex;gap:14px;align-items:center}.pz-example>:first-child{flex:none;width:96px}' +
    // phones: the card is a bottom sheet with no veil, so the solved board stays in view; wide: a side panel
    '@media (max-width:1179px){' + SH + '{width:100%;max-width:34rem;margin:auto auto 0;border-radius:20px 20px 0 0;padding:16px 18px;max-height:min(46svh,330px)}' +
    SH + '::backdrop{background:none}' + SH + '>.pz-acts{margin:10px -18px -16px;padding:8px 18px 14px;bottom:-16px}' + W + ' .pz-curve{max-height:56px}' +
    'body:has(' + W + '[open]){padding-bottom:50vh}}' + // room to scroll the band away above the sheet
    // wide (the viewport, as the card in the top layer sees it): three columns, the card a side panel
    '@media (min-width:1180px){.pz-shell{column-gap:40px;grid-template:"band band band" "l stage r" "l lede r" 1fr/minmax(0,1fr) minmax(20rem,38rem) minmax(0,1fr)}' +
    '.pz-l,.pz-r{display:flex;flex-direction:column;gap:12px;padding-top:18px;min-width:0}.pz-l{grid-area:l}.pz-r{grid-area:r}:is(.pz-r,.pz-play)>*{margin:0;justify-content:flex-start;text-align:left}' +
    '.pz-grid{--pz-fit:clamp(56px,calc((100svh - 250px) / var(--pz-rows,5)),88px)}' + W + '{margin:auto max(16px,50vw - 604px) auto auto;width:370px}' + W + '::backdrop{background:#0a080e1f}}' +
    // density (C8), chosen on every resize: compact and min give the board the height
    R + 'compact]{--pz-lap:44px}' + R + 'compact] h1{font-size:clamp(34px,10vw,56px)}' + R + 'min]{--pz-lap:36px;--pz-chrome:330px}' + R + 'min] .pz-band{padding-top:0}' +
    R + 'min] h1{font-size:clamp(28px,8.5vw,40px)}' + R + 'min] :is(.pz-sub,.pz-hook){display:none}' +
    '[data-pz-motion=reduce] *{transition-duration:0s!important;animation:none!important}' +
    '@media (forced-colors:active){.pz-band{border-bottom:1px solid}.pz-art{display:none}.pz-scale{border:1px solid}.pz-btn.is-primary{border:2px solid ButtonText}.pz-scale>i,.pz-btn[aria-pressed=true]{forced-color-adjust:none;background:Highlight;color:HighlightText}}';

  // ---- DOM helpers (called only from init, so loading stays node-safe)
  const D = () => globalThis.document;
  let seq = 0;
  const uid = () => 'pz-s' + (++seq);
  function h(tag, attrs, ...kids) { // attributes and text nodes only: core never parses HTML
    const el = D().createElement(tag);
    for (const k in attrs) if (attrs[k] != null && attrs[k] !== false) el.setAttribute(k, attrs[k] === true ? '' : attrs[k]);
    el.append(...kids.filter((k) => k != null && k !== ''));
    return el;
  }
  function svg(box, cls, parts) { // parts: [tag, {attr: value}] built with createElementNS
    const s = D().createElementNS(SVG, 'svg');
    for (const [k, v] of [['viewBox', box], ['class', cls], ['aria-hidden', 'true'], ['focusable', 'false']]) s.setAttribute(k, v);
    for (const [t, a] of parts) { const e = D().createElementNS(SVG, t); for (const k in a) e.setAttribute(k, a[k]); s.append(e); }
    return s;
  }
  const icon = (name) => svg('0 0 24 24', 'pz-icon', [['path', { d: PATHS[name] || name }]]);
  function curveSvg(c) { // the light curve in a well: the solve's shape, never its cells
    const d = 'M' + [0].concat(c).map((v, k) => k * (300 / Math.max(1, c.length)) + ' ' + (58 - v * 46).toFixed(1)).join('L');
    return svg('0 0 300 64', 'pz-curve', [['rect', { width: 300, height: 64, style: 'fill:var(--pz-well,Canvas)' }],
      ['path', { d: d + 'L300 64L0 64Z', style: 'fill:var(--pz-fill,GrayText);opacity:.35' }],
      ['path', { d, style: 'fill:none;stroke:var(--pz-ink,CanvasText);stroke-width:2.5;stroke-linejoin:round' }]]);
  }
  function btn(label, action, cls, ic) { // icon buttons keep their name in aria-label and title when the label is hidden
    const b = h('button', { type: 'button', class: 'pz-btn' + (cls ? ' ' + cls : ''), 'data-pz-action': action });
    if (ic) { b.append(icon(ic), h('span', { class: 'pz-lbl' }, label)); b.setAttribute('aria-label', label); b.title = label; } else b.textContent = label;
    return b;
  }
  function countUp(el) { // a result figure counts up from zero in 420 ms ("1:05" as a time); reduced motion: as is
    const t = el.textContent, m = /^(?:(\d+):(\d\d)|(\d+))$/.exec(t), to = m ? (m[3] ? +m[3] : m[1] * 60 + +m[2]) : 0;
    if (!m || !to || still() || typeof requestAnimationFrame !== 'function') return;
    const t0 = performance.now(), f = (now) => {
      const k = Math.min(1, (now - t0) / 420), v = Math.round(to * (1 - (1 - k) ** 3));
      el.textContent = k < 1 ? (m[3] ? String(v) : Math.floor(v / 60) + ':' + String(v % 60).padStart(2, '0')) : t;
      if (k < 1) requestAnimationFrame(f);
    };
    el.textContent = m[3] ? '0' : '0:00'; // from the first frame: never the final figure, then zero
    requestAnimationFrame(f);
  }
  const stack = []; // open dialogs, newest last. While one is modal the page behind is inert, so speech goes into it.
  const mounted = new WeakMap(); // root -> destroy() of the shell in it: a second init on that root replaces it cleanly

  function init(o = {}) {
    const doc = D();
    if (!doc || !doc.body) throw err('init', 'needs a document with a body', typeof doc);
    if (!PZ.input || !isFn(PZ.input.announce)) throw err('init', 'needs PZ.input (load input.js before shell.js)', PZ.input);
    const root = o.root == null || typeof o.root === 'string' ? doc.querySelector(o.root || '#pz-app') : o.root;
    if (!root || !isFn(root.append)) throw err('init', 'root must be an element or a selector that finds one', o.root);
    if (typeof o.title !== 'string' || !o.title) throw err('init', 'title must be a non-empty string', o.title);
    const on = o.on || {}, prefs = o.prefs || null, tx = o.text || {}, timer = o.timer || null;
    const T = words(tx);
    if (prefs && !(isFn(prefs.get) && isFn(prefs.set) && isFn(prefs.subscribe))) throw err('init', 'prefs must come from PZ.state.prefs', prefs);
    if (timer && !isFn(timer.elapsed)) throw err('init', 'timer must come from PZ.feel.timer', timer);
    if (o.help != null && (typeof o.help !== 'object' || Array.isArray(o.help) || o.help.nodeType)) throw err('init', 'help must be { title, body, controls }', o.help);
    const pref = (k, d) => { try { return prefs ? prefs.get(k) : d; } catch { return d; } };
    const tools = (o.toolbar || ['undo', 'redo', 'restart', 'settings', 'help']).map((t) => {
      if (typeof t === 'string') {
        if (!ACTIONS.includes(t)) throw err('init', 'unknown toolbar action', t, RangeError);
        if (['hint', 'check', 'new', 'mark'].includes(t) && !isFn(on[t])) throw err('init', 'toolbar "' + t + '" needs on.' + t, on[t]);
        return { action: t, label: T.actions[t], icon: t };
      }
      if (!t || !/^[a-z][\w-]*$/i.test(t.action) || typeof t.label !== 'string' || !isFn(t.run)) throw err('init', 'a custom toolbar button needs {action, label, run}', t && t.action);
      return t;
    });
    const rows = (o.settings || ['sound', 'motion', 'colors', 'timer']).slice();
    const canBuzz = typeof navigator === 'object' && navigator && isFn(navigator.vibrate) && pref('haptics', null) !== null;
    if (canBuzz && !rows.some((r) => (r && r.name || r) === 'haptics')) { // before transfer and reset, else last
      const end = rows.findIndex((r) => r === 'transfer' || r === 'reset');
      rows.splice(end < 0 ? rows.length : end, 0, 'haptics');
    }
    for (const r of rows) {
      const name = typeof r === 'string' ? r : r && r.name;
      if (typeof r === 'string' ? !Object.hasOwn(ROWS_TEXT, r) : !(r && typeof r.name === 'string' && typeof r.label === 'string')) throw err('init', 'unknown settings row', name, RangeError);
      if (r === 'transfer' && !(isFn(on.exportCode) && isFn(on.importCode))) throw err('init', 'the transfer row needs on.exportCode and on.importCode', on.exportCode);
      if (r === 'reset' && !isFn(on.reset)) throw err('init', 'the reset row needs on.reset', on.reset);
      if (prefs && r !== 'transfer' && r !== 'reset') prefs.get(name); // an unknown pref throws its TypeError now, not in a click
    }

    // ---- layout: band, stage, lede, meter, caption, tools, controls, side, footer; three columns from 1180 px
    if (mounted.has(root)) mounted.get(root)(); // init twice on one root: no leaked timer, key listener or subscriptions
    PZ.input.style('shell', CSS, doc);
    const P = (tag, part, cls, a) => h(tag, Object.assign({ 'data-pz-part': part, class: cls }, a));
    const title = P('h1', 'title'), sub = h('p', { class: 'pz-sub' }), hook = P('p', 'hook', 'pz-hook'), timerEl = P('span', 'timer', 'pz-timer', { role: 'timer' });
    const menuBtn = btn(T.contents, 'menu', 'pz-ico', 'menu'), mark = h('span', { class: 'pz-mark' }, svg('0 0 16 16', '', [
      ['rect', { x: 0.75, y: 0.75, width: 14.5, height: 14.5, rx: 3, fill: 'none', stroke: 'currentColor', 'stroke-width': 1.5 }], ['rect', { x: 8, y: 3, width: 5, height: 5, rx: 1, fill: 'currentColor' }]]), '@puzzle');
    const art = h('div', { class: 'pz-art', 'aria-hidden': 'true' });
    if (o.art && o.art.nodeType) art.append(o.art);
    const header = P('header', 'header', 'pz-band', { 'aria-label': o.title }), toolbar = P('div', 'toolbar', 'pz-tools', { role: 'group', 'aria-label': T.toolbar });
    header.append(art, h('div', { class: 'pz-mast' }, mark, menuBtn), h('div', { class: 'pz-head' }, sub, title), hook);
    const stage = P('main', 'stage', 'pz-stage'), lede = P('div', 'lede', 'pz-lede'), controls = P('div', 'controls', 'pz-ctrl'), side = P('div', 'side', 'pz-side', { role: 'complementary' });
    const status = P('p', 'status'), cap = P('p', 'toast', 'pz-toast', { hidden: true }), save = P('p', 'save'), bar = h('i'), readT = h('span'), meter = P('div', 'meter', 'pz-meter', { 'aria-label': null });
    meter.append(h('div', { class: 'pz-scale', 'aria-hidden': 'true' }, bar), h('p', { class: 'pz-read' }, readT, timerEl));
    const shellEl = h('div', { class: 'pz-shell' }, header, stage, lede, h('div', { class: 'pz-l' }, side), h('div', { class: 'pz-r' }, // landmarks round all of it
      h('div', { class: 'pz-play', role: 'region', 'aria-label': T.panel }, meter, h('div', { class: 'pz-cap' }, status, cap), toolbar, controls), h('footer', { class: 'pz-foot' }, save)));
    root.classList.add('pz-root');
    root.replaceChildren(shellEl);
    const pressed = isFn(PZ.input.press) ? PZ.input.press(doc, { selector: '.pz-btn,[data-pz-press]' }) : null; // .is-down while held
    let hist = null, unHist = noop, unStore = noop, toastT = 0;
    menuBtn.addEventListener('click', () => menu());
    for (const t of tools) {
      const b = btn(t.label, t.action, '', t.icon || (t.run ? null : t.action));
      if (t.action === 'mark') b.setAttribute('aria-pressed', 'false');
      b.addEventListener('click', () => {
        if (b.getAttribute('aria-disabled') === 'true') return; // disabled with aria-disabled, so focus is never dropped
        const a = t.action, H = hist, down = b.getAttribute('aria-pressed') === 'false';
        if (a === 'mark') b.setAttribute('aria-pressed', String(down));
        const fn = t.run || (a === 'settings' ? settings : a === 'help' ? help : a === 'mark' ? () => on.mark(down) : on[a] || (H && isFn(H[a]) ? () => H[a]() : null));
        const n = wrote, m = call(fn);
        if (typeof m === 'string' && m) { PZ.input.echo(m); if (n === wrote) setStatus(m); } // the game's own line, if it set one, stays
      });
      toolbar.append(b);
    }
    // the timer line: every 500 ms while the clock runs; it stops once the puzzle is solved and starts on the next input
    let tick = 0;
    const showTimer = () => {
      timerEl.hidden = !timer || pref('timer', true) === false; // hidden only: the timer keeps running
      const t = timerEl.hidden ? '' : clock(call(() => timer.elapsed()));
      if (timerEl.textContent !== t) timerEl.textContent = t;
      if (timer && timer.completed && tick) { clearInterval(tick); tick = 0; }
    };
    const wake = () => { if (timer && !tick && !timer.completed) tick = setInterval(showTimer, 500); };
    const unPrefs = prefs ? prefs.subscribe((k) => { if (k === 'timer') showTimer(); }) : noop;
    const onKey = (e) => { // '?' opens help, except in text fields, in dialogs, or when the board already used the key
      const t = e.target || {};
      wake();
      if (e.key !== '?' || e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey || stack.length || t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName)) return;
      e.preventDefault(); help();
    };
    doc.addEventListener('keydown', onKey);
    doc.addEventListener('pointerdown', wake, true);
    // density (C8): full, compact or min from the room the board has; wide frames are always full
    const fit = () => {
      const H = globalThis.innerHeight || 800, d = globalThis.innerWidth >= 1180 || H >= 760 ? 'full' : H >= 640 ? 'compact' : 'min';
      if (root.getAttribute('data-pz-density') !== d) root.setAttribute('data-pz-density', d);
    };
    if (isFn(globalThis.addEventListener)) globalThis.addEventListener('resize', fit);

    // ---- lines and announcements
    function say(text, p = 'polite') {
      const top = stack[stack.length - 1], t = String(text);
      if (top) top.live.textContent = top.live.textContent === t ? t + NBSP : t; // a repeat must change the DOM to be read again
      else PZ.input.announce(t, p);
    }
    let wrote = 0;
    function setStatus(t) { wrote++; status.textContent = t == null ? '' : String(t); }
    function announce(t, p) { say(t, p); setStatus(t); }
    function setTitle(t, s) { title.textContent = String(t); header.setAttribute('aria-label', String(t)); if (s !== undefined) sub.textContent = s || ''; }
    function setHook(t) { hook.textContent = t == null ? '' : String(t); }
    function setMeter(p, text, spoken) { // p 0-1 warms the board toward the glow and fills the bar; text is the reading
      const v = Math.min(1, Math.max(0, +p || 0)).toFixed(3);
      meter.classList.add('is-on'); doc.documentElement.style.setProperty('--pz-p', v); bar.style.setProperty('--pz-m', v);
      if (text != null) readT.textContent = String(text);
      if (spoken) readT.setAttribute('aria-label', String(spoken)); else readT.removeAttribute('aria-label');
    }
    function setEnabled(action, yes) {
      for (const b of toolbar.children) if (b.getAttribute('data-pz-action') === action) yes ? b.removeAttribute('aria-disabled') : b.setAttribute('aria-disabled', 'true');
    }
    function bindHistory(H) { // undo, redo and restart follow the history; __qa.moves too
      if (H && !isFn(H.subscribe)) throw err('bindHistory', 'needs a PZ.state.history', H); // before the old binding ends
      unHist(); hist = H || null;
      if (!H) return noop;
      const f = () => { setEnabled('undo', H.canUndo); setEnabled('redo', H.canRedo); setEnabled('restart', H.state !== H.initial); qa({ moves: H.moves }); wake(); };
      const u = H.subscribe(f), off = () => { u(); if (hist === H) hist = null; if (unHist === off) unHist = noop; };
      f();
      return (unHist = off);
    }
    function bindStore(S) {
      if (S && !(isFn(S.text) && isFn(S.subscribe))) throw err('bindStore', 'needs a PZ.state.store', S);
      unStore();
      if (!S) return noop;
      const f = () => { const t = call(() => S.text()); save.textContent = typeof t === 'string' ? t : ''; };
      const u = S.subscribe((ev) => { if (ev === 'status') f(); }), off = () => { u(); if (unStore === off) unStore = noop; };
      f();
      return (unStore = off);
    }
    function toast(text, { ms = 4000, tone = 'info' } = {}) { // in the caption line for ms, then the status comes back
      if (!['info', 'ok', 'warn'].includes(tone)) throw err('toast', "tone must be 'info', 'ok' or 'warn'", tone, RangeError);
      clearTimeout(toastT);
      cap.textContent = String(text); cap.setAttribute('data-tone', tone); cap.hidden = !(status.hidden = true); say(text);
      toastT = setTimeout(() => { cap.hidden = !(status.hidden = false); }, ms);
    }

    // ---- dialogs: <dialog>.showModal() (it works in the viewer: probe-runtime #36). Focus goes in and back to the opener.
    // Focus moves only after the player has acted on the page (the frame refuses focus without user activation).
    const acted = () => { const u = typeof navigator === 'object' && navigator && navigator.userActivation; return !u || u.hasBeenActive !== false; };
    function ghost(d) { // the closing box fades out as a still copy while the next one fades in: a crossfade, 120 ms
      try {
        if (still() || !d.isConnected || !isFn(d.animate)) return;
        const r = d.getBoundingClientRect(), g = h('div', { class: d.className + ' pz-ghost', 'aria-hidden': 'true', inert: true });
        g.append(...[...d.childNodes].map((n) => n.cloneNode(true)));
        g.querySelectorAll('[id]').forEach((n) => n.removeAttribute('id'));
        Object.assign(g.style, { left: r.left + 'px', top: r.top + 'px', width: r.width + 'px', height: r.height + 'px' });
        doc.body.append(g);
        g.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 120, easing: 'ease-in' }).finished.then(() => g.remove(), () => g.remove());
      } catch { /* a still frame: no crossfade */ }
    }
    function modal(kind, head, fill, dismiss = null, dismissible = true) {
      return new Promise((resolve) => {
        const id = uid(), d = h('dialog', { class: 'pz-dlg', 'data-pz-dialog': kind, 'aria-labelledby': head ? id : null }), opener = doc.activeElement;
        const x = { d, body: h('div', {}), acts: h('div', { class: 'pz-acts' }), live: h('div', { class: 'pz-sr', role: 'status' }), off: [], done };
        if (head) d.append(h('h2', { id }, String(head)));
        d.append(x.body, x.acts, x.live);
        const first = fill(x), p = (!head || kind === 'ask') && x.body.querySelector('p'); // the message labels the dialog,
        if (p) d.setAttribute(head ? 'aria-describedby' : 'aria-labelledby', p.id = uid()); // or describes it under a title
        function done(v) {
          const i = stack.indexOf(x);
          if (i < 0) return;
          stack.splice(i, 1); x.off.forEach(call); ghost(d);
          try { if (d.open && isFn(d.close)) d.close(); } catch { /* removed below anyway */ }
          d.remove();
          if (opener && opener.isConnected && isFn(opener.focus) && acted()) opener.focus();
          resolve(v === undefined ? null : v);
        }
        d.addEventListener('cancel', (e) => { e.preventDefault(); if (dismissible) done(dismiss); }); // Escape
        d.addEventListener('close', () => done(dismiss));
        doc.body.append(d); stack.push(x);
        try { d.showModal(); } catch { d.setAttribute('open', ''); } // no showModal: shown, not modal
        if (!acted()) { try { PZ.config.qa().warnings.push('PZ.shell: a ' + kind + ' dialog opened before any player action. Fix: show it inline, or after a tap.'); } catch { /* no config */ } return; }
        const f = first || x.acts.querySelector('button');
        if (f) { f.focus(); if (f.tagName === 'TEXTAREA') f.select(); }
        if (head && d.scrollTop > 0) { const t = d.firstChild; t.tabIndex = -1; t.focus(); } // long content: start at the top (APG)
      });
    }
    function fillBody(el, body) {
      if (body != null && typeof body === 'object' && body.nodeType > 0) el.append(body); // a Node
      else if (body != null) for (const s of [].concat(body)) el.append(h('p', {}, String(s)));
    }
    const closeBtn = (x, v = null, label = T.close, cls = 'is-primary') => {
      const b = btn(label, 'close', cls); b.addEventListener('click', () => x.done(v)); x.acts.append(b); return b;
    };
    function choose({ title, body, actions, dismissible = true, sheet } = {}, kind = 'custom', focus) {
      const acts = actions && actions.length ? actions : [{ label: T.close, value: null }];
      if (!Array.isArray(acts) || acts.some((a) => !a || typeof a.label !== 'string')) throw err('dialog', 'actions must be [{label, value}]', actions);
      return modal(kind, title, (x) => {
        if (sheet) x.d.classList.add('is-sheet');
        fillBody(x.body, body);
        const bs = acts.map((a) => {
          const b = btn(a.label, null, a.danger ? 'is-danger' : a.primary ? 'is-primary' : '');
          b.addEventListener('click', () => x.done('value' in a ? a.value : a.label));
          x.acts.append(b);
          return b;
        });
        return bs[focus != null ? focus : Math.max(0, acts.findIndex((a) => a.primary && !a.danger))];
      }, null, dismissible);
    }
    const dialog = (opts) => choose(opts);
    function ask(text, { title, ok = T.ok, cancel = T.cancel, danger = false } = {}) { // focus starts on the safe choice
      return choose({ title, body: String(text), actions: [{ label: cancel, value: false }, { label: ok, value: true, primary: !danger, danger }] },
        'ask', danger ? 0 : 1).then((v) => v === true);
    }
    function help() {
      const o2 = o.help || {}, ex = isFn(o2.example) ? call(o2.example) : o2.example;
      return modal('help', o2.title || T.help, (x) => {
        if (ex && ex.nodeType) x.body.append(h('figure', { class: 'pz-example' }, ex, h('figcaption', {}, h('span', { class: 'pz-kick' }, T.example), h('br'), String(o2.caption || ''))));
        fillBody(x.body, o2.body);
        if (o2.controls !== false) {
          const lines = PZ.input.helpText(o2.controls && typeof o2.controls === 'object' ? o2.controls : {});
          x.body.append(h('h3', {}, T.controls), h('ul', {}, ...lines.map((l) => h('li', {}, l))));
        }
        return closeBtn(x);
      });
    }
    function menu(items) { // the Contents: an editorial table of contents, then the colophon
      const list = items || (isFn(o.menu) ? call(o.menu) : o.menu) || [{ label: T.help, run: help }, { label: T.settings, run: settings }];
      let pick = null;
      return modal('menu', o.title, (x) => {
        let ul = null, first = null;
        for (const it of list) {
          if (!it) continue;
          if (typeof it === 'string' || it.nodeType) { x.body.append(it.nodeType ? it : h('p', { class: 'pz-toc-h' }, it)); ul = null; continue; }
          if (!ul) x.body.append(ul = h('ul', { class: 'pz-toc' }));
          const b = h('button', { type: 'button', 'aria-disabled': it.off ? 'true' : null }, h('span', {}, String(it.label)), it.note != null ? h('small', {}, String(it.note)) : null);
          b.addEventListener('click', () => { if (!it.off) { pick = it.run; x.done(null); } });
          ul.append(h('li', {}, b)); first = first || (!it.off && b);
        }
        if (o.colophon) x.body.append(h('p', { class: 'pz-colo' }, String(o.colophon)));
        const c = closeBtn(x, null, T.close, '');
        return first || c;
      }).then(() => pick && call(pick));
    }

    // ---- settings: every row writes prefs at once and follows changes made elsewhere; no theme switch (the platform owns it)
    function settings() {
      return modal('settings', T.settings, (x) => {
        const sync = [], resync = () => sync.forEach((f) => f());
        const put = (k, v) => { if (!prefs.set(k, v)) resync(); if (k === 'haptics' && v && PZ.feel) call(PZ.feel.haptic, 20); };
        for (const r of rows) {
          if (!PZ[{ story: 'story', sound: 'sound', transfer: 'codes' }[r] || 'shell']) continue; // its block is not on this page: no row
          const name = r.name || r, own = typeof r === 'object', L = own ? [r.label].concat((r.options || []).map((p) => p.label)) : [].concat(T.rows[name] || name);
          const vals = own ? r.options && r.options.map((p) => p.value) : PZ.state.ENUM[name], note = own ? r.help : name === 'haptics' && T.hapticsNote;
          const nid = note ? uid() : null;
          let el;
          if (name === 'transfer') el = PZ.codes.row({ h, btn, uid, modal, closeBtn, copy, toast, say, call, on, T, label: L[0] });
          else if (name === 'reset') {
            el = btn(L[0], 'reset', 'is-danger');
            el.addEventListener('click', () => ask(T.resetAsk, { title: L[0], ok: T.reset, danger: true }).then((yes) => { if (yes) { x.done(null); call(on.reset); } }));
          } else if (!prefs) continue;
          else if (vals) {
            el = h('fieldset', { 'aria-describedby': nid }, h('legend', {}, L[0]));
            const group = uid();
            vals.forEach((v, i) => {
              const inp = h('input', { type: 'radio', name: group, value: String(v) });
              inp.addEventListener('change', () => { if (inp.checked) put(name, v); });
              sync.push(() => { inp.checked = pref(name) === v; });
              el.append(h('label', { class: 'pz-opt' }, inp, L[i + 1] == null ? String(v) : L[i + 1]));
            });
          } else {
            const inp = h('input', { type: 'checkbox', role: 'switch', 'aria-describedby': nid });
            inp.addEventListener('change', () => put(name, inp.checked));
            sync.push(() => { inp.checked = !!pref(name); });
            el = h('label', { class: 'pz-opt is-switch' }, L[0], inp);
          }
          x.body.append(el);
          if (note) x.body.append(h('p', { class: 'pz-note', id: nid }, String(note)));
        }
        resync();
        if (prefs) x.off.push(prefs.subscribe(resync));
        closeBtn(x);
        return x.body.querySelector('input,button');
      });
    }
    // ---- the result card (C2 §9): kicker, title, the story's line, the light curve, figures that count up, Next first.
    // A bottom sheet on phones that never covers the solved board (the band scrolls away instead); a side panel when wide.
    function win(w = {}) {
      const rev = !!w.revealed, sh = rev || w.share == null ? null : typeof w.share === 'string' ? { text: w.share } : w.share;
      if (w.stats != null && !(Array.isArray(w.stats) && w.stats.every((s) => s && typeof s === 'object'))) throw err('win', 'stats must be an array of { label, value }', w.stats);
      if (w.next && !isFn(w.next.run)) throw err('win', 'next.run must be a function', w.next.run);
      if (sh && (typeof sh !== 'object' || sh.text == null)) throw err('win', 'share must be a string or shareText()\'s { text, alt }', sh);
      qa({ state: 'solved' });
      const cv = rev ? null : Array.isArray(w.curve) ? w.curve : sh && Array.isArray(sh.curve) && sh.curve.length ? sh.curve : null;
      return modal('win', w.title || (rev ? T.revealed : T.solved), (x) => {
        if (w.kicker) x.d.prepend(h('p', { class: 'pz-kick' }, String(w.kicker)));
        if (rev) x.body.append(h('p', {}, T.revealedText)); // a plain summary: no share, no celebration
        if (w.line) x.body.append(h('p', { class: 'pz-line' }, String(w.line)));
        fillBody(x.body, w.body);
        if (cv) x.body.append(curveSvg(cv));
        if (w.stats && w.stats.length) {
          const dl = h('dl', { class: 'pz-stats' }, ...w.stats.map((s) => h('div', {}, h('dt', {}, String(s.label)), h('dd', {}, String(s.value)))));
          x.body.append(dl); dl.querySelectorAll('dd').forEach(countUp);
        }
        if (w.code) x.body.append(h('p', {}, T.code + ': ', h('strong', {}, String(w.code))));
        if (sh) x.body.append(h('pre', { class: 'pz-share', 'aria-hidden': 'true' }, String(sh.text)), h('p', { class: 'pz-sr' }, String(sh.alt || sh.text)));
        let first = closeBtn(x, 'close', T.close, '');
        if (sh) {
          const b = first = btn(T.actions.copy, 'copy', '', 'copy'), t = String(sh.text), link = w.link ? String(w.link) : '';
          b.addEventListener('click', () => copy(link && !t.includes(link) ? t + '\n' + link : t, { button: b }));
          x.acts.append(b);
        }
        if (w.next) { first = closeBtn(x, 'next', String(w.next.label || T.actions.next)); first.setAttribute('data-pz-action', 'next'); }
        if (typeof requestAnimationFrame === 'function') requestAnimationFrame(() => { // a sheet takes the room under the stage (k) when that is 150 px or more,
          try { // and nothing scrolls; else the room the board leaves (room) and the band scrolls away, only as far as the board needs
            const b = stage.getBoundingClientRect(), g = (stage.querySelector('[data-pz-board]') || stage).getBoundingClientRect(), k = innerHeight - b.bottom - 8, room = k < 150 ? innerHeight - g.height - 24 : k;
            if (innerWidth < 1180 && room >= 150) x.d.style.maxHeight = 'min(46svh,330px,' + room + 'px)';
            const c = x.d.getBoundingClientRect(), dy = Math.min(b.bottom - c.top + 16, b.top - 4); // +16: 8 px gap, 8 px rise to come
            if (c.left < b.right && c.right > b.left && dy > 0) scrollBy({ top: dy, behavior: still() ? 'instant' : 'smooth' }); // never past the stage's top
          } catch { /* no layout */ }
        });
        return first;
      }, 'close').then((v) => { // the next puzzle is not solved: QA sees 'playing' before next.run builds it
        if (v === 'next' && w.next) { qa({ state: 'playing' }); call(w.next.run); }
        return v;
      });
    }
    function copy(text, { button } = {}) { // call it from the click: writeText needs the user activation
      const s = String(text);
      let p;
      try { p = Promise.resolve(navigator.clipboard.writeText(s)); } catch (e) { p = Promise.reject(e); }
      return p.then(() => 'clipboard', () => 'manual').then((how) => {
        if (how === 'manual') manual(s, button); // focus moves to the selected text, whose label says what to press
        else {
          say(T.copied);
          if (button) {
            const l = button.querySelector('.pz-lbl') || button, a = button.getAttribute('aria-label'), old = button.dataset.pzText || (button.dataset.pzText = l.textContent);
            l.textContent = T.copied; if (a) button.setAttribute('aria-label', T.copied);
            setTimeout(() => { l.textContent = old; if (a) button.setAttribute('aria-label', old); delete button.dataset.pzText; }, 2000);
          }
        }
        return how;
      });
    }
    function manual(s, button) { // a read-only textarea with the text selected: under the dialog's buttons, else in a dialog
      const at = button && button.isConnected && button.closest('.pz-acts'), id = uid(), was = at && at.nextElementSibling;
      const ta = h('textarea', { id, readonly: true, rows: 4, class: 'pz-ta' }), w = h('div', { class: 'pz-copy' }, h('label', { for: id }, T.manual), ta);
      ta.value = s;
      if (!at) return modal('custom', T.actions.copy, (x) => { x.body.append(w); closeBtn(x); return ta; });
      if (was && was.classList.contains('pz-copy')) was.remove();
      at.after(w); ta.focus(); ta.select();
    }
    function destroy() {
      clearInterval(tick); tick = 0; unHist(); unStore(); unPrefs(); clearTimeout(toastT); doc.removeEventListener('keydown', onKey); doc.removeEventListener('pointerdown', wake, true);
      if (isFn(globalThis.removeEventListener)) globalThis.removeEventListener('resize', fit);
      if (pressed) pressed.destroy();
      if (mounted.get(root) === destroy) mounted.delete(root);
      stack.slice().forEach((x) => x.done(null));
      shellEl.remove(); root.classList.remove('pz-root'); root.removeAttribute('data-pz-density');
    }

    setTitle(o.title, o.subtitle || '');
    setHook(o.hook);
    showTimer(); wake(); fit();
    if (o.store) bindStore(o.store);
    mounted.set(root, destroy);
    const els = Object.freeze({ root, header, band: header, title, hook, timer: timerEl, stage, lede, meter, toolbar, controls, side, status, save });
    return Object.freeze({ els, setTitle, setHook, setMeter, setEnabled, bindHistory, bindStore, setStatus, say, announce, toast, ask, dialog, help, settings, menu, win, copy, destroy });
  }

  PZ.shell = Object.freeze({ version: '0.3.2', init, shareText, shareCurve, ICONS: Object.freeze(Object.keys(PATHS)), TEXT });
})(globalThis.PZ = globalThis.PZ || {});
/* == END CORE == */
