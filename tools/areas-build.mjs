// Outlines of areas under special rule on the maps of 1900 to 1990, and of the three smallest countries; writes them into
// enclaves.json (run after enclaves-build.mjs and colonies-build.mjs; twice is fine):   node areas-build.mjs
// areas-src.json holds the downloaded outlines, simplified, each with its relation number:
// - Panama Canal Zone, Saar, Sanjak of Alexandretta: OpenHistoricalMap (public domain), cut to today's coastline where they take in sea.
//     Canal Zone: the outline of 1913-1935 for 1914 and 1920, and of 1935-1979 (with the Madden Dam area) from 1938. Recorded area 1,432 km² with its lakes.
//     Saar: League of Nations territory (1920-1935), and the Saar as separated in February 1946; 109 more municipalities joined it on 20 July 1946,
//     so the map of 1 July 1946 has the smaller outline.
//     Alexandretta: the Hatay State of 1938-39 had the borders of the sanjak.
// - Berlin in 1946: the city as enlarged in 1920 (OpenHistoricalMap, 1920-1945; small land swaps with the Soviet zone in August 1945 are not shown). Recorded area 878 km².
// - Zara (Zadar) and the border line between Italy and Yugoslavia, as agreed at Rapallo in November 1920, and from 1924 with Fiume (Rijeka) in Italy:
//     OpenHistoricalMap. The line is kept under l and used by the cede step of era-fix.mjs.
// - West Berlin: today's localities of the twelve western boroughs, without the part of Staaken west of the Wall (East German from 1951);
//     both from OpenStreetMap (ODbL), which maps the course of the Wall. Recorded area 480 km².
// - Vatican City (0.49 km²), Monaco's land (2.1 km², some of it reclaimed since the 1960s), San Marino (61 km²): OpenStreetMap (ODbL).
// - Tangier International Zone: border traced from the US Army Map Service 1:250,000 sheet NI 30-1 "Tangier" (1953; University of Texas,
//     on Wikimedia Commons as "Map of Tangier Zone (Morocco).jpg"), which prints it with a red band; coast from today's map. Recorded area 382 km² (also given as 373).
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const HERE = path.dirname(fileURLToPath(import.meta.url)), F = path.join(HERE, 'enclaves.json'), rad = Math.PI / 180;
const enc = (p) => { const o = []; let x = 0, y = 0; for (const [a, b] of [...p, p[0]]) { const qx = Math.round(a * 1000), qy = Math.round(b * 1000); if (o.length && qx === x && qy === y) continue; o.push((qx - x) / 10, (qy - y) / 10); x = qx; y = qy; } return o.map((v) => +v.toFixed(1)); };
const enc4 = (p) => { const o = []; let x = 0, y = 0; for (const [a, b] of [...p, p[0]]) { const qx = Math.round(a * 1e4), qy = Math.round(b * 1e4); if (o.length && qx === x && qy === y) continue; o.push((qx - x) / 100, (qy - y) / 100); x = qx; y = qy; } return o.map((v) => +v.toFixed(2)); }; // 0.0001° for Vatican City and Monaco
const km2 = (p) => { let a = 0; for (let i = 0, k = p.length - 1; i < p.length; k = i++) a += (p[i][0] - p[k][0]) * rad * (2 + Math.sin(p[k][1] * rad) + Math.sin(p[i][1] * rad)); return Math.abs((a * 6371 * 6371) / 2); };
const has = (p, x, y) => { let c = false; for (let i = 0, k = p.length - 1; i < p.length; k = i++) if (p[i][1] > y !== p[k][1] > y && x < ((p[k][0] - p[i][0]) * (y - p[i][1])) / (p[k][1] - p[i][1]) + p[i][0]) c = !c; return c; };
const S = JSON.parse(fs.readFileSync(path.join(HERE, '../data/shapes.json'), 'utf8')), dec = (r) => { const o = []; let x = 0, y = 0; for (let i = 0; i < r.length; i += 2) { x += r[i]; y += r[i + 1]; o.push([x / S.q, y / S.q]); } return o; };
const dp = (p, t) => { if (p.length < 3) return p; const a = p[0], b = p[p.length - 1]; let m = 0, mi = 0; for (let i = 1; i < p.length - 1; i++) { const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy), d = L < 1e-9 ? Math.hypot(p[i][0] - a[0], p[i][1] - a[1]) : Math.abs(dy * p[i][0] - dx * p[i][1] + b[0] * a[1] - b[1] * a[0]) / L; if (d > m) { m = d; mi = i; } } return m > t ? [...dp(p.slice(0, mi + 1), t).slice(0, -1), ...dp(p.slice(mi), t)] : [a, b]; };
// the part of some rings that is land of the given countries today, on a 0.002° grid
function land(rings, ids, G = 0.002) {
  const L = S.f.filter((f) => ids.includes(f.k)).flatMap((f) => f.r.map(dec)), P = rings.flat(), ext = (i, f) => f(...P.map((q) => q[i]));
  const near = L.filter((p) => { const xs = p.map((q) => q[0]), ys = p.map((q) => q[1]); return Math.max(...xs) > ext(0, Math.min) && Math.min(...xs) < ext(0, Math.max) && Math.max(...ys) > ext(1, Math.min) && Math.min(...ys) < ext(1, Math.max); });
  const x0 = ext(0, Math.min) - G, y0 = ext(1, Math.min) - G, W = Math.ceil((ext(0, Math.max) - x0) / G) + 2, H = Math.ceil((ext(1, Math.max) - y0) / G) + 2, on = new Uint8Array(W * H), at = (i, j) => i >= 0 && j >= 0 && i < W && j < H && on[j * W + i];
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { const x = x0 + (i + 0.5) * G, y = y0 + (j + 0.5) * G; if (rings.some((r) => has(r, x, y)) && near.some((r) => has(r, x, y))) on[j * W + i] = 1; }
  const next = new Map(), K = (i, j) => i + ',' + j, add = (a, b) => { const k = K(...a); if (!next.has(k)) next.set(k, []); next.get(k).push(b); };
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) if (at(i, j)) { if (!at(i, j - 1)) add([i, j], [i + 1, j]); if (!at(i + 1, j)) add([i + 1, j], [i + 1, j + 1]); if (!at(i, j + 1)) add([i + 1, j + 1], [i, j + 1]); if (!at(i - 1, j)) add([i, j + 1], [i, j]); }
  const out = [];
  for (const k0 of next.keys()) while (next.get(k0).length) { const loop = []; let k = k0; while (next.has(k) && next.get(k).length) { const [i, j] = k.split(',').map(Number); loop.push([x0 + i * G, y0 + j * G]); k = K(...next.get(k).pop()); }
    let a = 0; for (let p = 0, q = loop.length - 1; p < loop.length; q = p++) a += loop[q][0] * loop[p][1] - loop[p][0] * loop[q][1];
    if (a > 0 && km2(loop) > 0.5) { const h = loop.length >> 1; out.push([...dp(loop.slice(0, h + 1), G).slice(0, -1), ...dp([...loop.slice(h), loop[0]], G)].slice(0, -1)); } }
  return out;
}
const A = JSON.parse(fs.readFileSync(path.join(HERE, 'areas-src.json'), 'utf8')), r = (k) => A[k].r.map((p) => p.slice(0, -1));
// Tangier: dots of three views of the sheet at twice its size; 6°00' W is at 106.9, 5°45' W at 726.2 and 35°45' N at 849.2 on the scan
const V = (ox, oy, s) => s.trim().split(/\s+/).map((q) => q.split(',').map(Number)).map(([x, y]) => [x / 2.3652 + ox, y / 2.3652 + oy]).map(([x, y]) => [-6 + ((x - 106.9) / 619.3) * 0.25, 35.75 - ((y - 849.2) / 757) * 0.25]);
const tangier = [...V(560, 590, '535,72 560,105 580,150 590,200 594,255 597,315 610,340 650,370 695,400 715,440 740,490 765,530 780,590 782,640 768,690 766,750 765,810 757,860 742,900'),
  ...V(420, 900, '1050,200 1035,218 985,220 940,212 905,228 885,245 860,268 800,268 757,262 762,310 780,345 790,375 785,405 745,445 735,480 715,520 703,550 705,585 718,605 712,630 690,635 640,605 600,590 540,588 462,583 455,600 400,608 370,580 335,550 300,535 275,512 250,550 210,600 180,612 100,618'),
  ...V(90, 1030, '855,320 855,350 820,370 780,360 765,345 735,342 710,375 690,390 695,420 672,440 700,460 730,500 720,515 690,490 640,480 620,455 607,450 605,480 570,490 540,505 500,508 470,500 450,490 432,505 410,490 385,487 385,505 400,520 395,540 370,540 360,522 335,525 332,580 290,585 288,625 250,632 210,638 160,675 130,715 110,760 95,815 75,830 40,842'),
  [-6.05, 35.57], [-6.05, 35.9], [-5.7, 35.9]];
const e = JSON.parse(fs.readFileSync(F, 'utf8'));
for (const [name, src, R, en = enc] of [
  ['Tangier', 'tanger53', land([tangier], ['MAR'])], ['Panama Canal Zone 1914', 'ohm', land(r('Panama Canal Zone 1913'), ['PAN'])], ['Panama Canal Zone 1938', 'ohm', land(r('Panama Canal Zone 1935'), ['PAN'])],
  ['Saar 1920', 'ohm', r('Saar 1920')], ['Saar 1946', 'ohm', r('Saar 1946')], ['Alexandretta', 'ohm', land(r('Alexandretta'), ['TUR', 'SYR'])],
  ['West Berlin', 'osm', r('West Berlin')], ['Berlin 1946', 'ohm', r('Berlin 1946')], ['Zara', 'ohm', r('Zara')], ['San Marino', 'osm', r('San Marino')], ['Vatican City', 'osm', r('Vatican City'), enc4], ['Monaco', 'osm', r('Monaco'), enc4]]) {
  e.u = e.u.filter((u) => u.name !== name); e.f = e.f.filter((f) => f.k !== name); e.u.push({ id: name, name, src }); e.f.push({ k: name, r: R.map(en) });
  console.log(name, R.map((p) => km2(p).toFixed(1) + ' (' + p.length + ')').join(' + '), '=', R.reduce((s, p) => s + km2(p), 0).toFixed(1), 'km²');
}
e.l = Object.fromEntries(Object.entries(A).filter(([, a]) => a.line).map(([k, a]) => [k, a.line]));
fs.writeFileSync(F, JSON.stringify(e));
