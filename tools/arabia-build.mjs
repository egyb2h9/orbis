// Outlines of the states of Arabia on the maps of 1900, 1914 and 1920, which CShapes leaves blank; writes them into enclaves.json
// (run after areas-build.mjs; twice is fine):   node arabia-build.mjs
// Base: arabia-src.json, the outlines of Cliopatria (Seshat Global History Databank, CC BY 4.0) for each date. It draws the coast roughly and its
// Ottoman borders differ from those of CShapes, so only land that is blank on the map of the year is used, on a 0.01° grid, up to today's coastline.
// No one surveyed these borders at the time. Changes made to the source, each checked in December 2026:
// - 1900, Jabal Shammar: with al-Jawf (Rashidi until the Ruwalla took it in February 1909: Wikipedia, "Nawwaf bin Nuri Al Sha'alan"), whose land has the
//   source's outline of 1920; and reaching the Ottoman border of CShapes in the west ("al-Jawf and Palmyra to the north and Tayma and Khaybar to the west":
//   Wikipedia, "Emirate of Jabal Shammar"; Turabah and Khurma went to the Emir of Mecca only as Rashidi power declined: Arab Bulletin, 1917-18, Qatar Digital Library).
// - 1914, Nejd and Hasa: with the coast of al-Hasa, taken from the Ottomans in 1913, which CShapes still shows as Ottoman. It is cut off along the
//   latitude of today's southern border of Kuwait (28.53° N); no border was agreed there until 1922.
// - 1920, Jabal Shammar: without al-Jawf (north of 29.2° N), Ruwalla until 1921.
// - 1920, Hejaz: with Qunfudhah, which the source gives to Asir (the King of Hejaz offered it to Upper Asir in July 1920: Wikipedia, "Sheikdom of Upper Asir").
// - Aden Protectorate: Western and Eastern Aden Protectorates of CShapes 1938, without Socotra, which has its own outline.
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const HERE = path.dirname(fileURLToPath(import.meta.url)), F = path.join(HERE, 'enclaves.json'), rad = Math.PI / 180, rd = (f) => JSON.parse(fs.readFileSync(path.join(HERE, f), 'utf8'));
const dec = (r) => { const o = []; let x = 0, y = 0; for (let i = 0; i < r.length; i += 2) { x += r[i]; y += r[i + 1]; o.push([x / 100, y / 100]); } return o; };
const dp = (p, t) => { if (p.length < 3) return p; const a = p[0], b = p[p.length - 1], dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy); let m = 0, mi = 0;
  for (let i = 1; i < p.length - 1; i++) { const d = L < 1e-9 ? Math.hypot(p[i][0] - a[0], p[i][1] - a[1]) : Math.abs(dy * p[i][0] - dx * p[i][1] + b[0] * a[1] - b[1] * a[0]) / L; if (d > m) { m = d; mi = i; } }
  return m > t ? [...dp(p.slice(0, mi + 1), t).slice(0, -1), ...dp(p.slice(mi), t)] : [a, b]; };
const G = 0.01, X0 = 34, Y0 = 15, W = 2300, H = 1800; // 34-57° E, 15-33° N
// even-odd fill of some rings, row by row
function paint(rings, f) { for (let j = 0; j < H; j++) { const y = Y0 + (j + 0.5) * G, xs = []; for (const p of rings) for (let i = 0, k = p.length - 1; i < p.length; k = i++) if (p[i][1] > y !== p[k][1] > y) xs.push(p[i][0] + ((p[k][0] - p[i][0]) * (y - p[i][1])) / (p[k][1] - p[i][1]));
  xs.sort((a, b) => a - b); for (let n = 0; n + 1 < xs.length; n += 2) for (let i = Math.max(0, Math.ceil((xs[n] - X0) / G - 0.5)); i < W && X0 + (i + 0.5) * G < xs[n + 1]; i++) f(j * W + i, X0 + (i + 0.5) * G, y); } }
const S = rd('../data/shapes.json'), src = rd('arabia-src.json'), land = new Uint8Array(W * H);
for (const f of S.f) if (['SAU', 'YEM', 'JOR', 'IRQ', 'KWT'].includes(f.k)) paint(f.r.map(dec), (k) => { land[k] = f.k === 'SAU' ? 1 : 2; });
const CUT = 28.53, MADE = ['Jabal Shammar', 'Nejd and Hasa', 'Hejaz', 'Asir', 'Aden Protectorate'];
const PLAN = {
  1900: [['Jabal Shammar', [src[1900]['Emirate of Jabal Shammar'], src[1920]['Emirate of Jabal Shammar']]]],
  1914: [['Jabal Shammar', [src[1914]['Emirate of Jabal Shammar']]], ['Nejd and Hasa', [src[1914]['Third Saudi State']]]],
  1920: [['Jabal Shammar', [src[1920]['Emirate of Jabal Shammar']], (x, y) => y < 29.2], ['Nejd and Hasa', [src[1920]['Third Saudi State']]], ['Hejaz', [src[1920]['Kingdom of Hejaz']]], ['Asir', [src[1920]['Emirate of Asir']]]],
};
const out = {};
for (const [y, plan] of Object.entries(PLAN)) {
  const E = rd(`../data/eras/${y}.json`), used = new Uint8Array(W * H), who = new Uint8Array(W * H), N = Object.fromEntries(E.u.map((u) => [u.id, u.name]));
  for (const f of E.f) if (!MADE.includes(N[f.k])) for (const r of f.r) paint([dec(r)], (k, x, lat) => { if (!(y === '1914' && N[f.k] === 'Ottoman Empire' && x > 46 && lat < CUT)) used[k] = 1; });
  const free = (k) => land[k] && !used[k] && !who[k];
  plan.forEach(([, polys, ok = () => true], n) => { for (const P of polys) for (const q of P) paint(q, (k, x, lat) => { if (free(k) && ok(x, lat)) who[k] = n + 1; }); });
  if (y === '1914') for (let j = 0; j < H; j++) for (let i = 1200; i < W; i++) { const k = j * W + i, lat = Y0 + (j + 0.5) * G; if (lat > 24 && lat < CUT && land[k] === 1 && !used[k] && !who[k]) { const x = X0 + (i + 0.5) * G; if (x > 48 || lat > 26) who[k] = 2; } }
  if (y === '1920') for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { const k = j * W + i; if (who[k] === 4 && Y0 + j * G > 19 && X0 + i * G < 41.6) who[k] = 3; }
  // narrow gaps between a state and the border drawn by CShapes, along a row
  if (y === '1900') for (let j = 0; j < H; j++) { const lat = Y0 + j * G; if (lat < 20.9 || lat > 29.6) continue; for (let i = 0; i < W; i++) if (free(j * W + i)) { let e = i; while (e < W && free(j * W + e)) e++; const a = i && (used[j * W + i - 1] ? -1 : who[j * W + i - 1]), b = used[j * W + e] ? -1 : who[j * W + e]; if (e - i < 160 && a && b && Math.max(a, b) > 0) for (let n = i; n < e; n++) who[j * W + n] = Math.max(a, b); i = e; } }
  // up to the coast: land within 0.4° of the sea that the rough source outline misses
  const sea = new Uint8Array(W * H); let front = []; for (let k = 0; k < W * H; k++) if (!land[k] && !used[k]) front.push(k);
  const step = (list, f) => { const nx = []; for (const k of list) for (const d of [1, -1, W, -W]) { const m = k + d; if (m > 0 && m < W * H && f(m, k)) nx.push(m); } return nx; };
  for (let n = 0; n < 40; n++) front = step(front, (m) => land[m] && !sea[m] && (sea[m] = 1));
  front = []; for (let k = 0; k < W * H; k++) if (who[k]) front.push(k);
  for (let n = 0; n < 60 && front.length; n++) front = step(front, (m, k) => free(m) && sea[m] && land[m] === 1 && (who[m] = who[k]));
  // outlines: each stretch of border between two states is simplified once, so both sides match
  plan.forEach(([name], n) => {
    const me = n + 1, at = (i, j) => (i < 0 || j < 0 || i >= W || j >= H ? 0 : who[j * W + i]), next = new Map(), K = (i, j) => j * (W + 1) + i;
    const add = (a, b, o) => { const k = K(...a); if (!next.has(k)) next.set(k, []); next.get(k).push([b, o]); };
    for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) if (at(i, j) === me) { let o; if ((o = at(i, j - 1)) !== me) add([i, j], [i + 1, j], o); if ((o = at(i + 1, j)) !== me) add([i + 1, j], [i + 1, j + 1], o); if ((o = at(i, j + 1)) !== me) add([i + 1, j + 1], [i, j + 1], o); if ((o = at(i - 1, j)) !== me) add([i, j + 1], [i, j], o); }
    const rings = [];
    for (const k0 of next.keys()) while (next.get(k0).length) {
      const loop = []; let k = k0; while (next.has(k) && next.get(k).length) { const [b, o] = next.get(k).pop(); loop.push([k % (W + 1), Math.floor(k / (W + 1)), o]); k = K(...b); }
      let a = 0; for (let p = 0, q = loop.length - 1; p < loop.length; q = p++) a += loop[q][0] * loop[p][1] - loop[p][0] * loop[q][1];
      if (a / 2 < 60) continue; // holes and specks
      const s = Math.max(0, loop.findIndex((p, i) => p[2] !== loop[(i + loop.length - 1) % loop.length][2])), L = [...loop.slice(s), ...loop.slice(0, s)], pts = [];
      for (let i = 0; i < L.length; ) { let e = i; while (e < L.length && L[e][2] === L[i][2]) e++; let arc = [...L.slice(i, e), L[e % L.length]].map((p) => [p[0], p[1]]); const h = arc.length >> 1, shut = arc[0].join() === arc[arc.length - 1].join();
        const flip = !shut && (arc[0][1] - arc[arc.length - 1][1] || arc[0][0] - arc[arc.length - 1][0]) > 0; if (flip) arc.reverse(); arc = shut ? [...dp(arc.slice(0, h + 1), 0.8).slice(0, -1), ...dp(arc.slice(h), 0.8)] : dp(arc, 0.8); if (flip) arc.reverse(); pts.push(...arc.slice(0, -1)); i = e; }
      const enc = []; let lx = 0, ly = 0; [...pts, pts[0]].forEach(([x, yy], i, all) => { const X = X0 * 100 + x, Y = Y0 * 100 + yy, m = i ? Math.ceil(Math.max(Math.abs(x - all[i - 1][0]), Math.abs(yy - all[i - 1][1])) / 25) : 1, px = lx, py = ly;
        for (let t = 1; t <= m; t++) { const qx = i ? Math.round(px + ((X - px) * t) / m) : X, qy = i ? Math.round(py + ((Y - py) * t) / m) : Y; if (i && qx === lx && qy === ly) continue; enc.push(qx - lx, qy - ly); lx = qx; ly = qy; } });
      rings.push(enc);
    }
    out[`${name} ${y}`] = ['clio', rings];
  });
}
const A = rd('../data/eras/1938.json'), aden = A.u.filter((u) => /Aden Protectorate/.test(u.name)); if (aden.length !== 2) throw new Error('1938: expected two Aden Protectorates');
const halves = A.f.filter((f) => aden.some((u) => u.id === f.k)).flatMap((f) => f.r).map((r) => { const o = []; let x = 0, y = 0; for (let i = 0; i < r.length; i += 2) { x += r[i]; y += r[i + 1]; o.push([x, y]); } if (o[0].join() === o[o.length - 1].join()) o.pop(); return o; }).filter((p) => !(p[0][0] > 5200 && p[0][1] < 1300));
if (halves.length !== 2) throw new Error('1938: expected one outline for each Aden Protectorate');
{ // joined along the border they share
  const [a, b] = halves, inB = new Set(b.map(String)), inA = new Set(a.map(String)), outer = (p, other) => { const n = p.length, s = p.findIndex((q, i) => other.has(String(q)) && !other.has(String(p[(i + 1) % n]))), o = []; for (let k = s; ; k = (k + 1) % n) { o.push(p[k]); if (o.length > 1 && other.has(String(p[k]))) return o; } };
  const oa = outer(a, inB); let ob = outer(b, inA); if (String(ob[0]) !== String(oa[oa.length - 1])) ob = ob.reverse();
  if (String(ob[0]) !== String(oa[oa.length - 1]) || String(ob[ob.length - 1]) !== String(oa[0])) throw new Error('1938: the two Aden Protectorates do not meet');
  const all = [...oa, ...ob.slice(1)], enc = []; let x = 0, y = 0; for (const [p, q] of all) { enc.push(p - x, q - y); x = p; y = q; } out['Aden Protectorate'] = ['cshapes38', [enc]];
}
const e = JSON.parse(fs.readFileSync(F, 'utf8'));
for (const [name, [s, r]] of Object.entries(out)) {
  e.u = e.u.filter((u) => u.name !== name); e.f = e.f.filter((f) => f.k !== name); e.u.push({ id: name, name, src: s }); e.f.push({ k: name, r });
  console.log(name, r.map((q) => { const p = dec(q); let a = 0; for (let i = 0, k = p.length - 1; i < p.length; k = i++) a += (p[i][0] - p[k][0]) * rad * (2 + Math.sin(p[k][1] * rad) + Math.sin(p[i][1] * rad)); return Math.round(Math.abs((a * 6371 * 6371) / 2)) + ' km² (' + p.length + ')'; }).join(' + '));
}
fs.writeFileSync(F, JSON.stringify(e));
