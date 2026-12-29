// For each item in wonders-list.mjs: the English Wikipedia intro, coordinates, lead image, and that image's
// licence and author from Wikimedia Commons. Only freely licensed Commons images are kept.
// usage: node wonders-fetch.mjs <out.json> [./ocean-list.mjs]    (resumable via <out.json>.cache)
import fs from 'node:fs';
const { WONDERS = [], LIFE = [] } = await import(process.argv[3] || './wonders-list.mjs'); WONDERS.push(...LIFE.map((x) => ({ cat: 'sealife', ...x }))); // or the sea life in ocean-list.mjs
// remove every match, again and again until none is left (one pass can leave a new match behind)
const stripAll = (s, re) => { let p; do { p = s; s = s.replace(re, ''); } while (s !== p); return s; };
const UA = 'OrbisGeographyQuiz/1.0 (educational globe game)';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const out = process.argv[2], CACHE = out + '.cache';
const cache = fs.existsSync(CACHE) ? JSON.parse(fs.readFileSync(CACHE, 'utf8')) : { wiki: {}, file: {} };
const save = () => fs.writeFileSync(CACHE, JSON.stringify(cache));

async function api(host, params) {
  const u = `https://${host}/w/api.php?format=json&formatversion=2&` + new URLSearchParams(params);
  for (let t = 0; t < 10; t++) {
    const r = await fetch(u, { headers: { 'User-Agent': UA } });
    if (r.ok) return r.json();
    const ra = +r.headers.get('retry-after') || 20 * (t + 1); process.stderr.write(` [${r.status} wait ${ra}s] `); await sleep(1000 * ra);
  }
  throw new Error('fetch failed ' + u);
}
const titles = [...new Set(WONDERS.map((w) => w.wiki))].filter((t) => !cache.wiki[t]);
for (let i = 0; i < titles.length; i += 15) {
  const part = titles.slice(i, i + 15);
  const j = await api('en.wikipedia.org', { action: 'query', redirects: 1, prop: 'extracts|coordinates|pageimages|pageprops', exintro: 1, explaintext: 1, piprop: 'original|name', pilicense: 'any', titles: part.join('|') });
  const norm = {}; for (const n of [...(j.query.normalized || []), ...(j.query.redirects || [])]) norm[n.from] = n.to;
  const pages = Object.fromEntries(j.query.pages.map((p) => [p.title, p]));
  for (const t of part) {
    let k = t; for (let n = 0; n < 3 && norm[k]; n++) k = norm[k];
    const p = pages[k];
    cache.wiki[t] = p && !p.missing ? { title: p.title, extract: p.extract || '', coord: p.coordinates ? [p.coordinates[0].lon, p.coordinates[0].lat] : null, image: p.pageimage || null, disamb: !!(p.pageprops && 'disambiguation' in p.pageprops) } : { missing: true };
  }
  save(); process.stderr.write('w'); await sleep(2500);
}
const files = [...new Set([...Object.values(cache.wiki).map((w) => w.image), ...WONDERS.map((w) => w.file)].filter(Boolean))].filter((f) => !cache.file[f]);
for (let i = 0; i < files.length; i += 25) {
  const part = files.slice(i, i + 25);
  const j = await api('commons.wikimedia.org', { action: 'query', prop: 'imageinfo', iiprop: 'url|size|extmetadata', iiurlwidth: 1000, titles: part.map((f) => 'File:' + f).join('|') });
  const norm = {}; for (const n of j.query.normalized || []) norm[n.from] = n.to;
  const pages = Object.fromEntries(j.query.pages.map((p) => [p.title, p]));
  for (const f of part) {
    const k = norm['File:' + f] || 'File:' + f, p = pages[k];
    const ii = p && p.imageinfo && p.imageinfo[0];
    if (!ii || p.missing) { cache.file[f] = { missing: true }; continue; }
    const m = ii.extmetadata || {}, v = (x) => (m[x] ? String(m[x].value) : '');
    cache.file[f.replace(/_/g, ' ')] = cache.file[f] = { thumb: ii.thumburl, w: ii.width, h: ii.height, page: ii.descriptionurl, license: v('LicenseShortName'), licenseUrl: v('LicenseUrl'), artist: stripAll(v('Artist'), /<[^>]+>/g).trim(), credit: stripAll(v('Credit'), /<[^>]+>/g).trim(), nonfree: v('NonFree'), restrictions: v('Restrictions') };
  }
  save(); process.stderr.write('f'); await sleep(2500);
}
const FREE = /^(public domain|pd|cc0|copyrighted free use|cc by(-sa)? [0-9.]+|cc by(-sa)?|cc-by(-sa)?-[0-9.]+|attribution|gfdl|fal|free art)/i;
const res = WONDERS.map((w) => {
  const p = cache.wiki[w.wiki] || {}, img = w.file || p.image, f = img ? cache.file[img] || {} : {};
  return { ...w, title: p.title, missing: !!p.missing, disamb: p.disamb, extract: (p.extract || '').slice(0, 1200), coord: p.coord, image: img, file: f, free: !!(f.thumb && FREE.test(f.license || '') && !f.nonfree) };
});
fs.writeFileSync(out, JSON.stringify(res, null, 1));
console.log('\n', res.length, 'items;', res.filter((r) => r.missing).length, 'missing;', res.filter((r) => !r.free).length, 'without a free image');
for (const r of res) if (r.missing || r.disamb || !r.free) console.log(r.cat, '|', r.wiki, '|', r.missing ? 'MISSING' : r.disamb ? 'DISAMBIG' : `image ${r.image} : ${r.file.license || (r.file.missing ? 'not on Commons' : '?')}`);
