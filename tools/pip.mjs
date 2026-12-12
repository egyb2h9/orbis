import fs from 'fs';
const D=(process.env.ORBIS_NE_DIR || 'dl/ne').replace(/\/?$/,'/'); // folder holding the Natural Earth downloads
const ring=(r,[x,y])=>{let c=false;for(let i=0,j=r.length-1;i<r.length;j=i++){const[xi,yi]=r[i],[xj,yj]=r[j];if((yi>y)!=(yj>y)&&x<(xj-xi)*(y-yi)/(yj-yi)+xi)c=!c}return c};
const poly=(p,pt)=>ring(p[0],pt)&&!p.slice(1).some(h=>ring(h,pt));
export const contains=(g,pt)=>g.type==='Polygon'?poly(g.coordinates,pt):g.coordinates.some(p=>poly(p,pt));
if(process.argv[2]){
const fc=JSON.parse(fs.readFileSync(D+process.argv[2]+'.geojson'));
console.log(Object.keys(fc.features[0].properties).join(' '));
const pts=[['Simferopol',[34.10,44.95]],['Donetsk',[37.8,48.0]],['Laayoune',[-13.2,27.15]],['Srinagar',[74.8,34.08]],['Gilgit',[74.3,35.9]],['Arunachal',[93.6,27.9]],['Golan',[35.75,33.0]],['Hargeisa',[44.06,9.56]],['Aksai Chin',[79.3,35.2]],['Falklands',[-59,-51.7]],['Sukhumi',[41.0,43.0]],['Tiraspol',[29.6,46.84]],['Gaza',[34.45,31.5]],['Nicosia N',[33.36,35.2]],['Paris',[2.35,48.85]],['Cayenne',[-52.3,4.93]],['Taipei',[121.5,25.0]],['Pristina',[21.16,42.66]]];
for(const[n,p]of pts){const f=fc.features.filter(f=>contains(f.geometry,p)).map(f=>f.properties.NAME+'/'+f.properties.ADM0_A3+'/'+f.properties.ISO_A3+'/'+f.properties.ISO_A3_EH);console.log(n,'->',f.join(' ; '))}
console.log(fc.features.length);}
