// Makes data/share.jpg (1200 x 630), the picture shown when someone shares a link to Orbis.
// The globe is NASA's Blue Marble (data/earth.jpg, public domain) with Madagascar's outline from data/shapes.json.
// It is drawn by a page in Microsoft Edge, opened without a window. usage (from the Orbis folder): node tools/share-card.mjs
import http from 'node:http'; import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path';
import { spawn } from 'node:child_process'; import { fileURLToPath } from 'node:url';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const EDGE = 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';
const page = `<!DOCTYPE html><meta charset="utf-8"><style>
@font-face{font-family:Sora;font-weight:100 800;src:url(/data/fonts/sora-latin.woff2)}@font-face{font-family:Figtree;font-weight:300 900;src:url(/data/fonts/figtree-latin.woff2)}
body{margin:0;width:1200px;height:630px;overflow:hidden;background:#06101f;color:#eaf4ff;font-family:Figtree}canvas{position:absolute;left:0;top:0}
.t{position:absolute;left:64px;top:92px;width:500px}h1{font:700 112px/1 Sora;margin:0;letter-spacing:-3px}p{font-size:37px;line-height:1.25;margin:20px 0 0;color:#cfe4f7}
.q{position:absolute;left:64px;top:392px;width:460px;box-sizing:border-box;padding:24px 28px;border-radius:22px;background:#0d2140;border:2px solid #2a4a72;font:600 30px/1.3 Sora}.q i{display:block;height:8px;width:72px;border-radius:4px;background:#ffc24d;margin-bottom:16px}</style>
<img src="/hold" alt="" style="position:absolute;width:1px;height:1px;opacity:0"><canvas id="c" width="1200" height="630"></canvas><div class="t"><h1>Orbis</h1><p>A free geography quiz<br>on a 3D globe</p></div><div class="q"><i></i>Which country is highlighted?</div>
<script type="module">
const img=new Image();img.src='/data/earth.jpg';await img.decode();const S=await(await fetch('/data/shapes.json')).json();await document.fonts.load('700 100px Sora');await document.fonts.load('400 30px Figtree');
const T=document.createElement('canvas');T.width=5400;T.height=2700;const t=T.getContext('2d',{willReadFrequently:true});t.drawImage(img,0,0,5400,2700);

const px=t.getImageData(0,0,5400,2700).data,cv=document.getElementById('c'),g=cv.getContext('2d');
let sd=7;const rnd=()=>(sd=sd*16807%2147483647)/2147483647;for(let i=0;i<170;i++){g.fillStyle='rgba(255,255,255,'+(.15+rnd()*.5)+')';g.fillRect(rnd()*1200,rnd()*630,1.6,1.6)}
const cx=880,cy=315,R=282,la0=-4*Math.PI/180,lo0=34*Math.PI/180;const gl=g.createRadialGradient(cx,cy,R*.96,cx,cy,R*1.12);gl.addColorStop(0,'rgba(120,190,255,.6)');gl.addColorStop(1,'rgba(120,190,255,0)');g.fillStyle=gl;g.beginPath();g.arc(cx,cy,R*1.12,0,7);g.fill();
const O=g.getImageData(0,0,1200,630),d=O.data,N=4;
for(let j=0;j<630;j++)for(let i=560;i<1200;i++){let r=0,gg=0,b=0,n=0;for(let s=0;s<N*N;s++){const x=(i+(s%N+.5)/N-cx)/R,y=(cy-j-((s/N|0)+.5)/N)/R,q=x*x+y*y;if(q>1)continue;const z=Math.sqrt(1-q),la=Math.asin(y*Math.cos(la0)+z*Math.sin(la0)),lo=lo0+Math.atan2(x,z*Math.cos(la0)-y*Math.sin(la0));
const u=Math.floor(((lo/Math.PI*180+540)%360)*15),v=Math.min(2699,Math.floor((90-la/Math.PI*180)*15)),k=(v*5400+u)*4,l=(.75+.75*z)*1.08,rim=(1-z)**3*.45;r+=Math.min(255,px[k]*l+120*rim);gg+=Math.min(255,px[k+1]*l+190*rim);b+=Math.min(255,px[k+2]*l+255*rim);n++}
if(n){const a=n/(N*N),k=(j*1200+i)*4;d[k]=r/n*a+d[k]*(1-a);d[k+1]=gg/n*a+d[k+1]*(1-a);d[k+2]=b/n*a+d[k+2]*(1-a)}}
g.putImageData(O,0,0);
g.fillStyle='#ffc24d';g.strokeStyle='#fff3d6';g.lineWidth=2;g.lineJoin='round';g.beginPath(); // the highlighted country goes on last, so the globe's shading doesn't dull it
for(const f of S.f)if(f.k==='MDG')for(const r of f.r){let x=0,y=0;for(let i=0;i<r.length;i+=2){x+=r[i];y+=r[i+1];const lo=x/S.q*Math.PI/180-lo0,la=y/S.q*Math.PI/180,X=cx+R*Math.cos(la)*Math.sin(lo),Y=cy-R*(Math.cos(la0)*Math.sin(la)-Math.sin(la0)*Math.cos(la)*Math.cos(lo));i?g.lineTo(X,Y):g.moveTo(X,Y)}g.closePath()}
g.fill();g.stroke();await fetch('/drawn');</script>`;
const types = { '.jpg': 'image/jpeg', '.json': 'application/json', '.woff2': 'font/woff2' };
// The page counts as loaded, and is photographed, only when its last image arrives: that one is held back until the globe is drawn.
let held = null, drawn = false; const release = () => { if (held && drawn) { held.writeHead(204); held.end(); held = null; } };
const srv = http.createServer((q, a) => { const u = new URL(q.url, 'http://x').pathname; if (u === '/') { a.writeHead(200, { 'Content-Type': 'text/html' }); return a.end(page); }
  if (u === '/hold') { held = a; return release(); }
  if (u === '/drawn') { a.writeHead(204); a.end(); drawn = true; return release(); }
  const f = path.join(root, u); if (!f.startsWith(path.join(root, 'data')) || !fs.existsSync(f)) { a.writeHead(404); return a.end(); } a.writeHead(200, { 'Content-Type': types[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(a); });
await new Promise((r) => srv.listen(0, '127.0.0.1', r));
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'orbis-card-')), png = path.join(tmp, 'card.png');
await new Promise((ok, no) => { const p = spawn(EDGE, ['--headless=new', '--disable-gpu', '--hide-scrollbars', '--force-device-scale-factor=1', '--window-size=1200,630', '--user-data-dir=' + path.join(tmp, 'p'), '--screenshot=' + png, 'http://127.0.0.1:' + srv.address().port + '/']); p.on('exit', ok); p.on('error', no); });
srv.close(); if (!drawn) throw new Error('the globe was not drawn');
if (!fs.existsSync(png)) throw new Error('Edge made no picture');
const ps = `Add-Type -AssemblyName System.Drawing; $i=[System.Drawing.Image]::FromFile('${png}'); $c=[System.Drawing.Imaging.ImageCodecInfo]::GetImageEncoders()|?{$_.MimeType -eq 'image/jpeg'}; $e=New-Object System.Drawing.Imaging.EncoderParameters(1); $e.Param[0]=New-Object System.Drawing.Imaging.EncoderParameter([System.Drawing.Imaging.Encoder]::Quality,[long]88); $i.Save('${path.join(root, 'data', 'share.jpg')}',$c,$e); "$($i.Width) x $($i.Height)"; $i.Dispose()`;
await new Promise((ok) => spawn('powershell', ['-NoProfile', '-Command', ps], { stdio: 'inherit' }).on('exit', ok));
console.log('data/share.jpg', fs.statSync(path.join(root, 'data', 'share.jpg')).size, 'bytes');
