// Turn the raw Wikipedia pronunciation templates (from pron-fetch.mjs) into data/pron.json.
// The respelling Wikipedia's editors wrote ({{respell}} in the article's lead) is used where there is one.
// Where Wikipedia gives only IPA, PRON_FIX holds a respelling written by hand from that IPA, following
// Wikipedia's own respelling key (Help:Pronunciation respelling key). PRON_FIX also removes guides that are
// obvious (London) or cover only part of a name.
// usage: node pron-build.mjs <raw.json> [--report]
import fs from 'node:fs';
// remove every match, again and again until none is left (one pass can leave a new match behind)
const stripAll = (s, re) => { let p; do { p = s; s = s.replace(re, ''); } while (s !== p); return s; };
const raw = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
const report = process.argv.includes('--report');

// key: 'country:<id>' or 'capital:<id>|<capital name>'. null removes; a string replaces (with a note on where it came from).
const IPA_HAND = { // written from the IPA in each article's lead, December 2026
  'country:AFG': 'af-GAN-ih-stan', 'capital:ARE|Abu Dhabi': 'AB-oo DAB-ee', 'capital:BEL|Brussels': 'BRUSS-əlz',
  'country:BGD': 'BANG-glə-DESH', 'country:BGR': 'bul-GAIR-ee-ə', 'country:BMU': 'bər-MEW-də', 'country:BOL': 'bə-LIV-ee-ə',
  'country:CRI': 'KOST-ə REE-kə', 'country:GNB': 'GHIN-ee bih-SOW', 'capital:HND|Tegucigalpa': 'teh-GOO-sih-GAL-pə',
  'capital:JPN|Tokyo': 'TOH-kee-oh', 'country:KEN': 'KEN-yə', 'country:KHM': 'kam-BOH-dee-ə', 'capital:KHM|Phnom Penh': 'pə-NOM PEN',
  'capital:KOR|Seoul': 'SOHL', 'country:KWT': 'kuu-WAYT', 'capital:KWT|Kuwait City': 'kuu-WAYT City', 'country:LBR': 'ly-BEER-ee-ə',
  'capital:LBR|Monrovia': 'mən-ROH-vee-ə', 'capital:LIE|Vaduz': 'fah-DOOTS', 'country:LKA': 'sree LANG-kə', 'country:MAC': 'mə-KOW',
  'country:MAR': 'mə-ROK-oh', 'capital:MAR|Rabat': 'rə-BAHT', 'capital:MDV|Malé': 'MAH-lay', 'country:MLI': 'MAH-lee',
  'capital:MNG|Ulaanbaatar': 'uu-LAHN BAH-tər', 'country:MOZ': 'MOH-zam-BEEK', 'country:MRT': 'MORR-ih-TAY-nee-ə', 'country:MWI': 'mə-LAH-wee',
  'country:NIC': 'NIK-ə-RAH-gwə', 'capital:NPL|Kathmandu': 'KAT-man-DOO', 'country:PAK': 'PAK-ih-stan', 'capital:PAK|Islamabad': 'iz-LAH-mə-bad',
  'country:PHL': 'FIL-ih-peenz', 'country:PLW': 'pə-LOW', 'country:PNG': 'PAP-(y)oo-ə New GHIN-ee', 'capital:PRK|Pyongyang': 'pyong-YANG',
  'country:PRY': 'PARR-ə-gwy', 'capital:QAT|Doha': 'DOH-hah', 'country:SEN': 'SEN-ə-GAWL', 'country:SLE': 'see-ERR-ə lee-OHN',
  'country:SLV': 'el SAL-və-dor', 'capital:SOM|Mogadishu': 'MOG-ə-DEE-shoo', 'capital:SSD|Juba': 'JOO-bə', 'country:SVK': 'sloh-VAK-ee-ə',
  'country:TJK': 'tah-JEE-kih-stahn', 'capital:TKM|Ashgabat': 'AHSH-gə-BAHT', 'country:TUN': 'tew-NIZ-ee-ə', 'country:UZB': 'uuz-BEK-ih-STAHN',
  'country:YEM': 'YEM-ən', 'country:ZWE': 'zim-BAHB-way', 'capital:UGA|Kampala': 'kam-PAH-lə', 'capital:URY|Montevideo': 'MON-tih-vih-DAY-oh',
  'capital:TWN|Taipei': 'ty-PAY', 'capital:MWI|Lilongwe': 'lih-LONG-way', 'capital:NAM|Windhoek': 'WIND-huuk', 'capital:NGA|Abuja': 'ə-BOO-jə',
  'capital:PNG|Port Moresby': 'Port MORZ-bee', 'capital:PRY|Asunción': 'ah-SOON-see-OHN', 'capital:SWE|Stockholm': 'STOK-hohm',
  'capital:SWZ|Mbabane': 'um-bah-BAH-nay', 'country:SYC': 'say-SHEL(Z)', 'country:SSD': 'South soo-DAHN', 'country:ATA': 'ant-ARK-tih-kə',
  'capital:AZE|Baku': 'bah-KOO', 'capital:BFA|Ouagadougou': 'WAH-gə-DOO-goo', 'capital:BLZ|Belmopan': 'BEL-moh-PAHN', 'capital:CAN|Ottawa': 'OT-ə-wə',
  'capital:CIV|Yamoussoukro': 'YAM-uu-SOO-kroh', 'capital:CMR|Yaoundé': 'yah-UUN-day', 'capital:COD|Kinshasa': 'kin-SHAH-sə', 'capital:COL|Bogotá': 'BOH-gə-TAH',
  'country:CYM': 'KAY-mən Islands', 'country:FLK': 'FAWL-klənd Islands', 'country:FSM': 'MY-krə-NEE-zee-ə', 'capital:FSM|Palikir': 'PAL-ih-keer',
  'capital:GAB|Libreville': 'LIB-rə-vil', 'capital:GMB|Banjul': 'ban-JOOL', 'capital:GNB|Bissau': 'bih-SOW', 'capital:KNA|Basseterre': 'bass-TAIR',
  'capital:LCA|Castries': 'kə-STREEZ', 'capital:MLT|Valletta': 'və-LET-ə', 'country:WLF': 'WOL-iss and foo-TOO-nə', 'country:ZMB': 'ZAM-bee-ə',
  'country:CZE': 'CHEK-ee-ə', 'country:LCA': 'Saint LOO-shə', 'country:KNA': 'Saint KITS and NEE-viss', 'country:ATG': 'an-TEE-gə and bar-BEW-də',
  'country:VCT': 'Saint VIN-sənt and the GREN-ə-DEENZ', 'country:TTO': 'TRIN-ih-dad and tə-BAY-goh', 'country:STP': 'SOW tə-MAY and PRIN-si-pay',
  'country:BIH': 'BOZ-nee-ə and HAIRT-sə-goh-VEE-nə', 'capital:MYS|Kuala Lumpur': 'KWAH-lə LUUM-poor', 'country:FRO': 'FAIR-oh Islands',
  'country:NFK': 'NOR-fək Island', 'country:PCN': 'PIT-kairn Islands', 'country:ALA': 'AW-lənd Islands', 'country:PYF': 'French POL-ih-NEE-zhə',
  'country:SAU': 'SOW-dee ə-RAY-bee-ə', 'capital:JEY|Saint Helier': 'Saint HEL-ee-ə', 'capital:CUW|Willemstad': 'WIL-əm-staht',
};
// Wikipedia respellings that cover only part of the name, or have a typo, completed by hand
Object.assign(IPA_HAND, {
  'capital:BRN|Bandar Seri Begawan': 'BAHN-dahr sə-REE bə-GAH-wahn', 'country:MUS': 'mər-ISH-(ee-)əs', 'capital:TCA|Cockburn Town': 'KOH-bərn Town',
  'capital:VUT|Port Vila': 'Port VEE-lə', 'country:DOM': 'də-MIN-ik-ən Republic', 'country:NCL': 'New KAL-ih-DOH-nee-ə',
});
const DROP = ['capital:GBR|London', 'capital:FRA|Paris', 'capital:ITA|Rome', 'capital:DEU|Berlin', 'capital:ESP|Madrid', 'capital:NLD|Amsterdam',
  'capital:NZL|Wellington', 'country:TCD', 'country:IMN', 'capital:NLD|The Hague', 'country:CPV', 'country:SPM', 'country:TCA', 'country:GUM',
  'country:MHL', 'capital:VAT|Vatican City', 'country:VAT', 'capital:IRL|Dublin', 'capital:POL|Warsaw', 'capital:MCO|Monaco', 'capital:SGP|Singapore', 'capital:LUX|Luxembourg', 'capital:DJI|Djibouti', 'capital:GIB|Gibraltar'];
export const PRON_FIX = { ...IPA_HAND, ...Object.fromEntries(DROP.map((k) => [k, null])) };

function respell(tpl) {
  const inner = tpl.replace(/^\{\{\s*respell\s*\|/i, '').replace(/\}\}$/, '');
  let parts = inner.split('|').map((p) => p.trim()).filter((p) => p && !/=/.test(p));
  const alt = parts.findIndex((p) => /^,/.test(p)); if (alt > 0) parts = parts.slice(0, alt); // first variant only
  parts = parts.map((p) => p.replace(/,.*$/, '')).filter((p) => p && p !== '-');
  let out = '';
  parts.forEach((p, i) => {
    if (p === '_') { out += ' '; return; }
    if (i && !out.endsWith(' ')) out += '-';
    out += p.replace(/_/g, ' ');
  });
  return out.replace(/-\s/g, ' ').replace(/\s-/g, ' ').replace(/\s+/g, ' ').trim();
}
const cache = JSON.parse(fs.readFileSync(process.argv[2] + '.cache', 'utf8'));
const byTitle = {}; for (const p of Object.values(cache)) if (p.title) byTitle[p.title] = p;
const out = { country: {}, capital: {} };
const rows = [];
for (const r of raw) {
  const key = r.kind === 'country' ? r.id : `${r.id}|${r.name}`;
  const fk = `${r.kind}:${key}`;
  const lead = r.title && byTitle[r.title] ? stripAll(byTitle[r.title].text, /<!--[\s\S]*?-->/g) : '';
  const m = lead.match(/\{\{\s*respell\s*\|[^}]*\}\}/i);
  let p = r.respell.length ? respell(r.respell[0]) : m ? respell(m[0]) : '';
  if (fk in PRON_FIX) p = PRON_FIX[fk] || '';
  if (p) out[r.kind][key] = p;
  rows.push([r.kind + (PRON_FIX[fk] ? '*' : ''), r.name, r.title || '-', p, r.respell.length > 1 ? `(+${r.respell.length - 1} more: ${r.respell.slice(1).map(respell).join(' / ')})` : '', r.ipa[0] || '']);
}
if (report) for (const x of rows) if (x[3]) console.log(x.slice(0, 4).join('\t'));
fs.writeFileSync(new URL('../data/pron.json', import.meta.url), JSON.stringify(out));
console.error(Object.keys(out.country).length, 'countries,', Object.keys(out.capital).length, 'capitals');
