// Builds data/seabed.jpg, the map of the sea floor behind the ocean quizzes (4096 x 2048, whole world, -180 to 180).
//   node tools/seabed-build.mjs <etopo180.nc> <out.bmp>   then turn the .bmp into a .jpg (tools/seabed-build.ps1)
// Heights: ETOPO1 1 arc-minute global relief model (Amante and Eakins 2009, NOAA; free to use), every 4th value, from
// https://coastwatch.pfeg.noaa.gov/erddap/griddap/etopo180.nc?altitude[(-90):4:(90)][(-180):4:(180)] (downloaded 2026-12-28).
import fs from 'node:fs';
const [, , src, out] = process.argv, NX = 5401, NY = 2701, b = fs.readFileSync(src), off = b.length - NX * NY * 2 - ((NX * NY) % 2 ? 2 : 0), A = new Float32Array(NX * NY);
for (let i = 0; i < A.length; i++) A[i] = b.readInt16BE(off + i * 2);
const W = 4096, H = 2048, z = (x, y) => { // smooth between the values; x goes round, y stops at the poles
  x = ((x % 5400) + 5400) % 5400; y = Math.max(0, Math.min(NY - 1.001, y)); const i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j, k = j * NX + i;
  return (A[k] * (1 - u) + A[k + 1] * u) * (1 - v) + (A[k + NX] * (1 - u) + A[k + NX + 1] * u) * v; };
const RAMP = [[0, 150, 205, 210], [-150, 112, 180, 200], [-1000, 70, 140, 178], [-2500, 48, 108, 156], [-4000, 28, 74, 122], [-5200, 17, 48, 92], [-6500, 9, 27, 62], [-8000, 5, 14, 38], [-11000, 2, 5, 18]];
const col = (h) => { if (h >= 0) return RAMP[0].slice(1); let i = 1; while (i < RAMP.length - 1 && h < RAMP[i][0]) i++; const p = RAMP[i - 1], q = RAMP[i], t = Math.min(1, (h - p[0]) / (q[0] - p[0])); return [1, 2, 3].map((c) => p[c] + (q[c] - p[c]) * t); };
const row = W * 3, B = Buffer.alloc(54 + row * H); B.write('BM', 0); B.writeUInt32LE(B.length, 2); B.writeUInt32LE(54, 10); B.writeUInt32LE(40, 14); B.writeInt32LE(W, 18); B.writeInt32LE(H, 22); B.writeUInt16LE(1, 26); B.writeUInt16LE(24, 28);
for (let y = 0; y < H; y++) { const lat = -90 + ((y + 0.5) / H) * 180, gy = (lat + 90) * 15, c = Math.max(0.2, Math.cos((lat * Math.PI) / 180)), s = 5400 / W;
  for (let x = 0; x < W; x++) { const gx = ((x + 0.5) / W) * 5400, h = z(gx, gy), low = (v) => Math.min(0, v);
    const dx = (low(z(gx + s, gy)) - low(z(gx - s, gy))) / c, dy = low(z(gx, gy + s)) - low(z(gx, gy - s)); // light from the north-west; the slopes are stretched so that they show from far away
    const nx = -dx / 1500, ny = -dy / 1500, L = (-nx * 0.5 + ny * 0.5 + 0.75) / Math.hypot(nx, ny, 1) / 0.75, k = Math.max(0.45, Math.min(1.6, L)), o = 54 + y * row + x * 3, q = col(h);
    B[o] = Math.min(255, q[2] * k); B[o + 1] = Math.min(255, q[1] * k); B[o + 2] = Math.min(255, q[0] * k); } }
fs.writeFileSync(out, B); console.log('written', out);
