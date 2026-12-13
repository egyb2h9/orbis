// Hand corrections to today's outlines (shapeFix in overrides.mjs), applied after build.mjs makes data/shapes.json.
// Run on its own, it patches data/shapes.json directly (the Natural Earth download is not needed):   node shape-fix.mjs
// Each entry is keyed by country code, or by "d:<key>" for a disputed-area outline drawn over it:
//   move:   [[lon, lat, newLon, newLat], ...]  – moves one outline point
//   insert: [[aLon, aLat, bLon, bLat, lon, lat], ...] – adds a point between neighbouring outline points A and B
// Mostly small notches that put a coastal capital on land: at 0.01° the outline can leave it just offshore.
// Applying it twice gives the same result.
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { shapeFix } from './overrides.mjs';
import { editRings } from './era-fix.mjs';

export function applyShapeFix(shapes, problems = []) {
  for (const [key, fx] of Object.entries(shapeFix)) {
    const list = key.startsWith('d:') ? shapes.d.filter((d) => d.k === key.slice(2)) : shapes.f.filter((f) => f.k === key);
    const moves = fx.move || [], inserts = fx.insert || [], ok = { move: moves.map(() => false), insert: inserts.map(() => false) };
    for (const f of list) { const r = editRings(f.r || [], moves, inserts); f.r = r.rings; for (const t of ['move', 'insert']) r.done[t].forEach((d, n) => { if (d) ok[t][n] = true; }); }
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
