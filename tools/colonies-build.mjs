// Period outlines of Aden, Macau and Hong Kong for the old maps; writes them into enclaves.json (run after enclaves-build.mjs; twice is fine):
//   node colonies-build.mjs
// Macau: traced from "Macao and neighbouring islands", an inset (1:80,000) on the 1936 map "Macau" by the Serviço de Turismo de Macau
//   (Library of Congress, loc.gov/item/2002628197). The territory is printed in red. Placed by the Barrier Gate (113.5497 E, 22.2156 N);
//   the inset draws the islands a little too close to the peninsula, so Taipa is moved 0.004° and Coloane 0.007° south, onto their hills, village and beaches (OpenStreetMap). Recorded area: 11.6 km² in 1912, 13.8 km² in 1936, 15.1 km² in 1957 (Wikipedia, "Geography of Macau" and "Land reclamation in Macau").
//   Taipa was occupied in 1851 and Coloane in 1864, so the 1815 map has only the peninsula.
// Aden: coast traced from the Survey of India's sheet "Aden Protectorate", 1:253,440, 1914 (surveys of 1891-94 and 1901-04; loc.gov/item/2021668624).
//   No map found draws the land border. It follows the descriptions: the strip bought from the Sultan of Lahej in 1882 lay between Hiswa and Imad, reached "just
//   beyond the village of Imad on the north, and to Shaikh Othman on the north-west" (Imperial Gazetteer of India, 1885) and, with Sheikh Othman's district,
//   measured 39 sq mi; Aden proper 21 and Little Aden 15 (Handbook of Arabia, 1917): 75 sq mi (194 km²) in all. The line is set so the strip has about that area.
//   Little Aden was bought in 1868-69. On the 1880 map the 1882 strip is left out.
// Hong Kong until 1898: Hong Kong Island (1842) with Kowloon south of Boundary Street and Stonecutters Island (1860). The islands come from today's outline; Kowloon and
//   Stonecutters are drawn by hand from the treaty line and the shore before reclamation.
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const HERE = path.dirname(fileURLToPath(import.meta.url)), F = path.join(HERE, 'enclaves.json'), rad = Math.PI / 180;
const enc = (p) => { const o = []; let x = 0, y = 0; for (const [a, b] of [...p, p[0]]) { const qx = Math.round(a * 1000), qy = Math.round(b * 1000); if (o.length && qx === x && qy === y) continue; o.push((qx - x) / 10, (qy - y) / 10); x = qx; y = qy; } return o; }; // tenths of a step (0.001°): these places are too small for whole ones
const km2 = (p) => { let a = 0; for (let i = 0, k = p.length - 1; i < p.length; k = i++) a += (p[i][0] - p[k][0]) * rad * (2 + Math.sin(p[k][1] * rad) + Math.sin(p[i][1] * rad)); return Math.abs((a * 6371 * 6371) / 2); };
const pts = (s) => s.trim().split(/\s+/).map((q) => q.split(',').map(Number));
// Macau: dots of the inset, 50 to a kilometre
const M = (s, dy = 0) => pts(s).map(([x, y]) => [113.5497 + (x - 697) / 50 / (111.32 * Math.cos(22.17 * rad)), 22.2156 + dy - (y - 263) / 50 / 110.7]);
const macau = [M('695,266 719,285 705,305 740,315 757,345 730,380 718,395 660,406 640,395 625,425 612,441 599,435 603,415 620,385 637,350 638,330 650,318 668,310 668,300 640,303 625,295 625,282 645,280 660,290 672,285 685,272'),
  M('662,535 680,528 700,532 715,540 725,525 742,521 758,530 780,540 800,548 828,535 824,553 827,570 810,565 790,575 765,590 735,598 715,590 700,592 680,582 663,575', -0.004),
  M('693,760 703,725 720,705 745,690 765,675 800,663 835,660 850,668 870,668 885,685 903,698 895,715 870,713 850,725 825,720 805,735 800,755 808,775 800,792 770,790 745,783 715,797 693,785', -0.007)];
// Aden: dots of the sheet, 662 to a quarter of a degree of longitude; the lines 45°00' E and 12°45' N are at 711 and 691
const A = (s) => pts(s).map(([x, y]) => [45 + ((x - 711) / 662) * 0.25, 12.75 + ((691 - y) / 662) * 0.25 * Math.cos(12.8 * rad) * (111.32 / 110.62)]);
const HEAD = '765,505 790,545 775,585 765,593 700,598 660,605 636,618 640,637 655,640 680,650 683,672 712,691 745,686 780,700 800,702 808,692 822,697 840,680 850,668 848,645 850,632 835,628 822,612 808,595 812,565 822,480';
const little = A('250,700 243,735 270,748 300,758 310,775 365,772 385,786 395,752 430,765 435,725 470,740 500,728 497,708 470,690 440,680 430,668 410,660 385,647 340,647 310,655 290,662');
const strip = '955,200 830,205 640,300 545,440 551,470 560,500 600,492 635,492 682,512 681,478 745,440 760,470';
const aden = [A(strip + ' ' + HEAD + ' 850,400 880,330 911,284'), little], aden80 = [A('760,470 ' + HEAD), little];
// Hong Kong
const S = JSON.parse(fs.readFileSync(path.join(HERE, '../data/shapes.json'), 'utf8')), dec = (r) => { const o = []; let x = 0, y = 0; for (let i = 0; i < r.length; i += 2) { x += r[i]; y += r[i + 1]; o.push([x / S.q, y / S.q]); } return o; };
const has = (p, x, y) => { let c = false; for (let i = 0, k = p.length - 1; i < p.length; k = i++) if (p[i][1] > y !== p[k][1] > y && x < ((p[k][0] - p[i][0]) * (y - p[i][1])) / (p[k][1] - p[i][1]) + p[i][0]) c = !c; return c; };
const isle = S.f.filter((f) => f.k === 'HKG').flatMap((f) => f.r.map(dec)).find((p) => has(p, 114.2, 22.25)); if (!isle || km2(isle) > 100) throw new Error('Hong Kong Island not found');
const kowloon = pts('114.163,22.3275 114.178,22.3255 114.190,22.324 114.191,22.316 114.189,22.306 114.183,22.302 114.176,22.2965 114.172,22.2935 114.168,22.296 114.168,22.308 114.163,22.316'), stone = pts('114.129,22.322 114.134,22.326 114.142,22.324 114.143,22.320 114.135,22.319');
const e = JSON.parse(fs.readFileSync(F, 'utf8'));
for (const [name, src, r] of [['Aden', 'soi', aden], ['Aden 1880', 'soi', aden80], ['Macau', 'macau36', macau], ['Macau peninsula', 'macau36', macau.slice(0, 1)], ['Hong Kong 1880', 'hk80', [isle, kowloon, stone]]]) {
  e.u = e.u.filter((u) => u.name !== name); e.f = e.f.filter((f) => f.k !== name); e.u.push({ id: name, name, src }); e.f.push({ k: name, r: r.map(enc) });
  console.log(name, r.map((p) => km2(p).toFixed(1)).join(' + '), '=', r.reduce((s, p) => s + km2(p), 0).toFixed(1), 'km²');
}
fs.writeFileSync(F, JSON.stringify(e));
