// Builds data/earth.json: tectonic plates, volcanoes and large earthquakes.
//   node tools/earth-build.mjs <folder with the downloads>
// Sources (downloaded December 2026):
//   plates.json, steps.csv  Bird, P. (2003) "An updated digital model of plate boundaries", Geochemistry Geophysics
//                           Geosystems 4(3), 1027, doi:10.1029/2001GC000252; converted by Hugo Ahlenius (Nordpil),
//                           github.com/fraxen/tectonicplates, Open Data Commons Attribution License.
//   volcanoes.json          Global Volcanism Program, Smithsonian Institution, Volcanoes of the World (Holocene
//                           volcanoes), from its map service (webservices.volcano.si.edu). Non-commercial use with credit.
//   quakes.csv              USGS earthquake catalogue, magnitude 7 and over since 1900 (public domain).
import fs from 'node:fs';
import path from 'node:path';

const dir = process.argv[2];
if (!dir) { console.error('usage: node tools/earth-build.mjs <download folder>'); process.exit(1); }
const read = (f) => fs.readFileSync(path.join(dir, f), 'utf8');
const r2 = (v) => Math.round(v * 100) / 100;
const DEG = Math.PI / 180;

// ---------- plates ----------
// The quiz asks for these plates; the map shows all 52 of Bird's plates. Facts are hand-written and kept simple.
const PLATES = {
  PA: ['Pacific Plate', ['Pacific'], true, 'The largest plate, almost all of it under the Pacific Ocean. Many of the volcanoes and earthquakes of the Ring of Fire lie along its edges.'],
  NA: ['North American Plate', ['North American', 'North America', 'North America Plate'], true, 'It carries North America, Greenland, Cuba, western Iceland and part of eastern Russia.'],
  SA: ['South American Plate', ['South American', 'South America', 'South America Plate'], true, 'It carries South America and the western half of the South Atlantic floor. The Nazca Plate sinks beneath its western edge, which has raised the Andes.'],
  EU: ['Eurasian Plate', ['Eurasian', 'Eurasia', 'Eurasia Plate'], true, 'It carries most of Europe and much of Asia. This map (Bird, 2003) shows some parts that simpler maps include, such as the Amur, Yangtze and Sunda plates, as plates of their own.'],
  AF: ['African Plate', ['African', 'Africa', 'Africa Plate', 'Nubian Plate', 'Nubian', 'Nubia', 'Nubia Plate'], true, 'Also called the Nubian Plate. It carries most of Africa. Along the East African Rift it is slowly pulling away from the Somali Plate.'],
  SO: ['Somali Plate', ['Somali', 'Somalian Plate', 'Somalia Plate', 'Somalia'], false, 'It carries the Horn of Africa, the east coast of Africa and Madagascar. The East African Rift separates it from the African (Nubian) Plate.'],
  AN: ['Antarctic Plate', ['Antarctic', 'Antarctica', 'Antarctica Plate'], true, 'It carries Antarctica and the ocean floor around it. Almost all of its edges are ridges where new sea floor forms.'],
  IN: ['Indian Plate', ['Indian', 'India', 'India Plate'], true, 'It carries India. Its collision with the Eurasian Plate raised the Himalayas and the Tibetan Plateau.'],
  AU: ['Australian Plate', ['Australian', 'Australia', 'Australia Plate'], true, 'It carries Australia, southern New Guinea and part of New Zealand.'],
  NZ: ['Nazca Plate', ['Nazca'], true, 'It sinks beneath South America along the Peru–Chile Trench, building the Andes and their volcanoes.'],
  CO: ['Cocos Plate', ['Cocos'], false, 'It sinks beneath Central America along the Middle America Trench, feeding volcanoes such as Fuego.'],
  CA: ['Caribbean Plate', ['Caribbean'], false, 'It carries most of the Caribbean Sea and part of Central America. Volcanoes of the Lesser Antilles, such as Soufrière Hills, form where Atlantic sea floor sinks beneath its eastern edge.'],
  PS: ['Philippine Sea Plate', ['Philippine Sea', 'Philippine Plate', 'Philippine'], false, 'It lies under the Philippine Sea, between the Pacific and Eurasian plates, and sinks beneath southern Japan along the Nankai Trough.'],
  AR: ['Arabian Plate', ['Arabian', 'Arabia', 'Arabia Plate'], true, 'It is pulling away from Africa, opening the Red Sea and the Gulf of Aden, and pushing into Eurasia, which raised the Zagros Mountains.'],
  JF: ['Juan de Fuca Plate', ['Juan de Fuca'], false, 'A small plate that sinks beneath North America along the Cascadia subduction zone, feeding volcanoes such as Mount St. Helens and Mount Rainier.'],
  SC: ['Scotia Plate', ['Scotia'], false, 'It lies between South America and Antarctica, beneath the Scotia Sea.'],
  SU: ['Sunda Plate', ['Sunda'], false, 'It carries much of Southeast Asia, including Sumatra, Java and Borneo. Many maps count it as part of the Eurasian Plate.'],
};
// which regions' quizzes a plate turns up in: the land it carries (the Antarctic Plate only in Whole world)
const PLATE_REG = { PA: ['Americas', 'Oceania'], NA: ['Americas', 'Europe', 'Asia'], SA: ['Americas'], EU: ['Europe', 'Asia'], AF: ['Africa'], SO: ['Africa'], AN: [], IN: ['Asia'], AU: ['Oceania'], NZ: ['Americas'], CO: ['Americas'], CA: ['Americas'], PS: ['Asia'], AR: ['Asia'], JF: ['Americas'], SC: ['Americas'], SU: ['Asia'] };
const IA_NEAR = [['Indo-Australian Plate', 'Nearly: older maps join the Indian and Australian plates into one Indo-Australian Plate. This map (Bird, 2003) shows them apart.'], ['Indo-Australian', ''], ['Indo Australian', '']];

const thinRing = (r, min) => { const o = [r[0]]; for (const p of r.slice(1)) { const q = o[o.length - 1]; if (Math.abs(p[0] - q[0]) + Math.abs(p[1] - q[1]) >= min) o.push(p); } if (o.length < 4) return r; return o; };
const pack = (rings) => rings.map((r) => r.flatMap((p) => [r2(p[0]), r2(p[1])]));
const ringArea = (r) => { let a = 0; for (let i = 0; i < r.length - 1; i++) a += (r[i + 1][0] - r[i][0]) * DEG * (2 + Math.sin(r[i][1] * DEG) + Math.sin(r[i + 1][1] * DEG)); return Math.abs(a / 2) * 6371.0088 ** 2; };

const pj = JSON.parse(read('plates.json'));
const byCode = {};
for (const f of pj.features) {
  const { Code, PlateName } = f.properties, g = f.geometry, polys = g.type === 'Polygon' ? [g.coordinates] : g.coordinates;
  const b = (byCode[Code] ||= { code: Code, name: PlateName, rings: [], km2: 0 });
  for (const poly of polys) { b.rings.push(poly[0]); b.km2 += ringArea(poly[0]); }
}
// boundaries: each step has a class; join runs of steps of the same kind into lines
const KIND = { SUB: 'c', OCB: 'c', CCB: 'c', OSR: 'd', CRB: 'd', OTF: 't', CTF: 't' }; // converging, diverging (spreading or rifting), sliding past
const steps = read('steps.csv').trim().split('\n').slice(1).map((l) => l.split(','));
const lines = { c: [], d: [], t: [] }, edge = {};
let cur = null;
for (const s of steps) {
  const [, id, cont, x0, y0, x1, y1, km] = s, k = KIND[s[15]];
  const [a, b] = id.split(/[-\\/]/);
  for (const [p, q] of [[a, b], [b, a]]) { const e = (edge[p] ||= { c: 0, d: 0, t: 0, nb: {} }); e[k] += +km; e.nb[q] = (e.nb[q] || 0) + +km; }
  const p0 = [+x0, +y0], p1 = [+x1, +y1];
  if (Math.abs(p1[0] - p0[0]) > 180) { cur = null; continue; } // a short step across the 180° line: leave it out rather than draw it the long way round
  if (cur && cont === 'TRUE' && cur.k === k && Math.abs(cur.pts.at(-1)[0] - p0[0]) < 1e-6 && Math.abs(cur.pts.at(-1)[1] - p0[1]) < 1e-6 && Math.abs(p1[0] - p0[0]) < 180) cur.pts.push(p1);
  else { cur = { k, pts: [p0, p1] }; lines[k].push(cur); }
}
const outLines = Object.fromEntries(Object.entries(lines).map(([k, ls]) => [k, ls.map((l) => thinRing(l.pts, 0.15)).map((l) => l.flatMap((p) => [r2(p[0]), r2(p[1])]))]));

// colour the map so that plates that touch never share a colour (largest plates first)
const pcol = {};
for (const b of Object.values(byCode).sort((x, y) => y.km2 - x.km2)) { const used = new Set(Object.keys(edge[b.code]?.nb || {}).map((q) => pcol[q])); let k = 0; while (used.has(k)) k++; pcol[b.code] = k; }
const plates = Object.values(byCode).map((b) => ({ code: b.code, name: b.name, col: pcol[b.code], poly: pack(b.rings.map((r) => thinRing(r, 0.12))) }));
const items = [];
for (const [code, [name, alt, easy, about]] of Object.entries(PLATES)) {
  const b = byCode[code], e = edge[code]; if (!b || !e) throw new Error('no plate ' + code);
  const tot = e.c + e.d + e.t, pct = (v) => Math.round((100 * v) / tot);
  const nb = Object.entries(e.nb).filter(([q]) => PLATES[q] && q !== code).sort((x, y) => y[1] - x[1]).map(([q]) => PLATES[q][0]);
  items.push({ id: 'plate' + code.toLowerCase(), kind: 'plate', name, alt, region: PLATE_REG[code][0] || 'Antarctic', regions: PLATE_REG[code], c: [], easy, aka: code === 'AF' ? ['Nubian Plate'] : code === 'SO' ? ['Somalian Plate'] : [],
    poly: pack(b.rings.map((r) => thinRing(r, 0.12))), km2: Math.round(b.km2 / 1e4) * 1e4, nb, edges: { c: pct(e.c), d: pct(e.d), t: pct(e.t) }, about,
    ...(code === 'IN' || code === 'AU' ? { near: IA_NEAR } : {}) });
}

// ---------- volcanoes ----------
// [Smithsonian number, id, name used here, other names, countries (Orbis ids), region, easy, note]
// All are on the Smithsonian's list of volcanoes active in the last 12,000 years (Kilimanjaro is not, so it is left out).
// Europe has no more than Africa.
const VOLC = [
  [221080, 'ertaale', 'Erta Ale', [], ['ETH'], 'Africa', false],
  [222120, 'lengai', 'Ol Doinyo Lengai', ['Oldoinyo Lengai', 'Lengai', 'Ol Donyo Lengai'], ['TZA'], 'Africa', false],
  [222160, 'meru', 'Mount Meru', ['Meru'], ['TZA'], 'Africa', false],
  [223030, 'nyiragongo', 'Nyiragongo', ['Mount Nyiragongo'], ['COD'], 'Africa', true],
  [223020, 'nyamulagira', 'Nyamulagira', ['Nyamuragira', 'Mount Nyamulagira'], ['COD'], 'Africa', false],
  [224010, 'cameroon', 'Mount Cameroon', ['Cameroon', 'Mongo ma Ndemi', 'Fako'], ['CMR'], 'Africa', true],
  [225030, 'marra', 'Jebel Marra', ['Marra', 'Marrah', 'Jebel Marrah'], ['SDN'], 'Africa', false],
  [225021, 'koussi', 'Emi Koussi', ['Koussi'], ['TCD'], 'Africa', false],
  [233010, 'karthala', 'Karthala', ['Mount Karthala', 'Kartala'], ['COM'], 'Africa', false],
  [233020, 'fournaise', 'Piton de la Fournaise', ['Fournaise'], ['FRA'], 'Africa', true, 'On Réunion, an overseas region of France in the Indian Ocean.'],
  [384010, 'fogo', 'Fogo', ['Pico do Fogo', 'Mount Fogo'], ['CPV'], 'Africa', false],
  [211020, 'vesuvius', 'Vesuvius', ['Mount Vesuvius', 'Vesuvio'], ['ITA'], 'Europe', true],
  [211060, 'etna', 'Etna', ['Mount Etna', 'Mongibello'], ['ITA'], 'Europe', true],
  [211040, 'stromboli', 'Stromboli', [], ['ITA'], 'Europe', false],
  [212040, 'santorini', 'Santorini', ['Thera', 'Thira'], ['GRC'], 'Europe', false],
  [372070, 'hekla', 'Hekla', [], ['ISL'], 'Europe', false],
  [372020, 'eyjafjallajokull', 'Eyjafjallajökull', ['Eyjafjallajokull', 'Eyjafjalla'], ['ISL'], 'Europe', false],
  [383030, 'teide', 'Mount Teide', ['Teide', 'Pico del Teide', 'Tenerife'], ['ESP'], 'Europe', true, 'On Tenerife in the Canary Islands. The Smithsonian lists it as Tenerife.'],
  [214010, 'elbrus', 'Mount Elbrus', ['Elbrus'], ['RUS'], 'Europe', true],
  [213040, 'ararat', 'Mount Ararat', ['Ararat', 'Ağrı Dağı', 'Agri Dagi'], ['TUR'], 'Asia', true],
  [232010, 'damavand', 'Mount Damavand', ['Damavand', 'Demavend'], ['IRN'], 'Asia', false],
  [283030, 'fuji', 'Mount Fuji', ['Fuji', 'Fujisan', 'Fuji-san', 'Fujiyama'], ['JPN'], 'Asia', true, 'The Smithsonian lists it as Fujisan.'],
  [282080, 'sakurajima', 'Sakurajima', ['Aira', 'Sakura-jima'], ['JPN'], 'Asia', false, 'The active cone of the Aira caldera, which is the name the Smithsonian lists it under.'],
  [300260, 'klyuchevskoy', 'Klyuchevskoy', ['Klyuchevskaya Sopka', 'Kliuchevskoi', 'Klyuchevskaya'], ['RUS'], 'Asia', false],
  [305060, 'paektu', 'Paektu Mountain', ['Paektu', 'Baekdu', 'Baekdu Mountain', 'Changbai', 'Changbaishan', 'Changbai Mountain', 'Mount Paektu'], ['PRK', 'CHN'], 'Asia', false, 'The Smithsonian lists it as Changbaishan, its Chinese name.'],
  [262000, 'krakatau', 'Krakatau', ['Krakatoa', 'Anak Krakatau'], ['IDN'], 'Asia', true],
  [263250, 'merapi', 'Merapi', ['Mount Merapi'], ['IDN'], 'Asia', false],
  [264040, 'tambora', 'Tambora', ['Mount Tambora'], ['IDN'], 'Asia', false],
  [273030, 'mayon', 'Mayon', ['Mount Mayon', 'Mayon Volcano'], ['PHL'], 'Asia', false],
  [273083, 'pinatubo', 'Pinatubo', ['Mount Pinatubo'], ['PHL'], 'Asia', true],
  [273070, 'taal', 'Taal', ['Taal Volcano'], ['PHL'], 'Asia', false],
  [321050, 'sthelens', 'Mount St. Helens', ['St. Helens', 'St Helens', 'Mount St Helens', 'Mount Saint Helens', 'Saint Helens'], ['USA'], 'Americas', true],
  [321030, 'rainier', 'Mount Rainier', ['Rainier', 'Tahoma'], ['USA'], 'Americas', false],
  [332010, 'kilauea', 'Kīlauea', ['Kilauea'], ['USA'], 'Americas', true, 'On the island of Hawaiʻi.'],
  [332020, 'maunaloa', 'Mauna Loa', [], ['USA'], 'Americas', true, 'On the island of Hawaiʻi. It is the largest active volcano on Earth by volume.'],
  [341090, 'popocatepetl', 'Popocatépetl', ['Popocatepetl', 'Popo'], ['MEX'], 'Americas', true],
  [342090, 'fuego', 'Fuego', ['Volcán de Fuego', 'Volcan de Fuego'], ['GTM'], 'Americas', false],
  [345033, 'arenal', 'Arenal', ['Arenal Volcano'], ['CRI'], 'Americas', false],
  [360120, 'pelee', 'Mount Pelée', ['Pelée', 'Pelee', 'Mount Pelee', 'Montagne Pelée'], ['FRA'], 'Americas', false, 'On Martinique, an overseas region of France in the Caribbean.'],
  [360050, 'soufrierehills', 'Soufrière Hills', ['Soufriere Hills'], ['MSR'], 'Americas', false],
  [352050, 'cotopaxi', 'Cotopaxi', [], ['ECU'], 'Americas', true],
  [352071, 'chimborazo', 'Chimborazo', [], ['ECU'], 'Americas', false, 'Its summit is the point on Earth farthest from the Earth\'s centre.'],
  [354010, 'misti', 'El Misti', ['Misti'], ['PER'], 'Americas', false],
  [357120, 'villarrica', 'Villarrica', ['Rucapillán', 'Rucapillan'], ['CHL'], 'Americas', false],
  [355130, 'ojos', 'Ojos del Salado', ['Nevado Ojos del Salado', 'Nevados Ojos del Salado'], ['CHL', 'ARG'], 'Americas', false, 'The highest volcano on Earth.'],
  [241100, 'ruapehu', 'Ruapehu', ['Mount Ruapehu'], ['NZL'], 'Oceania', true],
  [241030, 'taranaki', 'Taranaki', ['Mount Taranaki', 'Mount Egmont', 'Egmont', 'Taranaki Maunga'], ['NZL'], 'Oceania', false],
  [241070, 'taupo', 'Taupō', ['Taupo', 'Lake Taupo', 'Taupō Volcano'], ['NZL'], 'Oceania', false],
  [241040, 'whakaari', 'Whakaari / White Island', ['Whakaari', 'White Island'], ['NZL'], 'Oceania', false],
  [257100, 'yasur', 'Yasur', ['Mount Yasur'], ['VUT'], 'Oceania', false],
  [252140, 'rabaul', 'Rabaul', ['Tavurvur', 'Rabaul caldera'], ['PNG'], 'Oceania', false],
  [243040, 'hunga', 'Hunga Tonga–Hunga Haʻapai', ['Hunga Tonga', 'Hunga Tonga-Hunga Haapai', "Hunga Tonga-Hunga Ha'apai", 'Hunga Tonga Hunga Haapai'], ['TON'], 'Oceania', false],
];
const gvp = JSON.parse(read('volcanoes.json')).features.map((f) => f.properties);
const gBy = Object.fromEntries(gvp.map((v) => [v.Volcano_Number, v]));
const ringAt = ([x, y], r) => { const o = []; for (let i = 0; i <= 48; i++) { const a = (i / 48) * 2 * Math.PI; o.push([x + (r * Math.cos(a)) / Math.cos(y * DEG), y + r * Math.sin(a)]); } return o; };
const COMPASS = { N: 'north', S: 'south', E: 'east', W: 'west', NE: 'northeast', NW: 'northwest', SE: 'southeast', SW: 'southwest', NNE: 'north-northeast', NNW: 'north-northwest', SSE: 'south-southeast', SSW: 'south-southwest', ENE: 'east-northeast', ESE: 'east-southeast', WNW: 'west-northwest', WSW: 'west-southwest' };
const plain = (t) => (t || '').replace(/\b(NNE|NNW|SSE|SSW|ENE|ESE|WNW|WSW|NE|NW|SE|SW|N|S|E|W)\b(?=[ ,.;)]|$)/g, (m) => COMPASS[m]).replace(/Hawai`i/g, 'Hawaiʻi').replace(/~/g, 'about ');
const firstSentence0 = (t) => { const m = (t || '').match(/^(.{40,}?[a-z0-9)][.])\s+[A-Z]/); return (m ? m[1] : t || '').replace(/\s+/g, ' ').trim(); };
const TYPE = (t) => { const v = t.replace(/\(e?s\)$/, '').replace(/\(.*?\)/, '').trim(); return v === 'Shield' ? 'Shield volcano' : v; };
for (const [num, id, name, alt, c, region, easy, note] of VOLC) {
  const v = gBy[num]; if (!v) throw new Error('no volcano ' + num);
  const at = [r2(v.Longitude), r2(v.Latitude)];
  items.push({ id, kind: 'volcano', name, alt, region, c, easy, at, ring: pack([ringAt(at, 0.6)]), elev: v.Elevation, erupt: v.Last_Eruption_Year ?? null, vtype: TYPE(v.Primary_Volcano_Type), gvp: num, gname: v.Volcano_Name, about: firstSentence0(plain(v.Geological_Summary)), ...(note ? { note } : {}) });
}
const flip = (n) => n.replace(/^(.+), (.+)$/, '$2 $1');
const volcs = gvp.map((v) => [r2(v.Longitude), r2(v.Latitude), v.Elevation, v.Last_Eruption_Year ?? null, flip(v.Volcano_Name), v.Country]);

// ---------- earthquakes: magnitude 7 and over since 1900 ----------
const splitCsv = (l) => { const o = []; let q = false, f = ''; for (const ch of l) { if (ch === '"') q = !q; else if (ch === ',' && !q) { o.push(f); f = ''; } else f += ch; } o.push(f); return o; };
const qrows = read('quakes.csv').trim().split('\n'), H = splitCsv(qrows[0]), col = (n) => H.indexOf(n);
const quakes = qrows.slice(1).map(splitCsv).filter((r) => r[col('type')] === 'earthquake').map((r) => [r2(+r[col('longitude')]), r2(+r[col('latitude')]), +(+r[col('mag')]).toFixed(1), r[col('time')].slice(0, 10), r[col('place')], r[col('depth')] === '' ? null : Math.round(+r[col('depth')])]);

const out = { source: { plates: 'Bird (2003), converted by Hugo Ahlenius, ODC-BY', volcanoes: 'Smithsonian Global Volcanism Program, Volcanoes of the World, December 2026', quakes: 'USGS, magnitude 7+, 1900 to 11 December 2026' }, plates, lines: outLines, volcs, quakes, items };
fs.writeFileSync(new URL('../data/earth.json', import.meta.url), JSON.stringify(out));
const sz = (o) => (JSON.stringify(o).length / 1024).toFixed(0) + ' KB';
console.log('earth.json', sz(out), '| plates', sz(plates), 'lines', sz(outLines), 'volcs', volcs.length, sz(volcs), 'quakes', quakes.length, sz(quakes), 'items', items.length, sz(items));
const cnt = {}; for (const x of items) if (x.kind === 'volcano') cnt[x.region] = (cnt[x.region] || 0) + 1; console.log(cnt);
for (const x of items) console.log(x.kind === 'plate' ? `${x.name.padEnd(24)} ${x.km2} km2  edges c${x.edges.c} d${x.edges.d} t${x.edges.t}  nb: ${x.nb.join(', ')}` : `${x.name.padEnd(26)} ${String(x.elev).padStart(5)} m  ${String(x.erupt).padStart(6)}  ${x.vtype.padEnd(16)} | ${x.about}`);
