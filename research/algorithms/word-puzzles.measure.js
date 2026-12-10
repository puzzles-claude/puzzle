// word-puzzles.measure.js — reproduces the measured numbers in word-puzzles.md ("[M]" claims).
// Inputs (download once, keep outside the repo):
//   DL/norvig.com_ngrams_enable1.txt   <- https://norvig.com/ngrams/enable1.txt
//   DL/knuth-sgb-words.txt             <- https://www-cs-faculty.stanford.edu/~knuth/sgb-words.txt
//   DL/raw.githubusercontent.com_LDNOOBW_List-of-Dirty-Naughty-Obscene-and-Otherwise-Bad-Words_master_en
//                                      <- https://raw.githubusercontent.com/LDNOOBW/List-of-Dirty-Naughty-Obscene-and-Otherwise-Bad-Words/master/en
//   D12/ = unzipped https://downloads.sourceforge.net/wordlist/12dicts-6.0.2.zip
// Usage: node word-puzzles.measure.js DL D12 [all|grid|entropy|ladder|hive|anagram|wordsearch|xword|pack|dawg|compounds]
const fs = require('fs');
const L = require('./word-puzzles.code.js');
const DL = process.argv[2], D12 = process.argv[3];
const what = process.argv[4] || 'all';
const load = (p, clean = s => s.trim()) => fs.readFileSync(p, 'utf8').split(/\r?\n/).map(clean).filter(w => /^[a-z]+$/.test(w));
const enable = load(DL + '/norvig.com_ngrams_enable1.txt');
const enableSet = new Set(enable);
const twoOf12inf = load(D12 + '/American/2of12inf.txt', s => s.trim().replace(/[%!$+~^&=<]/g, ''));
const twoOf12 = load(D12 + '/American/2of12.txt', s => s.trim().replace(/[%!$+~^&=<:]/g, ''));
const bad = fs.readFileSync(DL + '/raw.githubusercontent.com_LDNOOBW_List-of-Dirty-Naughty-Obscene-and-Otherwise-Bad-Words_master_en', 'utf8').split(/\r?\n/).map(s => s.trim().toLowerCase()).filter(w => /^[a-z]+$/.test(w));
const badSet = new Set(bad);
const knuth = load(DL + '/knuth-sgb-words.txt');
const t = () => Number(process.hrtime.bigint()) / 1e6;
console.log(`ENABLE ${enable.length}, 2of12inf ${twoOf12inf.length}, 2of12 ${twoOf12.length}, LDNOOBW single alphabetic words ${bad.length}, Knuth ${knuth.length}`);

if (what === 'all' || what === 'grid') {
  // Dice-free random grids using English-ish letter weights (Norvig count_2l-free: simple vowel-heavy bag)
  const bag = 'eeeeeeeeeeeeaaaaaaaaaiiiiiiiiioooooooonnnnnnrrrrrrttttttllllssssuuuuddddgggbbccmmppffhhvvwwyykjxqz';
  for (const [R, C] of [[4, 4], [5, 5]]) {
    const rng = L.mulberry32(R * 100 + C);
    let totalPre = 0, totalBuild = 0, totalDfs = 0, totalFound = 0, totalCand = 0; const N = 50;
    for (let g = 0; g < N; g++) {
      const tiles = []; for (let i = 0; i < R * C; i++) { const ch = bag[Math.floor(rng() * bag.length)]; tiles.push(ch === 'q' ? 'qu' : ch); }
      let t0 = t(); const cand = L.wordsPlayableOn(enable, tiles, 3); let t1 = t();
      const trie = L.buildTrie(cand); let t2 = t();
      const found = L.findWordsInGrid(tiles, R, C, trie, 3); let t3 = t();
      totalPre += t1 - t0; totalBuild += t2 - t1; totalDfs += t3 - t2; totalFound += found.size; totalCand += cand.length;
      if (g < 5) { // verify against brute force on the prefiltered list
        const brute = cand.filter(w => L.canTrace(w, tiles, R, C));
        if (brute.length !== found.size || brute.some(w => !found.has(w))) throw new Error('mismatch on grid ' + g);
      }
    }
    console.log(`${R}x${C} grids (ENABLE, min len 3, n=${N}): avg prefilter ${(totalPre / N).toFixed(1)} ms -> ${Math.round(totalCand / N)} candidate words; trie build ${(totalBuild / N).toFixed(1)} ms; DFS ${(totalDfs / N).toFixed(2)} ms; avg words found ${Math.round(totalFound / N)} (first 5 grids verified vs brute force)`);
  }
  let t0 = t(); L.buildTrie(enable); console.log(`full ENABLE trie build: ${(t() - t0).toFixed(0)} ms; heapUsed now ${(process.memoryUsage().heapUsed / 1048576).toFixed(0)} MB`);
}

if (what === 'all' || what === 'entropy') {
  const five = w => w.length === 5;
  const answers = twoOf12.filter(five).filter(w => enableSet.has(w) && !badSet.has(w));
  const pool = enable.filter(five);
  console.log(`answer list: 2of12 ∩ ENABLE 5-letter minus LDNOOBW = ${answers.length}; guess pool ENABLE 5-letter = ${pool.length}`);
  const build = (pl, label) => {
    let t0 = t();
    const first = L.bestGuessByEntropy(answers, pl, 5);
    const memo = new Map();
    let total = 0, worst = 0; const hist = {};
    function play(cands, guess, depth) { // depth = guesses used so far including `guess`
      const buckets = new Map();
      for (const a of cands) { const c = L.patternCode(guess, a); let b = buckets.get(c); if (!b) buckets.set(c, b = []); b.push(a); }
      for (const [code, b] of buckets) {
        if (code === 242) { total += depth; worst = Math.max(worst, depth); hist[depth] = (hist[depth] || 0) + 1; continue; }
        const next = b.length === 1 ? b[0] : L.bestGuessByEntropy(b, pl, 5);
        play(b, next, depth + 1);
      }
    }
    play(answers, first, 1);
    console.log(`${label}: first guess "${first}", avg ${(total / answers.length).toFixed(4)} guesses, max ${worst}, distribution ${JSON.stringify(hist)}, ${((t() - t0) / 1000).toFixed(1)} s`);
  };
  build(pool, 'entropy policy, guesses from ENABLE 5-letter');
  build(answers, 'entropy policy, guesses restricted to answer list');
}

if (what === 'all' || what === 'ladder') {
  for (const [name, list] of [['Knuth SGB 5757', knuth], ['2of12 ∩ ENABLE 5-letter', twoOf12.filter(w => w.length === 5 && enableSet.has(w))], ['2of12 ∩ ENABLE 4-letter', twoOf12.filter(w => w.length === 4 && enableSet.has(w))]]) {
    const idx = L.buildLadderIndex(list);
    let aloof = 0, edges = 0; for (const w of list) { const n = idx.neighbors(w).length; if (!n) aloof++; edges += n; }
    const seen = new Set(); const comps = [];
    for (const w of list) if (!seen.has(w)) { const b = L.ladderBFS(idx, w); for (const k of b.dist.keys()) seen.add(k); comps.push(b.dist.size); }
    comps.sort((a, b) => b - a);
    // eccentricity sample in giant component
    const giantStart = list.find(w => L.ladderBFS(idx, w).dist.size === comps[0]);
    let maxD = 0, distHist = {}; const b = L.ladderBFS(idx, giantStart);
    for (const d of b.dist.values()) { maxD = Math.max(maxD, d); distHist[d] = (distHist[d] || 0) + 1; }
    console.log(`${name}: ${list.length} words, ${edges / 2} edges, ${aloof} with no neighbour, ${comps.length} components, giant component ${comps[0]}, next ${comps.slice(1, 4)}; from "${giantStart}" max distance ${maxD}`);
  }
}

if (what === 'all' || what === 'hive') {
  for (const [name, list] of [['2of12inf', twoOf12inf.filter(w => enableSet.has(w))], ['ENABLE', enable]]) {
    let t0 = t();
    const words = list.filter(w => w.length >= 4);
    const all = L.hivePuzzles(words, { minWords: 1, maxWords: 1e9, excludeLetters: 's' });
    const sets = new Set(all.map(p => p.letters));
    const ok = all.filter(p => p.words.length >= 20 && p.words.length <= 60);
    const counts = all.map(p => p.words.length).sort((a, b) => a - b);
    console.log(`${name} (no 's', len>=4): ${sets.size} letter sets with a pangram, ${all.length} set+centre puzzles; median answers ${counts[counts.length >> 1]}; with 20-60 answers: ${ok.length} (${(t() - t0).toFixed(0)} ms)`);
  }
}

if (what === 'all' || what === 'anagram') {
  const ai = L.anagramIndex(enable);
  for (const len of [5, 6, 7, 8]) {
    const common = twoOf12.filter(w => w.length === len && enableSet.has(w));
    const uniq = common.filter(w => ai.get(L.signature(w)).length === 1);
    console.log(`anagram uniqueness, ${len}-letter 2of12∩ENABLE: ${uniq.length}/${common.length} (${(100 * uniq.length / common.length).toFixed(1)}%) have no other ENABLE anagram`);
  }
}

if (what === 'all' || what === 'wordsearch') {
  // How often does random filler spell a blocklisted word (len>=4) somewhere in 8 directions?
  const freq = { e: 12.7, t: 9.1, a: 8.2, o: 7.5, i: 7.0, n: 6.7, s: 6.3, h: 6.1, r: 6.0, d: 4.3, l: 4.0, c: 2.8, u: 2.8, m: 2.4, w: 2.4, f: 2.2, g: 2.0, y: 2.0, p: 1.9, b: 1.5, v: 1.0, k: 0.8, j: 0.15, x: 0.15, q: 0.1, z: 0.07 };
  const bagArr = []; for (const [ch, f] of Object.entries(freq)) for (let i = 0; i < Math.round(f * 10); i++) bagArr.push(ch);
  const rng = L.mulberry32(99);
  for (const minLen of [3, 4]) {
    const blk = bad.filter(w => w.length >= minLen && w.length <= 12);
    const trie = L.buildTrie(blk);
    for (const size of [10, 15]) {
      let hit = 0; const N = 2000;
      for (let g = 0; g < N; g++) {
        const grid = []; for (let i = 0; i < size * size; i++) grid.push(bagArr[Math.floor(rng() * bagArr.length)]);
        let found = false;
        outer: for (let r = 0; r < size; r++) for (let c = 0; c < size; c++) for (const [dr, dc] of L.DIRS8) {
          let node = trie, rr = r, cc = c;
          while (rr >= 0 && rr < size && cc >= 0 && cc < size) { node = node[grid[rr * size + cc]]; if (!node) break; if (node.$) { found = true; break outer; } rr += dr; cc += dc; }
        }
        if (found) hit++;
      }
      console.log(`random ${size}x${size} filler (English letter freq), LDNOOBW words len>=${minLen} (${blk.length} words): ${(100 * hit / N).toFixed(1)}% of grids contain one`);
    }
  }
}

if (what === 'all' || what === 'xword') {
  const byFreq = twoOf12; // alphabetical; shuffle per trial
  const common = twoOf12.filter(w => enableSet.has(w) && !badSet.has(w));
  const shapes = { corners: ['#....', '.....', '.....', '.....', '....#'], open: ['.....', '.....', '.....', '.....', '.....'], diag: ['##...', '#....', '.....', '....#', '...##'] };
  for (const [name, shape] of Object.entries(shapes)) {
    let ok = 0, nodes = 0, ms = 0; const N = 20;
    for (let k = 0; k < N; k++) {
      const words = L.shuffleInPlace(common.filter(w => w.length >= 3 && w.length <= 5), L.mulberry32(1000 + k));
      const t0 = t(); const res = L.fillCrossword(shape, words, { maxNodes: 20000 }); ms += t() - t0;
      if (res) { ok++; nodes += res.nodes; if (k === 0) console.log(`  sample ${name}: ${res.rows.join(' / ')}`); }
    }
    console.log(`mini 5x5 "${name}" with ${common.filter(w => w.length >= 3 && w.length <= 5).length} common words: filled ${ok}/${N} (node cap 20k), avg ${(ms / N).toFixed(0)} ms per attempt, avg nodes on success ${ok ? Math.round(nodes / ok) : '-'}`);
  }
}

if (what === 'all' || what === 'pack') {
  const zlib = require('zlib');
  const kb = n => (n / 1024).toFixed(1) + ' KB';
  const rep = (label, words) => {
    words = [...new Set(words)].sort();
    const plain = words.join('\n'), fc = L.frontEncode(words);
    const gz = zlib.gzipSync(Buffer.from(fc), { level: 9 }), br = zlib.brotliCompressSync(Buffer.from(fc));
    console.log(`${label}: ${words.length} words; newline list ${kb(plain.length)} (gzip ${kb(zlib.gzipSync(Buffer.from(plain), { level: 9 }).length)}); front-coded ${kb(fc.length)}, gzip ${kb(gz.length)}, brotli ${kb(br.length)}, gzip+base64 ${kb(gz.toString('base64').length)}`);
    return gz.toString('base64');
  };
  const b64 = rep('ENABLE', enable);
  rep('ENABLE 5-letter', enable.filter(w => w.length === 5));
  rep('12dicts 2of12inf', twoOf12inf);
  rep('answers: 2of12 ∩ ENABLE 5-letter minus LDNOOBW', twoOf12.filter(w => w.length === 5 && enableSet.has(w) && !badSet.has(w)));
  (async () => {
    const t0 = t(); const txt = await L.gunzipBase64(b64); const t1 = t(); const words = L.frontDecode(txt); const t2 = t(); new Set(words); const t3 = t();
    console.log(`decode ENABLE: gunzip ${(t1 - t0).toFixed(0)} ms, front-decode ${(t2 - t1).toFixed(0)} ms, Set ${(t3 - t2).toFixed(0)} ms`);
  })();
}

if (what === 'all' || what === 'dawg') {
  // Minimal acyclic automaton (DAWG) via incremental construction on sorted input (Daciuk et al. style)
  const dawg = words => {
    const sorted = [...new Set(words)].sort(); let id = 0; const mk = () => ({ id: id++, end: false, edges: new Map() });
    const root = mk(), reg = new Map(), un = []; let prev = '', trieNodes = 1;
    const minimize = down => { for (let i = un.length - 1; i >= down; i--) { const [p, ch, c] = un[i]; const key = (c.end ? 1 : 0) + [...c.edges].map(([k, n]) => k + n.id).join(','); const f = reg.get(key); if (f) p.edges.set(ch, f); else reg.set(key, c); un.pop(); } };
    for (const w of sorted) { let k = 0; while (k < w.length && k < prev.length && w[k] === prev[k]) k++; minimize(k); let node = un.length ? un[un.length - 1][2] : root; for (let i = k; i < w.length; i++) { const n = mk(); trieNodes++; node.edges.set(w[i], n); un.push([node, w[i], n]); node = n; } node.end = true; prev = w; }
    minimize(0); const seen = new Set(); let edges = 0; const st = [root];
    while (st.length) { const n = st.pop(); if (seen.has(n)) continue; seen.add(n); edges += n.edges.size; for (const c of n.edges.values()) st.push(c); }
    return { trieNodes, nodes: seen.size, edges };
  };
  for (const [name, list] of [['ENABLE', enable], ['2of12inf', twoOf12inf]]) { const d = dawg(list); console.log(`${name}: trie nodes ${d.trieNodes}, DAWG nodes ${d.nodes}, DAWG edges ${d.edges}`); }
}

if (what === 'all' || what === 'compounds') {
  const two3 = new Set(twoOf12.filter(w => enableSet.has(w) && w.length >= 3));
  let n = 0; const heads = new Map();
  for (const w of new Set(twoOf12)) { if (w.length < 6) continue; for (let i = 3; i <= w.length - 3; i++) { const a = w.slice(0, i), b = w.slice(i); if (two3.has(a) && two3.has(b)) { n++; heads.set(a, (heads.get(a) || 0) + 1); break; } } }
  console.log(`2of12 words (len>=6) that split into two 2of12 words (len>=3): ${n}; top heads ${[...heads].sort((a, b) => b[1] - a[1]).slice(0, 6).map(x => x.join(':')).join(' ')}`);
}

if (what === 'xopen') { // open 5x5 (no blocks), five-letter common words only, bigger node cap
  const five = twoOf12.filter(w => enableSet.has(w) && !badSet.has(w) && w.length === 5);
  let ok = 0, ms = 0; const N = 10;
  for (let k = 0; k < N; k++) {
    const ws = L.shuffleInPlace(five.slice(), L.mulberry32(2000 + k)); const t0 = t();
    const r = L.fillCrossword(['.....', '.....', '.....', '.....', '.....'], ws, { maxNodes: 300000 }); ms += t() - t0;
    if (r) { ok++; if (ok <= 2) console.log(`  sample: ${r.rows.join(' / ')} (${r.nodes} nodes)`); }
  }
  console.log(`open 5x5 with ${five.length} five-letter words, cap 300k nodes: filled ${ok}/${N}, avg ${(ms / N).toFixed(0)} ms`);
}

if (what === 'all' || what === 'traps') { // answers that share a one-wildcard pattern with >= 6 other answers
  const ans = twoOf12.filter(w => w.length === 5 && enableSet.has(w) && !badSet.has(w));
  const key = (w, i) => w.slice(0, i) + '_' + w.slice(i + 1);
  const buckets = new Map(); for (const w of ans) for (let i = 0; i < 5; i++) buckets.set(key(w, i), (buckets.get(key(w, i)) || 0) + 1);
  const big = [...buckets].filter(([, v]) => v >= 7).sort((a, b) => b[1] - a[1]);
  const trap = ans.filter(w => [0, 1, 2, 3, 4].some(i => buckets.get(key(w, i)) >= 7));
  console.log(`trap patterns (>=7 answers): ${big.map(x => x.join(':')).join(' ')}; answers inside them: ${trap.length}/${ans.length}`);
}
