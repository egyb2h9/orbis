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
// Natural Earth draws Mahé about 45 km too far north (around 75.3°E, 12.05°N; the town is at 75.54°E, 11.70°N, Wikipedia),
// so like Chandernagore it is a small square around the town (Mahé is about 9 km²)
u.push({ id: 'Mahé', name: 'Mahé', src: 'hand' }); f.push({ k: 'Mahé', r: [encode([[75.53, 11.72], [75.56, 11.72], [75.56, 11.69], [75.53, 11.69], [75.53, 11.72]])] });
// Chandernagore is no longer its own district: a small square around the town (the enclave was 7.8 km² from 1816)
u.push({ id: 'Chandernagore', name: 'Chandernagore', src: 'hand' }); f.push({ k: 'Chandernagore', r: [encode([[88.36, 22.88], [88.39, 22.88], [88.39, 22.85], [88.36, 22.85], [88.36, 22.88]])] });
fs.writeFileSync(path.join(path.dirname(fileURLToPath(import.meta.url)), 'enclaves.json'), JSON.stringify({ q: Q, u, f }));
console.log(u.map((x) => x.name).join(', '));
