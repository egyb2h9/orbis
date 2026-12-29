// Bundles the quiz photos for the claude.ai artifact, which can hold at most 512 files.
// Usage: node tools/photo-packs.mjs   (run after wonders-build, before publishing the artifact)
//
// Writes packs/<cat>-<n>.json ({ "data/wonders/x.jpg": "<the JPEG in base64>" }, about 1.5 MB of photos a file
// so the first one shows quickly; JSON because the artifact serves only known file types)
// and packs/index.json ({ "data/wonders/x.jpg": "<cat>-<n>" }). index.html reads them when PHOTO_PACKS is on;
// the website build turns PHOTO_PACKS off and keeps the loose photos, so packs/ is never deployed
// and is not kept in git. Publish packs/ to the artifact in place of data/wonders/*.jpg.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const out = path.join(root, 'packs');
const W = [...JSON.parse(fs.readFileSync(path.join(root, 'data/wonders.json'), 'utf8')), ...JSON.parse(fs.readFileSync(path.join(root, 'data/ocean.json'), 'utf8')).life.map((x) => ({ ...x, cat: 'sealife' }))];
fs.rmSync(out, { recursive: true, force: true });
fs.mkdirSync(out);
const MAX = 1.5e6;
const index = {}, bufs = {}, count = {};
for (const w of W) {
  if (!w.img) continue;
  if (!/^data\/wonders\/[\w-]+\.jpg$/.test(w.img)) throw new Error('photo-packs: unexpected photo path ' + w.img);
  const b = fs.readFileSync(path.join(root, w.img));
  if (b[0] !== 0xff || b[1] !== 0xd8) throw new Error('photo-packs: not a JPEG: ' + w.img);
  let n = count[w.cat] || 1, name = w.cat + '-' + n;
  let size = (bufs[name] || []).reduce((t, x) => t + x[1].length, 0);
  if (size && size + b.length > MAX) { count[w.cat] = ++n; name = w.cat + '-' + n; size = 0; }
  count[w.cat] = n;
  (bufs[name] ||= []).push([w.img, b]);
  index[w.img] = name;
}
for (const [cat, list] of Object.entries(bufs)) fs.writeFileSync(path.join(out, cat + '.json'), JSON.stringify(Object.fromEntries(list.map(([k, b]) => [k, b.toString('base64')]))));
fs.writeFileSync(path.join(out, 'index.json'), JSON.stringify(index));
const files = fs.readdirSync(out);
console.log(`photo-packs: ${Object.keys(index).length} photos in ${files.length - 1} packs:`,
  files.map((f) => `${f} ${(fs.statSync(path.join(out, f)).size / 1e6).toFixed(1)} MB`).join(', '));
