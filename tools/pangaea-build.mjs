// The moving continents of "Pangaea to today" (300 million years ago to now): writes data/pangaea/height.png and data/pangaea/drift.json.
//   node tools/pangaea-build.mjs <folder with the two unpacked downloads below>
// Sources, both CC BY 4.0, downloaded 28 December 2026 from zenodo.org:
// - Heights: Scotese and Wright (2018), PALEOMAP Paleodigital Elevation Models, record 5460860, Scotese_Wright_2018_Maps_1-88_1degX1deg_PaleoDEMS_nc.zip
//   (1 degree, every 5 million years). Read from the plain copies GPlates left beside each .nc file (*.level0.gplates.cache: big-endian floats, two tiles).
// - Drift: the PALEOMAP plate model v19o_r1c in Kocsis and Scotese, PaleoMAP PaleoCoastlines data, record 7828387, paleomap_global_plate_model_v19o_r1c.zip.
// The country outlines are Orbis's own (data/shapes.json), cut up by plate and moved with that model. Checked: 98-100% of today's old land stays on the
// ancient continents of the height maps at every date (Antarctica less well before about 260 million years ago).
// The stops (PG_STOPS in index.html), checked 28 December 2026. Main sources for each:
// 300: Elements magazine, Assembling Pangaea; University of Maryland GEOL 102; Wikipedia, Anti-Atlas and Central Pangean Mountains. Asia's blocks later: GEOL 102.
// 252: Dal Corso and others 2022, Nature Reviews Earth & Environment (81-94%); USGS, Siberian Traps; Panthalassa: geologypage.com and Wikipedia.
// 201: Blackburn and others 2013, Science, with MIT News (Morocco, then Nova Scotia, New Jersey). Sea floor 195-175: Heudes and others, EGU26-10868; Sahabi and others 2004.
// 155: breakup from about 182 with flood basalts, Madagascar's move from about 165: se.copernicus.org/articles/9/25/2018; epic.awi.de/47675 (Tuck-Martin and others 2018); EGU2011-4511.
// 110: 138: Perez-Diaz and Eagles 2014; 125, starting further north: Heine and others 2013. Last link about 100: The Cretaceous opening of the South Atlantic Ocean, hal insu-03580013; ODP Leg 159.
// 88: Storey and others 1995, Science (87.6 +- 0.6); Torsvik and others 2000 (91.2).
// 80: Te Ara (85); others 83-79. 94% under water: Mortimer and others 2017, GSA Today.
// 54: breakup 55-54: nature.com s43247-021-00249-w; duo.uio.no 10852/63182. Iceland's oldest surface rocks, about 16: Icelandic Institute of Natural History, ni.is/en/jord; Wikipedia, Geology of Iceland.
// 50: 52: Huang, Utrecht University 2015; about 50: USGS, himalaya.html; range 70-35: reviews. 33: Scher and others 2015 (33.5 +- 1.5; current about 30); Nature Geoscience 2024 (much later).
// 3: O'Dea and others 2016, Science Advances; against: Montes and others 2015, Science (15-13). 0: USGS, This Dynamic Earth, understanding.html.
// The quiz (PQ in index.html), beyond the facts above: Gondwana's parts: EBSCO and Wikipedia, Gondwana. Tethys and the Mediterranean: Wikipedia, Tethys Ocean; EPFL.
// Mesosaurus: Geological Society fossil page; Wikipedia. Everest: Montana State University, montana.edu/everest (470); IUGS Geoheritage (450). Panthalassa: Wikipedia.
// The ready-made coastlines of record 7828387 are not used: they are missing for 11 of the 61 dates.
import fs from 'node:fs'; import path from 'node:path'; import zlib from 'node:zlib'; import { fileURLToPath } from 'node:url';
const HERE = path.dirname(fileURLToPath(import.meta.url)), IN = process.argv[2]; if (!IN) { console.log('usage: node tools/pangaea-build.mjs <folder>'); process.exit(1); }
const OUT = path.join(HERE, '../data/pangaea'), rad = Math.PI / 180, STEP = 5, N = 61;
const all = []; (function walk(d) { for (const f of fs.readdirSync(d)) { const p = path.join(d, f); fs.statSync(p).isDirectory() ? walk(p) : all.push(p); } })(IN);
const one = (re) => { const l = all.filter((f) => re.test(f)); if (l.length !== 1) throw new Error(`${re}: ${l.length} files`); return l[0]; };

// ---- heights, in metres: 361 x 181, from 180 W and the north pole ----
const DEM = Array.from({ length: N }, (_, n) => { const b = fs.readFileSync(one(new RegExp(`_${n * STEP}Ma\\.nc\\.band1\\.level0\\.gplates\\.cache$`))), g = new Float32Array(361 * 181);
  if (b.length !== 261528 || b.readUInt32BE(28) !== 361 || b.readUInt32BE(32) !== 181) throw new Error('unexpected height file');
  for (let j = 0; j < 181; j++) for (let i = 0; i < 361; i++) g[j * 361 + i] = i < 256 ? b.readFloatBE(0xa4 + (j * 256 + i) * 4) : b.readFloatBE(0x2d4a4 + (j * 105 + i - 256) * 4); return g; });
const at = (g, x, y) => g[Math.max(0, Math.min(180, Math.round(90 - y))) * 361 + ((Math.round(x + 180) % 360) + 360) % 360];

// ---- the drift model: total turns of each plate, as quaternions ----
const mul = (a, b) => [a[3] * b[0] + a[0] * b[3] + a[1] * b[2] - a[2] * b[1], a[3] * b[1] - a[0] * b[2] + a[1] * b[3] + a[2] * b[0], a[3] * b[2] + a[0] * b[1] - a[1] * b[0] + a[2] * b[3], a[3] * b[3] - a[0] * b[0] - a[1] * b[1] - a[2] * b[2]];
const about = (la, lo, an) => { const h = (an * rad) / 2, s = Math.sin(h); return [Math.cos(la * rad) * Math.cos(lo * rad) * s, Math.cos(la * rad) * Math.sin(lo * rad) * s, Math.sin(la * rad) * s, Math.cos(h)]; };
const slerp = (a, b, f) => { let d = a.reduce((s, x, i) => s + x * b[i], 0); if (d < 0) { b = b.map((x) => -x); d = -d; } if (d > 0.9999999) return b; const w = Math.acos(d), s = Math.sin(w); return a.map((x, i) => (Math.sin((1 - f) * w) * x + Math.sin(f * w) * b[i]) / s); };
const ROT = {}; for (const l of fs.readFileSync(one(/19o_r1c\.rot$/), 'latin1').split(/\r?\n/)) { const m = l.trim().split(/\s+/); if (m.length < 6 || !/^\d+$/.test(m[0]) || m[0] === '999') continue; (ROT[+m[0]] ||= []).push([+m[1], about(+m[2], +m[3], +m[4]), +m[5]]); }
function rot(p, t, deep = 0) {
  if (!p) return [0, 0, 0, 1]; const r = ROT[p]; if (!r || deep > 40) return null;
  for (let i = 0; i < r.length; i++) {
    if (r[i][0] === t) { const f = rot(r[i][2], t, deep + 1); return f && mul(f, r[i][1]); }
    if (i + 1 < r.length && r[i][0] < t && r[i + 1][0] > t) { if (r[i][2] !== r[i + 1][2]) return null; const f = rot(r[i][2], t, deep + 1); return f && mul(f, slerp(r[i][1], r[i + 1][1], (t - r[i][0]) / (r[i + 1][0] - r[i][0]))); }
  }
  return null;
}
const turn = (q, lo, la) => { const w = mul(mul(q, [Math.cos(la * rad) * Math.cos(lo * rad), Math.cos(la * rad) * Math.sin(lo * rad), Math.sin(la * rad), 0]), [-q[0], -q[1], -q[2], q[3]]); return [Math.atan2(w[1], w[0]) / rad, Math.asin(Math.max(-1, Math.min(1, w[2]))) / rad]; };
const polys = fs.readFileSync(one(/PlatePolygons__forPgeog_v19o\.gpml$/), 'utf8').split('<gml:featureMember>').join('<gpml:featureMember>').split('<gpml:featureMember>').slice(1).map((s) => ({ id: +s.match(/reconstructionPlateId>[\s\S]*?<gpml:value>(\d+)</)[1], from: +s.match(/timePosition[^>]*>([^<]*)</)[1],
  rings: [...s.matchAll(/posList[^>]*>([^<]*)</g)].map((m) => { const n = m[1].trim().split(/\s+/).map(Number), o = []; for (let i = 0; i < n.length; i += 2) { let x = n[i + 1]; if (o.length) { while (x - o[o.length - 1][0] > 180) x -= 360; while (x - o[o.length - 1][0] < -180) x += 360; } o.push([x, n[i]]); }
    const w = o[o.length - 1][0] - o[0][0]; if (Math.abs(w) > 300) { const pole = Math.sign(o[0][1]) * 90; o.push([o[o.length - 1][0], pole], [o[0][0], pole]); } return o; }) })) // a plate right round a pole (Antarctica) is closed at the pole
  .filter((p) => rot(p.id, 0) && Math.abs(rot(p.id, 0)[3]) > 0.99999 /* a few pieces are not in today's place at 0 */ && Array.from({ length: N }, (_, n) => n * STEP).every((t) => t > p.from || rot(p.id, t)));
for (const p of polys) p.bb = p.rings.map((r) => [Math.min(...r.map((q) => q[0])), Math.min(...r.map((q) => q[1])), Math.max(...r.map((q) => q[0])), Math.max(...r.map((q) => q[1]))]);
const inside = (r, x, y) => { let c = false; for (let i = 0, k = r.length - 1; i < r.length; k = i++) if (r[i][1] > y !== r[k][1] > y && x < ((r[k][0] - r[i][0]) * (y - r[i][1])) / (r[k][1] - r[i][1]) + r[i][0]) c = !c; return c; };
// plate pieces: a plate, and since when its land has existed (0 in the file: always, as far as these maps go)
const pieces = [], pieceOf = new Map(); const pieceAt = (x, y) => { for (const p of polys) for (let i = 0; i < p.rings.length; i++) { const b = p.bb[i]; if (y < b[1] || y > b[3]) continue; for (const d of [0, 360, -360]) if (x + d >= b[0] && x + d <= b[2] && inside(p.rings[i], x + d, y)) { const k = p.id + '|' + Math.min(300, p.from); if (!pieceOf.has(k)) { pieceOf.set(k, pieces.length); pieces.push([p.id, Math.min(300, p.from)]); } return pieceOf.get(k); } } return -1; };

// ---- today's outlines, cut where the plate changes ----
const S = JSON.parse(fs.readFileSync(path.join(HERE, '../data/shapes.json'), 'utf8')), TOL = 0.07, runs = [];
const thin = (p) => { if (p.length < 3) return p; const a = p[0], b = p[p.length - 1], c = Math.cos(a[1] * rad), dx = (b[0] - a[0]) * c, dy = b[1] - a[1], L = dx * dx + dy * dy; let m = -1, w = 0;
  for (let i = 1; i < p.length - 1; i++) { const px = (p[i][0] - a[0]) * c, py = p[i][1] - a[1], u = L ? Math.max(0, Math.min(1, (px * dx + py * dy) / L)) : 0, d = Math.hypot(px - u * dx, py - u * dy); if (d > m) { m = d; w = i; } }
  if (m <= TOL) { if (L < 4) return [a, b]; w = p.length >> 1; } return [...thin(p.slice(0, w + 1)).slice(0, -1), ...thin(p.slice(w))]; };
let lost = 0;
for (const f of S.f) if (f.k) for (const r of f.r) {
  let x = 0, y = 0; const p = []; for (let i = 0; i < r.length; i += 2) { x += r[i]; y += r[i + 1]; const q = [x / S.q, y / S.q], l = p[p.length - 1]; if (l) { const n = Math.ceil(Math.max(Math.abs(q[0] - l[0]), Math.abs(q[1] - l[1])) / 1.5); for (let k = 1; k < n; k++) p.push([l[0] + ((q[0] - l[0]) * k) / n, l[1] + ((q[1] - l[1]) * k) / n]); } p.push(q); }
  if (p[0].join() !== p[p.length - 1].join()) p.push(p[0]);
  const own = p.map((q) => pieceAt(...q)); lost += own.filter((o) => o < 0).length;
  for (let i = 0; i < p.length - 1; ) { let e = i; while (e + 1 < p.length && own[e + 1] === own[i]) e++;
    if (own[i] >= 0 && e > i) { const run = p.slice(i, e + 1), cuts = []; const h = run.length >> 1; const t = run.length > 4 && run[0].join() === run[run.length - 1].join() ? [...thin(run.slice(0, h + 1)).slice(0, -1), ...thin(run.slice(h))] : thin(run); runs.push({ k: f.k, o: own[i], p: t }); } i = Math.max(e, i + 1); }
}
// Each stretch is shown back to the date when most of it still lies on the land or shelf of the height maps (at two dates in a row): young islands,
// and coasts made of land that was added later, would otherwise float in an open ocean.
for (const r of runs) { const [id, from] = pieces[r.o]; let age = 0, bad = 0; for (let n = 0; n < N && n * STEP <= from; n++) { const q = rot(id, n * STEP); let on = 0; for (const c of r.p) { const [a, b] = turn(q, ...c); let ok = false; for (const [u, v] of [[0, 0], [1.2, 0], [-1.2, 0], [0, 1.2], [0, -1.2]]) if (at(DEM[n], a + u, b + v) > -1400) { ok = true; break; } on += ok; } if (on / r.p.length >= 0.5) { age = n * STEP; bad = 0; } else if (++bad > 1) break; } r.age = age; }

// ---- which piece of plate each half degree of today's world belongs to (for clicks), row by row: [piece + 1, length, ...] ----
const grid = []; for (let j = 0; j < 360; j++) { const row = []; for (let i = 0; i < 720; i++) { const v = pieceAt(-180 + (i + 0.5) / 2, 90 - (j + 0.5) / 2) + 1; if (row.length && row[row.length - 2] === v) row[row.length - 1]++; else row.push(v, 1); } grid.push(row); }
const turns = pieces.map(([id, from]) => { let last = [0, 0, 0, 1]; const o = []; for (let n = 0; n < N; n++) { const q = n * STEP <= from ? rot(id, n * STEP) : null; if (q) last = last.reduce((s, v, i) => s + v * q[i], 0) < 0 ? q.map((v) => -v) : q; o.push(...last.map((v) => Math.round(v * 1e4))); } return o; });
const keys = [...new Set(runs.map((r) => r.k))];
const drift = { step: STEP, n: N, from: pieces.map((p) => p[1]), turns, grid, keys, runs: runs.map((r) => { let x = 0, y = 0; const o = [keys.indexOf(r.k), r.o, r.age]; for (const [a, b] of r.p) { const u = Math.round(a * 100), v = Math.round(b * 100); o.push(u - x, v - y); x = u; y = v; } return o; }) };

// ---- all heights in one grey picture, 8 x 8 tiles of 364 x 185 (two dots of margin, wrapped round the globe). grey = 128 + 127 * sign * sqrt(|h| / 8000) ----
const enc = (h) => Math.sign(h) * Math.sqrt(Math.min(1, Math.abs(h) / 8000)), W = 364 * 8, H = 185 * 8, px = Buffer.alloc(W * H, 0);
DEM.forEach((g, n) => { const e = Float32Array.from(g, enc), get = (i, j) => { if (j < 0) { j = -j; i += 180; } if (j > 180) { j = 360 - j; i += 180; } return e[j * 361 + ((i % 360) + 360) % 360]; }; const ox = (n % 8) * 364, oy = (n >> 3) * 185;
  for (let j = -2; j < 183; j++) for (let i = -2; i < 362; i++) { const v = (4 * get(i, j) + 2 * (get(i - 1, j) + get(i + 1, j) + get(i, j - 1) + get(i, j + 1)) + get(i - 1, j - 1) + get(i + 1, j - 1) + get(i - 1, j + 1) + get(i + 1, j + 1)) / 16; px[(oy + j + 2) * W + ox + i + 2] = Math.round(128 + 127 * v); } });
const crcT = Array.from({ length: 256 }, (_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c >>> 0; }), crc = (b) => { let c = ~0; for (const x of b) c = crcT[(c ^ x) & 255] ^ (c >>> 8); return ~c >>> 0; };
const chunk = (t, d) => { const b = Buffer.concat([Buffer.from(t), d]), l = Buffer.alloc(4), e = Buffer.alloc(4); l.writeUInt32BE(d.length); e.writeUInt32BE(crc(b)); return Buffer.concat([l, b, e]); };
const hdr = Buffer.alloc(13); hdr.writeUInt32BE(W); hdr.writeUInt32BE(H, 4); hdr[8] = 8; // grey, 8 bits
const paeth = (a, b, c) => { const p = a + b - c, x = Math.abs(p - a), y = Math.abs(p - b), z = Math.abs(p - c); return x <= y && x <= z ? a : y <= z ? b : c; }, raw = Buffer.alloc((W + 1) * H);
for (let y = 0; y < H; y++) { let best = null, sum = 1e9, kind = 0; for (const f of [1, 2, 4]) { const row = Buffer.alloc(W); let s = 0; for (let x = 0; x < W; x++) { const a = x ? px[y * W + x - 1] : 0, b = y ? px[(y - 1) * W + x] : 0, c = x && y ? px[(y - 1) * W + x - 1] : 0, v = (px[y * W + x] - (f === 1 ? a : f === 2 ? b : paeth(a, b, c))) & 255; row[x] = v; s += v < 128 ? v : 256 - v; } if (s < sum) { sum = s; best = row; kind = f; } } raw[y * (W + 1)] = kind; best.copy(raw, y * (W + 1) + 1); }
fs.mkdirSync(OUT, { recursive: true });
fs.writeFileSync(path.join(OUT, 'height.png'), Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', hdr), chunk('IDAT', zlib.deflateSync(raw, { level: 9 })), chunk('IEND', Buffer.alloc(0))]));
fs.writeFileSync(path.join(OUT, 'drift.json'), JSON.stringify(drift));
const js = fs.readFileSync(path.join(OUT, 'drift.json'));
console.log(`${pieces.length} pieces of plate, ${runs.length} stretches of outline, ${runs.reduce((s, r) => s + r.p.length, 0)} points, ${lost} border points on no plate`);
console.log(`height.png ${(fs.statSync(path.join(OUT, 'height.png')).size / 1e6).toFixed(2)} MB, drift.json ${(js.length / 1e6).toFixed(2)} MB (${(zlib.gzipSync(js).length / 1e6).toFixed(2)} MB compressed)`);
for (const t of [50, 100, 200, 300]) console.log(`${t} Ma: ${runs.filter((r) => r.age >= t).length} stretches; countries not shown: ${keys.filter((k) => !runs.some((r) => r.k === k && r.age >= t)).length}`);
