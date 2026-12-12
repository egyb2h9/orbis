// Builds data/physical.json: rivers, mountain ranges and deserts for the "Rivers, mountains and deserts" quiz.
// Shapes: Natural Earth 1:10m rivers_lake_centerlines and geography_regions_polys (public domain).
// Facts: Wikidata (length, area, highest point, countries), plus the opening of each English Wikipedia article.
// Usage: node tools/physical-build.mjs <dir with the Natural Earth geojson> <cache.json>
import fs from 'node:fs';
const [NE, CACHE] = process.argv.slice(2);
const UA = { 'User-Agent': 'OrbisGeographyQuiz/1.0 (educational globe game)' };
const cache = fs.existsSync(CACHE) ? JSON.parse(fs.readFileSync(CACHE, 'utf8')) : {};
const save = () => fs.writeFileSync(CACHE, JSON.stringify(cache));
async function get(url) {
  if (cache[url]) return cache[url];
  for (let i = 0; i < 6; i++) {
    const r = await fetch(url, { headers: UA });
    if (r.status === 429) { await new Promise((s) => setTimeout(s, 5000 * (i + 1))); continue; }
    if (!r.ok) throw new Error(r.status + ' ' + url);
    const j = await r.json(); cache[url] = j; save(); await new Promise((s) => setTimeout(s, 300)); return j;
  }
  throw new Error('rate limited: ' + url);
}

// [id, name, Wikipedia title, region, other accepted names, river pieces as [NE name, [lon0, lat0, lon1, lat1]] or the NE region name]
const B = { af: [-20, -36, 55, 38], as: [25, -12, 150, 75], eu: [-12, 35, 60, 72], na: [-170, 10, -50, 75], sa: [-82, -56, -34, 13], oc: [110, -48, 180, 0] };
const RIVERS = [
  ['nile', 'Nile', 'Nile', 'Africa', [], ['Nile', 'White Nile', 'Mountain Nile', 'Albert Nile', 'Victoria Nile', 'Rosetta Branch', 'Damietta Branch'].map((n) => [n, B.af])],
  ['congo', 'Congo', 'Congo River', 'Africa', ['Zaire', 'Lualaba'], [['Congo', B.af], ['Lualaba', B.af]]],
  ['niger', 'Niger', 'Niger River', 'Africa', [], [['Niger', B.af]]],
  ['zambezi', 'Zambezi', 'Zambezi', 'Africa', ['Zambesi'], [['Zambezi', B.af]]],
  ['orange', 'Orange', 'Orange River', 'Africa', ['Gariep', 'Senqu'], [['Orange', [10, -35, 35, -25]]]],
  ['yangtze', 'Yangtze', 'Yangtze', 'Asia', ['Chang Jiang', 'Changjiang', 'Yangzi'], [['Yangtze', B.as], ['Tongtian', B.as], ['Tuotuo', B.as]]],
  ['yellow', 'Yellow River', 'Yellow River', 'Asia', ['Huang He', 'Huang Ho', 'Huanghe'], [['Huang', B.as], ['Yellow', B.as]]],
  ['ganges', 'Ganges', 'Ganges', 'Asia', ['Ganga'], [['Ganges', B.as]]],
  ['mekong', 'Mekong', 'Mekong', 'Asia', ['Lancang'], [['Mekong', B.as]]],
  ['indus', 'Indus', 'Indus River', 'Asia', ['Sindhu'], [['Indus', B.as]]],
  ['euphrates', 'Euphrates', 'Euphrates', 'Asia', ['Firat', 'Al-Furat'], [['Euphrates', B.as], ['Firat', B.as], ['Al Furat', B.as]]],
  ['danube', 'Danube', 'Danube', 'Europe', ['Donau', 'Duna', 'Dunav', 'Dunarea'], [['Danube', B.eu]]],
  ['volga', 'Volga', 'Volga', 'Europe', [], [['Volga', B.eu]]],
  ['rhine', 'Rhine', 'Rhine', 'Europe', ['Rhein', 'Rhin', 'Rijn'], [['Rhine', B.eu], ['Rhein', [6, 46, 11, 50]]]], // the upper Rhine is named Rhein and Rhin in the data
  ['dnieper', 'Dnipro', 'Dnieper', 'Europe', ['Dnieper', 'Dnepr', 'Dniapro'], [['Dnieper', B.eu]]],
  ['amazon', 'Amazon', 'Amazon River', 'Americas', ['Amazonas'], [['Amazonas', B.sa], ['Ucayali', B.sa]]],
  ['mississippi', 'Mississippi', 'Mississippi River', 'Americas', [], [['Mississippi', B.na]]],
  ['parana', 'Paraná', 'Paraná River', 'Americas', [], [['Paraná', B.sa]]],
  ['orinoco', 'Orinoco', 'Orinoco', 'Americas', [], [['Orinoco', B.sa]]],
  ['colorado', 'Colorado', 'Colorado River', 'Americas', ['Colorado River', 'Río Colorado'], [['Colorado', [-118, 30, -104, 42]]]], // not the St. Lawrence: Natural Earth draws only its first stretch
  ['riogrande', 'Rio Grande', 'Rio Grande', 'Americas', ['Río Bravo', 'Rio Bravo', 'Rio Bravo del Norte'], [['Rio Grande', [-110, 24, -95, 40]]]],
  ['murray', 'Murray', 'Murray River', 'Oceania', ['Millewa', 'Dhungala'], [['Murray', B.oc]]],
  ['darling', 'Darling', 'Darling River', 'Oceania', ['Baaka', 'Barka'], [['Darling', B.oc]]],
  ['sepik', 'Sepik', 'Sepik River', 'Oceania', [], [['Sepik', B.oc]]],
];
const RANGES = [
  ['atlas', 'Atlas Mountains', 'Atlas Mountains', 'Africa', ['Atlas'], 'Atlas Mountains'],
  ['ethiopian', 'Ethiopian Highlands', 'Ethiopian Highlands', 'Africa', ['Abyssinian Highlands'], 'Ethiopian Highlands'],
  ['drakensberg', 'Drakensberg', 'Drakensberg', 'Africa', ['uKhahlamba', 'Dragon Mountains'], 'Drakensberg'],
  ['tibesti', 'Tibesti Mountains', 'Tibesti Mountains', 'Africa', ['Tibesti'], 'Tibesti Mountains'],
  ['himalayas', 'Himalayas', 'Himalayas', 'Asia', ['Himalaya', 'Himalaya Mountains'], 'Himalayas'],
  ['karakoram', 'Karakoram', 'Karakoram', 'Asia', ['Karakorum'], 'Karakoram'],
  ['hindukush', 'Hindu Kush', 'Hindu Kush', 'Asia', [], 'Hindu Kush'],
  ['tianshan', 'Tian Shan', 'Tian Shan', 'Asia', ['Tien Shan', 'Tianshan'], 'Tian Shan'],
  ['altai', 'Altai Mountains', 'Altai Mountains', 'Asia', ['Altai', 'Altay'], 'Altai Mountains'],
  ['zagros', 'Zagros Mountains', 'Zagros Mountains', 'Asia', ['Zagros'], 'Zagros Mountains'],
  ['alps', 'Alps', 'Alps', 'Europe', ['The Alps', 'Alpen', 'Alpes', 'Alpi'], 'Alps'],
  ['carpathians', 'Carpathian Mountains', 'Carpathian Mountains', 'Europe', ['Carpathians', 'Karpaty'], 'Carpathian Mountains'],
  ['urals', 'Ural Mountains', 'Ural Mountains', 'Europe', ['Urals', 'Ural'], 'Ural Mountains'],
  ['caucasus', 'Caucasus Mountains', 'Caucasus Mountains', 'Europe', ['Caucasus', 'Kavkaz'], 'Caucasus Mountains'],
  ['andes', 'Andes', 'Andes', 'Americas', ['Andes Mountains', 'Cordillera de los Andes'], 'Andes'],
  ['rockies', 'Rocky Mountains', 'Rocky Mountains', 'Americas', ['Rockies'], 'Rocky Mountains'],
  ['appalachians', 'Appalachian Mountains', 'Appalachian Mountains', 'Americas', ['Appalachians'], 'Appalachian Mountains'],
  ['sierramadreocc', 'Sierra Madre Occidental', 'Sierra Madre Occidental', 'Americas', [], 'Sierra Madre Occidental'],
  ['alaskarange', 'Alaska Range', 'Alaska Range', 'Americas', [], 'Alaska Range'],
  ['guiana', 'Guiana Highlands', 'Guiana Highlands', 'Americas', ['Guiana Shield'], 'Guiana Highlands'],
  ['greatdividing', 'Great Dividing Range', 'Great Dividing Range', 'Oceania', ['Eastern Highlands'], 'Great Dividing Range'],
  ['southernalps', 'Southern Alps', 'Southern Alps', 'Oceania', ['Kā Tiritiri o te Moana', 'Ka Tiritiri o te Moana'], 'Southern Alps/Kā Tiritiri o te Moana'],
  ['newguinea', 'New Guinea Highlands', 'New Guinea Highlands', 'Oceania', ['Central Range', 'Central Highlands'], 'New Guinea Highlands'],
];
const DESERTS = [
  ['sahara', 'Sahara', 'Sahara', 'Africa', ['Sahara Desert'], 'Sahara'],
  ['kalahari', 'Kalahari Desert', 'Kalahari Desert', 'Africa', ['Kalahari'], 'Kalahari Desert'],
  ['namib', 'Namib', 'Namib', 'Africa', ['Namib Desert'], 'Namib'],
  ['gobi', 'Gobi Desert', 'Gobi Desert', 'Asia', ['Gobi'], 'Gobi Desert'],
  ['rubalkhali', "Rub' al Khali", "Rub' al Khali", 'Asia', ['Empty Quarter', 'Rub al Khali', 'Arabian Desert'], "Rub' al Khali"],
  ['thar', 'Thar Desert', 'Thar Desert', 'Asia', ['Thar', 'Great Indian Desert'], 'Thar Desert'],
  ['taklamakan', 'Taklamakan Desert', 'Taklamakan Desert', 'Asia', ['Taklamakan', 'Taklimakan', 'Takla Makan'], 'Taklamakan'],
  ['atacama', 'Atacama Desert', 'Atacama Desert', 'Americas', ['Atacama'], 'Atacama Desert'],
  ['sonoran', 'Sonoran Desert', 'Sonoran Desert', 'Americas', ['Sonoran', 'Sonora Desert'], 'Sonoran Desert'],
  ['chihuahuan', 'Chihuahuan Desert', 'Chihuahuan Desert', 'Americas', ['Chihuahuan', 'Chihuahua Desert'], 'Chihuahuan Desert'],
  ['greatvictoria', 'Great Victoria Desert', 'Great Victoria Desert', 'Oceania', ['Great Victoria'], 'Great Victoria Desert'],
  ['greatsandy', 'Great Sandy Desert', 'Great Sandy Desert', 'Oceania', ['Great Sandy'], 'Great Sandy Desert'],
  ['gibson', 'Gibson Desert', 'Gibson Desert', 'Oceania', ['Gibson'], 'Gibson Desert'],
];

const rnd = (x) => Math.round(x * 50) / 50; // 0.02°
const inB = (c, b) => c[0] >= b[0] && c[0] <= b[2] && c[1] >= b[1] && c[1] <= b[3];
function lines(g) { return g.type === 'LineString' ? [g.coordinates] : g.type === 'MultiLineString' ? g.coordinates : g.type === 'Polygon' ? g.coordinates : g.type === 'MultiPolygon' ? g.coordinates.flat() : []; }
function pack(ls) { return ls.map((l) => { const o = []; let px, py; for (const [x, y] of l) { const a = rnd(x), b = rnd(y); if (a !== px || b !== py) o.push(a, b); px = a; py = b; } return o; }).filter((o) => o.length >= 4); }

const RV = JSON.parse(fs.readFileSync(NE + '/ne_10m_rivers_lake_centerlines.geojson'));
const RG = JSON.parse(fs.readFileSync(NE + '/ne_10m_geography_regions_polys.geojson'));
const out = [];
for (const [id, name, wiki, region, alt, pieces] of RIVERS) {
  const ls = [];
  for (const [n, b] of pieces) for (const f of RV.features) { const p = f.properties; if ((p.name_en || p.name) !== n) continue; const L = lines(f.geometry).filter((l) => l.some((c) => inB(c, b))); ls.push(...L); }
  if (!ls.length) throw new Error('no shape: ' + id);
  out.push({ id, kind: 'river', name, wiki, region, alt, line: pack(ls) });
}
for (const [list, kind] of [[RANGES, 'range'], [DESERTS, 'desert']]) for (const [id, name, wiki, region, alt, ne] of list) {
  const fs_ = RG.features.filter((f) => f.properties.NAME_EN === ne && f.properties.REGION !== 'Antarctica');
  if (!fs_.length) throw new Error('no shape: ' + id);
  out.push({ id, kind, name, wiki, region, alt, poly: pack(fs_.flatMap((f) => lines(f.geometry))), qid: fs_[0].properties.WIKIDATAID });
}

// ---- facts ----
const amount = (cl) => { if (!cl) return null; const pref = cl.find((c) => c.rank === 'preferred') || cl.find((c) => c.rank === 'normal'); const v = pref && pref.mainsnak.datavalue && pref.mainsnak.datavalue.value; if (!v) return null; return { n: +v.amount, u: v.unit.split('/').pop() }; };
const toKm = (a) => (!a ? null : a.u === 'Q828224' ? a.n : a.u === 'Q11573' ? a.n / 1000 : a.u === 'Q253276' ? a.n * 1.609344 : null);
const toKm2 = (a) => (!a ? null : a.u === 'Q712226' ? a.n : a.u === 'Q25343' ? a.n / 1e6 : a.u === 'Q35852' ? a.n / 100 : a.u === 'Q232291' ? a.n * 2.589988 : null);
const toM = (a) => (!a ? null : a.u === 'Q11573' ? a.n : a.u === 'Q3710' ? a.n * 0.3048 : null);
const ids = (cl) => (cl || []).filter((c) => c.rank !== 'deprecated' && c.mainsnak.datavalue).map((c) => c.mainsnak.datavalue.value.id);
for (let i = 0; i < out.length; i += 40) {
  const part = out.slice(i, i + 40);
  // the Wikidata item of each article, following redirects
  const w = await get(`https://en.wikipedia.org/w/api.php?action=query&prop=pageprops&ppprop=wikibase_item&redirects=1&format=json&titles=${encodeURIComponent(part.map((x) => x.wiki).join('|'))}`);
  const to = {}; for (const r of [...(w.query.normalized || []), ...(w.query.redirects || [])]) to[r.from] = r.to;
  const qOf = {}; for (const p of Object.values(w.query.pages)) if (p.pageprops) qOf[p.title] = p.pageprops.wikibase_item;
  for (const x of part) { let t = x.wiki; while (to[t]) t = to[t]; x.title = t; x.q = qOf[t]; }
  const j = await get(`https://www.wikidata.org/w/api.php?action=wbgetentities&ids=${part.map((x) => x.q).filter(Boolean).join('|')}&props=claims&format=json`);
  for (const x of part) x.ent = j.entities[x.q];
}
const need = new Set();
for (const x of out) { if (!x.ent) throw new Error('no wikidata: ' + x.wiki); for (const q of ids(x.ent.claims.P17)) need.add(q); for (const q of ids(x.ent.claims.P610)) need.add(q); }
const ext = {}; const nl = [...need];
for (let i = 0; i < nl.length; i += 45) { const j = await get(`https://www.wikidata.org/w/api.php?action=wbgetentities&ids=${nl.slice(i, i + 45).join('|')}&props=claims|labels&languages=en&format=json`); Object.assign(ext, j.entities); }
const iso3 = (q) => { const c = ext[q] && ext[q].claims.P298; return c && c[0].mainsnak.datavalue ? c[0].mainsnak.datavalue.value : null; };
for (const x of out) {
  const cl = x.ent.claims;
  x.c = [...new Set(ids(cl.P17).map(iso3).filter(Boolean))];
  if (x.kind === 'river') { const km = toKm(amount(cl.P2043)); if (km) x.km = Math.round(km); }
  if (x.kind === 'desert') { const a = toKm2(amount(cl.P2046)); if (a) x.km2 = Math.round(a); }
  if (x.kind === 'range') { const hp = ids(cl.P610)[0]; if (hp && ext[hp]) { const m = toM(amount(ext[hp].claims.P2044)); x.top = { name: ext[hp].labels.en && ext[hp].labels.en.value, m: m && Math.round(m) }; } }
  const s = await get(`https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(x.title.replace(/ /g, '_'))}`);
  x.about = (s.extract || '').split(/(?<=[a-z)]{2}\.)\s+(?=[A-Z])/)[0]; // first sentence only, so it cannot disagree with the figures
  x.qid = x.ent.id; x.wiki = x.title; delete x.ent; delete x.q; delete x.title;
}
// Checked against the English Wikipedia infoboxes (Dec 2026). Where Wikidata is wrong or sources disagree, these win.
// Countries are those the drawn feature lies in; "more" adds what the shape leaves out.
const FIX = {
  nile: { c: ['UGA', 'SSD', 'SDN', 'EGY'], more: 'Its farthest streams rise in Rwanda and Burundi, and the Blue Nile flows in from Ethiopia.', note: 'Measurements differ: some recent studies make it over 7,000 km.' },
  amazon: { note: 'Measurements differ: some studies make it longer than the Nile.' },
  congo: { c: ['COD', 'COG', 'AGO'] },
  zambezi: { c: ['ZMB', 'AGO', 'NAM', 'BWA', 'ZWE', 'MOZ'] },
  danube: { c: ['DEU', 'AUT', 'SVK', 'HUN', 'HRV', 'SRB', 'ROU', 'BGR', 'MDA', 'UKR'] },
  dnieper: { km: 2200 },
  himalayas: { c: ['BTN', 'CHN', 'IND', 'NPL', 'PAK'] },
  karakoram: { c: ['CHN', 'IND', 'PAK', 'TJK'] },
  hindukush: { c: ['AFG', 'PAK', 'TJK'], top: { name: 'Tirich Mir', m: 7708 } },
  tianshan: { c: ['KGZ', 'CHN', 'KAZ', 'UZB', 'TJK'] },
  urals: { c: ['RUS', 'KAZ'] },
  alps: { c: ['AUT', 'FRA', 'DEU', 'ITA', 'LIE', 'MCO', 'SVN', 'CHE'] },
  appalachians: { c: ['USA', 'CAN'] },
  ethiopian: { top: { name: 'Ras Dashen', m: 4550 } },
  tibesti: { top: { name: 'Emi Koussi', m: 3415 } },
  zagros: { top: { name: 'Mount Dena', m: 4409 } },
  carpathians: { top: { name: 'Gerlachovský štít', m: 2655 } },
  sierramadreocc: { top: null },
  guiana: { c: ['VEN', 'GUY', 'SUR', 'BRA', 'COL'], more: 'They also reach into French Guiana.', about: 'The Guiana Highlands are a region of ancient plateaus and flat-topped mountains, called tepuis, in northern South America.' },
  sahara: { c: ['DZA', 'EGY', 'LBY', 'MLI', 'MRT', 'MAR', 'NER', 'SDN', 'TCD', 'TUN', 'ESH'] },
  kalahari: { c: ['BWA', 'NAM', 'ZAF'], km2: 900000 },
  atacama: { km2: 105000 }, gobi: { km2: 1295000 }, rubalkhali: { km2: 650000 }, sonoran: { km2: 260000 },
};
for (const x of out) { const F = FIX[x.id]; if (F) { Object.assign(x, F); if (F.top === null) delete x.top; } }
fs.writeFileSync(new URL('../data/physical.json', import.meta.url), JSON.stringify(out));
for (const x of out) console.log(`${x.kind.padEnd(6)} ${x.name.padEnd(24)} ${x.region.padEnd(8)} ${(x.km ? x.km + ' km' : x.km2 ? x.km2 + ' km2' : x.top ? x.top.name + ' ' + x.top.m + ' m' : '-').padEnd(30)} [${x.c.join(' ')}] pts=${(x.line || x.poly).reduce((t, l) => t + l.length / 2, 0)}`);
console.log('bytes', fs.statSync(new URL('../data/physical.json', import.meta.url)).size);
