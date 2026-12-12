// Pronunciations for historical states (every era) and for currencies, from English Wikipedia leads.
// Finds the first {{respell}} and first {{IPAc-en}} in each article's lead section.
// usage: node pron-fetch-more.mjs <out.json>   (a cache file <out.json>.cache lets an interrupted run resume)
import fs from 'node:fs';
// remove every match, again and again until none is left (one pass can leave a new match behind)
const stripAll = (s, re) => { let p; do { p = s; s = s.replace(re, ''); } while (s !== p); return s; };
const root = new URL('../data/', import.meta.url);
const UA = 'OrbisGeographyQuiz/1.0 (educational globe game)';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const out = process.argv[2], CACHE = out + '.cache';
const got = fs.existsSync(CACHE) ? JSON.parse(fs.readFileSync(CACHE, 'utf8')) : {};

const jobs = [];
const eras = JSON.parse(fs.readFileSync(new URL('eras.json', root), 'utf8'));
const seen = new Set();
for (const e of eras) {
  const d = JSON.parse(fs.readFileSync(new URL(e.file, new URL('../', root)), 'utf8'));
  for (const u of Object.values(d.u)) {
    if (u.kind === 'people' || seen.has(u.name)) continue;
    seen.add(u.name);
    const plain = u.name.replace(/\s*\(.*\)$/, '');
    jobs.push({ kind: 'hist', key: u.name, titles: [...new Set([u.wiki, plain].filter(Boolean))] });
  }
}
const countries = JSON.parse(fs.readFileSync(new URL('countries.json', root), 'utf8'));
const curs = new Set(); countries.forEach((c) => c.currencies.forEach((x) => curs.add(x.name)));
for (const n of curs) jobs.push({ kind: 'currency', key: n, titles: [n] });

async function lead(titles) {
  const u = 'https://en.wikipedia.org/w/api.php?action=query&format=json&formatversion=2&redirects=1&prop=revisions|pageprops&rvprop=content&rvslots=main&rvsection=0&titles=' + encodeURIComponent(titles.join('|'));
  for (let t = 0; t < 10; t++) {
    const r = await fetch(u, { headers: { 'User-Agent': UA } });
    if (r.ok) {
      const j = await r.json(), norm = {}, pages = {}, res = {};
      for (const n of j.query.normalized || []) norm[n.from] = n.to;
      for (const n of j.query.redirects || []) norm[n.from] = n.to;
      for (const p of j.query.pages) pages[p.title] = { title: p.title, missing: !!p.missing, disamb: !!(p.pageprops && 'disambiguation' in p.pageprops), text: p.revisions ? p.revisions[0].slots.main.content : '' };
      for (const t0 of titles) { let k = t0; for (let i = 0; i < 3 && norm[k]; i++) k = norm[k]; const p = pages[k] || { missing: true }; res[t0] = { title: p.title, missing: p.missing, disamb: p.disamb, text: stripAll(p.text || '', /<!--[\s\S]*?-->/g).slice(0, 9000) }; }
      return res;
    }
    const ra = +r.headers.get('retry-after') || 20 * (t + 1); process.stderr.write(` [${r.status} wait ${ra}s] `); await sleep(1000 * ra);
  }
  throw new Error('fetch failed');
}
const all = [...new Set(jobs.flatMap((j) => j.titles))].filter((t) => !got[t]);
for (let i = 0; i < all.length; i += 20) { Object.assign(got, await lead(all.slice(i, i + 20))); fs.writeFileSync(CACHE, JSON.stringify(got)); await sleep(3000); process.stderr.write('.'); }
const res = jobs.map((j) => {
  for (const t of j.titles) {
    const p = got[t];
    if (!p || p.missing || p.disamb) continue;
    const resp = p.text.match(/\{\{\s*respell\s*\|[^}]*\}\}/i), ipa = p.text.match(/\{\{\s*IPAc-en\s*\|[^}]*\}\}/i);
    return { ...j, title: p.title, respell: resp ? resp[0] : '', ipa: ipa ? ipa[0] : '', bold: (p.text.match(/'''([^']+)'''/) || [])[1] || '' };
  }
  return { ...j, title: null };
});
fs.writeFileSync(out, JSON.stringify(res, null, 1));
console.log('\n', res.length, 'names;', res.filter((r) => r.respell).length, 'with respelling;', res.filter((r) => r.ipa).length, 'with IPA');
