// Serves ./site locally with the headers from site/_headers, to test the website copy as Cloudflare will serve it.
// Usage: node tools/build-site.mjs && node tools/serve-site.mjs [port]
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', 'site');
const port = +process.argv[2] || 5191;
const types = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.json': 'application/json', '.jpg': 'image/jpeg', '.png': 'image/png', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.txt': 'text/plain' };
const headers = {};
for (const line of fs.readFileSync(path.join(root, '_headers'), 'utf8').split('\n').slice(1)) { const m = line.match(/^\s+([^:]+):\s*(.*)$/); if (m) headers[m[1]] = m[2]; }
headers['Strict-Transport-Security'] && delete headers['Strict-Transport-Security']; // HTTPS-only; meaningless on localhost
headers['Content-Security-Policy'] = headers['Content-Security-Policy'].replace('; upgrade-insecure-requests', '');
http.createServer((req, res) => {
  const p = path.join(root, decodeURIComponent(new URL(req.url, 'http://x').pathname));
  if (!p.startsWith(root) || path.basename(p) === '_headers') { res.writeHead(404); return res.end(); }
  const f = fs.existsSync(p) && fs.statSync(p).isDirectory() ? path.join(p, 'index.html') : p;
  if (!fs.existsSync(f)) { res.writeHead(404); return res.end('not found'); }
  res.writeHead(200, { ...headers, 'Content-Type': types[path.extname(f)] || 'application/octet-stream', 'Content-Length': fs.statSync(f).size, 'Cache-Control': 'no-store' });
  fs.createReadStream(f).pipe(res);
}).listen(port, () => console.log('Orbis website copy on http://localhost:' + port));
