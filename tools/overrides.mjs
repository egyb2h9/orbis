// Hand-checked corrections and additions layered on top of the source datasets.
// Every entry here exists because the raw data was incomplete, ambiguous or out of date.

// Display name (when the dataset's "common" name differs from the usual English/UN short name).
export const displayName = {
  CIV: "Côte d'Ivoire",
  CZE: 'Czechia',
  UNK: 'Kosovo',
  VAT: 'Vatican City',
  COD: 'DR Congo',
  COG: 'Republic of the Congo',
  FSM: 'Micronesia',
  STP: 'São Tomé and Príncipe',
  PSE: 'Palestine',
  TLS: 'Timor-Leste',
  CPV: 'Cabo Verde',
  MMR: 'Myanmar',
  SWZ: 'Eswatini',
  TUR: 'Türkiye',
  BHS: 'The Bahamas',
  GMB: 'The Gambia',
};

// Capitals with more than one seat, or whose status needs a note.
export const capitals = {
  ZAF: [['Pretoria', 'executive'], ['Cape Town', 'legislative'], ['Bloemfontein', 'judicial']],
  BOL: [['Sucre', 'constitutional'], ['La Paz', 'seat of government']],
  SWZ: [['Mbabane', 'executive'], ['Lobamba', 'legislative and royal']],
  LKA: [['Sri Jayawardenepura Kotte', 'legislative'], ['Colombo', 'executive and commercial']],
  MYS: [['Kuala Lumpur', 'official'], ['Putrajaya', 'administrative']],
  BEN: [['Porto-Novo', 'official'], ['Cotonou', 'seat of government']],
  NLD: [['Amsterdam', 'constitutional'], ['The Hague', 'seat of government']],
  CIV: [['Yamoussoukro', 'official'], ['Abidjan', 'economic']],
  CHE: [['Bern', 'federal city']],
  NRU: [['Yaren', 'de facto; no official capital']],
  ISR: [['Jerusalem', 'proclaimed; status disputed internationally']],
  PSE: [['Ramallah', 'administrative'], ['East Jerusalem', 'proclaimed']],
  TWN: [['Taipei', '']],
  FSM: [['Palikir', '']],
};

// Currencies missing from the dataset.
export const currencies = {
  FSM: [{ code: 'USD', name: 'United States dollar', symbol: '$' }],
};

// Population figures for places the World Bank does not cover (value, year, source).
export const population = {
  TWN: [23_400_000, 2024, 'Taiwan Ministry of the Interior (rounded)'],
  VAT: [800, 2023, 'Holy See estimate (rounded)'],
};

// Political status for places outside the 193 UN member states.
export const status = {
  VAT: 'UN observer state',
  PSE: 'UN observer state',
  UNK: 'Partially recognised state',
  TWN: 'Self-governing; claimed by the People\'s Republic of China',
  ESH: 'Disputed territory (UN non-self-governing territory)',
};

// Which states count as "countries" in the default game pool besides UN members.
export const extraCountries = ['VAT', 'PSE', 'UNK', 'TWN'];

// Extra accepted answers (lower-case, accents optional). Former names get a note.
export const aliases = {
  USA: ['us', 'usa', 'america', 'united states of america', 'the states'],
  GBR: ['uk', 'britain', 'great britain', 'england*', 'united kingdom of great britain and northern ireland'],
  NLD: ['holland'],
  CIV: ['ivory coast', 'cote divoire'],
  CZE: ['czech republic'],
  MMR: ['burma>Myanmar was officially called Burma until 1989.'],
  SWZ: ['swaziland>Eswatini was called Swaziland until 2018.'],
  MKD: ['macedonia>Since 2019 the official short name is North Macedonia.'],
  TUR: ['turkey'],
  TLS: ['east timor'],
  CPV: ['cape verde'],
  COD: ['democratic republic of the congo', 'drc', 'dr congo', 'congo kinshasa', 'zaire>DR Congo was called Zaire from 1971 to 1997.'],
  COG: ['republic of the congo', 'congo republic', 'congo brazzaville'],
  KOR: ['south korea', 'republic of korea'],
  PRK: ['north korea', 'dprk'],
  VAT: ['vatican', 'holy see', 'vatican city state'],
  FSM: ['federated states of micronesia'],
  BHS: ['bahamas'],
  GMB: ['gambia'],
  ARE: ['uae', 'emirates'],
  BIH: ['bosnia', 'bosnia herzegovina'],
  LAO: ['laos', 'lao pdr'],
  RUS: ['russian federation'],
  SYR: ['syrian arab republic'],
  VNM: ['viet nam'],
  IRN: ['persia>Iran was known internationally as Persia until 1935.'],
  LKA: ['ceylon>Sri Lanka was called Ceylon until 1972.'],
  THA: ['siam>Thailand was called Siam until 1939.'],
  KHM: ['kampuchea'],
  BFA: ['upper volta>Burkina Faso was called Upper Volta until 1984.'],
  BEN: ['dahomey>Benin was called Dahomey until 1975.'],
  STP: ['sao tome', 'sao tome and principe'],
  KNA: ['st kitts', 'st kitts and nevis'],
  VCT: ['st vincent', 'st vincent and the grenadines'],
  LCA: ['st lucia'],
  TTO: ['trinidad'],
  ATG: ['antigua'],
  PNG: ['png'],
  CAF: ['car'],
  DOM: ['dom rep'],
  BRN: ['brunei darussalam'],
  PSE: ['state of palestine', 'palestinian territories'],
  UNK: ['republic of kosovo'],
  TWN: ['republic of china', 'roc'],
};

// Answers that are ambiguous on their own.
export const ambiguous = {
  congo: 'There are two Congos. Which one: DR Congo or the Republic of the Congo?',
  korea: 'There are two Koreas. North or South?',
  guinea: null, // Guinea is a country in its own right
  sudan: null,
};

// How Natural Earth features map onto game countries.
// Keys are Natural Earth ADM0_A3 codes for features without an ISO code.
export const neFeatureOwner = {
  KOS: 'UNK',
  SOL: 'SOM', // Somaliland: UN recognises it as part of Somalia
  CYN: 'CYP', // Northern Cyprus: UN recognises it as part of Cyprus
  CNM: 'CYP', // UN buffer zone lies within Cyprus
  USG: 'CUB', // Guantanamo Bay: Cuban territory leased to the USA
  ESB: null, WSB: null, // UK Sovereign Base Areas on Cyprus
  KAS: null, BRT: null, SPI: null, PGA: null, BJN: null, SER: null, SCR: null,
};

// Disputed-area polygons (Natural Earth disputed layer) that are reassigned to follow
// the position of the UN General Assembly or Security Council. Matched by NAME + NOTE_BRK.
export const disputedReassign = [
  { name: 'Crimea', owner: 'UKR', why: 'UN General Assembly resolution 68/262 (2014) affirms Ukraine\'s territorial integrity.' },
  { name: 'Morocco', note: 'Claimed by Western Sahara', owner: 'ESH', why: 'The UN lists Western Sahara as a non-self-governing territory.' },
  { name: 'Golan Heights', owner: 'SYR', why: 'UN Security Council resolution 497 (1981) treats the Golan Heights as Syrian territory.' },
  { name: 'Br. Indian Ocean Ter.', owner: 'MUS', why: 'General Assembly resolution 73/295 (2019), following an ICJ advisory opinion.' },
  { name: 'Diego Garcia NSF', owner: 'MUS', why: 'As above.' },
  { name: 'East Jerusalem', owner: 'PSE', why: 'The UN considers East Jerusalem part of the occupied Palestinian territory.' },
];

// ---- Corrections found in the review of every country record (December 2026) ----
export const languages = {
  AUT: ['German'],
  CZE: ['Czech'],
  MDA: ['Romanian'], // constitution amended 2023
  IND: ['Hindi', 'English'],
  IRQ: ['Arabic', 'Kurdish'],
  CHE: ['German', 'French', 'Italian', 'Romansh'],
  AFG: ['Pashto', 'Dari'],
  ARG: ['Spanish'],
  RWA: ['Kinyarwanda', 'English', 'French', 'Swahili'],
  BDI: ['Kirundi', 'French', 'English'],
  DZA: ['Arabic', 'Tamazight (Berber)'],
  MAR: ['Arabic', 'Tamazight (Berber)'],
  ZWE: ['Chewa', 'Chibarwe', 'English', 'Kalanga', 'Koisan', 'Nambya', 'Ndau', 'Ndebele', 'Shangani', 'Shona', 'Sign language', 'Sotho', 'Tonga', 'Tswana', 'Venda', 'Xhosa'],
  NOR: ['Norwegian', 'Sami'],
  BEL: ['Dutch', 'French', 'German'],
  TKM: ['Turkmen'],
  NER: ['Hausa (national language)', 'French (working language)', 'English (working language)'], // charter of 31 March 2025
  MLI: ['13 national languages, incl. Bambara (official)', 'French (working language)'], // constitution of 2023
  BFA: ['National languages, incl. Mooré, Dioula and Fulfulde (official)', 'French (working language)'], // constitutional revision of December 2023
  UZB: ['Uzbek'],
  AZE: ['Azerbaijani'],
  TJK: ['Tajik', 'Russian (inter-ethnic communication)'],
};
Object.assign(currencies, {
  ZWE: [{ code: 'ZWG', name: 'Zimbabwe Gold', symbol: 'ZiG' }, { code: 'USD', name: 'United States dollar', symbol: '$' }],
  CUB: [{ code: 'CUP', name: 'Cuban peso', symbol: '$' }],
  SLE: [{ code: 'SLE', name: 'Sierra Leonean leone', symbol: 'Le' }],
  BGR: [{ code: 'EUR', name: 'Euro', symbol: '€' }], // euro adopted 1 January 2026
  TUV: [{ code: 'AUD', name: 'Australian dollar', symbol: '$' }],
  KIR: [{ code: 'AUD', name: 'Australian dollar', symbol: '$' }],
});
export const demonyms = {
  KGZ: 'Kyrgyzstani', TJK: 'Tajikistani', CPV: 'Cape Verdean', MDV: 'Maldivian', SUR: 'Surinamese',
  DJI: 'Djiboutian', COM: 'Comorian', VAT: 'Vatican',
};
export const capitalNames = { 'Ulan Bator': 'Ulaanbaatar', "Saint John's": "St. John's", 'Washington D.C.': 'Washington, D.C.' };
export const subregion = { SSD: 'Eastern Africa' };
export const calling = { VAT: '+39 06 698 (also +379)' };
export const area = {
  USA: [9_833_520, 'total incl. coastal and territorial water (CIA World Factbook)'],
  CHN: [9_596_960, 'CIA World Factbook'],
  FRA: [643_801, 'incl. overseas regions; about 551,500 km² in Europe'],
};

// Neutral wording for disputed places.
export const official = { ESH: 'Western Sahara (non-self-governing territory)' };
export const flagNote = { ESH: 'Flag of the Sahrawi Arab Democratic Republic, which claims the territory' };

// Land borders, corrected against the map the game draws (checked with tools/borders-check.mjs).
// Each entry replaces the source list for that country.
export const borders = {
  // French Guiana is an overseas region and an integral part of France, and is drawn as France.
  FRA: ['AND', 'BEL', 'DEU', 'ITA', 'LUX', 'MCO', 'ESP', 'CHE', 'BRA', 'SUR'],
  BRA: ['ARG', 'BOL', 'COL', 'FRA', 'GUY', 'PRY', 'PER', 'SUR', 'URY', 'VEN'],
  SUR: ['BRA', 'FRA', 'GUY'],
  // Sri Lanka has no land border: the source listed India, though India's own list does not include it.
  LKA: [],
};

// Today's outlines, applied by shape-fix.mjs: small notches that put a coastal capital on land, where the 0.01° outline
// leaves it just offshore (each checked with the game's own country-at-a-point test), and Gibraltar's land border with Spain,
// which the outline drew through the town (it runs at about 36.15°N)
const GIB_BORDER = [[-5.36, 36.14, -5.36, 36.15], [-5.34, 36.14, -5.34, 36.15]];
// Ceuta and Melilla: Natural Earth draws Ceuta at 42 km², more than twice its real 18.5, and Melilla at 17 against 12.3. These come from
// OpenStreetMap's boundaries (© OpenStreetMap contributors, Open Database License; relations 1154756 and 1154757), simplified to about 100 m
// and without the harbour walls. Morocco's outline follows the same land border.
const CEUTA_LAND = [[-5.379, 35.917], [-5.382, 35.913], [-5.377, 35.905], [-5.378, 35.896], [-5.375, 35.889], [-5.368, 35.88], [-5.36, 35.878], [-5.356, 35.873], [-5.35, 35.875], [-5.343, 35.871]];
const CEUTA = [...CEUTA_LAND, [-5.338, 35.878], [-5.328, 35.879], [-5.319, 35.887], [-5.307, 35.884], [-5.297, 35.89], [-5.287, 35.891], [-5.278, 35.9], [-5.284, 35.901], [-5.288, 35.906], [-5.299, 35.9], [-5.301, 35.895], [-5.308, 35.893], [-5.319, 35.892], [-5.325, 35.897], [-5.336, 35.895], [-5.345, 35.902], [-5.348, 35.908], [-5.367, 35.918]];
const MELILLA_LAND = [[-2.952, 35.32], [-2.961, 35.315], [-2.968, 35.301], [-2.97, 35.289], [-2.965, 35.289], [-2.968, 35.282], [-2.954, 35.273], [-2.951, 35.266], [-2.939, 35.267], [-2.928, 35.273]];
const MELILLA = [...MELILLA_LAND, [-2.937, 35.281], [-2.933, 35.287], [-2.925, 35.291], [-2.938, 35.302], [-2.947, 35.309], [-2.945, 35.315]];
const PLAZAS = [[-5.38, 35.85, -5.27, 35.95, CEUTA], [-3, 35.25, -2.9, 35.35, MELILLA]];
export const shapeFix = {
  ABW: { insert: [[-70.03, 12.52, -70.05, 12.53, -70.03, 12.51]] }, // Oranjestad
  DNK: { insert: [[12.58, 55.69, 12.54, 55.65, 12.57, 55.67]] }, // Copenhagen
  GIN: { insert: [[-13.71, 9.51, -13.72, 9.51, -13.71, 9.5]] }, // Conakry
  GMB: { insert: [[-16.59, 13.46, -16.59, 13.44, -16.56, 13.46]] }, // Banjul
  GRD: { insert: [[-61.75, 12.05, -61.75, 12.06, -61.76, 12.05]] }, // St. George's
  GRL: { move: [[-51.77, 64.19, -51.75, 64.16]] }, // Nuuk
  IMN: { move: [[-4.48, 54.15, -4.49, 54.13]] }, // Douglas
  JEY: { insert: [[-2.1, 49.18, -2.12, 49.2, -2.11, 49.18]] }, // Saint Helier
  KIR: { insert: [[173.01, 1.34, 173.06, 1.36, 173.05, 1.36]] }, // South Tarawa
  LKA: { insert: [[79.85, 6.89, 79.85, 6.96, 79.84, 6.93]] }, // Colombo
  MAR: { insert: [[-6.93, 33.94, -6.82, 34.04, -6.87, 34]], // Rabat
    trace: [[-5.4, 35.92, -5.34, 35.85, CEUTA_LAND], [-2.95, 35.33, -2.9, 35.26, MELILLA_LAND]] },
  MCO: { outline: 'Monaco' }, VAT: { outline: 'Vatican City' }, ITA: { hole: 'Vatican City' }, // true size, from OpenStreetMap: Natural Earth draws Monaco about ten times too large and leaves out Vatican City
  MHL: { insert: [[171.39, 7.11, 171.37, 7.09, 171.39, 7.07]] }, // Majuro
  SGS: { insert: [[-36.5, -54.28, -36.5, -54.29, -36.48, -54.28]] }, // King Edward Point
  SXM: { move: [[-63.03, 18.02, -63.04, 18.02]] }, // Philipsburg
  TON: { insert: [[-175.22, -21.13, -175.22, -21.14, -175.18, -21.13]] }, // Nuku'alofa
  WSM: { insert: [[-171.79, -13.82, -171.65, -13.87, -171.75, -13.83]] }, // Apia
  'd:falklands': { insert: [[-36.5, -54.28, -36.5, -54.29, -36.48, -54.28]] }, // the same notch on the disputed-area outline over South Georgia
  FRA: { insert: [[45.22, -12.78, 45.2, -12.81, 45.24, -12.77]], // Mamoudzou, Mayotte
    trace: [[7.45, 43.75, 7.37, 43.72, 'Monaco', [0, 31], [[7.4, 43.72]]]] }, // France up to Monaco's real border
  'd:mayotte': { insert: [[45.22, -12.78, 45.2, -12.81, 45.24, -12.77]] }, // the same notch on the disputed-area outline
  GIB: { move: GIB_BORDER }, ESP: { move: GIB_BORDER, ring: PLAZAS }, 'd:ceuta': { ring: PLAZAS }, 'd:gibraltar': { move: GIB_BORDER },
};
