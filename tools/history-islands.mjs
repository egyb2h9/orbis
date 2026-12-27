// Islands and small places that CShapes leaves off the maps of 1900 to 1990 (it has few places under about 1,500 km²), and areas
// under special rule that it draws as part of a neighbour. Used by history.mjs; applied by era-fix.mjs.
// Map dates: 1 July of each year, but 1 January 1938. Every status and date below was checked on Wikipedia in December 2026
// (articles on each place, "West Indies Associated States", "South Seas Mandate", "Trust Territory of the Pacific Islands",
// "Gilbert and Ellice Islands", "History of Niue", "Tangier International Zone", "Panama Canal Zone", "Territory of the Saar Basin",
// "Saar Protectorate", "Sanjak of Alexandretta", "West Berlin").
// Outlines: today's coastline (data/shapes.json); the areas under special rule come from areas-build.mjs.
// terr: true – not a country today, so quizzes ask about it only with "Territories" ticked, as on today's map.
export const YEARS = ['1900', '1914', '1920', '1938', '1946', '1960', '1975', '1990'];
const to = (y, last) => +y <= last, from = (y, first) => +y >= first;
const UK = 'British colony', BDT = 'British Dependent Territory', SGK = 'Self-governing part of the Kingdom of the Netherlands';
const brit = (y) => (y === '1990' ? BDT : UK); // the name for colonies changed in 1983 (British Nationality Act 1981)
const N = (...ids) => ids.map((x) => (typeof x === 'string' ? { unit: x } : { unit: x[0], box: x[1] }));
const E = (...ids) => ({ from: 'enclaves', parts: ids.map((unit) => ({ unit })) });
const ARG = ' Argentina also claims them, as the Islas Malvinas.';

const ROUGH = 'No one had surveyed these borders, so they are only a rough guide. ';
const ARAB = { late: true, terr: true, rough: true, kind: 'state', region: 'Asia', today: [['SAU', 1]] };

// Each entry: name, outlines, and a function of the map year that gives the status (null: not on that map as its own unit)
const PLACES = [
  // Europe
  ['Andorra', N('AND'), () => ({ capital: 'Andorra la Vella', note: 'Its two heads of state are the Bishop of Urgell in Spain and the head of state of France.' })],
  ['Liechtenstein', N('LIE'), () => ({ capital: 'Vaduz' })],
  ['Monaco', E('Monaco'), () => ({ capital: 'Monaco', today: [['MCO', 1]], label: [7.42, 43.74], region: 'Europe' })],
  ['San Marino', E('San Marino'), () => ({ capital: 'City of San Marino', today: [['SMR', 1]], label: [12.46, 43.94], region: 'Europe', note: 'An independent republic surrounded by Italy.' })],
  ['Vatican City', E('Vatican City'), (y) => from(y, 1938) && { capital: 'Vatican City', today: [['VAT', 1]], label: [12.4533, 41.9033], region: 'Europe', note: 'Created by a treaty between Italy and the Pope signed on 11 February 1929.' }],
  ['Greenland', N('GRL'), (y) => ({ kind: 'dep', status: to(y, 1946) ? 'Danish colony' : y === '1990' ? 'Self-governing part of the Kingdom of Denmark' : 'Part of Denmark, as a county', capital: from(y, 1960) ? 'Godthåb (Nuuk)' : '', aliases: ['Kalaallit Nunaat'],
    note: to(y, 1920) ? 'Danish trading posts and settlements lay along the west coast. Other countries accepted Danish rule over the whole island only between 1916 and 1933.' : y === '1990' ? 'It has had home rule since 1979.' : from(y, 1960) ? 'It was a colony until 1953. Home rule came in 1979.' : 'A colony until 1953.' })],
  ['Faroe Islands', N('FRO'), (y) => ({ terr: true, kind: 'dep', capital: 'Tórshavn', status: to(y, 1946) ? 'Part of Denmark, as a county' : 'Self-governing part of the Kingdom of Denmark', note: from(y, 1960) ? 'Home rule began in 1948.' : '' })],
  ['Isle of Man', N('IMN'), () => ({ terr: true, kind: 'dep', status: 'British Crown dependency', capital: 'Douglas' })],
  ['Jersey', N('JEY'), () => ({ terr: true, kind: 'dep', status: 'British Crown dependency', capital: 'Saint Helier' })],
  ['Guernsey', N('GGY'), () => ({ terr: true, kind: 'dep', status: 'British Crown dependency', capital: 'St Peter Port' })],
  ['Spitsbergen (Svalbard)', N(['NOR', [8, 74, 36, 81.5]]), (y) => to(y, 1920) && { kind: 'none', quiz: false, status: 'No country', region: 'Europe', label: [16.5, 78.6], today: [['NOR', 1]], wiki: 'Svalbard', aliases: ['Svalbard'],
    note: 'It belonged to no country, and people of several nations hunted and mined there. A treaty signed in February 1920 gave it to Norway, which took over on 14 August 1925.' }],
  ['Franz Josef Land', N(['RUS', [40, 79.7, 67, 82]]), (y) => to(y, 1920) && { kind: 'none', quiz: false, status: 'No country', region: 'Asia', label: [55, 80.6], today: [['RUS', 1]],
    note: 'Discovered in 1873 and used by hunters and polar explorers. The Soviet Union claimed it in 1926.' }],
  ['Severnaya Zemlya', N(['RUS', [90, 77.9, 108, 81.5]]), (y) => y === '1900' && { kind: 'none', quiz: false, status: 'Not yet discovered', region: 'Asia', label: [98, 79.5], today: [['RUS', 1]],
    note: 'No one is known to have seen these islands before a Russian expedition found them in September 1913. They were the last large group of islands to be put on the map.' }],
  // Atlantic
  ['Bermuda', N('BMU'), (y) => ({ terr: true, kind: 'dep', status: brit(y), capital: 'Hamilton' })],
  ['Falkland Islands', N('FLK'), (y) => ({ terr: true, kind: 'dep', status: brit(y), capital: 'Stanley', aliases: ['Islas Malvinas', 'Falklands'], note: 'Under British rule since 1833.' + ARG + (y === '1990' ? ' Argentina invaded in 1982 and the United Kingdom retook them after ten weeks.' : '') })],
  ['South Georgia', N('SGS'), (y) => ({ quiz: false, kind: 'dep', status: from(y, 1914) && to(y, 1975) ? 'British territory, run from the Falkland Islands' : 'British territory', wiki: 'South_Georgia_and_the_South_Sandwich_Islands', note: 'No one lives here permanently. The South Sandwich Islands are shown with it.' + (from(y, 1938) ? ' Argentina also claims both.' : '') })],
  ['Saint Helena', N('SHN'), (y) => ({ terr: true, kind: 'dep', status: brit(y), capital: 'Jamestown', label: [-5.713, -15.95], note: 'Ascension and Tristan da Cunha are shown with it. ' + (to(y, 1920) ? 'Both were British too, but joined the colony later, in 1922 and 1938.' : y === '1938' ? 'Ascension joined the colony in 1922. Tristan da Cunha joined on 12 January 1938, days after the date of this map.' : 'They joined the colony in 1922 and 1938.') })],
  ['São Tomé and Príncipe', N('STP'), (y) => (y === '1990' ? { capital: 'São Tomé' } : { kind: 'dep', status: 'Portuguese colony' + (y === '1975' ? ' (independent on 12 July 1975)' : ''), capital: 'São Tomé' })],
  // Middle East and Indian Ocean
  ['Bahrain', N('BHR'), (y) => to(y, 1960) && { kind: 'dep', status: 'Sheikhdom under British protection', capital: to(y, 1920) ? 'Muharraq' : 'Manama', note: 'Independent on 15 August 1971.' + (to(y, 1920) ? ' Manama replaced Muharraq as the capital in 1932.' : '') }],
  ['Kuwait', N('KWT'), (y) => from(y, 1920) && to(y, 1960) && { kind: 'dep', status: 'Sheikhdom under British protection', capital: 'Kuwait City', note: (y === '1920' ? 'Its borders were agreed only in 1922 and 1923, so it is shown with today\'s. ' : '') + 'Independent on 19 June 1961.' }],
  ['Qatar', N('QAT'), (y) => y === '1914' && { kind: 'dep', status: 'Sheikhdom with an Ottoman garrison', capital: 'Doha', note: 'The Ottoman Empire agreed in 1913 to give up its claim, but its soldiers stayed until 1915. Qatar came under British protection in 1916.' }],
  ['Socotra (Mahra Sultanate)', N(['YEM', [52, 11.9, 55, 13]]), (y) => to(y, 1920) && { terr: true, kind: 'dep', status: 'Sultanate under British protection', region: 'Asia', label: [53.85, 12.5], today: [['YEM', 1]], wiki: 'Mahra_Sultanate', aliases: ['Socotra', 'Mahra Sultanate'], note: 'The sultans of Mahra ruled Socotra and part of the mainland coast, which this map leaves blank. They signed a treaty of protection with Britain in 1886.' }],
  ['Seychelles', N('SYC'), (y) => from(y, 1914) && (y === '1990' ? { capital: 'Victoria' } : { kind: 'dep', status: UK + (y === '1975' ? ' (independent on 29 June 1976)' : ''), capital: 'Victoria', note: y === '1914' ? 'It was governed with Mauritius until 1903.' : y === '1975' ? 'The islands of Aldabra, Farquhar and Desroches were run separately, in the British Indian Ocean Territory, from 1965 until independence.' : '' })],
  // Caribbean and North America
  ['Grenada', N('GRD'), (y) => (from(y, 1975) ? { capital: 'St George\'s', note: y === '1975' ? 'Independent since February 1974.' : '' } : { kind: 'dep', status: y === '1960' ? UK + ' in the West Indies Federation' : UK + ' in the Windward Islands', capital: 'St George\'s' })],
  ...[['Saint Lucia', 'LCA', 'Castries', 'Windward', '22 February 1979'], ['Saint Vincent and the Grenadines', 'VCT', 'Kingstown', 'Windward', '27 October 1979'], ['Dominica', 'DMA', 'Roseau', 'Leeward', '3 November 1978'], ['Antigua and Barbuda', 'ATG', 'St John\'s', 'Leeward', '1 November 1981']].map(([name, id, capital, grp, ind]) => [name, N(id), (y) => (y === '1990' ? { capital }
    : { kind: 'dep', capital, status: y === '1975' ? 'Self-governing state in association with the United Kingdom' : y === '1960' ? UK + ' in the West Indies Federation' : `${UK} in the ${id === 'DMA' && y === '1946' ? 'Windward' : grp} Islands`, note: `Independent on ${ind}.` + (id === 'DMA' && y === '1938' ? ' It moved to the Windward Islands in 1940.' : '') })]),
  ['Saint Kitts-Nevis-Anguilla', N('KNA', 'AIA'), (y) => to(y, 1960) && { kind: 'dep', region: 'Americas', label: [-62.758, 17.337], capital: 'Basseterre', status: y === '1960' ? UK + ' in the West Indies Federation' : UK + ' in the Leeward Islands', wiki: 'Saint_Christopher-Nevis-Anguilla', aliases: ['Saint Kitts and Nevis', 'St Kitts and Nevis', 'Saint Kitts'], note: 'The three islands were governed together. Anguilla broke away in 1967, and Saint Kitts and Nevis became independent in 1983.' }],
  ['Saint Kitts and Nevis', N('KNA'), (y) => from(y, 1975) && (y === '1990' ? { capital: 'Basseterre' } : { kind: 'dep', capital: 'Basseterre', status: 'Self-governing state in association with the United Kingdom', note: 'Independent on 19 September 1983.' })],
  ['Anguilla', N('AIA'), (y) => from(y, 1975) && { terr: true, kind: 'dep', status: y === '1975' ? 'Run by the United Kingdom' : BDT, capital: 'The Valley', note: 'It broke away from Saint Kitts and Nevis in 1967, and British rule was restored in 1969. The separation became formal in December 1980.' }],
  ['Montserrat', N('MSR'), (y) => ({ terr: true, kind: 'dep', capital: 'Plymouth', status: y === '1960' ? UK + ' in the West Indies Federation' : to(y, 1946) ? UK + ' in the Leeward Islands' : brit(y) })],
  ['British Virgin Islands', N('VGB'), (y) => ({ terr: true, kind: 'dep', capital: 'Road Town', status: to(y, 1946) ? UK + ' in the Leeward Islands' : brit(y) })],
  ['Cayman Islands', N('CYM'), (y) => ({ terr: true, kind: 'dep', capital: 'George Town', status: to(y, 1946) ? 'British territory, run as a dependency of Jamaica' : brit(y), note: y === '1960' ? 'The Governor of Jamaica was also its governor until 1962.' : '' })],
  ['Turks and Caicos Islands', N('TCA'), (y) => ({ terr: true, kind: 'dep', capital: 'Cockburn Town', status: to(y, 1946) ? 'British territory, run as a dependency of Jamaica' : brit(y), note: y === '1960' ? 'A separate colony from July 1959, under the Governor of Jamaica until 1962.' : '' })],
  ['Danish West Indies', N('VIR'), (y) => to(y, 1914) && { terr: true, kind: 'dep', status: 'Danish colony', capital: 'Charlotte Amalie', aliases: ['Virgin Islands', 'Danish Virgin Islands'], note: 'Denmark sold these islands to the United States, which took over on 31 March 1917.' }],
  ['United States Virgin Islands', N('VIR'), (y) => from(y, 1920) && { terr: true, kind: 'dep', status: 'Territory of the United States', capital: 'Charlotte Amalie', aliases: ['US Virgin Islands', 'Virgin Islands'], note: y === '1920' ? 'Bought from Denmark in 1917.' : '' }],
  ['Curaçao and Dependencies', N('CUW', 'ABW', 'SXM', ['NLD', [-69, 11.9, -62.8, 17.8]]), (y) => to(y, 1946) && { terr: true, kind: 'dep', region: 'Americas', status: 'Dutch colony', capital: 'Willemstad', label: [-68.95, 12.17], aliases: ['Curaçao', 'Netherlands Antilles', 'Dutch West Indies'], note: 'Curaçao, Aruba and Bonaire, near Venezuela, with Sint Maarten, Sint Eustatius and Saba, 900 km to the north-east.' }],
  ['Netherlands Antilles', N('CUW', 'SXM', ['NLD', [-69, 11.9, -62.8, 17.8]], 'ABW'), (y) => from(y, 1960) && { terr: true, kind: 'dep', region: 'Americas', status: SGK, capital: 'Willemstad', label: [-68.95, 12.17], aliases: ['Curaçao', 'Dutch Antilles'], parts: y === '1990' ? N('CUW', 'SXM', ['NLD', [-69, 11.9, -62.8, 17.8]]) : undefined, note: y === '1990' ? 'Aruba left in 1986 to become a separate part of the kingdom.' : 'Six islands: Curaçao, Aruba, Bonaire, Sint Maarten, Sint Eustatius and Saba.' }],
  ['Aruba', N('ABW'), (y) => y === '1990' && { terr: true, kind: 'dep', status: SGK, capital: 'Oranjestad', note: 'It left the Netherlands Antilles in 1986.' }],
  ['Saint Pierre and Miquelon', N('SPM'), (y) => ({ terr: true, kind: 'dep', capital: 'Saint-Pierre', status: to(y, 1938) ? 'French colony' : to(y, 1975) ? 'French overseas territory' : 'French territorial collectivity' })],
  ['Panama Canal Zone', (y) => E(to(y, 1920) ? 'Panama Canal Zone 1914' : 'Panama Canal Zone 1938'), (y) => from(y, 1914) && to(y, 1975) && { kind: 'dep', region: 'Americas', status: 'Run by the United States', capital: 'Balboa', label: [-79.75, 9.12], today: [['PAN', 1]], aliases: ['Canal Zone'], note: 'A strip about 16 km wide around the canal, run by the United States from 1903 until 1 October 1979. The cities of Panama City and Colón stayed part of Panama.' }],
  // Areas under special rule
  ['West Berlin', E('West Berlin'), (y) => from(y, 1960) && { kind: 'dep', region: 'Europe', status: 'Under US, British and French occupation, closely tied to West Germany', label: [13.27, 52.5], today: [['DEU', 1]], note: 'The three western sectors of Berlin, surrounded by East Germany. West Germany treated it as one of its states, but in law it was not part of West Germany until 1990.' + (from(y, 1975) ? ' The Berlin Wall ran around it from 1961 to 1989.' : '') }],
  ['Sanjak of Alexandretta', E('Alexandretta'), (y) => y === '1938' && { kind: 'dep', region: 'Asia', status: 'Self-governing district of French-run Syria', label: [36.2, 36.4], today: [['TUR', 1]], aliases: ['Hatay', 'Alexandretta', 'Hatay State'], note: 'It received self-government in November 1937, became the Hatay State in September 1938 and joined Turkey in July 1939.' }],
  ['Tangier International Zone', E('Tangier'), (y) => ['1938', '1946'].includes(y) && { kind: 'dep', region: 'Africa', status: 'International zone run jointly by several countries', capital: 'Tangier', label: [-5.83, 35.72], today: [['MAR', 1]], aliases: ['Tangier'], note: 'Set up by a treaty of December 1923. Spain occupied it from June 1940 to October 1945. It joined independent Morocco in 1956.' }],
  ['Territory of the Saar Basin', E('Saar 1920'), (y) => y === '1920' && { kind: 'dep', region: 'Europe', status: 'Governed by a League of Nations commission', capital: 'Saarbrücken', label: [6.95, 49.4], today: [['DEU', 1]], aliases: ['Saar', 'Saarland'], note: 'Split from Germany on 10 January 1920, with its coal mines given to France. Its people voted in 1935 to return to Germany.' }],
  ['Saar Protectorate', E('Saar 1946'), (y) => y === '1946' && { kind: 'dep', region: 'Europe', status: 'Under French control', capital: 'Saarbrücken', label: [6.95, 49.4], today: [['DEU', 1]], aliases: ['Saar', 'Saarland'], note: 'France separated it from its zone of occupied Germany in February 1946. It was enlarged on 20 July 1946, just after the date of this map, and joined West Germany in 1957.' }],
  // Pacific
  ['Tonga', N('TON'), (y) => (from(y, 1975) ? { capital: 'Nukuʻalofa' } : { kind: 'dep', status: 'Kingdom under British protection', capital: 'Nukuʻalofa', note: 'It kept its own king or queen and government. British protection lasted from May 1900 to 4 June 1970.' })],
  ['German Samoa', N('WSM'), (y) => to(y, 1914) && { kind: 'dep', status: 'German colony', capital: 'Apia', aliases: ['Samoa', 'Western Samoa'], note: 'Germany and the United States divided Samoa in 1899. New Zealand took the German part in August 1914.' }],
  ['Western Samoa', N('WSM'), (y) => from(y, 1920) && { aliases: ['Samoa'], capital: 'Apia', ...(from(y, 1975) ? { note: 'Independent since 1962. It has been called Samoa since 1997.' } : { kind: 'dep', status: { 1920: 'Occupied by New Zealand (former German colony)', 1938: 'League of Nations mandate run by New Zealand', 1946: 'Run by New Zealand under a former League of Nations mandate (a UN trust territory from December 1946)', 1960: 'UN trust territory run by New Zealand' }[y] }) }],
  ['New Hebrides', N('VUT'), (y) => to(y, 1975) && { kind: 'dep', aliases: ['Vanuatu'], ...(y === '1900' ? { status: 'Watched over by a joint British and French naval commission', note: 'British and French settlers lived here under no single government. Britain and France set up joint rule in 1906.' } : { status: 'Ruled jointly by Britain and France', capital: 'Port Vila', note: 'Two governments ran side by side, each with its own police and laws. It became independent as Vanuatu on 30 July 1980.' }) }],
  ['Vanuatu', N('VUT'), (y) => y === '1990' && { capital: 'Port Vila', note: 'Independent since 1980.' }],
  ['Gilbert and Ellice Islands', N('KIR', 'TUV'), (y) => to(y, 1975) && { kind: 'dep', region: 'Oceania', label: [173.0, 1.4], status: to(y, 1914) ? 'British protectorate' : UK, capital: y === '1900' ? '' : to(y, 1938) ? 'Ocean Island (Banaba)' : 'Tarawa', aliases: ['Kiribati', 'Tuvalu', 'Gilbert Islands'], note: (to(y, 1914) ? 'The Phoenix and Line Islands are shown with it. They joined it between 1916 and 1972.' : y === '1975' ? 'The people of the Ellice Islands voted in 1974 to become a separate territory, Tuvalu. The split was complete on 1 January 1976.' : 'It became two countries: Tuvalu in 1978 and Kiribati in 1979.') + (to(y, 1975) && from(y, 1920) ? ' The United States also claimed some of the Phoenix and Line Islands, shown with it.' : '') }],
  ['Kiribati', N('KIR'), (y) => y === '1990' && { capital: 'South Tarawa', label: [173.0, 1.4] }],
  ['Tuvalu', N('TUV'), (y) => y === '1990' && { capital: 'Funafuti' }],
  ['Marshall Islands', N('MHL', 'NRU'), (y) => y === '1900' && { kind: 'dep', region: 'Oceania', label: [171.194, 7.083], status: 'German protectorate', capital: 'Jaluit', note: 'It included Nauru. It became part of German New Guinea in 1906.' }],
  ['Nauru', N('NRU'), (y) => from(y, 1920) && (from(y, 1975) ? { capital: 'Yaren', note: 'It has no official capital. The government sits in Yaren.' } : { kind: 'dep', status: { 1920: 'Run by Australia (former German colony)', 1938: 'League of Nations mandate run by Australia', 1946: 'Run by Australia under a former League of Nations mandate (a UN trust territory from 1947)', 1960: 'UN trust territory run by Australia' }[y], note: 'Australia ran it on behalf of itself, Britain and New Zealand. It became independent in 1968.' })],
  ['South Seas Mandate', N('FSM', 'MHL', 'PLW', 'MNP'), (y) => ['1920', '1938'].includes(y) && { kind: 'dep', region: 'Oceania', label: [158.234, 6.888], capital: y === '1938' ? 'Koror' : '', status: y === '1920' ? 'Occupied by Japan (former German colony)' : 'League of Nations mandate run by Japan', aliases: ['Nan\'yō', 'Japanese Mandate for the South Seas', 'South Pacific Mandate'], note: y === '1920' ? 'Japan took these German islands in 1914. The League of Nations confirmed its mandate in December 1920.' : 'The Caroline, Marshall, Palau and Northern Mariana Islands, taken from Germany in 1914.' }],
  ['Trust Territory of the Pacific Islands', N('FSM', 'MHL', 'PLW', 'MNP'), (y) => from(y, 1946) && to(y, 1975) && { kind: 'dep', region: 'Oceania', label: [158.234, 6.888], capital: y === '1975' ? 'Saipan' : '', status: y === '1946' ? 'Occupied by the United States (a UN trust territory from July 1947)' : 'UN trust territory run by the United States', aliases: ['Micronesia', 'South Seas Mandate'], note: 'The Caroline, Marshall, Palau and Northern Mariana Islands, which Japan had run until the Second World War.' }],
  ['Micronesia', N('FSM'), (y) => y === '1990' && { capital: 'Palikir', aliases: ['Federated States of Micronesia'], wiki: 'Federated_States_of_Micronesia', note: 'Self-governing in free association with the United States since 1986. The UN Security Council ended its trusteeship on 22 December 1990.' }],
  ['Marshall Islands', N('MHL'), (y) => y === '1990' && { capital: 'Majuro', note: 'Self-governing in free association with the United States since 1986. The UN Security Council ended its trusteeship on 22 December 1990.' }],
  ['Palau', N('PLW'), (y) => y === '1990' && { kind: 'dep', status: 'UN trust territory run by the United States', capital: 'Koror', note: 'The last UN trust territory. It became independent on 1 October 1994.' }],
  ['Northern Mariana Islands', N('MNP'), (y) => y === '1990' && { terr: true, kind: 'dep', status: 'Commonwealth in political union with the United States', capital: 'Saipan' }],
  ['Guam', N('GUM'), () => ({ terr: true, kind: 'dep', status: 'Territory of the United States', capital: 'Agana (Hagåtña)' })],
  ['American Samoa', N('ASM'), (y) => ({ terr: true, kind: 'dep', status: 'Territory of the United States', capital: 'Pago Pago', note: y === '1900' ? 'The chiefs of Tutuila handed their island over in April 1900. The Manuʻa Islands, shown with it, followed in 1904.' : '' })],
  ['Cook Islands', N('COK'), (y) => ({ terr: true, kind: 'dep', capital: 'Avarua', status: y === '1900' ? 'British protectorate' : to(y, 1960) ? 'New Zealand territory' : 'Self-governing in free association with New Zealand', note: y === '1900' ? 'It became part of New Zealand in June 1901.' : from(y, 1975) ? 'Self-governing since 1965.' : '' })],
  ['Niue', N('NIU'), (y) => ({ terr: true, kind: 'dep', capital: 'Alofi', status: y === '1900' ? 'British protectorate' : to(y, 1960) ? 'New Zealand territory' : 'Self-governing in free association with New Zealand', note: y === '1900' ? 'It came under British protection during 1900, and became part of New Zealand in June 1901.' : from(y, 1975) ? 'Self-governing since 1974.' : '' })],
  ['Norfolk Island', N('NFK'), (y) => ({ terr: true, kind: 'dep', capital: 'Kingston', status: y === '1900' ? 'British territory, run by the Governor of New South Wales' : 'Australian territory', note: y === '1914' ? 'It passed from Britain to Australia on 1 July 1914, the date of this map.' : '' })],
  ['Wallis and Futuna', N('WLF'), (y) => ({ terr: true, kind: 'dep', capital: 'Mata-Utu', status: to(y, 1914) ? 'French protectorate' : to(y, 1960) ? 'French colony' : 'French overseas territory', note: from(y, 1920) && to(y, 1960) ? 'Annexed by France in 1917 and run from New Caledonia until 1961.' : '' })],
  ['French Oceania', N('PYF'), (y) => y === '1900' && { kind: 'dep', status: 'French colony', capital: 'Papeete', wiki: 'French_Polynesia', aliases: ['French Polynesia', 'Tahiti'], note: 'Officially the French Establishments in Oceania.' }],
  ['Pitcairn Islands', N('PCN'), (y) => ({ terr: true, kind: 'dep', status: brit(y), capital: 'Adamstown' })],
  // Islands without a settled population: shown, never asked
  ['French Southern Islands', N('ATF'), () => ({ quiz: false, kind: 'dep', status: 'French territory', label: [69.122, -49.304], wiki: 'French_Southern_and_Antarctic_Lands', aliases: ['Kerguelen'], note: 'Kerguelen, the Crozet Islands and other far southern islands, where no one lives permanently.' })],
  ['Heard Island', N('HMD'), (y) => ({ quiz: false, wiki: 'Heard_Island_and_McDonald_Islands', ...(y === '1900' ? { kind: 'none', status: 'No country', note: 'No one lives here. Britain claimed it a few years later, and passed it to Australia in December 1947.' } : { kind: 'dep', status: from(y, 1960) ? 'Australian territory' : 'British territory', note: 'No one lives here.' + (from(y, 1960) ? ' Britain passed it to Australia in December 1947.' : '') }) })],
  // Added later: keep new places at the end, as the ids saved in players' progress count the outlines in order
  ['Berlin', E('Berlin 1946'), (y) => y === '1946' && { kind: 'dep', region: 'Europe', status: 'Run jointly by the United States, the Soviet Union, Britain and France', label: [13.4, 52.52], today: [['DEU', 1]], note: 'The four Allies divided the city into four sectors and ran it together, in the middle of the Soviet zone of Germany. The split into West Berlin and East Berlin came later, from 1948.' }],
  ['Bonin Islands', N(['JPN', [139, 24, 155, 28]]), (y) => (y === '1946' || y === '1960') && { kind: 'dep', terr: true, region: 'Asia', status: 'Run by the United States Navy', label: [142.2, 27.08], today: [['JPN', 1]], aliases: ['Ogasawara Islands', 'Ogasawara'], note: 'Shown with Iwo Jima and the other islands nearby. Most of the people were not allowed to return after the Second World War. The islands went back to Japan in 1968.' }],
  // Arabia (outlines: arabia-build.mjs). rough: marked "Approximate borders". Checked on Wikipedia: "Emirate of Jabal Shammar", "Emirate of Nejd and Hasa",
  // "Unification of Saudi Arabia", "Kingdom of Hejaz", "Idrisid Emirate of Asir", "Sheikdom of Upper Asir", "Aden Protectorate", "Qu'aiti"
  ['Jabal Shammar', (y) => E(`Jabal Shammar ${y}`), (y) => to(y, 1920) && { ...ARAB, status: 'Emirate of the Rashidi family', capital: 'Ha\'il', label: y === '1900' ? [42.6, 26.7] : [41.8, 27.2], wiki: 'Emirate_of_Jabal_Shammar', aliases: ['Emirate of Ha\'il', 'Hail', 'Ha\'il', 'Rashidi Emirate', 'Emirate of Jabal Shammar'],
    note: ROUGH + (y === '1900' ? 'The Rashidis had driven the Saudi family from Riyadh in 1891. Ibn Saud took the city back in January 1902.' : y === '1914' ? 'It was an ally of the Ottoman Empire and a rival of Ibn Saud in Riyadh. The Ruwalla tribe had taken the oasis of al-Jawf, to the north, in 1909.' : 'It surrendered to Ibn Saud on 2 November 1921.') }],
  ['Nejd and Hasa', (y) => E(`Nejd and Hasa ${y}`), (y) => ['1914', '1920'].includes(y) && { ...ARAB, status: 'Emirate of the Saudi family', capital: 'Riyadh', label: [45.9, 24.6], wiki: 'Emirate_of_Nejd_and_Hasa', aliases: ['Nejd', 'Najd', 'Emirate of Nejd and Hasa', 'Emirate of Riyadh', 'Third Saudi State'],
    note: ROUGH + 'Its ruler, Ibn Saud, took al-Hasa on the Gulf coast from the Ottomans in 1913. ' + (y === '1920' ? 'He signed a treaty of protection with Britain in December 1915. ' : '') + 'His lands became Saudi Arabia in 1932.' }],
  ['Hejaz', () => E('Hejaz 1920'), (y) => y === '1920' && { ...ARAB, status: 'Kingdom of Sharif Hussein', capital: 'Mecca', label: [39.1, 23.6], wiki: 'Kingdom_of_Hejaz', aliases: ['Kingdom of Hejaz', 'Hijaz', 'Hedjaz'],
    note: ROUGH + 'Hussein, the Sharif of Mecca, declared it independent of the Ottoman Empire in June 1916. Ibn Saud conquered it in 1924 and 1925.' }],
  ['Asir', () => E('Asir 1920'), (y) => y === '1920' && { ...ARAB, status: 'Two small states, shown together', capital: '', label: [42.3, 18.9], wiki: 'Idrisid_Emirate_of_Asir', aliases: ['Emirate of Asir', 'Idrisid Emirate of Asir', 'Upper Asir'],
    note: ROUGH + 'The Idrisi emirate, based at Sabya, held the coast. Upper Asir, the highlands around Abha, had its own ruler until Ibn Saud\'s forces took the town on 21 July 1920, three weeks after the date of this map.' }],
  ['Aden Protectorate', E('Aden Protectorate'), (y) => to(y, 1920) && { late: true, terr: true, rough: true, kind: 'dep', region: 'Asia', status: 'States under British protection', today: [['YEM', 1]], label: [48.6, 16.2], wiki: 'Aden_Protectorate',
    note: 'Sultanates and sheikhdoms around the port of Aden and in Hadhramaut, most of them bound to Britain by treaties signed from 1886 on. Britain left them to run their own affairs. The inland border was not fixed, so the outline of 1938 is used. The port itself was part of British India.' }],
];

// Places the source gives to the wrong country: cut out of it and drawn from today's coastline. [name, the source's owner, box, outlines, function of the map year]
const DOD = [26.1, 35.2, 28.4, 37.5], KAM = [42.5, 15.2, 42.7, 15.5], OKI = [[122, 24, 128.2, 27.2], [130.5, 24, 132, 27.2]];
const WRONG = [
  ['Dodecanese', 'Greece', DOD, N(['GRC', DOD]), (y) => ['1914', '1920', '1938', '1946'].includes(y) && { capital: 'Rhodes', aliases: ['Rhodes', 'Italian Islands of the Aegean'], wiki: 'Italian_Islands_of_the_Aegean', region: 'Europe', label: [27.95, 36.2], today: [['GRC', 1]],
    status: { 1914: 'Occupied by Italy', 1920: 'Occupied by Italy', 1938: 'Italian possession', 1946: 'Under British military rule (in law still Italian)' }[y],
    note: 'Rhodes and its neighbours. Italy took them from the Ottoman Empire in 1912' + (y === '1914' ? ' and had agreed to give them back, but never did.' : ', and Turkey gave up its claim in 1923.') + ' They joined Greece in 1947.' }],
  ['Kamaran', 'Yemen (Mutawakkilite Kingdom)', KAM, N(['YEM', KAM]), (y) => ['1920', '1938', '1946', '1960'].includes(y) && { region: 'Asia', label: [42.59, 15.34], today: [['YEM', 1]], status: y === '1920' ? 'Occupied by Britain' : 'Run by Britain from Aden',
    note: 'Britain took the island from the Ottoman Empire in June 1915. It ran the island until 1967 but never formally claimed it, and Yemen said it was Yemeni.' }],
  ['Ryukyu Islands', 'Japan', [122, 24, 132, 30.05], N(['JPN', [122, 24, 132, 30.05]]), (y) => y === '1946' && { ...RYU, status: 'Under United States military rule', note: 'The United States took Okinawa in 1945 and ran these islands apart from Japan. The Amami Islands in the north went back to Japan in December 1953, and Okinawa and the rest in May 1972.' }],
  ['Ryukyu Islands', 'Japan', [122, 24, 132, 27.2], N(...OKI.map((b) => ['JPN', b])), (y) => y === '1960' && { ...RYU, status: 'Run by the United States', note: 'The United States took Okinawa in 1945 and ran these islands apart from Japan until May 1972. The Amami Islands, further north, had gone back to Japan in December 1953.' }],
];
const RYU = { capital: 'Naha', aliases: ['Okinawa'], region: 'Asia', label: [127.97, 26.5], today: [['JPN', 1]] };

// Places that join a unit already on the map: [name of the piece, outlines, function giving the unit]
const JOINED = [
  ['Zara (Zadar)', E('Zara'), (y) => ['1920', '1938'].includes(y) && 'Italy'],
  ['Chagos', N('IOT'), () => 'Mauritius'],
  ['Seychelles', N('SYC'), (y) => y === '1900' && 'Mauritius'],
  ['Qatar', N('QAT'), (y) => y === '1900' && 'Ottoman Empire'],
  ['Saint Martin and Saint Barthélemy', N('MAF', 'BLM'), () => 'Guadeloupe'],
  ['Micronesia and Palau', N('FSM', 'PLW', 'MNP'), (y) => to(y, 1914) && 'German New Guinea'],
  ['Marshalls and Nauru', N('MHL', 'NRU'), (y) => y === '1914' && 'German New Guinea'],
];
const PAR = [154.5, 49, 156.6, 51]; // Paramushir and its neighbours, the northern Kurils
const CRES = [14.2, 44.4, 14.5, 45], KIN = [118.1, 24.3, 118.6, 24.6];
const KUR = [145, 43.2, 156.6, 51];

export default function addIslands(fixMore) {
  for (const y of YEARS) {
    const add = {}, front = [];
    for (const [name, parts, f] of PLACES) { const v = f(y); if (!v) continue;
      const src = typeof parts === 'function' ? parts(y) : parts, base = Array.isArray(src) ? { from: 'now', parts: src } : src, { parts: own, ...rest } = v;
      add[name] = { status: '', quiz: true, ...base, ...rest, ...(own ? { parts: own } : {}) }; if ((base.from === 'enclaves' && !v.late) || name === 'Andorra' || name === 'Liechtenstein') front.push(name); }
    for (const [name, parts, f] of JOINED) { const into = f(y); if (into) add[name] = { ...(Array.isArray(parts) ? { from: 'now', parts } : parts), into }; }
    const ru = { 1900: 'Russian Empire', 1914: 'Russian Empire', 1920: 'Soviet Russia' }[y] || 'Soviet Union', fr = y === '1900' ? null : from(y, 1960) ? 'French Polynesia' : 'French Oceania';
    const jp = to(y, 1938), split = jp ? { 'Northern Kuril Islands': { unit: ru, box: PAR, into: 'Japan' } } : {};
    for (const [name, unit, box, parts, f] of WRONG) { const v = f(y); if (v) { split[name] = { unit, box, from: 'now', parts, kind: 'dep', quiz: true, terr: true, src: 'ne1', ...v }; front.push(name); } }
    const cede = {};
    if (y === '1920' || y === '1938') { // Istria and the Julian March; the source gives Italy only Trieste and Gorizia
      cede['Julian March'] = { unit: 'Yugoslavia', into: 'Italy', line: y === '1920' ? 'Italy-Yugoslavia 1920' : 'Italy-Yugoslavia 1924', start: [13.72, 46.52], corner: [13.72, 45.6], end: y === '1920' ? [14.32, 45.35] : [14.45, 45.32] };
      split['Cres and Lošinj'] = { unit: 'Yugoslavia', box: CRES, into: 'Italy' }; front.push('Italy');
    }
    if (from(y, 1960)) split.Kinmen = { unit: "China (People's Republic of China)", box: KIN, from: 'now', parts: N(['TWN', KIN]), into: 'Taiwan (Republic of China)' };
    // smaller islands that the source leaves out join the country they belonged to: [country today, unit then, box?]
    const isles = [['RUS', jp ? 'Japan' : 'Soviet Union', KUR], ...(fr ? [['PYF', fr]] : []), ...EXCEPT.filter(([ys]) => ys.includes(y)).map(([, ...e]) => e), ['*', '*']];
    const set = {};
    if (from(y, 1975)) set.Mauritius = { note: 'The United Kingdom separated the Chagos Archipelago from Mauritius in 1965 and still ran it. The islands are shown with Mauritius, as on today\'s map: in 2019 the International Court of Justice advised that the separation was unlawful.' };
    if (y !== '1900' && to(y, 1960)) set.Mauritius = { note: 'The Chagos Archipelago, far to the north-east, was governed from Mauritius until 1965.' };
    if (y === '1900') set.Mauritius = { note: 'Seychelles and the Chagos Archipelago were governed from Mauritius. Seychelles became a separate colony in 1903.' };
    if (from(y, 1960)) set['Taiwan (Republic of China)'] = { note: 'It also held Kinmen (Quemoy) and a few other small islands next to the mainland coast.' };
    if (y === '1920') { set.Italy = { recount: true, note: 'The border with Yugoslavia is the one the two countries agreed in November 1920, by the Treaty of Rapallo. On the date of this map Italy already held Istria, Zadar and Lastovo, taken at the end of the First World War.' };
      set.Yugoslavia = { recount: true, note: 'The port of Fiume (Rijeka) is shown inside it, but Italian nationalists led by Gabriele D\'Annunzio held the city from September 1919 to December 1920.' }; }
    if (y === '1938') { set.Italy = { recount: true, note: 'Istria, Fiume (Rijeka), Zadar, and the islands of Cres, Lošinj and Lastovo belonged to Italy. They went to Yugoslavia by the peace treaty of 1947.' }; set.Yugoslavia = { recount: true }; }
    if (y === '1946') set.Yugoslavia = { note: 'Yugoslavia had held most of Istria since 1945, but in law it was still Italian until the peace treaty of 1947.' };
    if (!jp) set['Soviet Union'] = { note: 'The Soviet Union took the Kuril Islands from Japan in 1945. Japan claims the four southernmost, and the two countries have never signed a peace treaty.' };
    for (const [n, region] of [['Guadeloupe', 'Americas'], ['Martinique', 'Americas'], ['French Guiana', 'Americas'], ['Réunion', 'Africa'], ...(y === '1938' ? [['Inini', 'Americas']] : [])]) set[n] = { region }; // the source counts them with France, in Europe
    let parallel = null;
    if (y === '1946') { // the source draws the ceasefire line of 1953 on this map too
      parallel = { north: 'North Korea', south: 'South Korea', lat: 38 };
      const K = 'The two zones met at the 38th parallel, the line of latitude chosen in August 1945. ';
      set['South Korea'] = { recount: true, note: K + 'The Ongjin peninsula and the city of Kaesong were in the south then. Today\'s line dates from the ceasefire of 1953.' };
      set['North Korea'] = { recount: true, note: K + 'The area around Sokcho on the east coast was in the north then. Today\'s line dates from the ceasefire of 1953.' };
    }
    if (from(y, 1960)) for (const n of ['North Korea', 'South Korea']) set[n] = { ...set[n], undated: true };
    // the source's dates for how long these borders lasted leave out the changes made here (Italy, Yugoslavia and Greece in 1947, Italy and Yugoslavia in 1954, Japan's islands)
    for (const n of ['Japan', ...(from(y, 1920) ? ['Italy', 'Yugoslavia', 'Greece'] : [])]) set[n] = { ...set[n], undated: true };
    if (y === '1914') set['Ottoman Empire'] = { recount: true, undated: true, note: 'Ibn Saud had taken al-Hasa, on the Gulf coast, from the Ottomans in 1913, so it is shown with Nejd. In the south-west, Muhammad al-Idrisi held part of Asir against them.' };
    const cut = y === '1914' ? { 'al-Hasa': { unit: 'Ottoman Empire', lat: 28.53, box: [46, 23, 51, 29] } } : {}; // taken by Ibn Saud in 1913
    fixMore(y, { cut, add, split, cede, ...(parallel ? { parallel } : {}), isles, set }, front);
  }
}
// Islands that did not follow the mainland of their country of today. null: left blank.
const upTo = (n) => YEARS.filter((y) => to(y, n)), since = (n) => YEARS.filter((y) => from(y, n));
const EXCEPT = [
  [['1946', '1960'], 'JPN', 'Japan', [140, 30, 141, 31]], [['1960'], 'JPN', 'Japan', [128.3, 26.9, 131, 30]], // Torishima (Izu Islands) and Yoron (Amami Islands)
  [upTo(1960), 'MDV', 'Maldive Islands', null, 0.1], [since(1975), 'MDV', 'Maldives', null, 0.1], // coral islands, nearly all under 3 km²
  [upTo(1914), 'ALA', 'Russian Empire'], [since(1920), 'ALA', 'Finland'], [upTo(1914), 'KWT', 'Ottoman Empire'], [YEARS, 'UMI', 'United States'],
  [upTo(1938), 'AUS', 'Straits Settlements', [105, -11, 106, -10]], [['1946'], 'AUS', 'Singapore', [105, -11, 106, -10]], // Christmas Island: Australian from 1958
  [['1914', '1920', '1938'], 'MYS', 'Straits Settlements', [115, 5.1, 115.4, 5.5]], // Labuan
  [upTo(1920), 'YEM', 'British India', [43.3, 12.5, 43.6, 12.8]], [['1938', '1946', '1960'], 'YEM', 'Aden Colony', [43.3, 12.5, 43.6, 12.8]], // Perim, run with Aden
  [since(1920), 'YEM', null, [42.5, 13.5, 43, 13.9]], // Hanish Islands: no agreed owner until 1998
  [upTo(1920), 'NOR', null, [-10, 70, -7, 72]], [upTo(1920), 'NOR', null, [3, -55, 4, -54]], // Jan Mayen (Norwegian from 1929) and Bouvet Island (1928)
  [upTo(1920), 'FRA', null, [-110, 10, -109, 11]], [since(1938), 'FRA', 'France', [-110, 10, -109, 11]], // Clipperton: disputed with Mexico until 1931
  [upTo(1946), 'ZAF', null, [37, -47.5, 38.5, -46]], // Prince Edward Islands: South African from 1948
  [upTo(1960), 'IRN', null, [54.4, 25.7, 55.5, 26]], // Abu Musa and Sirri: disputed
  [['1920', '1938'], 'HRV', 'Italy', [14.2, 44.4, 14.55, 45]], [['1920', '1938'], 'HRV', 'Italy', [16.6, 42.7, 17.1, 42.9]], // islets of Lošinj, and Lastovo
];
