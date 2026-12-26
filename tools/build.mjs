// Builds the game's data files from the source datasets.
// Usage: node build.mjs <dir with Natural Earth geojson> <World Bank pop.json> <imagery dir>
import fs from 'fs';
import path from 'path';
import * as O from './overrides.mjs';
import { applyShapeFix } from './shape-fix.mjs';
import { disputes as DISPUTES, settled as SETTLED } from './disputes.mjs';
import { facts as FACTS } from './funfacts.mjs';
// remove every match, again and again until none is left (one pass can leave a new match behind)
const stripAll = (s, re) => { let p; do { p = s; s = s.replace(re, ''); } while (s !== p); return s; };

const [NE, WB, IMG] = process.argv.slice(2);
const OUT = path.resolve('../data');
const VEN = path.resolve('../vendor');
fs.mkdirSync(OUT, { recursive: true });
fs.mkdirSync(VEN, { recursive: true });
const rd = (p) => JSON.parse(fs.readFileSync(p, 'utf8'));

const wc = rd('node_modules/world-countries/countries.json');
const byA3 = Object.fromEntries(wc.map((c) => [c.cca3, c]));
const ne = rd(path.join(NE, 'ne_10m_admin_0_countries.geojson'));
const neDisp = rd(path.join(NE, 'ne_10m_admin_0_disputed_areas.geojson'));
const wbRows = rd(WB)[1];
const wbPop = {};
for (const r of wbRows) if (r.value) wbPop[r.countryiso3code === 'XKX' ? 'UNK' : r.countryiso3code] = [r.value, +r.date];

// ---------- geometry ----------
const Q = 100; // 0.01 degree grid
function encodeRing(ring) {
  // densify long segments (linear in lon/lat, as the source data is drawn)
  const pts = [];
  for (let i = 0; i < ring.length; i++) {
    const [x, y] = ring[i];
    if (i) {
      const [px, py] = ring[i - 1];
      const n = Math.ceil(Math.max(Math.abs(x - px), Math.abs(y - py)) / 0.25);
      for (let k = 1; k < n; k++) pts.push([px + ((x - px) * k) / n, py + ((y - py) * k) / n]);
    }
    pts.push([x, y]);
  }
  const out = [];
  let lx = 0, ly = 0, first = true;
  for (const [x, y] of pts) {
    const qx = Math.round(x * Q), qy = Math.round(y * Q);
    if (!first && qx === lx && qy === ly) continue;
    out.push(first ? qx : qx - lx, first ? qy : qy - ly);
    lx = qx; ly = qy; first = false;
  }
  return out.length >= 6 ? out : null;
}
const polysOf = (g) => (g.type === 'Polygon' ? [g.coordinates] : g.coordinates);
const ringArea = (r) => { let a = 0; for (let i = 0, j = r.length - 1; i < r.length; j = i++) a += (r[j][0] + r[i][0]) * (r[j][1] - r[i][1]); return Math.abs(a / 2); };
const rad = Math.PI / 180;
const gcDist = (a, b) => {
  const s = Math.sin((b[1] - a[1]) * rad / 2) ** 2 + Math.cos(a[1] * rad) * Math.cos(b[1] * rad) * Math.sin((b[0] - a[0]) * rad / 2) ** 2;
  return 2 * Math.asin(Math.min(1, Math.sqrt(s))) / rad;
};

const features = [];
const geoInfo = {}; // per owner: label point, view span
const unmatched = [];
for (const f of ne.features) {
  const p = f.properties;
  let key = p.ISO_A3_EH !== '-99' ? p.ISO_A3_EH : p.ADM0_A3;
  if (key in O.neFeatureOwner) key = O.neFeatureOwner[key];
  else if (!byA3[key]) { unmatched.push(`${p.ADM0_A3} ${p.NAME}`); key = null; }
  const rings = [];
  for (const poly of polysOf(f.geometry)) for (const r of poly) { const e = encodeRing(r); if (e) rings.push(e); }
  features.push({ k: key, r: rings });
  if (!key) continue;
  // the "home" feature of a country (not breakaway pieces) gives the label point
  const isHome = p.ISO_A3_EH === key || (key === 'UNK');
  const polys = polysOf(f.geometry).map((pl) => ({ pl, a: ringArea(pl[0]) })).sort((a, b) => b.a - a.a);
  if ((isHome && !(geoInfo[key] && geoInfo[key].home && geoInfo[key].area > polys[0].a)) || !geoInfo[key]) {
    const label = [p.LABEL_X, p.LABEL_Y];
    // view span: farthest vertex (from label point) among the main polygons
    let span = 0;
    for (const { pl, a } of polys) {
      if (a < polys[0].a * 0.25) break;
      for (const pt of pl[0]) span = Math.max(span, gcDist(label, pt));
    }
    geoInfo[key] = { label, span, sov: p.SOVEREIGNT, type: p.TYPE, home: isHome, area: polys[0].a };
  }
}

const disputed = [];
const dmatch = (m, p) => m.name === p.NAME && (!m.note || (p.NOTE_BRK || '').includes(m.note));
const dinfo = Object.fromEntries(DISPUTES.map(({ match, ...d }) => [d.key, { ...d, generic: false }]));
const usedKeys = new Set();
for (const f of neDisp.features) {
  const p = f.properties;
  const cur = DISPUTES.find((d) => d.match.some((m) => dmatch(m, p)));
  let dk = cur ? cur.key : null;
  const isSettled = !cur && SETTLED.some((m) => dmatch(m, p));
  if (!dk && !isSettled && /Claimed|Leased|claimed/.test(p.NOTE_BRK || '')) {
    dk = 'g' + disputed.length;
    const note = p.NOTE_BRK.replace(/Admin\.? [Bb]y/g, 'Administered by').replace(/Self admin\./, 'Self-administered').replace(/; /g, '. ').replace(/\.\./g, '.');
    dinfo[dk] = { key: dk, title: 'Disputed area', countries: [], text: note.endsWith('.') ? note : note + '.', un: '', map: 'Shown as administered, outlined with dashes.', generic: true };
  }
  if (dk) usedKeys.add(dk);
  const re = O.disputedReassign.find((d) => d.name === p.NAME && (!d.note || (p.NOTE_BRK || '').includes(d.note)));
  const rings = [];
  for (const poly of polysOf(f.geometry)) for (const r of poly) { const e = encodeRing(r); if (e) rings.push(e); }
  if (isSettled && !re) continue;
  disputed.push({ n: p.NAME, o: re ? re.owner : null, k: dk, r: rings });
}
const reassigned = disputed.filter((d) => d.o).map((d) => d.n);

// ---------- countries ----------
const playableOwners = new Set(features.map((f) => f.k).filter(Boolean));
const countries = [];
for (const c of wc) {
  const k = c.cca3;
  const isCountry = c.unMember && k !== 'VAT' || O.extraCountries.includes(k);
  if ((!playableOwners.has(k) && !isCountry) || k === 'IOT') continue; // territories with no shape of their own (Chagos is shown as Mauritius)
  const g = k === 'MCO' ? { ...geoInfo[k], label: [7.42, 43.738] } : geoInfo[k] || { label: [c.latlng[1], c.latlng[0]], span: 0.2 };
  const pop = wbPop[k] ? { v: wbPop[k][0], y: wbPop[k][1], s: 'World Bank' } : O.population[k] ? { v: O.population[k][0], y: O.population[k][1], s: O.population[k][2] } : null;
  const caps = O.capitals[k] || (c.capital || []).map((n) => [O.capitalNames[n] || n, '']);
  const curr = O.currencies[k] || Object.entries(c.currencies || {}).map(([code, v]) => ({ code, name: v.name, symbol: v.symbol }));
  const idd = c.idd && c.idd.root ? (c.idd.suffixes && c.idd.suffixes.length === 1 ? c.idd.root + c.idd.suffixes[0] : c.idd.root) : '';
  let st = O.status[k] || (c.unMember ? 'UN member state' : null);
  if (!st) st = g.sov && g.sov !== c.name.common ? `Territory of ${g.sov}` : 'Territory';
  const alts = new Set();
  for (const s of [c.name.common, c.name.official, O.displayName[k], ...(c.altSpellings || [])]) if (s && s.length > 3 && !/^[A-Z]{2,3}$/.test(s)) alts.add(s);
  countries.push({
    id: k, iso2: c.cca2, name: O.displayName[k] || c.name.common, official: O.official[k] || c.name.official, flagNote: O.flagNote[k] || '',
    country: isCountry, status: st,
    region: c.region, subregion: O.subregion[k] || c.subregion,
    capitals: caps,
    pop, area: O.area[k] ? O.area[k][0] : c.area, areaNote: O.area[k] ? O.area[k][1] : '',
    languages: O.languages[k] || Object.values(c.languages || {}),
    currencies: curr,
    borders: O.borders[k] || c.borders || [], landlocked: !!c.landlocked,
    demonym: O.demonyms[k] || (c.demonyms && c.demonyms.eng ? c.demonyms.eng.m : ''),
    tld: (c.tld || [])[0] || '', calling: O.calling[k] || idd,
    names: [...alts], aliases: O.aliases[k] || [],
    label: g.label.map((v) => +v.toFixed(3)), span: +Math.max(g.span, 0.15).toFixed(2),
    shape: playableOwners.has(k), facts: FACTS[k] || [],
    disputes: DISPUTES.filter((d) => d.countries.includes(k) && usedKeys.has(d.key) || d.countries.includes(k) && !d.match.length).map((d) => d.key),
  });
}

// ---------- flags ----------
const flags = {};
for (const c of countries) {
  const f = `node_modules/svg-country-flags/svg/${c.iso2.toLowerCase()}.svg`;
  if (fs.existsSync(f)) flags[c.id] = stripAll(fs.readFileSync(f, 'utf8').replace(/<\?xml[^>]*>\s*/, ''), /<!--[\s\S]*?-->/g).trim();
}

fs.writeFileSync(path.join(OUT, 'countries.json'), JSON.stringify(countries));
const shapesOut = { q: Q, f: features, d: disputed };
for (const p of applyShapeFix(shapesOut)) console.warn('shape fix:', p); // hand corrections, overrides.mjs shapeFix
fs.writeFileSync(path.join(OUT, 'shapes.json'), JSON.stringify(shapesOut));
fs.writeFileSync(path.join(OUT, 'flags.json'), JSON.stringify(flags));
fs.writeFileSync(path.join(OUT, 'disputes.json'), JSON.stringify(Object.fromEntries(Object.entries(dinfo).filter(([k]) => usedKeys.has(k)))));
console.log('curated disputes without a polygon:', DISPUTES.filter((d) => !usedKeys.has(d.key)).map((d) => d.key).join(' ') || 'none');
console.log('generic disputes:', Object.values(dinfo).filter((d) => d.generic && usedKeys.has(d.key)).map((d) => d.text).join(' | '));
fs.copyFileSync(path.join(IMG, 'earth-blue-marble.jpg'), path.join(OUT, 'earth.jpg'));
fs.copyFileSync(path.join(IMG, 'earth-water.png'), path.join(OUT, 'water.png'));
fs.copyFileSync(path.join(IMG, 'earth-topology.png'), path.join(OUT, 'topo.png'));
// then run tools/three-min.mjs (vendor/three.min.js) and tools/light-maps.ps1 (the small first pictures of the globe)

const pool = countries.filter((c) => c.country);
console.log('records', countries.length, 'game countries', pool.length, 'territories', countries.length - pool.length);
console.log('no flag:', countries.filter((c) => !flags[c.id]).map((c) => c.id).join(' '));
console.log('no shape:', countries.filter((c) => !c.shape).map((c) => c.id).join(' '));
console.log('countries without facts:', countries.filter((c) => c.country && !c.facts.length).map((c) => c.id).join(' ') || 'none');
console.log('no pop:', countries.filter((c) => !c.pop).map((c) => c.id).join(' '));
console.log('unmatched NE:', unmatched.join(', ') || 'none');
console.log('reassigned disputed:', reassigned.join(', '));
for (const f of fs.readdirSync(OUT)) console.log(f, (fs.statSync(path.join(OUT, f)).size / 1e6).toFixed(2), 'MB');
