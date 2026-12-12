// Coordinates of every capital, from its English Wikipedia article (prop=coordinates, the article's primary point).
// Tries "Capital, Country" first (e.g. "Kingston, Jamaica"), then the plain name; skips disambiguation pages.
// Writes data/capitals.json: { "ID|Capital": [lon, lat, "Wikipedia title"] }. Each point is then checked in the
// browser to fall inside its own country (see the build notes), and hand fixes go in FIX below.
// usage: node capitals-fetch.mjs
import fs from 'node:fs';
const countries = JSON.parse(fs.readFileSync(new URL('../data/countries.json', import.meta.url), 'utf8'));
const UA = 'OrbisGeographyQuiz/1.0 (educational globe game)';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const FIX = {}; // 'ID|Capital': 'Wikipedia title' where the automatic pick is wrong
// Entered by hand from their Wikipedia articles: the first three got no coordinates from the batch query,
// and plain "Jamestown" matched Jamestown, Virginia (caught by the inside-its-country check)
const HAND = { 'BMU|Hamilton': [-64.782, 32.293, 'Hamilton, Bermuda'], 'PSE|Ramallah': [35.204, 31.899, 'Ramallah'], 'PSE|East Jerusalem': [35.234, 31.777, 'East Jerusalem'],
  'SHN|Jamestown': [-5.718, -15.924, 'Jamestown, Saint Helena'] };

async function q(titles) {
  const u = 'https://en.wikipedia.org/w/api.php?action=query&format=json&formatversion=2&redirects=1&prop=coordinates|pageprops&ppprop=disambiguation&colimit=max&titles=' + encodeURIComponent(titles.join('|'));
  for (let t = 0; t < 8; t++) {
    const r = await fetch(u, { headers: { 'User-Agent': UA } });
    if (r.ok) {
      const j = await r.json(), norm = {}, pages = {};
      for (const n of [...(j.query.normalized || []), ...(j.query.redirects || [])]) norm[n.from] = n.to;
      for (const p of j.query.pages) pages[p.title] = { title: p.title, ok: !p.missing && !(p.pageprops && 'disambiguation' in p.pageprops), co: p.coordinates && (p.coordinates.find((c) => c.primary) || p.coordinates[0]) };
      const out = {};
      for (const t0 of titles) { let k = t0; for (let i = 0; i < 3 && norm[k]; i++) k = norm[k]; out[t0] = pages[k] || { ok: false }; }
      return out;
    }
    const ra = +r.headers.get('retry-after') || 20 * (t + 1); process.stderr.write(` [${r.status} ${ra}s] `); await sleep(ra * 1000);
  }
  throw new Error('fetch failed');
}
const jobs = [];
for (const c of countries) for (const [cap] of c.capitals) { const k = c.id + '|' + cap; jobs.push({ k, titles: FIX[k] ? [FIX[k]] : [`${cap}, ${c.name}`, cap] }); }
const all = [...new Set(jobs.flatMap((j) => j.titles))], got = {};
for (let i = 0; i < all.length; i += 50) { Object.assign(got, await q(all.slice(i, i + 50))); await sleep(2500); process.stderr.write('.'); }
const out = { ...HAND }, miss = [];
for (const j of jobs) { const p = j.titles.map((t) => got[t]).find((p) => p && p.ok && p.co); if (HAND[j.k]) continue; if (p) out[j.k] = [+p.co.lon.toFixed(3), +p.co.lat.toFixed(3), p.title]; else miss.push(j.k); }
fs.writeFileSync(new URL('../data/capitals.json', import.meta.url), JSON.stringify(out));
console.log(Object.keys(out).length, 'capitals placed; missing:', miss.join(', ') || 'none');
