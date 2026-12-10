/*! == CORE pz-core 0.2.0-pre sha256:456ed7ec285ace93 == Shared @puzzle code. Do not edit; to upgrade, replace this whole block.
 * @puzzle core 0.2.0-pre, built 2026-12-10. Modules (load order): config 0.2.0-pre, rng 0.2.0-pre, state 0.2.0-pre, theme 0.3.0-pre, input 0.2.0-pre, feel 0.3.0-pre, shell 0.2.0-pre, story 0.2.0-pre.
 * Contract: core/API.md. Each module starts with a header comment that lists its API.
 * ENGINE: games call this API; change CONFIG in the game, not this code
 * MIT, @puzzle
 */
(globalThis.PZ = globalThis.PZ || {}).coreVersion = globalThis.PZ.coreVersion || '0.2.0-pre';
/* ---- core/src/config.js ---- */
/* PZ.config: checks CONFIG/CONTENT with readable messages, shows an error overlay instead of a blank page,
 * and owns the QA page contract (window.__qa, html[data-ready], html[data-state]).
 *
 * API
 *   PZ.config.check(value, spec, {name='CONFIG', strict}) -> {ok, value, errors, warnings}  value: frozen copy, defaults filled
 *     spec = {field: rule} or one rule (it has a type). Rule keys: type (string|number|int|bool|array|object|color|any), required,
 *     default, min, max, enum, pattern, hint, items, props, unique (true|'key'), label, example,
 *     check(v, root) -> 'must ...'|undefined (runs when nothing else is wrong; the path goes in front)
 *   PZ.config.remix({content='puzzles', item, min=1, max=500, text, rules, more}) -> spec for the REMIX F3 shape:
 *     {lang, text, theme: {light, dark, radius, font, hue, ground}, rules, <content>: [{id, ...item}], story}
 *   PZ.config.load(value, spec, {name, strict, title, app, story}) -> frozen value; on errors fail() and throw STOP.
 *     With PZ.story loaded and a story in the value, check() adds story: PZ.story.check(value, opts.story); load() puts
 *     story errors in __qa.errors and plays on (a story never stops play)
 * Messages: "CONFIG.path problem. Fix: ..." or "CONFIG.path must be <what>. It is <value>." (the fix comes first)
 *   PZ.config.fail(errorsOrError, {title, app, details})   overlay before ready(), banner after; each message once
 *   PZ.config.guard(fn) -> fn()   sync, async and window errors go to fail(); STOP is swallowed
 *   PZ.config.empty(el, {title, text, action: {label, run}}) -> HTMLElement
 *   PZ.config.qa(patch) -> window.__qa ; PZ.config.ready(state = 'playing') ; STOP, TEXT, version
 *   PZ.config.near(word, list) -> ' Did you mean "x"?' or ''   the closest spelling within 2 edits
 *
 * ENGINE: games call this API; change CONFIG in the game, not this code
 */
/* Sources: core/API.md §3.1; research/engineering/qa-automation.md §3-4; procedural-theming.code.js validate();
 * research/platform/remix-architecture.md F3 and F5 (the shape and the messages); SYNTHESIS C1 and §10 row 11 */
(function (PZ) {
  'use strict';
  if (PZ.config) { console.warn('PZ.config loaded twice; keeping the first copy'); return; }
  const version = '0.2.0-pre';
  const TEXT = Object.freeze({
    heading: (title) => (title || 'This puzzle') + " couldn't start",
    lead: 'Something in its settings or code needs a fix. If you made this copy, the list below says what to change.',
    details: 'Technical details', retry: 'Try again', fresh: 'Start fresh',
    banner: 'Something went wrong. Reloading may fix it.', reload: 'Reload', dismiss: 'Dismiss',
    empty: 'Nothing to play yet', emptyText: 'Add puzzles to CONTENT at the top of the file.',
    syntax: 'This is usually a missing comma, quote or bracket near that line.',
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
  const msg = (e) => { try { return e && e.message ? (e.name ? e.name + ': ' : '') + e.message : String(e); } catch (_) { return 'Unknown error'; } };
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

  function check(value, spec, opts = {}) {
    const errors = [], warnings = [], later = [], seen = new Set(), name = opts.name ?? 'CONFIG';
    let n = 0, out;
    const err = (m) => ++n <= 50 && errors.push(m);
    const warn = (m) => (opts.strict ? err(m) : warnings.length < 50 && warnings.push(m));
    const get = (v, k, p) => { try { return v[k]; } catch (e) { err(`${p} could not be read (${msg(e)}).`); } };
    function walk(v, r, p) { // returns a clean frozen copy of v, or undefined
      const at = (p || 'The value') + (r.label ? ` (${r.label})` : ''), type = r.type || 'any';
      const t = Object.prototype.hasOwnProperty.call(TYPES, type) && TYPES[type];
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

  // ---- the REMIX F3 shape (SYNTHESIS C1). The game passes its own text, rules and content item rules; remix() adds
  // lang, theme (a world: PZ.theme), the content ids, and room for a story (checked by PZ.story, never stops play).
  function remix({ content = 'puzzles', item = {}, min = 1, max = 500, text = {}, rules = {}, more = {} } = {}) {
    const world = { type: 'object', props: {} }, any = {};
    for (const k of ['bg', 'ink', 'board', 'accent', 'line', 'fill']) world.props[k] = { type: 'color' };
    return {
      lang: { type: 'string', default: 'en', pattern: '^[a-z]{2,3}(-[A-Za-z0-9]{2,8})*$', hint: 'a language code such as "en" or "pt-BR"' },
      text: Object.keys(text).length ? { type: 'object', required: true, props: text } : { type: 'object', required: true, example: { title: 'My puzzle' } },
      theme: { type: 'object', default: {}, props: { light: world, dark: world, radius: { type: 'int', min: 0, max: 30 },
        font: { type: 'string', max: 40, pattern: '^[\\w -]*$', hint: 'a font family name such as "Fredoka", or ""' },
        hue: { type: 'number', min: 0, max: 360 }, ground: { enum: ['tint', 'white', 'field'] } } },
      rules: { type: 'object', default: {}, props: rules },
      [content]: { type: 'array', required: true, min, max, unique: 'id', items: { type: 'object', props: { id: { type: 'string', required: true,
        pattern: '^[a-z0-9-]{1,30}$', hint: 'lowercase letters, digits and dashes, 1 to 30 long', example: 'garden' }, ...item,
        beats: any, hook: any, short: any, recap: any, next: any } } },
      story: any,
      ...more,
    };
  }

  // ---- QA page contract: window.__qa, html[data-ready], html[data-state] ----
  let memo = null, live = false, failed = false, overlay = null, last = null, hooked = false, app = null, early = [];
  const logged = new Set();
  function news(list) { // each message is recorded and shown once, 100 at most, so an error thrown
    const out = [];     // on every animation frame cannot flood memory, the overlay or a screen reader
    for (const m of list) if (!logged.has(m) && logged.size < 100) { logged.add(m); out.push(m); }
    return out;
  }
  const win = () => (typeof window == 'object' && typeof document == 'object' && window ? window : null);
  function qa(patch) {
    const w = win(), base = { ready: false, state: 'loading', puzzleId: null, size: null, moves: 0, caps: {}, errors: [], warnings: [],
      version: { core: PZ.coreVersion || null, game: null, gen: null } };
    let q = w ? w.__qa : memo;
    if (!q || typeof q != 'object') { q = {}; if (w) w.__qa = q; else memo = q; }
    for (const k in base) if (!(k in q)) q[k] = base[k]; // a QA harness may set its own __qa first: keep it, add our fields
    for (const k in patch) q[k] = isObj(q[k]) && isObj(patch[k]) ? Object.assign({}, q[k], patch[k]) : patch[k];
    if (w) { const d = w.document.documentElement.dataset; d.state = q.state; if (q.ready) d.ready = '1'; else delete d.ready; }
    return q;
  }
  function ready(state = 'playing') {
    if (failed && (!overlay || overlay.isConnected)) return; // while the error overlay is up, the page stays 'error'
    failed = false; live = true; qa({ ready: true, state });
  }
  function load(value, spec, opts = {}) {
    const r = check(value, spec, opts), s = r.story;
    app = opts.app || app;
    if (r.warnings.length) { console.warn(r.warnings.join('\n')); qa().warnings.push(...r.warnings); }
    if (s && s.errors.length) { console.error(s.errors.join('\n')); qa().errors.push(...s.errors); } // story off, play on
    if (s && s.warnings.length) { console.warn(s.warnings.join('\n')); qa().warnings.push(...s.warnings); }
    if (!r.ok) { fail(r.errors, opts); throw STOP; }
    return r.value;
  }
  function guard(fn) {
    const w = win();
    last = fn;
    if (w && !hooked) { // once: copy the early trap's errors (the overlay lists them first), then route window errors to fail()
      hooked = true;
      const hint = (m) => (/SyntaxError/.test(m) && !/comma/i.test(m) ? m + ' ' + TEXT.syntax : m); // remix-architecture F5: a typo names its likely cause
      qa().errors.push(...(early = news([].concat(w.__pzErrors || []).map(String).map(hint))));
      const route = (e, x) => { if (x === STOP) e.preventDefault(); else fail(x); }; // STOP outside guard: no "Uncaught" noise
      w.addEventListener('error', (e) => /ResizeObserver loop/.test(e.message) || route(e, e.error || e.message));
      w.addEventListener('unhandledrejection', (e) => route(e, e.reason));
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
    try { if (S) S.clear(pre); else for (const k of Object.keys(localStorage)) if (k.startsWith(pre)) localStorage.removeItem(k); } catch (_) { /* blocked */ }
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
      const r = root(), ul = r.querySelector('[data-pz-fail=overlay] ul');
      if (live) { // after ready(): one banner, the game stays on screen, and focus stays where it is
        if (r.querySelector('[data-pz-fail=banner]')) return;
        const back = document.activeElement;
        const b = el('div', null, { role: 'alert', 'data-pz-fail': 'banner', class: 'pz-note' }, el('p', TEXT.banner), btn(TEXT.reload, reload));
        b.append(btn(TEXT.dismiss, () => { // a keyboard player goes back to where they were, not to <body>
          const inside = b.contains(document.activeElement);
          b.remove();
          if (inside && back && back.isConnected && back !== document.body) back.focus();
        }));
        return void r.prepend(b);
      }
      const items = early.concat(list).map((m) => el('li', m));
      early = [];
      if (ul) return void ul.append(...items);
      const h = el('h2', TEXT.heading(opts.title), { tabindex: '-1' });
      const tech = all.map((x) => x && x.stack).concat(opts.details, `PZ.config ${version}; ${navigator.userAgent}`).filter(Boolean).join('\n\n');
      const s = el('section', null, { role: 'alert', 'data-pz-fail': 'overlay', class: 'pz-note' }, h, el('p', TEXT.lead),
        el('ul', null, null, ...items), el('details', null, null, el('summary', TEXT.details), el('pre', tech)), btn(TEXT.retry, reload));
      if (app) s.append(btn(TEXT.fresh, fresh));
      r.replaceChildren(overlay = s);
      const policy = document.permissionsPolicy || document.featurePolicy; // the viewer frame refuses focus() before a click
      if (!policy || policy.allowsFeature('focus-without-user-activation') || navigator.userActivation?.isActive) h.focus();
    } catch (e) { console.error('PZ.config.fail could not draw', e); }
  }
  function empty(target, opts = {}) {
    styles();
    const box = el('section', null, { class: 'pz-note pz-empty' }, el('h2', opts.title || TEXT.empty), el('p', opts.text || TEXT.emptyText));
    if (opts.action) box.append(btn(opts.action.label, opts.action.run));
    target.replaceChildren(box);
    return box;
  }

  PZ.config = Object.freeze({ version, check, remix, load, fail, guard, empty, qa, ready, near, STOP, TEXT });
})(globalThis.PZ = globalThis.PZ || {});
/* ---- core/src/rng.js ---- */
/* PZ.rng: seeded randomness with the same output in every browser, node and time zone; daily seeds,
 * share codes, #hash routes, share links, off-thread generation. Full contract: core/API.md §3.2.
 * API
 *   create(seed) -> {seed, next, int, range, chance, pick, shuffle, sample, weighted, fork, save}
 *   restore(saved), hash(str) -> uint32, seed(gameId, gen, ...parts) -> 'id:g2:a:b', link(base, route)
 *   daily.key/number/fromNumber/seed/msToNext; code.make/parse/format/toInt/fromInt
 *   route.parse/format/get/set/clear/subscribe/RESERVED/MAX (payload <= 120 chars, else null); offThread(fn, input, opts) -> Promise & {cancel}
 * ENGINE: games call this API; change CONFIG in the game, not this code
 */
/* Sources: research/engineering/html5-puzzle-engineering.code.js + .dom.js; research/platform/probe-runtime.md §5-6 */
(function (PZ) {
  'use strict';
  if (PZ.rng) { console.warn('PZ.rng loaded twice; keeping the first copy'); return; }
  const err = (fn, what, got, T = RangeError) => new T('PZ.rng.' + fn + ': ' + what + ' (got ' + String(got) + ')');
  const isInt = Number.isInteger;
  const report = (x) => { console.error(x); try { PZ.config.qa().errors.push(String(x)); } catch (e) { /* no config */ } };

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

  // Share codes: Crockford base32 (no I, L, O, U) + a check char = sum(value * (2i + 1)) mod 32.
  // Odd weights are invertible mod 32, so every single-character typo is caught.
  const A = '0123456789ABCDEFGHJKMNPQRSTVWXYZ', lenOk = (n) => isInt(n) && n >= 2 && n <= 10;
  const check = (body) => A[[...body].reduce((s, ch, i) => s + A.indexOf(ch) * (2 * i + 1), 0) % 32];
  let lcg = 0;
  function rand5() { // unseeded: crypto, else an LCG seeded from the clock; never Math.random
    try { return crypto.getRandomValues(new Uint32Array(1))[0] >>> 27; } catch (e) {
      return (lcg = Math.imul(lcg || (globalThis.performance || Date).now() * 1e3 | 1, 1664525) + 1013904223 >>> 0) >>> 27;
    }
  }
  const code = Object.freeze({
    make(len = 6) {
      if (!lenOk(len)) throw err('code.make', 'len must be 2 to 10', len);
      let b = '';
      while (b.length < len - 1) b += A[rand5()];
      return b + check(b);
    },
    parse(text, len) { // drops spaces and hyphens; ASCII a-z only to upper ('ß' is 'SS'); O -> 0, I/L -> 1
      if (len != null && !lenOk(len)) throw err('code.parse', 'len must be 2 to 10', len);
      const t = String(text ?? '').replace(/[\s-]/g, '').replace(/[a-z]/g, (ch) => ch.toUpperCase())
        .replace(/O/g, '0').replace(/[IL]/g, '1');
      const reason = !t ? 'empty'
        : [...t].some((ch) => !A.includes(ch)) ? 'chars'
        : (len == null ? !lenOk(t.length) : t.length !== len) ? 'length'
        : check(t.slice(0, -1)) !== t.slice(-1) ? 'check' : null;
      return { ok: !reason, code: reason ? null : t, reason };
    },
    format(c, group = 3) { // 'K7M2QX' -> 'K7M-2QX'
      if (typeof c !== 'string') throw err('code.format', 'code must be a string', c, TypeError);
      if (!(isInt(group) && group > 0)) throw err('code.format', 'group must be an integer above 0', group);
      return (c.match(RegExp('.{1,' + group + '}', 'g')) || []).join('-');
    },
    toInt(c) { const p = code.parse(c); return p.ok ? [...p.code.slice(0, -1)].reduce((n, ch) => n * 32 + A.indexOf(ch), 0) : null; },
    fromInt(n, len = 6) {
      if (!lenOk(len) || !(isInt(n) && n >= 0 && n < 32 ** (len - 1))) throw err('code.fromInt', 'need 0 <= n < 32^(len-1)', n);
      let b = '';
      for (let i = 1; i < len; i++, n = Math.floor(n / 32)) b = A[n % 32] + b;
      return b + check(b);
    },
  });

  // Routes: only a plain #name survives the viewer: letters, digits, single hyphens, and a name claude.ai does not
  // reserve. The viewer drops a hash over 128 characters (probe-runtime §5; emulator-qa §5); a payload over MAX = 120
  // is refused with null, so the caller falls back to a text code (SYNTHESIS C4). The first segment is the name:
  // '#p-K7M2QX' -> {name: 'p', arg: 'K7M2QX'}.
  const RESERVED = Object.freeze(['settings', 'sidebar', 'customize', 'upgrade', 'downloads', 'comment']), MAX = 120;
  function parse(hash) {
    const raw = String(hash ?? '').replace(/^#/, ''), [name, ...arg] = raw.split('-');
    const ok = raw.length <= MAX && /^[a-z0-9]+(-[a-z0-9]+)*$/i.test(raw) && !RESERVED.includes(name.toLowerCase());
    return ok ? { name, arg: arg.join('-'), raw } : null;
  }
  function format(name, arg) {
    if (typeof name !== 'string' && typeof name !== 'number') return null; // never '#undefined'
    const h = '#' + name + (arg == null || arg === '' ? '' : '-' + arg), p = parse(h);
    return p && p.name === String(name) ? h : null;
  }
  const loc = () => typeof location !== 'undefined', echoes = [], subs = new Set();
  const listen = () => typeof addEventListener === 'function' && addEventListener('hashchange', onHash);
  function onHash(e) { // our own set() comes back as an echo: skip it once
    const h = (/#.+/.exec(e.newURL || location.href) || [''])[0], i = echoes.indexOf(h);
    if (i >= 0) return void echoes.splice(i, 1);
    subs.forEach((fn) => { try { fn(parse(h)); } catch (x) { report(x); } });
  }
  function go(h) { try { listen(); echoes.push(h); location.hash = h; return true; } catch (e) { echoes.pop(); return false; } }
  const route = Object.freeze({
    RESERVED, MAX, parse, format,
    get: () => loc() ? parse(location.hash) : null,
    set(name, arg) { const h = format(name, arg); return !!h && loc() && (location.hash === h || go(h)); }, // adds a history entry
    clear() { if (loc() && location.hash) go(''); },
    subscribe(fn) {
      if (typeof fn !== 'function') throw err('route.subscribe', 'fn must be a function', fn, TypeError);
      listen(); subs.add(fn);
      return () => { subs.delete(fn); };
    },
  });
  function link(base, r) { // base is CONFIG.shareUrl: the frame cannot know its public URL
    const p = typeof r === 'string' ? parse(r) : r ? parse(format(r.name, r.arg)) : null;
    try { const u = new URL(base); u.hash = ''; return p && u.protocol === 'https:' ? u.href + '#' + p.raw : null; } catch (e) { return null; }
  }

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
      try { if (useW) w = new Worker(url = URL.createObjectURL(new Blob([src], { type: 'text/javascript' }))); } catch (x) { stop(); }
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
  PZ.rng = Object.freeze({ version: '0.2.0-pre', create, restore, hash, seed, daily, code, route, link, offThread });
})(globalThis.PZ = globalThis.PZ || {});
/* ---- core/src/state.js ---- */
/* PZ.state: everything that remembers. Undo/redo with strokes, saves (account, device, memory) that never throw,
 * migrations, boot order, the prefs settings bus, transfer codes, streaks, cell encodings. Contract: core/API.md §3.3.
 * API
 *   history(apply, initial, {limit=1000, freeze}) -> {state, initial, canUndo, canRedo, inStroke, moves, last, dispatch,
 *     beginStroke, endStroke, cancelStroke, undo, redo, restart, reset, log, redoLog, replay(acts, redo), subscribe}
 *   store({app, slot='save', version=1, migrations, account=false, delayMs=600, text}) -> {info, text(), load(), save(data),
 *     flush(), clear(), connect({timeoutMs=15000}), subscribe(fn('status'|'remote', payload))}
 *   boot({store, start(data, source), snapshot, isPristine, connect}) -> {source, status}
 *   PREFS, prefs(app, defaults) -> {get, set, all, reset, subscribe}; storage {ok, get, set, remove, keys, clear}
 *   migrate(env, {app, version, migrations}); exportCode(data, {app, version}); importCode(code, opts) -> {ok, data, reason}
 *   streak(record, dayNo, {look, ...}) -> {record, event, played: days played in the last 30}; cells.encode/decode/rle/unrle; freeze(obj); TEXT, version
 * ENGINE: games call this API; change CONFIG in the game, not this code
 */
/* Sources: research/engineering/html5-puzzle-engineering.code.js + .dom.js; research/platform/probe-persistence.md §4-6;
 *   research/design/game-feel-and-ux.ux.js (updateStreak)
 */
(function (PZ) {
  'use strict';
  if (PZ.state) { console.warn('PZ.state loaded twice; keeping the first copy'); return; }
  const G = globalThis, isObj = (v) => !!v && typeof v == 'object' && !Array.isArray(v), plain = (v) => JSON.parse(JSON.stringify(v));
  const err = (fn, what, got, T = TypeError) => new T('PZ.state.' + fn + ': ' + what + ' (got ' + String(got) + ')');
  const report = (x) => { console.error(x); try { PZ.config.qa().errors.push(String(x)); } catch (e) { /* no config */ } };
  const on = (t, ev, fn) => { if (t && typeof t.addEventListener == 'function') t.addEventListener(ev, fn); };
  const checkApp = (fn, app) => { if (typeof app != 'string' || !/^[a-z0-9-]{2,32}$/.test(app)) throw err(fn, 'app must match /^[a-z0-9-]{2,32}$/', app); };
  function hub() { // a subscriber that throws is reported; the others still run
    const fns = new Set(), queue = [];
    let busy = false;
    return {
      sub(fn) { // the wrapper lets one function subscribe twice and unsubscribe each separately
        if (typeof fn != 'function') throw err('subscribe', 'fn must be a function', fn);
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
    if (typeof apply != 'function') throw err('history', 'apply must be a function', apply);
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
    try { const s = G.localStorage; s.setItem('__pz_probe__', '1'); s.removeItem('__pz_probe__'); real = s; } catch (e) { /* blocked */ }
    return real;
  };
  const storage = Object.freeze({
    get ok() { return !!ls(); },
    get(k) { // a value kept in memory (storage blocked, or the write failed) is newer than the device copy
      if (mem.has(k)) return mem.get(k);
      const s = ls(); if (s) try { return s.getItem(k); } catch (e) { /* blocked */ }
      return null;
    },
    set(k, v) { // false: kept in memory only (blocked, or QuotaExceededError)
      v = String(v); const s = ls(); if (s) try { s.setItem(k, v); mem.delete(k); return true; } catch (e) { /* quota */ }
      mem.set(k, v); return false;
    },
    remove(k) { mem.delete(k); const s = ls(); if (s) try { s.removeItem(k); } catch (e) { return false; } return true; },
    keys(prefix = '') {
      const out = new Set(mem.keys()), s = ls();
      if (s) try { for (let i = 0; i < s.length; i++) out.add(s.key(i)); } catch (e) { /* blocked */ }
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
      try { data = migrations[v](v === env.v ? plain(data) : data); if (data === undefined) throw 0; } catch (e) { return no('threw@' + v, env.v); }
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
  const rid = () => { try { return G.crypto.getRandomValues(new Uint32Array(1))[0].toString(36); } catch (e) { return Date.now().toString(36); } };
  const bytes = (s) => (typeof TextEncoder == 'function' ? new TextEncoder().encode(s).length : s.length * 3);

  function store({ app, slot = 'save', version = 1, migrations = {}, account = false, delayMs = 600, text } = {}) {
    checkApp('store', app);
    if (!/^[a-z0-9-]{1,32}$/.test(slot)) throw err('store', 'slot must match /^[a-z0-9-]{1,32}$/', slot);
    if (!Number.isInteger(version) || version < 1) throw err('store', 'version must be a whole number, 1 or more', version, RangeError);
    const key = 'pz.' + app + '.' + slot, spec = { app, version, migrations }, T = { ...TEXT, ...text }, h = hub(), sid = rid();
    const local = () => (storage.ok ? 'device' : 'memory');
    const info = { mode: local(), reason: storage.ok ? '' : 'storage-blocked', canSubmit: false, uid: null };
    // seen: newest savedAt from any copy; last/lastAt: this device's envelope and its savedAt; lastData: its data as JSON
    let seen = 0, lastAt = 0, lastData = null, last = null, n = 0, newer = false, dirty = false, cloud = null, unwatch = null;
    let pending = null, timer = 0, chain = Promise.resolve(), opening = null, retriedRead = false, retriedWrite = false;
    const copy = () => Object.freeze({ ...info });
    const caps = () => { try { PZ.config.qa({ caps: { save: info.mode, storage: storage.ok } }); } catch (e) { /* no config */ } };
    function note(mode, reason, extra) {
      const before = JSON.stringify(info);
      Object.assign(info, { mode, reason, canSubmit: mode === 'account' }, extra);
      if (JSON.stringify(info) !== before) { caps(); h.emit('status', copy()); }
    }
    const drop = () => { cloud = null; try { if (unwatch) unwatch(); } catch (e) { /* gone */ } unwatch = null; };
    function consider(env, source) { // a copy from another tab, the account or the hot hand-off: emit it when newer
      try { env = plain(env); } catch (e) { return false; } // the game gets plain data it may change (db data is frozen)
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
      try { env = raw == null ? null : JSON.parse(raw); } catch (e) { env = 'corrupt'; }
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
      if (cloud) try { await withTimeout(cloud.delete(), 15000); } catch (e) { /* stale account copy; the next save replaces it */ }
    }
    async function reach() { // capability, identity, permission, then the account copy
      const c = G.claude;
      if (!c || typeof c.use != 'function') return { reason: 'no-db' };
      const [user, db] = await Promise.all([c.use('user'), c.use('db')]);
      if (!db) return { reason: 'no-db' };
      const uid = user && typeof user.id == 'function' ? await user.id() : null;
      if (!uid) return { reason: 'no-user' };
      const can = typeof user.can == 'function' ? await user.can('data.write') : null; // null = unknown: a refused write decides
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
      } catch (e) { /* no live updates */ }
      return copy();
    }
    function connect({ timeoutMs = 15000 } = {}) {
      if (!account || newer || cloud) return Promise.resolve(copy());
      return opening || (opening = open(timeoutMs).finally(() => { opening = null; }));
    }
    on(G, 'pagehide', flush);
    on(G.document, 'visibilitychange', () => { if (G.document.visibilityState === 'hidden') flush(); });
    on(G, 'storage', (e) => { if (e.key === key && e.newValue) try { consider(JSON.parse(e.newValue), 'tab'); } catch (x) { /* not JSON */ } });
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
    if (typeof start != 'function') throw err('boot', 'start must be a function', start);
    const r = store.load();
    let source = isLoaded(r.status) ? 'save' : 'fresh';
    if (source === 'save') try { start(r.data, source); } catch (e) { report(e); s.bad(); source = 'fresh'; } // save breaks start: back it up
    if (source === 'fresh') start(null, source);
    s.clean();
    const pristine = () => { try { return !s.dirty() && !!isPristine(); } catch (e) { report(e); return false; } };
    if (s.unboot) s.unboot(); // booting the same store again replaces the earlier boot
    s.unboot = store.subscribe((ev, p) => { if (ev === 'remote' && pristine()) try { start(p.data, p.source); s.clean(); } catch (e) { report(e); } });
    const hot = G.claude && G.claude.hot;
    if (hot && typeof snapshot == 'function' && typeof hot.snapshot == 'function') {
      try { hot.snapshot(() => { try { return s.wrap(snapshot()); } catch (e) { report(e); return {}; } }); } catch (e) { report(e); }
    }
    if (hot) try { if (typeof hot.ready == 'function') hot.ready((d) => s.offer(d, 'hot')); else s.offer(hot.data, 'hot'); } catch (e) { report(e); }
    if (connect) store.connect();
    return { source, status: r.status };
  }

  // ---- prefs: one settings bus for every module (API.md §2.6); unknown names throw, bad values are refused ----
  const PREFS = Object.freeze({ sound: true, volume: 0.7, haptics: false, motion: 'auto', colors: 'standard', timer: true,
    checking: 'rules', coords: 'after', edge: 'speech', story: 'full' });
  const ENUM = { motion: ['auto', 'reduce', 'full'], colors: ['standard', 'contrast'], checking: ['off', 'rules', 'answer'],
    coords: ['before', 'after', 'none'], edge: ['speech', 'sound', 'none'], story: ['full', 'short', 'off'] };
  function prefs(app, defaults = PREFS) {
    checkApp('prefs', app);
    if (!isObj(defaults)) throw err('prefs', 'defaults must be an object', defaults);
    const key = 'pz.' + app + '.prefs', def = { ...defaults }, h = hub();
    const valid = (k, v) => typeof v == typeof def[k] && (!ENUM[k] || ENUM[k].includes(v)) &&
      (typeof v != 'number' || (Number.isFinite(v) && (k !== 'volume' || (v >= 0 && v <= 1))));
    const read = () => {
      const out = { ...def };
      try {
        const o = JSON.parse(storage.get(key));
        if (o && o.v === 1 && isObj(o.values)) for (const k in def) if (valid(k, o.values[k])) out[k] = o.values[k];
      } catch (e) { /* corrupt: defaults */ }
      return out;
    };
    let vals = read();
    const known = (fn, k) => { if (!Object.prototype.hasOwnProperty.call(def, k)) throw err('prefs.' + fn, 'unknown setting', k); };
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

  // ---- transfer codes: storage is partitioned per site and view-tier viewers can't write an account ----
  const fnv = (s) => { let x = 0x811c9dc5; for (let i = 0; i < s.length; i++) x = Math.imul(x ^ s.charCodeAt(i), 16777619); return (x >>> 0).toString(36); };
  function exportCode(data, { app, version = 1 } = {}) {
    checkApp('exportCode', app);
    let bin = '';
    for (const b of new TextEncoder().encode(JSON.stringify({ app, v: version, data }))) bin += String.fromCharCode(b);
    const body = 'PZ1.' + app + '.' + btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
    return body + '.' + fnv(body);
  }
  function importCode(code, { app, version = 1, migrations = {} } = {}) {
    checkApp('importCode', app);
    const fail = (reason) => ({ ok: false, data: null, reason });
    const m = /^PZ1\.([a-z0-9-]{2,32})\.([\w-]+)\.([0-9a-z]+)$/.exec(String(code).replace(/\s+/g, ''));
    if (!m) return fail('format');
    if (fnv('PZ1.' + m[1] + '.' + m[2]) !== m[3]) return fail('checksum');
    if (m[1] !== app) return fail('foreign');
    let env;
    try {
      const bin = atob(m[2].replace(/-/g, '+').replace(/_/g, '/'));
      env = JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(Uint8Array.from(bin, (c) => c.charCodeAt(0))));
    } catch (e) { return fail('corrupt'); }
    const r = migrate(env, { app, version, migrations });
    return isLoaded(r.status) ? { ok: true, data: r.data, reason: '' } : fail(r.status === 'empty' ? 'corrupt' : r.status);
  }

  // ---- streak over day numbers (PZ.rng.daily.number). The headline is `played`, the days played in the last 30
  // (SYNTHESIS C5, PSY): "You have played 12 of the last 30 days." current/best/freezes/repair are for games that opt
  // in to a run count; "broken" is an event name, never copy: no "streak lost" anywhere. look: true only counts.
  const inLast30 = (days, d) => days.filter((x) => x > d - 30 && x <= d);
  function streak(record, dayNo, { maxFreezes = 2, earnFreezeEvery = 7, repairDays = 0, look = false } = {}) {
    if (!Number.isInteger(dayNo)) throw err('streak', 'dayNo must be a whole number', dayNo);
    const r = { current: 0, best: 0, last: null, freezes: 0, earned: 0, repair: null, ...record };
    if (r.repair) r.repair = { ...r.repair };
    r.days = Array.isArray(r.days) ? r.days.filter(Number.isInteger) // a v0.1 record: its current run, at most 30 days
      : r.last == null ? [] : Array.from({ length: Math.min(r.current, 30) }, (_, i) => r.last - Math.min(r.current, 30) + 1 + i);
    const out = (event) => ({ record: r, event, played: inLast30(r.days, dayNo).length });
    if (look || r.last === dayNo) return out(look ? 'look' : 'already');
    if (r.last != null && dayNo < r.last) return out('past'); // the clock went back: ignore
    let event = 'extend';
    const missed = r.last == null ? -1 : dayNo - r.last - 1;
    if (missed < 0) { r.current = 1; event = 'start'; } else if (missed === 0) r.current++;
    else if (missed <= r.freezes) { r.freezes -= missed; r.current++; event = 'frozen'; } else {
      r.repair = repairDays > 0 && r.current > 1 ? { from: r.current, days: 0 } : null; // a new break cancels an older repair
      r.current = 1; r.earned = 0; event = 'broken';
    }
    if (r.repair && ++r.repair.days >= repairDays && event !== 'broken') {
      r.current = r.repair.from + r.repair.days; r.repair = null; event = 'repaired';
    }
    if (earnFreezeEvery > 0 && ++r.earned >= earnFreezeEvery) { r.earned = 0; r.freezes = Math.min(maxFreezes, r.freezes + 1); }
    r.best = Math.max(r.best, r.current); r.last = dayNo; r.days = inLast30([...r.days, dayNo], dayNo);
    return out(event);
  }

  // ---- cell encodings: one base-36 character per cell (values 0..35), run-length on top ----
  const B36 = '0123456789abcdefghijklmnopqrstuvwxyz';
  const cells = Object.freeze({
    encode: (values) => Array.from(values, (v) => {
      if (!(Number.isInteger(v) && v >= 0 && v < 36)) throw err('cells.encode', 'values must be whole numbers 0 to 35', v, RangeError);
      return B36[v];
    }).join(''),
    decode(s, length) {
      if (typeof s != 'string' || (length != null && s.length !== length)) throw err('cells.decode', 'need a string of length ' + length, s, RangeError);
      return Array.from(s, (ch) => { const v = B36.indexOf(ch); if (v < 0) throw err('cells.decode', 'not a cell character', ch, RangeError); return v; });
    },
    rle(s) { // 'aaab' -> 'a3.b1.'
      if (typeof s != 'string' || s.includes('.')) throw err('cells.rle', "need a string without '.'", s, RangeError);
      let out = '';
      for (let i = 0, j; i < s.length; i = j) { for (j = i; s[j] === s[i]; j++); out += s[i] + (j - i).toString(36) + '.'; }
      return out;
    },
    unrle(s) { // at most 1e6 characters out, so a hostile code can't exhaust memory
      let out = '';
      for (const part of String(s).split('.')) {
        if (!part) continue;
        const count = part.slice(1), k = parseInt(count, 36);
        if (!/^[0-9a-z]+$/.test(count) || !(k > 0) || out.length + k > 1e6) throw err('cells.unrle', 'bad run', part, RangeError);
        out += part[0].repeat(k);
      }
      return out;
    },
  });

  PZ.state = Object.freeze({ version: '0.2.0-pre', TEXT, PREFS, history, store, boot, prefs, storage, migrate, exportCode, importCode,
    streak, cells, freeze });
})(globalThis.PZ = globalThis.PZ || {});
/* ---- core/src/theme.js ---- */
/* PZ.theme: accessible light/dark palettes from a seed, a hue or a small world of colours (CONFIG.theme), as --pz-*
 * tokens in @layer pz. Made in OKLCH, judged on the final hex. The mode follows the platform's data-theme, then
 * prefers-color-scheme; no in-page theme switch. Contract: core/API.md §3.4; token table and audit rules §2.7.
 * API
 *   init({prefs, seed, hue, ground, pieces, regions, theme, tokens}) -> {palette, mode, notes}
 *     theme = CONFIG.theme: {hue, ground, light: World, dark: World, radius: 0-30, font}; sets html data-pz-*
 *     World = {bg, ink, board, accent, line, fill?} as '#rrggbb' or 'oklch(L C h)'; every other token is derived and
 *     every §2.7 pair solved; a world colour that fails moves in lightness only, and notes tell the owner (console and
 *     __qa.warnings, never the page)
 *   palette({seed, hue, ground, pieces, regions, world}) -> {seed, hue, light, dark, contrast, audit, notes}   pure
 *   css(palette) -> string; mode() -> 'light'|'dark'; color(name, mode?) -> hex; tokens(mode?) -> {name: hex}
 *   reducedMotion() -> bool; subscribe(fn({mode, colors, motion})) -> unsubscribe; TOKENS
 *   pure: contrast(a, b), oklch(L, C, h), deltaE(a, b), onColor(fill, {hue, target}), audit(tokens) -> {ok, failures}
 * Game CSS is unlayered and wins over @layer pz: restyle there, and set --pz-dur/--pz-dur-fast only inside
 * :root:not([data-pz-motion=reduce]), or reduced motion stops working.
 * ENGINE: games call this API; change CONFIG in the game, not this code
 */
/* Sources: research/design/procedural-theming.code.js, visual-art-direction.kit.js; research/platform/probe-runtime.md;
 * the world input and its hostile cases: research/design-system/jury/VERDICT.md (remix safety), SYNTHESIS C2 and C9 */
(function (PZ) {
  'use strict';
  if (PZ.theme) { console.warn('PZ.theme loaded twice; keeping the first copy'); return; }
  const err = (fn, what, got, T = TypeError) => new T('PZ.theme.' + fn + ': ' + what + ' (got ' + String(got) + ')');
  const cl = (x) => (x < 0 ? 0 : x > 1 ? 1 : x);
  const note = (list, x) => { console[list === 'errors' ? 'error' : 'warn'](x); try { PZ.config.qa()[list].push(String(x)); } catch (e) { /* no config */ } };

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

  // ---- the audit contract (API.md §2.7) as 'token need backgrounds'. region-* means every region; on-piece-N pairs
  // with piece-N. The solver reads the same table, so the generator and the audit can't drift apart.
  const STATES = 'cell cell-alt sel peer same'; // every cell fill a value, a pencil mark or a conflict digit can sit on
  const RULES = ['ink 7 bg surface board ' + STATES + ' region-*', 'ink-muted 4.5 bg surface board ' + STATES,
    'edge 3 bg surface', 'on-primary 4.5 primary', 'on-accent 4.5 accent', 'accent-text 4.5 bg surface', 'focus 3 bg surface board cell',
    'grid 3 board cell-alt', 'grid-strong 3 board cell', 'entry 4.5 ' + STATES, 'fill 3 board cell',
    'on-fill 4.5 fill', 'sel-ring 3 sel cell', 'ok 4.5 bg surface cell', 'warn 4.5 bg surface cell',
    'bad 4.5 bg surface ' + STATES, 'piece-edge 3 board cell', 'on-piece-* 4.5 piece-*'].map((r) => r.split(' '));
  const Q = { pieces: 0.1, cvd: 0.04, regions: 0.03 }; // deltaEOK floors: pieces, pieces under CVD, adjacent regions
  const many = (t, p) => Object.keys(t).filter((k) => k.startsWith(p) && /^\d+$/.test(k.slice(p.length)));
  const bgs = (bg, t, n) => bg.flatMap((b) => (!b.endsWith('*') ? [b] : n ? [b.replace('*', n)] : many(t, b.slice(0, -1))));
  function audit(tokens) {
    const t = flat(tokens), failures = [];
    const fail = (pair, x, need) => { if (x < need) failures.push({ pair, ratio: Math.floor(x * 1000) / 1000, need }); };
    for (const [fg, need, ...bg] of RULES) {
      const per = fg.endsWith('*');
      for (const f of per ? many(t, fg.slice(0, -1)) : [fg]) {
        for (const b of bgs(bg, t, per && f.slice(fg.length - 1))) fail(f + '/' + b, t[f] && t[b] ? contrast(t[f], t[b]) : 0, +need);
      }
    }
    const ps = many(t, 'piece-').map((k) => t[k]);
    fail('pieces', minDE(ps), Q.pieces); fail('pieces protan', minDE(ps, CVD.protan), Q.cvd); fail('pieces deutan', minDE(ps, CVD.deutan), Q.cvd);
    // every pair of regions, by number (SYNTHESIS C9): a graph colouring can put any two tints side by side
    const rs = many(t, 'region-').sort((a, b) => a.slice(7) - b.slice(7));
    rs.forEach((a, j) => rs.slice(j + 1).forEach((b) => fail(a + '/' + b, deltaE(t[a], t[b]), Q.regions)));
    return { ok: !failures.length, failures };
  }

  // ---- the generator. A token with a rule walks OKLCH lightness in 0.005 steps until rule + 0.02 holds on the final
  // hex of every background. Steps and margin keep a last-digit maths difference between engines from flipping a hex.
  const STEP = 0.005, MARGIN = 0.02;
  function solve(L0, C, h, dir, against, need) { // dir -1 walks darker, +1 lighter
    for (let j = 0; j <= 200; j++) {
      const L = L0 + dir * j * STEP; if (L < 0 || L > 1) break;
      const x = oklch(L, C, h); if (against.every((b) => contrast(x, b) >= need + MARGIN)) return x;
    }
    return dir < 0 ? '#000000' : '#ffffff';
  }
  function onColor(fill, { hue = 0, target = 4.5 } = {}) { // tinted near-white, near-black, white, black; the last two always give 4.58+
    for (const c of [oklch(0.985, 0.01, hue), oklch(0.2, 0.02, hue), '#ffffff', '#000000']) if (contrast(c, fill) >= target + MARGIN) return c;
    return contrast('#ffffff', fill) >= contrast('#000000', fill) ? '#ffffff' : '#000000';
  }
  const TOL = ['#4477aa', '#ee6677', '#228833', '#ccbb44', '#66ccee', '#aa3377']; // Paul Tol "bright" without grey
  const OKABE = ['#e69f00', '#56b4e9', '#009e73', '#f0e442', '#0072b2', '#d55e00']; // Okabe–Ito without reddish purple
  const GROUND = { tint: [0.965, 0.02, 0.2, 0.022], white: [1, 0, 0.17, 0.012], field: [0.885, 0.065, 0.245, 0.045] }; // bg L, C: light, dark
  const near = (a, b) => Math.abs(((a - b + 540) % 360) - 180) < 50;
  function build(D, h, ha, ground, pieces, regions, st) { // one mode; h main hue, ha accent hue, st = [ok, warn, bad] hues
    const t = {}, dir = D ? 1 : -1, g = GROUND[ground], bgL = D ? g[2] : g[0], c = D ? 0.27 : 0.985, bL = D ? 0.22 : 0.93;
    const set = (k, L, C, hh = h) => { t[k] = oklch(L, C, hh); };
    const S = (k, L0, C, hh = h) => { const [, n, ...bg] = RULES.find((r) => r[0] === k); t[k] = solve(L0, C, hh, dir, bgs(bg, t).map((b) => t[b]), +n); };
    set('bg', bgL, g[D ? 3 : 1]);
    set('surface', D ? bgL + 0.045 : bgL > 0.99 ? 0.97 : Math.min(0.99, bgL + 0.025), D ? g[3] : g[1] / 2 + 0.006);
    set('board', bL, 0.02); set('cell', c, D ? 0.015 : 0.008); set('cell-alt', c + dir * 0.035, 0.02); // tints step toward the ink
    set('peer', c + dir * 0.04, 0.025); set('same', c + dir * 0.09, 0.06); set('sel', c + dir * 0.13, 0.09, ha);
    for (let k = 0; k < regions; k++) { // regions 9-12 sit between the first 8 hues, in a darker band (C9: every pair differs)
      set('region-' + (k + 1), (D ? 0.33 : 0.915) + (k < 8 ? ((k % 3) - 1) * 0.02 : -0.055), 0.055, h + k * 45 + (k < 8 ? 0 : 22.5));
    }
    S('ink', D ? 0.95 : 0.25, D ? 0.012 : 0.03); S('ink-muted', D ? 0.8 : 0.47, 0.03); S('edge', 0.55, 0.03);
    set('primary', D ? 0.72 : 0.52, 0.2); t['on-primary'] = onColor(t.primary, { hue: h });
    set('accent', D ? 0.74 : 0.64, 0.2, ha); t['on-accent'] = onColor(t.accent, { hue: h }); S('accent-text', D ? 0.74 : 0.6, 0.2, ha); S('focus', D ? 0.72 : 0.55, 0.2, ha);
    S('grid', bL + dir * 0.12, 0.02); S('grid-strong', D ? 0.78 : 0.42, 0.03);
    S('entry', D ? 0.78 : 0.5, 0.15, near(h, 27) || near(h, 150) ? 255 : h); // entries never look like an error or success
    S('fill', D ? 0.85 : 0.3, 0.04); t['on-fill'] = onColor(t.fill, { hue: h }); S('sel-ring', D ? 0.75 : 0.45, 0.2, ha);
    S('ok', D ? 0.78 : 0.5, 0.14, st[0]); S('warn', D ? 0.82 : 0.55, 0.14, st[1]); S('bad', D ? 0.75 : 0.5, 0.18, st[2]);
    const fL = D ? 0.36 : 0.62; set('frame', fL, 0.06); set('frame-hi', fL + 0.08, 0.05); set('frame-lo', fL - 0.08, 0.06);
    pieces.forEach((p, k) => { t['piece-' + (k + 1)] = p; t['on-piece-' + (k + 1)] = onColor(p, { hue: h }); });
    S('piece-edge', D ? 0.9 : 0.25, 0.02); // the rim carries 3:1 against the board, whatever the piece colour
    return t;
  }
  function hash(s) { // xmur3's first output, the same as PZ.rng.hash
    let h = 1779033703 ^ s.length;
    for (let j = 0; j < s.length; j++) h = Math.imul(h ^ s.charCodeAt(j), 3432918353), h = h << 13 | h >>> 19;
    h = Math.imul(h ^ h >>> 16, 2246822507); h = Math.imul(h ^ h >>> 13, 3266489909);
    return (h ^ h >>> 16) >>> 0;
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
  function finish(seed, hue, light, dark, con, notes = []) { // audit all four variants, then freeze
    const failures = [], F = Object.freeze;
    [['light', light], ['dark', dark], ['light-contrast', { ...light, ...con.light }], ['dark-contrast', { ...dark, ...con.dark }]]
      .forEach(([mode, t]) => audit(t).failures.forEach((f) => failures.push({ mode, ...f })));
    return F({ seed, hue, light: F(light), dark: F(dark), contrast: F({ light: F(con.light), dark: F(con.dark) }),
      audit: F({ ok: !failures.length, failures: F(failures) }), notes: F(notes) });
  }
  // ---- a world (SYNTHESIS C2, REMIX F3): bg (page), ink (text), board (the playing surface; cells are board),
  // accent (brand), line (grid lines and edges), fill (a filled cell; default ink). Everything else derives from them:
  // surface, ink-muted, cell-alt, peer, same, sel (highlights), grid-strong, primary, on-accent, on-primary,
  // accent-text, focus, sel-ring, on-fill. Then every §2.7 pair is solved, grounds first (each must leave room for 7:1
  // text), then each foreground in table order; a colour moves in OKLCH lightness only.
  const WORLD = ['bg', 'ink', 'board', 'accent', 'line', 'fill'];
  const lch = (x) => { const [L, a, b] = lab(rgb(x)); return [L, Math.hypot(a, b), (Math.atan2(b, a) * 180 / Math.PI + 360) % 360]; };
  const walk = (x, dir, against, need) => { const [L, C, h] = lch(x); return solve(L, C, h, dir, against, need); };
  function parse(v) { // '#rgb', '#rrggbb' or 'oklch(L C h)' with L as 0-1 or a percentage -> hex, else null
    try {
      const m = /^oklch\(\s*([\d.]+)(%?)\s+([\d.]+)\s+([\d.]+)(deg)?\s*\)$/i.exec(v);
      return m ? oklch(m[1] / (m[2] ? 100 : 1), +m[3], +m[4]) : norm(v);
    } catch (e) { return null; }
  }
  const WHY = { bg: 'text keeps 7:1 on it', board: 'text keeps 7:1 on it', ink: 'it keeps 7:1 on bg and board',
    line: 'grid lines keep 3:1 on the board', fill: 'filled cells keep 3:1 on the board' };
  function world(D, t, con, w, note, at) { // t, con: this mode's generated tokens and contrast layer (copies)
    const ti = D ? 1 : -1, pole = D ? '#ffffff' : '#000000', own = {}, n = (k) => (k === 'line' ? 'grid' : k);
    for (const k of Object.keys(w && typeof w == 'object' ? w : {})) {
      const x = parse(w[k]);
      if (!WORLD.includes(k)) note(`${at}.${k} is not a colour this page uses. Fix: use ${WORLD.join(', ')}.`);
      else if (!x) note(`${at}.${k} is ${JSON.stringify(w[k])}. Fix: write a colour like "#3a7bd5" or "oklch(0.6 0.15 250)".`);
      else own[k] = x;
    }
    if (!Object.keys(own).length) return [t, con];
    const step = (x, dL, C, hh) => { const [L, c, h] = lch(x); return oklch(L + dL, C ?? c, hh ?? h); };
    const ground = (k) => { if (contrast(t[k], pole) < 7 + MARGIN) t[k] = walk(t[k], -ti, [pole], 7); };
    if (own.bg) { t.bg = own.bg; ground('bg'); t.surface = step(t.bg, D ? 0.04 : lch(t.bg)[0] > 0.97 ? -0.03 : 0.02); }
    if (own.board) {
      t.board = own.board; ground('board'); t.cell = t.board;
      const [, c] = lch(t.board), ha = own.accent ? lch(own.accent)[2] : lch(t.sel)[2];
      t['cell-alt'] = step(t.board, ti * 0.035, Math.max(c, 0.02)); t.peer = step(t.board, ti * 0.04, Math.max(c, 0.025));
      t.same = step(t.board, ti * 0.09, Math.max(c, 0.06)); t.sel = step(t.board, ti * 0.13, 0.09, ha);
    }
    for (const k of ['surface', 'cell-alt', 'peer', 'same', 'sel', ...many(t, 'region-')]) ground(k);
    if (own.ink) { t.ink = own.ink; const [L, C, h] = lch(own.ink); t['ink-muted'] = oklch(L + (lch(t.bg)[0] - L) * 0.35, C, h); }
    if (own.accent) { t.accent = t.primary = own.accent; for (const k of ['accent-text', 'focus', 'sel-ring']) t[k] = own.accent; }
    if (own.line) { t.grid = t.edge = own.line; t['grid-strong'] = step(own.line, ti * 0.15); }
    t.fill = own.fill || own.ink || t.fill;
    const fix = (x) => { // every foreground rule in table order; the on-colours last, from the final fills
      for (const [fg, need, ...bg] of RULES) {
        const b = bgs(bg, x).map((k) => x[k]);
        if (!fg.includes('*') && !fg.startsWith('on-') && x[fg] && b.some((y) => contrast(x[fg], y) < +need)) x[fg] = walk(x[fg], ti, b, +need);
      }
      for (const k of ['primary', 'accent', 'fill']) x['on-' + k] = onColor(x[k], { hue: lch(x[k])[2] });
      return x;
    };
    fix(t);
    const merged = fix({ ...t, ...con }), c2 = {};
    for (const k in con) c2[k] = merged[k];
    for (const k of Object.keys(own)) {
      if (t[n(k)] !== own[k]) note(`${at}.${k} ${JSON.stringify(w[k])} was changed to "${t[n(k)]}" so ${WHY[k] || 'its pairs keep WCAG AA contrast'}. Fix: use "${t[n(k)]}", or a colour further from the ${k === 'bg' || k === 'board' ? 'ink' : 'board'}.`);
    }
    return [t, c2];
  }
  function palette(o) {
    const { seed = 'pz', hue, ground = 'tint', pieces = 'tol', regions = 8, world: W } = o || {};
    if (!GROUND[ground]) throw err('palette', "ground must be 'tint', 'white' or 'field'", ground, RangeError);
    if (hue != null && !Number.isFinite(hue)) throw err('palette', 'hue must be a number of degrees', hue);
    if (!(Number.isInteger(regions) && regions >= 0 && regions <= 12)) throw err('palette', 'regions must be 0 to 12', regions, RangeError);
    const ps = pieces === 'tol' ? TOL : pieces === 'okabe' ? OKABE : pieces;
    if (!Array.isArray(ps) || ps.length !== 6) throw err('palette', "pieces must be 'tol', 'okabe' or 6 hex colours", pieces);
    const acc = W && W.light && parse(W.light.accent), n = hash(String(seed));
    const h = hue != null ? ((hue % 360) + 360) % 360 : acc ? Math.round(lch(acc)[2]) : n % 360, ha = (h + [150, 180, 210][(n >>> 9) % 3]) % 360;
    const mk = (D, cvd) => build(D, h, ha, ground, cvd ? OKABE : ps.map((x) => norm(x, 'palette', 'each piece')), regions, cvd ? [165, 77, 48] : [150, 70, 27]);
    const part = (t) => { const o = {}; for (const k in t) if (/^(ok|warn|bad|(on-)?piece-\d+)$/.test(k)) o[k] = t[k]; return o; };
    const notes = [], note = (m) => notes.push(m);
    const [l, cl] = world(false, mk(false), part(mk(false, true)), W && W.light, note, 'CONFIG.theme.light');
    const [d, cd] = world(true, mk(true), part(mk(true, true)), W && W.dark, note, 'CONFIG.theme.dark');
    if (W) for (const k of Object.keys(W)) if (k !== 'light' && k !== 'dark') note(`CONFIG.theme.${k} is not a mode. Fix: put colours in light and dark.`);
    return finish(String(seed), h, l, d, { light: cl, dark: cd }, notes);
  }
  const FIXED = '--pz-radius:14px;--pz-radius-sm:8px;--pz-stroke:2px;--pz-focus-w:3px;' +
    '--pz-font:system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;--pz-font-num:var(--pz-font,system-ui);' +
    '--pz-font-display:var(--pz-font,system-ui);--pz-dur:180ms;--pz-dur-fast:100ms;--pz-ease:cubic-bezier(.2,.8,.2,1);' +
    '--pz-ease-back:cubic-bezier(.34,1.56,.64,1);--pz-target:44px;--pz-target-min:24px;--pz-gutter:16px';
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
  const mq = (q) => { if (!(q in MQ)) try { MQ[q] = matchMedia(q); } catch (e) { MQ[q] = null; } return MQ[q]; }; // missing or throwing: null
  let P = null, prefs = null, unPrefs = null, last = '', watching = false;
  const subs = new Set();
  const pref = (k, d) => { if (!prefs) return d; try { return prefs.get(k) || d; } catch (e) { return d; } }; // no throw per color() call
  const own = (o, k) => Object.prototype.hasOwnProperty.call(o, k); // so 'constructor' is not a token
  function mode() { // data-theme (platform), then prefers-color-scheme, then light
    const el = root(), t = el && el.getAttribute('data-theme'), m = mq('(prefers-color-scheme: dark)');
    return t === 'light' || t === 'dark' ? t : m && m.matches ? 'dark' : 'light';
  }
  function reducedMotion() { // prefs 'reduce' or 'full' decide; 'auto', or any unknown value, follows the OS
    const m = pref('motion', 'auto'), q = mq('(prefers-reduced-motion: reduce)');
    return m === 'reduce' || (m !== 'full' && !!(q && q.matches));
  }
  function apply(force) {
    const s = Object.freeze({ mode: mode(), colors: pref('colors') === 'contrast' ? 'contrast' : 'standard', motion: reducedMotion() ? 'reduce' : 'full' });
    const el = root(), key = s.mode + s.colors + s.motion;
    if (el) for (const k of ['mode', 'motion', 'colors']) if (el.getAttribute('data-pz-' + k) !== s[k]) el.setAttribute('data-pz-' + k, s[k]); // only on change
    if (key === last && !force) return;
    last = key;
    subs.forEach((fn) => { try { fn(s); } catch (x) { note('errors', x); } });
  }
  function watch(el) { // data-theme arrives 50-181 ms late, and the system scheme can change while the page is open
    if (watching) return;
    watching = true;
    try { new MutationObserver(() => apply()).observe(el, { attributes: true, attributeFilter: ['data-theme'] }); } catch (e) { /* none */ }
    for (const q of ['(prefers-color-scheme: dark)', '(prefers-reduced-motion: reduce)']) try { mq(q).addEventListener('change', () => apply()); } catch (e) { /* none */ }
  }
  function init(o) {
    o = o || {};
    const th = o.theme || {};
    let p = palette({ ...o, hue: o.hue ?? th.hue, ground: o.ground ?? th.ground, world: o.world || (o.theme ? { light: th.light, dark: th.dark } : null) });
    if (o.tokens) { // the game's own colours over the generated ones; a mistyped shape throws rather than doing nothing
      const T = o.tokens, C = T.contrast || {}, mix = (a, b) => ({ ...a, ...flat(b) });
      const shape = (x, ok) => { for (const k of Object.keys(x)) if (!ok.includes(k)) throw err('init', 'tokens takes { light, dark, contrast: { light, dark } }', k); };
      shape(T, ['light', 'dark', 'contrast']); shape(C, ['light', 'dark']);
      p = finish(p.seed, p.hue, mix(p.light, T.light), mix(p.dark, T.dark), { light: mix(p.contrast.light, C.light), dark: mix(p.contrast.dark, C.dark) }, p.notes);
    }
    // radius and font from CONFIG.theme; a value that could break the CSS is refused with a note
    let shape = '';
    const r = th.radius, f = typeof th.font == 'string' ? th.font.trim() : th.font;
    if (Number.isInteger(r) && r >= 0 && r <= 30) shape += '--pz-radius:' + r + 'px;--pz-radius-sm:' + Math.round(r * 4 / 7) + 'px;';
    else if (r != null) note('warnings', `CONFIG.theme.radius is ${JSON.stringify(r)}. Fix: use a whole number from 0 to 30.`);
    if (f && /^[\w -]{1,40}$/.test(f)) shape += '--pz-font:"' + f + '",system-ui,sans-serif;';
    else if (f) note('warnings', `CONFIG.theme.font is ${JSON.stringify(f)}. Fix: use a font family name such as "Fredoka", or "" for the system font.`);
    // owner notes (world colours that moved), then audit failures (game tokens, custom pieces too alike); play goes on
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
    return [P[m], pref('colors') === 'contrast' ? P.contrast[m] : null];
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
    'entry fill on-fill sel sel-ring peer same ok warn bad frame frame-hi frame-lo').split(' ').concat(upTo('piece-', 6), upTo('on-piece-', 6), 'piece-edge', upTo('region-', 8)));
  PZ.theme = Object.freeze({ version: '0.3.0-pre', init, palette, css, mode, color, tokens, reducedMotion, subscribe, contrast, oklch, deltaE, onColor, audit, TOKENS });
})(globalThis.PZ = globalThis.PZ || {});
/* ---- core/src/input.js ---- */
/* PZ.input: the accessible board (APG grid) for mouse, touch, keyboard and screen readers, a pointer binder for
 * other boards, the live-region announcer, and pure key and line helpers. Contract: core/API.md §3.5.
 * API
 *   grid(host, {rows, cols, label, cell(r, c) -> view, onAction, drag, ...}) -> Grid
 *     Grid: el, cursor, moveTo(r, c, {announce, focus}), focus(), refresh(cells?), cellEl(r, c), canvas, ctx(),
 *           act(name, value?), command(name), setOption(name, value), resize(rows, cols), destroy()
 *   pointer(el, {cellAt | rows+cols, four, onDown, onTap, onLongPress, onDragStart, onDrag, onDragEnd, onCancel,
 *                longPressMs, slopPx, touchAction, rightClick}) -> {destroy}
 *   announce(text, priority = 'polite'); mirror(el | null)
 *   press(root, {selector}) -> {clear, destroy}   sets .is-down on the pressed element from pointer and key events
 *     (pointerdown/up/cancel/leave, Space/Enter); :active alone never fired under emulated touch. Style owns the look.
 *   pure: keyIntent(ev, {values, keys}), moveCursor({r, c}, to, {rows, cols, pageRows}), coordText(r, c, style),
 *         cellLabel(view, r, c, {coords, coordStyle}), lineSummary(views, {name}), cellsOnLine(r0, c0, r1, c1, four),
 *         extendPath(path, cell, {four, backtrack}), helpText({values, keys, drag, tap, commands}) -> string[]
 *   TEXT, DEFAULT_KEYS
 * Notes: taps act on pointerup and the click that follows is swallowed; a click with no pointer press in the last second
 *   is a screen-reader or switch tap. A held key moves on every repeat but acts, reads and cues once. Board CSS vars:
 *   --pz-cols, --pz-rows, --pz-cell-size (px, measured), and --pz-gap, --pz-cell-max (read only: set them anywhere,
 *   e.g. :root). Overlay mode has no gaps, so cell (r, c) is drawn at (c * cell, r * cell).
 * ENGINE: games call this API; change CONFIG in the game, not this code
 * Forced colours: the board's rules sit in @layer pz with !important, so no game CSS can make a filled cell look empty
 *   or hide the board in Windows High Contrast (layered important beats unlayered). Overlay boards draw their own.
 */
/* Sources: research/engineering/accessibility.grid.js + accessibility.md §3, §5, §8; html5-puzzle-engineering.dom.js
 *   (bindBoardPointer), .code.js (cellsOnLine, extendPath), .md §3; research/platform/probe-runtime.md §6;
 *   research/design-system/jury/VERDICT.md and craft-engineering.md (forced colours, .is-down) */
(function (PZ) {
  'use strict';
  if (PZ.input) { console.warn('PZ.input loaded twice; keeping the first copy'); return; }
  const err = (fn, what, got, E = TypeError) => new E('PZ.input.' + fn + ': ' + what + ' (got ' + String(got) + ')');
  const qa = (list, m) => { // report to __qa when config (or a bare __qa) is there
    try { (PZ.config ? PZ.config.qa() : globalThis.__qa)[list].push(String(m)); } catch (e) { /* no QA object */ }
  };
  function call(fn, ...a) { // game callbacks never break input: report and carry on
    if (typeof fn !== 'function') return undefined;
    try { return fn(...a); } catch (e) { console.error('PZ.input: a game callback threw', e); qa('errors', e && e.message || e); }
  }
  const isInt = (n, lo, hi) => Number.isInteger(n) && n >= lo && n <= hi;
  const lc = (s) => String(s).toLowerCase();
  const same = (p, q) => !!(p && q && p.r === q.r && p.c === q.c);

  const TEXT = Object.freeze({
    blank: 'blank', filled: 'filled', marked: 'marked', given: 'given', wrong: 'wrong', row: 'row', column: 'column',
    Row: 'Row', Column: 'Column', blanks: (n) => (n ? n + (n === 1 ? ' blank' : ' blanks') : 'No blanks'),
    edge: 'Edge', cancelled: 'Stroke cancelled', blocked: "The path can't go there", noEmpty: 'No more empty cells', none: 'Not available here',
    undo: 'Undone', redo: 'Redone',
    help: Object.freeze({
      move: 'Arrow keys move one cell and stop at the edge. Home, End, Page Up and Page Down jump; Control+Home and Control+End go to the corners.',
      act: 'Enter, Space, a click or a tap acts on the cell.', mark: 'Shift+Enter, a right-click or a long press marks it.',
      values: (list) => 'Type ' + list + ' to fill the cell; Delete or Backspace clears it.',
      paint: 'Drag across cells, or hold Shift and press the arrow keys, to paint several; Escape cancels.',
      path: 'Drag, or hold Shift and press the arrow keys, to draw a path; step back to undo a step; Escape cancels.',
      undo: 'Control+Z undoes and Control+Y redoes.', keys: 'On the board: ', row: 'reads the row', col: 'reads the column',
      region: 'reads the region', status: 'reads the status', help: 'reads this help',
      next: (k) => 'goes to the next empty cell (Shift+' + k + ' the previous one)',
    }),
  });
  const DEFAULT_KEYS = Object.freeze({ readRow: 'r', readCol: 'c', readRegion: 'g', status: 's', nextEmpty: 'n', help: '?' });
  const READ = { readRow: 'row', readCol: 'col', readRegion: 'region', status: 'status', nextEmpty: 'next', help: 'help' };

  // ---- pure helpers (node-testable)
  const ARROW = { ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right' };
  const JUMP = { Home: ['home', 'first'], End: ['end', 'last'], PageUp: ['pageUp'], PageDown: ['pageDown'] };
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
    const values = (o.values || []).map(String), keys = Object.assign({}, DEFAULT_KEYS, o.keys);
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
  /** Apply a move ('up'..'right', 'home', 'end', 'first', 'last', 'pageUp', 'pageDown'). Stops at edges, never wraps. */
  function moveCursor(pos, to, d) {
    const p = d.pageRows || 5, cl = (v, n) => Math.max(0, Math.min(n - 1, v));
    let r = pos.r, c = pos.c;
    if (STEP[to]) { r += STEP[to][0]; c += STEP[to][1]; }
    else if (to === 'home') c = 0;
    else if (to === 'end') c = d.cols - 1;
    else if (to === 'first') r = c = 0;
    else if (to === 'last') { r = d.rows - 1; c = d.cols - 1; }
    else if (to === 'pageUp' || to === 'pageDown') r += to === 'pageUp' ? -p : p;
    else throw err('moveCursor', 'unknown move', to, RangeError);
    r = cl(r, d.rows); c = cl(c, d.cols);
    return { r, c, edge: r === pos.r && c === pos.c };
  }
  const colName = (c) => { let s = ''; for (let n = c + 1; n > 0; n = Math.floor((n - 1) / 26)) s = String.fromCharCode(65 + (n - 1) % 26) + s; return s; };
  const coordText = (r, c, style = 'rc', T = TEXT) =>
    style === 'a1' ? colName(c) + (r + 1) : T.row + ' ' + (r + 1) + ', ' + T.column + ' ' + (c + 1);
  const hasText = (v) => v.text != null && v.text !== '';
  const isEmpty = (v) => (v.empty != null ? !!v.empty : !(hasText(v) || v.filled || v.marked));
  const spoken = (v, T) => (v.spoken != null && v.spoken !== '' ? String(v.spoken)
    : hasText(v) ? String(v.text) : v.filled ? T.filled : v.marked ? T.marked : T.blank);
  /** Value first, then state words, then coordinates where the player wants them: "5, given, row 3, column 2". */
  function cellLabel(view, r, c, o = {}) {
    const v = view || {}, T = o.text ? Object.assign({}, TEXT, o.text) : TEXT, parts = [spoken(v, T)];
    if (v.given) parts.push(T.given);
    if (v.bad) parts.push(T.wrong);
    if (o.coords !== 'none') { const p = coordText(r, c, o.coordStyle, T); if (o.coords === 'before') parts.unshift(p); else parts.push(p); }
    return parts.join(', ');
  }
  /** "Row 3: 5, 2 blank, 7. 2 blanks." Runs of a word are counted; numbers are never merged. */
  function lineSummary(views, o = {}) {
    const T = o.text ? Object.assign({}, TEXT, o.text) : TEXT, vs = views.map((v) => v || {});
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
    const H = Object.assign({}, TEXT.help, o.text && o.text.help), vals = (o.values || []).map(String), cmd = o.commands || {};
    const keys = Object.assign({}, DEFAULT_KEYS, o.keys), out = [H.move];
    if (o.tap !== 'select') out.push(H.act);
    if (o.rightClick !== false || o.longPress !== false) out.push(H.mark);
    if (vals.length) out.push(H.values(vals.length > 4 ? vals[0] + ' to ' + vals[vals.length - 1] : vals.join(', ')));
    if (o.drag) out.push(o.drag === 'path' ? H.path : H.paint);
    if (cmd.undo) out.push(H.undo);
    const bits = [];
    for (const name in READ) {
      const key = keys[name], w = READ[name];
      if (!key || (w === 'region' && !cmd.region) || (w === 'status' && !cmd.status)) continue;
      const shown = (vals.some((v) => lc(v) === lc(key)) ? 'Alt+' : '') + String(key).toUpperCase();
      bits.push(shown + ' ' + (w === 'next' ? H.next(shown) : H[w]));
    }
    if (bits.length) out.push(H.keys + bits.join(', ') + '.');
    return out;
  }

  // ---- announcer: one polite and one assertive region per page, shared with shell
  let mirrorEl = null, clearTimer = 0;
  function announce(text, priority = 'polite') {
    if (priority !== 'polite' && priority !== 'assertive') throw err('announce', "priority must be 'polite' or 'assertive'", priority, RangeError);
    const doc = globalThis.document;
    if (text == null || text === '' || !doc || !doc.body) return;
    text = String(text);
    let el = doc.querySelector('[data-pz-live="' + priority + '"]');
    if (!el) { // fallback only: regions in the initial markup are more reliable (API.md §2.3)
      css(doc); el = doc.createElement('div'); el.className = 'pz-sr';
      for (const [a, v] of [['data-pz-live', priority], ['aria-live', priority], ['aria-atomic', 'true']]) el.setAttribute(a, v);
      doc.body.append(el);
    }
    el.textContent = el.textContent === text ? text + ' ' : text; // a repeat must change the DOM to be read again
    if (mirrorEl) mirrorEl.textContent = text;
    if (priority === 'polite') {
      const t = el.textContent; clearTimeout(clearTimer);
      clearTimer = setTimeout(() => { if (el.textContent === t) el.textContent = ''; }, 5000);
    }
  }
  function mirror(el) { mirrorEl = el || null; if (mirrorEl) mirrorEl.setAttribute('aria-hidden', 'true'); } // not read twice

  // ---- CSS, injected once; game CSS is unlayered and always wins
  const V = (n, f) => 'var(--pz-' + n + ',' + f + ')';
  const CSS = '@layer pz{.pz-sr{position:absolute!important;width:1px;height:1px;margin:-1px;padding:0;border:0;overflow:hidden;clip-path:inset(50%);white-space:nowrap}' +
    // --pz-gap is only read here, never set, so a game can set it on :root or any ancestor; columns always run left to
    // right (hit-testing and "column 1" assume it, also on a dir=rtl page)
    '.pz-grid{position:relative;isolation:isolate;container-type:inline-size;display:grid;gap:var(--pz-gap,2px);padding:var(--pz-gap,2px);box-sizing:border-box;' +
    'width:min(100%,calc(var(--pz-cols,9) * var(--pz-cell-max,64px)));margin-inline:auto;direction:ltr;color-scheme:light dark;background:' + V('board', 'Canvas') +
    ';border-radius:' + V('radius-sm', '8px') + ';user-select:none;-webkit-user-select:none;-webkit-touch-callout:none;-webkit-tap-highlight-color:transparent}' +
    '[data-theme=light] .pz-grid{color-scheme:light}[data-theme=dark] .pz-grid{color-scheme:dark}' +
    '.pz-row{display:grid;grid-template-columns:repeat(var(--pz-cols,9),minmax(0,1fr));gap:var(--pz-gap,2px)}' +
    '.pz-cell{position:relative;aspect-ratio:1;min-width:0;box-sizing:border-box;display:grid;place-items:center;cursor:pointer;border:1px solid ' + V('grid', 'GrayText') +
    ';border-radius:4px;background:' + V('cell', 'Canvas') + ';color:' + V('entry', 'CanvasText') + ';font:500 calc(55cqi / var(--pz-cols,9))/1 ' + V('font-num', 'system-ui') +
    ';font-variant-numeric:tabular-nums;transition:background-color ' + V('dur-fast', '100ms') + '}' +
    '.pz-cell.is-given{color:' + V('ink', 'CanvasText') + ';font-weight:700;background:' + V('cell-alt', 'Canvas') + '}.pz-cell.is-marked{color:' + V('ink-muted', 'CanvasText') + '}' +
    '.pz-cell.is-filled{background:' + V('fill', 'CanvasText') + ';color:' + V('on-fill', 'Canvas') + '}' +
    '.pz-cell.is-bad{color:' + V('bad', 'CanvasText') + ';border:2px dashed ' + V('bad', 'CanvasText') + '}.pz-cell.is-bad>span{text-decoration:underline 2px}' +
    '.pz-cell.is-bad::after{content:"";position:absolute;right:2px;bottom:2px;width:25%;height:25%;background:' + V('bad', 'CanvasText') + ';clip-path:polygon(100% 0,100% 100%,0 100%)}' +
    '.pz-cell.is-filled.is-bad{color:' + V('on-fill', 'Canvas') + '}.pz-cell.is-filled.is-bad::after{background:' + V('on-fill', 'Canvas') + '}' +
    '.pz-cell.is-current{outline:2px dashed ' + V('sel-ring', 'Highlight') + ';outline-offset:-4px}' +
    '.pz-cell:focus-visible{z-index:1;outline:' + V('focus-w', '3px') + ' solid ' + V('focus', 'Highlight') + ';outline-offset:1px}' +
    '.pz-grid.is-overlay{gap:0;padding:0;background:none}.pz-grid.is-overlay .pz-row{gap:0}' + // cell (r, c) at (c * cell, r * cell)
    '.pz-grid.is-overlay .pz-cell{background:none;border-color:transparent;color:transparent}' +
    '.pz-grid>canvas{position:absolute;inset:0;width:100%;height:100%;z-index:-1;pointer-events:none}' +
    '@media (hover:hover){.pz-cell:hover{border-color:' + V('ink', 'CanvasText') + '}}' +
    '@media (prefers-reduced-motion:reduce){.pz-cell{transition:none}}[data-pz-motion=reduce] .pz-cell{transition:none}' +
    // forced colours: important declarations in a layer beat unlayered game CSS, even game !important (jury: A and C failed)
    '@media (forced-colors:active){.pz-grid:not(.is-overlay),.pz-grid:not(.is-overlay) .pz-cell,.pz-grid:not(.is-overlay) .pz-cell>*{' +
    'forced-color-adjust:none!important;opacity:1!important;visibility:visible!important;filter:none!important;transition:none!important}' +
    '.pz-grid:not(.is-overlay){background:CanvasText!important}.pz-grid:not(.is-overlay) .pz-cell>*{color:inherit!important}' +
    '.pz-grid:not(.is-overlay) .pz-cell{background:Canvas!important;color:CanvasText!important;border:1px solid CanvasText!important}' +
    '.pz-grid:not(.is-overlay) .pz-cell.is-filled{background:CanvasText!important;color:Canvas!important}' +
    '.pz-grid:not(.is-overlay) .pz-cell.is-bad{border:3px dashed CanvasText!important}.pz-grid:not(.is-overlay) .pz-cell.is-filled.is-bad{border-color:Canvas!important}' +
    '.pz-cell.is-bad::after{background:CanvasText!important}.pz-cell.is-filled.is-bad::after{background:Canvas!important}' +
    '.pz-cell:focus-visible,.pz-cell.is-current{outline:3px solid Highlight!important;outline-offset:-3px!important}}}';
  function css(doc) {
    if (doc.querySelector('style[data-pz-css="input"]')) return;
    const s = doc.createElement('style'); s.setAttribute('data-pz-css', 'input'); s.textContent = CSS;
    (doc.head || doc.body).append(s);
  }

  // ---- .is-down from events. Delegated: one listener set per root. pointerleave does not bubble, so it is caught in
  // the capture phase; with pointer capture the up event lands on the capturing element, which still clears it.
  function press(root, { selector = 'button,[role=button],[data-pz-press]' } = {}) {
    if (!root || typeof root.addEventListener !== 'function') throw err('press', 'root must be an element or document', root);
    let down = null;
    const set = (el) => { if (down && down !== el) down.classList.remove('is-down'); down = el; if (el) el.classList.add('is-down'); };
    const pick = (t) => (t && t.closest ? t.closest(selector) : null);
    const up = () => set(null), key = (ev) => ev.key === ' ' || ev.key === 'Enter';
    const on = {
      pointerdown: (ev) => { if (ev.isPrimary !== false && !(ev.pointerType === 'mouse' && ev.button)) set(pick(ev.target)); },
      pointerup: up, pointercancel: up, lostpointercapture: up,
      pointerleave: (ev) => { if (ev.target === down) up(); },
      keydown: (ev) => { if (key(ev) && !ev.repeat) set(pick(ev.target)); },
      keyup: (ev) => { if (key(ev)) up(); },
      focusout: (ev) => { if (ev.target === down) up(); },
    };
    for (const t in on) root.addEventListener(t, on[t], true);
    return Object.freeze({ clear: up, destroy() { up(); for (const t in on) root.removeEventListener(t, on[t], true); } });
  }

  // ---- pointer binder: one listener set, explicit capture, maths hit-testing (touch capture breaks pointerenter)
  function pointer(el, o = {}) {
    if (!el || typeof el.addEventListener !== 'function') throw err('pointer', 'el must be an element', el);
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
      try { el.setPointerCapture(ev.pointerId); } catch (e) { /* pointer already gone */ }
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
      try { const co = ev.getCoalescedEvents && ev.getCoalescedEvents(); if (co && co.length) list = co; } catch (e) { /* not a secure context */ }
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
  const OPTS = /^(coords|coordStyle|edge|tap|drag|values|label)$/, DRAG = [undefined, false, 'paint', 'path'];
  function grid(host, opts) {
    if (!host || !host.ownerDocument) throw err('grid', 'host must be an element', host);
    const o = Object.assign({}, opts), doc = host.ownerDocument, win = doc.defaultView || globalThis;
    const T = Object.assign({}, TEXT, o.text);
    if (typeof o.cell !== 'function') throw err('grid', 'cell(r, c) must be a function', o.cell);
    if (!o.label) throw err('grid', 'label is required', o.label);
    if (!isInt(o.rows, 1, 60) || !isInt(o.cols, 1, 60)) throw err('grid', 'rows and cols must be integers 1-60', [o.rows, o.cols], RangeError);
    if (![undefined, 'dom', 'overlay'].includes(o.render)) throw err('grid', "render must be 'dom' or 'overlay'", o.render, RangeError);
    if (!DRAG.includes(o.drag)) throw err('grid', "drag must be false, 'paint' or 'path'", o.drag, RangeError);
    css(doc);
    let R = o.rows, C = o.cols, cur = { r: 0, c: 0 }, cells = [], cache = [], stroke = null, geo = null, lastPtr = 0, warned = false, ro = null;
    let pending = false, mq = null; // pending: a refresh queued by visit(); mq: the devicePixelRatio watch (overlay)
    const board = doc.createElement('div'), canvas = o.render === 'overlay' ? doc.createElement('canvas') : null;
    board.className = 'pz-grid' + (canvas ? ' is-overlay' : '');
    for (const [k, v] of [['role', 'grid'], ['aria-label', o.label], ['data-pz-board', '']]) board.setAttribute(k, v);
    if (o.describedBy) board.setAttribute('aria-describedby', o.describedBy);
    if (canvas) canvas.setAttribute('aria-hidden', 'true');
    const pref = (k, d) => { if (o[k] != null) return o[k]; try { const v = o.prefs && o.prefs.get(k); if (v != null) return v; } catch (e) { /* no such pref */ } return d; };
    const view = (r, c) => call(o.cell, r, c) || {};
    const lopts = () => ({ coords: pref('coords', 'after'), coordStyle: o.coordStyle || 'rc', text: T });
    const label = (r, c) => cellLabel(view(r, c), r, c, lopts());
    const say = (m) => { if (typeof m === 'string' && m) announce(m); };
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
      if (canvas) { const W = Math.round(w * dpr), H = Math.round(h * dpr); if (canvas.width !== W || canvas.height !== H) { canvas.width = W; canvas.height = H; } }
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
      say(typeof m === 'string' && m ? m : label(cur.r, cur.c));
    }
    const tapName = (r, c, ev) => { const t = o.tap || 'primary'; return typeof t === 'function' ? call(t, r, c, ev) : t; };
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
      stroke = null; say(call(o.onStrokeEnd, o.drag === 'path' ? s.path : s.cells)); refresh();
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
        m = lineSummary(vs, { name: row ? T.Row + ' ' + (cur.r + 1) : T.Column + ' ' + (o.coordStyle === 'a1' ? colName(cur.c) : cur.c + 1), text: T });
      } else if (name === 'next' || name === 'prev') {
        const d = name === 'next' ? 1 : -1;
        for (let i = cur.r * C + cur.c + d; i >= 0 && i < R * C; i += d) {
          if (isEmpty(view(Math.floor(i / C), i % C))) return go(Math.floor(i / C), i % C, true);
        }
        m = T.noEmpty;
      } else if (name === 'help') m = cmd.help ? call(cmd.help) : helpText(Object.assign({}, o, { text: T })).join(' ');
      else if (name === 'region') m = cmd.region ? call(cmd.region, cur.r, cur.c) : T.none;
      else if (name === 'status') m = cmd.status ? call(cmd.status) : T.none;
      else if (Object.prototype.hasOwnProperty.call(cmd, name)) { // a string result is said; undo/redo also say "Undone"/"Redone"
        m = call(cmd[name]); refresh();
        if (typeof m !== 'string') m = m !== false && (name === 'undo' || name === 'redo') ? T[name] : null;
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
        const m = moveCursor(cur, it.to, { rows: R, cols: C, pageRows: o.pageRows });
        if (m.edge) { // Home or End already there is silent; a held arrow cues once, not 30 times a second
          if (!ev.repeat && (STEP[it.to] || /^page/.test(it.to))) cue('edge', T.edge);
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
    // Browser zoom or a move to another screen changes devicePixelRatio but not the board's CSS size, so the
    // ResizeObserver stays silent and the canvas would blur: watch the resolution media query (re-armed each change).
    function onDpr() { watchDpr(); layout(); }
    function watchDpr() {
      if (mq) mq.removeEventListener('change', onDpr);
      mq = typeof win.matchMedia === 'function' ? win.matchMedia('(resolution: ' + (win.devicePixelRatio || 1) + 'dppx)') : null;
      if (mq && typeof mq.addEventListener === 'function') mq.addEventListener('change', onDpr); else mq = null;
    }
    if (canvas) watchDpr();
    let unsub = null;
    try { unsub = o.prefs && o.prefs.subscribe((k) => { if (k === 'coords') invalidate(); }); } catch (e) { /* prefs without subscribe */ }

    const need = (r, c) => { if (!isInt(r, 0, R - 1) || !isInt(c, 0, C - 1)) throw err('moveTo', 'cell outside the board', [r, c], RangeError); };
    return Object.freeze({
      el: board, canvas,
      get cursor() { return { r: cur.r, c: cur.c }; },
      moveTo(r, c, m = {}) { need(r, c); go(r, c, m.focus !== false, m.announce !== false); },
      focus: () => cells[cur.r][cur.c].focus(),
      refresh, command,
      cellEl: (r, c) => (cells[r] && cells[r][c]) || null,
      ctx() { // 2D context scaled so 1 unit = 1 CSS px
        const x = canvas && canvas.getContext('2d');
        if (x) x.setTransform(canvas.width / (board.clientWidth || 1), 0, 0, canvas.height / (board.clientHeight || 1), 0, 0);
        return x || null;
      },
      act: (name, value) => doAct(name, value),
      setOption(name, v) {
        if (!OPTS.test(name)) throw err('setOption', 'unknown option', name, RangeError);
        if (name === 'drag' && !DRAG.includes(v)) throw err('setOption', "drag must be false, 'paint' or 'path'", v, RangeError);
        o[name] = v;
        if (name === 'label') board.setAttribute('aria-label', v);
        if (name === 'drag') { cancel(); setTouch(); }
        invalidate();
      },
      resize(rows, cols) {
        if (!isInt(rows, 1, 60) || !isInt(cols, 1, 60)) throw err('resize', 'rows and cols must be integers 1-60', [rows, cols], RangeError);
        cancel(); const had = board.contains(doc.activeElement);
        R = rows; C = cols; warned = false; build(); layout();
        if (had) cells[cur.r][cur.c].focus({ preventScroll: true }); // rebuilt nodes: keep focus on the board
      },
      destroy() {
        if (stroke) { stroke = null; call(o.onStrokeCancel); } // never leave the game's history inside a stroke; say nothing
        ptr.destroy(); prs.destroy(); if (ro) ro.disconnect(); win.removeEventListener('resize', layout); if (mq) mq.removeEventListener('change', onDpr);
        doc.removeEventListener('keydown', onGlobalKey); if (typeof unsub === 'function') unsub(); board.remove();
      },
    });
  }

  PZ.input = Object.freeze({ version: '0.2.0-pre', grid, pointer, press, announce, mirror, keyIntent, moveCursor, coordText, cellLabel,
    lineSummary, cellsOnLine, extendPath, helpText, TEXT, DEFAULT_KEYS });
})(globalThis.PZ = globalThis.PZ || {});
/* ---- core/src/feel.js ---- */
/* PZ.feel: game feel inside the sandbox: synthesized sounds, opt-in haptics, motion tokens, micro-animations,
 * ripple, confetti, the standard win sequence and a fair play timer. Contract: core/API.md §3.6.
 * API
 *   init({prefs, sounds}); play(name, {step, redo, delay}) -> bool   tap place remove undo error hint line solve edge
 *   sound.unlock() -> Promise<state>; sound.state(); sound.define(name, recipe(a, opts)); sound.names()
 *   haptic(pattern = 10) -> bool; MOTION; EASE; reduced() -> bool; motion(kind) -> {ms, easing, kind}
 *   pop(el), shake(el, {px, ms}), pulse(el, {ms}) -> Animation|null; flip(els) -> {play(ms) -> Promise}
 *   rippleDelays(rows, cols, from, {metric, stepMs, maxTotalMs}) -> ms[][]; ripple(getEl, {rows, cols, from})
 *   burst(count, seed) -> particles; celebrate({at, colors, count, ms, seed})
 *   win({cellEl, rows, cols, from, colors, cardMs = 700}) -> Promise<skipped>: the card opens at cardMs (at most 900);
 *     any tap or key skips to the end at once and is swallowed (it never lands on Undo or the board); reduced motion
 *     holds the solved board still for MOTION.winHold (300 ms) instead of animating
 *   idle({after = 3000, onChange}) -> {idle, poke, off}: html[data-pz-idle] after `after` ms without input or while
 *     hidden; CSS animations on .pz-ambient / [data-pz-ambient] pause. loop(step(dt)) -> {stop}: rAF only while awake
 *     (check 46: zero rAF while idle). No motion animates filter.
 *   timer({now, idleMs}) -> {start pause resume input complete elapsed running toJSON restore dispose}; formatTime(ms, {long})
 * ENGINE: games call this API; change CONFIG in the game, not this code
 */
/* Sources: research/design/game-feel-and-ux.{md,sfx.js,ux.js}, visual-art-direction.kit.js; platform/probe-runtime.md;
 * research/design-system/jury/craft-engineering.md (skip, reduced-motion hold, no filter, idle rAF) */
(function (PZ) {
  'use strict';
  if (PZ.feel) { console.warn('PZ.feel loaded twice; keeping the first copy'); return; }
  const err = (fn, what, got, T = TypeError) => new T('PZ.feel.' + fn + ': ' + what + ' (got ' + String(got) + ')');
  const G = globalThis, doc = () => (typeof document === 'object' ? document : null);
  const own = (o, k) => Object.prototype.hasOwnProperty.call(o, k); // so 'toString' is not a sound or a motion kind
  const MOTION = Object.freeze({ press: 80, select: 100, place: 140, error: 300, line: 350, rippleStep: 45, rippleMax: 900, winSettle: 150, winHold: 300, winPanel: 700 });
  const EASE = Object.freeze({ out: 'cubic-bezier(.2,.8,.2,1)', back: 'cubic-bezier(.34,1.56,.64,1)', inOut: 'cubic-bezier(.65,0,.35,1)' });
  let prefs = null;
  const pref = (k, d) => { try { const v = prefs.get(k); return v === undefined ? d : v; } catch (e) { return d; } };
  // Park-Miller LCG: exact in doubles, so the same seed gives the same numbers everywhere. Never Math.random.
  const pm = (seed) => { let s = (seed >>> 0) % 2147483647 || 1; return () => (s = s * 16807 % 2147483647) / 2147483647; };

  // ---- sound: one AudioContext, created and resumed only inside a gesture; gain -> compressor -> speakers
  const FLOOR = 1e-4; // exponential ramps to 0 throw a RangeError, so "silence" is -80 dB
  const hz = (m) => 440 * 2 ** ((m - 69) / 12);
  const penta = (root, o) => { const s = Math.max(-5, Math.min(10, Math.round(+o.step || 0))); return hz(root + 12 * Math.floor(s / 5) + [0, 2, 4, 7, 9][(s % 5 + 5) % 5]); };
  const bell = (a, f, gain, ms, delay) => [[1, 1, 1], [2, .35, .6], [3, .12, .4]].forEach(([k, g, d]) => a.tone(f * k, ms * d, { gain: gain * g, attack: 3, delay }));
  const recipes = {
    tap: (a) => a.noise(30, { freq: 3200, q: 2.5, gain: .16 }),
    place: (a, o) => { const f = penta(60, o); a.noise(12, { filter: 'highpass', freq: 2500, gain: .05 }); a.tone(f * .75, 90, { glide: f * 1.5, gain: .17, attack: 3 }); },
    remove: (a) => a.tone(700, 80, { glide: 330, gain: .13, attack: 3 }),
    undo: (a, o) => [o.redo ? 72 : 76, o.redo ? 76 : 72].forEach((m, i) => a.tone(hz(m), 60 + 20 * i, { type: 'triangle', gain: .1, delay: 55 * i })),
    error: (a) => { a.tone(208, 140, { glide: 156, gain: .06, attack: 5 }); a.tone(196, 160, { glide: 147, gain: .14, attack: 5 }); },
    hint: (a) => [84, 88, 91].forEach((m, i) => a.tone(hz(m), 140, { type: 'triangle', gain: .06, attack: 3, delay: 45 * i })),
    line: (a, o) => bell(a, penta(72, o), .16, 550, 0),
    solve: (a) => { // C5 D5 E5 G5 A5 C6, 85 ms apart, the top note held over a soft G4
      for (let i = 0; i < 6; i++) bell(a, penta(72, { step: i }), i < 5 ? .12 : .15, i < 5 ? 400 : 1300, 85 * i);
      a.tone(hz(67), 1200, { gain: .07, attack: 20, delay: 425 });
    },
    edge: (a) => a.tone(180, 50, { type: 'triangle', gain: .08 }),
  };
  const DETUNE = { tap: 1, place: 1, remove: 1, error: 1, edge: 1 }; // +-12 cents against ear fatigue; tunes stay in tune
  const jitter = pm(0x2545f491);
  let ctx = null, master = null, vol = -1, pending = 0, wait = null, broken = false, ends = [], last = {}, noiseBuf = null, armed = false, unsub = null;
  const AC = () => G.AudioContext || G.webkitAudioContext || null;
  const active = () => { const u = typeof navigator === 'object' && navigator.userActivation; return u ? u.isActive : true; };
  const hidden = () => { const d = doc(); return !!d && d.visibilityState === 'hidden'; };
  function ensure() { // call from a gesture; resume() elsewhere stays pending forever (probe-runtime.md #22)
    const C = AC();
    if (!C || broken) return null;
    try {
      if (!ctx || ctx.state === 'closed') {
        ctx = new C(); vol = -1; ends = []; last = {}; noiseBuf = null;
        const g = ctx.createGain(), k = ctx.createDynamicsCompressor();
        k.threshold.value = -18; k.knee.value = 12; k.ratio.value = 4; k.attack.value = .003; k.release.value = .25;
        g.connect(k); k.connect(ctx.destination); master = g;
      }
      if (ctx.state !== 'running') {
        if (active()) pending = Date.now(); // Safari first tap: sounds may be scheduled while this resume is pending
        wait = Promise.resolve(ctx.resume()).then(() => { pending = 0; }, () => { pending = 0; });
      }
    } catch (e) { broken = true; ctx = null; }
    return ctx;
  }
  function state() {
    if (broken || !AC()) return 'unavailable';
    if (!pref('sound', true)) return 'muted';
    return !ctx ? 'locked' : ctx.state === 'running' ? 'running' : 'suspended';
  }
  function play(name, opts) {
    const r = own(recipes, name) ? recipes[name] : null;
    opts = opts || {};
    if (!r) throw err('play', 'unknown sound', name, RangeError);
    const v = Math.min(1, Math.max(0, +pref('volume', 0.7) || 0)), gain = v * v * 0.9; // squared taper, capped at 0.9
    if (!ctx || !pref('sound', true) || !(gain > 0) || hidden()) return false;
    if (ctx.state !== 'running' && !(pending && Date.now() - pending < 1000)) return false; // nothing queued before unlock
    const now = ctx.currentTime;
    if (now - (last[name] ?? -1) < 0.035) return false; // same-sound gap
    ends = ends.filter((e) => e > now);
    if (ends.length >= 12) return false; // voice cap
    const t0 = now + 0.005 + Math.max(0, +opts.delay || 0) / 1000, cents = own(DETUNE, name) ? (jitter() * 2 - 1) * 12 : 0, nodes = [], srcs = [];
    let end = t0;
    const env = (p, t, peak, att, d) => { // FLOOR -> peak -> FLOOR, exponential both ways
      p.setValueAtTime(FLOOR, t); p.exponentialRampToValueAtTime(Math.max(peak, 2 * FLOOR), t + att); p.exponentialRampToValueAtTime(FLOOR, t + att + d);
    };
    const k = 2 ** (cents / 1200);
    function voice(src, head, ms, o, att) { // src (-> filter) -> envelope gain -> master; stopped once the tail is silent
      const t = t0 + (o.delay || 0) / 1000, g = ctx.createGain(), stop = t + att + ms / 1000 + 0.03;
      env(g.gain, t, o.gain ?? .15, att, ms / 1000); head.connect(g); g.connect(master);
      src.start(t); src.stop(stop); nodes.push(src, g); srcs.push(src); end = Math.max(end, stop);
      return t;
    }
    const a = { // the recipe kit: times in ms from a.t; gain is the voice peak
      t: t0,
      tone(f, ms, o = {}) {
        const osc = ctx.createOscillator();
        osc.type = o.type || 'sine';
        const t = voice(osc, osc, ms, o, (o.attack ?? 4) / 1000);
        osc.frequency.setValueAtTime(f * k, t);
        if (o.glide) osc.frequency.exponentialRampToValueAtTime(o.glide * k, t + ms / 2000);
      },
      noise(ms, o = {}) {
        if (!noiseBuf) { // 0.25 s of xorshift noise, made once: deterministic, no Math.random
          noiseBuf = ctx.createBuffer(1, Math.floor(ctx.sampleRate / 4), ctx.sampleRate);
          const ch = noiseBuf.getChannelData(0);
          for (let i = 0, s = 0x2545f491; i < ch.length; i++) { s ^= s << 13; s ^= s >>> 17; s ^= s << 5; ch[i] = (s >>> 0) / 2147483648 - 1; }
        }
        const src = ctx.createBufferSource(), f = ctx.createBiquadFilter();
        src.buffer = noiseBuf; src.loop = true; src.connect(f); nodes.push(f);
        f.type = o.filter || 'bandpass'; f.Q.value = o.q ?? 1;
        const t = voice(src, f, ms, o, (o.attack ?? 1) / 1000);
        f.frequency.setValueAtTime((o.freq || 3000) * k, t);
      },
    };
    try {
      if (gain !== vol) { master.gain.setValueAtTime(gain, now); vol = gain; }
      r(a, opts);
      if (!srcs.length) return false;
    } catch (e) { console.warn('PZ.feel.play: ' + name + ' failed: ' + e); nodes.forEach((n) => { try { n.disconnect(); } catch (x) { /* already */ } }); return false; }
    let left = srcs.length; // free every node once the last source has ended
    srcs.forEach((s) => { s.onended = () => { if (--left === 0) nodes.forEach((n) => { try { n.disconnect(); } catch (x) { /* already */ } }); }; });
    ends.push(end); last[name] = now;
    return true;
  }
  function unlock() {
    ensure();
    return new Promise((ok) => { const fin = () => ok(state()); if (!ctx || !wait) return fin(); wait.then(fin); setTimeout(fin, 300); });
  }
  function define(name, recipe) {
    if (typeof name !== 'string' || !/^[a-z][\w-]*$/i.test(name)) throw err('sound.define', 'name must be a word', name);
    if (typeof recipe !== 'function') throw err('sound.define', 'recipe must be a function(a, opts)', recipe);
    recipes[name] = recipe;
  }
  function init(o) {
    o = o || {};
    Object.keys(o.sounds || {}).forEach((k) => define(k, o.sounds[k]));
    if (o.prefs !== undefined) { // replaced only when given: a later init({sounds}) must not unmute a muted player
      if (typeof unsub === 'function') unsub();
      prefs = o.prefs || null; // turning sound on from a click creates the context in that click
      unsub = prefs && typeof prefs.subscribe === 'function' ? prefs.subscribe((k, v) => { if (k === 'sound' && v && active()) ensure(); }) : null;
    }
    if (armed || typeof G.addEventListener !== 'function') return;
    armed = true; // user activations: mouse pointerdown (so a first drag stroke is heard), pointerup, keydown, click
    const go = (e) => { if (e && e.type === 'pointerdown' && e.pointerType !== 'mouse') return; if (pref('sound', true) && (!ctx || ctx.state !== 'running')) ensure(); };
    ['pointerdown', 'pointerup', 'keydown', 'click'].forEach((t) => G.addEventListener(t, go, { capture: true, passive: true }));
  }
  function haptic(pattern = 10) { // opt-in; vibrate() returns true even when the frame blocks it, so true is not proof
    const n = typeof navigator === 'object' ? navigator : null;
    if (!pref('haptics', false) || !n || typeof n.vibrate !== 'function') return false;
    try { return n.vibrate(pattern) !== false; } catch (e) { return false; }
  }

  // ---- motion: tokens, reduced-motion variants and WAAPI helpers (null when WAAPI is missing or motion is reduced)
  function reduced() {
    const m = pref('motion', 'auto'); // 'reduce' or 'full' decide; 'auto' or anything else follows the OS, as in PZ.theme
    if (m === 'reduce' || m === 'full') return m === 'reduce';
    try { if (PZ.theme && PZ.theme.reducedMotion) return !!PZ.theme.reducedMotion(); } catch (e) { /* fall through */ }
    try { return !!(typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches); } catch (e) { return false; }
  }
  function motion(kind) {
    const k = kind === 'shake' ? 'error' : kind;
    if (!own(MOTION, k)) throw err('motion', 'unknown kind', kind, RangeError);
    const out = k === 'error' ? 'shake' : k;
    return reduced() ? { ms: 0, easing: 'linear', kind: out === 'shake' ? 'flash' : out }
      : { ms: MOTION[k], easing: k === 'place' ? EASE.back : k === 'error' ? 'linear' : EASE.out, kind: out };
  }
  const anim = (el, frames, o) => { try { return el && typeof el.animate === 'function' ? el.animate(frames, o) : null; } catch (e) { return null; } };
  const settle = (list) => Promise.all(list.filter(Boolean).map((x) => x.finished.catch(() => {}))).then(() => {});
  const POP = [{ transform: 'scale(1)' }, { transform: 'scale(1.08)', offset: 0.4 }, { transform: 'scale(1)' }];
  const pop = (el) => (reduced() ? null : anim(el, POP, { duration: MOTION.place, easing: EASE.back }));
  const PULSE = [{ transform: 'scale(1)' }, { transform: 'scale(1.05)' }, { transform: 'scale(1)' }]; // never filter: it repaints
  const pulse = (el, { ms = MOTION.line } = {}) => (reduced() ? null : anim(el, PULSE, { duration: ms, easing: EASE.out }));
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
  function style() { // feel's CSS, once: the reduced-motion flash and the idle pause; game CSS (unlayered) wins
    const d = doc();
    if (d && d.head && !d.querySelector('style[data-pz-css="feel"]')) {
      const s = d.createElement('style'); s.setAttribute('data-pz-css', 'feel');
      s.textContent = '@layer pz{.is-flash{box-shadow:inset 0 0 0 3px var(--pz-bad,CanvasText)}' +
        '[data-pz-idle] .pz-ambient,[data-pz-idle] [data-pz-ambient]{animation-play-state:paused!important}}';
      d.head.appendChild(s);
    }
  }
  function flip(elements) { // measure now; the game moves the DOM; play() animates each element from its old place
    const first = new Map();
    const fin = (x) => { try { x.finish(); } catch (e) { /* an infinite animation can't finish: leave it running */ } };
    for (const el of elements || []) { try { el.getAnimations().forEach(fin); first.set(el, el.getBoundingClientRect()); } catch (e) { /* not an element */ } }
    return { play(ms = 180) {
      if (reduced() || !(ms > 0)) return Promise.resolve();
      return settle([...first].map(([el, f]) => {
        const l = el.isConnected && el.getBoundingClientRect(), dx = l ? f.left - l.left : 0, dy = l ? f.top - l.top : 0;
        return dx || dy ? anim(el, [{ transform: 'translate(' + dx + 'px,' + dy + 'px)' }, { transform: 'none' }], { duration: ms, easing: EASE.out }) : null;
      }));
    } };
  }

  // ---- ripple, confetti and the win sequence (game-feel-and-ux.md §4)
  const mid = (rows, cols) => ({ r: (rows - 1) >> 1, c: (cols - 1) >> 1 }); // default origin: the centre cell
  const METRIC = { chebyshev: (a, b) => Math.max(a, b), manhattan: (a, b) => a + b, euclid: (a, b) => Math.sqrt(a * a + b * b) };
  function rippleDelays(rows, cols, from, { metric = 'chebyshev', stepMs = MOTION.rippleStep, maxTotalMs = MOTION.rippleMax } = {}) {
    const ok = (n) => Number.isInteger(n) && n > 0;
    if (!ok(rows) || !ok(cols)) throw err('rippleDelays', 'rows and cols must be positive integers', rows + 'x' + cols);
    const f = from || mid(rows, cols), dist = METRIC[metric];
    if (!Number.isFinite(f.r) || !Number.isFinite(f.c)) throw err('rippleDelays', 'from must be {r, c}', JSON.stringify(from));
    if (!dist) throw err('rippleDelays', 'metric must be chebyshev, manhattan or euclid', metric, RangeError);
    const d = [];
    let max = 0;
    for (let r = 0; r < rows; r++) {
      d.push([]);
      for (let c = 0; c < cols; c++) { const v = dist(Math.abs(r - f.r), Math.abs(c - f.c)); d[r].push(v); max = Math.max(max, v); }
    }
    const step = max > 0 ? Math.min(stepMs, maxTotalMs / max) : 0; // the step shrinks so big boards still finish in time
    return d.map((row) => row.map((v) => Math.round(v * step)));
  }
  function ripple(getEl, { rows, cols, from, keyframes = POP } = {}, list = []) { // list: win() keeps the animations to skip them
    if (typeof getEl !== 'function') throw err('ripple', 'getEl must be a function(r, c)', getEl);
    const d = rippleDelays(rows, cols, from);
    if (reduced()) return Promise.resolve();
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
      let el = null;
      try { el = getEl(r, c); } catch (e) { /* no such cell: skip it */ }
      list.push(anim(el, keyframes, { duration: 320, delay: d[r][c], easing: EASE.out }));
    }
    return settle(list);
  }
  function burst(count = 80, seed = 1) { // pure: px/s velocities, spin in rad/s, size, colour index; + - * only
    const rnd = pm(seed), out = [], n = Math.min(500, Math.max(0, Math.floor(+count) || 0)); // Infinity -> 500, NaN -> 0
    for (let i = 0; i < n; i++) {
      out.push({ vx: (rnd() - .5) * 900, vy: -300 - rnd() * 600, spin: (rnd() - .5) * 20, w: 6 + rnd() * 6, h: 4 + rnd() * 4, c: i });
    }
    return out;
  }
  const OKABE = ['#e69f00', '#56b4e9', '#009e73', '#f0e442', '#0072b2', '#d55e00', '#cc79a7'];
  let stopConfetti = () => {};
  function celebrate({ at = null, colors = null, count = 80, ms = 1200, seed = 1 } = {}) {
    const d = doc(), cv = d && d.body && !reduced() && d.createElement('canvas'), g = cv && cv.getContext && cv.getContext('2d');
    if (!g || typeof requestAnimationFrame !== 'function') return Promise.resolve(false);
    let pal = colors && colors.length ? colors : null;
    if (!pal) try { pal = [1, 2, 3, 4, 5, 6].map((i) => PZ.theme.color('piece-' + i)); } catch (e) { /* no theme */ }
    if (!pal || !pal.every(Boolean)) pal = OKABE; // Okabe-Ito
    const W = G.innerWidth || 360, H = G.innerHeight || 640, dpr = Math.min(2, G.devicePixelRatio || 1), parts = burst(count, seed);
    let o = at && typeof at.getBoundingClientRect === 'function' ? at.getBoundingClientRect() : at;
    o = o && Number.isFinite(o.x) ? { x: o.x + (o.width || 0) / 2, y: o.y + (o.height || 0) / 2 } : { x: W / 2, y: H / 3 };
    cv.width = W * dpr; cv.height = H * dpr; cv.setAttribute('aria-hidden', 'true');
    cv.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:2147483646';
    d.body.appendChild(cv);
    return new Promise((ok) => {
      let over = false;
      const t0 = performance.now(), end = () => { if (!over) { over = true; cv.remove(); ok(true); } };
      stopConfetti = end;
      const frame = (now) => {
        const t = Math.max(0, now - t0) / 1000;
        if (over || t * 1000 >= ms) return end();
        g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cv.width, cv.height);
        g.globalAlpha = Math.min(1, 3 - 3 * t * 1000 / ms); // fade over the last third
        for (const p of parts) {
          const cos = Math.cos(p.spin * t) * dpr, sin = Math.sin(p.spin * t) * dpr;
          g.setTransform(cos, sin, -sin, cos, (o.x + p.vx * t) * dpr, (o.y + p.vy * t + 600 * t * t) * dpr);
          g.fillStyle = pal[p.c % pal.length]; g.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
        }
        requestAnimationFrame(frame);
      };
      requestAnimationFrame(frame); setTimeout(end, ms + 100); // rAF stops in hidden frames; the timeout still cleans up
    });
  }
  // The win sequence: settle, sound, haptic, ripple from the last move, confetti; then the card (shell.win). Any tap or
  // key skips: the ripple finishes, the confetti goes, the promise resolves at once with true. The skipping press is
  // swallowed, its click too, so it never lands on Undo or the board. Reduced motion holds the board still instead.
  function win({ cellEl, rows, cols, from, colors, cardMs = MOTION.winPanel } = {}) { // never after Solve or Reveal
    const red = reduced(), f = cellEl ? from || mid(rows, cols) : null, list = [], W = typeof G.removeEventListener === 'function' ? G : null;
    if (cellEl && typeof cellEl !== 'function') throw err('win', 'cellEl must be a function(r, c)', cellEl);
    if (cellEl) rippleDelays(rows, cols, f); // bad arguments throw now, not later in a timer
    const card = red ? MOTION.winHold : Math.min(900, Math.max(MOTION.winSettle, +cardMs || MOTION.winPanel));
    play('solve', { delay: MOTION.winSettle }); // scheduled now, sounds after the settle
    let done, over = false, swallowUntil = 0;
    const t1 = setTimeout(() => { // settle, then haptic, ripple from the last move and confetti from its cell
      haptic([15, 60, 15, 60, 30]);
      if (red) return;
      let at = null;
      if (f) { ripple(cellEl, { rows, cols, from: f }, list); try { at = cellEl(f.r, f.c); } catch (e) { /* no such cell */ } }
      celebrate({ at, colors });
    }, MOTION.winSettle);
    const eat = (e) => { e.preventDefault(); e.stopPropagation(); };
    const click = (e) => { if (Date.now() < swallowUntil) eat(e); W.removeEventListener('click', click, true); }; // the skip's own click
    const skip = (e) => { eat(e); swallowUntil = Date.now() + 800; finish(true); };
    const finish = (skipped) => {
      if (over) return;
      over = true; clearTimeout(t1); clearTimeout(t2);
      if (W) {
        W.removeEventListener('pointerdown', skip, true); W.removeEventListener('keydown', skip, true);
        setTimeout(() => W.removeEventListener('click', click, true), skipped ? 800 : 0);
      }
      if (skipped) { list.forEach((a) => { try { a && a.finish(); } catch (x) { /* gone */ } }); stopConfetti(); }
      done(skipped);
    };
    const t2 = setTimeout(() => finish(false), card);
    if (W) { W.addEventListener('pointerdown', skip, true); W.addEventListener('keydown', skip, true); W.addEventListener('click', click, true); }
    return new Promise((ok) => { done = ok; });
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
    if (typeof onChange === 'function') idleFns.add(onChange);
    if (d && !idleUp) {
      idleUp = true; style();
      for (const t of ['pointerdown', 'pointermove', 'keydown', 'wheel']) d.addEventListener(t, poke, { capture: true, passive: true });
      d.addEventListener('visibilitychange', poke);
    }
    poke();
    return Object.freeze({ get idle() { return idleOn; }, poke, off() { idleFns.delete(onChange); } });
  }
  function loop(step) {
    if (typeof step !== 'function') throw err('loop', 'step must be a function(dt)', step);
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
    if (typeof now !== 'function') throw err('timer', 'now must be a function that returns ms', now); // not Date.now()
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
      const parts = [[h, 'hour'], [m, 'minute'], [x, 'second']].filter(([n], i) => n || (i === 2 && !h && !m));
      return parts.map(([n, w]) => n + ' ' + w + (n === 1 ? '' : 's')).join(' ');
    }
    const two = (n) => String(n).padStart(2, '0');
    return h ? h + ':' + two(m) + ':' + two(x) : m + ':' + two(x);
  }

  PZ.feel = Object.freeze({ version: '0.3.0-pre', init, play, sound: Object.freeze({ unlock, state, define, names: () => Object.keys(recipes) }),
    haptic, MOTION, EASE, reduced, motion, pop, shake, pulse, flip, rippleDelays, ripple, burst, celebrate, win, idle, loop, timer, formatTime });
})(globalThis.PZ = globalThis.PZ || {});
/* ---- core/src/shell.js ---- */
/* PZ.shell: the frame around the board: header (title, timer), toolbar, stage, controls, status and save lines,
 * dialogs instead of alert/confirm (ask, dialog, help, settings), toasts, the win panel, copy and share text.
 * Contract: core/API.md §3.7.
 * API
 *   init({root='#pz-app', title, subtitle, prefs, toolbar, settings, help: {title, body, controls}, on: {undo, redo, hint,
 *         check, restart, new, reset, exportCode, importCode}, store, timer, text}) -> Shell
 *     Shell: els {root, header, title, timer, toolbar, stage, controls, status, save}, setTitle(t, sub), setEnabled(action, on),
 *       bindHistory(h) -> off, bindStore(s) -> off, setStatus(t), announce(t, priority), toast(t, {ms, tone, action}),
 *       ask(t, {title, ok, cancel, danger}) -> Promise<bool>, dialog({title, body, actions, dismissible}) -> Promise<value|null>,
 *       help(), settings(), win({title, stats, share, link, code, next, revealed}) -> Promise<'next'|'close'>,
 *       copy(text, {button}) -> Promise<'clipboard'|'manual'>, destroy()
 *   pure: shareText({title, number, time, moves, hints, curve, grid, solution, link, template, glyphs}) -> {text, alt}
 *           the shape of the solve, not its cells; no URL unless the template names {link}
 *         shareCurve(values, {width = 8}) -> '▁▃▅█' progress samples in time order
 *         shareGrid(rows, {glyphs = 'contrast'|'color'|string[], solution}) -> string   index 0 white, 1 orange/green, 2 blue/yellow, 3 black
 *         shareLeaks(grid, solution) -> bool   true when the grid, cell by cell, tells the solution's values apart
 *   ICONS (names), TEXT
 * Needs PZ.input (announcer, helpText, press). Uses PZ.theme tokens, PZ.feel.haptic, PZ.config.qa when loaded.
 * ENGINE: games call this API; change CONFIG in the game, not this code
 */
/* Sources: research/design/game-feel-and-ux.md §12, §15 + .ux.js (shareText, GLYPH); research/engineering/
 *   html5-puzzle-engineering.dom.js (ask), .md §2.5 (stage CSS); research/platform/probe-runtime.md (clipboard, dialogs)
 */
(function (PZ) {
  'use strict';
  if (PZ.shell) { console.warn('PZ.shell loaded twice; keeping the first copy'); return; }
  const err = (fn, what, got, E = TypeError) => new E('PZ.shell.' + fn + ': ' + what + ' (got ' + String(got) + ')');
  const isFn = (f) => typeof f === 'function', noop = () => {}, NBSP = ' ', SVG = 'http://www.w3.org/2000/svg';
  const report = (e) => { console.error('PZ.shell: a game callback threw', e); try { PZ.config.qa().errors.push(String(e && e.message || e)); } catch (x) { /* no config */ } };
  function call(fn, ...a) { // game callbacks never break the shell; a rejected promise is reported too
    if (!isFn(fn)) return undefined;
    try { const r = fn(...a); if (r && isFn(r.then)) r.then(null, report); return r; } catch (e) { report(e); }
  }
  const qa = (p) => { try { if (PZ.config) PZ.config.qa(p); } catch (e) { /* QA is optional */ } };

  const ROWS_TEXT = { sound: ['Sound'], volume: ['Volume'], motion: ['Motion', 'Auto (follow device)', 'Reduce', 'Full'],
    colors: ['Colours', 'Standard', 'High contrast (colour-blind safe)'], timer: ['Show timer'], haptics: ['Haptics'],
    checking: ['Error checking', 'Off', 'Rule conflicts', 'Wrong answers'], coords: ['Coordinates', 'Before value', 'After value', 'Off'],
    edge: ['At the board edge', 'Say "edge"', 'Play a sound', 'Nothing'], story: ['Story', 'Full', 'Short', 'Off'],
    transfer: ['Transfer progress'], reset: ['Reset progress'] };
  for (const k in ROWS_TEXT) Object.freeze(ROWS_TEXT[k]);
  const TEXT = Object.freeze({ // text: {...} in init overrides any key; rows[name] = [row label, option labels...]
    toolbar: 'Game controls', ok: 'OK', cancel: 'Cancel', close: 'Close', help: 'How to play', controls: 'Controls',
    settings: 'Settings', solved: 'Solved!', revealed: 'Solution shown', code: 'Puzzle code',
    revealedText: 'The answer is on the board. Try another puzzle whenever you like.', copied: 'Copied',
    manual: 'Press Ctrl+C (or long-press) to copy', hapticsNote: 'Works on some Android phones.',
    copyCode: 'Copy save code', pasteCode: 'Paste save code', paste: 'Paste the save code here', load: 'Load',
    loaded: 'Progress loaded', badCode: "That code didn't work. Check that all of it was copied.",
    resetAsk: 'Reset all progress in this game? This cannot be undone.', reset: 'Reset',
    actions: Object.freeze({ undo: 'Undo', redo: 'Redo', hint: 'Hint', check: 'Check', restart: 'Restart', new: 'New puzzle',
      settings: 'Settings', help: 'Help', copy: 'Copy result', next: 'Next puzzle' }),
    rows: Object.freeze(ROWS_TEXT),
    moves: (n) => n + (n === 1 ? ' move' : ' moves'), hints: (n) => n + (n === 1 ? ' hint' : ' hints'), time: (t) => 'time ' + t,
    alt: (head, bits) => (head || 'Puzzle') + ': solved' + bits.map((b) => ', ' + b).join('') + '.',
  });
  const PATHS = { // 24x24 outlines stroked in currentColor, built with createElementNS: no icon font, no emoji
    undo: 'M9 14 4 9l5-5M4 9h11a5 5 0 0 1 0 10h-4', redo: 'm15 14 5-5-5-5m5 5H9a5 5 0 0 0 0 10h4',
    restart: 'M3 12a9 9 0 1 0 2.6-6.4L3 8M3 3v5h5', hint: 'M9 18h6m-5 3h4m1-7c.2-1 .7-1.7 1.5-2.5a6 6 0 1 0-9 0c.8.8 1.3 1.5 1.5 2.5',
    check: 'm20 6-11 11-5-5', new: 'M12 5v14M5 12h14', settings: 'M4 6h16M4 12h16M4 18h16M9 4v4m6 2v4m-8 2v4',
    help: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM9.1 9a3 3 0 0 1 5.8 1c0 2-3 3-3 3m0 4h.01', close: 'M18 6 6 18M6 6l12 12',
    copy: 'M9 9h11v11H9zM5 15H4V4h11v1', next: 'M5 12h14m-6-6 6 6-6 6',
  };
  const ACTIONS = ['undo', 'redo', 'hint', 'check', 'restart', 'new', 'settings', 'help'];
  const ROWS = { sound: 0, volume: 0, motion: ['auto', 'reduce', 'full'], colors: ['standard', 'contrast'], timer: 0, haptics: 0,
    checking: ['off', 'rules', 'answer'], coords: ['before', 'after', 'none'], edge: ['speech', 'sound', 'none'], story: ['full', 'short', 'off'],
    transfer: 0, reset: 0 };

  // ---- pure: share text. Spoiler-free: the game passes counts, a progress curve and glyph indexes, and shareLeaks guards grids
  function clock(ms, long) { // the same output as PZ.feel.formatTime, so shell needs no feel
    const s = Number.isFinite(ms) && ms > 0 ? Math.floor(ms / 1000) : 0, h = Math.floor(s / 3600), m = Math.floor(s / 60) % 60, x = s % 60;
    if (long) return [[h, 'hour'], [m, 'minute'], [x, 'second']].filter(([n], i) => n || (i === 2 && !h && !m)).map(([n, w]) => n + ' ' + w + (n === 1 ? '' : 's')).join(' ');
    return (h ? h + ':' + String(m).padStart(2, '0') : m) + ':' + String(x).padStart(2, '0');
  }
  const GLYPHS = { contrast: ['⬜', '\u{1F7E7}', '\u{1F7E6}', '⬛'], color: ['⬜', '\u{1F7E9}', '\u{1F7E8}', '⬛'] }, BARS = '▁▂▃▄▅▆▇█';
  const LEAK = 'the grid shows the solution. Fix: share the shape of the solve (time, moves, hints, curve), not the cells';
  function shareGrid(rows, { glyphs = 'contrast', solution } = {}) { // 'standard' (the colors pref value) means 'color'
    const g = Array.isArray(glyphs) ? glyphs.map(String) : glyphs === 'contrast' ? GLYPHS.contrast : glyphs === 'color' || glyphs === 'standard' ? GLYPHS.color : null;
    if (!g || !g.length) throw err('shareGrid', "glyphs must be 'color', 'contrast' or an array of strings", glyphs, RangeError);
    if (!Array.isArray(rows) || !rows.every(Array.isArray)) throw err('shareGrid', 'rows must be an array of arrays', rows);
    const out = rows.map((row) => row.map((i) => {
      if (!Number.isInteger(i) || i < 0 || i >= g.length) throw err('shareGrid', 'each cell must index glyphs', i, RangeError);
      return g[i];
    }).join('')).join('\n');
    if (solution != null && shareLeaks(rows, solution)) throw err('shareGrid', LEAK, 'a copy of the solution', RangeError);
    return out;
  }
  const cells = (x) => (typeof x === 'string' ? [...x.replace(/\n/g, '')] : Array.isArray(x) ? x.flatMap((r) => (typeof r === 'string' ? [...r] : Array.isArray(r) ? r : [r])) : []);
  function shareLeaks(grid, solution) { // compares cell by cell in reading order, so pass the grid and solution with one shape
    const g = cells(grid), s = cells(solution), by = new Map(), all = new Map(), add = (m, k) => m.set(k, (m.get(k) || 0) + 1), top = (m) => Math.max(0, ...m.values());
    if (!g.length || g.length !== s.length) return false;
    g.forEach((x, i) => { const k = String(s[i]); add(by.get(String(x)) || by.set(String(x), new Map()).get(String(x)), k); add(all, k); });
    let hit = 0;
    for (const m of by.values()) hit += top(m);
    const base = s.length - top(all); // cells a reader gets wrong by guessing the commonest value
    return base > 0 && (s.length - hit) * 10 <= base; // the glyphs explain 90% or more of what the guess gets wrong
  }
  function shareCurve(v, { width = 8 } = {}) { // the last sample of each time slice, scaled to the largest (or to 1)
    if (!Array.isArray(v) || !v.every(Number.isFinite)) throw err('shareCurve', 'values must be an array of finite numbers', v);
    if (!Number.isInteger(width) || width < 1 || width > 30) throw err('shareCurve', 'width must be an integer from 1 to 30', width, RangeError);
    const n = Math.min(width, v.length), hi = v.reduce((a, x) => Math.max(a, x), 1);
    return Array.from({ length: n }, (_, i) => BARS[Math.round(Math.max(0, v[Math.ceil((i + 1) * v.length / n) - 1]) / hi * 7)]).join('');
  }
  const TOKENS = ['title', 'number', 'time', 'moves', 'hints', 'curve', 'grid', 'link'];
  function shareText(o = {}) {
    if (!o || typeof o !== 'object') throw err('shareText', 'options must be an object', o);
    const ok = (n) => Number.isFinite(n) && n >= 0, str = (v) => (v == null ? '' : String(v));
    const v = { title: str(o.title), number: o.number == null ? '' : '#' + o.number, time: ok(o.time) ? clock(o.time) : '',
      moves: ok(o.moves) ? TEXT.moves(o.moves) : '', hints: o.hints > 0 ? TEXT.hints(o.hints) : '', link: str(o.link),
      curve: Array.isArray(o.curve) ? shareCurve(o.curve) : str(o.curve), grid: Array.isArray(o.grid) ? shareGrid(o.grid, { glyphs: o.glyphs }) : str(o.grid) };
    if (o.solution != null && v.grid && shareLeaks(Array.isArray(o.grid) ? o.grid : v.grid, o.solution)) { // owners see it in QA; viewers still share
      v.grid = ''; console.error('PZ.shell.shareText: ' + LEAK); try { PZ.config.qa().errors.push('PZ.shell.shareText: ' + LEAK); } catch (e) { /* no config */ }
    }
    const tpl = o.template == null ? '{title} {number} · {time} · {moves} · {hints}\n{curve}\n{grid}' : String(o.template); // {link} opts in to a URL
    const text = tpl.split('\n').map((line) => { // empty tokens drop their ' · ' separator, and their line if nothing is left
      let gap = false; // lines without an empty token stay exactly as written (a grid of custom glyphs may hold spaces)
      const sub = line.replace(/\{(\w*)\}/g, (m, k) => { if (!TOKENS.includes(k)) throw err('shareText', 'unknown template token', m); gap = gap || !v[k]; return v[k]; });
      const out = gap ? sub.split(' · ').map((s) => s.trim()).filter(Boolean).join(' · ') : sub;
      return out || !gap ? out : null;
    }).filter((l) => l !== null).join('\n');
    const bits = [v.time && TEXT.time(clock(o.time, true)), v.moves, v.hints].filter(Boolean);
    return { text, alt: TEXT.alt((v.title + ' ' + v.number).trim(), bits) }; // screen readers read every emoji aloud
  }

  // ---- CSS, injected once; game CSS is unlayered and always wins
  const V = (n, f) => 'var(--pz-' + n + ',' + f + ')';
  const INK = V('ink', 'CanvasText'), MUTED = V('ink-muted', 'CanvasText'), EDGE = V('edge', 'GrayText'), SURF = V('surface', 'Canvas');
  const CSS = '@layer pz{:root:not([data-pz-mode]){color-scheme:light dark}[data-theme=light]:not([data-pz-mode]){color-scheme:light}' +
    '[data-theme=dark]:not([data-pz-mode]){color-scheme:dark}html,body{height:100%}body{margin:0;background:' + V('bg', 'Canvas') +
    ';color:' + INK + ';font:16px/1.45 ' + V('font', 'system-ui,sans-serif') + '}' +
    '.pz-sr{position:absolute!important;width:1px;height:1px;margin:-1px;padding:0;border:0;overflow:hidden;clip-path:inset(50%);white-space:nowrap}' +
    '.pz-root{container:pz/inline-size;height:100%}.pz-shell{box-sizing:border-box;min-height:100%;max-width:1240px;margin:0 auto;display:grid;gap:8px;' +
    'padding:8px max(16px,env(safe-area-inset-right)) max(8px,env(safe-area-inset-bottom)) max(16px,env(safe-area-inset-left));' +
    'grid-template:"head" auto "tools" auto "stage" minmax(0,1fr) "ctrl" auto "foot" auto/minmax(0,1fr)}' +
    '.pz-head{grid-area:head;display:flex;flex-wrap:wrap;align-items:baseline;gap:0 12px}.pz-head h1{flex:1;margin:0;font:700 1.25rem/1.3 ' +
    V('font-display', 'system-ui,sans-serif') + '}.pz-sub{order:3;flex-basis:100%;margin:0}.pz-sub,.pz-timer,.pz-foot,.pz-note,.pz-stats dt{color:' + MUTED +
    '}.pz-timer{font-variant-numeric:tabular-nums}.pz-tools{grid-area:tools;display:flex;flex-wrap:wrap;justify-content:center;gap:6px}' +
    '.pz-tools:empty,.pz-ctrl:empty{display:none}.pz-tools .pz-lbl{display:none}' +
    '.pz-stage{grid-area:stage;container-type:size;min-height:18rem;min-width:0;display:grid;place-items:center}.pz-stage>*{max-width:100%}' +
    '.pz-stage>[data-pz-board]{width:min(100%,calc(var(--pz-cols,9) * var(--pz-cell-max,64px)),calc(100cqb * var(--pz-cols,1) / var(--pz-rows,1)))}' +
    '.pz-ctrl{grid-area:ctrl;min-width:0}.pz-foot{grid-area:foot;font-size:.875rem}.pz-foot p{margin:0;min-height:1.45em}' +
    '@container pz (min-width:480px){.pz-tools .pz-lbl{display:inline}}@container pz (min-width:900px){.pz-shell{column-gap:24px;' +
    'grid-template:"head head" auto "stage tools" auto "stage ctrl" auto "stage foot" minmax(0,1fr)/minmax(0,1fr) minmax(16rem,22rem)}.pz-tools{justify-content:flex-start}}' +
    '.pz-btn{box-sizing:border-box;min-width:' + V('target', '44px') + ';min-height:' + V('target', '44px') + ';display:inline-flex;align-items:center;' +
    'justify-content:center;gap:6px;padding:0 12px;border:1px solid ' + EDGE + ';border-radius:' + V('radius-sm', '8px') + ';background:' + SURF +
    ';color:' + INK + ';font:inherit;font-weight:600;cursor:pointer;touch-action:manipulation}.pz-btn.is-primary{border:2px solid ' + V('primary', 'ButtonText') +
    ';background:' + V('primary', 'ButtonFace') + ';color:' + V('on-primary', 'ButtonText') + '}.pz-btn.is-danger{border:2px solid;color:' + V('bad', 'CanvasText') +
    '}.pz-btn[aria-disabled=true]{opacity:.45;cursor:default}.pz-icon{width:24px;height:24px;flex:none;fill:none;stroke:currentColor;stroke-width:2;' +
    'stroke-linecap:round;stroke-linejoin:round}.pz-btn:focus-visible,.pz-dlg :is(input,textarea):focus-visible{outline:' + V('focus-w', '3px') +
    ' solid ' + V('focus', 'CanvasText') + ';outline-offset:2px}.pz-dlg{box-sizing:border-box;width:min(30rem,calc(100% - 32px));max-height:calc(100% - 32px);' +
    'overflow:auto;padding:20px;border:1px solid ' + EDGE + ';border-radius:' + V('radius', '14px') + ';background:' + SURF + ';color:' + INK +
    '}.pz-dlg::backdrop{background:rgb(0 0 0/.5)}.pz-dlg.is-fallback{position:fixed;inset:0;z-index:100;margin:auto;height:fit-content;' +
    'box-shadow:0 0 0 100vmax rgb(0 0 0/.5)}.pz-dlg h2{margin:0 0 12px;font-size:1.25rem}.pz-dlg h3{margin:16px 0 4px;font-size:1rem}' +
    '.pz-dlg :is(p,ul,dl,pre){margin:0 0 12px}.pz-acts{display:flex;flex-wrap:wrap;justify-content:flex-end;gap:8px;margin-top:16px}' +
    '.pz-stats{display:flex;flex-wrap:wrap;gap:8px 24px}.pz-stats dt{font-size:.875rem}.pz-stats dd{margin:0;font:700 1.5rem/1.2 ' + V('font-num', 'system-ui') +
    ';font-variant-numeric:tabular-nums}.pz-share{font:inherit;line-height:1.2;white-space:pre-wrap}.pz-dlg fieldset{border:0;margin:0 0 8px;padding:0}' +
    '.pz-dlg legend{padding:0;font-weight:600}.pz-opt{display:flex;align-items:center;gap:12px;min-height:44px}.pz-opt.is-switch{justify-content:space-between;' +
    'font-weight:600}.pz-opt input{width:24px;height:24px;margin:0;flex:none;accent-color:' + V('primary', 'auto') + '}.pz-opt input[type=range]{flex:1}' +
    '.pz-note{margin:-4px 0 8px;font-size:.875rem}.pz-ta{box-sizing:border-box;width:100%;margin-top:4px;font:inherit;color:inherit;background:' +
    V('bg', 'Canvas') + '}.pz-err{color:' + V('bad', 'CanvasText') + '}.pz-toast{position:fixed;z-index:200;left:50%;bottom:max(16px,env(safe-area-inset-bottom));' +
    'transform:translateX(-50%);box-sizing:border-box;width:max-content;max-width:calc(100% - 32px);display:flex;align-items:center;gap:12px;min-height:44px;' +
    'padding:6px 8px 6px 16px;border-radius:' + V('radius-sm', '8px') + ';background:' + INK + ';color:' + V('bg', 'Canvas') + ';box-shadow:0 4px 16px rgb(0 0 0/.3)}' +
    '.pz-toast[data-tone=ok]{border-left:6px solid ' + V('ok', 'Canvas') + '}.pz-toast[data-tone=warn]{border-left:6px solid ' + V('warn', 'Canvas') + '}' +
    '.pz-toast .pz-btn{background:none;color:inherit;border-color:currentColor;outline-color:currentColor}@media (forced-colors:active){.pz-toast{border:2px solid}}}';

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
  function icon(name) {
    const s = D().createElementNS(SVG, 'svg'), p = D().createElementNS(SVG, 'path');
    for (const [k, v] of [['viewBox', '0 0 24 24'], ['class', 'pz-icon'], ['aria-hidden', 'true'], ['focusable', 'false']]) s.setAttribute(k, v);
    p.setAttribute('d', PATHS[name] || name);
    s.append(p);
    return s;
  }
  function btn(label, action, cls, ic) { // icon buttons keep their name in aria-label and title when the label is hidden
    const b = h('button', { type: 'button', class: 'pz-btn' + (cls ? ' ' + cls : ''), 'data-pz-action': action });
    if (ic) { b.append(icon(ic), h('span', { class: 'pz-lbl' }, label)); b.setAttribute('aria-label', label); b.title = label; } else b.textContent = label;
    return b;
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
    const T = Object.assign({}, TEXT, tx, { actions: Object.assign({}, TEXT.actions, tx.actions), rows: Object.assign({}, TEXT.rows, tx.rows) });
    if (prefs && !(isFn(prefs.get) && isFn(prefs.set) && isFn(prefs.subscribe))) throw err('init', 'prefs must come from PZ.state.prefs', prefs);
    if (timer && !isFn(timer.elapsed)) throw err('init', 'timer must come from PZ.feel.timer', timer);
    if (o.help != null && (typeof o.help !== 'object' || Array.isArray(o.help) || o.help.nodeType)) throw err('init', 'help must be { title, body, controls }', o.help);
    const pref = (k, d) => { try { return prefs ? prefs.get(k) : d; } catch (e) { return d; } };
    const tools = (o.toolbar || ['undo', 'redo', 'restart', 'settings', 'help']).map((t) => {
      if (typeof t === 'string') {
        if (!ACTIONS.includes(t)) throw err('init', 'unknown toolbar action', t, RangeError);
        if (['hint', 'check', 'new'].includes(t) && !isFn(on[t])) throw err('init', 'toolbar "' + t + '" needs on.' + t, on[t]);
        return { action: t, label: T.actions[t], icon: t };
      }
      if (!t || !/^[a-z][\w-]*$/i.test(t.action) || typeof t.label !== 'string' || !isFn(t.run)) throw err('init', 'a custom toolbar button needs {action, label, run}', t && t.action);
      return t;
    });
    const rows = (o.settings || ['sound', 'motion', 'colors', 'timer']).slice();
    const canBuzz = typeof navigator === 'object' && navigator && isFn(navigator.vibrate) && pref('haptics', null) !== null;
    if (canBuzz && !rows.some((r) => (r && r.name || r) === 'haptics')) { // after timer, else before transfer and reset, else last
      const end = rows.findIndex((r) => r === 'transfer' || r === 'reset');
      rows.splice(rows.indexOf('timer') + 1 || (end < 0 ? rows.length : end), 0, 'haptics');
    }
    for (const r of rows) {
      const name = typeof r === 'string' ? r : r && r.name;
      if (typeof r === 'string' ? !Object.keys(ROWS).includes(r) : !(r && typeof r.name === 'string' && typeof r.label === 'string')) throw err('init', 'unknown settings row', name, RangeError);
      if (r === 'transfer' && !(isFn(on.exportCode) && isFn(on.importCode))) throw err('init', 'the transfer row needs on.exportCode and on.importCode', on.exportCode);
      if (r === 'reset' && !isFn(on.reset)) throw err('init', 'the reset row needs on.reset', on.reset);
      if (prefs && r !== 'transfer' && r !== 'reset') prefs.get(name); // an unknown pref throws its TypeError now, not in a click
    }

    // ---- layout: header, toolbar, stage, controls, footer; one column, two from 900 px (container queries)
    if (mounted.has(root)) mounted.get(root)(); // init twice on one root: no leaked timer, key listener or subscriptions
    if (!doc.querySelector('style[data-pz-css="shell"]')) { const st = h('style', { 'data-pz-css': 'shell' }); st.textContent = CSS; (doc.head || doc.body).append(st); }
    const P = (tag, part, cls, a) => h(tag, Object.assign({ 'data-pz-part': part, class: cls }, a));
    const title = P('h1', 'title'), sub = h('p', { class: 'pz-sub' }), timerEl = P('span', 'timer', 'pz-timer', { role: 'timer' });
    const header = P('header', 'header', 'pz-head'), toolbar = P('div', 'toolbar', 'pz-tools', { role: 'group', 'aria-label': T.toolbar });
    const stage = P('main', 'stage', 'pz-stage'), controls = P('div', 'controls', 'pz-ctrl'), status = P('p', 'status'), save = P('p', 'save');
    header.append(title, timerEl, sub);
    const shellEl = h('div', { class: 'pz-shell' }, header, toolbar, stage, controls, h('footer', { class: 'pz-foot' }, status, save));
    root.classList.add('pz-root');
    root.replaceChildren(shellEl);
    const pressed = isFn(PZ.input.press) ? PZ.input.press(doc, { selector: '.pz-btn,[data-pz-press]' }) : null; // .is-down while held
    let hist = null, unHist = noop, unStore = noop, toastEl = null, toastT = 0, toastBack = null;
    for (const t of tools) {
      const b = btn(t.label, t.action, '', t.icon || (t.run ? null : t.action));
      b.addEventListener('click', () => {
        if (b.getAttribute('aria-disabled') === 'true') return; // disabled with aria-disabled, so focus is never dropped
        const a = t.action, H = hist;
        const fn = t.run || (a === 'settings' ? settings : a === 'help' ? help : on[a] || (H && isFn(H[a]) ? () => H[a]() : null));
        const m = call(fn);
        if (typeof m === 'string' && m) announce(m);
      });
      toolbar.append(b);
    }
    const showTimer = () => {
      timerEl.hidden = !timer || pref('timer', true) === false; // hidden only: the timer keeps running
      const t = timerEl.hidden ? '' : clock(call(() => timer.elapsed()));
      if (t && timerEl.textContent !== t) timerEl.textContent = t;
    };
    const tick = timer ? setInterval(showTimer, 500) : 0;
    const unPrefs = prefs ? prefs.subscribe((k) => { if (k === 'timer') showTimer(); }) : noop;
    const onKey = (e) => { // '?' opens help, except in text fields, in dialogs, or when the board already used the key
      const t = e.target || {};
      if (e.key !== '?' || e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey || stack.length || t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName)) return;
      e.preventDefault(); help();
    };
    doc.addEventListener('keydown', onKey);

    // ---- lines and announcements
    function say(text, p = 'polite') {
      const top = stack[stack.length - 1], t = String(text);
      if (top) top.live.textContent = top.live.textContent === t ? t + NBSP : t; // a repeat must change the DOM to be read again
      else PZ.input.announce(t, p);
    }
    function setStatus(t) { status.textContent = t == null ? '' : String(t); }
    function announce(t, p) { say(t, p); setStatus(t); }
    function setTitle(t, s) { title.textContent = String(t); if (s !== undefined) { sub.textContent = s || ''; sub.hidden = !s; } }
    function setEnabled(action, yes) {
      for (const b of toolbar.children) if (b.getAttribute('data-pz-action') === action) yes ? b.removeAttribute('aria-disabled') : b.setAttribute('aria-disabled', 'true');
    }
    function bindHistory(H) { // undo, redo and restart follow the history; __qa.moves too
      if (H && !isFn(H.subscribe)) throw err('bindHistory', 'needs a PZ.state.history', H); // before the old binding ends
      unHist(); hist = H || null;
      if (!H) return noop;
      const f = () => { setEnabled('undo', H.canUndo); setEnabled('redo', H.canRedo); setEnabled('restart', H.state !== H.initial); qa({ moves: H.moves }); };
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
    function hideToast() { // a toast button that had focus hands it back, so it never falls to <body>
      clearTimeout(toastT);
      const had = toastEl && toastEl.contains(doc.activeElement);
      if (toastEl) toastEl.remove();
      if (had && toastBack && toastBack.isConnected) toastBack.focus();
      toastEl = null;
    }
    function toast(text, { ms = 4000, tone = 'info', action } = {}) { // one at a time; never takes focus
      if (!['info', 'ok', 'warn'].includes(tone)) throw err('toast', "tone must be 'info', 'ok' or 'warn'", tone, RangeError);
      hideToast(); toastBack = doc.activeElement;
      const el = toastEl = h('div', { class: 'pz-toast', 'data-pz-part': 'toast', 'data-tone': tone }, h('span', {}, String(text)));
      if (action) { const b = btn(String(action.label), 'toast'); b.addEventListener('click', () => { hideToast(); call(action.run); }); el.append(b); }
      const top = stack[stack.length - 1];
      (top ? top.d : doc.body).append(el); // inside an open modal, or it would sit behind the backdrop
      say(text);
      const arm = () => { toastT = setTimeout(() => (el.contains(doc.activeElement) || el.matches(':hover') ? arm() : el === toastEl && hideToast()), ms); };
      arm();
    }

    // ---- dialogs: <dialog>.showModal(), else a role="dialog" box with a focus trap. Focus goes in and back to the opener.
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
          stack.splice(i, 1); x.off.forEach(call);
          try { if (d.open && isFn(d.close)) d.close(); } catch (e) { /* removed below anyway */ }
          d.remove();
          if (opener && opener.isConnected && isFn(opener.focus)) opener.focus();
          resolve(v === undefined ? null : v);
        }
        d.addEventListener('cancel', (e) => { e.preventDefault(); if (dismissible) done(dismiss); }); // Escape
        d.addEventListener('close', () => done(dismiss));
        doc.body.append(d); stack.push(x);
        let native = isFn(d.showModal);
        try { if (native) d.showModal(); } catch (e) { native = false; }
        if (!native) {
          for (const [k, v] of [['role', 'dialog'], ['aria-modal', 'true'], ['open', '']]) d.setAttribute(k, v);
          d.classList.add('is-fallback');
          d.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') { e.preventDefault(); if (dismissible) done(dismiss); return; }
            const f = [...d.querySelectorAll('button,input,textarea,select,[href]')].filter((n) => !n.disabled), a = f[0], z = f[f.length - 1];
            if (e.key === 'Tab' && f.length && (doc.activeElement === (e.shiftKey ? a : z) || !f.includes(doc.activeElement))) { e.preventDefault(); (e.shiftKey ? z : a).focus(); }
          });
        }
        // focus() needs no user activation check: Chromium honours it in the frame, and a browser that refuses ignores it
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
    function choose({ title, body, actions, dismissible = true } = {}, kind = 'custom', focus) {
      const acts = actions && actions.length ? actions : [{ label: T.close, value: null }];
      if (!Array.isArray(acts) || acts.some((a) => !a || typeof a.label !== 'string')) throw err('dialog', 'actions must be [{label, value}]', actions);
      return modal(kind, title, (x) => {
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
      const o2 = o.help || {};
      return modal('help', o2.title || T.help, (x) => {
        fillBody(x.body, o2.body);
        if (o2.controls !== false) {
          const lines = PZ.input.helpText(o2.controls && typeof o2.controls === 'object' ? o2.controls : {});
          x.body.append(h('h3', {}, T.controls), h('ul', {}, ...lines.map((l) => h('li', {}, l))));
        }
        return closeBtn(x);
      });
    }

    // ---- settings: every row writes prefs at once and follows changes made elsewhere; no theme switch (the platform owns it)
    function settings() {
      return modal('settings', T.settings, (x) => {
        const sync = [], resync = () => sync.forEach((f) => f());
        const put = (k, v) => { if (!prefs.set(k, v)) resync(); if (k === 'haptics' && v && PZ.feel) call(PZ.feel.haptic, 20); };
        for (const r of rows) {
          const name = r.name || r, own = typeof r === 'object', L = own ? [r.label].concat((r.options || []).map((p) => p.label)) : [].concat(T.rows[name] || name);
          const vals = own ? r.options && r.options.map((p) => p.value) : ROWS[name], note = own ? r.help : name === 'haptics' && T.hapticsNote;
          const nid = note ? uid() : null;
          let el;
          if (name === 'transfer') {
            const c = btn(T.copyCode, 'copy-code', ''), p = btn(T.pasteCode, 'paste-code', '');
            c.addEventListener('click', () => { const code = call(on.exportCode); if (typeof code === 'string') copy(code, { button: c }); });
            p.addEventListener('click', paste);
            el = h('fieldset', {}, h('legend', {}, L[0]), h('div', { class: 'pz-acts' }, c, p));
          } else if (name === 'reset') {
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
            const range = name === 'volume', inp = h('input', range ? { type: 'range', min: 0, max: 100, step: 5 } : { type: 'checkbox', role: 'switch' });
            if (nid) inp.setAttribute('aria-describedby', nid);
            inp.addEventListener(range ? 'input' : 'change', () => put(name, range ? inp.value / 100 : inp.checked));
            sync.push(() => { if (range) inp.value = Math.round(pref(name, 0) * 100); else inp.checked = !!pref(name); });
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
    function paste() {
      return modal('custom', T.pasteCode, (x) => {
        const id = uid(), bad = h('p', { class: 'pz-err', id: uid() }); // the error message describes the textarea
        const ta = h('textarea', { id, rows: 4, class: 'pz-ta', spellcheck: 'false', autocomplete: 'off', 'aria-describedby': bad.id });
        const load = btn(T.load, 'load', 'is-primary');
        load.addEventListener('click', () => {
          const r = call(on.importCode, ta.value.trim()); // true, or a message (string) saying why not
          if (r === true) { x.done(true); toast(T.loaded, { tone: 'ok' }); } else { bad.textContent = typeof r === 'string' && r ? r : T.badCode; say(bad.textContent); }
        });
        x.body.append(h('label', { for: id }, T.paste), ta, bad);
        closeBtn(x, false, T.cancel, '');
        x.acts.append(load);
        return ta;
      });
    }

    // ---- win panel and copy
    function win(w = {}) {
      const rev = !!w.revealed, sh = rev || w.share == null ? null : typeof w.share === 'string' ? { text: w.share } : w.share;
      if (w.stats != null && !(Array.isArray(w.stats) && w.stats.every((s) => s && typeof s === 'object'))) throw err('win', 'stats must be an array of { label, value }', w.stats);
      if (w.next && !isFn(w.next.run)) throw err('win', 'next.run must be a function', w.next.run);
      if (sh && (typeof sh !== 'object' || sh.text == null)) throw err('win', 'share must be a string or shareText()\'s { text, alt }', sh);
      qa({ state: 'solved' });
      return modal('win', w.title || (rev ? T.revealed : T.solved), (x) => {
        if (rev) x.body.append(h('p', {}, T.revealedText)); // a plain summary: no share, no celebration
        if (w.stats && w.stats.length) x.body.append(h('dl', { class: 'pz-stats' }, ...w.stats.map((s) => h('div', {}, h('dt', {}, String(s.label)), h('dd', {}, String(s.value))))));
        if (w.code) x.body.append(h('p', {}, T.code + ': ', h('strong', {}, String(w.code))));
        if (sh) x.body.append(h('pre', { class: 'pz-share', 'aria-hidden': 'true' }, String(sh.text)), h('p', { class: 'pz-sr' }, String(sh.alt || sh.text)));
        let first = closeBtn(x, 'close', T.close, '');
        if (sh) {
          const b = first = btn(T.actions.copy, 'copy', '', 'copy'), t = String(sh.text), link = w.link ? String(w.link) : '';
          b.addEventListener('click', () => copy(link && !t.includes(link) ? t + '\n' + link : t, { button: b }));
          x.acts.append(b);
        }
        if (w.next) { first = closeBtn(x, 'next', String(w.next.label || T.actions.next)); first.setAttribute('data-pz-action', 'next'); }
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
      const box = () => { const id = uid(); return h('div', { class: 'pz-copy' }, h('label', { for: id }, T.manual), h('textarea', { id, readonly: true, rows: 4, class: 'pz-ta' })); };
      const at = button && button.isConnected && button.closest('.pz-acts');
      if (!at) return modal('custom', T.actions.copy, (x) => { const w = box(); x.body.append(w); closeBtn(x); const ta = w.lastChild; ta.value = s; return ta; });
      let w = at.nextElementSibling;
      if (!w || !w.classList.contains('pz-copy')) { w = box(); at.after(w); }
      const ta = w.lastChild;
      ta.value = s; ta.focus(); ta.select();
    }
    function destroy() {
      clearInterval(tick); unHist(); unStore(); unPrefs(); hideToast(); doc.removeEventListener('keydown', onKey); if (pressed) pressed.destroy();
      if (mounted.get(root) === destroy) mounted.delete(root);
      stack.slice().forEach((x) => x.done(null));
      shellEl.remove(); root.classList.remove('pz-root');
    }

    setTitle(o.title, o.subtitle || '');
    showTimer();
    if (o.store) bindStore(o.store);
    mounted.set(root, destroy);
    const els = Object.freeze({ root, header, title, timer: timerEl, toolbar, stage, controls, status, save });
    return Object.freeze({ els, setTitle, setEnabled, bindHistory, bindStore, setStatus, announce, toast, ask, dialog, help, settings, win, copy, destroy });
  }

  PZ.shell = Object.freeze({ version: '0.2.0-pre', init, shareText, shareGrid, shareCurve, shareLeaks, ICONS: Object.freeze(Object.keys(PATHS)), TEXT });
})(globalThis.PZ = globalThis.PZ || {});
/* ---- core/src/story.js ---- */
/* PZ.story: optional story beats around a puzzle: check CONFIG.story and each puzzle's beats, run them in full, short
 * or off mode, keep seen beats on the device, list the journal, seal endings. The puzzle never reads the story: a story
 * fault turns the story off and never blocks play. Contract: core/API.md §3.8.
 * API
 *   check(cfg, {content, triggers, keys(item, on), labels(item), reveals(item, key)}) -> {errors, warnings, mode}
 *   mode(cfgMode, pref, ok = true) -> 'full'|'short'|'off'   the viewer's Story setting can only lower CONFIG's mode
 *   run({story, item, app, prefs, ok, shell, show(beat), text}) -> {mode(), fire(on, key, {unlock}) -> Promise<beats>,
 *     seen(), journal(), reset()}   beat: {id, on, kind: 'card'|'inline'|'ending', text, parts, who, alt, log}
 *   beats(item, {on, key}, seen, mode); journal(item, seen, opened) -> [{id, text, log}]; markup('a ~~b~~') -> [{text, struck}]
 *   seal(payload, key, {subtle, bytes}) -> Promise<'v1:salt:iv:text'>; open(sealed, key, {subtle}) -> Promise<payload>
 *   norm(s) -> 'WAITINGROOM' (a seal key from the solution); TRIGGERS, CAPS, TEXT, version
 * Sealing is deterrence, not security: anyone who runs the solver can open a sealed ending.
 * Uses PZ.state (storage, prefs 'story'), PZ.shell (dialog, announce), PZ.config (qa, near) when loaded.
 * ENGINE: games call this API; change CONFIG in the game, not this code
 */
/* Sources: research/craft/narrative-puzzles.md §4.2, §4.8, §5; the Marrowby Lost Property validator and seal (ported,
 *   not imported: core never depends on a game).
 */
(function (PZ) {
  'use strict';
  if (PZ.story) { console.warn('PZ.story loaded twice; keeping the first copy'); return; }
  const G = globalThis, isFn = (f) => typeof f === 'function', isObj = (v) => !!v && typeof v === 'object' && !Array.isArray(v), q = JSON.stringify;
  const err = (fn, what, got, E = TypeError) => new E('PZ.story.' + fn + ': ' + what + ' (got ' + String(got) + ')');
  const qa = (m) => { console.error(m); try { PZ.config.qa().errors.push(m); } catch (e) { /* no config */ } };
  const TRIGGERS = Object.freeze({ start: 'card', unit: 'card', node: 'card', progress: 'inline', mistake: 'inline', hint: 'inline',
    idle: 'inline', return: 'inline', solved: 'ending', revealed: 'ending' });
  const CAPS = Object.freeze({ hook: [12, 70], intro: [40, 240], card: [60, 320], inline: [0, 90], ending: [80, 640], recap: [25, 160],
    log: [0, 92], alt: [0, 120], item: 450 }); // [words, characters]; item: story words per puzzle
  const TEXT = Object.freeze({ skip: 'Skip story', continue: 'Continue', struck: 'crossed out:' });
  const okId = (v) => typeof v === 'string' && /^[a-z0-9-]{1,30}$/.test(v), MODES = ['off', 'short', 'full'], BEAT = ['id', 'on', 'key', 'who', 'text', 'sealed', 'alt', 'log', 'once'];
  const IDS = 'must be lowercase letters, digits and hyphens, 1 to 30 long. Fix: use an id such as ';
  const plain = (s) => String(s).replace(/~~/g, ''), chars = (s) => [...plain(s)].length, words = (s) => plain(s).split(/\s+/).filter(Boolean).length;
  const has = (t, w) => new RegExp('(^|[^\\p{L}\\p{N}])' + String(w).toLowerCase().replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '(?![\\p{L}\\p{N}])', 'u').test(String(t).toLowerCase());
  const near = (s, l) => { try { return PZ.config.near(String(s), l); } catch (e) { return ''; } }, mean = (s, l) => near(s, l).replace(' Did', ' Fix: did');
  const one = (k) => (k.length === 1 ? k[0] : 'one of ' + k.slice(0, 8).join(', ') + (k.length > 8 ? ', …' : ''));

  // ---- check: every message is "CONFIG.path problem. Fix: …"; errors turn the story off, warnings go to the owner
  function check(cfg, o = {}) {
    const errors = [], warnings = [], E = (p, m) => errors.push('CONFIG.' + p + ' ' + m), W = (p, m) => warnings.push('CONFIG.' + p + ' ' + m);
    const st = cfg && cfg.story, res = (m) => ({ errors, warnings, mode: errors.length ? 'off' : m });
    if (st == null) return res('off');
    if (!isObj(st)) { E('story', 'must be an object such as { mode: "full", cast: [] }. Fix: remove it to play without a story.'); return res('off'); }
    const ck = o.content || ['episodes', 'puzzles', 'levels'].find((k) => Array.isArray(cfg[k])) || 'puzzles', on = o.triggers || Object.keys(TRIGGERS);
    const mode = st.mode === undefined ? 'full' : st.mode, known = ['mode', 'cast', 'setting', 'serial', 'after'];
    const unknown = (p, obj, keys, what) => { for (const k of Object.keys(obj)) if (!keys.includes(k)) W(p + k, 'is not a ' + what + ' setting.' + (mean(k, keys) || ' Fix: delete it.')); };
    unknown('story.', st, known, 'story');
    if (!MODES.includes(mode)) E('story.mode', 'is ' + q(mode) + '. Fix: use "full", "short" or "off".');
    if (st.cast !== undefined && !Array.isArray(st.cast)) E('story.cast', 'must be a list like [{ id: "marsh", name: "O. Marsh" }].');
    const cast = Array.isArray(st.cast) ? st.cast : [], ids = cast.map((c) => c && c.id), names = cast.map((c) => c && String(c.name).toLowerCase());
    cast.forEach((c, i) => {
      const p = 'story.cast[' + i + ']', n = names.indexOf(names[i]);
      if (!c || !okId(c.id)) return E(p + '.id', IDS + '"marsh".');
      if (ids.indexOf(c.id) !== i) E(p + '.id', 'repeats "' + c.id + '". Fix: give each person their own id.');
      if (typeof c.name !== 'string' || !c.name.trim() || chars(c.name) > 40) E(p + '.name', 'must be a name of 1 to 40 characters.');
      else if (n !== i) E(p + '.name', 'repeats ' + q(c.name) + ', the name of story.cast[' + n + ']. Fix: give each person a different name.');
    });
    const s = st.serial, a = st.after, d = /^(\d{4})-(\d\d)-(\d\d)$/.exec(s && s.start), t = d && new Date(Date.UTC(+d[1], d[2] - 1, +d[3]));
    if (s !== undefined) {
      if (!s || !okId(s.id)) E('story.serial.id', 'must be lowercase letters, digits and hyphens. Fix: use an id such as "marrowby".');
      if (!t || t.getUTCMonth() !== d[2] - 1 || t.getUTCDate() !== +d[3]) E('story.serial.start', 'is ' + q(s && s.start) + ', which is not a real date. Fix: write it as "2027-01-27".');
      if (!s || !Number.isInteger(s.every) || s.every < 1 || s.every > 60) E('story.serial.every', 'must be a whole number of days from 1 to 60.');
    }
    if (a !== undefined && !(a && typeof a.prompt === 'string' && a.prompt && chars(a.prompt) <= 90)) E('story.after.prompt', 'must be text of 1 to 90 characters.');
    else if (a && a.keep !== undefined && a.keep !== 'device') E('story.after.keep', 'is ' + q(a.keep) + '. Fix: use "device"; lines stay on the player\'s device.');
    const text = (p, x, [mw, mc], card) => { // caps, links, ~~ pairs -> words
      if (typeof x !== 'string' || !x.trim()) return E(p, 'must be text.') && 0;
      const w = words(x), c = chars(x);
      if (mw && w > mw) E(p, 'is ' + w + ' words; the limit is ' + mw + '. Fix: cut ' + (w - mw) + ' words' + (card ? ' or split it into two beats.' : '.'));
      else if (c > mc) E(p, 'is ' + c + ' characters; the limit is ' + mc + '. Fix: cut ' + (c - mc) + ' characters.');
      if (/https?:\/\/|www\./i.test(x)) E(p, 'contains a web address. Fix: story text holds no links.');
      if (x.split('~~').length % 2 === 0) E(p, 'has an unclosed ~~. Fix: write a crossed-out word as ~~word~~.');
      return w;
    };
    [].concat(cfg[ck] || []).forEach((it, i) => {
      const P = ck + '[' + i + ']', bs = isObj(it) && it.beats === undefined ? [] : isObj(it) && it.beats;
      if (!isObj(it)) return;
      let total = it.hook !== undefined ? text(P + '.hook', it.hook, CAPS.hook) : 0;
      if (it.hook === undefined && mode !== 'off' && !it.practice) W(P + '.hook', 'is missing, so this puzzle opens with no story line. Fix: add a hook of at most 12 words.');
      if (it.short !== undefined) text(P + '.short', it.short, CAPS.inline);
      else if (mode === 'short') W(P + '.short', 'is missing, so short mode shows the default solve line. Fix: add one sentence of at most 90 characters.');
      if (it.recap !== undefined) text(P + '.recap', it.recap, CAPS.recap);
      if (it.next !== undefined) text(P + '.next', it.next, CAPS.inline);
      if (!Array.isArray(bs)) return E(P + '.beats', 'must be a list of beats.');
      const all = isFn(o.labels) ? o.labels(it) || [] : [], at = {}; // at: the first card per trigger and key
      bs.forEach((b, j) => {
        const p = P + '.beats[' + j + ']', kind = isObj(b) && on.includes(b.on) && TRIGGERS[b.on], unit = b && (b.on === 'unit' || b.on === 'node');
        if (!isObj(b)) return E(p, 'must be an object like { id: "open", on: "start", text: "…" }.');
        unknown(p + '.', b, BEAT, 'beat');
        if (!okId(b.id)) E(p + '.id', IDS + '"dawn".');
        else if (bs.findIndex((x) => x && x.id === b.id) !== j) E(p + '.id', 'repeats "' + b.id + '". Fix: give each beat its own id.');
        if (!kind) return E(p + '.on', 'is ' + q(b.on) + ', which this game never fires. Fix: use one of ' + on.join(', ') + '.' + near(b.on, on));
        const keys = unit && isFn(o.keys) ? (o.keys(it, b.on) || []).map(String) : null;
        if (b.on === 'progress') { if (!['0.25', '0.5', '0.75'].includes(String(b.key))) E(p + '.key', q(b.key) + ' is not a progress mark. Fix: use "0.25", "0.5" or "0.75".'); }
        else if (keys) { if (!keys.includes(String(b.key))) E(p + '.key', q(b.key) + ' is not a ' + b.on + ' of this puzzle. Fix: use ' + (keys.length ? one(keys) : 'another trigger') + '.' + near(b.key, keys)); }
        else if (unit) { if (b.key == null || b.key === '') E(p + '.key', 'is missing. Fix: name the ' + b.on + ' this beat follows.'); }
        else if (b.key !== undefined) W(p + '.key', 'is ignored: only unit, node and progress beats have a key.');
        const w = kind !== 'inline' && b.on + (unit ? ':' + b.key : '');
        if (w && w in at) W(p, 'is a second ' + b.on + ' card after beats[' + at[w] + '], so two cards would show back to back. Fix: join the two beats into one.');
        else if (w) at[w] = j;
        if (b.who !== undefined && !ids.includes(b.who)) E(p + '.who', q(b.who) + ' is not in story.cast.' + (mean(b.who, ids) || ' Fix: add them to story.cast or remove who.'));
        if ((b.text === undefined) === (b.sealed === undefined)) E(p, 'needs either text or sealed (not both). Fix: add text: "…".');
        if (b.sealed !== undefined) {
          if (!/^v1:[\w-]+:[\w-]+:[\w-]+$/.test(b.sealed)) E(p + '.sealed', 'is not a sealed text ("v1:salt:iv:text"). Fix: seal the ending again, or write it as text: "…".');
          else if (kind !== 'ending') W(p + '.sealed', 'is sealed, but only solved and revealed beats open from the solved board. Fix: use text.');
          else if (b.sealed.length > 1950) E(p + '.sealed', 'holds a very long ending. Fix: keep an ending to 80 words over at most 2 cards, then seal it again.');
        }
        if (typeof b.text === 'string') {
          const cards = b.text.split(/\n\s*\n/), own = keys && isFn(o.reveals) ? (o.reveals(it, b.key) || []).map(String) : null;
          if (kind === 'ending' && cards.length > 2) E(p + '.text', 'has ' + cards.length + ' cards; an ending has at most 2. Fix: join or cut a card.');
          if (kind === 'ending') for (const c of cards) if (words(c) > 60) E(p + '.text', 'has a card of ' + words(c) + ' words; a card holds at most 60. Fix: cut ' + (words(c) - 60) + ' words.');
          total += text(p + '.text', b.text, CAPS[kind === 'ending' ? 'ending' : b.on === 'start' ? 'intro' : kind], kind === 'card');
          for (const l of all) if (has(b.text, l)) { // spoilers: answers named before their time
            if (own && !own.includes(String(l))) W(p + '.text', 'mentions ' + q(l) + ', which ' + b.key + ' does not reveal. Fix: move the line to the beat that reveals it, or remove the word.');
            else if (kind === 'inline' && b.on !== 'return') W(p + '.text', 'mentions ' + q(l) + ' before the puzzle is solved. Fix: keep notes during play free of answers.');
          }
        }
        if (b.alt !== undefined) text(p + '.alt', b.alt, CAPS.alt);
        if (b.log !== undefined) text(p + '.log', b.log, CAPS.log);
      });
      if (mode === 'full' && !it.practice && !bs.some((b) => b && b.on === 'solved')) W(P + '.beats', 'has no "solved" beat, so the default win line shows. Fix: add { id: "dawn", on: "solved", text: "…" }.');
      if (total > CAPS.item) E(P, 'has ' + total + ' story words; a puzzle holds at most ' + CAPS.item + '. Fix: cut ' + (total - CAPS.item) + ' words.');
    });
    return res(mode);
  }

  // ---- pure parts
  const mode = (cfg, pref, ok = true) => (ok ? MODES[Math.min(MODES.indexOf(cfg) + 1 || 3, MODES.indexOf(pref) + 1 || 3) - 1] : 'off');
  function beats(item, ev, seen = [], m = 'full') {
    const it = item || {}, short = (id, t) => (t && !seen.includes(id) ? [{ id, on: ev.on, kind: 'inline', text: t }] : []);
    if (m === 'short') return ev.on === 'start' ? short('short-hook', it.hook) : /^(solved|revealed)$/.test(ev.on) ? short('short-end', it.short) : [];
    return m !== 'full' ? [] : (it.beats || []).filter((b) => b && b.on === ev.on && (b.key === undefined || String(b.key) === String(ev.key)) && !seen.includes(b.id))
      .map((b) => Object.assign({ kind: TRIGGERS[b.on] }, b));
  }
  const journal = (item, seen = [], opened = {}) => seen.map((id) => ((item && item.beats) || []).find((b) => b && b.id === id)).filter(Boolean)
    .map((b) => (b.sealed ? opened[b.id] && Object.assign({ id: b.id }, opened[b.id]) : { id: b.id, text: b.text, log: b.log || b.text })).filter(Boolean);
  const markup = (s) => String(s).split('~~').map((text, i) => ({ text, struck: i % 2 === 1 })).filter((p) => p.text);
  const norm = (s) => String(s).normalize('NFD').replace(/[̀-ͯ]/g, '').toUpperCase().replace(/[^A-Z0-9]/g, '');

  // ---- seal and open: PBKDF2-SHA-256 (100k) -> AES-GCM-256 over JSON; unpadded base64url parts
  const b64 = (u) => G.btoa(String.fromCharCode(...u)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  const unb64 = (s) => { if (/[^\w-]/.test(s)) throw err('open', 'bad sealed text', s); return Uint8Array.from(G.atob(s.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0)); };
  async function aes(subtle, key, salt) {
    if (typeof key !== 'string' || !key || !subtle) throw err('seal/open', 'needs a key string and crypto.subtle', key);
    const base = await subtle.importKey('raw', new TextEncoder().encode(key), 'PBKDF2', false, ['deriveKey']);
    return subtle.deriveKey({ name: 'PBKDF2', salt, iterations: 1e5, hash: 'SHA-256' }, base, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
  }
  const sub = (o) => o.subtle || (G.crypto && G.crypto.subtle);
  async function seal(payload, key, o = {}) {
    const bytes = o.bytes || ((n) => G.crypto.getRandomValues(new Uint8Array(n))), salt = bytes(16), iv = bytes(12), k = await aes(sub(o), key, salt);
    return ['v1', b64(salt), b64(iv), b64(new Uint8Array(await sub(o).encrypt({ name: 'AES-GCM', iv }, k, new TextEncoder().encode(q(payload)))))].join(':');
  }
  async function open(sealed, key, o = {}) { // rejects on a wrong key: the GCM tag fails
    const p = String(sealed).split(':');
    if (p.length !== 4 || p[0] !== 'v1') throw err('open', 'needs a v1 sealed text', p[0]);
    const k = await aes(sub(o), key, unb64(p[1]));
    return JSON.parse(new TextDecoder().decode(await sub(o).decrypt({ name: 'AES-GCM', iv: unb64(p[2]) }, k, unb64(p[3]))));
  }

  // ---- run: one puzzle's beats. Seen ids live on the device under the serial id (or app); the mode follows prefs live.
  function run(o = {}) {
    const st = isObj(o.story) ? o.story : null, it = isObj(o.item) ? o.item : {}, T = Object.assign({}, TEXT, o.text), sh = o.shell;
    const app = (st && st.serial && st.serial.id) || o.app, S = PZ.state && PZ.state.storage, id = String(it.id || 'x'), opened = {};
    if (!okId(app)) throw err('run', 'needs app (or story.serial.id) of lowercase letters, digits and hyphens', app);
    if (o.show != null && !isFn(o.show)) throw err('run', 'show must be a function', o.show);
    const key = 'pz.' + app + '.story', today = Math.floor((Date.now() - new Date().getTimezoneOffset() * 6e4) / 864e5);
    let mem = null; // without PZ.state, seen beats last for the page's life
    const rec = () => { try { const v = S ? JSON.parse(S.get(key)) : mem; if (isObj(v) && isObj(v.seen) && isObj(v.back)) return v; } catch (e) { /* none or corrupt */ } return { seen: {}, back: {} }; };
    const put = (f) => { const r = rec(); f(r); if (S) S.set(key, q(r)); else mem = r; };
    const seen = () => [].concat(rec().seen[id] || []);
    const now = () => { let p; try { p = o.prefs.get('story'); } catch (e) { /* no story pref */ } return mode(st && st.mode, p, o.ok !== false && !!st); };
    let chain = Promise.resolve(), skip = false;
    function para(text) { // a <div> of <p>, one per card; ~~word~~ -> <s> with a hidden "crossed out:" prefix
      const d = G.document, el = d.createElement('div');
      for (const c of String(text).split(/\n\s*\n/)) {
        const p = d.createElement('p');
        for (const x of markup(c)) {
          if (!x.struck) { p.append(x.text); continue; }
          const s = d.createElement('s'), h = d.createElement('span');
          h.className = 'pz-sr'; h.textContent = T.struck + ' '; s.append(h, x.text); p.append(s);
        }
        el.append(p);
      }
      return el;
    }
    function draw(b) { // the default look: cards are shell dialogs with Skip story and Continue; notes go to the status line
      if (o.show || !sh) return o.show && o.show(b);
      if (b.kind === 'inline') return sh.announce(plain(b.text));
      const who = [].concat(st.cast || []).find((c) => c && c.id === b.who);
      return sh.dialog({ title: who ? who.name : undefined, body: para(b.text), actions: [{ label: T.skip, value: 'skip' }, { label: T.continue, value: 'go', primary: true }] })
        .then((v) => { skip = v === 'skip'; });
    }
    function fire(on, k, { unlock } = {}) {
      if (!TRIGGERS[on]) throw err('fire', 'unknown trigger', on, RangeError);
      const back = on === 'return', got = back && rec().back[id] === today ? [] : beats(it, { on, key: k }, back ? [] : seen(), now());
      if (!got.length) return Promise.resolve([]);
      put((r) => { if (back) r.back[id] = today; else r.seen[id] = [...new Set([].concat(r.seen[id] || [], got.map((b) => b.id)))]; });
      skip = false;
      const out = chain.then(async () => {
        const shown = [];
        for (let b of got) {
          if (skip) break;
          b = Object.assign({}, b);
          if (b.sealed) {
            try { Object.assign(b, await open(b.sealed, unlock, o)); opened[b.id] = { text: b.text, log: b.log || b.text }; }
            catch (e) { qa('PZ.story: CONFIG beat "' + b.id + '" did not open. Fix: seal it again from the solved board.'); continue; }
          }
          b.parts = markup(b.text);
          try { await draw(Object.freeze(b)); } catch (e) { qa('PZ.story: showing beat "' + b.id + '" threw: ' + (e && e.message)); }
          shown.push(b);
        }
        return shown;
      });
      chain = out.catch(() => []);
      return out;
    }
    return Object.freeze({ mode: now, fire, seen, journal: () => journal(it, seen(), opened), reset: () => put((r) => { delete r.seen[id]; delete r.back[id]; }) });
  }

  PZ.story = Object.freeze({ version: '0.2.0-pre', check, mode, run, beats, journal, markup, norm, seal, open, TRIGGERS, CAPS, TEXT });
})(globalThis.PZ = globalThis.PZ || {});
/* == END CORE == */
