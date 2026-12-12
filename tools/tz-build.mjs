// Usage: node tools/tz-build.mjs <zone.tab>  -> data/tz.json
// zone.tab is from the IANA time zone database (public domain), data.iana.org/time-zones/tzdb/zone.tab.
// Each country gets the zone of its capital: the zone.tab entry for its country code nearest the capital.
// Countries with several zones are listed on the console and checked by hand in FIX.
import fs from 'node:fs';
const tab = fs.readFileSync(process.argv[2], 'utf8').split('\n').filter((l) => l && l[0] !== '#').map((l) => l.split('\t'));
const dms = (s) => { const m = s.match(/^([+-])(\d+)([+-])(\d+)$/); const f = (sg, d, n) => { const deg = +d.slice(0, n), min = +d.slice(n, n + 2), sec = +(d.slice(n + 2) || 0); return (sg === '-' ? -1 : 1) * (deg + min / 60 + sec / 3600); }; return [f(m[3], m[4], 3), f(m[1], m[2], 2)]; };
const byCC = {}; for (const [cc, co, z] of tab) (byCC[cc] ||= []).push({ z, p: dms(co) });
const C = JSON.parse(fs.readFileSync('data/countries.json', 'utf8')), CAP = JSON.parse(fs.readFileSync('data/capitals.json', 'utf8'));
// Hand checks for countries with more than one zone (capital -> zone), from the zone.tab comments:
const FIX = {
  KAZ: 'Asia/Almaty', // zone.tab: Almaty is 'most of Kazakhstan', Astana included; the nearest point (Qostanay) is a different zone
  UNK: 'Europe/Belgrade', // Kosovo has no code in zone.tab; the tz database keeps Kosovo's clocks in Europe/Belgrade
};
const SKIP = new Set(['ATA', 'UMI', 'HMD']); // no capital or no people: no local time asked
const out = {};
for (const c of C) {
  if (SKIP.has(c.id)) continue; if (FIX[c.id] && !byCC[c.iso2]) { out[c.id] = FIX[c.id]; continue; }
  const zs = byCC[c.iso2]; if (!zs) { console.log('NO ZONE', c.id, c.name); continue; }
  const cap = c.capitals[0] && CAP[c.id + '|' + c.capitals[0][0]];
  let z = zs[0].z;
  if (zs.length > 1) {
    if (!cap) console.log('NO CAP', c.id);
    else { const d = (p) => Math.hypot((p[0] - cap[0]) * Math.cos(cap[1] * Math.PI / 180), p[1] - cap[1]); z = zs.slice().sort((a, b) => d(a.p) - d(b.p))[0].z; }
    if (FIX[c.id]) z = FIX[c.id];
    console.log('MULTI', c.id, c.capitals[0]?.[0], '->', z, ' of', zs.map((x) => x.z).join(' '));
  }
  out[c.id] = z;
}
fs.writeFileSync('data/tz.json', JSON.stringify(out));
console.log(Object.keys(out).length, 'countries');
