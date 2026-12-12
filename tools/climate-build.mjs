// Builds the climate data from the Köppen-Geiger maps of Beck et al. (2023), Scientific Data 10, 724, for 1991–2020.
//   data/climate.png  the 0.1° map, one pixel per 0.1°, value = class number × 8 (0 = sea), so the browser can read it back
//   data/climate.json the classes, and the climate at each capital, read from the 1 km map
// Usage: node tools/climate-build.mjs <folder holding 1991_2020/koppen_geiger_0p1.tif and 1991_2020/koppen_geiger_0p00833333.tif>
import fs from 'node:fs';
import zlib from 'node:zlib';
import { readTiff } from './tiff.mjs';

const dir = process.argv[2];
if (!dir) throw new Error('usage: node tools/climate-build.mjs <folder with the 1991_2020 GeoTIFFs>');
const out = (f) => new URL('../data/' + f, import.meta.url);

// [code, short name, plain description] in the order of the map's class numbers 1–30
const CLASSES = [
  ['Af', 'Tropical rainforest', 'hot and wet all year'],
  ['Am', 'Tropical monsoon', 'hot all year, with a short dry season'],
  ['Aw', 'Tropical savanna', 'hot all year, with a long dry season'],
  ['BWh', 'Hot desert', 'very little rain, and hot'],
  ['BWk', 'Cold desert', 'very little rain, with cold winters'],
  ['BSh', 'Hot semi-arid', 'dry grassland or scrub, hot'],
  ['BSk', 'Cold semi-arid', 'dry grassland or scrub, with cold winters'],
  ['Csa', 'Mediterranean, hot summer', 'hot, dry summers and mild, wet winters'],
  ['Csb', 'Mediterranean, warm summer', 'warm, dry summers and mild, wet winters'],
  ['Csc', 'Mediterranean, cool summer', 'cool, dry summers and mild, wet winters'],
  ['Cwa', 'Humid subtropical, dry winter', 'hot, wet summers and mild, dry winters'],
  ['Cwb', 'Subtropical highland', 'mild, wet summers and dry winters, often high up'],
  ['Cwc', 'Cold subtropical highland', 'cool, wet summers and dry winters, high up'],
  ['Cfa', 'Humid subtropical', 'hot summers, mild winters, rain all year'],
  ['Cfb', 'Oceanic', 'mild summers, cool winters, rain all year'],
  ['Cfc', 'Subpolar oceanic', 'cool summers, cold winters, rain all year'],
  ['Dsa', 'Continental, dry hot summer', 'hot, dry summers and cold winters'],
  ['Dsb', 'Continental, dry warm summer', 'warm, dry summers and cold winters'],
  ['Dsc', 'Subarctic, dry summer', 'short, cool, dry summers and cold winters'],
  ['Dsd', 'Subarctic, dry summer, very cold winter', 'short, dry summers and very cold winters'],
  ['Dwa', 'Continental, dry winter, hot summer', 'hot, wet summers and cold, dry winters'],
  ['Dwb', 'Continental, dry winter, warm summer', 'warm, wet summers and cold, dry winters'],
  ['Dwc', 'Subarctic, dry winter', 'short, cool summers and cold, dry winters'],
  ['Dwd', 'Subarctic, dry winter, very cold winter', 'short summers and very cold, dry winters'],
  ['Dfa', 'Humid continental, hot summer', 'hot summers, cold winters, rain all year'],
  ['Dfb', 'Humid continental, warm summer', 'warm summers, cold winters, rain all year'],
  ['Dfc', 'Subarctic', 'short, cool summers and long, cold winters'],
  ['Dfd', 'Subarctic, very cold winter', 'short summers and extremely cold winters'],
  ['ET', 'Tundra', 'cold all year; the warmest month is just above freezing'],
  ['EF', 'Ice cap', 'below freezing all year'],
];

// ---- the 0.1° map as a greyscale PNG ----
const m = readTiff(`${dir}/1991_2020/koppen_geiger_0p1.tif`);
if (m.W !== 3600 || m.H !== 1800 || m.lon0 !== -180 || m.lat0 !== 90) throw new Error('unexpected 0.1° grid');
const crcT = new Int32Array(256).map((_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c; });
const crc = (buf) => { let c = -1; for (const x of buf) c = crcT[(c ^ x) & 255] ^ (c >>> 8); return (c ^ -1) >>> 0; };
const chunk = (type, data) => { const t = Buffer.from(type, 'latin1'), l = Buffer.alloc(4), c = Buffer.alloc(4); l.writeUInt32BE(data.length); c.writeUInt32BE(crc(Buffer.concat([t, data]))); return Buffer.concat([l, t, data, c]); };
const raw = Buffer.alloc((m.W + 1) * m.H);
for (let y = 0; y < m.H; y++) { raw[y * (m.W + 1)] = 0; for (let x = 0; x < m.W; x++) { const v = m.px[y * m.W + x]; raw[y * (m.W + 1) + 1 + x] = v >= 1 && v <= 30 ? v * 8 : 0; } }
const ihdr = Buffer.alloc(13); ihdr.writeUInt32BE(m.W, 0); ihdr.writeUInt32BE(m.H, 4); ihdr[8] = 8; ihdr[9] = 0; // 8-bit greyscale
const png = Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', ihdr), chunk('IDAT', zlib.deflateSync(raw, { level: 9 })), chunk('IEND', Buffer.alloc(0))]);
fs.writeFileSync(out('climate.png'), png);

// ---- each capital, from the 1 km map ----
const K = readTiff(`${dir}/1991_2020/koppen_geiger_0p00833333.tif`);
const cell = (lon, lat) => [Math.floor((lon - K.lon0) / K.dx), Math.floor((K.lat0 - lat) / K.dy)];
const val = (x, y) => (x < 0 || y < 0 || x >= K.W || y >= K.H ? 0 : K.px[y * K.W + x]);
const caps = JSON.parse(fs.readFileSync(out('capitals.json'), 'utf8'));
const res = {}, report = { sure: 0, near: 0, sea: 0, none: 0 };
for (const [key, [lon, lat, name]] of Object.entries(caps)) {
  let [x, y] = cell(lon, lat), v = val(x, y), moved = false;
  if (!v) { // a coastal capital can fall on a sea pixel: take the nearest land within about 5 km
    let best = null; for (let r = 1; r <= 6 && !best; r++) for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) { const w = val(x + dx, y + dy); if (w && (!best || dx * dx + dy * dy < best[0])) best = [dx * dx + dy * dy, x + dx, y + dy]; }
    if (!best) { report.none++; continue; } [, x, y] = best; v = val(x, y); moved = true; report.sea++;
  }
  // how settled is the climate around it? Count the land within about 5 km.
  let n = 0, same = 0, sameGroup = 0;
  for (let dy = -6; dy <= 6; dy++) for (let dx = -6; dx <= 6; dx++) { const w = val(x + dx, y + dy); if (!w) continue; n++; if (w === v) same++; if (CLASSES[w - 1][0][0] === CLASSES[v - 1][0][0]) sameGroup++; }
  const sure = same / n >= 0.75 && sameGroup / n >= 0.95; // used in the quiz only when the whole neighbourhood agrees
  sure ? report.sure++ : report.near++;
  res[key] = sure ? v : [v]; // [v] = on or near a boundary between climates
}
fs.writeFileSync(out('climate.json'), JSON.stringify({ source: 'Beck et al. (2023), Köppen-Geiger maps for 1991–2020, Scientific Data 10, 724', classes: CLASSES, caps: res }));
console.log(`climate.png ${png.length} bytes; capitals: ${report.sure} clearly in one climate, ${report.near} near a boundary, ${report.sea} moved off the sea, ${report.none} with no land nearby`);
