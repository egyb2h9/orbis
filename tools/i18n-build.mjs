// Builds data/i18n/<lang>.json for the other interface languages.
// Country names: Unicode CLDR, via Node's built-in Intl.DisplayNames (Node with full ICU; CLDR 48 in Node 26).
// A few names are adjusted by hand (listed in FIX below) so they follow the same policy as the English names:
// no abbreviations, Palestine not "Palestinian Territories", Hong Kong and Macau without "SAR China",
// and the two Congos always told apart. Menus and questions come from tools/i18n-ui.mjs.
// Run: node tools/i18n-build.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { LANGS, UI } from './i18n-ui.mjs';
import { names as geoNames } from './i18n-names.mjs';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const raw = JSON.parse(fs.readFileSync(path.join(root, 'data/countries.json'), 'utf8'));
const LIST = Array.isArray(raw) ? raw : raw.DATA;
const LANGQ = JSON.parse(fs.readFileSync(path.join(root, 'data/languages.json'), 'utf8')).items;
const SKIP_LANG = new Set(['cmn', 'tgl']); // CLDR has only "Chinese" and "Filipino" for these, which is not quite what Orbis asks about
console.log('ICU', process.versions.icu, 'CLDR', process.versions.cldr);

const SHORT = new Set(['HK', 'MO', 'PS']); // CLDR's short form is the one Orbis uses in English too
const FIX = {
  es: { CG: 'República del Congo' },
  fr: { CD: 'République démocratique du Congo', CG: 'République du Congo' },
  pt: { CD: 'República Democrática do Congo' },
  sw: { CD: 'Jamhuri ya Kidemokrasia ya Kongo', CG: 'Jamhuri ya Kongo' },
  ha: { CG: 'Jamhuriyar Kongo', CZ: 'Jamhuriyar Cak', XK: 'Kosovo' },
  hi: { CD: 'कांगो लोकतांत्रिक गणराज्य', CG: 'कांगो गणराज्य', US: 'संयुक्त राज्य अमेरिका' },
  zh: { CD: '刚果民主共和国', CG: '刚果共和国' },
  ja: {},
  ar: { CD: 'جمهورية الكونغو الديمقراطية', CG: 'جمهورية الكونغو' },
};
const KEEP_BRACKETS = new Set(['SX']); // "Saint-Martin (partie néerlandaise)": the brackets tell the two halves apart
const stripBr = (s) => s.replace(/\s*[(（][^)）]*[)）]\s*/g, '').trim();
const parts = (s) => [...s.matchAll(/[(（]([^)）]+)[)）]/g)].map((m) => m[1].trim());

fs.mkdirSync(path.join(root, 'data/i18n'), { recursive: true });
LANGS.forEach((lang, li) => {
  const long = new Intl.DisplayNames([lang], { type: 'region', fallback: 'none' });
  const short = new Intl.DisplayNames([lang], { type: 'region', style: 'short', fallback: 'none' });
  const names = {}, alt = {};
  for (const c of LIST) {
    if (!c.iso2) continue;
    const L = long.of(c.iso2), S = short.of(c.iso2);
    if (!L) { console.warn(lang, c.iso2, 'has no CLDR name; English is used'); continue; }
    let n = FIX[lang][c.iso2] || (SHORT.has(c.iso2) ? S : L);
    if (!KEEP_BRACKETS.has(c.iso2) && !FIX[lang][c.iso2]) n = stripBr(n);
    names[c.id] = n;
    // other forms a player might type: CLDR long and short forms, with and without the brackets
    const more = new Set([L, S, stripBr(L), stripBr(S), ...(c.iso2 === 'MM' ? [...parts(L), ...parts(S)] : [])].filter((x) => x && x !== n && !/[.॰]/.test(x) && x.length > 1));
    if (more.size) alt[c.id] = [...more];
  }
  const taken = new Set(Object.values(names).map((x) => x.toLowerCase())); // an extra form must never be another place's name
  for (const id in alt) { alt[id] = alt[id].filter((x) => !taken.has(x.toLowerCase())); if (!alt[id].length) delete alt[id]; }
  const ui = {};
  for (const [k, row] of Object.entries(UI)) {
    if (row.length !== LANGS.length) throw new Error(`UI row "${k}" has ${row.length} entries`);
    if (row[li] != null) ui[k] = row[li]; // '' hides a word the language doesn't need
    const want = (k.match(/\{\d\}/g) || []).sort().join(), got = (String(row[li]).match(/\{\d\}/g) || []).sort().join();
    if (row[li] && want !== got) throw new Error(`${lang}: "${k}" placeholders ${got} != ${want}`);
  }
  // language names for the Languages quiz (CLDR, where it has one)
  const ln = new Intl.DisplayNames([lang], { type: 'language', fallback: 'none' }), langs = {};
  for (const x of LANGQ) { if (SKIP_LANG.has(x.id)) continue; let n; try { n = ln.of(x.id); } catch {} if (n && n !== x.id) langs[x.id] = n; }
  // places, animals and plants (tools/i18n-names.mjs)
  const g = geoNames(lang, Object.fromEntries(LIST.filter((c) => names[c.id]).map((c) => [c.name, names[c.id]])));
  if (g.odd.length) console.warn(lang, g.odd.join('\n'));
  const out = { lang, dir: lang === 'ar' ? 'rtl' : 'ltr', cldr: process.versions.cldr, names, alt, langs, geo: g.geo, geoAlt: g.alt, ui };
  fs.writeFileSync(path.join(root, `data/i18n/${lang}.json`), JSON.stringify(out));
  console.log(lang, Object.keys(names).length, 'names,', Object.keys(ui).length, 'interface texts,', Object.keys(g.geo).length, 'places, animals and plants');
});
