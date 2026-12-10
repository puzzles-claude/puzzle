/* PZ.rng: seeded randomness with the same output in every browser, node and time zone; daily seeds,
 * share codes, #hash routes, share links, off-thread generation. Full contract: core/API.md §3.2.
 * API
 *   create(seed) -> {seed, next, int, range, chance, pick, shuffle, sample, weighted, fork, save}
 *   restore(saved), hash(str) -> uint32, seed(gameId, gen, ...parts) -> 'id:g2:a:b', link(base, route)
 *   daily.key/number/fromNumber/seed/msToNext; code.make/parse/format/toInt/fromInt
 *   route.parse/format/get/set/clear/subscribe/RESERVED; offThread(fn, input, opts) -> Promise & {cancel}
 * ENGINE: games call this API; change CONFIG in the game, not this code
 * Sources: research/engineering/html5-puzzle-engineering.code.js + .dom.js; research/platform/probe-runtime.md §5-6
 */
(function (PZ) {
  'use strict';
  if (PZ.rng) { console.warn('PZ.rng loaded twice; keeping the first copy'); return; }
  const err = (fn, what, got, T = RangeError) => new T('PZ.rng.' + fn + ': ' + what + ' (got ' + String(got) + ')');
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
      if (!(Number.isInteger(n) && n > 0 && n <= 2 ** 32)) throw err('int', 'n must be an integer, 1 to 2^32', n);
      return Math.floor(next() * n);
    };
    const swap = (x, i, j) => { const t = x[i]; x[i] = x[j]; x[j] = t; };
    return Object.freeze({
      seed, next, int, chance: (p) => next() < p,
      range: (lo, hi) => lo + int(hi - lo + 1), // inclusive
      pick: (arr) => arr[int(arr.length)], // empty array: RangeError
      shuffle(arr) { for (let i = arr.length - 1; i > 0; i--) swap(arr, i, int(i + 1)); return arr; }, // Fisher-Yates
      sample(arr, k) { const x = [...arr]; for (let i = 0; i < k; i++) swap(x, i, i + int(x.length - i)); return x.slice(0, k); },
      weighted(w) { // number[] -> index; {key: weight} -> key
        const keys = Array.isArray(w) ? null : Object.keys(w), v = keys ? keys.map((k) => w[k]) : w;
        let x = next() * v.reduce((s, n) => n >= 0 && n < Infinity ? s + n : NaN, 0), pick = -1;
        if (!(x >= 0) || !v.some((n) => n > 0)) throw err('weighted', 'weights must be numbers >= 0, not all 0', v);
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
  const seed = (id, gen, ...parts) => [id, 'g' + gen, ...parts.filter((p) => p != null && p !== '')].join(':');

  // Days: keys from calendar parts, numbers from Date.UTC. Local ms broke on 23 h and 25 h DST days.
  const DAY = 864e5, EPOCH = '2026-01-01', p2 = (n) => String(n).padStart(2, '0');
  const ymd = (y, m, d) => y + '-' + p2(m + 1) + '-' + p2(d), ukey = (t) => ymd(t.getUTCFullYear(), t.getUTCMonth(), t.getUTCDate());
  const date = (d) => { const t = d == null ? new Date() : new Date(+d); if (isNaN(t)) throw err('daily', 'bad date', d); return t; };
  function ms(key) { // 'YYYY-MM-DD' -> ms at UTC midnight; RangeError unless a real date
    const [y, m, d] = String(key).split('-'), t = Date.UTC(y, m - 1, d);
    if (ukey(new Date(t)) !== key) throw err('daily', "key must be a real 'YYYY-MM-DD'", key);
    return t;
  }
  const daily = Object.freeze({
    key: (d, o) => (d = date(d), o && o.utc ? ukey(d) : ymd(d.getFullYear(), d.getMonth(), d.getDate())),
    number: (key, epoch = EPOCH) => Math.round((ms(key) - ms(epoch)) / DAY),
    fromNumber: (n, epoch = EPOCH) => ukey(new Date(ms(epoch) + n * DAY)),
    seed: (id, gen, key, extra) => (ms(key), seed(id, gen, 'daily', key, extra)),
    msToNext(now, o) { // to the next local (or UTC) midnight: 1 ms to 25 h
      const t = date(now), next = o && o.utc ? Date.UTC(t.getUTCFullYear(), t.getUTCMonth(), t.getUTCDate() + 1)
        : new Date(t.getFullYear(), t.getMonth(), t.getDate() + 1);
      return Math.max(1, next - t);
    },
  });

  // Share codes: Crockford base32 (no I, L, O, U) + a check char = sum(value * (2i + 1)) mod 32.
  // Odd weights are invertible mod 32, so every single-character typo is caught.
  const A = '0123456789ABCDEFGHJKMNPQRSTVWXYZ', lenOk = (n) => Number.isInteger(n) && n >= 2 && n <= 10;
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
    parse(text, len) { // uppercase; O -> 0, I/L -> 1; spaces and hyphens dropped
      const t = String(text ?? '').toUpperCase().replace(/[\s-]/g, '').replace(/O/g, '0').replace(/[IL]/g, '1');
      const reason = !t ? 'empty' : [...t].some((ch) => !A.includes(ch)) ? 'chars' : (len ? t.length !== len : !lenOk(t.length))
        ? 'length' : check(t.slice(0, -1)) !== t.slice(-1) ? 'check' : null;
      return { ok: !reason, code: reason ? null : t, reason };
    },
    format: (c, group = 3) => (String(c).match(RegExp('.{1,' + group + '}', 'g')) || []).join('-'),
    toInt(c) { const p = code.parse(c); return p.ok ? [...p.code.slice(0, -1)].reduce((n, ch) => n * 32 + A.indexOf(ch), 0) : null; },
    fromInt(n, len = 6) {
      if (!lenOk(len) || !(Number.isInteger(n) && n >= 0 && n < 32 ** (len - 1))) throw err('code.fromInt', 'need 0 <= n < 32^(len-1)', n);
      let b = '';
      for (let i = 1; i < len; i++, n = Math.floor(n / 32)) b = A[n % 32] + b;
      return b + check(b);
    },
  });

  // Routes: only a plain #name survives the viewer: letters, digits, single hyphens, <= 64 chars, and a
  // name claude.ai does not reserve. The first segment is the name: '#p-K7M2QX' -> {name: 'p', arg: 'K7M2QX'}.
  const RESERVED = Object.freeze(['settings', 'sidebar', 'customize', 'upgrade', 'downloads', 'comment']);
  function parse(hash) {
    const raw = String(hash ?? '').replace(/^#/, ''), [name, ...arg] = raw.split('-');
    const ok = raw.length <= 64 && /^[a-z0-9]+(-[a-z0-9]+)*$/i.test(raw) && !RESERVED.includes(name.toLowerCase());
    return ok ? { name, arg: arg.join('-'), raw } : null;
  }
  function format(name, arg) {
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
    RESERVED, parse, format,
    get: () => loc() ? parse(location.hash) : null,
    set(name, arg) { const h = format(name, arg); return !!h && loc() && (location.hash === h || go(h)); }, // adds a history entry
    clear() { if (loc() && location.hash) go(''); },
    subscribe: (fn) => (listen(), subs.add(fn), () => { subs.delete(fn); }),
  });
  function link(base, r) { // base is CONFIG.shareUrl: the frame cannot know its public URL
    const p = typeof r === 'string' ? parse(r) : r ? parse(format(r.name, r.arg)) : null;
    try { const u = new URL(base); u.hash = ''; return p && u.protocol === 'https:' ? u.href + '#' + p.raw : null; } catch (e) { return null; }
  }

  // drive() runs fn(input), stepping a generator, and posts {p: progress} (<= 10/s), {d: result} or {e: message}.
  // later(step) slices it on the main thread. Self-contained, because offThread also sends its source to the worker.
  function drive(fn, input, post, later) {
    let last = -1e3, it;
    const fail = (x) => post({ e: String(x && x.message || x) }), done = (v) => Promise.resolve(v).then((d) => post({ d }), fail);
    const step = () => {
      try {
        for (const t0 = performance.now(); ;) {
          const s = it.next(), t = performance.now();
          if (s.done) return done(s.value);
          if (t - last >= 100) last = t, post({ p: s.value });
          if (later && t - t0 > 8) return later(step);
        }
      } catch (x) { fail(x); }
    };
    try { it = fn(input); } catch (x) { return fail(x); }
    it && typeof it.next === 'function' && it[Symbol.iterator] ? step() : done(it);
  }
  function script(s) { // a <script> id (its text, or importScripts for src=) or literal source
    if (!/^[\w-]+$/.test(s)) return String(s);
    const el = typeof document !== 'undefined' && document.getElementById(s);
    if (!el) throw err('offThread', 'no such <script id>', s, TypeError);
    return el.src ? 'importScripts(' + JSON.stringify(el.src) + ')' : el.text;
  }
  function offThread(fn, input, o = {}) {
    if (typeof fn !== 'function') throw err('offThread', 'fn must be a function', fn, TypeError);
    const useW = o.worker !== false && typeof Worker === 'function' && typeof Blob === 'function';
    const src = useW && [...(o.scripts || []).map(script), 'onmessage = (e) => (' + drive + ')((' + fn + '), e.data, (m) => {' +
      ' try { postMessage(m); } catch (x) { postMessage({ e: String(x) }); } });'].join('\n;\n');
    let w, url, timer, cancel, over = false;
    const p = new Promise((resolve, reject) => {
      const end = (code, msg, val) => {
        if (over) return;
        over = true; clearTimeout(timer);
        if (w) w.terminate(), URL.revokeObjectURL(url);
        code ? reject(Object.assign(new Error(msg || 'PZ.rng.offThread: ' + code), { code })) : resolve(val);
      };
      const on = (m) => {
        if (over) return;
        if ('p' in m) { try { if (o.onProgress) o.onProgress(m.p); } catch (x) { report(x); } }
        else if ('e' in m) end('worker-error', m.e); else end('', '', m.d);
      };
      cancel = () => end('cancelled');
      timer = setTimeout(end, Math.min(o.timeoutMs || 8000, 2 ** 31 - 1), 'timeout');
      try { if (useW) w = new Worker(url = URL.createObjectURL(new Blob([src], { type: 'text/javascript' }))); } catch (x) { w = null; }
      if (w) {
        w.onmessage = (e) => on(e.data);
        w.onerror = (e) => { e.preventDefault(); end('worker-error', e.message || 'worker failed to start'); };
        try { w.postMessage(input); } catch (x) { end('worker-error', x.message); }
      } else setTimeout(() => { // fallback: the same driver on this thread, in 8 ms slices
        const t0 = performance.now();
        if (!over) drive(fn, input, on, (step) => setTimeout(() => over || step()));
        if (performance.now() - t0 > 50) console.warn('PZ.rng.offThread: blocked the page ' + (performance.now() - t0 | 0) + ' ms; use a function* that yields');
      });
    });
    p.cancel = () => cancel();
    return p;
  }

  const restore = (saved) => build(saved.seed, ...saved.state), hash = (str) => xmur3(String(str))();
  PZ.rng = Object.freeze({ version: '0.1.0', create, restore, hash, seed, daily, code, route, link, offThread });
})(globalThis.PZ = globalThis.PZ || {});
