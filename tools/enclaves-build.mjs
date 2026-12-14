// Outlines of small colonial territories that CShapes and the older maps leave out, for eraFix (from: 'enclaves').
// Source: Natural Earth 1:10m admin-1 states and provinces (public domain), version 5.x.
// usage: node enclaves-build.mjs <folder with ne_10m_admin_1_states_provinces.shp>   -> enclaves.json
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { readShapefile } from './shp.mjs';

const Q = 100;
const encode = (pts) => { const d = []; pts.forEach(([x, y], i) => { if (i) { const [px, py] = pts[i - 1], n = Math.ceil(Math.max(Math.abs(x - px), Math.abs(y - py)) / 0.25); for (let k = 1; k < n; k++) d.push([px + ((x - px) * k) / n, py + ((y - py) * k) / n]); } d.push([x, y]); });
  const out = []; let lx = 0, ly = 0; d.forEach(([x, y], i) => { const qx = Math.round(x * Q), qy = Math.round(y * Q); if (i && qx === lx && qy === ly) return; out.push(i ? qx - lx : qx, i ? qy - ly : qy); lx = qx; ly = qy; });
  return out.length >= 6 ? out : null; };
const mean = (r) => [r.reduce((s, q) => s + q[0], 0) / r.length, r.reduce((s, q) => s + q[1], 0) / r.length];
const inBox = (r, b) => { const [x, y] = mean(r); return x > b[0] && y > b[1] && x < b[2] && y < b[3]; };
// name: [country, admin-1 name, box that picks the part]
const PICK = {
  Goa: ['IND', 'Goa', null],
  Daman: ['IND', 'Dadra and Nagar Haveli and Daman and Diu', [72.8, 20.35, 72.89, 20.5]],
  Diu: ['IND', 'Dadra and Nagar Haveli and Daman and Diu', [70.9, 20.65, 71.1, 20.8]],
  'Dadra and Nagar Haveli': ['IND', 'Dadra and Nagar Haveli and Daman and Diu', [72.89, 20.0, 73.2, 20.35]],
  Pondicherry: ['IND', 'Puducherry', [79.6, 11.8, 79.9, 12.05]],
  Karaikal: ['IND', 'Puducherry', [79.6, 10.75, 79.9, 11.0]],
  Yanam: ['IND', 'Puducherry', [82.1, 16.6, 82.35, 16.8]],
  Aden: ['YEM', '`Adan', null],
};
const ne = readShapefile(path.join(process.argv[2], 'ne_10m_admin_1_states_provinces'));
const u = [], f = [];
for (const [name, [a3, adm, box]] of Object.entries(PICK)) {
  const x = ne.find((x) => x.properties.adm0_a3 === a3 && x.properties.name.replace(/[\s\0]+$/, '') === adm); if (!x) throw new Error('missing ' + adm);
  const rings = x.geometry.coordinates.map((p) => p[0]).filter((r) => !box || inBox(r, box)).map(encode).filter(Boolean);
  if (!rings.length) throw new Error('nothing for ' + name);
  u.push({ id: name, name, src: 'ne1' }); f.push({ k: name, r: rings });
}
// Natural Earth draws Mahé about 45 km too far north (around 75.3°E, 12.05°N); its outline comes from OpenStreetMap below.
u.push({ id: 'Mahé', name: 'Mahé', src: 'osm' }); f.push({ k: 'Mahé', r: [] });
// Chandernagore is no longer its own district. NF 45-7 Calcutta (1955) draws no border, so this is the town's built-up
// area on the west bank of the Hooghly (the east bank, Jagatdal, was British); the enclave was 7.8 km² from 1816.
u.push({ id: 'Chandernagore', name: 'Chandernagore', src: 'hand' }); f.push({ k: 'Chandernagore', r: [encode([[88.364, 22.8808], [88.3899, 22.8808], [88.3898, 22.8732], [88.3823, 22.8663], [88.3761, 22.8593], [88.3733, 22.8511], [88.3739, 22.8435], [88.364, 22.8435], [88.364, 22.8808]])] });
// Leased territories and exclaves from OpenHistoricalMap (public domain), ohm-enclaves.json. Their outlines take in
// bays and sea, so they are cut to today's coastline (data/shapes.json) on a 0.01° grid, the precision of the maps.
const HERE = path.dirname(fileURLToPath(import.meta.url));
const ohm = JSON.parse(fs.readFileSync(path.join(HERE, 'ohm-enclaves.json'), 'utf8'));
const shapes = JSON.parse(fs.readFileSync(path.join(HERE, '..', 'data', 'shapes.json'), 'utf8'));
const decQ = (r, q) => { const o = []; let x = 0, y = 0; for (let i = 0; i < r.length; i += 2) { x += r[i]; y += r[i + 1]; o.push([x / q, y / q]); } return o; };
const inRing = (r, x, y) => { let c = false; for (let i = 0, k = r.length - 1; i < r.length; k = i++) { const [xi, yi] = r[i], [xk, yk] = r[k]; if (yi > y !== yk > y && x < ((xk - xi) * (y - yi)) / (yk - yi) + xi) c = !c; } return c; };
const boxOf = (r) => r.reduce((b, [x, y]) => [Math.min(b[0], x), Math.min(b[1], y), Math.max(b[2], x), Math.max(b[3], y)], [1e9, 1e9, -1e9, -1e9]);
const land = shapes.f.flatMap((f) => f.r.map((r) => { const d = decQ(r, shapes.q); return { d, b: boxOf(d) }; }));
const onLand = (x, y) => land.some(({ d, b }) => x >= b[0] && x <= b[2] && y >= b[1] && y <= b[3] && inRing(d, x, y));
const sarea = (r) => { let a = 0; for (let i = 0, k = r.length - 1; i < r.length; k = i++) a += r[k][0] * r[i][1] - r[i][0] * r[k][1]; return a / 2; }; // positive anticlockwise
const dpS = (pts, tol) => { if (pts.length < 3) return pts; let m = 0, at = 0; const [a, b] = [pts[0], pts[pts.length - 1]];
  for (let i = 1; i < pts.length - 1; i++) { const p = pts[i], dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1e-12, d = Math.abs(dx * (a[1] - p[1]) - dy * (a[0] - p[0])) / L; if (d > m) { m = d; at = i; } }
  return m <= tol ? [a, b] : [...dpS(pts.slice(0, at + 1), tol).slice(0, -1), ...dpS(pts.slice(at), tol)]; };
function clipToLand(rings) {
  const G = 0.01, ds = rings.map((r) => ({ d: r, b: boxOf(r) })), B = boxOf(rings.flat());
  const i0 = Math.floor(B[0] / G) - 1, j0 = Math.floor(B[1] / G) - 1, ni = Math.ceil(B[2] / G) - i0 + 2, nj = Math.ceil(B[3] / G) - j0 + 2;
  const on = new Uint8Array(ni * nj), at = (i, j) => (i < 0 || j < 0 || i >= ni || j >= nj ? 0 : on[j * ni + i]);
  for (let j = 0; j < nj; j++) for (let i = 0; i < ni; i++) { const x = (i0 + i + 0.5) * G, y = (j0 + j + 0.5) * G;
    if (ds.filter(({ d, b }) => x >= b[0] && x <= b[2] && y >= b[1] && y <= b[3] && inRing(d, x, y)).length % 2 && onLand(x, y)) on[j * ni + i] = 1; }
  const next = new Map(), K = (i, j) => i + ',' + j, add = (a, b) => { (next.get(K(...a)) || next.set(K(...a), []).get(K(...a))).push(b); };
  for (let j = 0; j < nj; j++) for (let i = 0; i < ni; i++) if (at(i, j)) {
    if (!at(i, j - 1)) add([i, j], [i + 1, j]); if (!at(i + 1, j)) add([i + 1, j], [i + 1, j + 1]);
    if (!at(i, j + 1)) add([i + 1, j + 1], [i, j + 1]); if (!at(i - 1, j)) add([i, j + 1], [i, j]); }
  const out = [];
  for (const [k0] of next) while (next.get(k0) && next.get(k0).length) { const loop = []; let k = k0;
    while (next.get(k) && next.get(k).length) { const [i, j] = k.split(',').map(Number); loop.push([(i0 + i) * G, (j0 + j) * G]); const n = next.get(k).pop(); k = K(...n); }
    if (sarea(loop) > 1.5 * G * G) { const h = loop.length >> 1, simp = [...dpS(loop.slice(0, h + 1), 0.007).slice(0, -1), ...dpS([...loop.slice(h), loop[0]], 0.007)]; if (simp.length >= 4) out.push(simp); } }
  return out;
}
const kmArea = (r) => { let a = 0; for (let i = 0, k = r.length - 1; i < r.length; k = i++) a += ((r[i][0] - r[k][0]) * Math.PI) / 180 * (2 + Math.sin((r[k][1] * Math.PI) / 180) + Math.sin((r[i][1] * Math.PI) / 180)); return Math.abs((a * 6371 * 6371) / 2); };
// Kwangchowan's land border on OpenHistoricalMap cuts across its north-east corner; kwangchowan.json has one traced from
// French maps of 1908 and 1933 (see its source note), with OpenHistoricalMap's sea border.
const KW = JSON.parse(fs.readFileSync(path.join(HERE, 'kwangchowan.json'), 'utf8'));
// Ifni on OpenHistoricalMap comes from a small overview map; ifni.json is traced from a 1954 US Army 1:250,000 sheet.
const IF = JSON.parse(fs.readFileSync(path.join(HERE, 'ifni.json'), 'utf8'));
// Portuguese India is traced from 1955 US Army 1:250,000 sheets (india-enclaves.json): Natural Earth has only the east end of
// Diu Island, draws Goa about 280 km² too small and shifts Dadra and Nagar Haveli's eastern border by up to 5 km.
const IN = JSON.parse(fs.readFileSync(path.join(HERE, 'india-enclaves.json'), 'utf8'));
for (const [k, t] of Object.entries(IN.units)) { const i = u.findIndex((x) => x.id === k); if (i < 0) throw new Error('no unit ' + k);
  const rs = t.clip ? clipToLand([...t.r, ...(t.holes || [])]) : [...t.r, ...(t.holes || [])];
  u[i].src = 'ams'; f[i].r = rs.map(encode).filter(Boolean);
  console.log(k, 'traced', Math.round(rs.reduce((s, r) => s + kmArea(r), 0) - 2 * (t.clip ? 0 : (t.holes || []).reduce((s, r) => s + kmArea(r), 0))), 'km² in', rs.length, 'rings'); }
// French India: Puducherry's four districts keep the borders of the French establishments, so their outlines come from
// OpenStreetMap (french-india-osm.json, ODbL): Natural Earth draws Pondicherry as one block and leaves out Bahour and the
// western pieces, and the 1955 US Army sheets show no readable border.
const FI = JSON.parse(fs.readFileSync(path.join(HERE, 'french-india-osm.json'), 'utf8'));
for (const [k, t] of Object.entries(FI.units)) { const i = u.findIndex((x) => x.id === k); if (i < 0) throw new Error('no unit ' + k);
  const rs = [...t.r, ...(t.holes || [])]; u[i].src = 'osm'; f[i].r = rs.map(encode).filter(Boolean);
  console.log(k, 'OSM', Math.round(t.r.reduce((s, r) => s + kmArea(r), 0) - (t.holes || []).reduce((s, r) => s + kmArea(r), 0)), 'km²,', f[i].r.length, 'of', rs.length, 'rings kept'); }
const TRACED = { Kwangchowan: [KW, 'kwmaps'], Ifni: [IF, 'ams'] };
for (const x of ohm.f) { if (TRACED[x.k]) { x.r = TRACED[x.k][0].r; x.relation = 'traced'; } const rs = clipToLand(x.r); u.push({ id: x.k, name: x.k, src: TRACED[x.k] ? TRACED[x.k][1] : 'ohm', relation: x.relation });
  f.push({ k: x.k, r: rs.map(encode).filter(Boolean) });
  console.log(x.k, 'OHM', Math.round(x.r.reduce((s, r) => s + kmArea(r), 0)), 'km², on land', Math.round(rs.reduce((s, r) => s + kmArea(r), 0)), 'km² in', rs.length, 'pieces'); }
fs.writeFileSync(path.join(path.dirname(fileURLToPath(import.meta.url)), 'enclaves.json'), JSON.stringify({ q: Q, u, f }));
console.log(u.map((x) => x.name).join(', '));
