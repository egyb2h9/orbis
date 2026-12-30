// Builds data/physical.json: rivers, mountain ranges and deserts, and seas, straits, lakes and islands, for the physical quizzes.
// Shapes: Natural Earth 1:10m rivers_lake_centerlines, geography_regions_polys, geography_marine_polys and lakes (public domain).
// Facts: Wikidata (length, area, highest point, countries), plus the opening of each English Wikipedia article.
// Usage: node tools/physical-build.mjs <dir with the Natural Earth geojson> <cache.json>
// Entries already in data/physical.json are kept exactly as they are; only new ones are built. To rebuild one, delete it from the file first.
import fs from 'node:fs';
import { RIVERS2, RANGES2, DESERTS2, STRAITS2, LAKES2, ISLANDS2, FIX2 } from './physical-more.mjs';
const [NE, CACHE] = process.argv.slice(2);
const UA = { 'User-Agent': 'OrbisGeographyQuiz/1.0 (educational globe game)' };
const cache = fs.existsSync(CACHE) ? JSON.parse(fs.readFileSync(CACHE, 'utf8')) : {};
const save = () => fs.writeFileSync(CACHE, JSON.stringify(cache));
async function get(url) {
  if (cache[url]) return cache[url];
  for (let i = 0; i < 6; i++) {
    const r = await fetch(url, { headers: UA });
    if (r.status === 429) { await new Promise((s) => setTimeout(s, 5000 * (i + 1))); continue; }
    if (!r.ok) throw new Error(r.status + ' ' + url);
    const j = await r.json(); cache[url] = j; save(); await new Promise((s) => setTimeout(s, 300)); return j;
  }
  throw new Error('rate limited: ' + url);
}

// [id, name, Wikipedia title, region, other accepted names, river pieces as [NE name, [lon0, lat0, lon1, lat1]] or the NE region name]
const B = { af: [-20, -36, 55, 38], as: [25, -12, 150, 75], eu: [-12, 35, 60, 72], na: [-170, 10, -50, 75], sa: [-82, -56, -34, 13], oc: [110, -48, 180, 0] };
const RIVERS = [
  ['nile', 'Nile', 'Nile', 'Africa', [], ['Nile', 'White Nile', 'Mountain Nile', 'Albert Nile', 'Victoria Nile', 'Rosetta Branch', 'Damietta Branch'].map((n) => [n, B.af])],
  ['congo', 'Congo', 'Congo River', 'Africa', ['Zaire', 'Lualaba'], [['Congo', B.af], ['Lualaba', B.af]]],
  ['niger', 'Niger', 'Niger River', 'Africa', [], [['Niger', B.af]]],
  ['zambezi', 'Zambezi', 'Zambezi', 'Africa', ['Zambesi'], [['Zambezi', B.af]]],
  ['orange', 'Orange', 'Orange River', 'Africa', ['Gariep', 'Senqu'], [['Orange', [10, -35, 35, -25]]]],
  ['yangtze', 'Yangtze', 'Yangtze', 'Asia', ['Chang Jiang', 'Changjiang', 'Yangzi'], [['Yangtze', B.as], ['Tongtian', B.as], ['Tuotuo', B.as]]],
  ['yellow', 'Yellow River', 'Yellow River', 'Asia', ['Huang He', 'Huang Ho', 'Huanghe'], [['Huang', B.as], ['Yellow', B.as]]],
  ['ganges', 'Ganges', 'Ganges', 'Asia', ['Ganga'], [['Ganges', B.as]]],
  ['mekong', 'Mekong', 'Mekong', 'Asia', ['Lancang'], [['Mekong', B.as]]],
  ['indus', 'Indus', 'Indus River', 'Asia', ['Sindhu'], [['Indus', B.as]]],
  ['euphrates', 'Euphrates', 'Euphrates', 'Asia', ['Firat', 'Al-Furat'], [['Euphrates', B.as], ['Firat', B.as], ['Al Furat', B.as]]],
  ['danube', 'Danube', 'Danube', 'Europe', ['Donau', 'Duna', 'Dunav', 'Dunarea'], [['Danube', B.eu]]],
  ['volga', 'Volga', 'Volga', 'Europe', [], [['Volga', B.eu]]],
  ['rhine', 'Rhine', 'Rhine', 'Europe', ['Rhein', 'Rhin', 'Rijn'], [['Rhine', B.eu], ['Rhein', [6, 46, 11, 50]]]], // the upper Rhine is named Rhein and Rhin in the data
  ['dnieper', 'Dnipro', 'Dnieper', 'Europe', ['Dnieper', 'Dnepr', 'Dniapro'], [['Dnieper', B.eu]]],
  ['amazon', 'Amazon', 'Amazon River', 'Americas', ['Amazonas'], [['Amazonas', B.sa], ['Ucayali', B.sa]]],
  ['mississippi', 'Mississippi', 'Mississippi River', 'Americas', [], [['Mississippi', B.na]]],
  ['parana', 'Paraná', 'Paraná River', 'Americas', [], [['Paraná', B.sa]]],
  ['orinoco', 'Orinoco', 'Orinoco', 'Americas', [], [['Orinoco', B.sa]]],
  ['colorado', 'Colorado', 'Colorado River', 'Americas', ['Colorado River', 'Río Colorado'], [['Colorado', [-118, 30, -104, 42]]]], // not the St. Lawrence: Natural Earth draws only its first stretch
  ['riogrande', 'Rio Grande', 'Rio Grande', 'Americas', ['Río Bravo', 'Rio Bravo', 'Rio Bravo del Norte'], [['Rio Grande', [-110, 24, -95, 40]]]],
  ['murray', 'Murray', 'Murray River', 'Oceania', ['Millewa', 'Dhungala'], [['Murray', B.oc]]],
  ['darling', 'Darling', 'Darling River', 'Oceania', ['Baaka', 'Barka'], [['Darling', B.oc]]],
  ['sepik', 'Sepik', 'Sepik River', 'Oceania', [], [['Sepik', B.oc]]],
];
const RANGES = [
  ['atlas', 'Atlas Mountains', 'Atlas Mountains', 'Africa', ['Atlas'], 'Atlas Mountains'],
  ['ethiopian', 'Ethiopian Highlands', 'Ethiopian Highlands', 'Africa', ['Abyssinian Highlands'], 'Ethiopian Highlands'],
  ['drakensberg', 'Drakensberg', 'Drakensberg', 'Africa', ['uKhahlamba', 'Dragon Mountains'], 'Drakensberg'],
  ['tibesti', 'Tibesti Mountains', 'Tibesti Mountains', 'Africa', ['Tibesti'], 'Tibesti Mountains'],
  ['himalayas', 'Himalayas', 'Himalayas', 'Asia', ['Himalaya', 'Himalaya Mountains'], 'Himalayas'],
  ['karakoram', 'Karakoram', 'Karakoram', 'Asia', ['Karakorum'], 'Karakoram'],
  ['hindukush', 'Hindu Kush', 'Hindu Kush', 'Asia', [], 'Hindu Kush'],
  ['tianshan', 'Tian Shan', 'Tian Shan', 'Asia', ['Tien Shan', 'Tianshan'], 'Tian Shan'],
  ['altai', 'Altai Mountains', 'Altai Mountains', 'Asia', ['Altai', 'Altay'], 'Altai Mountains'],
  ['zagros', 'Zagros Mountains', 'Zagros Mountains', 'Asia', ['Zagros'], 'Zagros Mountains'],
  ['alps', 'Alps', 'Alps', 'Europe', ['The Alps', 'Alpen', 'Alpes', 'Alpi'], 'Alps'],
  ['carpathians', 'Carpathian Mountains', 'Carpathian Mountains', 'Europe', ['Carpathians', 'Karpaty'], 'Carpathian Mountains'],
  ['urals', 'Ural Mountains', 'Ural Mountains', 'Europe', ['Urals', 'Ural'], 'Ural Mountains'],
  ['caucasus', 'Caucasus Mountains', 'Caucasus Mountains', 'Europe', ['Caucasus', 'Kavkaz'], 'Caucasus Mountains'],
  ['andes', 'Andes', 'Andes', 'Americas', ['Andes Mountains', 'Cordillera de los Andes'], 'Andes'],
  ['rockies', 'Rocky Mountains', 'Rocky Mountains', 'Americas', ['Rockies'], 'Rocky Mountains'],
  ['appalachians', 'Appalachian Mountains', 'Appalachian Mountains', 'Americas', ['Appalachians'], 'Appalachian Mountains'],
  ['sierramadreocc', 'Sierra Madre Occidental', 'Sierra Madre Occidental', 'Americas', [], 'Sierra Madre Occidental'],
  ['alaskarange', 'Alaska Range', 'Alaska Range', 'Americas', [], 'Alaska Range'],
  ['guiana', 'Guiana Highlands', 'Guiana Highlands', 'Americas', ['Guiana Shield'], 'Guiana Highlands'],
  ['greatdividing', 'Great Dividing Range', 'Great Dividing Range', 'Oceania', ['Eastern Highlands'], 'Great Dividing Range'],
  ['southernalps', 'Southern Alps', 'Southern Alps', 'Oceania', ['Kā Tiritiri o te Moana', 'Ka Tiritiri o te Moana'], 'Southern Alps/Kā Tiritiri o te Moana'],
  ['newguinea', 'New Guinea Highlands', 'New Guinea Highlands', 'Oceania', ['Central Range', 'Central Highlands'], 'New Guinea Highlands'],
];
const DESERTS = [
  ['sahara', 'Sahara', 'Sahara', 'Africa', ['Sahara Desert'], 'Sahara'],
  ['kalahari', 'Kalahari Desert', 'Kalahari Desert', 'Africa', ['Kalahari'], 'Kalahari Desert'],
  ['namib', 'Namib', 'Namib', 'Africa', ['Namib Desert'], 'Namib'],
  ['gobi', 'Gobi Desert', 'Gobi Desert', 'Asia', ['Gobi'], 'Gobi Desert'],
  ['rubalkhali', "Rub' al Khali", "Rub' al Khali", 'Asia', ['Empty Quarter', 'Rub al Khali', 'Arabian Desert'], "Rub' al Khali"],
  ['thar', 'Thar Desert', 'Thar Desert', 'Asia', ['Thar', 'Great Indian Desert'], 'Thar Desert'],
  ['taklamakan', 'Taklamakan Desert', 'Taklamakan Desert', 'Asia', ['Taklamakan', 'Taklimakan', 'Takla Makan'], 'Taklamakan'],
  ['atacama', 'Atacama Desert', 'Atacama Desert', 'Americas', ['Atacama'], 'Atacama Desert'],
  ['sonoran', 'Sonoran Desert', 'Sonoran Desert', 'Americas', ['Sonoran', 'Sonora Desert'], 'Sonoran Desert'],
  ['chihuahuan', 'Chihuahuan Desert', 'Chihuahuan Desert', 'Americas', ['Chihuahuan', 'Chihuahua Desert'], 'Chihuahuan Desert'],
  ['greatvictoria', 'Great Victoria Desert', 'Great Victoria Desert', 'Oceania', ['Great Victoria'], 'Great Victoria Desert'],
  ['greatsandy', 'Great Sandy Desert', 'Great Sandy Desert', 'Oceania', ['Great Sandy'], 'Great Sandy Desert'],
  ['gibson', 'Gibson Desert', 'Gibson Desert', 'Oceania', ['Gibson'], 'Gibson Desert'],
];

// Seas, straits, lakes and islands: [id, name, Wikipedia title, regions (the first is where it is listed), other accepted names,
// shape source, and for seas the kind of water]. Shape sources: m = Natural Earth marine areas, l = lakes, r = regions (islands),
// by Natural Earth name; a sea's shape includes the smaller seas and gulfs that are part of it. pt = no Natural Earth shape:
// a ring is drawn around this point instead (from the Wikipedia article's coordinates).
const MED = ['Mediterranean Sea', 'Tyrrhenian Sea', 'Adriatic Sea', 'Ionian Sea', 'Aegean Sea', 'Balearic Sea', 'Ligurian Sea', 'Sea of Crete', 'Alboran Sea', 'Gulf of Sidra', 'Gulf of Gabès', 'Gulf of Lion'];
const SEAS = [
  ['red', 'Red Sea', 'Red Sea', ['Africa', 'Asia'], [], { m: ['Red Sea', 'Gulf of Suez', 'Gulf of Aqaba'] }, 'sea'],
  ['guinea', 'Gulf of Guinea', 'Gulf of Guinea', ['Africa'], [], { m: ['Gulf of Guinea', 'Bight of Benin', 'Bight of Biafra'] }, 'gulf'],
  ['aden', 'Gulf of Aden', 'Gulf of Aden', ['Africa', 'Asia'], [], { m: ['Gulf of Aden'] }, 'gulf'],
  ['sidra', 'Gulf of Sidra', 'Gulf of Sidra', ['Africa'], ['Gulf of Sirte', 'Gulf of Surt', 'Khalij Surt'], { m: ['Gulf of Sidra'] }, 'gulf'],
  ['med', 'Mediterranean Sea', 'Mediterranean Sea', ['Europe', 'Africa', 'Asia'], ['Mediterranean', 'The Mediterranean'], { m: MED }, 'sea'],
  ['black', 'Black Sea', 'Black Sea', ['Europe', 'Asia'], [], { m: ['Black Sea'] }, 'sea'],
  ['baltic', 'Baltic Sea', 'Baltic Sea', ['Europe'], ['Baltic', 'The Baltic'], { m: ['Baltic Sea', 'Gulf of Bothnia', 'Gulf of Finland', 'Gulf of Riga'] }, 'sea'],
  ['north', 'North Sea', 'North Sea', ['Europe'], [], { m: ['North Sea'] }, 'sea'],
  ['arabian', 'Arabian Sea', 'Arabian Sea', ['Asia'], [], { m: ['Arabian Sea'] }, 'sea'],
  ['bengal', 'Bay of Bengal', 'Bay of Bengal', ['Asia'], [], { m: ['Bay of Bengal'] }, 'bay'],
  ['scs', 'South China Sea', 'South China Sea', ['Asia'], ['West Philippine Sea'], { m: ['South China Sea', 'Gulf of Thailand', 'Gulf of Tonkin'] }, 'sea'],
  ['yellowsea', 'Yellow Sea', 'Yellow Sea', ['Asia'], ['West Sea'], { m: ['Yellow Sea', 'Bohai Sea'] }, 'sea'],
  ['japan', 'Sea of Japan', 'Sea of Japan', ['Asia'], ['East Sea', 'Japan Sea'], { m: ['Sea of Japan'] }, 'sea'],
  ['persian', 'Persian Gulf', 'Persian Gulf', ['Asia'], ['Arabian Gulf', 'The Gulf'], { m: ['Persian Gulf'] }, 'gulf'],
  ['okhotsk', 'Sea of Okhotsk', 'Sea of Okhotsk', ['Asia'], ['Okhotsk Sea'], { m: ['Sea of Okhotsk', 'Shelikhov Gulf'] }, 'sea'],
  ['caribbean', 'Caribbean Sea', 'Caribbean Sea', ['Americas'], ['Caribbean', 'The Caribbean'], { m: ['Caribbean Sea', 'Gulf of Honduras'] }, 'sea'],
  ['mexico', 'Gulf of Mexico', 'Gulf of Mexico', ['Americas'], ['Gulf of America'], { m: ['Gulf of Mexico', 'Bay of Campeche'] }, 'gulf'],
  ['hudson', 'Hudson Bay', 'Hudson Bay', ['Americas'], [], { m: ['Hudson Bay', 'James Bay'] }, 'bay'],
  ['california', 'Gulf of California', 'Gulf of California', ['Americas'], ['Sea of Cortez', 'Sea of Cortés', 'Mar de Cortés'], { m: ['Gulf of California'] }, 'gulf'],
  ['alaska', 'Gulf of Alaska', 'Gulf of Alaska', ['Americas'], [], { m: ['Gulf of Alaska'] }, 'gulf'],
  ['bering', 'Bering Sea', 'Bering Sea', ['Americas', 'Asia'], [], { m: ['Bering Sea', 'Gulf of Anadyr', 'Norton Sound'] }, 'sea'],
  ['plata', 'Río de la Plata', 'Río de la Plata', ['Americas'], ['Rio de la Plata', 'River Plate', 'La Plata'], { m: ['Río de la Plata'] }, 'estuary'],
  ['coral', 'Coral Sea', 'Coral Sea', ['Oceania'], [], { m: ['Coral Sea'] }, 'sea'],
  ['tasman', 'Tasman Sea', 'Tasman Sea', ['Oceania'], [], { m: ['Tasman Sea'] }, 'sea'],
  ['bight', 'Great Australian Bight', 'Great Australian Bight', ['Oceania'], [], { m: ['Great Australian Bight'] }, 'bay'],
  ['carpentaria', 'Gulf of Carpentaria', 'Gulf of Carpentaria', ['Oceania'], [], { m: ['Gulf of Carpentaria'] }, 'gulf'],
  ['arafura', 'Arafura Sea', 'Arafura Sea', ['Oceania', 'Asia'], [], { m: ['Arafura Sea'] }, 'sea'],
];
const STRAITS = [
  ['gibraltar', 'Strait of Gibraltar', 'Strait of Gibraltar', ['Africa', 'Europe'], ['Gibraltar', 'Straits of Gibraltar'], { m: ['Strait of Gibraltar'] }],
  ['babelmandeb', 'Bab-el-Mandeb', 'Bab-el-Mandeb', ['Africa', 'Asia'], ['Bab el Mandeb', 'Bab al-Mandab', 'Mandeb Strait'], { m: ['Bab-el-Mandeb'] }],
  ['mozambique', 'Mozambique Channel', 'Mozambique Channel', ['Africa'], [], { m: ['Mozambique Channel'] }],
  ['english', 'English Channel', 'English Channel', ['Europe'], ['La Manche', 'The Channel'], { m: ['English Channel'] }],
  ['bosporus', 'Bosporus', 'Bosporus', ['Europe', 'Asia'], ['Bosphorus', 'Istanbul Strait', 'Strait of Istanbul'], { m: ['Bosporus'] }],
  ['dardanelles', 'Dardanelles', 'Dardanelles', ['Europe', 'Asia'], ['Çanakkale Strait', 'Canakkale Strait', 'Hellespont'], { m: ['Dardanelles'] }],
  ['hormuz', 'Strait of Hormuz', 'Strait of Hormuz', ['Asia'], ['Hormuz', 'Strait of Ormuz'], { pt: [56.25, 26.57] }],
  ['malacca', 'Strait of Malacca', 'Strait of Malacca', ['Asia'], ['Malacca Strait', 'Straits of Malacca'], { m: ['Strait of Malacca'] }],
  ['taiwan', 'Taiwan Strait', 'Taiwan Strait', ['Asia'], ['Formosa Strait'], { m: ['Taiwan Strait'] }],
  ['beringstrait', 'Bering Strait', 'Bering Strait', ['Americas', 'Asia'], [], { pt: [-168.97, 65.75] }],
  ['magellan', 'Strait of Magellan', 'Strait of Magellan', ['Americas'], ['Magellan Strait', 'Estrecho de Magallanes'], { m: ['Strait of Magellan'] }],
  ['drake', 'Drake Passage', 'Drake Passage', ['Americas'], ['Mar de Hoces'], { pt: [-65, -59.2], r: 3.3, view: [-64, -56, 2.6] }], // Natural Earth has only slivers for it; the ring lies between Cape Horn and the South Shetland Islands
  ['florida', 'Straits of Florida', 'Straits of Florida', ['Americas'], ['Florida Strait', 'Florida Straits', 'Strait of Florida'], { m: ['Florida Strait'] }],
  ['bass', 'Bass Strait', 'Bass Strait', ['Oceania'], [], { m: ['Bass Strait'] }],
  ['torres', 'Torres Strait', 'Torres Strait', ['Oceania'], [], { m: ['Torres Strait'] }],
  ['cook', 'Cook Strait', 'Cook Strait', ['Oceania'], ['Te Moana-o-Raukawa', 'Raukawa'], { m: ['Cook Strait'] }],
];
const LAKES = [
  ['victoria', 'Lake Victoria', 'Lake Victoria', ['Africa'], ['Victoria', 'Nalubaale', 'Victoria Nyanza', 'Nyanza'], { l: ['Nyanza'] }],
  ['tanganyika', 'Lake Tanganyika', 'Lake Tanganyika', ['Africa'], ['Tanganyika'], { l: ['Tanganyika'] }],
  ['malawi', 'Lake Malawi', 'Lake Malawi', ['Africa'], ['Malawi', 'Lake Nyasa', 'Nyasa', 'Lake Niassa', 'Niassa'], { l: ['Malawi'] }],
  ['chad', 'Lake Chad', 'Lake Chad', ['Africa'], ['Chad'], { l: ['Chad'] }],
  ['turkana', 'Lake Turkana', 'Lake Turkana', ['Africa'], ['Turkana', 'Lake Rudolf', 'Jade Sea'], { l: ['Turkana'] }],
  ['caspian', 'Caspian Sea', 'Caspian Sea', ['Asia', 'Europe'], ['Caspian'], { m: ['Caspian Sea'] }],
  ['baikal', 'Lake Baikal', 'Lake Baikal', ['Asia'], ['Baikal', 'Baykal', 'Lake Baykal'], { l: ['Baikal'] }],
  ['balkhash', 'Lake Balkhash', 'Lake Balkhash', ['Asia'], ['Balkhash', 'Balqash', 'Lake Balqash'], { l: ['Balkhash'] }],
  ['issykkul', 'Issyk-Kul', 'Issyk-Kul', ['Asia'], ['Issyk Kul', 'Ysyk-Köl', 'Ysyk Kol', 'Lake Issyk-Kul'], { l: ['Issyk-Kul'] }],
  ['deadsea', 'Dead Sea', 'Dead Sea', ['Asia'], ['Salt Sea'], { l: ['Dead Sea'] }],
  ['ladoga', 'Lake Ladoga', 'Lake Ladoga', ['Europe'], ['Ladoga'], { l: ['Ladoga'] }],
  ['onega', 'Lake Onega', 'Lake Onega', ['Europe'], ['Onega', 'Onego'], { l: ['Onega'] }],
  ['vanern', 'Vänern', 'Vänern', ['Europe'], ['Vanern', 'Lake Vänern', 'Lake Vanern'], { l: ['Vänern'] }],
  ['geneva', 'Lake Geneva', 'Lake Geneva', ['Europe'], ['Geneva', 'Lac Léman', 'Lac Leman', 'Léman', 'Leman', 'Genfersee'], { l: ['Geneva'] }],
  ['superior', 'Lake Superior', 'Lake Superior', ['Americas'], ['Superior'], { l: ['Superior'] }],
  ['michigan', 'Lake Michigan', 'Lake Michigan', ['Americas'], ['Michigan'], { l: ['Michigan'] }],
  ['huron', 'Lake Huron', 'Lake Huron', ['Americas'], ['Huron'], { l: ['Huron'] }],
  ['erie', 'Lake Erie', 'Lake Erie', ['Americas'], ['Erie'], { l: ['Erie'] }],
  ['ontario', 'Lake Ontario', 'Lake Ontario', ['Americas'], ['Ontario'], { l: ['Ontario'] }],
  ['titicaca', 'Lake Titicaca', 'Lake Titicaca', ['Americas'], ['Titicaca'], { l: ['Titicaca'] }],
  ['nicaragua', 'Lake Nicaragua', 'Lake Nicaragua', ['Americas'], ['Nicaragua', 'Cocibolca', 'Lago Cocibolca'], { l: ['Nicaragua'] }],
  ['eyre', 'Kati Thanda–Lake Eyre', 'Lake Eyre', ['Oceania'], ['Lake Eyre', 'Kati Thanda', 'Eyre', 'Kati Thanda-Lake Eyre'], { l: ['Eyre North', 'Eyre South'] }],
  ['taupo', 'Lake Taupō', 'Lake Taupō', ['Oceania'], ['Taupō', 'Taupo', 'Lake Taupo', 'Taupō-nui-a-Tia'], { l: ['Taupō'] }],
];
const ISLANDS = [
  ['madagascar', 'Madagascar', 'Madagascar', ['Africa'], [], { r: ['Madagascar'] }],
  ['zanzibar', 'Zanzibar', 'Zanzibar Archipelago', ['Africa'], ['Zanzibar Archipelago', 'Unguja', 'Zanzibar Island'], { r: ['Zanzibar Archipelago'] }],
  ['bioko', 'Bioko', 'Bioko', ['Africa'], ['Fernando Po', 'Fernando Póo'], { r: ['Bioko'] }],
  ['tenerife', 'Tenerife', 'Tenerife', ['Africa'], [], { r: ['Tenerife'] }],
  ['mauritius', 'Mauritius', 'Mauritius Island', ['Africa'], ['Mauritius Island'], { r: ['Mauritius Island'] }],
  ['reunion', 'Réunion', 'Réunion', ['Africa'], ['Reunion', 'La Réunion', 'La Reunion'], { r: ['Réunion'] }],
  ['britain', 'Great Britain', 'Great Britain', ['Europe'], ['Britain'], { r: ['Great Britain'] }],
  ['ireland', 'Ireland', 'Ireland', ['Europe'], ['Éire', 'Eire'], { r: ['Ireland'] }],
  ['iceland', 'Iceland', 'Iceland', ['Europe'], [], { r: ['Iceland'] }],
  ['sicily', 'Sicily', 'Sicily', ['Europe'], ['Sicilia'], { r: ['Sicily'] }],
  ['crete', 'Crete', 'Crete', ['Europe'], ['Kriti', 'Krete'], { r: ['Crete'] }],
  ['borneo', 'Borneo', 'Borneo', ['Asia'], ['Kalimantan'], { r: ['Borneo'] }],
  ['sumatra', 'Sumatra', 'Sumatra', ['Asia'], ['Sumatera'], { r: ['Sumatra'] }],
  ['java', 'Java', 'Java', ['Asia'], ['Jawa'], { r: ['Java'] }],
  ['honshu', 'Honshu', 'Honshu', ['Asia'], ['Honshū', 'Hondo'], { r: ['Honshu'] }],
  ['srilanka', 'Sri Lanka', 'Sri Lanka', ['Asia'], ['Ceylon'], { r: ['Sri Lanka'] }],
  ['taiwanisland', 'Taiwan', 'Taiwan (island)', ['Asia'], ['Formosa'], { r: ['Taiwan'] }],
  ['sakhalin', 'Sakhalin', 'Sakhalin', ['Asia'], [], { r: ['Sakhalin'] }],
  ['greenland', 'Greenland', 'Greenland', ['Americas'], ['Kalaallit Nunaat'], { r: ['Greenland'] }],
  ['baffin', 'Baffin Island', 'Baffin Island', ['Americas'], ['Baffin', 'Qikiqtaaluk'], { r: ['Baffin Island'] }],
  ['cuba', 'Cuba', 'Cuba', ['Americas'], [], { r: ['Cuba'] }],
  ['hispaniola', 'Hispaniola', 'Hispaniola', ['Americas'], ['La Española', 'Espanola', 'Ayiti'], { r: ['Hispaniola'] }],
  ['newfoundland', 'Newfoundland', 'Newfoundland (island)', ['Americas'], ['Ktaqmkuk'], { r: ['Newfoundland'] }],
  ['fuego', 'Tierra del Fuego', 'Isla Grande de Tierra del Fuego', ['Americas'], ['Isla Grande de Tierra del Fuego', 'Isla Grande'], { r: ['Tierra del Fuego'] }],
  ['vancouver', 'Vancouver Island', 'Vancouver Island', ['Americas'], [], { r: ['Vancouver Island'] }],
  ['newguineaisland', 'New Guinea', 'New Guinea', ['Oceania'], ['Niugini'], { r: ['New Guinea'] }],
  ['northisland', 'North Island', 'North Island', ['Oceania'], ['Te Ika-a-Māui', 'Te Ika a Maui'], { r: ['North Island'] }],
  ['southisland', 'South Island', 'South Island', ['Oceania'], ['Te Waipounamu'], { r: ['South Island'] }],
  ['tasmania', 'Tasmania', 'Tasmania', ['Oceania'], ['lutruwita', 'Van Diemen\'s Land'], { r: ['Mainland Tasmania'] }],
  ['vitilevu', 'Viti Levu', 'Viti Levu', ['Oceania'], [], { r: ['Viti Levu'] }],
];

const rnd = (x) => Math.round(x * 50) / 50; // 0.02°
const inB = (c, b) => c[0] >= b[0] && c[0] <= b[2] && c[1] >= b[1] && c[1] <= b[3];
function lines(g) { return g.type === 'LineString' ? [g.coordinates] : g.type === 'MultiLineString' ? g.coordinates : g.type === 'Polygon' ? g.coordinates : g.type === 'MultiPolygon' ? g.coordinates.flat() : []; }
function pack(ls) { return ls.map((l) => { const o = []; let px, py; for (const [x, y] of l) { const a = rnd(x), b = rnd(y); if (a !== px || b !== py) o.push(a, b); px = a; py = b; } return o; }).filter((o) => o.length >= 4); }

const RV = JSON.parse(fs.readFileSync(NE + '/ne_10m_rivers_lake_centerlines.geojson'));
const RG = JSON.parse(fs.readFileSync(NE + '/ne_10m_geography_regions_polys.geojson'));
RIVERS.push(...RIVERS2); RANGES.push(...RANGES2); DESERTS.push(...DESERTS2); STRAITS.push(...STRAITS2); LAKES.push(...LAKES2); ISLANDS.push(...ISLANDS2);
const PJ = new URL('../data/physical.json', import.meta.url), OLD = Object.fromEntries((fs.existsSync(PJ) ? JSON.parse(fs.readFileSync(PJ)) : []).map((x) => [x.id, x]));
const DAILY_FROM = '2026-12-28'; // the Daily uses the December additions only from this date, so dates already set keep their questions
const NEW2 = new Set([RIVERS2, RANGES2, DESERTS2, STRAITS2, LAKES2, ISLANDS2].flat().map((x) => x[0]));
const all = [], out = [], put = (x) => { if (OLD[x.id]) return all.push(OLD[x.id]); if (NEW2.has(x.id)) x.add = DAILY_FROM; all.push(x); out.push(x); };
for (const [id, name, wiki, region, alt, pieces] of RIVERS) {
  const ls = [];
  for (const [n, b, not] of pieces) for (const f of RV.features) { const p = f.properties; if ((p.name_en || p.name) !== n) continue; const L = lines(f.geometry).filter((l) => l.some((c) => inB(c, b)) && !(not && l.some((c) => inB(c, not)))); ls.push(...L); }
  if (!ls.length) throw new Error('no shape: ' + id);
  put({ id, kind: 'river', name, wiki, region, alt, line: pack(ls) });
}
for (const [list, kind] of [[RANGES, 'range'], [DESERTS, 'desert']]) for (const [id, name, wiki, region, alt, ne, where] of list) {
  const fs_ = RG.features.filter((f) => f.properties.NAME_EN === ne && f.properties.REGION !== 'Antarctica' && (!where || f.properties.REGION === where));
  if (!fs_.length) throw new Error('no shape: ' + id);
  put({ id, kind, name, wiki, region, alt, poly: pack(fs_.flatMap((f) => lines(f.geometry))), qid: fs_[0].properties.WIKIDATAID });
}

const MP = JSON.parse(fs.readFileSync(NE + '/ne_10m_geography_marine_polys.geojson'));
const LK = JSON.parse(fs.readFileSync(NE + '/ne_10m_lakes.geojson'));
const thin = (l) => { const o = [l[0]]; for (let i = 1; i < l.length; i++) { const p = o[o.length - 1]; if (Math.abs(l[i][0] - p[0]) + Math.abs(l[i][1] - p[1]) >= 0.05 || i === l.length - 1) o.push(l[i]); } return o.length >= 4 ? o : l; };
const ringAt = ([x, y], r) => { const o = []; for (let i = 0; i <= 48; i++) { const a = (i / 48) * 2 * Math.PI; o.push([x + (r * Math.cos(a)) / Math.cos((y * Math.PI) / 180), y + r * Math.sin(a)]); } return o; };
const ctrOf = (ls) => { let sx = 0, sy = 0, sz = 0; for (const l of ls) for (const [x, y] of l) { const a = (x * Math.PI) / 180, b = (y * Math.PI) / 180; sx += Math.cos(b) * Math.cos(a); sy += Math.cos(b) * Math.sin(a); sz += Math.sin(b); } return [rnd((Math.atan2(sy, sx) * 180) / Math.PI), rnd((Math.atan2(sz, Math.hypot(sx, sy)) * 180) / Math.PI)]; };
for (const [list, kind] of [[SEAS, 'sea'], [STRAITS, 'strait'], [LAKES, 'lake'], [ISLANDS, 'island']]) for (const [id, name, wiki, regions, alt, src, type] of list) {
  let ls = [];
  for (const n of src.m || []) { const f = MP.features.filter((f) => (f.properties.name_en || f.properties.name) === n); if (!f.length) throw new Error(`no marine shape: ${n} (${id})`); ls.push(...f.flatMap((x) => lines(x.geometry))); }
  for (const n of src.l || []) { const f = LK.features.filter((f) => (f.properties.name_en || f.properties.name) === n && (!src.in || lines(f.geometry).some((l) => l.some((c) => inB(c, src.in))))); if (!f.length) throw new Error(`no lake shape: ${n} (${id})`); ls.push(...f.flatMap((x) => lines(x.geometry))); }
  for (const n of src.r || []) { const f = RG.features.filter((f) => f.properties.NAME_EN === n && /Island/.test(f.properties.FEATURECLA)); if (!f.length) throw new Error(`no island shape: ${n} (${id})`); ls.push(...f.flatMap((x) => lines(x.geometry))); }
  const x = { id, kind, name, wiki, region: regions[0], alt };
  if (regions.length > 1) x.regions = regions;
  if (type) x.type = type;
  if (src.pt) { x.at = src.pt; x.ring = pack([ringAt(src.pt, src.r || 0.7)]); if (src.view) x.view = src.view; }
  else {
    x.poly = pack(ls.map(thin));
    // small places get a ring drawn round them too, so they can be found on the globe
    const P = ls.flat(), w = Math.max(...P.map((p) => p[0])) - Math.min(...P.map((p) => p[0])), h = Math.max(...P.map((p) => p[1])) - Math.min(...P.map((p) => p[1]));
    const size = Math.hypot(w * Math.cos((P[0][1] * Math.PI) / 180), h);
    if (size < 3) { x.at = ctrOf(ls); x.ring = pack([ringAt(x.at, Math.max(0.6, size * 0.75))]); }
  }
  put(x);
}

// ---- facts ----
const amount = (cl) => { if (!cl) return null; const pref = cl.find((c) => c.rank === 'preferred') || cl.find((c) => c.rank === 'normal'); const v = pref && pref.mainsnak.datavalue && pref.mainsnak.datavalue.value; if (!v) return null; return { n: +v.amount, u: v.unit.split('/').pop() }; };
const toKm = (a) => (!a ? null : a.u === 'Q828224' ? a.n : a.u === 'Q11573' ? a.n / 1000 : a.u === 'Q253276' ? a.n * 1.609344 : null);
const toKm2 = (a) => (!a ? null : a.u === 'Q712226' ? a.n : a.u === 'Q25343' ? a.n / 1e6 : a.u === 'Q35852' ? a.n / 100 : a.u === 'Q232291' ? a.n * 2.589988 : null);
const toM = (a) => (!a ? null : a.u === 'Q11573' ? a.n : a.u === 'Q3710' ? a.n * 0.3048 : null);
const ids = (cl) => (cl || []).filter((c) => c.rank !== 'deprecated' && c.mainsnak.datavalue).map((c) => c.mainsnak.datavalue.value.id);
for (let i = 0; i < out.length; i += 40) {
  const part = out.slice(i, i + 40);
  // the Wikidata item of each article, following redirects
  const w = await get(`https://en.wikipedia.org/w/api.php?action=query&prop=pageprops&ppprop=wikibase_item&redirects=1&format=json&titles=${encodeURIComponent(part.map((x) => x.wiki).join('|'))}`);
  const to = {}; for (const r of [...(w.query.normalized || []), ...(w.query.redirects || [])]) to[r.from] = r.to;
  const qOf = {}; for (const p of Object.values(w.query.pages)) if (p.pageprops) qOf[p.title] = p.pageprops.wikibase_item;
  for (const x of part) { let t = x.wiki; while (to[t]) t = to[t]; x.title = t; x.q = qOf[t]; }
  const j = await get(`https://www.wikidata.org/w/api.php?action=wbgetentities&ids=${part.map((x) => x.q).filter(Boolean).join('|')}&props=claims&format=json`);
  for (const x of part) x.ent = j.entities[x.q];
}
const need = new Set();
for (const x of out) { if (!x.ent) throw new Error('no wikidata: ' + x.wiki); for (const q of [...ids(x.ent.claims.P17), ...ids(x.ent.claims.P205)]) need.add(q); for (const q of ids(x.ent.claims.P610)) need.add(q); }
const ext = {}; const nl = [...need];
for (let i = 0; i < nl.length; i += 45) { const j = await get(`https://www.wikidata.org/w/api.php?action=wbgetentities&ids=${nl.slice(i, i + 45).join('|')}&props=claims|labels&languages=en&format=json`); Object.assign(ext, j.entities); }
const iso3 = (q) => { const c = ext[q] && ext[q].claims.P298; return c && c[0].mainsnak.datavalue ? c[0].mainsnak.datavalue.value : null; };
// the openings of the articles, 20 at a time (one request each is slow and gets throttled)
const intro = {};
for (let i = 0; i < out.length; i += 20) {
  const j = await get('https://en.wikipedia.org/w/api.php?action=query&prop=extracts&exintro=1&explaintext=1&exlimit=20&redirects=1&format=json&formatversion=2&titles=' + encodeURIComponent(out.slice(i, i + 20).map((x) => x.title).join('|')));
  for (const p of j.query.pages) intro[p.title] = p.extract || '';
}
for (const x of out) {
  const cl = x.ent.claims;
  x.c = [...new Set((['sea', 'strait', 'lake'].includes(x.kind) ? [...ids(cl.P205), ...ids(cl.P17)] : ids(cl.P17)).map(iso3).filter(Boolean))];
  if (x.kind === 'river') { const km = toKm(amount(cl.P2043)); if (km) x.km = Math.round(km); }
  if (['desert', 'sea', 'lake', 'island'].includes(x.kind)) { const a = toKm2(amount(cl.P2046)); if (a) x.km2 = Math.round(a); }
  if (x.kind === 'lake') { const d = toM(amount(cl.P4511)); if (d) x.depth = Math.round(d); }
  if (x.kind === 'range' || x.kind === 'island') { const hp = ids(cl.P610)[0]; if (hp && ext[hp]) { const m = toM(amount(ext[hp].claims.P2044)); x.top = { name: ext[hp].labels.en && ext[hp].labels.en.value, m: m && Math.round(m) }; } }
  x.about = (intro[x.title] || '').replace(/\s*\((?:[^()]|\([^()]*\))*\)/, '').split(/(?<=[a-z)]{2}\.)\s+(?=[A-Z])/)[0].trim(); // first sentence only, without its opening brackets (sounds and other spellings), so it cannot disagree with the figures
  x.qid = x.ent.id; x.wiki = x.title; delete x.ent; delete x.q; delete x.title;
}
// Checked against the English Wikipedia infoboxes (Dec 2026). Where Wikidata is wrong or sources disagree, these win.
// Countries are those the drawn feature lies in; "more" adds what the shape leaves out.
const FIX = {
  nile: { c: ['UGA', 'SSD', 'SDN', 'EGY'], more: 'Its farthest streams rise in Rwanda and Burundi, and the Blue Nile flows in from Ethiopia.', note: 'Measurements differ: some recent studies make it over 7,000 km.' },
  amazon: { note: 'Measurements differ: some studies make it longer than the Nile.' },
  congo: { c: ['COD', 'COG', 'AGO'] },
  zambezi: { c: ['ZMB', 'AGO', 'NAM', 'BWA', 'ZWE', 'MOZ'] },
  danube: { c: ['DEU', 'AUT', 'SVK', 'HUN', 'HRV', 'SRB', 'ROU', 'BGR', 'MDA', 'UKR'] },
  dnieper: { km: 2200 },
  himalayas: { c: ['BTN', 'CHN', 'IND', 'NPL', 'PAK'] },
  karakoram: { c: ['CHN', 'IND', 'PAK', 'TJK'] },
  hindukush: { c: ['AFG', 'PAK', 'TJK'], top: { name: 'Tirich Mir', m: 7708 } },
  tianshan: { c: ['KGZ', 'CHN', 'KAZ', 'UZB', 'TJK'] },
  urals: { c: ['RUS', 'KAZ'] },
  alps: { c: ['AUT', 'FRA', 'DEU', 'ITA', 'LIE', 'MCO', 'SVN', 'CHE'] },
  appalachians: { c: ['USA', 'CAN'] },
  ethiopian: { top: { name: 'Ras Dashen', m: 4550 } },
  tibesti: { top: { name: 'Emi Koussi', m: 3415 } },
  zagros: { top: { name: 'Mount Dena', m: 4409 } },
  carpathians: { top: { name: 'Gerlachovský štít', m: 2655 } },
  sierramadreocc: { top: null },
  guiana: { c: ['VEN', 'GUY', 'SUR', 'BRA', 'COL'], more: 'They also reach into French Guiana.', about: 'The Guiana Highlands are a region of ancient plateaus and flat-topped mountains, called tepuis, in northern South America.' },
  sahara: { c: ['DZA', 'EGY', 'LBY', 'MLI', 'MRT', 'MAR', 'NER', 'SDN', 'TCD', 'TUN', 'ESH'] },
  kalahari: { c: ['BWA', 'NAM', 'ZAF'], km2: 900000 },
  // seas, straits, lakes and islands (checked against Wikipedia, December 2026)
  red: { about: 'The Red Sea is an arm of the Indian Ocean between Africa and the Arabian Peninsula.' },
  arabian: { c: ['IND', 'PAK', 'IRN', 'OMN', 'YEM', 'SOM', 'MDV'], about: 'The Arabian Sea is the north-western part of the Indian Ocean, between the Arabian Peninsula and India.' },
  scs: { c: ['CHN', 'TWN', 'PHL', 'MYS', 'BRN', 'IDN', 'SGP', 'THA', 'KHM', 'VNM'], note: 'Several countries claim parts of it. Vietnam calls it the East Sea, and the Philippines calls its part the West Philippine Sea.' },
  yellowsea: { about: 'The Yellow Sea is the part of the Pacific Ocean between mainland China and the Korean Peninsula.', note: 'In Korea it is called the West Sea.' },
  japan: { about: 'The Sea of Japan lies between the Japanese islands, Sakhalin, the Korean Peninsula and the Russian Far East.', note: 'Korea calls it the East Sea and asks for both names to be used.' },
  persian: { about: 'The Persian Gulf is an arm of the Indian Ocean in West Asia, between Iran and the Arabian Peninsula.', note: 'Some Arab countries call it the Arabian Gulf.' },
  caribbean: { c: ['MEX', 'BLZ', 'GTM', 'HND', 'NIC', 'CRI', 'PAN', 'COL', 'VEN', 'CUB', 'JAM', 'HTI', 'DOM', 'PRI', 'TTO', 'GRD', 'VCT', 'LCA', 'DMA', 'ATG', 'KNA', 'ABW', 'CUW'], more: 'Several other island territories also lie on it.' },
  mexico: { note: 'Since 2025 the United States government calls it the Gulf of America; Mexico and most other countries still call it the Gulf of Mexico.' },
  hudson: { about: 'Hudson Bay is a large bay of salt water in north-eastern Canada.' },
  alaska: { about: 'The Gulf of Alaska is an arm of the Pacific Ocean along the curving southern coast of Alaska.' },
  plata: { c: ['ARG', 'URY'] },
  coral: { about: 'The Coral Sea is part of the South Pacific off the north-east coast of Australia, and home to the Great Barrier Reef.' },
  arafura: { c: ['AUS', 'IDN', 'PNG'], about: 'The Arafura Sea lies between northern Australia and the island of New Guinea.' },
  gibraltar: { c: ['ESP', 'GIB', 'MAR'] },
  hormuz: { c: ['IRN', 'OMN'] },
  caspian: { note: 'Whether it is a sea or a lake is disputed: it is often called the largest lake in the world.' },
  baikal: { c: ['RUS'] }, ladoga: { c: ['RUS'] }, onega: { c: ['RUS'] },
  victoria: { about: 'Lake Victoria is the largest lake in Africa by area, and one of the African Great Lakes.' },
  michigan: { about: 'Lake Michigan is one of the five Great Lakes of North America, and the only one entirely in the United States.' },
  nicaragua: { about: 'Lake Nicaragua, also called Cocibolca, is the largest lake in Central America.' },
  deadsea: { about: 'The Dead Sea is a salt lake between Jordan to the east and the West Bank and Israel to the west. Its shore is the lowest land on Earth, more than 400 m below sea level.' },
  chad: { note: 'Its size changes a great deal with the seasons, and it is far smaller than in the 1960s, so the outline is only approximate.' },
  eyre: { note: 'It is usually a dry salt pan, and fills completely only rarely.' },
  madagascar: { about: 'Madagascar is the fourth-largest island in the world, in the Indian Ocean off the south-east coast of Africa.' },
  zanzibar: { more: 'The outline shows the whole archipelago: Unguja (often called Zanzibar Island), Pemba and smaller islands.' },
  mauritius: { km2: 1865, about: 'Mauritius is a volcanic island in the Indian Ocean, east of Madagascar, and the main island of the country of Mauritius.' },
  ireland: { more: 'Most of the island is the country of Ireland; the north-east is Northern Ireland, part of the United Kingdom.' },
  iceland: { about: 'Iceland is an island in the North Atlantic, just south of the Arctic Circle, on the Mid-Atlantic Ridge.' },
  borneo: { about: 'Borneo is the third-largest island in the world, shared by Indonesia, Malaysia and Brunei.' },
  honshu: { about: 'Honshu is the largest of Japan\'s main islands, home to Tokyo, Osaka and Kyoto.' },
  srilanka: { about: 'Sri Lanka is an island in the Indian Ocean, separated from southern India by the Palk Strait.' },
  taiwanisland: { km2: 35808, about: 'Taiwan is an island in East Asia, separated from mainland China by the Taiwan Strait.' },
  sakhalin: { c: ['RUS'] },
  greenland: { c: ['GRL'], about: 'Greenland is the largest island in the world, and most of it is covered by an ice sheet.' },
  cuba: { about: 'Cuba is the largest island in the Caribbean.' },
  atacama: { km2: 105000 }, gobi: { km2: 1295000 }, rubalkhali: { km2: 650000 }, sonoran: { km2: 260000 },
};
Object.assign(FIX, FIX2);
for (const x of out) { const F = FIX[x.id]; if (F) { Object.assign(x, F); if (F.top === null) delete x.top; } }
const KNOWN = new Set(JSON.parse(fs.readFileSync(new URL('../data/countries.json', import.meta.url))).map((c) => c.id));
const NEWK = new Set(['sea', 'strait', 'lake', 'island']);
for (const x of out) if (NEWK.has(x.kind)) { const bad = x.c.filter((id) => !KNOWN.has(id)); if (bad.length) console.log('dropped', x.id, bad.join(' ')); x.c = x.c.filter((id) => KNOWN.has(id)); }
fs.writeFileSync(new URL('../data/physical.json', import.meta.url), JSON.stringify(all));
for (const x of out) console.log(`${x.kind.padEnd(6)} ${x.name.padEnd(24)} ${x.region.padEnd(8)} ${(x.km ? x.km + ' km' : x.km2 ? x.km2 + ' km2' : x.top ? x.top.name + ' ' + x.top.m + ' m' : '-').padEnd(30)} [${x.c.join(' ')}] pts=${(x.line || x.poly || x.ring).reduce((t, l) => t + l.length / 2, 0)}`);
console.log('bytes', fs.statSync(new URL('../data/physical.json', import.meta.url)).size);
