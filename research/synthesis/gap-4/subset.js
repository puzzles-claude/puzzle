// gap-4: function-level subset of pz-core for one game. MIT.
// Static reachability over each module's IIFE: a top-level statement of the IIFE is a "unit". Roots are the
// non-declaration statements (directive, load-twice guard) and the export properties the game uses. Edges come
// from eslint-scope's resolved references (so shadowed locals never count) plus cross-module member chains
// PZ.<mod>.<name>, which add <name> to <mod>'s used set. Iterates to a fixpoint across the seven modules.
// Sound for top-level bindings (core has no eval/new Function, API.md §4 check 4); a whole unit is kept when any
// part is used, so the result is an upper bound on what a tree-shaker could drop.
'use strict';
const path = require('node:path');
const { acorn, NODE_TOOLS, ORDER } = require('./lib.js');
const eslintScope = require(path.join(NODE_TOOLS, 'eslint-scope'));

function walk(node, fn) { // generic ESTree walk
  if (!node || typeof node.type !== 'string') return;
  fn(node);
  for (const k of Object.keys(node)) {
    if (k === 'range' || k === 'loc' || k === 'start' || k === 'end') continue;
    const v = node[k];
    if (Array.isArray(v)) v.forEach((x) => walk(x, fn)); else if (v && typeof v.type === 'string') walk(v, fn);
  }
}
const idsIn = (pat, out = []) => { walk(pat, (n) => { if (n.type === 'Identifier') out.push(n.name); }); return out; };

function analyze(id, src) {
  const ast = acorn.parse(src, { ecmaVersion: 2022, sourceType: 'script', ranges: true });
  const stmt = ast.body.find((s) => s.type === 'ExpressionStatement' && s.expression.type === 'CallExpression' && /Function/.test(s.expression.callee.type));
  if (!stmt) throw new Error(id + ': no IIFE');
  const fn = stmt.expression.callee, PZ = fn.params[0].name;
  const sm = eslintScope.analyze(ast, { ecmaVersion: 2022, sourceType: 'script' });
  const scope = sm.acquire(fn);
  const units = fn.body.body.map((node, i) => {
    const u = { i, node, range: node.range, names: [], kind: 'stmt', deps: new Set(), cross: [] };
    if (node.type === 'FunctionDeclaration') { u.kind = 'decl'; u.names = [node.id.name]; }
    else if (node.type === 'VariableDeclaration') { u.kind = 'decl'; node.declarations.forEach((d) => idsIn(d.id, u.names)); }
    else if (node.type === 'ExpressionStatement' && node.expression.type === 'AssignmentExpression' && node.expression.left.type === 'MemberExpression'
      && node.expression.left.object.name === PZ && node.expression.left.property.name === id) u.kind = 'export';
    return u;
  });
  const unitAt = (pos) => units.find((u) => pos >= u.range[0] && pos < u.range[1]);
  const exp = units.find((u) => u.kind === 'export');
  if (!exp) throw new Error(id + ': no export statement');
  let obj = exp.node.expression.right; // Object.freeze({...})
  if (obj.type === 'CallExpression') obj = obj.arguments[0];
  const props = obj.properties.map((p) => ({ name: p.key.name || p.key.value, node: p, range: p.range, deps: new Set(), cross: [] }));
  const propAt = (pos) => props.find((p) => pos >= p.range[0] && pos < p.range[1]);
  const byName = new Map(); units.forEach((u) => u.names.forEach((n) => byName.set(n, u)));
  for (const v of scope.variables) {
    const def = byName.get(v.name); if (!def) continue; // params, 'arguments'
    for (const ref of v.references) {
      const pos = ref.identifier.range[0], from = unitAt(pos);
      if (!from || from === def) continue;
      if (from === exp) { const p = propAt(pos); if (p) p.deps.add(def); else exp.deps.add(def); } else from.deps.add(def);
    }
  }
  const crossOf = (node, into) => walk(node, (n) => { // PZ.<mod>.<name>
    if (n.type === 'MemberExpression' && !n.computed && n.object.type === 'MemberExpression' && !n.object.computed
      && n.object.object.type === 'Identifier' && n.object.object.name === PZ && ORDER.includes(n.object.property.name))
      into.push([n.object.property.name, n.property.name]);
  });
  units.forEach((u) => { if (u !== exp) crossOf(u.node, u.cross); });
  props.forEach((p) => crossOf(p.node, p.cross));
  return { id, src, units, props, exp };
}

// used: {mod: [names]} the game calls. Returns {used: {mod: Set}, keep: {mod: Set(unit index)}}.
function closure(mods, used0) {
  const used = {}; ORDER.forEach((m) => (used[m] = new Set(['version', ...(used0[m] || [])])));
  let changed = true, keep;
  while (changed) {
    changed = false; keep = {};
    for (const m of ORDER) {
      const A = mods[m], seen = new Set(), stack = [];
      const add = (u) => { if (!seen.has(u)) { seen.add(u); stack.push(u); } };
      A.units.forEach((u) => { if (u.kind === 'stmt') add(u); });
      add(A.exp);
      const cross = [];
      for (const p of A.props) if (used[m].has(p.name)) { p.deps.forEach(add); cross.push(...p.cross); }
      for (const n of used[m]) if (!A.props.some((p) => p.name === n)) throw new Error(`PZ.${m}.${n} is not exported`);
      while (stack.length) { const u = stack.pop(); u.deps.forEach(add); cross.push(...u.cross); }
      keep[m] = new Set([...seen].map((u) => u.i));
      for (const [mm, nn] of cross) if (!used[mm].has(nn)) { used[mm].add(nn); changed = true; }
    }
  }
  return { used, keep };
}

// Write the subset source: drop unkept units (whole lines, plus the comment lines right above them) and prune
// the export object to the used names.
function emit(A, keepSet, usedSet) {
  const src = A.src, cut = [];
  const lineStart = (p) => src.lastIndexOf('\n', p - 1) + 1;
  const lineEnd = (p) => { const e = src.indexOf('\n', p); return e < 0 ? src.length : e + 1; };
  for (const u of A.units) {
    if (keepSet.has(u.i)) continue;
    let a = lineStart(u.range[0]), b = lineEnd(u.range[1] - 1);
    if (src.slice(a, u.range[0]).trim() !== '' || src.slice(u.range[1], b).trim().replace(/^\/\/.*$/, '') !== '') { a = u.range[0]; b = u.range[1]; }
    else for (;;) { const pa = lineStart(a - 1); if (a === 0 || !/^\s*\/\/[^\n]*\n$/.test(src.slice(pa, a))) break; a = pa; }
    cut.push([a, b]);
  }
  let obj = A.exp.node.expression.right; if (obj.type === 'CallExpression') obj = obj.arguments[0];
  const kept = A.props.filter((p) => usedSet.has(p.name)).map((p) => src.slice(p.range[0], p.range[1]));
  cut.push([obj.range[0], obj.range[1], '{ ' + kept.join(', ') + ' }']);
  cut.sort((x, y) => x[0] - y[0]);
  let out = '', at = 0;
  for (const [a, b, rep] of cut) { if (a < at) continue; out += src.slice(at, a) + (rep || ''); at = b; }
  return out + src.slice(at);
}

module.exports = { analyze, closure, emit };
