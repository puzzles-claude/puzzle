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
