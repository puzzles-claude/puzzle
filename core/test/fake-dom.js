'use strict';
// The fake DOM the node tests share (shell, words, canvas): just what the core modules touch. Selectors: tag, #id,
// .class, [attr], [attr="v"], comma lists. Not a test file itself (run-all.js runs *.test.js only).
function matches(el, sel) {
  return sel.split(',').some((one) => {
    const s = one.trim(), re = /([#.]?[\w-]+)|\[([\w-]+)(?:="?([^"\]]*)"?)?\]/g;
    let m, ok = true, n = 0;
    while ((m = re.exec(s))) {
      n++;
      if (m[2]) ok = ok && el.hasAttribute(m[2]) && (m[3] === undefined || el.getAttribute(m[2]) === m[3]);
      else if (m[1][0] === '.') ok = ok && el.classList.contains(m[1].slice(1));
      else if (m[1][0] === '#') ok = ok && el.getAttribute('id') === m[1].slice(1);
      else ok = ok && el.tagName === m[1].toUpperCase();
    }
    return n > 0 && ok;
  });
}
class FText { constructor(t) { this.nodeType = 3; this.data = String(t); this.parentNode = null; } get textContent() { return this.data; } }
class FEl {
  constructor(doc, tag) {
    Object.assign(this, { ownerDocument: doc, tagName: tag.toUpperCase(), nodeType: 1, childNodes: [], parentNode: null, attrs: new Map(), on: {}, checked: false, disabled: false });
    const self = this;
    this.dataset = new Proxy({}, {
      get: (t, k) => self.getAttribute('data-' + String(k).replace(/[A-Z]/g, (c) => '-' + c.toLowerCase())) ?? undefined,
      set: (t, k, v) => { self.setAttribute('data-' + String(k).replace(/[A-Z]/g, (c) => '-' + c.toLowerCase()), v); return true; },
      deleteProperty: (t, k) => { self.removeAttribute('data-' + String(k).replace(/[A-Z]/g, (c) => '-' + c.toLowerCase())); return true; },
    });
    this.classList = {
      list: () => (self.getAttribute('class') || '').split(/\s+/).filter(Boolean),
      add(...c) { self.setAttribute('class', [...new Set([...this.list(), ...c])].join(' ')); },
      remove(...c) { self.setAttribute('class', this.list().filter((x) => !c.includes(x)).join(' ')); },
      contains(c) { return this.list().includes(c); },
      toggle(c, on) { const has = this.list().includes(c), want = on === undefined ? !has : !!on; if (want) this.add(c); else this.remove(c); return want; },
    };
  }
  setAttribute(k, v) { this.attrs.set(k, String(v)); }
  getAttribute(k) { return this.attrs.has(k) ? this.attrs.get(k) : null; }
  hasAttribute(k) { return this.attrs.has(k); }
  removeAttribute(k) { this.attrs.delete(k); }
  get id() { return this.getAttribute('id') || ''; } set id(v) { this.setAttribute('id', v); }
  get title() { return this.getAttribute('title') || ''; } set title(v) { this.setAttribute('title', v); }
  get className() { return this.getAttribute('class') || ''; } set className(v) { this.setAttribute('class', v); }
  get hidden() { return this.hasAttribute('hidden'); } set hidden(v) { if (v) this.setAttribute('hidden', ''); else this.removeAttribute('hidden'); }
  get open() { return this.hasAttribute('open'); }
  get value() { return this._v !== undefined ? this._v : this.getAttribute('value') || ''; } set value(v) { this._v = String(v); }
  get children() { return this.childNodes.filter((n) => n.nodeType === 1); }
  get lastChild() { return this.childNodes[this.childNodes.length - 1] || null; }
  get nextElementSibling() { const p = this.parentNode; if (!p) return null; const k = p.children; return k[k.indexOf(this) + 1] || null; }
  get isConnected() { let n = this; while (n.parentNode) n = n.parentNode; return n === this.ownerDocument.documentElement; }
  get textContent() { return this.childNodes.map((n) => n.textContent).join(''); }
  set textContent(t) { this.replaceChildren(String(t)); }
  append(...ns) { for (let n of ns) { if (typeof n !== 'object') n = new FText(n); if (n.parentNode) n.remove(); n.parentNode = this; this.childNodes.push(n); } }
  replaceChildren(...ns) { for (const n of this.childNodes) n.parentNode = null; this.childNodes = []; this.append(...ns); }
  remove() { const p = this.parentNode; if (p) { p.childNodes.splice(p.childNodes.indexOf(this), 1); this.parentNode = null; } }
  after(n) { const p = this.parentNode; if (n.parentNode) n.remove(); n.parentNode = p; p.childNodes.splice(p.childNodes.indexOf(this) + 1, 0, n); }
  contains(n) { for (; n; n = n.parentNode) if (n === this) return true; return false; }
  matches(s) { return matches(this, s); }
  closest(s) { for (let n = this; n && n.nodeType === 1; n = n.parentNode) if (matches(n, s)) return n; return null; }
  querySelectorAll(s) { const out = []; const walk = (n) => { for (const c of n.children) { if (matches(c, s)) out.push(c); walk(c); } }; walk(this); return out; }
  querySelector(s) { return this.querySelectorAll(s)[0] || null; }
  addEventListener(t, fn) { (this.on[t] = this.on[t] || []).push(fn); }
  removeEventListener(t, fn) { this.on[t] = (this.on[t] || []).filter((f) => f !== fn); }
  dispatchEvent(ev) {
    ev.target = ev.target || this;
    for (let n = this; n; n = n.parentNode || (n === this.ownerDocument.documentElement ? this.ownerDocument : null)) {
      for (const fn of (n.on[ev.type] || []).slice()) fn.call(n, ev);
      if (n === this.ownerDocument) break;
    }
    return !ev.defaultPrevented;
  }
  click() { this.dispatchEvent(ev('click')); }
  // a failing assert.equal on two elements would otherwise inspect the whole fake DOM (it ran out of memory once)
  [require('node:util').inspect.custom]() { return '<' + this.tagName.toLowerCase() + (this.id ? '#' + this.id : '') + ' ' + JSON.stringify(this.textContent.slice(0, 40)) + '>'; }
  focus() { this.ownerDocument.activeElement = this; }
  select() { this.selected = [0, String(this.value).length]; }
}
function ev(type, o = {}) { return Object.assign({ type, defaultPrevented: false, preventDefault() { this.defaultPrevented = true; } }, o); }
function fakeDocument({ dialogs = true } = {}) {
  const doc = { on: {}, activeElement: null };
  const make = (tag) => {
    const el = new FEl(doc, tag);
    if (dialogs && el.tagName === 'DIALOG') {
      el.showModal = function () { if (this.open) throw new Error('InvalidStateError'); this.setAttribute('open', ''); this.modal = true; };
      el.close = function () { if (!this.open) return; this.removeAttribute('open'); setImmediate(() => this.dispatchEvent(ev('close'))); };
    }
    return el;
  };
  Object.assign(doc, {
    createElement: make, createElementNS: (ns, tag) => Object.assign(make(tag), { ns }),
    addEventListener: FEl.prototype.addEventListener, removeEventListener: FEl.prototype.removeEventListener,
    dispatchEvent(e) { e.target = e.target || doc.body; return e.target.dispatchEvent(e); },
    querySelector: (s) => doc.documentElement.querySelector(s), querySelectorAll: (s) => doc.documentElement.querySelectorAll(s),
  });
  doc.documentElement = make('html'); doc.head = make('head'); doc.body = make('body');
  doc.documentElement.append(doc.head, doc.body);
  const app = make('div'); app.id = 'pz-app'; doc.body.append(app);
  for (const p of ['polite', 'assertive']) { const r = make('div'); r.setAttribute('data-pz-live', p); r.setAttribute('aria-live', p); doc.body.append(r); }
  doc.activeElement = doc.body;
  return doc;
}

module.exports = { matches, FText, FEl, ev, fakeDocument };
