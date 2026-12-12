// Minimal reader for ESRI shapefiles (polygon .shp + .dbf), enough for the peoples maps.
// readShapefile(base) -> GeoJSON-like features [{ properties, geometry: {type:'MultiPolygon', coordinates} }]
import fs from 'fs';

function readDbf(buf, enc = 'utf8') {
  const n = buf.readUInt32LE(4), hlen = buf.readUInt16LE(8), rlen = buf.readUInt16LE(10);
  const fields = [];
  for (let o = 32; buf[o] !== 0x0d; o += 32) fields.push({ name: buf.toString('latin1', o, o + 11).replace(/\0.*$/, ''), type: String.fromCharCode(buf[o + 11]), len: buf[o + 16] });
  const td = new TextDecoder(enc);
  const rows = [];
  for (let i = 0; i < n; i++) {
    let o = hlen + i * rlen + 1; const r = {};
    for (const f of fields) { let v = td.decode(buf.subarray(o, o + f.len)).trim(); if (f.type === 'N' || f.type === 'F') v = v === '' ? null : +v; r[f.name] = v; o += f.len; }
    rows.push(r);
  }
  return rows;
}

// signed area (shapefile outer rings are clockwise => negative here)
const ringArea = (r) => { let a = 0; for (let i = 0, j = r.length - 1; i < r.length; j = i++) a += (r[i][0] - r[j][0]) * (r[j][1] + r[i][1]); return a / 2; };
const inRing = (r, x, y) => { let c = false; for (let i = 0, j = r.length - 1; i < r.length; j = i++) if ((r[i][1] > y) !== (r[j][1] > y) && x < ((r[j][0] - r[i][0]) * (y - r[i][1])) / (r[j][1] - r[i][1]) + r[i][0]) c = !c; return c; };

export function readShapefile(base, { project = null, enc = 'utf8' } = {}) {
  const shp = fs.readFileSync(base + '.shp');
  const props = readDbf(fs.readFileSync(base + '.dbf'), enc);
  const out = []; let o = 100, i = 0;
  while (o < shp.length) {
    const len = shp.readInt32BE(o + 4) * 2; const c = o + 8; const type = shp.readInt32LE(c);
    const p = props[i++];
    if (type === 5 || type === 15 || type === 25) {
      const nParts = shp.readInt32LE(c + 36), nPts = shp.readInt32LE(c + 40);
      const parts = []; for (let k = 0; k < nParts; k++) parts.push(shp.readInt32LE(c + 44 + k * 4));
      const pb = c + 44 + nParts * 4; const rings = [];
      for (let k = 0; k < nParts; k++) {
        const a = parts[k], b = k + 1 < nParts ? parts[k + 1] : nPts; const ring = [];
        for (let q = a; q < b; q++) { let x = shp.readDoubleLE(pb + q * 16), y = shp.readDoubleLE(pb + q * 16 + 8); if (project) [x, y] = project(x, y); ring.push([x, y]); }
        rings.push(ring);
      }
      // outer rings are clockwise in the source; holes go inside the outer ring that contains them
      const outers = [], holes = [];
      for (const r of rings) (ringArea(r) > 0 ? outers : holes).push(r);
      const polys = outers.map((r) => [r]);
      for (const h of holes) { const host = polys.find((pl) => inRing(pl[0], h[0][0], h[0][1])); if (host) host.push(h); else polys.push([h.slice().reverse()]); }
      out.push({ properties: p, geometry: { type: 'MultiPolygon', coordinates: polys } });
    } else out.push({ properties: p, geometry: null });
    o = c + len;
  }
  return out;
}

// inverse Albers equal-area conic on the GRS80 ellipsoid (EPSG:9822 formulas)
export function albersInverse({ lon0, lat0, lat1, lat2, a = 6378137, f = 1 / 298.257222101 }) {
  const r = Math.PI / 180, e2 = 2 * f - f * f, e = Math.sqrt(e2);
  const m = (p) => Math.cos(p) / Math.sqrt(1 - e2 * Math.sin(p) ** 2);
  const q = (p) => { const s = Math.sin(p); return (1 - e2) * (s / (1 - e2 * s * s) - (1 / (2 * e)) * Math.log((1 - e * s) / (1 + e * s))); };
  const m1 = m(lat1 * r), m2 = m(lat2 * r), q0 = q(lat0 * r), q1 = q(lat1 * r), q2 = q(lat2 * r);
  const n = (m1 * m1 - m2 * m2) / (q2 - q1), C = m1 * m1 + n * q1, rho0 = (a * Math.sqrt(C - n * q0)) / n;
  return (x, y) => {
    const rho = Math.sqrt(x * x + (rho0 - y) ** 2), th = Math.atan2(x, rho0 - y);
    const qq = (C - (rho * rho * n * n) / (a * a)) / n;
    let phi = Math.asin(qq / 2);
    for (let k = 0; k < 15; k++) { const s = Math.sin(phi); const d = ((1 - e2 * s * s) ** 2 / (2 * Math.cos(phi))) * (qq / (1 - e2) - s / (1 - e2 * s * s) + (1 / (2 * e)) * Math.log((1 - e * s) / (1 + e * s))); phi += d; if (Math.abs(d) < 1e-12) break; }
    return [lon0 + th / n / r, phi / r];
  };
}
