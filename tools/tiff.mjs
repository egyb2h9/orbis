// A small reader for the single-band, 8-bit GeoTIFFs of the Köppen-Geiger maps (no libraries needed).
// Handles strips or tiles, no compression, Deflate or LZW, with or without horizontal differencing.
import fs from 'node:fs';
import zlib from 'node:zlib';

function lzw(src) {
  const out = []; let dict, bits, next, prev = null, pos = 0;
  const reset = () => { dict = []; for (let i = 0; i < 256; i++) dict[i] = [i]; dict[256] = dict[257] = null; next = 258; bits = 9; };
  const read = () => { let v = 0; for (let i = 0; i < bits; i++) { const b = pos >> 3; if (b >= src.length) return 257; v = (v << 1) | ((src[b] >> (7 - (pos & 7))) & 1); pos++; } return v; };
  reset();
  for (;;) {
    const c = read(); if (c === 257) break;
    if (c === 256) { reset(); prev = null; continue; }
    let e;
    if (c < next && dict[c]) e = dict[c]; else if (prev) e = prev.concat(prev[0]); else break;
    for (const b of e) out.push(b);
    if (prev) { dict[next++] = prev.concat(e[0]); if (next + 1 >= 1 << bits && bits < 12) bits++; }
    prev = e;
  }
  return Uint8Array.from(out);
}

export function readTiff(file) {
  const b = fs.readFileSync(file), le = b.toString('latin1', 0, 2) === 'II';
  const u16 = (o) => (le ? b.readUInt16LE(o) : b.readUInt16BE(o)), u32 = (o) => (le ? b.readUInt32LE(o) : b.readUInt32BE(o));
  const f64 = (o) => (le ? b.readDoubleLE(o) : b.readDoubleBE(o));
  if (u16(2) !== 42) throw new Error('not a classic TIFF (BigTIFF is not handled)');
  const ifd = u32(4), n = u16(ifd), T = {};
  const SZ = { 1: 1, 2: 1, 3: 2, 4: 4, 5: 8, 11: 4, 12: 8, 16: 8 };
  for (let i = 0; i < n; i++) {
    const e = ifd + 2 + i * 12, tag = u16(e), type = u16(e + 2), cnt = u32(e + 4), size = SZ[type] * cnt, at = size <= 4 ? e + 8 : u32(e + 8);
    const v = []; for (let k = 0; k < cnt; k++) { const o = at + k * SZ[type]; v.push(type === 3 ? u16(o) : type === 4 ? u32(o) : type === 12 ? f64(o) : type === 1 || type === 2 ? b[o] : u32(o)); }
    T[tag] = v;
  }
  const W = T[256][0], H = T[257][0], comp = (T[259] || [1])[0], pred = (T[317] || [1])[0], bps = T[258][0];
  if (bps !== 8) throw new Error('only 8-bit images are handled, this one is ' + bps);
  const tiled = !!T[322], tw = tiled ? T[322][0] : W, th = tiled ? T[323][0] : (T[278] || [H])[0];
  const offs = tiled ? T[324] : T[273], cnts = tiled ? T[325] : T[279];
  const px = new Uint8Array(W * H), across = Math.ceil(W / tw);
  offs.forEach((off, i) => {
    let d = b.subarray(off, off + cnts[i]);
    d = comp === 1 ? d : comp === 8 || comp === 32946 ? zlib.inflateSync(d) : comp === 5 ? lzw(d) : (() => { throw new Error('compression ' + comp); })();
    const x0 = (i % across) * tw, y0 = Math.floor(i / across) * th;
    for (let y = 0; y < th && y0 + y < H; y++) {
      if (pred === 2) for (let x = 1; x < tw; x++) d[y * tw + x] = (d[y * tw + x] + d[y * tw + x - 1]) & 255;
      for (let x = 0; x < tw && x0 + x < W; x++) px[(y0 + y) * W + x0 + x] = d[y * tw + x];
    }
  });
  const scale = T[33550], tie = T[33922]; // degrees per pixel, and the top-left corner
  return { W, H, px, lon0: tie ? tie[3] : -180, lat0: tie ? tie[4] : 90, dx: scale ? scale[0] : 360 / W, dy: scale ? scale[1] : 180 / H, comp, tiled };
}
