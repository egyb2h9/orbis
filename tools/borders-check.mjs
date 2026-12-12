// Compare each country's listed land neighbours (data/countries.json, from mledoze) with the borders
// actually drawn on the globe (data/shapes.json). Two shapes count as neighbours if their outlines come
// within about 1 km of each other along a stretch of border (not just a corner touching at sea).
// Usage: node tools/borders-check.mjs
import fs from 'node:fs';
const S = JSON.parse(fs.readFileSync(new URL('../data/shapes.json', import.meta.url)));
const C = JSON.parse(fs.readFileSync(new URL('../data/countries.json', import.meta.url)));
const list = Array.isArray(C) ? C : C.countries || Object.values(C);
const Q = S.q;
const decode = (r) => { const a = []; let x = 0, y = 0; for (let i = 0; i < r.length; i += 2) { x += r[i]; y += r[i + 1]; a.push([x / Q, y / Q]); } return a; };
const owner = {};
for (const f of S.f) if (f.k && !f.p) (owner[f.k] ||= []).push(...f.r.map(decode));
for (const d of S.d || []) if (d.o) (owner[d.o] ||= []).push(...d.r.map(decode)); // UN reassignments (Crimea etc.)
// grid of points, 0.01° cells (≈1 km)
const cell = (p) => `${Math.round(p[0] * 100)},${Math.round(p[1] * 100)}`;
const grid = new Map();
for (const [k, rings] of Object.entries(owner)) for (const r of rings) for (const p of r) { const c = cell(p); let s = grid.get(c); if (!s) grid.set(c, (s = new Set())); s.add(k); }
const touch = {};
for (const s of grid.values()) if (s.size > 1) for (const a of s) for (const b of s) if (a !== b) { const t = (touch[a] ||= {}); t[b] = (t[b] || 0) + 1; }
const geo = (id) => Object.entries(touch[id] || {}).filter(([, n]) => n >= 3).map(([b]) => b);
const byId = Object.fromEntries(list.map((c) => [c.id, c]));
let diffs = 0;
for (const c of list) {
  if (!owner[c.id]) continue;
  const L = new Set((c.borders || []).filter((b) => owner[b])), G = new Set(geo(c.id));
  const onlyL = [...L].filter((b) => !G.has(b)), onlyG = [...G].filter((b) => !L.has(b));
  if (onlyL.length || onlyG.length) { diffs++; console.log(`${c.id} ${c.name}: listed only [${onlyL.map((b) => byId[b]?.name || b).join(', ')}]  drawn only [${onlyG.map((b) => (byId[b]?.name || b) + ':' + touch[c.id][b]).join(', ')}]`); }
}
console.log(diffs, 'countries differ');
