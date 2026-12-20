// Builds data/endonyms.json for the "What it calls itself" quiz from tools/endonyms-list.mjs.
//   node tools/endonyms-build.mjs
// Checks: every id is a country in data/countries.json; non-Latin names have a Latin spelling; names in data/scripts.json
// (the Writing systems quiz) agree. Each name and meaning was checked against the country's English Wikipedia article
// (and Names of Georgia, Name of Hungary, Name of Switzerland, Etymology of Finland, Aotearoa, Names of the Maldives,
// Names of the Irish state) on 2026-12-20; Unicode CLDR 48 (Node's Intl.DisplayNames) agrees where it has the name.
import fs from 'node:fs';
import { ENDONYMS } from './endonyms-list.mjs';

const root = new URL('../', import.meta.url);
const C = JSON.parse(fs.readFileSync(new URL('data/countries.json', root), 'utf8'));
const S = JSON.parse(fs.readFileSync(new URL('data/scripts.json', root), 'utf8')).countries;
const latin = (t) => /^[\p{Script=Latin}\s\p{P}\p{M}'’ʾʻ-]+$/u.test(t);
const seen = new Set(), regions = {};
const items = ENDONYMS.map((e) => {
  const c = C.find((x) => x.id === e.id);
  if (!c || !c.country) throw new Error(`${e.id} is not a country`);
  if (seen.has(e.id)) throw new Error(`${e.id} twice`); seen.add(e.id);
  for (const f of e.forms) {
    if (!f.lang) throw new Error(`${e.id}: a name has no language`);
    if (!latin(f.t) && !f.rom) throw new Error(`${e.id}: ${f.t} needs a Latin spelling`);
    if (latin(f.t) && f.rom) throw new Error(`${e.id}: ${f.t} is already in Latin letters`);
  }
  const sc = S[e.id];
  if (sc && e.forms.some((f) => f.t === sc.t) && !e.forms.some((f) => f.t === sc.t && f.rom === sc.rom)) throw new Error(`${e.id}: spelling differs from scripts.json (${sc.rom})`);
  regions[c.region] = (regions[c.region] || 0) + 1;
  const show = e.show || (e.forms[0].rom || e.forms[0].t).split(' or ')[0];
  return { id: e.id, show, forms: e.forms, ...(e.mean && { mean: e.mean }), ...(e.note && { note: e.note }) };
});
const out = { source: 'Names: each country\'s English Wikipedia article and Unicode CLDR 48; meanings: Wikipedia (checked 2026-12-20).', items };
fs.writeFileSync(new URL('data/endonyms.json', root), JSON.stringify(out));
console.log(items.length, 'names', JSON.stringify(regions));
