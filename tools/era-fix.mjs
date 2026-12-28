// Hand corrections for the approximate time periods (eraFix in history.mjs), applied after a map is built.
// build-eras.mjs calls applyEraFix for each older era. Run on its own, this patches the built files in ../data/eras/
// directly (the source downloads are not needed):   node era-fix.mjs
// Every step can be applied twice with the same result.
//   drop:  outlines to take off the map
//   merge: { from: into } – the first outline becomes part of the second
//   add:   { name: { from, parts: [{ unit, box? }], label, today, ...fields } } – a unit the source lacks, built from outlines on
//          the built map of another year (from); late: true adds it after split; box [w, s, e, n] keeps only the rings centred inside it
//   fill:  { name: { from, unit, box?, into?, label, today, ...fields } } – like add, but keeps only the part of that outline
//          that is blank on this map (traced on a 0.05° grid), so it cannot overlap a neighbour; into: add it to an existing unit
//   move:  { name: [[lon, lat, newLon, newLat], ...] } – moves single outline points, to fix a coast drawn too coarsely
//   insert:{ name: [[aLon, aLat, bLon, bLat, lon, lat], ...] } – adds a point between neighbouring outline points A and B,
//          a small notch that puts a coastal capital on land (the 0.01° outline can leave it just offshore)
//   add and fill also take from: 'enclaves' (small colonies from Natural Earth admin-1, enclaves.json) or 'now' (today's map, data/shapes.json; unit is then a country code, as 'FRA'), and add takes
//   into, like fill
//   split: { name: { unit, box, from?, parts?, ...fields } } – the rings of unit centred inside box become a unit of their own;
//          with from and parts (as in add) they are replaced by those outlines; with into they join that existing unit.
//          A unit left with no rings is removed.
//   isles: [[country, into, box?], ...] – every ring of that country on today's map (3 km² or more, centred in the box) that is still blank here
//          joins the unit called into: small islands the source leaves out. into '*': the unit with the nearest land of the same country today;
//          into null: these stay blank. country '*': every country. Entries are used in order.
//   cede:  { name: { unit, into, line, start, end, corner } } – land of unit beyond a border line (enclaves.json l) goes to its neighbour into. start: the outline point
//          both share where the line begins; end: the point of unit where it reaches the sea; corner: the other end of the border they shared before
//   cut:   { name: { unit, lat, box } } – the part of unit that lies in the box and south of that latitude comes off the map (before anything is added)
//   coast: { name: { unit, from, to, via } } – the stretch of unit's outline between two of its points (the shorter way round) is redrawn through the points via
//   parallel: { north, south, lat } – the border between two neighbours becomes this line of latitude
//   front: [names] – their outlines go first, so a click inside an enclave finds it rather than the state drawn around it
//   set:   { name: { name, ruler, status, note, kind, quiz, aliases, label, region, src, life, undated, recount, area } } – a ruler gives "Ruled by <ruler>"; ruler '' makes it independent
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
// a built map as { u, f }; 'now' is today's map, whose outlines are named by country code
const loadMap = (from) => {
  if (from === 'enclaves') return JSON.parse(fs.readFileSync(path.join(path.dirname(fileURLToPath(import.meta.url)), 'enclaves.json'), 'utf8')); // enclaves-build.mjs
  if (from !== 'now') return JSON.parse(fs.readFileSync(path.join(ERAS, from + '.json'), 'utf8'));
  const s = JSON.parse(fs.readFileSync(path.join(ERAS, '../shapes.json'), 'utf8')), ids = [...new Set(s.f.map((f) => f.k))];
  const C = Object.fromEntries(JSON.parse(fs.readFileSync(path.join(ERAS, '../countries.json'), 'utf8')).map((c) => [c.id, c]));
  return { f: s.f, u: ids.map((id) => ({ id, name: id, today: [[id, 1]], src: 'ne', label: C[id] ? C[id].label : null, region: C[id] ? C[id].region : '' })) };
};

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
const near = (p, x, y) => Math.abs(p[0] - x) < 0.006 && Math.abs(p[1] - y) < 0.006;
// moves and inserts on a list of encoded rings; returns the new list and which edits found their place
export function editRings(rings, moves = [], inserts = []) {
  const done = { move: moves.map(() => false), insert: inserts.map(() => false) };
  const out = rings.map((r) => {
    const p = dec(r); let changed = false;
    moves.forEach(([x0, y0, x1, y1], n) => {
      if (p.some((q) => near(q, x1, y1)) && !p.some((q) => near(q, x0, y0))) { done.move[n] = true; return; } // already moved
      const i = p.findIndex((q) => near(q, x0, y0)); if (i < 0) return;
      p[i] = [x1, y1]; done.move[n] = changed = true;
    });
    inserts.forEach(([ax, ay, bx, by, x, y], n) => {
      for (let i = 0; i < p.length; i++) {
        const j = (i + 1) % p.length, k = (i + 2) % p.length;
        if (near(p[i], ax, ay) && near(p[j], x, y) && near(p[k], bx, by) || near(p[i], bx, by) && near(p[j], x, y) && near(p[k], ax, ay)) { done.insert[n] = true; return; } // already there
        if (near(p[i], ax, ay) && near(p[j], bx, by) || near(p[i], bx, by) && near(p[j], ax, ay)) { p.splice(i + 1, 0, [x, y]); done.insert[n] = changed = true; return; }
      }
    });
    return changed ? encode(p) || r : r;
  });
  return { rings: out, done };
}
// which present-day countries hold a set of rings: points on a grid laid over them, looked up on today's map
let NOWB = null;
function todayOf(rings, km2, fallback) {
  if (!NOWB) { const s = JSON.parse(fs.readFileSync(path.join(ERAS, '../shapes.json'), 'utf8')); NOWB = s.f.flatMap((f) => boxed(f.r.map(dec)).map((b) => ({ ...b, k: f.k }))); }
  const B = boxed(rings), res = Math.max(0.01, Math.min(0.1, Math.sqrt(km2) / 111 / 25)), w = {};
  const x0 = Math.min(...B.map((b) => b.x0)), x1 = Math.max(...B.map((b) => b.x1)), y0 = Math.min(...B.map((b) => b.y0)), y1 = Math.max(...B.map((b) => b.y1));
  for (let y = y0 + res / 2; y < y1; y += res) for (let x = x0 + res / 2; x < x1; x += res) if (hit(B, x, y)) {
    const n = NOWB.find((b) => x >= b.x0 && x <= b.x1 && y >= b.y0 && y <= b.y1 && inRing(b.p, x, y)); if (n) w[n.k] = (w[n.k] || 0) + Math.cos(y * rad);
  }
  const tot = Object.values(w).reduce((s, v) => s + v, 0);
  return tot ? Object.entries(w).map(([k, v]) => [k, v / tot]) : fallback;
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
  // a piece of another outline joins unit u: area, and the share of each present-day country, weighted by area
  const absorb = (u, km2, today) => {
    const tot = u.area + km2, share = {};
    for (const [id, s] of u.today) share[id] = (share[id] || 0) + (s * u.area) / tot;
    for (const [id, s] of today || []) share[id] = (share[id] || 0) + (s * km2) / tot;
    u.today = Object.entries(share).map(([id, s]) => [id, +s.toFixed(3)]).filter(([, s]) => s >= 0.001).sort((p, q) => q[1] - p[1]);
    u.area = Math.round(tot);
  };
  const remove = (u) => { units.splice(units.indexOf(u), 1); for (let i = feats.length - 1; i >= 0; i--) if (feats[i].k === u.id) feats.splice(i, 1); };
  // give: a source outline (never one added below) joins another outline, or gets its right name, before anything is added under the old name
  for (const [name, v] of Object.entries(fx.give || {})) {
    const u = units.find((x) => x.name === name && !x.borrowed); if (!u) continue; // done on an earlier run
    if (v.name) { u.name = v.name; u.status = v.status; u.note = v.note; u.capital = v.capital; u.wiki = v.name.replace(/ /g, '_'); continue; }
    const t = pick(v.into); if (!t) { problems.push(`${key} eraFix give: no ${v.into}`); continue; }
    for (const f of feats) if (f.k === u.id) f.k = t.id;
    absorb(t, u.area, u.today); units.splice(units.indexOf(u), 1);
  }
  for (const sel of fx.drop || []) { const u = pick(sel); if (u) remove(u); }
  for (const [name, v] of Object.entries(fx.cut || {})) {
    const u = pick(v.unit); if (!u) { problems.push(`${key} eraFix cut ${name}: no ${v.unit}`); continue; } if ((u.filled || []).includes('cut ' + name)) continue;
    const [w, s, e, n] = v.box, inside = (x, y) => x > w && x < e && y > s && y < n; let done = 0;
    for (const f of feats) if (f.k === u.id) f.r = f.r.flatMap((r) => {
      const p = dec(r); if (near(p[0], ...p[p.length - 1])) p.pop(); if (p.every(([x, y]) => inside(x, y) && y < v.lat)) { done++; return []; }
      const walk = [], cuts = []; p.forEach((a, i) => { const b = p[(i + 1) % p.length]; walk.push(a); if (a[1] > v.lat !== b[1] > v.lat) { const c = [a[0] + ((b[0] - a[0]) * (v.lat - a[1])) / (b[1] - a[1]), v.lat]; if (inside(...c)) { walk.push(c); cuts.push(walk.length - 1); } } });
      if (!cuts.length) return [r]; if (cuts.length !== 2) { problems.push(`${key} eraFix cut ${name}: the line crosses the outline ${cuts.length} times`); return [r]; }
      const one = walk.slice(cuts[0], cuts[1] + 1), two = [...walk.slice(cuts[1]), ...walk.slice(0, cuts[0] + 1)], keep = inside(...one[1]) && one[1][1] < v.lat ? two : one; done++; return [encode([...keep, keep[0]])];
    });
    if (!done) problems.push(`${key} eraFix cut ${name}: nothing there`); (u.filled ||= []).push('cut ' + name);
  }
  for (const [name, v] of Object.entries(fx.coast || {})) {
    const u = pick(v.unit); if (!u) { problems.push(`${key} eraFix coast ${name}: no ${v.unit}`); continue; } if ((u.filled || []).includes('coast ' + name)) continue;
    let done = 0;
    for (const f of feats) if (f.k === u.id) f.r = f.r.map((r) => {
      const p = dec(r); if (near(p[0], ...p[p.length - 1])) p.pop(); const n = p.length, a = p.findIndex((q) => near(q, ...v.from)), b = p.findIndex((q) => near(q, ...v.to)); if (a < 0 || b < 0) return r;
      const fwd = (b - a + n) % n <= n / 2, [s, e] = fwd ? [a, b] : [b, a], keep = []; for (let k = e; ; k = (k + 1) % n) { keep.push(p[k]); if (k === s) break; }
      const all = [...keep, ...(fwd ? v.via : [...v.via].reverse())]; done++; return encode([...all, all[0]]);
    });
    if (done !== 1) problems.push(`${key} eraFix coast ${name}: ${done} outlines have both points`); (u.filled ||= []).push('coast ' + name);
  }
  const addAll = (late) => {
  for (const [name, v] of Object.entries(fx.add || {})) {
    if (!!v.late !== late) continue;
    const into = v.into ? units.find((u) => u.name === v.into || u.name === (fx.set || {})[v.into]?.name) : null;
    if (v.into && !into) { problems.push(`${key} eraFix add: no ${v.into}`); continue; }
    if (into ? (into.filled || []).includes(name) : units.some((u) => u.name === name && u.borrowed)) continue;
    const src = loadMap(v.from), rings = [], share = {}; let from0 = '', first = null;
    for (const p of v.parts) {
      const su = src.u.find((u) => u.name === p.unit); from0 = from0 || (su && su.src); first = first || su; if (!su) { problems.push(`${key} eraFix add ${name}: no ${p.unit} in ${v.from}`); continue; }
      for (const f of src.f) if (f.k === su.id) for (const r of f.r) { const c = mean(dec(r)); if (!p.box || (c[0] > p.box[0] && c[1] > p.box[1] && c[0] < p.box[2] && c[1] < p.box[3])) { rings.push(r); share[su.id] = (share[su.id] || 0) + ringKm2(dec(r)); } }
    }
    if (!rings.length) { problems.push(`${key} eraFix add ${name}: no outline found`); continue; }
    if (v.from === 'now' && v.parts.length > 1 && !v.today) { const t = Object.values(share).reduce((s, x) => s + x, 0); first = { ...first, today: Object.entries(share).map(([id, s]) => [id, +(s / t).toFixed(3)]).filter(([, s]) => s >= 0.001).sort((p, q) => q[1] - p[1]) }; }
    if (into) { feats.push({ k: into.id, r: rings }); const km2 = rings.map(dec).reduce((s, p) => s + ringKm2(p), 0); absorb(into, km2, v.today || todayOf(rings.map(dec), km2, first.today)); (into.filled ||= []).push(name); continue; }
    const id = key + '.add' + units.length, pts = rings.map(dec), { from, parts, late: _, ...rest } = v, label = v.label || first.label;
    const span = Math.max(...pts.flat().map((q) => gcDist(label, q)));
    feats.push({ k: id, r: rings });
    units.push({ id, kind: 'state', status: '', ruler: '', group: '', note: '', wiki: name.replace(/ /g, '_'), aliases: [], quiz: true, today: first.today, region: first.region, ...rest, label, name, src: from0 === 'cshapes' || !from0 ? 'cshapes' : from0, borrowed: v.from, area: ((a) => (a < 10 ? +a.toFixed(2) : Math.round(a)))(pts.reduce((s, p) => s + ringKm2(p), 0)), span: +span.toFixed(2) });
  }
  };
  addAll(false);
  for (const [name, v] of Object.entries(fx.fill || {})) {
    const tgt = v.into ? units.find((u) => u.name === v.into || u.name === (fx.set || {})[v.into]?.name) : null; // set may already have renamed it
    if (v.into ? !tgt || (tgt.filled || []).includes(name) : units.some((u) => u.name === name && u.borrowed)) { if (v.into && !tgt) problems.push(`${key} eraFix fill: no ${v.into}`); continue; }
    const src = loadMap(v.from), su = src.u.find((u) => u.name === v.unit);
    if (!su) { problems.push(`${key} eraFix fill ${name}: no ${v.unit} in ${v.from}`); continue; }
    const { rings, km2 } = blankPart(src.f.filter((f) => f.k === su.id).flatMap((f) => f.r.map(dec)), v.box, feats, v.people);
    const enc = rings.map(encode).filter(Boolean); if (!enc.length) { problems.push(`${key} eraFix fill ${name}: nothing blank`); continue; }
    if (tgt) { feats.push({ k: tgt.id, r: enc }); absorb(tgt, km2, v.today || todayOf(rings, km2, su.today)); (tgt.filled ||= []).push(name); continue; }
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
  for (const [name, v] of Object.entries(fx.split || {})) {
    if (v.into ? !units.some((u) => u.name === v.unit) || units.some((u) => (u.filled || []).includes('split ' + name)) : units.some((u) => u.name === name)) continue; // done on an earlier run
    const su = pick(v.unit); if (!su) { problems.push(`${key} eraFix split ${name}: no ${v.unit}`); continue; }
    const { unit, box, from, parts, into, ...rest } = v, inBox = (r) => { const c = mean(dec(r)); return c[0] > box[0] && c[1] > box[1] && c[0] < box[2] && c[1] < box[3]; };
    let rings = feats.filter((f) => f.k === su.id).flatMap((f) => f.r.filter(inBox)); if (!rings.length) { problems.push(`${key} eraFix split ${name}: nothing in the box`); continue; }
    for (const f of feats) if (f.k === su.id) f.r = f.r.filter((r) => !inBox(r));
    for (let i = feats.length - 1; i >= 0; i--) if (feats[i].k === su.id && !feats[i].r.length) feats.splice(i, 1);
    if (parts) { const src = loadMap(from); rings = [];
      for (const p of parts) { const pu = src.u.find((u) => u.name === p.unit); if (!pu) { problems.push(`${key} eraFix split ${name}: no ${p.unit} in ${from}`); continue; }
        for (const f of src.f) if (f.k === pu.id) for (const r of f.r) { const c = mean(dec(r)); if (!p.box || (c[0] > p.box[0] && c[1] > p.box[1] && c[0] < p.box[2] && c[1] < p.box[3])) rings.push(r); } } }
    const pts = rings.map(dec), km2 = pts.reduce((s, p) => s + ringKm2(p), 0), label = v.label || mean(pts.flat()), id = key + '.split' + units.length;
    const rest0 = feats.filter((f) => f.k === su.id).flatMap((f) => f.r.map(dec)); su.area = Math.round(rest0.reduce((s, p) => s + ringKm2(p), 0));
    if (km2 > su.area * 0.01) su.today = todayOf(rest0, su.area, su.today).map(([k, s]) => [k, +s.toFixed(3)]).filter(([, s]) => s >= 0.001).sort((p, q) => q[1] - p[1]);
    const tgt = into && pick(into); if (into && !tgt) { problems.push(`${key} eraFix split ${name}: no ${into}`); continue; }
    feats.push({ k: tgt ? tgt.id : id, r: rings });
    if (!feats.some((f) => f.k === su.id)) units.splice(units.indexOf(su), 1);
    if (tgt) { tgt.area = Math.round(tgt.area + km2); (tgt.filled ||= []).push('split ' + name); continue; }
    units.push({ ...su, id, kind: 'state', status: '', ruler: '', note: '', aliases: [], quiz: false, life: undefined, from: undefined, to: undefined, cs: undefined, capital: undefined, filled: undefined, borrowed: undefined, wiki: name.replace(/ /g, '_'), ...rest, name, label,
      area: Math.round(km2), span: +Math.max(...pts.flat().map((q) => gcDist(label, q))).toFixed(2), today: todayOf(pts, km2, su.today).map(([k, s]) => [k, +s.toFixed(3)]).filter(([, s]) => s >= 0.001) });
  }
  addAll(true); // late: after split, so that places added later leave the ids of the split units as they were
  for (const [name, v] of Object.entries(fx.cede || {})) {
    const a = pick(v.unit), b = pick(v.into); if (!a || !b) { problems.push(`${key} eraFix cede ${name}: no ${v.unit} or ${v.into}`); continue; }
    if ((b.filled || []).includes('cede ' + name)) continue;
    const find = (u, pts) => { for (const f of feats) if (f.k === u.id) for (let i = 0; i < f.r.length; i++) { const p = dec(f.r[i]); if (near(p[0], ...p[p.length - 1])) p.pop(); const at = pts.map((q) => p.findIndex((o) => near(o, ...q))); if (at.every((n) => n >= 0)) return { f, i, p, at }; } return null; };
    const A = find(a, [v.start, v.corner, v.end]), B = find(b, [v.start, v.corner]); if (!A || !B) { problems.push(`${key} eraFix cede ${name}: outline points not found`); continue; }
    const arc = (p, i, j) => { const o = []; for (let k = i; ; k = (k + 1) % p.length) { o.push(p[k]); if (k === j) return o; } }; // from i forwards to j
    let cut = arc(A.p, A.at[0], A.at[2]), keep = arc(A.p, A.at[2], A.at[0]); if (!cut.includes(A.p[A.at[1]])) [cut, keep] = [keep.reverse(), cut.reverse()]; // cut: start, corner, end; keep: end round to start
    const line = loadMap('enclaves').l[v.line].slice(1, -1), corner = cut.indexOf(A.p[A.at[1]]), old = cut.slice(1, corner);
    let rest = arc(B.p, B.at[1], B.at[0]); if (rest.some((q) => old.some((o) => near(o, ...q)))) rest = arc(B.p, B.at[0], B.at[1]).reverse(); // corner round to start, away from the old border
    const shut = (p) => encode([...p, p[0]]);
    A.f.r[A.i] = shut([...keep, ...line]); B.f.r[B.i] = shut([...rest, ...line, ...cut.slice(corner + 1).reverse()]); (b.filled ||= []).push('cede ' + name);
  }
  if (fx.parallel) {
    const { north, south, lat } = fx.parallel, a = pick(north), b = pick(south);
    if (!a || !b) problems.push(`${key} eraFix parallel: no ${north} or ${south}`);
    else if (!(a.filled || []).includes('parallel')) {
      const open = (r) => { const p = dec(r); if (near(p[0], ...p[p.length - 1])) p.pop(); return p; }, ringsOf = (u) => feats.filter((f) => f.k === u.id).flatMap((f) => f.r.map(open)), big = (l) => l.reduce((m, p) => (ringKm2(p) > ringKm2(m) ? p : m));
      const A = ringsOf(a), B = ringsOf(b), P = big(A), S = big(B), shared = (p, q) => p.map((v) => q.some((w) => near(v, ...w)));
      const outer = (p, on) => { const n = p.length, i = on.findIndex((s, k) => s && !on[(k + 1) % n]); const o = []; for (let k = i; ; k = (k + 1) % n) { o.push(p[k]); if (o.length > 1 && on[k]) return o; } }; // from one end of the old border round the coast to the other end
      const oa = outer(P, shared(P, S)); let ob = outer(S, shared(S, P)); if (!near(oa[oa.length - 1], ...ob[0])) ob = ob.reverse();
      if (!near(oa[oa.length - 1], ...ob[0]) || !near(oa[0], ...ob[ob.length - 1])) problems.push(`${key} eraFix parallel: the two outlines do not meet`);
      const all = [...oa, ...ob.slice(1, -1)], n = all.length, up = (q) => q[1] >= lat, cuts = [], walk = [];
      all.forEach((q, i) => { walk.push(q); const w = all[(i + 1) % n]; if (up(q) !== up(w)) { const c = [q[0] + ((w[0] - q[0]) * (lat - q[1])) / (w[1] - q[1]), lat]; c.cut = true; cuts.push(c); walk.push(c); } });
      cuts.sort((x, y) => x[0] - y[0]); cuts.forEach((c, i) => { c.mate = cuts[i ^ 1]; });
      const m = walk.length, side = (north) => { const out = [], used = new Set(); for (const c0 of cuts) { if (used.has(c0)) continue; const i0 = walk.indexOf(c0), dir = up(walk[(i0 + 1) % m]) === north ? 1 : -1; if (dir < 0) continue; // each piece of coast is followed forwards
        const ring = []; let c = c0; while (!used.has(c)) { used.add(c); let k = walk.indexOf(c); ring.push(c); do { k = (k + 1) % m; ring.push(walk[k]); } while (!walk[k].cut); used.add(walk[k]); c = walk[k].mate; } out.push(ring); } return out; };
      const isles = [...A.filter((p) => p !== P), ...B.filter((p) => p !== S)], shut = (p) => encode([...p, p[0]]);
      for (const [u, isN] of [[a, true], [b, false]]) { for (let i = feats.length - 1; i >= 0; i--) if (feats[i].k === u.id) feats.splice(i, 1); feats.push({ k: u.id, r: [...side(isN), ...isles.filter((p) => mean(p)[1] >= lat === isN)].map(shut).filter(Boolean) }); }
      (a.filled ||= []).push('parallel');
    }
  }
  if (fx.isles) {
    const src = loadMap('now'), B = boxed(feats.filter((f) => !f.p).flatMap((f) => f.r.map(dec))), left = new Set(); // left: rings that stay blank
    const cos = (y) => Math.cos(y * rad), dx = (a, b) => { const d = Math.abs(a - b) % 360; return d > 180 ? 360 - d : d; };
    const nearest = (id, c) => { let best = 1e9, u0 = null; for (const u of units) { if (u.kind === 'people' || !u.today.some(([t]) => t === id)) continue; for (const f of feats) if (f.k === u.id) for (const r of f.r) for (const q of decOf(r)) { const d = Math.hypot(dx(q[0], c[0]) * cos(c[1]), q[1] - c[1]); if (d < best) { best = d; u0 = u; } } } return u0; };
    const memo = new Map(), decOf = (r) => { let p = memo.get(r); if (!p) memo.set(r, p = dec(r)); return p; };
    for (const [id, name, box, min = 3] of fx.isles) {
      const into = name && name !== '*' ? pick(name) : null, mark = 'isles ' + id + (box ? ' ' + box : ''); if (name && name !== '*' && !into) { problems.push(`${key} eraFix isles: no ${name}`); continue; } if (into && (into.filled || []).includes(mark)) continue;
      const got = new Map(); let n0 = 0;
      for (const f of src.f) if (f.k && f.k !== 'ATA' && (id === '*' || f.k === id)) for (const r of f.r) {
        if (left.has(r)) continue; const p = decOf(r), km = ringKm2(p), c = mean(p); if (km < min || (box && !(c[0] > box[0] && c[1] > box[1] && c[0] < box[2] && c[1] < box[3]))) continue;
        if (!name) { left.add(r); n0++; continue; }
        const [b] = boxed([p]), L = B.filter((o) => o.x1 >= b.x0 && o.x0 <= b.x1 && o.y1 >= b.y0 && o.y0 <= b.y1); let n = 0, on = 0;
        for (let i = 1; i < 14; i++) for (let j = 1; j < 14; j++) { const x = b.x0 + ((b.x1 - b.x0) * i) / 14, y = b.y0 + ((b.y1 - b.y0) * j) / 14; if (inRing(p, x, y)) { n++; if (hit(L, x, y)) on++; } }
        if (n ? on / n > 0.02 : hit(L, c[0], c[1])) continue; // already on the map, at least in part
        const u = into || nearest(f.k, c); if (!u) { problems.push(`${key} eraFix isles: nobody for ${f.k} at ${c.map((v) => v.toFixed(1))}`); continue; }
        if (!got.has(u)) got.set(u, []); got.get(u).push([r, km, f.k]); B.push(b); n0++;
      }
      if (!n0 && id !== '*') problems.push(`${key} eraFix isles: nothing blank in ${id} for ${name}`);
      for (const [u, l] of got) { feats.push({ k: u.id, r: l.map((g) => g[0]) }); for (const k of new Set(l.map((g) => g[2]))) absorb(u, l.filter((g) => g[2] === k).reduce((s, g) => s + g[1], 0), [[k, 1]]); if (into) (u.filled ||= []).push(mark); }
    }
  }
  for (const sel of new Set([...Object.keys(fx.move || {}), ...Object.keys(fx.insert || {})])) {
    const u = pick(sel); if (!u) { problems.push(`${key} eraFix move/insert: not found: ${sel}`); continue; }
    const moves = (fx.move || {})[sel] || [], inserts = (fx.insert || {})[sel] || [], ok = { move: moves.map(() => false), insert: inserts.map(() => false) };
    for (const f of feats) if (f.k === u.id) { const r = editRings(f.r, moves, inserts); f.r = r.rings; for (const t of ['move', 'insert']) r.done[t].forEach((d, n) => { if (d) ok[t][n] = true; }); }
    ok.move.forEach((d, n) => { if (!d) problems.push(`${key} eraFix move: no point at ${moves[n].slice(0, 2)} in ${sel}`); });
    ok.insert.forEach((d, n) => { if (!d) problems.push(`${key} eraFix insert: no edge ${inserts[n].slice(0, 4)} in ${sel}`); });
  }
  for (const sel of [...(fx.front || [])].reverse()) {
    const u = pick(sel) || units.find((x) => x.name === (fx.set || {})[sel]?.name); if (!u) { problems.push(`${key} eraFix front: not found: ${sel}`); continue; }
    const mine = feats.filter((f) => f.k === u.id); for (const f of mine) feats.splice(feats.indexOf(f), 1); feats.unshift(...mine);
  }
  for (const [sel, v] of Object.entries(fx.set || {})) {
    const u = pick(sel) || (v.name ? pick(v.name) : null); // already renamed on an earlier run
    if (!u) { problems.push(`${key} eraFix: not found: ${sel}`); continue; }
    if (v.name) u.name = v.name;
    if (v.ruler !== undefined) { u.ruler = v.ruler; u.kind = v.ruler ? 'dep' : 'state'; u.status = v.ruler ? `Ruled by ${v.ruler}` : ''; }
    if (v.status !== undefined) { u.status = v.status; if (v.status && u.kind === 'state') u.kind = 'dep'; }
    if (v.kind) { u.kind = v.kind; if (v.kind !== 'people') for (const f of feats) if (f.k === u.id) delete f.p; }
    if (v.undated) { delete u.from; delete u.to; }
    if (v.src) u.src = v.src;
    if (v.life !== undefined) u.life = v.life;
    if (v.label) u.label = v.label;
    if (v.region) u.region = v.region;
    if (v.recount) { // area and present-day countries measured again from the outline as it now is
      const pts = feats.filter((f) => f.k === u.id).flatMap((f) => f.r.map(dec)), km2 = pts.reduce((s, p) => s + ringKm2(p), 0); u.area = Math.round(km2);
      u.today = todayOf(pts, km2, u.today).map(([k, s]) => [k, +s.toFixed(3)]).filter(([, s]) => s >= 0.001).sort((p, q) => q[1] - p[1]);
      u.span = +Math.max(...pts.flat().map((q) => gcDist(u.label, q))).toFixed(2);
    }
    if (v.area) u.area = v.area; // a sourced figure where the outline is known to be short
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
