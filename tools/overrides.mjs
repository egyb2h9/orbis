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
