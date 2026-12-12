// Orbis's only server code: it receives anonymous feedback and saves it in a Cloudflare D1 database.
// Everything else on the site is plain files, served by Cloudflare without running this script
// (wrangler.jsonc sends only /api/* here).
//
// Privacy: nothing about the sender is stored: no IP address, browser, country or time zone. Only the message,
// the time it arrived, and the game context the sender could see in the form before pressing Send.
// The IP address is used only in memory, for the rate limit, and is never written anywhere.

const ALLOWED_ORIGINS = ['https://orbisglobe.com', 'https://www.orbisglobe.com'];
const MAX_BODY = 6000; // bytes
const MAX_TEXT = 2000; // characters
const MIN_MS = 2500; // a person takes at least this long to open the form and type
const DAILY_CAP = 1000; // stop accepting after this many messages in 24 hours (protects against floods)
const KINDS = new Set(['general', 'question', 'facts']);

const reply = (status, body) =>
  new Response(body ? JSON.stringify(body) : null, {
    status,
    headers: {
      ...(body ? { 'Content-Type': 'application/json' } : {}),
      'Cache-Control': 'no-store',
      'X-Content-Type-Options': 'nosniff',
      'Content-Security-Policy': "default-src 'none'; frame-ancestors 'none'",
      'Referrer-Policy': 'no-referrer',
    },
  });

// Keep only short plain strings from the context, so nothing unexpected is stored.
function cleanContext(ctx) {
  const out = {};
  if (!ctx || typeof ctx !== 'object') return out;
  for (const k of ['mode', 'era', 'item', 'shown']) {
    if (typeof ctx[k] === 'string' && ctx[k].trim()) out[k] = ctx[k].trim().slice(0, k === 'shown' ? 400 : 120);
  }
  return out;
}

export async function handleFeedback(request, env, allowed = ALLOWED_ORIGINS) {
  if (request.method !== 'POST') return reply(405, { error: 'method' });
  // Only Orbis's own pages may send feedback.
  if (!allowed.includes(request.headers.get('Origin') || '')) return reply(403, { error: 'origin' });
  if (!(request.headers.get('Content-Type') || '').startsWith('application/json')) return reply(415, { error: 'type' });
  const raw = await request.text();
  if (raw.length > MAX_BODY) return reply(413, { error: 'size' });
  let d;
  try { d = JSON.parse(raw); } catch { return reply(400, { error: 'json' }); }
  if (!d || typeof d !== 'object') return reply(400, { error: 'json' });

  // Bots fill in the hidden field or send instantly. Pretend it worked, so they learn nothing.
  if (d.website || !(Number(d.ms) >= MIN_MS)) return reply(204);

  const text = typeof d.text === 'string' ? d.text.replace(/\r\n?/g, '\n').trim() : '';
  if (text.length < 3) return reply(400, { error: 'short' });
  if (text.length > MAX_TEXT) return reply(400, { error: 'long' });
  const kind = KINDS.has(d.kind) ? d.kind : 'general';

  if (env.FEEDBACK_LIMIT) {
    const ip = request.headers.get('CF-Connecting-IP') || 'unknown';
    const { success } = await env.FEEDBACK_LIMIT.limit({ key: ip });
    if (!success) return reply(429, { error: 'busy' });
  }
  const { n } = await env.DB.prepare("SELECT COUNT(*) AS n FROM feedback WHERE created > datetime('now', '-1 day')").first();
  if (n >= DAILY_CAP) return reply(503, { error: 'full' });

  await env.DB.prepare('INSERT INTO feedback (kind, text, context) VALUES (?, ?, ?)')
    .bind(kind, text, JSON.stringify(cleanContext(d.ctx)))
    .run();
  return reply(201, { ok: true });
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === '/api/feedback') return handleFeedback(request, env);
    if (url.pathname.startsWith('/api/')) return reply(404, { error: 'not found' });
    return env.ASSETS.fetch(request);
  },
};
