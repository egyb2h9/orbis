// Fetch the lead wikitext of each country's and capital's English Wikipedia article and pull out
// the English pronunciation templates ({{IPAc-en}} and {{respell}}). Writes raw candidates for review.
// usage: node pron-fetch.mjs <out.json>
import fs from 'node:fs';
// remove every match, again and again until none is left (one pass can leave a new match behind)
const stripAll = (s, re) => { let p; do { p = s; s = s.replace(re, ''); } while (s !== p); return s; };
const countries = JSON.parse(fs.readFileSync(new URL('../data/countries.json', import.meta.url), 'utf8'));
const UA = 'OrbisGeographyQuiz/1.0 (educational globe game)';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function lead(titles) {
  const u = 'https://en.wikipedia.org/w/api.php?action=query&format=json&formatversion=2&redirects=1&prop=revisions|pageprops&rvprop=content&rvslots=main&rvsection=0&titles=' + encodeURIComponent(titles.join('|'));
  for (let t = 0; t < 8; t++) {
    const r = await fetch(u, { headers: { 'User-Agent': UA } });
    if (r.ok) {
      const j = await r.json();
      const norm = {};
      for (const n of j.query.normalized || []) norm[n.from] = n.to;
      for (const n of j.query.redirects || []) norm[n.from] = n.to;
      const pages = {};
      for (const p of j.query.pages) pages[p.title] = { title: p.title, missing: !!p.missing, disamb: !!(p.pageprops && 'disambiguation' in p.pageprops), text: p.revisions ? p.revisions[0].slots.main.content : '' };
      const out = {};
      for (const t0 of titles) { let k = t0; for (let i = 0; i < 3 && norm[k]; i++) k = norm[k]; out[t0] = pages[k] || { missing: true }; }
      return out;
    }
    const ra = +r.headers.get('retry-after') || 0; process.stderr.write(` [${r.status} wait ${ra || 20 * (t + 1)}s] `); await sleep(1000 * (ra || 20 * (t + 1)));
  }
  throw new Error('fetch failed');
}
// first sentence region: drop infoboxes and hatnotes, keep the opening paragraph
function opening(text) {
  let s = text, depth = 0, out = '';
  for (let i = 0; i < s.length; i++) {
    if (s.startsWith('{{', i)) { // keep pronunciation templates, skip the others at top level
      let j = i, d = 0;
      for (; j < s.length; j++) { if (s.startsWith('{{', j)) { d++; j++; } else if (s.startsWith('}}', j)) { d--; j++; if (!d) break; } }
      const tpl = s.slice(i, j + 1);
      if (/^\{\{\s*(IPAc-en|IPA-?en|respell|lang|IPA\b|audio|pronunciation)/i.test(tpl)) out += tpl;
      i = j; continue;
    }
    out += s[i];
  }
  out = stripAll(out, /<ref[^>]*\/>|<ref[\s\S]*?<\/ref>|<!--[\s\S]*?-->/g);
  const para = out.split(/\n\s*\n/).map((p) => p.trim()).find((p) => /'''/.test(p) && !/^\[\[(File|Image):/i.test(p));
  return (para || '').slice(0, 1500);
}
const jobs = [];
for (const c of countries) {
  jobs.push({ kind: 'country', id: c.id, name: c.name, titles: [c.name] });
  for (const [cap] of c.capitals) jobs.push({ kind: 'capital', id: c.id, name: cap, country: c.name, titles: [cap, `${cap}, ${c.name}`] });
}
const all = [...new Set(jobs.flatMap((j) => j.titles))];
const CACHE = process.argv[2] + '.cache';
const got = fs.existsSync(CACHE) ? JSON.parse(fs.readFileSync(CACHE, 'utf8')) : {};
const todo = all.filter((t) => !got[t]);
for (let i = 0; i < todo.length; i += 20) { Object.assign(got, await lead(todo.slice(i, i + 20))); fs.writeFileSync(CACHE, JSON.stringify(got)); await sleep(4000); process.stderr.write('.'); }
const res = [];
for (const j of jobs) {
  let pick = null;
  for (const t of j.titles) {
    const p = got[t];
    if (!p || p.missing || p.disamb) continue;
    const op = opening(p.text);
    if (j.kind === 'capital' && !new RegExp(j.country.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').split(' ')[0], 'i').test(p.text.slice(0, 6000))) continue;
    pick = { title: p.title, op };
    break;
  }
  const op = pick ? pick.op : '';
  res.push({ ...j, title: pick && pick.title, ipa: (op.match(/\{\{\s*IPAc-en\s*\|[^}]*\}\}/gi) || []), respell: (op.match(/\{\{\s*respell\s*\|[^}]*\}\}/gi) || []), opening: op.slice(0, 500) });
}
fs.writeFileSync(process.argv[2], JSON.stringify(res, null, 1));
console.log('\n', res.length, 'names;', res.filter((r) => r.respell.length).length, 'with respelling;', res.filter((r) => r.ipa.length).length, 'with IPA;', res.filter((r) => !r.title).length, 'no article');
