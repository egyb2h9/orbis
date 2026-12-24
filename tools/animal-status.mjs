// The IUCN Red List status of each animal and plant, as given in the infobox ("status = EN") of its English Wikipedia article.
// usage: node animal-status.mjs  → writes animal-status.json next to this file (resumable)
import fs from 'node:fs';
import { WONDERS } from './wonders-list.mjs';
const UA = 'OrbisGeographyQuiz/1.0 (educational globe game)';
const OUT = new URL('animal-status.json', import.meta.url);
const done = fs.existsSync(OUT) ? JSON.parse(fs.readFileSync(OUT, 'utf8')) : {};
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
for (const w of WONDERS.filter((x) => ['animal', 'plant', 'insect'].includes(x.cat))) {
  if (done[w.wiki]) continue;
  const u = 'https://en.wikipedia.org/w/api.php?' + new URLSearchParams({ action: 'parse', page: w.wiki, redirects: 1, prop: 'wikitext', section: 0, format: 'json', formatversion: 2 });
  let j; for (let t = 0; t < 8; t++) { const r = await fetch(u, { headers: { 'User-Agent': UA } }); if (r.ok) { j = await r.json(); break; } const ra = +r.headers.get('retry-after') || 20; process.stderr.write(` [${r.status} ${ra}s] `); await sleep(ra * 1000); }
  const wt = (j && j.parse && j.parse.wikitext) || '';
  const st = (wt.match(/\|\s*status\s*=\s*([A-Za-z]+)/) || [])[1] || null, sys = (wt.match(/\|\s*status_system\s*=\s*([A-Za-z0-9.]+)/) || [])[1] || null;
  done[w.wiki] = { status: st, system: sys };
  fs.writeFileSync(OUT, JSON.stringify(done, null, 1)); process.stderr.write('.'); await sleep(1500);
}
console.log(Object.entries(done).map(([k, v]) => `${k}: ${v.status} (${v.system})`).join('\n'));
