// Unit tests for the lib block of /home/user/puzzle/probes/ai/index.html. Run: timeout 60 node hint-client.test.js
const fs = require("fs"), vm = require("vm");
const html = fs.readFileSync("/home/user/puzzle/probes/ai/index.html", "utf8");
const lib = html.match(/<script id="lib">([\s\S]*?)<\/script>/)[1];
const ctx = { console, setTimeout, clearTimeout, AbortController, navigator: { onLine: true }, Date };
vm.createContext(ctx); vm.runInContext(lib + "\n;globalThis.__x={extractJson,createHintClient,localHint,validateHint,hintPrompt,MINI,candidates};", ctx);
const { extractJson, createHintClient, localHint, validateHint, hintPrompt, MINI } = ctx.__x;
let pass = 0, fail = 0; const eq = (a, b, m) => { const A = JSON.stringify(a), B = JSON.stringify(b); if (A === B) pass++; else { fail++; console.log("FAIL", m, A, "!==", B); } };
// extractor
eq(extractJson('{"a":1}'), { a: 1 }, "plain");
eq(extractJson('Here:\n```json\n{"a":1}\n```\nbye'), { a: 1 }, "fenced");
eq(extractJson('x {"a":"b}c"} y'), { a: "b}c" }, "brace in string");
eq(extractJson('{"a":"q\\"}"} tail'), { a: 'q"}' }, "escaped quote");
eq(extractJson('{"n":1} {"row":2}', (v) => "row" in v), { row: 2 }, "second valid");
eq(extractJson('{"a":1'), undefined, "truncated");
eq(extractJson("{'a':1}"), undefined, "single quotes");
eq(extractJson("﻿[1,2]"), [1, 2], "bom");
eq(extractJson('{"a":1,}'), undefined, "trailing comma");
eq(extractJson("no json"), undefined, "none");
eq(extractJson(null), undefined, "null");
eq(extractJson('[1, {"x": [2, 3]}] and more'), [1, { x: [2, 3] }], "nested array");
eq(extractJson("```\n[1]\n```"), [1], "fence no lang");
eq(extractJson('pre ]} {"a":1}'), { a: 1 }, "stray closers before");
// localHint / validate
const g = MINI.givens.slice();
const lh = localHint(g); eq([lh.row, lh.col, lh.technique], [1, 2, "single candidate"], "localHint first single");
const v = validateHint(g);
eq(v({ row: 1, col: 2, hint: "x", technique: "t" }), { row: 1, col: 2, technique: "t", text: "x" }, "valid");
eq(v({ row: 1, col: 1, hint: "x" }), null, "given cell rejected");
eq(v({ row: 5, col: 1, hint: "x" }), null, "out of range");
eq(v({ row: "1", col: "2", hint: "x" }), { row: 1, col: 2, technique: "", text: "x" }, "string numbers coerced");
eq(v([1]), null, "array rejected");
eq(v({ row: true, col: 2, hint: "x" }), null, "boolean row rejected"); eq(v({ row: [1], col: 2, hint: "x" }), null, "array row rejected"); eq(v({ row: 1.5, col: 2, hint: "x" }), null, "fraction rejected");
eq(v({ row: 1, col: 2, hint: "  " }), null, "blank hint");
// hint client with a fake sample
const delay = (ms, signal) => new Promise((res, rej) => { const t = setTimeout(res, ms); signal?.addEventListener("abort", () => { clearTimeout(t); rej({ code: "cancelled", message: "aborted" }); }); });
function fakeSample(behaviour) {
  const calls = [];
  const fn = async () => { throw new Error("use json"); };
  fn.json = async (prompt, opts) => { calls.push({ opts: { ...opts, signal: !!opts.signal, onText: typeof opts.onText } }); return behaviour(prompt, opts, calls.length); };
  return { fn, calls };
}
const goodHint = { row: 1, col: 2, technique: "single", hint: "Row 1 uses 1 and 4; column 2 uses 4 and 1." };
const Q = (extra = {}) => ({ puzzleId: "p1", stateKey: "s1", prompt: hintPrompt(g), validate: validateHint(g), fallback: (r) => ({ local: true, why: r }), ...extra });
(async () => {
  { const f = fakeSample(async (p, o) => { o.onText({ text: "{", delta: "{" }); await delay(20, o.signal); return goodHint; });
    const hc = createHintClient({ getSample: async () => f.fn });
    const a = await hc.request(Q()); eq([a.source, a.hint.row, a.hint.col], ["ai", 1, 2], "ai ok");
    const b = await hc.request(Q()); eq(b.source, "cache", "page cache");
    eq(f.calls.length, 1, "one platform call");
    eq(f.calls[0].opts.modelTier, "quick", "tier quick"); eq(f.calls[0].opts.cache, { gcTime: 600000 }, "cache gcTime"); }
  { const f = fakeSample(async () => ({ emulator: true })); const hc = createHintClient({ getSample: async () => f.fn });
    const a = await hc.request(Q()); eq([a.source, a.reason], ["local", "invalid_shape"], "invalid shape -> local");
    await hc.request(Q()); eq(f.calls[1].opts.cache, { gcTime: 600000, refresh: true }, "refresh after bad shape"); }
  { const f = fakeSample(async () => { throw { code: "invalid_json", message: "x", text: 'Thinking {"draft":1} final: {"row":1,"col":2,"hint":"h"}' }; });
    const hc = createHintClient({ getSample: async () => f.fn });
    const a = await hc.request(Q()); eq([a.source, a.rescued, a.hint.col], ["ai", true, 2], "invalid_json rescued by extractor"); }
  for (const [code, want, extra] of [["not_granted", "disabled:not_granted"], ["sampling_disabled", "disabled:sampling_disabled"], ["rate_limited", "rate_limited"], ["upstream_error", "upstream_error"], ["refused", "refused"], ["weird_new_code", "weird_new_code"], ["invalid_request", "disabled:invalid_request"]]) {
    const f = fakeSample(async () => { throw { code, message: code }; }); const hc = createHintClient({ getSample: async () => f.fn });
    const a = await hc.request(Q()); eq([a.source, a.reason], ["local", want], "code " + code);
    const b = await hc.request(Q({ stateKey: "s2" }));
    const second = code === "rate_limited" ? "cooldown" : want.startsWith("disabled:") ? want : code;
    eq(b.reason, second, "after " + code); eq(f.calls.length, (code === "rate_limited" || want.startsWith("disabled:")) ? 1 : 2, "calls after " + code);
  }
  { const f = fakeSample(async () => { throw "string error"; }); const hc = createHintClient({ getSample: async () => f.fn });
    eq((await hc.request(Q())).reason, "upstream_error", "non-object rejection"); }
  { const hc = createHintClient({ getSample: async () => null }); const a = await hc.request(Q()); eq(a.reason, "disabled:unavailable", "null sample"); }
  { const f = fakeSample(async (p, o) => { await delay(200, o.signal); return goodHint; }); const hc = createHintClient({ getSample: async () => f.fn });
    const p = hc.request(Q()); await delay(10); hc.cancel(); const a = await p; eq(a.source, "cancelled", "cancel"); eq(hc.status().inFlight, false, "not in flight"); }
  { const f = fakeSample(async (p, o) => { await delay(100, o.signal); return goodHint; }); const hc = createHintClient({ getSample: async () => f.fn });
    const p1 = hc.request(Q({ stateKey: "a" })); await delay(5); const p2 = hc.request(Q({ stateKey: "b" }));
    const [a, b] = await Promise.all([p1, p2]); eq([a.source, b.source], ["cancelled", "ai"], "new request supersedes old"); }
  { let slow = 0; const f = fakeSample(async (p, o) => { await delay(120, o.signal); return goodHint; }); const hc = createHintClient({ getSample: async () => f.fn, softTimeoutMs: 50, onSlow: () => slow++ });
    const a = await hc.request(Q()); eq([a.source, slow], ["ai", 1], "soft timeout fires, call continues"); }
  { const f = fakeSample(async (p, o) => { await delay(300, o.signal); return goodHint; }); const hc = createHintClient({ getSample: async () => f.fn, hardTimeoutAfterTextMs: 50 });
    const a = await hc.request(Q()); eq(a.source, "ai", "hard timeout not armed without text"); }
  { const f = fakeSample(async (p, o) => { o.onText({ text: "{", delta: "{" }); await delay(300, o.signal); return goodHint; }); const hc = createHintClient({ getSample: async () => f.fn, hardTimeoutAfterTextMs: 50 });
    const a = await hc.request(Q()); eq(a.source, "cancelled", "hard timeout after first text aborts"); }
  { const f = fakeSample(async () => goodHint); const hc = createHintClient({ getSample: async () => f.fn, maxCallsPerPuzzle: 2, maxCallsPerView: 3 });
    const rs = []; for (const k of ["a", "b", "c"]) rs.push((await hc.request(Q({ stateKey: k }))).source);
    rs.push((await hc.request(Q({ puzzleId: "p2", stateKey: "a" }))).source); rs.push((await hc.request(Q({ puzzleId: "p3", stateKey: "a" }))).reason);
    eq(rs, ["ai", "ai", "local", "ai", "cap"], "caps per puzzle and per view"); }
  { let now = 0; const f = fakeSample(async () => goodHint); const hc = createHintClient({ getSample: async () => f.fn, now: () => now, cacheMs: 1000 });
    await hc.request(Q()); now = 500; eq((await hc.request(Q())).source, "cache", "fresh cache"); now = 1600; eq((await hc.request(Q())).source, "ai", "expired cache"); }
  { const f = fakeSample(async () => { throw { code: "rate_limited", reason: "usage_limit", message: "x" }; }); let now = 0; const hc = createHintClient({ getSample: async () => f.fn, now: () => now });
    await hc.request(Q()); now = 61000; eq((await hc.request(Q({ stateKey: "z" }))).reason, "cooldown", "usage_limit long cooldown"); now = 30 * 60000 + 1; await hc.request(Q({ stateKey: "y" })); eq(f.calls.length, 2, "after usage cooldown"); }
  { const f = fakeSample(async (p, o) => { await delay(50, o.signal); return goodHint; }); const hc = createHintClient({ getSample: async () => f.fn });
    const p = hc.request(Q()); hc.cancel(); const a = await p; eq([a.source, f.calls.length, hc.status().calls], ["cancelled", 0, 0], "cancel before the platform call sends nothing"); }
  { const f = fakeSample(async (p, o) => { await delay(50, o.signal); return goodHint; }); const hc = createHintClient({ getSample: async () => f.fn });
    const p1 = hc.request(Q({ stateKey: "a" })); const p2 = hc.request(Q({ stateKey: "b" })); const [a, b] = await Promise.all([p1, p2]);
    eq([a.source, b.source, f.calls.length], ["cancelled", "ai", 1], "same-tick supersede sends one call"); }
  { const f = fakeSample(async () => { throw { code: "upstream_error", message: "Claude access isn't confirmed for this artifact right now" }; }); const hc = createHintClient({ getSample: async () => f.fn });
    const rs = []; for (const k of ["a", "b", "c", "d"]) rs.push((await hc.request(Q({ puzzleId: "u" + k, stateKey: k }))).reason);
    eq([rs, f.calls.length], [["upstream_error", "upstream_error", "disabled:upstream_repeated", "disabled:upstream_repeated"], 3], "circuit breaker after 3 upstream errors"); }
  { let n = 0; const f = fakeSample(async () => { n++; if (n === 2) return goodHint; throw { code: "upstream_error", message: "x" }; }); const hc = createHintClient({ getSample: async () => f.fn });
    const rs = []; for (const k of ["a", "b", "c", "d", "e"]) rs.push((await hc.request(Q({ puzzleId: "v" + k, stateKey: k }))).source);
    eq([rs, hc.status().disabled], [["local", "ai", "local", "local", "local"], "upstream_repeated"], "streak resets on success"); }
  ctx.navigator.onLine = false;
  { const f = fakeSample(async () => goodHint); const hc = createHintClient({ getSample: async () => f.fn }); eq((await hc.request(Q())).reason, "offline", "offline"); eq(f.calls.length, 0, "no call offline"); }
  console.log(JSON.stringify({ pass, fail }));
})();
