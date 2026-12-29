// Builds data/ocean.json (the ocean floor and sea life quizzes) and the sea life photos (data/wonders/sealife-*.jpg) from tools/ocean-list.mjs.
//   node tools/ocean-build.mjs <etopo180.nc> <gebco.json> <ne_10m_geography_marine_polys.geojson> <life-photos.json> [--images]
// etopo180.nc: see tools/seabed-build.mjs. gebco.json: features of the IHO-IOC GEBCO Gazetteer of Undersea Feature Names, asked for by name from
// https://services2.arcgis.com/C8EMgrsFcRFL6LrL/arcgis/rest/services/Undersea_Features/FeatureServer (28 December 2026). life-photos.json: node tools/wonders-fetch.mjs <out> ./ocean-list.mjs
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { SEAS, FLOOR, LIFE, AKA } from './ocean-list.mjs';
const [, , nc, gebco, ne, photos] = process.argv, root = new URL('../data/', import.meta.url), J = (f) => JSON.parse(fs.readFileSync(f, 'utf8'));
const G = J(gebco), M = J(ne).features, EARTH = J(new URL('earth.json', root)), PHYS = J(new URL('physical.json', root)), r2 = (v) => Math.round(v * 100) / 100;
// ---- depths, 15 to the degree
const NX = 5401, NY = 2701, b = fs.readFileSync(nc), off = b.length - NX * NY * 2 - ((NX * NY) % 2 ? 2 : 0), Z = (i, j) => b.readInt16BE(off + (j * NX + (((i % 5400) + 5400) % 5400)) * 2);
const depthAt = (lon, lat) => Z(Math.round((lon + 180) * 15), Math.round((lat + 90) * 15));
// ---- shapes
const D = Math.PI / 180, km = (p, q) => { const a = Math.sin(((q[1] - p[1]) * D) / 2) ** 2 + Math.cos(p[1] * D) * Math.cos(q[1] * D) * Math.sin(((q[0] - p[0]) * D) / 2) ** 2; return 12742 * Math.asin(Math.sqrt(a)); };
function thin(P, tol) { // Douglas-Peucker on [x, y] points
  if (P.length < 3) return P; const keep = new Set([0, P.length - 1]), todo = [[0, P.length - 1]]; if (P[0][0] === P.at(-1)[0] && P[0][1] === P.at(-1)[1]) { const m = P.reduce((a, p, i) => (Math.hypot(p[0] - P[0][0], p[1] - P[0][1]) > a[0] ? [Math.hypot(p[0] - P[0][0], p[1] - P[0][1]), i] : a), [0, 0])[1]; keep.add(m); todo.splice(0, 1, [0, m], [m, P.length - 1]); }
  while (todo.length) { const [a, z] = todo.pop(); if (z - a < 2) continue; const [x, y] = P[a], dx = P[z][0] - x, dy = P[z][1] - y, L = dx * dx + dy * dy; let m = -1, w = a;
    for (let i = a + 1; i < z; i++) { const u = L ? Math.max(0, Math.min(1, ((P[i][0] - x) * dx + (P[i][1] - y) * dy) / L)) : 0, d = Math.hypot(P[i][0] - x - u * dx, P[i][1] - y - u * dy); if (d > m) { m = d; w = i; } } if (m > tol) { keep.add(w); todo.push([a, w], [w, z]); } }
  return P.filter((_, i) => keep.has(i)); }
const area = (P) => { let a = 0; for (let i = 0, j = P.length - 1; i < P.length; j = i++) a += (P[j][0] - P[i][0]) * (P[j][1] + P[i][1]); return Math.abs(a / 2); };
const flat = (P) => P.flatMap(([x, y]) => [r2(x), r2(y)]);
const rings = (g) => (g.type === 'Polygon' ? g.coordinates : g.coordinates.flat());
const wrap = (P) => { // cut a line or ring that runs past 180 degrees
  const out = []; let cur = []; for (const [x, y] of P) { const l = cur.at(-1); if (l && Math.abs(x - l[0]) > 180) { const s = l[0] > 0 ? 180 : -180, x2 = x + (l[0] > 0 ? 360 : -360), t = (s - l[0]) / (x2 - l[0] || 1), yy = l[1] + (y - l[1]) * t; cur.push([s, yy]); out.push(cur); cur = [[-s, yy]]; } cur.push([x, y]); } out.push(cur); return out.filter((L) => L.length > 1); };
const nrm = (x) => ((x + 540) % 360) - 180;
function dense(P, step) { // points every step km along a line
  const o = [P[0]]; for (let i = 1; i < P.length; i++) { let [a, c] = [P[i - 1], P[i]]; const dx = nrm(c[0] - a[0]), n = Math.max(1, Math.ceil(km(a, c) / step)); for (let k = 1; k <= n; k++) o.push([nrm(a[0] + (dx * k) / n), a[1] + ((c[1] - a[1]) * k) / n]); } return o; }
const named = (list) => { const got = M.filter((f) => list.includes(f.properties.name)); for (const n of list) if (!M.some((f) => f.properties.name === n)) missing.add(n); return got.flatMap((f) => rings(f.geometry)); }, missing = new Set();
const seaRings = (list, tol, min) => named(list).filter((r) => area(r) > min).map((r) => flat(thin(r, tol))).filter((r) => r.length >= 8);
const seas = {}; for (const [k, s] of Object.entries(SEAS)) seas[k] = { name: s.name, poly: [...seaRings(s.ne, 0.12, 0.5), ...(s.ph ? PHYS.find((x) => x.id === s.ph).poly.map((a) => { const P = []; for (let i = 0; i < a.length; i += 2) P.push([a[i], a[i + 1]]); return flat(thin(P, 0.12)); }).filter((a) => a.length >= 8) : [])] };
if (missing.size) console.log('not in Natural Earth (left out):', [...missing].join(', '));
const gLine = (name, types) => G.filter((f) => f.layer === 'Line_Features' && f.name === name && types.includes(f.properties.TYPE)).flatMap((f) => (f.geometry.type === 'LineString' ? [f.geometry.coordinates] : f.geometry.coordinates));
function bird(kinds, guide, wide) { // the pieces of plate boundary within `wide` km of a guide line, not past its ends
  const g = dense(guide, 40), out = [];
  for (const k of kinds) for (const a of EARTH.lines[k]) { let cur = []; const P = []; for (let i = 0; i < a.length; i += 2) P.push([nrm(a[i]), a[i + 1]]);
    for (const p of dense(P, 40)) { let m = 1e9, w = 0; g.forEach((q, i) => { const d = km(p, q); if (d < m) { m = d; w = i; } }); if (m < wide && !((w === 0 || w === g.length - 1) && m > 90)) cur.push(p); else { if (cur.length > 1) out.push(cur); cur = []; } } if (cur.length > 1) out.push(cur); }
  return wide < 240 ? out.filter((P) => len([P]) > 250) : out; } // trenches: without short side branches
function deep(x) { // the outline of the area shallower than x.deep that holds x.from, inside x.box (and outside x.cutLine); x.fill: deeper troughs that are counted in
  const [x0, y0, x1, y1] = x.box, N = 7.5, W = Math.round((x1 - x0) * N), H = Math.round((y1 - y0) * N), S = new Float32Array(W * H), inP = (px, py, P) => { let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) if (P[i][1] > py !== P[j][1] > py && px < ((P[j][0] - P[i][0]) * (py - P[i][1])) / (P[j][1] - P[i][1]) + P[i][0]) c = !c; return c; };
  const R = 3; for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { let t = 0, n = 0; const gi = Math.round((x0 + i / N + 180) * 15), gj = Math.round((y0 + j / N + 90) * 15); for (let v = -R; v <= R; v++) for (let u = -R; u <= R; u++) { t += Z(gi + u, gj + v); n++; } S[j * W + i] = t / n; }
  const ok = new Uint8Array(W * H), at = (i, j) => i > 0 && j > 0 && i < W - 1 && j < H - 1 && (S[j * W + i] > x.deep || (x.fill || []).some((c) => inP(x0 + i / N, y0 + j / N, c))) && ![x.cutLine, x.cutLine2].some((c) => c && inP(x0 + i / N, y0 + j / N, c));
  const s = [[Math.round((x.from[0] - x0) * N), Math.round((x.from[1] - y0) * N)]]; if (!at(...s[0])) throw new Error(x.id + ': its starting point is too deep: ' + S[s[0][1] * W + s[0][0]]);
  while (s.length) { const [i, j] = s.pop(); if (ok[j * W + i] || !at(i, j)) continue; ok[j * W + i] = 1; s.push([i + 1, j], [i - 1, j], [i, j + 1], [i, j - 1]); }
  { const out = new Uint8Array(W * H), q = [[0, 0]]; while (q.length) { const [i, j] = q.pop(); if (i < 0 || j < 0 || i >= W || j >= H || out[j * W + i] || ok[j * W + i]) continue; out[j * W + i] = 1; q.push([i + 1, j], [i - 1, j], [i, j + 1], [i, j - 1]); } for (let i = 0; i < W * H; i++) if (!out[i]) ok[i] = 1; } // no holes
  const E = new Map(), add = (a, c) => E.set(a.join(), [...(E.get(a.join()) || []), c]); let km2 = 0; // the edges of the squares, joined up
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) if (ok[j * W + i]) { km2 += (111.2 / N) ** 2 * Math.cos((y0 + j / N) * D); if (!ok[(j - 1) * W + i]) add([i, j], [i + 1, j]); if (!ok[j * W + i + 1]) add([i + 1, j], [i + 1, j + 1]); if (!ok[(j + 1) * W + i]) add([i + 1, j + 1], [i, j + 1]); if (!ok[j * W + i - 1]) add([i, j + 1], [i, j]); }
  const L = []; while (E.size) { const k0 = [...E.keys()][0]; let k = k0; const P = []; do { P.push(k.split(',').map(Number)); const n = E.get(k), nx = n.pop(); if (!n.length) E.delete(k); k = nx.join(); } while (k !== k0 && E.has(k)); L.push(P); }
  const P = L.sort((a, c) => area(c) - area(a))[0], sm = P.map((p, i) => { let u = 0, v = 0; for (let k = -2; k <= 2; k++) { const q = P[(i + k + P.length) % P.length]; u += q[0]; v += q[1]; } return [x0 + (u / 5 - 0.5) / N, y0 + (v / 5 - 0.5) / N]; });
  const T = thin([...sm, sm[0]], 0.06); return { km2, poly: split(T) }; }
function split(P) { // a ring that goes past 180: one piece on each side
  if (P.every((p) => p[0] <= 180)) return [flat(P)]; const clip = (s) => { const o = []; for (let i = 0; i < P.length - 1; i++) { const a = P[i], c = P[i + 1], A = s * (a[0] - 180) <= 0, C = s * (c[0] - 180) <= 0; if (A) o.push(a); if (A !== C) o.push([180, a[1] + ((c[1] - a[1]) * (180 - a[0])) / (c[0] - a[0])]); } return o; };
  return [flat(clip(1)), flat(clip(-1).map(([x, y]) => [x - 360, y]))]; }
const ringAt = ([lon, lat], k = 170) => { const P = []; for (let i = 0; i <= 40; i++) { const a = (i / 40) * 2 * Math.PI, y = lat + (k / 111.2) * Math.sin(a); P.push([nrm(lon + ((k / 111.2) * Math.cos(a)) / Math.cos(y * D)), y]); } return wrap(P).map(flat); };
const len = (L) => L.reduce((t, P) => { for (let i = 1; i < P.length; i++) t += km(P[i - 1], P[i]); return t; }, 0);
const floor = FLOOR.map((x) => {
  const o = { id: x.id, kind: x.kind, type: x.type, name: x.name, wiki: x.wiki || x.name, alt: x.alt || [], aka: AKA[x.name], easy: !!x.easy, ocean: x.ocean, water: x.water, km: x.km, km2: x.km2, depth: x.depth, noArt: x.noArt, pl: x.pl, at: x.at, view: x.view, clue: x.clue, about: x.about, c: [] }; let L = null, say = '';
  if (x.seas) { o.seas = x.seas; }
  if (x.line) { L = gLine(x.line, x.kind === 'trench' ? ['Trench'] : ['Ridge', 'Rise']); if (!L.length) throw new Error('no GEBCO line for ' + x.id); }
  if (x.bird) L = bird(x.bird, x.guide, x.wide || (x.kind === 'trench' ? 230 : 260));
  if (x.path) L = [x.path.flatMap((p) => (typeof p === 'string' ? gLine(p, ['Ridge'])[0].slice().sort((a, c) => c[1] - a[1]) : [p]))]; // a name in the path: GEBCO's own line, from north to south
  if (L) { o.line = L.flatMap((P) => wrap(thin(dense(P, 60), 0.02))).map(flat); say = `${Math.round(len(L))} km drawn, ${L.length} pieces; depths ${(() => { const d = L.flatMap((P) => dense(P, 60)).map((p) => depthAt(...p)).sort((a, c) => a - c); return [d[0], d[d.length >> 1], d.at(-1)].join(' / '); })()}`; }
  if (x.deep) { const r = deep(x); o.poly = r.poly; say = `${Math.round(r.km2)} km2 above ${x.deep} m`; }
  if (x.poly) { let P = rings(G.find((f) => f.layer === 'Polygon_Features' && f.name.startsWith(x.poly) && f.properties.TYPE !== 'Bank').geometry).sort((a, c) => area(c) - area(a))[0]; if (x.sea) { const bx = [0, 1].flatMap((k) => [Math.min(...P.map((p) => p[k])), Math.max(...P.map((p) => p[k]))]); const N = 6, set = []; o.poly = null; const cl = { id: x.id, deep: 0 }; const keep = P; o.poly = [flat(clipSea(keep, x.sea))]; } else o.poly = [flat(thin(P, 0.02))]; say = 'GEBCO outline'; }
  if (x.ne) { o.poly = seaRings([x.ne], 0.1, 0.5); say = 'Natural Earth outline'; }
  if (x.at) { o.ring = ringAt(x.at); say = 'depth here ' + depthAt(...x.at); }
  o.shape = x.seas || x.ne ? 'ne' : x.bird ? 'bird' : x.deep ? 'deep' : x.path ? 'path' : x.at ? 'ring' : 'gebco';
  if (!o.seas && !o.line && !o.poly && !o.ring) throw new Error('no shape: ' + x.id); console.log(x.id.padEnd(18), say, o.poly ? JSON.stringify(o.poly).length + ' b' : ''); return o; });
function clipSea(P, lim) { // GEBCO's outline runs over the coast in places: each point is moved towards the middle until the water is deep enough
  const c = P.reduce((a, p) => [a[0] + p[0] / P.length, a[1] + p[1] / P.length], [0, 0]); const Q = dense(P, 60).map((p) => { for (let t = 0; t < 1; t += 0.02) { const q = [p[0] + (c[0] - p[0]) * t, p[1] + (c[1] - p[1]) * t]; if (depthAt(...q) < lim) return q; } return c; }); return thin(Q, 0.05); }
// ---- sea life
const PH = Object.fromEntries(J(photos).map((x) => [x.id, x])), life = LIFE.map((x) => { const f = PH[x.id].file; if (!PH[x.id].free) throw new Error('no free photo: ' + x.id); return { id: 'sl-' + x.id, name: x.name, ask: x.ask, alt: x.alt, sci: x.sci, gone: x.gone, wiki: PH[x.id].title, sea: x.sea, also: x.also, at: x.at, clue: x.clue, about: x.about, img: `data/wonders/sealife-${x.id}.jpg`, credit: { artist: (x.photoBy || f.artist || '').replace(/\s+/g, ' ').replace(/(Unknown author)\1/g, '$1').slice(0, 120) || 'unknown', license: f.license, licenseUrl: f.licenseUrl, page: f.page } }; });
if (process.argv.includes('--images')) {
  const tmp = path.join(path.dirname(photos), 'life-img'); fs.rmSync(tmp, { recursive: true, force: true }); fs.mkdirSync(tmp);
  for (const x of LIFE) { let r; for (let t = 0; t < 6; t++) { r = await fetch(PH[x.id].file.thumb, { headers: { 'User-Agent': 'OrbisGeographyQuiz/1.0 (educational globe game)' } }); if (r.ok) break; await new Promise((q) => setTimeout(q, 15000 * (t + 1))); } if (!r.ok) throw new Error('photo ' + x.id + ' ' + r.status); fs.writeFileSync(path.join(tmp, `sealife-${x.id}.img`), Buffer.from(await r.arrayBuffer())); await new Promise((q) => setTimeout(q, 1500)); }
  console.log(execFileSync('powershell', ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', new URL('resize.ps1', import.meta.url).pathname.replace(/^\//, ''), tmp, new URL('wonders/', root).pathname.replace(/^\//, ''), '760', '560', '72'], { encoding: 'utf8' }).split('\n').length - 1, 'photos resized');
}
fs.writeFileSync(new URL('ocean.json', root), JSON.stringify({ seas, floor, life })); console.log('ocean.json', fs.statSync(new URL('ocean.json', root)).size, 'bytes; seas', Object.entries(seas).map(([k, s]) => k + ' ' + JSON.stringify(s.poly).length).join(', '));
