// Writing systems quiz: each country's own name, written in its own script.
// The names come from CLDR (the Unicode Common Locale Data Repository, built into Node's Intl), in the country's main
// language, except where FIX gives a better everyday form. Romanizations, notes and the script facts are hand-written.
// Countries are included only where a non-Latin script is the one in everyday official use. Left out, after checking:
// Chad, Djibouti, Somalia and Comoros (Arabic is official, but daily writing is mostly in the Latin alphabet);
// Bosnia and Herzegovina and Montenegro (Cyrillic and Latin both official, Latin more common);
// Uzbekistan, Azerbaijan and Turkmenistan (switched to the Latin alphabet).
// Run: node tools/scripts-build.mjs
import fs from 'node:fs';

const C = JSON.parse(fs.readFileSync(new URL('../data/countries.json', import.meta.url), 'utf8'));
const by2 = Object.fromEntries(C.map((c) => [c.iso2, c]));

// iso2: [language tag, language name, romanization, note]
const LIST = {
  SA: ['ar', 'Arabic', 'as-Saʿūdiyya'], AE: ['ar', 'Arabic', 'al-Imārāt', 'The name means "the Emirates".'],
  QA: ['ar', 'Arabic', 'Qaṭar'], BH: ['ar', 'Arabic', 'al-Baḥrayn', 'The name means "the two seas".'],
  KW: ['ar', 'Arabic', 'al-Kuwayt'], OM: ['ar', 'Arabic', 'ʿUmān'], YE: ['ar', 'Arabic', 'al-Yaman'],
  IQ: ['ar', 'Arabic', 'al-ʿIrāq'], SY: ['ar', 'Arabic', 'Sūriyā'], JO: ['ar', 'Arabic', 'al-Urdun', 'It is also the Arabic name of the Jordan River.'],
  LB: ['ar', 'Arabic', 'Lubnān'], PS: ['ar', 'Arabic', 'Filasṭīn'], EG: ['ar', 'Arabic', 'Miṣr'],
  LY: ['ar', 'Arabic', 'Lībiyā'], TN: ['ar', 'Arabic', 'Tūnis', 'The same word is the name of its capital, Tunis.'],
  DZ: ['ar', 'Arabic', 'al-Jazāʾir', 'The name means "the islands", after islands off the capital, Algiers, which has the same name. Amazigh (Berber) is also official, and is often written in the Tifinagh script.'],
  MA: ['ar', 'Arabic', 'al-Maghrib', 'The name means "the west", where the sun sets. Amazigh (Berber) is also official, and is often written in the Tifinagh script.'],
  MR: ['ar', 'Arabic', 'Mūrītāniyā'], SD: ['ar', 'Arabic', 'as-Sūdān'],
  IR: ['fa', 'Persian', 'Īrān', 'Persian adds four letters to the Arabic ones: پ چ ژ گ (p, ch, zh, g).'],
  AF: ['ps', 'Pashto', 'Afghānistān', 'Pashto and Dari (a form of Persian) are both written in Arabic script, and the name is spelled the same in both.'],
  PK: ['ur', 'Urdu', 'Pākistān', 'Urdu is usually written in Nastaliq, a flowing, sloping style of the Arabic script.'],
  IL: ['he', 'Hebrew', 'Yisraʾel', 'Arabic, in Arabic script, has a special status in Israel.'],
  RU: ['ru', 'Russian', 'Rossiya'], UA: ['uk', 'Ukrainian', 'Ukraina'], BY: ['be', 'Belarusian', 'Belarus'],
  BG: ['bg', 'Bulgarian', 'Balgariya', 'Cyrillic was created in Bulgaria, more than a thousand years ago.'],
  RS: ['sr', 'Serbian', 'Srbija', 'Serbian is written in both Cyrillic and Latin letters; Cyrillic is the official script.'],
  MK: ['mk', 'Macedonian', 'Severna Makedonija'],
  KZ: ['kk', 'Kazakh', 'Qazaqstan', 'Kazakhstan is moving Kazakh to the Latin alphabet, with the change planned to finish by 2031.'],
  KG: ['ky', 'Kyrgyz', 'Kyrgyzstan'], TJ: ['tg', 'Tajik', 'Tojikiston'],
  MN: ['mn', 'Mongolian', 'Mongol', 'Mongolia began using Cyrillic in the 1940s. The traditional Mongolian script, written from top to bottom, is being brought back alongside it.'],
  GR: ['el', 'Greek', 'Elláda'], CY: ['el', 'Greek', 'Kýpros', 'Turkish, written in the Latin alphabet, is Cyprus\'s other official language.'],
  GE: ['ka', 'Georgian', 'Sakartvelo'], AM: ['hy', 'Armenian', 'Hayastan'],
  IN: ['hi', 'Hindi', 'Bhārat', 'India\'s constitution lists 22 languages, written in more than ten scripts. Hindi, in Devanagari, is the most widely spoken.'],
  NP: ['ne', 'Nepali', 'Nepāl'], BD: ['bn', 'Bengali', 'Bāṅlādeś'],
  LK: ['si', 'Sinhala', 'Śrī Laṅkāva', 'Tamil, in the Tamil script, is also an official language: இலங்கை (Ilaṅkai).'],
  BT: ['dz', 'Dzongkha', 'Druk', 'Druk means "thunder dragon"; Bhutan is the Land of the Thunder Dragon.'],
  MV: ['dv', 'Dhivehi', 'Dhivehi Raajje'],
  TH: ['th', 'Thai', 'Thai'], LA: ['lo', 'Lao', 'Lao'], KH: ['km', 'Khmer', 'Kampuchea'], MM: ['my', 'Burmese', 'Myanma'],
  ET: ['am', 'Amharic', 'Ītyōṗṗyā'], ER: ['ti', 'Tigrinya', 'Ertra', 'Eritrea has no official language; Tigrinya is the most widely spoken.'],
  KR: ['ko', 'Korean', 'Daehan Minguk', 'The two Koreas use different names: the South calls Korea Hanguk, the North calls it Chosŏn.'],
  KP: ['ko', 'Korean', 'Chosŏn', 'The two Koreas use different names: the North calls Korea Chosŏn, the South calls it Hanguk.'],
  CN: ['zh-Hans', 'Chinese', 'Zhōngguó', 'The name is often explained as "middle kingdom" or "central state".'],
  TW: ['zh-Hant', 'Chinese', 'Táiwān'],
  HK: ['zh-Hant', 'Chinese (Cantonese)', 'Hēung Góng', 'The name means "fragrant harbour". The English name Hong Kong comes from the Cantonese.'],
  MO: ['zh-Hant', 'Chinese (Cantonese)', 'Ou Mun'],
  JP: ['ja', 'Japanese', 'Nihon or Nippon', 'The two characters mean "sun" and "origin": the land of the rising sun.'],
};
// everyday short forms where CLDR gives a long, official or outside name
const FIX = { SA: 'السعودية', AE: 'الإمارات', PS: 'فلسطين', MV: 'ދިވެހިރާއްޖެ', KP: '조선', HK: '香港', MO: '澳門' };

// script facts: name, kind, direction, about
const SCRIPTS = {
  Arab: { name: 'Arabic script', kind: 'abjad', rtl: true, about: 'Written right to left. Short vowels are usually left out, and most letters join the next one, so a letter can have up to four shapes. It grew out of the Nabataean form of the Aramaic script, and is used for Arabic, Persian, Urdu, Pashto and many other languages.' },
  Hebr: { name: 'Hebrew script', kind: 'abjad', rtl: true, about: 'Written right to left, usually with consonants only: dots and dashes for the vowels appear mainly in children\'s books, poetry and prayer books. The square letters used today come from the Aramaic script.' },
  Cyrl: { name: 'Cyrillic alphabet', kind: 'alphabet', about: 'Created in the First Bulgarian Empire around 900 CE, mostly from Greek letters. It is named in honour of Saint Cyril, a missionary to the Slavs. Each language adds letters of its own, such as Ukrainian Ї, Kazakh Қ and Tajik Ҷ.' },
  Grek: { name: 'Greek alphabet', kind: 'alphabet', about: 'Adapted from Phoenician letters around 800 BCE. It was the first alphabet with letters for vowels, and both the Latin and Cyrillic alphabets grew out of it.' },
  Geor: { name: 'Georgian script', kind: 'alphabet', about: 'The form used today, Mkhedruli, has 33 letters and no capital letters. Georgian has been written for at least 1,500 years.' },
  Armn: { name: 'Armenian alphabet', kind: 'alphabet', about: 'Created by the monk Mesrop Mashtots around 405 CE, so that the Bible could be written in Armenian.' },
  Deva: { name: 'Devanagari', kind: 'abugida', about: 'Each consonant carries a built-in "a" sound, which marks above, below or beside it change to other vowels. A line along the top joins the letters of each word. It is used for Hindi, Nepali, Marathi and Sanskrit.' },
  Beng: { name: 'Bengali script', kind: 'abugida', about: 'A relative of Devanagari: here too the letters hang from a line along the top. It is used for Bengali and Assamese.' },
  Sinh: { name: 'Sinhala script', kind: 'abugida', about: 'Its letters are made almost entirely of curves. Like other scripts of southern South Asia, it was long written by scratching palm leaves.' },
  Tibt: { name: 'Tibetan script', kind: 'abugida', about: 'Created in the 600s CE, and traditionally credited to the minister Thonmi Sambhota. A small dot separates each syllable from the next.' },
  Thaa: { name: 'Thaana', kind: 'abugida', rtl: true, about: 'Written right to left like Arabic, but every vowel must be written, as a mark above or below its letter. Its consonant letters grew out of numerals, both local and Arabic, and its vowel marks out of Arabic ones.' },
  Thai: { name: 'Thai script', kind: 'abugida', about: 'There are no spaces between words; a space marks the end of a phrase or sentence. Vowel signs can sit before, after, above or below a consonant, and tone marks show the pitch of a syllable.' },
  Laoo: { name: 'Lao script', kind: 'abugida', about: 'A close relative of the Thai script: both come from older Khmer writing. Like Thai, it has no spaces between words.' },
  Khmr: { name: 'Khmer script', kind: 'abugida', about: 'One of the oldest scripts of South-East Asia, descended from scripts of southern India. Several other scripts of the region, including Thai and Lao, grew out of it.' },
  Mymr: { name: 'Burmese script', kind: 'abugida', about: 'Built almost entirely from circles and parts of circles. It is also used, with extra letters, for Mon, Shan and other languages of Myanmar.' },
  Ethi: { name: "Ge'ez script", kind: 'abugida', about: 'Each symbol stands for a whole syllable: a consonant shape, changed by small marks for its vowel. It was first used for the ancient Ge\'ez language, still heard in church services, and is now used for Amharic and Tigrinya.' },
  Kore: { name: 'Hangul', kind: 'alphabet', about: 'Created in 1443 under King Sejong, so that ordinary people could learn to read and write. Its letters are grouped into square blocks, one block for each syllable.' },
  Hans: { name: 'Chinese characters (simplified)', kind: 'logographic', about: 'Each character stands for a word or part of a word, not just a sound. Mainland China uses simplified characters, brought in during the 1950s and 1960s; Taiwan, Hong Kong and Macau keep the traditional forms.' },
  Hant: { name: 'Chinese characters (traditional)', kind: 'logographic', about: 'Each character stands for a word or part of a word, not just a sound. Taiwan, Hong Kong and Macau use the traditional forms; mainland China has used simplified characters since the 1950s and 1960s.' },
  Jpan: { name: 'Japanese writing', kind: 'mixed', about: 'Japanese mixes kanji (characters borrowed from Chinese) with two syllabaries of its own, hiragana and katakana. The name 日本 is written in kanji.' },
};
const KIND = {
  abjad: 'an abjad: its letters are mainly consonants',
  alphabet: 'an alphabet: letters for both consonants and vowels',
  abugida: 'an abugida: each consonant carries a vowel, changed with marks',
  logographic: 'logographic: each character stands for a word or part of a word',
  mixed: 'a mix of word characters and syllable signs',
};

const out = {}, tally = {};
for (const [k, [tag, lang, rom, note]] of Object.entries(LIST)) {
  const c = by2[k]; if (!c) throw new Error('no country ' + k);
  let t = FIX[k] || new Intl.DisplayNames([tag], { type: 'region', fallback: 'none' }).of(k);
  if (!t || /^[\x00-\x7f]+$/.test(t)) throw new Error('no native name for ' + k);
  const sc = new Intl.Locale(tag).maximize().script; if (!SCRIPTS[sc]) throw new Error('no script facts for ' + sc);
  out[c.id] = { t, lang, rom, sc, tag, ...(note ? { note } : {}) };
  tally[sc] = (tally[sc] || 0) + 1;
}
for (const s of Object.values(SCRIPTS)) s.kindText = KIND[s.kind];
fs.writeFileSync(new URL('../data/scripts.json', import.meta.url), JSON.stringify({ countries: out, scripts: SCRIPTS }));
console.log(Object.keys(out).length, 'countries', tally);
