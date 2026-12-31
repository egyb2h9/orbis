// Checks to run before every publish:  node tools/check.mjs   (about a minute; exits 1 if anything is wrong)
//   1. the data: ids, photos, credits, pins, sentences, the quiz lists in index.html, translations
//   2. the game itself, in a hidden browser: every quiz opens, shows its number of questions, accepts its right answers and logs no errors;
//      wrong answers are fair; mix-ups and "From this country" work; the Daily for days already published has not changed; phone width in ten languages
//   3. the website build: a visitor who comes in the middle of an update gets a working page
// --data runs only part 1, --game parts 1 and 2, --update parts 1 and 3. Needs Microsoft Edge or Chrome (set BROWSER to its path if it is somewhere else). Nothing is sent anywhere.
import fs from 'fs'; import os from 'os'; import path from 'path'; import http from 'http'; import { spawn, execFileSync } from 'child_process'; import { fileURLToPath } from 'url';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), T0 = Date.now(), bad = [], ok = [];
const zz = (ms) => new Promise((r) => setTimeout(r, ms)), read = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8'), json = (f) => JSON.parse(read(f));
const test = (name, list) => { const L = [].concat(list || []).filter(Boolean); (L.length ? bad : ok).push(name); console.log(`${L.length ? 'WRONG' : 'ok   '} ${name}`); for (const x of L.slice(0, 12)) console.log('        ' + x); if (L.length > 12) console.log(`        … and ${L.length - 12} more`); };
const DAILY = { days: ['2026-12-20', '2026-12-22', '2026-12-23', '2026-12-24', '2026-12-25', '2026-12-26', '2026-12-27'], hash: 1422654225 }; // change only on purpose

// ---------- 1. the data ----------
const html = read('index.html'), W = json('data/wonders.json'), C = json('data/countries.json'), P = json('data/physical.json'), byC = Object.fromEntries(C.map((c) => [c.id, c]));
const twice = (L) => [...new Set(L.filter((x, i) => L.indexOf(x) !== i))];
test('every entry has its own id', twice(W.map((w) => w.id)));
test('every entry names real countries', W.filter((w) => !w.c.length || w.c.some((id) => !byC[id])).map((w) => w.id));
test('every photo is there, with its credit', W.filter((w) => w.img && (!fs.existsSync(path.join(ROOT, w.img)) || !w.credit?.license || !w.credit.page)).map((w) => w.id));
test('every photo licence is a free one', W.filter((w) => w.img && !/^(CC0|CC BY|CC-BY|Public domain|No restrictions|PD|Attribution|KOGL|OGL|GODL|FAL|Copyrighted free use|GFDL|GPL)/i.test(w.credit?.license || '')).map((w) => `${w.id}: ${w.credit?.license}`));
test('no photo is left over', fs.readdirSync(path.join(ROOT, 'data/wonders')).map((f) => 'data/wonders/' + f).filter((f) => !new Set([...W, ...json('data/ocean.json').life].map((w) => w.img)).has(f)));
{ const box = (L) => { let m = [1e9, 1e9, -1e9, -1e9]; for (const r of L) for (let i = 0; i < r.length; i += 2) m = [Math.min(m[0], r[i]), Math.min(m[1], r[i + 1]), Math.max(m[2], r[i]), Math.max(m[3], r[i + 1])]; return (m[2] - m[0]) * (m[3] - m[1]); }, area = (r) => { let a = 0; for (let i = 0; i < r.length; i += 2) { const j = (i + 2) % r.length; a += r[i] * r[j + 1] - r[j] * r[i + 1]; } return Math.abs(a) / 2; };
  test('every sea, strait, lake and island can be seen', Object.values(P).flat().filter((x) => x && x.poly && !x.ring && x.poly.reduce((n, r) => n + area(r), 0) < box(x.poly) * 0.06).map((x) => x.name + ': its shape is only slivers')); }
test('every entry has a text about it', W.filter((w) => !w.about || w.about.length < 40).map((w) => w.id));
test('sentences read well ("X comes from Y")', W.filter((w) => w.sent && (/\b(was|is|were|are)\b/.test(w.sent) || w.sent.length > 70)).map((w) => `${w.id}: ${w.sent}`));
// protected products (gi) are asked only by "Find the product", which has its own name
const cats = [...new Set(W.map((w) => w.cat))], set = (n) => new Set([...(html.match(new RegExp(`${n} = new Set\\(\\[([^\\]]*)\\]`)) || ['', ''])[1].matchAll(/'([^']+)'/g)].map((m) => m[1]));
const WT = set('WTYPES'), QZ = set('QUIZ');
test('every kind of entry is known to the game', cats.filter((k) => k !== 'gi' && !WT.has(k)).concat(cats.filter((k) => k !== 'gi' && !QZ.has(k)).map((k) => k + ' is not in QUIZ')));
const opts = [...html.match(/<select id="quiz"[\s\S]*?<\/select>/)[0].matchAll(/<option value="([^"]+)"/g)].map((m) => m[1]);
const cards = html.slice(html.indexOf('// ---------- the quiz chooser'), html.indexOf('const qzIsOpen'));
test('every quiz is in the chooser', opts.filter((o) => QZ.has(o) && o !== 'review' && !cards.includes(`'${o}'`)));
const names = fs.readdirSync(path.join(ROOT, 'data/i18n')).filter((f) => f.endsWith('.json')), keys = names.map((f) => [f, Object.keys(json('data/i18n/' + f).ui)]);
test('every language has the same texts', keys.filter(([, k]) => k.length !== keys[0][1].length).map(([f, k]) => `${f}: ${k.length}, not ${keys[0][1].length}`));
const about = html.slice(html.indexOf('<div id="about"'), html.indexOf('<div id="info"')), folded = [...about.matchAll(/<details>[\s\S]*?<\/details>/g)].map((m) => m[0]), n197 = C.filter((c) => c.country).length;
test('the Data panel: a short summary, then the details', [folded.length < 8 && 'groups are missing', !about.includes(`${n197} in all`) && `the summary should say ${n197} countries`, about.split('<h4>The details</h4>')[0].replace(/<[^>]+>/g, ' ').trim().split(/\s+/).length > 260 && 'the summary has grown too long', about.split('<li>').length !== folded.join('').split('<li>').length + about.split('<h4>The details</h4>')[0].split('<li>').length - 1 && 'an entry is outside the groups']);
// small places on the old maps: a click at each point must find the right one, and its outline must have about its recorded area (km²)
const ringsOf = (r) => { const o = []; let x = 0, y = 0; for (let i = 0; i < r.length; i += 2) { x += r[i]; y += r[i + 1]; o.push([x / 100, y / 100]); } return o; };
const within = (p, x, y) => { let c = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) if (p[i][1] > y !== p[j][1] > y && x < ((p[j][0] - p[i][0]) * (y - p[i][1])) / (p[j][1] - p[i][1]) + p[i][0]) c = !c; return c; };
const ALL90 = '1900 1914 1920 1938 1946 1960 1975 1990', SMALL = [
  [ALL90, 12.45, 43.94, 'San Marino', 55, 66], [ALL90, 7.42, 43.738, 'Monaco', 1.5, 2.6], ['1938 1946 1960 1975 1990', 12.4535, 41.9035, 'Vatican City', 0.3, 0.6], ['1900 1914 1920', 12.4535, 41.9035, 'Italy'], [ALL90, 1.55, 42.55, 'Andorra', 420, 500], [ALL90, 9.53, 47.14, 'Liechtenstein', 130, 180],
  ['1960 1975 1990', 13.3, 52.5, 'West Berlin', 470, 490], ['1960 1975 1990', 13.41, 52.52, 'East Germany'], ['1938', 36.17, 36.58, 'Sanjak of Alexandretta', 4300, 5000], ['1946', 36.17, 36.58, 'Turkey'], ['1914 1920 1938 1946 1960 1975', -79.56, 8.97, 'Panama Canal Zone', 1200, 1450], [ALL90.slice(5), -79.52, 8.98, 'Panama'], ['1990', -79.56, 8.97, 'Panama'],
  ['1900', 28, 36.2, 'Ottoman Empire'], ['1914 1920 1938 1946', 28, 36.2, 'Dodecanese', 2550, 2900], ['1960 1975 1990', 28, 36.2, 'Greece'], ['1914 1920 1938 1946', 26.98, 37.75, 'Greece'], ['1900 1914', 42.6, 15.34, 'Ottoman Empire'], ['1920 1938 1946 1960', 42.6, 15.34, 'Kamaran', 40, 125],
  ['1946', 125.4, 37.95, 'South Korea', 94000, 101000], ['1946', 126.55, 37.95, 'South Korea'], ['1946', 124.7, 37.965, 'South Korea'], ['1946', 128.55, 38.18, 'North Korea', 122000, 129000], ['1946', 127.3, 38.1, 'North Korea'], ['1960 1975 1990', 125.4, 37.95, 'North Korea'], ['1960 1975 1990', 128.55, 38.18, 'South Korea'],
  ['1946 1960', 140.315, 30.485, 'Japan'], ['1960', 128.43, 27.04, 'Japan'],
  ['1946', 129.4, 28.3, 'Ryukyu Islands', 3200, 3900], ['1960', 128, 26.6, 'Ryukyu Islands', 2100, 2500], ['1900 1914 1920 1938 1960 1975 1990', 129.4, 28.3, 'Japan'], ['1975 1990', 128, 26.6, 'Japan'], ['1946 1960', 142.21, 27.08, 'Bonin Islands', 50, 120], ['1960 1975 1990', 118.38, 24.45, 'Taiwan (Republic of China)'], ['1946', 118.38, 24.45, 'China (Republic of China)'],
  ['1946', 13.3, 52.5, 'Berlin', 860, 900], ['1946', 13.41, 52.52, 'Berlin'], ['1946', 12.9, 52.4, 'Eastern Germany'], ...[[13.94, 45.24], [14.21, 45.78], [14.02, 46], [13.73, 46.18], [13.78, 45.65], [14.4, 44.85], [15.25, 44.11], [16.87, 42.76]].flatMap(([x, y]) => [['1920 1938', x, y, 'Italy'], ['1914', x, y, 'Austria-Hungary']]), ['1938', 14.42, 45.34, 'Italy'], ['1920', 14.42, 45.34, 'Yugoslavia'],
  ['1920 1938 1946 1960', 14.5, 46.05, 'Yugoslavia'], ['1920 1938', 14.6, 45.1, 'Yugoslavia'], ['1946 1960', 13.94, 45.24, 'Yugoslavia'],
  ['1900', 41.7, 27.5, 'Jabal Shammar', 8e5, 9.5e5], ['1914', 41.7, 27.5, 'Jabal Shammar', 7e4, 1e5], ['1920', 41.7, 27.5, 'Jabal Shammar', 1.5e5, 1.9e5], ['1900', 46.7, 24.7, 'Jabal Shammar'], ['1900', 39.9, 29.8, 'Jabal Shammar'], ['1900', 49.6, 25.4, 'Ottoman Empire'], // Arabia
  ['1914 1920', 46.7, 24.7, 'Nejd and Hasa', 4.5e5, 5.5e5], ['1914 1920', 49.6, 25.4, 'Nejd and Hasa'], ['1920', 39.83, 21.42, 'Hejaz', 2.7e5, 3.3e5], ['1920', 39.6, 24.47, 'Hejaz'], ['1920', 41.08, 19.13, 'Hejaz'], ['1920', 42.5, 18.2, 'Asir', 8e4, 1.1e5], ['1900 1914 1920', 48.8, 15.95, 'Aden Protectorate', 2.6e5, 3.1e5], ['1900 1914', 39.83, 21.42, 'Ottoman Empire'], ['1914 1920', 51.2, 25.3, 'Qatar'],
  ['1938 1946', -5.8, 35.77, 'Tangier International Zone', 370, 400], ['1920', 7.0, 49.24, 'Territory of the Saar Basin', 1850, 1950], ['1946', 7.0, 49.24, 'Saar Protectorate', 1850, 1950],
  ['1900 1914 1920 1938', 155.8, 50.4, 'Japan'], ['1900 1914 1920 1938', 147.9, 45, 'Japan'], ['1946 1960 1975 1990', 155.8, 50.4, 'Soviet Union'], ['1946 1960 1975 1990', 147.9, 45, 'Soviet Union'], [ALL90, -42, 72, 'Greenland', 2.0e6, 2.3e6],
  ['1900 1914 1920', 15.6, 78.2, 'Spitsbergen (Svalbard)'], ['1938 1946 1960 1975 1990', 15.6, 78.2, 'Norway'], ['1920 1938 1946 1960 1975 1990', 47.7, 29.3, 'Kuwait'], ['1900 1914', 155.3, -6.2, 'German New Guinea'],
  ['1938 1946 1960', 45.02, 12.785, 'Aden Colony', 170, 215], ['1938 1946 1960', 44.9, 13.1, 'Western Aden Protectorate', 4e4, 6e4], ['1880', 45.02, 12.785, 'British Raj'], ['1900 1914 1920', 45.02, 12.785, 'British India'], ['1900 1914 1920', 45.034, 12.8, 'British India'], ['1938 1946 1960', 45.034, 12.8, 'Aden Colony'], ['1900 1914 1920 1938 1946 1960', 45.02, 12.8, null], /* Aden harbour */
  ['1880', 114.2, 22.25, 'Hong Kong', 80, 105], ['1880', 114.1, 22.42, 'Manchu Empire'], ['1900 1914 1920 1938 1946 1960 1975 1990', 114.1, 22.42, 'Hong Kong', 950, 1100], ['1815', 113.545, 22.195, 'Macau', 3, 6], ['1880 1900 1914 1920 1938 1946 1960 1975 1990', 113.558, 22.158, 'Macau', 11, 17],
  ['1815 1880 1900 1914 1920 1938 1946 1960 1975 1990', -5.35, 36.13, 'Gibraltar', 4, 8], ['1815 1880 1900 1914 1920 1938 1946 1960 1975 1990', -5.36, 35.89, 'Spain'], ['1900 1914 1920 1938 1946 1960 1975 1990', -2.945, 35.29, 'Spain']];
{ const j = json('data/shapes.json'), at = (x, y) => (j.f.find((f) => f.r.reduce((c, r) => c !== within(ringsOf(r), x, y), false)) || {}).k; test('tiny countries on today\'s map have their true outline', [['MCO', 7.42, 43.738], ['MCO', 7.428, 43.739], ['FRA', 7.423, 43.7435], ['FRA', 7.4, 43.725], ['VAT', 12.453, 41.903], ['ITA', 12.4663, 41.9031], ['ITA', 12.4964, 41.9028], ['SMR', 12.45, 43.94]].flatMap(([k, x, y]) => (at(x, y) === k ? [] : [`${at(x, y) || 'nothing'} at ${x}, ${y} where ${k} should be`]))); }
const eraOf = {}; test('small places on the old maps are where they belong', SMALL.flatMap(([ys, x, y, name, lo, hi]) => ys.split(' ').map((e) => { const j = (eraOf[e] ||= json(`data/eras/${e}.json`)), f = j.f.filter((g) => !g.p).find((g) => g.r.reduce((c, r) => c !== within(ringsOf(r), x, y), false)), u = f && j.u.find((z) => z.id === f.k);
  if (!name) return u ? `${e}: ${u.name} at ${x}, ${y}, where nothing should be` : '';
  return !u || u.name !== name ? `${e}: ${u ? u.name : 'nothing'} where ${name} should be` : lo && (u.area < lo || u.area > hi) ? `${e}: ${name} is ${u.area} km²` : ''; })));
if (process.argv.includes('--data')) finish();

// ---------- 2. the game, in hidden browsers side by side ----------
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.jpg': 'image/jpeg', '.png': 'image/png', '.woff2': 'font/woff2' };
const srv = http.createServer((q, s) => { const f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0]).replace(/\/$/, '/index.html')); if (!f.startsWith(ROOT + path.sep) || !fs.existsSync(f) || !fs.statSync(f).isFile()) { s.writeHead(404); return s.end(); } s.writeHead(200, { 'Content-Type': TYPES[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(s); });
await new Promise((r) => srv.listen(0, '127.0.0.1', r)); const URL0 = `http://127.0.0.1:${srv.address().port}/`;
const exe = [process.env.BROWSER, 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', 'C:/Program Files/Google/Chrome/Application/chrome.exe', '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/usr/bin/google-chrome', '/usr/bin/chromium'].find((x) => x && fs.existsSync(x));
if (!exe) { console.log('No Edge or Chrome found: set BROWSER to its path.'); process.exit(1); }
const prof = fs.mkdtempSync(path.join(os.tmpdir(), 'orbis-check-'));
const br = spawn(exe, ['--headless=new', '--remote-debugging-port=0', '--user-data-dir=' + prof, '--no-first-run', '--mute-audio', '--window-size=1280,860', 'about:blank'], { stdio: 'ignore' });
let port; for (let i = 0; i < 60 && !port; i++) { await zz(250); try { port = fs.readFileSync(path.join(prof, 'DevToolsActivePort'), 'utf8').split('\n')[0]; } catch {} }
const base = `http://127.0.0.1:${port}`;
async function tab() { // a tab of its own, with its own storage
  const ver = await (await fetch(base + '/json/version')).json(), ws = new WebSocket(ver.webSocketDebuggerUrl); await new Promise((r) => (ws.onopen = r));
  let n = 0, sid; const wait = {}, errors = [];
  ws.onmessage = (m) => { const d = JSON.parse(m.data); if (d.id) { wait[d.id]?.(d); delete wait[d.id]; } else if (d.method === 'Runtime.exceptionThrown') errors.push(d.params.exceptionDetails.exception?.description?.split('\n')[0] || d.params.exceptionDetails.text); else if (d.method === 'Runtime.consoleAPICalled' && d.params.type === 'error') errors.push(d.params.args.map((a) => a.value || a.description).join(' ')); };
  const cmd = (method, params = {}) => new Promise((r) => { const id = ++n; wait[id] = (d) => r(d.result || { error: d.error }); ws.send(JSON.stringify({ id, method, params, ...(sid ? { sessionId: sid } : {}) })); });
  const { browserContextId } = await cmd('Target.createBrowserContext'), { targetId } = await cmd('Target.createTarget', { url: 'about:blank', browserContextId, width: 1280, height: 860 });
  sid = (await cmd('Target.attachToTarget', { targetId, flatten: true })).sessionId; await cmd('Runtime.enable'); await cmd('Page.enable');
  const ev = async (f, ...a) => { const r = await cmd('Runtime.evaluate', { expression: `(${f})(...${JSON.stringify(a)})`, awaitPromise: true, returnByValue: true }); if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text); return r.result?.value; };
  const open = async () => { await cmd('Page.navigate', { url: URL0 }); for (let i = 0; i < 120; i++) { await zz(200); if (await ev(() => !!(window.__orbis && document.querySelector('#qzDaily') && document.querySelector('#ptext').textContent)).catch(() => 0)) break; } await zz(700); await ev(HELP); };
  return { cmd, ev, open, errors };
}
const HELP = () => {
  window.S = (s) => document.querySelector(s); window.zz = (ms) => new Promise((r) => setTimeout(r, ms));
  window.play = async (m) => { const q = S('#quiz'); q.value = m; q.dispatchEvent(new Event('change', { bubbles: true })); for (let i = 0; i < 60; i++) { await zz(100); if (__orbis.game.mode === m && __orbis.game.cur && S('#ptext').textContent) break; } await zz(250); };
  window.shown = (e) => !!e && !!e.offsetParent; window.seen = (e) => !!e && e.checkVisibility(); // seen: also for boxes that float (position: fixed)
  window.next = async () => { (shown(S('#next')) ? S('#next') : S('#next2')).click(); await zz(40); };
};
const jobs = [];
const all = async () => { for (const r of await Promise.allSettled(jobs)) { if (r.status === 'fulfilled') r.value(); else test('a check could not finish', String(r.reason)); } jobs.length = 0; };
// --game runs only a to d, --update only e: each takes about half a minute, one after the other, because every tab draws a globe
if (!process.argv.includes('--update')) {
// a. every quiz, shared between two tabs
const QUIZZES = opts.filter((o) => QZ.has(o)), seenLen = {};
for (const part of [0, 1]) jobs.push((async () => {
  const t = await tab(), L = QUIZZES.filter((_, i) => i % 2 === part), wrong = []; await t.open();
  for (const m of L) {
    const e0 = t.errors.length;
    const r = await t.ev(async (m) => {
      try {
        await play(m); const g = __orbis.game; if (g.mode !== m) return { m, err: 'did not open (still ' + g.mode + ')' };
        const n = parseInt((S('#lenBtn').textContent.match(/\d+\s*$/) || S('#lenBtn').textContent.match(/\d+/) || [0])[0], 10); if (!shown(S('#lenBtn')) || !n) if (m !== 'labelm') return { m, err: 'no number of questions' }; // "Label the map" is one map, not a list
        if (m === 'labelm') return { m, n: 1 };
        for (let i = 0; i < 4; i++) {
          const c = g.cur; if (!c) return { m, err: 'no question' }; if (!S('#ptext').textContent.trim()) return { m, err: 'question without words' };
          const a = !shown(S('#form')) ? null : g.q === 'capq' ? c.capitals[0][0] : c.ph ? c.name : c.cat ? __orbis.byId[c.c[0]]?.name : ['globe', 'flags', 'shape', 'script', 'endo', 'bigc', 'curq'].includes(g.q) ? c.name : null;
          if (a) { S('#answer').value = a; S('#go').click(); await zz(60); if (!g.revealed || !/^Yes/.test(S('#fb').textContent)) return { m, err: `"${a}" was not accepted for ${c.id}: ${S('#fb').textContent}` }; }
          else { const b = [...document.querySelectorAll('#qbtns button')].find((x) => /Reveal|Give up/.test(x.textContent) && shown(x)); if (!b) return { m, n }; b.click(); await zz(80); if (!g.revealed) return { m, err: 'Reveal did nothing' }; if (S('#fb').textContent.length < 5 || /undefined|NaN|null/.test(S('#fb').textContent)) return { m, err: 'odd answer text: ' + S('#fb').textContent }; }
          await next();
        }
        return { m, n };
      } catch (e) { return { m, err: String(e) }; }
    }, m);
    if (r.err) wrong.push(`${m}: ${r.err}`); seenLen[m] = r.n; for (const e of t.errors.slice(e0)) wrong.push(`${m}: error: ${e}`);
  }
  return () => test(`quizzes open, count and accept answers (${L.length} of ${QUIZZES.length})`, wrong);
})());
// b. fair wrong answers, mix-ups, "From this country", the Daily
jobs.push((async () => {
  const t = await tab(); await t.open();
  const own = (e) => 'could not finish: ' + String(e.message || e).split('\n')[0]; // one broken check must not hide the others
  const fair = await t.ev(async () => {
    const out = []; if (!S('#mc').checked) S('#mc').click();
    for (const m of ['globe', 'capq', 'shape', 'animal', 'arch', 'instrument']) {
      await play(m); S('#lenBtn').click(); await zz(150); [...document.querySelectorAll('#lenPop button')].find((b) => /^All/.test(b.textContent))?.click(); await zz(250);
      const wrong = new Set(), right = [], g = __orbis.game;
      for (let i = 0; i < 100 && !g.over; i++) {
        const c = g.cur, good = m === 'capq' ? c.capitals.map((x) => x[0]) : c.cat ? c.c.map((x) => __orbis.byId[x].name) : [c.name], ch = [...document.querySelectorAll('#choices button')].map((b) => b.textContent);
        if (new Set(ch).size !== 4) out.push(`${m}, ${c.id}: ${ch.length} choices (${ch.join(', ')})`); if (ch.filter((x) => good.includes(x)).length !== 1) out.push(`${m}, ${c.id}: not exactly one right answer in ${ch.join(', ')}`);
        ch.filter((x) => !good.includes(x)).forEach((x) => wrong.add(x)); right.push(ch.find((x) => good.includes(x)) || good[0]);
        S('#answer').value = right.at(-1); S('#go').click(); await zz(4); (shown(S('#next')) ? S('#next') : S('#next2')).click(); await zz(4);
      }
      const never = right.filter((x) => !wrong.has(x)).length / right.length, max = m === 'instrument' ? 0.75 : 0.45; if (never > max) out.push(`${m}: ${Math.round(never * 100)}% of right answers never turn up as a wrong one, so they stand out`);
    }
    return out;
  }).catch(own);
  const mix = await t.ev(async () => {
    const out = []; if (S('#mc').checked) S('#mc').click(); await play('globe'); const c = __orbis.game.cur, o = c.id === 'BRA' ? 'Kenya' : 'Brazil';
    S('#answer').value = o; S('#go').click(); await zz(50); if (!S('#mix').classList.contains('hidden')) out.push('shown before the answer'); S('#answer').value = c.name; S('#go').click(); await zz(1800);
    if (S('#mix').classList.contains('hidden') || !S('#mixT').textContent.includes(o)) out.push('the mix-up line is missing: ' + S('#mixT').textContent);
    S('#mixB').click(); await zz(100); if (!S('#mixB').textContent.includes(c.name)) out.push('its button does not lead back'); await next(); if (!S('#mix').classList.contains('hidden')) out.push('it stays for the next question');
    await play('animal'); const w = __orbis.game.cur; S('#answer').value = __orbis.byId[w.c[0]].name; S('#go').click(); await zz(1300); S('#factsBody [data-go]').click(); await zz(700);
    const ids = [...document.querySelectorAll('.fromg [data-w]')].map((b) => b.dataset.w), ahead = __orbis.game.deck.slice(__orbis.game.i); if (!ids.length) out.push('"From this country" is empty'); if (ids.some((x) => ahead.includes(x))) out.push('"From this country" shows a question still to come');
    return out;
  }).catch(own);
  const hash = await t.ev(async (days) => { for (let k = 0; k < 20 && __orbis.game.mode !== 'daily'; k++) { S('#qzDaily').click(); await zz(500); } const D = days.map((k) => __orbis.dailyDeck(k).join(' ')).join('\n'); let a = 7; for (const ch of D) a = (a * 31 + ch.charCodeAt(0)) | 0; return a; }, DAILY.days).catch(own);
  return () => { test('wrong answers are fair', fair); test('mix-ups and "From this country"', mix); test('the Daily has not changed', hash === DAILY.hash ? '' : `${hash}, not ${DAILY.hash}`); test('no errors there', t.errors); };
})());
// f. natural features' wrong answers, the small world map, a newcomer's first round, and no keyboard after a tap on a phone
jobs.push((async () => {
  const t = await tab(), out = []; await t.open();
  const first = await t.ev(() => __orbis.game.deck.filter((id) => !__orbis.EASY.has(id))); if (first.length) out.push('a first round has little-known countries: ' + first.join(', '));
  out.push(...await t.ev(async () => {
    const out = [], K = ['river', 'range', 'desert', 'sea', 'strait', 'lake', 'island', 'volcano', 'plate']; await play('lakes');
    for (const k of K) {
      const L = __orbis.PHY.filter((x) => x.kind === k), wrong = new Set(); let same = 0, all = 0;
      for (let i = 0; i < 12; i++) for (const x of L) { const w = __orbis.physWrong(x); if (new Set([x, ...w]).size !== 4 || w.some((y) => y.kind !== k)) out.push(x.name + ': not three different wrong answers'); for (const y of w) { wrong.add(y); all++; const R = x.regions || [x.region]; if ((y.regions || [y.region]).some((r) => R.includes(r))) same++; } }
      if (same / all < (['river', 'range', 'lake', 'island'].includes(k) ? 0.65 : 0.4)) out.push(`${k}: only ${Math.round(same / all * 100)}% of wrong answers are from the same region`);
      const never = L.filter((x) => !wrong.has(x)); if (never.length > L.length * 0.1) out.push(`${k}: never offered as a wrong answer: ${never.map((x) => x.name).join(', ')}`);
    }
    return out;
  }));
  out.push(...await t.ev(async () => { const out = []; for (const [d, want] of [[1.32, true], [3, false]]) { __orbis.flyTo(-61.2, 13.2, d, { ms: 50 }); await zz(1200); if (S('#loc').classList.contains('on') !== want) out.push(want ? 'no small map close up' : 'the small map stays when zoomed out'); } return out; }));
  await t.cmd('Emulation.setDeviceMetricsOverride', { width: 375, height: 740, deviceScaleFactor: 1, mobile: true }); await t.cmd('Emulation.setTouchEmulationEnabled', { enabled: true }); await t.ev(() => localStorage.clear()); await t.open();
  out.push(...await t.ev(async () => {
    const out = [], A = S('#answer'), at = () => document.activeElement === A; if (!matchMedia('(pointer:coarse)').matches) return ['the pretend phone has no touch screen'];
    for (const m of ['globe', 'lakes', 'capq']) { await play(m); A.blur(); const g = __orbis.game, c = g.cur, good = m === 'capq' ? c.capitals[0][0] : c.name; [...document.querySelectorAll('#choices button')].find((b) => b.textContent !== good).click(); await zz(120); if (at() || A.value) out.push(m + ': a wrong tap goes to the typing box'); S('#hint').click(); await zz(120); if (at()) out.push(m + ': a hint goes to the typing box'); }
    A.focus(); A.value = 'Atlantis'; S('#go').click(); await zz(100); if (A.value !== 'Atlantis') out.push('a typed answer is wiped'); return out;
  }));
  return () => { test('nature choices, small map, first round, no keyboard after a tap', out); test('no errors there either', t.errors); };
})().catch((e) => () => test('nature choices, small map, first round, no keyboard after a tap', 'could not finish: ' + e.message)));
// g. a quick start: playable before the flags and the sharp pictures, which follow; and it still works if some of them never come
{ const three = read('vendor/three.min.js'), has = new Set([...three.matchAll(/(?:\bas |[{,])([A-Za-z]\w*)(?=[,}])/g)].map((m) => m[1])); test('the small three.js has every part the game uses', [...new Set([...html.matchAll(/\bTHREE\.([A-Za-z]\w*)/g)].map((m) => m[1]))].filter((n) => !has.has(n)).map((n) => n + ': run node tools/three-min.mjs')); }
jobs.push((async () => {
  const out = [], start = async (block, mode, slow) => { const t = await tab(); await t.cmd('Network.enable'); await t.open(); await t.ev((m) => { localStorage.clear(); if (m) localStorage.setItem('orbis.mode', JSON.stringify(m)); }, mode); if (block) await t.cmd('Network.setBlockedURLs', { urls: block }); await t.cmd('Network.setCacheDisabled', { cacheDisabled: true }); if (slow) await t.cmd('Network.emulateNetworkConditions', { offline: false, latency: 20, downloadThroughput: 1e6, uploadThroughput: 1e6 }); await t.open(); return t; };
  let t = await start(null, null, true);
  const early = await t.ev(async () => { const a = !__orbis.FLAGS && __orbis.sharp === 0 && !!__orbis.game.cur; await play('flags'); const im = S('#flagq img'), q = __orbis.game.cur, wait = !__orbis.FLAGS && !im.getAttribute('src') && im.dataset.fl === q.id && __orbis.game.q === 'flags'; for (let i = 0; i < 100 && !im.getAttribute('src'); i++) await zz(100); const filled = /^blob:/.test(im.src) && __orbis.game.cur === q; for (let i = 0; i < 150 && __orbis.sharp < 3; i++) await zz(100); return { a, wait, filled, sharp: __orbis.sharp }; });
  if (!early.a) out.push('it waits for the flags or the sharp pictures'); if (!early.wait) out.push('a flag question before the flags are there goes wrong'); if (!early.filled) out.push('a flag that comes late is not filled in'); if (early.sharp !== 3) out.push(`only ${early.sharp} of 3 sharp pictures arrived`); out.push(...t.errors);
  t = await start(['*flags.json*'], 'flags'); if (!(await t.ev(async () => { await zz(800); return __orbis.game.q === 'globe' && !!__orbis.game.cur && !shown(S('#flagq')); }))) out.push('without flags, the flag quiz does not fall back to the globe');
  t = await start(['*light-*'], null); if (!(await t.ev(() => !!__orbis.game.cur))) out.push('without the small pictures it does not start');
  t = await start(['*earth.jpg*', '*night.jpg*', '*water.png*', '*topo.png*'].map((x) => x.replace('*earth', '*/earth')), null); if (!(await t.ev(async () => { await zz(1500); return !!__orbis.game.cur && __orbis.sharp === 0; }))) out.push('without the sharp pictures it does not work');
  return () => test('a quick start, with the rest following', out);
})().catch((e) => () => test('a quick start, with the rest following', 'could not finish: ' + e.message)));
// h. the Progress page: totals that agree with the quizzes, and the whole globe in view
jobs.push((async () => {
  const t = await tab(), out = []; await t.open();
  for (const [w, h] of [[1280, 860], [375, 740]]) {
    await t.cmd("Emulation.setDeviceMetricsOverride", { width: w, height: h, deviceScaleFactor: 1, mobile: w < 500 });
    out.push(...await t.ev(async (w) => {
      const out = [], P = __orbis.PROG, day = Math.floor(Date.now() / 864e5); for (const [k, b] of [["globe|KEN", 3], ["globe|TZA", 1], ["globe|UGA", 0], ["capq|KEN", 3], ["phys|ph-victoria", 3], ["phys|ph-nile", 0]]) P["now|" + k] = [b, day, 1, b ? 1 : 0];
      const easy = S("#easy").checked; S("#easy").checked = true; await play("globe"); document.querySelector("[data-mode=progress]").click(); for (let i = 0; i < 80 && !S(".plist"); i++) await zz(100); await zz(1900);
      const L = [...document.querySelectorAll(".plist li")].map((x) => x.querySelector("span").textContent + "=" + x.querySelector("b").textContent), want = ["Globe=1 of 197 known", "Capitals: Name it=1 of 197 known", "Rivers=0 of 55 known", "Lakes=1 of 49 known"];
      if (L.join("; ") !== want.join("; ")) out.push("the quizzes read: " + L.join("; ")); if (!S("#easy").checked) out.push("Easy level was switched off"); S("#easy").checked = easy; if (__orbis.view.d < 2.8) out.push(w + " wide: the globe is still close"); if (S("#facts").scrollWidth > S("#facts").clientWidth + 1) out.push(w + " wide: the page is too wide"); return out;
    }, w));
  }
  return () => { test("the Progress page", out); test("no errors on it", t.errors); };
})().catch((e) => () => test("the Progress page", "could not finish: " + e.message)));
// i. the globe with only a keyboard, using real key presses
jobs.push((async () => {
  const t = await tab(), out = []; await t.open();
  const CODE = { ArrowLeft: 37, ArrowUp: 38, ArrowRight: 39, ArrowDown: 40, Enter: 13, Tab: 9, '+': 187, '-': 189 };
  const down = (key, mod = 0) => t.cmd('Input.dispatchKeyEvent', { type: 'keyDown', key, code: key, windowsVirtualKeyCode: CODE[key], modifiers: mod, ...(key === 'Enter' ? { text: '\r' } : key.length === 1 ? { text: key } : {}) }), up = (key) => t.cmd('Input.dispatchKeyEvent', { type: 'keyUp', key, code: key, windowsVirtualKeyCode: CODE[key] });
  const tap = async (key, mod) => { await down(key, mod); await up(key); };
  const st = () => t.ev(() => ({ lon: __orbis.view.lon, lat: __orbis.view.lat, d: __orbis.view.d, aim: seen(S('#aim')), on: document.activeElement === S('#stage canvas'), rev: __orbis.game.revealed, i: __orbis.game.i, score: __orbis.game.score, set: S('#lbox .lbchip.sel')?.dataset.id, chips: document.querySelectorAll('#lbox .lbchip').length }));
  const calm = () => t.ev(async () => { const v = __orbis.view, k = () => [v.lat, v.d].join(); let a = k(), n = 0; for (let i = 0; i < 80 && n < 4; i++) { await zz(150); const b = k(); n = a === b ? n + 1 : 0; a = b; } }); // until no flight is left
  const steer = async (id) => { // press arrows until the crosshair is on the country, at the point on land nearest to its label: the middle of an island group can be in the sea
    const to = await t.ev((id) => { const [x, y] = __orbis.byId[id].label; for (let r = 0; r < 8; r += 0.1) for (let a = 0; a < 360; a += 20) { const lon = x + r * Math.cos(a / 57.3), lat = y + r * Math.sin(a / 57.3); if (__orbis.countryAt(((lon + 540) % 360 + 360) % 360 - 180, lat) === id) return [lon, lat]; if (!r) break; } return [x, y]; }, id);
    await tap('ArrowUp', 8); // stops the slow turning
    for (let k = 0; k < 400; k++) {
      if (k % 50 === 49) await tap('+'); // very small countries need a closer look
      const g = await t.ev(([id, to]) => { const v = __orbis.view; const w = (x) => ((x + 540) % 360 + 360) % 360 - 180; return { at: __orbis.countryAt(w(v.lon), v.lat), x: w(to[0] - v.lon), y: to[1] - v.lat, d: v.d }; }, [id, to]);
      if (g.at === id) return true;
      const s = 1.6 * (g.d - 1), big = Math.max(Math.abs(g.x), Math.abs(g.y)); await tap(Math.abs(g.x) > Math.abs(g.y) ? (g.x > 0 ? 'ArrowRight' : 'ArrowLeft') : g.y > 0 ? 'ArrowUp' : 'ArrowDown', big < s ? 8 : 0);
    } return false;
  };
  await t.ev(() => play('findc')); await calm();
  let a = await st(); if (!a.on) out.push('Find countries: the globe is not ready for the keyboard'); if (a.aim) out.push('the crosshair shows before any key is pressed');
  await down('ArrowRight'); await zz(700); await up('ArrowRight'); let b = await st(); if (!b.aim) out.push('no crosshair after an arrow key'); if (b.lon - a.lon < 5) out.push('holding an arrow moved the globe only ' + (b.lon - a.lon).toFixed(1) + ' degrees');
  await zz(300); const c = await st(); if (Math.abs(c.lon - b.lon) > 0.01) out.push('the globe keeps moving after the key is let go');
  const mid = await t.ev(() => { const r = S('#aim').getBoundingClientRect(), cv = S('#stage canvas').getBoundingClientRect(); return [r.x, r.y, cv.width, cv.height]; }); if (mid[0] < 0 || mid[1] < 0 || mid[0] > mid[2] || mid[1] > mid[3]) out.push('the crosshair is off the screen');
  await tap('+'); await zz(200); const z = await st(); if (!(z.d < c.d)) out.push('+ does not zoom in');
  for (let q = 0; q < 2; q++) {
    const id = await t.ev(() => __orbis.game.cur.id); if (!(await steer(id))) { out.push('could not reach ' + id); break; }
    await tap('Enter'); await zz(300); let r = await st(); if (!r.rev || !r.score) { out.push('Enter on ' + id + ' was not taken as the answer: ' + (await t.ev(() => S('#fb').textContent))); break; }
    await tap('Enter'); await zz(1700); r = await st(); if (r.rev || r.i !== q + 1) out.push('a second Enter did not bring the next question'); if (!r.aim) out.push('the crosshair is gone on the next question');
  }
  await t.ev(() => play('globe')); await t.ev(() => { S('#answer').focus(); }); await calm(); const g0 = await st(); await tap('ArrowRight'); await zz(200); const g1 = await st(); if (g1.aim || Math.abs(g1.lon - g0.lon) > 0.5) out.push('arrow keys in the answer box move the globe (' + (g1.lon - g0.lon).toFixed(2) + (g1.aim ? ', crosshair)' : ')'));
  await t.ev(() => { const q = S('#quiz'); q.value = 'labelm'; q.dispatchEvent(new Event('change', { bubbles: true })); }); await zz(2600);
  await t.ev(() => S('#lbox .lbchip').focus()); await tap('Enter'); await zz(200); const l = await st();
  if (!l.set || !l.on || !l.aim) out.push('Label the map: a name chosen with Enter does not go to the globe'); else if (!(await steer(l.set))) out.push('Label the map: could not reach ' + l.set); else { await tap('Enter'); await zz(200); const l2 = await st(); if (l2.chips !== l.chips - 1) out.push('Label the map: Enter did not place the name'); if (!(await t.ev(() => document.activeElement.classList.contains('lbchip')))) out.push('Label the map: the next name is not ready'); }
  await t.cmd('Input.dispatchMouseEvent', { type: 'mousePressed', x: 640, y: 200, button: 'left', clickCount: 1 }); await t.cmd('Input.dispatchMouseEvent', { type: 'mouseReleased', x: 640, y: 200, button: 'left', clickCount: 1 }); if ((await st()).aim) out.push('the crosshair stays after a click');
  return () => { test('the globe with only a keyboard', out); test('no errors with it', t.errors); };
})().catch((e) => () => test('the globe with only a keyboard', 'could not finish: ' + e.message)));
// d. the welcome line: on a first visit only, and gone for good once used
jobs.push((async () => {
  const t = await tab(), out = []; await t.open(); const seen = () => t.ev(() => window.seen(S('#wel')));
  if (!(await seen())) out.push('not shown on a first visit');
  await t.ev(() => S('#welX').click()); if (await seen()) out.push('closing it does nothing'); await t.open(); if (await seen()) out.push('back after it was closed');
  await t.ev(() => localStorage.clear()); await t.open(); if (!(await seen())) out.push('not shown with nothing saved');
  { const n = await t.ev(async () => { localStorage.setItem('orbis.prog', '{}'); const got = []; for (let i = 0; i < 6; i++) { S('#pickBtn').click(); await zz(300); S('#qzSur').click(); for (let k = 0; k < 60 && !S('#chooser').classList.contains('hidden'); k++) await zz(100); await zz(1200); got.push(__orbis.game.mode); if (!__orbis.game.cur && __orbis.game.mode !== 'labelm') got.push('NO QUESTION in ' + __orbis.game.mode); } return got; }); if (n.some((x) => x.startsWith('NO') || x === 'daily') || n.some((x, i) => i && x === n[i - 1])) out.push('Surprise me: ' + n.join(', ')); await t.ev(() => localStorage.clear()); await t.open(); }
  if (!(await t.ev(async () => { S('#welAll').click(); await zz(400); return window.seen(S('#chooser')) && !window.seen(S('#wel')); }))) out.push('its first button does not open the quizzes');
  await t.ev(() => localStorage.clear()); await t.open(); if (!(await t.ev(async () => { S('#welEasy').click(); await zz(400); return S('#easy').checked && __orbis.game.mode === 'globe' && !window.seen(S('#wel')); }))) out.push('Easy level does not switch on');
  await t.ev(() => localStorage.clear()); await t.open(); if (!(await t.ev(async () => { S('#welDay').click(); await zz(1200); return __orbis.game.mode === 'daily' && !window.seen(S('#wel')); }))) out.push('Daily does not open');
  await t.ev(() => localStorage.clear()); await t.open(); if (!(await t.ev(async () => { const a = window.seen(S('#wel')); S('#skip').click(); await zz(400); return a && !window.seen(S('#wel')); }))) out.push('still there after the first question');
  await t.ev(() => { localStorage.clear(); localStorage.setItem('orbis.prog', '{"globe":{}}'); }); await t.open(); if (await seen()) out.push('shown to someone who has played');
  return () => test('the welcome line', out);
})().catch((e) => () => test('the welcome line', 'could not finish: ' + e.message)));
// b2. the other languages: the right button is taken as right, names are in the language, and nothing gives the answer away
jobs.push((async () => {
  const t = await tab(), out = []; await t.open();
  for (const l of ['en', ...names.map((f) => f.slice(0, -5))]) {
    await t.ev((l) => { localStorage.clear(); localStorage.setItem('orbis.lang', JSON.stringify(l)); localStorage.setItem('orbis.mc', 'true'); }, l); await t.open();
    out.push(...(await t.ev(async (l) => {
      const out = [], O = __orbis;
      for (const [m, times] of [['sealife', 3], ['straits', 2], ['volcanoes', 1], ['plates', 1], ['ofloor', 1], ['animal', 1], ['climq', 1], ['dinoq', 1], ['pangq', 2]]) for (let i = 0; i < times; i++) {
        if (![...S('#quiz').options].some((o) => o.value === m)) { out.push('no quiz called ' + m); break; }
        await play(m); const c = O.game.cur, bs = [...document.querySelectorAll('#choices button')]; if (!bs.length) { out.push(m + ': no buttons'); continue; }
        const good = c.right || (m === 'climq' ? O.game.clRight : c.cat ? null : c.name), b = c.cat ? null : bs.find((x) => x.value === good);
        if (c.cat) continue; if (!b) { if (m !== 'climq') out.push(m + ': the right answer is not on a button: ' + good); continue; }
        b.click(); await zz(250); if (!O.game.revealed || !S('#fb').classList.contains('good')) out.push(m + ': "' + b.textContent + '" is marked wrong');
      }
      // hints and answers: no English sentence left, whole or in part (facts that are only in English are marked so, and names may be English)
      if (l === 'en') { await play('globe'); S('#hint').click(); await zz(50); return S('#clues').textContent.trim() ? [] : ['the hint button shows no hint']; }
      const EN = /\b(is|are|was|were|borders|belongs|lies|flows|comes|lives|people|there|its|today)\b/;
      for (const m of ['globe', 'capq', 'findcap', 'curc', 'endo', 'nbrs', 'journey', 'whati', 'rivers', 'islands', 'seas', 'volcanoes', 'plates', 'findo', 'langq', 'climq', 'higher', 'tz', 'thennow', 'whoruled', 'pangq', 'dinoq']) {
        if (![...S('#quiz').options].some((o) => o.value === m)) { out.push('no quiz called ' + m); continue; }
        await play(m); let hints = 0; for (let i = 0; i < 7 && !S('#hint').disabled && S('#hint').checkVisibility(); i++) { S('#hint').click(); hints++; await zz(50); }
        if (hints && !S('#clues').textContent.trim()) out.push(m + ': the hint button shows no hint');
        for (const step of [0, 1]) { // the hints go away when the answer is shown, so look before and after
        if (step) { if (S('#reveal').checkVisibility()) S('#reveal').click(); await zz(300); if (/^(pang|dino)q$/.test(m)) for (let i = 0; i < 30 && !O.PG.dig && !(O.PG.show || []).length; i++) await zz(100); }
        const tw = document.createTreeWalker(S('#dock') || document.body, NodeFilter.SHOW_TEXT); let n; while ((n = tw.nextNode())) { const p = n.parentElement; if (!p.closest('script,style,svg,option,[lang=en],#factsBody,#about') && p.closest('#fb,#clues,#ptext,#pnote') && EN.test(n.nodeValue)) out.push(m + ': still English: ' + n.nodeValue.trim().slice(0, 120)); }
        }
      }
      const L = await (await fetch('data/i18n/' + l + '.json')).json(), strip = (x) => x.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
      const ids = O.PHY.map((x) => x.id), twice = ids.filter((x, i) => ids.indexOf(x) !== i); if (twice.length) out.push('two places share an id: ' + twice);
      for (const x of O.PHY) if ((L.geo[x.key] || x.name) !== x.name) out.push(x.key + ' is called ' + x.name);
      for (const w of O.WON) if (w.en) { const cap = strip(O.wCaption(w).name); for (const id of w.c) { const n = strip(L.names[id] || ''); if (n.length > 1 && cap.split(/[^\p{L}\p{M}]+/u).join(' ').includes(n) && (n.length > 3 || /^(zh|ja)$/.test(l))) out.push(w.id + ': the question says ' + n); } }
      return out;
    }, l)).map((x) => l + ', ' + x));
  }
  return () => { test('answers, hints and names in the other languages', out.slice(0, 30)); test('no errors in the other languages', t.errors); };
})().catch((e) => () => test('answers and names in the other languages', 'could not finish: ' + e.message)));
// c. phone width, in every language
jobs.push((async () => {
  const t = await tab(), wide = []; await t.cmd('Emulation.setDeviceMetricsOverride', { width: 375, height: 740, deviceScaleFactor: 1, mobile: true }); await t.open();
  for (const l of ['en', ...names.map((f) => f.slice(0, -5))]) {
    await t.ev((l) => { localStorage.clear(); localStorage.setItem('orbis.lang', JSON.stringify(l)); }, l); await t.open();
    const r = await t.ev(async () => { const W = S('#wel'), wr = W.getBoundingClientRect(), hr = S('header').getBoundingClientRect(), wel = !window.seen(W) ? ['no welcome line'] : [...W.children].filter((b) => b.scrollWidth > b.clientWidth + 1 || b.getBoundingClientRect().right > innerWidth).map((b) => 'welcome: ' + b.textContent.trim()).concat(wr.top < hr.bottom - 1 ? ['welcome line over the top bar'] : []); await play('animal'); return { wel, w: document.documentElement.scrollWidth, over: [...document.querySelectorAll('#dock button, header button')].filter((b) => shown(b) && b.scrollWidth > b.clientWidth + 1).map((b) => b.textContent.trim()) }; });
    if (r.w > 375) wide.push(`${l}: the page is ${r.w} wide`); if (r.over.length) wide.push(`${l}: too wide: ${r.over.join(', ')}`); if (r.wel.length) wide.push(`${l}: ${r.wel.join(', ')}`);
  }
  return () => { test('fits a phone in ten languages', wide); test('no errors on a phone', t.errors); };
})());
await all();
// j. (on its own, since it compares pictures) the globe rests when nothing changes, and what is on the screen is always what a new drawing would show
jobs.push((async () => {
  const t = await tab(), out = []; await t.open(); await t.ev(async () => { document.head.insertAdjacentHTML('beforeend', '<style>*{caret-color:transparent!important}</style>'); for (let i = 0; i < 100 && __orbis.sharp < 3; i++) await zz(100); });
  const cmp = async (name) => { // the picture now, and after drawing it again from everything as it is, with the pulse held still
    const shot = async () => (await t.cmd('Page.captureScreenshot', { format: 'png' })).data; await t.ev(async () => { __orbis.hold(true); await zz(120); }); const a = await shot(); await t.ev(async () => { __orbis.again(); await zz(120); }); const b = await shot(); await t.ev(() => __orbis.hold(false));
    const n = await t.ev(async (a, b) => { const px = async (d) => { const im = new Image(); im.src = 'data:image/png;base64,' + d; await im.decode(); const c = document.createElement('canvas'); c.width = im.width; c.height = im.height; const g = c.getContext('2d'); g.drawImage(im, 0, 0); return g.getImageData(0, 0, c.width, c.height).data; }; const x = await px(a), y = await px(b); let n = 0; for (let i = 0; i < x.length; i += 4) if (Math.abs(x[i] - y[i]) + Math.abs(x[i + 1] - y[i + 1]) + Math.abs(x[i + 2] - y[i + 2]) > 60) n++; return n; }, a, b);
    if (n > 150) out.push(`${name}: the picture is out of date (${n} dots)`);
  };
  const rate = () => t.ev(async () => { const v = __orbis.view, a = [v.lon, v.lat, v.d].join(), f = __orbis.frames; await zz(1500); return { n: (__orbis.frames - f) / 1.5, moved: a !== [v.lon, v.lat, v.d].join() }; });
  for (const m of ['findc', 'globe', 'lakes', 'nbrs', 'tz', 'langq', 'thennow']) {
    await t.ev((m) => play(m), m); await zz(3400); let r = await rate(); if (!r.moved && r.n > 26) out.push(`${m}: ${r.n} drawings a second at rest`); if (m === 'findc' && !r.moved && r.n > 3) out.push(`${m}: ${r.n} drawings a second with nothing highlighted`); if (r.moved && r.n < 8) out.push(m + ': it moves in jumps'); if (!r.moved) await cmp(m);
    await t.ev(() => { const b = [...document.querySelectorAll('#reveal')].find(shown); if (b) b.click(); }); await zz(3400); r = await rate(); if (!r.moved && r.n > 26) out.push(`${m}, answered: ${r.n} drawings a second at rest`); if (!r.moved) await cmp(m + ', answered');
  }
  const lv = await t.ev(async () => { await play('findc'); const o = []; for (const d of [5, 1.5, 1.2]) { __orbis.flyTo(5, 52, d, { ms: 300 }); await zz(1800); o.push(__orbis.borders.i); } return o; }); if (lv.join() !== '0,1,2') out.push('border versions far to near: ' + lv);
  await cmp('close up'); await t.ev(async () => { await __orbis.setEra('1914'); await zz(1500); }); await cmp('1914'); await t.ev(async () => { await __orbis.setEra(null); await zz(1500); }); await cmp('back to now');
  return () => { test('the globe rests when nothing changes', out); test('no errors while it rests', t.errors); };
})().catch((e) => () => test('the globe rests when nothing changes', 'could not finish: ' + e.message)));
jobs.push((async () => { // Pangaea to today
  const t = await tab(); await t.open();
  const out = await t.ev(async () => {
    const out = [], S = (s) => document.querySelector(s), O = __orbis, to = async (age) => { S('#pgAge').value = 300 - age; S('#pgAge').dispatchEvent(new Event('input')); await zz(250); }, ok = (b, m) => { if (!b) out.push(m); };
    await O.setEra('1914'); S('[data-mode=pangaea]').click(); for (let i = 0; i < 100 && !O.PG.on; i++) await zz(100); await zz(1800);
    ok(O.game.mode === 'pangaea' && !O.ERA, 'from an old map it did not start at today'); ok(O.PG.age === 255 && /255 million years ago/.test(S('#pgWhen').textContent) && /approximate/.test(S('#pgWhen').textContent), 'the date is wrong: ' + S('#pgWhen').textContent); ok(!O.earth.visible, "today's Earth still shows");
    const at = { USA: [-98, 40], BRA: [-52, -10], COD: [23, -3], IND: [78, 22], AUS: [134, -25], RUS: [40, 56], GRL: [-42, 72] };
    for (const age of [0, 60, 150, 250, 300]) { await to(age); for (const [id, p] of Object.entries(at)) { const q = O.pgThen(...p), b = q && O.pgToday(...q); if (b !== id) out.push(age + ': ' + id + ' comes back as ' + b); if (!age && q && Math.hypot(q[0] - p[0], q[1] - p[1]) > 0.05) out.push(id + ' is not in its place today'); } }
    await to(100); const lat = (id) => O.pgThen(...at[id])[1]; ok(lat('IND') < -25 && lat('AUS') < -40, 'India or Australia is not far south 100 million years ago');
    await to(200); const a = O.pgThen(8, 6), b = O.pgThen(-37, -8); ok(Math.hypot(a[0] - b[0], a[1] - b[1]) < 20, 'Brazil does not touch Africa 200 million years ago');
    S('#answer').value = 'India'; S('#form').requestSubmit(); await zz(1700); ok(O.PG.sel?.id === 'IND' && O.pgPath.visible && O.pgDot.visible && /India/.test(S('#fb').textContent), 'India was not chosen'); const p = O.pgThen(79, 22); ok(Math.abs(O.view.lat - p[1]) < 8, 'the view did not go to India');
    const cities = await O.pgCities(), was = O.PG.age; if (cities.length < 3900) out.push('only ' + cities.length + ' cities'); // cities, and the path
    O.PG.age = 0; for (const c of cities) { const q = O.pgThen(...c.label); if (!q || Math.hypot(q[0] - c.label[0], q[1] - c.label[1]) > 0.05) out.push(c.name + ' is not in its place today'); } O.PG.age = was;
    for (const [w, n] of [['mumbai', 'Mumbai'], ['New York', 'New York City'], ['Sao Paulo', 'São Paulo'], ['George Town', 'George Town'], ['Georgetown', 'Georgetown'], ['Singapore', 'Singapore'], ['Reykjavik', 'Reykjavik'], ['Nairobbi', 'Nairobi'], ['France', 'France'], ['Chicago', 'Chicago'], ['barcelona', 'Barcelona'], ['Saigon', 'Ho Chi Minh City'], ['Köln', 'Cologne'], ['Tromso', 'Tromsø'], ['Mazatlan', 'Mazatlán'], ['St. Petersburg', 'Saint Petersburg'], ['Georgia', 'Georgia'], ['Niamey', 'Niamey']]) if (O.pgFind(w)?.name !== n) out.push(w + ' finds ' + O.pgFind(w)?.name); for (const [w, id, reg] of [['Birmingham', 'GBR', ''], ['Birmingham, United States', 'USA', ''], ['St. Petersburg', 'RUS', ''], ['St. Petersburg, United States', 'USA', ''], ['New York', 'USA', ''], ['Kiev', 'UKR', ''], ['Barcelona, Venezuela', 'VEN', ''], ['Portland, Maine', 'USA', 'Maine'], ['Suzhou', 'CHN', 'Jiangsu'], ['Paris, France', 'FRA', ''], ['Hebron', 'PSE', ''], ['Sevastopol', 'UKR', ''], ['Goma', 'COD', '']]) { const c = O.pgFind(w); if (c?.of !== id || c.region !== reg) out.push(w + ' finds ' + c?.name + ' ' + c?.of + ' ' + c?.region); } if (O.pgFind('Srinagar')?.home !== null) out.push('Srinagar is outlined');
    for (const c of cities) if (c.also.length || c.region) { const q = O.pgFind(c.region ? c.name + ', ' + c.region : c.name); if (c.region && q !== c) out.push(c.name + ', ' + c.region + ' cannot be reached'); if (!q) out.push(c.name + ' cannot be found'); }
    if (O.pgFind('Xyzzy')) out.push('Xyzzy finds a place');
    const ask = async (n) => { S('#answer').value = n; S('#form').requestSubmit(); await zz(1700); };
    await ask('Jerusalem'); ok(O.PG.sel.name === 'Jerusalem' && !O.PG.sel.home && O.pgDot.visible, 'Jerusalem is not shown on its own'); await ask('Reykjavik'); ok(!O.pgDot.visible && /isn't shown/.test(S('#fb').textContent), 'Reykjavik shows before its land formed'); await to(0); ok(O.pgDot.visible, 'Reykjavik is missing today'); await to(200); await ask('Lima'); ok(/Following Lima/.test(S('#pgTitle').textContent) && O.pgPath.visible, 'no path for Lima');
    const F = await O.loadFoss(), base = O.PG.age; if (F.length !== 69 || S('#pgFos').querySelectorAll('optgroup option').length !== 69) out.push('not 69 fossils in the list'); // dinosaurs and other fossils
    for (const x of F) { for (const [t, want] of [[0, x.at.length], [x.t, Math.ceil(x.at.length * 0.95)]]) { O.PG.age = t; const n = x.at.filter((p) => O.pgThen(...p)).length; if (n < want) out.push(x.name + ': ' + n + ' of ' + x.at.length + ' dots at ' + t); } O.PG.age = 0;
      for (const p of x.at) { let id = null; for (const [a, b] of [[0, 0], [0.3, 0], [-0.3, 0], [0, 0.3], [0, -0.3]]) id = x.lands.includes(id) ? id : O.countryAt(p[0] + a, p[1] + b); if (!x.lands.includes(id)) out.push(x.name + ' dot at ' + p + ' is in ' + id); } if (O.pgFind(x.name) !== x) out.push(x.name + ' cannot be typed'); } O.PG.age = base;
    if (O.pgFind('T. rex')?.name !== 'Tyrannosaurus' || O.pgFind('velocirapter')?.name !== 'Velociraptor') out.push('T. rex or a misspelt Velociraptor is not found');
    await ask('T. rex'); await zz(1500); ok(Math.round(O.PG.age) === 67 && O.bones?.visible && O.bones.shown === O.PG.sel.at.length && /It lived about 69 to 66/.test(S('#fb').textContent), 'T. rex is not shown in its time: ' + S('#fb').textContent); await to(30); ok(/died out/.test(S('#fb').textContent), 'T. rex is alive 30 million years ago'); await to(0); ok(/United States and Canada/.test(S('#fb').textContent), 'T. rex today'); await to(200);
    { const s = S('#pgFos'); s.value = 'Yutyrannus'; s.dispatchEvent(new Event('change')); await zz(3200); ok(Math.round(O.PG.age) === 125 && O.PG.sel.name === 'Yutyrannus', 'the list does not open Yutyrannus'); } await to(200);
    await ask('India'); ok(!O.bones && !S('#pgFos').value, 'fossil dots stay with a country'); S('#answer').blur(); const f = O.frames; await zz(1200); ok(O.frames - f < 8, (O.frames - f) + ' drawings at rest');
    S('#pgPlay').click(); await zz(1500); ok(O.PG.age < 196 && O.PG.age > 150, 'playing: ' + O.PG.age); S('#pgPlay').click(); const g = O.PG.age; await zz(300); ok(O.PG.age === g, 'it does not pause');
    await to(0); ok(/^Today/.test(S('#pgWhen').textContent), 'Today does not say so'); S('#pgPlay').click(); await zz(200); ok(O.PG.age > 290, 'Play at the end does not start again');
    S('#pgPlay').click(); S('[data-mode=explore]').click(); await zz(700); S('[data-mode=pangaea]').click(); await zz(1500); const T = O.PG_STOPS, marked = () => { let n = 0; O.earth.parent.traverse((o) => { if (o.visible && o.isLineSegments && o.material.color.getHex() === 0xffd24d) n = o.geometry.index.count; }); return n; }; // the stops
    ok(T.length === 12 && T.every((s, i) => !i || s.t < T[i - 1].t) && document.querySelectorAll('#pgDots i').length === 12, 'the stops are out of order');
    for (let i = 1; i < T.length; i++) { S('#pgNext').click(); for (let k = 0; k < 60 && O.PG.to != null; k++) await zz(100); await zz(120); const s = T[i]; if (O.PG.age !== s.t || S('#pgTitle').textContent !== s.name || S('#fb').textContent !== s.text) out.push('stop ' + s.name + ' went wrong: ' + O.PG.age + ', ' + S('#pgTitle').textContent); if (s.show && !marked()) out.push(s.name + ': nothing in gold'); }
    ok(S('#pgNext').disabled, 'Next still works at today'); S('#pgPrev').click(); await zz(2600); ok(O.PG.age === 3, 'Earlier went to ' + O.PG.age);
    await to(100); ok(!S('#pgTitle').textContent && !marked(), 'between two stops it still shows one'); S('#pgPlay').click(); await zz(1500); ok(S('#pgTitle').textContent && !S('#fb').textContent, 'playing does not name the stop'); S('#pgPlay').click(); await zz(100); ok(S('#fb').textContent.length > 80, 'pausing does not tell the story');
    await ask('India'); await play('globe'); await zz(2200); ok(!O.pgPath.visible && !O.pgDot.visible, 'the path stays on the globe of today'); ok(O.earth.visible && O.borders.shown.every((L) => L.visible) && !shown(S('#pgbox')) && !O.PG.play, 'the globe of today did not come back');
    return out;
  });
  out.push(...await t.ev(async () => { // the quiz "Moving continents"
    const out = [], S = (s) => document.querySelector(s), O = __orbis, at = () => { for (const c of O.PQ) { if (c.wrong.length !== 3 || new Set([c.right, ...c.wrong]).size !== 4 || !c.hint || c.hint.includes(c.right) || c.q.includes(c.right)) out.push(c.id + ': the question is broken'); } }; at();
    if (O.PQ.length !== 12) out.push('there are ' + O.PQ.length + ' quiz questions'); const reg = S('#region').value; S('#region').value = 'Oceania'; await play('pangq'); await zz(800); if (!/12/.test(S('#lenBtn').textContent)) out.push('a region changes the number of questions'); S('#region').value = reg; await play('pangq'); await zz(800);
    for (let i = 0; i < 4; i++) {
      const c = O.game.cur, B = [...document.querySelectorAll('#choices button')]; if (!c || !c.right || B.length !== 4) { out.push('no question ' + i); break; } for (let k = 0; k < 60 && !(O.PG.age === 250 && O.PG.to == null && !O.earth.visible); k++) await zz(100); if (O.PG.age !== 250 || O.earth.visible || O.PG.show?.length !== 0 || !S('#fb').textContent.includes('250 million')) out.push('question ' + i + ' is not asked over Pangaea');
      if (i === 1) { B.find((b) => b.textContent === c.wrong[0]).click(); if (O.game.revealed) out.push('a wrong pick ended it'); } if (i === 2) [...document.querySelectorAll('#reveal')].find(shown).click(); else B.find((b) => b.textContent === c.right).click();
      for (let k = 0; k < 50 && !(S('#fb').textContent.includes('globe now shows') && O.PG.to == null); k++) await zz(100); await zz(300); if (O.PG.age !== c.t || O.earth.visible || !S('#fb').textContent.includes(c.right.slice(1))) out.push(c.id + ': the answer does not show ' + c.t + ' million years ago'); S('#next').click(); await zz(200);
    }
    { const F = Object.fromEntries((await O.loadFoss()).map((f) => [f.name, f])); if (O.DQ.length !== 24) out.push('there are ' + O.DQ.length + ' dinosaur questions'); // the quiz "Dinosaurs"
      for (const c of O.DQ) { if (c.wrong.length !== 3 || new Set([c.right, ...c.wrong]).size !== 4 || !c.hint || c.hint.includes(c.right) || c.q.includes(c.right) || !F[c.f]) out.push(c.id + ': the question is broken'); }
      const age = (n) => [F[n].from, F[n].to], by = (id) => O.DQ.find((c) => c.id === id), T = age('Tyrannosaurus'); // the answers about time agree with the dates on the map
      if (by('dq-first').wrong.some((n) => age(n)[0] >= age('Eoraptor')[1]) || by('dq-last').wrong.some((n) => age(n)[1] <= T[0]) || by('dq-neighbour').wrong.some((n) => age(n)[1] <= T[0]) || age('Ankylosaurus')[1] > T[0] || by('dq-closest').wrong.some((n) => age(n)[1] - T[0] <= T[1])) out.push('an answer about time is wrong');
      await play('dinoq'); await zz(800); if (!/24/.test(S('#lenBtn').textContent)) out.push('not 24 dinosaur questions to choose from');
      for (let i = 0; i < 4; i++) { const c = O.game.cur, B = [...document.querySelectorAll('#choices button')]; if (O.bones?.visible) out.push('dots show before the answer'); (i === 1 ? [...document.querySelectorAll('#reveal')].find(shown) : B.find((b) => b.textContent === c.right)).click(); for (let k = 0; k < 60 && !(O.PG.show && O.PG.to == null); k++) await zz(100); await zz(300);
        if (O.PG.age !== F[c.f].t || !O.bones?.visible || O.bones.shown < F[c.f].at.length || !S('#fb').textContent.includes('orange dot')) out.push(c.id + ': the answer does not show the finds'); S('#next').click(); await zz(1800); } }
    { await play('sealife'); await zz(2500); if (!/43/.test(S('#lenBtn').textContent)) out.push('not 43 kinds of sea life to choose from'); // the ocean quizzes
      const D = await (await fetch('data/ocean.json')).json(), SN = new Set(Object.values(D.seas).map((s) => s.name)); for (const x of D.life) if (!D.seas[x.sea] || x.also.some((k) => !D.seas[k]) || !x.at.length || !x.clue || x.clue.includes(D.seas[x.sea].name)) out.push(x.id + ': the entry is broken');
      for (let i = 0; i < 4; i++) { const c = O.game.cur, B = [...document.querySelectorAll('#choices button')]; if (!c.right || B.length !== 4 || B.some((b) => !SN.has(b.textContent) || c.also.some((k) => D.seas[k].name === b.textContent)) || !shown(S('#wq'))) { out.push('sea life: no good question ' + i); break; } (i === 1 ? [...document.querySelectorAll('#reveal')].find(shown) : B.find((b) => b.textContent === c.right)).click(); await zz(1200); if (!O.game.revealed || O.game.ph !== c || shown(S('#wq')) || !S('#factsBody').textContent.includes(c.sci)) out.push(c.id + ': the answer is not shown'); S('#next').click(); await zz(500); }
      if (O.uni.sv.value < 0.5) out.push('the sea floor does not show');
      await play('ofloor'); await zz(1500); const F = O.PHY.filter((x) => x.kind === 'trench' || x.kind === 'ridge' || x.kind === 'ocean' || x.kind === 'seamount' || x.kind === 'plateau' || x.kind === 'seabed'); if (F.length !== 35) out.push('there are ' + F.length + ' places on the sea floor');
      for (const m of ['ofloor', 'findo']) { await play(m); await zz(1500); if (!/35/.test(S('#lenBtn').textContent)) out.push(m + ': not 35 places to choose from'); const c = O.game.cur; if (!F.includes(c)) { out.push(m + ' asks something else'); continue; }
        if (m === 'findo') { const p = c.at || (c.line ? c.line[0] : c.poly ? c.poly[0] : D.seas[c.seas[0]].poly[0]), far = c.seas ? [10, 47] : [-p[0], -p[1]]; O.findClick(far[0], far[1], null); if (O.game.revealed || !S('#fb').textContent) out.push('a click far away counts'); if (!c.seas) O.findClick(p[0], p[1], null); else [...document.querySelectorAll('#reveal')].find(shown).click(); }
        else { S('#answer').value = c.name; S('#form').requestSubmit(); } await zz(900); if (!O.game.revealed || O.game.ph !== c) out.push(m + ', ' + c.name + ': the answer is not shown'); } }
    await play('globe'); await zz(3500); if (O.uni.sv.value > 0) out.push('the sea floor stays after the quiz'); if (O.bones?.visible || O.PG.show || !O.earth.visible || O.pgPath?.visible || O.pgDot?.visible) out.push('the old globe stays after the quiz'); return out;
  }));
  return () => { test('Pangaea to today', out); test('no errors in it either', t.errors); };
})().catch((e) => () => test('Pangaea to today', 'could not finish: ' + e.message)));
await all();
}
if (!process.argv.includes('--game')) {
// e. a mixed-up update (old page with new game, or new page with old game) puts itself right; nothing reloads otherwise, or for ever
execFileSync(process.execPath, [path.join(ROOT, 'tools/build-site.mjs')], { stdio: 'ignore' });
{
  const SITE = path.join(ROOT, 'site'), page = fs.readFileSync(path.join(SITE, 'index.html'), 'utf8'), app = fs.readFileSync(path.join(SITE, 'app.js'), 'utf8'), v = page.match(/app\.js\?v=(\w+)/)[1], OLD = '0123456789';
  const oldPage = page.replace(v, OLD).replace('id="welX"', 'id="gone"'), oldApp = app.replace(`const mine = '${v}'`, `const mine = '${OLD}'`), early = app.replace("import * as THREE from './vendor/three.min.js';", "import * as THREE from './vendor/three.min.js'; null.x;");
  if (oldPage === page || oldApp === app || early === app) throw new Error('check.mjs: the pretend update needs updating');
  const site = async (what) => { // what(seconds since the first visit) -> [page, app]
    const st = { pages: 0 }; let t0 = 0;
    const s = http.createServer((q, r) => {
      const u = q.url.split('?')[0], now = () => what(t0 ? (Date.now() - t0) / 1000 : 0); let body;
      if (u === '/') { if (q.headers['sec-fetch-mode'] === 'navigate') { st.pages++; t0 ||= Date.now(); } body = now()[q.headers['sec-fetch-mode'] === 'navigate' ? 0 : 2] || now()[0]; } else if (u === '/app.js') body = now()[1];
      else { const f = path.join(SITE, decodeURIComponent(u)); if (!f.startsWith(SITE + path.sep) || !fs.existsSync(f) || !fs.statSync(f).isFile()) { r.writeHead(404); return r.end(); } body = fs.readFileSync(f); }
      r.writeHead(200, { 'Content-Type': TYPES[path.extname(u) || '.html'] || 'application/octet-stream', 'Cache-Control': 'public, max-age=0, must-revalidate' }); r.end(body);
    });
    await new Promise((r) => s.listen(0, '127.0.0.1', r)); return { st, s, url: `http://127.0.0.1:${s.address().port}/` };
  };
  const run = (name, what, secs, want) => jobs.push((async () => {
    const w = await site(what), t = await tab(); await t.cmd('Page.navigate', { url: w.url + '#keep' });
    const look = () => t.ev(() => ({ on: !!window.__orbis && !document.querySelector('#loading'), msg: document.querySelector('#loadmsg')?.textContent || '', hash: location.hash })).catch(() => ({}));
    let r = {}, saw = new Set(); for (const end = Date.now() + secs * 1000; Date.now() < end; ) { await zz(250); r = await look(); if (r.msg) saw.add(r.msg); if (want.on && r.on && w.st.pages >= want.pages) break; }
    await zz(1500); r = await look(); const out = [];
    if (r.on !== want.on) out.push(want.on ? 'the game did not start: ' + r.msg : 'it should not have started'); if (w.st.pages !== want.pages) out.push(`${w.st.pages} page loads, not ${want.pages}`);
    if (want.msg && ![...saw].some((x) => want.msg.test(x))) out.push('no message: ' + [...saw].join(' | ')); if (r.hash !== '#keep') out.push('the address changed');
    if ('saved' in want) { const has = () => t.ev(async () => { for (const n of await caches.keys()) for (const k of await (await caches.open(n)).keys()) if (/index\.html/.test(k.url)) return true; return false; }); let h = false; for (let i = 0; i < 12 && !(h = await has()); i++) await zz(500); if (h !== want.saved) out.push(h ? 'the old page was saved' : 'nothing was saved'); }
    w.s.closeAllConnections(); w.s.close(); return () => test(name, out);
  })().catch((e) => () => test(name, 'could not finish: ' + e.message)));
  run('an ordinary visit never reloads, and is saved for offline', () => [page, app], 25, { on: true, pages: 1, saved: true });
  run('a mixed pair is never saved for offline', () => [page, app, oldPage], 25, { on: true, pages: 1, saved: false });
  run('old page with new game: reloads itself', (s) => [s < 5 ? oldPage : page, app], 35, { on: true, pages: 2, msg: /just been updated/ });
  run('new page with old game: reloads itself', (s) => [page, s < 5 ? oldApp : app], 35, { on: true, pages: 2, msg: /just been updated/ });
  run('a crash while loading: 4 tries, then a message', () => [page, early], 40, { on: false, pages: 5, msg: /could not start/ });
  { // the Data panel's text comes from its own file on the website
  jobs.push((async () => {
    const w = await site(() => [page, app]), t = await tab(), out = []; await t.cmd('Page.navigate', { url: w.url }); for (let i = 0; i < 80 && !(await t.ev(() => !!window.__orbis).catch(() => 0)); i++) await zz(250);
    const r = await t.ev(async () => { const S = (s) => document.querySelector(s), before = S('#aboutBody').textContent.length; S('#aboutBtn').click(); for (let i = 0; i < 50 && !S('#aboutBody details'); i++) await new Promise((r) => setTimeout(r, 100)); const o = { before, n: document.querySelectorAll('#aboutBody details').length, len: S('#aboutBody').textContent.length, fb: S('#aboutFb')?.checkVisibility() }; S('#aboutX').click(); o.shut = !S('#about').classList.contains('open'); return o; });
    if (r.before) out.push('the text is in the page already'); if (r.n < 8 || r.len < 30000) out.push('the text is not all there: ' + JSON.stringify(r)); if (!r.fb) out.push('the line about mistakes is missing'); if (!r.shut) out.push('it does not close'); if (page.length > 80000) out.push('the page is heavy again: ' + page.length);
    w.s.closeAllConnections(); w.s.close(); return () => { test("the Data panel's text loads when opened", out); test('no errors in it', t.errors); };
  })().catch((e) => () => test("the Data panel's text loads when opened", 'could not finish: ' + e.message)));
  }
}
await all();
}
br.kill(); srv.close(); await zz(600); try { fs.rmSync(prof, { recursive: true, force: true, maxRetries: 3 }); } catch {}
finish();
function finish() { console.log(`\n${bad.length ? `${bad.length} of ${bad.length + ok.length} checks found something wrong` : `All ${ok.length} checks passed`} (${Math.round((Date.now() - T0) / 1000)} s)`); process.exit(bad.length ? 1 : 0); }
