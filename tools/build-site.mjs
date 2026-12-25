// Builds the public website copy of Orbis into ./site, ready to upload to Cloudflare Pages.
// Usage: node tools/build-site.mjs
//
// index.html stays the one source (it is also what the claude.ai artifact serves). For the website this script:
//  - moves the inline game script into app.js, so the security policy can forbid every inline script;
//  - makes the daily challenge share its own web address instead of the claude.ai link;
//  - updates the hosting line in the About panel;
//  - adds a favicon, share-preview tags, robots.txt and _headers (the security headers Cloudflare Pages sends);
//  - copies data/ and vendor/.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { writePwa } from './pwa.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const out = path.join(root, 'site');
let html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const swap = (a, b, what) => { if (html.split(a).length !== 2) throw new Error(`build-site: could not find ${what}; update tools/build-site.mjs`); html = html.replace(a, () => b); };

// 1. the game script, moved out of the page
const m = html.match(/<script type="module">\n?([\s\S]*?)<\/script>/);
if (!m || (html.match(/<script/g) || []).length !== 1) throw new Error('build-site: expected exactly one inline module script');
let js = m[1];
const shareLine = "const SHARE_URL = 'https://claude.ai/artifact/NKPqpunjcKeodM54rEzpzp';";
if (!js.includes(shareLine)) throw new Error('build-site: SHARE_URL line not found');
js = js.replace(shareLine, "const SHARE_URL = location.origin + '/'; // the website shares its own address");
const fbLine = "const FEEDBACK_URL = null; // the website build sets this to '/api/feedback'; the claude.ai version has no feedback service";
if (!js.includes(fbLine)) throw new Error('build-site: FEEDBACK_URL line not found');
js = js.replace(fbLine, "const FEEDBACK_URL = '/api/feedback'; // served by worker/index.js");
const chLine = "const CHALLENGES = false; // the website build turns this on (a page inside claude.ai can't read the link it was opened with)";
if (!js.includes(chLine)) throw new Error('build-site: CHALLENGES line not found');
js = js.replace(chLine, 'const CHALLENGES = true;');
const offLine = "const OFFLINE = false; // the website build turns this on: sw.js saves the game in the browser so it works without internet";
if (!js.includes(offLine)) throw new Error('build-site: OFFLINE line not found');
js = js.replace(offLine, 'const OFFLINE = true;');
const packLine = "const PHOTO_PACKS = true; // the website build turns this off: the claude.ai artifact can hold only 512 files, so there its quiz photos come bundled (tools/photo-packs.mjs)";
if (!js.includes(packLine)) throw new Error('build-site: PHOTO_PACKS line not found');
js = js.replace(packLine, 'const PHOTO_PACKS = false; // the website serves each photo as its own file');
const guard = fs.readFileSync(path.join(root, 'tools/app-guard.js'), 'utf8'); if (guard.split('APP_VER').length !== 3) throw new Error('build-site: app-guard.js should name APP_VER once in its comment and once in its code');
const ver = crypto.createHash('sha256').update(guard + js).digest('hex').slice(0, 10); // changes whenever the script does, so browsers never mix old and new
js = guard.replace("'APP_VER'", `'${ver}'`) + js; // reloads by itself if the page and the script are from different updates
html = html.replace(m[0], () => `<script type="module" src="app.js?v=${ver}"></script>`);

// 2. About panel: who hosts it now
swap('<li>The page is hosted on claude.ai, by Anthropic, whose own privacy policy covers the hosting.</li>',
  "<li>To work offline, Orbis also saves its own files (the game, maps and photos) in this browser. They hold nothing about you, and clearing this site's data removes them.</li>\n    <li>The website is delivered by Cloudflare, which handles visitors' IP addresses to send the pages and to block attacks, under its own privacy policy. Orbis itself never sees or keeps them.</li>", 'the hosting line in the About panel');

// 2b. the Data panel's long text, almost half of the page, in a file of its own: the game fetches it when the panel is opened (and sw.js saves it for offline)
const ab = html.match(/<div id="aboutBody">([\s\S]*?)<\/div><button class="primary" id="aboutClose">/);
if (!ab || /<div|<script/.test(ab[1])) throw new Error('build-site: could not find the text of the Data panel');
const aboutText = ab[1].replace('<p id="aboutFb" class="hidden">', '<p id="aboutFb">'); if (aboutText === ab[1]) throw new Error('build-site: #aboutFb not found');
html = html.replace(ab[0], () => '<div id="aboutBody" data-src="data/about.json"></div><button class="primary" id="aboutClose">');

// 3. favicon and share previews (shown when someone pastes the link into a message)
const desc = 'A free geography game on a 3D globe: name countries, flags, capitals, rivers and famous places, explore old maps, and play the daily challenge. No ads, no tracking.';
swap('<title>Orbis: a globe geography quiz</title>', `<title>Orbis: a globe geography quiz</title>
<meta name="description" content="${desc}">
<meta property="og:title" content="Orbis: a globe geography quiz">
<meta property="og:description" content="${desc}">
<meta property="og:type" content="website">
<meta property="og:url" content="https://orbisglobe.com/">
<meta property="og:site_name" content="Orbis">
<meta property="og:image" content="https://orbisglobe.com/data/share.jpg">
<meta property="og:image:type" content="image/jpeg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="A globe showing Africa with Madagascar highlighted, and the question: Which country is highlighted?">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#06101f">
<link rel="modulepreload" href="vendor/three.min.js">
<link rel="preload" href="data/shapes.json" as="fetch" crossorigin>
<link rel="icon" href="favicon.svg" type="image/svg+xml">
<link rel="manifest" href="manifest.webmanifest">
<link rel="apple-touch-icon" href="apple-touch-icon.png">
<meta name="apple-mobile-web-app-title" content="Orbis">`, 'the title');
html = html.replace(/<meta name="claude:search"[^>]*>\n?/, '').replace(/<link rel="artifact-thumbnail"[^>]*>\n?/, '');

// 4. write it all
fs.rmSync(out, { recursive: true, force: true });
fs.mkdirSync(out);
fs.writeFileSync(path.join(out, 'index.html'), html);
fs.writeFileSync(path.join(out, 'app.js'), js);
for (const d of ['data', 'vendor']) fs.cpSync(path.join(root, d), path.join(out, d), { recursive: true });
fs.writeFileSync(path.join(out, 'data/about.json'), JSON.stringify({ html: aboutText }));
fs.writeFileSync(path.join(out, 'favicon.svg'), `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><circle cx="32" cy="32" r="29" fill="#0d2a52" stroke="#8fd3ff" stroke-width="3"/><ellipse cx="32" cy="32" rx="13" ry="29" fill="none" stroke="#8fd3ff" stroke-width="2.5"/><path d="M4 32h56M9 18h46M9 46h46" stroke="#8fd3ff" stroke-width="2.5"/><circle cx="41" cy="24" r="5" fill="#ffc24d"/></svg>\n`);
fs.writeFileSync(path.join(out, 'robots.txt'), 'User-agent: *\nAllow: /\n');
const offNote = writePwa(out); // icons, manifest and sw.js; after every other file is written, since sw.js lists them

// Security headers. Only this site's own files may run or load; inline styles are allowed (the page uses them),
// inline scripts are not. Flags are drawn from blob: URLs made in the page. The site cannot be framed by others.
// The one background worker allowed is this site's own sw.js (offline use); the same rules apply to it.
const csp = ["default-src 'self'", "script-src 'self'", "style-src 'self' 'unsafe-inline'", "img-src 'self' blob: data:", "font-src 'self'",
  "connect-src 'self'", "media-src 'none'", "object-src 'none'", "worker-src 'self'", "manifest-src 'self'", "frame-src 'none'", "frame-ancestors 'none'",
  "base-uri 'none'", "form-action 'none'", 'upgrade-insecure-requests'].join('; ');
fs.writeFileSync(path.join(out, '_headers'), `/*
  Content-Security-Policy: ${csp}
  Strict-Transport-Security: max-age=31536000
  X-Content-Type-Options: nosniff
  X-Frame-Options: DENY
  Referrer-Policy: strict-origin-when-cross-origin
  Permissions-Policy: camera=(), microphone=(), geolocation=(), payment=(), usb=(), interest-cohort=()
  Cross-Origin-Opener-Policy: same-origin

# The page itself: "no-transform" stops Cloudflare inserting anything into it (such as its analytics beacon).
# Only the page, because no-transform can also stop compression, which the big data files need.
/
  Cache-Control: public, max-age=0, must-revalidate, no-transform
/index.html
  Cache-Control: public, max-age=0, must-revalidate, no-transform

# The offline worker: always checked fresh, so updates reach every device.
/sw.js
  Cache-Control: no-cache
`);

const files = []; (function walk(d) { for (const f of fs.readdirSync(d)) { const p = path.join(d, f); fs.statSync(p).isDirectory() ? walk(p) : files.push(p); } })(out);
const big = files.map((f) => [f, fs.statSync(f).size]).sort((a, b) => b[1] - a[1]);
const mb = (n) => (n / 1048576).toFixed(1) + ' MB';
console.log(`site/ built: ${files.length} files, ${mb(big.reduce((s, x) => s + x[1], 0))}; largest ${path.relative(out, big[0][0])} (${mb(big[0][1])}). Cloudflare Pages allows 20,000 files of up to 25 MB each.`);
console.log(offNote);
