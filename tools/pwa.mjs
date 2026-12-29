// Offline and install support for the website build (called by build-site.mjs).
// Writes the home-screen icons, manifest.webmanifest and sw.js, the background worker that keeps
// Orbis's own files in the browser. The worker only ever handles this site's own files, never /api/.
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import crypto from 'node:crypto';

// ---- icons: the favicon's globe, drawn without any image library ----
const CRC = new Int32Array(256).map((_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c; });
const crc32 = (b) => { let c = -1; for (const x of b) c = CRC[(c ^ x) & 255] ^ (c >>> 8); return (c ^ -1) >>> 0; };
function png(size, px) {
  const chunk = (type, data) => { const t = Buffer.from(type), len = Buffer.alloc(4), crc = Buffer.alloc(4); len.writeUInt32BE(data.length); crc.writeUInt32BE(crc32(Buffer.concat([t, data]))); return Buffer.concat([len, t, data, crc]); };
  const hdr = Buffer.alloc(13); hdr.writeUInt32BE(size, 0); hdr.writeUInt32BE(size, 4); hdr[8] = 8; hdr[9] = 2; // 8-bit RGB
  const raw = Buffer.alloc(size * (size * 3 + 1));
  for (let y = 0; y < size; y++) { raw[y * (size * 3 + 1)] = 0; for (let x = 0; x < size; x++) { const c = px[y * size + x], o = y * (size * 3 + 1) + 1 + x * 3; raw[o] = c[0]; raw[o + 1] = c[1]; raw[o + 2] = c[2]; } }
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', hdr), chunk('IDAT', zlib.deflateSync(raw, { level: 9 })), chunk('IEND', Buffer.alloc(0))]);
}
const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const BG = hex('#06101f'), SEA = hex('#0d2a52'), LINE = hex('#8fd3ff'), SUN = hex('#ffc24d');
function iconPixel(u, v) { // u, v in 0..1; the globe fills the middle 76%, inside the safe zone of a "maskable" icon
  const x = (u - 0.5) / 0.38, y = (v - 0.5) / 0.38, r = Math.hypot(x, y), w = 0.06;
  if (Math.hypot(x - 0.3, y + 0.28) < 0.17) return SUN;
  if (Math.abs(r - 1) < w) return LINE;
  if (r > 1) return BG;
  if (Math.abs(Math.hypot(x / 0.45, y) - 1) * 0.45 < w * 0.8) return LINE; // the meridian ellipse
  if (Math.abs(y) < w * 0.8 || Math.abs(Math.abs(y) - 0.48) < w * 0.8) return LINE; // equator and two parallels
  return SEA;
}
function icon(size) {
  const px = new Array(size * size), n = 4;
  for (let j = 0; j < size; j++) for (let i = 0; i < size; i++) {
    const a = [0, 0, 0];
    for (let sy = 0; sy < n; sy++) for (let sx = 0; sx < n; sx++) { const c = iconPixel((i + (sx + 0.5) / n) / size, (j + (sy + 0.5) / n) / size); a[0] += c[0]; a[1] += c[1]; a[2] += c[2]; }
    px[j * size + i] = a.map((t) => Math.round(t / (n * n)));
  }
  return png(size, px);
}

export function writePwa(out) {
  for (const [f, s] of [['icon-192.png', 192], ['icon-512.png', 512], ['apple-touch-icon.png', 180]]) fs.writeFileSync(path.join(out, f), icon(s));
  fs.writeFileSync(path.join(out, 'manifest.webmanifest'), JSON.stringify({
    name: 'Orbis: a globe geography quiz', short_name: 'Orbis', description: 'A free geography game on a 3D globe.',
    start_url: '/', scope: '/', display: 'standalone', background_color: '#06101f', theme_color: '#06101f',
    icons: [{ src: 'icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any maskable' }, { src: 'icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any maskable' }],
  }, null, 2) + '\n');

  // every file the game uses, with a fingerprint of its contents, so an update re-downloads only what changed
  const files = {}, sizes = {}, extra = [];
  (function walk(d) {
    for (const f of fs.readdirSync(d)) {
      const p = path.join(d, f); if (fs.statSync(p).isDirectory()) { walk(p); continue; }
      let url = '/' + path.relative(out, p).split(path.sep).join('/');
      if (['/_headers', '/robots.txt', '/sw.js', '/data/share.jpg' /* only for link previews */].includes(url)) continue;
      const buf = fs.readFileSync(p), h = crypto.createHash('sha256').update(buf).digest('hex').slice(0, 12);
      if (url === '/app.js') url = '/app.js?v=' + (fs.readFileSync(path.join(out, 'index.html'), 'utf8').match(/app\.js\?v=([0-9a-f]+)/) || [])[1];
      files[url] = h; sizes[url] = buf.length;
      if (/^\/data\/((eras|wonders|pangaea)\/|seabed\.jpg)/.test(url)) extra.push(url); // old maps and photos: saved as they are looked at, or all at once on request
    }
  })(out);
  const extraSize = Object.fromEntries(extra.map((u) => [u, sizes[u]]));
  const sw = `// Orbis offline worker, written by tools/pwa.mjs. It keeps this site's own files in the browser so the game works
// without internet. Every file is fetched fresh when there is a connection, and the saved copy is used only offline,
// so a new page never meets old data (the first version served saved data files first, and a new quiz came up empty).
// It never handles anything but this site's files, and never the feedback service (/api/).
const FILES = ${JSON.stringify(files)};
const EXTRA = ${JSON.stringify(extraSize)};
const CACHE = 'orbis-files';
const key = (u) => u + (u.includes('?') ? '&' : '?') + 'h=' + FILES[u];
const urlOf = (u) => (u.pathname === '/' ? '/index.html' : u.pathname === '/app.js' ? u.pathname + u.search : u.pathname);
const fetchFresh = async (u) => { const r = await fetch(u === '/index.html' ? '/' : u, { cache: 'no-cache' }); if (!r.ok) throw new Error(u + ' ' + r.status); const b = await r.blob();
  // just after an update the website can still hand out the old page or game for a moment: never save a mixed pair (saving is tried again on the next visit)
  if (u === '/index.html' || u.startsWith('/app.js')) { const h = [...new Uint8Array(await crypto.subtle.digest('SHA-256', await b.arrayBuffer()))].map((x) => x.toString(16).padStart(2, '0')).join(''); if (!h.startsWith(FILES[u])) throw new Error('the website is still updating'); }
  return new Response(b, { status: 200, headers: { 'Content-Type': r.headers.get('Content-Type') || 'application/octet-stream' } }); };
async function saveAll(list, report) {
  const c = await caches.open(CACHE); let done = 0, i = 0;
  const one = async () => { while (i < list.length) { const u = list[i++]; if (!(await c.match(key(u)))) await c.put(key(u), await fetchFresh(u)); done++; if (report) report(done, list.length); } };
  await Promise.all([one(), one(), one(), one()]);
}
self.addEventListener('install', (e) => {
  e.waitUntil(saveAll(Object.keys(FILES).filter((u) => !(u in EXTRA))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil((async () => {
    const keep = new Set(Object.keys(FILES).map((u) => new URL(key(u), location.origin).href));
    for (const n of await caches.keys()) if (n !== CACHE) await caches.delete(n);
    const c = await caches.open(CACHE); for (const r of await c.keys()) if (!keep.has(r.url)) await c.delete(r);
    await self.clients.claim();
  })());
});
self.addEventListener('fetch', (e) => {
  const req = e.request, u = new URL(req.url);
  if (req.method !== 'GET' || u.origin !== location.origin || u.pathname.startsWith('/api/')) return;
  const id = urlOf(u); if (!(id in FILES)) return; // not one of the game's files: leave it to the network
  // fresh when online (the browser's own cache still answers "not changed" cheaply), the saved copy when not
  e.respondWith(fetch(req).then((r) => {
    if (r.status === 200 && id !== '/index.html' && !id.startsWith('/app.js')) { const copy = r.clone(); caches.open(CACHE).then((c) => c.put(key(id), copy)).catch(() => {}); }
    return r;
  }, () => caches.open(CACHE).then((c) => c.match(key(id))).then((r) => r || Response.error())));
});
self.addEventListener('message', (e) => {
  const reply = (m) => e.source && e.source.postMessage(m);
  const status = async () => {
    const c = await caches.open(CACHE), have = new Set((await c.keys()).map((r) => r.url)), has = (u) => have.has(new URL(key(u), location.origin).href);
    const ex = Object.keys(EXTRA), missing = ex.filter((u) => !has(u));
    reply({ t: 'status', v: 2, core: Object.keys(FILES).every((u) => u in EXTRA || has(u)), extra: ex.length - missing.length, extraAll: ex.length, extraMB: missing.reduce((s, u) => s + EXTRA[u], 0) / 1048576 });
  };
  const d = e.data || {};
  if (d.t === 'status') e.waitUntil(status());
  if (d.t === 'saveAll') e.waitUntil(saveAll(Object.keys(EXTRA), (done, all) => { if (done % 10 === 0 || done === all) reply({ t: 'progress', done, all }); }).then(status, (err) => reply({ t: 'fail', msg: err.message })));
});
`;
  fs.writeFileSync(path.join(out, 'sw.js'), sw);
  const mb = (n) => (n / 1048576).toFixed(1);
  const core = Object.keys(files).filter((u) => !(u in extraSize)).reduce((s, u) => s + sizes[u], 0);
  return `offline: ${mb(core)} MB saved on first visit, ${mb(extra.reduce((s, u) => s + sizes[u], 0))} MB more (old maps and photos) on request`;
}
