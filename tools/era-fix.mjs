// Hand corrections for the approximate time periods (eraFix in history.mjs), applied after a map is built.
// build-eras.mjs calls applyEraFix for each older era. Run on its own, this patches the built files in ../data/eras/
// directly (the source downloads are not needed):   node era-fix.mjs
// Every step can be applied twice with the same result.
//   drop:  outlines to take off the map
//   merge: { from: into } – the first outline becomes part of the second
//   add:   { name: { from, parts: [{ unit, box? }], label, today, ...fields } } – a unit the source lacks, built from outlines on
//          the built map of another year (from); box [w, s, e, n] keeps only the rings centred inside it
//   set:   { name: { name, ruler, status, note, kind, quiz, aliases } } – a ruler gives "Ruled by <ruler>"; ruler '' makes it independent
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

export function applyEraFix(key, units, feats, problems = []) {
  const fx = eraFix[key]; if (!fx) return;
  const pick = (sel) => {
    const [nm, iso] = sel.split('@');
    const l = units.filter((u) => u.name === nm && (!iso || (u.today[0] && u.today[0][0] === iso)));
    if (l.length > 1) problems.push(`${key} eraFix: "${sel}" matches ${l.length} outlines`);
    return l.length === 1 ? l[0] : null;
  };
  const remove = (u) => { units.splice(units.indexOf(u), 1); for (let i = feats.length - 1; i >= 0; i--) if (feats[i].k === u.id) feats.splice(i, 1); };
  for (const sel of fx.drop || []) { const u = pick(sel); if (u) remove(u); }
  for (const [name, v] of Object.entries(fx.add || {})) {
    if (units.some((u) => u.name === name && u.borrowed)) continue;
    const src = JSON.parse(fs.readFileSync(path.join(ERAS, v.from + '.json'), 'utf8')), rings = []; let from0 = '';
    for (const p of v.parts) {
      const su = src.u.find((u) => u.name === p.unit); from0 = from0 || (su && su.src); if (!su) { problems.push(`${key} eraFix add ${name}: no ${p.unit} in ${v.from}`); continue; }
      for (const f of src.f) if (f.k === su.id) for (const r of f.r) { const c = mean(dec(r)); if (!p.box || (c[0] > p.box[0] && c[1] > p.box[1] && c[0] < p.box[2] && c[1] < p.box[3])) rings.push(r); }
    }
    if (!rings.length) continue;
    const id = key + '.add' + units.length, pts = rings.map(dec), { from, parts, ...rest } = v;
    const span = Math.max(...pts.flat().map((q) => gcDist(v.label, q)));
    feats.push({ k: id, r: rings });
    units.push({ id, kind: 'state', status: '', ruler: '', group: '', note: '', wiki: name.replace(/ /g, '_'), aliases: [], quiz: true, ...rest, name, src: from0, borrowed: v.from, area: Math.round(pts.reduce((s, p) => s + ringKm2(p), 0)), span: +span.toFixed(2) });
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
  for (const [sel, v] of Object.entries(fx.set || {})) {
    const u = pick(sel) || (v.name ? pick(v.name) : null); // already renamed on an earlier run
    if (!u) { problems.push(`${key} eraFix: not found: ${sel}`); continue; }
    if (v.name) u.name = v.name;
    if (v.ruler !== undefined) { u.ruler = v.ruler; u.kind = v.ruler ? 'dep' : 'state'; u.status = v.ruler ? `Ruled by ${v.ruler}` : ''; }
    if (v.status !== undefined) { u.status = v.status; if (v.status && u.kind === 'state') u.kind = 'dep'; }
    if (v.kind) u.kind = v.kind;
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
