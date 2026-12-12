// Builds data/languages.json: the world's languages for the map, and the languages asked in the quiz.
//   node tools/lang-build.mjs <folder with the downloads>
// Sources (downloaded December 2026):
//   x/languoid.csv          Glottolog 5.4 (Hammarström, Forkel, Haspelmath and Bank), glottolog_languoid.csv.zip,
//                           https://glottolog.org, CC BY 4.0: names, families, locations and countries.
//   territoryInfo.json      Unicode CLDR (cldr-json), Unicode License v3: where a language has official status.
import fs from 'node:fs';
import path from 'node:path';

const dir = process.argv[2];
if (!dir) { console.error('usage: node tools/lang-build.mjs <download folder>'); process.exit(1); }
const read = (f) => fs.readFileSync(path.join(dir, f), 'utf8');
function parseCsv(text) { const rows = []; let row = [], f = '', q = false; for (let i = 0; i < text.length; i++) { const ch = text[i]; if (q) { if (ch === '"') { if (text[i + 1] === '"') { f += '"'; i++; } else q = false; } else f += ch; } else if (ch === '"') q = true; else if (ch === ',') { row.push(f); f = ''; } else if (ch === '\n' || ch === '\r') { if (ch === '\r' && text[i + 1] === '\n') i++; row.push(f); rows.push(row); row = []; f = ''; } else f += ch; } if (f || row.length) { row.push(f); rows.push(row); } return rows; }

const t = parseCsv(read('x/languoid.csv')), H = t[0];
const rows = t.slice(1).filter((r) => r.length === H.length).map((r) => Object.fromEntries(H.map((h, i) => [h, r[i]])));
const byId = Object.fromEntries(rows.map((r) => [r.id, r]));
const byIso = {}; for (const r of rows) if (r.iso639P3code && r.level === 'language') byIso[r.iso639P3code] = r;
const famName = (r) => (r.family_id ? byId[r.family_id].name : 'Isolate');
const langs = rows.filter((r) => r.level === 'language');
const famCount = {}; for (const r of langs) { const f = famName(r); famCount[f] = (famCount[f] || 0) + 1; }

const countries = JSON.parse(fs.readFileSync(new URL('../data/countries.json', import.meta.url), 'utf8'));
const C = Array.isArray(countries) ? countries : countries.countries || Object.values(countries);
const byIso2 = Object.fromEntries(C.filter((c) => c.iso2).map((c) => [c.iso2, c]));
const orbisId = (iso2) => (byIso2[iso2] || {}).id;
const ti = JSON.parse(read('territoryInfo.json')).supplemental.territoryInfo;

// ---------- the map: every language Glottolog places on it ----------
const SKIP = new Set(['Bookkeeping', 'Unattested', 'Artificial Language', 'Speech Register', 'Unclassifiable']);
const MAPFAM = ['Atlantic-Congo', 'Austronesian', 'Indo-European', 'Sino-Tibetan', 'Afro-Asiatic', 'Nuclear Trans New Guinea', 'Pama-Nyungan', 'Otomanguean', 'Austroasiatic', 'Tai-Kadai', 'Dravidian', 'Turkic', 'Uralic', 'Mande', 'Tupian', 'Arawakan', 'Uto-Aztecan'];
const fams = [...MAPFAM, 'Sign Language', 'Isolate'];
const pts = [];
for (const r of langs) {
  if (!r.latitude || !r.longitude) continue;
  const f = famName(r); if (SKIP.has(f)) continue;
  const fi = fams.indexOf(f);
  pts.push([Math.round(+r.longitude * 100) / 100, Math.round(+r.latitude * 100) / 100, fi < 0 ? -1 : fi, r.name, fi < 0 ? f : '']);
}

// ---------- the quiz ----------
// [ISO 639-3, name, other names, main country (Orbis id), CLDR code, more countries (ISO 3166 two-letter), note]
// Africa has at least as many as Europe. Languages spread across many countries (English, Spanish, French, Portuguese) are left out.
const Q = [
  ['swh', 'Swahili', ['Kiswahili'], 'TZA', 'sw', ['CD']],
  ['amh', 'Amharic', ['Amarigna', 'Amharinya'], 'ETH', 'am'],
  ['hau', 'Hausa', [], 'NGA', 'ha'],
  ['yor', 'Yoruba', ['Yorùbá'], 'NGA', 'yo'],
  ['ibo', 'Igbo', ['Ibo'], 'NGA', 'ig'],
  ['zul', 'Zulu', ['isiZulu'], 'ZAF', 'zu'],
  ['xho', 'Xhosa', ['isiXhosa'], 'ZAF', 'xh'],
  ['som', 'Somali', ['Af-Soomaali', 'Soomaali'], 'SOM', 'so'],
  ['gaz', 'Oromo', ['Afaan Oromoo', 'Oromiffa'], 'ETH', 'om', [], 'Glottolog divides Oromo into several languages; this is West Central Oromo, the most widely spoken.'],
  ['wol', 'Wolof', [], 'SEN', 'wo'],
  ['lin', 'Lingala', ['Ngala'], 'COD', 'ln'],
  ['plt', 'Malagasy', [], 'MDG', 'mg', [], 'Its closest relatives are spoken in Borneo, about 7,000 km away across the Indian Ocean.'],
  ['sna', 'Shona', ['chiShona'], 'ZWE', 'sn'],
  ['kin', 'Kinyarwanda', ['Rwanda', 'Ikinyarwanda'], 'RWA', 'rw'],
  ['tir', 'Tigrinya', ['Tigrigna'], 'ERI', 'ti'],
  ['bam', 'Bambara', ['Bamanankan'], 'MLI', 'bm'],
  ['eus', 'Basque', ['Euskara'], 'ESP', 'eu'],
  ['cym', 'Welsh', ['Cymraeg'], 'GBR', 'cy'],
  ['gle', 'Irish', ['Gaeilge', 'Irish Gaelic'], 'IRL', 'ga'],
  ['hun', 'Hungarian', ['Magyar'], 'HUN', 'hu'],
  ['fin', 'Finnish', ['Suomi'], 'FIN', 'fi'],
  ['isl', 'Icelandic', ['Íslenska'], 'ISL', 'is'],
  ['als', 'Albanian', ['Shqip'], 'ALB', 'sq', ['XK', 'MK', 'ME']],
  ['lit', 'Lithuanian', ['Lietuvių'], 'LTU', 'lt'],
  ['ell', 'Greek', ['Modern Greek', 'Ellinika'], 'GRC', 'el', ['CY']],
  ['ron', 'Romanian', ['Română', 'Moldovan'], 'ROU', 'ro', ['MD']],
  ['pol', 'Polish', ['Polski'], 'POL', 'pl'],
  ['ukr', 'Ukrainian', ['Ukrainska'], 'UKR', 'uk'],
  ['cat', 'Catalan', ['Català'], 'ESP', 'ca', ['AD']],
  ['sme', 'Northern Sámi', ['Sámi', 'Saami', 'North Sami', 'Northern Saami', 'Sami'], 'NOR', 'se'],
  ['cmn', 'Mandarin Chinese', ['Mandarin', 'Chinese', 'Putonghua'], 'CHN', 'zh', ['TW', 'SG']],
  ['hin', 'Hindi', [], 'IND', 'hi'],
  ['ben', 'Bengali', ['Bangla'], 'BGD', 'bn'],
  ['jpn', 'Japanese', ['Nihongo'], 'JPN', 'ja'],
  ['kor', 'Korean', ['Hangugeo', 'Chosŏnmal'], 'KOR', 'ko', ['KP']],
  ['vie', 'Vietnamese', ['Tiếng Việt'], 'VNM', 'vi'],
  ['tha', 'Thai', [], 'THA', 'th'],
  ['tgl', 'Tagalog', ['Filipino'], 'PHL', 'fil'],
  ['tam', 'Tamil', [], 'IND', 'ta', ['LK', 'SG']],
  ['pes', 'Persian', ['Farsi'], 'IRN', 'fa', ['AF', 'TJ']],
  ['tur', 'Turkish', ['Türkçe'], 'TUR', 'tr', ['CY']],
  ['heb', 'Hebrew', ['Modern Hebrew', 'Ivrit'], 'ISR', 'he'],
  ['khk', 'Mongolian', ['Khalkha Mongolian', 'Halh Mongolian'], 'MNG', 'mn'],
  ['khm', 'Khmer', ['Cambodian'], 'KHM', 'km'],
  ['kat', 'Georgian', ['Kartuli'], 'GEO', 'ka'],
  ['arb', 'Arabic', ['Standard Arabic', 'Modern Standard Arabic'], 'SAU', 'ar', [], 'Standard Arabic is the shared written and formal language; everyday speech varies a lot from country to country.'],
  ['quz', 'Quechua', ['Runa Simi', 'Quichua', 'Kichwa'], 'PER', 'qu', ['BO', 'EC'], 'Quechua is a family of closely related languages; Glottolog places this point for Cusco Quechua.'],
  ['gug', 'Guaraní', ['Guarani', "Avañe'ẽ"], 'PRY', 'gn', ['BO']],
  ['nhn', 'Nahuatl', ['Nahuatl', 'Mexicano', 'Nawatl'], 'MEX', 'nah', [], 'Nahuatl is a group of closely related languages, once the language of the Aztec Empire; Glottolog places this point for Central Nahuatl.'],
  ['ayr', 'Aymara', ['Aymar aru'], 'BOL', 'ay'],
  ['nav', 'Navajo', ['Diné bizaad', 'Navaho'], 'USA', 'nv'],
  ['quc', "K'iche'", ['Kiche', 'Quiché', 'Quiche', 'Kʼicheʼ'], 'GTM', 'quc'],
  ['yua', 'Yucatec Maya', ['Yucatec', 'Maya', 'Mayan'], 'MEX', 'yua', ['BZ']],
  ['hat', 'Haitian Creole', ['Haitian', 'Kreyòl', 'Kreyol', 'Kreyòl ayisyen'], 'HTI', 'ht', [], 'A creole: most of its words come from French. Glottolog groups creoles with the language most of their words come from.'],
  ['ike', 'Inuktitut', ['Inuit'], 'CAN', 'iu', [], 'Glottolog places this point for Eastern Canadian Inuktitut.'],
  ['chr', 'Cherokee', ['Tsalagi'], 'USA', 'chr'],
  ['arn', 'Mapudungun', ['Mapuche', 'Mapuzugun'], 'CHL', 'arn'],
  ['kal', 'Greenlandic', ['Kalaallisut'], 'GRL', 'kl', ['DK']],
  ['pap', 'Papiamento', ['Papiamentu'], 'CUW', 'pap', ['AW', 'BQ'], 'A creole: most of its words come from Portuguese and Spanish. Glottolog groups creoles with the language most of their words come from.'],
  ['mri', 'Māori', ['Maori', 'Te reo Māori', 'Te reo Maori', 'Te reo'], 'NZL', 'mi'],
  ['smo', 'Samoan', ['Gagana Samoa'], 'WSM', 'sm'],
  ['ton', 'Tongan', ['Lea faka-Tonga'], 'TON', 'to'],
  ['fij', 'Fijian', ['Na vosa vakaViti', 'iTaukei'], 'FJI', 'fj'],
  ['tpi', 'Tok Pisin', ['Pidgin', 'Neo-Melanesian'], 'PNG', 'tpi', [], 'A creole: most of its words come from English. Glottolog groups creoles with the language most of their words come from.'],
  ['haw', 'Hawaiian', ['ʻŌlelo Hawaiʻi', 'Olelo Hawaii'], 'USA', 'haw'],
  ['bis', 'Bislama', [], 'VUT', 'bi', [], 'A creole: most of its words come from English. Glottolog groups creoles with the language most of their words come from.'],
  ['tah', 'Tahitian', ['Reo Tahiti'], 'PYF', 'ty'],
  ['wbp', 'Warlpiri', ['Walpiri'], 'AUS', 'wbp'],
  ['pjt', 'Pitjantjatjara', ['Pitjantjara'], 'AUS', 'pjt'],
  ['cha', 'Chamorro', ['Chamoru'], 'GUM', 'ch'],
  ['gil', 'Gilbertese', ['Kiribati', 'Taetae ni Kiribati'], 'KIR', 'gil'],
];
const OFFICIAL = { official: 'official', de_facto_official: 'official', official_regional: 'regional' };
const items = [];
for (const [iso, name, alt, main, cldr, more = [], note] of Q) {
  const g = byIso[iso]; if (!g) throw new Error('no Glottolog language ' + iso);
  if (!C.find((c) => c.id === main)) throw new Error('no Orbis place ' + main);
  const off = [], reg = [];
  for (const [t2, info] of Object.entries(ti)) {
    const lp = info.languagePopulation || {};
    for (const [code, v] of Object.entries(lp)) if (code === cldr || code.startsWith(cldr + '_')) { const s = OFFICIAL[v._officialStatus]; const id = orbisId(t2); if (s && id) (s === 'official' ? off : reg).push(id); }
  }
  const glot = (g.country_ids || '').split(/\s+/).filter(Boolean).map(orbisId).filter(Boolean);
  const c = [...new Set([main, ...glot, ...more.map(orbisId).filter(Boolean), ...off, ...reg])];
  const fam = famName(g);
  items.push({ id: iso, name, alt, main, c, at: [+(+g.longitude).toFixed(2), +(+g.latitude).toFixed(2)], glotto: g.id, gname: g.name, fam, famN: famCount[fam] || 0, ...(note ? { note } : {}) });
}
const region = (id) => (C.find((c) => c.id === id) || {}).region;
const out = { source: 'Glottolog 5.4 (CC BY 4.0); Unicode CLDR', fams, pts, items };
fs.writeFileSync(new URL('../data/languages.json', import.meta.url), JSON.stringify(out));
console.log('languages.json', (JSON.stringify(out).length / 1024).toFixed(0) + ' KB', '| map points', pts.length, '| quiz', items.length);
const cnt = {}; for (const x of items) cnt[region(x.main)] = (cnt[region(x.main)] || 0) + 1; console.log(cnt);
for (const x of items) console.log(`${x.name.padEnd(18)} ${x.fam.padEnd(24)} ${String(x.famN).padStart(5)}  main ${x.main}  c: ${x.c.join(' ')}`);
