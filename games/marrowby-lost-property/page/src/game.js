/*! == GAME == Marrowby Lost Property: the page (canopy, logbook, Hooks, story cards, last page, result). Words live in
 * CONFIG. CORE-WORKAROUNDs for core 0.2.0 (file each as a core bug), by where they sit: `sign` on a plain-text ending
 * (SG, at the top); the toolbar landmark (after PZ.shell.init); finale: the sealed ending opened in Short mode,
 * feel.solve's cardAt cap and Y.chapter taking no words; result: story.after.max; journal: the sign line; contents:
 * the Story so far count (0.2.0 only); the styles: .is-out, the kicker and How to play h3 sizes, the primary button's
 * edge in forced colours (0.2.0 only). */
PZ.config.guard(function main() {
  'use strict';
  const APP = 'marrowby', D = document, W = window, En = Engine, Y = PZ.story, F = PZ.feel, P = PZ.config, C = PZ.shell.TEXT;
  // CORE-WORKAROUND: core takes `sign` only inside a sealed ending; a plain-text ending keeps its sign line here, checked
  // here since core never sees it. Lists are guarded, so core still names a CONFIG shape fault.
  const SG = {}, SW = [], list = (x) => (Array.isArray(x) ? x : []);
  list(CONFIG.episodes).forEach((e, i) => e && list(e.beats).forEach((b, j) => {
    if (!b || b.text == null || !b.sign) return;
    const s = b.sign, at = 'CONFIG.episodes[' + i + '].beats[' + j + '].sign';
    for (const k in s) ['player', 'name', 'log'].includes(k) || SW.push(at + '.' + k + ' is not a sign setting. Fix: use player: true with log: "…", or name: "…".');
    if (s.log != null && (typeof s.log != 'string' || s.log.length > 90)) SW.push(at + '.log must be text of at most 90 characters. Fix: shorten it.');
    SG[e.id + '/' + b.id] = s; delete b.sign;
  }));
  const cfg = P.load(CONFIG, En.SPEC, { title: CONFIG.text && CONFIG.text.title, app: APP, story: En.storyOpts });
  SW.forEach((w) => P.qa().warnings.push(w));
  const T = cfg.text, U = T.ui, EPS = cfg.episodes, ST = cfg.story, R = cfg.rules;
  const X = { ...C, ...T.shell, actions: { ...C.actions, ...T.shell.actions } }; // core's words; CONFIG.text.shell wins
  const YT = Y ? { ...Y.TEXT, ...T.story } : {}; // pz-story's words for Y.prose ("crossed out:")
  const fmt = (s, o) => s.replace(/\{(\w+)\}/g, (m, k) => (k in o ? o[k] : m));
  const h = (t, c, ...k) => { const e = D.createElement(t); if (c) e.className = c; e.append(...k.filter((x) => x)); return e; };
  const btn = (t, c, f) => { const b = h('button', 'pz-btn ' + c, t); b.type = 'button'; b.onclick = f; return b; };
  const hide = (e) => (e.setAttribute('aria-hidden', true), e);
  const att = (e, o) => { for (const k in o) e.setAttribute(k, o[k]); return e; };
  const keys = (n) => [...Array(n).keys()], today = () => PZ.rng.daily.key(), week = () => En.weekKey(today());
  const prefs = PZ.state.prefs(APP, { ...PZ.state.PREFS, hints: true }), store = PZ.state.store({ app: APP, text: T.save }), timer = F.timer();
  D.documentElement.lang = cfg.lang;
  P.qa({ version: { game: '1.2.0', gen: R.gen } });
  PZ.theme.init({ prefs, seed: APP, theme: cfg.theme });
  F.init({ prefs });
  const se = Y ? Y.check(cfg, En.storyOpts).errors : [];
  if (se.length) { const q = P.qa().errors; se.forEach((m) => q.includes(m) && q.splice(q.indexOf(m), 1)); return P.fail(se, { app: APP, title: T.title }); } // the box, with Copy for Claude
  const fb = []; // a misspelt core word changes nothing: say so; a core word that is a function must stay one
  [['shell', C], ['input', PZ.input.TEXT], ['save', PZ.state.TEXT], ['story', Y && Y.TEXT]].forEach(([k, ref]) => {
    const chk = (o, r, p) => { for (const x in o) if (!(x in r)) P.qa().warnings.push('CONFIG.text.' + p + x + ' is not one of core\'s words, so it changes nothing.' + (P.near(x, Object.keys(r)).replace(' Did', ' Fix: did') || ' Fix: delete it.'));
      else if (typeof r[x] == 'function' && typeof o[x] != 'function') fb.push('CONFIG.text.' + p + x + ' must stay a function, as in core: ' + r[x] + '. Fix: write it as one, keeping its arguments.');
      else if (o[x] && r[x] && typeof r[x] == 'object' && typeof o[x] == 'object') chk(o[x], r[x], p + x + '.'); };
    ref && chk(T[k] || {}, ref, k + '.');
  });
  if (fb.length) return P.fail(fb, { app: APP, title: T.title });
  for (const k in T.np.labels || {}) [...EPS.flatMap((e) => Object.values(e.sets)), ...Object.values(T.casebook)].some((l) => Array.isArray(l) && l.includes(k)) ||
    P.qa().warnings.push('CONFIG.text.np.labels["' + k + '"] matches no label in any shift\'s sets, so it changes nothing. Fix: write the key as the label is written in sets.');
  const storyOk = !!Y, pr = EPS.find((x) => x.practice);
  let S, B, ep, back, puz, N, M, hist, prev, unsub, tale, kept, done, rvl, grids = [], hint, rung, begun, st, armed, demo, cb, cardCur, stall, pf, stuck, won, last, ud = [];
  const hc = new Set(), bad = new Set(), cols = [], opened = new Map(); // opened: line index -> its grid

  const shell = PZ.shell.init({
    title: T.title, prefs, store, text: T.shell, timer: R.timer == 'shown' ? timer : null,
    toolbar: R.hints ? ['undo', 'redo', 'hint'] : ['undo', 'redo'],
    settings: [...(R.timer == 'shown' ? ['timer'] : []), 'motion', 'colors', 'story', ...(R.hints ? [{ name: 'hints', label: U.hintButton }] : [])],
    menu: contents, colophon: U.credits,
    help: { body: h('div', '', h('p', '', T.rule), pr && btn(U.practise, '', (e) => { e.target.closest('dialog').close(); go(pr); })),
      controls: { values: ['x', 'o'], commands: { undo: 1 }, text: T.input } },
    on: { undo: () => done || won || hist.undo(), redo: () => done || won || hist.redo(), hint: () => hintStep() },
  });
  const { els: E, dialog, announce } = shell, [w1, ...w2] = T.title.split(' ');
  E.title.replaceChildren(h('span', 'nb', w1), ' ', h('span', 'lt', w2.join(' ')));

  // -- the page: a sticky canopy (lamps, tags) and tabs over the Logbook and Hooks pages; core's toolbar is the footer
  const mb = h('div', 'mb'), sky = hide(h('i', 'sky')), cs = h('div', 'cs'), rail = h('p', 'rail'), tabs = att(h('div', 'tabs'), { role: 'tablist' });
  const pl = h('section', 'pg'), ph = h('section', 'pg'), lb = h('ol', 'lb'), carry = h('div'), seal = h('p', 'seal', U.sealed), ll = h('p', 'll', U.lastPage), sl = hide(h('div', 'sl', seal, ll));
  const tb = [U.logbook, U.hooks].map((t, k) => {
    const b = att(h('button', 'tab', t), { type: 'button', id: 't' + k, role: 'tab', 'aria-controls': 'p' + k });
    b.onclick = () => tab(k);
    b.onkeydown = (e) => { if (/Arrow[LR]/.test(e.key)) { e.preventDefault(); tab(1 - k, 1); } }; // Tab and Shift+Tab pass through
    att([pl, ph][k], { id: 'p' + k, role: 'tabpanel', 'aria-labelledby': 't' + k });
    return b;
  });
  tabs.append(...tb); pl.append(carry, lb, sl);
  mb.append(h('div', 'top', h('div', 'cn', sky, h('div', 'ct', rail), cs), tabs), pl, ph); E.stage.append(mb);
  const hs = att(h('section', 'hs'), { 'aria-label': X.actions.hint }), ht = h('p', 'ht'), hp = h('p', 'pc'), nx = btn(T.rungs.where, 'is-primary', () => hintStep());
  hs.hidden = true; hs.append(ht, hp, h('div', 'pz-acts', btn(T.rungs.check, '', checkMarks), btn(T.rungs.reveal, '', askReveal), nx, btn(X.close, '', () => (hs.hidden = true))));
  const pad = () => { // room after the board for an open card or hint sheet on a phone, so every row can scroll above it; it
    // shrinks only off screen, so the page never gets shorter than the scroll and nothing moves under a finger
    const s = cardCur || (!hs.hidden && hs), want = s && getComputedStyle(s).position == 'absolute' ? s.offsetHeight : 0;
    const now = parseFloat(mb.style.paddingBottom) || 0, seen = Math.max(0, Math.ceil(scrollY + innerHeight - D.documentElement.scrollHeight + now));
    const v = Math.max(want, Math.min(now, seen)), px = v ? v + 'px' : '';
    mb.style.paddingBottom == px || (mb.style.paddingBottom = px);
  }, ro = new ResizeObserver(() => requestAnimationFrame(pad)); // next frame: a scrollbar the padding adds never loops the observer
  ro.observe(hs); W.addEventListener('scroll', () => mb.style.paddingBottom && requestAnimationFrame(pad), { passive: true });
  const cap = E.status.parentNode, hintB = E.toolbar.querySelector('[data-pz-action=hint]');
  E.toolbar.insertBefore(cap, hintB); E.toolbar.append(hs); // footer: Undo, Redo, the caption, Hint
  // CORE-WORKAROUND: core's toolbar is a role=group outside every landmark (axe: region); a named region keeps it in one
  if (E.toolbar.getAttribute('role') == 'group') E.toolbar.setAttribute('role', 'region');
  const hintsOn = () => R.hints && prefs.get('hints'); // the Hint button setting: a purist turns it off
  const showHint = () => { if (hintB) hintB.hidden = !prefs.get('hints'); if (!hintsOn()) hs.hidden = true; };
  prefs.subscribe((k) => k == 'hints' && showHint()); showHint();
  function tab(k, f) { tb.forEach((b, i) => { b.setAttribute('aria-selected', i == k); b.tabIndex = i == k ? 0 : -1; }); pl.classList.toggle('on', !k); ph.classList.toggle('on', !!k); f && tb[k].focus(); bd(); }
  const bd = () => { // data-pz-board marks the board in view for QA: the first open line's rows, or the Hooks page's first block
    D.querySelectorAll('[data-pz-board]').forEach((e) => e.removeAttribute('data-pz-board'));
    const e = ph.classList.contains('on') ? ph.querySelector('[role=grid]') : pl.querySelector('.rw'); e && e.setAttribute('data-pz-board', '');
  };
  const say = (t, it) => { announce(it ? t + ' ' + it : t); it && E.status.replaceChildren(t + ' ', h('i', 'pc', it)); };
  const unchip = () => cap.querySelectorAll('.chip').forEach((c) => c.remove());
  const chip = (t, l, f, keep) => { // a one-tap offer under the caption; it goes after 10 s unless kept
    if (t != null) say(t);
    unchip(); const b = btn(l, 'chip', () => { b.remove(); f(); }); E.status.after(b); keep || setTimeout(() => b.remove(), 1e4); return b;
  };

  // -- the board: a PZ.input grid per block of rows, and one under each open line; a tap cycles blank, struck, ringed
  const mark = (x, k) => hist.state.marks[x * N + k], row = (x) => (x / N) | 0, lab = (x) => puz.values[row(x)][x % N], vals = (a) => keys(N).map((v) => a * N + v);
  const cid = (c) => (c.a * N + c.v) * N + c.h, lineName = (n) => fmt(T.line, { n });
  const at = (a, k) => lab(vals(a).find((x) => puz.solution[x] === k)), refresh = () => grids.forEach((g) => g.refresh());
  function grid(host, xs, label, gk) {
    const g = PZ.input.grid(host, {
      rows: xs.length, cols: N, label, prefs, values: ['x', 'o', 'X', 'O'], globalKeys: gk, text: T.input,
      cell: (r, c) => { const x = xs[r], m = mark(x, c), k = x * N + c; return { text: '' + (c + 1), spoken: En.chipLabel(puz, hist.state, row(x), x % N, c, T), filled: m > 1, marked: m == 1, bad: bad.has(k), cls: hc.has(k) ? 'is-hint' : '' }; },
      onAction: (r, c, n, v) => { const x = xs[r], q = { type: 'set', a: row(x), v: x % N, h: c, mark: n == 'clear' ? 0 : n == 'secondary' ? +(mark(x, c) != 1) : /x/i.test(v) ? 1 : 2 }; if (n == 'primary') q.type = 'cycle'; done || won || hist.dispatch(q); },
      commands: { undo: () => done || won || hist.undo(), redo: () => done || won || hist.redo(), hint: () => (hintStep(), ''), help: () => (shell.help(), '') },
    });
    grids.push(g); return g;
  }
  const rows = (xs) => { const host = h('div'); return [h('div', 'rw', hide(h('ul', 'lab', ...xs.map((x) => h('li', '', lab(x))))), host), host]; };
  function draw() {
    refresh(); let home = 0;
    cols.forEach((c, k) => {
      const pick = (a) => vals(a).filter((x) => mark(x, k) > 1).map(lab)[0] || '', ok = En.hookState(puz, hist.state, k) == 'right';
      home += ok; c.it.textContent = pick(0); c.ow.textContent = (done && k == kept && (B.sg == 1 ? U.you : B.sn)) || pick(1);
      c.tg.className = 'tag' + (ok ? ' home' : '') + (ok && k == kept ? ' nw' : '');
    });
    rail.textContent = fmt(T.share.home[home == N ? 'all' : 'some'], { n: T.numbers[home] || home, count: T.numbers[N] || N });
  }

  // -- the logbook: a tap opens or closes the rows a line names (Engine.lineValues) under it. Lines open and close on
  // their own, so a tap never changes anything above the tapped line and nothing moves under the finger.
  function openLine(i, pin) {
    const li = lb.children[i];
    if (pin) lb.querySelectorAll('.pin').forEach((x) => x.classList.remove('pin'));
    if (opened.has(i)) return pin ? li.classList.add('pin') : closeLine(i);
    const xs = En.lineValues(puz, i), [rw, host] = rows(xs);
    li.firstChild.setAttribute('aria-expanded', true); li.className = 'op' + (pin ? ' pin' : '');
    li.append(rw); opened.set(i, grid(host, xs, lineName(i + 1))); bd();
    if (!i && !done && !hist.moves) li.append(h('p', 'tch', U.teach)); // how a tap works, under the first rows of a fresh shift
  }
  function closeLine(i) {
    const li = lb.children[i], g = opened.get(i);
    li.firstChild.setAttribute('aria-expanded', false); li.className = '';
    grids.splice(grids.indexOf(g), 1); g.destroy(); opened.delete(i);
    while (li.childNodes.length > 1) li.lastChild.remove();
    bd();
  }

  // -- shifts: open one (practice, a night shift, this week's casebook), fresh or from the save
  const isCase = (e) => /^casebook-/.test(e.id);
  const caseEp = () => { // this week's casebook, or null (with a warning) if a remix's word pools cannot make one
    if (!cb || cb.w != week()) {
      let e = null;
      try { e = En.casebookFor(PZ, cfg, week()); } catch (x) {
        const n = R.casebook.size, few = ['items', 'owners', 'places'].filter((k) => T.casebook[k].length < n);
        P.qa().warnings.push('Casebook ' + week() + ' could not be made: ' + (few.length ? 'CONFIG.text.casebook.' + few.join(', ') + ' needs at least ' + n + ' entries (rules.casebook.size). Fix: add more, or lower rules.casebook.size.' : x.message + ' Fix: check CONFIG.text.casebook and rules.casebook.'));
      }
      cb = { w: week(), e };
    }
    return cb.e;
  };
  const epOf = (id) => EPS.find((e) => e.id == id) || caseEp(), sh = () => En.shifts(cfg, today(), doneMap());
  const no = (e) => EPS.filter((x) => !x.practice).indexOf(e) + 1, night = (e) => fmt(U.night, { n: no(e) }) + ' · ' + e.title;
  const label = (e = ep) => (isCase(e) ? fmt(T.share.casebook, { week: +week().split('W')[1] }) : e.practice ? e.title : fmt(T.share.shift, { n: no(e) }));
  const unitOf = (e, k) => (e.beats || []).find((b) => b.on == 'unit' && b.key == 'hook-' + (k + 1));
  const who = (id) => ((ST && ST.cast) || []).find((c) => c.id == id)?.name || '';
  const isDone = (e) => (S.b[e.id] || {}).d, doneMap = () => { const o = {}; EPS.forEach((e) => isDone(e) && (o[e.id] = 1)); return o; };
  const runFor = (e) => Y.run({ story: ST, item: e, app: APP, prefs, ok: storyOk, shell, show, text: T.story });
  const tell = (on, k, o) => (tale ? tale.fire(on, k, o).catch(() => []) : Promise.resolve([])), mode = () => (tale ? tale.mode() : 'off');
  function nextEp() { // what to play after this one: the next shift once open, else the practice's shift, else the casebook
    const n = no(ep), L = sh(), fresh = (s) => s.state == 'open' && !isDone(epOf(s.id)), c = !isCase(ep) && caseEp();
    const o = L.find((s) => s.n && (ep.practice || isCase(ep) ? fresh(s) : s.state == 'open' && s.n == n + 1));
    return ep.practice ? back || epOf((o || L.find((s) => s.n) || {}).id) : o ? epOf(o.id) : c && !isDone(c) ? c : null;
  }
  const nextName = (e) => (ep.practice ? U.backToShift : isCase(e) ? e.title : fmt(U.night, { n: no(e) }));
  const monday = () => En.serialDate({ start: today(), every: 1 }, (8 - new Date(today() + 'T12:00:00Z').getUTCDay()) % 7 || 7); // the next Monday's day key
  const nextLine = (e) => { // the next shift's date, or for a finished casebook the Monday a new one opens
    const n = no(e), dt = e.next && ST && ST.serial && n && En.serialDate(ST.serial, n);
    return dt ? fmt(e.next, { date: today() >= dt ? U.openNow : En.formatDate(dt, T) }) : isCase(e) ? fmt(U.weekDone, { date: En.formatDate(monday(), T) }) : '';
  };
  function openEp(e) {
    demo && demo.stop(); cardCur && cardCur.end('g'); clearTimeout(stall);
    if (e.practice && ep && !ep.practice) back = ep; // Back to the shift
    ep = e; S.e = e.id; B = S.b[e.id] = S.b[e.id] || { o: [] };
    const i = EPS.indexOf(e), r = En.load(e, i < 0 ? [2, R.casebook.tier] : En.band(EPS, i), T);
    if (!r.ok) throw Error('CONFIG.episodes[' + i + '] ' + r.message);
    puz = r.puz; N = puz.N; M = puz.M; mb.style.setProperty('--n', N);
    tale = storyOk && i >= 0 ? runFor(e) : null; kept = -1;
    if (tale && !e.practice) keys(N).forEach((k) => { const u = unitOf(e, k); if (u && !u.who) kept = k; });
    unsub && unsub();
    hist = PZ.state.history(En.apply, En.newState(puz)); hist.replay(B.m || [], B.r || []); prev = hist.state;
    done = !!B.d && En.isSolved(puz, prev); won = 0; last = null; ud = []; hint = null; hc.clear(); bad.clear(); hs.hidden = true; begun = armed = 0;
    timer.restore(B.t || null);
    grids.forEach((g) => g.destroy()); grids = []; opened.clear(); cols.length = 0;
    cs.replaceChildren(...keys(N).map((k) => {
      const c = { hl: h('i', 'hl'), it: h('span'), ow: h('span'), rg: h('i', 'rg') };
      c.tg = h('div', 'tag', h('b', '', '' + (k + 1)), c.it, c.ow, c.rg); cols.push(c);
      return hide(h('div', 'col', h('b', 'lmp', c.hl), c.tg));
    }));
    [sky, seal, ll].forEach((x) => x.classList.remove('is-on', 'is-out'));
    sl.hidden = !(e.beats || []).some((b) => b.sealed); // "Last page · sealed" only where there is one
    lb.replaceChildren(...e.lines.map((L, n) => {
      const b = att(h('button', 'ln', h('span', 'no', h('span', 'pz-sr', lineName(n + 1) + ': '), hide(h('span', '', '' + (n + 1)))), h('span', 'tx', ...Y.prose(L.says, YT).firstChild.childNodes)), { type: 'button', 'aria-expanded': false });
      b.onclick = () => openLine(n); return h('li', '', b);
    }));
    const pv = EPS[i - 1], line = tale && pv && !pv.practice && tale.mode() == 'full' && S.ln[pv.id]; // the carry-over: Full mode, from load
    carry.replaceChildren(line ? h('p', 'carry', h('span', 'pz-sr', fmt(U.carried, { yourLine: U.yourLine, line: line.replace(/[.!?]+$/, ''), noted: U.noted })), hide(h('span', 'hd', line)), hide(h('span', 'nt', U.noted))) : '');
    ph.replaceChildren(...keys(M).map((a) => {
      const xs = vals(a), [rw, host] = rows(xs), t = T.rows[puz.keys[a]];
      host.id = 'g' + a; grid(host, xs, t, !a); return h('div', 'blk', h('h2', '', t), rw);
    }));
    E.header.querySelector('.pz-sub').textContent = (T.subtitle ? T.subtitle + ' · ' : '') + label(e); // "A deduction puzzle · Shift 1"
    shell.setHook(e.hook || (isCase(e) ? T.casebook.subtitle : ''));
    unsub = hist.subscribe(onChange);
    shell.bindHistory(done ? null : hist); lock();
    tab(0); openLine(0); draw();
    unchip(); shell.setStatus(done ? nextLine(e) : hist.moves ? '' : (M < 3 && U.goalTwo) || U.goal); pf = null;
    if (done) { const n = nextEp(); n && chip(null, nextName(n), () => go(n), 1); } // coming back to a solved shift: what next
    else if (!hist.moves && !e.practice && pr && !isDone(pr)) pf = chip(null, U.practise, () => go(pr), 1); // first frame: the practice
    if (done) { F.still((L) => morning(L, mode())); after(); }
    else if (En.isSolved(puz, prev)) { won = 1; shell.bindHistory(null); lock(); setTimeout(() => finale(!!B.rv), 0); } // solved, but the page closed before the morning: run it now
    else { timer.start(); rest(); }
    P.qa(Object.assign({ puzzleId: e.id, size: { rows: M * N, cols: N }, moves: hist.moves }, P.qa().ready ? { state: done ? 'solved' : 'playing' } : {}));
  }
  const lock = () => { const f = done || won; shell.setEnabled('hint', !f); f && ['undo', 'redo'].forEach((a) => shell.setEnabled(a, false)); };
  const snapshot = () => { hist && Object.assign(B, { m: hist.log(), r: hist.redoLog(), t: timer.toJSON() }); return S; };
  const save = () => store.save(snapshot()), go = (e) => { if (e) { openEp(e); save(); W.scrollTo(0, 0); } };

  // -- each move: redraw, then the story events (Engine.events). The opening comes before the first story event, or
  // after 700 ms with no pointer down. One card at a time: a newer counterfoil, or the next mark once a card has been up
  // 1.5 s, closes it (core keeps it in Story so far). Once the board is solved its input is off until the morning.
  function onChange(s, why) {
    const was = prev; prev = s; hc.clear(); (bad.size || stuck) && shell.setStatus(''); stuck && unchip(); stuck = 0; bad.clear(); hint = null; draw(); rest();
    if (why == 'undo') { const t = Date.now(); ud = ud.filter((x) => t - x < 3e4).concat(t); if (ud.length > 5 && t - offered > 12e4) { ud = []; offer(); } } // 6 undos in 30 s
    if (why == 'do' || why == 'redo') {
      timer.input(); pf && (pf.remove(), (pf = null));
      s.marks.forEach((m, k) => { if (was.marks[k] > 1 && m < 2) B.x = (B.x | 0) + 1; });
      const ps = [], rv = rvl, evs = En.events(puz, was, s), un = evs.filter((e) => e.on == 'unit');
      if (cardCur && (un.length || Date.now() - cardCur.at > 1500)) cardCur.end('g');
      if (un.length) last = un[un.length - 1].key; // an older counterfoil still waiting in the story's queue is not shown
      if (evs.length && !begun && !rv) { clearTimeout(st); armed = 0; begun = 1; ps.push(tell('start')); }
      for (const ev of evs) {
        if (ev.on == 'unit') { const k = ev.key.slice(5) - 1; B.o.includes(k) || B.o.push(k); if (rv) continue; }
        if (ev.on == 'mistake') hintsOn() ? chip(T.windowEmpty, T.rungs.check, () => { hs.hidden = false; checkMarks(); }) : say(T.windowEmpty);
        if (ev.on != 'solved') ps.push(tell(ev.on, ev.key));
      }
      begun || arm();
      if (!En.isSolved(puz, s) && keys(N).every((k) => En.hookState(puz, s, k) != 'open')) Promise.all(ps).then(() => { // full but wrong: say so, and keep Check
        if (prev != s || won) return; stuck = 1; shell.setStatus(U.notQuite); hintsOn() && chip(null, T.rungs.check, () => { hs.hidden = false; checkMarks(); }, 1); });
      if (En.isSolved(puz, s)) {
        won = 1; hs.hidden = true; clearTimeout(stall); shell.bindHistory(null); lock(); Promise.all(ps).then(() => finale(rv));
        requestAnimationFrame(() => { const g = cardCur && cardCur.querySelector('.is-primary'); g && D.activeElement && D.activeElement.closest('[role=grid]') && g.focus(); }); // the only way on
      }
    }
    save();
  }
  function arm() { armed = 1; clearTimeout(st); st = setTimeout(() => { armed = 0; begun = 1; done || tell('start'); }, 700); }
  W.addEventListener('pointerdown', () => armed && clearTimeout(st), true);
  W.addEventListener('pointerup', () => armed && arm(), true);
  let offered = -1e9;
  function offer() { // Stuck? Hint: at most once in 2 minutes and 3 times a shift, never over a card or the hint sheet
    if (done || won || !hintsOn() || (B.so | 0) > 2 || !hs.hidden || cardCur) return 0;
    offered = Date.now(); stuck = 1; B.so = (B.so | 0) + 1; save(); chip(U.stuck, X.actions.hint, hintStep); return 1;
  }
  function rest() { // 90 s with no move offers a hint
    clearTimeout(stall);
    if (!done && hintsOn() && (B.so | 0) < 3) stall = setTimeout(() => offer() || rest(), Math.max(9e4, offered + 12e4 - Date.now()));
  }

  // -- beats: the start card and counterfoils are cards over the footer, not dialogs: the board stays live, focus stays
  // on it, and the card is read out. Go on, Skip story or Escape (from anywhere) closes one, and focus goes back where
  // it was. Inline notes go in the caption or the hint sheet.
  function show(b) {
    if (/^(solved|revealed)$/.test(b.on) || (b.on == 'unit' && b.key != last)) return;
    if (b.kind == 'inline') return b.on == 'hint' ? void (hp.textContent = b.text) : b.on == 'mistake' ? say(T.windowEmpty, b.text) : say(b.text);
    if (S.sk) return; // Skip story: core still logs the beat in Story so far
    const k = b.on == 'unit' ? b.key.slice(5) - 1 : -1, nm = who(b.who), body = h('div', 'cf'), pv = EPS[EPS.indexOf(ep) - 1], q = pv && S.b[pv.id];
    const scene = k < 0 ? '' : nm ? fmt(T.sceneAlt.window, { name: nm }) : T.sceneAlt.empty;
    if (k >= 0) body.append(h('p', 'sc pz-sr', scene),
      h('dl', '', h('dt', '', T.rows.item), h('dd', '', at(0, k)), M > 2 && h('dt', '', U.found), M > 2 && h('dd', '', at(2, k))),
      h('p', 'sg' + (nm ? '' : ' bl'), h('small', '', U.receivedBy), h('span', 'hd', nm)), nm ? h('b', 'stp', U.returned) : '');
    else if (q && pv.recap && !pv.practice && q.e < today()) body.append(h('p', 'rc', pv.recap));
    body.append(Y.prose(b.text, YT));
    const title = k >= 0 ? fmt(U.counterfoil, { n: k + 1 }) : nm || ep.title;
    return card(title, body, [title, scene.replace(/\.$/, ''), b.text.replace(/~~/g, '')].filter(Boolean).join('. '));
  }
  function card(title, body, spoken) {
    return new Promise((res) => {
      hs.hidden = true;
      const d = att(h('section', 'hs cd'), { 'aria-label': title }), from = D.activeElement;
      d.at = Date.now();
      d.end = (v) => { const had = d.contains(D.activeElement); d.remove(); if (cardCur == d) cardCur = null; pad(); had && from && from.isConnected && from.focus({ preventScroll: true }); res(v); }; // focus back without a scroll: the board stays under the finger
      d.append(h('h2', 'k', title), body, h('div', 'pz-acts', btn(T.skipStory, '', () => d.end('s')), btn(T.continue, 'is-primary', () => d.end('g'))));
      cardCur = d; E.toolbar.append(d); ro.observe(d); PZ.input.announce(spoken);
    }).then((v) => v == 's' && skip(1));
  }
  function sheet(title, body, acts, c, f) { // the last pages: core's dialog as a sheet; core gives focus back on close
    const p = dialog({ title, body, sheet: 1, actions: acts.map(([label, value, primary]) => ({ label, value, primary })) }), d = D.body.lastElementChild, t = d.querySelector('h2');
    d.classList.add(c); t.className = 'k'; t.tabIndex = -1; t.focus(); f && f(d); return p;
  }
  function skip(on) { S.sk = on; save(); on && chip(U.skipToast, U.turnBackOn, () => skip(0)); }
  D.addEventListener('keydown', (e) => { if (e.key == 'Escape' && cardCur && !D.querySelector('dialog[open]')) { e.preventDefault(); cardCur.end('g'); } }, true);

  // -- hints: a non-modal sheet on the footer; Where pins the line, Which outlines cells, Do it applies the move
  const RUNG = ['where', 'why', 'which', 'what'];
  function hintStep() {
    if (done || won || !hintsOn()) return;
    if (!begun) { clearTimeout(st); armed = 0; begun = 1; return void tell('start').then(() => hintStep()); } // the opening first, then the hint
    cardCur && cardCur.end('g');
    if (hs.hidden && hint) return void (hs.hidden = false);
    hs.hidden = false;
    if (!hint || rung > 3) { hint = En.hint(puz, hist.state, T); rung = 0; hp.textContent = ''; if (hint.kind == 'solved') return; B.h = (B.h | 0) + 1; tell('hint'); }
    const r = RUNG[rung++], q = hint;
    if (r == 'where' && q.line) { tab(0); openLine(q.line - 1, 1); lb.children[q.line - 1].scrollIntoView({ block: 'nearest' }); }
    if (r == 'which') { q.which.cells.forEach((c) => hc.add(cid(c))); refresh(); }
    ht.textContent = q[r].text || q[r];
    if (r == 'what') { B.hp = 1; hist.dispatch({ type: 'batch', actions: q.what.actions }); hint = q; }
    nx.textContent = T.rungs[RUNG[rung] || 'where'];
    PZ.input.announce(ht.textContent); save(); // read out, not written twice: the sheet shows it
  }
  function checkMarks() { const r = En.check(puz, hist.state, T); r.cells.forEach((c) => bad.add(cid(c))); refresh(); hint || (nx.textContent = T.rungs.where); PZ.input.announce(ht.textContent = r.text); }
  function askReveal() {
    shell.ask(U.revealAsk, { ok: U.reveal, cancel: U.keepGoing }).then((y) => {
      if (!y || done || won) return;
      B.rv = 1; hs.hidden = true; rvl = 1; hist.dispatch({ type: 'batch', actions: En.reveal(puz, hist.state) }); rvl = 0;
    });
  }

  // -- "Last Lamp": the sky turns, the lamps go out in the order the owners came, one stays on; then the last page
  function morning(L, m) {
    L.expose([sky], { dur: 700 });
    L.douse(B.o.concat(keys(N)).filter((k, i, a) => a.indexOf(k) == i && (m == 'off' || k != kept)).map((k) => cols[k].hl), { step: 110, dur: 300, delay: 60 });
    if (kept >= 0 && m != 'off') L.ignite([cols[kept].rg], { from: 'scale(.9)', dur: 260, delay: 400 });
    L.douse([seal], { dur: 240, delay: 440 }); L.ignite([ll], { from: 'none', dur: 200, delay: 480 });
  }
  function after(live) { // once the owner of the kept lamp has signed for it (shift 3), that lamp goes out too
    const l = kept >= 0 && B.sn && cols[kept].hl;
    if (l && !l.classList.contains('is-out')) { if (live) { F.light.douse([l], { dur: 300 }); say(T.sceneAlt.out); } else l.classList.add('is-out'); }
    draw();
  }
  async function finale(rev) {
    if (done || !En.isSolved(puz, hist.state)) return; // the board is checked again: the morning never comes over a wrong board
    done = 1; hs.hidden = true; clearTimeout(stall); unchip(); shell.bindHistory(null); lock(); P.qa({ moves: hist.moves });
    Object.assign(B, { d: 1, ms: timer.complete(), e: today(), k: En.sealKey(puz, hist.state) });
    const m = mode(), on = rev ? 'revealed' : 'solved', eb = (ep.beats || []).find((x) => x.on == on);
    let got = 0;
    // CORE-WORKAROUND: core's Short mode never opens the sealed beat, so the page opens it here to read `sign` in every mode
    const op = Promise.resolve(eb && (eb.sealed ? Y.open(eb.sealed, B.k) : eb)).catch(() => null).finally(() => (got = 1));
    tell(on, null, { unlock: B.k }); save();
    say(T.sceneAlt.dawn + (kept >= 0 && m != 'off' ? ' ' + T.sceneAlt.keep : ''));
    const wait = setTimeout(() => got || say(T.sealedWait), 810);
    /*! CORE-WORKAROUND: feel.solve caps cardAt at 800; the card is due at 860 */
    if (rev) F.still((L) => morning(L, m));
    else if (!(await F.solve((L) => morning(L, m), { breath: 120, cardAt: 800, hold: 420 })) && !PZ.theme.reducedMotion()) await new Promise((r) => setTimeout(r, 60));
    const pay = await op, sg = m != 'off' && pay && (pay.sign || SG[ep.id + '/' + eb.id]), pages = !S.sk && tale && (m == 'full' ? pay && pay.text.split(/\n\s*\n/) : m == 'short' && ep.short && [ep.short]);
    clearTimeout(wait);
    if (sg && sg.name) B.sn = sg.name;
    let cut = 0; // Escape before the last page: the result says where the rest went
    if (pages) {
      W.scrollTo(0, E.header.offsetHeight); // the band goes; the canopy stays over the page
      for (let i = 0; i < pages.length; i++) {
        const body = Y.chapter(''), end = i == pages.length - 1, me = end && sg && sg.player; // CORE-WORKAROUND: chapter takes no words
        body.replaceChildren(...Y.prose(pages[i], YT).childNodes); // so the page fills it with prose in CONFIG's words
        if (end && sg) body.append(h('p', 'sg' + (me ? ' bl' : ''), h('small', '', U.receivedBy), h('span', 'hd', me ? '' : sg.name)));
        let signed = 0; // Sign for it: "you" is written on the line and the page stays open, with Close the logbook
        const v = await sheet(U.lastPage, body, !end ? [[U.turnPage, 't', 1]] : me ? [[U.notYet, 0], [U.sign, 1, 1]] : [[U.closeBook, 'c', 1]], 'lpg', me && ((d) => d.addEventListener('click', (ev) => {
          const b = ev.target.closest('.is-primary'), s = body.lastChild;
          if (!b || signed) return;
          signed = B.sg = 1; draw(); ev.stopPropagation(); s.className = 'sg'; s.lastChild.append(h('span', 'w', U.you)); announce(U.receivedBy + ' ' + U.you);
          b.previousElementSibling.remove(); b.textContent = U.closeBook;
        }, true)));
        if (me) B.sg = +(v === 1 || signed);
        if (v == null) { cut = i < pages.length - 1; break; }
      }
    }
    after(1); save(); result(m, sg, cut);
  }

  // -- the result card: core's win plus the lamp row, Leave a line, the next shift, Story so far; the share names nobody
  function curve() { // the share of cells marked after each move, scaled to its peak so the line ends at the top
    let s = En.newState(puz); const c = [0], ap = (q, a) => (a.type == 'batch' ? a.actions.reduce(ap, q) : a.type == 'restart' ? En.newState(puz) : En.apply(q, a) || q);
    for (const a of hist.log()) { s = ap(s, a); c.push(s.marks.filter((x) => x).length); }
    const top = Math.max(...c) || 1; return c.map((v) => v / top);
  }
  function result(m, sg, cut) {
    const c = curve(), lr = hide(h('div', 'lr')), i = EPS.indexOf(ep), nxt = nextEp(), nl = nextLine(ep),
      line = En.shareLine(T, { label: label(), ms: B.ms, hints: B.h | 0, revealed: !!B.rv, home: N, total: N });
    lr.style.setProperty('--n', N);
    keys(N).forEach((k) => { const u = unitOf(ep, k); lr.append(h('span', 'ml' + (m == 'off' || !u || u.who || B.sn ? ' out' : ''), h('i'), h('span', '', u ? (u.who ? who(u.who) : B.sg == 1 ? U.you : B.sn) : at(1, k)))); });
    shell.win({ kicker: fmt(U.endKicker, { label: label() }), title: T.winTitle, line: B.hp || B.rv ? T.helpedLine : T.winLine,
      body: h('div', '', lr, tale && m != 'off' && !ep.practice && (S.sk || cut || (sg && sg.player && B.sg != 1)) && h('p', 'pz-note', U.lastPageKept)), curve: c,
      stats: [[U.time, F.formatTime(B.ms)], [U.hints, B.h | 0], [U.crossings, B.x | 0]].map(([label, v]) => ({ label, value: '' + v })),
      share: { text: line + '\n' + PZ.shell.shareCurve(c, { width: 10 }), alt: line } });
    const d = D.body.lastElementChild, pre = d.querySelector('.pz-share'), row = d.querySelector('.pz-acts'), cv = d.querySelector('.pz-curve');
    cv && d.querySelector('.pz-stats').after(cv); // the figures come first, so a phone sheet never opens on a sliver of curve
    d.querySelector('[data-pz-action=copy]').classList.add('is-primary');
    if (m == 'full' && ST.after && EPS[i + 1] && !ep.practice) { // Leave a line: kept on the device, never shared
      const mx = Math.min(ST.after.max || 90, 90); // CORE-WORKAROUND: core does not check story.after.max, so the page caps it at 90
      const inp = att(h('input'), { id: 'lv', maxlength: mx, autocomplete: 'off' }), f = h('div', 'lv', att(h('label', '', ST.after.prompt), { for: 'lv' }),
        h('div', '', inp, btn(U.leave, '', () => { S.ln[ep.id] = inp.value.trim().slice(0, mx); save(); f.replaceChildren(h('p', 'pz-note', U.lineLeft)); })));
      inp.value = S.ln[ep.id] || ''; lr.after(f); // right under the lamp row, in view without scrolling the sheet
    }
    nl && pre.before(h('p', 'nx', nl));
    row.append(btn(T.journal, '', journal));
    nxt && row.append(btn(nextName(nxt), '', () => { d.close(); go(nxt); }));
    const me = ep; // closing the card leaves the next step in the caption, as a reload would
    d.addEventListener('close', () => { if (ep != me) return; unchip(); shell.setStatus(nl); nxt && chip(null, nextName(nxt), () => go(nxt), 1); }, { once: true });
  }

  // -- Story so far: by shift; sealed entries open again from the stored board key, never stored as text
  async function journal() {
    const body = h('div', 'jn');
    for (const e of EPS) {
      const q = S.b[e.id] || {}, seen = storyOk ? runFor(e).seen() : [], end = q.d && (e.beats || []).find((x) => x.on == (q.rv ? 'revealed' : 'solved'));
      if (end && !seen.includes(end.id)) seen.push(end.id); // Short, Off or Skip story never drew the last page; it is kept here
      if (!seen.length) continue;
      body.append(h('h3', 'k', e.practice ? e.title : night(e)));
      q.d && e.recap && body.append(h('p', 'rc', e.recap));
      for (const id of seen) {
        const b = (e.beats || []).find((x) => x.id == id), p = b && (b.sealed ? await Y.open(b.sealed, q.k).catch(() => null) : b), sg = p && (p.sign || SG[e.id + '/' + b.id]);
        if (!p) continue;
        body.append(b.sealed ? Y.prose(p.text, YT) : h('p', '', p.log || p.text)); // the last page whole; other beats by their log
        if (sg && sg.player) { // CORE-WORKAROUND: core's journal drops `sign`; the page keeps the sign line, signed or waiting
          const w = q.sg ? h('p', 'hd', sg.log) : h('p', 'sg bl', h('small', '', U.receivedBy), h('span', 'hd'), btn(U.sign, '', () => { q.sg = 1; save(); w.replaceWith(h('p', 'hd', sg.log)); e == ep && draw(); }));
          body.append(w);
        }
      }
      S.ln[e.id] && body.append(h('p', 'hd yl', h('span', 'pz-sr', U.myLine + ': '), S.ln[e.id])); // the player's own line
    }
    body.firstChild || body.append(h('p', 'pz-note', T.story.empty || Y.TEXT.empty));
    const fs = h('fieldset', '', h('legend', '', T.storyMenu));
    ['full', 'short', 'off'].forEach((v) => { const r = att(h('input'), { type: 'radio', name: 'sm' }); r.checked = !S.sk && prefs.get('story') == v; r.onchange = () => { prefs.set('story', v); S.sk && skip(0); }; fs.append(h('label', 'pz-opt', r, T.storyModes[v])); });
    body.append(fs, S.sk ? btn(U.turnBackOn, '', (e) => { skip(0); e.target.remove(); }) : '');
    return dialog({ title: T.journal, body });
  }

  // -- the Contents: How to play, Story so far, Shifts (Engine.shifts opens them), Casebook, Statistics, Settings, Restart
  function contents() {
    const j = tale && tale.journalItem(), c = caseEp(), L = [...EPS, c].filter((e) => e && isDone(e)).map((e) => { const q = S.b[e.id], n = e.sets.item.length; return En.shareLine(T, { label: label(e), ms: q.ms, hints: q.h | 0, revealed: !!q.rv, home: n, total: n }); });
    // CORE-WORKAROUND (pz-story 0.2.0 only): core counts the Reveal ending among the cards to see; a solver never sees it
    const note = j && (Y.version == '0.2.0' ? j.note.replace(/\d+$/, (n) => n - (ep.beats || []).some((b) => b.on == 'revealed')) : j.note);
    return [{ label: X.help, run: shell.help }, { label: T.journal, note, run: journal }, U.shifts,
      ...sh().map((s) => ({ label: s.n ? night(epOf(s.id)) : EPS.some((e) => !e.practice && isDone(e)) ? pr.title : U.practise, note: s.note, off: s.state == 'waiting', run: () => go(epOf(s.id)) })),
      c && { label: c.title, note: isDone(c) ? U.shiftDone : '', run: () => go(c) },
      { label: U.stats, run: () => dialog({ title: U.stats, body: L.length ? L : T.story.empty || Y.TEXT.empty }) },
      { label: X.settings, run: shell.settings },
      { label: U.restart, off: done || won || !hist.moves, run: () => { hist.restart(); chip(U.restarted, U.undoRestart, () => hist.undo()); } }];
  }

  // -- QA: the moves that finish the board, as [selector, taps] pairs (the form qa-steps-win.js reads): open the Hooks
  // page, then each cell and the taps it needs from its current mark. In Full story the first counterfoil gets Skip
  // story, so a run with nobody to tap Go on still reaches the result. Never a seal, key or ending text.
  P.qa({ answer: () => {
    if (!puz || done || won) return [];
    const st = { ...hist.state, marks: hist.state.marks.slice() }, out = [['#t1', 1]];
    let cf = tale && tale.mode() == 'full' && !S.sk;
    for (const q of En.reveal(puz, hist.state)) {
      const x = (q.a * N + q.v) * N + q.h, was = En.hookState(puz, st, q.h);
      out.push(['#g' + q.a + ' [role=row]:nth-child(' + (q.v + 1) + ') [role=gridcell]:nth-child(' + (q.h + 1) + ')', (q.mark - st.marks[x] + 3) % 3]);
      st.marks[x] = q.mark;
      if (cf && was != 'right' && En.hookState(puz, st, q.h) == 'right' && (ep.beats || []).some((b) => b.on == 'unit' && b.key == 'hook-' + (q.h + 1))) out.push(['.cd .pz-acts .pz-btn:not(.is-primary)', 1]), (cf = 0);
    }
    return out;
  } });
  function start(saved) {
    S = saved && saved.b ? saved : { b: {} }; S.ln = S.ln || {};
    const want = sh().find((s) => s.id == S.e && s.state != 'waiting'), c = caseEp();
    openEp(want ? epOf(want.id) : c && S.e == c.id ? c : EPS.find((e) => !e.practice) || EPS[0]);
    D.querySelectorAll('.pg').forEach((g) => g.getAnimations().forEach((x) => x.finish())); // no tab fade at first paint
    const k = puz.lines[0].clues.map((i) => puz.clues[i]).find((q) => q.t == 'at'); // the idle demo, first visit only
    if (!saved && k) demo = F.demo((L) => {
      const g0 = opened.get(0), g = hide(h('i', 'gh'));
      if (!g0) return () => {};
      g0.cellEl(En.lineValues(puz, 0).indexOf(k.x), k.p).append(g); L.ignite([g], { from: 'scale(.6)', dur: 700 }); return () => g.remove();
    }, { after: 5e3, times: 2 });
  }
  PZ.state.boot({ store, start, snapshot });
  P.ready(done ? 'solved' : 'playing');
  // the remix check, once the page is idle: the content lint, and every sealed ending against its shift's answer
  setTimeout(() => {
    const qw = P.qa().warnings; qw.push(...En.lint(cfg));
    ST && ST.after && ST.after.max > 90 && qw.push('CONFIG.story.after.max is ' + ST.after.max + '; the page keeps lines to 90 characters. Fix: set it to 90 or less.');
    EPS.forEach((e, i) => {
      const r = En.load(e, En.band(EPS, i), T);
      r.ok && (e.beats || []).forEach((b, j) => b.sealed && Y.open(b.sealed, En.solutionKey(r.puz, r.puz.solution)).catch(() => qw.push('CONFIG.episodes[' + i + '].beats[' + j + '].sealed no longer opens with this shift\'s answer (a label in sets changed). Fix: put the old words back, or replace sealed: "…" with text: "…".')));
    });
  }, 0);
});
(function copyForClaude() {
  const box = document.querySelector('[data-pz-fail="overlay"]');
  if (!box || box.querySelector('.pz-copy-claude')) return;
  const items = [...box.querySelectorAll('li')].map((li) => '- ' + li.textContent.trim());
  const text = 'Please fix these problems in my puzzle page (they are in CONFIG at the top of the file):\n' + items.join('\n');
  const btn = document.createElement('button'), note = document.createElement('pre');
  btn.type = 'button'; btn.className = 'pz-copy-claude'; btn.textContent = 'Copy for Claude';
  note.className = 'pz-copy-text'; note.hidden = true; note.textContent = text;
  btn.addEventListener('click', () => {
    const shown = () => { note.hidden = false; btn.textContent = 'Select the text below and copy it'; };
    try { navigator.clipboard.writeText(text).then(() => { btn.textContent = 'Copied'; }, shown); } catch (e) { shown(); }
  });
  (box.querySelector('ul') || box).after(btn, note);
})();
