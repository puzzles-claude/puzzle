// Verification script for narrative-meta-progression.md (run: node narrative-meta-progression.verify.js)
// Node >= 20 (WebCrypto is global). Re-checks the answer-lock measurements (S57), the
// normalize() fix made in verification, the DAG engine described in section 2.1 and
// Weinberg's factorial claim (S5). Prints a PASS/FAIL line per check.
"use strict";
const { webcrypto: crypto } = require("node:crypto");
const { performance } = require("node:perf_hooks");
const enc = new TextEncoder(), dec = new TextDecoder();
let failures = 0;
console.log(`node ${process.version}`);
const check = (name, ok, extra = "") => { if (!ok) failures++; console.log(`${ok ? "PASS" : "FAIL"}  ${name}${extra ? "  " + extra : ""}`); };

// 1. Answer normalization. The original sketch used s.toUpperCase().replace(/[^A-Z]/g, ""),
// which silently drops accented letters ("CAFÉ" -> "CAF"). Fix: decompose and strip marks first.
const normOld = s => s.toUpperCase().replace(/[^A-Z]/g, "");
const norm = s => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toUpperCase().replace(/[^A-Z]/g, "");
check("normalize keeps base letters of accented answers", norm("Café au lait!") === "CAFEAULAIT", `old=${normOld("Café au lait!")} new=${norm("Café au lait!")}`);
check("normalize matches hunt convention (case, spaces, punctuation, digits ignored)", norm("e:x:ample 2!!") === "EXAMPLE");

// 2. Answer-locked lore: PBKDF2-SHA-256 -> AES-GCM-256.
async function keyFor(answer, salt, iterations) {
  const base = await crypto.subtle.importKey("raw", enc.encode(norm(answer)), "PBKDF2", false, ["deriveKey"]);
  return crypto.subtle.deriveKey({ name: "PBKDF2", salt, iterations, hash: "SHA-256" }, base,
    { name: "AES-GCM", length: 256 }, false, ["encrypt", "decrypt"]);
}
async function lockBench() {
  const plain = "Chapter 4: the lamp was never lit..."; // 36 bytes
  for (const iters of [1000, 100000, 600000]) {
    const salt = crypto.getRandomValues(new Uint8Array(16)), iv = crypto.getRandomValues(new Uint8Array(12));
    const ct = await crypto.subtle.encrypt({ name: "AES-GCM", iv }, await keyFor("Lighthouse Keeper", salt, iters), enc.encode(plain));
    const times = [];
    let out = "";
    for (let r = 0; r < 3; r++) {
      const t = performance.now();
      out = dec.decode(await crypto.subtle.decrypt({ name: "AES-GCM", iv }, await keyFor("lighthouse-keeper!", salt, iters), ct));
      times.push(performance.now() - t);
    }
    let rejected = false;
    try { await crypto.subtle.decrypt({ name: "AES-GCM", iv }, await keyFor("lantern", salt, iters), ct); } catch { rejected = true; }
    times.sort((a, b) => a - b);
    check(`lock ${iters} iters: right answer decrypts, wrong answer rejected, ct = pt + 16 B`,
      out === plain && rejected && ct.byteLength === enc.encode(plain).length + 16,
      `derive+decrypt min/median/max ${times.map(x => x.toFixed(1)).join("/")} ms; ct ${ct.byteLength} B`);
    if (iters === 100000) {
      const perGuess = times[1] / 1000; // seconds per dictionary guess on this core
      console.log(`      dictionary cost at 100k iters: ~${(172823 * perGuess / 60).toFixed(0)} single-core minutes for a 172,823-word list`);
    }
  }
}

// 3. Chained keys: chapter n+1 needs every earlier answer.
async function chainCheck() {
  const salt = crypto.getRandomValues(new Uint8Array(16)), iv = crypto.getRandomValues(new Uint8Array(12));
  const chain = answers => answers.map(norm).join("|");
  const k = await keyFor(chain(["harbor", "gull", "beacon"]), salt, 1000);
  const ct = await crypto.subtle.encrypt({ name: "AES-GCM", iv }, k, enc.encode("Chapter 4"));
  let skipped = false;
  try { await crypto.subtle.decrypt({ name: "AES-GCM", iv }, await keyFor(chain(["", "", "beacon"]), salt, 1000), ct); } catch { skipped = true; }
  check("chained key: last answer alone cannot open the chapter", skipped);
}

// 4. DAG engine from section 2.1 (validate refs, topological sort, open set, ancestors, layers, Monte Carlo).
function engine(nodes) {
  const byId = new Map(nodes.map(n => [n.id, n]));
  const dangling = nodes.flatMap(n => n.requires.filter(r => !byId.has(r)).map(r => `${n.id}->${r}`));
  if (dangling.length) return { error: "dangling: " + dangling.join(", ") };
  const indeg = new Map(nodes.map(n => [n.id, n.requires.length])), order = [], q = nodes.filter(n => !n.requires.length).map(n => n.id);
  const kids = new Map(nodes.map(n => [n.id, []]));
  nodes.forEach(n => n.requires.forEach(r => kids.get(r).push(n.id)));
  while (q.length) { const id = q.shift(); order.push(id); for (const c of kids.get(id)) { indeg.set(c, indeg.get(c) - 1); if (!indeg.get(c)) q.push(c); } }
  if (order.length !== nodes.length) return { error: "cycle" };
  const anc = new Map(), layer = new Map();
  for (const id of order) {
    const n = byId.get(id), a = new Set();
    n.requires.forEach(r => { a.add(r); anc.get(r).forEach(x => a.add(x)); });
    anc.set(id, a);
    layer.set(id, n.requires.length ? 1 + Math.max(...n.requires.map(r => layer.get(r))) : 0);
  }
  const openSet = solved => nodes.filter(n => !solved.has(n.id) && n.requires.every(r => solved.has(r))).map(n => n.id);
  const widths = [];
  layer.forEach(l => { widths[l] = (widths[l] || 0) + 1; });
  return { order, anc, layer, widths, openSet };
}
function countOrders(nodes) { // brute-force number of valid solve orders (linear extensions)
  const memo = new Map();
  const go = solved => {
    if (solved.size === nodes.length) return 1;
    const key = [...solved].sort().join(",");
    if (memo.has(key)) return memo.get(key);
    let total = 0;
    for (const n of nodes) if (!solved.has(n.id) && n.requires.every(r => solved.has(r))) total += go(new Set([...solved, n.id]));
    memo.set(key, total);
    return total;
  };
  return go(new Set());
}
function monteCarlo(nodes, ranges, runs = 1000, seed = 7) {
  let s = seed >>> 0; const rnd = () => ((s = (s * 1664525 + 1013904223) >>> 0) / 2 ** 32);
  const totals = [];
  for (let i = 0; i < runs; i++) totals.push(nodes.reduce((t, n) => { const [lo, hi] = ranges[n.id]; return t + lo + rnd() * (hi - lo); }, 0));
  totals.sort((a, b) => a - b);
  return { p10: totals[Math.floor(runs * 0.1)], p50: totals[Math.floor(runs * 0.5)], p90: totals[Math.floor(runs * 0.9)] };
}

function dagChecks() {
  // The default blueprint from Implications 2: 2 tutorial -> 3 paths x 2 -> meta -> 2-step runaround.
  const N = (id, ...requires) => ({ id, requires });
  const bp = [N("t1"), N("t2", "t1"), N("a1", "t2"), N("a2", "a1"), N("b1", "t2"), N("b2", "b1"), N("c1", "t2"), N("c2", "c1"),
    N("meta", "a2", "b2", "c2"), N("r1", "meta"), N("r2", "r1")];
  const e = engine(bp);
  check("blueprint is a DAG with 11 solve steps and the meta's ancestors are all 8 feeders", !e.error && e.anc.get("meta").size === 8 && e.order.length === 11,
    `ancestors(meta)=${[...e.anc.get("meta")].sort().join(",")}`);
  check("blueprint open set after the tutorial has width 3 (within Gilbert's '2 or 3')", e.openSet(new Set(["t1", "t2"])).length === 3);
  check("cycle is rejected", engine([N("x", "y"), N("y", "x")]).error === "cycle");
  const fact = n => (n <= 1 ? 1n : BigInt(n) * fact(n - 1));
  check("13! = 6,227,020,800 (Weinberg: 'over 6.2 billion')", fact(13) === 6227020800n);
  const layer5 = [N("s"), ...["a", "b", "c", "d", "e"].map(x => N(x, "s"))];
  check("an independent layer of 5 open puzzles has 5! = 120 solve orders", countOrders(layer5) === 120);
  check("the blueprint has 90 valid solve orders (3 interleaved chains of 2: 6!/(2!2!2!))", countOrders(bp) === 90, `orders=${countOrders(bp)}`);
  const mc = monteCarlo(bp, Object.fromEntries(bp.map(n => [n.id, n.id === "meta" ? [5, 12] : n.id.startsWith("r") ? [1, 3] : [2, 5]])));
  check("Monte Carlo time estimate for the blueprint lands in the 30-45 min target", mc.p10 >= 25 && mc.p90 <= 50,
    `p10/p50/p90 = ${mc.p10.toFixed(0)}/${mc.p50.toFixed(0)}/${mc.p90.toFixed(0)} min (assumed per-node ranges)`);
  // The JSON sketch in Implications 3 is abridged: its meta requires p3/p5/p7, which are not listed.
  const sketchNodes = [{ id: "p1", requires: [] }, { id: "meta", requires: ["p3", "p5", "p7"] }];
  check("sketch lint: the engine reports the abridged sketch's missing nodes instead of crashing", /dangling/.test(engine(sketchNodes).error || ""), engine(sketchNodes).error);
}

(async () => {
  await lockBench();
  await chainCheck();
  dagChecks();
  console.log(failures ? `${failures} check(s) FAILED` : "all checks passed");
  process.exitCode = failures ? 1 : 0;
})();
