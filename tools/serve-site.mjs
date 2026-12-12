// Serves ./site locally with the headers from site/_headers, to test the website copy as Cloudflare will serve it.
// Usage: node tools/build-site.mjs && node tools/serve-site.mjs [port]
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { handleFeedback } from '../worker/index.js';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', 'site');
const port = +process.argv[2] || 5191;
const types = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.json': 'application/json', '.jpg': 'image/jpeg', '.png': 'image/png', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.txt': 'text/plain' };
const headers = {};
for (const line of fs.readFileSync(path.join(root, '_headers'), 'utf8').split('\n').slice(1)) { const m = line.match(/^\s+([^:]+):\s*(.*)$/); if (m) headers[m[1]] = m[2]; }
headers['Strict-Transport-Security'] && delete headers['Strict-Transport-Security']; // HTTPS-only; meaningless on localhost
headers['Content-Security-Policy'] = headers['Content-Security-Policy'].replace('; upgrade-insecure-requests', '');
// A stand-in for the Cloudflare D1 database, kept in memory, so the feedback form can be tried locally.
const saved = [];
const fakeDB = { prepare: (sql) => ({
  first: async () => ({ n: saved.length }),
  bind: (...v) => ({ run: async () => { saved.push(v); console.log('feedback saved:', JSON.stringify(v)); } }),
}) };
let hits = []; const fakeLimit = { limit: async () => { const now = Date.now(); hits = hits.filter((t) => now - t < 60000); hits.push(now); return { success: hits.length <= 5 }; } };
http.createServer(async (req, res) => {
  if (req.url.startsWith('/api/')) {
    const chunks = []; for await (const c of req) chunks.push(c);
    const r = await handleFeedback(new Request('http://localhost' + req.url, { method: req.method, headers: req.headers, body: req.method === 'POST' ? Buffer.concat(chunks) : undefined }),
      { DB: fakeDB, FEEDBACK_LIMIT: fakeLimit }, ['http://localhost:' + port]);
    res.writeHead(r.status, Object.fromEntries(r.headers)); return res.end(Buffer.from(await r.arrayBuffer()));
  }
  const p = path.join(root, decodeURIComponent(new URL(req.url, 'http://x').pathname));
  if (!p.startsWith(root) || path.basename(p) === '_headers') { res.writeHead(404); return res.end(); }
  const f = fs.existsSync(p) && fs.statSync(p).isDirectory() ? path.join(p, 'index.html') : p;
  if (!fs.existsSync(f)) { res.writeHead(404); return res.end('not found'); }
  res.writeHead(200, { ...headers, 'Content-Type': types[path.extname(f)] || 'application/octet-stream', 'Content-Length': fs.statSync(f).size, 'Cache-Control': 'no-store' });
  fs.createReadStream(f).pipe(res);
}).listen(port, () => console.log('Orbis website copy on http://localhost:' + port));
