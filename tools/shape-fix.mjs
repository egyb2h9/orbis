// Hand corrections to today's outlines (shapeFix in overrides.mjs), applied after build.mjs makes data/shapes.json.
// Run on its own, it patches data/shapes.json directly (the Natural Earth download is not needed):   node shape-fix.mjs
// Each entry is keyed by country code, or by "d:<key>" for a disputed-area outline drawn over it:
//   move:   [[lon, lat, newLon, newLat], ...]  – moves one outline point
//   insert: [[aLon, aLat, bLon, bLat, lon, lat], ...] – adds a point between neighbouring outline points A and B
//   ring:   [[west, south, east, north, points], ...] – replaces the outline ring inside the box
//   trace:  [[aLon, aLat, bLon, bLat, points], ...] – replaces everything between outline points A and B (in outline order)
//          points may also be the name of an outline in enclaves.json, then [first, last] of its points to follow, and more points after them
//   outline: name – the country's outline is this one from enclaves.json (areas-build.mjs)
//   hole:    name – this outline from enclaves.json is cut out of the country around it
// Mostly small notches that put a coastal capital on land: at 0.01° the outline can leave it just offshore.
// Applying it twice gives the same result.
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { shapeFix } from './overrides.mjs';
import { editRings } from './era-fix.mjs';

const dec = (r) => { const o = []; let x = 0, y = 0; for (let i = 0; i < r.length; i += 2) { x += r[i]; y += r[i + 1]; o.push([x / 100, y / 100]); } return o; };
const fine = (pts) => { const o = []; let x = 0, y = 0; for (const [a, b] of [...pts, pts[0]]) { const qx = Math.round(a * 1000), qy = Math.round(b * 1000); if (o.length && qx === x && qy === y) continue; o.push((qx - x) / 10, (qy - y) / 10); x = qx; y = qy; } return o; }; // to 0.001°, for places too small for 0.01°

const enclave = (name) => { const e = JSON.parse(fs.readFileSync(new URL('./enclaves.json', import.meta.url), 'utf8')); return e.f.filter((f) => f.k === name).flatMap((f) => f.r); };

export function applyShapeFix(shapes, problems = []) {
  for (const [key, fx] of Object.entries(shapeFix)) {
    const list = key.startsWith('d:') ? shapes.d.filter((d) => d.k === key.slice(2)) : shapes.f.filter((f) => f.k === key);
    const moves = fx.move || [], inserts = fx.insert || [], ok = { move: moves.map(() => false), insert: inserts.map(() => false) };
    for (const f of list) { const r = editRings(f.r || [], moves, inserts); f.r = r.rings; for (const t of ['move', 'insert']) r.done[t].forEach((d, n) => { if (d) ok[t][n] = true; }); }
    for (const [w, s, e, n, pts] of fx.ring || []) { let hit = false; for (const f of list) f.r = f.r.map((r) => { const p = dec(r), c = [0, 1].map((i) => p.reduce((t, q) => t + q[i], 0) / p.length); if (hit || c[0] < w || c[0] > e || c[1] < s || c[1] > n) return r; hit = true; return fine(pts); }); if (!hit) problems.push(`shapeFix ${key}: no ring in ${[w, s, e, n]}`); }
    if (fx.outline) for (const f of list) f.r = enclave(fx.outline);
    if (fx.hole) { const h = enclave(fx.hole), [x, y] = dec(h[0])[0]; const f = list.find((g) => g.r.some((r) => { const p = dec(r); let c = false; for (let i = 0, k = p.length - 1; i < p.length; k = i++) if (p[i][1] > y !== p[k][1] > y && x < ((p[k][0] - p[i][0]) * (y - p[i][1])) / (p[k][1] - p[i][1]) + p[i][0]) c = !c; return c; })); if (!f) problems.push(`shapeFix ${key}: ${fx.hole} is not inside it`); else for (const r of h) if (!f.r.some((q) => q.join() === r.join())) f.r.push(r); }
    for (const [ax, ay, bx, by, pts0, span, more] of fx.trace || []) { let hit = false; const pts = typeof pts0 === 'string' ? [...dec(enclave(pts0)[0]).slice(span[0], span[1] + 1), ...more] : pts0; for (const f of list) f.r = f.r.map((r) => { const p = dec(r), at = (x, y) => p.findIndex((q) => Math.abs(q[0] - x) < 0.0005 && Math.abs(q[1] - y) < 0.0005), a = at(ax, ay), b = at(bx, by); if (hit || a < 0 || b < a) return r; hit = true; return fine([...p.slice(0, a + 1), ...pts, ...p.slice(b, -1)]); }); if (!hit) problems.push(`shapeFix ${key}: no edge from ${[ax, ay]} to ${[bx, by]}`); }
    ok.move.forEach((d, n) => { if (!d) problems.push(`shapeFix ${key}: no point at ${moves[n].slice(0, 2)}`); });
    ok.insert.forEach((d, n) => { if (!d) problems.push(`shapeFix ${key}: no edge ${inserts[n].slice(0, 4)}`); });
  }
  return problems;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const file = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../data/shapes.json');
  const s = JSON.parse(fs.readFileSync(file, 'utf8')), problems = applyShapeFix(s);
  fs.writeFileSync(file, JSON.stringify(s));
  console.log(problems.length ? 'PROBLEMS:\n' + problems.join('\n') : 'no problems');
}
