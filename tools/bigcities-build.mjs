// Builds data/bigcities.json for the "Biggest cities" quiz from tools/bigcities-list.mjs.
//   node tools/bigcities-build.mjs
// Checks: every id is a country; the city is not one of its capitals; no country twice.
import fs from 'node:fs';
import { BIGCITIES } from './bigcities-list.mjs';
const root = new URL('../', import.meta.url);
const C = JSON.parse(fs.readFileSync(new URL('data/countries.json', root), 'utf8'));
const seen = new Set(), regions = {};
for (const b of BIGCITIES) {
  const c = C.find((x) => x.id === b.id);
  if (!c || !c.country) throw new Error(`${b.id} is not a country`);
  if (seen.has(b.id)) throw new Error(`${b.id} twice`); seen.add(b.id);
  if (c.capitals.some((k) => k[0] === b.city)) throw new Error(`${b.id}: ${b.city} is a capital`);
  if (!b.city || !b.wiki || !b.pop || b.at.length !== 2) throw new Error(`${b.id}: missing a field`);
  regions[c.region] = (regions[c.region] || 0) + 1;
}
const out = { source: 'Which city is biggest: the "largest city" in each country\'s English Wikipedia infobox; populations: each city\'s Wikipedia article (checked 2026-12-21).', items: BIGCITIES };
fs.writeFileSync(new URL('data/bigcities.json', root), JSON.stringify(out));
console.log(BIGCITIES.length, 'cities', JSON.stringify(regions));
