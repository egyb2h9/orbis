// Builds one map per time period into ../data/eras/, plus ../data/eras.json.
// Usage: node build-eras.mjs <download dir> [--report]
//   <download dir>/hist:    cshapes.geojson, iisystem.dat, hb_*.geojson (historical-basemaps)
//   <download dir>/clio:    cliopatria.geojson (Seshat Cliopatria)
//   <download dir>/driver:  Driver et al 1953 Ethnolinguistic territories of America.* (Perreault 2025)
//   <download dir>/murdock: Murdock_Map_2020.* (Nunn's digitised Murdock 1959 map)
// Older eras: states come from Cliopatria; peoples and nations from Driver (North America, 1492 and 1600),
// Murdock (Africa, 1815 and 1880), Native Land via historical-basemaps (Australia), and historical-basemaps
// elsewhere. Corrections and quiz lists are in history.mjs.
// Run build.mjs first: the present-day shapes are used to work out what each old unit is part of today.
import fs from 'fs';
import path from 'path';
import { eras, names as NAMES, capitalFix, capitalSpell, histAliases, capitals as CAPS, quizLists, oldFix } from './history.mjs';
import { readShapefile, albersInverse } from './shp.mjs';
import { applyEraFix } from './era-fix.mjs';

const [DL] = process.argv.slice(2);
const REPORT = process.argv.includes('--report');
const H = path.join(DL, 'hist');
const OUT = path.resolve('../data/eras');
fs.mkdirSync(OUT, { recursive: true });
const rd = (p) => JSON.parse(fs.readFileSync(p, 'utf8'));

// ---------- geometry helpers (same encoding as build.mjs) ----------
const Q = 100;
function encodeRing(ring) {
  const pts = [];
  for (let i = 0; i < ring.length; i++) {
    const [x, y] = ring[i];
    if (i) { const [px, py] = ring[i - 1]; const n = Math.ceil(Math.max(Math.abs(x - px), Math.abs(y - py)) / 0.25); for (let k = 1; k < n; k++) pts.push([px + ((x - px) * k) / n, py + ((y - py) * k) / n]); }
    pts.push([x, y]);
  }
  const out = []; let lx = 0, ly = 0, first = true;
  for (const [x, y] of pts) { const qx = Math.round(x * Q), qy = Math.round(y * Q); if (!first && qx === lx && qy === ly) continue; out.push(first ? qx : qx - lx, first ? qy : qy - ly); lx = qx; ly = qy; first = false; }
  return out.length >= 6 ? out : null;
}
const decode = (r) => { const a = []; let x = 0, y = 0; for (let i = 0; i < r.length; i += 2) { x += r[i]; y += r[i + 1]; a.push(x / Q, y / Q); } return a; };
const polysOf = (g) => (!g ? [] : g.type === 'Polygon' ? [g.coordinates] : g.type === 'MultiPolygon' ? g.coordinates : []);
const rad = Math.PI / 180;
const gcDist = (a, b) => { const s = Math.sin((b[1] - a[1]) * rad / 2) ** 2 + Math.cos(a[1] * rad) * Math.cos(b[1] * rad) * Math.sin((b[0] - a[0]) * rad / 2) ** 2; return 2 * Math.asin(Math.min(1, Math.sqrt(s))) / rad; };

// ---------- scanline rasters: per 0.05 degree row, the lon intervals inside a shape ----------
const STEP = 0.05, ROWS = Math.round(180 / STEP);
const rowLat = (r) => -90 + (r + 0.5) * STEP;
function rowsOf(flatRings) { // flatRings: arrays [x0,y0,x1,y1,...] (closed implicitly). Returns Map row -> [[a,b],...]
  const cross = new Map();
  for (const a of flatRings) {
    const n = a.length / 2;
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % n, x1 = a[i * 2], y1 = a[i * 2 + 1], x2 = a[j * 2], y2 = a[j * 2 + 1];
      if (y1 === y2) continue;
      const lo = Math.min(y1, y2), hi = Math.max(y1, y2);
      for (let r = Math.max(0, Math.ceil((lo + 90) / STEP - 0.5)); r < ROWS; r++) {
        const c = rowLat(r); if (c >= hi) break; if (c < lo) continue;
        const x = x1 + ((c - y1) * (x2 - x1)) / (y2 - y1);
        let l = cross.get(r); if (!l) cross.set(r, (l = [])); l.push(x);
      }
    }
  }
  const out = new Map();
  for (const [r, xs] of cross) { xs.sort((p, q) => p - q); const iv = []; for (let i = 0; i + 1 < xs.length; i += 2) if (xs[i + 1] > xs[i]) iv.push([xs[i], xs[i + 1]]); if (iv.length) out.set(r, iv); }
  return out;
}
const kmPerDegLat = 110.57, kmPerDegLon = (lat) => 111.32 * Math.cos(lat * rad);
function areaOf(rows) { let s = 0; for (const [r, iv] of rows) for (const [a, b] of iv) s += (b - a) * kmPerDegLon(rowLat(r)) * STEP * kmPerDegLat; return s; }
function subtract(iv, cut) { let res = iv; for (const [c0, c1] of cut) { const nx = []; for (const [a, b] of res) { if (c1 <= a || c0 >= b) nx.push([a, b]); else { if (c0 > a) nx.push([a, c0]); if (c1 < b) nx.push([c1, b]); } } res = nx; } return res; }

// ---------- present-day map, as rows tagged by country ----------
const present = rd('../data/shapes.json');
const presentC = Object.fromEntries(rd('../data/countries.json').map((c) => [c.id, c]));
const P = new Map(); // row -> [[a,b,id]]
{
  const byKey = {};
  for (const f of present.f) if (f.k) (byKey[f.k] ||= []).push(...f.r.map(decode));
  for (const [k, rings] of Object.entries(byKey)) for (const [r, iv] of rowsOf(rings)) { let l = P.get(r); if (!l) P.set(r, (l = [])); for (const [a, b] of iv) l.push([a, b, k]); }
  for (const d of present.d) if (d.o) {
    for (const [r, cut] of rowsOf(d.r.map(decode))) {
      const l = P.get(r) || []; const nx = [];
      for (const [a, b, k] of l) for (const [p, q] of subtract([[a, b]], cut)) nx.push([p, q, k]);
      for (const [a, b] of cut) nx.push([a, b, d.o]);
      P.set(r, nx);
    }
  }
}
function todayOf(rows, total) {
  const acc = {};
  for (const [r, iv] of rows) {
    const pl = P.get(r); if (!pl) continue; const w = kmPerDegLon(rowLat(r)) * STEP * kmPerDegLat;
    for (const [a, b] of iv) for (const [p, q, k] of pl) { const o = Math.min(b, q) - Math.max(a, p); if (o > 0) acc[k] = (acc[k] || 0) + o * w; }
  }
  const land = Object.values(acc).reduce((s, v) => s + v, 0) || 1;
  return Object.entries(acc).map(([k, v]) => [k, v / land, v]).filter(([, s, v]) => s >= 0.015 || v >= 20000).sort((a, b) => b[1] - a[1]).map(([k, s]) => [k, +s.toFixed(3)]);
}
// label: the midpoint of the widest interval, on the row through the middle of the biggest polygon
function labelOf(polyRows) {
  let best = null;
  for (const rows of polyRows) { const a = areaOf(rows); if (rows.size && (!best || a > best.a)) best = { a, rows }; }
  if (!best) return null;
  const rs = [...best.rows.keys()].sort((p, q) => p - q); let mid = 0, tot = 0;
  for (const r of rs) { const w = best.rows.get(r).reduce((s, [a, b]) => s + b - a, 0) * Math.cos(rowLat(r) * rad); mid += r * w; tot += w; }
  mid /= tot;
  const r = rs.reduce((p, q) => (Math.abs(q - mid) < Math.abs(p - mid) ? q : p));
  const [a, b] = best.rows.get(r).reduce((p, q) => (q[1] - q[0] > p[1] - p[0] ? q : p));
  return [+((a + b) / 2).toFixed(3), +rowLat(r).toFixed(3)];
}

// Douglas-Peucker, in degrees, for very detailed sources
function simplify(ring, tol) {
  if (!tol || ring.length < 8) return ring;
  const keep = new Uint8Array(ring.length); keep[0] = keep[ring.length - 1] = 1;
  const st = [[0, ring.length - 1]];
  while (st.length) {
    const [a, b] = st.pop(); const [ax, ay] = ring[a], [bx, by] = ring[b]; const dx = bx - ax, dy = by - ay, L = Math.hypot(dx, dy) || 1e-12;
    let md = 0, mi = -1;
    const closed = Math.hypot(dx, dy) < 1e-9; // a closed ring: measure from the shared end point instead
    for (let i = a + 1; i < b; i++) { const d = closed ? Math.hypot(ring[i][0] - ax, ring[i][1] - ay) : Math.abs(dy * ring[i][0] - dx * ring[i][1] + bx * ay - by * ax) / L; if (d > md) { md = d; mi = i; } }
    if (md > tol && mi > 0) { keep[mi] = 1; st.push([a, mi], [mi, b]); }
  }
  const out = ring.filter((_, i) => keep[i]);
  return out.length >= 4 ? out : ring;
}
// ---------- shared unit builder ----------
function buildUnit(id, polys, extra, tol = 0) {
  // polys: array of GeoJSON polygons (arrays of rings)
  const enc = []; const polyRows = []; const all = [];
  const tiny = (ring) => { if (!tol) return false; let a = 0; for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) a += (ring[j][0] + ring[i][0]) * (ring[j][1] - ring[i][1]); return Math.abs(a / 2) < (tol * 4) ** 2; };
  const bigPoly = polys.reduce((m, pl) => Math.max(m, pl[0].length), 0);
  for (const pl of polys) {
    if (polys.length > 1 && pl[0].length < bigPoly && tiny(pl[0])) continue; // drop specks of islands in detailed sources
    const flat = [];
    for (const ring of pl) { const e = encodeRing(simplify(ring, tol)); if (e) { enc.push(e); flat.push(decode(e)); } }
    if (flat.length) { const rws = rowsOf(flat); polyRows.push(rws); all.push(...flat); }
  }
  const rows = rowsOf(all);
  const area = areaOf(rows);
  let label = labelOf(polyRows);
  if (!label) { const a = all[0] || [0, 0]; let x = 0, y = 0; for (let i = 0; i < a.length; i += 2) { x += a[i]; y += a[i + 1]; } label = [+(x / (a.length / 2)).toFixed(3), +(y / (a.length / 2)).toFixed(3)]; }
  // span: farthest vertex from the label among the main polygons
  const big = Math.max(...polyRows.map(areaOf), 0); let span = 0;
  polys.forEach((pl, i) => { if (polyRows[i] && areaOf(polyRows[i]) >= big * 0.25) for (const pt of pl[0]) span = Math.max(span, gcDist(label, pt)); });
  const today = todayOf(rows, area);
  const dom = today[0] && presentC[today[0][0]];
  return { enc, rows, unit: { id, ...extra, area: Math.round(area), label, span: +Math.max(span, 0.15).toFixed(2), today, region: dom ? dom.region : '' } };
}

// ---------- CShapes eras ----------
const cs = rd(path.join(H, 'cshapes.geojson'));
const gw = {};
for (const l of fs.readFileSync(path.join(H, 'iisystem.dat'), 'latin1').split(/\r?\n/)) {
  const c = l.split('\t'); if (c.length < 5) continue;
  const d = (s) => { const [dd, mm, yy] = s.split(':'); return +yy * 10000 + +mm * 100 + +dd; };
  (gw[c[0]] ||= []).push([d(c[3]), d(c[4]) === 20171231 ? 99999999 : d(c[4])]);
}
const capRows = CAPS.trim().split('\n').map((l) => { const [cn, yr, cap] = l.split('|'); const [a, b] = yr.split('-').map(Number); return { cn, a, b, cap: cap || '' }; });
const nameRows = NAMES.trim().split('\n').map((l) => { const [cn, yr, name, status] = l.split('|'); const [a, b] = yr.split('-').map(Number); return { cn, a, b, name, status: status || '' }; });
const MON = ['', 'January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const dt = (p, s) => p[s + 'year'] * 10000 + p[s + 'month'] * 100 + p[s + 'day'];
const problems = [];
const index = [];

// ---------- older eras ----------
console.error('reading Cliopatria…');
const CLIO = rd(path.join(DL, 'clio', 'cliopatria.geojson')).features.filter((f) => f.properties.Type === 'POLITY' && f.geometry);
const life = {}; for (const f of CLIO) { const p = f.properties; const l = (life[p.Name] ||= [p.FromYear, p.ToYear]); l[0] = Math.min(l[0], p.FromYear); l[1] = Math.max(l[1], p.ToYear); }
const DRIVER = readShapefile(path.join(DL, 'driver', 'Driver et al 1953 Ethnolinguistic territories of America'), { project: albersInverse({ lon0: -96, lat0: 40, lat1: 20, lat2: 60 }) });
const MURDOCK = readShapefile(path.join(DL, 'murdock', 'Murdock_Map_2020'));
const hbGroups = (file) => {
  const groups = new Map();
  for (const f of rd(path.join(H, file + '.geojson')).features) {
    const p = f.properties; let nm = p.NAME ? String(p.NAME).trim() : ''; if (!nm) continue;
    nm = nm.replace(/^(.*), (The)$/, '$2 $1');
    const sub = p.SUBJECTO && p.SUBJECTO !== p.NAME && !/^null$/i.test(p.SUBJECTO) ? String(p.SUBJECTO).trim() : '';
    const key = nm + '|' + sub; let g = groups.get(key); if (!g) groups.set(key, (g = { nm, sub, polys: [] }));
    g.polys.push(...polysOf(f.geometry));
  }
  return [...groups.values()];
};
const inAus = ([x, y]) => x > 112 && x < 154.5 && y < -10 && y > -44.5;
const AUS = hbGroups('hb_1715').filter((g) => { const u = buildUnit('t', g.polys, {}).unit; return inAus(u.label) && !g.sub; });
const yearOf = (k) => (k.startsWith('bc') ? -+k.slice(2) : +k);
const fmtY = (y) => (y < 0 ? `${-y} BCE` : y < 1000 ? `${y} CE` : String(y));
const lifeText = (l) => `${l[0] <= -3400 ? 'before 3400 BCE' : 'about ' + fmtY(l[0])} to ${l[1] >= 2024 ? 'today' : fmtY(l[1])}`;
const title = (s) => s.toLowerCase().replace(/(^|[\s\-('’])(\p{L})/gu, (m, a, b) => a + b.toUpperCase());
function mergeRows(list) { // union of row maps -> row -> merged intervals
  const m = new Map();
  for (const rows of list) for (const [r, iv] of rows) { let l = m.get(r); if (!l) m.set(r, (l = [])); l.push(...iv); }
  for (const [r, l] of m) { l.sort((p, q) => p[0] - q[0]); const o = []; for (const iv of l) { const t = o[o.length - 1]; if (t && iv[0] <= t[1]) t[1] = Math.max(t[1], iv[1]); else o.push([...iv]); } m.set(r, o); }
  return m;
}
function overlapShare(rows, U) { let tot = 0, ov = 0; for (const [r, iv] of rows) { const w = Math.cos(rowLat(r) * rad); const ul = U.get(r) || []; for (const [a, b] of iv) { tot += (b - a) * w; for (const [p, q] of ul) { const o = Math.min(b, q) - Math.max(a, p); if (o > 0) ov += o * w; } } } return tot ? ov / tot : 0; }
const GENERIC_AL = new Set(['kingdom', 'empire', 'dynasty', 'state', 'states', 'city', 'emirate', 'sultanate', 'caliphate', 'khanate', 'republic', 'duchy', 'county', 'principality']);
function autoAliases(name) {
  const out = new Set();
  const base = name.replace(/\s*\(.*\)$/, '');
  if (base !== name) out.add(base);
  const strip = base.replace(/^(The )?(Kingdom|Empire|Grand Duchy|Duchy|County|Principality|Emirate|Sultanate|Caliphate|Khanate|Republic|Despotate|Margraviate|Lordship|Imamate|Khaganate|Tsardom) of (the )?/i, '').replace(/ (Empire|Kingdom|Dynasty|Caliphate|Sultanate|Khanate|Khaganate|Emirate|Confederation|Confederacy|City-States|Kingdoms)$/i, '');
  if (strip !== base) out.add(strip);
  return [...out].filter((a) => a.length >= 3 && !GENERIC_AL.has(a.toLowerCase()));
}

function buildOld(era, units, feats) {
  const Y = yearOf(era.key), fx = oldFix[era.key] || {};
  const drop = new Set(fx.drop || []), notes = fx.notes || {}, rename = fx.rename || {};
  let n = 0; const report = [];
  // 1. states from Cliopatria (leaf polities; "(X)" rows are groupings of their members)
  const useDriver = Y >= 1400 && Y <= 1650, useMurdock = Y >= 1800;
  const PEOPLE = /hunter|gatherer|farmer|nomad|pastoral|foraging|fishers|fichers|herders|peoples|cultures?\b|marine mammal|shellfish|cereal|tribes/i;
  const hb = hbGroups(era.file).map((g) => ({ g, b: buildUnit('t', g.polys, {}) }));
  const hbName = (nm) => (fx.hbRename || {})[nm] || nm;
  const rows = era.states === 'hb' ? [] : CLIO.filter((f) => f.properties.FromYear <= Y && Y <= f.properties.ToYear);
  const groupOf = {}; for (const f of rows) { const p = f.properties; if (p.MemberOf) groupOf[p.Name] = p.MemberOf.replace(/^\((.*)\)$/, '$1'); }
  // a group like "(Kingdom of France)" has a head of the same name: the others are its vassals.
  // A group without one, like "(Warring States China)", is a set of independent states.
  const heads = new Set(rows.map((f) => f.properties.Name).filter((nm) => !nm.startsWith('(') && Object.values(groupOf).includes(nm)));
  const COLONY = /^(British|English|Dutch|French|Portuguese|Danish|Spanish|Swedish) (colon|India|Gold Coast|Ceylon|Cape)|Colonies|Colonial Empire|East India Company/;
  const RULER = { British: 'Great Britain', English: 'England', Dutch: 'the Netherlands', French: 'France', Portuguese: 'Portugal', Danish: 'Denmark-Norway', Spanish: 'Spain', Swedish: 'Sweden' };
  const stateRows = [];
  for (const f of rows) {
    const p = f.properties; if (p.Name.startsWith('(') || drop.has(p.Name)) continue;
    const name = rename[p.Name] || p.Name; const g0 = groupOf[p.Name] && groupOf[p.Name] !== p.Name ? groupOf[p.Name] : '';
    const grp = g0 && rename[g0] ? rename[g0] : g0;
    const col = COLONY.test(p.Name) ? RULER[p.Name.split(' ')[0]] || '' : '';
    const vassal = g0 && heads.has(g0) && !(/ Empire$/.test(g0) && /^Kingdom of/.test(p.Name)); // a home kingdom is not part of its own colonial empire
    const ruler = col || (vassal ? grp : '');
    const id = `${era.key}.${n++}`;
    const { enc, rows: rr, unit } = buildUnit(id, polysOf(f.geometry), { name, kind: ruler ? 'dep' : 'state', status: col ? `Ruled by ${col}` : vassal ? `Part of the ${grp.replace(/^The /, '')}` : '', ruler, group: !vassal && !col && g0 ? grp : '', note: notes[p.Name] || '', life: lifeText(life[p.Name]), wiki: p.Wikipedia || '', src: 'clio' }, 0.01);
    units.push(unit); feats.push({ k: id, r: enc }); stateRows.push(rr);
  }
  // 1b. eras whose states all come from historical-basemaps (Cliopatria lumps colonies together there)
  const hbPeople = new Set();
  if (era.states === 'hb') for (const { g, b } of hb) {
    if (inAus(b.unit.label) && !g.sub) continue;
    if (PEOPLE.test(g.nm) || (fx.hbPeople || []).includes(g.nm)) { hbPeople.add(g); continue; }
    if ((fx.hbDrop || []).includes(g.nm)) continue;
    const id = `${era.key}.${n++}`;
    const { enc, rows: rr, unit } = buildUnit(id, g.polys, { name: hbName(g.nm), kind: g.sub ? 'dep' : 'state', status: g.sub ? `Ruled by ${g.sub}` : '', ruler: g.sub, note: notes[g.nm] || '', wiki: hbName(g.nm).replace(/ \(.*\)$/, '').replace(/ /g, '_'), src: 'hb' });
    units.push(unit); feats.push({ k: id, r: enc }); stateRows.push(rr);
  }
  // 2. states that Cliopatria lacks, from historical-basemaps (hand-picked in history.mjs)
  const keep = fx.hbStates || {};
  for (const { g, b } of hb) if (keep[g.nm] !== undefined) {
    const id = `${era.key}.${n++}`; const k = keep[g.nm];
    const { enc, rows: rr, unit } = buildUnit(id, g.polys, { name: k.name || g.nm, kind: k.ruler ? 'dep' : 'state', status: k.ruler ? `Ruled by ${k.ruler}` : '', ruler: k.ruler || '', note: k.note || '', wiki: k.wiki || (k.name || g.nm).replace(/ /g, '_'), src: 'hb' });
    units.push(unit); feats.push({ k: id, r: enc }); stateRows.push(rr);
  }
  for (const nm of Object.keys(keep)) if (!hb.some(({ g }) => g.nm === nm)) problems.push(`${era.key} hbStates name not found: ${nm}`);
  const S = mergeRows(stateRows);
  // 3. peoples and nations
  const peoples = [];
  const addPeople = (nm, polys, extra, tol) => peoples.push({ nm, polys, extra, tol });
  if (useDriver) for (const f of DRIVER) if (f.geometry && f.properties.Name) addPeople(f.properties.Name.replace(/ et al$/, ' and neighbours'), f.geometry.coordinates, { src: 'driver', lang: f.properties['Language f'] || '', alt: f.properties.Other || '' }, 0.035);
  if (useMurdock) for (const f of MURDOCK) if (f.geometry && f.properties.NAME && !/UNINHABIT|UNKNOWN|^\s*$/i.test(f.properties.NAME)) addPeople(title(f.properties.NAME), f.geometry.coordinates, { src: 'murdock' }, 0.02);
  if (Y <= 1815) for (const g of AUS) addPeople(g.nm, g.polys, { src: 'nl' }, 0.01);
  const hbDrop = new Set(fx.hbDrop || []);
  for (const { g, b } of hb) {
    if (keep[g.nm] !== undefined) continue;
    if (era.states === 'hb' && !hbPeople.has(g)) continue;
    const lab = b.unit.label, reg = b.unit.region, sh = overlapShare(b.rows, S);
    if (sh >= 0.4) continue; // a state Cliopatria already has
    let why = '';
    if (hbDrop.has(g.nm)) why = 'dropped (history.mjs)';
    else if (inAus(lab)) why = 'Australia: Native Land set used instead';
    else if (useMurdock && reg === 'Africa') why = 'Africa: Murdock used instead';
    else if (useDriver && lab[0] < -50 && lab[1] > 7) why = 'North America: Driver used instead';
    else if ((Y === 1492 || Y === 1600) && lab[0] < -30 && lab[0] > -120) why = 'South America: modern Native Land outline';
    report.push(`  ${(why ? 'x ' : '+ ').padEnd(2)}${g.nm}${g.sub ? ' <' + g.sub + '>' : ''} [${reg || '-'}] ${Math.round(b.unit.area / 1000)}k overlap ${sh.toFixed(2)}${why ? ' – ' + why : ''}`);
    if (!why) addPeople(hbName(g.nm), g.polys, { src: 'hb', note: (fx.peopleNotes || {})[g.nm] || '' }, 0);
  }
  let pk = 0, pd = 0;
  for (const p of peoples) {
    const id = `${era.key}.${n}`;
    const { enc, rows: rr, unit } = buildUnit(id, p.polys, { name: p.nm, kind: 'people', status: '', ruler: '', note: '', ...p.extra }, p.tol);
    if (overlapShare(rr, S) > 0.5 || !enc.length) { pd++; continue; }
    n++; pk++; units.push(unit); feats.push({ k: id, r: enc, p: 1 });
  }
  // quiz and accepted answers
  const quiz = new Set((quizLists[era.key] || '').split(';').map((x) => x.trim()).filter(Boolean));
  const names = new Set(units.map((u) => u.name));
  for (const q of quiz) if (!names.has(q)) problems.push(`${era.key} quiz name not found: ${q}`);
  const count = {};
  for (const u of units) { u.quiz = u.kind !== 'people' && quiz.has(u.name); u.aliases = u.kind === 'people' ? (u.alt ? u.alt.split(/[,;]/).map((x) => x.trim()).filter((x) => x.length >= 3) : []) : [...new Set([...(histAliases[u.name] || []), ...autoAliases(u.name), ...((fx.aliases || {})[u.name] || [])])]; for (const a of u.aliases) count[a.toLowerCase()] = (count[a.toLowerCase()] || 0) + 1; }
  for (const u of units) u.aliases = u.aliases.filter((a) => count[a.toLowerCase()] === 1 && !names.has(a));
  if (REPORT) {
    console.log(`\n=== ${era.key}: ${stateRows.length} states, ${pk} peoples kept, ${pd} peoples under states`);
    console.log('  states:', units.filter((u) => u.kind !== 'people').sort((a, b) => b.area - a.area).map((u) => `${u.quiz ? '*' : ''}${u.name} ${Math.round(u.area / 1000)}k`).join('; '));
    console.log(report.join('\n'));
  }
}

for (const era of eras) {
  const units = [], feats = [];
  if (era.src === 'cshapes') {
    const y = +era.key;
    let n = 0;
    for (const f of cs.features) {
      const p = f.properties; if (!(dt(p, 'gws') <= era.date && dt(p, 'gwe') >= era.date)) continue;
      let indep = (gw[p.gwcode] || []).some(([a, b]) => a <= era.date && b >= era.date);
      let row = null; for (const r of nameRows) if (r.cn === p.cntry_name && r.a <= y && y <= r.b) row = r;
      let name = row ? row.name : p.cntry_name, status = row ? row.status : '', note = '';
      let kind = null;
      if (status.startsWith('?')) { kind = 'unrec'; note = status.slice(1); status = ''; }
      else if (status.startsWith('!')) { indep = true; note = status.slice(1); status = ''; }
      else if (indep && status) { note = status; status = ''; }
      if (!indep && !status) { status = 'Dependent territory'; problems.push(`${y} ${p.cntry_name}: no status`); }
      if (/[(,]/.test(name) && !row) problems.push(`${y} ${p.cntry_name}: raw name`);
      let cap = capitalFix[`${p.cntry_name}|${y}`] || p.capname || '';
      cap = cap.replace(/ \(([^)]+)\)$/, (m, a) => (y >= 1966 && /Léopoldville/.test(a) ? '' : y < 1966 && /Kinshasa/.test(cap) ? '' : m));
      if (/^Kinshasa/.test(cap) && y < 1966) cap = 'Léopoldville';
      if (/^New Delhi/.test(cap)) cap = 'New Delhi';
      cap = capitalSpell[cap] || cap;
      for (const r of capRows) if (r.cn === p.cntry_name && r.a <= y && y <= r.b) cap = r.cap;
      const from = p.gwsyear === 1886 && p.gwsmonth === 1 && p.gwsday === 1 ? 'before 1886' : `${MON[p.gwsmonth]} ${p.gwsyear}`;
      const to = p.gweyear === 2019 && p.gwemonth === 12 ? 'after 2019' : `${MON[p.gwemonth]} ${p.gweyear}`;
      const id = `${era.key}.${n++}`;
      const { enc, unit } = buildUnit(id, polysOf(f.geometry), { name, kind: kind || (indep ? 'state' : 'dep'), status, note, capital: cap, from, to, cs: p.cntry_name });
      unit.quiz = true;
      units.push(unit); feats.push({ k: id, r: enc });
    }
  } else buildOld(era, units, feats);
  applyEraFix(era.key, units, feats, problems); // hand corrections (history.mjs eraFix), for dated and older maps alike
  // accepted answers
  if (era.src === 'cshapes') for (const u of units) {
    const al = new Set(histAliases[u.name] || []);
    const m = u.name.match(/^(.*?) \((.*)\)$/); if (m) { al.add(m[1].trim()); if (era.src === 'cshapes' && !/,/.test(m[2])) al.add(m[2]); }
    u.aliases = [...al].filter((a) => a.length >= 3 && !/^[A-Z]{2,4}$/.test(a));
  }
  const file = `${era.key}.json`;
  fs.writeFileSync(path.join(OUT, file), JSON.stringify({ q: Q, f: feats, u: units }));
  const sz = fs.statSync(path.join(OUT, file)).size;
  index.push({ key: era.key, label: era.label, when: era.when, blurb: era.blurb, approx: era.src === 'approx', states: era.src === 'approx' ? era.states || 'clio' : 'cshapes', file: 'data/eras/' + file, size: sz });
  console.log(era.key, 'units', units.length, 'quiz', units.filter((u) => u.quiz).length, (sz / 1e6).toFixed(2), 'MB');
}
fs.writeFileSync(path.resolve('../data/eras.json'), JSON.stringify(index));
console.log(problems.length ? 'PROBLEMS:\n' + problems.join('\n') : 'no problems');
