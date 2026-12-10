/*! == STORY pz-story 0.2.0-pre sha256:a629d6c6a4f51fbc == Shared @puzzle story code. Do not edit; to upgrade, replace this whole block.
 * @puzzle story block 0.2.0-pre, built 2026-12-10. Module: story 0.2.0-pre. Optional: only pages whose CONFIG has a story
 * carry it, right after <script id="pz-core">. Contract: core/API.md §3.8; the module header lists its API.
 * ENGINE: games call this API; change CONFIG in the game, not this code
 * MIT, @puzzle
 */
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
/* == END STORY == */
