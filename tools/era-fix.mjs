// Hand corrections for the approximate time periods (eraFix in history.mjs), applied after a map is built.
// build-eras.mjs calls applyEraFix for each older era. Run on its own, this patches the built files in ../data/eras/
// directly (the source downloads are not needed):   node era-fix.mjs
// Every step can be applied twice with the same result.
//   drop:  outlines to take off the map
//   merge: { from: into } – the first outline becomes part of the second
//   add:   { name: { from, parts: [{ unit, box? }], label, today, ...fields } } – a unit the source lacks, built from outlines on
//          the built map of another year (from); box [w, s, e, n] keeps only the rings centred inside it
//   fill:  { name: { from, unit, box?, into?, label, today, ...fields } } – like add, but keeps only the part of that outline
//          that is blank on this map (traced on a 0.05° grid), so it cannot overlap a neighbour; into: add it to an existing unit
//   move:  { name: [[lon, lat, newLon, newLat], ...] } – moves single outline points, to fix a coast drawn too coarsely
//   set:   { name: { name, ruler, status, note, kind, quiz, aliases } } – a ruler gives "Ruled by <ruler>"; ruler '' makes it independent
// A unit is chosen by its name, or by "name@ISO" (the present-day country holding most of its land) when two share a name.
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { eraFix } from './history.mjs';

const rad = Math.PI / 180;
const gcDist = (a, b) => { const s = Math.sin((b[1] - a[1]) * rad / 2) ** 2 + Math.cos(a[1] * rad) * Math.cos(b[1] * rad) * Math.sin((b[0] - a[0]) * rad / 2) ** 2; return 2 * Math.asin(Math.min(1, Math.sqrt(s))) / rad; };

const Q = 100;
const dec = (r) => { const a = []; let x = 0, y = 0; for (let i = 0; i < r.length; i += 2) { x += r[i]; y += r[i + 1]; a.push([x / Q, y / Q]); } return a; };
const mean = (p) => [p.reduce((s, q) => s + q[0], 0) / p.length, p.reduce((s, q) => s + q[1], 0) / p.length];
const ringKm2 = (p) => { // shoelace on the sinusoidal (equal-area) projection
  const q = p.map(([x, y]) => [x * Math.cos(y * rad), y]); let a = 0;
  for (let i = 0, j = q.length - 1; i < q.length; j = i++) a += q[j][0] * q[i][1] - q[i][0] * q[j][1];
  return (Math.abs(a) / 2) * 111.32 * 111.32;
};
const ERAS = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../data/eras');

const inRing = (p, x, y) => { let c = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) { const [xi, yi] = p[i], [xj, yj] = p[j]; if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) c = !c; } return c; };
const boxed = (rings) => rings.map((p) => { let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; for (const [x, y] of p) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); } return { p, x0, x1, y0, y1 }; });
const hit = (B, x, y) => B.some((b) => x >= b.x0 && x <= b.x1 && y >= b.y0 && y <= b.y1 && inRing(b.p, x, y));
function encode(pts) { // as build-eras encodeRing: long edges split every 0.25°, deltas of 1/Q degree
  const d = []; pts.forEach(([x, y], i) => { if (i) { const [px, py] = pts[i - 1], n = Math.ceil(Math.max(Math.abs(x - px), Math.abs(y - py)) / 0.25); for (let k = 1; k < n; k++) d.push([px + ((x - px) * k) / n, py + ((y - py) * k) / n]); } d.push([x, y]); });
  const out = []; let lx = 0, ly = 0;
  d.forEach(([x, y], i) => { const qx = Math.round(x * Q), qy = Math.round(y * Q); if (i && qx === lx && qy === ly) return; out.push(i ? qx - lx : qx, i ? qy - ly : qy); lx = qx; ly = qy; });
  return out.length >= 6 ? out : null;
}
function dp(pts, tol) { // Douglas-Peucker on an open line
  if (pts.length < 3) return pts; const [a, b] = [pts[0], pts[pts.length - 1]]; let m = 0, mi = 0;
  for (let i = 1; i < pts.length - 1; i++) { const [x, y] = pts[i], dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1e-9, dd = Math.abs(dy * x - dx * y + b[0] * a[1] - b[1] * a[0]) / L; if (dd > m) { m = dd; mi = i; } }
  return m > tol ? [...dp(pts.slice(0, mi + 1), tol).slice(0, -1), ...dp(pts.slice(mi), tol)] : [a, b];
}
// cells of a grid that are inside the source outline and blank on this map, traced into outer rings
function blankPart(srcRings, box, feats, overPeople, res = 0.05) {
  const S = boxed(srcRings), T = boxed(feats.filter((f) => !(overPeople && f.p)).flatMap((f) => f.r.map(dec)));
  let x0 = Math.min(...S.map((b) => b.x0)), x1 = Math.max(...S.map((b) => b.x1)), y0 = Math.min(...S.map((b) => b.y0)), y1 = Math.max(...S.map((b) => b.y1));
  if (box) { x0 = Math.max(x0, box[0]); y0 = Math.max(y0, box[1]); x1 = Math.min(x1, box[2]); y1 = Math.min(y1, box[3]); }
  const W = Math.ceil((x1 - x0) / res), H = Math.ceil((y1 - y0) / res), on = new Uint8Array(W * H); let km2 = 0;
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { const x = x0 + (i + 0.5) * res, y = y0 + (j + 0.5) * res; if (hit(S, x, y) && !hit(T, x, y)) { on[j * W + i] = 1; km2 += res * res * Math.cos(y * rad) * 111.32 * 111.32; } }
  const at = (i, j) => i >= 0 && j >= 0 && i < W && j < H && on[j * W + i];
  // directed boundary edges, filled cell on the left; chained into closed loops
  const next = new Map(), key = (i, j) => i + ',' + j;
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) if (at(i, j)) {
    if (!at(i, j - 1)) next.set(key(i, j), [i + 1, j]); if (!at(i + 1, j)) next.set(key(i + 1, j), [i + 1, j + 1]);
    if (!at(i, j + 1)) next.set(key(i + 1, j + 1), [i, j + 1]); if (!at(i - 1, j)) next.set(key(i, j + 1), [i, j]);
  }
  const rings = [];
  while (next.size) {
    const [k0] = next.keys(); let [i, j] = k0.split(',').map(Number); const loop = [];
    for (let k = k0; next.has(k); ) { const n = next.get(k); next.delete(k); loop.push([x0 + i * res, y0 + j * res]); [i, j] = n; k = key(i, j); }
    let a = 0; for (let p = 0, q = loop.length - 1; p < loop.length; q = p++) a += loop[q][0] * loop[p][1] - loop[p][0] * loop[q][1];
    if (a > 0 && a / 2 >= res * res * 12) { let far = 0; loop.forEach((p, n) => { if (Math.hypot(p[0] - loop[0][0], p[1] - loop[0][1]) > Math.hypot(loop[far][0] - loop[0][0], loop[far][1] - loop[0][1])) far = n; });
      const s = [...dp(loop.slice(0, far + 1), res * 0.75).slice(0, -1), ...dp([...loop.slice(far), loop[0]], res * 0.75)]; if (s.length >= 4) rings.push(s); } // outer rings only, no specks
  }
  return { rings, km2 };
}

export function applyEraFix(key, units, feats, problems = []) {
  const fx = eraFix[key]; if (!fx) return;
  const pick = (sel) => {
    const [nm, iso] = sel.split('@');
    const l = units.filter((u) => u.name === nm && (!iso || (u.today[0] && u.today[0][0] === iso)));
    if (l.length > 1) problems.push(`${key} eraFix: "${sel}" matches ${l.length} outlines`);
    return l.length === 1 ? l[0] : null;
  };
  const remove = (u) => { units.splice(units.indexOf(u), 1); for (let i = feats.length - 1; i >= 0; i--) if (feats[i].k === u.id) feats.splice(i, 1); };
  for (const sel of fx.drop || []) { const u = pick(sel); if (u) remove(u); }
  for (const [name, v] of Object.entries(fx.add || {})) {
    if (units.some((u) => u.name === name && u.borrowed)) continue;
    const src = JSON.parse(fs.readFileSync(path.join(ERAS, v.from + '.json'), 'utf8')), rings = []; let from0 = '', first = null;
    for (const p of v.parts) {
      const su = src.u.find((u) => u.name === p.unit); from0 = from0 || (su && su.src); first = first || su; if (!su) { problems.push(`${key} eraFix add ${name}: no ${p.unit} in ${v.from}`); continue; }
      for (const f of src.f) if (f.k === su.id) for (const r of f.r) { const c = mean(dec(r)); if (!p.box || (c[0] > p.box[0] && c[1] > p.box[1] && c[0] < p.box[2] && c[1] < p.box[3])) rings.push(r); }
    }
    if (!rings.length) continue;
    const id = key + '.add' + units.length, pts = rings.map(dec), { from, parts, ...rest } = v, label = v.label || first.label;
    const span = Math.max(...pts.flat().map((q) => gcDist(label, q)));
    feats.push({ k: id, r: rings });
    units.push({ id, kind: 'state', status: '', ruler: '', group: '', note: '', wiki: name.replace(/ /g, '_'), aliases: [], quiz: true, today: first.today, region: first.region, ...rest, label, name, src: from0 === 'cshapes' || !from0 ? 'cshapes' : from0, borrowed: v.from, area: Math.round(pts.reduce((s, p) => s + ringKm2(p), 0)), span: +span.toFixed(2) });
  }
  for (const [name, v] of Object.entries(fx.fill || {})) {
    const tgt = v.into ? units.find((u) => u.name === v.into || u.name === (fx.set || {})[v.into]?.name) : null; // set may already have renamed it
    if (v.into ? !tgt || (tgt.filled || []).includes(name) : units.some((u) => u.name === name && u.borrowed)) { if (v.into && !tgt) problems.push(`${key} eraFix fill: no ${v.into}`); continue; }
    const src = JSON.parse(fs.readFileSync(path.join(ERAS, v.from + '.json'), 'utf8')), su = src.u.find((u) => u.name === v.unit);
    if (!su) { problems.push(`${key} eraFix fill ${name}: no ${v.unit} in ${v.from}`); continue; }
    const { rings, km2 } = blankPart(src.f.filter((f) => f.k === su.id).flatMap((f) => f.r.map(dec)), v.box, feats, v.people);
    const enc = rings.map(encode).filter(Boolean); if (!enc.length) { problems.push(`${key} eraFix fill ${name}: nothing blank`); continue; }
    if (tgt) { feats.push({ k: tgt.id, r: enc }); tgt.area = Math.round(tgt.area + km2); (tgt.filled ||= []).push(name); continue; }
    const id = key + '.fill' + units.length, { from, unit, box, into, people, ...rest } = v, label = v.label || su.label;
    feats.push({ k: id, r: enc });
    units.push({ id, kind: 'state', status: '', ruler: '', group: '', note: '', wiki: name.replace(/ /g, '_'), aliases: [], quiz: false, today: su.today, region: su.region, ...rest, label, name, src: su.src || 'cshapes', borrowed: v.from, area: Math.round(km2), span: +Math.max(...rings.flat().map((q) => gcDist(label, q))).toFixed(2) });
  }
  for (const [from, into] of Object.entries(fx.merge || {})) {
    const a = pick(from), b = pick(into); if (!a) continue; if (!b) { problems.push(`${key} eraFix: merge target not found: ${into}`); continue; }
    for (const f of feats) if (f.k === a.id) f.k = b.id;
    const tot = a.area + b.area, share = {};
    for (const u of [a, b]) for (const [id, s] of u.today) share[id] = (share[id] || 0) + (s * u.area) / tot;
    b.today = Object.entries(share).map(([id, s]) => [id, +s.toFixed(3)]).filter(([, s]) => s >= 0.001).sort((p, q) => q[1] - p[1]);
    b.span = +Math.max(b.span, gcDist(b.label, a.label) + a.span).toFixed(2); b.area = tot;
    units.splice(units.indexOf(a), 1);
  }
  for (const [sel, moves] of Object.entries(fx.move || {})) {
    const u = pick(sel); if (!u) { problems.push(`${key} eraFix move: not found: ${sel}`); continue; }
    for (const [x0, y0, x1, y1] of moves) {
      const near = (p, x, y) => Math.abs(p[0] - x) < 0.006 && Math.abs(p[1] - y) < 0.006; let done = false;
      for (const f of feats) if (f.k === u.id) f.r = f.r.map((r) => {
        const p = dec(r); if (p.some((q) => near(q, x1, y1))) { done = true; return r; } // already moved
        const i = p.findIndex((q) => near(q, x0, y0)); if (i < 0) return r;
        p[i] = [x1, y1]; done = true; return encode(p) || r;
      });
      if (!done) problems.push(`${key} eraFix move: no point at ${x0},${y0} in ${sel}`);
    }
  }
  for (const [sel, v] of Object.entries(fx.set || {})) {
    const u = pick(sel) || (v.name ? pick(v.name) : null); // already renamed on an earlier run
    if (!u) { problems.push(`${key} eraFix: not found: ${sel}`); continue; }
    if (v.name) u.name = v.name;
    if (v.ruler !== undefined) { u.ruler = v.ruler; u.kind = v.ruler ? 'dep' : 'state'; u.status = v.ruler ? `Ruled by ${v.ruler}` : ''; }
    if (v.status !== undefined) { u.status = v.status; if (v.status && u.kind === 'state') u.kind = 'dep'; }
    if (v.kind) u.kind = v.kind;
    if (v.note !== undefined) u.note = v.note;
    if (v.quiz !== undefined) u.quiz = v.quiz;
    if (u.kind === 'people') { u.quiz = false; u.status = ''; u.ruler = ''; for (const f of feats) if (f.k === u.id) f.p = 1; }
    if (v.aliases) u.aliases = [...new Set([...(u.aliases || []), ...v.aliases])].filter((a) => !units.some((x) => x !== u && x.name === a));
    if (v.name) u.wiki = v.wiki || v.name.replace(/ \(.*\)$/, '').replace(/ /g, '_');
  }
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const dir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../data/eras'), problems = [];
  for (const key of Object.keys(eraFix)) {
    const file = path.join(dir, key + '.json'), j = JSON.parse(fs.readFileSync(file, 'utf8'));
    const n = j.u.length; applyEraFix(key, j.u, j.f, problems);
    fs.writeFileSync(file, JSON.stringify(j));
    console.log(`${key}: ${n} -> ${j.u.length} outlines, ${j.u.filter((u) => u.quiz).length} in the quiz`);
  }
  const idx = path.join(dir, '../eras.json'), list = JSON.parse(fs.readFileSync(idx, 'utf8'));
  for (const x of list) x.size = fs.statSync(path.join(dir, path.basename(x.file))).size;
  fs.writeFileSync(idx, JSON.stringify(list));
  console.log(problems.length ? 'PROBLEMS:\n' + problems.join('\n') : 'no problems');
}
