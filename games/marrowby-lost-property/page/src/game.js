/*! == GAME == minified; source in page/src. Words live in CONFIG. */
PZ.config.guard(function main() {
  'use strict';
  const APP = 'marrowby', D = document, W = window, En = Engine, Y = PZ.story, F = PZ.feel, P = PZ.config, X = PZ.shell.TEXT;
  const cfg = P.load(CONFIG, En.SPEC, { title: CONFIG.text && CONFIG.text.title, app: APP, story: En.storyOpts });
  const T = cfg.text, U = T.ui, EPS = cfg.episodes, ST = cfg.story;
  const fmt = (s, o) => s.replace(/\{(\w+)\}/g, (m, k) => (k in o ? o[k] : m));
  const h = (t, c, ...k) => { const e = D.createElement(t); if (c) e.className = c; e.append(...k.filter((x) => x)); return e; };
  const btn = (t, c, f) => { const b = h('button', 'pz-btn ' + c, t); b.type = 'button'; b.onclick = f; return b; };
  const hide = (e) => (e.setAttribute('aria-hidden', true), e);
  const att = (e, o) => { for (const k in o) e.setAttribute(k, o[k]); return e; };
  const keys = (n) => [...Array(n).keys()], today = () => PZ.rng.daily.key(), week = () => En.weekKey(today());
  const prefs = PZ.state.prefs(APP), store = PZ.state.store({ app: APP }), timer = F.timer();
  D.documentElement.lang = cfg.lang;
  P.qa({ version: { game: '1.0.0', gen: cfg.rules.gen } });
  PZ.theme.init({ prefs, seed: APP, theme: cfg.theme });
  F.init({ prefs });
  const storyOk = !!Y && !Y.check(cfg, En.storyOpts).errors.length;
  let S, B, ep, back, puz, N, M, hist, prev, unsub, tale, kept, done, rvl, grids = [], mini, open = -1, hint, rung, begun, st, armed, demo, cb;
  const hc = new Set(), bad = new Set(), cols = [];

  const shell = PZ.shell.init({
    title: T.title, prefs, toolbar: ['undo', 'hint'], settings: ['motion', 'colors', 'story'], menu: contents, colophon: U.credits,
    help: { body: h('div', '', h('p', '', T.rule), btn(U.practise, '', (e) => { e.target.closest('dialog').close(); go(EPS.find((x) => x.practice)); })),
      controls: { values: ['x', 'o'], commands: { undo: 1 } } },
    on: { undo: () => done || hist.undo(), hint: () => hintStep() },
  });
  const { els: E, dialog, announce } = shell, [w1, ...w2] = T.title.split(' ');
  E.title.replaceChildren(h('span', 'nb', w1), ' ', h('span', 'lt', w2.join(' ')));

  // -- the page: a sticky canopy (lamps, tags) and tabs over the Logbook and Hooks pages; core's toolbar is the footer
  const mb = h('div', 'mb'), sky = hide(h('i', 'sky')), cs = h('div', 'cs'), rail = h('p', 'rail'), tabs = att(h('div', 'tabs'), { role: 'tablist' });
  const pl = h('section', 'pg'), ph = h('section', 'pg'), lb = h('ol', 'lb'), carry = h('div'), seal = h('p', 'seal', U.sealed), ll = h('p', 'll', U.lastPage);
  const tb = [U.logbook, U.hooks].map((t, k) => {
    const b = att(h('button', 'tab', t), { type: 'button', id: 't' + k, role: 'tab', 'aria-controls': 'p' + k });
    b.onclick = () => tab(k); b.onkeydown = (e) => /Arrow[LR]/.test(e.key) && tab(1 - k, 1);
    att([pl, ph][k], { id: 'p' + k, role: 'tabpanel', 'aria-labelledby': 't' + k });
    return b;
  });
  tabs.append(...tb); pl.append(carry, lb, hide(h('div', 'sl', seal, ll)));
  mb.append(h('div', 'top', h('div', 'cn', sky, h('div', 'ct', rail), cs), tabs), pl, ph); E.stage.append(mb);
  const hs = att(h('section', 'hs'), { 'aria-label': X.actions.hint }), ht = h('p', 'ht'), hp = h('p', 'pc'), nx = btn('', 'is-primary', () => hintStep());
  hs.hidden = true; hs.append(ht, hp, h('div', 'pz-acts', btn(T.rungs.check, '', checkMarks), btn(T.rungs.reveal, '', askReveal), nx, btn(X.close, '', () => (hs.hidden = true))));
  E.toolbar.insertBefore(E.status.parentNode, E.toolbar.lastChild); E.toolbar.append(hs);
  E.toolbar.setAttribute('role', 'region'); // CORE-WORKAROUND: core's toolbar is a role=group outside every landmark (axe: region); a named region keeps it in one
  function tab(k, f) { tb.forEach((b, i) => { b.setAttribute('aria-selected', i == k); b.tabIndex = i == k ? 0 : -1; }); pl.classList.toggle('on', !k); ph.classList.toggle('on', !!k); f && tb[k].focus(); }
  const say = (t, it) => { announce(it ? t + ' ' + it : t); it && E.status.replaceChildren(t + ' ', h('i', 'pc', it)); };
  const chip = (t, l, f) => { say(t); const b = btn(l, 'chip', () => { b.remove(); f(); }); E.status.after(b); setTimeout(() => b.remove(), 1e4); };

  // -- the board: a PZ.input grid per block of rows, and one under the open line; a tap cycles blank, struck, ringed
  const mark = (x, k) => hist.state.marks[x * N + k], row = (x) => (x / N) | 0, lab = (x) => puz.values[row(x)][x % N], vals = (a) => keys(N).map((v) => a * N + v);
  const cid = (c) => (c.a * N + c.v) * N + c.h, lineName = (n) => fmt(T.line, { n });
  const at = (a, k) => lab(vals(a).find((x) => puz.solution[x] === k)), refresh = () => grids.forEach((g) => g.refresh());
  function grid(host, xs, label, gk) {
    const g = PZ.input.grid(host, {
      rows: xs.length, cols: N, label, prefs, values: ['x', 'o', 'X', 'O'], globalKeys: gk,
      cell: (r, c) => { const x = xs[r], m = mark(x, c), k = x * N + c; return { text: '' + (c + 1), spoken: En.chipLabel(puz, hist.state, row(x), x % N, c, T), filled: m > 1, marked: m == 1, bad: bad.has(k), cls: hc.has(k) ? 'is-hint' : '' }; },
      onAction: (r, c, n, v) => { const x = xs[r], q = { type: 'set', a: row(x), v: x % N, h: c, mark: n == 'clear' ? 0 : n == 'secondary' ? +(mark(x, c) != 1) : /x/i.test(v) ? 1 : 2 }; if (n == 'primary') q.type = 'cycle'; done || hist.dispatch(q); },
      commands: { undo: () => done || hist.undo(), hint: () => (hintStep(), ''), help: () => (shell.help(), '') },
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
    rail.textContent = fmt(T.share.home[home == N ? 'all' : 'some'], { n: home, count: T.numbers[N] || N });
  }

  // -- the logbook: a tap opens the rows the line names (Engine.lineValues) under it; the tapped line never moves
  function openLine(i, pin) {
    const li = lb.children[i], b = li.firstChild, y = b.getBoundingClientRect().top, was = open == i;
    closeLine();
    if (!was || pin) {
      const xs = En.lineValues(puz, i), [rw, host] = rows(xs);
      open = i; b.setAttribute('aria-expanded', true); li.className = 'op' + (pin ? ' pin' : '');
      li.append(rw); mini = grid(host, xs, lineName(i + 1));
    }
    W.scrollBy(0, b.getBoundingClientRect().top - y);
  }
  function closeLine() {
    if (open < 0) return;
    const li = lb.children[open];
    li.firstChild.setAttribute('aria-expanded', false); li.className = '';
    grids.splice(grids.indexOf(mini), 1); mini.destroy(); li.lastChild.remove(); open = -1;
  }

  // -- shifts: open one (practice, a night shift, this week's casebook), fresh or from the save
  const isCase = (e) => /^casebook-/.test(e.id), caseEp = () => (cb && cb.w == week() ? cb : (cb = { w: week(), e: En.casebookFor(PZ, cfg, week()) })).e;
  const epOf = (id) => EPS.find((e) => e.id == id) || caseEp(), sh = () => En.shifts(cfg, today(), doneMap());
  const no = (e) => EPS.filter((x) => !x.practice).indexOf(e) + 1, night = (e) => fmt(U.night, { n: no(e) }) + ' · ' + e.title;
  const label = (e = ep) => (isCase(e) ? fmt(T.share.casebook, { week: week() }) : e.practice ? e.title : fmt(T.share.shift, { n: no(e) }));
  const unitOf = (e, k) => (e.beats || []).find((b) => b.on == 'unit' && b.key == 'hook-' + (k + 1));
  const who = (id) => ((ST.cast || []).find((c) => c.id == id) || {}).name || '';
  const isDone = (e) => (S.b[e.id] || {}).d, doneMap = () => { const o = {}; EPS.forEach((e) => isDone(e) && (o[e.id] = 1)); return o; };
  const runFor = (e) => Y.run({ story: ST, item: e, app: APP, prefs, ok: storyOk, shell, show });
  const tell = (on, k, o) => (tale ? tale.fire(on, k, o).catch(() => []) : Promise.resolve([])), mode = () => (tale ? tale.mode() : 'off');
  function openEp(e) {
    demo && demo.stop();
    if (e.practice && ep && !ep.practice) back = ep; // Back to the shift
    ep = e; S.e = e.id; B = S.b[e.id] = S.b[e.id] || { o: [] };
    const i = EPS.indexOf(e), r = En.load(e, i < 0 ? [2, cfg.rules.casebook.tier] : En.band(EPS, i), T);
    if (!r.ok) throw Error('CONFIG.episodes[' + i + '] ' + r.message);
    puz = r.puz; N = puz.N; M = puz.M; mb.style.setProperty('--n', N);
    tale = storyOk && i >= 0 ? runFor(e) : null; kept = -1;
    if (tale && !e.practice) keys(N).forEach((k) => { const u = unitOf(e, k); if (u && !u.who) kept = k; });
    unsub && unsub();
    hist = PZ.state.history(En.apply, En.newState(puz)); hist.replay(B.m || [], B.r || []); prev = hist.state;
    done = !!B.d && En.isSolved(puz, prev); hint = null; hc.clear(); bad.clear(); hs.hidden = true; begun = armed = 0;
    timer.restore(B.t || null);
    grids.forEach((g) => g.destroy()); grids = []; open = -1; cols.length = 0;
    cs.replaceChildren(...keys(N).map((k) => {
      const c = { hl: h('i', 'hl'), it: h('span'), ow: h('span'), rg: h('i', 'rg') };
      c.tg = h('div', 'tag', h('b', '', '' + (k + 1)), c.it, c.ow, c.rg); cols.push(c);
      return hide(h('div', 'col', h('b', 'lmp', c.hl), c.tg));
    }));
    [sky, seal, ll].forEach((x) => x.classList.remove('is-on', 'is-out'));
    lb.replaceChildren(...e.lines.map((L, n) => {
      const b = att(h('button', 'ln', h('span', 'no', h('span', 'pz-sr', lineName(n + 1) + ': '), hide(h('span', '', '' + (n + 1)))), h('span', 'tx', ...Y.prose(L.says).firstChild.childNodes)), { type: 'button', 'aria-expanded': false });
      b.onclick = () => openLine(n); return h('li', '', b);
    }));
    const pv = EPS[i - 1], line = tale && pv && !pv.practice && tale.mode() == 'full' && S.ln[pv.id]; // the carry-over: Full mode, from load
    carry.replaceChildren(line ? h('p', 'carry', h('span', 'pz-sr', fmt(U.carried, { yourLine: U.yourLine, line: line.replace(/[.!?]+$/, ''), noted: U.noted })), hide(h('span', 'hd', line)), hide(h('span', 'nt', U.noted))) : '');
    ph.replaceChildren(...keys(M).map((a) => {
      const xs = vals(a), [rw, host] = rows(xs), t = T.rows[puz.keys[a]];
      host.id = 'g' + a; grid(host, xs, t, !a); return h('div', 'blk', h('h2', '', t), rw);
    }));
    E.header.querySelector('.pz-sub').textContent = isCase(e) || e.practice ? e.title : night(e);
    shell.setHook(e.hook || (isCase(e) ? T.casebook.subtitle : ''));
    unsub = hist.subscribe(onChange);
    shell.bindHistory(done ? null : hist); lock();
    tab(0); openLine(0); draw(); shell.setStatus('');
    if (done) { F.still((L) => morning(L, mode())); after(); } else timer.start();
    P.qa(Object.assign({ puzzleId: e.id, size: { rows: M * N, cols: N }, moves: hist.moves }, P.qa().ready ? { state: done ? 'solved' : 'playing' } : {}));
  }
  const lock = () => { shell.setEnabled('hint', !done); done && shell.setEnabled('undo', false); };
  const snapshot = () => { hist && Object.assign(B, { m: hist.log(), r: hist.redoLog(), t: timer.toJSON() }); return S; };
  const save = () => store.save(snapshot()), go = (e) => { if (e) { openEp(e); save(); W.scrollTo(0, 0); } };

  // -- each move: redraw, then the story events (Engine.events); the start card waits 700 ms with no pointer down
  function onChange(s, why) {
    const was = prev; prev = s; hc.clear(); bad.clear(); hint = null; draw();
    if (why == 'do') {
      timer.input();
      s.marks.forEach((m, k) => { if (was.marks[k] > 1 && m < 2) B.x = (B.x | 0) + 1; });
      const ps = [], rv = rvl;
      for (const ev of En.events(puz, was, s)) {
        if (ev.on == 'unit') { const k = ev.key.slice(5) - 1; B.o.includes(k) || B.o.push(k); if (rv) continue; }
        if (ev.on == 'mistake') say(T.windowEmpty);
        if (ev.on != 'solved') ps.push(tell(ev.on, ev.key));
      }
      begun || arm();
      if (En.isSolved(puz, s)) Promise.all(ps).then(() => finale(rv));
    }
    save();
  }
  function arm() { armed = 1; clearTimeout(st); st = setTimeout(() => { armed = 0; begun = 1; done || tell('start'); }, 700); }
  W.addEventListener('pointerdown', () => armed && clearTimeout(st), true);
  W.addEventListener('pointerup', () => armed && arm(), true);

  // -- beats: counterfoils and the start card are sheets (focus on the heading); inline notes go in the caption or hint sheet
  function show(b) {
    if (/^(solved|revealed)$/.test(b.on)) return;
    if (b.kind == 'inline') return b.on == 'hint' ? void (hp.textContent = b.text) : b.on == 'mistake' ? say(T.windowEmpty, b.text) : say(b.text);
    if (S.sk) return; // Skip story: core still logs the beat in Story so far
    const k = b.on == 'unit' ? b.key.slice(5) - 1 : -1, nm = who(b.who), body = h('div', 'cf'), pv = EPS[EPS.indexOf(ep) - 1], q = pv && S.b[pv.id];
    if (k >= 0) body.append(h('p', 'sc', nm ? fmt(T.sceneAlt.window, { name: nm }) : T.sceneAlt.empty),
      h('dl', '', h('dt', '', T.rows.item), h('dd', '', at(0, k)), M > 2 && h('dt', '', U.found), M > 2 && h('dd', '', at(2, k))),
      h('p', 'sg' + (nm ? '' : ' bl'), h('small', '', U.receivedBy), h('span', 'hd', nm)), nm ? h('b', 'stp', U.returned) : '');
    else if (q && pv.recap && !pv.practice && q.e < today()) body.append(h('p', 'rc', pv.recap));
    body.append(Y.prose(b.text));
    return sheet(k >= 0 ? fmt(U.counterfoil, { n: k + 1 }) : nm || ep.title, body, [[T.skipStory, 's'], [T.continue, 'g', 1]], 'cfd').then((v) => v == 's' && skip(1));
  }
  function sheet(title, body, acts, c, f) { // core's dialog as a sheet; core gives focus back to the cell on close
    const p = dialog({ title, body, sheet: 1, actions: acts.map(([label, value, primary]) => ({ label, value, primary })) }), d = D.body.lastElementChild, t = d.querySelector('h2');
    d.classList.add(c); t.className = 'k'; t.tabIndex = -1; t.focus(); f && f(d); return p;
  }
  function skip(on) { S.sk = on; save(); on && chip(U.skipToast, U.turnBackOn, () => skip(0)); }

  // -- hints: a non-modal sheet on the footer; Where pins the line, Which outlines cells, Do it applies the move
  const RUNG = ['where', 'why', 'which', 'what'];
  function hintStep() {
    if (done) return;
    if (hs.hidden && hint) return void (hs.hidden = false);
    hs.hidden = false;
    if (!hint || rung > 3) { hint = En.hint(puz, hist.state, T); rung = 0; hp.textContent = ''; if (hint.kind == 'solved') return; B.h = (B.h | 0) + 1; tell('hint'); }
    const r = RUNG[rung++], q = hint;
    if (r == 'where' && q.line) { tab(0); openLine(q.line - 1, 1); lb.children[q.line - 1].scrollIntoView({ block: 'nearest' }); }
    if (r == 'which') { q.which.cells.forEach((c) => hc.add(cid(c))); refresh(); }
    ht.textContent = q[r].text || q[r];
    if (r == 'what') { B.hp = 1; hist.dispatch({ type: 'batch', actions: q.what.actions }); hint = q; }
    nx.textContent = T.rungs[RUNG[rung] || 'where'];
    announce(ht.textContent); save();
  }
  function checkMarks() { const r = En.check(puz, hist.state, T); r.cells.forEach((c) => bad.add(cid(c))); refresh(); announce(ht.textContent = r.text); }
  function askReveal() {
    shell.ask(U.revealAsk, { ok: U.reveal, cancel: U.keepGoing }).then((y) => {
      if (!y || done) return;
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
  function after() { kept >= 0 && B.sn && cols[kept].hl.classList.add('is-out'); draw(); }
  async function finale(rev) {
    if (done) return;
    done = 1; hs.hidden = true; shell.bindHistory(null); lock(); P.qa({ moves: hist.moves });
    Object.assign(B, { d: 1, ms: timer.complete(), e: today(), k: En.sealKey(puz, hist.state) });
    const m = mode(), on = rev ? 'revealed' : 'solved', eb = (ep.beats || []).find((x) => x.on == on);
    let got = 0;
    const op = Promise.resolve(eb && (eb.sealed ? Y.open(eb.sealed, B.k) : eb)).catch(() => null).finally(() => (got = 1)); // CORE-WORKAROUND: core's Short mode never opens the sealed beat, so the page opens it here to read `sign` in every mode
    tell(on, null, { unlock: B.k }); save();
    say(T.sceneAlt.dawn + (kept >= 0 && m != 'off' ? ' ' + T.sceneAlt.keep : ''));
    const wait = setTimeout(() => got || say(T.sealedWait), 810);
    /*! CORE-WORKAROUND: feel.solve caps cardAt at 800; the card is due at 860 */
    if (rev) F.still((L) => morning(L, m));
    else if (!(await F.solve((L) => morning(L, m), { breath: 120, cardAt: 800, hold: 420 })) && !PZ.theme.reducedMotion()) await new Promise((r) => setTimeout(r, 60));
    const pay = await op, sg = m != 'off' && pay && pay.sign, pages = !S.sk && tale && (m == 'full' ? pay && pay.text.split(/\n\s*\n/) : m == 'short' && ep.short && [ep.short]);
    clearTimeout(wait);
    if (sg && sg.name) B.sn = sg.name;
    if (pages) {
      W.scrollTo(0, E.header.offsetHeight); // the band goes; the canopy stays over the page
      for (let i = 0; i < pages.length; i++) {
        const body = Y.chapter(pages[i]), end = i == pages.length - 1, me = end && sg && sg.player;
        me && body.append(h('p', 'sg bl', h('small', '', U.receivedBy), h('span', 'hd')));
        let signed = 0; // Sign for it: "you" is written on the line, then the page closes
        const v = await sheet(U.lastPage, body, !end ? [[U.turnPage, 't', 1]] : me ? [[U.notYet, 0], [U.sign, 1, 1]] : [[U.closeBook, 'c', 1]], 'lpg', me && ((d) => d.addEventListener('click', (ev) => {
          const b = ev.target.closest('.is-primary'), s = body.lastChild;
          if (b && !signed) { signed = 1; ev.stopPropagation(); s.className = 'sg'; s.lastChild.append(h('span', 'w', U.you)); announce(U.receivedBy + ' ' + U.you); setTimeout(() => b.click(), 800); }
        }, true)));
        if (me) B.sg = +(v === 1 || signed);
        if (v == null) break;
      }
    }
    after(); save(); result(m);
  }

  // -- the result card: core's win plus the lamp row, Leave a line, the next shift, Story so far; the share names nobody
  function curve() {
    let s = En.newState(puz); const c = [0], ap = (q, a) => (a.type == 'batch' ? a.actions.reduce(ap, q) : a.type == 'restart' ? En.newState(puz) : En.apply(q, a) || q);
    for (const a of hist.log()) { s = ap(s, a); c.push(s.marks.filter((x) => x).length / s.marks.length); }
    return c;
  }
  function result(m) {
    const c = curve(), lr = hide(h('div', 'lr')), i = EPS.indexOf(ep), n = no(ep), fresh = (s) => s.state == 'open' && !isDone(epOf(s.id)),
      o = sh().find((s) => s.n && (ep.practice || isCase(ep) ? fresh(s) : s.state == 'open' && s.n == n + 1)),
      nxt = ep.practice ? back || epOf((o || sh()[1]).id) : o ? epOf(o.id) : !isCase(ep) && caseEp(),
      line = En.shareLine(T, { label: label(), ms: B.ms, hints: B.h | 0, revealed: !!B.rv, home: N, total: N });
    lr.style.setProperty('--n', N);
    keys(N).forEach((k) => { const u = unitOf(ep, k); lr.append(h('span', 'ml' + (m == 'off' || !u || u.who || B.sn ? ' out' : ''), h('i'), h('span', '', u ? (u.who ? who(u.who) : B.sg == 1 ? U.you : B.sn) : at(1, k)))); });
    shell.win({ kicker: fmt(U.endKicker, { label: label() }), title: T.winTitle, line: B.hp || B.rv ? T.helpedLine : T.winLine,
      body: h('div', '', lr, tale && S.sk && m != 'off' && h('p', 'pz-note', U.lastPageKept)), curve: c,
      stats: [[U.time, F.formatTime(B.ms)], [U.hints, B.h | 0], [U.crossings, B.x | 0]].map(([label, v]) => ({ label, value: '' + v })),
      share: { text: line + '\n' + PZ.shell.shareCurve(c, { width: 10 }), alt: line } });
    const d = D.body.lastElementChild, pre = d.querySelector('.pz-share'), row = d.querySelector('.pz-acts');
    d.querySelector('[data-pz-action=copy]').classList.add('is-primary');
    if (m == 'full' && ST.after && EPS[i + 1] && !ep.practice) { // Leave a line: kept on the device, never shared. CORE-WORKAROUND: core does not check story.after.max, so 90 here
      const inp = att(h('input'), { id: 'lv', maxlength: 90, autocomplete: 'off' }), f = h('div', 'lv', att(h('label', '', ST.after.prompt), { for: 'lv' }),
        h('div', '', inp, btn(U.leave, '', () => { S.ln[ep.id] = inp.value.trim().slice(0, 90); save(); f.replaceChildren(h('p', 'pz-note', U.lineLeft)); })));
      inp.value = S.ln[ep.id] || ''; pre.before(f);
    }
    if (ep.next && ST.serial && n) { const dt = En.serialDate(ST.serial, n); pre.before(h('p', 'nx', fmt(ep.next, { date: today() >= dt ? U.openNow : En.formatDate(dt, T) }))); }
    row.append(btn(T.journal, '', journal));
    nxt && row.append(btn(ep.practice ? U.backToShift : isCase(nxt) ? nxt.title : fmt(U.night, { n: no(nxt) }), '', () => { d.close(); go(nxt); }));
  }

  // -- Story so far: by shift; sealed entries open again from the stored board key, never stored as text
  async function journal() {
    const body = h('div', 'jn');
    for (const e of EPS) {
      const q = S.b[e.id] || {}, seen = storyOk ? runFor(e).seen() : [];
      if (!seen.length) continue;
      body.append(h('h3', 'k', e.practice ? e.title : night(e)));
      q.d && e.recap && body.append(h('p', 'rc', e.recap));
      for (const id of seen) {
        const b = (e.beats || []).find((x) => x.id == id), p = b && (b.sealed ? await Y.open(b.sealed, q.k).catch(() => null) : b), sg = p && p.sign;
        if (!p) continue;
        body.append(h('p', '', b.on == 'unit' && b.who && h('b', '', who(b.who) + ' · '), p.log || p.text));
        if (sg && sg.player && q.sg != null) { // CORE-WORKAROUND: core's journal drops `sign`; the page keeps the sign line. "Not yet" leaves it waiting here
          const w = q.sg ? h('p', 'hd', sg.log) : h('p', 'sg bl', h('small', '', U.receivedBy), h('span', 'hd'), btn(U.sign, '', () => { q.sg = 1; save(); w.replaceWith(h('p', 'hd', sg.log)); e == ep && draw(); }));
          body.append(w);
        }
      }
      S.ln[e.id] && body.append(h('p', 'hd', S.ln[e.id]));
    }
    body.firstChild || body.append(h('p', 'pz-note', Y.TEXT.empty));
    const fs = h('fieldset', '', h('legend', '', T.storyMenu));
    ['full', 'short', 'off'].forEach((v) => { const r = att(h('input'), { type: 'radio', name: 'sm' }); r.checked = prefs.get('story') == v; r.onchange = () => prefs.set('story', v); fs.append(h('label', 'pz-opt', r, T.storyModes[v])); });
    body.append(fs, S.sk ? btn(U.turnBackOn, '', (e) => { skip(0); e.target.remove(); }) : '');
    return dialog({ title: T.journal, body });
  }

  // -- the Contents: How to play, Story so far, Shifts (Engine.shifts opens them), Casebook, Statistics, Settings, Restart
  function contents() {
    const j = tale && tale.journalItem(), c = caseEp(), L = [...EPS, c].filter(isDone).map((e) => { const q = S.b[e.id], n = e.sets.item.length; return En.shareLine(T, { label: label(e), ms: q.ms, hints: q.h | 0, revealed: !!q.rv, home: n, total: n }); });
    return [{ label: X.help, run: shell.help }, { label: T.journal, note: j && j.note, run: journal }, U.shifts,
      ...sh().map((s) => ({ label: s.n ? night(epOf(s.id)) : U.practise, note: s.note, off: s.state == 'waiting', run: () => go(epOf(s.id)) })),
      { label: c.title, note: isDone(c) ? U.shiftDone : '', run: () => go(c) },
      { label: U.stats, run: () => dialog({ title: U.stats, body: L.length ? L : Y.TEXT.empty }) },
      { label: X.settings, run: shell.settings },
      { label: U.restart, off: done || !hist.moves, run: () => { hist.restart(); chip('', X.actions.undo, () => hist.undo()); } }];
  }

  // -- QA: the taps that finish the board, as [selector, taps] on the Hooks page; never a seal, key or ending text
  P.qa({ answer: () => (puz && !done ? En.reveal(puz, hist.state).map((q) => ['#g' + q.a + ' [role=row]:nth-child(' + (q.v + 1) + ') [role=gridcell]:nth-child(' + (q.h + 1) + ')', (q.mark - mark(q.a * N + q.v, q.h) + 3) % 3]) : []) });
  function start(saved) {
    S = saved && saved.b ? saved : { b: {} }; S.ln = S.ln || {};
    const want = sh().find((s) => s.id == S.e && s.state != 'waiting');
    openEp(want ? epOf(want.id) : S.e == caseEp().id ? caseEp() : EPS.find((e) => !e.practice));
    const c = puz.lines[0].clues.map((k) => puz.clues[k]).find((q) => q.t == 'at'); // the idle demo, first visit only
    if (!saved && c) demo = F.demo((L) => {
      const g = hide(h('i', 'gh')); mini.cellEl(En.lineValues(puz, 0).indexOf(c.x), c.p).append(g); say(U.teach);
      L.ignite([g], { from: 'scale(.6)', dur: 700 }); return () => g.remove();
    }, { after: 5e3, times: 2 });
  }
  PZ.state.boot({ store, start, snapshot });
  P.ready(done ? 'solved' : 'playing');
});
