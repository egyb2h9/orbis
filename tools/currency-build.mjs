// Builds data/currencies.json for the two currency quizzes from tools/currency-list.mjs.
//   node tools/currency-build.mjs
// Checks: every code has a Wikipedia name; every quiz unit (such as "forint") is in the name of one currency only, used by that country.
import fs from 'node:fs';
import { SOURCE, WIKI, DISPLAY, ALIAS, FIX, ALSO, NOTES, QUIZ } from './currency-list.mjs';
const root = new URL('../', import.meta.url);
const C = JSON.parse(fs.readFileSync(new URL('data/countries.json', root), 'utf8')).filter((c) => c.country);
const byId = {}, codes = {}, users = {};
for (const c of C) {
  byId[c.id] = FIX[c.id] || c.currencies.map((x) => x.code);
  for (const k of byId[c.id]) (users[k] ||= []).push(c.id);
  for (const x of c.currencies) if (!codes[x.code]) codes[x.code] = { sym: x.symbol, pn: x.name };
}
for (const k of Object.keys(users)) {
  if (!WIKI[k]) throw new Error('no Wikipedia name for ' + k);
  codes[k] ||= {}; codes[k].name = DISPLAY[k] || WIKI[k]; codes[k].wiki = WIKI[k]; codes[k].n = users[k].length;
  if (ALIAS[k]) codes[k].alias = ALIAS[k];
}
if (!codes.BND.sym) codes.BND.sym = '$';
const quiz = [], regions = {};
for (const [id, unit] of Object.entries(QUIZ)) {
  const c = C.find((x) => x.id === id); if (!c) throw new Error(id + ' is not a country');
  const has = (k) => (' ' + codes[k].name.toLowerCase().replace(/[()]/g, '') + ' ').includes(' ' + unit.toLowerCase() + ' '), mine = byId[id].filter(has);
  if (Object.keys(codes).filter(has).length !== 1) throw new Error(`${id}: another currency is also called ${unit}`);
  if (mine.length !== 1) throw new Error(`${id}: ${unit} is not one currency of its own`);
  quiz.push({ id, code: mine[0], unit }); regions[c.region] = (regions[c.region] || 0) + 1;
}
for (const id of Object.keys({ ...NOTES, ...ALSO, ...FIX })) if (!byId[id]) throw new Error(id + ' is not a country');
fs.writeFileSync(new URL('data/currencies.json', root), JSON.stringify({ source: SOURCE, codes, byId, also: ALSO, notes: NOTES, quiz }));
console.log(Object.keys(codes).length, 'currencies;', quiz.length, 'in the quiz', JSON.stringify(regions));
