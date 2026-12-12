// Add 'hist' and 'currency' guides to data/pron.json from pron-fetch-more output.
// usage: node pron-more-build.mjs <pron-more.json>
// Wikipedia's own respellings are used where the article has one; the rest are written by hand from the article's IPA
// (hist) or from standard English dictionary pronunciations (currencies). Where the guide covers only part of a name,
// it is shown as "word: GUIDE".
import fs from 'node:fs';
const raw = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
const file = new URL('../data/pron.json', import.meta.url);
const pron = JSON.parse(fs.readFileSync(file, 'utf8'));

function respell(t) {
  const m = t.match(/\{\{\s*[Rr]espell\s*\|([^}]*)\}\}/); if (!m) return '';
  const parts = m[1].split('|').filter((x) => !/=/.test(x));
  const cut = parts.findIndex((x) => /^,/.test(x)); // keep only the first variant
  return (cut >= 0 ? parts.slice(0, cut) : parts).join('-').replace(/-?_-?/g, ' ').replace(/-+/g, '-').replace(/^-|-$/g, '').trim();
}
// Wikipedia respelling is for a different name than ours, or is partial, or the name needs no guide
const HIST_DROP = new Set(['Ivory Coast (Côte d\'Ivoire)', 'Ivory Coast', 'Swaziland', 'Siam', 'French Oceania', 'Danzig', 'Greek City-States',
  'Northern Song', 'County of Rosellón', 'Ireland', 'Chad', 'Queensland', 'Hamburg', 'Florida (Spain)', 'Louisiana', 'Principality of Monaco', 'Goa']);
const HIST_FIX = {
  'Czechoslovakia': 'CHEK-oh-sloh-VAK-ee-ə', 'Niger': 'nee-ZHAIR', 'Cape Verde': 'kayp VURD', 'Mauritius': 'mə-RISH-əs', 'Thailand': 'TY-land',
  'Indonesia': 'IN-də-NEE-zee-ə', 'New Caledonia': 'nyoo KAL-ih-DOH-nee-ə', 'French Polynesia': 'Polynesia: POL-ih-NEE-zhə', 'Maldive Islands': 'MAWL-deev',
  'Anhalt': 'AHN-hahlt', 'Cyrenaica': 'SY-rə-NAY-ik-ə', 'Lombardy': 'LOM-bər-dee', 'Hanover': 'HAN-oh-vər', 'Albania': 'al-BAY-nee-ə',
  'Tanganyika Territory': 'Tanganyika: TANG-gən-YEE-kə', 'Habsburg Monarchy': 'Habsburg: HAPS-burg', 'Kingdom of Navarre': 'Navarre: nə-VAR',
  'Western Chalukya Empire': 'Chalukya: chə-LOO-kyə', 'Seljuk Dynasty': 'Seljuk: SEL-juuk', 'Carthage': 'KAR-thij', 'Etruscans': 'ih-TRUSK-ənz',
  'Macedonian Empire': 'Macedonian: MASS-ih-DOH-nee-ən', 'Maratha Confederacy': 'Maratha: mə-RAH-tə', 'Sultanate of Brunei': 'Brunei: broo-NY',
  'Sikkim (Indian princely state)': 'SIK-im', 'Mysore (Indian princely state)': 'my-SOR', 'Angola (Portugal)': 'an-GOH-lə',
  'Saint Vincent and the Grenadines': 'Grenadines: GREN-ə-DEENZ', 'Saint Lucia': 'saint LOO-shə', 'San Marino': 'san mə-REE-noh',
};
const HIST_HAND = { // from the IPA in each Wikipedia article
  'Honduras': 'hon-DURE-əs', 'Costa Rica': 'KOSS-tə REE-kə', 'French Guiana': 'Guiana: ghee-AH-nə', 'Paraguay': 'PARR-ə-gwy', 'Uruguay': 'YOOR-ə-gwy',
  'Yugoslavia': 'YOO-goh-SLAH-vee-ə', 'Senegal': 'SEN-ə-GAWL', 'Senegal (FR)': 'SEN-ə-GAWL', 'Mauritania': 'MORR-ih-TAY-nee-ə', 'Liberia': 'ly-BEER-ee-ə',
  'Sierra Leone': 'see-ERR-ə lee-OHN', 'Zambia': 'ZAM-bee-ə', 'Malawi': 'mə-LAH-wee', 'Réunion': 'ree-YOON-yən', 'Kuwait': 'kuu-WAYT',
  'Pakistan': 'PAK-ih-stan', 'Dahomey': 'də-HOH-mee', 'Bechuanaland Protectorate': 'Bechuanaland: BETCH-oo-AH-nə-land', 'Nyasaland': 'nih-ASS-ə-land',
  'Tibet': 'tih-BET', 'Ibadan': 'ih-BAD-ən', 'Saint Kitts and Nevis': 'Nevis: NEE-vis', 'Wallis and Futuna Islands': 'WOL-iss, foo-TOO-nə',
  'Trinidad': 'TRIN-ih-dad', 'Hohenzollern': 'HOH-ən-ZOL-ərn', 'Baden': 'BAH-dən', 'Prussia': 'PRUSH-ə', 'Thuringia': 'thə-RIN-jee-ə',
  'Schleswig': 'SHLESS-wig', 'Holstein': 'HOHL-styne', 'Tripolitania': 'trih-POL-ih-TAY-nee-ə', 'Cochin China': 'KOH-chin CHY-nə',
  'Zanzibar': 'ZAN-zih-bar', 'Arakan': 'ARR-ə-kan', 'Modena': 'MOD-in-ə', 'Travancore': 'TRAV-əng-kor', 'Kathmandu': 'KAT-man-DOO',
  'Mataram Sultanate': 'Mataram: mə-TAR-əm', 'Safavid Dynasty': 'Safavid: SAF-ə-vid', 'County of Touraine': 'Touraine: too-RAYN',
  'County of Armagnac': 'Armagnac: AR-mən-YAK', 'Vijayanagara Empire': 'Vijayanagara: vij-ə-yə-NUG-ə-rə', 'Toltec': 'TOL-tek',
  'County of Castile': 'Castile: kass-TEEL', 'Kingdom of León': 'León: lay-ON', 'Liao Dynasty': 'Liao: LYOW', 'Fatimid Caliphate': 'Fatimid: FAT-ih-mid',
  'County of Anjou': 'Anjou: AHN-zhoo', 'Kamarupa Kingdom': 'Kamarupa: KAH-mə-ROO-pə', 'Teotihuacan': 'tay-OH-tee-wə-KAHN', 'Nobatia': 'noh-BAY-shə',
  'Northern Wei': 'Wei: WAY', 'Wei': 'WAY', 'Wey': 'WAY', 'Eastern Zhou': 'Zhou: JOH', 'Sasanian Empire': 'Sasanian: sə-SAH-nee-ən',
  'Kingdom of Kush': 'Kush: KUUSH', 'Mauretania': 'MORR-ih-TAY-nee-ə', 'Parthian Empire': 'Parthian: PAR-thee-ən', 'Judea': 'joo-DEE-ə',
  'Nabataeans': 'NAB-ə-TEE-ənz', 'Scythia': 'SITH-ee-ə', 'Kingdom of Lysimachus': 'Lysimachus: ly-SIM-ə-kəs',
  'Mayan City-States': 'Mayan: MY-ən', 'Later Mayan City-States': 'Mayan: MY-ən', 'Maya city-states': 'Maya: MY-ə',
};
// currency words, from standard English dictionary pronunciations (Wikipedia's where it has one)
const WORD = {
  florin: 'FLORR-in', afghani: 'af-GAN-ee', kwanza: 'KWAHN-zə', dirham: 'DEER-əm', manat: 'mə-NAHT', taka: 'TAH-kə', dinar: 'dih-NAR',
  ruble: 'ROO-bəl', boliviano: 'bə-LIV-ee-AH-noh', real: 'ray-AHL (in Brazil, heh-OW)', ngultrum: 'əng-GUUL-trəm', rupee: 'roo-PEE', pula: 'POO-lə',
  yuan: 'yoo-AHN', escudo: 'es-KOO-doh', colón: 'koh-LOHN', guilder: 'GIL-dər', koruna: 'KOH-ruu-nə', krone: 'KROH-nə', nakfa: 'NAK-fə',
  ouguiya: 'oo-GHEE-ə', birr: 'BUR', króna: 'KROH-nə', krona: 'KROH-nə', lari: 'LAH-ree', cedi: 'SEE-dee', dalasi: 'dah-LAH-see',
  quetzal: 'ket-SAHL', lempira: 'lem-PEER-ə', gourde: 'GOORD', forint: 'FORR-int', rupiah: 'roo-PEE-ə', rial: 'ree-AHL', riyal: 'ree-AHL',
  shekel: 'SHEK-əl', tenge: 'TEN-geh', som: 'SOM', riel: 'ree-EL', loti: 'LOH-tee', pataca: 'pə-TAH-kə', leu: 'LAY-oo', rufiyaa: 'ROO-fee-yah',
  kyat: 'CHAHT', metical: 'MET-ih-kal', kwacha: 'KWATCH-ə', ringgit: 'RING-git', naira: 'NY-rə', córdoba: 'KOR-də-bə', balboa: 'bal-BOH-ə',
  kina: 'KEE-nə', złoty: 'ZLOT-ee', guaraní: 'GWAH-rə-NEE', leone: 'lee-OHN', dobra: 'DOH-brə', baht: 'BAHT', somoni: 'SOM-ə-NEE',
  paʻanga: 'pah-AHNG-ə', lira: 'LEER-ə', hryvnia: 'hə-RIV-nee-ə', bolívar: 'boh-LEE-var', đồng: 'DONG', vatu: 'VAH-too', tālā: 'TAH-lah', peso: 'PAY-soh',
};

const hist = {}, currency = {};
for (const x of raw) {
  if (x.kind === 'hist') {
    if (HIST_DROP.has(x.key)) continue;
    const g = HIST_FIX[x.key] || HIST_HAND[x.key] || (x.respell && respell(x.respell));
    if (g) hist[x.key] = g;
  } else {
    const words = x.key.split(/\s+/);
    for (const w of words.slice().reverse()) { const k = w.toLowerCase(); if (WORD[k]) { currency[x.key] = words.length > 1 || x.key.toLowerCase() !== k ? `${w}: ${WORD[k]}` : WORD[k]; break; } }
  }
}
for (const [k, v] of Object.entries(HIST_HAND)) if (!hist[k] && raw.some((x) => x.kind === 'hist' && x.key === k)) hist[k] = v;
pron.hist = hist; pron.currency = currency;
fs.writeFileSync(file, JSON.stringify(pron));
console.log(Object.keys(hist).length, 'historical names;', Object.keys(currency).length, 'currencies');
if (process.argv.includes('--report')) { for (const [k, v] of Object.entries(hist)) console.log('H', k, '=', v); for (const [k, v] of Object.entries(currency)) console.log('C', k, '=', v); }
