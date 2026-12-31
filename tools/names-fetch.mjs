// Collects the published names, in the nine other interface languages, of the seas, straits, rivers, mountains, lakes, islands, plates,
// volcanoes, sea-floor places, animals, plants and insects in Orbis. Source: Wikidata (CC0): the label and the title of the Wikipedia
// article in that language. Saved in tools/names-wikidata.json; tools/i18n-names.mjs picks from it. Run: node tools/names-fetch.mjs
import fs from 'node:fs';
const J = (f) => JSON.parse(fs.readFileSync(new URL('../data/' + f, import.meta.url), 'utf8')), UA = { headers: { 'User-Agent': 'OrbisGeographyQuiz/1.0 (educational globe game)' } };
const LANGS = ['es', 'fr', 'pt', 'sw', 'ha', 'hi', 'zh', 'ja', 'ar'], CODES = [...LANGS, 'zh-hans', 'zh-cn', 'pt-br', 'mul'], sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const get = async (u, o = UA) => { for (let i = 0; ; i++) { const r = await fetch(u, o); if (r.ok) return r.json(); if (i > 7) throw new Error(r.status + ' ' + u.slice(0, 200)); await sleep(5000 * (i + 1)); } };
const W = J('wonders.json').filter((x) => ['animal', 'plant', 'insect'].includes(x.cat)), O = J('ocean.json');
// plates and volcanoes have no article title in the data: the English name, or these
const WIKI = { lengai: 'Ol Doinyo Lengai', meru: 'Mount Meru (Tanzania)', nyiragongo: 'Mount Nyiragongo', nyamulagira: 'Nyamuragira', marra: 'Marrah Mountains', karthala: 'Mount Karthala', fogo: 'Pico do Fogo', vesuvius: 'Mount Vesuvius', etna: 'Mount Etna', teide: 'Teide', klyuchevskoy: 'Klyuchevskaya Sopka', krakatau: 'Krakatoa', merapi: 'Mount Merapi', tambora: 'Mount Tambora', pinatubo: 'Mount Pinatubo', taal: 'Taal Volcano', fuego: 'Volcán de Fuego', arenal: 'Arenal Volcano', misti: 'Misti', villarrica: 'Villarrica (volcano)', ruapehu: 'Mount Ruapehu', taranaki: 'Mount Taranaki', taupo: 'Taupō Volcano', whakaari: 'Whakaari / White Island', yasur: 'Mount Yasur', rabaul: 'Rabaul caldera', hunga: 'Hunga Tonga–Hunga Haʻapai', hawaiianemperor: 'Hawaiian–Emperor seamount chain', kamaehuakanaloa: 'Kamaʻehuakanaloa Seamount' };
const QID = { zanzibar: 'Q7332301', taiwanisland: 'Q22502' }; // the main island, and the island rather than "Geography of Taiwan"
const EARTH = J('earth.json').items, taken = new Set(Object.values(J('physical.json')).flat().map((x) => x.id));
const L = [...Object.values(J('physical.json')).flat(), ...EARTH.map((x) => ({ ...x, wiki: WIKI[x.id] || x.name, id: taken.has(x.id) ? x.id + '-' + x.kind : x.id })), ...O.floor.map((x) => (taken.has(x.id) ? { ...x, id: x.id + '-' + x.kind } : x)), ...O.life, ...W].filter((x) => x && x.id).map((x) => ({ id: x.id, kind: x.kind || x.cat || 'life', en: x.name, wiki: WIKI[x.id] && !x.qid ? WIKI[x.id] : x.wiki, qid: QID[x.id] || x.qid }));
const need = [...new Set(L.filter((x) => !x.qid && x.wiki).map((x) => x.wiki.split('#')[0]))], Q = {};
for (let i = 0; i < need.length; i += 50) {
  const part = need.slice(i, i + 50), d = (await get('https://en.wikipedia.org/w/api.php?action=query&format=json&formatversion=2&redirects=1&prop=pageprops&ppprop=wikibase_item&titles=' + encodeURIComponent(part.join('|')))).query, to = {};
  for (const r of [...(d.normalized || []), ...(d.redirects || [])]) to[r.from] = r.to; const by = Object.fromEntries(d.pages.map((p) => [p.title, p.pageprops?.wikibase_item]));
  for (const t of part) { let k = t; for (let n = 0; n < 4 && to[k]; n++) k = to[k]; Q[t] = by[k]; } await sleep(300);
}
for (const x of L) if (!x.qid && x.wiki) { x.qid = Q[x.wiki.split('#')[0]]; if (x.wiki.includes('#')) x.part = true; }
const ids = [...new Set(L.map((x) => x.qid).filter(Boolean))], E = {};
for (let i = 0; i < ids.length; i += 50) { Object.assign(E, (await get(`https://www.wikidata.org/w/api.php?action=wbgetentities&format=json&props=labels|aliases|sitelinks|claims&languages=${CODES.join('|')}&sitefilter=${LANGS.concat('en').map((l) => l + 'wiki').join('|')}&ids=${ids.slice(i, i + 50).join('|')}`)).entities); await sleep(300); }
const out = L.map(({ wiki, ...x }) => { const e = E[x.qid]; if (!e) return x; const v = {}; for (const l of LANGS) { const a = e.labels?.[l]?.value, b = e.sitelinks?.[l + 'wiki']?.title, c = l === 'zh' ? e.labels?.['zh-hans']?.value || e.labels?.['zh-cn']?.value : l === 'pt' ? e.labels?.['pt-br']?.value : null; if (a || b || c) v[l] = c ? [a || '', b || '', c] : [a || '', b || '']; }
  const common = {}; for (const c of e.claims?.P1843 || []) { const m = c.mainsnak?.datavalue?.value; if (m && LANGS.includes(m.language) && c.rank !== 'deprecated') (common[m.language] ||= []).push((c.rank === 'preferred' ? '!' : '') + m.text); }
  const also = {}; for (const l of LANGS) { const t = [...(e.aliases?.[l] || []), ...(l === 'zh' ? [...(e.aliases?.['zh-hans'] || []), ...(e.aliases?.['zh-cn'] || [])] : l === 'pt' ? e.aliases?.['pt-br'] || [] : [])].map((y) => y.value); if (t.length) also[l] = [...new Set(t)]; }
  return { ...x, ...(Object.keys(also).length ? { also } : {}), ...(Object.keys(common).length ? { common } : {}), enwiki: e.sitelinks?.enwiki?.title, sci: e.claims?.P225?.[0]?.mainsnak?.datavalue?.value, v }; });
// Chinese: one simplified form for all, with the converter of the Chinese Wikipedia
const zh = [...new Set(out.flatMap((x) => (x.v?.zh || []).slice(0, 3)).filter(Boolean))], S = {};
for (let i = 0; i < zh.length; i += 60) {
  const part = zh.slice(i, i + 60), d = await get('https://zh.wikipedia.org/w/api.php', { method: 'POST', headers: { ...UA.headers, 'Content-Type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams({ action: 'parse', format: 'json', formatversion: 2, variant: 'zh-cn', uselang: 'zh-cn', contentmodel: 'wikitext', prop: 'text', disablelimitreport: 1, text: part.map((t) => '<p>@' + t + '@</p>').join('\n') }) });
  const got = [...d.parse.text.matchAll(/@([^@<]*)@/g)].map((m) => m[1]); if (got.length !== part.length) throw new Error('zh: ' + got.length + ' of ' + part.length); part.forEach((t, k) => (S[t] = got[k])); await sleep(4000);
}
for (const x of out) if (x.v?.zh) x.v.zh = x.v.zh.map((t) => S[t] || t);
fs.writeFileSync(new URL('names-wikidata.json', import.meta.url), '[\n' + out.map((x) => JSON.stringify(x)).join(',\n') + '\n]\n');
console.log(out.length, 'entries; without a Wikidata item:', out.filter((x) => !x.v).map((x) => x.en).join(', ') || 'none');
for (const l of LANGS) console.log(l, out.filter((x) => x.v?.[l]).length);
