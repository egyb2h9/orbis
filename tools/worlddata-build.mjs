// Builds data/worlddata.json from World Bank World Development Indicators (CC BY 4.0).
// 1. Download each indicator's latest values into a folder:
//      https://api.worldbank.org/v2/country/all/indicator/<CODE>?format=json&per_page=20000&mrnev=1
//    saved as <CODE>.json
// 2. node tools/worlddata-build.mjs <that folder>
// Only real countries and territories that Orbis shows are kept (regional totals are dropped), and any figure
// older than OLDEST is left out rather than shown as if it were current.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dir = process.argv[2];
if (!dir) throw new Error('usage: node tools/worlddata-build.mjs <folder of World Bank JSON downloads>');
const OLDEST = 2015;
const RENAME = { XKX: 'UNK' }; // World Bank code → Orbis id (Kosovo)

// key, World Bank code, label, short question word, unit shown after the number, decimals, and a plain description
export const INDICATORS = [
  { k: 'pop', code: 'SP.POP.TOTL', name: 'Population', more: 'more people', unit: '', dp: 0, about: 'How many people live there.' },
  { k: 'dens', code: 'EN.POP.DNST', name: 'People per km²', more: 'more people per square kilometre', unit: ' per km²', dp: 0, about: 'Population density: people per square kilometre of land.' },
  { k: 'life', code: 'SP.DYN.LE00.IN', name: 'Life expectancy', more: 'a higher life expectancy', unit: ' years', dp: 1, about: 'How many years a baby born now would live on average, if today’s death rates stayed the same.' },
  { k: 'kids', code: 'SP.DYN.TFRT.IN', name: 'Children per woman', more: 'more children per woman', unit: '', dp: 1, about: 'Fertility rate: the average number of children a woman would have in her lifetime at today’s rates.' },
  { k: 'old', code: 'SP.POP.65UP.TO.ZS', name: 'Aged 65 and over', more: 'a larger share of people aged 65 or over', unit: '%', dp: 1, about: 'The share of the population aged 65 or over.' },
  { k: 'urban', code: 'SP.URB.TOTL.IN.ZS', name: 'Living in cities and towns', more: 'a larger share of people living in cities and towns', unit: '%', dp: 0, about: 'The share of people living in urban areas, as each country defines them.' },
  { k: 'power', code: 'EG.ELC.ACCS.ZS', name: 'Access to electricity', more: 'a larger share of people with electricity', unit: '%', dp: 0, about: 'The share of people with access to electricity.' },
  { k: 'net', code: 'IT.NET.USER.ZS', name: 'Using the internet', more: 'a larger share of people using the internet', unit: '%', dp: 0, about: 'The share of people who used the internet in the last three months.' },
  { k: 'forest', code: 'AG.LND.FRST.ZS', name: 'Forest cover', more: 'more of its land covered by forest', unit: '%', dp: 0, about: 'The share of land area covered by forest.' },
];

const C = JSON.parse(fs.readFileSync(path.join(root, 'data', 'countries.json'), 'utf8'));
const ids = new Set((Array.isArray(C) ? C : Object.values(C)).map((c) => c.id));
const values = {}, report = [];
for (const ind of INDICATORS) {
  const j = JSON.parse(fs.readFileSync(path.join(dir, ind.code + '.json'), 'utf8'));
  const rows = j[1] || []; let kept = 0, old = 0;
  for (const r of rows) {
    const id = RENAME[r.countryiso3code] || r.countryiso3code;
    if (!ids.has(id) || r.value == null) continue;
    if (+r.date < OLDEST) { old++; continue; }
    const v = Number(r.value); if (!Number.isFinite(v)) continue;
    (values[id] ||= {})[ind.k] = [+v.toFixed(ind.dp === 0 && v > 1000 ? 0 : 3), +r.date];
    kept++;
  }
  report.push(`${ind.k}: ${kept} places${old ? `, ${old} too old and left out` : ''}`);
}
const out = { source: 'World Bank, World Development Indicators', licence: 'CC BY 4.0', url: 'https://data.worldbank.org/', retrieved: new Date().toISOString().slice(0, 10),
  indicators: INDICATORS.map(({ code, ...rest }) => ({ ...rest, code })), values };
fs.writeFileSync(path.join(root, 'data', 'worlddata.json'), JSON.stringify(out));
console.log(report.join('\n') + `\n${Object.keys(values).length} places written to data/worlddata.json`);
