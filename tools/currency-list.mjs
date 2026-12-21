// Currencies, for the two currency quizzes (added 2026-12-21, agreed with the user).
// Source: Wikipedia's "List of circulating currencies" (checked 2026-12-21). Each country's currencies start from
// data/countries.json and are corrected to that list in FIX below. Display names are the Wikipedia article titles,
// except where DISPLAY gives a plainer form.
export const SOURCE = 'Wikipedia, List of circulating currencies (checked 2026-12-21)';
// code -> Wikipedia article (also the name shown)
export const WIKI = {"AED":"United Arab Emirates dirham","AFN":"Afghan afghani","ALL":"Albanian lek","AMD":"Armenian dram","AOA":"Angolan kwanza","ARS":"Argentine peso","AUD":"Australian dollar","AZN":"Azerbaijani manat","BAM":"Bosnia and Herzegovina convertible mark","BBD":"Barbadian dollar","BDT":"Bangladeshi taka","BHD":"Bahraini dinar","BIF":"Burundian franc","BND":"Brunei dollar","BOB":"Bolivian boliviano","BRL":"Brazilian real","BSD":"Bahamian dollar","BTN":"Bhutanese ngultrum","BWP":"Botswana pula","BYN":"Belarusian ruble","BZD":"Belize dollar","CAD":"Canadian dollar","CDF":"Congolese franc","CHF":"Swiss franc","CLP":"Chilean peso","CNY":"Renminbi","COP":"Colombian peso","CRC":"Costa Rican colón","CUP":"Cuban peso","CVE":"Cape Verdean escudo","CZK":"Czech koruna","DJF":"Djiboutian franc","DKK":"Danish krone","DOP":"Dominican peso","DZD":"Algerian dinar","EGP":"Egyptian pound","ERN":"Eritrean nakfa","ETB":"Ethiopian birr","EUR":"Euro","FJD":"Fijian dollar","GBP":"Pound sterling","GEL":"Georgian lari","GHS":"Ghanaian cedi","GMD":"Gambian dalasi","GNF":"Guinean franc","GTQ":"Guatemalan quetzal","GYD":"Guyanese dollar","HNL":"Honduran lempira","HTG":"Haitian gourde","HUF":"Hungarian forint","IDR":"Indonesian rupiah","ILS":"Israeli new shekel","INR":"Indian rupee","IQD":"Iraqi dinar","IRR":"Iranian rial","ISK":"Icelandic króna","JMD":"Jamaican dollar","JOD":"Jordanian dinar","JPY":"Japanese yen","KES":"Kenyan shilling","KGS":"Kyrgyz som","KHR":"Cambodian riel","KMF":"Comorian franc","KPW":"North Korean won","KRW":"South Korean won","KWD":"Kuwaiti dinar","KZT":"Kazakhstani tenge","LAK":"Lao kip","LBP":"Lebanese pound","LKR":"Sri Lankan rupee","LRD":"Liberian dollar","LSL":"Lesotho loti","LYD":"Libyan dinar","MAD":"Moroccan dirham","MDL":"Moldovan leu","MGA":"Malagasy ariary","MKD":"Macedonian denar","MMK":"Myanmar kyat","MNT":"Mongolian tögrög","MRU":"Mauritanian ouguiya","MUR":"Mauritian rupee","MVR":"Maldivian rufiyaa","MWK":"Malawian kwacha","MXN":"Mexican peso","MYR":"Malaysian ringgit","MZN":"Mozambican metical","NAD":"Namibian dollar","NGN":"Nigerian naira","NIO":"Nicaraguan córdoba","NOK":"Norwegian krone","NPR":"Nepalese rupee","NZD":"New Zealand dollar","OMR":"Omani rial","PAB":"Panamanian balboa","PEN":"Peruvian sol","PGK":"Papua New Guinean kina","PHP":"Philippine peso","PKR":"Pakistani rupee","PLN":"Polish złoty","PYG":"Paraguayan guaraní","QAR":"Qatari riyal","RON":"Romanian leu","RSD":"Serbian dinar","RUB":"Russian ruble","RWF":"Rwandan franc","SAR":"Saudi riyal","SBD":"Solomon Islands dollar","SCR":"Seychellois rupee","SDG":"Sudanese pound","SEK":"Swedish krona","SGD":"Singapore dollar","SLE":"Sierra Leonean leone","SOS":"Somali shilling","SRD":"Surinamese dollar","SSP":"South Sudanese pound","STN":"São Tomé and Príncipe dobra","SYP":"Syrian pound","SZL":"Swazi lilangeni","THB":"Thai baht","TJS":"Tajikistani somoni","TMT":"Turkmen manat","TND":"Tunisian dinar","TOP":"Tongan paʻanga","TRY":"Turkish lira","TTD":"Trinidad and Tobago dollar","TWD":"New Taiwan dollar","TZS":"Tanzanian shilling","UAH":"Ukrainian hryvnia","UGX":"Ugandan shilling","USD":"United States dollar","UYU":"Uruguayan peso","UZS":"Uzbekistani sum","VES":"Venezuelan bolívar","VND":"Vietnamese đồng","VUV":"Vanuatu vatu","WST":"Samoan tālā","XAF":"Central African CFA franc","XCD":"Eastern Caribbean dollar","XOF":"West African CFA franc","YER":"Yemeni rial","ZAR":"South African rand","ZMW":"Zambian kwacha","ZWG":"Zimbabwe Gold"};
export const DISPLAY = { CNY: 'Renminbi (Chinese yuan)', USD: 'US dollar' };
// other names a player may type (the bare unit, such as "forint", counts too when no other currency shares it)
export const ALIAS = {
  CNY: ['renminbi', 'yuan', 'chinese yuan', 'rmb'], USD: ['united states dollar', 'american dollar', 'us dollar'], GBP: ['british pound', 'pound sterling', 'sterling', 'uk pound'],
  PLN: ['zloty', 'polish zloty'], VND: ['dong', 'vietnamese dong'], MNT: ['tugrik', 'togrog', 'mongolian tugrik'], WST: ['tala', 'samoan tala'], TOP: ['paanga', 'pa anga', 'tongan paanga'],
  UZS: ['uzbek som', 'uzbekistani som', 'uzbek sum'], KGS: ['kyrgyzstani som'], TJS: ['tajik somoni'], TMT: ['turkmenistan manat', 'turkmenistani manat'], MMK: ['burmese kyat'],
  TWD: ['taiwan dollar', 'taiwanese dollar'], ILS: ['shekel', 'israeli shekel', 'new shekel'], CZK: ['czech crown'], ISK: ['icelandic krona'], BAM: ['convertible mark', 'bosnian mark'],
  ZWG: ['zig', 'zimbabwe gold'], XOF: ['cfa franc', 'cfa', 'west african franc'], XAF: ['cfa franc', 'cfa', 'central african franc'], MKD: ['denar', 'north macedonian denar'], CVE: ['cabo verdean escudo'], BBD: ['barbados dollar'], VES: ['bolivar soberano'],
};
// corrections to data/countries.json, to match the Wikipedia list
export const FIX = {
  SGP: ['SGD', 'BND'], LBR: ['LRD', 'USD'], // the Brunei dollar is legal tender in Singapore; the US dollar in Liberia
  BHS: ['BSD'], KHM: ['KHR'], ZWE: ['ZWG'], // the list gives only the country's own currency (US dollars are widely used: see ALSO)
};
// also counted as right, but not given as the answer
export const ALSO = { BHS: ['USD'], KHM: ['USD'], ZWE: ['USD'] };
export const NOTES = {
  ZAF: 'The rand is also legal tender in Lesotho, Namibia and Eswatini, which have their own currencies tied one-to-one to it.',
  LSO: 'The loti is tied one-to-one to the South African rand, which is also legal tender in Lesotho.',
  NAM: 'The Namibian dollar is tied one-to-one to the South African rand, which is also legal tender in Namibia.',
  SWZ: 'The lilangeni is tied one-to-one to the South African rand, which is also legal tender in Eswatini.',
  BTN: 'The ngultrum is tied one-to-one to the Indian rupee, and both are accepted in Bhutan.',
  PAN: 'Panama makes its own balboa coins but no balboa banknotes: it uses US dollar notes, and one balboa is worth one US dollar.',
  MKD: 'Not to be confused with the dinar, used in Serbia and several Arab countries.',
  CHN: 'Renminbi ("the people\'s currency") is the name of the currency; the yuan is its unit.',
  KHM: 'US dollars are also widely used in Cambodia, and count as a right answer here.',
  ZWE: 'US dollars are also widely used in Zimbabwe, and count as a right answer here.',
  BHS: 'The Bahamian dollar is tied one-to-one to the US dollar, which is widely accepted in the Bahamas and counts as a right answer here.',
  BRN: 'Brunei and Singapore accept each other\'s dollars at the same value.',
  SGP: 'Brunei and Singapore accept each other\'s dollars at the same value.',
  PSE: 'Palestine has no currency of its own: the Israeli new shekel, the Jordanian dinar and the Egyptian pound are used.',
  ECU: 'Ecuador gave up its own currency, the sucre, for the US dollar in 2000.',
  SLV: 'El Salvador has used the US dollar since 2001.',
  BGR: 'Bulgaria switched from the lev to the euro on 1 January 2026.',
  AND: 'Andorra is not in the European Union but uses the euro.', MCO: 'Monaco is not in the European Union but uses the euro.',
  SMR: 'San Marino is not in the European Union but uses the euro.', VAT: 'Vatican City is not in the European Union but uses the euro.',
  MNE: 'Montenegro is not in the European Union but uses the euro.', UNK: 'Kosovo is not in the European Union but uses the euro.',
  LIE: 'Liechtenstein uses the Swiss franc.',
};
// "Which country issues this currency?": only currency names used by one country
export const QUIZ = {
  AFG: 'afghani', ARM: 'dram', BGD: 'taka', BTN: 'ngultrum', CHN: 'yuan', GEO: 'lari', IDN: 'rupiah', JPN: 'yen', KHM: 'riel', KAZ: 'tenge', LAO: 'kip', MMR: 'kyat',
  MNG: 'tögrög', MDV: 'rufiyaa', MYS: 'ringgit', THA: 'baht', TJK: 'somoni', TUR: 'lira', VNM: 'đồng',
  AGO: 'kwanza', BWA: 'pula', CPV: 'escudo', ERI: 'nakfa', ETH: 'birr', GHA: 'cedi', GMB: 'dalasi', LSO: 'loti', MDG: 'ariary', MRT: 'ouguiya', MOZ: 'metical', NGA: 'naira',
  SLE: 'leone', STP: 'dobra', SWZ: 'lilangeni', ZAF: 'rand',
  BOL: 'boliviano', BRA: 'real', CRI: 'colón', GTM: 'quetzal', HND: 'lempira', HTI: 'gourde', NIC: 'córdoba', PAN: 'balboa', PER: 'sol', PRY: 'guaraní', VEN: 'bolívar',
  ALB: 'lek', BIH: 'convertible mark', CZE: 'koruna', HUN: 'forint', MKD: 'denar', POL: 'złoty', UKR: 'hryvnia',
  PNG: 'kina', TON: 'paʻanga', VUT: 'vatu', WSM: 'tālā',
};
