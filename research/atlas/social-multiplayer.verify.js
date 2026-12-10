// Verification script for research/atlas/social-multiplayer.md (written 2026-12-10 during fact-check).
// Re-measures the [S70] WebCrypto numbers and runs the report's protocol snippets (P3, P8, P9, P13, Shamir k-of-n)
// plus the arithmetic claims (Kahoot formula, Swiss rounds, projective plane, base36 length, Knuth 5 guesses).
// Usage: node social-multiplayer.verify.js [bench|protocols|math|all]   (bench takes about 30 s)
const crypto = globalThis.crypto; // Node >= 19 exposes WebCrypto globally
const te = new TextEncoder(), td = new TextDecoder();
const utf8 = s => te.encode(s);
const hex = b => Buffer.from(new Uint8Array(b)).toString('hex');
const cat = (...a) => { const o = new Uint8Array(a.reduce((n, x) => n + x.length, 0)); let i = 0; for (const x of a) { o.set(x, i); i += x.length; } return o; };
const norm = s => s.toUpperCase().replace(/[^A-Z0-9]/g, '');
const mode = process.argv[2] || 'all';

async function bench() {
  const N = 20000; let t = performance.now();
  for (let i = 0; i < N; i++) await crypto.subtle.digest('SHA-256', utf8('word' + i));
  const sha = (performance.now() - t) / N;
  // batched (Promise.all) to show how much of the per-call cost is promise overhead
  t = performance.now();
  await Promise.all(Array.from({ length: N }, (_, i) => crypto.subtle.digest('SHA-256', utf8('word' + i))));
  const shaPar = (performance.now() - t) / N;
  console.log(`SHA-256 sequential: ${sha.toFixed(4)} ms/digest -> 172,820 words ${(sha * 172820 / 1000).toFixed(1)} s`);
  console.log(`SHA-256 Promise.all batch (uses libuv threadpool): ${shaPar.toFixed(4)} ms/digest`);
  for (const it of [10000, 100000, 600000]) {
    const reps = it >= 600000 ? 5 : it >= 100000 ? 10 : 50;
    const base = await crypto.subtle.importKey('raw', utf8('guess'), 'PBKDF2', false, ['deriveBits']);
    t = performance.now();
    for (let i = 0; i < reps; i++) await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: utf8('p1'), iterations: it }, base, 256);
    const ms = (performance.now() - t) / reps;
    console.log(`PBKDF2-SHA256 ${it}: ${ms.toFixed(2)} ms/guess -> 172,820 words ${(ms * 172820 / 3600000).toFixed(2)} single-thread CPU-hours`);
  }
}

async function protocols() {
  // P3: Park-Miller minimal standard generator stays exact in doubles
  console.log('P3 16807*(2^31-1) < 2^53:', 16807 * 2147483647 < 2 ** 53, 16807 * 2147483647);
  // P8 commit-reveal
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const answer = 'B';
  const commit = hex(await crypto.subtle.digest('SHA-256', cat(salt, utf8(answer))));
  const verify = async (c, s, a) => hex(await crypto.subtle.digest('SHA-256', cat(Buffer.from(s, 'hex'), utf8(a)))) === c;
  console.log('P8 commit verifies:', await verify(commit, hex(salt), 'B'), '| wrong answer rejected:', !(await verify(commit, hex(salt), 'C')));
  // P9 sealed role: ECDH P-256 + AES-GCM
  const player = await crypto.subtle.generateKey({ name: 'ECDH', namedCurve: 'P-256' }, false, ['deriveKey']);
  const host = await crypto.subtle.generateKey({ name: 'ECDH', namedCurve: 'P-256' }, false, ['deriveKey']);
  const rawPub = new Uint8Array(await crypto.subtle.exportKey('raw', player.publicKey));
  console.log('P9 raw P-256 public key bytes:', rawPub.length, 'base64 chars:', Buffer.from(rawPub).toString('base64').length);
  const hostPubRaw = new Uint8Array(await crypto.subtle.exportKey('raw', host.publicKey));
  const imp = r => crypto.subtle.importKey('raw', r, { name: 'ECDH', namedCurve: 'P-256' }, false, []);
  const kHost = await crypto.subtle.deriveKey({ name: 'ECDH', public: await imp(rawPub) }, host.privateKey, { name: 'AES-GCM', length: 256 }, false, ['encrypt']);
  const kPlayer = await crypto.subtle.deriveKey({ name: 'ECDH', public: await imp(hostPubRaw) }, player.privateKey, { name: 'AES-GCM', length: 256 }, false, ['decrypt']);
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const role = JSON.stringify({ role: 'wolf', team: 2 });
  const ct = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, kHost, utf8(role)));
  const pt = td.decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv }, kPlayer, ct));
  console.log(`P9 role round trip ok: ${pt === role} | plaintext ${role.length} B -> ciphertext ${ct.length} B (incl. 16 B tag)`);
  // P13 answer-gated unlock (report's exact deriveKey call, at 100k iterations to keep the test fast)
  const keyFor = async (guess, puzzleId, iterations = 100000, usage = ['decrypt']) => crypto.subtle.deriveKey(
    { name: 'PBKDF2', hash: 'SHA-256', salt: utf8(puzzleId), iterations },
    await crypto.subtle.importKey('raw', utf8(norm(guess)), 'PBKDF2', false, ['deriveKey']),
    { name: 'AES-GCM', length: 256 }, false, usage);
  const iv2 = crypto.getRandomValues(new Uint8Array(12));
  const next = utf8('<p>Puzzle 2: ...</p>');
  const sealed = await crypto.subtle.encrypt({ name: 'AES-GCM', iv: iv2 }, await keyFor('Moon Walk', 'p1', 100000, ['encrypt']), next);
  const tryGuess = async g => { try { await crypto.subtle.decrypt({ name: 'AES-GCM', iv: iv2 }, await keyFor(g, 'p1'), sealed); return true; } catch { return false; } };
  console.log('P13 right answer (normalised "moonwalk!") opens:', await tryGuess('moonwalk!'), '| wrong answer opens:', await tryGuess('sunwalk'));
  // Shamir k-of-n over GF(256) for a 32-byte meta key
  const exp = new Uint8Array(512), log = new Uint8Array(256);
  for (let i = 0, x = 1; i < 255; i++) { exp[i] = x; log[x] = i; x ^= (x << 1) ^ ((x & 0x80) ? 0x11b : 0); x &= 0xff; }
  for (let i = 255; i < 512; i++) exp[i] = exp[i - 255];
  const mul = (a, b) => (a && b) ? exp[log[a] + log[b]] : 0;
  const div = (a, b) => a ? exp[(log[a] + 255 - log[b]) % 255] : 0;
  const split = (secret, k, n) => {
    const shares = Array.from({ length: n }, (_, j) => ({ x: j + 1, y: new Uint8Array(secret.length) }));
    for (let b = 0; b < secret.length; b++) {
      const coef = [secret[b], ...crypto.getRandomValues(new Uint8Array(k - 1))];
      for (const sh of shares) { let y = 0; for (let d = k - 1; d >= 0; d--) y = mul(y, sh.x) ^ coef[d]; sh.y[b] = y; }
    }
    return shares;
  };
  const combine = shares => {
    const out = new Uint8Array(shares[0].y.length);
    for (let b = 0; b < out.length; b++) {
      let s = 0;
      for (const a of shares) { let l = 1; for (const c of shares) if (c !== a) l = mul(l, div(c.x, c.x ^ a.x)); s ^= mul(a.y[b], l); }
      out[b] = s;
    }
    return out;
  };
  const metaKey = crypto.getRandomValues(new Uint8Array(32));
  const shares = split(metaKey, 3, 5);
  console.log('Shamir 3-of-5: any 3 shares rebuild key:', hex(combine([shares[0], shares[2], shares[4]])) === hex(metaKey),
    '| 2 shares do not:', hex(combine([shares[0], shares[1]])) !== hex(metaKey));
}

function math() {
  // Kahoot: round((1 - (t/T)/2) * P), full points if t < 0.5 s
  const pts = (t, T, P = 1000) => t < 0.5 ? P : Math.round((1 - (t / T) / 2) * P);
  console.log('Kahoot 20 s timer: t=0.4 ->', pts(0.4, 20), '| t=10 ->', pts(10, 20), '| t=20 ->', pts(20, 20));
  console.log('Swiss ceil(log2 n): n=8 ->', Math.ceil(Math.log2(8)), '| n=100 ->', Math.ceil(Math.log2(100)));
  console.log('Projective plane order 7: cards', 7 * 7 + 7 + 1, 'symbols per card', 8);
  console.log('10x10 nonogram 100 bits in base36 chars:', (2n ** 100n - 1n).toString(36).length);
  console.log('2^20 =', 2 ** 20);
  // Knuth 1976: Mastermind 4 pegs, 6 colours, minimax first guess 1122 -> worst case 5 guesses
  const codes = []; for (let i = 0; i < 1296; i++) codes.push([0, 1, 2, 3].map(p => Math.floor(i / 6 ** p) % 6));
  const fb = (a, b) => { let bl = 0; const ca = Array(6).fill(0), cb = Array(6).fill(0); for (let i = 0; i < 4; i++) { if (a[i] === b[i]) bl++; else { ca[a[i]]++; cb[b[i]]++; } } let w = 0; for (let c = 0; c < 6; c++) w += Math.min(ca[c], cb[c]); return bl * 10 + w; };
  const solve = (S, depth) => { // returns worst-case guesses from here using Knuth's minimax rule
    if (S.length === 1) return depth + 1;
    let best = null, bestScore = 1e9, bestIn = false;
    for (const g of codes) {
      const m = new Map(); for (const s of S) { const f = fb(g, s); m.set(f, (m.get(f) || 0) + 1); }
      const worst = Math.max(...m.values()); const inS = S.includes(g);
      if (worst < bestScore || (worst === bestScore && inS && !bestIn)) { best = g; bestScore = worst; bestIn = inS; }
    }
    const parts = new Map(); for (const s of S) { const f = fb(best, s); if (!parts.has(f)) parts.set(f, []); parts.get(f).push(s); }
    let w = depth + 1;
    for (const [f, P] of parts) if (f !== 40) w = Math.max(w, solve(P, depth + 1));
    return w;
  };
  const first = [0, 0, 1, 1];
  const parts = new Map(); for (const s of codes) { const f = fb(first, s); if (!parts.has(f)) parts.set(f, []); parts.get(f).push(s); }
  let worst = 1; for (const [f, P] of parts) if (f !== 40) worst = Math.max(worst, solve(P, 1));
  console.log('Mastermind (1296 codes) Knuth minimax from 1122, worst case guesses:', worst);
}

(async () => {
  if (mode === 'math' || mode === 'all') math();
  if (mode === 'protocols' || mode === 'all') await protocols();
  if (mode === 'bench' || mode === 'all') await bench();
})();
