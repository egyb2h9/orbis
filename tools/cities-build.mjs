// Builds data/cities.json: the extra cities that "Pangaea to today" can follow, besides the capitals and biggest cities.
//   node tools/cities-build.mjs
// Source: Natural Earth 1:10m populated places 5.x (public domain), cross-checked with Wikidata (CC0), 2026-12-28. tools/cities-source.json holds
//   [Natural Earth name, country by Orbis's own borders, region, lon, lat, people, Wikidata id, Wikidata English name, Wikidata lon, lat, dispute].
//   Picked: 100,000 people or more, regional capitals from 20,000, larger places Natural Earth ranks 6 or better, and well-known smaller places.
// Names follow Wikidata's English name. Natural Earth's own "other names" are NOT used: they give provinces and neighbouring cities (Dongguan for Guangzhou).
// Its people counts only decide which of two cities with one name comes first; Orbis never shows them.
import fs from 'node:fs';
const root = new URL('../', import.meta.url), read = (f) => JSON.parse(fs.readFileSync(new URL(f, root), 'utf8')), nm = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z]/g, '');
const S = read('tools/cities-source.json'), byId = Object.fromEntries(read('data/countries.json').map((c) => [c.id, c]));
const km = (a, b, c, d) => { const r = Math.PI / 180; return 6371 * Math.acos(Math.min(1, Math.sin(b * r) * Math.sin(d * r) + Math.cos(b * r) * Math.cos(d * r) * Math.cos((a - c) * r))); };
// Left out: the two sources point at different places, or it is not a city of its own.
const DROP = new Set(['GTM El Progreso', 'MMR Letpadan', 'CHN Jianmen', 'CHN Bose', 'CHN Hangu', 'CHN Shizuishan', 'UZB Kogon', 'BOL Santa Ana', 'NOR Bærum', 'NZL Manukau', 'NZL Waitakere', 'VEN Ocumare del Tuy', 'BRA Guaira']);
const DROPQ = (r) => (r[0] === 'Mazatlán' && r[2] === 'Sonora') || (r[0] === 'Fuyang' && r[7] !== 'Fuyang') || (r[0] === 'Jining' && r[7] !== 'Jining') || (r[0] === 'Noginsk' && /Krasnoyarsk/.test(r[7])) || (r[0] === 'Nakhodka' && r[3] < 130);
// Shown under this name instead of Wikidata's.
const NAME = { Palma: 'Palma', Pakxe: 'Pakse', 'Colón': 'Colón', Awasa: 'Hawassa', Hubballi: 'Hubballi', Mysuru: 'Mysuru', Shivamogga: 'Shivamogga', Belagavi: 'Belagavi', Tumakuru: 'Tumakuru', Puducherry: 'Puducherry', 'Port Blair': 'Port Blair', Chattogram: 'Chattogram', Orsha: 'Orsha', 'El Fasher': 'El Fasher', Gedaref: 'Gedaref', Kadugli: 'Kadugli', Sennar: 'Sennar', 'Al Marj': 'Al Marj', Hami: 'Hami', Shache: 'Yarkant', Jilin: 'Jilin City', 'Québec': 'Quebec City', Zanzibar: 'Zanzibar City', Buraydah: 'Buraydah', Byumba: 'Byumba', Louga: 'Louga', 'Ciudad Valles': 'Ciudad Valles', Tengchong: 'Tengchong', 'Hulan Ergi': 'Hulan Ergi', Ayutthaya: 'Ayutthaya', Ninde: 'Ningde', Jiaojing: 'Jiaojiang', Kumbakonam: 'Kumbakonam', Mirzapur: 'Mirzapur', Klagenfurt: 'Klagenfurt', Freiburg: 'Freiburg', Tapachula: 'Tapachula', Savannakhet: 'Savannakhet', Catamarca: 'Catamarca', Uruapan: 'Uruapan', Zamora: 'Zamora', Iguala: 'Iguala', Guaymas: 'Guaymas', Cozumel: 'Cozumel', Mocambique: 'Island of Mozambique', Braunschweig: 'Braunschweig', Longjiang: 'Longjiang', 'San Antonio': 'San Antonio', Sudbury: 'Sudbury', Tuxpam: 'Tuxpan', Kilchu: 'Kilju', Biak: 'Biak', 'Phan Rang': 'Phan Rang', 'St.-Denis': 'Saint-Denis', 'El Kharga': 'Kharga', Campos: 'Campos dos Goytacazes' };
const HOME = { Goma: 'COD' }; // on the border: the simplified line puts it in Rwanda
const NOTNE = new Set(['Niamey']); // Natural Earth's name is another city's (this one is Maradi)
// Well-known other names and older names, added by hand.
const ALSO = { Kolkata: 'Calcutta', Chennai: 'Madras', Bengaluru: 'Bangalore', Pune: 'Poona', Vadodara: 'Baroda', Varanasi: 'Benares', Mysuru: 'Mysore', Guangzhou: 'Canton', Busan: 'Pusan', Daegu: 'Taegu', Incheon: 'Inchon', Cologne: 'Köln', Hanover: 'Hannover', Munich: 'München', Milan: 'Milano', Turin: 'Torino', Naples: 'Napoli', Venice: 'Venezia', Florence: 'Firenze', Genoa: 'Genova', Seville: 'Sevilla', Zaragoza: 'Saragossa', 'Gdańsk': 'Danzig', 'Wrocław': 'Breslau', 'Kraków': 'Cracow', Marseille: 'Marseilles', Lyon: 'Lyons', Fez: 'Fes', Cusco: 'Cuzco', Isfahan: 'Esfahan', Samarkand: 'Samarqand', Yekaterinburg: 'Sverdlovsk', Volgograd: 'Stalingrad', 'Saint Petersburg': 'Leningrad', Dnipro: 'Dnipropetrovsk', Semey: 'Semipalatinsk', Mawlamyine: 'Moulmein', Malacca: 'Melaka', 'Moçâmedes': 'Namibe', 'Gaza City': 'Gaza', Jeddah: 'Jiddah', Aleppo: 'Halab', Iași: 'Jassy', Kharkiv: 'Kharkov', Lviv: 'Lvov', Mykolaiv: 'Nikolaev' };
const out = [], seen = {}, left = [];
S.sort((a, b) => (b[0] === 'Suzhou' && b[2] === 'Jiangsu' ? 1 : 0) - (a[0] === 'Suzhou' && a[2] === 'Jiangsu' ? 1 : 0) || b[5] - a[5]);
for (const r of S) {
  const [ne, at, region, x, y, , , wd, wx, wy, dispute] = r, id = HOME[ne] || at; if (!byId[id]) throw new Error(`${ne}: no country ${id}`);
  if (DROP.has(`${id} ${ne}`) || DROPQ(r)) { left.push(`${id} ${ne}`); continue; }
  const cut = wd.replace(/( City| Town| District| Subdistrict| County| Municipality| Island| governorate|-shi)$/, ''), name = (NAME[ne] || (nm(cut) === nm(ne) || /(Municipality|-shi|governorate|District|County|Subdistrict)$/.test(wd) ? cut : wd)).replace(/[\u200b-\u200f]/g, '').trim();
  const far = km(x, y, wx, wy), at2 = far > 15 && id !== 'CHN' && !['Can Tho', 'Biak'].includes(ne) ? [wx, wy] : [x, y]; // Wikidata's point where they differ, unless it is the middle of a whole province or island
  const k = id + nm(name), twin = seen[k]; if (twin && twin.some((t) => t[5] === region || (km(...at2, t[2], t[3]) < 60 && !(id === 'USA')))) { left.push(`${id} ${name} (second)`); continue; }
  const also = [...new Set([NOTNE.has(ne) ? '' : ne.replace(/\s+/g, ' '), /hospital|encampment|Ayuntamiento|Nguer/.test(wd) ? '' : wd, ALSO[name] || ''])].filter((a) => a && nm(a) !== nm(name));
  const row = [name, id, +at2[0].toFixed(2), +at2[1].toFixed(2), also, region || '', dispute === 'kashmir' ? 1 : 0]; (seen[k] ||= []).push(row); out.push(row);
}
// Other names of cities Orbis already had (capitals and biggest cities): rows without a place, [name, country, null, null, [names]].
const had = new Set([...Object.keys(read('data/capitals.json')), ...read('data/bigcities.json').items.map((b) => b.id + '|' + b.city)]);
const HAD = { 'VNM|Ho Chi Minh City': ['Saigon'], 'IND|Mumbai': ['Bombay'], 'USA|New York City': ['New York', 'NYC'], 'CHN|Beijing': ['Peking'], 'UKR|Kyiv': ['Kiev'], 'TUR|Istanbul': ['Constantinople'], 'MMR|Yangon': ['Rangoon'], 'KAZ|Astana': ['Nur-Sultan'], 'KAZ|Almaty': ['Alma-Ata'], 'BGD|Dhaka': ['Dacca'], 'ITA|Rome': ['Roma'], 'PRT|Lisbon': ['Lisboa'], 'AUT|Vienna': ['Wien'], 'POL|Warsaw': ['Warszawa'], 'DNK|Copenhagen': ['København'] };
for (const [k, names] of Object.entries(HAD)) if (had.has(k)) out.push([...k.split('|').reverse(), null, null, names]); else console.log('not among the capitals and biggest cities: ' + k);
for (const k of Object.keys(ALSO)) if (!out.some((r) => r[0] === k)) console.log('other name without a city: ' + k);
for (const L of Object.values(seen)) if (L.length === 1) L[0][5] = ''; // the region is kept only where one country has two cities of that name
for (const r of out) { while (r.length > 4 && (!r.at(-1) || (Array.isArray(r.at(-1)) && !r.at(-1).length))) r.pop(); if (Math.abs(r[3]) > 90 || Math.abs(r[2]) > 180 || !r[0]) throw new Error('bad row ' + r); }
fs.writeFileSync(new URL('data/cities.json', root), '[\n' + out.map((r) => JSON.stringify(r)).join(',\n') + '\n]\n');
console.log(`${out.filter((r) => r[2] != null).length} cities in ${new Set(out.map((r) => r[1])).size} countries, ${Math.round(fs.statSync(new URL('data/cities.json', root)).size / 1024)} KB; left out ${left.length}: ${left.join('; ')}`);
