'use strict';
// Approximation of the artifact CSP from the platform docs (research/platform/capabilities-and-rules.md section 1.2).
// It is NOT the production header: whether 'unsafe-eval' / 'wasm-unsafe-eval' are allowed is unknown, so this omits them.
const SCRIPT_HOSTS = ['https://cdnjs.cloudflare.com', 'https://cdn.jsdelivr.net/npm/', 'https://unpkg.com', 'https://cdn.tailwindcss.com', 'https://code.jquery.com', 'https://cdn.plot.ly'];
const STYLE_HOSTS = ['https://fonts.googleapis.com', 'https://cdnjs.cloudflare.com', 'https://cdn.jsdelivr.net/npm/', 'https://unpkg.com'];
const FONT_HOSTS = ['https://fonts.gstatic.com', 'https://cdnjs.cloudflare.com', 'https://cdn.jsdelivr.net/npm/', 'https://unpkg.com'];
const CSP = [
  "default-src 'self'",
  "script-src 'self' 'unsafe-inline' " + SCRIPT_HOSTS.join(' '),
  "style-src 'self' 'unsafe-inline' " + STYLE_HOSTS.join(' '),
  "font-src 'self' data: " + FONT_HOSTS.join(' '),
  "img-src 'self' data: blob:", "media-src 'self' data: blob:", "connect-src 'self'", "worker-src 'self' blob:",
  "frame-src 'none'", "object-src 'none'",
].join('; ');
const ALLOWED_HOSTS = [...new Set([...SCRIPT_HOSTS, ...STYLE_HOSTS].map((u) => new URL(u).host))];
module.exports = { CSP, ALLOWED_HOSTS };
