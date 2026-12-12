import fs from 'fs'; import * as tj from 'topojson-client'; import {geoContains} from 'd3-geo';
const D=process.argv[2];
const ta=JSON.parse(fs.readFileSync('node_modules/world-atlas/countries-10m.json'));
const fc=tj.feature(ta,ta.objects.countries);
for(const [n,p] of [['Simferopol',[34.10,44.95]],['Donetsk',[37.8,48.0]],['Laayoune',[-13.2,27.15]],['Srinagar',[74.8,34.08]],['Gilgit',[74.3,35.9]],['Arunachal',[93.6,27.9]],['Golan',[35.75,33.0]],['Hargeisa',[44.06,9.56]],['Aksai Chin',[79.3,35.2]],['Falklands',[-59,-51.7]],['Tskhinvali',[43.96,42.23]],['Sukhumi',[41.0,43.0]],['Tiraspol',[29.6,46.84]],['Gaza',[34.45,31.5]],['Ramallah',[35.2,31.9]]]){const f=fc.features.find(f=>geoContains(f,p));console.log(n,'->',f&&f.properties.name,f&&f.id)}
